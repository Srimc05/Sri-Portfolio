"use client";

import { Fragment, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { finishIntro, INTRO_SEEN_KEY } from "@/lib/intro";

/** The sentence the frame reads through, one word at a time (8 words: matches --resolve in globals.css). */
const WORDS = ["Hi,", "I’m", "Sri.", "I", "design", "websites", "people", "trust."];

/** Pause on the resolved sentence before the curtain lifts. */
const HOLD_MS = 180;

/**
 * First-visit intro, in the style of the "focus text" reference: the sentence sits blurred and
 * grey, a corner-bracket frame glides word to word and only the framed word is sharp; then the
 * whole sentence resolves, one frame opens out around it, and the curtain wipes up into the page.
 *
 * The sequence is pure CSS (globals.css, `.intro-text`), so it plays from the very first paint,
 * however long the JS takes. JS only lifts the curtain: once those animations have finished and
 * the page is interactive. Plays once per browser session; a click or key press skips it.
 * An inline script in layout.tsx adds `intro-skip` to <html> before paint on repeat visits, and
 * CSS hides it for reduced motion and no-JS.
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

      // the curtain: the hero starts its own entrance as this begins
      let lifted = false;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const lift = () => {
        if (lifted) return;
        lifted = true;
        html.style.overflow = "";
        finishIntro();
        gsap.to(el, {
          clipPath: "inset(0 0 100% 0)",
          duration: 0.75,
          ease: "expo.inOut",
          onComplete: () => {
            try {
              sessionStorage.setItem(INTRO_SEEN_KEY, "1");
            } catch {}
            setGone(true);
          },
        });
      };

      // wait for the CSS sequence (already running since first paint) to finish, then hold a beat
      const anims = el.getAnimations({ subtree: true });
      Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => {
        timer = setTimeout(lift, HOLD_MS);
      });

      // impatient visitors: any click or key skips straight to the curtain
      el.addEventListener("pointerdown", lift);
      window.addEventListener("keydown", lift);

      return () => {
        clearTimeout(timer);
        el.removeEventListener("pointerdown", lift);
        window.removeEventListener("keydown", lift);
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
      className="intro-overlay fixed inset-0 z-[200] grid place-items-center bg-white px-6"
      style={{ clipPath: "inset(0 0 0 0)" }}
    >
      <p className="intro-text relative max-w-[13em] text-center text-[clamp(1.75rem,5.4vw,3.25rem)] leading-[1.18] font-semibold tracking-display text-balance text-ink">
        {WORDS.map((w, i) => (
          <Fragment key={i}>
            <span className={i === WORDS.length - 1 ? "intro-w intro-w-last" : "intro-w"} style={{ "--i": i } as React.CSSProperties}>
              {w === "Sri." ? (
                <>
                  Sri<span className="text-brand">.</span>
                </>
              ) : (
                w
              )}
            </span>
            {i < WORDS.length - 1 ? " " : null}
          </Fragment>
        ))}
      </p>
    </div>
  );
}
