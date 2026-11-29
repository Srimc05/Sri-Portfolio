"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { CaseStudy } from "@/content/work";
import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { CoverArt } from "./CoverArt";
import { Counter } from "./Counter";

/**
 * A case-study card. Hover (fine pointer): the global cursor becomes a "View" pill (data-cursor),
 * a soft spotlight tracks the mouse, the cover zooms 1.03, and the headline metric counts up again.
 * The whole card is one link. `featured` renders the wide layout used for the first project.
 */
export function WorkCard({ study, featured }: { study: CaseStudy; featured?: boolean }) {
  const coverRef = useRef<HTMLDivElement>(null);
  const [replay, setReplay] = useState(0);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !coverRef.current) return;
    const r = coverRef.current.getBoundingClientRect();
    const lx = e.clientX - r.left;
    const ly = e.clientY - r.top;
    coverRef.current.style.setProperty("--sx", `${lx}px`);
    coverRef.current.style.setProperty("--sy", `${ly}px`);
  };
  const onEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    setReplay((n) => n + 1);
  };

  const m = study.metric;
  const eyebrow = [study.client !== study.title ? study.client : study.tags[0], study.year].filter(Boolean).join(" · ");
  const host = study.liveUrl ? new URL(study.liveUrl).host.replace(/^www\./, "") : null;

  return (
    <Link
      href={`/work/${study.slug}`}
      aria-label={`${study.title} case study${m ? `: ${m.prefix ?? ""}${m.value}${m.suffix ?? ""} ${m.label}` : ""}`}
      data-cursor="View"
      className={cn(
        // `isolate` + `transform-gpu` keep the rounded clip intact while the card lifts and the cover zooms
        "group isolate block min-w-0 transform-gpu overflow-hidden rounded-card bg-card shadow-[inset_0_0_0_1px_rgb(255_255_255_/_0.6),0_1px_2px_rgb(0_0_0_/_0.03)] transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-offset-4",
        // side by side only when both columns have room; below that the cover sits on top at its own 16:9
        featured && "xl:grid xl:grid-cols-[1.45fr_1fr]",
      )}
    >
      {/* ---- cover ---- */}
      <div
        ref={coverRef}
        onPointerMove={onMove}
        onPointerEnter={onEnter}
        className={cn("relative overflow-hidden", featured ? "aspect-[16/9] xl:aspect-auto xl:min-h-[440px]" : "aspect-[16/10]")}
      >
        <div className="absolute inset-0 transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]">
          <CoverArt cover={study.cover} accent={study.accent} />
        </div>
        {/* spotlight */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: "radial-gradient(360px circle at var(--sx, 50%) var(--sy, 50%), rgb(255 255 255 / 0.22), transparent 65%)" }}
        />
        {study.placeholder && (
          <span className="absolute top-4 left-4 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-ink uppercase shadow-sm ring-1 ring-black/5 backdrop-blur">
            Sample
          </span>
        )}
      </div>

      {/* ---- details ---- */}
      <div className={cn("flex flex-col gap-5 p-6 sm:p-8", featured && "md:p-10 xl:justify-between")}>
        <div>
          <p className="text-[13px] font-medium text-muted">{eyebrow}</p>
          <h3 className="mt-1 text-[clamp(1.4rem,2vw,1.85rem)] font-semibold tracking-heading text-ink">{study.title}</h3>
          {study.role && <p className="mt-1 text-[15px] text-ink-2/80">{study.role}</p>}
          <p className={cn("mt-3 text-ink-2", featured ? "max-w-[34ch] text-[17px] leading-[1.55] md:mt-4" : "text-[15px] leading-[1.55]")}>{study.summary}</p>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          {m ? (
            <div>
              <Counter
                metric={m}
                replay={replay}
                className="block text-[clamp(2.6rem,5vw,4rem)] leading-none font-semibold tracking-[-0.05em] tabular-nums"
              />
              <span className="mt-1.5 block text-[14px] font-medium text-muted">{m.label}</span>
            </div>
          ) : host ? (
            <span className="flex min-w-0 items-center gap-1.5 font-mono text-[13px] text-muted">
              <Globe aria-hidden className="size-3.5 shrink-0" />
              <span className="truncate">{host}</span>
            </span>
          ) : null}
          <ul className="flex flex-wrap gap-1.5">
            {study.tags.map((t) => (
              <li key={t} className="rounded-full bg-white px-2.5 py-1 text-[12px] font-medium text-ink-2 ring-1 ring-line">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Link>
  );
}
