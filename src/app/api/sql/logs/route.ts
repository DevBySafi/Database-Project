import { NextResponse } from 'next/server';
import { getQueryLogs } from '@/lib/db';

export async function GET() {
  try {
    const logs = getQueryLogs();
    return NextResponse.json({
      success: true,
      data: logs,
      count: logs.length,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error fetching logs';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
