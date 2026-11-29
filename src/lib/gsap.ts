"use client";

/**
 * Single place where GSAP plugins are registered.
 * Always import gsap / ScrollTrigger / SplitText from here, never from "gsap" directly,
 * so plugins are registered exactly once and only in the browser.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin, useGSAP);
  gsap.defaults({ ease: "power3.out", duration: 0.8 });
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Plays the given (paused) animations only while `el` is on screen, pausing them otherwise
 * to save CPU. Returns a cleanup function, so it can be returned from useGSAP.
 */
export function playWhenVisible(el: Element, animations: gsap.core.Animation[], rootMargin = "100px") {
  const io = new IntersectionObserver(
    ([entry]) => animations.forEach((a) => (entry.isIntersecting ? a.play() : a.pause())),
    { rootMargin },
  );
  io.observe(el);
  return () => io.disconnect();
}

export { gsap, ScrollTrigger, SplitText, MotionPathPlugin, useGSAP };
