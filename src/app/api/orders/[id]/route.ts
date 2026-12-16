import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// Specification 3: Get order details with full line items
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params;
    const orderId = parseInt(id, 10);
    if (isNaN(orderId)) {
      return NextResponse.json({ success: false, error: 'Invalid order ID' }, { status: 400 });
    }

    // 1. Order Header
    const orderSql = `
      SELECT 
        o.order_id,
        o.user_id,
        o.total_amount,
        o.order_status,
        o.order_date,
        o.customer_name,
        o.customer_email,
        o.shipping_address,
        o.status_note,
        o.courier_name,
        o.tracking_id,
        o.updated_at
      FROM orders o
      WHERE o.order_id = $1;
    `;
    const orderRes = await executeQuery(orderSql, [orderId]);
    if (orderRes.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    // 2. Order Line Items with joined Product information
    const itemsSql = `
      SELECT 
        oi.item_id,
        oi.order_id,
        oi.product_id,
        p.name AS product_name,
        p.sku,
        p.image_url,
        oi.quantity,
        oi.unit_price,
        (oi.quantity * oi.unit_price) AS line_total,
        c.category_name
      FROM order_items oi
      JOIN products p ON oi.product_id = p.product_id
      JOIN categories c ON p.category_id = c.category_id
      WHERE oi.order_id = $1
      ORDER BY oi.item_id ASC;
    `;
    const itemsRes = await executeQuery(itemsSql, [orderId]);

    return NextResponse.json({
      success: true,
      data: {
        order: orderRes.rows[0],
        items: itemsRes.rows,
      },
      durationMs: orderRes.durationMs + itemsRes.durationMs,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Database error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
