'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Order } from '@/types';
import { PageSkeleton } from '@/components/ui/PageSkeleton';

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
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/orders?mine=true')
      .then(async (res) => {
        const data = await res.json();
        if (data.success) setOrders(data.data);
        else if (res.status === 401) setError('Please sign in to view your orders.');
        else setError(data.error || 'Could not load orders.');
      })
      .catch(() => setError('Could not load orders.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <PageSkeleton lines={5} />;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
        <p className="text-sm text-slate-500 mt-1">Track status and history for your purchases.</p>
      </div>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {!error && orders.length === 0 ? (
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
              className="rounded-xl border border-slate-200 p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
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
                <p className="font-bold text-slate-900 w-full sm:w-auto sm:ml-auto">
                  ${parseFloat(String(order.total_amount)).toFixed(2)}
                </p>
              </div>

              {order.status_note && (
                <p className="text-sm text-slate-600 bg-slate-50 rounded-lg px-3 py-2">
                  {order.status_note}
                </p>
              )}

              {order.order_status === 'Shipped' && (order.tracking_id || order.courier_name) && (
                <div className="text-sm text-slate-700">
                  {order.courier_name && <span className="font-medium">{order.courier_name}</span>}
                  {order.tracking_id && (
                    <span>
                      {order.courier_name ? ' · ' : ''}
                      Tracking: <span className="font-mono">{order.tracking_id}</span>
                    </span>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}