"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { Camera, Flashlight, Lock } from "lucide-react";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/brand/Avatar";
import { ScaleToFit } from "./ScaleToFit";

/**
 * PhoneLockScreen3D: illustration for Services card 2, "Microinteractions and 3D".
 *
 * A CSS-3D iPhone (stacked layers give it a real titanium edge when it turns) on an iOS
 * lock screen: SVG-generated ocean aerial wallpaper, live date + time, and a grouped
 * notification from Sri (red "2" badge) that slides up from the bottom.
 *
 * Fine pointer: the phone tilts toward the cursor on a spring and a glass sheen slides
 * against the tilt; hovering fans the notification stack open. Touch: gentle auto-sway,
 * tap to expand. The notification re-delivers every few seconds while idle.
 * No WebGL: transforms only, so it's light. Reduced motion: static, notification shown.
 */

const W = 440;
const H = 420;
const EDGE_LAYERS = 7;

const NOTES = [
  { title: site.persona, time: "now", body: "Your preview is live. Have a look." },
  { title: site.persona, time: "2m ago", body: "Pricing page fixed on mobile" },
];

export function PhoneLockScreen3D({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const visible = useRef(false);
  const hovering = useRef(false);

  const [shown, setShown] = useState(!!reduce);
  const [expanded, setExpanded] = useState(false);
  const [now, setNow] = useState<{ date: string; time: string } | null>(null);

  // ---- tilt (pointer → springs)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const spring = { stiffness: 120, damping: 18, mass: 0.8 };
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-26, 6]), spring); // rests turned slightly left
  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [16, -4]), spring);
  const sheenX = useTransform(rotY, [-26, 6], ["130%", "-30%"]);
  const floatY = useMotionValue(0);

  // resting pose
  useEffect(() => {
    mx.set(-0.12);
    my.set(-0.1);
  }, [mx, my]);

  // ---- live clock (client only, avoids hydration mismatch)
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setNow({
        date: d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }),
        time: d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
      });
    };
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);

  // ---- visibility, idle float, touch sway, notification re-delivery
  useEffect(() => {
    const el = root.current!;
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { rootMargin: "60px" });
    io.observe(el);
    if (reduce) return () => io.disconnect();

    const float = animate(floatY, [0, -7, 0], { duration: 5, ease: "easeInOut", repeat: Infinity });
    const touch = window.matchMedia("(hover: none)").matches;
    const sway = touch
      ? animate(mx, [-0.12, 0.25, -0.35, -0.12], { duration: 9, ease: "easeInOut", repeat: Infinity })
      : null;

    let t = 0;
    const id = setInterval(() => {
      if (!visible.current) return;
      t += 1;
      if (t === 1) setShown(true); // first delivery shortly after it scrolls in
      if (!hovering.current && t % 9 === 0) {
        setShown(false); // re-deliver
        setTimeout(() => setShown(true), 650);
      }
    }, 700);

    return () => {
      io.disconnect();
      float.stop();
      sway?.stop();
      clearInterval(id);
    };
  }, [reduce, floatY, mx]);

  // ---- pointer handlers
  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !root.current) return;
    const r = root.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    hovering.current = true;
    setShown(true);
    setExpanded(true);
  };
  const onLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    hovering.current = false;
    setExpanded(false);
    mx.set(-0.12);
    my.set(-0.1);
  };
  const onTap = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    setShown(true);
    setExpanded((x) => !x);
  };

  return (
    <div
      ref={root}
      onPointerMove={onMove}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onPointerUp={onTap}
      className={cn("size-full", className)}
    >
      <ScaleToFit width={W} height={H} max={1.15}>
        <div
          role="img"
          aria-label={`A 3D iPhone on its lock screen with an ocean wallpaper and a notification from ${site.persona}: your preview is live.`}
          className="relative size-full"
          style={{
            WebkitMaskImage: "linear-gradient(to bottom, black 74%, transparent 100%)",
            maskImage: "linear-gradient(to bottom, black 74%, transparent 100%)",
          }}
        >
          <div aria-hidden className="absolute inset-0 [perspective:1100px]">
            <motion.div style={{ y: floatY }} className="absolute top-[22px] left-1/2 -ml-[118px] h-[484px] w-[236px] [transform-style:preserve-3d]">
              <motion.div
                style={{ rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }}
                className="relative size-full"
              >
                {/* edge thickness: stacked layers behind the face */}
                {Array.from({ length: EDGE_LAYERS }, (_, i) => (
                  <div
                    key={i}
                    className="absolute inset-0 rounded-[46px]"
                    style={{
                      transform: `translateZ(${-(i + 1)}px)`,
                      background: i === EDGE_LAYERS - 1 ? "#6b7079" : `linear-gradient(90deg, #9aa0a8, #d9dde2 40%, #a7adb5)`,
                    }}
                  />
                ))}

                {/* front face */}
                <div className="absolute inset-0 rounded-[46px] bg-gradient-to-br from-[#e9ebee] via-[#b9bec6] to-[#d9dce1] p-[3px] shadow-[0_40px_80px_-30px_rgb(15_23_42_/_0.55)]">
                  {/* side buttons (sit on the frame) */}
                  <span className="absolute top-[104px] -left-[2px] h-[22px] w-[3px] rounded-l bg-[#a3a9b1]" />
                  <span className="absolute top-[140px] -left-[2px] h-[40px] w-[3px] rounded-l bg-[#a3a9b1]" />
                  <span className="absolute top-[190px] -left-[2px] h-[40px] w-[3px] rounded-l bg-[#a3a9b1]" />
                  <span className="absolute top-[150px] -right-[2px] h-[62px] w-[3px] rounded-r bg-[#a3a9b1]" />

                  <div className="size-full rounded-[43px] bg-black p-[7px]">
                    <div className="relative size-full overflow-hidden rounded-[37px]">
                      <OceanWallpaper />
                      <LockScreen now={now} />
                      <Notifications shown={shown} expanded={expanded} reduce={!!reduce} />
                      {/* glass sheen sliding against the tilt */}
                      <motion.div
                        className="pointer-events-none absolute inset-0 mix-blend-soft-light"
                        style={{
                          backgroundImage:
                            "linear-gradient(105deg, transparent 35%, rgb(255 255 255 / 0.55) 48%, rgb(255 255 255 / 0.1) 56%, transparent 66%)",
                          backgroundSize: "220% 100%",
                          backgroundPositionX: sheenX,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </ScaleToFit>
    </div>
  );
}

/* ================= wallpaper ================= */

/** Aerial ocean: teal depth gradient + fractal-noise surf lines + a sandy shore. Pure SVG. */
function OceanWallpaper() {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 220 470" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id={`sea-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#063f4d" />
          <stop offset="0.45" stopColor="#0b6e78" />
          <stop offset="0.75" stopColor="#14999a" />
          <stop offset="1" stopColor="#4cc3b8" />
        </linearGradient>
        <linearGradient id={`sand-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d9c9a6" />
          <stop offset="1" stopColor="#efe4cc" />
        </linearGradient>
        <filter id={`surf-${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.014 0.042" numOctaves="5" seed="11" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  4.2 0 0 0 -2.35" />
        </filter>
        {/* surf builds toward the shore (bottom-right) and fades out in deep water */}
        <linearGradient id={`surfFade-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.25" stopColor="white" stopOpacity="0.15" />
          <stop offset="0.7" stopColor="white" stopOpacity="0.75" />
          <stop offset="0.95" stopColor="white" stopOpacity="1" />
        </linearGradient>
        <mask id={`surfMask-${id}`}>
          <rect width="220" height="470" fill={`url(#surfFade-${id})`} />
        </mask>
        <filter id={`depth-${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="2" />
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0.08  0 0 0 0 0.12  0.9 0 0 0 -0.35" />
        </filter>
      </defs>
      <rect width="220" height="470" fill={`url(#sea-${id})`} />
      <rect width="220" height="470" filter={`url(#depth-${id})`} opacity="0.7" />
      <g mask={`url(#surfMask-${id})`}>
        <g transform="rotate(-38 110 235)">
          <rect x="-160" y="-120" width="540" height="720" filter={`url(#surf-${id})`} opacity="0.9" />
        </g>
      </g>
      {/* shore, bottom-right */}
      <path d="M150 470 C 168 400 196 360 220 330 L220 470 Z" fill={`url(#sand-${id})`} />
      <path d="M150 470 C 168 400 196 360 220 330" fill="none" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="5" />
      <path d="M140 470 C 160 396 190 352 220 318" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="8" />
      {/* soft vignette for legibility */}
      <rect width="220" height="200" fill="black" opacity="0.12" />
    </svg>
  );
}

/* ================= lock screen UI ================= */

function LockScreen({ now }: { now: { date: string; time: string } | null }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center text-white">
      {/* status bar */}
      <div className="flex w-full items-center justify-between px-6 pt-[13px] text-[10px] font-semibold">
        <span className="opacity-0">9:41</span>
        <span className="flex items-center gap-[3px]">
          <i className="h-[4px] w-[2.5px] rounded-[1px] bg-white" />
          <i className="h-[5.5px] w-[2.5px] rounded-[1px] bg-white" />
          <i className="h-[7px] w-[2.5px] rounded-[1px] bg-white" />
          <i className="h-[8.5px] w-[2.5px] rounded-[1px] bg-white/50" />
          <svg viewBox="0 0 16 12" className="ml-[3px] h-[8px] w-[11px]" fill="white" aria-hidden>
            <path d="M8 3.2c2 0 3.9.8 5.3 2.1l1.2-1.3A9.6 9.6 0 0 0 8 1.4 9.6 9.6 0 0 0 1.5 4l1.2 1.3A7.7 7.7 0 0 1 8 3.2zm0 3.6c1.1 0 2.1.4 2.8 1.1L12 6.7A6 6 0 0 0 8 5a6 6 0 0 0-4 1.6l1.2 1.3c.7-.7 1.7-1.1 2.8-1.1zM8 10.6l1.6-1.7a2.3 2.3 0 0 0-3.2 0z" />
          </svg>
          <span className="ml-[3px] flex h-[9px] w-[18px] items-center rounded-[3px] border border-white/60 p-[1px]">
            <i className="block h-full w-[70%] rounded-[1.5px] bg-white" />
          </span>
        </span>
      </div>

      {/* dynamic island */}
      <span className="absolute top-[10px] h-[24px] w-[76px] rounded-full bg-black" />

      <Lock className="mt-[22px] size-[13px]" strokeWidth={2.6} />
      <p className="mt-2 text-[14px] font-semibold tracking-[-0.01em] drop-shadow-[0_1px_2px_rgb(0_0_0_/_0.3)]">
        {now?.date ?? "Sat 28 Nov"}
      </p>
      <p className="-mt-0.5 text-[50px] leading-none font-semibold tracking-[-0.04em] drop-shadow-[0_2px_6px_rgb(0_0_0_/_0.25)]">
        <ClockTime value={now?.time ?? "7:39 PM"} />
      </p>

      {/* bottom controls (mostly faded out by the card mask) */}
      <div className="absolute inset-x-0 bottom-[30px] flex justify-between px-9">
        <span className="grid size-[38px] place-items-center rounded-full bg-black/25 backdrop-blur-md">
          <Flashlight className="size-4" />
        </span>
        <span className="grid size-[38px] place-items-center rounded-full bg-black/25 backdrop-blur-md">
          <Camera className="size-4" />
        </span>
      </div>
      <span className="absolute bottom-[9px] h-[4px] w-[96px] rounded-full bg-white/90" />
    </div>
  );
}

/** "7:39 PM" → big digits, small period (like iOS's lock screen hierarchy). */
function ClockTime({ value }: { value: string }) {
  const [digits, period] = value.split(" ");
  return (
    <>
      {digits}
      {period && <span className="ml-1 text-[20px] font-semibold tracking-[-0.02em]">{period}</span>}
    </>
  );
}

/* ================= notification stack ================= */

const CARD_H = 56;
const GAP = 6;

function Notifications({ shown, expanded, reduce }: { shown: boolean; expanded: boolean; reduce: boolean }) {
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 320, damping: 26 };
  return (
    <div className="absolute inset-x-[10px] top-[196px]">
      <AnimatePresence>
        {shown && (
          <motion.div
            key="stack"
            initial={reduce ? false : { y: 140, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0, transition: { duration: 0.3, ease: "easeIn" } }}
            transition={spring}
            className="relative"
            style={{ height: CARD_H * 2 + GAP }}
          >
            {/* second (older) notification: tucked behind when collapsed, fanned out when expanded */}
            <motion.div
              className="absolute inset-x-0 top-0"
              animate={
                expanded
                  ? { y: CARD_H + GAP, scale: 1, opacity: 1 }
                  : { y: 9, scale: 0.92, opacity: 0.7 }
              }
              transition={spring}
            >
              <NoteCard note={NOTES[1]} />
            </motion.div>
            {/* newest notification on top */}
            <motion.div className="absolute inset-x-0 top-0" animate={{ scale: expanded ? 1.02 : 1 }} transition={spring}>
              <NoteCard note={NOTES[0]} badge={!expanded} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NoteCard({ note, badge }: { note: (typeof NOTES)[number]; badge?: boolean }) {
  return (
    <div
      className="flex items-center gap-2.5 rounded-[18px] bg-white/55 px-2.5 text-neutral-900 shadow-[0_8px_24px_-10px_rgb(0_0_0_/_0.45)] ring-1 ring-white/40 backdrop-blur-xl backdrop-saturate-150"
      style={{ height: CARD_H }}
    >
      <span className="relative shrink-0">
        <span className="block size-[34px] overflow-hidden rounded-[9px] bg-white ring-1 ring-black/5">
          <Avatar className="size-full" />
        </span>
        <AnimatePresence>
          {badge && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", stiffness: 600, damping: 16, delay: 0.25 }}
              className="absolute -top-1.5 -right-1.5 grid size-[17px] place-items-center rounded-full bg-[#ff3b30] text-[9.5px] font-bold text-white ring-2 ring-white/70"
            >
              2
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="text-[11.5px] font-semibold">{note.title}</span>
          <span className="text-[9.5px] text-neutral-600">{note.time}</span>
        </span>
        <span className="block truncate text-[11px] leading-snug text-neutral-800">{note.body}</span>
      </span>
    </div>
  );
}
