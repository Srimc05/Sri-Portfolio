"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

const LenisContext = createContext<Lenis | null>(null);

/** Access the Lenis instance (null on touch devices, with reduced motion, or before it loads). */
export const useLenis = () => useContext(LenisContext);

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger and Lenis share one animation
 * frame. Only for mouse/trackpad scrolling: touch devices keep their native (already smooth,
 * momentum) scrolling, and reduced motion turns it off. The library is loaded on demand, so it
 * is not part of the page's startup code.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let instance: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;
    let cancelled = false;

    import("lenis").then(({ default: LenisCtor }) => {
      if (cancelled) return;
      instance = new LenisCtor({
        lerp: 0.1,
        wheelMultiplier: 1,
        anchors: { offset: -16 }, // smooth-scroll for #hash links
      });
      instance.on("scroll", ScrollTrigger.update);
      const lenisInstance = instance;
      tick = (time: number) => lenisInstance.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      setLenis(instance);
    });

    return () => {
      cancelled = true;
      if (tick) gsap.ticker.remove(tick);
      instance?.destroy();
      setLenis(null);
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
