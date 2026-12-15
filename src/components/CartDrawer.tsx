'use client';

import React, { useState } from 'react';
import { CartItem, Order } from '@/types';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  PackageCheck,
} from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  updateQuantity: (productId: number, newQty: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  onOrderPlaced: (order: Order) => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  updateQuantity,
  removeFromCart,
  clearCart,
  onOrderPlaced,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('Talha Ahmed');
  const [customerEmail, setCustomerEmail] = useState('talha.ahmed@gmail.com');
  const [shippingAddress, setShippingAddress] = useState(
    'House 42, Street 8, Sector Y, DHA Phase 5, Lahore'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const subtotal = cart.reduce(
    (sum, item) => sum + parseFloat(String(item.product.price)) * item.quantity,
    0
  );

  if (!isOpen) return null;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (cart.length === 0) {
      setErrorMsg('Your cart is empty.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName,
          customer_email: customerEmail,
          shipping_address: shippingAddress,
          items: cart.map((item) => ({
            product_id: item.product.product_id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await res.json();

      if (!data.success) {
        setErrorMsg(data.error || 'Failed to place order.');
        setIsSubmitting(false);
        return;
      }

      const placedOrder = data.data.order as Order;
      setConfirmedOrder(placedOrder);
      clearCart();
      onOrderPlaced(placedOrder);
    } catch {
      setErrorMsg('Network or database error while placing order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-slate-950 border-l border-slate-800 flex flex-col h-full shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/40">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/20">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Your Shopping Cart</h2>
              <p className="text-xs text-slate-400">
                {cart.length} item{cart.length === 1 ? '' : 's'} in cart
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Confirmed Order State */}
        {confirmedOrder ? (
          <div className="p-6 flex-1 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-2">
              <PackageCheck className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white">Order Placed Successfully!</h3>
            <p className="text-xs text-slate-300 leading-relaxed max-w-xs">
              Order <strong className="text-white">#{confirmedOrder.order_id}</strong> has been
              recorded in the PostgreSQL database. Stock quantities have been atomically deducted
              and audit logged in <code className="text-indigo-400 font-mono">inventory_transactions</code>.
            </p>
            <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 w-full text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Order ID:</span>
                <span className="font-mono font-bold text-white">#{confirmedOrder.order_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status:</span>
                <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800 text-[10px] font-bold">
                  {confirmedOrder.order_status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Customer:</span>
                <span className="text-white font-medium">{confirmedOrder.customer_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total Amount:</span>
                <span className="font-bold text-emerald-400 text-sm">
                  ${parseFloat(String(confirmedOrder.total_amount)).toFixed(2)}
                </span>
              </div>
            </div>
            <button
              onClick={() => {
                setConfirmedOrder(null);
                onClose();
              }}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/20 transition mt-4"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-16 space-y-3">
                  <ShoppingBag className="w-12 h-12 text-slate-600 mx-auto" />
                  <p className="text-sm font-medium text-slate-400">Your cart is empty</p>
                  <p className="text-xs text-slate-500">Add products from the storefront to check out.</p>
                </div>
              ) : (
                cart.map((item) => {
                  const p = item.product;
                  const itemTotal = parseFloat(String(p.price)) * item.quantity;
                  const maxAllowed = p.stock_quantity;

                  return (
                    <div
                      key={p.product_id}
                      className="flex gap-3 p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80 items-center justify-between"
                    >
                      <img
                        src={
                          p.image_url ||
                          'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&q=80'
                        }
                        alt={p.name}
                        className="w-16 h-16 rounded-xl object-cover bg-slate-950 flex-shrink-0"
                      />

                      <div className="flex-1 min-w-0 pr-2">
                        <h4 className="text-xs font-bold text-white truncate">{p.name}</h4>
                        <p className="text-[11px] text-slate-400 font-mono">
                          ${parseFloat(String(p.price)).toFixed(2)} each
                        </p>
                        <p className="text-[10px] text-indigo-400 mt-0.5">
                          In Stock: {p.stock_quantity}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center gap-1.5 bg-slate-950 rounded-lg border border-slate-800 p-0.5">
                          <button
                            onClick={() => updateQuantity(p.product_id, item.quantity - 1)}
                            className="p-1 rounded hover:bg-slate-800 text-slate-300 transition"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold font-mono px-1.5 text-white">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(p.product_id, item.quantity + 1)}
                            disabled={item.quantity >= maxAllowed}
                            className={`p-1 rounded transition ${
                              item.quantity >= maxAllowed
                                ? 'text-slate-600 cursor-not-allowed'
                                : 'hover:bg-slate-800 text-slate-300'
                            }`}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-white font-mono">
                            ${itemTotal.toFixed(2)}
                          </span>
                          <button
                            onClick={() => removeFromCart(p.product_id)}
                            className="text-slate-500 hover:text-rose-400 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="mx-5 mb-3 p-3 rounded-xl bg-rose-950/80 border border-rose-800/80 flex items-start gap-2.5 text-xs text-rose-200">
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <span className="leading-tight">{errorMsg}</span>
              </div>
            )}

            {/* Checkout Form & Summary */}
            {cart.length > 0 && (
              <form onSubmit={handleCheckout} className="p-5 border-t border-slate-800 space-y-4 bg-slate-900/30">
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block">
                    Shipping & Customer Info
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your Name"
                      className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="Your Email"
                      className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Shipping Address"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-800/80 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal:</span>
                    <span className="font-mono text-white">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Shipping:</span>
                    <span className="text-emerald-400 font-semibold">FREE</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold pt-1 border-t border-slate-800">
                    <span className="text-white">Total:</span>
                    <span className="text-indigo-400 font-mono">${subtotal.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Enforces ACID transaction & overselling lock</span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <span>Verifying Stock & Placing Order...</span>
                  ) : (
                    <>
                      <span>Place Order (${subtotal.toFixed(2)})</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
