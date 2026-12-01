"use client";

import { Fragment, useRef, useState } from "react";
import { useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { finishIntro, INTRO_SEEN_KEY } from "@/lib/intro";

/** The sentence the frame reads through, one word at a time (8 words: matches --intro-resolve in globals.css). */
const WORDS = ["Hi,", "I’m", "Sri.", "I", "design", "websites", "people", "trust."];

/**
 * First-visit intro, in the style of the "focus text" reference: the sentence sits blurred and
 * grey, a corner-bracket frame glides word to word and only the framed word is sharp; then the
 * whole sentence resolves, one frame opens out around it, and the curtain wipes up into the page.
 *
 * All of it, the curtain included, is CSS (globals.css, `.intro-text` / `.intro-overlay`), so it
 * plays from the first paint and the page appears on time (~1.9s) however long the JS takes to
 * load. JS only syncs to it: the hero starts its entrance as the curtain begins to lift, and a click
 * or key press jumps straight to the lift. Plays once per browser session.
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

      // the CSS curtain animation (absent when the overlay is hidden)
      const lift = el
        ?.getAnimations()
        .find((a): a is CSSAnimation => (a as CSSAnimation).animationName === "intro-lift");

      if (skip || !el || !lift) {
        finishIntro();
        setGone(true);
        return;
      }

      const html = document.documentElement;
      const delay = Number(lift.effect?.getTiming().delay ?? 0);
      let timer: ReturnType<typeof setTimeout> | undefined;
      let started = false;

      // the curtain starts lifting: release the page and start the hero's entrance with it
      const onLiftStart = () => {
        if (started) return;
        started = true;
        clearTimeout(timer);
        html.style.overflow = "";
        finishIntro();
      };

      const elapsed = Number(lift.currentTime ?? 0);
      if (elapsed >= delay) {
        onLiftStart(); // the JS arrived after the curtain had already started lifting
      } else {
        html.style.overflow = "hidden";
        timer = setTimeout(onLiftStart, delay - elapsed);
      }

      lift.finished
        .then(() => {
          try {
            sessionStorage.setItem(INTRO_SEEN_KEY, "1");
          } catch {}
          setGone(true);
        })
        .catch(() => {});

      // impatient visitors: any click or key jumps straight to the curtain
      const skipNow = () => {
        if (started) return;
        lift.currentTime = delay;
        onLiftStart();
      };
      el.addEventListener("pointerdown", skipNow);
      window.addEventListener("keydown", skipNow);

      return () => {
        clearTimeout(timer);
        el.removeEventListener("pointerdown", skipNow);
        window.removeEventListener("keydown", skipNow);
        html.style.overflow = "";
      };
    },
    { scope: root },
  );

  if (gone) return null;

  return (
    <div ref={root} aria-hidden className="intro-overlay fixed inset-0 z-[200] grid place-items-center bg-white px-6">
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
