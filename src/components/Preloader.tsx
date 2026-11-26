"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useScroll } from "@/context/ScrollContext";
import { FLAVORS } from "@/data/flavors";

const CRITICAL = ["/images/can-hero.webp", "/images/athlete.webp", ...FLAVORS.map((f) => f.image)];

/** Preloads the hero imagery with a real progress counter, then wipes away. */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [gone, setGone] = useState(false);
  const { setReady } = useScroll();

  useEffect(() => {
    window.scrollTo(0, 0);
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    let done = 0;
    let cancelled = false;
    const minTime = new Promise((r) => setTimeout(r, 1300));
    const loads = CRITICAL.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = img.onerror = () => {
            done += 1;
            if (!cancelled) setProgress(Math.round((done / CRITICAL.length) * 100));
            resolve();
          };
          img.src = src;
        }),
    );
    Promise.all([...loads, minTime, document.fonts?.ready]).then(() => !cancelled && setLoaded(true));
    return () => {
      cancelled = true;
    };
  }, []);

  // Smoothly tween the visible counter toward the real progress.
  const counter = useRef<HTMLSpanElement>(null);
  const shown = useRef({ v: 0 });
  useEffect(() => {
    gsap.to(shown.current, {
      v: progress,
      duration: 0.6,
      ease: "power2.out",
      onUpdate: () => {
        if (counter.current) counter.current.textContent = String(Math.round(shown.current.v)).padStart(3, "0");
      },
    });
  }, [progress]);

  useGSAP(
    () => {
      gsap.fromTo(".pl-bolt path", { strokeDashoffset: 120 }, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" });
      gsap.to(".pl-bolt path", { fillOpacity: 1, delay: 1, duration: 0.5 });
    },
    { scope: root },
  );

  useGSAP(
    () => {
      if (!loaded) return;
      const tl = gsap.timeline({
        onComplete: () => {
          document.documentElement.classList.remove("is-loading");
          setGone(true);
        },
      });
      tl.to(".pl-inner", { autoAlpha: 0, y: -30, duration: 0.5, ease: "power2.in", delay: 0.25 })
        .add(() => setReady(), "+=0.05")
        .to(".pl-panel", { yPercent: -100, duration: 1, ease: "expo.inOut", stagger: 0.08 }, "<");
    },
    { dependencies: [loaded], scope: root },
  );

  if (gone) return null;

  return (
    <div ref={root} className="fixed inset-0 z-[250]" role="status" aria-live="polite" aria-label="Loading NITRO">
      <div className="absolute inset-0 flex">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="pl-panel h-full flex-1 bg-[#070707] [&:nth-child(odd)]:bg-[#090909]" />
        ))}
      </div>
      <div className="pl-inner relative flex h-full flex-col items-center justify-center gap-8">
        <svg className="pl-bolt h-20 w-20 text-accent drop-shadow-[0_0_30px_var(--glow)]" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M14.2 1.5 4.5 13.4h6.1l-1.6 9.1 10.5-12.6h-6.3z"
            fill="currentColor"
            fillOpacity={0}
            stroke="currentColor"
            strokeWidth={0.6}
            strokeDasharray={120}
          />
        </svg>
        <div className="flex items-end gap-3 font-display">
          <span ref={counter} className="text-6xl tabular-nums text-white md:text-8xl">
            000
          </span>
          <span className="mb-2 text-xl text-accent md:mb-3">%</span>
        </div>
        <div className="h-px w-56 overflow-hidden bg-white/10">
          <div className="h-full bg-accent transition-[width] duration-500" style={{ width: `${progress}%` }} />
        </div>
        <p className="text-[11px] uppercase tracking-[0.5em] text-white/50">Charging up</p>
      </div>
    </div>
  );
}
