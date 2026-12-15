import { NextRequest, NextResponse } from 'next/server';
import { executeTransaction } from '@/lib/db';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// Specification 3: Admin manages orders - Update Order Status & handle automatic inventory rollback on cancellation
export async function PATCH(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params;
    const orderId = parseInt(id, 10);
    if (isNaN(orderId)) {
      return NextResponse.json({ success: false, error: 'Invalid order ID' }, { status: 400 });
    }

    const body = await request.json();
    const { status } = body;

    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json({
        success: false,
        error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      }, { status: 400 });
    }

    const updatedOrder = await executeTransaction(async (db) => {
      // 1. Fetch current order status
      const currRes = await db.query<{
        order_id: number;
        order_status: string;
      }>('SELECT order_id, order_status FROM orders WHERE order_id = $1;', [orderId]);

      if (currRes.rows.length === 0) {
        throw new Error(`Order #${orderId} not found`);
      }

      const prevStatus = currRes.rows[0].order_status;

      // 2. If status was not Cancelled, and is now being set to Cancelled:
      // In Advance DBMS: We restore the inventory and log 'RETURN' transactions!
      if (prevStatus !== 'Cancelled' && status === 'Cancelled') {
        const itemsRes = await db.query<{
          product_id: number;
          quantity: number;
        }>('SELECT product_id, quantity FROM order_items WHERE order_id = $1;', [orderId]);

        for (const item of itemsRes.rows) {
          // Add stock back to product
          await db.query(
            `UPDATE products 
             SET stock_quantity = stock_quantity + $1, updated_at = CURRENT_TIMESTAMP 
             WHERE product_id = $2;`,
            [item.quantity, item.product_id]
          );

          // Log Return inventory transaction
          await db.query(
            `INSERT INTO inventory_transactions (product_id, transaction_type, quantity, notes, transaction_date)
             VALUES ($1, 'RETURN', $2, $3, CURRENT_TIMESTAMP);`,
            [
              item.product_id,
              item.quantity,
              `Restocked from Cancelled Order #${orderId}`,
            ]
          );
        }
      }

      // 3. Update the order status
      const updateRes = await db.query(
        `UPDATE orders
         SET order_status = $1, updated_at = CURRENT_TIMESTAMP
         WHERE order_id = $2
         RETURNING order_id, customer_name, total_amount, order_status, updated_at;`,
        [status, orderId]
      );

      return {
        order: updateRes.rows[0],
        previousStatus: prevStatus,
        newStatus: status,
        inventoryRestored: prevStatus !== 'Cancelled' && status === 'Cancelled',
      };
    });

    return NextResponse.json({
      success: true,
      message: `Order #${orderId} status updated from '${updatedOrder.previousStatus}' to '${updatedOrder.newStatus}'${
        updatedOrder.inventoryRestored ? ' (Stock quantities restored and logged to Inventory Transactions)' : ''
      }`,
      data: updatedOrder,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Database error';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
