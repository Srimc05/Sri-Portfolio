"use client";

import { useRef, type ReactNode } from "react";
import { PenTool } from "lucide-react";
import { site } from "@/lib/site";
import { gsap, useGSAP, prefersReducedMotion, playWhenVisible } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * UpdateFeed: illustration for Process step 4, "Communication".
 *
 * A project card with a progress ring and a three-step update timeline:
 * "Design v2 ready" → "Build deployed" → "Review requested" (Pending → Approved).
 * Each update slides in from blur, the rail grows down to its node, the node fills with a
 * pulse, and a checkmark draws itself (SVG stroke-dashoffset). The ring fills 0 → 33 → 67 → 100%
 * and the header flips from "In review" to "Ready to launch". Then it clears and loops.
 *
 * Loops pause off-screen. Reduced motion: renders the completed state.
 */

const RING_FROM = "#9a6bff";
const RING_TO = "#5b14ff";

type Update = {
  title: string;
  meta: ReactNode;
  time: string;
  icon: ReactNode;
  review?: boolean;
};

const UPDATES: Update[] = [
  {
    title: "Design v2 ready",
    meta: "12 screens · Home, Pricing, Case study",
    time: "Mon 10:24",
    icon: (
      <span className="grid size-full place-items-center bg-gradient-to-b from-brand-2 to-brand-600 text-white">
        <PenTool className="size-4" strokeWidth={2.2} />
      </span>
    ),
  },
  {
    title: "Build deployed",
    meta: (
      <span className="flex flex-wrap items-center gap-1.5">
        <span>Preview on Vercel</span>
        <span className="rounded-full bg-emerald-50 px-1.5 py-px text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
          Link shared
        </span>
      </span>
    ),
    time: "Wed 16:02",
    icon: (
      <span className="grid size-full place-items-center bg-black text-white">
        <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden>
          <path d="M12 3l10 18H2z" />
        </svg>
      </span>
    ),
  },
  {
    title: "Review requested",
    meta: "Alex left 3 comments on Pricing",
    time: "Thu 09:15",
    review: true,
    icon: (
      <span className="grid size-full place-items-center bg-gradient-to-br from-neutral-500 to-neutral-800 text-[13px] font-semibold text-white">
        A
      </span>
    ),
  },
];

