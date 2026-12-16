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
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(url, anon);

const email = process.argv[2] || 'admin@stockflow.demo';
const password = process.argv[3] || 'DemoAdmin123!';

const { data: signIn, error: signInErr } = await supabase.auth.signInWithPassword({
  email,
  password,
});
if (signInErr) {
  console.error('Sign in failed:', signInErr.message);
  process.exit(1);
}
console.log('Signed in as', signIn.user.email, signIn.user.id);

const { data, error } = await supabase
  .from('profiles')
  .select('email, role, full_name')
  .eq('id', signIn.user.id)
  .maybeSingle();

console.log('Profile query data:', data);
console.log('Profile query error:', error);