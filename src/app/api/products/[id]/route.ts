import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, executeTransaction } from '@/lib/db';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// Specification 1: Get single product details with recent inventory transactions
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params;
    const productId = parseInt(id, 10);
    if (isNaN(productId)) {
      return NextResponse.json({ success: false, error: 'Invalid product ID' }, { status: 400 });
    }

    const productSql = `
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
      WHERE p.product_id = $1;
    `;
    const prodRes = await executeQuery(productSql, [productId]);
    if (prodRes.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    // Also get inventory transactions for this product
    const txSql = `
      SELECT transaction_id, transaction_type, quantity, notes, transaction_date
      FROM inventory_transactions
      WHERE product_id = $1
      ORDER BY transaction_date DESC
      LIMIT 20;
    `;
    const txRes = await executeQuery(txSql, [productId]);

    return NextResponse.json({
      success: true,
      data: {
        ...prodRes.rows[0],
        transactions: txRes.rows,
      },
      durationMs: prodRes.durationMs + txRes.durationMs,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Database error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// Specification 1: Update product details
export async function PUT(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params;
    const productId = parseInt(id, 10);
    if (isNaN(productId)) {
      return NextResponse.json({ success: false, error: 'Invalid product ID' }, { status: 400 });
    }

    const body = await request.json();
    const {
      name,
      description,
      price,
      category_id,
      sku,
      low_stock_threshold,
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

    const updateSql = `
      UPDATE products
      SET 
        name = $1,
        description = $2,
        price = $3,
        category_id = $4,
        sku = $5,
        low_stock_threshold = $6,
        image_url = $7,
        updated_at = CURRENT_TIMESTAMP
      WHERE product_id = $8
      RETURNING *;
    `;

    const result = await executeQuery(updateSql, [
      name.trim(),
      description ? description.trim() : null,
      parseFloat(String(price)),
      parseInt(String(category_id), 10),
      sku ? sku.trim().toUpperCase() : `SKU-${productId}`,
      parseInt(String(low_stock_threshold || 5), 10),
      image_url ? image_url.trim() : null,
      productId,
    ]);

    if (result.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Product updated successfully',
      data: result.rows[0],
      durationMs: result.durationMs,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Database error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// Specification 1: Delete product with referential integrity verification
export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params;
    const productId = parseInt(id, 10);
    if (isNaN(productId)) {
      return NextResponse.json({ success: false, error: 'Invalid product ID' }, { status: 400 });
    }

    // Advance DBMS Referential Integrity Check:
    // Check if this product is associated with any orders
    const checkOrderSql = `
      SELECT COUNT(*) as order_count 
      FROM order_items 
      WHERE product_id = $1;
    `;
    const checkRes = await executeQuery<{ order_count: string }>(checkOrderSql, [productId]);
    const orderCount = parseInt(checkRes.rows[0].order_count, 10);

    if (orderCount > 0) {
      return NextResponse.json({
        success: false,
        error: `Referential Integrity Constraint: Cannot delete product #${productId} because it is referenced in ${orderCount} historical order item(s). In relational databases, this protects audit records.`,
      }, { status: 409 });
    }

    // If safe, execute deletion
    const deletedProduct = await executeTransaction(async (db) => {
      // First delete associated inventory transactions
      await db.query('DELETE FROM inventory_transactions WHERE product_id = $1;', [productId]);
      // Then delete product
      const res = await db.query('DELETE FROM products WHERE product_id = $1 RETURNING *;', [productId]);
      return res.rows[0];
    });

    if (!deletedProduct) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: `Product #${productId} deleted successfully after verifying zero order dependencies.`,
      data: deletedProduct,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Database error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
