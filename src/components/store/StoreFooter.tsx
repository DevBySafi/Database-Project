'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import SystemInfoModal from '@/components/store/SystemInfoModal';

export default function StoreFooter() {
  const [infoOpen, setInfoOpen] = useState(false);

  return (
    <>
      <footer className="border-t border-slate-200 bg-slate-50 mt-auto">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
          <div>
            <p className="font-bold text-slate-900 text-base">StockFlow</p>
            <p className="mt-2 text-slate-600 leading-relaxed">
              Modern essentials for your wardrobe, workspace, and home—delivered with care.
            </p>
          </div>
          <div>
            <p className="font-semibold text-slate-900">Shop</p>
            <ul className="mt-3 space-y-2 text-slate-600">
              <li>
                <Link href="/#shop" className="hover:text-slate-900">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/#shop" className="hover:text-slate-900">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/#shop" className="hover:text-slate-900">
                  Best Sellers
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-slate-900">Support</p>
            <ul className="mt-3 space-y-2 text-slate-600">
              <li>Help Center</li>
              <li>Shipping & Returns</li>
              <li>Contact Us</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-slate-900">Account</p>
            <ul className="mt-3 space-y-2 text-slate-600">
              <li>
                <Link href="/login" className="hover:text-slate-900">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-slate-900">
                  Order History
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-slate-900">
                  Checkout
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-200 py-4 px-6 lg:px-12 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 max-w-7xl mx-auto">
          <p>© 2026 StockFlow. All rights reserved.</p>
          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            className="hover:text-slate-700 underline-offset-2 hover:underline"
          >
            System & DBMS Info
          </button>
        </div>
      </footer>
      <SystemInfoModal open={infoOpen} onClose={() => setInfoOpen(false)} />
    </>
  );
}