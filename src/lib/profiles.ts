import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';
import { executeQuery } from '@/lib/db';
import type { User } from '@supabase/supabase-js';
import type { UserProfile } from '@/lib/auth';

type ProfileRow = {
  id: string;
  email: string;
  full_name: string | null;
  role: 'customer' | 'admin';
};

export async function loadProfileForUser(user: User): Promise<UserProfile> {
  const service = createServiceClient();
  if (service) {
    const { data, error } = await service
      .from('profiles')
      .select('id, email, full_name, role')
      .eq('id', user.id)
      .maybeSingle();
    if (!error && data) {
      return data as UserProfile;
    }
  }

  try {
    const result = await executeQuery<ProfileRow>(
      `SELECT id::text AS id, email, full_name, role
       FROM profiles
       WHERE id = $1::uuid
       LIMIT 1;`,
      [user.id]
    );
    if (result.rows[0]) {
      return result.rows[0];
    }
  } catch {
    // DATABASE_URL missing or profiles table unavailable (run Supabase migrations)
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('profiles')
    .select('id, email, full_name, role')
    .eq('id', user.id)
    .maybeSingle();

  if (data) {
    return data as UserProfile;
  }

  return {
    id: user.id,
    email: user.email ?? '',
    full_name: (user.user_metadata?.full_name as string) ?? null,
    role: 'customer',
  };
}