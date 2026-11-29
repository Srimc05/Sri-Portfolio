"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
} from "motion/react";
import { Hand, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * SliderCard: illustration for Process step 3, "Microinteractions".
 *
 * A card whose sentence is "painted" by a dark segmented slider: a grey marker sweeps
 * word by word in sync with the value, words darken as they fill, and the final word
 * turns violet at 100%. Tick marks light up under the fill; every tick crossing gives the
 * handle a haptic-style squish (and a tiny vibration on touch devices while dragging).
 * Release snaps to the nearest tick with spring overshoot.
 *
 * Idle: an auto demo sweeps the slider with a "Drag me" hint until the visitor takes over.
 * Fully keyboard operable (role="slider"). Demo pauses off-screen. Reduced motion: no demo, no springs.
 */

const TEXT = "This is an interactive slider created for you only with motion.";
const TICKS = 20;
const SPRING = { stiffness: 420, damping: 24, mass: 0.6 };

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export function SliderCard({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const demo = useRef<AnimationPlaybackControls | null>(null);
  const dragging = useRef(false);
  const lastTick = useRef(-1);

  const [takenOver, setTakenOver] = useState(false);
  const [pressed, setPressed] = useState(false);

  // target = where the visitor (or demo) puts it; value = the sprung, displayed position
  const target = useMotionValue(0.3);
  const sprung = useSpring(target, SPRING);
  const value = reduce ? target : sprung;
  const clamped = useTransform(value, clamp01);
  const left = useTransform(clamped, (v) => `${v * 100}%`);
  const handleScale = useMotionValue(1);
  const handleScaleX = useTransform(handleScale, [0.78, 1], [1.12, 1]);
  const fillWidth = useTransform(clamped, (v) => `calc(${v * 100}% + 10px)`);

  // accessible value for screen readers (updates only when the whole-percent value changes)
  const [ariaPct, setAriaPct] = useState(30);
  useMotionValueEvent(target, "change", (v) => {
    const p = Math.round(clamp01(v) * 100);
    setAriaPct((x) => (x === p ? x : p));
  });

  // ---- haptic squish on every tick crossing
  useMotionValueEvent(value, "change", (v) => {
    const tick = Math.round(clamp01(v) * TICKS);
    if (tick === lastTick.current) return;
    lastTick.current = tick;
    if (reduce) return;
    animate(handleScale, [0.78, 1], { type: "spring", stiffness: 700, damping: 14 });
    if (dragging.current && typeof navigator !== "undefined") navigator.vibrate?.(4);
  });

  // ---- idle demo (paused off-screen, stops for good once the visitor interacts)
  useEffect(() => {
    if (reduce) {
      target.set(0.65);
      return;
    }
    const controls = animate(target, [0.3, 0.88, 0.46, 1, 0.3], {
      duration: 8,
      ease: "easeInOut",
      repeat: Infinity,
      repeatDelay: 0.9,
    });
    controls.pause();
    demo.current = controls;

    const el = root.current!;
    const io = new IntersectionObserver(([e]) => {
      if (!demo.current) return;
      if (e.isIntersecting) demo.current.play();
      else demo.current.pause();
    });
    io.observe(el);
    return () => {
      io.disconnect();
      controls.stop();
    };
  }, [reduce, target]);

  const takeOver = () => {
    if (demo.current) {
      demo.current.stop();
      demo.current = null;
    }
    setTakenOver(true);
  };

  // ---- pointer
  const setFromPointer = (clientX: number) => {
    const r = rail.current!.getBoundingClientRect();
    target.set(clamp01((clientX - r.left) / r.width));
  };
  const snap = () => target.set(Math.round(clamp01(target.get()) * TICKS) / TICKS);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    takeOver();
    dragging.current = true;
    setPressed(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    setFromPointer(e.clientX);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragging.current) setFromPointer(e.clientX);
  };
  const onPointerUp = () => {
    if (!dragging.current) return;
    dragging.current = false;
    setPressed(false);
    snap();
  };

  // ---- keyboard
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = 1 / TICKS;
    const map: Record<string, number> = {
      ArrowRight: step,
      ArrowUp: step,
      ArrowLeft: -step,
      ArrowDown: -step,
      PageUp: step * 5,
      PageDown: -step * 5,
    };
    let next: number | null = null;
    if (e.key in map) next = clamp01(Math.round(target.get() * TICKS) / TICKS + map[e.key]);
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = 1;
    if (next === null) return;
    e.preventDefault();
    takeOver();
    target.set(next);
  };

  const words = TEXT.split(" ");

  return (
    <div ref={root} className={cn("flex size-full min-w-0 items-center justify-center", className)}>
      <div className="w-full max-w-[540px] rounded-[24px] bg-white p-5 shadow-card ring-1 ring-black/[0.04] sm:p-7">
        {/* header */}
        <div className="mb-4 flex items-center justify-between gap-3 sm:mb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/[0.07] px-2.5 py-1 text-[12px] font-medium text-brand">
            <Sparkles className="size-3.5" /> Microinteraction
          </span>
          <Readout value={clamped} />
        </div>

        {/* the sentence, painted by the slider */}
        <p className="text-[clamp(1.2rem,2.1vw,1.6rem)] leading-[1.45] font-semibold tracking-[-0.02em]">
          {words.map((w, i) => (
            <span key={i}>
              <Word word={w} i={i} n={words.length} progress={clamped} accent={i === words.length - 1} />
              {i < words.length - 1 && " "}
            </span>
          ))}
        </p>

        {/* slider */}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Motion intensity"
          data-cursor="Drag"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={ariaPct}
          aria-valuetext={`${ariaPct} percent`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          className={cn(
            "relative mt-12 h-14 touch-none rounded-[16px] bg-neutral-900 shadow-[inset_0_2px_6px_rgb(0_0_0_/_0.5),0_10px_24px_-14px_rgb(0_0_0_/_0.6)] outline-none select-none",
            "focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
            pressed ? "cursor-grabbing" : "cursor-grab",
          )}
        >
          <div ref={rail} className="absolute inset-y-1.5 right-4 left-4">
            {/* fill */}
            <motion.div
              className="absolute inset-y-0 -left-2.5 rounded-[11px] bg-gradient-to-r from-brand to-brand-2 shadow-[inset_0_1px_0_rgb(255_255_255_/_0.25)]"
              style={{ width: fillWidth }}
            />
            {/* ticks */}
            <Ticks value={clamped} />
            {/* handle */}
            <motion.div className="absolute top-1/2 z-10" style={{ left }}>
              <motion.div
                className="-translate-x-1/2 -translate-y-1/2"
                style={{ scaleY: handleScale, scaleX: handleScaleX }}
              >
                <motion.div
                  animate={{ scale: pressed ? 1.08 : 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 20 }}
                  className="flex h-9 w-3.5 flex-col items-center justify-center gap-[3px] rounded-[7px] bg-white shadow-[0_2px_8px_rgb(0_0_0_/_0.45),inset_0_-1px_0_rgb(0_0_0_/_0.1)]"
                >
                  <i className="h-[2px] w-1.5 rounded-full bg-neutral-300" />
                  <i className="h-[2px] w-1.5 rounded-full bg-neutral-300" />
                  <i className="h-[2px] w-1.5 rounded-full bg-neutral-300" />
                </motion.div>
              </motion.div>
            </motion.div>
          </div>

          {/* "Drag me" hint while the demo runs */}
          <AnimatePresence>
            {!takenOver && !reduce && (
              <motion.div
                className="pointer-events-none absolute -top-10 right-4 left-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -4, transition: { duration: 0.2 } }}
              >
                <motion.div className="absolute" style={{ left }}>
                  <span className="flex -translate-x-1/2 animate-bounce items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-white shadow-lg [animation-duration:1.6s]">
                    <Hand className="size-3" /> Drag me
                  </span>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-2.5 flex justify-between text-[12px] font-medium text-subtle">
          <span>Subtle</span>
          <span>Expressive</span>
        </div>
      </div>
    </div>
  );
}

/* ================= parts ================= */

/** One word with its own slice of the progress range: marker sweeps behind it, text darkens. */
function Word({
  word,
  i,
  n,
  progress,
  accent,
}: {
  word: string;
  i: number;
  n: number;
  progress: MotionValue<number>;
  accent?: boolean;
}) {
  const fill = useTransform(progress, [i / n, (i + 1) / n], [0, 1], { clamp: true });
  const color = useTransform(fill, [0, 1], accent ? ["#a1a1aa", "#ffffff"] : ["#b4b4bb", "#18181b"]);
  return (
    <span className="relative inline-block">
      <motion.span
        aria-hidden
        className={cn(
          "absolute inset-x-[-0.1em] inset-y-[0.04em] origin-left rounded-[5px]",
          accent ? "bg-brand" : "bg-neutral-200/90",
        )}
        style={{ scaleX: fill }}
      />
      <motion.span className="relative" style={{ color }}>
        {word}
      </motion.span>
    </span>
  );
}

/** 21 tick marks; those under the fill light up. Re-renders only when the tick index changes. */
function Ticks({ value }: { value: MotionValue<number> }) {
  const [active, setActive] = useState(() => Math.round(value.get() * TICKS));
  useMotionValueEvent(value, "change", (v) => {
    const t = Math.round(v * TICKS);
    setActive((a) => (a === t ? a : t));
  });
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {Array.from({ length: TICKS + 1 }, (_, i) => {
        const major = i % 5 === 0;
        const on = i <= active;
        return (
          <span
            key={i}
            className={cn(
              "absolute top-1/2 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-[background-color,height] duration-200",
              major ? "h-5" : "h-3",
              on ? (major ? "bg-white" : "bg-white/80") : "bg-white/20",
              i === active && "h-6",
            )}
            style={{ left: `${(i / TICKS) * 100}%` }}
          />
        );
      })}
    </div>
  );
}

/** Live percentage readout, isolated so the card doesn't re-render every frame. */
function Readout({ value }: { value: MotionValue<number> }) {
  const [pct, setPct] = useState(() => Math.round(value.get() * 100));
  useMotionValueEvent(value, "change", (v) => {
    const p = Math.round(v * 100);
    setPct((x) => (x === p ? x : p));
  });
  return (
    <span className="flex items-baseline gap-2">
      <span className="hidden font-mono text-[11px] text-subtle sm:inline">spring 420/24</span>
      <span className="min-w-[3.2ch] text-right text-[20px] font-semibold tracking-[-0.02em] text-ink tabular-nums">
        {pct}
        <span className="text-[13px] font-medium text-subtle">%</span>
      </span>
    </span>
  );
}
