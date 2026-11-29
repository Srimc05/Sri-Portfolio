"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type RevealTextProps = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /**
   * "focus" (default): words start blurred and faint; a corner-bracket frame glides word to word,
   *   bringing each one into sharp focus, then fades away (headings).
   * "lines": SplitText mask reveal, line by line.
   * "fade": fade up from blur (supporting copy).
   */
  mode?: "focus" | "lines" | "fade";
  delay?: number;
  id?: string;
};

/**
 * Scroll-triggered text reveal, fired once. Headings get the "focus" treatment (see `mode`);
 * body copy fades up from blur(8px). Any <Marker> inside wipes in right after the text lands.
 */
export function RevealText({ as: Tag = "p", children, className, mode = "focus", delay = 0, id }: RevealTextProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (prefersReducedMotion()) {
        gsap.set(el, { autoAlpha: 1 });
        gsap.set(el.querySelectorAll("[data-marker]"), { "--marker": 1, color: "#fff" });
        return;
      }
      const trigger = { trigger: el, start: "top 85%", once: true };

      if (mode === "fade") {
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 16, filter: "blur(8px)" },
          { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.9, delay, clearProps: "filter", scrollTrigger: trigger },
        );
        return;
      }

      // One ScrollTrigger per heading, created once and never inside onSplit.
      // SplitText re-splits on font load / resize; if each re-split created and killed its own
      // ScrollTrigger, the global trigger list could shrink while ScrollTrigger was iterating it
      // during a refresh ("Cannot read properties of undefined (reading 'end')").
      let tl: gsap.core.Timeline | null = null;
      let entered = false;

      if (mode === "focus") {
        SplitText.create(el, {
          type: "words",
          wordsClass: "focus-word",
          autoSplit: true,
          onSplit(self) {
            gsap.set(el, { autoAlpha: 1 });
            tl = buildFocusTimeline(el, self.words as HTMLElement[], delay);
            if (entered) tl.progress(1);
            return tl;
          },
        });
        ScrollTrigger.create({
          ...trigger,
          onEnter: () => {
            entered = true;
            tl?.play();
          },
        });
        return;
      }

      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        linesClass: "reveal-line",
        autoSplit: true,
        onSplit(self) {
          gsap.set(el, { autoAlpha: 1 });
          const marker = el.querySelector("[data-marker]");
          tl = gsap.timeline({ paused: true, delay });
          tl.from(self.lines, { yPercent: 110, duration: 0.9, stagger: 0.1, ease: "expo.out" });
          if (marker) {
            tl.fromTo(marker, { "--marker": 0 }, { "--marker": 1, duration: 0.7, ease: "power3.inOut" }, "-=0.4").to(
              marker,
              { color: "#fff", duration: 0.25 },
              "-=0.35",
            );
          }
          // already revealed before this re-split? finish instantly instead of hiding the text again
          if (entered) tl.progress(1);
          return tl; // lets SplitText revert it cleanly on the next re-split
        },
      });

      ScrollTrigger.create({
        ...trigger,
        onEnter: () => {
          entered = true;
          tl?.play();
        },
      });
    },
    { scope: ref, dependencies: [mode, delay] },
  );

  return (
    <Tag ref={ref} id={id} data-reveal className={cn(mode === "focus" && "relative", className)}>
      {children}
    </Tag>
  );
}

/**
 * The "focus" sequence for a split heading (also used by the hero): words wait blurred and faint;
 * a bracket frame glides from word to word and each word snaps into focus (and stays focused);
 * then the frame fades out and any <Marker> inside wipes in. Returns a paused timeline.
 */
export function buildFocusTimeline(el: HTMLElement, words: HTMLElement[], delay = 0) {
  // fresh frame per split (SplitText's revert restores the original markup, removing the old one)
  const frame = document.createElement("span");
  frame.className = "focus-frame";
  frame.setAttribute("aria-hidden", "true");
  frame.innerHTML = "<i></i><i></i><i></i><i></i>";
  el.appendChild(frame);

  const PAD_X = 6;
  const PAD_Y = 3;
  // measured when the tween starts (not at build time), relative to the heading
  const box = (w: HTMLElement) => {
    const a = el.getBoundingClientRect();
    const b = w.getBoundingClientRect();
    return { x: b.left - a.left - PAD_X, y: b.top - a.top - PAD_Y, width: b.width + PAD_X * 2, height: b.height + PAD_Y * 2 };
  };

  gsap.set(words, { opacity: 0.22, filter: "blur(7px)" });
  gsap.set(frame, { opacity: 0 });

  // Group punctuation-only pieces (a lone "." after a <Marker>, say) with the word before them,
  // so the frame only ever lands on real words.
  const groups: HTMLElement[][] = [];
  for (const w of words) {
    if (/[\p{L}\p{N}]/u.test(w.textContent ?? "") || groups.length === 0) groups.push([w]);
    else groups[groups.length - 1].push(w);
  }

  const step = Math.min(0.28, 1.8 / Math.max(groups.length, 1)); // long headings move a little faster
  const first = groups[0][0];
  const tl = gsap.timeline({ paused: true, delay });
  tl.set(frame, { x: () => box(first).x, y: () => box(first).y, width: () => box(first).width, height: () => box(first).height }, 0);
  tl.to(frame, { opacity: 1, duration: 0.2, ease: "power1.out" }, 0);
  groups.forEach((g, i) => {
    const at = i * step;
    const w = g[0];
    tl.to(frame, { x: () => box(w).x, y: () => box(w).y, width: () => box(w).width, height: () => box(w).height, duration: 0.36, ease: "power3.out" }, at);
    tl.to(g, { opacity: 1, filter: "blur(0px)", duration: 0.4, ease: "power2.out", clearProps: "filter,opacity" }, at + 0.05);
  });
  tl.to(frame, { opacity: 0, scale: 1.08, duration: 0.3, ease: "power2.in" }, ">+0.15");

  const marker = el.querySelector("[data-marker]");
  if (marker) {
    tl.fromTo(marker, { "--marker": 0 }, { "--marker": 1, duration: 0.7, ease: "power3.inOut" }, "-=0.2").to(
      marker,
      { color: "#fff", duration: 0.25 },
      "-=0.35",
    );
  }
  return tl;
}
