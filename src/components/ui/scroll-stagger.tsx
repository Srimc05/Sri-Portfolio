"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

type ScrollStaggerProps = {
  /** Element to render (default div). */
  as?: ElementType;
  /** Selector for the children that stagger in, e.g. "[data-panel]". */
  item: string;
  /** Where they come from (plain values only, e.g. `{ y: 48 }`); they always fade in from 0. */
  from?: gsap.TweenVars;
  /** ScrollTrigger start (default "top 82%"). */
  start?: string;
  stagger?: number;
  clearProps?: string;
  className?: string;
  children: ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, "children" | "className">;

/**
 * The one client-side job most sections had: stagger their cards in when they scroll into view.
 * Wrapping that here lets the sections themselves stay server components (plain HTML, no JS),
 * with only this small island hydrated around their grid.
 */
export function ScrollStagger({
  as: Tag = "div",
  item,
  from = { y: 48 },
  start = "top 82%",
  stagger = 0.08,
  clearProps = "transform,opacity,visibility",
  className,
  children,
  ...rest
}: ScrollStaggerProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      gsap.from(gsap.utils.toArray<HTMLElement>(item, ref.current), {
        autoAlpha: 0,
        ...from,
        duration: 0.9,
        stagger,
        ease: "power3.out",
        clearProps,
        scrollTrigger: { trigger: ref.current, start, once: true },
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  );
}
