export type FlavorId = "gold" | "red" | "green" | "sky" | "blue";

export interface Flavor {
  id: FlavorId;
  name: string;
  taste: string;
  tagline: string;
  description: string;
  /** Raw brand colour taken from the Figma file — used for glows. */
  color: string;
  /** Text-safe variant of the colour (passes contrast on #050505). */
  accent: string;
  price: number;
  image: string;
  /** Intrinsic size of the exported asset, keeps next/image CLS-free. */
  width: number;
  height: number;
  stats: { caffeine: number; intensity: number; sweetness: number };
}

export const FLAVORS: Flavor[] = [
  {
    id: "gold",
    name: "Nitro Gold",
    taste: "Tropical Mango",
    tagline: "Sunrise in a can",
    description:
      "Sun-ripened mango and passion fruit with a bright citrus finish. Smooth energy that lasts from first light to last set.",
    color: "#FF8000",
    accent: "#FFA42B",
    price: 10.5,
    image: "/images/can-gold.webp",
    width: 470,
    height: 1156,
    stats: { caffeine: 70, intensity: 62, sweetness: 74 },
  },
  {
    id: "red",
    name: "Nitro Red",
    taste: "Wild Cherry",
    tagline: "Hits like a red light start",
    description:
      "Dark cherry and pomegranate with a sharp, tart bite. Built for sprints, PBs and anyone who refuses to slow down.",
    color: "#FF0000",
    accent: "#FF3B3B",
    price: 11,
    image: "/images/can-red.webp",
    width: 555,
    height: 1365,
    stats: { caffeine: 85, intensity: 88, sweetness: 55 },
  },
  {
    id: "green",
    name: "Nitro Green",
    taste: "Original Citrus",
    tagline: "The original charge",
    description:
      "Our flagship. A zesty lemon-lime surge with 160mg of natural caffeine, taurine and B-vitamins. Zero sugar, zero compromise.",
    color: "#E0E600",
    accent: "#E0E600",
    price: 12,
    image: "/images/can-green.webp",
    width: 653,
    height: 1646,
    stats: { caffeine: 100, intensity: 95, sweetness: 40 },
  },
  {
    id: "sky",
    name: "Nitro Sky",
    taste: "Arctic Blue Raspberry",
    tagline: "Ice-cold focus",
    description:
      "Frozen blue raspberry with a cooling mint edge. Crisp, clean focus for late-night sessions and long drives.",
    color: "#00B2FF",
    accent: "#2EC3FF",
    price: 11,
    image: "/images/can-sky.webp",
    width: 555,
    height: 1365,
    stats: { caffeine: 80, intensity: 70, sweetness: 60 },
  },
  {
    id: "blue",
    name: "Nitro Blue",
    taste: "Midnight Grape",
    tagline: "After-dark fuel",
    description:
      "Concord grape and blackcurrant, deep and bold. The night-shift favourite with a slow-release energy curve.",
    color: "#0004FF",
    accent: "#6C74FF",
    price: 10.5,
    image: "/images/can-blue.webp",
    width: 470,
    height: 1156,
    stats: { caffeine: 75, intensity: 66, sweetness: 68 },
  },
];

export const DEFAULT_FLAVOR: FlavorId = "green";

export const getFlavor = (id: FlavorId): Flavor =>
  FLAVORS.find((f) => f.id === id) ?? FLAVORS[2];

export const formatPrice = (value: number) => `${value.toFixed(2)} $`;
