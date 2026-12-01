"use client";

import { useRef } from "react";
import { Hash, MessageCircle, MousePointer2, PenTool, Square, Type } from "lucide-react";
import { site } from "@/lib/site";
import { gsap, useGSAP, prefersReducedMotion, playWhenVisible } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { ScaleToFit } from "./ScaleToFit";
import { MultiplayerCursor } from "./parts/MultiplayerCursor";

/**
 * FigmaCanvas: illustration for Process step 1, "Designing".
 *
 * A faux Figma file. Sri's cursor glides in on a curve, clicks the "Pricing" frame
 * (selection box, handles and size badge pop in, layer highlights), drags the corner handle,
 * overshoots and snaps to the "About" frame's bottom edge (red smart guide), then deselects
 * and the frame eases back. Meanwhile a client cursor ("Tyler Durden") idles over the Home frame,
 * and a device window shows an AirPods battery UI whose bars charge in a loop.
 *
 * Authored on a fixed 660×470 canvas (scaled by ScaleToFit). Loops pause off-screen.
 * Reduced motion: renders the "selected and snapped" end state, with no movement.
 */

const W = 660;
const H = 470;

// Brand + Figma UI colours
const SRI = "#5b14ff";
const TYLER = "#14ae5c";
const FIGMA_BLUE = "#0d99ff";
const FIGMA_RED = "#f24822";

// Frame "Pricing" geometry: start → overshoot → snapped (snaps to the About frame's bottom)
const B_START = { w: 128, h: 118 };
const B_OVER = { w: 144, h: 172 };
const B_SNAP = { w: 140, h: 164 };

// Key cursor positions, in root coordinates (window is offset 10px down; canvas starts 132px in)
const P = {
  start: { x: 560, y: 444 },
  frameB: { x: 342, y: 113 },
  handle: { x: 406, y: 172 },
  over: { x: 422, y: 226 },
  snap: { x: 418, y: 218 },
  empty: { x: 300, y: 392 },
};

const PAGES = ["Blog", "Home", "About", "Contact", "Services", "Pitch Deck", "Animations"];
const BATTERY = [
  { label: "Left", value: 82 },
  { label: "Right", value: 76 },
  { label: "Case", value: 54 },
];

