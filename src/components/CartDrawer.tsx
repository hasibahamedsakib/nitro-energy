"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useCart } from "@/context/CartContext";
import { useScroll } from "@/context/ScrollContext";
import { formatPrice, getFlavor } from "@/data/flavors";
import { BagIcon, CloseIcon } from "./ui/icons";

export function CartDrawer() {
  const { state, totals, isOpen, close, setQty, remove, clear } = useCart();
  const { lock, unlock, scrollTo } = useScroll();
  const panel = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const [checkedOut, setCheckedOut] = useState(false);

  useGSAP(
    () => {
      if (isOpen) {
        lastFocus.current = document.activeElement as HTMLElement;
        lock();
        gsap.set([panel.current, backdrop.current], { display: "block" });
        gsap.fromTo(backdrop.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 });
        gsap.fromTo(panel.current, { xPercent: 100 }, { xPercent: 0, duration: 0.8, ease: "expo.out" });
        gsap.from(".cart-line", { x: 40, autoAlpha: 0, stagger: 0.06, delay: 0.2, duration: 0.6 });
        panel.current?.focus();
      } else if (panel.current?.style.display === "block") {
        unlock();
        gsap.to(backdrop.current, { autoAlpha: 0, duration: 0.4 });
        gsap.to(panel.current, {
          xPercent: 100,
          duration: 0.6,
          ease: "expo.in",
          onComplete: () => {
            gsap.set([panel.current, backdrop.current], { display: "none" });
            setCheckedOut(false);
          },
        });
        lastFocus.current?.focus();
      }
    },
    { dependencies: [isOpen] },
  );

  // Esc to close + simple focus trap.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !panel.current) return;
      const f = panel.current.querySelectorAll<HTMLElement>("button, a[href], input");
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  return (
    <>
      <div ref={backdrop} onClick={close} className="fixed inset-0 z-[170] hidden bg-black/70 backdrop-blur-sm" aria-hidden="true" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        tabIndex={-1}
        className="fixed bottom-0 right-0 top-0 z-[180] hidden w-full max-w-md border-l border-white/10 bg-[#0b0b0b] outline-none"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-white/10 p-6">
            <h2 className="font-display text-2xl uppercase">
              Your cart <span className="text-accent">({totals.count})</span>
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label="Close cart"
              className="grid h-10 w-10 place-items-center rounded-full border border-white/15 hover:border-accent hover:text-accent"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          {checkedOut ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
              <p className="font-display text-4xl uppercase text-accent">Charged!</p>
              <p className="text-white/60">This is a demo store — no payment was taken. Thanks for testing the flow ⚡</p>
            </div>
          ) : state.lines.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-5 p-8 text-center">
              <BagIcon className="h-14 w-14 text-white/20" />
              <p className="text-white/60">Your cart is running on empty.</p>
              <button
                type="button"
                className="btn btn-accent"
                onClick={() => {
                  close();
                  setTimeout(() => scrollTo("#shop"), 500);
                }}
              >
                Pick a flavour
              </button>
            </div>
          ) : (
            <>
              <ul className="flex-1 divide-y divide-white/10 overflow-y-auto px-6" data-lenis-prevent>
                {state.lines.map((line) => {
                  const f = getFlavor(line.id);
                  return (
                    <li key={line.id} className="cart-line flex items-center gap-4 py-5">
                      <div className="relative grid h-24 w-16 shrink-0 place-items-center rounded-xl bg-white/5">
                        <Image src={f.image} alt="" width={f.width} height={f.height} sizes="40px" className="h-20 w-auto" />
                      </div>
                      <div className="flex-1">
                        <p className="font-display uppercase" style={{ color: f.accent }}>
                          {f.name}
                        </p>
                        <p className="text-xs text-white/45">{f.taste}</p>
                        <div className="mt-2 flex items-center gap-3">
                          <button
                            type="button"
                            className="grid h-7 w-7 place-items-center rounded-full border border-white/15 hover:border-accent"
                            onClick={() => setQty(line.id, line.qty - 1)}
                            aria-label={`Decrease ${f.name}`}
                          >
                            −
                          </button>
                          <span className="w-5 text-center tabular-nums">{line.qty}</span>
                          <button
                            type="button"
                            className="grid h-7 w-7 place-items-center rounded-full border border-white/15 hover:border-accent"
                            onClick={() => setQty(line.id, line.qty + 1)}
                            aria-label={`Increase ${f.name}`}
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="tabular-nums">{formatPrice(f.price * line.qty)}</p>
                        <button
                          type="button"
                          onClick={() => remove(line.id)}
                          className="mt-2 text-xs uppercase tracking-wider text-white/40 hover:text-red-400"
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="space-y-3 border-t border-white/10 p-6 text-sm">
                <div className="flex justify-between text-white/60">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatPrice(totals.subtotal)}</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>Shipping</span>
                  <span className="tabular-nums">{totals.shipping ? formatPrice(totals.shipping) : "Free"}</span>
                </div>
                {totals.shipping > 0 && (
                  <p className="text-xs text-accent">Add {formatPrice(50 - totals.subtotal)} more for free shipping</p>
                )}
                <div className="flex justify-between pt-2 font-display text-xl">
                  <span>Total</span>
                  <span className="tabular-nums">{formatPrice(totals.total)}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-accent mt-2 w-full py-4"
                  onClick={() => {
                    clear();
                    setCheckedOut(true);
                  }}
                >
                  Checkout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
