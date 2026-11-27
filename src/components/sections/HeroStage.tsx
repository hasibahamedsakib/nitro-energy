"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useScroll } from "@/context/ScrollContext";
import { useFlavor } from "@/context/FlavorContext";
import { FLAVORS, formatPrice, type FlavorId } from "@/data/flavors";
import { ArrowIcon, SOCIALS } from "../ui/icons";
import { Magnetic } from "../ui/Magnetic";

const EnergyField = dynamic(() => import("../three/EnergyField"), { ssr: false });

const LETTERS = ["N", "I", "T", "R", "O"];
const ABOUT_LINES = ["Since", "2002", "Prod", "ucing"];
const CENTER = 2; // index of Nitro Green — the hero can lands in this slot
/** Landscape screens ≥768px get the side-by-side Figma layout; everything else stacks. */
const WIDE_QUERY = "(min-width: 768px) and (min-aspect-ratio: 1/1)";

/**
 * One pinned 100svh stage that tells the Figma story in three acts while you scroll:
 *   Act 1  (Frame 001)  NITRO wordmark + horizontal can
 *   Act 2  (Frame 002)  can grows, athlete photo + "Since 2002 producing"
 *   Act 3  (Frame 003)  can turns upright and lands in the 5-flavour lineup
 * A single "travelling" can is animated across all acts, then cross-fades into
 * the lineup slot so the hand-off is seamless.
 */
