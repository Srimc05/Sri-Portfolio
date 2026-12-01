"use client";

import { useRef, type ReactNode } from "react";
import { Check, MessageSquare, PenTool } from "lucide-react";
import { site } from "@/lib/site";
import { gsap, useGSAP, prefersReducedMotion, playWhenVisible } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

/**
 * UpdateFeed: illustration for Process step 4, "Communication".
 *
 * A project card built from shadcn/ui parts (Card, Badge, Avatar, Separator, a Progress bar):
 * a plain activity list, "Design v2 ready" → "Build deployed" → "Review requested"
 * (Pending → Approved). Each update fades in, the rail grows to it, and the progress bar fills
 * 0 → 33 → 67 → 100% while the status flips from "In review" to "Ready to launch". Then it loops.
 *
 * Loops pause off-screen. Reduced motion: renders the completed state.
 */

const CLIENT = "Tyler Durden";

type Update = {
  title: string;
  meta: string;
  time: string;
  icon: ReactNode;
  review?: boolean;
};

const VERCEL = (
  <svg viewBox="0 0 24 24" className="size-3" fill="currentColor" aria-hidden>
    <path d="M12 3l10 18H2z" />
  </svg>
);

const UPDATES: Update[] = [
  { title: "Design v2 ready", meta: "12 screens · Home, Pricing, Case study", time: "Mon 10:24", icon: <PenTool className="size-3.5" /> },
  { title: "Build deployed", meta: "Preview link shared on Vercel", time: "Wed 16:02", icon: VERCEL },
  { title: "Review requested", meta: `${CLIENT} left 3 comments on Pricing`, time: "Thu 09:15", icon: <MessageSquare className="size-3.5" />, review: true },
];

