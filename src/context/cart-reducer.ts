import { FLAVORS, type FlavorId } from "@/data/flavors";

export interface CartLine {
  id: FlavorId;
  qty: number;
}

export interface CartState {
  lines: CartLine[];
}

export type CartAction =
  | { type: "add"; id: FlavorId; qty?: number }
  | { type: "set"; id: FlavorId; qty: number }
  | { type: "remove"; id: FlavorId }
  | { type: "clear" }
  | { type: "hydrate"; state: CartState };

export const MAX_QTY = 24;
export const initialCart: CartState = { lines: [] };

const clamp = (n: number) => Math.max(0, Math.min(MAX_QTY, Math.round(n)));

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "add": {
      const qty = action.qty ?? 1;
      const existing = state.lines.find((l) => l.id === action.id);
      if (existing) {
        return {
          lines: state.lines.map((l) =>
            l.id === action.id ? { ...l, qty: clamp(l.qty + qty) } : l,
          ),
        };
      }
      return { lines: [...state.lines, { id: action.id, qty: clamp(qty) }] };
    }
    case "set": {
      const qty = clamp(action.qty);
      if (qty === 0) return { lines: state.lines.filter((l) => l.id !== action.id) };
      return {
        lines: state.lines.map((l) => (l.id === action.id ? { ...l, qty } : l)),
      };
    }
    case "remove":
      return { lines: state.lines.filter((l) => l.id !== action.id) };
    case "clear":
      return initialCart;
    case "hydrate": {
      // Never trust persisted data blindly.
      const valid = new Set(FLAVORS.map((f) => f.id));
      const lines = (action.state?.lines ?? [])
        .filter((l) => valid.has(l.id) && Number.isFinite(l.qty))
        .map((l) => ({ id: l.id, qty: clamp(l.qty) }))
        .filter((l) => l.qty > 0);
      return { lines };
    }
    default:
      return state;
  }
}

export function cartTotals(state: CartState) {
  let count = 0;
  let subtotal = 0;
  for (const line of state.lines) {
    const flavor = FLAVORS.find((f) => f.id === line.id);
    if (!flavor) continue;
    count += line.qty;
    subtotal += flavor.price * line.qty;
  }
  const shipping = subtotal === 0 || subtotal >= 50 ? 0 : 4.99;
  return {
    count,
    subtotal: Math.round(subtotal * 100) / 100,
    shipping,
    total: Math.round((subtotal + shipping) * 100) / 100,
  };
}
