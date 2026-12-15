'use client';

import React, { useState } from 'react';
import { Order, OrderItem } from '@/types';
import {
  ClipboardList,
  Search,
  Eye,
  CheckCircle2,
  Clock,
  Truck,
  Package,
  XCircle,
  AlertCircle,
  X,
  RotateCcw,
  ExternalLink,
} from 'lucide-react';

interface OrderManagementViewProps {
  orders: Order[];
  onRefresh: () => void;
}

export default function OrderManagementView({
  orders,
  onRefresh,
}: OrderManagementViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const statuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'] as const;

  const filteredOrders = orders.filter((o) => {
    const matchSearch =
      o.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_email.toLowerCase().includes(search.toLowerCase()) ||
      String(o.order_id).includes(search);
    const matchStatus = statusFilter === 'all' || o.order_status === statusFilter;
    return matchSearch && matchStatus;
  });

  const openOrderDetails = async (order: Order) => {
    setSelectedOrder(order);
    setStatusMessage(null);
    setLoadingItems(true);

    try {
      const res = await fetch(`/api/orders/${order.order_id}`);
      const data = await res.json();
      if (data.success) {
        setOrderItems(data.data.items);
      }
    } catch {
      // ignore
    } finally {
      setLoadingItems(false);
    }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!selectedOrder) return;
    setUpdatingStatus(true);
    setStatusMessage(null);

    try {
      const res = await fetch(`/api/orders/${selectedOrder.order_id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();

      if (!data.success) {
        setStatusMessage({ type: 'error', text: data.error || 'Failed to update order status' });
        setUpdatingStatus(false);
        return;
      }

      setStatusMessage({ type: 'success', text: data.message });
      setSelectedOrder((prev) => (prev ? { ...prev, order_status: newStatus as any } : null));
      onRefresh();
    } catch {
      setStatusMessage({ type: 'error', text: 'Network error updating order status' });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-950 text-amber-300 border border-amber-800">
            <Clock className="w-3.5 h-3.5" />
            Pending
          </span>
        );
      case 'Processing':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-950 text-indigo-300 border border-indigo-800">
            <Package className="w-3.5 h-3.5" />
            Processing
          </span>
        );
      case 'Shipped':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-950 text-blue-300 border border-blue-800">
            <Truck className="w-3.5 h-3.5" />
            Shipped
          </span>
        );
      case 'Delivered':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Delivered
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-950 text-rose-300 border border-rose-800">
            <XCircle className="w-3.5 h-3.5" />
            Cancelled
          </span>
        );
      default:
        return <span>{status}</span>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-slate-900/40 p-4 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-indigo-400" />
          <div>
            <h2 className="text-sm font-bold text-white">Order Management & Lifecycle</h2>
            <p className="text-xs text-slate-400">
              Tables: <code className="text-indigo-400 font-mono">orders</code> &{' '}
              <code className="text-indigo-400 font-mono">order_items</code> (1:M) with automated stock rollback
            </p>
          </div>
        </div>

        {/* Status Filters */}
        <div className="flex overflow-x-auto gap-1.5 scrollbar-none">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
              statusFilter === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            All Orders ({orders.length})
          </button>
          {statuses.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                statusFilter === st
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search orders by Order ID, customer name, or email..."
          className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Orders Table */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800 font-semibold">
              <tr>
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items / Units</th>
                <th className="py-3 px-4">Total Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Order Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium font-mono text-[11px]">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500 font-sans">
                    No orders matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((o) => (
                  <tr key={o.order_id} className="hover:bg-slate-800/30 transition">
                    <td className="py-3 px-4 font-bold text-indigo-400">#{o.order_id}</td>
                    <td className="py-3 px-4 font-sans">
                      <div className="font-bold text-white">{o.customer_name}</div>
                      <div className="text-[10px] text-slate-400">{o.customer_email}</div>
                    </td>
                    <td className="py-3 px-4 font-sans text-slate-300">
                      {o.total_items} item(s) • {o.total_units} unit(s)
                    </td>
                    <td className="py-3 px-4 font-bold text-emerald-400 text-xs">
                      ${parseFloat(String(o.total_amount)).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 font-sans">{getStatusBadge(o.order_status)}</td>
                    <td className="py-3 px-4 text-slate-400 font-sans">
                      {new Date(o.order_date).toLocaleDateString()} at{' '}
                      {new Date(o.order_date).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-4 text-right font-sans">
                      <button
                        onClick={() => openOrderDetails(o)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white transition font-semibold text-xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Manage</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details & Management Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-2xl bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-bold text-white">
                    Order Details #{selectedOrder.order_id}
                  </h3>
                  {getStatusBadge(selectedOrder.order_status)}
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Placed on {new Date(selectedOrder.order_date).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Status Feedback Message */}
            {statusMessage && (
              <div
                className={`p-3.5 rounded-xl border flex items-start gap-2.5 text-xs ${
                  statusMessage.type === 'success'
                    ? 'bg-emerald-950/80 border-emerald-800/80 text-emerald-200'
                    : 'bg-rose-950/80 border-rose-800/80 text-rose-200'
                }`}
              >
                {statusMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                )}
                <span className="leading-relaxed">{statusMessage.text}</span>
              </div>
            )}

            {/* Customer & Shipping Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-900/60 p-4 rounded-2xl border border-slate-800 text-xs">
              <div className="space-y-1">
                <span className="text-slate-400 font-semibold block text-[11px] uppercase tracking-wider">
                  Customer Information
                </span>
                <p className="text-white font-bold">{selectedOrder.customer_name}</p>
                <p className="text-slate-300 font-mono">{selectedOrder.customer_email}</p>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400 font-semibold block text-[11px] uppercase tracking-wider">
                  Shipping Destination
                </span>
                <p className="text-white leading-relaxed">{selectedOrder.shipping_address}</p>
              </div>
            </div>

            {/* Order Items Table */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Line Items (Table: order_items)
              </span>

              <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-900/30">
                {loadingItems ? (
                  <div className="py-8 text-center text-xs text-slate-400 animate-pulse">
                    Loading order line items...
                  </div>
                ) : (
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 border-b border-slate-800 font-semibold">
                      <tr>
                        <th className="py-2.5 px-3">Product</th>
                        <th className="py-2.5 px-3">SKU</th>
                        <th className="py-2.5 px-3">Unit Price</th>
                        <th className="py-2.5 px-3">Quantity</th>
                        <th className="py-2.5 px-3 text-right">Line Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 font-mono text-[11px]">
                      {orderItems.map((item) => (
                        <tr key={item.item_id}>
                          <td className="py-2.5 px-3 font-sans font-bold text-white flex items-center gap-2">
                            <img
                              src={
                                item.image_url ||
                                'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&q=80'
                              }
                              alt={item.product_name}
                              className="w-7 h-7 rounded-lg object-cover bg-slate-950 flex-shrink-0"
                            />
                            <span>{item.product_name}</span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-400">{item.sku}</td>
                          <td className="py-2.5 px-3 text-white">
                            ${parseFloat(String(item.unit_price)).toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3 text-indigo-400 font-bold">
                            × {item.quantity}
                          </td>
                          <td className="py-2.5 px-3 text-right font-bold text-white">
                            ${parseFloat(String(item.line_total)).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-slate-950 border-t border-slate-800 text-xs font-bold">
                      <tr>
                        <td colSpan={4} className="py-2.5 px-3 text-right text-slate-400">
                          Total Order Amount:
                        </td>
                        <td className="py-2.5 px-3 text-right text-emerald-400 text-sm font-mono">
                          ${parseFloat(String(selectedOrder.total_amount)).toFixed(2)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                )}
              </div>
            </div>

            {/* Lifecycle Status Management */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Update Order Status
                </span>
                <span className="text-[11px] text-slate-400">
                  Current: <strong className="text-indigo-400">{selectedOrder.order_status}</strong>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {statuses.map((st) => {
                  const isCurrent = selectedOrder.order_status === st;
                  return (
                    <button
                      key={st}
                      disabled={isCurrent || updatingStatus}
                      onClick={() => handleUpdateStatus(st)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-semibold transition border ${
                        isCurrent
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20 font-bold'
                          : st === 'Cancelled'
                          ? 'bg-slate-950 text-rose-400 border-rose-900/40 hover:bg-rose-950/60'
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>

              {/* Automatic Rollback Explanation */}
              <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-900/40 flex items-start gap-2.5 text-[11px] text-indigo-200">
                <RotateCcw className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  <strong>Advance DBMS Automated Rollback:</strong> Setting status to{' '}
                  <span className="text-rose-400 font-bold">Cancelled</span> automatically restores
                  all item quantities to <code className="font-mono text-indigo-300">products.stock_quantity</code>{' '}
                  and inserts audit records into <code className="font-mono text-indigo-300">inventory_transactions</code>{' '}
                  with transaction_type = <span className="font-mono font-bold text-emerald-400">&apos;RETURN&apos;</span>.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
