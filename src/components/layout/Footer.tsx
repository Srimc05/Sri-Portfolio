"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, ArrowUpRight, Check, Copy } from "lucide-react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { site, sectionHref, whatsappUrl } from "@/lib/site";
import { useLenis } from "@/components/providers/SmoothScroll";
import { WhatsAppIcon } from "@/components/cta/WhatsAppButton";

const SOCIAL_LABELS: Record<string, string> = { github: "GitHub", linkedin: "LinkedIn", instagram: "Instagram", x: "X (Twitter)" };

const ICON = "size-[18px] shrink-0";

/** Single-colour brand glyphs (inherit the link colour). */
const SOCIAL_ICONS: Record<string, React.ReactNode> = {
  whatsapp: <WhatsAppIcon className={ICON} />,
  github: (
    <svg viewBox="0 0 24 24" className={ICON} fill="currentColor" aria-hidden>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" className={ICON} fill="currentColor" aria-hidden>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" className={ICON} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.25" />
      <circle cx="17.4" cy="6.6" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  ),
};

/**
 * Each half fades out on its outer side, top and bottom. The inner (fingertip) edge fades by
 * `--seam`, which shrinks to 0 as the hands meet: the two halves are neighbouring pixels of the same
 * fresco, so once together they join without a seam.
 */
const fade = (side: "left" | "right") => {
  const h =
    side === "left"
      ? "linear-gradient(to right, transparent 0%, #000 40%, #000 calc(100% - var(--seam, 0%)), transparent 100%)"
      : // wider on God's side, so the red cloak at the far edge disappears
        "linear-gradient(to left, transparent 0%, transparent 8%, #000 50%, #000 calc(100% - var(--seam, 0%)), transparent 100%)";
  // the top fade hides the last crack fragments; the bottom one, Adam's knee
  const v = "linear-gradient(to bottom, transparent 0%, transparent 8%, #000 36%, #000 72%, transparent 100%)";
  return { WebkitMaskImage: `${h}, ${v}`, maskImage: `${h}, ${v}`, WebkitMaskComposite: "source-in", maskComposite: "intersect" } as React.CSSProperties;
};

/**
 * Footer: the email up top, then Michelangelo's two reaching hands (public domain, from the Sistine
 * Chapel fresco; the plaster was white-balanced away so they sit on the site's white) gliding together;
 * links, socials and time in one slim row.
 */
