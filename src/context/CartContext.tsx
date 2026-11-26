"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { FlavorId } from "@/data/flavors";
import { cartReducer, cartTotals, initialCart, type CartState } from "./cart-reducer";

const STORAGE_KEY = "nitro:cart:v1";

interface CartContextValue {
  state: CartState;
  totals: ReturnType<typeof cartTotals>;
  add: (id: FlavorId, qty?: number) => void;
  setQty: (id: FlavorId, qty: number) => void;
  remove: (id: FlavorId) => void;
  clear: () => void;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  /** Increments on every add — lets the navbar badge play a "bump" animation. */
  pulse: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialCart);
  const [isOpen, setOpen] = useState(false);
  const [pulse, setPulse] = useState(0);
  const hydrated = useRef(false);

  // Restore from localStorage after mount (keeps SSR markup deterministic).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) dispatch({ type: "hydrate", state: JSON.parse(raw) });
    } catch {
      /* corrupted storage — start fresh */
    }
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full / private mode */
    }
  }, [state]);

  const add = useCallback((id: FlavorId, qty = 1) => {
    dispatch({ type: "add", id, qty });
    setPulse((p) => p + 1);
  }, []);
  const setQty = useCallback((id: FlavorId, qty: number) => dispatch({ type: "set", id, qty }), []);
  const remove = useCallback((id: FlavorId) => dispatch({ type: "remove", id }), []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);
  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  const value = useMemo(
    () => ({
      state,
      totals: cartTotals(state),
      add,
      setQty,
      remove,
      clear,
      isOpen,
      open,
      close,
      pulse,
    }),
    [state, add, setQty, remove, clear, isOpen, open, close, pulse],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
