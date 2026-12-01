"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type PanInfo,
} from "motion/react";
import { GripHorizontal, Mic, MicOff, PhoneOff, Video, VideoOff } from "lucide-react";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * VideoCall: illustration for Services card 4, "Consultation and Strategy".
 *
 * A strategy call: the client (stylised SVG portrait, a stand-in until real art is supplied)
 * fills the main tile; Sri's line-art avatar sits in a picture-in-picture self-view.
 * Speakers take turns: the active one gets a glowing ring + live waveform, and a caption
 * shows the conversation. Header: "Strategy call", running timer, blinking REC.
 *
 * Interactive: drag the PiP anywhere; it springs to the nearest corner. Mic and camera toggle.
 * Built at real size (not scaled) so dragging maps 1:1 to the pointer.
 * Turns and timer only advance on screen. Reduced motion: static, no blinking.
 */

type Speaker = "tyler" | "sri";
const LINES: { who: Speaker; text: string }[] = [
  { who: "tyler", text: "Our signups dip right after the hero." },
  { who: "sri", text: "Let's lead with the outcome and move proof up." },
  { who: "tyler", text: "Love that. Can we test two headlines?" },
  { who: "sri", text: "Yes, I'll have an A/B test live by Friday." },
];

const MARGIN = 8;
type Corner = "tl" | "tr" | "bl" | "br";

