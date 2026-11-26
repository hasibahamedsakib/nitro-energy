"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useCart } from "@/context/CartContext";
import { useScroll } from "@/context/ScrollContext";
import { BagIcon, CloseIcon, SOCIALS } from "./ui/icons";
import { Magnetic } from "./ui/Magnetic";

export const NAV_LINKS = [
  { label: "Home", target: "#home" },
  { label: "Shop", target: "#shop" },
  { label: "About", target: "about" },
  { label: "Gallery", target: "#gallery" },
  { label: "Contact", target: "#contact" },
] as const;

/** "About" lives *inside* the pinned hero stage, so we jump to its timeline label. */
export function scrollToTarget(target: string, scrollTo: ReturnType<typeof useScroll>["scrollTo"]) {
  if (target === "about") {
    const st = ScrollTrigger.getById("stage");
    if (st) {
      scrollTo(st.start + (st.end - st.start) * 0.4);
      return;
    }
  }
  if (target === "#home") return scrollTo(0);
  scrollTo(target);
}

export function Navbar() {
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { totals, open: openCart, pulse } = useCart();
  const { scrollTo, ready, lock, unlock } = useScroll();

  // Intro + hide-on-scroll-down / show-on-scroll-up.
  useGSAP(
    () => {
      if (!ready) return;
      gsap.from(".nav-item", { y: -30, autoAlpha: 0, stagger: 0.06, duration: 0.9, delay: 0.5 });
      const show = gsap
        .from(header.current, { yPercent: -110, paused: true, duration: 0.45, ease: "power2.out" })
        .progress(1);
      ScrollTrigger.create({
        start: "top top",
        end: "max",
        onUpdate: (self) => {
          if (self.direction === 1 && self.scroll() > 300) show.reverse();
          else show.play();
          header.current?.classList.toggle("nav-solid", self.scroll() > 40);
        },
      });
    },
    { dependencies: [ready], scope: header },
  );

  // Cart badge bump whenever something is added.
  useEffect(() => {
    if (!pulse) return;
    gsap.fromTo(".cart-badge", { scale: 1.8 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" });
  }, [pulse]);

  // Full-screen mobile menu.
  useGSAP(
    () => {
      const el = menu.current;
      if (!el) return;
      if (menuOpen) {
        lock();
        gsap.set(el, { display: "flex" });
        gsap.fromTo(el, { clipPath: "circle(0% at 92% 4%)" }, { clipPath: "circle(150% at 92% 4%)", duration: 0.9, ease: "expo.inOut" });
        gsap.fromTo(".m-link", { yPercent: 110 }, { yPercent: 0, stagger: 0.06, delay: 0.35, duration: 0.8 });
      } else if (el.style.display === "flex") {
        unlock();
        gsap.to(el, {
          clipPath: "circle(0% at 92% 4%)",
          duration: 0.7,
          ease: "expo.inOut",
          onComplete: () => void gsap.set(el, { display: "none" }),
        });
      }
    },
    { dependencies: [menuOpen] },
  );

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const go = (target: string) => {
    setMenuOpen(false);
    // let the menu close before scrolling so Lenis isn't stopped
    setTimeout(() => scrollToTarget(target, scrollTo), menuOpen ? 350 : 0);
  };

  return (
    <>
      <header
        ref={header}
        className="fixed inset-x-0 top-0 z-[120] transition-[background-color,backdrop-filter,border-color] duration-500 [&.nav-solid]:border-b [&.nav-solid]:border-white/5 [&.nav-solid]:bg-black/55 [&.nav-solid]:backdrop-blur-xl"
      >
        <nav aria-label="Main" className="container-x flex h-[var(--header-h)] items-center justify-between">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              go("#home");
            }}
            className="nav-item font-display text-xl italic tracking-tight text-accent md:text-2xl"
            aria-label="NITRO home"
          >
            NITRO
          </a>

          <ul className="hidden items-center gap-12 lg:flex xl:gap-20">
            {NAV_LINKS.map((l) => (
              <li key={l.label} className="nav-item">
                <a
                  href={l.target.startsWith("#") ? l.target : "#home"}
                  onClick={(e) => {
                    e.preventDefault();
                    go(l.target);
                  }}
                  className="group relative py-2 text-sm text-white/85 transition-colors hover:text-white"
                >
                  {l.label}
                  <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-accent transition-transform duration-500 ease-snap group-hover:origin-left group-hover:scale-x-100" />
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3 md:gap-5">
            <button
              id="cart-button"
              type="button"
              onClick={openCart}
              className="nav-item relative grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white transition-colors hover:border-accent hover:text-accent"
              aria-label={`Open cart, ${totals.count} item${totals.count === 1 ? "" : "s"}`}
            >
              <BagIcon className="h-5 w-5" />
              <span
                className="cart-badge absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold text-black"
                aria-hidden="true"
                style={{ opacity: totals.count ? 1 : 0 }}
              >
                {totals.count}
              </span>
            </button>
            <span className="nav-item hidden sm:inline-block">
              <Magnetic>
                <button type="button" onClick={() => go("#shop")} className="btn btn-accent px-5 py-2.5 text-xs">
                  Buy Now
                </button>
              </Magnetic>
            </span>
            <button
              type="button"
              className="nav-item flex h-10 w-10 flex-col items-center justify-center gap-1.5 lg:hidden"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(true)}
            >
              <span className="h-0.5 w-6 bg-white" />
              <span className="h-0.5 w-4 self-end bg-accent" />
            </button>
          </div>
        </nav>
      </header>

      <div
        ref={menu}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className="fixed inset-0 z-[160] hidden flex-col justify-between bg-accent p-6 text-black"
      >
        <div className="flex items-center justify-between">
          <span className="font-display text-2xl italic">NITRO</span>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full border border-black/20"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>
        <ul className="flex flex-col gap-1">
          {NAV_LINKS.map((l, i) => (
            <li key={l.label} className="overflow-hidden">
              <button
                type="button"
                onClick={() => go(l.target)}
                className="m-link flex w-full items-baseline gap-4 py-1 text-left font-display text-[13vw] uppercase leading-none tracking-tight sm:text-7xl"
              >
                <span className="font-sans text-xs tracking-widest">0{i + 1}</span>
                {l.label}
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between text-sm">
          <span>Zero sugar. Full throttle.</span>
          <div className="flex gap-3">
            {SOCIALS.map(({ label, href, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="grid h-9 w-9 place-items-center rounded-full border border-black/25">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
