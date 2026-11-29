"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type MarqueeProps = {
  children: ReactNode;
  /** Seconds for one full loop. */
  duration?: number;
  reverse?: boolean;
  /** Pause while hovered / focused. */
  pauseOnHover?: boolean;
  /** Soft fade at the left/right edges. */
  fade?: boolean;
  className?: string;
  trackClassName?: string;
  /** Start this far into the loop (seconds), so stacked rows don't line up. */
  offset?: number;
};

/**
 * Infinite horizontal marquee. Content is rendered twice and the track slides by -50%,
 * so the loop is seamless. CSS animation only (transform), paused when off-screen.
 * The duplicate copy is aria-hidden so assistive tech reads each item once.
 * Reduced motion: no animation, the row becomes a normal horizontal scroller.
 */
export function Marquee({ children, duration = 50, reverse, pauseOnHover, fade = true, className, trackClassName, offset = 0 }: MarqueeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const mask = fade
    ? "linear-gradient(to right, transparent, black 8%, black 92%, transparent)"
    : undefined;

  if (reduce) {
    return (
      <div className={cn("overflow-x-auto", className)} style={{ WebkitMaskImage: mask, maskImage: mask }}>
        <div className={cn("flex w-max", trackClassName)}>{children}</div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      data-paused={paused}
      data-hover-pause={pauseOnHover}
      className={cn("marquee overflow-hidden", className)}
      style={{ WebkitMaskImage: mask, maskImage: mask }}
    >
      <div
        className="marquee-track flex w-max will-change-transform"
        data-reverse={reverse}
        style={{ "--marquee-duration": `${duration}s`, animationDelay: `${-offset}s` } as React.CSSProperties}
      >
        <div className={cn("flex shrink-0", trackClassName)}>{children}</div>
        <div className={cn("flex shrink-0", trackClassName)} aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
