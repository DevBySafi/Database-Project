'use client';

import React from 'react';
import {
  ShoppingBag,
  Package,
  Layers,
  ClipboardList,
  Database,
  ShoppingCart,
  GraduationCap,
  Sparkles,
} from 'lucide-react';

export type NavTab = 'storefront' | 'products' | 'inventory' | 'orders' | 'sql';

interface NavbarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  cartCount: number;
  openCart: () => void;
  dbProvider: string;
}

export default function Navbar({
  activeTab,
  setActiveTab,
  cartCount,
  openCart,
  dbProvider,
}: NavbarProps) {
  const tabs = [
    { id: 'storefront', label: 'Storefront', icon: ShoppingBag, badge: 'Customer' },
    { id: 'products', label: 'Product Management', icon: Package, badge: 'Spec 1' },
    { id: 'inventory', label: 'Inventory & Stock', icon: Layers, badge: 'Spec 2' },
    { id: 'orders', label: 'Order Management', icon: ClipboardList, badge: 'Spec 3' },
    { id: 'sql', label: 'SQL Console & ERD', icon: Database, badge: 'DBMS Lab' },
  ] as const;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      {/* Top Academic Banner */}
      <div className="bg-gradient-to-r from-indigo-950/90 via-slate-900 to-violet-950/90 border-b border-indigo-900/40 px-4 py-1.5 text-xs text-indigo-200">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 font-semibold text-indigo-100 bg-indigo-900/60 px-2.5 py-0.5 rounded-full border border-indigo-700/50">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
              UMT Lahore • Advance DBMS Lab V14
            </span>
            <span className="hidden sm:inline text-slate-400">•</span>
            <span className="hidden sm:inline text-slate-300">
              Instructor: <strong className="text-white">Sir Abdullah Fiaz</strong>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-slate-300">
              Student: <strong className="text-white font-medium">Muhammad Safiullah</strong>{' '}
              <span className="text-indigo-300 font-mono">(F2023266820)</span>
            </span>
            <span className="inline-flex items-center gap-1.5 bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 px-2.5 py-0.5 rounded-full font-mono text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {dbProvider}
            </span>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('storefront')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-500 p-0.5 shadow-lg shadow-indigo-500/20 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-indigo-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white">StockFlow</h1>
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded">
                  v1.0 MVP
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                E-Commerce Inventory & Stock Management System
              </p>
            </div>
          </div>

          {/* Nav Tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-900/60 p-1 rounded-xl border border-slate-800/80">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as NavTab)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all relative ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.2 rounded tracking-wide ${
                      isActive
                        ? 'bg-indigo-700/80 text-indigo-100'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {tab.badge}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Cart Button */}
          <div className="flex items-center gap-2">
            <button
              onClick={openCart}
              className="relative flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 hover:text-white transition shadow-sm group"
              aria-label="View Cart"
            >
              <ShoppingCart className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-semibold hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="flex items-center justify-center min-w-5 h-5 px-1.5 text-[11px] font-bold text-white bg-indigo-600 rounded-full animate-bounce">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Tabs */}
        <div className="lg:hidden flex overflow-x-auto gap-1 pb-2 pt-1 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as NavTab)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                  isActive
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'text-slate-400 bg-slate-900/40 hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
