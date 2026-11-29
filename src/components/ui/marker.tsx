"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type MarkerProps = {
  children: ReactNode;
  /**
   * "scroll": wipes in once when scrolled into view (default).
   * "manual": does nothing by itself; a parent timeline tweens `--marker` (0→1) and `color`.
   */
  animate?: "scroll" | "manual";
  className?: string;
};

/**
 * The violet "marker" highlight: a solid block that wipes in left→right behind a phrase,
 * then the text flips to white. The block is a ::before scaled by the `--marker` CSS variable,
 * so only `transform` animates (no layout shift).
 */
export function Marker({ children, animate = "scroll", className }: MarkerProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || animate !== "scroll") return;
      if (prefersReducedMotion()) {
        gsap.set(el, { "--marker": 1, color: "#fff" });
        return;
      }
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: "top 85%", once: true } })
        .to(el, { "--marker": 1, duration: 0.7, ease: "power3.inOut" })
        .to(el, { color: "#fff", duration: 0.25 }, "-=0.35");
    },
    { scope: ref, dependencies: [animate] },
  );

  return (
    <span ref={ref} data-marker className={cn("marker-wipe", className)}>
      {children}
    </span>
  );
}
