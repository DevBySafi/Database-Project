import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';

interface TransactionRow {
  transaction_id: number;
  product_id: number;
  product_name: string;
  sku: string;
  category_name: string;
  transaction_type: string;
  quantity: number;
  notes: string | null;
  transaction_date: string;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || null;
    const productId = searchParams.get('productId')
      ? parseInt(searchParams.get('productId')!, 10)
      : null;
    const search = searchParams.get('search') || null;

    const sql = `
      SELECT 
        it.transaction_id,
        it.product_id,
        p.name AS product_name,
        p.sku,
        c.category_name,
        it.transaction_type,
        it.quantity,
        it.notes,
        it.transaction_date
      FROM inventory_transactions it
      JOIN products p ON it.product_id = p.product_id
      JOIN categories c ON p.category_id = c.category_id
      WHERE 
        ($1::text IS NULL OR it.transaction_type = $1)
        AND ($2::int IS NULL OR it.product_id = $2)
        AND ($3::text IS NULL OR p.name ILIKE '%' || $3 || '%' OR p.sku ILIKE '%' || $3 || '%')
      ORDER BY it.transaction_date DESC
      LIMIT 150;
    `;

    const result = await executeQuery<TransactionRow>(sql, [type, productId, search]);

    return NextResponse.json({
      success: true,
      data: result.rows,
      count: result.rowCount,
      durationMs: result.durationMs,
      executedQuery: sql,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Database error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
