"use client";

import type { ReactNode } from "react";
import { CartProvider } from "./CartContext";
import { FlavorProvider } from "./FlavorContext";
import { ScrollProvider } from "./ScrollContext";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ScrollProvider>
      <FlavorProvider>
        <CartProvider>{children}</CartProvider>
      </FlavorProvider>
    </ScrollProvider>
  );
}
