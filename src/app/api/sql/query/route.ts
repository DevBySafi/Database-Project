import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';

// DBMS Lab Mode: Allows executing custom SQL queries to test and verify database operations
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sql } = body;

    if (!sql || typeof sql !== 'string' || sql.trim() === '') {
      return NextResponse.json({ success: false, error: 'SQL query string is required' }, { status: 400 });
    }

    const trimmed = sql.trim();
    const result = await executeQuery<Record<string, unknown>>(trimmed);

    const columns = result.rows.length > 0 ? Object.keys(result.rows[0]) : [];

    return NextResponse.json({
      success: true,
      query: trimmed,
      columns,
      rows: result.rows,
      rowCount: result.rowCount,
      durationMs: result.durationMs,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'SQL Execution error';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
