'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Navbar, { NavTab } from '@/components/Navbar';
import StorefrontView from '@/components/StorefrontView';
import ProductManagementView from '@/components/ProductManagementView';
import InventoryManagementView from '@/components/InventoryManagementView';
import OrderManagementView from '@/components/OrderManagementView';
import SqlInspectorView from '@/components/SqlInspectorView';
import CartDrawer from '@/components/CartDrawer';
import {
  Product,
  Category,
  Order,
  InventoryTransaction,
  InventorySummary,
  CartItem,
  QueryLog,
} from '@/types';

export default function Home() {
  const [activeTab, setActiveTab] = useState<NavTab>('storefront');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [summary, setSummary] = useState<InventorySummary | null>(null);
  const [queryLogs, setQueryLogs] = useState<QueryLog[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [adjustModalProduct, setAdjustModalProduct] = useState<Product | null>(null);
  const [dbProvider, setDbProvider] = useState<string>('PostgreSQL Ready');

  // Load products
  const loadProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.success) {
        setProducts(data.data);
      }
    } catch {
      // ignore
    }
  }, []);

  // Load categories
  const loadCategories = useCallback(async () => {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      if (data.success) {
        setCategories(data.data);
      }
    } catch {
      // ignore
    }
  }, []);

  // Load inventory summary & transactions
  const loadInventory = useCallback(async () => {
    try {
      const [invRes, txRes] = await Promise.all([
        fetch('/api/inventory'),
        fetch('/api/inventory/transactions'),
      ]);
      const invData = await invRes.json();
      const txData = await txRes.json();

      if (invData.success) {
        setSummary(invData.data.summary);
      }
      if (txData.success) {
        setTransactions(txData.data);
      }
    } catch {
      // ignore
    }
  }, []);

  // Load orders
  const loadOrders = useCallback(async () => {
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      if (data.success) {
        setOrders(data.data);
      }
    } catch {
      // ignore
    }
  }, []);

  // Load SQL Query logs
  const loadLogs = useCallback(async () => {
    try {
      const res = await fetch('/api/sql/logs');
      const data = await res.json();
      if (data.success) {
        setQueryLogs(data.data);
        if (data.data.length > 0 && data.data[0].source) {
          setDbProvider(data.data[0].source);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Refresh all data
  const refreshAll = useCallback(async () => {
    await Promise.all([
      loadProducts(),
      loadCategories(),
      loadInventory(),
      loadOrders(),
      loadLogs(),
    ]);
  }, [loadProducts, loadCategories, loadInventory, loadOrders, loadLogs]);

  useEffect(() => {
    setLoading(true);
    refreshAll().finally(() => setLoading(false));
  }, [refreshAll]);

  // Cart operations
  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.product_id === product.product_id);
      if (existing) {
        if (existing.quantity >= product.stock_quantity) return prev;
        return prev.map((item) =>
          item.product.product_id === product.product_id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateCartQuantity = (productId: number, newQty: number) => {
    if (newQty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.product.product_id === productId) {
          const maxAllowed = item.product.stock_quantity;
          return { ...item, quantity: Math.min(newQty, maxAllowed) };
        }
        return item;
      })
    );
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.product_id !== productId));
  };

  const clearCart = () => setCart([]);

  const cartQuantities = cart.reduce((acc, item) => {
    acc[item.product.product_id] = item.quantity;
    return acc;
  }, {} as Record<number, number>);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleOrderPlaced = () => {
    refreshAll();
  };

  const handleResetDatabase = async () => {
    const res = await fetch('/api/sql/seed', { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      await refreshAll();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      {/* Sticky Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartCount={cartCount}
        openCart={() => setIsCartOpen(true)}
        dbProvider={dbProvider}
      />

      {/* Main View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'storefront' && (
          <StorefrontView
            products={products}
            categories={categories}
            addToCart={addToCart}
            cartQuantities={cartQuantities}
            loading={loading}
          />
        )}

        {activeTab === 'products' && (
          <ProductManagementView
            products={products}
            categories={categories}
            onRefresh={refreshAll}
            onOpenAdjustModal={(p) => setAdjustModalProduct(p)}
          />
        )}

        {activeTab === 'inventory' && (
          <InventoryManagementView
            products={products}
            summary={summary}
            transactions={transactions}
            onRefresh={refreshAll}
            adjustModalProduct={adjustModalProduct}
            onCloseAdjustModal={() => setAdjustModalProduct(null)}
            onOpenAdjustModal={(p) => setAdjustModalProduct(p)}
          />
        )}

        {activeTab === 'orders' && (
          <OrderManagementView orders={orders} onRefresh={refreshAll} />
        )}

        {activeTab === 'sql' && (
          <SqlInspectorView
            queryLogs={queryLogs}
            onRefreshLogs={loadLogs}
            onResetDatabase={handleResetDatabase}
            dbProvider={dbProvider}
          />
        )}
      </main>

      {/* Cart Drawer Modal */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        updateQuantity={updateCartQuantity}
        removeFromCart={removeFromCart}
        clearCart={clearCart}
        onOrderPlaced={handleOrderPlaced}
      />

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-6 text-xs text-slate-500 text-center">
        <div className="max-w-7xl mx-auto px-4 space-y-1">
          <p className="text-slate-400 font-medium">
            StockFlow E-Commerce & Inventory Management System • Advance Database Management System
            Lab V14
          </p>
          <p>
            Developed by <strong className="text-slate-300">Muhammad Safiullah</strong> (Roll No:{' '}
            <span className="font-mono text-indigo-400">F2023266820</span>) • Supervised by{' '}
            <strong className="text-slate-300">Sir Abdullah Fiaz</strong> (abdullah.fiaz@umt.edu.pk)
          </p>
          <p className="text-[11px] text-slate-600">
            University of Management and Technology (UMT), Lahore Campus • Department of Computer Science
          </p>
        </div>
      </footer>
    </div>
  );
}
