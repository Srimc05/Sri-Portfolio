"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { cn } from "@/lib/utils";

// Several illustrations can mount in the same scroll; refresh ScrollTrigger once afterwards.
let refreshTimer: ReturnType<typeof setTimeout> | undefined;
function scheduleRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 250);
}

/**
 * Renders `children` only once the box comes within 300px of the viewport (or has been scrolled
 * past), then keeps them.
 * The box itself always fills its parent (size-full), so the layout is identical before and after.
 *
 * Used for the heavy illustrations: on a phone, building all of them during page load cost ~10 s of
 * main-thread work, while only the one or two near the top are actually visible.
 */
// Top margin is effectively unlimited: anything already scrolled past counts as "near" too. Without it,
// a fast scroll on a busy phone can jump straight over a box between two observer checks, and the box
// would stay empty until the visitor scrolled back to it. Bottom margin: build 300px before it shows.
const ROOT_MARGIN = "100000px 0px 300px 0px";

export function LazyMount({ children, className, rootMargin = ROOT_MARGIN }: { children: ReactNode; className?: string; rootMargin?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setShow(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);

  useEffect(() => {
    if (show) scheduleRefresh();
  }, [show]);

  return (
    <div ref={ref} data-lazy={show ? "mounted" : "waiting"} className={cn("size-full", className)}>
      {show ? children : null}
    </div>
  );
}
