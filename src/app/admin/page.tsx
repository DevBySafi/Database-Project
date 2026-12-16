'use client';

import AdminOverview from '@/components/admin/AdminOverview';
import { useAdminData } from '@/hooks/useAdminData';

export default function AdminDashboardPage() {
  const { orders, products, summary, loading } = useAdminData();

  if (loading) {
    return <p className="text-zinc-500 text-sm">Loading dashboard…</p>;
  }

  return <AdminOverview orders={orders} products={products} summary={summary} />;
}