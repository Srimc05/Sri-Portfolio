"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { tools, toolRings, type Tool } from "@/content/proof";
import { site } from "@/lib/site";
import { ScaleToFit } from "@/components/illustrations/ScaleToFit";
import { ToolIcon } from "./ToolIcon";

const SIZE = 480;
/** Radius and lap time per ring, inside → out; neighbouring rings spin in opposite directions. */
const RINGS = [
  { radius: 84, duration: 30 },
  { radius: 148, duration: 46 },
  { radius: 210, duration: 64 },
];

/**
 * Orbiting tool belt: an empty centre with three rings of tool icons spinning in
 * alternating directions (icons counter-rotate to stay upright). CSS animation only; paused
 * off-screen and static for reduced motion. Authored at 480×480 and scaled to fit.
 */
export function ToolOrbit() {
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

  return (
    <div ref={ref} className="size-full" data-paused={paused || !!reduce}>
      <ScaleToFit width={SIZE} height={SIZE} max={1.1}>
        <div role="img" aria-label={`Tools ${site.name} works with: ${tools.join(", ")}.`} className="relative size-full">
          {toolRings.map((ring, i) => (
            <Ring key={i} tools={[...ring]} radius={RINGS[i].radius} duration={RINGS[i].duration} reverse={i % 2 === 1} />
          ))}
        </div>
      </ScaleToFit>
    </div>
  );
}

function Ring({ tools: items, radius, duration, reverse }: { tools: Tool[]; radius: number; duration: number; reverse?: boolean }) {
  return (
    <div aria-hidden className="absolute inset-0">
      {/* the orbit path */}
      <span
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-neutral-300"
        style={{ width: radius * 2, height: radius * 2 }}
      />
      <div
        className="orbit-ring absolute inset-0"
        data-reverse={reverse}
        style={{ "--orbit-duration": `${duration}s` } as React.CSSProperties}
      >
        {items.map((t, i) => {
          const angle = (360 / items.length) * i;
          return (
            <div
              key={t}
              className="absolute top-1/2 left-1/2"
              style={{ transform: `rotate(${angle}deg) translate(${radius}px) rotate(${-angle}deg)` }}
            >
              <div className="-translate-x-1/2 -translate-y-1/2">
                <div className="orbit-upright">
                  <ToolIcon tool={t} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