export function VideoCall({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const pip = useRef<HTMLDivElement>(null);
  const visible = useRef(false);

  const [line, setLine] = useState(0);
  const [seconds, setSeconds] = useState(24 * 60 + 18);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [dragging, setDragging] = useState(false);

  // PiP position = offset from the bottom-right corner
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const corner = useRef<Corner>("br");
  const size = useRef({ w: 0, h: 0, pw: 0, ph: 0 });

  const offsetFor = (c: Corner) => {
    const { w, h, pw, ph } = size.current;
    return {
      x: c === "tl" || c === "bl" ? -(w - pw - MARGIN * 2) : 0,
      y: c === "tl" || c === "tr" ? -(h - ph - MARGIN * 2) : 0,
    };
  };

  // keep the PiP glued to its corner when the card resizes
  useLayoutEffect(() => {
    const el = root.current!;
    const ro = new ResizeObserver(() => {
      size.current = {
        w: el.clientWidth,
        h: el.clientHeight,
        pw: pip.current?.offsetWidth ?? 0,
        ph: pip.current?.offsetHeight ?? 0,
      };
      const o = offsetFor(corner.current);
      x.set(o.x);
      y.set(o.y);
    });
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // visibility-gated turn-taking + call timer
  useEffect(() => {
    const el = root.current!;
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { rootMargin: "60px" });
    io.observe(el);
    if (reduce) return () => io.disconnect();
    let ticks = 0;
    const id = setInterval(() => {
      if (!visible.current) return;
      ticks += 1;
      setSeconds((s) => s + 1);
      if (ticks % 4 === 0) setLine((l) => (l + 1) % LINES.length);
    }, 1000);
    return () => {
      io.disconnect();
      clearInterval(id);
    };
  }, [reduce]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    setDragging(false);
    const rootRect = root.current!.getBoundingClientRect();
    const pipRect = pip.current!.getBoundingClientRect();
    // include a bit of fling direction so a quick toss lands where it's thrown
    const cx = pipRect.left + pipRect.width / 2 + info.velocity.x * 0.08 - rootRect.left;
    const cy = pipRect.top + pipRect.height / 2 + info.velocity.y * 0.08 - rootRect.top;
    const c: Corner = `${cy < rootRect.height / 2 ? "t" : "b"}${cx < rootRect.width / 2 ? "l" : "r"}` as Corner;
    corner.current = c;
    const o = offsetFor(c);
    const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 420, damping: 30 };
    animate(x, o.x, spring);
    animate(y, o.y, spring);
  };

  const current = LINES[line];
  const speaking: Speaker = current.who;
  const timer = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className={cn("flex size-full justify-center select-none", className)}>
    {/* stage: the PiP's drag area, hugging the call window so every corner stays attached to it */}
    <div ref={root} className="relative h-full w-[min(100%,540px)]">
      {/* ================= main tile ================= */}
      <div
        className={cn(
          "@container absolute top-[2%] right-[5%] bottom-[10%] left-[5%] overflow-hidden rounded-[18px] bg-neutral-200 shadow-card ring-1 transition-shadow duration-500",
          speaking === "tyler" && !reduce ? "ring-emerald-400/90 shadow-[0_0_0_3px_rgb(52_211_153_/_0.35),var(--shadow-card)]" : "ring-black/[0.06]",
        )}
      >
        <ClientPortrait />

        {/* header */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/35 to-transparent px-3 pt-2.5 pb-6 text-white">
          <span className="text-[12px] font-semibold drop-shadow">Strategy call</span>
          <span className="flex items-center gap-2 text-[11px] font-medium tabular-nums">
            <span className="flex items-center gap-1 rounded-full bg-black/35 px-1.5 py-0.5 backdrop-blur">
              <span className={cn("size-1.5 rounded-full bg-red-500", !reduce && "animate-[rec-blink_1.2s_steps(1)_infinite]")} />
              REC
            </span>
            {timer}
          </span>
        </div>

        {/* name tag + waveform */}
        <span className="absolute bottom-[58px] left-3 flex items-center gap-1.5 rounded-full bg-black/40 py-1 pr-2.5 pl-1.5 text-[11px] font-medium text-white backdrop-blur">
          <Waveform active={speaking === "tyler" && !reduce} color="#34d399" />
          Tyler Durden · Client
        </span>

        {/* caption */}
        <div className="absolute inset-x-3 top-10 flex justify-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={line}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              className="hidden max-w-[85%] rounded-[10px] bg-black/55 px-2.5 py-1.5 text-center text-[11.5px] leading-snug text-white backdrop-blur @sm:block"
            >
              <span className="font-semibold">{current.who === "tyler" ? "Tyler Durden" : site.persona}: </span>
              {current.text}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* controls */}
        <div className="absolute inset-x-0 bottom-3 flex justify-start gap-1 pl-3 @xs:gap-1.5 @md:justify-center @md:gap-2 @md:pl-0">
          <CallButton label={micOn ? "Mute microphone" : "Unmute microphone"} onClick={() => setMicOn((m) => !m)} off={!micOn}>
            {micOn ? <Mic /> : <MicOff />}
          </CallButton>
          <CallButton label={camOn ? "Turn camera off" : "Turn camera on"} onClick={() => setCamOn((c) => !c)} off={!camOn}>
            {camOn ? <Video /> : <VideoOff />}
          </CallButton>
          <CallButton label="End call (demo)" danger onClick={() => setLine(0)}>
            <PhoneOff />
          </CallButton>
        </div>
      </div>

      {/* ================= draggable self-view ================= */}
      <motion.div
        ref={pip}
        drag
        dragConstraints={root}
        dragElastic={0.12}
        dragMomentum={false}
        onDragStart={() => setDragging(true)}
        onDragEnd={onDragEnd}
        whileDrag={{ scale: 1.06 }}
        style={{ x, y, right: MARGIN, bottom: MARGIN }}
        aria-label={`${site.persona}'s camera (drag to move)`}
        data-cursor="Drag"
        className={cn(
          "group/pip absolute z-10 aspect-[6/5] w-[clamp(80px,24%,132px)] touch-none overflow-hidden rounded-[14px] bg-white shadow-[0_12px_30px_-10px_rgb(0_0_0_/_0.4)] ring-1 ring-black/10",
          dragging ? "cursor-grabbing" : "cursor-grab",
        )}
      >
        <div className={cn("absolute inset-0 rounded-[14px] ring-[3px] ring-inset transition-colors duration-300", speaking === "sri" && !reduce ? "ring-brand-2" : "ring-transparent")} />
        {camOn ? (
          <SelfPortrait />
        ) : (
          <div className="grid size-full place-items-center bg-neutral-800">
            <span className="grid size-10 place-items-center rounded-full bg-brand text-[15px] font-semibold text-white">{site.persona[0]}</span>
          </div>
        )}
        <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full bg-black/45 py-0.5 pr-1.5 pl-1 text-[9.5px] font-medium text-white backdrop-blur">
          {micOn ? <Waveform active={speaking === "sri" && !reduce} color="#a78bfa" small /> : <MicOff className="size-2.5" />}
          {site.persona} (you)
        </span>
        <GripHorizontal className="absolute top-1 left-1/2 size-3.5 -translate-x-1/2 text-neutral-400 opacity-0 transition-opacity group-hover/pip:opacity-100" />
      </motion.div>
    </div>
    </div>
  );
}

