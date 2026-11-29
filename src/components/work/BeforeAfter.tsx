"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { MoveHorizontal } from "lucide-react";
import type { Cover } from "@/content/work";
import { CoverArt } from "./CoverArt";

/**
 * Before/after comparison. Drag anywhere (or use arrow keys / Home / End) to move the divider;
 * the "after" layer is revealed with clip-path, so only paint changes, never layout.
 */
export function BeforeAfter({ before, after, accent, caption }: { before: Cover; after: Cover; accent: string; caption: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [pos, setPos] = useState(50);

  const setFrom = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    setFrom(e.clientX);
  };
  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    const next = { ArrowLeft: pos - step, ArrowRight: pos + step, Home: 0, End: 100 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setPos(Math.min(100, Math.max(0, next)));
  };

  return (
    <figure>
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label="Before and after comparison"
        data-cursor="Drag"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-valuetext={`${Math.round(pos)}% showing the redesign`}
        onPointerDown={onDown}
        onPointerMove={(e) => dragging.current && setFrom(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        onKeyDown={onKey}
        className="relative aspect-[16/10] cursor-ew-resize touch-pan-y overflow-hidden rounded-[20px] bg-card ring-1 ring-line outline-none select-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <CoverArt cover={before} accent={accent} />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>
          <CoverArt cover={after} accent={accent} />
        </div>

        <span className="absolute top-4 left-4 rounded-full bg-black/60 px-2.5 py-1 text-[12px] font-medium text-white backdrop-blur">Before</span>
        <span className="absolute top-4 right-4 rounded-full px-2.5 py-1 text-[12px] font-medium text-white" style={{ background: accent }}>
          After
        </span>

        {/* divider + knob */}
        <div className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(0_0_0_/_0.08)]" style={{ left: `${pos}%` }}>
          <span className="absolute top-1/2 left-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-ink shadow-[0_8px_20px_-6px_rgb(0_0_0_/_0.4)] ring-1 ring-black/5">
            <MoveHorizontal className="size-5" />
          </span>
        </div>
      </div>
      <figcaption className="mt-3 text-[14px] text-muted">{caption}</figcaption>
    </figure>
  );
}
