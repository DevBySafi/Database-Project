'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Category,
  InventorySummary,
  InventoryTransaction,
  Order,
  Product,
} from '@/types';

export function useAdminData() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [summary, setSummary] = useState<InventorySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [adjustModalProduct, setAdjustModalProduct] = useState<Product | null>(null);

  const refreshAll = useCallback(async () => {
    const [pRes, cRes, oRes, invRes, txRes] = await Promise.all([
      fetch('/api/products'),
      fetch('/api/categories'),
      fetch('/api/orders'),
      fetch('/api/inventory'),
      fetch('/api/inventory/transactions'),
    ]);
    const [pData, cData, oData, invData, txData] = await Promise.all([
      pRes.json(),
      cRes.json(),
      oRes.json(),
      invRes.json(),
      txRes.json(),
    ]);
    if (pData.success) setProducts(pData.data);
    if (cData.success) setCategories(cData.data);
    if (oData.success) setOrders(oData.data);
    if (invData.success) setSummary(invData.data.summary);
    if (txData.success) setTransactions(txData.data);
  }, []);

  useEffect(() => {
    setLoading(true);
    refreshAll().finally(() => setLoading(false));
  }, [refreshAll]);

  return {
    products,
    categories,
    orders,
    transactions,
    summary,
    loading,
    refreshAll,
    adjustModalProduct,
    setAdjustModalProduct,
  };
}