import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Shared easing: matches GSAP `power3.out` and the CSS --ease-out token. */
export const EASE_OUT = [0.215, 0.61, 0.355, 1] as const;
/** Snappier expo-style ease for large reveals. */
export const EASE_EXPO = [0.16, 1, 0.3, 1] as const;
/** Default spring from the brief (stiffness 120, damping 18). */
export const SPRING = { type: "spring", stiffness: 120, damping: 18 } as const;
