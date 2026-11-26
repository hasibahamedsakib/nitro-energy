"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { getFlavor, type FlavorId } from "@/data/flavors";

interface Moment {
  title: string;
  word: string;
  copy: string;
  flavor: FlavorId;
  photo?: string; // object-position for the athlete crop
}

const MOMENTS: Moment[] = [
  { title: "Match day", word: "Kick", copy: "Ninety minutes. Zero hesitation.", flavor: "green", photo: "50% 30%" },
  { title: "Night shift", word: "Night", copy: "When the city sleeps, you build.", flavor: "blue" },
  { title: "Leg day", word: "Power", copy: "Last rep, best rep.", flavor: "red", photo: "30% 90%" },
  { title: "Finals week", word: "Focus", copy: "Ice-cold clarity for the long haul.", flavor: "sky" },
  { title: "Road trip", word: "Drive", copy: "Golden hour, open road.", flavor: "gold" },
];

export function Gallery() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const t = track.current!;
        const distance = () => t.scrollWidth - window.innerWidth;
        const scroll = gsap.to(t, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        gsap.to(".gallery-progress", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
        });
        // Parallax inside each panel, driven by the horizontal tween.
        gsap.utils.toArray<HTMLElement>(".moment").forEach((panel) => {
          const st = { trigger: panel, containerAnimation: scroll, start: "left right", end: "right left", scrub: true };
          gsap.fromTo(panel.querySelector(".moment-can"), { xPercent: 40, rotation: 25 }, { xPercent: -40, rotation: -15, ease: "none", scrollTrigger: st });
          gsap.fromTo(panel.querySelector(".moment-word"), { xPercent: 20 }, { xPercent: -30, ease: "none", scrollTrigger: st });
          const img = panel.querySelector(".moment-photo");
          if (img) gsap.fromTo(img, { xPercent: -8, scale: 1.2 }, { xPercent: 8, scale: 1.2, ease: "none", scrollTrigger: st });
        });
      });
      gsap.from(".gallery-head > *", {
        y: 50,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 1,
        scrollTrigger: { trigger: root.current, start: "top 75%" },
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="gallery" aria-labelledby="gallery-title" className="relative overflow-clip bg-ink py-20 md:flex md:h-svh md:flex-col md:justify-center md:py-0">
      <div className="gallery-head container-x mb-10 flex items-end justify-between gap-6 md:mb-8">
        <div>
          <p className="eyebrow">Gallery</p>
          <h2 id="gallery-title" className="mt-4 font-display text-[11vw] uppercase leading-none md:text-6xl">
            Fuel every <span className="text-accent">move</span>
          </h2>
        </div>
        <div className="hidden w-64 md:block" aria-hidden="true">
          <div className="h-px w-full bg-white/15">
            <div className="gallery-progress h-px origin-left scale-x-0 bg-accent" />
          </div>
          <p className="mt-3 text-right text-xs uppercase tracking-[0.3em] text-white/45">Scroll →</p>
        </div>
      </div>

      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 md:w-max md:snap-none md:gap-8 md:overflow-visible md:px-[4vw]"
        data-lenis-prevent-touch
      >
        {MOMENTS.map((m, i) => {
          const f = getFlavor(m.flavor);
          return (
            <article
              key={m.title}
              className="moment relative h-[70svh] w-[85vw] shrink-0 snap-center overflow-hidden rounded-[28px] border border-white/10 md:h-[66svh] md:w-[62vw] lg:w-[52vw]"
              style={{
                background: `radial-gradient(120% 90% at 80% 100%, ${f.color}55, transparent 60%), linear-gradient(160deg, #111 0%, #050505 70%)`,
              }}
            >
              {m.photo && (
                <div className="absolute inset-0">
                  <Image
                    src="/images/athlete.webp"
                    alt=""
                    fill
                    sizes="(min-width: 768px) 60vw, 85vw"
                    className="moment-photo object-cover grayscale"
                    style={{ objectPosition: m.photo }}
                  />
                  {/* duotone in the flavour colour */}
                  <div className="absolute inset-0 mix-blend-multiply" style={{ background: f.color, opacity: 0.55 }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                </div>
              )}
              <p
                aria-hidden="true"
                className="moment-word text-outline pointer-events-none absolute left-0 top-[8%] whitespace-nowrap font-display text-[34vw] uppercase leading-none md:text-[17vw]"
              >
                {m.word}
              </p>
              <Image
                src={f.image}
                alt={`${f.name} can`}
                width={f.width}
                height={f.height}
                sizes="(min-width: 768px) 18vw, 40vw"
                className="moment-can absolute bottom-[-6%] right-[6%] h-[78%] w-auto drop-shadow-[0_40px_60px_rgba(0,0,0,0.7)]"
              />
              <div className="absolute bottom-0 left-0 p-6 md:p-10">
                <p className="font-display text-sm" style={{ color: f.accent }}>
                  0{i + 1} / 0{MOMENTS.length}
                </p>
                <h3 className="mt-2 font-display text-4xl uppercase md:text-6xl">{m.title}</h3>
                <p className="mt-2 max-w-[16rem] text-white/70">{m.copy}</p>
                <p className="mt-4 text-xs uppercase tracking-[0.25em] text-white/45">Fuelled by {f.name}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
