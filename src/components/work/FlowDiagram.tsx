"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * Process flow that draws itself as you scroll: each node pops and fills with the accent,
 * then the connector to the next node grows. Horizontal on desktop, vertical on mobile.
 * Scrubbed with ScrollTrigger (it's narrative, so it follows the scroll both ways).
 */
export function FlowDiagram({ steps, accent }: { steps: string[]; accent: string }) {
  const root = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const nodes = q("[data-node]");
      const dots = q("[data-dot]");
      const connectors = q("[data-connector]");
      if (prefersReducedMotion()) {
        gsap.set(dots, { scale: 1, backgroundColor: accent, color: "#fff" });
        gsap.set(connectors, { scaleX: 1, scaleY: 1 });
        return;
      }
      gsap.set(connectors, { scaleX: 0, scaleY: 0 });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top 80%", end: "bottom 45%", scrub: 0.6 },
      });
      nodes.forEach((_, i) => {
        tl.fromTo(
          dots[i],
          { scale: 0.7, backgroundColor: "#ffffff", color: "#71717a" },
          { scale: 1, backgroundColor: accent, color: "#ffffff", duration: 0.4, ease: "back.out(2)" },
        );
        const c = connectors.filter((el) => (el as HTMLElement).dataset.connector === String(i));
        if (c.length) tl.to(c, { scaleX: 1, scaleY: 1, duration: 0.6, ease: "none" });
      });
    },
    { scope: root, dependencies: [accent] },
  );

  return (
    <ol ref={root} className="flex flex-col gap-0 md:flex-row md:items-start">
      {steps.map((s, i) => (
        <li key={s} data-node className="relative flex flex-1 items-center gap-4 pb-8 last:pb-0 md:flex-col md:items-center md:gap-3 md:pb-0 md:text-center">
          {i < steps.length - 1 && (
            <>
              {/* horizontal connector (desktop) */}
              <span className="absolute top-[22px] left-1/2 hidden h-[2px] w-full bg-line md:block">
                <span data-connector={i} className="absolute inset-0 origin-left" style={{ background: accent }} />
              </span>
              {/* vertical connector (mobile) */}
              <span className="absolute top-[44px] bottom-0 left-[21px] w-[2px] bg-line md:hidden">
                <span data-connector={i} className="absolute inset-0 origin-top" style={{ background: accent }} />
              </span>
            </>
          )}
          <span
            data-dot
            className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full text-[15px] font-semibold ring-2 ring-line"
            style={{ boxShadow: `0 8px 20px -10px ${accent}` }}
          >
            {i + 1}
          </span>
          <span className="text-[15px] font-medium text-ink md:max-w-[12ch]">{s}</span>
        </li>
      ))}
    </ol>
  );
}