export function Footer() {
  const pathname = usePathname();
  const lenis = useLenis();
  const [copied, setCopied] = useState(false);
  const time = useLocalTime(site.timeZone);
  const band = useRef<HTMLDivElement>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
    } catch {
      // clipboard blocked (e.g. insecure context): fall back to a mailto
      window.location.href = `mailto:${site.email}`;
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const toTop = () => (lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: "smooth" }));

  // The hands drift together as the band scrolls up the screen.
  useGSAP(
    () => {
      const el = band.current;
      if (!el || prefersReducedMotion()) return;
      const q = gsap.utils.selector(el);
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top bottom", end: "center 62%", scrub: 0.8 },
      });
      tl.fromTo(q("[data-hand=adam]"), { xPercent: -22, "--seam": "10%" }, { xPercent: 0, "--seam": "0%", ease: "none" }, 0)
        .fromTo(q("[data-hand=god]"), { xPercent: 22, "--seam": "10%" }, { xPercent: 0, "--seam": "0%", ease: "none" }, 0);
    },
    { scope: band },
  );

  const socials = [
    ...(whatsappUrl ? [["whatsapp", "WhatsApp", whatsappUrl] as const] : []),
    ...Object.entries(site.socials)
      .filter(([, href]) => href)
      .map(([name, href]) => [name, SOCIAL_LABELS[name] ?? name, href] as const),
  ];

  return (
    <footer className="relative overflow-hidden dots-t bg-white">

      {/* ---------- contact ---------- */}
      <div className="relative px-4 pt-20 text-center sm:px-8 md:px-10 md:pt-28">
        <p className="text-[15px] text-muted md:text-[16px]">Have a project in mind?</p>
        {site.email ? (
          <button
            onClick={copy}
            data-cursor={copied ? "Copied" : "Copy"}
            className="group mx-auto mt-2 flex max-w-full items-center justify-center gap-3 text-[clamp(1.3rem,5.2vw,3.4rem)] leading-tight font-semibold tracking-heading text-ink"
          >
            <span className="truncate bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 ease-out-expo group-hover:bg-[length:100%_2px]">
              {site.email}
            </span>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-card text-ink-2 transition-colors group-hover:bg-ink group-hover:text-white md:size-12">
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            </span>
            <span className="sr-only">{copied ? "Email copied" : "Copy email address"}</span>
          </button>
        ) : whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group mx-auto mt-2 flex w-fit items-center gap-3 text-[clamp(1.3rem,5.2vw,3.4rem)] font-semibold tracking-heading text-ink"
          >
            <span className="pb-1 whitespace-nowrap">Chat on WhatsApp</span>
            <ArrowUpRight className="size-6" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : null}
      </div>

      {/* ---------- the two hands ---------- */}
      <div className="relative mt-4 md:mt-2">
        <div
          ref={band}
          role="img"
          aria-label="Detail of Michelangelo's The Creation of Adam: two hands reaching towards each other, almost touching."
          className="relative h-[clamp(230px,31vw,460px)] overflow-hidden"
        >
          <div data-hand="adam" className="absolute top-0 right-[calc(50%-0.5px)] h-full will-change-transform" style={fade("left")}>
            <Image src="/footer/adam-hand.webp" alt="" width={634} height={380} sizes="(min-width: 1024px) 760px, 90vw" className="h-full w-auto max-w-none select-none" draggable={false} />
          </div>
          <div data-hand="god" className="absolute top-0 left-[calc(50%-0.5px)] h-full will-change-transform" style={fade("right")}>
            <Image src="/footer/god-hand.webp" alt="" width={426} height={380} sizes="(min-width: 1024px) 520px, 60vw" className="h-full w-auto max-w-none select-none" draggable={false} />
          </div>
        </div>
      </div>

      {/* ---------- links ---------- */}
      <div className="relative mx-auto mt-14 flex max-w-[1384px] flex-col gap-8 px-4 sm:px-8 md:mt-16 md:flex-row md:items-end md:justify-between md:px-10">
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {[...site.nav, { label: "Contact", href: "#contact" }].map((l) => (
              <li key={l.label}>
                <a href={sectionHref(l.href, pathname)} className="text-[15px] font-medium text-ink transition-colors hover:text-brand md:text-[16px]">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Elsewhere">
          {socials.map(([key, label, href]) => (
            <li key={key}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[15px] font-medium text-ink transition-colors hover:text-brand md:text-[16px]"
              >
                {SOCIAL_ICONS[key] ?? <ArrowUpRight aria-hidden className="size-4" />}
                {label}
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* ---------- bottom bar ---------- */}
      <div className="relative mx-auto mt-8 flex max-w-[1384px] flex-wrap items-center justify-between gap-3 border-t border-line px-4 pt-6 pb-28 text-[13px] text-muted sm:px-8 md:px-10 md:pb-32">
        <p>
          © {new Date().getFullYear()} {site.name}. Designed &amp; built by {site.name}.
        </p>
        <p className="tabular-nums">
          Local time <span className="font-medium text-ink">{time ?? "--:--"}</span>
        </p>
        <button onClick={toTop} className="inline-flex items-center gap-1.5 font-medium text-ink transition-colors hover:text-brand">
          Back to top <ArrowUp className="size-3.5" />
        </button>
      </div>

      {/* toast */}
      <AnimatePresence>
        {copied && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="fixed bottom-24 left-1/2 z-[120] flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[14px] font-medium text-white shadow-[0_16px_32px_-12px_rgb(0_0_0_/_0.5)]"
          >
            <Check className="size-4 text-emerald-400" /> Email copied
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  );
}

/** "9:41 PM IST": ticks every 15s, client-only to avoid hydration mismatch. */
function useLocalTime(timeZone: string) {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone, timeZoneName: "short" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, [timeZone]);
  return time;
}
