'use client';

import InventoryManagementView from '@/components/InventoryManagementView';
import { useAdminData } from '@/hooks/useAdminData';

export default function AdminInventoryPage() {
  const {
    products,
    summary,
    transactions,
    refreshAll,
    adjustModalProduct,
    setAdjustModalProduct,
    loading,
  } = useAdminData();

  if (loading) return <p className="text-zinc-500 text-sm">Loading inventory…</p>;

  return (
    <InventoryManagementView
      products={products}
      summary={summary}
      transactions={transactions}
      onRefresh={refreshAll}
      adjustModalProduct={adjustModalProduct}
      onCloseAdjustModal={() => setAdjustModalProduct(null)}
      onOpenAdjustModal={(p) => setAdjustModalProduct(p)}
    />
  );
}