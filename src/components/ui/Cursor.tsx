"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** Custom dot + ring cursor that grows over interactive elements (mouse only). */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const d = dot.current!;
    const r = ring.current!;
    gsap.set([d, r], { xPercent: -50, yPercent: -50, autoAlpha: 0 });

    const dx = gsap.quickTo(d, "x", { duration: 0.1, ease: "power3" });
    const dy = gsap.quickTo(d, "y", { duration: 0.1, ease: "power3" });
    const rx = gsap.quickTo(r, "x", { duration: 0.45, ease: "power3" });
    const ry = gsap.quickTo(r, "y", { duration: 0.45, ease: "power3" });

    let visible = false;
    const move = (e: PointerEvent) => {
      if (!visible) {
        gsap.to([d, r], { autoAlpha: 1, duration: 0.3 });
        visible = true;
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      const hit = (e.target as HTMLElement | null)?.closest("a, button, [role='tab'], input, textarea, label");
      gsap.to(r, { scale: hit ? 1.8 : 1, duration: 0.3, overwrite: "auto" });
      gsap.to(d, { scale: hit ? 0 : 1, duration: 0.2, overwrite: "auto" });
    };
    const leave = () => {
      gsap.to([d, r], { autoAlpha: 0, duration: 0.3 });
      visible = false;
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  });

  return (
    <>
      <div
        ref={dot}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[300] hidden h-1.5 w-1.5 rounded-full bg-accent [@media(pointer:fine)]:block"
      />
      <div
        ref={ring}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[300] hidden h-9 w-9 rounded-full border border-accent/60 mix-blend-difference [@media(pointer:fine)]:block"
      />
    </>
  );
}
