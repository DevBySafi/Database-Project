'use client';

import OrderManagementView from '@/components/OrderManagementView';
import { useAdminData } from '@/hooks/useAdminData';

export default function AdminOrdersPage() {
  const { orders, refreshAll, loading } = useAdminData();

  if (loading) return <p className="text-zinc-500 text-sm">Loading orders…</p>;

  return <OrderManagementView orders={orders} onRefresh={refreshAll} />;
}