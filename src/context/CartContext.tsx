'use client';

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CartItem, Product } from '@/types';

type CartContextValue = {
  cart: CartItem[];
  cartCount: number;
  cartQuantities: Record<number, number>;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: number, newQty: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const addToCart = useCallback((product: Product, quantity = 1) => {
    const addQty = Math.max(1, quantity);
    setCart((prev) => {
      const existing = prev.find((item) => item.product.product_id === product.product_id);
      if (existing) {
        const nextQty = Math.min(product.stock_quantity, existing.quantity + addQty);
        if (nextQty === existing.quantity) return prev;
        return prev.map((item) =>
          item.product.product_id === product.product_id
            ? { ...item, quantity: nextQty }
            : item
        );
      }
      return [...prev, { product, quantity: Math.min(addQty, product.stock_quantity) }];
    });
    setIsCartOpen(true);
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.product_id !== productId));
  }, []);

  const updateCartQuantity = useCallback(
    (productId: number, newQty: number) => {
      if (newQty <= 0) {
        removeFromCart(productId);
        return;
      }
      setCart((prev) =>
        prev.map((item) => {
          if (item.product.product_id === productId) {
            const maxAllowed = item.product.stock_quantity;
            return { ...item, quantity: Math.min(newQty, maxAllowed) };
          }
          return item;
        })
      );
    },
    [removeFromCart]
  );

  const clearCart = useCallback(() => setCart([]), []);

  const cartQuantities = useMemo(
    () =>
      cart.reduce(
        (acc, item) => {
          acc[item.product.product_id] = item.quantity;
          return acc;
        },
        {} as Record<number, number>
      ),
    [cart]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      cartQuantities,
      isCartOpen,
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
    }),
    [
      cart,
      cartCount,
      cartQuantities,
      isCartOpen,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}