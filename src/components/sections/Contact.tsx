"use client";

import Image from "next/image";
import { useRef, type PointerEvent } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { useScroll } from "@/context/ScrollContext";
import { NAV_LINKS, scrollToTarget } from "../Navbar";
import { Newsletter } from "../Newsletter";
import { SOCIALS } from "../ui/icons";
import { Magnetic } from "../ui/Magnetic";

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const { scrollTo } = useScroll();

  useGSAP(
    () => {
      const split = SplitText.create(".cta-title", { type: "words,chars", mask: "words" });
      gsap.from(split.chars, {
        yPercent: 110,
        rotate: 8,
        stagger: 0.015,
        duration: 1.2,
        ease: "expo.out",
        scrollTrigger: { trigger: ".cta-title", start: "top 80%" },
      });
      gsap.fromTo(
        ".cta-can",
        { yPercent: 40, rotation: 30 },
        {
          yPercent: -10,
          rotation: -12,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: true },
        },
      );
      gsap.from(".footer-col", {
        y: 40,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 1,
        scrollTrigger: { trigger: ".footer-cols", start: "top 90%" },
      });
      gsap.from(".footer-word", {
        yPercent: 60,
        autoAlpha: 0,
        duration: 1.6,
        ease: "expo.out",
        scrollTrigger: { trigger: ".footer-word", start: "top 95%" },
      });
      return () => split.revert();
    },
    { scope: root },
  );

  // Spotlight that "charges" the giant wordmark under the cursor.
  const onWordMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = word.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - r.left}px`);
    el.style.setProperty("--y", `${e.clientY - r.top}px`);
  };

  return (
    <section ref={root} id="contact" aria-label="Contact" className="relative overflow-clip bg-ink pt-24 md:pt-40">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[60vh] w-[120vw] -translate-x-1/2 opacity-30 blur-3xl"
        style={{ background: "radial-gradient(ellipse at center top, var(--glow), transparent 60%)" }}
      />

      <div className="container-x relative grid items-center gap-16 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="eyebrow">Contact</p>
          <h2 id="cta-title" className="cta-title mt-6 text-balance font-display text-[11vw] uppercase leading-[0.95] md:text-[7vw] xl:text-[6.5vw]">
            Ready to get <span className="text-accent">charged?</span>
          </h2>
          <div className="mt-12 flex flex-col gap-12 md:flex-row md:items-end md:justify-between">
            <Newsletter />
            <Magnetic>
              <button type="button" onClick={() => scrollTo("#shop")} className="btn btn-accent px-10 py-5">
                Shop now
              </button>
            </Magnetic>
          </div>
        </div>
        <div className="relative hidden justify-center lg:col-span-4 lg:flex" aria-hidden="true">
          <div className="absolute inset-0 m-auto h-72 w-72 rounded-full opacity-40 blur-3xl" style={{ background: "var(--glow)" }} />
          <Image src="/images/can-green.webp" alt="" width={653} height={1646} sizes="260px" className="cta-can relative w-56 xl:w-64" />
        </div>
      </div>

      <footer className="relative mt-24 border-t border-white/10 md:mt-36">
        <div className="footer-cols container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div className="footer-col">
            <p className="font-display text-2xl italic text-accent">NITRO</p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/55">
              Zero sugar. Full throttle. Brewed since 2002 for people who refuse to slow down.
            </p>
          </div>
          <nav className="footer-col" aria-label="Footer">
            <h3 className="text-xs uppercase tracking-[0.3em] text-white/40">Explore</h3>
            <ul className="mt-4 space-y-2">
              {NAV_LINKS.map((l) => (
                <li key={l.label}>
                  <button
                    type="button"
                    onClick={() => scrollToTarget(l.target, scrollTo)}
                    className="text-white/75 transition-colors hover:text-accent"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <address className="footer-col not-italic">
            <h3 className="text-xs uppercase tracking-[0.3em] text-white/40">Say hello</h3>
            <ul className="mt-4 space-y-2 text-white/75">
              <li>
                <a href="mailto:dev.hasibahamed@gmail.com" className="break-all hover:text-accent">
                  dev.hasibahamed@gmail.com
                </a>
              </li>
              <li>Dhanmondi, Dhaka 1205</li>
              <li>Sat – Thu · 10:00 – 19:00</li>
            </ul>
          </address>
          <div className="footer-col">
            <h3 className="text-xs uppercase tracking-[0.3em] text-white/40">Follow the charge</h3>
            <ul className="mt-4 flex gap-3">
              {SOCIALS.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white/80 transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:bg-accent hover:text-black"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          ref={word}
          onPointerMove={onWordMove}
          aria-hidden="true"
          className="footer-word group relative select-none overflow-hidden px-[2vw] leading-[0.78]"
        >
          <p className="text-outline text-center font-display text-[27vw]">NITRO</p>
          <p
            className="text-nitro absolute inset-0 px-[2vw] text-center font-display text-[27vw] opacity-0 transition-opacity duration-500 group-hover:opacity-100 [@media(pointer:coarse)]:opacity-100"
            style={{
              WebkitMaskImage: "radial-gradient(240px circle at var(--x, 50%) var(--y, 50%), #000 30%, transparent 70%)",
              maskImage: "radial-gradient(240px circle at var(--x, 50%) var(--y, 50%), #000 30%, transparent 70%)",
            }}
          >
            NITRO
          </p>
        </div>

        <div className="container-x flex flex-col items-center justify-between gap-3 border-t border-white/10 py-6 text-xs text-white/40 md:flex-row">
          <p>© 2026 NITRO Energy. Concept build for Ontenet Digital.</p>
          <p>Designed in Figma · Built with Next.js, GSAP & Three.js</p>
        </div>
      </footer>
    </section>
  );
}
