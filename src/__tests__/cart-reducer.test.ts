import { cartReducer, cartTotals, initialCart, MAX_QTY } from "@/context/cart-reducer";
import { formatPrice } from "@/data/flavors";

describe("cartReducer", () => {
  it("adds a new line and merges repeated adds", () => {
    let s = cartReducer(initialCart, { type: "add", id: "red" });
    s = cartReducer(s, { type: "add", id: "red", qty: 2 });
    expect(s.lines).toEqual([{ id: "red", qty: 3 }]);
  });

  it("clamps quantities to the allowed range", () => {
    const s = cartReducer(initialCart, { type: "add", id: "green", qty: 999 });
    expect(s.lines[0].qty).toBe(MAX_QTY);
  });

  it("removes a line when quantity is set to 0", () => {
    const s1 = cartReducer(initialCart, { type: "add", id: "sky" });
    const s2 = cartReducer(s1, { type: "set", id: "sky", qty: 0 });
    expect(s2.lines).toHaveLength(0);
  });

  it("sanitises persisted state on hydrate", () => {
    const s = cartReducer(initialCart, {
      type: "hydrate",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      state: { lines: [{ id: "red", qty: 2 }, { id: "fake" as any, qty: 5 }, { id: "blue", qty: Number.NaN }] },
    });
    expect(s.lines).toEqual([{ id: "red", qty: 2 }]);
  });
});

describe("cartTotals", () => {
  it("charges shipping under 50 $ and is free above", () => {
    const small = cartReducer(initialCart, { type: "add", id: "red", qty: 2 }); // 22.00
    expect(cartTotals(small)).toMatchObject({ count: 2, subtotal: 22, shipping: 4.99, total: 26.99 });

    const big = cartReducer(initialCart, { type: "add", id: "green", qty: 5 }); // 60.00
    expect(cartTotals(big)).toMatchObject({ subtotal: 60, shipping: 0, total: 60 });
  });

  it("formats prices like the Figma design", () => {
    expect(formatPrice(10.5)).toBe("10.50 $");
  });
});
