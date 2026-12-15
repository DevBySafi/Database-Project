import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, executeTransaction } from '@/lib/db';

interface ProductRow {
  product_id: number;
  name: string;
  description: string | null;
  price: string | number;
  stock_quantity: number;
  category_id: number;
  category_name: string;
  sku: string;
  low_stock_threshold: number;
  image_url: string | null;
  created_at: string;
  updated_at: string;
  stock_status: string;
}

// Specification 1: Product Management - GET all products with filtering & search
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || null;
    const categoryId = searchParams.get('categoryId')
      ? parseInt(searchParams.get('categoryId')!, 10)
      : null;
    const stockFilter = searchParams.get('stockFilter') || null; // 'all', 'in_stock', 'low_stock', 'out_of_stock'

    const sql = `
      SELECT 
        p.product_id,
        p.name,
        p.description,
        p.price,
        p.stock_quantity,
        p.category_id,
        c.category_name,
        p.sku,
        p.low_stock_threshold,
        p.image_url,
        p.created_at,
        p.updated_at,
        CASE 
          WHEN p.stock_quantity = 0 THEN 'Out of Stock'
          WHEN p.stock_quantity <= p.low_stock_threshold THEN 'Low Stock'
          ELSE 'In Stock'
        END AS stock_status
      FROM products p
      JOIN categories c ON p.category_id = c.category_id
      WHERE 
        ($1::text IS NULL OR p.name ILIKE '%' || $1 || '%' OR p.sku ILIKE '%' || $1 || '%')
        AND ($2::int IS NULL OR p.category_id = $2)
        AND ($3::text IS NULL OR $3 = 'all' OR (
          CASE 
            WHEN $3 = 'out_of_stock' THEN p.stock_quantity = 0
            WHEN $3 = 'low_stock' THEN p.stock_quantity > 0 AND p.stock_quantity <= p.low_stock_threshold
            WHEN $3 = 'in_stock' THEN p.stock_quantity > p.low_stock_threshold
            ELSE TRUE
          END
        ))
      ORDER BY p.product_id DESC;
    `;

    const result = await executeQuery<ProductRow>(sql, [search, categoryId, stockFilter]);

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

// Specification 1: Product Management - Add new product
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      description,
      price,
      stock_quantity = 0,
      category_id,
      sku,
      low_stock_threshold = 5,
      image_url,
    } = body;

    if (!name || name.trim() === '') {
      return NextResponse.json({ success: false, error: 'Product name is required' }, { status: 400 });
    }
    if (price === undefined || isNaN(Number(price)) || Number(price) < 0) {
      return NextResponse.json({ success: false, error: 'Valid non-negative price is required' }, { status: 400 });
    }
    if (!category_id) {
      return NextResponse.json({ success: false, error: 'Category is required' }, { status: 400 });
    }

    const finalSku = sku && sku.trim() !== ''
      ? sku.trim().toUpperCase()
      : `SKU-${Date.now().toString().slice(-6)}`;
    const finalStock = Math.max(0, parseInt(String(stock_quantity) || '0', 10));
    const finalThreshold = Math.max(0, parseInt(String(low_stock_threshold) || '5', 10));

    // Execute within a database transaction: insert product and record initial inventory transaction
    const newProduct = await executeTransaction(async (db) => {
      const insertSql = `
        INSERT INTO products (name, description, price, stock_quantity, category_id, sku, low_stock_threshold, image_url)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *;
      `;
      const prodRes = await db.query<ProductRow>(insertSql, [
        name.trim(),
        description ? description.trim() : null,
        parseFloat(String(price)),
        finalStock,
        parseInt(String(category_id), 10),
        finalSku,
        finalThreshold,
        image_url ? image_url.trim() : 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&q=80',
      ]);

      const product = prodRes.rows[0];

      // Record initial inventory transaction if initial stock > 0
      if (finalStock > 0) {
        await db.query(
          `INSERT INTO inventory_transactions (product_id, transaction_type, quantity, notes)
           VALUES ($1, 'IN', $2, 'Initial stock for product creation');`,
          [product.product_id, finalStock]
        );
      }

      return product;
    });

    return NextResponse.json({
      success: true,
      message: 'Product created successfully with initial stock logged',
      data: newProduct,
    }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Database error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
