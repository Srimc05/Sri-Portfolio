import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { RevealText } from "@/components/ui/reveal-text";
import { LazyMount } from "@/components/ui/lazy-mount";
import { ScrollStagger } from "@/components/ui/scroll-stagger";
import { BrowserMock, PhoneLockScreen3D, KeyboardPrompt, VideoCall, GlobeAvatars } from "@/components/illustrations/lazy";

type Service = {
  title: string;
  description: string;
  visual: ReactNode;
  /** Full-width row (the globe card). */
  wide?: boolean;
};

const SERVICES: Service[] = [
  {
    title: "Web and App Design & Development",
    description: "From first sketch to launched site: research, wireframes, visual design and a production build, by one person.",
    visual: <BrowserMock />,
  },
  {
    title: "Microinteractions and 3D",
    description: "Motion that explains rather than decorates: interactions and 3D that guide attention and make a product feel considered.",
    visual: <PhoneLockScreen3D />,
  },
  {
    title: "Copywriting and SEO",
    description: "Clear, specific copy and technical SEO, so people find you on Google and in AI answers from ChatGPT and Perplexity.",
    visual: <KeyboardPrompt />,
  },
  {
    title: "Consultation and Strategy",
    description: "Already have a site? I audit it, show you where visitors drop off, and prioritise what to fix first.",
    visual: <VideoCall />,
  },
  {
    title: "Launch and ongoing care",
    description: "Deployments, hosting, maintenance and design systems, plus ongoing improvements after launch.",
    visual: <GlobeAvatars />,
    wide: true,
  },
];

/**
 * Services: "What I do".
 * Bento grid: 2 columns + a full-width row. Light-gray rounded cards, illustration on top,
 * title + one-liner below. Cards rise in with a stagger (no hover lift: they are not links).
 */
export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="relative scroll-mt-24 dots-t bg-dotgrid">
      <div className="px-4 pt-20 pb-24 sm:px-8 md:px-10 md:pt-28 md:pb-32">
        <RevealText
          as="h2"
          id="services-title"
          className="mx-auto max-w-[20em] text-center text-[clamp(1.85rem,3.2vw,2.5rem)] leading-[1.2] font-semibold tracking-heading text-heading"
        >
          What I do
        </RevealText>

        <ScrollStagger item="[data-service]" className="mx-auto mt-14 grid max-w-[1384px] grid-cols-1 gap-4 md:mt-16 md:grid-cols-2 md:gap-5">
          {SERVICES.map((s) => (
            <article
              key={s.title}
              data-service
              className={cn(
                "group relative min-w-0 overflow-hidden rounded-card bg-card shadow-[inset_0_0_0_1px_rgb(255_255_255_/_0.6),0_1px_2px_rgb(0_0_0_/_0.03)]",
                s.wide && "md:col-span-2",
              )}
            >
              {s.wide ? (
                /* full-width row: copy on the left, globe bleeding off the right/bottom edge */
                <div className="relative min-h-[600px] md:min-h-[540px]">
                  <div className="relative z-10 px-5 pt-8 pb-8 sm:px-8 md:max-w-[52%] md:px-10 md:pt-11 md:pb-11">
                    <h3 className="text-[clamp(1.25rem,1.7vw,1.55rem)] font-medium tracking-[-0.02em] text-ink">{s.title}</h3>
                    <p className="mt-2 max-w-[38ch] text-[clamp(1.02rem,1.3vw,1.25rem)] leading-[1.55] text-ink-2/80">{s.description}</p>
                    <TimeZoneNote />
                  </div>
                  <div className="absolute -right-[22%] -bottom-[32%] size-[min(130vw,560px)] sm:-right-[12%] md:-right-[6%] md:-bottom-[34%] md:size-[640px]">
                    <LazyMount>{s.visual}</LazyMount>
                  </div>
                </div>
              ) : (
                <>
                  <div className="h-[clamp(260px,30vw,400px)] px-5 pt-6 sm:px-8 md:px-10 md:pt-10">
                    <LazyMount>{s.visual}</LazyMount>
                  </div>
                  <div className="px-5 pt-6 pb-8 sm:px-8 md:px-10 md:pt-7 md:pb-11">
                    <h3 className="text-[clamp(1.25rem,1.7vw,1.55rem)] font-medium tracking-[-0.02em] text-ink">{s.title}</h3>
                    <p className="mt-2 max-w-[38ch] text-[clamp(1.02rem,1.3vw,1.25rem)] leading-[1.55] text-ink-2/80">{s.description}</p>
                  </div>
                </>
              )}
            </article>
          ))}
        </ScrollStagger>
      </div>
    </section>
  );
}

/** The note under the remote-first card (plain text, so it stays out of the globe's code). */
function TimeZoneNote() {
  return (
    <p className="mt-10 flex max-w-[34ch] items-start gap-2.5 text-[15px] leading-[1.55] text-muted md:mt-14 md:text-[16px]">
      <span aria-hidden className="mt-[7px] size-2 shrink-0 rounded-full bg-brand" />
      Remote-first. I work with teams across time zones and keep daily overlap hours that suit you.
    </p>
  );
}
