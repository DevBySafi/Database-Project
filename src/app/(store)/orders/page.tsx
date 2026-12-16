'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Order } from '@/types';

const statusStyles: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-100',
  Processing: 'bg-blue-50 text-blue-800 border-blue-100',
  Shipped: 'bg-indigo-50 text-indigo-800 border-indigo-100',
  Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-100',
  Cancelled: 'bg-red-50 text-red-800 border-red-100',
};

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/orders?mine=true')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setOrders(data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
        <p className="text-sm text-slate-500 mt-1">Track status and history for your purchases.</p>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading orders…</p>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border border-slate-200 p-8 text-center">
          <p className="font-medium text-slate-900">No orders yet</p>
          <Link href="/" className="text-sm text-slate-600 underline mt-2 inline-block">
            Start shopping
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li
              key={order.order_id}
              className="rounded-xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <p className="font-semibold text-slate-900">Order #{order.order_id}</p>
                <p className="text-sm text-slate-500">
                  {new Date(order.order_date).toLocaleString()}
                </p>
              </div>
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                  statusStyles[order.order_status] ?? 'bg-slate-50 text-slate-700'
                }`}
              >
                {order.order_status}
              </span>
              <p className="font-bold text-slate-900">
                ${parseFloat(String(order.total_amount)).toFixed(2)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}