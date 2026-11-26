import type { Metadata, Viewport } from "next";
import { Outfit, Russo_One } from "next/font/google";
import { Providers } from "@/context/Providers";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

/**
 * The Figma file uses "Sakana" (a commercial typeface). Russo One is the
 * closest free match for its heavy, wide, rounded-tech letterforms.
 */
const display = Russo_One({
  variable: "--font-display-face",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nitro-energy-drink.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NITRO — Energy Drink | Zero Sugar. Full Throttle.",
    template: "%s | NITRO Energy",
  },
  description:
    "NITRO energy drink — 160mg natural caffeine, zero sugar and five electrifying flavours. Fuel every move.",
  keywords: ["energy drink", "nitro", "zero sugar", "caffeine", "sports drink"],
  openGraph: {
    type: "website",
    title: "NITRO — Zero Sugar. Full Throttle.",
    description: "Five electrifying flavours. 160mg natural caffeine. Zero sugar.",
    images: [{ url: "/images/og-base.jpg", width: 1200, height: 750, alt: "NITRO energy drink can" }],
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${outfit.variable} ${display.variable} is-loading`} suppressHydrationWarning>
      <body className="antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-accent focus:px-4 focus:py-2 focus:text-black"
        >
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
