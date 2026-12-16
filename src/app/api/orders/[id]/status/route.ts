import { NextRequest, NextResponse } from 'next/server';
import { executeTransaction } from '@/lib/db';
import { sendOrderStatusEmail } from '@/lib/email/sendOrderStatusEmail';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const orderId = parseInt(id, 10);
    if (isNaN(orderId)) {
      return NextResponse.json({ success: false, error: 'Invalid order ID' }, { status: 400 });
    }

    const body = await request.json();
    const { status, status_note, courier_name, tracking_id } = body;

    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    const note = typeof status_note === 'string' ? status_note.trim() : '';
    const courier =
      typeof courier_name === 'string' ? courier_name.trim() : '';
    const tracking =
      typeof tracking_id === 'string' ? tracking_id.trim() : '';

    if (status === 'Processing' && note.length < 3) {
      return NextResponse.json(
        {
          success: false,
          error: 'Add a short message for the customer when moving to Processing.',
        },
        { status: 400 }
      );
    }

    if (status === 'Shipped' && (!courier || !tracking)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Courier name and tracking ID are required when marking as Shipped.',
        },
        { status: 400 }
      );
    }

    const updatedOrder = await executeTransaction(async (db) => {
      const currRes = await db.query<{
        order_id: number;
        order_status: string;
        customer_name: string;
        customer_email: string;
      }>(
        'SELECT order_id, order_status, customer_name, customer_email FROM orders WHERE order_id = $1;',
        [orderId]
      );

      if (currRes.rows.length === 0) {
        throw new Error(`Order #${orderId} not found`);
      }

      const prevStatus = currRes.rows[0].order_status;
      const customer = currRes.rows[0];

      if (prevStatus === status) {
        throw new Error(`Order #${orderId} is already ${status}.`);
      }

      if (prevStatus === 'Cancelled') {
        throw new Error('Cancelled orders cannot be changed. Create a new order if needed.');
      }

      if (prevStatus === 'Delivered' && status === 'Cancelled') {
        throw new Error('Delivered orders cannot be cancelled.');
      }

      if (prevStatus !== 'Cancelled' && status === 'Cancelled') {
        const itemsRes = await db.query<{
          product_id: number;
          quantity: number;
        }>('SELECT product_id, quantity FROM order_items WHERE order_id = $1;', [orderId]);

        for (const item of itemsRes.rows) {
          await db.query(
            `UPDATE products 
             SET stock_quantity = stock_quantity + $1, updated_at = CURRENT_TIMESTAMP 
             WHERE product_id = $2;`,
            [item.quantity, item.product_id]
          );

          await db.query(
            `INSERT INTO inventory_transactions (product_id, transaction_type, quantity, notes, transaction_date)
             VALUES ($1, 'RETURN', $2, $3, CURRENT_TIMESTAMP);`,
            [item.product_id, item.quantity, `Restocked from Cancelled Order #${orderId}`]
          );
        }
      }

      const updateRes = await db.query(
        `UPDATE orders
         SET order_status = $1::varchar(30),
             status_note = $2,
             courier_name = CASE WHEN $5::boolean THEN $3 ELSE courier_name END,
             tracking_id = CASE WHEN $5::boolean THEN $4 ELSE tracking_id END,
             updated_at = CURRENT_TIMESTAMP
         WHERE order_id = $6
         RETURNING order_id, customer_name, customer_email, total_amount, order_status,
                   status_note, courier_name, tracking_id, updated_at;`,
        [
          status,
          note || null,
          courier || null,
          tracking || null,
          status === 'Shipped',
          orderId,
        ]
      );

      return {
        order: updateRes.rows[0],
        previousStatus: prevStatus,
        newStatus: status,
        inventoryRestored: prevStatus !== 'Cancelled' && status === 'Cancelled',
        customerEmail: customer.customer_email,
        customerName: customer.customer_name,
      };
    });

    const emailResult = await sendOrderStatusEmail({
      to: updatedOrder.customerEmail,
      customerName: updatedOrder.customerName,
      orderId,
      status: updatedOrder.newStatus,
      statusNote: note || null,
      courierName: status === 'Shipped' ? courier : null,
      trackingId: status === 'Shipped' ? tracking : null,
    });

    return NextResponse.json({
      success: true,
      message: `Order #${orderId} updated to ${updatedOrder.newStatus}.${
        updatedOrder.inventoryRestored ? ' Inventory has been restored.' : ''
      }${emailResult.sent ? ' Customer notified by email.' : ''}`,
      data: { ...updatedOrder, email: emailResult },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Database error';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}