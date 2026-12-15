'use client';

import React, { useState, useMemo } from 'react';
import { Product, Category } from '@/types';
import {
  Search,
  ShoppingCart,
  Check,
  AlertTriangle,
  XCircle,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';

interface StorefrontViewProps {
  products: Product[];
  categories: Category[];
  addToCart: (product: Product) => void;
  cartQuantities: Record<number, number>;
  loading: boolean;
}

export default function StorefrontView({
  products,
  categories,
  addToCart,
  cartQuantities,
  loading,
}: StorefrontViewProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'in_stock' | 'low_stock'>('all');

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(search.toLowerCase()));

      const matchCategory =
        selectedCategory === 'all' || p.category_id === selectedCategory;

      const matchStock =
        stockFilter === 'all' ||
        (stockFilter === 'in_stock' && p.stock_quantity > p.low_stock_threshold) ||
        (stockFilter === 'low_stock' &&
          p.stock_quantity > 0 &&
          p.stock_quantity <= p.low_stock_threshold);

      return matchSearch && matchCategory && matchStock;
    });
  }, [products, search, selectedCategory, stockFilter]);

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900/60 via-slate-900 to-slate-950 border border-indigo-500/20 p-6 sm:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-12 w-80 h-80 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Specification 3: Customer Storefront & Real-time Stock Sync</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Discover Premium Goods with Guaranteed Real-time Stock
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Browse our catalog with live stock tracking. Inventory levels are atomically verified
            with PostgreSQL queries to guarantee overselling prevention during checkout.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-slate-900/40 p-4 rounded-2xl border border-slate-800">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name, SKU, or keyword..."
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
          />
        </div>

        {/* Stock Filter Pills */}
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-400 hidden sm:block" />
          <button
            onClick={() => setStockFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              stockFilter === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            All Stock
          </button>
          <button
            onClick={() => setStockFilter('in_stock')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              stockFilter === 'in_stock'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            In Stock
          </button>
          <button
            onClick={() => setStockFilter('low_stock')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              stockFilter === 'low_stock'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            Low Stock Alerts
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-none">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition border ${
            selectedCategory === 'all'
              ? 'bg-white text-slate-950 border-white shadow-lg shadow-white/10'
              : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
          }`}
        >
          All Categories ({products.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.category_id}
            onClick={() => setSelectedCategory(cat.category_id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition border ${
              selectedCategory === cat.category_id
                ? 'bg-white text-slate-950 border-white shadow-lg shadow-white/10'
                : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            {cat.category_name}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 space-y-4 animate-pulse"
            >
              <div className="w-full h-48 bg-slate-800/60 rounded-xl" />
              <div className="h-4 bg-slate-800 rounded w-3/4" />
              <div className="h-3 bg-slate-800/60 rounded w-1/2" />
              <div className="flex justify-between items-center pt-2">
                <div className="h-6 bg-slate-800 rounded w-20" />
                <div className="h-8 bg-slate-800 rounded w-28" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/20 rounded-3xl border border-slate-800/80 p-8">
          <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No products found</h3>
          <p className="text-sm text-slate-400 mt-1">
            Try adjusting your search query or selecting a different category filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((p) => {
            const inCart = cartQuantities[p.product_id] || 0;
            const remaining = p.stock_quantity - inCart;
            const isOutOfStock = p.stock_quantity === 0;
            const isLowStock =
              p.stock_quantity > 0 && p.stock_quantity <= p.low_stock_threshold;
            const isCartMaxed = remaining <= 0;

            return (
              <div
                key={p.product_id}
                className="group flex flex-col justify-between rounded-2xl bg-slate-900/50 hover:bg-slate-900/80 border border-slate-800/80 hover:border-slate-700 transition-all duration-200 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-indigo-500/5"
              >
                <div>
                  {/* Thumbnail & Badges */}
                  <div className="relative aspect-video sm:aspect-square w-full overflow-hidden bg-slate-950">
                    <img
                      src={
                        p.image_url ||
                        'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&q=80'
                      }
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Stock Status Badge */}
                    <div className="absolute top-3 right-3">
                      {isOutOfStock ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-950/90 text-rose-300 border border-rose-800/80 shadow-md backdrop-blur-md">
                          <XCircle className="w-3.5 h-3.5" />
                          Out of Stock
                        </span>
                      ) : isLowStock ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-950/90 text-amber-300 border border-amber-800/80 shadow-md backdrop-blur-md animate-pulse">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Low Stock: {p.stock_quantity} left!
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-950/90 text-emerald-300 border border-emerald-800/80 shadow-md backdrop-blur-md">
                          <Check className="w-3.5 h-3.5" />
                          In Stock: {p.stock_quantity}
                        </span>
                      )}
                    </div>

                    {/* Category pill */}
                    <div className="absolute bottom-3 left-3">
                      <span className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-950/80 text-slate-300 border border-slate-800/80 backdrop-blur-md">
                        {p.category_name}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                      <span>SKU: {p.sku}</span>
                      <span>ID #{p.product_id}</span>
                    </div>

                    <h3 className="text-base font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-1">
                      {p.name}
                    </h3>

                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {p.description || 'No description provided.'}
                    </p>
                  </div>
                </div>

                {/* Footer / Price & Add to Cart */}
                <div className="p-5 pt-0 border-t border-slate-800/50 flex items-center justify-between mt-4">
                  <div>
                    <span className="text-xs text-slate-400 block font-medium">Price</span>
                    <span className="text-xl font-black text-white tracking-tight">
                      ${parseFloat(String(p.price)).toFixed(2)}
                    </span>
                  </div>

                  <button
                    onClick={() => addToCart(p)}
                    disabled={isOutOfStock || isCartMaxed}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all shadow-sm ${
                      isOutOfStock
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : isCartMaxed
                        ? 'bg-amber-950 text-amber-300 border border-amber-800 cursor-not-allowed'
                        : inCart > 0
                        ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20'
                        : 'bg-white hover:bg-slate-200 text-slate-950'
                    }`}
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>
                      {isOutOfStock
                        ? 'Sold Out'
                        : isCartMaxed
                        ? `Maxed (${inCart})`
                        : inCart > 0
                        ? `Add More (${inCart})`
                        : 'Add to Cart'}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
