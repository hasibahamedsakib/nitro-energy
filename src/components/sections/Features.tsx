"use client";

import Image from "next/image";
import { useRef, type PointerEvent } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";

const STATS = [
  { value: 160, suffix: "mg", label: "Natural caffeine", note: "From green coffee beans — smooth lift, no jitters." },
  { value: 0, suffix: "g", label: "Sugar", note: "Sweetened with sucralose & stevia. Zero crash." },
  { value: 1000, suffix: "mg", label: "Taurine", note: "Supports endurance and muscle performance." },
  { value: 10, suffix: "kcal", label: "Per can", note: "Fuel that fits every macro plan." },
];

/** Cursor-following spotlight on cards (CSS variables, no re-render). */
const spotlight = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

const card =
  "feature-card group relative overflow-hidden rounded-3xl border border-white/10 bg-coal p-7 md:p-9 before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:transition-opacity before:duration-500 hover:before:opacity-100 before:[background:radial-gradient(420px_circle_at_var(--mx)_var(--my),color-mix(in_srgb,var(--accent)_16%,transparent),transparent_60%)]";

export function Features() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const split = SplitText.create(".features-title", { type: "lines,words", mask: "lines" });
      gsap.from(split.lines, {
        yPercent: 100,
        stagger: 0.1,
        duration: 1.1,
        ease: "expo.out",
        scrollTrigger: { trigger: ".features-title", start: "top 80%" },
      });

      gsap.from(".feature-card", {
        y: 80,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 1.1,
        ease: "expo.out",
        scrollTrigger: { trigger: ".features-grid", start: "top 80%" },
      });

      // Count-up numbers
      gsap.utils.toArray<HTMLElement>(".count").forEach((el) => {
        const end = Number(el.dataset.value);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: end,
          duration: 2,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 85%" },
          onUpdate: () => {
            el.textContent = Math.round(obj.v).toLocaleString("en-US");
          },
        });
      });

      // Can inside the big card leans with scroll
      gsap.fromTo(
        ".feature-can",
        { rotation: -24, yPercent: 20 },
        {
          rotation: -8,
          yPercent: -6,
          ease: "none",
          scrollTrigger: { trigger: ".features-grid", start: "top bottom", end: "bottom top", scrub: true },
        },
      );
      return () => split.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="features" aria-label="Why Nitro" className="relative bg-ink py-20 md:py-28">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Why Nitro</p>
            <h2 id="features-title" className="features-title mt-5 max-w-4xl font-display text-[11vw] uppercase leading-[0.92] md:text-7xl xl:text-8xl">
              Clean energy. <span className="text-accent">Zero</span> crash.
            </h2>
          </div>
          <p className="max-w-sm text-white/60 md:text-right">
            Every can is engineered by sports nutritionists — so the only thing you’ll feel is the charge.
          </p>
        </div>

        <div className="features-grid mt-14 grid gap-4 md:mt-20 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
          <article
            onPointerMove={spotlight}
            className={`${card} min-h-[26rem] md:col-span-2 lg:row-span-2 lg:min-h-0`}
          >
            <div className="relative z-10 max-w-[60%] sm:max-w-[16rem]">
              <p className="text-xs uppercase tracking-[0.3em] text-accent">The formula</p>
              <h3 className="mt-4 font-display text-3xl uppercase leading-tight md:text-4xl">
                Brewed for performance
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-white/60">
                Natural caffeine, taurine, B-vitamins and electrolytes — balanced for a steady 5-hour lift.
              </p>
            </div>
            <div
              aria-hidden="true"
              className="absolute -bottom-20 -right-16 h-80 w-80 rounded-full opacity-50 blur-3xl"
              style={{ background: "var(--glow)" }}
            />
            <Image
              src="/images/can-green.webp"
              alt=""
              width={653}
              height={1646}
              sizes="240px"
              className="feature-can absolute -bottom-10 -right-2 w-28 sm:right-4 sm:w-40 md:right-10 md:w-52 lg:w-56"
            />
          </article>

          {STATS.map((s) => (
            <article key={s.label} onPointerMove={spotlight} className={`${card} flex min-h-56 flex-col justify-between`}>
              <p className="relative z-10 font-display text-6xl leading-none text-white md:text-7xl">
                <span className="count tabular-nums" data-value={s.value}>
                  {s.value.toLocaleString("en-US")}
                </span>
                <span className="ml-1 text-2xl text-accent md:text-3xl">{s.suffix}</span>
              </p>
              <div className="relative z-10 mt-8">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em]">{s.label}</h3>
                <p className="mt-2 text-sm text-white/55">{s.note}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
