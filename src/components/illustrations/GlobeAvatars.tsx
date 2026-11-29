"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { GlobeMarker, Globe3DConfig } from "@/components/ui/3d-globe";
import { cn } from "@/lib/utils";

/**
 * GlobeAvatars: illustration for Services card 5, "Launch and ongoing care".
 *
 * Aceternity's 3D Globe (React Three Fiber) with a night-lights Earth and neutral pins on
 * cities in the time zones I work with. Auto-rotates; drag to spin. Clipped by the card edge.
 *
 * Performance: Three.js loads only when the card approaches the viewport (dynamic import,
 * client-only), so it never touches first load. Touch devices: the globe ignores touches,
 * because OrbitControls sets `touch-action: none` and would trap the page scroll.
 */

const Globe3D = dynamic(() => import("@/components/ui/3d-globe").then((m) => m.Globe3D), {
  ssr: false,
  loading: () => null,
});

/** Neutral city pin (a violet dot), not a face: no implied clients. */
const PIN =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="%23ffffff"/><circle cx="10" cy="10" r="6" fill="%235b14ff"/></svg>'.replace(/%23/g, "#"),
  );

// Time zones I can overlap with. Edit freely.
const MARKERS: GlobeMarker[] = [
  { lat: 13.0827, lng: 80.2707, src: PIN, label: "Chennai" },
  { lat: 51.5074, lng: -0.1278, src: PIN, label: "London" },
  { lat: 40.7128, lng: -74.006, src: PIN, label: "New York" },
  { lat: 1.3521, lng: 103.8198, src: PIN, label: "Singapore" },
  { lat: 25.2048, lng: 55.2708, src: PIN, label: "Dubai" },
  { lat: -33.8688, lng: 151.2093, src: PIN, label: "Sydney" },
  { lat: 37.7749, lng: -122.4194, src: PIN, label: "San Francisco" },
  { lat: 52.52, lng: 13.405, src: PIN, label: "Berlin" },
];

// Defined once so the globe's merged config stays referentially stable across renders.
const CONFIG: Globe3DConfig = {
  textureUrl: "https://unpkg.com/three-globe@2.31.0/example/img/earth-night.jpg",
  // The built-in atmosphere shader peaks at its outer edge (reads as a hard ring), so the glow
  // is a soft CSS radial gradient behind the transparent canvas instead.
  showAtmosphere: false,
  bumpScale: 3,
  autoRotateSpeed: 0.5,
  ambientIntensity: 2.2,
  pointLightIntensity: 1.8,
};

/** The globe half of the card: lazy, clipped, drag-to-spin. */
export function GlobeAvatars({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "500px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      role="img"
      data-cursor="Drag"
      aria-label="A rotating 3D Earth at night with pins on Chennai, London, New York, Singapore, Dubai, Sydney, San Francisco and Berlin."
      className={cn(
        "relative size-full cursor-grab active:cursor-grabbing [@media(hover:none)]:pointer-events-none",
        className,
      )}
    >
      {/* soft violet halo behind the globe */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[6%] rounded-full bg-[radial-gradient(circle,rgb(122_60_255_/_0.55)_0%,rgb(91_20_255_/_0.25)_45%,transparent_70%)] blur-2xl"
      />
      {near && <Globe3D markers={MARKERS} config={CONFIG} className="size-full" />}
    </div>
  );
}

/** Factual note under the globe card copy (replaces an invented "Trusted by 100+" stack). */
export function TimeZoneNote() {
  return (
    <p className="mt-10 flex max-w-[34ch] items-start gap-2.5 text-[15px] leading-[1.55] text-muted md:mt-14 md:text-[16px]">
      <span aria-hidden className="mt-[7px] size-2 shrink-0 rounded-full bg-brand" />
      Remote-first. I work with teams across time zones and keep daily overlap hours that suit you.
    </p>
  );
}
