"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CartItem } from "@/lib/types";

const STORAGE_KEY = "artandcraft_cart_v1";

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  isReady: boolean;
  addItem: (item: CartItem) => void;
  updateQuantity: (localId: string, quantity: number) => void;
  removeItem: (localId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isReady) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, isReady]);

  const addItem = useCallback((item: CartItem) => {
    setItems((prev) => {
      if (item.itemType === "catalog_model") {
        const existingIndex = prev.findIndex(
          (x) =>
            x.itemType === "catalog_model" &&
            x.modelId === item.modelId &&
            x.sizeOption === item.sizeOption &&
            x.materialOption === item.materialOption &&
            x.finishingOption === item.finishingOption &&
            (x.customNotes ?? "") === (item.customNotes ?? "")
        );
        if (existingIndex > -1) {
          const next = [...prev];
          next[existingIndex] = {
            ...next[existingIndex],
            quantity: Math.min(20, next[existingIndex].quantity + item.quantity),
          };
          return next;
        }
      }
      return [item, ...prev];
    });
  }, []);

  const updateQuantity = useCallback((localId: string, quantity: number) => {
    const safeQty = Math.max(1, Math.min(20, Math.round(quantity)));
    setItems((prev) =>
      prev.map((x) => (x.localId === localId ? { ...x, quantity: safeQty } : x))
    );
  }, []);

  const removeItem = useCallback((localId: string) => {
    setItems((prev) => prev.filter((x) => x.localId !== localId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    return {
      items,
      totalCount,
      subtotal,
      isReady,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [items, isReady, addItem, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
