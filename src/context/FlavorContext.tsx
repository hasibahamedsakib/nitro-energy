"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_FLAVOR, getFlavor, type Flavor, type FlavorId } from "@/data/flavors";

interface FlavorContextValue {
  flavor: Flavor;
  setFlavor: (id: FlavorId) => void;
}

const FlavorContext = createContext<FlavorContextValue | null>(null);

/**
 * The selected flavour drives the whole site theme: `--accent` / `--glow` are
 * registered with @property in globals.css so the colour change is tweened by
 * the browser (no React re-render of every themed element needed).
 */
export function FlavorProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<FlavorId>(DEFAULT_FLAVOR);
  const flavor = getFlavor(id);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--accent", flavor.accent);
    root.style.setProperty("--glow", flavor.color);
    root.dataset.flavor = flavor.id;
  }, [flavor]);

  const setFlavor = useCallback((next: FlavorId) => setId(next), []);
  const value = useMemo(() => ({ flavor, setFlavor }), [flavor, setFlavor]);

  return <FlavorContext.Provider value={value}>{children}</FlavorContext.Provider>;
}

export function useFlavor() {
  const ctx = useContext(FlavorContext);
  if (!ctx) throw new Error("useFlavor must be used inside <FlavorProvider>");
  return ctx;
}
