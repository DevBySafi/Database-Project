import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const service = createServiceClient();
  const reader = service ?? supabase;

  const { data: profile, error } = await reader
    .from('profiles')
    .select('full_name, role, email')
    .eq('id', user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    data:
      profile ??
      ({
        email: user.email,
        full_name: (user.user_metadata?.full_name as string) ?? null,
        role: 'customer',
      } as const),
  });
}