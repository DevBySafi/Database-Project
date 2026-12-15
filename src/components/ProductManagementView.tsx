'use client';

import React, { useState } from 'react';
import { Product, Category } from '@/types';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Package,
  Layers,
  DollarSign,
  AlertTriangle,
  XCircle,
  CheckCircle,
  Tag,
  Code2,
  X,
  AlertCircle,
} from 'lucide-react';

interface ProductManagementViewProps {
  products: Product[];
  categories: Category[];
  onRefresh: () => void;
  onOpenAdjustModal: (product: Product) => void;
}

export default function ProductManagementView({
  products,
  categories,
  onRefresh,
  onOpenAdjustModal,
}: ProductManagementViewProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'in_stock' | 'low_stock' | 'out_of_stock'>('all');

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  // Form states
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formStock, setFormStock] = useState('10');
  const [formThreshold, setFormThreshold] = useState('5');
  const [formCategoryId, setFormCategoryId] = useState<number>(categories[0]?.category_id || 1);
  const [formSku, setFormSku] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Category form state
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [catError, setCatError] = useState<string | null>(null);

  // Delete notification/error state
  const [statusNotification, setStatusNotification] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Stats calculation
  const totalProducts = products.length;
  const inStockCount = products.filter((p) => p.stock_quantity > p.low_stock_threshold).length;
  const lowStockCount = products.filter(
    (p) => p.stock_quantity > 0 && p.stock_quantity <= p.low_stock_threshold
  ).length;
  const outOfStockCount = products.filter((p) => p.stock_quantity === 0).length;
  const totalValuation = products.reduce(
    (acc, p) => acc + parseFloat(String(p.price)) * p.stock_quantity,
    0
  );

  const filtered = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    const matchCat = selectedCategory === 'all' || p.category_id === selectedCategory;
    const matchStock =
      stockFilter === 'all' ||
      (stockFilter === 'in_stock' && p.stock_quantity > p.low_stock_threshold) ||
      (stockFilter === 'low_stock' &&
        p.stock_quantity > 0 &&
        p.stock_quantity <= p.low_stock_threshold) ||
      (stockFilter === 'out_of_stock' && p.stock_quantity === 0);
    return matchSearch && matchCat && matchStock;
  });

  const openAddModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormDescription('');
    setFormPrice('99.99');
    setFormStock('15');
    setFormThreshold('5');
    setFormCategoryId(categories[0]?.category_id || 1);
    setFormSku(`SKU-${Date.now().toString().slice(-6)}`);
    setFormImage('https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80');
    setFormError(null);
    setIsAddModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormName(p.name);
    setFormDescription(p.description || '');
    setFormPrice(String(p.price));
    setFormStock(String(p.stock_quantity));
    setFormThreshold(String(p.low_stock_threshold));
    setFormCategoryId(p.category_id);
    setFormSku(p.sku);
    setFormImage(p.image_url || '');
    setFormError(null);
    setIsAddModalOpen(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    try {
      const url = editingProduct
        ? `/api/products/${editingProduct.product_id}`
        : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const body = {
        name: formName,
        description: formDescription,
        price: parseFloat(formPrice),
        stock_quantity: parseInt(formStock, 10),
        low_stock_threshold: parseInt(formThreshold, 10),
        category_id: formCategoryId,
        sku: formSku,
        image_url: formImage,
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!data.success) {
        setFormError(data.error || 'Operation failed');
        setIsSubmitting(false);
        return;
      }

      setIsAddModalOpen(false);
      setStatusNotification({
        type: 'success',
        message: editingProduct
          ? `Product #${editingProduct.product_id} details updated in PostgreSQL.`
          : `New product '${formName}' added and initial inventory transaction recorded.`,
      });
      onRefresh();
    } catch {
      setFormError('Failed to communicate with database.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = async (productId: number, name: string) => {
    if (!confirm(`Are you sure you want to delete product '${name}'?`)) return;

    try {
      const res = await fetch(`/api/products/${productId}`, { method: 'DELETE' });
      const data = await res.json();

      if (!data.success) {
        setStatusNotification({
          type: 'error',
          message: data.error || 'Failed to delete product',
        });
        return;
      }

      setStatusNotification({
        type: 'success',
        message: data.message || `Product #${productId} deleted successfully.`,
      });
      onRefresh();
    } catch {
      setStatusNotification({
        type: 'error',
        message: 'Network error while attempting deletion.',
      });
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCatError(null);

    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category_name: newCatName,
          description: newCatDesc,
        }),
      });

      const data = await res.json();

      if (!data.success) {
        setCatError(data.error || 'Failed to create category');
        return;
      }

      setNewCatName('');
      setNewCatDesc('');
      setIsCategoryModalOpen(false);
      setStatusNotification({
        type: 'success',
        message: `Category '${data.data.category_name}' created in PostgreSQL.`,
      });
      onRefresh();
    } catch {
      setCatError('Error connecting to categories API');
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Banner & Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl space-y-1">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
            <Package className="w-4 h-4 text-indigo-400" />
            <span>Total Products</span>
          </div>
          <div className="text-2xl font-black text-white">{totalProducts}</div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl space-y-1">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>Healthy Stock</span>
          </div>
          <div className="text-2xl font-black text-emerald-400">{inStockCount}</div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl space-y-1">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>Low Stock Warnings</span>
          </div>
          <div className="text-2xl font-black text-amber-400">{lowStockCount}</div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl space-y-1">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
            <XCircle className="w-4 h-4 text-rose-400" />
            <span>Out of Stock</span>
          </div>
          <div className="text-2xl font-black text-rose-400">{outOfStockCount}</div>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-slate-900/60 border border-slate-800 p-4 rounded-2xl space-y-1">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
            <DollarSign className="w-4 h-4 text-violet-400" />
            <span>Inventory Valuation</span>
          </div>
          <div className="text-2xl font-black text-white">
            ${totalValuation.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {/* Notification banner */}
      {statusNotification && (
        <div
          className={`p-4 rounded-2xl border flex items-start justify-between gap-3 text-xs ${
            statusNotification.type === 'success'
              ? 'bg-emerald-950/80 border-emerald-800/80 text-emerald-200'
              : 'bg-rose-950/80 border-rose-800/80 text-rose-200'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {statusNotification.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
            )}
            <span className="leading-relaxed font-medium">{statusNotification.message}</span>
          </div>
          <button
            onClick={() => setStatusNotification(null)}
            className="text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-slate-900/40 p-4 rounded-2xl border border-slate-800">
        <div className="flex flex-1 items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product name or SKU..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) =>
              setSelectedCategory(e.target.value === 'all' ? 'all' : parseInt(e.target.value, 10))
            }
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.category_id} value={c.category_id}>
                {c.category_name}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Stock Levels</option>
            <option value="in_stock">In Stock (&gt; Threshold)</option>
            <option value="low_stock">Low Stock (1 - Threshold)</option>
            <option value="out_of_stock">Out of Stock (0)</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsCategoryModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Categories ({categories.length})</span>
          </button>

          <button
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800 font-semibold">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Stock Level</th>
                <th className="py-3 px-4">Threshold</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-500">
                    No products matching your search criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const isLow =
                    p.stock_quantity > 0 && p.stock_quantity <= p.low_stock_threshold;
                  const isOut = p.stock_quantity === 0;

                  return (
                    <tr key={p.product_id} className="hover:bg-slate-800/30 transition">
                      <td className="py-3 px-4 flex items-center gap-3">
                        <img
                          src={
                            p.image_url ||
                            'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&q=80'
                          }
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-cover bg-slate-950 flex-shrink-0"
                        />
                        <div>
                          <div className="font-bold text-white line-clamp-1">{p.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono">
                            ID #{p.product_id}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-400">{p.category_name}</td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-300">{p.sku}</td>
                      <td className="py-3 px-4 font-bold text-white font-mono">
                        ${parseFloat(String(p.price)).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold">
                        <span
                          className={`${
                            isOut
                              ? 'text-rose-400'
                              : isLow
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                          }`}
                        >
                          {p.stock_quantity} units
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-400">
                        {p.low_stock_threshold}
                      </td>
                      <td className="py-3 px-4">
                        {isOut ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800">
                            Out of Stock
                          </span>
                        ) : isLow ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800">
                            Low Stock
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                            In Stock
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onOpenAdjustModal(p)}
                            title="Adjust / Restock Quantity"
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white transition"
                          >
                            <Layers className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => openEditModal(p)}
                            title="Edit Product Details"
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.product_id, p.name)}
                            title="Delete Product (Checks Order Referential Integrity)"
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-xl bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-white">
                  {editingProduct ? 'Update Product Details' : 'Add New Product (Specification 1)'}
                </h3>
                <p className="text-xs text-slate-400">
                  {editingProduct
                    ? `Editing Product #${editingProduct.product_id}`
                    : 'Inserts new row into products table and records initial stock'}
                </p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-800 text-xs text-rose-200">
                {formError}
              </div>
            )}

            <form onSubmit={handleProductSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Aura Pro Wireless Headphones"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Category *</label>
                  <select
                    value={formCategoryId}
                    onChange={(e) => setFormCategoryId(parseInt(e.target.value, 10))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  >
                    {categories.map((c) => (
                      <option key={c.category_id} value={c.category_id}>
                        {c.category_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Price ($ USD) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    placeholder="99.99"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    {editingProduct ? 'Current Stock' : 'Initial Stock *'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Low Stock Threshold *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formThreshold}
                    onChange={(e) => setFormThreshold(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">SKU Code</label>
                  <input
                    type="text"
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    placeholder="ELEC-HP-001"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Product Description</label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Detailed specifications and product features..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Image URL</label>
                <input
                  type="url"
                  value={formImage}
                  onChange={(e) => setFormImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 text-xs"
                />
              </div>

              {/* SQL Code Preview */}
              <div className="p-3 bg-slate-900/90 rounded-2xl border border-slate-800 space-y-1">
                <div className="flex items-center gap-1.5 text-indigo-400 font-mono text-[10px] font-bold">
                  <Code2 className="w-3 h-3" />
                  <span>PREVIEW OF SQL QUERY TO EXECUTE:</span>
                </div>
                <pre className="text-[11px] font-mono text-slate-300 overflow-x-auto p-1.5">
                  {editingProduct
                    ? `UPDATE products SET name = $1, description = $2, price = $3, category_id = $4, sku = $5, low_stock_threshold = $6 WHERE product_id = ${editingProduct.product_id} RETURNING *;`
                    : `INSERT INTO products (name, description, price, stock_quantity, category_id, sku, low_stock_threshold, image_url) VALUES ('${formName || '...'}', ..., ${formPrice || '0'}, ${formStock || '0'}, ${formCategoryId}, '${formSku || '...'}', ${formThreshold || '5'}, ...) RETURNING *;`}
                </pre>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-600/25"
                >
                  {isSubmitting
                    ? 'Executing Query...'
                    : editingProduct
                    ? 'Save Changes'
                    : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Management Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-lg bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-white">Manage Product Categories</h3>
                <p className="text-xs text-slate-400">
                  Relational table: <code className="text-indigo-400 font-mono">categories</code> (1:M with products)
                </p>
              </div>
              <button
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {catError && (
              <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-800 text-xs text-rose-200">
                {catError}
              </div>
            )}

            {/* Existing Categories */}
            <div className="space-y-2 max-h-48 overflow-y-auto">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Existing Categories
              </span>
              <div className="space-y-1.5">
                {categories.map((c) => (
                  <div
                    key={c.category_id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs"
                  >
                    <div>
                      <span className="font-bold text-white">{c.category_name}</span>
                      <p className="text-[11px] text-slate-400">{c.description}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-800">
                      {c.product_count ?? 0} items
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Add Category Form */}
            <form onSubmit={handleAddCategory} className="space-y-3 border-t border-slate-800 pt-4 text-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Add New Category
              </span>
              <div>
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Category Name (e.g. Gaming Peripherals)"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <input
                  type="text"
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Short description..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/25"
              >
                Insert Category into Database
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
