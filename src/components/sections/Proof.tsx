"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { site } from "@/lib/site";
import { guarantees } from "@/content/proof";
import { RevealText } from "@/components/ui/reveal-text";
import { Terminal } from "@/components/ui/terminal";
import { ToolOrbit } from "@/components/proof/ToolOrbit";

// Module-level so the Terminal gets stable props (its effects depend on `outputs`).
const GUARANTEE_COMMANDS = guarantees.map((g) => g.command);
const GUARANTEE_OUTPUTS: Record<number, string[]> = Object.fromEntries(guarantees.map((g, i) => [i, [g.output]]));

/**
 * Trust: the tool belt (orbiting icons) and the guarantees. Both are factual, so nothing here
 * depends on invented numbers or quotes.
 */
export function Proof() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(gsap.utils.toArray<HTMLElement>("[data-proof-block]"), {
        autoAlpha: 0,
        y: 48,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity,visibility",
        scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="proof" aria-labelledby="proof-title" className="relative scroll-mt-24 dots-t">
      <div className="px-4 pt-20 pb-24 sm:px-8 md:px-10 md:pt-28 md:pb-32">
        <div className="mx-auto max-w-[1384px]">
          <div className="text-center">
            <RevealText
              as="h2"
              id="proof-title"
              className="text-[clamp(1.85rem,3.2vw,2.5rem)] leading-[1.2] font-semibold tracking-heading text-heading"
            >
              Tools and promises
            </RevealText>
            <RevealText mode="fade" delay={0.15} className="mx-auto mt-4 max-w-[44ch] text-[18px] leading-[1.6] text-muted md:text-[21px]">
              What I build with, and what you can hold me to.
            </RevealText>
          </div>

        </div>
      </div>

      {/* ---------- tools + guarantees ---------- */}
      <div className="-mt-10 px-4 pb-24 sm:px-8 md:-mt-14 md:px-10 md:pb-32">
        <div className="mx-auto grid max-w-[1384px] gap-4 md:grid-cols-2 md:gap-5">
          <div data-proof-block className="relative min-w-0 overflow-hidden rounded-card bg-card p-6 sm:p-8 md:p-10">
            <h3 className="text-[clamp(1.25rem,1.7vw,1.55rem)] font-medium tracking-[-0.02em] text-ink">Tools I ship with</h3>
            <p className="mt-2 max-w-[36ch] text-[clamp(1.02rem,1.3vw,1.2rem)] leading-[1.55] text-ink-2/80">
              From the interface to the database, the automations and the AI behind it.
            </p>
            <div className="mx-auto mt-6 h-[clamp(320px,36vw,480px)] max-w-[500px]">
              <ToolOrbit />
            </div>
          </div>

          <div data-proof-block className="flex min-w-0 flex-col rounded-card bg-card p-6 sm:p-8 md:p-10">
            <h3 className="text-[clamp(1.25rem,1.7vw,1.55rem)] font-medium tracking-[-0.02em] text-ink">My guarantees</h3>
            <p className="mt-2 max-w-[36ch] text-[clamp(1.02rem,1.3vw,1.2rem)] leading-[1.55] text-ink-2/80">
              Written into every proposal.
            </p>
            {/* plain list for screen readers; the terminal below is the visual version */}
            <ul className="sr-only">
              {guarantees.map((g) => (
                <li key={g.title}>
                  {g.title}. {g.body}
                </li>
              ))}
            </ul>
            <div aria-hidden className="mt-8 flex flex-1 items-center">
              <Terminal
                username={site.persona.toLowerCase()}
                commands={GUARANTEE_COMMANDS}
                outputs={GUARANTEE_OUTPUTS}
                typingSpeed={45}
                delayBetweenCommands={700}
                enableSound={false}
                className="max-w-none px-0 md:text-[14px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
