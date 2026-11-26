import { CartDrawer } from "@/components/CartDrawer";
import { Navbar } from "@/components/Navbar";
import { Preloader } from "@/components/Preloader";
import { Contact } from "@/components/sections/Contact";
import { Features } from "@/components/sections/Features";
import { Gallery } from "@/components/sections/Gallery";
import { HeroStage } from "@/components/sections/HeroStage";
import { Marquee } from "@/components/sections/Marquee";
import { Showcase } from "@/components/sections/Showcase";
import { Cursor } from "@/components/ui/Cursor";
import { FLAVORS } from "@/data/flavors";

// Structured data so search engines understand the product range.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "NITRO Energy Drink flavours",
  itemListElement: FLAVORS.map((f, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Product",
      name: f.name,
      description: f.description,
      image: f.image,
      brand: { "@type": "Brand", name: "NITRO" },
      offers: { "@type": "Offer", price: f.price.toFixed(2), priceCurrency: "USD", availability: "https://schema.org/InStock" },
    },
  })),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Preloader />
      <Cursor />
      <Navbar />
      <CartDrawer />
      <main id="main">
        <HeroStage />
        <Marquee />
        <Showcase />
        <Features />
        <Gallery />
        <Contact />
      </main>
    </>
  );
}
