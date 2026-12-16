'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Product, Category } from '@/types';
import { useCart } from '@/context/CartContext';
import ProductImage from '@/components/store/ProductImage';
import { ShoppingCart, ChevronDown } from 'lucide-react';

type SortKey = 'featured' | 'price_asc' | 'price_desc' | 'newest';

interface StoreCatalogProps {
  products: Product[];
  categories: Category[];
  loading: boolean;
  searchQuery?: string;
}

export default function StoreCatalog({
  products,
  categories,
  loading,
  searchQuery = '',
}: StoreCatalogProps) {
  const { addToCart, cartQuantities } = useCart();
  const [search, setSearch] = useState(searchQuery);
  const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all');
  const [sort, setSort] = useState<SortKey>('featured');

  useEffect(() => {
    setSearch(searchQuery);
  }, [searchQuery]);

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(search.toLowerCase()));
      const matchCategory =
        selectedCategory === 'all' || p.category_id === selectedCategory;
      return matchSearch && matchCategory;
    });

    list = [...list].sort((a, b) => {
      if (sort === 'price_asc')
        return parseFloat(String(a.price)) - parseFloat(String(b.price));
      if (sort === 'price_desc')
        return parseFloat(String(b.price)) - parseFloat(String(a.price));
      if (sort === 'newest')
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      return a.product_id - b.product_id;
    });

    return list;
  }, [products, search, selectedCategory, sort]);

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl bg-slate-900 text-white">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&q=80')] bg-cover bg-center opacity-30" />
        <div className="relative px-6 py-16 sm:px-12 sm:py-20 lg:py-24 max-w-2xl">
          <p className="text-sm font-medium text-slate-300 uppercase tracking-wider mb-3">
            New season essentials
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
            Elevate Your Everyday Essentials
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-200 leading-relaxed">
            Curated apparel, tech, and home goods—handpicked for quality, comfort, and style.
            Free shipping on orders over $75.
          </p>
          <a
            href="#shop"
            className="inline-flex mt-8 items-center justify-center rounded-lg bg-white text-slate-900 px-6 py-3 text-sm font-semibold hover:bg-slate-100 transition"
          >
            Shop Collection
          </a>
        </div>
      </section>

      <section id="shop" className="space-y-5">
        <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
          <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-none">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition border ${
                selectedCategory === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.category_id}
                type="button"
                onClick={() => setSelectedCategory(cat.category_id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition border ${
                  selectedCategory === cat.category_id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                {cat.category_name}
              </button>
            ))}
          </div>

          <div className="relative min-w-[200px]">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-2.5 pl-4 pr-10 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200 bg-white p-4 space-y-4 animate-pulse"
              >
                <div className="aspect-square bg-slate-100 rounded-lg" />
                <div className="h-4 bg-slate-100 rounded w-3/4" />
                <div className="h-8 bg-slate-100 rounded w-full" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16 rounded-xl border border-slate-200 bg-white">
            <p className="text-lg font-semibold text-slate-900">No products found</p>
            <p className="text-sm text-slate-500 mt-1">Try another category or search term.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((p) => {
              const inCart = cartQuantities[p.product_id] || 0;
              const remaining = p.stock_quantity - inCart;
              const isOutOfStock = p.stock_quantity === 0;
              const isLowStock = p.stock_quantity > 0 && p.stock_quantity <= 5;
              const isCartMaxed = remaining <= 0;

              return (
                <article
                  key={p.product_id}
                  className="group flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  <Link
                    href={`/products/${p.product_id}`}
                    className="relative block aspect-square overflow-hidden bg-slate-50"
                  >
                    <ProductImage
                      src={p.image_url}
                      alt={p.name}
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {(isOutOfStock || isLowStock) && (
                      <span
                        className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          isOutOfStock
                            ? 'bg-red-50 text-red-700 border border-red-100'
                            : 'bg-amber-50 text-amber-800 border border-amber-100'
                        }`}
                      >
                        {isOutOfStock ? 'Out of Stock' : `Only ${p.stock_quantity} left`}
                      </span>
                    )}
                  </Link>

                  <div className="flex flex-col flex-1 p-5 gap-2">
                    <p className="text-xs font-medium text-slate-500">{p.category_name}</p>
                    <Link href={`/products/${p.product_id}`}>
                      <h3 className="text-base font-semibold text-slate-900 line-clamp-2 hover:text-slate-600">
                        {p.name}
                      </h3>
                    </Link>
                    <p className="text-sm text-slate-500 line-clamp-2 flex-1">
                      {p.description || 'Quality product from our curated collection.'}
                    </p>
                    <p className="text-lg font-bold text-slate-900">
                      ${parseFloat(String(p.price)).toFixed(2)}
                    </p>
                    <button
                      type="button"
                      onClick={() => addToCart(p)}
                      disabled={isOutOfStock || isCartMaxed}
                      className={`w-full flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition ${
                        isOutOfStock || isCartMaxed
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          : 'bg-slate-900 text-white hover:bg-slate-800'
                      }`}
                    >
                      <ShoppingCart className="w-4 h-4" />
                      {isOutOfStock
                        ? 'Sold Out'
                        : inCart > 0
                          ? `In Cart (${inCart})`
                          : 'Add to Cart'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}