export function UpdateFeed({ className }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const items = q("[data-item]");
      const segs = q("[data-seg-fill]");
      const bar = q("[data-progress-bar]");
      const num = q("[data-progress-num]")[0] as HTMLElement;
      const pending = q("[data-pending]");
      const approved = q("[data-approved]");
      const statusIn = q("[data-status-review]");
      const statusDone = q("[data-status-done]");
      const n = UPDATES.length;

      const progress = { p: 0 };
      const render = () => {
        // x: 0 clears the pixel offset GSAP reads from the inline translateX(-100%) on first paint
        gsap.set(bar, { x: 0, xPercent: progress.p - 100 });
        if (num) num.textContent = `${Math.round(progress.p)}%`;
      };

      // ---------- Reduced motion: completed state ----------
      if (prefersReducedMotion()) {
        gsap.set(items, { autoAlpha: 1 });
        gsap.set(segs, { scaleY: 1 });
        gsap.set([approved, statusDone], { autoAlpha: 1 });
        gsap.set([pending, statusIn], { autoAlpha: 0 });
        progress.p = 100;
        render();
        return;
      }

      // ---------- Initial state ----------
      const reset = () => {
        gsap.set(items, { autoAlpha: 0, y: 8 });
        gsap.set(segs, { scaleY: 0 });
        gsap.set([pending, statusIn], { autoAlpha: 1 });
        gsap.set([approved, statusDone], { autoAlpha: 0 });
        progress.p = 0;
        render();
      };
      reset();

      const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.6, onRepeat: reset, onUpdate: render, delay: 0.3 });
      const step = (i: number, at: string) => tl.to(progress, { p: ((i + 1) / n) * 100, duration: 0.8, ease: "power3.out" }, at);

      UPDATES.forEach((u, i) => {
        const label = `u${i}`;
        tl.addLabel(label, i === 0 ? 0 : "+=0.6");
        if (i > 0) tl.to(segs[i - 1], { scaleY: 1, duration: 0.45, ease: "power2.inOut" }, label);
        tl.to(items[i], { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" }, i > 0 ? `${label}+=0.2` : label);
        if (u.review) {
          // pending for a beat, then approved
          tl.addLabel("approve", "+=1.1")
            .to(pending, { autoAlpha: 0, duration: 0.2 }, "approve")
            .to(approved, { autoAlpha: 1, duration: 0.25 }, "approve+=0.1");
          step(i, "approve");
        } else {
          step(i, `${label}+=0.4`);
        }
      });

      // project ready
      tl.to(statusIn, { autoAlpha: 0, duration: 0.2 }, "+=0.2").to(statusDone, { autoAlpha: 1, duration: 0.3 }, "<0.1");

      // hold, then clear
      tl.to(items, { autoAlpha: 0, duration: 0.35, stagger: 0.05, ease: "power2.in" }, "+=2.6")
        .to(segs, { scaleY: 0, duration: 0.3 }, "<")
        .to(progress, { p: 0, duration: 0.5, ease: "power2.inOut" }, "<");

      return playWhenVisible(root.current!, [tl]);
    },
    { scope: root },
  );

  return (
    <div className={cn("flex size-full min-w-0 items-center justify-center", className)}>
      <Card
        ref={root}
        role="img"
        aria-label={`Project updates from ${site.persona}: design v2 ready, build deployed with a preview link, review from ${CLIENT} approved. Progress reaches 100 percent.`}
        className="w-full max-w-[540px] gap-0 rounded-2xl bg-white py-0 shadow-card"
      >
        <div aria-hidden>
          {/* ---------- header ---------- */}
          <CardHeader className="gap-1 px-5 pt-5 pb-4 sm:px-6 sm:pt-6">
            <CardDescription className="text-xs">{site.name} × You</CardDescription>
            <CardTitle className="text-base sm:text-lg">Website redesign</CardTitle>
            <div className="relative mt-0.5 h-5 text-xs text-muted-foreground">
              <span data-status-review className="absolute inset-0 flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-amber-500" />
                Week 2 of 3 · In review
              </span>
              <span data-status-done className="invisible absolute inset-0 flex items-center gap-1.5 opacity-0">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Ready to launch
              </span>
            </div>
            {/* shadcn Progress (track + indicator), driven by the timeline */}
            <div className="mt-3 flex items-center gap-3">
              <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-primary/10">
                {/* starts off-screen via inline transform, which GSAP's xPercent then owns (Tailwind's
                    translate-x uses the separate `translate` property and would stack with it) */}
                <div data-progress-bar className="size-full rounded-full bg-primary" style={{ transform: "translateX(-100%)" }} />
              </div>
              <span data-progress-num className="w-9 text-right text-xs font-medium text-foreground tabular-nums">
                0%
              </span>
            </div>
          </CardHeader>
          <Separator />

          {/* ---------- activity ---------- */}
          <CardContent className="px-5 py-4 sm:px-6 sm:py-5">
            <ol className="space-y-4">
              {UPDATES.map((u, i) => (
                <li key={u.title} className="relative flex gap-3">
                  {/* rail to the next item */}
                  {i < UPDATES.length - 1 && (
                    <span className="absolute top-9 bottom-[-16px] left-[15px] w-px">
                      {/* drawn only as the next update arrives, so no stub hangs below the last one shown */}
                      <span data-seg-fill className="absolute inset-0 origin-top scale-y-0 bg-foreground/25" />
                    </span>
                  )}
                  <div data-item className="flex min-w-0 flex-1 items-start gap-3">
                    {u.review ? (
                      <Avatar className="relative z-10 size-8 rounded-md">
                        <AvatarFallback className="rounded-md bg-secondary text-[11px] font-medium text-foreground">TD</AvatarFallback>
                      </Avatar>
                    ) : (
                      <span className="relative z-10 grid size-8 shrink-0 place-items-center rounded-md border bg-white text-foreground">{u.icon}</span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-snug font-medium text-foreground">{u.title}</p>
                      <p className="mt-0.5 text-xs leading-snug text-muted-foreground sm:truncate">{u.meta}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span className="hidden text-[11px] text-muted-foreground tabular-nums sm:inline">{u.time}</span>
                      {u.review ? (
                        <span className="relative h-[22px] w-[88px]">
                          <Badge data-pending variant="outline" className="absolute right-0 font-normal text-muted-foreground">
                            <span className="size-1.5 rounded-full bg-amber-500" /> Pending
                          </Badge>
                          <Badge data-approved variant="outline" className="invisible absolute right-0 font-normal opacity-0">
                            <Check className="text-emerald-600" strokeWidth={3} /> Approved
                          </Badge>
                        </span>
                      ) : (
                        <Badge variant="outline" className="font-normal">
                          <Check className="text-emerald-600" strokeWidth={3} /> Done
                        </Badge>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </div>
      </Card>
    </div>
  );
}
