'use client';

import ProductManagementView from '@/components/ProductManagementView';
import { useAdminData } from '@/hooks/useAdminData';

export default function AdminProductsPage() {
  const { products, categories, refreshAll, setAdjustModalProduct, loading } = useAdminData();

  if (loading) return <p className="text-zinc-500 text-sm">Loading products…</p>;

  return (
    <ProductManagementView
      products={products}
      categories={categories}
      onRefresh={refreshAll}
      onOpenAdjustModal={(p) => setAdjustModalProduct(p)}
    />
  );
}