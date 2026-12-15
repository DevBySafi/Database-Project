import { NextResponse } from 'next/server';
import { resetDatabase } from '@/lib/db';

export async function POST() {
  try {
    await resetDatabase();
    return NextResponse.json({
      success: true,
      message: 'Database schema dropped, recreated, and loaded with rich sample data.',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Database reset error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
