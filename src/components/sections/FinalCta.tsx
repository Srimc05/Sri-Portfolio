"use client";

import { ArrowUp } from "lucide-react";
import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import Image from "next/image";
import { RevealText } from "@/components/ui/reveal-text";
import { Marker } from "@/components/ui/marker";
import { Button } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/cta/WhatsAppButton";
import { Marquee } from "@/components/proof/Marquee";
import { LazyMount } from "@/components/ui/lazy-mount";

/**
 * The drifting wall: real client sites (public/wall/clients/, captured at 1280×1024 so they fit the
 * 5:4 tiles exactly) mixed with shots of this site's own sections (public/wall/). Add new client
 * shots to CLIENT and slot them into the rows below.
 */
const CLIENT = {
  hsbHero: { src: "/wall/clients/hsb-hero.webp", alt: "Hari Shankar Builders: homepage hero" },
  hsbAbout: { src: "/wall/clients/hsb-about.webp", alt: "Hari Shankar Builders: about section" },
  hsbProcess: { src: "/wall/clients/hsb-process.webp", alt: "Hari Shankar Builders: animated process" },
  hsbProject: { src: "/wall/clients/hsb-project.webp", alt: "Hari Shankar Builders: project page" },
  nilaHero: { src: "/wall/clients/nilachoru-hero.webp", alt: "NilaChoru Catering: homepage hero" },
  nilaServices: { src: "/wall/clients/nilachoru-services.webp", alt: "NilaChoru Catering: services" },
  nilaFeasts: { src: "/wall/clients/nilachoru-feasts.webp", alt: "NilaChoru Catering: feasts and testimonials" },
};
const OWN = {
  hero: { src: "/wall/hero.webp", alt: "Hero section" },
  design: { src: "/wall/process-design.webp", alt: "Figma canvas illustration" },
  web: { src: "/wall/service-web.webp", alt: "Browser mockup card" },
  chat: { src: "/wall/process-chat.webp", alt: "Live chat illustration" },
  slider: { src: "/wall/process-slider.webp", alt: "Motion slider illustration" },
  seo: { src: "/wall/service-seo.webp", alt: "Keyboard prompt card" },
  call: { src: "/wall/service-call.webp", alt: "Video call card" },
  globe: { src: "/wall/service-globe.webp", alt: "Globe card" },
};
type Tile = { src: string; alt: string };

// Five distinct tiles per row, client work and own sections alternating, nothing repeated.
const ROW_A: Tile[] = [CLIENT.hsbHero, OWN.hero, CLIENT.nilaServices, OWN.chat, CLIENT.hsbProcess];
const ROW_B: Tile[] = [CLIENT.nilaHero, OWN.web, CLIENT.hsbAbout, OWN.slider, OWN.seo];
const ROW_C: Tile[] = [CLIENT.hsbProject, OWN.design, CLIENT.nilaFeasts, OWN.call, OWN.globe];

/**
 * Final CTA: "Let's build a website your customers trust."
 * Behind a white centre panel bounded by dotted lines, rows of real screenshots drift in opposite
 * directions; moving the pointer over the section nudges the wall toward the cursor.
 */
export function FinalCta() {
  const root = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 60, damping: 18 });
  const y = useSpring(my, { stiffness: 60, damping: 18 });

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !root.current) return;
    const r = root.current.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 36);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 24);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const row = (items: Tile[]) =>
    [...items, ...items].map((t, i) => (
      <div
        key={`${t.src}-${i}`}
        className="relative aspect-[5/4] w-[clamp(220px,22vw,320px)] shrink-0 overflow-hidden rounded-[16px] bg-card shadow-[0_18px_40px_-20px_rgb(15_23_42_/_0.45)] ring-1 ring-black/[0.08]"
      >
        <Image src={t.src} alt="" fill sizes="320px" className="object-cover object-center" />
      </div>
    ));

  return (
    <section
      ref={root}
      id="contact"
      aria-labelledby="contact-title"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative scroll-mt-24 overflow-hidden dots-t"
    >
      {/* drifting wall of work */}
      <motion.div aria-hidden style={{ x, y }} className="absolute inset-[-40px]">
        {/* built only when the section comes near (it's the last thing on the page) */}
        <LazyMount className="flex flex-col justify-center gap-4">
          <Marquee duration={90} offset={12} fade={false} trackClassName="gap-4 pr-4">
            {row(ROW_A)}
          </Marquee>
          <Marquee duration={110} offset={47} reverse fade={false} trackClassName="gap-4 pr-4">
            {row(ROW_B)}
          </Marquee>
          <Marquee duration={100} offset={73} fade={false} trackClassName="gap-4 pr-4">
            {row(ROW_C)}
          </Marquee>
        </LazyMount>
      </motion.div>
      {/* soften the wall toward the centre panel */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,white_28%,rgb(255_255_255/0.35)_58%,transparent_100%)]" />

      {/* centre panel bounded by dotted lines */}
      <div className="relative mx-auto flex min-h-[clamp(520px,60vw,680px)] w-[min(100%,640px)] items-center justify-center bg-white px-6 py-24 shadow-[0_0_80px_40px_white] dots-r before:pointer-events-none before:absolute before:inset-y-0 before:-left-px before:w-[2px] before:[background:var(--dots-y)] sm:px-12">
        <div className="text-center">
          <RevealText
            as="h2"
            id="contact-title"
            className="text-[clamp(2rem,4vw,3rem)] leading-[1.15] font-semibold tracking-heading text-heading"
          >
            Let&apos;s build a website your <span className="whitespace-nowrap"><Marker animate="manual">customers trust</Marker>.</span>
          </RevealText>
          <RevealText mode="fade" delay={0.15} className="mx-auto mt-5 max-w-[38ch] text-[17px] leading-[1.6] text-muted md:text-[19px]">
            Tell me what you&apos;re building. You&apos;ll get a clear plan, a fixed price and a first preview within the week.
          </RevealText>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-6">
            <WhatsAppButton />
            <Button asChild>
              <a href="#work">
                See my work
                <ArrowUp aria-hidden data-nudge="up" className="size-4" />
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
