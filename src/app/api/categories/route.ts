import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';

interface CategoryRow {
  category_id: number;
  category_name: string;
  description: string | null;
  product_count: string | number;
  created_at: string;
}

// Specification 1: Manage product categories - GET all categories with product counts
export async function GET() {
  try {
    const sql = `
      SELECT 
        c.category_id,
        c.category_name,
        c.description,
        c.created_at,
        COUNT(p.product_id) AS product_count
      FROM categories c
      LEFT JOIN products p ON c.category_id = p.category_id
      GROUP BY c.category_id, c.category_name, c.description, c.created_at
      ORDER BY c.category_name ASC;
    `;
    const result = await executeQuery<CategoryRow>(sql);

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

// Specification 1: Add new category
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { category_name, description } = body;

    if (!category_name || category_name.trim() === '') {
      return NextResponse.json({ success: false, error: 'Category name is required' }, { status: 400 });
    }

    const insertSql = `
      INSERT INTO categories (category_name, description)
      VALUES ($1, $2)
      RETURNING *;
    `;

    const result = await executeQuery<CategoryRow>(insertSql, [
      category_name.trim(),
      description ? description.trim() : null,
    ]);

    return NextResponse.json({
      success: true,
      message: 'Category created successfully',
      data: result.rows[0],
      durationMs: result.durationMs,
    }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Database error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
