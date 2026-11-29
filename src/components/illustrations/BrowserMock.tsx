"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type AnimationPlaybackControls,
} from "motion/react";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/cta/WhatsAppButton";
import { ScaleToFit } from "./ScaleToFit";

/**
 * BrowserMock: illustration for Services card 1, "Web and App Design & Development".
 *
 * A macOS browser window (traffic lights, two tabs) showing a miniature of this very site:
 * mountain hero with the violet marker, CTAs,
 * three skeleton cards, and the Process grid. A recursive flex.
 *
 * Hover (fine pointer): the window tilts in 3D toward the cursor and the inner page scrolls
 * itself to reveal more; on leave it scrolls back. Touch devices: a slow auto-scroll loop
 * while visible. The window's bottom fades into the card. Reduced motion: static.
 *
 * Authored on a fixed 600×420 canvas and scaled by ScaleToFit.
 */

const W = 600;
const H = 420;
const SCROLL = 330; // px the inner page travels on hover
const TILT = 7; // max degrees

export function BrowserMock({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const scrollAnim = useRef<AnimationPlaybackControls | null>(null);

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const tiltSpring = { stiffness: 140, damping: 18, mass: 0.7 };
  const rotateX = useSpring(rx, tiltSpring);
  const rotateY = useSpring(ry, tiltSpring);
  const pageY = useMotionValue(0);

  const scrollTo = (to: number, duration: number) => {
    scrollAnim.current?.stop();
    scrollAnim.current = animate(pageY, to, { duration, ease: [0.65, 0, 0.35, 1] });
  };

  // Touch devices: no hover, so loop the scroll while visible
  useEffect(() => {
    if (reduce || !window.matchMedia("(hover: none)").matches) return;
    const el = root.current!;
    let loop: AnimationPlaybackControls | null = null;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !loop) {
        loop = animate(pageY, [0, 0, -SCROLL, -SCROLL, 0], {
          duration: 9,
          times: [0, 0.15, 0.5, 0.7, 1],
          ease: "easeInOut",
          repeat: Infinity,
        });
      } else if (!e.isIntersecting && loop) {
        loop.stop();
        loop = null;
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      loop?.stop();
    };
  }, [reduce, pageY]);

  const onEnter = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse") return;
    scrollTo(-SCROLL, 2.6);
  };
  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !root.current) return;
    const r = root.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * TILT * 2);
    rx.set(-py * TILT * 2);
  };
  const onLeave = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse") return;
    rx.set(0);
    ry.set(0);
    scrollTo(0, 1.4);
  };

  return (
    <div
      ref={root}
      onPointerEnter={onEnter}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn("size-full", className)}
    >
      <ScaleToFit width={W} height={H} max={1.15}>
        <div
          role="img"
          aria-label={`A browser window showing a miniature of ${site.name}'s own website: hero, cards and process section.`}
          className="relative size-full [perspective:1400px]"
          style={{
            WebkitMaskImage: "linear-gradient(to bottom, black 70%, transparent 100%)",
            maskImage: "linear-gradient(to bottom, black 70%, transparent 100%)",
          }}
        >
          <motion.div
            aria-hidden
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="absolute top-3 left-1/2 h-[470px] w-[560px] -translate-x-1/2 overflow-hidden rounded-[14px] bg-white shadow-[0_1px_2px_rgb(0_0_0_/_0.06),0_24px_60px_-24px_rgb(15_23_42_/_0.35)] ring-1 ring-black/[0.06]"
          >
            <BrowserChrome />
            <div className="relative h-[calc(100%-38px)] overflow-hidden">
              <motion.div style={{ y: pageY }} className="will-change-transform">
                <MiniSite />
              </motion.div>
            </div>
          </motion.div>
        </div>
      </ScaleToFit>
    </div>
  );
}

/* ================= browser chrome ================= */

function BrowserChrome() {
  return (
    <div className="flex h-[38px] items-end gap-2 border-b border-neutral-200/80 bg-[#f6f6f7] px-3">
      <div className="mb-[13px] flex gap-[6px]">
        <i className="size-[11px] rounded-full bg-[#ff5f57] ring-1 ring-black/10" />
        <i className="size-[11px] rounded-full bg-[#febc2e] ring-1 ring-black/10" />
        <i className="size-[11px] rounded-full bg-[#28c840] ring-1 ring-black/10" />
      </div>
      <div className="ml-2 flex items-end gap-1">
        <span className="flex h-[29px] w-[190px] items-center gap-1.5 rounded-t-[9px] border border-b-0 border-neutral-200/80 bg-white px-2.5 text-[10.5px] font-medium text-neutral-800">
          <span className="grid size-[13px] place-items-center rounded-[3px] bg-ink text-[8px] font-bold text-white">
            {site.name[0]}
          </span>
          <span className="truncate">
            {site.name} — Crafting high-performance sites
          </span>
        </span>
        <span className="mb-[3px] flex h-[24px] w-[120px] items-center gap-1.5 rounded-[7px] px-2.5 text-[10.5px] text-neutral-500">
          <svg width="7" height="10" viewBox="0 0 38 57" aria-hidden>
            <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1abcfe" />
            <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0acf83" />
            <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19z" fill="#ff7262" />
            <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#f24e1e" />
            <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#a259ff" />
          </svg>
          Home — Figma
        </span>
      </div>
    </div>
  );
}

/* ================= the miniature site ================= */

