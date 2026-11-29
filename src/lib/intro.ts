"use client";

/**
 * Tiny coordinator between the preloader and page intros.
 * The hero registers its entrance with `onIntroDone`; the preloader calls `finishIntro()`
 * as its curtain starts lifting (or immediately when it's skipped), so the hero animates
 * into view instead of playing unseen underneath the curtain.
 */
let done = false;
const listeners = new Set<() => void>();

export function onIntroDone(cb: () => void): () => void {
  if (done) {
    cb();
    return () => {};
  }
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function finishIntro() {
  if (done) return;
  done = true;
  listeners.forEach((cb) => cb());
  listeners.clear();
}

export { INTRO_SEEN_KEY } from "./intro-key";
