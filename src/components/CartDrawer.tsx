'use client';

import React from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';

export default function CartDrawer() {
  const { cart, isCartOpen, closeCart, updateCartQuantity, removeFromCart } = useCart();

  if (!isCartOpen) return null;

  const subtotal = cart.reduce(
    (sum, item) => sum + parseFloat(String(item.product.price)) * item.quantity,
    0
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40">
      <button type="button" className="flex-1" aria-label="Close cart" onClick={closeCart} />
      <div className="w-full max-w-md bg-white border-l border-slate-200 flex flex-col h-full shadow-xl">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Your Cart</h2>
            <p className="text-xs text-slate-500">
              {cart.length} item{cart.length === 1 ? '' : 's'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
              <p className="text-sm font-medium text-slate-600">Your cart is empty</p>
            </div>
          ) : (
            cart.map((item) => {
              const p = item.product;
              const itemTotal = parseFloat(String(p.price)) * item.quantity;
              const maxAllowed = p.stock_quantity;

              return (
                <div
                  key={p.product_id}
                  className="flex gap-3 p-3 rounded-xl border border-slate-200 items-center"
                >
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        p.image_url ||
                        'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&q=80'
                      }
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-slate-900 truncate">{p.name}</h4>
                    <p className="text-xs text-slate-500">
                      ${parseFloat(String(p.price)).toFixed(2)} each
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center border border-slate-200 rounded-lg">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(p.product_id, item.quantity - 1)}
                          className="p-1.5 hover:bg-slate-50"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-semibold px-2">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(p.product_id, item.quantity + 1)}
                          disabled={item.quantity >= maxAllowed}
                          className="p-1.5 hover:bg-slate-50 disabled:opacity-40"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-slate-900 ml-auto">
                        ${itemTotal.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(p.product_id)}
                        className="text-slate-400 hover:text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-slate-200 space-y-4 bg-slate-50">
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">Subtotal</span>
              <span className="font-bold text-slate-900">${subtotal.toFixed(2)}</span>
            </div>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}