"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { BoltIcon } from "../ui/icons";

const WORDS = ["Zero sugar", "Full throttle", "160mg caffeine", "Unleash the energy", "Stay charged"];

function Row({ outline }: { outline?: boolean }) {
  // Duplicated once so a -50% translate loops seamlessly.
  const items = [...WORDS, ...WORDS];
  return (
    <div className="marquee-track flex w-max items-center will-transform">
      {items.map((w, i) => (
        <span key={i} className="flex items-center" aria-hidden={i >= WORDS.length}>
          <span
            className={`whitespace-nowrap px-6 font-display text-4xl uppercase md:px-10 md:text-7xl ${
              outline ? "text-outline" : "text-black"
            }`}
          >
            {w}
          </span>
          <BoltIcon className={`h-8 w-8 md:h-12 md:w-12 ${outline ? "text-accent" : "text-black"}`} />
        </span>
      ))}
    </div>
  );
}

/** Two counter-scrolling bands whose speed reacts to scroll velocity. */
export function Marquee() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const tracks = gsap.utils.toArray<HTMLElement>(".marquee-track");
      const tweens = tracks.map((t, i) =>
        gsap.fromTo(
          t,
          { xPercent: i === 0 ? 0 : -50 },
          { xPercent: i === 0 ? -50 : 0, duration: 30, ease: "none", repeat: -1 },
        ),
      );
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        tweens.forEach((t) => t.pause());
        return;
      }
      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const dir = self.direction === -1 ? -1 : 1;
          const v = Math.min(6, 1 + Math.abs(self.getVelocity()) / 400);
          tweens.forEach((t) => {
            // burst with the scroll, then settle back to cruising speed
            gsap.to(t, {
              timeScale: v * dir,
              duration: 0.25,
              overwrite: true,
              onComplete: () => void gsap.to(t, { timeScale: dir, duration: 1.2 }),
            });
          });
        },
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative overflow-clip py-16 md:py-24">
      <p className="sr-only">Zero sugar. Full throttle. 160mg caffeine.</p>
      <div aria-hidden="true" className="-rotate-2 bg-accent py-4 md:py-6">
        <Row />
      </div>
      <div aria-hidden="true" className="mt-2 rotate-1 border-y border-white/10 bg-ink py-4 md:py-6">
        <Row outline />
      </div>
    </div>
  );
}
