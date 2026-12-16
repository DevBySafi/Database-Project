'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import ProductImage from '@/components/store/ProductImage';

export default function ProductDetailClient({ productId }: { productId: string }) {
  const { addToCart, cartQuantities } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/products/${productId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setProduct(data.data);
      })
      .finally(() => setLoading(false));
  }, [productId]);

  if (loading) {
    return <p className="text-slate-500">Loading product…</p>;
  }

  if (!product) {
    return (
      <div className="text-center py-16">
        <p className="text-lg font-semibold">Product not found</p>
        <Link href="/" className="text-sm text-slate-600 underline mt-2 inline-block">
          Back to shop
        </Link>
      </div>
    );
  }

  const inCart = cartQuantities[product.product_id] || 0;
  const maxQty = Math.max(0, product.stock_quantity - inCart);
  const outOfStock = product.stock_quantity === 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
        <ProductImage src={product.image_url} alt={product.name} priority />
      </div>
      <div className="space-y-5">
        <p className="text-sm font-medium text-slate-500">{product.category_name}</p>
        <h1 className="text-3xl font-bold text-slate-900">{product.name}</h1>
        <p className="text-2xl font-bold text-slate-900">
          ${parseFloat(String(product.price)).toFixed(2)}
        </p>
        <p className="text-slate-600 leading-relaxed">{product.description}</p>
        <div className="text-sm text-slate-500 space-y-1">
          <p>
            SKU: <span className="text-slate-800 font-medium">{product.sku}</span>
          </p>
          <p>
            Availability:{' '}
            <span className="text-slate-800 font-medium">
              {outOfStock ? 'Out of stock' : `${product.stock_quantity} in stock`}
            </span>
          </p>
        </div>

        {!outOfStock && (
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-slate-700">Quantity</label>
            <input
              type="number"
              min={1}
              max={maxQty || 1}
              value={qty}
              onChange={(e) => setQty(Math.min(maxQty, Math.max(1, Number(e.target.value))))}
              className="w-20 rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        )}

        <button
          type="button"
          disabled={outOfStock || maxQty === 0}
          onClick={() => addToCart(product, qty)}
          className="w-full sm:w-auto px-8 py-3 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 disabled:opacity-50"
        >
          {outOfStock ? 'Sold Out' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}