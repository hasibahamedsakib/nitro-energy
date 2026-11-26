# ⚡ NITRO — 3D Animated Energy Drink Website

A fully responsive, animation-rich landing page and mini-store built from the
[“3d Animation Energy Drink Website” Figma file](https://www.figma.com/design/cD0AuCsGC0zrupvtxeeUzI/3d-Animation-Energy-Drink-Website-%E2%9A%A1--Community-?node-id=1-2&m=dev)
for the **Ontenet Digital Ltd. — Frontend Developer** technical task.

> **🔗 Live:** [nitro-energy-drink.vercel.app](https://nitro-energy-drink.vercel.app/) · **📦 Repo:** [github.com/hasibahamedsakib/nitro-energy](https://github.com/hasibahamedsakib/nitro-energy)

---

## 🎯 Try these two interactions

### 1. Choose a flavour → the whole site changes colour
1. Scroll to the **lineup** at the end of the hero (or click **Shop** in the navbar).
2. Click any can in the lineup, **or** pick a flavour from the list in **Choose your flavour**. The list works with the keyboard too (↑ ↓ ← → Home End).
3. What happens:
   - The current can **spins out** and the new flavour **spins in** (GSAP, with direction-aware rotation).
   - The rotating text ring turns, the flavour name slides up, and the taste bars (caffeine, intensity, sweetness) animate to their new values.
   - The **site-wide theme colour** fades to the new flavour: buttons, glows, the NITRO wordmark, the custom cursor and even the WebGL particles. `--accent` is a registered CSS `@property`, so the browser tweens the colour itself with no React re-render.

### 2. Add to cart → the can flies into the bag
1. Set a quantity with **− / +** and press **Add to cart**.
2. What happens:
   - A copy of the can **jumps up, spins and flies along a curve** into the cart icon in the navbar (GSAP timeline from the button to the cart position).
   - The cart badge **bumps** with an elastic scale, and the button briefly says *“Added — let’s go!”*.
   - Click the bag to open the **cart drawer**. Cart lines slide in, quantities can be edited, shipping is free over 50 $, and the cart is kept in `localStorage`, so it survives a refresh.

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
