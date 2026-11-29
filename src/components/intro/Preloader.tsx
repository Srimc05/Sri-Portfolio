"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { finishIntro, INTRO_SEEN_KEY } from "@/lib/intro";
import { site } from "@/lib/site";

/** Earliest moment (ms after navigation start) the curtain may lift: lets the CSS logo draw finish. */
const MIN_VISIBLE_MS = 1100;

/**
 * First-visit intro: the wordmark draws itself as an SVG stroke, fills in, the violet dot pops,
 * then a curtain wipes up into the page. Plays once per browser session.
 * The logo animation is pure CSS (globals.css), so it runs from first paint, before JS loads.
 * JS only lifts the curtain: as soon as the page is interactive and the logo has finished.
 *
 * It's server-rendered so it covers the very first paint. An inline script in layout.tsx adds
 * `intro-skip` to <html> before paint for repeat visits, and CSS hides it for reduced motion and
 * no-JS, so there's no flash in those cases.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useGSAP(
    () => {
      const el = root.current;
      const skip =
        prefersReducedMotion() ||
        document.documentElement.classList.contains("intro-skip") ||
        (() => {
          try {
            return sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
          } catch {
            return false;
          }
        })();

      if (skip || !el) {
        finishIntro();
        setGone(true);
        return;
      }

      const html = document.documentElement;
      html.style.overflow = "hidden";
      // wait out the CSS logo draw if hydration beat it, otherwise lift right away
      const wait = Math.max(0, MIN_VISIBLE_MS - performance.now()) / 1000;

      const tl = gsap.timeline({
        delay: wait,
        onComplete: () => {
          html.style.overflow = "";
          try {
            sessionStorage.setItem(INTRO_SEEN_KEY, "1");
          } catch {}
          setGone(true);
        },
      });
      tl.add(() => {
        html.style.overflow = "";
        finishIntro(); // hero starts as the curtain lifts
      }).to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.75, ease: "expo.inOut" }, "<");

      return () => {
        html.style.overflow = "";
      };
    },
    { scope: root },
  );

  if (gone) return null;

  return (
    <div
      ref={root}
      aria-hidden
      className="intro-overlay fixed inset-0 z-[200] grid place-items-center bg-white"
      style={{ clipPath: "inset(0 0 0 0)" }}
    >
      <svg viewBox="0 0 260 120" className="w-[min(46vw,260px)] overflow-visible">
        <text
          className="intro-word font-sans"
          x="50%"
          y="88"
          textAnchor="middle"
          fontSize="104"
          fontWeight="600"
          letterSpacing="-5"
          fill="transparent"
          stroke="#18181b"
          strokeWidth="1.6"
          strokeDasharray="420"
          strokeDashoffset="420"
        >
          {site.name}
        </text>
        <circle className="intro-dot" cx="213" cy="84" r="9" fill="#5b14ff" style={{ transformOrigin: "213px 84px", transform: "scale(0)" }} />
      </svg>
    </div>
  );
}
