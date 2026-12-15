import { NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';

export async function GET() {
  try {
    // 1. Overall Inventory Metrics
    const metricsSql = `
      SELECT 
        COUNT(*) AS total_products,
        COALESCE(SUM(stock_quantity), 0) AS total_units_in_stock,
        COALESCE(SUM(price * stock_quantity), 0) AS total_inventory_valuation,
        COUNT(CASE WHEN stock_quantity <= low_stock_threshold AND stock_quantity > 0 THEN 1 END) AS low_stock_count,
        COUNT(CASE WHEN stock_quantity = 0 THEN 1 END) AS out_of_stock_count,
        COUNT(CASE WHEN stock_quantity > low_stock_threshold THEN 1 END) AS healthy_stock_count
      FROM products;
    `;
    const metricsRes = await executeQuery(metricsSql);

    // 2. Low-Stock & Out-of-Stock Products requiring urgent restock
    const lowStockSql = `
      SELECT 
        p.product_id,
        p.name,
        p.sku,
        p.price,
        p.stock_quantity,
        p.low_stock_threshold,
        c.category_name,
        p.image_url,
        CASE 
          WHEN p.stock_quantity = 0 THEN 'Critical: Out of Stock'
          ELSE 'Warning: Low Stock'
        END AS alert_level
      FROM products p
      JOIN categories c ON p.category_id = c.category_id
      WHERE p.stock_quantity <= p.low_stock_threshold
      ORDER BY p.stock_quantity ASC, p.product_id ASC;
    `;
    const lowStockRes = await executeQuery(lowStockSql);

    // 3. Category Stock Distribution
    const categoryDistSql = `
      SELECT 
        c.category_id,
        c.category_name,
        COUNT(p.product_id) AS product_count,
        COALESCE(SUM(p.stock_quantity), 0) AS total_category_units,
        COALESCE(SUM(p.price * p.stock_quantity), 0) AS total_category_value
      FROM categories c
      LEFT JOIN products p ON c.category_id = p.category_id
      GROUP BY c.category_id, c.category_name
      ORDER BY total_category_units DESC;
    `;
    const categoryDistRes = await executeQuery(categoryDistSql);

    return NextResponse.json({
      success: true,
      data: {
        summary: metricsRes.rows[0],
        lowStockItems: lowStockRes.rows,
        categoryDistribution: categoryDistRes.rows,
      },
      durationMs: metricsRes.durationMs + lowStockRes.durationMs + categoryDistRes.durationMs,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Database error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