export function UpdateFeed({ className }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const items = q("[data-item]");
      const nodes = q("[data-node]");
      const fills = q("[data-node-fill]");
      const checks = q("[data-check]");
      const pulses = q("[data-pulse]");
      const segs = q("[data-seg-fill]");
      const ringArc = q("[data-ring-arc]");
      const ringNum = q("[data-ring-num]")[0] as HTMLElement;
      const pending = q("[data-pending]");
      const approved = q("[data-approved]");
      const pendingNode = q("[data-pending-node]");
      const statusIn = q("[data-status-review]");
      const statusDone = q("[data-status-done]");
      const n = UPDATES.length;

      const ring = { p: 0 };
      const renderRing = () => {
        gsap.set(ringArc, { strokeDashoffset: 100 - ring.p });
        if (ringNum) ringNum.textContent = `${Math.round(ring.p)}%`;
      };

      // ---------- Reduced motion: completed state ----------
      if (prefersReducedMotion()) {
        gsap.set(items, { autoAlpha: 1 });
        gsap.set(fills, { scale: 1 });
        gsap.set(checks, { strokeDashoffset: 0 });
        gsap.set(segs, { scaleY: 1 });
        gsap.set([approved, statusDone], { autoAlpha: 1 });
        gsap.set([pending, pendingNode, statusIn], { autoAlpha: 0 });
        ring.p = 100;
        renderRing();
        return;
      }

      // ---------- Initial state ----------
      const reset = () => {
        gsap.set(items, { autoAlpha: 0, x: 28, filter: "blur(6px)" });
        gsap.set(fills, { scale: 0 });
        gsap.set(checks, { strokeDashoffset: 1 });
        gsap.set(pulses, { scale: 1, autoAlpha: 0 });
        gsap.set(segs, { scaleY: 0 });
        gsap.set([pending, pendingNode, statusIn], { autoAlpha: 1 });
        gsap.set([approved, statusDone], { autoAlpha: 0 });
        ring.p = 0;
        renderRing();
      };
      reset();

      const tl = gsap.timeline({
        paused: true,
        repeat: -1,
        repeatDelay: 0.6,
        onRepeat: reset,
        onUpdate: renderRing,
        delay: 0.3,
      });

      /** Node completes: fill pops, pulse ring, checkmark draws. */
      const complete = (i: number, at: string) => {
        tl.to(fills[i], { scale: 1, duration: 0.45, ease: "back.out(2.2)" }, at)
          .fromTo(pulses[i], { scale: 1, autoAlpha: 0.55 }, { scale: 2.1, autoAlpha: 0, duration: 0.8, ease: "power2.out" }, at)
          .to(checks[i], { strokeDashoffset: 0, duration: 0.4, ease: "power2.out" }, `${at}+=0.15`)
          .to(ring, { p: ((i + 1) / n) * 100, duration: 0.8, ease: "power3.out" }, at);
      };

      UPDATES.forEach((u, i) => {
        const label = `u${i}`;
        tl.addLabel(label, i === 0 ? 0 : "+=0.55");
        if (i > 0) tl.to(segs[i - 1], { scaleY: 1, duration: 0.5, ease: "power2.inOut" }, label);
        tl.to(items[i], { autoAlpha: 1, x: 0, filter: "blur(0px)", duration: 0.7, ease: "power3.out" }, i > 0 ? `${label}+=0.25` : label);

        if (u.review) {
          // pending for a beat, then approved
          tl.addLabel("approve", "+=1.1")
            .to([pending, pendingNode], { autoAlpha: 0, duration: 0.2 }, "approve")
            .to(approved, { autoAlpha: 1, duration: 0.25 }, "approve+=0.1");
          complete(i, "approve");
        } else {
          complete(i, `${label}+=0.55`);
        }
      });

      // project ready
      tl.to(statusIn, { autoAlpha: 0, duration: 0.2 }, "+=0.2").to(statusDone, { autoAlpha: 1, duration: 0.3 }, "<0.1");

      // hold, then clear
      tl.to(items, { autoAlpha: 0, y: -10, duration: 0.4, stagger: 0.06, ease: "power2.in" }, "+=2.6")
        .to([...fills, ...checks, ...segs], { autoAlpha: 0, duration: 0.3 }, "<")
        .to(ring, { p: 0, duration: 0.5, ease: "power2.inOut" }, "<")
        .set([...fills, ...checks, ...segs], { autoAlpha: 1 })
        .set(items, { y: 0 });

      return playWhenVisible(root.current!, [tl]);
    },
    { scope: root },
  );

  return (
    <div className={cn("flex size-full min-w-0 items-center justify-center", className)}>
      <div
        ref={root}
        role="img"
        aria-label={`Project updates from ${site.persona}: design v2 ready, build deployed with a preview link, review approved. Progress reaches 100 percent.`}
        className="w-full max-w-[540px] rounded-[24px] bg-white p-5 shadow-card ring-1 ring-black/[0.04] sm:p-6"
      >
        <div aria-hidden>
          {/* ---------- header ---------- */}
          <div className="flex items-center gap-4 border-b border-neutral-100 pb-4 sm:pb-5">
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-medium text-subtle">{site.name} × You</p>
              <p className="mt-0.5 truncate text-[17px] font-semibold tracking-[-0.02em] text-ink sm:text-[18px]">Website redesign</p>
              <div className="relative mt-1.5 h-5">
                <span data-status-review className="absolute inset-0 flex items-center gap-1.5 text-[12.5px] font-medium text-amber-600">
                  <span className="relative flex size-2">
                    <span className="absolute inset-0 animate-ping rounded-full bg-amber-400/70" />
                    <span className="relative size-2 rounded-full bg-amber-500" />
                  </span>
                  Week 2 of 3 · In review
                </span>
                <span data-status-done className="invisible absolute inset-0 flex items-center gap-1.5 text-[12.5px] font-medium text-emerald-600 opacity-0">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  Ready to launch
                </span>
              </div>
            </div>

            {/* progress ring */}
            <div className="relative size-[60px] shrink-0 sm:size-[68px]">
              <svg viewBox="0 0 40 40" className="size-full -rotate-90">
                <defs>
                  <linearGradient id="feed-ring" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor={RING_FROM} />
                    <stop offset="1" stopColor={RING_TO} />
                  </linearGradient>
                </defs>
                <circle cx="20" cy="20" r="16" fill="none" stroke="#f1f1f3" strokeWidth="4" />
                <circle
                  data-ring-arc
                  cx="20"
                  cy="20"
                  r="16"
                  fill="none"
                  stroke="url(#feed-ring)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray="100"
                  strokeDashoffset="100"
                />
              </svg>
              <span data-ring-num className="absolute inset-0 grid place-items-center text-[13px] font-semibold text-ink tabular-nums sm:text-[14px]">
                0%
              </span>
            </div>
          </div>

          {/* ---------- timeline ---------- */}
          <ol className="relative mt-4 space-y-3 sm:mt-5">
            {UPDATES.map((u, i) => (
              <li key={u.title} className="relative flex items-center gap-3 sm:gap-4">
                {/* connector to the next node: from this node's centre to the next one's (li gap = 12px) */}
                {i < UPDATES.length - 1 && (
                  <span className="absolute top-1/2 left-[13px] h-[calc(100%+12px)] w-[2px]">
                    <span className="absolute inset-0 rounded-full bg-neutral-100" />
                    <span data-seg-fill className="absolute inset-0 origin-top scale-y-0 rounded-full bg-emerald-400" />
                  </span>
                )}
                {/* node */}
                <span data-node className="relative z-10 grid size-7 shrink-0 place-items-center">
                  <span className="absolute inset-0 rounded-full bg-white ring-2 ring-neutral-200" />
                  {u.review && (
                    <span data-pending-node className="absolute inset-0 rounded-full bg-amber-50 ring-2 ring-amber-400" />
                  )}
                  <span data-pulse className="absolute inset-0 rounded-full bg-emerald-400 opacity-0" />
                  <span data-node-fill className="absolute inset-0 scale-0 rounded-full bg-emerald-500 shadow-[0_4px_10px_-2px_rgb(16_185_129_/_0.6)]" />
                  <svg viewBox="0 0 16 16" className="relative size-3.5" fill="none">
                    <path
                      data-check
                      d="M3.5 8.4l2.9 2.9 6-6.3"
                      stroke="white"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      pathLength={1}
                      strokeDasharray="1"
                      strokeDashoffset="1"
                    />
                  </svg>
                </span>

                {/* card */}
                <div
                  data-item
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-[14px] border border-neutral-100 bg-neutral-50/80 p-2.5 pr-3 sm:p-3"
                >
                  <span className="size-9 shrink-0 overflow-hidden rounded-[10px] shadow-[0_2px_6px_-2px_rgb(0_0_0_/_0.25)]">{u.icon}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] leading-snug font-semibold text-ink sm:truncate sm:text-[15px]">{u.title}</p>
                    <div className="mt-0.5 text-[12px] leading-snug text-muted sm:truncate sm:text-[13px]">{u.meta}</div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="hidden text-[11px] text-subtle tabular-nums sm:inline">{u.time}</span>
                    {u.review ? (
                      <span className="relative h-5 w-[74px]">
                        <span data-pending className="absolute inset-0 flex items-center justify-center gap-1 rounded-full bg-amber-50 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">
                          <span className="size-1.5 animate-pulse rounded-full bg-amber-500" /> Pending
                        </span>
                        <span data-approved className="invisible absolute inset-0 flex items-center justify-center rounded-full bg-emerald-50 text-[11px] font-semibold text-emerald-700 opacity-0 ring-1 ring-emerald-200">
                          Approved
                        </span>
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                        Done
                      </span>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