export function HeroStage() {
  const stage = useRef<HTMLElement>(null);
  const boost = useRef(0);
  const { ready, scrollTo } = useScroll();
  const { setFlavor } = useFlavor();

  // ───────────────────────── Intro (after preloader) ─────────────────────────
  useGSAP(
    () => {
      if (!ready) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      if (reduce) {
        tl.from([".hero-letter-in", ".can-intro", ".hero-bar-item"], { autoAlpha: 0, duration: 0.6 });
        return;
      }
      tl.from(".hero-letter-in", {
        yPercent: 120,
        rotateX: -90,
        autoAlpha: 0,
        duration: 1.5,
        stagger: { each: 0.08, from: "center" },
      })
        .from(
          ".can-intro",
          { xPercent: 120, rotation: 28, scale: 0.55, autoAlpha: 0, filter: "blur(14px)", duration: 1.8 },
          0.15,
        )
        .from(".hero-bar-item", { y: 40, autoAlpha: 0, stagger: 0.08, duration: 1.1 }, 0.6)
        .from(".scroll-hint", { autoAlpha: 0, duration: 1 }, 1.2);
    },
    { dependencies: [ready], scope: stage },
  );

  // ─────────────────────── Idle float + mouse parallax ───────────────────────
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.to(".can-float", { y: -14, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(".can-float", { rotation: 1.6, duration: 3.4, ease: "sine.inOut", yoyo: true, repeat: -1 });

      if (!window.matchMedia("(pointer: fine)").matches) return;
      gsap.set(".can-mouse", { transformPerspective: 900 });
      const rx = gsap.quickTo(".can-mouse", "rotationX", { duration: 0.9, ease: "power3" });
      const ry = gsap.quickTo(".can-mouse", "rotationY", { duration: 0.9, ease: "power3" });
      const cx = gsap.quickTo(".can-mouse", "x", { duration: 1.1, ease: "power3" });
      const cy = gsap.quickTo(".can-mouse", "y", { duration: 1.1, ease: "power3" });
      const tx = gsap.quickTo(".hero-title-mouse", "x", { duration: 1.4, ease: "power3" });
      const ty = gsap.quickTo(".hero-title-mouse", "y", { duration: 1.4, ease: "power3" });
      const gx = gsap.quickTo(".stage-glow", "x", { duration: 2, ease: "power3" });
      const gy = gsap.quickTo(".stage-glow", "y", { duration: 2, ease: "power3" });

      const onMove = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        rx(-ny * 14);
        ry(nx * 18);
        cx(nx * 30);
        cy(ny * 20);
        tx(nx * -40);
        ty(ny * -20);
        gx(nx * 160);
        gy(ny * 100);
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      return () => window.removeEventListener("pointermove", onMove);
    },
    { scope: stage },
  );

  // ───────────────────────── Scroll-driven story ─────────────────────────
  useGSAP(
    () => {
      const el = stage.current!;
      const mm = gsap.matchMedia();

      mm.add(
        {
          // Must mirror the `wide:` Tailwind variant in globals.css.
          desktop: WIDE_QUERY,
          mobile: `not all and ${WIDE_QUERY}`,
        },
        (ctx) => {
          const { desktop } = ctx.conditions as { desktop: boolean };
          const can = el.querySelector<HTMLElement>(".can-travel")!;
          const centerSlot = el.querySelector<HTMLElement>(`[data-slot="${CENTER}"] .slot-can`)!;

          // Where the hero can must land so it overlaps the centre lineup can.
          const landing = () => {
            const s = el.getBoundingClientRect();
            const r = centerSlot.getBoundingClientRect();
            return {
              x: r.left + r.width / 2 - (s.left + s.width / 2),
              y: r.top + r.height / 2 - (s.top + s.height / 2),
              scale: (r.height / can.offsetWidth) * 0.99,
            };
          };

          gsap.set(can, { xPercent: -50, yPercent: -50 });

          const tl = gsap.timeline({
            defaults: { ease: "power2.inOut" },
            scrollTrigger: {
              id: "stage",
              trigger: el,
              start: "top top",
              end: desktop ? "+=340%" : "+=300%",
              pin: true,
              scrub: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                boost.current = Math.min(1, Math.abs(self.getVelocity()) / 2500);
              },
            },
          });

          // ── Act 1 → Act 2 ──
          tl.to(
            ".hero-letter",
            {
              yPercent: -40,
              x: (i: number) => (i - 2) * (desktop ? 18 : 10) + "vw",
              autoAlpha: 0,
              filter: "blur(12px)",
              duration: 2,
              stagger: { each: 0.08, from: "center" },
            },
            0,
          )
            .to(".hero-bar", { y: 60, autoAlpha: 0, duration: 1 }, 0)
            .to(".scroll-hint", { autoAlpha: 0, duration: 0.5 }, 0)
            // Act 2: the can stands almost upright *between* the photo and the
            // headline, so it frames the photo instead of covering it.
            // (can body ≈ 83% of the PNG width, so scale is solved for body length)
            .to(
              can,
              {
                rotation: -84,
                x: () => (desktop ? 0.02 : 0.3) * el.offsetWidth,
                y: () => (desktop ? 0.03 : 0.18) * el.offsetHeight,
                scale: () => ((desktop ? 0.74 : 0.44) * el.offsetHeight) / (can.offsetWidth * 0.83),
                duration: 3,
              },
              0,
            )
            .fromTo(
              ".about-media",
              { clipPath: "inset(100% 0% 0% 0% round 28px)" },
              { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 2.2 },
              0.8,
            )
            .fromTo(".about-media img", { scale: 1.35 }, { scale: 1, duration: 3 }, 0.8)
            .fromTo(".about-line", { yPercent: 110 }, { yPercent: 0, duration: 1.4, stagger: 0.18, ease: "power3.out" }, 1.3)
            .fromTo(".about-sub", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1 }, 2.2)
            // hold on Act 2
            .to({}, { duration: 1.4 })
            // ── Act 2 → Act 3 ──
            .addLabel("toLineup")
            .to(".about-media", { clipPath: "inset(0% 0% 100% 0% round 28px)", duration: 1.6 }, "toLineup")
            .to(".about-line", { yPercent: -110, duration: 1.1, stagger: 0.1, ease: "power3.in" }, "toLineup")
            .to(".about-sub", { autoAlpha: 0, y: -30, duration: 0.8 }, "toLineup")
            .to(
              can,
              {
                rotation: -90,
                x: () => landing().x,
                y: () => landing().y,
                scale: () => landing().scale,
                duration: 3,
              },
              "toLineup+=0.3",
            )
            .fromTo(
              ".slot-rise",
              { y: "75vh", autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 2.2, stagger: { amount: 0.5, from: "center" }, ease: "power3.out" },
              "toLineup+=1.2",
            )
            .fromTo(".lineup-head > *", { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1, stagger: 0.12 }, "toLineup+=2")
            .fromTo(".slot-info", { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.08 }, "toLineup+=2.4")
            // seamless hand-off: travelling can → real lineup can
            .to(can, { autoAlpha: 0, duration: 0.25, ease: "none" }, "toLineup+=3.25")
            .fromTo(centerSlot, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: "none" }, "<")
            .to({}, { duration: 1.6 });
        },
      );

      return () => mm.revert();
    },
    { scope: stage },
  );

  const pick = (id: FlavorId) => {
    setFlavor(id);
    scrollTo("#shop");
  };

  return (
    <section ref={stage} id="home" aria-label="NITRO energy drink" className="grain relative h-svh overflow-clip bg-ink">
      {/* ── backdrop ── */}
      <div
        aria-hidden="true"
        className="stage-glow pointer-events-none absolute left-1/2 top-1/2 h-[90vmax] w-[90vmax] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--glow) 0%, transparent 60%)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse 80% 70% at 50% 45%, transparent 30%, #050505 85%)" }}
      />
      <EnergyField boost={boost} />

      {/* ── Act 2: athlete photo ── */}
      <div
        className="about-media absolute left-[5vw] top-[calc(var(--header-h)+1svh)] h-[32svh] w-[90vw] overflow-hidden rounded-[28px] wide:left-[3.3vw] wide:top-[12svh] wide:h-[78svh] wide:w-[42vw]"
        style={{ clipPath: "inset(100% 0% 0% 0% round 28px)" }}
      >
        <Image
          src="/images/athlete.webp"
          alt="Footballer striking the ball, energy trailing from his boot"
          fill
          sizes="(min-width: 768px) 42vw, 90vw"
          className="object-cover object-[50%_35%] grayscale"
        />
        <div className="absolute inset-0 mix-blend-color" style={{ background: "var(--glow)", opacity: 0.18 }} />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-black/60" />
      </div>

      {/* ── Act 1: giant wordmark ── */}
      <div className="hero-title-mouse pointer-events-none absolute inset-x-0 top-[40%] -translate-y-1/2 wide:top-[45.3%]">
        <h1 className="relative -top-[0.053em] flex select-none justify-center font-display text-[min(30.1vw,64svh)] leading-[0.8] tracking-[-0.01em] [perspective:800px]">
          <span className="sr-only">NITRO energy drink</span>
          {LETTERS.map((l, i) => (
            <span key={i} aria-hidden="true" className="hero-letter inline-block">
              <span className="hero-letter-in text-nitro inline-block">{l}</span>
            </span>
          ))}
        </h1>
      </div>

      {/* ── Travelling can ── */}
      <div className="can-travel absolute left-1/2 top-[40%] z-10 w-[88vw] wide:top-[47%] wide:w-[min(46vw,97.8svh)]">
        <div className="can-intro">
          <div className="can-mouse [transform-style:preserve-3d]">
            <div className="can-float">
              <Image
                src="/images/can-hero.webp"
                alt="NITRO Green energy drink can"
                width={1788}
                height={718}
                priority
                sizes="(min-width: 768px) 70vw, 100vw"
                className="h-auto w-full drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Act 2: copy — Figma "Hero tagline": 185px/1920 ≈ 10vw, 4 tight lines ── */}
      <div className="absolute bottom-[6svh] left-[6vw] right-[6vw] z-20 wide:bottom-auto wide:left-[64vw] wide:right-[2vw] wide:top-[13svh]">
        <h2
          className="font-display uppercase text-accent text-[min(15vw,9svh)] tracking-[-0.03em] wide:text-[min(10vw,16svh)]"
          aria-label="Since 2002 producing energy"
        >
          {ABOUT_LINES.map((line) => (
            <span key={line} aria-hidden="true" className="block overflow-hidden pb-[0.03em] pr-[0.12em]">
              <span className="about-line block leading-[0.86]">{line}</span>
            </span>
          ))}
        </h2>
        <div className="about-sub mt-5 max-w-[58vw] opacity-0 wide:mt-8 wide:max-w-sm short:hidden">
          <p className="text-sm leading-relaxed text-white/75 wide:text-base">
            Two decades of turning raw ambition into liquid energy. Brewed for athletes, makers and night owls who
            refuse to run on empty.
          </p>
          <dl className="mt-6 hidden grid-cols-3 gap-4 border-t border-white/15 pt-5 wide:grid [@media(max-height:780px)]:hidden">
            {[
              ["24+", "Years"],
              ["38", "Countries"],
              ["0g", "Sugar"],
            ].map(([v, k]) => (
              <div key={k}>
                <dt className="sr-only">{k}</dt>
                <dd className="font-display text-2xl text-white wide:text-3xl">{v}</dd>
                <dd className="mt-1 text-[11px] uppercase tracking-[0.2em] text-white/50" aria-hidden="true">
                  {k}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* ── Act 3: lineup ── */}
      <div className="absolute inset-x-0 top-[calc(var(--header-h)+3svh)] z-10 text-center wide:top-[calc(var(--header-h)+1svh)]">
        <div className="lineup-head flex flex-col items-center gap-2 overflow-hidden short:hidden">
          <p className="eyebrow opacity-0">The lineup</p>
          <h2 className="font-display text-[8vw] uppercase leading-none opacity-0 wide:text-[3.4vw]">
            Pick your <span className="text-accent">charge</span>
          </h2>
        </div>
      </div>
      <ul className="lineup absolute inset-x-0 bottom-[17svh] z-10 flex items-end justify-center gap-[1.5vw] px-[2vw] wide:bottom-[4svh] wide:gap-[3.2vw]">
        {FLAVORS.map((f, i) => {
          const isCenter = i === CENTER;
          return (
            <li key={f.id} data-slot={i} className="flex flex-col items-center">
              <div className={isCenter ? "" : "slot-rise opacity-0"}>
                <button
                  type="button"
                  onClick={() => pick(f.id)}
                  aria-label={`${f.name}, ${f.taste}, ${formatPrice(f.price)} — view details`}
                  className="group relative block"
                >
                  <span
                    aria-hidden="true"
                    className="absolute bottom-[6%] left-1/2 h-[18%] w-[130%] -translate-x-1/2 rounded-[50%] opacity-40 blur-2xl transition-opacity duration-500 group-hover:opacity-90"
                    style={{ background: f.color }}
                  />
                  <span className="relative block transition-transform duration-500 ease-snap group-hover:-translate-y-4 group-hover:rotate-[-3deg] group-focus-visible:-translate-y-4">
                    <Image
                      src={f.image}
                      alt=""
                      width={f.width}
                      height={f.height}
                      sizes="(min-width: 768px) 12vw, 20vw"
                      className={`slot-can h-auto ${
                        isCenter
                          ? "w-[21vw] opacity-0 wide:w-[min(19vw,calc(52svh*0.397))]"
                          : "w-[17vw] wide:w-[min(15vw,calc(42svh*0.407))]"
                      }`}
                    />
                  </span>
                </button>
              </div>
              <div className="slot-info mt-3 text-center opacity-0 wide:mt-4">
                <p className={`font-display uppercase leading-tight ${isCenter ? "text-[max(10px,2.6vw)] wide:text-[max(12px,1.15vw)]" : "text-[max(9px,2.2vw)] wide:text-[max(11px,0.95vw)]"}`}>
                  {f.name}
                </p>
                <p className="mt-0.5 hidden text-[10px] uppercase tracking-[0.18em] text-white/45 wide:block short:hidden">{f.taste}</p>
                <p className="mt-1 text-[max(10px,2.6vw)] font-semibold wide:text-sm" style={{ color: f.accent }}>
                  {formatPrice(f.price)}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      {/* ── Act 1: bottom bar (Figma: copy · CTAs · socials) ── */}
      <div className="hero-bar absolute inset-x-0 bottom-[4svh] z-20 wide:bottom-[12svh] short:bottom-[5svh]">
        <div className="container-x flex flex-col items-center gap-5 wide:flex-row wide:items-end wide:justify-between">
          <p className="hero-bar-item max-w-[22rem] text-center short:hidden text-xs uppercase leading-relaxed text-white/80 wide:text-left wide:text-sm">
            Zero sugar. 160mg natural caffeine. Engineered for the ones who never hit pause.
          </p>
          <div className="hero-bar-item flex items-center gap-4">
            <Magnetic>
              <button type="button" onClick={() => scrollTo("#shop")} className="btn btn-light px-7 text-xs">
                Buy Now
              </button>
            </Magnetic>
            <Magnetic>
              <button
                type="button"
                onClick={() => {
                  const st = ScrollTrigger.getById("stage");
                  if (st) scrollTo(st.start + (st.end - st.start) * 0.4);
                }}
                className="btn btn-ghost group px-7 text-xs"
              >
                More info
                <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </Magnetic>
          </div>
          <ul className="hero-bar-item flex items-center gap-3" aria-label="Social media">
            {SOCIALS.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="grid h-9 w-9 place-items-center rounded-full border border-accent/70 text-accent transition-colors duration-300 hover:bg-accent hover:text-black"
                >
                  <Icon className="h-4 w-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="scroll-hint pointer-events-none absolute bottom-[1.5svh] left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 wide:flex" aria-hidden="true">
        <span className="h-8 w-px overflow-hidden bg-white/15">
          <span className="block h-1/2 w-full animate-[scrollhint_1.6s_ease-in-out_infinite] bg-accent" />
        </span>
      </div>
    </section>
  );
}
