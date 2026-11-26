# ⚡ NITRO — 3D Animated Energy Drink Website

A fully responsive, animation-rich landing page and mini-store built from the
[“3d Animation Energy Drink Website” Figma file](https://www.figma.com/design/cD0AuCsGC0zrupvtxeeUzI/3d-Animation-Energy-Drink-Website-%E2%9A%A1--Community-?node-id=1-2&m=dev)
for the **Ontenet Digital Ltd. — Frontend Developer** technical task.

> **Live:** _add Vercel URL here_ · **Repo:** _add GitHub URL here_

---

## ✨ Highlights

| Area | What's inside |
| --- | --- |
| **Figma → code** | All three frames (Hero · “Since 2002 Producing” · 5-can lineup) rebuilt with the original assets, colours (`#E0E600`, radial `#7D8000 → #E0E600`), Outfit typeface, spacing and layout ratios (sizes converted from the 1920px artboard to `vw` / `svh`). |
| **Scroll storytelling** | One pinned stage (GSAP ScrollTrigger, scrubbed) moves a single can through the three Figma frames: wordmark letters explode outward → the can grows over the athlete photo → it turns upright and **lands exactly in the lineup slot** (landing point measured live with `getBoundingClientRect`, recalculated on resize). |
| **WebGL** | React Three Fiber particle field: 1,600 GPU-animated sparks in a custom GLSL shader, in a single draw call. Responds to the cursor and scroll velocity, follows the theme colour, and pauses when off-screen. |
| **Live theming** | Picking a flavour re-themes the **whole site** (buttons, glows, particles, wordmark). `--accent` is registered with `@property`, so the browser itself animates the colour change. |
| **Micro-interactions** | Preloader that tracks real image loading, magnetic buttons, custom cursor, 3D mouse-tilt, a can that flies into the cart, spotlight cards, a footer wordmark that “charges” under the cursor, and marquees whose speed reacts to scroll velocity. |
| **Store logic** | Flavour switcher (accessible tabs with arrow keys), quantity stepper, cart drawer with free-shipping threshold, `localStorage` persistence (sanitised on load), focus trap and Esc to close. |
| **REST API** | `POST /api/subscribe` route handler with server-side validation, used by the newsletter form (loading, error and success states). |
| **Responsive** | Mobile-first. The pinned story re-choreographs on phones via `gsap.matchMedia`; the gallery turns into native swipe with scroll-snap; there is a full-screen animated mobile menu. |
| **A11y** | Semantic landmarks, skip link, ARIA tabs/dialogs, visible focus rings, `prefers-reduced-motion` respected (Lenis off, intros shortened, particle count reduced). |
| **SEO / perf** | Static page (SSG), metadata + OG image, JSON-LD product list, `next/font` self-hosting, WebP assets (~1 MB total), lazy-loaded WebGL chunk, and a single RAF loop shared by Lenis and GSAP. |

## 🧱 Tech stack

- **Next.js 16** (App Router, SSG, Route Handlers) · **React 19** · **TypeScript**
- **Tailwind CSS v4** (design tokens via `@theme`)
- **GSAP 3** — ScrollTrigger, SplitText, `useGSAP` · **Lenis** smooth scroll
- **Three.js / React Three Fiber** — custom shader material
- **Jest + React Testing Library** · ESLint · GitHub Actions CI

## 🗂 Structure

```
src/
├─ app/                 layout (fonts, metadata), page (sections + JSON-LD), api/subscribe
├─ components/
│  ├─ sections/         HeroStage · Marquee · Showcase · Features · Gallery · Contact
│  ├─ three/            EnergyField (R3F + GLSL)
│  ├─ ui/               Magnetic, Cursor, icons
│  └─ Navbar, CartDrawer, Preloader, Newsletter
├─ context/             FlavorContext · CartContext (+ pure reducer) · ScrollContext (Lenis)
├─ data/flavors.ts      single source of truth for products
└─ lib/                 gsap registration, validation
```

## 🚀 Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # Jest + RTL
npm run lint && npm run typecheck
npm run build && npm start
```

## ☁️ Deploy (Vercel)

1. Push to GitHub → import the repo on [vercel.com/new](https://vercel.com/new) (zero config).
2. Optional: set `NEXT_PUBLIC_SITE_URL` to the production URL for absolute OG links.

## 📝 Notes & decisions

- **Font:** the Figma file uses *Sakana*, a commercial typeface. I used **Russo One** (free, similar heavy and wide tech style), loaded through `next/font`. Swapping it is a one-line change in `layout.tsx`.
- **Assets** were exported from the Figma file and converted to WebP.
- The checkout is a front-end demo: no payment is processed.
