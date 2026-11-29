"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import type { Metric } from "@/content/work";

const format = (m: Metric, v: number) => `${m.prefix ?? ""}${v.toFixed(m.decimals ?? 0)}${m.suffix ?? ""}`;

/**
 * Animated number: counts from `metric.from` (or 0) to `metric.value` when it scrolls into view,
 * and again whenever `replay` changes (e.g. on card hover). Renders the final value on the server
 * and for reduced motion, so it's never blank or wrong without JS.
 */
export function Counter({ metric, replay = 0, className }: { metric: Metric; replay?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView || reduce) return;
    const controls = animate(metric.from ?? 0, metric.value, {
      duration: 1.4,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => (el.textContent = format(metric, v)),
    });
    return () => controls.stop();
  }, [inView, replay, reduce, metric]);

  return (
    <span ref={ref} className={className} aria-label={`${format(metric, metric.value)} ${metric.label}`}>
      {format(metric, metric.value)}
    </span>
  );
}
