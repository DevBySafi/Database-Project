import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { loadProfileForUser } from '@/lib/profiles';

export type UserProfile = {
  id: string;
  email: string;
  full_name: string | null;
  role: 'customer' | 'admin';
};

export async function getSessionUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function getUserProfile(): Promise<UserProfile | null> {
  const user = await getSessionUser();
  if (!user) return null;
  return loadProfileForUser(user);
}

export async function requireAdmin(): Promise<UserProfile> {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login?redirect=/admin');
  }
  const profile = await loadProfileForUser(user);
  if (profile.role !== 'admin') {
    redirect('/');
  }
  return profile;
}

export async function requireCustomerSession(redirectPath: string) {
  const user = await getSessionUser();
  if (!user) {
    redirect(`/login?redirect=${encodeURIComponent(redirectPath)}`);
  }
  return user;
}