"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, Info, Quote } from "lucide-react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import type { CaseStudy } from "@/content/work";
import { cn } from "@/lib/utils";
import { RevealText } from "@/components/ui/reveal-text";
import { Button } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/cta/WhatsAppButton";
import { CoverArt } from "./CoverArt";
import { FileTitle } from "@/components/nav/FileTitle";
import { Counter } from "./Counter";
import { BeforeAfter } from "./BeforeAfter";
import { FlowDiagram } from "./FlowDiagram";
import { Gallery } from "./Gallery";

const ALL_CHAPTERS = [
  { id: "problem", label: "Problem", title: "The problem" },
  { id: "process", label: "Process", title: "The process" },
  { id: "solution", label: "What I built", title: "What I built" },
  { id: "results", label: "Results", title: "The results" },
] as const;
type ChapterId = (typeof ALL_CHAPTERS)[number]["id"];

/**
 * Case-study page: hero → metrics → narrative (Problem → Process → What I built → Results) with a
 * sticky chapter nav and scroll progress → next project + CTA. All content comes from work.ts, and
 * only the parts that are filled in are rendered.
 */
export function CaseStudyView({ study, next }: { study: CaseStudy; next?: CaseStudy }) {
  const narrative = useRef<HTMLDivElement>(null);

  const has: Record<ChapterId, boolean> = {
    problem: !!study.problem?.length,
    process: !!study.process?.length || !!study.flow?.length,
    solution: !!study.solution?.length || !!study.beforeAfter,
    results: !!study.results?.length || !!study.quote,
  };
  const chapters = ALL_CHAPTERS.filter((c) => has[c.id]);
  const num = (id: ChapterId) => chapters.findIndex((c) => c.id === id) + 1;
  const showNav = chapters.length > 1;
  const [active, setActive] = useState<string>(chapters[0]?.id ?? "");
  const facts = (
    [
      ["Client", study.client],
      ["Role", study.role],
      ["Timeline", study.timeline],
      ["Year", study.year],
    ] as const
  ).filter(([, v]) => v);
  const hasNext = !!next && next.slug !== study.slug;

  // scroll progress bar beside the chapter nav
  useGSAP(
    () => {
      if (prefersReducedMotion() || !showNav) return;
      gsap.fromTo(
        "[data-progress]",
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: narrative.current, start: "top 40%", end: "bottom 60%", scrub: true } },
      );
    },
    { scope: narrative },
  );

  // active chapter
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-40% 0px -55% 0px" },
    );
    ALL_CHAPTERS.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <article>
      {/* ================= hero ================= */}
      <header className="px-4 pt-5 pb-12 sm:px-8 md:px-10 md:pt-8 md:pb-16">
        <div className="mx-auto max-w-[1180px]">
          <FileTitle crumbs={[{ label: "Work", href: "/#work" }, { label: study.title }]} />
          <Link href="/#work" className="mt-10 flex w-fit items-center gap-1.5 text-[14px] font-medium text-muted transition-colors hover:text-ink md:mt-14">
            <ArrowLeft className="size-4" /> All work
          </Link>

          {study.placeholder && (
            <p className="mt-6 flex items-start gap-2 rounded-[14px] bg-amber-50 px-4 py-3 text-[14px] text-amber-900 ring-1 ring-amber-200">
              <Info className="mt-0.5 size-4 shrink-0" />
              This is a sample case study with invented content. Replace it in <code className="font-mono text-[13px]">src/content/work.ts</code>.
            </p>
          )}

          <p className="mt-8 text-[14px] font-medium" style={{ color: study.accent }}>
            {study.tags.join(" · ")}
          </p>
          <RevealText as="h1" className="mt-2 text-[clamp(2.4rem,5.5vw,4.2rem)] leading-[1.05] font-semibold tracking-display text-heading">
            {study.title}
          </RevealText>
          <RevealText mode="fade" delay={0.1} className="mt-4 max-w-[36ch] text-[clamp(1.15rem,1.8vw,1.5rem)] leading-[1.45] text-ink-2">
            {study.summary}
          </RevealText>

          {study.liveUrl && (
            <div className="mt-7">
              <Button asChild>
                <a href={study.liveUrl} target="_blank" rel="noopener noreferrer" data-cursor="Open">
                  Visit live site
                  <ArrowUpRight aria-hidden data-nudge="up-right" className="size-4" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </Button>
            </div>
          )}

          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6 md:grid-cols-4">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[13px] font-medium text-subtle">{k}</dt>
                <dd className="mt-1 text-[15px] font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 aspect-[16/9] overflow-hidden rounded-card ring-1 ring-line md:mt-12">
            <CoverArt cover={study.cover} accent={study.accent} priority />
          </div>
        </div>
      </header>

      {/* ================= metrics (only real, measured numbers) ================= */}
      {!!study.metrics?.length && (
      <section aria-label="Results at a glance" className="dots-t px-4 py-14 sm:px-8 md:px-10 md:py-16">
        <ul className="mx-auto grid max-w-[1180px] grid-cols-1 gap-8 sm:grid-cols-3">
          {study.metrics.map((m) => (
            <li key={m.label}>
              <Counter metric={m} className="block text-[clamp(2.6rem,5vw,3.75rem)] leading-none font-semibold tracking-[-0.05em] tabular-nums" />
              <span className="mt-2 block text-[15px] text-muted">
                {m.from !== undefined && (
                  <span className="mr-1 line-through decoration-1">
                    {m.prefix}
                    {m.from}
                    {m.suffix}
                  </span>
                )}
                {m.label}
              </span>
            </li>
          ))}
        </ul>
      </section>
      )}

      {/* ================= narrative ================= */}
      {chapters.length > 0 && (
      <div ref={narrative} className="dots-t px-4 py-20 sm:px-8 md:px-10 md:py-28">
        <div className={cn("mx-auto grid max-w-[1180px] gap-12", showNav && "lg:grid-cols-[200px_1fr] lg:gap-16")}>
          {/* chapter nav */}
          {showNav && (
          <nav aria-label="Case study chapters" className="hidden lg:block">
            <div className="sticky top-10 flex gap-4">
              <span className="relative w-[2px] rounded-full bg-line">
                <span data-progress className="absolute inset-0 origin-top rounded-full" style={{ background: study.accent }} />
              </span>
              <ol className="flex flex-col gap-3 py-1">
                {chapters.map((c, i) => (
                  <li key={c.id}>
                    <a
                      href={`#${c.id}`}
                      className={cn(
                        "flex items-center gap-2 text-[15px] font-medium transition-colors",
                        active === c.id ? "text-ink" : "text-subtle hover:text-ink-2",
                      )}
                    >
                      <span className="font-mono text-[12px]">0{i + 1}</span>
                      {c.label}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
          )}

          <div className="min-w-0 space-y-24 md:space-y-32">
            {has.problem && (
            <Chapter id="problem" n={showNav ? num("problem") : undefined} title="The problem">
              {study.problem!.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </Chapter>
            )}

            {has.process && (
            <Chapter id="process" n={showNav ? num("process") : undefined} title="The process">
              {!!study.process?.length && (
              <ol className="grid gap-4 sm:grid-cols-2">
                {study.process.map((s, i) => (
                  <li key={s.title} className="rounded-[18px] bg-card p-5 ring-1 ring-white/60">
                    <span className="font-mono text-[12px] font-medium" style={{ color: study.accent }}>
                      Step {i + 1}
                    </span>
                    <h3 className="mt-1 text-[17px] font-semibold text-ink">{s.title}</h3>
                    <p className="mt-1.5 text-[15px] leading-[1.6] text-ink-2/85">{s.body}</p>
                  </li>
                ))}
              </ol>
              )}
              {!!study.flow?.length && (
              <div className="mt-12 rounded-[20px] bg-white p-6 ring-1 ring-line md:p-8">
                <p className="mb-6 text-[13px] font-medium tracking-wide text-subtle uppercase">How it came together</p>
                <FlowDiagram steps={study.flow} accent={study.accent} />
              </div>
              )}
            </Chapter>
            )}

            {has.solution && (
            <Chapter
              id="solution"
              n={showNav ? num("solution") : undefined}
              title="What I built"
              wide={study.gallery?.length ? <Gallery shots={study.gallery} /> : undefined}
            >
              {!!study.solution?.length && (
                <ul className="space-y-3">
                  {study.solution.map((p) => (
                    <li key={p.slice(0, 24)} className="flex items-start gap-3">
                      <span aria-hidden className="mt-[11px] size-1.5 shrink-0 rounded-full" style={{ background: study.accent }} />
                      {p}
                    </li>
                  ))}
                </ul>
              )}
              {study.beforeAfter && (
                <div className="mt-10">
                  <BeforeAfter {...study.beforeAfter} accent={study.accent} />
                </div>
              )}
            </Chapter>
            )}

            {has.results && (
            <Chapter id="results" n={showNav ? num("results") : undefined} title="The results">
              {!!study.results?.length && (
              <ul className="space-y-3">
                {study.results.map((r) => (
                  <li key={r} className="flex items-start gap-3">
                    <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full text-white" style={{ background: study.accent }}>
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    {r}
                  </li>
                ))}
              </ul>
              )}
              {study.quote && (
                <figure className="mt-12 rounded-[22px] bg-card p-7 ring-1 ring-white/60 md:p-10">
                  <Quote className="size-7" style={{ color: study.accent }} />
                  <blockquote className="mt-4 text-[clamp(1.2rem,2vw,1.55rem)] leading-[1.45] font-medium tracking-[-0.02em] text-ink">
                    “{study.quote.text}”
                  </blockquote>
                  <figcaption className="mt-5 text-[14px] text-muted">
                    <span className="font-semibold text-ink">{study.quote.name}</span> · {study.quote.role}
                  </figcaption>
                </figure>
              )}
            </Chapter>
            )}
          </div>
        </div>
      </div>
      )}

      {/* ================= next + CTA ================= */}
      <section className="dots-t px-4 py-20 sm:px-8 md:px-10 md:py-24">
        <div className={cn("mx-auto grid max-w-[1180px] gap-5", hasNext && "md:grid-cols-2")}>
          {hasNext && (
            <Link
              href={`/work/${next.slug}`}
              data-cursor="View"
              className="group relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-card bg-card p-7 ring-1 ring-white/60 transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-card-hover"
            >
              <span className="text-[13px] font-medium text-subtle">Next case study</span>
              <span>
                <span className="block text-[clamp(1.6rem,2.6vw,2.2rem)] font-semibold tracking-heading text-ink">{next.title}</span>
                <span className="mt-1 flex items-center gap-1 text-[15px] text-muted">
                  {next.summary} <ArrowUpRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </span>
            </Link>
          )}
          {/* light card so the brutal button's black border and shadow read; one compact row when it's on its own */}
          <div
            className={cn(
              "flex flex-col gap-5 rounded-card bg-card p-7 ring-1 ring-white/60",
              hasNext ? "min-h-[220px] justify-between" : "sm:flex-row sm:items-center sm:justify-between md:px-10",
            )}
          >
            <div>
              <span className="text-[13px] font-medium text-subtle">Have a project like this?</span>
              <p className="mt-1 text-[clamp(1.6rem,2.6vw,2.2rem)] leading-[1.15] font-semibold tracking-heading text-ink">Let&apos;s build yours.</p>
            </div>
            <div className={cn(hasNext ? "" : "shrink-0")}>
              <WhatsAppButton />
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}

function Chapter({ id, n, title, children, wide }: { id: string; n?: number; title: string; children: React.ReactNode; wide?: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-10">
      {n && <p className="font-mono text-[13px] text-subtle">0{n}</p>}
      <RevealText as="h2" id={`${id}-title`} className="mt-1 text-[clamp(1.75rem,3vw,2.4rem)] leading-[1.15] font-semibold tracking-heading text-heading">
        {title}
      </RevealText>
      <div className="mt-6 max-w-[62ch] space-y-4 text-[17px] leading-[1.7] text-ink-2 md:text-[18px] [&_ol]:max-w-none [&_figure]:max-w-none">{children}</div>
      {wide && <div className="mt-12 md:mt-16">{wide}</div>}
    </section>
  );
}
