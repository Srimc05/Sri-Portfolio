"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { publishedCaseStudies } from "@/content/work";
import { RevealText } from "@/components/ui/reveal-text";
import { WorkCard } from "@/components/work/WorkCard";

/**
 * Selected Work. Driven entirely by src/content/work.ts: the first project gets the wide
 * featured card, the rest sit two per row. Looks right with 1 project or 6.
 */
export function SelectedWork() {
  const grid = useRef<HTMLDivElement>(null);
  const [featured, ...rest] = publishedCaseStudies();

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(gsap.utils.toArray<HTMLElement>("[data-work]"), {
        autoAlpha: 0,
        y: 56,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity,visibility",
        scrollTrigger: { trigger: grid.current, start: "top 82%", once: true },
      });
    },
    { scope: grid },
  );

  if (!featured) return null;

  return (
    <section id="work" aria-labelledby="work-title" className="relative scroll-mt-24 dots-t">
      <div className="px-4 pt-20 pb-24 sm:px-8 md:px-10 md:pt-28 md:pb-32">
        <div className="mx-auto max-w-[1384px]">
          <RevealText
            as="h2"
            id="work-title"
            className="text-[clamp(1.85rem,3.2vw,2.5rem)] leading-[1.2] font-semibold tracking-heading text-heading"
          >
            Selected work
          </RevealText>
          <RevealText mode="fade" delay={0.15} className="mt-4 max-w-[40ch] text-[18px] leading-[1.6] text-muted md:text-[21px]">
            Real client work, live and linked.
          </RevealText>

          <div ref={grid} className="mt-12 grid grid-cols-1 gap-4 md:mt-14 md:grid-cols-2 md:gap-5">
            <div data-work className="md:col-span-2">
              <WorkCard study={featured} featured />
            </div>
            {rest.map((s) => (
              <div key={s.slug} data-work>
                <WorkCard study={s} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
