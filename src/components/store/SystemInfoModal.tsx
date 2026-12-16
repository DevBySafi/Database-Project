'use client';

import React from 'react';
import { X } from 'lucide-react';

export default function SystemInfoModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/50"
        aria-label="Close"
        onClick={onClose}
      />
      <div className="relative max-w-lg w-full rounded-xl bg-white p-6 shadow-xl border border-slate-200">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"
        >
          <X className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold text-slate-900">System & DBMS Info</h2>
        <p className="mt-3 text-sm text-slate-600 leading-relaxed">
          StockFlow is an e-commerce platform with PostgreSQL-backed inventory, atomic checkout
          transactions, and real-time stock management. Originally developed as an Advance Database
          Management System lab project (UMT Lahore).
        </p>
        <p className="mt-2 text-xs text-slate-500">
          Muhammad Safiullah (F2023266820) · Supervised by Sir Abdullah Fiaz
        </p>
      </div>
    </div>
  );
}