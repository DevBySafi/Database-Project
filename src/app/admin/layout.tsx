import React, { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { requireAdmin } from '@/lib/auth';
import { AdminPageSkeleton } from '@/components/ui/PageSkeleton';

export const instant = false;

async function AdminAuthMain({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <main className="flex-1 p-6">{children}</main>;
}

function AdminAuthLoading() {
  return (
    <main className="flex-1 p-6 space-y-6">
      <div className="flex items-center gap-2 text-sm text-zinc-400">
        <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
        <span>Loading dashboard…</span>
      </div>
      <AdminPageSkeleton />
    </main>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <AdminSidebar />
      <div className="pl-64 min-h-screen flex flex-col">
        <AdminHeader />
        <Suspense fallback={<AdminAuthLoading />}>
          <AdminAuthMain>{children}</AdminAuthMain>
        </Suspense>
      </div>
    </div>
  );
}