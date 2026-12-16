/**
 * Creates demo Auth users in Supabase (one-time setup).
 *
 * Requires in .env:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY  (Secret key from Supabase → Settings → API Keys)
 *
 * Run: npm run seed:auth
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

function loadEnv() {
  const envPath = resolve(process.cwd(), '.env');
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env\n' +
      'Copy the Secret key from Supabase Dashboard → Settings → API Keys.'
  );
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const demoUsers = [
  {
    email: 'admin@stockflow.demo',
    password: 'DemoAdmin123!',
    user_metadata: { full_name: 'Demo Admin', role: 'admin' },
  },
  {
    email: 'customer@stockflow.demo',
    password: 'DemoCustomer123!',
    user_metadata: { full_name: 'Demo Customer', role: 'customer' },
  },
];

async function upsertUser({ email, password, user_metadata }) {
  const { data: list } = await admin.auth.admin.listUsers();
  const existing = list?.users?.find((u) => u.email === email);

  if (existing) {
    const { error } = await admin.auth.admin.updateUserById(existing.id, {
      password,
      email_confirm: true,
      user_metadata,
    });
    if (error) throw error;
    console.log(`Updated: ${email}`);
    return existing.id;
  }

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata,
  });
  if (error) throw error;
  console.log(`Created: ${email}`);
  return data.user.id;
}

async function ensureProfileRole(userId, email, role) {
  const { error } = await admin.from('profiles').upsert(
    {
      id: userId,
      email,
      full_name: role === 'admin' ? 'Demo Admin' : 'Demo Customer',
      role,
    },
    { onConflict: 'id' }
  );
  if (error) {
    throw new Error(
      `Profile upsert for ${email} failed: ${error.message}\n` +
        'Run supabase/migrations/001_profiles.sql in the Supabase SQL Editor, then run npm run seed:auth again.'
    );
  }
  console.log(`Profile role="${role}" set for ${email}`);
}

async function main() {
  for (const user of demoUsers) {
    const id = await upsertUser(user);
    const role = user.user_metadata.role === 'admin' ? 'admin' : 'customer';
    await ensureProfileRole(id, user.email, role);
  }
  console.log(
    '\nDone. Admin is in Auth + profiles.role=admin.\n' +
      'Sign in at /login → Demo Admin Login (password DemoAdmin123!).'
  );
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});