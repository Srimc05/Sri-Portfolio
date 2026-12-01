"use client";

import { ArrowDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { buildFocusTimeline } from "@/components/ui/reveal-text";
import { Button } from "@/components/ui/button";
import { Marker } from "@/components/ui/marker";
import { HoverGrid } from "./HoverGrid";
import { WhatsAppButton } from "@/components/cta/WhatsAppButton";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { CloudShader } from "@/components/ui/cloud-shader";
import { onIntroDone } from "@/lib/intro";

/** One line of trust, not a bio: the headline already says what I do. */
const INTRO = "Designed and built by one person. No handoffs. No surprises.";

/**
 * Aceternity's TextGenerateEffect is used unmodified; these caller-side classes only restyle it to
 * the hero's focus line (medium weight, 19/24px, ink colour) instead of its bold black 2xl default.
 */
const INTRO_EFFECT_CLASS =
  "font-medium text-balance [&>div]:mt-0 [&>div>div]:text-[19px] [&>div>div]:leading-[1.45] [&>div>div]:tracking-[-0.015em] md:[&>div>div]:text-[24px] [&_span]:text-ink";

/**
 * The photo is two layers cut from one 1344×756 image: `sky.webp` (the mountain painted out) and
 * `peaks.webp` (the mountain alone, transparent sky). Both sit in the same box, so they line up
 * exactly. The box is sized in container units of the hero, so the highest peak (28.8% down the
 * photo) always lands on `--ridge`, whatever the screen shape; any overflow is cropped at the bottom,
 * where the page fades to white anyway.
 */
const SCENE: React.CSSProperties = {
  position: "absolute",
  left: "50%",
  width: "var(--iw)",
  marginLeft: "calc(var(--iw) / -2)",
  aspectRatio: "1344 / 756",
  top: "calc(var(--ridge) - 0.288 * 0.5625 * var(--iw))",
};

/**
 * Whether this device should run the live cloud shader: a hardware GPU (not SwiftShader, llvmpipe
 * or Microsoft's basic renderer, which draw on the CPU) and no data-saver.
 */
function canRunCloudShader() {
  try {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return false;
    const gl = document.createElement("canvas").getContext("webgl");
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}

/** Live-sky colours, matched to the photo's sky so the peaks sit in it naturally. */
const SKY_TOP = "#7aaccb";
const SKY_BOTTOM = "#cfe5f0";

/** The sky photo starts below the top of tall screens; its top edge melts into the matching colour. */
const SKY_TOP_FADE = "linear-gradient(to bottom, transparent, #000 16%)";

/**
 * Hero: layered depth. Back to front: sky · hover grid · headline · peaks · white fade · buttons.
 *
 * Choreography (GSAP):
 *  0.0s  both photo layers settle from a 1.12 zoom, then breathe slowly (Ken Burns, in sync)
 *  0.2s  H1 focus reveal: a bracket frame glides word to word; then the violet marker wipes
 *  1.2s  buttons fade up from blur
 *  scroll: the sky drifts slowly, the peaks scroll with the page, and the headline sinks *behind*
 *          the ridge like a setting sun
 *  pointer (desktop): sky and peaks shift by different amounts, for a little real depth
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  // The word-by-word intro mounts when the preloader curtain lifts, so it isn't spent unseen.
  const [introDone, setIntroDone] = useState(false);
  // true when CSS already showed the copy (the JS arrived after the curtain lifted): keep it still
  const [staticCopy, setStaticCopy] = useState(false);
  useEffect(() => {
    // the line types in once the headline has mostly come into focus, so the two don't compete
    let t: ReturnType<typeof setTimeout> | undefined;
    const off = onIntroDone(() => {
      t = setTimeout(() => setIntroDone(true), prefersReducedMotion() ? 0 : 800);
    });
    return () => {
      off();
      clearTimeout(t);
    };
  }, []);

  // The cloud shader redraws the whole sky every frame, so it must never compete with loading:
  // it is allowed only after the intro, once the browser is idle, and only on real GPUs (the photo
  // sky stays for software rendering and data-saver). After that it runs only while the hero is on screen.
  const [skyAllowed, setSkyAllowed] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  useEffect(() => {
    let idle: number | undefined;
    let t: ReturnType<typeof setTimeout> | undefined;
    const off = onIntroDone(() => {
      t = setTimeout(() => {
        const go = () => canRunCloudShader() && setSkyAllowed(true);
        if ("requestIdleCallback" in window) idle = window.requestIdleCallback(go, { timeout: 3000 });
        else go();
      }, 3200); // after the headline and sub-line have fully come into focus
    });
    return () => {
      off();
      clearTimeout(t);
      if (idle !== undefined) window.cancelIdleCallback(idle);
    };
  }, []);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const skyLive = skyAllowed && heroVisible;

  useGSAP(
    (_ctx, contextSafe) => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const title = q("[data-hero-title]")[0] as HTMLElement;
      const reveals = q("[data-hero-reveal]");
      const intro = q("[data-bg-intro]");
      const ken = q("[data-bg-ken]");

      // Did the CSS safety net (globals.css, hero-fallback) already show the copy? Then the visitor
      // has been reading it: keep it exactly as it is rather than hiding it to replay the entrance.
      const shownByCss = [title, ...reveals].some((n) =>
        n.getAnimations().some(
          (a) => (a as CSSAnimation).animationName === "hero-fallback" && Number(a.currentTime ?? 0) >= Number(a.effect?.getTiming().delay ?? 0),
        ),
      );
      document.documentElement.classList.add("hero-js"); // GSAP owns the copy from here on
      if (shownByCss) {
        gsap.set([title, ...reveals], { autoAlpha: 1 });
        gsap.set(q("[data-marker]"), { "--marker": 1, color: "#fff" });
        setStaticCopy(true);
      }

      if (prefersReducedMotion()) {
        gsap.set([title, ...reveals], { autoAlpha: 1 });
        gsap.set(intro, { scale: 1 });
        gsap.set(q("[data-marker]"), { "--marker": 1, color: "#fff" });
        return;
      }

      // declared before `play`: onIntroDone calls it synchronously when the intro is skipped
      const cleanups: (() => void)[] = [];

      // Everything below waits for the preloader curtain (immediate when the intro is skipped).
      // contextSafe keeps these late-created tweens inside this useGSAP context for cleanup.
      const play = contextSafe!(() => {
        // ---- Photo: settle + breathe (both layers share the same tweens, so they never drift apart)
        gsap.fromTo(intro, { scale: 1.12 }, { scale: 1, duration: 1.8, ease: "expo.out" });
        gsap.fromTo(ken, { scale: 1 }, { scale: 1.05, duration: 18, ease: "sine.inOut", repeat: -1, yoyo: true });

        // ---- Scroll: depth. The sky lags, the copy lags more than the peaks, so it sets behind them.
        const scrub = { trigger: el, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true };
        gsap.to(q("[data-depth=sky]"), { y: () => el.offsetHeight * 0.3, ease: "none", scrollTrigger: scrub });
        gsap.to(q("[data-depth=copy]"), { y: () => el.offsetHeight * 0.52, ease: "none", scrollTrigger: scrub });
        gsap.to(q("[data-depth=cta]"), { autoAlpha: 0, y: -24, ease: "none", scrollTrigger: { ...scrub, end: "40% top" } });

        // ---- Pointer: a few pixels of parallax between the layers (mouse only)
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
          const layers = [
            { el: q("[data-mouse=sky]"), x: 8, y: 4 },
            { el: q("[data-mouse=peaks]"), x: 20, y: 8 },
          ].map(({ el: target, x, y }) => ({
            x, y,
            toX: gsap.quickTo(target, "x", { duration: 1.2, ease: "power3.out" }),
            toY: gsap.quickTo(target, "y", { duration: 1.2, ease: "power3.out" }),
          }));
          const onMove = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            const nx = e.clientX / window.innerWidth - 0.5;
            const ny = e.clientY / window.innerHeight - 0.5;
            for (const l of layers) {
              l.toX(-nx * l.x * 2);
              l.toY(-ny * l.y * 2);
            }
          };
          window.addEventListener("pointermove", onMove, { passive: true });
          // removed by the context's cleanup below
          cleanups.push(() => window.removeEventListener("pointermove", onMove));
        }

        // ---- Headline: the same "focus" reveal as every other heading, then the marker wipe
        if (!shownByCss) SplitText.create(title, {
          type: "words",
          wordsClass: "focus-word",
          autoSplit: true,
          onSplit(self) {
            gsap.set(title, { autoAlpha: 1 });
            const tl = buildFocusTimeline(title, self.words as HTMLElement[], 0.2);
            tl.play();
            return tl; // returning it lets SplitText sync progress on re-split instead of replaying
          },
        });

        // ---- Buttons
        if (!shownByCss) gsap.fromTo(
          reveals,
          { autoAlpha: 0, y: 16, filter: "blur(8px)" },
          { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.8, stagger: 0.12, delay: 0.6, clearProps: "filter" },
        );

        // Image/fonts can shift layout after first paint; keep trigger positions accurate
        document.fonts?.ready.then(() => ScrollTrigger.refresh());
      });

      const off = onIntroDone(play);
      return () => {
        off();
        cleanups.forEach((fn) => fn());
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-title"
      style={{ containerType: "size" }}
      className="dots-b relative flex h-[100svh] max-h-[1100px] min-h-[600px] flex-col overflow-hidden bg-[#98bbcc] px-4 [--iw:max(106cqw,128cqh)] [--ridge:max(54cqh,400px)] md:px-10 md:[--ridge:max(49cqh,380px)]"
    >
      {/* ---------- back: the sky ---------- */}
      <div aria-hidden data-depth="sky" className="pointer-events-none absolute inset-0">
        <div data-mouse="sky" className="absolute inset-0">
          <div data-bg-intro style={{ ...SCENE, transform: "scale(1.12)" }}>
            <div data-bg-ken className="absolute inset-0 will-change-transform" style={{ WebkitMaskImage: SKY_TOP_FADE, maskImage: SKY_TOP_FADE }}>
              {/* the LCP element: visible from the first paint, pre-zoomed so the settle has no jump */}
              <Image src="/hero/sky.webp" alt="" fill priority sizes="100vw" className="object-cover saturate-[0.9]" />
            </div>
          </div>
          {/* live clouds (Aceternity Cloud Shader) fade in over the photo sky once the page is interactive.
              Overscanned by 24px so the pointer parallax never shows an edge. */}
          {skyLive && (
            <div className="absolute -inset-6">
              {/* drawn at half size and scaled up 2×: a quarter of the pixels, and soft clouds look the same */}
              <div className="absolute top-0 left-0 h-1/2 w-1/2 origin-top-left scale-200">
                <CloudShader className="min-h-0" speed={0.8} count={6} skyTopColor={SKY_TOP} skyBottomColor={SKY_BOTTOM} cloudColor="#fdfcf9" />
              </div>
            </div>
          )}
        </div>
        {/* a breath of white so the sky reads airy, not saturated */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/25 via-white/5 to-transparent" />
      </div>

      <div className="absolute inset-0 z-[1]">
        <HoverGrid cell={76} />
      </div>

      {/* ---------- middle: the copy, in the sky ---------- */}
      <div
        data-depth="copy"
        className="relative z-[2] mx-auto mt-[clamp(84px,13cqh,150px)] flex max-w-[960px] flex-col items-center text-center will-change-transform"
      >
        <h1
          id="hero-title"
          data-hero-title
          className="relative max-w-[12.5em] text-[clamp(2.25rem,5vw,3.6rem)] leading-[1.12] font-semibold tracking-display text-ink"
        >
          Design-led websites that <Marker animate="manual">earn trust</Marker> in the first scroll
        </h1>

        <div className="mt-6 max-w-[640px] md:mt-8">
          {staticCopy ? (
            <p className="text-[19px] leading-[1.45] font-medium tracking-[-0.015em] text-balance text-ink md:text-[24px]">{INTRO}</p>
          ) : introDone ? (
            <TextGenerateEffect words={INTRO} className={INTRO_EFFECT_CLASS} />
          ) : (
            // same text, invisible, holding the exact space until the effect mounts (no layout shift);
            // shown by the CSS safety net if the JS is late
            <p aria-hidden data-hero-fallback className="invisible text-[19px] leading-[1.45] font-medium tracking-[-0.015em] text-balance text-ink md:text-[24px]">
              {INTRO}
            </p>
          )}
        </div>
      </div>

      {/* ---------- front: the peaks (the copy sets behind them on scroll) ---------- */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[3]">
        <div data-mouse="peaks" className="absolute inset-0">
          <div data-bg-intro style={{ ...SCENE, transform: "scale(1.12)" }}>
            <div data-bg-ken className="absolute inset-0 will-change-transform">
              <Image src="/hero/peaks.webp" alt="" fill priority sizes="100vw" className="object-cover saturate-[0.9]" />
            </div>
          </div>
        </div>
        {/* the snowfield melts into the page */}
        <div className="absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-white via-white/80 to-transparent" />
      </div>

      {/* ---------- buttons, on the snow ---------- */}
      {/* the bottom margin always clears the floating toolbar */}
      <div data-depth="cta" className="relative z-[4] mt-auto mb-[clamp(112px,13cqh,150px)] pt-6">
        <div data-hero-reveal className="flex flex-wrap items-center justify-center gap-x-7 gap-y-6">
          {/* Aceternity Stateful Button in its original green pill: spinner -> check -> WhatsApp opens */}
          <WhatsAppButton />
          <Button asChild>
            <a href="#services">
              Explore services
              <ArrowDown aria-hidden data-nudge="down" className="size-4" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
