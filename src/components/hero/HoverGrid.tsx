"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

type Props = {
  /** Size of one square cell in px */
  cell?: number;
  className?: string;
};

/**
 * A grid of frosted-glass squares. The square under the pointer lights up
 * (its 4 neighbours softly), then fades out slowly, leaving a trail.
 * It listens on window, so it keeps working while the cursor is over text/buttons above it.
 * DOM is mutated directly (no React re-render per mouse move).
 */
export function HoverGrid({ cell = 76, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const [{ cols, rows }, setDims] = useState({ cols: 0, rows: 0 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setDims({ cols: Math.ceil(width / cell), rows: Math.ceil(height / cell) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [cell]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !cols || !rows) return;
    if (window.matchMedia("(hover: none)").matches) return;

    let active: HTMLElement[] = [];
    let last = -1;

    const clear = () => {
      active.forEach((c) => c.removeAttribute("data-state"));
      active = [];
      last = -1;
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;

      // spotlight for the faint grid lines
      spot.current?.style.setProperty("--mx", `${x}px`);
      spot.current?.style.setProperty("--my", `${y}px`);
      spot.current?.style.setProperty("--o", x >= 0 && y >= 0 && x <= r.width && y <= r.height ? "1" : "0");

      if (x < 0 || y < 0 || x >= r.width || y >= r.height) return clear();
      const c = Math.floor(x / cell);
      const rw = Math.floor(y / cell);
      const idx = rw * cols + c;
      if (idx === last) return;
      clear();
      last = idx;

      const kids = el.children;
      const set = (cc: number, rr: number, state: string) => {
        if (cc < 0 || rr < 0 || cc >= cols || rr >= rows) return;
        const node = kids[rr * cols + cc] as HTMLElement | undefined;
        if (!node?.classList.contains("hg-cell")) return;
        node.dataset.state = state;
        active.push(node);
      };
      set(c, rw, "on");
      set(c - 1, rw, "near");
      set(c + 1, rw, "near");
      set(c, rw - 1, "near");
      set(c, rw + 1, "near");
    };

    const onLeave = () => {
      clear();
      spot.current?.style.setProperty("--o", "0");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [cols, rows, cell]);

  return (
    <>
      {/* faint grid lines revealed around the cursor */}
      <div
        ref={spot}
        aria-hidden
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${className}`}
        style={{
          opacity: "var(--o, 0)",
          backgroundImage:
            "linear-gradient(to right, rgb(255 255 255 / .35) 1px, transparent 1px), linear-gradient(to bottom, rgb(255 255 255 / .35) 1px, transparent 1px)",
          backgroundSize: `${cell}px ${cell}px`,
          WebkitMaskImage:
            "radial-gradient(260px circle at var(--mx, -999px) var(--my, -999px), black, transparent 70%)",
          maskImage:
            "radial-gradient(260px circle at var(--mx, -999px) var(--my, -999px), black, transparent 70%)",
        }}
      />
      <div ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
        {Array.from({ length: cols * rows }, (_, i) => (
          <div
            key={i}
            className="hg-cell"
            style={{
              left: (i % cols) * cell,
              top: Math.floor(i / cols) * cell,
              width: cell,
              height: cell,
            }}
          >
            <div className="hg-glass" />
            <span className="hg-dot" style={{ left: 0, top: 0 }} />
            <span className="hg-dot" style={{ left: "100%", top: 0 }} />
            <span className="hg-dot" style={{ left: 0, top: "100%" }} />
            <span className="hg-dot" style={{ left: "100%", top: "100%" }} />
          </div>
        ))}
      </div>
    </>
  );
}
