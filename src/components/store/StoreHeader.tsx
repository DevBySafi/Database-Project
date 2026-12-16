'use client';

import React, { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Search, ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import UserMenu from '@/components/store/UserMenu';

export default function StoreHeader() {
  const { cartCount, openCart } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState('');

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (pathname === '/') {
      router.push(q ? `/?q=${encodeURIComponent(q)}` : '/');
    } else {
      router.push(q ? `/?q=${encodeURIComponent(q)}` : '/');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex items-center gap-4 h-16">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white text-sm font-bold">
              SF
            </span>
            <span className="text-lg font-bold text-slate-900 tracking-tight">StockFlow</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 ml-4">
            <Link href="/" className="hover:text-slate-900">
              Shop
            </Link>
            <Link href="/#shop" className="hover:text-slate-900">
              Categories
            </Link>
            <Link href="/#shop" className="hover:text-slate-900">
              Deals
            </Link>
          </nav>

          <form onSubmit={onSearch} className="flex-1 max-w-xl mx-auto hidden sm:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:bg-white"
              />
            </div>
          </form>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={openCart}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50"
              aria-label="Open cart"
            >
              <ShoppingCart className="w-5 h-5 text-slate-700" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-900 px-1 text-[11px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
            <UserMenu />
          </div>
        </div>
      </div>
    </header>
  );
}