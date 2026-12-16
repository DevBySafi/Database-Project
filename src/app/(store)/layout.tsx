import React from 'react';

export const instant = false;

import { CartProvider } from '@/context/CartContext';
import StoreHeader from '@/components/store/StoreHeader';
import StoreFooter from '@/components/store/StoreFooter';
import CartDrawer from '@/components/CartDrawer';
import NavigationProgress from '@/components/store/NavigationProgress';

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col bg-white text-slate-900">
        <NavigationProgress />
        <StoreHeader />
        <main className="flex-1 max-w-7xl w-full mx-auto px-6 lg:px-12 py-8">{children}</main>
        <StoreFooter />
        <CartDrawer />
      </div>
    </CartProvider>
  );
}