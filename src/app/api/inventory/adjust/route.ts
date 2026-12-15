import { NextRequest, NextResponse } from 'next/server';
import { executeTransaction } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { product_id, transaction_type, quantity, notes } = body;

    const productId = parseInt(String(product_id), 10);
    const qty = parseInt(String(quantity), 10);
    const type = String(transaction_type || '').toUpperCase();

    if (isNaN(productId)) {
      return NextResponse.json({ success: false, error: 'Valid product_id is required' }, { status: 400 });
    }
    if (isNaN(qty) || qty <= 0) {
      return NextResponse.json({ success: false, error: 'Quantity must be a positive integer' }, { status: 400 });
    }

    const validTypes = ['IN', 'OUT', 'RETURN', 'DAMAGE', 'ADJUSTMENT'];
    if (!validTypes.includes(type)) {
      return NextResponse.json({
        success: false,
        error: `Invalid transaction_type. Must be one of: ${validTypes.join(', ')}`,
      }, { status: 400 });
    }

    const result = await executeTransaction(async (db) => {
      // 1. Fetch current product
      const productRes = await db.query<{
        product_id: number;
        name: string;
        stock_quantity: number;
      }>('SELECT product_id, name, stock_quantity FROM products WHERE product_id = $1;', [productId]);

      if (productRes.rows.length === 0) {
        throw new Error(`Product #${productId} not found`);
      }

      const product = productRes.rows[0];
      const currentStock = product.stock_quantity;
      let newStock = currentStock;

      if (type === 'IN' || type === 'RETURN') {
        newStock = currentStock + qty;
      } else if (type === 'OUT' || type === 'DAMAGE') {
        if (currentStock < qty) {
          throw new Error(
            `Insufficient stock for '${product.name}'. Current stock is ${currentStock}, cannot deduct ${qty}.`
          );
        }
        newStock = currentStock - qty;
      } else if (type === 'ADJUSTMENT') {
        // In adjustment, quantity is the new target stock
        newStock = qty;
      }

      // 2. Update stock in products table
      const updateRes = await db.query(
        `UPDATE products 
         SET stock_quantity = $1, updated_at = CURRENT_TIMESTAMP 
         WHERE product_id = $2 
         RETURNING product_id, name, sku, stock_quantity, low_stock_threshold;`,
        [newStock, productId]
      );

      // 3. Insert audit log in inventory_transactions table
      const finalNote = notes && notes.trim() !== ''
        ? notes.trim()
        : `Manual stock update (${type}): changed from ${currentStock} to ${newStock}`;

      const txRes = await db.query(
        `INSERT INTO inventory_transactions (product_id, transaction_type, quantity, notes, transaction_date)
         VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
         RETURNING transaction_id, product_id, transaction_type, quantity, notes, transaction_date;`,
        [productId, type, qty, finalNote]
      );

      return {
        product: updateRes.rows[0],
        transaction: txRes.rows[0],
        previousStock: currentStock,
        newStock,
      };
    });

    return NextResponse.json({
      success: true,
      message: `Stock updated successfully for '${result.product.name}': ${result.previousStock} → ${result.newStock}`,
      data: result,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Database error';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
