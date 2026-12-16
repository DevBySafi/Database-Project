'use client';

import React, { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

const DEMO_ADMIN = { email: 'admin@stockflow.demo', password: 'DemoAdmin123!' };
const DEMO_CUSTOMER = { email: 'customer@stockflow.demo', password: 'DemoCustomer123!' };

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const signIn = async (creds: { email: string; password: string }) => {
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword(creds);
    setLoading(false);
    if (signInError) {
      setError(signInError.message);
      return;
    }
    router.push(redirect);
    router.refresh();
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    signIn({ email, password });
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <Link href="/" className="text-lg font-bold text-slate-900">
        StockFlow
      </Link>
      <h1 className="mt-6 text-2xl font-bold text-slate-900">Welcome back</h1>
      <p className="mt-1 text-sm text-slate-500">Sign in to track orders and checkout faster.</p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => signIn(DEMO_ADMIN)}
          className="rounded-lg border border-slate-200 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Demo Admin Login
        </button>
        <button
          type="button"
          onClick={() => signIn(DEMO_CUSTOMER)}
          className="rounded-lg border border-slate-200 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Demo Customer Login
        </button>
      </div>
      <p className="mt-3 text-[11px] text-slate-500 leading-relaxed">
        Demo accounts are not pre-created. In Supabase go to <strong>Authentication → Users → Add user</strong>, use the
        emails above with password <strong>DemoAdmin123!</strong> / <strong>DemoCustomer123!</strong>, enable{' '}
        <strong>Auto confirm</strong>, then run <code className="text-slate-700">supabase/migrations/001_profiles.sql</code>{' '}
        and promote admin. Or add <code className="text-slate-700">SUPABASE_SERVICE_ROLE_KEY</code> to{' '}
        <code className="text-slate-700">.env</code> and run <code className="text-slate-700">npm run seed:auth</code>.
      </p>

      <p className="mt-6 text-center text-sm text-slate-600">
        New here?{' '}
        <Link href="/signup" className="font-semibold text-slate-900 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}