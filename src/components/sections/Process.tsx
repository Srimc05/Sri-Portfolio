"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { RevealText } from "@/components/ui/reveal-text";
import { LazyMount } from "@/components/ui/lazy-mount";
import { ParallaxHover } from "@/components/ui/parallax-hover";
import { FigmaCanvas } from "@/components/illustrations/FigmaCanvas";
import { SlackChat } from "@/components/illustrations/SlackChat";
import { SliderCard } from "@/components/illustrations/SliderCard";
import { UpdateFeed } from "@/components/illustrations/UpdateFeed";

type Step = {
  n: number;
  lead: string;
  rest: string;
  visual: ReactNode;
  /** Interactive illustrations skip the hover drift so inputs stay put. */
  interactive?: boolean;
  /** "fixed": panel has a set height (illustration fills it). "auto": panel grows with content (min = fixed height). */
  fit?: "fixed" | "auto";
};

const STEPS: Step[] = [
  {
    n: 1,
    lead: "Design",
    rest: "in Figma, with every state, breakpoint and edge case worked out.",
    visual: <FigmaCanvas />,
  },
  {
    n: 2,
    lead: "Development",
    rest: "in Next.js: fast by default, accessible, and easy to maintain.",
    visual: <SlackChat />,
    interactive: true,
  },
  {
    n: 3,
    lead: "Microinteractions",
    rest: "that give feedback and guide attention, never just decoration.",
    visual: <SliderCard />,
    interactive: true,
    fit: "auto",
  },
  {
    n: 4,
    lead: "Communication",
    rest: "in one shared channel, with daily progress and preview links.",
    visual: <UpdateFeed />,
    fit: "auto",
  },
];

/**
 * Process: "From first call to launch".
 * 2×2 grid of storytelling panels separated by dotted lines. Each panel = illustration on a
 * checkerboard + caption row (mono step number, title with dark lead word).
 * Panels tilt in (rotateX 12° → 0) with a stagger when the grid scrolls into view.
 */
export function Process() {
  const grid = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(gsap.utils.toArray<HTMLElement>("[data-panel]"), {
        autoAlpha: 0,
        y: 56,
        rotateX: 12,
        transformPerspective: 1200,
        transformOrigin: "50% 0%",
        duration: 0.9,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: grid.current, start: "top 82%", once: true },
      });
    },
    { scope: grid },
  );

  return (
    <section id="process" aria-labelledby="process-title" className="relative scroll-mt-24">
      <header className="px-4 pt-20 pb-14 sm:px-8 md:px-10 md:pt-28 md:pb-16">
        <RevealText
          as="h2"
          id="process-title"
          className="text-[clamp(1.85rem,3.2vw,2.5rem)] leading-[1.15] font-semibold tracking-heading text-heading"
        >
          From first call to launch
        </RevealText>
        <RevealText
          mode="fade"
          delay={0.15}
          className="mt-4 max-w-[34ch] text-[18px] leading-[1.6] text-muted md:text-[21px]"
        >
          Four stages, and a live preview link you can open any day.
        </RevealText>
      </header>

      <div ref={grid} className="grid grid-cols-1 md:grid-cols-2">
        {STEPS.map((s) => (
          <article key={s.n} data-panel className="group min-w-0 dots-t md:odd:dots-r">
            {/* illustration */}
            <div
              className={cn(
                "relative overflow-hidden bg-checker",
                s.fit === "auto" ? "flex min-h-[clamp(320px,36vw,540px)]" : "h-[clamp(320px,36vw,540px)]",
              )}
            >
              {s.interactive ? (
                <div className="size-full p-5 sm:p-8 md:p-10">
                  <LazyMount>{s.visual}</LazyMount>
                </div>
              ) : (
                <ParallaxHover strength={8} className="size-full p-5 sm:p-8 md:p-10">
                  <LazyMount>{s.visual}</LazyMount>
                </ParallaxHover>
              )}
            </div>

            {/* caption */}
            <div className="flex items-start gap-4 border-t border-line bg-white px-4 py-8 sm:px-8 md:px-10 md:py-11">
              <span className="grid size-11 shrink-0 place-items-center rounded-[10px] bg-white font-mono text-[14px] font-medium text-ink ring-1 ring-line md:size-12 md:text-[15px]">
                {String(s.n).padStart(2, "0")}
              </span>
              <h3 className="text-[clamp(1.25rem,2vw,1.65rem)] leading-[1.35] font-semibold tracking-heading text-subtle">
                <span className="text-heading">{s.lead}</span> {s.rest}
              </h3>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