/* ================= parts ================= */

function CallButton({
  children,
  label,
  onClick,
  off,
  danger,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  off?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={off !== undefined ? off : undefined}
      onClick={onClick}
      className={cn(
        "grid size-7 place-items-center rounded-full backdrop-blur-md transition-colors duration-200 @xs:size-8 @md:size-9 [&_svg]:size-3.5 @xs:[&_svg]:size-4",
        danger ? "bg-[#ff3b5c] text-white shadow-[0_6px_14px_-4px_rgb(255_59_92_/_0.7)]" : off ? "bg-white text-neutral-900" : "bg-white/25 text-white ring-1 ring-white/30",
      )}
    >
      {children}
    </button>
  );
}

/** Four bars that bounce while the person is speaking. */
function Waveform({ active, color, small }: { active: boolean; color: string; small?: boolean }) {
  return (
    <span className={cn("flex items-center gap-[2px]", small ? "h-2.5" : "h-3")} aria-hidden>
      {[0.55, 1, 0.7, 0.9].map((h, i) => (
        <span
          key={i}
          className={cn("w-[2px] rounded-full", active && "animate-[wave_0.9s_ease-in-out_infinite]")}
          style={{
            height: active ? `${h * 100}%` : "25%",
            background: active ? color : "rgb(255 255 255 / 0.6)",
            animationDelay: `${i * 0.12}s`,
            transition: "height 200ms",
          }}
        />
      ))}
    </span>
  );
}

/**
 * [ILLUSTRATION: client portrait, friendly person with headphones and glasses]
 * Stylised SVG stand-in. Replace with supplied artwork via next/image when available.
 */
function ClientPortrait() {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <linearGradient id="vc-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6f1ea" />
          <stop offset="1" stopColor="#e3dbcf" />
        </linearGradient>
        <linearGradient id="vc-shirt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f07f72" />
          <stop offset="1" stopColor="#d9604f" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#vc-wall)" />
      {/* shelf + plant */}
      <rect x="292" y="70" width="90" height="5" rx="2" fill="#cdbfae" />
      <rect x="318" y="44" width="16" height="26" rx="3" fill="#c9a27a" />
      <path d="M326 44c-10-12-4-24 0-26 4 2 10 14 0 26z" fill="#7fae7a" />
      <rect x="342" y="52" width="22" height="18" rx="2" fill="#9fb4c9" />
      {/* lamp glow */}
      <circle cx="40" cy="60" r="70" fill="#fff6dd" opacity="0.7" />

      {/* body */}
      <path d="M96 300c6-62 50-92 104-92s98 30 104 92z" fill="url(#vc-shirt)" />
      <path d="M176 212l24 26 24-26" fill="none" stroke="#c4513f" strokeWidth="3" />
      {/* neck */}
      <path d="M182 186h36v30c-6 8-30 8-36 0z" fill="#e2a782" />
      {/* head */}
      <ellipse cx="200" cy="138" rx="50" ry="58" fill="#f0bd98" />
      <ellipse cx="150" cy="142" rx="8" ry="12" fill="#e6a985" />
      <ellipse cx="250" cy="142" rx="8" ry="12" fill="#e6a985" />
      {/* beard */}
      <path d="M152 140c0 40 22 62 48 62s48-22 48-62c-6 18-20 30-48 30s-42-12-48-30z" fill="#5a3b2a" />
      <path d="M182 168c10 7 26 7 36 0" fill="none" stroke="#3e271b" strokeWidth="3" strokeLinecap="round" />
      <path d="M186 176c8 4 20 4 28 0" fill="#fff" />
      {/* hair */}
      <path d="M148 120c-6-44 22-70 54-70 36 0 60 26 50 66-10-18-30-28-52-26-20 2-34 10-52 30z" fill="#4a2f22" />
      <circle cx="160" cy="88" r="14" fill="#4a2f22" />
      <circle cx="186" cy="70" r="16" fill="#4a2f22" />
      <circle cx="216" cy="68" r="16" fill="#4a2f22" />
      <circle cx="240" cy="84" r="14" fill="#4a2f22" />
      {/* glasses */}
      <g fill="none" stroke="#3b2a20" strokeWidth="4">
        <circle cx="180" cy="138" r="15" />
        <circle cx="222" cy="138" r="15" />
        <path d="M195 136c4-3 8-3 12 0" />
      </g>
      <circle cx="182" cy="139" r="3.2" fill="#2b1d16" />
      <circle cx="220" cy="139" r="3.2" fill="#2b1d16" />
      {/* headphones */}
      <path d="M142 132c0-52 26-82 58-82s58 30 58 82" fill="none" stroke="#2f2f35" strokeWidth="8" strokeLinecap="round" />
      <rect x="134" y="122" width="18" height="36" rx="8" fill="#2f2f35" />
      <rect x="248" y="122" width="18" height="36" rx="8" fill="#2f2f35" />
      <path d="M144 158c0 22 14 34 34 36" fill="none" stroke="#2f2f35" strokeWidth="3" strokeLinecap="round" />
      <circle cx="180" cy="194" r="4" fill="#2f2f35" />
    </svg>
  );
}

