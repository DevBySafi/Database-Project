'use client';

import React, { useState } from 'react';
import { Product, InventoryTransaction, InventorySummary } from '@/types';
import {
  Layers,
  TrendingUp,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  History,
  RefreshCw,
  Search,
  Code2,
  X,
  Package,
  CheckCircle2,
  ShieldAlert,
  Sliders,
} from 'lucide-react';

interface InventoryManagementViewProps {
  products: Product[];
  summary: InventorySummary | null;
  transactions: InventoryTransaction[];
  onRefresh: () => void;
  adjustModalProduct: Product | null;
  onCloseAdjustModal: () => void;
  onOpenAdjustModal: (product: Product) => void;
}

export default function InventoryManagementView({
  products,
  summary,
  transactions,
  onRefresh,
  adjustModalProduct,
  onCloseAdjustModal,
  onOpenAdjustModal,
}: InventoryManagementViewProps) {
  // Modal state
  const [selectedProductId, setSelectedProductId] = useState<number>(
    adjustModalProduct?.product_id || products[0]?.product_id || 1
  );
  const [transactionType, setTransactionType] = useState<
    'IN' | 'OUT' | 'RETURN' | 'DAMAGE' | 'ADJUSTMENT'
  >('IN');
  const [quantity, setQuantity] = useState('10');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Filter states for transaction log
  const [txSearch, setTxSearch] = useState('');
  const [txTypeFilter, setTxTypeFilter] = useState<string>('all');

  // Low stock products
  const lowStockProducts = products.filter(
    (p) => p.stock_quantity <= p.low_stock_threshold
  );

  const selectedProduct =
    products.find((p) => p.product_id === selectedProductId) || products[0];

  const currentStock = selectedProduct ? selectedProduct.stock_quantity : 0;
  const numQty = parseInt(quantity || '0', 10);

  let projectedStock = currentStock;
  if (transactionType === 'IN' || transactionType === 'RETURN') {
    projectedStock = currentStock + numQty;
  } else if (transactionType === 'OUT' || transactionType === 'DAMAGE') {
    projectedStock = Math.max(0, currentStock - numQty);
  } else if (transactionType === 'ADJUSTMENT') {
    projectedStock = numQty;
  }

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/inventory/adjust', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: selectedProductId,
          transaction_type: transactionType,
          quantity: numQty,
          notes,
        }),
      });

      const data = await res.json();

      if (!data.success) {
        setModalError(data.error || 'Failed to update stock');
        setIsSubmitting(false);
        return;
      }

      onCloseAdjustModal();
      onRefresh();
    } catch {
      setModalError('Network error connecting to database');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredTransactions = transactions.filter((tx) => {
    const matchSearch =
      tx.product_name.toLowerCase().includes(txSearch.toLowerCase()) ||
      tx.sku.toLowerCase().includes(txSearch.toLowerCase()) ||
      (tx.notes && tx.notes.toLowerCase().includes(txSearch.toLowerCase()));
    const matchType = txTypeFilter === 'all' || tx.transaction_type === txTypeFilter;
    return matchSearch && matchType;
  });

  return (
    <div className="space-y-8">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Total Stock Units</span>
            <Layers className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-black text-white">
            {summary?.total_units_in_stock ?? 0}
          </div>
          <p className="text-[11px] text-slate-500">Across {summary?.total_products ?? 0} products</p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Inventory Valuation</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-emerald-400">
            $
            {parseFloat(String(summary?.total_inventory_valuation || '0')).toLocaleString(
              'en-US',
              { minimumFractionDigits: 2, maximumFractionDigits: 2 }
            )}
          </div>
          <p className="text-[11px] text-slate-500">Cost valuation (Price × Quantity)</p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Low Stock Warnings</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-black text-amber-400">
            {summary?.low_stock_count ?? 0}
          </div>
          <p className="text-[11px] text-amber-300/80">Stock ≤ Low Stock Threshold</p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Out of Stock</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-3xl font-black text-rose-400">
            {summary?.out_of_stock_count ?? 0}
          </div>
          <p className="text-[11px] text-rose-300/80">Zero inventory remaining</p>
        </div>
      </div>

      {/* Urgent Low-Stock Alerts Banner */}
      {lowStockProducts.length > 0 && (
        <div className="p-5 rounded-3xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-amber-950/20 border border-amber-800/40 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
              <AlertTriangle className="w-4 h-4" />
              <span>Specification 2: Urgent Low-Stock Restock Monitor ({lowStockProducts.length})</span>
            </div>
            <span className="text-xs text-slate-400">
              Threshold alert triggered automatically by PostgreSQL query
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStockProducts.map((p) => {
              const isOut = p.stock_quantity === 0;
              return (
                <div
                  key={p.product_id}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950/80 border border-amber-800/30 gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={
                        p.image_url ||
                        'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&q=80'
                      }
                      alt={p.name}
                      className="w-10 h-10 rounded-xl object-cover flex-shrink-0 bg-slate-900"
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-white truncate">{p.name}</h4>
                      <p className="text-[10px] text-slate-400 font-mono">
                        SKU: {p.sku} • Threshold: {p.low_stock_threshold}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <span
                      className={`text-xs font-black font-mono ${
                        isOut ? 'text-rose-400' : 'text-amber-400'
                      }`}
                    >
                      {p.stock_quantity} left
                    </span>
                    <button
                      onClick={() => onOpenAdjustModal(p)}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold shadow-sm"
                    >
                      Restock
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Manual Stock Adjustment & Audit Log Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-slate-900/40 p-4 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="text-sm font-bold text-white">
                Incoming & Outgoing Stock Audit Trail
              </h3>
              <p className="text-xs text-slate-400">
                Table: <code className="text-indigo-400 font-mono">inventory_transactions</code> (1:M with products)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenAdjustModal(products[0])}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 transition"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Record Stock Transaction</span>
            </button>
            <button
              onClick={onRefresh}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
              title="Refresh Audit Logs"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={txSearch}
              onChange={(e) => setTxSearch(e.target.value)}
              placeholder="Search audit logs by product name, SKU, or notes..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={txTypeFilter}
            onChange={(e) => setTxTypeFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Transaction Types</option>
            <option value="IN">IN (Incoming / Restock)</option>
            <option value="SALE">SALE (Customer Order Deductions)</option>
            <option value="OUT">OUT (Manual Outgoing / Deductions)</option>
            <option value="RETURN">RETURN (Customer Returns)</option>
            <option value="DAMAGE">DAMAGE (Damaged Write-offs)</option>
            <option value="ADJUSTMENT">ADJUSTMENT (Audit Reconciliation)</option>
          </select>
        </div>

        {/* Transactions Table */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800 font-semibold">
                <tr>
                  <th className="py-3 px-4">Tx ID</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Units Changed</th>
                  <th className="py-3 px-4">Notes / Reference</th>
                  <th className="py-3 px-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium font-mono text-[11px]">
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500 font-sans">
                      No inventory transactions found matching criteria.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((tx) => {
                    const isPositive =
                      tx.transaction_type === 'IN' || tx.transaction_type === 'RETURN';

                    return (
                      <tr key={tx.transaction_id} className="hover:bg-slate-800/30 transition">
                        <td className="py-3 px-4 text-slate-500">#{tx.transaction_id}</td>
                        <td className="py-3 px-4 text-white font-sans font-bold">
                          {tx.product_name}
                        </td>
                        <td className="py-3 px-4 text-slate-400">{tx.sku}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              tx.transaction_type === 'IN'
                                ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                                : tx.transaction_type === 'SALE'
                                ? 'bg-indigo-950 text-indigo-300 border-indigo-800'
                                : tx.transaction_type === 'RETURN'
                                ? 'bg-blue-950 text-blue-300 border-blue-800'
                                : tx.transaction_type === 'DAMAGE'
                                ? 'bg-rose-950 text-rose-300 border-rose-800'
                                : 'bg-amber-950 text-amber-300 border-amber-800'
                            }`}
                          >
                            {tx.transaction_type}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-bold">
                          <span
                            className={`flex items-center gap-1 ${
                              isPositive ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {isPositive ? (
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            ) : (
                              <ArrowDownRight className="w-3.5 h-3.5" />
                            )}
                            {isPositive ? `+${tx.quantity}` : `-${tx.quantity}`}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-sans text-slate-300">
                          {tx.notes || '—'}
                        </td>
                        <td className="py-3 px-4 text-right text-slate-400">
                          {new Date(tx.transaction_date).toLocaleString()}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Stock Adjustment Modal */}
      {adjustModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-lg bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-white">
                  Update Stock Quantity (Specification 2)
                </h3>
                <p className="text-xs text-slate-400">
                  Updates <code className="text-indigo-400 font-mono">products.stock_quantity</code> & logs into <code className="text-indigo-400 font-mono">inventory_transactions</code>
                </p>
              </div>
              <button
                onClick={onCloseAdjustModal}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-800 text-xs text-rose-200">
                {modalError}
              </div>
            )}

            <form onSubmit={handleAdjustSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Select Product</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(parseInt(e.target.value, 10))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-medium"
                >
                  {products.map((p) => (
                    <option key={p.product_id} value={p.product_id}>
                      {p.name} (Current Stock: {p.stock_quantity} units)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Transaction Type *
                  </label>
                  <select
                    value={transactionType}
                    onChange={(e) => setTransactionType(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-medium"
                  >
                    <option value="IN">IN: Incoming Restock (+)</option>
                    <option value="OUT">OUT: Outgoing Deduction (-)</option>
                    <option value="RETURN">RETURN: Customer Return (+)</option>
                    <option value="DAMAGE">DAMAGE: Damaged Write-off (-)</option>
                    <option value="ADJUSTMENT">ADJUSTMENT: Set Absolute Count (=)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    {transactionType === 'ADJUSTMENT' ? 'New Target Stock *' : 'Units Quantity *'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono font-bold"
                  />
                </div>
              </div>

              {/* Stock Preview Pill */}
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">Stock Calculation:</span>
                <div className="font-mono font-bold space-x-2">
                  <span className="text-slate-400">{currentStock}</span>
                  <span className="text-indigo-400">
                    {transactionType === 'IN' || transactionType === 'RETURN'
                      ? `+ ${numQty}`
                      : transactionType === 'ADJUSTMENT'
                      ? `→ ${numQty}`
                      : `- ${numQty}`}
                  </span>
                  <span className="text-white">=</span>
                  <span className="text-emerald-400 text-sm font-black">{projectedStock} units</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Reason / Notes</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Supplier container restock PO-4091"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Live SQL Preview */}
              <div className="p-3 bg-slate-900/90 rounded-2xl border border-slate-800 space-y-1">
                <div className="flex items-center gap-1.5 text-indigo-400 font-mono text-[10px] font-bold">
                  <Code2 className="w-3 h-3" />
                  <span>ACID TRANSACTION TO EXECUTE:</span>
                </div>
                <pre className="text-[11px] font-mono text-slate-300 overflow-x-auto p-1.5 leading-relaxed">
                  {`BEGIN;\nUPDATE products SET stock_quantity = ${projectedStock} WHERE product_id = ${selectedProductId};\nINSERT INTO inventory_transactions (product_id, transaction_type, quantity, notes, transaction_date) VALUES (${selectedProductId}, '${transactionType}', ${numQty}, '${notes || 'Manual stock update'}', CURRENT_TIMESTAMP);\nCOMMIT;`}
                </pre>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onCloseAdjustModal}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-600/25"
                >
                  {isSubmitting ? 'Committing Transaction...' : 'Execute Stock Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