const miniDotsY = {
  background: "radial-gradient(circle, #b4b4bb 0.6px, transparent 0.8px) center top / 1px 4px repeat-y",
};
const miniDotsX = {
  background: "radial-gradient(circle, #b4b4bb 0.6px, transparent 0.8px) left center / 4px 1px repeat-x",
};

function MiniSite() {
  return (
    <div className="relative mx-[18px] pb-10">
      {/* dotted frame guides */}
      <span className="absolute inset-y-0 -left-px w-px" style={miniDotsY} />
      <span className="absolute inset-y-0 -right-px w-px" style={miniDotsY} />

      {/* ---- hero ---- */}
      <section className="relative px-4 pt-3 pb-9">
        <div
          className="absolute inset-x-0 top-0 h-[190px] overflow-hidden"
          style={{
            WebkitMaskImage: "linear-gradient(to bottom, black 30%, rgb(0 0 0 / .5) 62%, transparent)",
            maskImage: "linear-gradient(to bottom, black 30%, rgb(0 0 0 / .5) 62%, transparent)",
          }}
        >
          <Image src="/mountain.png" alt="" fill sizes="560px" className="object-cover object-[center_42%] saturate-[0.85]" />
          <div className="absolute inset-0 bg-gradient-to-b from-white/5 via-white/20 to-white/60" />
        </div>

        {/* Figma-style file title (the site has no navbar) */}
        <div className="relative flex">
          <span className="flex items-center gap-1.5 rounded-[6px] bg-white/90 py-[4px] pr-2 pl-[4px] text-[8px] shadow-[0_4px_10px_-6px_rgb(15_23_42_/_0.4)] ring-1 ring-black/5">
            <span className="grid size-[14px] place-items-center rounded-[4px] bg-[#1e1e1e]">
              <svg width="4" height="6" viewBox="0 0 38 57" aria-hidden>
                <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1abcfe" />
                <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0acf83" />
                <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19z" fill="#ff7262" />
                <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#f24e1e" />
                <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#a259ff" />
              </svg>
            </span>
            <span className="font-semibold text-ink">{site.name}</span>
            <span className="text-subtle">/</span>
            <span className="text-ink-2">Portfolio</span>
          </span>
        </div>

        {/* copy */}
        <div className="relative mt-[46px] text-center">
          <p className="text-[22px] leading-[1.15] font-semibold tracking-[-0.045em] text-heading">
            Design-led websites that
            <br />
            <span className="bg-brand px-[2px] text-white">earn trust</span> in the first scroll
          </p>
          <p className="mx-auto mt-3.5 w-[300px] text-[10px] leading-[1.45] font-medium text-ink">
            Designed and built by one person. No handoffs. No surprises.
          </p>
          <div className="mt-3.5 flex justify-center gap-2 text-[9px] font-medium">
            <span className="flex items-center gap-1 rounded-full bg-green-500 px-2.5 py-[5px] text-white">
              <span className="[&_svg]:size-[10px]">
                <WhatsAppIcon />
              </span>
              Chat on WhatsApp
            </span>
            <span className="flex items-center rounded-full border border-neutral-300 bg-white px-2.5 py-[5px] text-ink">
              Explore services
            </span>
          </div>
        </div>
      </section>

      {/* dotted divider */}
      <div className="relative h-px">
        <span className="absolute inset-x-0 top-0 h-px" style={miniDotsX} />
      </div>

      {/* ---- three skeleton cards ---- */}
      <div className="grid grid-cols-3 gap-2.5 px-4 pt-7">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-[8px] border border-neutral-200 bg-white p-2.5 shadow-[0_2px_6px_-3px_rgb(0_0_0_/_0.12)]">
            <i className="block h-[6px] w-3/4 rounded-full bg-neutral-200" />
            <i className="mt-1.5 block h-[5px] w-full rounded-full bg-neutral-100" />
            <i className="mt-1 block h-[5px] w-2/3 rounded-full bg-neutral-100" />
            <div className="mt-3 flex gap-1.5">
              <i className="block h-[12px] w-[42px] rounded-[4px] bg-gradient-to-b from-brand-2 to-brand-600 shadow-[0_0_0_1px_var(--color-brand-ring)]" />
              <i className="block h-[12px] w-[30px] rounded-[4px] border border-neutral-200" />
            </div>
          </div>
        ))}
      </div>

      {/* ---- mini process ---- */}
      <div className="relative mt-8">
        <span className="absolute inset-x-0 top-0 h-px" style={miniDotsX} />
        <div className="px-4 pt-6 pb-4">
          <p className="text-[14px] font-semibold tracking-[-0.03em] text-heading">From first call to launch</p>
          <p className="mt-1 text-[8px] text-muted">Four stages, and a live preview link you can open any day.</p>
        </div>
        <div className="grid grid-cols-2">
          {["Designing", "Development", "Microinteractions", "Communication"].map((label, i) => (
            <div key={label} className="relative">
              <span className="absolute inset-x-0 top-0 h-px" style={miniDotsX} />
              {i % 2 === 0 && <span className="absolute inset-y-0 right-0 w-px" style={miniDotsY} />}
              <div className="h-[70px] bg-checker p-2.5">
                <div className="size-full rounded-[6px] bg-white shadow-[0_2px_6px_-3px_rgb(0_0_0_/_0.15)]" />
              </div>
              <div className="flex items-center gap-1.5 border-t border-neutral-100 px-2.5 py-2.5">
                <span className="grid size-[16px] place-items-center rounded-[4px] bg-white font-mono text-[7px] font-medium text-ink ring-1 ring-line">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[9px] font-semibold text-heading">{label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