/**
 * Sri's self-view: the brand line-art avatar (unchanged, it is the identity) placed in a lit room
 * drawn in the same flat style as the client's tile (wall light, shelf, plant, a violet screen
 * glow), framed head-and-shoulders like him, so the two read as the same call.
 */
function SelfPortrait() {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <linearGradient id="vc-self-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef0f7" />
          <stop offset="1" stopColor="#dcdfeb" />
        </linearGradient>
        <radialGradient id="vc-self-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#7a3cff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#7a3cff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill="url(#vc-self-wall)" />
      {/* window light */}
      <rect x="18" y="26" width="92" height="120" rx="6" fill="#ffffff" opacity="0.75" />
      <path d="M64 26v120M18 86h92" stroke="#dcdfeb" strokeWidth="4" />
      {/* screen glow from the desk */}
      <circle cx="330" cy="250" r="120" fill="url(#vc-self-glow)" />
      {/* shelf: books + plant */}
      <rect x="282" y="78" width="100" height="5" rx="2" fill="#c3c7d6" />
      <rect x="292" y="48" width="10" height="30" rx="2" fill="#5b14ff" opacity="0.85" />
      <rect x="304" y="54" width="9" height="24" rx="2" fill="#18181b" opacity="0.8" />
      <rect x="315" y="50" width="8" height="28" rx="2" fill="#9aa3bd" />
      <rect x="346" y="58" width="16" height="20" rx="3" fill="#c9a27a" />
      <path d="M354 58c-10-12-4-24 0-26 4 2 10 14 0 26z" fill="#7fae7a" />
      {/* the brand avatar, scaled up into the frame (its own white backdrop left out) */}
      <g transform="translate(33.6 -12) scale(5.2)">
        <path d="M12 64c1.5-12 9-19 20-19s18.5 7 20 19z" fill="#111" />
        <path d="M27 45h10l-2.5 8h-5z" fill="#fff" />
        <path d="M30 53l2 6 2-6" stroke="#fff" strokeWidth="1.5" fill="none" />
        <circle cx="32" cy="28" r="11.5" fill="#fff" stroke="#111" strokeWidth="2.4" />
        <path d="M19.5 27c-.5-11 6-16.5 13.5-16.5 8.5 0 13 6.5 12.5 13-4.5-3.5-10-4.5-15-3.2-4.5 1.2-7.5 3.6-11 6.7z" fill="#111" />
        <rect x="23.5" y="26" width="7.5" height="4.6" rx="1.6" fill="#111" />
        <rect x="33" y="26" width="7.5" height="4.6" rx="1.6" fill="#111" />
        <path d="M31 28h2" stroke="#111" strokeWidth="1.5" />
        <path d="M28.5 35.2c2.3 1.6 4.7 1.6 7 0" stroke="#111" strokeWidth="1.7" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}
