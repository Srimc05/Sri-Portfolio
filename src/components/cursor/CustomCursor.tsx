"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue } from "motion/react";

type Mode = "default" | "label" | "hidden";

/**
 * Figma-style cursor: a black arrow with a white outline that tracks the pointer exactly
 * (no lag, so it's as precise as the native one). Over elements with `data-cursor="Label"`
 * a violet Figma "multiplayer" name tag pops out beside the arrow (e.g. "View", "Drag", "Copy").
 * Over text fields it steps aside so the native caret shows.
 * Only for precise pointers (mouse/trackpad) without reduced motion; otherwise the native
 * cursor is untouched.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<Mode>("hidden");
  const [label, setLabel] = useState("");
  const [down, setDown] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(fine.matches && !reduced.matches);
    update();
    fine.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      fine.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const html = document.documentElement;
    html.classList.add("has-custom-cursor");

    let last: { x: number; y: number } | null = null;

    /** Decide arrow vs. tag vs. hidden for whatever element is under the pointer. */
    const resolve = (t: Element | null) => {
      if (!t?.closest) return;
      if (t.closest("input, textarea, select, [contenteditable='true']")) return setMode("hidden");
      const labelled = t.closest<HTMLElement>("[data-cursor]");
      if (labelled) {
        setLabel(labelled.dataset.cursor ?? "");
        setMode("label");
      } else {
        setMode("default");
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      last = { x: e.clientX, y: e.clientY };
      x.set(e.clientX);
      y.set(e.clientY);
      resolve(e.target as Element | null);
    };
    // The page can scroll under a still mouse (wheel, smooth scroll, anchor jumps); without this
    // the tag from the previous element would stick ("View" over empty space).
    let raf = 0;
    const onScroll = () => {
      if (!last || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (last) resolve(document.elementFromPoint(last.x, last.y));
      });
    };
    const onLeave = () => setMode("hidden");
    const onDown = () => setDown(true);
    const onUp = () => setDown(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    html.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      html.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      html.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[1000]"
      style={{ x, y }}
      animate={{ opacity: mode === "hidden" ? 0 : 1 }}
      transition={{ duration: 0.12 }}
    >
      {/* arrow: tip sits exactly on the pointer hotspot */}
      <motion.svg
        width="22"
        height="24"
        viewBox="0 0 22 24"
        className="absolute top-0 left-0 origin-top-left drop-shadow-[0_2px_3px_rgb(0_0_0_/_0.28)]"
        style={{ x: -2, y: -1 }}
        animate={{ scale: down ? 0.88 : 1 }}
        transition={{ type: "spring", stiffness: 700, damping: 30 }}
      >
        <path
          d="M2.6 1.6 19.4 9.9c.9.45.8 1.77-.17 2.05l-6.6 1.9a1.2 1.2 0 0 0-.8.72l-2.7 6.4c-.4.93-1.73.9-2.08-.05L1.1 3.06C.78 2.17 1.75 1.18 2.6 1.6Z"
          fill="#0b0b0f"
          stroke="#fff"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </motion.svg>

      {/* Figma multiplayer-style name tag */}
      <AnimatePresence>
        {mode === "label" && label && (
          <motion.span
            key={label}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.1 } }}
            transition={{ type: "spring", stiffness: 600, damping: 28 }}
            className="absolute top-[19px] left-[15px] origin-top-left rounded-[7px] rounded-tl-[2px] bg-brand px-2.5 py-[5px] text-[13px] leading-none font-semibold whitespace-nowrap text-white shadow-[0_6px_14px_-4px_rgb(91_20_255_/_0.6)]"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
