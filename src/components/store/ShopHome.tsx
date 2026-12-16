'use client';

import React, { useCallback, useEffect, useState } from 'react';
import StoreCatalog from '@/components/store/StoreCatalog';
import { Category, Product } from '@/types';

export default function ShopHome({ searchQuery }: { searchQuery: string }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [pRes, cRes] = await Promise.all([fetch('/api/products'), fetch('/api/categories')]);
      const pData = await pRes.json();
      const cData = await cRes.json();
      if (pData.success) setProducts(pData.data);
      if (cData.success) setCategories(cData.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <StoreCatalog
      products={products}
      categories={categories}
      loading={loading}
      searchQuery={searchQuery}
    />
  );
}