"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  /** The illustration's design size in px. It's authored at this size and scaled to fit. */
  width: number;
  height: number;
  /** Upper bound for the scale (default 1: never upscale past the design size). */
  max?: number;
  className?: string;
  children: ReactNode;
};

/**
 * Renders children at a fixed design size and uniformly scales them to fit the container,
 * so illustrations stay pixel-perfect at every breakpoint. The container needs a height.
 */
export function ScaleToFit({ width, height, max = 1, className, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect;
      setScale(Math.min(w / width, h / height, max));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, height, max]);

  return (
    <div ref={ref} className={cn("relative size-full", className)}>
      <div
        className="absolute top-1/2 left-1/2 origin-center transition-opacity duration-300"
        style={{
          width,
          height,
          transform: `translate(-50%, -50%) scale(${scale ?? 1})`,
          opacity: scale === null ? 0 : 1,
        }}
      >
        {children}
      </div>
    </div>
  );
}
