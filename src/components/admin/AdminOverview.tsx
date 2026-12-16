'use client';

import React from 'react';
import { InventorySummary, Order, Product } from '@/types';

export default function AdminOverview({
  orders,
  products,
  summary,
}: {
  orders: Order[];
  products: Product[];
  summary: InventorySummary | null;
}) {
  const revenue = orders.reduce(
    (sum, o) => sum + parseFloat(String(o.total_amount)),
    0
  );
  const lowStock = summary
    ? parseInt(String(summary.low_stock_count), 10)
    : products.filter((p) => p.stock_quantity > 0 && p.stock_quantity <= p.low_stock_threshold).length;

  const cards = [
    { label: 'Total Revenue', value: `$${revenue.toFixed(2)}` },
    { label: 'Total Orders', value: String(orders.length) },
    { label: 'Active Products', value: String(products.length) },
    { label: 'Low Stock Alerts', value: String(lowStock) },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5"
          >
            <p className="text-xs font-medium text-zinc-500">{card.label}</p>
            <p className="mt-2 text-2xl font-bold text-white">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-zinc-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-800">
          <h2 className="text-sm font-semibold text-white">Recent Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-900/80 text-zinc-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">Order</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 8).map((order) => (
                <tr key={order.order_id} className="border-t border-zinc-800 text-zinc-300">
                  <td className="px-5 py-3 font-mono">#{order.order_id}</td>
                  <td className="px-5 py-3">{order.customer_name}</td>
                  <td className="px-5 py-3">{order.order_status}</td>
                  <td className="px-5 py-3 text-right font-medium text-white">
                    ${parseFloat(String(order.total_amount)).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