export function FigmaCanvas({ className }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const sri = useRef<HTMLDivElement>(null);
  const tyler = useRef<HTMLDivElement>(null);
  const frameB = useRef<HTMLDivElement>(null);
  const badge = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const arrow = sri.current!.querySelector("[data-cursor-arrow]");
      const ripple = sri.current!.querySelector("[data-cursor-ripple]");
      const handles = q("[data-handle]");
      const sel = q("[data-sel]");
      const guide = q("[data-guide]");
      const labelB = q("[data-label-b]");
      const layerB = q("[data-layer-b]");
      const island = q("[data-island]");
      const islandContent = q("[data-island-content]");
      const bars = q("[data-bar]");
      const pcts = q("[data-pct]") as HTMLElement[];

      const setBadge = () => {
        const w = Math.round(gsap.getProperty(frameB.current, "width") as number);
        const h = Math.round(gsap.getProperty(frameB.current, "height") as number);
        if (badge.current) badge.current.textContent = `${w} × ${h}`;
      };

      gsap.set(handles, { xPercent: -50, yPercent: -50 });

      // ---------- Reduced motion: static end state ----------
      if (prefersReducedMotion()) {
        gsap.set(frameB.current, { width: B_SNAP.w, height: B_SNAP.h });
        gsap.set([sel, badge.current, islandContent], { autoAlpha: 1 });
        gsap.set(handles, { scale: 1 });
        gsap.set(labelB, { color: FIGMA_BLUE });
        gsap.set(layerB, { backgroundColor: "#e5f4ff", color: FIGMA_BLUE });
        gsap.set(sri.current, P.snap);
        gsap.set(tyler.current, { x: 205, y: 258 });
        gsap.set(island, { width: 128, height: 26 });
        gsap.set(bars, { scaleX: (i: number) => BATTERY[i].value / 100 });
        pcts.forEach((el, i) => (el.textContent = `${BATTERY[i].value}%`));
        setBadge();
        return;
      }

      gsap.set(handles, { scale: 0 });
      gsap.set(sri.current, P.start);
      gsap.set(tyler.current, { x: 205, y: 258 });

      /** Cursor click: arrow squish + ripple. */
      const press = () => {
        const t = gsap.timeline();
        t.to(arrow, { scale: 0.82, duration: 0.1, ease: "power1.out" }).to(arrow, {
          scale: 1,
          duration: 0.25,
          ease: "back.out(3)",
        });
        t.fromTo(ripple, { scale: 0.2, autoAlpha: 0.9 }, { scale: 1.2, autoAlpha: 0, duration: 0.5, ease: "power2.out" }, 0);
        return t;
      };

      // ---------- Main design loop ----------
      const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.5, defaults: { ease: "power2.inOut" } });

      tl.to(sri.current, {
        duration: 1.2,
        motionPath: { path: [P.start, { x: 470, y: 300 }, P.frameB], curviness: 1.4 },
      });

      // click → select
      tl.add(press()).addLabel("select", "<0.08");
      tl.to(sel, { autoAlpha: 1, duration: 0.15 }, "select")
        .to(handles, { scale: 1, duration: 0.35, stagger: 0.04, ease: "back.out(3)" }, "select")
        .fromTo(badge.current, { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power3.out" }, "select+=0.05")
        .to(labelB, { color: FIGMA_BLUE, duration: 0.15 }, "select")
        .to(layerB, { backgroundColor: "#e5f4ff", color: FIGMA_BLUE, duration: 0.15 }, "select");

      // grab the corner handle
      tl.to(sri.current, { ...P.handle, duration: 0.6 }, "+=0.35");
      tl.to(arrow, { scale: 0.82, duration: 0.1, ease: "power1.out" }).addLabel("drag");

      // drag past the target…
      tl.to(sri.current, { ...P.over, duration: 0.9 }, "drag")
        .to(frameB.current, { width: B_OVER.w, height: B_OVER.h, duration: 0.9, onUpdate: setBadge }, "drag")
        .to(guide, { autoAlpha: 1, duration: 0.12 }, "drag+=0.62");

      // …and snap back onto the smart guide with a little spring
      tl.addLabel("snap")
        .to(sri.current, { ...P.snap, duration: 0.4, ease: "back.out(2.5)" }, "snap")
        .to(frameB.current, { width: B_SNAP.w, height: B_SNAP.h, duration: 0.4, ease: "back.out(2.5)", onUpdate: setBadge }, "snap")
        .to(arrow, { scale: 1, duration: 0.25, ease: "back.out(3)" }, "snap+=0.25")
        .to(guide, { autoAlpha: 0, duration: 0.3 }, "+=0.45");

      // click empty canvas → deselect, frame eases back, cursor heads home
      tl.to(sri.current, { duration: 0.9, motionPath: { path: [P.snap, { x: 360, y: 320 }, P.empty], curviness: 1.2 } }, "+=0.5");
      tl.add(press()).addLabel("deselect", "<0.08");
      tl.to([sel, badge.current], { autoAlpha: 0, duration: 0.2 }, "deselect")
        .to(handles, { scale: 0, duration: 0.2, ease: "power2.in" }, "deselect")
        .to(labelB, { color: "#8a8a8f", duration: 0.2 }, "deselect")
        .to(layerB, { backgroundColor: "rgba(0,0,0,0)", color: "#52525b", duration: 0.2 }, "deselect")
        .to(frameB.current, { width: B_START.w, height: B_START.h, duration: 0.8, ease: "power3.inOut", onUpdate: setBadge }, "deselect+=0.3")
        .to(sri.current, { ...P.start, duration: 1.1 }, "deselect+=0.4");

      // ---------- Client cursor idling over the Home frame ----------
      const tylerTl = gsap.timeline({ paused: true, repeat: -1, yoyo: true, defaults: { ease: "sine.inOut" } });
      tylerTl.to(tyler.current, {
        duration: 5,
        motionPath: { path: [{ x: 205, y: 258 }, { x: 236, y: 300 }, { x: 196, y: 334 }, { x: 222, y: 276 }], curviness: 1.5 },
      });

      // ---------- Device: AirPods battery UI ----------
      // Percent labels are read straight off each bar's scaleX, so number and bar can never drift.
      const renderPct = () =>
        pcts.forEach((el, i) => (el.textContent = `${Math.round((gsap.getProperty(bars[i], "scaleX") as number) * 100)}%`));
      const deviceTl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1, onUpdate: renderPct });
      deviceTl
        .to(island, { width: 128, height: 26, duration: 0.6, ease: "back.out(1.8)" }, 0.4)
        .to(islandContent, { autoAlpha: 1, duration: 0.25 }, "-=0.25")
        .fromTo(
          bars,
          { scaleX: 0 },
          { scaleX: (i: number) => BATTERY[i].value / 100, duration: 1.3, stagger: 0.15, ease: "power3.out" },
          "-=0.1",
        )
        .to(islandContent, { autoAlpha: 0, duration: 0.2 }, "+=3")
        .to(island, { width: 56, height: 18, duration: 0.45, ease: "power3.inOut" }, "<0.1")
        .to(bars, { scaleX: 0, duration: 0.6, stagger: 0.05, ease: "power2.in" }, "<");

      return playWhenVisible(root.current!, [tl, tylerTl, deviceTl]);
    },
    { scope: root },
  );

  return (
    <ScaleToFit width={W} height={H} className={className}>
      <div
        ref={root}
        role="img"
        aria-label={`Animated Figma file: ${site.persona}'s cursor selects the Pricing frame, resizes it and snaps it into alignment while a client watches. A phone preview shows AirPods battery levels charging.`}
        className="relative size-full select-none"
      >
        <div aria-hidden className="contents">
          {/* ================= Figma window ================= */}
          <div className="absolute top-[10px] left-0 flex h-[450px] w-[520px] overflow-hidden rounded-[16px] bg-white shadow-card ring-1 ring-black/[0.04]">
            {/* ---- Left sidebar ---- */}
            <aside className="flex w-[132px] shrink-0 flex-col border-r border-neutral-100 text-[10.5px] text-neutral-600">
              <div className="flex items-center justify-between px-3 pt-3">
                <FigmaLogo />
                <span className="h-[11px] w-[13px] rounded-[3px] border-[1.5px] border-neutral-500" />
              </div>
              <div className="px-3 pt-3">
                <p className="font-semibold text-neutral-900">Portfolio v2.2</p>
                <p className="mt-1 flex items-center gap-1.5 text-neutral-500">
                  Drafts
                  <span className="rounded-full border border-neutral-400 px-1.5 text-[8.5px] leading-[13px] text-neutral-600">Pro</span>
                </p>
              </div>
              <div className="mt-3 flex gap-1 border-y border-neutral-100 px-3 py-1.5">
                <span className="rounded-[5px] bg-neutral-100 px-1.5 py-0.5 font-medium text-neutral-800">File</span>
                <span className="px-1.5 py-0.5">Assets</span>
              </div>
              <div className="px-3 pt-2.5">
                <p className="mb-1.5 flex justify-between font-medium text-neutral-800">
                  Pages <span className="text-neutral-400">+</span>
                </p>
                <ul className="space-y-[3px]">
                  {PAGES.map((p) => (
                    <li
                      key={p}
                      className={cn(
                        "-mx-1.5 flex items-center gap-1.5 rounded-[5px] px-1.5 py-[3px]",
                        p === "Home" && "bg-neutral-100 font-medium text-neutral-900",
                      )}
                    >
                      <PageIcon />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-3 border-t border-neutral-100 px-3 pt-2.5">
                <p className="mb-1.5 font-medium text-neutral-800">Layers</p>
                <ul className="space-y-[3px]">
                  {["Home", "Pricing", "About"].map((l) => (
                    <li
                      key={l}
                      {...(l === "Pricing" ? { "data-layer-b": "" } : {})}
                      className="-mx-1.5 flex items-center gap-1.5 rounded-[5px] px-1.5 py-[3px] text-neutral-600"
                    >
                      <Hash className="size-[10px]" strokeWidth={2.4} />
                      {l}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            {/* ---- Canvas ---- */}
            <div className="relative flex-1 bg-[#f5f5f5] bg-[radial-gradient(rgb(0_0_0_/_0.06)_0.8px,transparent_0.8px)] bg-[size:12px_12px]">
              {/* multiplayer avatars + share */}
              <div className="absolute top-2 right-2.5 flex items-center gap-1.5">
                <div className="flex -space-x-1.5">
                  <Initial letter="S" color={SRI} />
                  <Initial letter="T" color={TYLER} />
                </div>
                <span className="rounded-[5px] px-2 py-[3px] text-[9px] font-semibold text-white" style={{ background: FIGMA_BLUE }}>
                  Share
                </span>
              </div>

              {/* Frame A: Home (mobile) */}
              <FrameLabel x={16} y={30}>Home</FrameLabel>
              <div className="absolute top-[44px] left-[16px] flex h-[296px] w-[112px] flex-col gap-[7px] rounded-[3px] bg-white p-[7px] shadow-[0_1px_2px_rgb(0_0_0_/_0.06)]">
                <div className="flex items-center justify-between">
                  <span className="size-[7px] rounded-full bg-neutral-200" />
                  <span className="h-[5px] w-8 rounded-full bg-neutral-100" />
                </div>
                <div className="relative flex-1 rounded-[5px] border border-neutral-100 bg-gradient-to-b from-neutral-100 to-neutral-50">
                  <span className="absolute right-[6px] bottom-[6px] h-[10px] w-7 rounded-full border border-neutral-200 bg-white" />
                  <div className="absolute inset-x-0 bottom-[22px] flex justify-center gap-[3px]">
                    <i className="size-[3px] rounded-full bg-neutral-300" />
                    <i className="size-[3px] rounded-full bg-neutral-200" />
                    <i className="size-[3px] rounded-full bg-neutral-200" />
                  </div>
                </div>
                <i className="mx-auto h-[4px] w-14 rounded-full bg-neutral-200" />
                <i className="h-[6px] w-full rounded-full bg-neutral-100" />
                <i className="h-[6px] w-4/5 rounded-full bg-neutral-100" />
                <div className="flex gap-[5px]">
                  <i className="h-[13px] w-11 rounded-full bg-neutral-400/80" />
                  <i className="h-[13px] w-9 rounded-full border border-neutral-200" />
                </div>
              </div>

              {/* Frame B: Pricing (the one that gets selected + resized) */}
              <FrameLabel x={146} y={30} data-label-b="">Pricing</FrameLabel>
              <div
                ref={frameB}
                className="absolute top-[44px] left-[146px] rounded-[3px] bg-white shadow-[0_1px_2px_rgb(0_0_0_/_0.06)]"
                style={{ width: B_START.w, height: B_START.h }}
              >
                <div className="flex size-full flex-col gap-[6px] overflow-hidden p-[7px]">
                  <div className="flex items-center justify-between">
                    <i className="h-[5px] w-10 rounded-full bg-neutral-200" />
                    <span className="flex gap-[3px]">
                      <i className="size-[4px] rounded-full bg-neutral-200" />
                      <i className="size-[4px] rounded-full bg-neutral-200" />
                      <i className="size-[4px] rounded-full bg-neutral-200" />
                    </span>
                  </div>
                  <div className="flex flex-1 gap-[4px]">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className={cn(
                          "flex flex-1 flex-col justify-end gap-[3px] rounded-[4px] border p-[4px]",
                          i === 1 ? "border-[#c9b3ff] bg-[#f6f2ff]" : "border-neutral-100 bg-neutral-50",
                        )}
                      >
                        <i className="h-[3px] w-3/4 rounded-full bg-neutral-200" />
                        <i className="h-[3px] w-1/2 rounded-full bg-neutral-200" />
                        <i className={cn("mt-[2px] h-[7px] w-full rounded-full", i === 1 ? "bg-[#7a3cff]" : "bg-neutral-300")} />
                      </div>
                    ))}
                  </div>
                </div>
                {/* selection overlay */}
                <div data-sel className="pointer-events-none invisible absolute -inset-px border-[1.5px] opacity-0" style={{ borderColor: FIGMA_BLUE }} />
                {[
                  "top-0 left-0",
                  "top-0 left-full",
                  "top-full left-0",
                  "top-full left-full",
                ].map((pos) => (
                  <span
                    key={pos}
                    data-handle
                    className={cn("absolute size-[7px] border-[1.5px] bg-white", pos)}
                    style={{ borderColor: FIGMA_BLUE }}
                  />
                ))}
                <div className="absolute top-full left-1/2 mt-[7px] -translate-x-1/2">
                  <span
                    ref={badge}
                    className="invisible block rounded-[4px] px-1.5 py-[2px] text-[9px] font-semibold whitespace-nowrap text-white tabular-nums opacity-0"
                    style={{ background: FIGMA_BLUE }}
                  >
                    {B_START.w} × {B_START.h}
                  </span>
                </div>
              </div>

              {/* Frame C: About */}
              <FrameLabel x={292} y={30}>About</FrameLabel>
              <div className="absolute top-[44px] left-[292px] flex h-[164px] w-[80px] flex-col gap-[5px] rounded-[3px] bg-white p-[6px] shadow-[0_1px_2px_rgb(0_0_0_/_0.06)]">
                <div className="h-[64px] rounded-[4px] border border-neutral-100 bg-gradient-to-br from-neutral-100 to-white" />
                <i className="h-[5px] w-full rounded-full bg-neutral-200" />
                <i className="h-[4px] w-3/4 rounded-full bg-neutral-100" />
                <i className="h-[4px] w-4/5 rounded-full bg-neutral-100" />
                <div className="mt-auto flex gap-[4px]">
                  <i className="h-[10px] w-8 rounded-full bg-neutral-400/80" />
                  <i className="h-[10px] w-6 rounded-full border border-neutral-200" />
                </div>
              </div>

              {/* smart guide (red) along the About frame's bottom edge */}
              <div data-guide className="invisible absolute top-[208px] left-[146px] h-px w-[226px] opacity-0" style={{ background: FIGMA_RED }}>
                <GuideX className="-left-[3px]" />
                <GuideX className="left-[136px]" />
                <GuideX className="-right-[3px]" />
              </div>

              {/* floating toolbar */}
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-[10px] bg-white p-1 shadow-[0_4px_14px_-4px_rgb(0_0_0_/_0.2),0_0_0_1px_rgb(0_0_0_/_0.05)]">
                <ToolBtn active><MousePointer2 /></ToolBtn>
                <ToolBtn><Hash /></ToolBtn>
                <ToolBtn><Square /></ToolBtn>
                <ToolBtn><PenTool /></ToolBtn>
                <ToolBtn><Type /></ToolBtn>
                <span className="mx-0.5 h-4 w-px bg-neutral-200" />
                <ToolBtn><MessageCircle /></ToolBtn>
              </div>
            </div>
          </div>

          {/* ================= Device window: AirPods battery ================= */}
          <div className="absolute top-[112px] left-[476px] h-[344px] w-[172px] rounded-[38px] border-[1.5px] border-neutral-300 bg-[#f4f4f5] p-[6px] shadow-[0_30px_60px_-24px_rgb(15_23_42_/_0.35),0_8px_20px_-10px_rgb(15_23_42_/_0.2)]">
            {/* side buttons */}
            <span className="absolute top-[78px] -left-[3.5px] h-[18px] w-[3px] rounded-l-[2px] bg-neutral-300" />
            <span className="absolute top-[108px] -left-[3.5px] h-[34px] w-[3px] rounded-l-[2px] bg-neutral-300" />
            <span className="absolute top-[150px] -left-[3.5px] h-[34px] w-[3px] rounded-l-[2px] bg-neutral-300" />
            <span className="absolute top-[118px] -right-[3.5px] h-[48px] w-[3px] rounded-r-[2px] bg-neutral-300" />

            <div className="relative flex size-full flex-col items-center overflow-hidden rounded-[32px] bg-white px-3 pt-[10px]">
              {/* status bar */}
              <div className="flex w-full items-center justify-between px-2 text-[8px] font-semibold text-neutral-800">
                <span>9:41</span>
                <span className="flex items-center gap-[2px]">
                  <i className="h-[4px] w-[2px] rounded-[1px] bg-neutral-800" />
                  <i className="h-[5px] w-[2px] rounded-[1px] bg-neutral-800" />
                  <i className="h-[6px] w-[2px] rounded-[1px] bg-neutral-800" />
                  <i className="ml-[2px] h-[6px] w-[11px] rounded-[2px] border border-neutral-800 p-px">
                    <i className="block h-full w-3/4 rounded-[1px] bg-neutral-800" />
                  </i>
                </span>
              </div>

              {/* dynamic island */}
              <div
                data-island
                className="absolute top-[8px] left-1/2 flex h-[18px] w-[56px] -translate-x-1/2 items-center justify-between overflow-hidden rounded-full bg-black px-[7px]"
              >
                <span data-island-content className="invisible flex w-full items-center justify-between opacity-0">
                  <span className="flex items-center gap-1 text-[7.5px] font-semibold whitespace-nowrap text-white">
                    <AirPodsGlyph className="h-[9px] w-[9px] text-white" />
                    AirPods Pro
                  </span>
                  <span className="h-[7px] w-[15px] rounded-full bg-[#30d158]" />
                </span>
              </div>

              {/* hero: buds + name */}
              <div className="mt-7 grid size-[74px] place-items-center rounded-full bg-gradient-to-b from-neutral-100 to-neutral-50 ring-1 ring-neutral-200/70">
                <AirPodsGlyph className="h-10 w-10 text-neutral-400" detailed />
              </div>
              <p className="mt-2.5 text-[10.5px] font-semibold text-neutral-900">{site.persona}&apos;s AirPods Pro</p>
              <p className="mt-0.5 flex items-center gap-1 text-[8.5px] font-medium text-[#1f9d4a]">
                <span className="size-[5px] rounded-full bg-[#30d158]" /> Connected
              </p>

              {/* battery widget */}
              <div className="mt-3.5 w-full space-y-[7px] rounded-[14px] bg-neutral-100/80 p-2.5">
                {BATTERY.map((b) => (
                  <div key={b.label} className="flex items-center gap-1.5 text-[8px] font-medium text-neutral-600">
                    <span className="w-[22px]">{b.label}</span>
                    <span className="relative h-[6px] flex-1 overflow-hidden rounded-full bg-neutral-200">
                      <span data-bar className="absolute inset-0 origin-left scale-x-0 rounded-full bg-gradient-to-r from-[#34c759] to-[#30d158]" />
                    </span>
                    <span data-pct className="w-[22px] text-right font-semibold text-neutral-800 tabular-nums">
                      0%
                    </span>
                  </div>
                ))}
              </div>

              <span className="absolute bottom-[7px] h-[4px] w-[52px] rounded-full bg-neutral-300" />
            </div>
          </div>

          {/* ================= Cursors (on top of everything) ================= */}
          <MultiplayerCursor ref={tyler} label="Tyler Durden · Client" color={TYLER} />
          <MultiplayerCursor ref={sri} label={site.persona} color={SRI} />
        </div>
      </div>
    </ScaleToFit>
  );
}

/* ---------------- small parts ---------------- */

function FrameLabel({ x, y, children, ...rest }: { x: number; y: number; children: string; [k: `data-${string}`]: string }) {
  return (
    <span
      {...rest}
      className="absolute text-[9px] font-medium text-[#8a8a8f]"
      style={{ left: x, top: y }}
    >
      {children}
    </span>
  );
}

function ToolBtn({ active, children }: { active?: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "grid size-[22px] place-items-center rounded-[6px] text-neutral-600 [&_svg]:size-[12px] [&_svg]:stroke-[2.2]",
        active && "text-white",
      )}
      style={active ? { background: FIGMA_BLUE } : undefined}
    >
      {children}
    </span>
  );
}

