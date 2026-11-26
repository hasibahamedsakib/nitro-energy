"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { useFlavor } from "@/context/FlavorContext";
import { useCart } from "@/context/CartContext";
import { FLAVORS, formatPrice } from "@/data/flavors";
import { BoltIcon } from "../ui/icons";
import { Magnetic } from "../ui/Magnetic";

const STAT_LABELS = { caffeine: "Caffeine kick", intensity: "Flavour intensity", sweetness: "Sweetness" } as const;

/** Fly a ghost can from the product to the navbar bag. */
function flyToCart(from: HTMLElement | null, src: string) {
  const target = document.getElementById("cart-button");
  if (!from || !target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const ghost = document.createElement("img");
  ghost.src = src;
  ghost.alt = "";
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${a.left + a.width / 2 - 30}px`,
    top: `${a.top + a.height / 2 - 75}px`,
    width: "60px",
    zIndex: "400",
    pointerEvents: "none",
  });
  document.body.appendChild(ghost);
  gsap
    .timeline({ onComplete: () => ghost.remove() })
    .to(ghost, { y: -80, rotation: -20, scale: 1.2, duration: 0.35, ease: "power2.out" })
    .to(ghost, {
      x: b.left + b.width / 2 - (a.left + a.width / 2),
      y: b.top + b.height / 2 - (a.top + a.height / 2),
      rotation: 200,
      scale: 0.15,
      autoAlpha: 0.4,
      duration: 0.75,
      ease: "power3.in",
    });
}

export function Showcase() {
  const root = useRef<HTMLElement>(null);
  const canStage = useRef<HTMLDivElement>(null);
  const { flavor, setFlavor } = useFlavor();
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const activeIndex = FLAVORS.findIndex((f) => f.id === flavor.id);
  const prevIndex = useRef(activeIndex);

  // Entrance on scroll.
  useGSAP(
    () => {
      const split = SplitText.create(".shop-title", { type: "words,chars", mask: "words" });
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 70%" } });
      tl.from(split.chars, { yPercent: 110, stagger: 0.02, duration: 1, ease: "expo.out" })
        .fromTo(".shop-tab", { x: -40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, stagger: 0.07, duration: 0.8 }, 0.2)
        .from(".shop-can-wrap", { y: 120, autoAlpha: 0, rotation: 8, duration: 1.4, ease: "expo.out" }, 0.1)
        .from(".shop-detail > *", { y: 40, autoAlpha: 0, stagger: 0.07, duration: 0.9 }, 0.35);

      // The giant background word drifts with scroll.
      gsap.to(".shop-bg-word", {
        xPercent: -18,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
      });
      return () => split.revert();
    },
    { scope: root },
  );

  // Flavour change → swap cans with a spin.
  useGSAP(
    () => {
      const cans = gsap.utils.toArray<HTMLElement>(".shop-can", root.current);
      const prev = prevIndex.current;
      const dir = activeIndex >= prev ? 1 : -1;
      if (prev === activeIndex) {
        gsap.set(cans, { autoAlpha: (i: number) => (i === activeIndex ? 1 : 0) });
        return;
      }
      gsap.to(cans[prev], { xPercent: -60 * dir, rotation: -18 * dir, autoAlpha: 0, scale: 0.85, duration: 0.6, ease: "power3.in" });
      gsap.fromTo(
        cans[activeIndex],
        { xPercent: 60 * dir, rotation: 18 * dir, autoAlpha: 0, scale: 0.85 },
        { xPercent: 0, rotation: 0, autoAlpha: 1, scale: 1, duration: 1, ease: "expo.out", delay: 0.3 },
      );
      gsap.fromTo(".shop-flavor-name", { yPercent: 100 }, { yPercent: 0, duration: 0.8, ease: "expo.out", delay: 0.2 });
      gsap.fromTo(".shop-ring", { rotation: "-=40" }, { rotation: "+=40", duration: 1.2, ease: "expo.out" });
      prevIndex.current = activeIndex;
    },
    { dependencies: [activeIndex], scope: root },
  );

  // Pointer tilt on the hero can of this section.
  useGSAP(
    () => {
      const el = canStage.current;
      if (!el || !window.matchMedia("(pointer: fine)").matches) return;
      gsap.set(".shop-tilt", { transformPerspective: 800 });
      const rx = gsap.quickTo(".shop-tilt", "rotationX", { duration: 0.8 });
      const ry = gsap.quickTo(".shop-tilt", "rotationY", { duration: 0.8 });
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 24);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 16);
      };
      const leave = () => {
        rx(0);
        ry(0);
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    },
    { scope: root },
  );

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (e.key === "Home" || e.key === "End" || e.key in keys) {
      e.preventDefault();
      const next =
        e.key === "Home" ? 0 : e.key === "End" ? FLAVORS.length - 1 : (activeIndex + keys[e.key] + FLAVORS.length) % FLAVORS.length;
      setFlavor(FLAVORS[next].id);
      document.getElementById(`tab-${FLAVORS[next].id}`)?.focus({ preventScroll: true });
    }
  };

  const addToCart = () => {
    add(flavor.id, qty);
    flyToCart(canStage.current, flavor.image);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <section ref={root} id="shop" aria-label="Shop the range" className="relative overflow-clip bg-ink py-24 md:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none whitespace-nowrap">
        <p className="shop-bg-word text-outline font-display text-[26vw] uppercase leading-none opacity-60">
          {flavor.taste.split(" ").slice(-1)[0]} · Nitro · {flavor.taste.split(" ").slice(-1)[0]}
        </p>
      </div>

      <div className="container-x relative grid gap-12 lg:grid-cols-12 lg:gap-8">
        {/* Left: heading + flavour tabs */}
        <div className="min-w-0 lg:col-span-4">
          <p className="eyebrow">Shop the range</p>
          <h2 id="shop-title" className="shop-title mt-5 font-display text-5xl uppercase leading-[0.95] md:text-6xl xl:text-7xl">
            Choose your flavour
          </h2>
          <div
            role="tablist"
            aria-label="Flavours"
            aria-orientation="vertical"
            className="no-scrollbar -mx-5 mt-10 flex gap-3 overflow-x-auto px-5 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0"
          >
            {FLAVORS.map((f) => {
              const active = f.id === flavor.id;
              return (
                <button
                  key={f.id}
                  id={`tab-${f.id}`}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-controls="shop-panel"
                  tabIndex={active ? 0 : -1}
                  onClick={() => setFlavor(f.id)}
                  onKeyDown={onTabKey}
                  className={`shop-tab group relative flex shrink-0 items-center gap-4 rounded-full border px-5 py-3 text-left transition-[border-color,background-color] duration-500 lg:rounded-none lg:border-0 lg:border-b lg:border-white/10 lg:px-0 lg:py-5 ${
                    active ? "border-accent bg-white/5 lg:bg-transparent" : "border-white/15 hover:border-white/40"
                  }`}
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-full transition-transform duration-500 group-hover:scale-125"
                    style={{ background: f.color, boxShadow: active ? `0 0 18px ${f.color}` : "none" }}
                  />
                  <span className="flex-1">
                    <span className={`block font-display text-sm uppercase md:text-base lg:text-lg ${active ? "text-white" : "text-white/60"}`}>
                      {f.name}
                    </span>
                    <span className="hidden text-xs text-white/40 lg:block">{f.taste}</span>
                  </span>
                  <span className="hidden text-sm tabular-nums text-white/60 lg:block">{formatPrice(f.price)}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-[-1px] left-0 hidden h-px bg-accent transition-all duration-700 ease-snap lg:block ${active ? "w-full" : "w-0"}`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Centre: can */}
        <div ref={canStage} className="shop-can-wrap relative flex min-w-0 min-h-[26rem] items-center justify-center md:min-h-[34rem] lg:col-span-4">
          <div
            aria-hidden="true"
            className="absolute aspect-square w-[min(80vw,30rem)] rounded-full opacity-40 blur-3xl"
            style={{ background: "radial-gradient(circle, var(--glow), transparent 65%)" }}
          />
          <svg aria-hidden="true" viewBox="0 0 200 200" className="shop-ring absolute aspect-square w-[min(78vw,30rem)] animate-spin-slow text-accent">
            <defs>
              <path id="ring-path" d="M100,100 m-88,0 a88,88 0 1,1 176,0 a88,88 0 1,1 -176,0" />
            </defs>
            <text className="fill-current font-display text-[10.5px] uppercase">
              <textPath href="#ring-path" textLength="548" lengthAdjust="spacing">Zero sugar · Full throttle · 160mg caffeine · Nitro energy ·</textPath>
            </text>
          </svg>
          <div className="shop-tilt relative h-[24rem] w-40 md:h-[32rem] md:w-52">
            {FLAVORS.map((f, i) => (
              <Image
                key={f.id}
                src={f.image}
                alt={i === activeIndex ? `${f.name} can` : ""}
                width={f.width}
                height={f.height}
                sizes="(min-width: 768px) 220px, 170px"
                className="shop-can absolute inset-0 m-auto h-full w-auto max-w-none object-contain"
                style={{ opacity: i === activeIndex ? 1 : 0 }}
              />
            ))}
          </div>
        </div>

        {/* Right: details */}
        <div
          id="shop-panel"
          role="tabpanel"
          aria-labelledby={`tab-${flavor.id}`}
          className="shop-detail flex min-w-0 flex-col justify-center lg:col-span-4"
          aria-live="polite"
        >
          <p className="text-xs uppercase tracking-[0.3em] text-white/50">{flavor.taste}</p>
          <div className="overflow-hidden">
            <h3 className="shop-flavor-name mt-2 font-display text-4xl uppercase text-accent md:text-5xl">{flavor.name}</h3>
          </div>
          <p className="mt-2 text-lg italic text-white/80">“{flavor.tagline}”</p>
          <p className="mt-5 max-w-md leading-relaxed text-white/65">{flavor.description}</p>

          <dl className="mt-8 space-y-4">
            {(Object.keys(STAT_LABELS) as (keyof typeof STAT_LABELS)[]).map((k) => (
              <div key={k}>
                <div className="flex justify-between text-xs uppercase tracking-[0.18em] text-white/55">
                  <dt>{STAT_LABELS[k]}</dt>
                  <dd className="tabular-nums">{flavor.stats[k]}%</dd>
                </div>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-accent transition-[width] duration-1000 ease-snap"
                    style={{ width: `${flavor.stats[k]}%` }}
                  />
                </div>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-wrap items-center gap-5">
            <p className="font-display text-4xl tabular-nums">{formatPrice(flavor.price)}</p>
            <div className="flex items-center rounded-full border border-white/20" role="group" aria-label="Quantity">
              <button
                type="button"
                className="grid h-11 w-11 place-items-center text-xl transition-colors hover:text-accent disabled:opacity-30"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <output className="w-8 text-center tabular-nums" aria-live="polite">
                {qty}
              </output>
              <button
                type="button"
                className="grid h-11 w-11 place-items-center text-xl transition-colors hover:text-accent disabled:opacity-30"
                onClick={() => setQty((q) => Math.min(24, q + 1))}
                disabled={qty >= 24}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>
          <div className="mt-6">
            <Magnetic strength={0.2}>
              <button type="button" onClick={addToCart} className="btn btn-accent px-9 py-4">
                <BoltIcon className="h-4 w-4" />
                {added ? "Added — let's go!" : `Add to cart · ${formatPrice(flavor.price * qty)}`}
              </button>
            </Magnetic>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs uppercase tracking-[0.16em] text-white/45">
            <li>✓ Free shipping over 50 $</li>
            <li>✓ Vegan friendly</li>
            <li>✓ 500ml can</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