function Initial({ letter, color }: { letter: string; color: string }) {
  return (
    <span
      className="grid size-[18px] place-items-center rounded-full text-[8.5px] font-bold text-white ring-[1.5px] ring-[#f5f5f5]"
      style={{ background: color }}
    >
      {letter}
    </span>
  );
}

function GuideX({ className }: { className?: string }) {
  return (
    <span className={cn("absolute -top-[3px] text-[7px] leading-[7px] font-bold", className)} style={{ color: FIGMA_RED }}>
      ×
    </span>
  );
}

function PageIcon() {
  return (
    <svg width="9" height="10" viewBox="0 0 9 10" className="shrink-0 text-neutral-400">
      <path d="M1 1.5A.5.5 0 0 1 1.5 1h4l2.5 2.5v5a.5.5 0 0 1-.5.5h-6a.5.5 0 0 1-.5-.5z" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M2.5 5h4M2.5 7h3" stroke="currentColor" strokeWidth="0.9" />
    </svg>
  );
}

function FigmaLogo() {
  return (
    <svg width="9" height="13" viewBox="0 0 38 57" aria-hidden>
      <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1abcfe" />
      <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0acf83" />
      <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19z" fill="#ff7262" />
      <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#f24e1e" />
      <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#a259ff" />
    </svg>
  );
}

function AirPodsGlyph({ className, detailed }: { className?: string; detailed?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth={detailed ? 1.6 : 3}>
      {/* left bud */}
      <path d="M9 7.5c3.6 0 6 2.4 6 5.6 0 2.4-1.3 4-3 4.9V31a2 2 0 0 1-4 0V18.6c-2.4-.9-4-3-4-5.5C4 9.9 6 7.5 9 7.5z" />
      {/* right bud */}
      <path d="M31 7.5c-3.6 0-6 2.4-6 5.6 0 2.4 1.3 4 3 4.9V31a2 2 0 0 0 4 0V18.6c2.4-.9 4-3 4-5.5 0-3.2-2-5.6-5-5.6z" />
      {detailed && <circle cx="11.5" cy="12.5" r="1.4" fill="currentColor" stroke="none" />}
      {detailed && <circle cx="28.5" cy="12.5" r="1.4" fill="currentColor" stroke="none" />}
    </svg>
  );
}
