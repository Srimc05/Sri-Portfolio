"use client";

import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/utils";

type Props = {
  children: ReactNode;
  /** Max travel in px toward the cursor. */
  strength?: number;
  className?: string;
};

/**
 * Hover reaction for illustration cards: the content lifts 4px and drifts toward the cursor
 * on a soft spring (stiffness 120, damping 18). Pointer-only; inert for touch and reduced motion.
 */
export function ParallaxHover({ children, strength = 10, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const lift = useMotionValue(0);
  const spring = { stiffness: 120, damping: 18, mass: 0.6 };
  const x = useSpring(mx, spring);
  const y = useSpring(my, spring);
  const ly = useSpring(lift, spring);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 2 * strength);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 2 * strength);
    lift.set(-4);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
    lift.set(0);
  };

  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={cn("relative", className)}>
      <motion.div style={{ x, y }} className="size-full">
        <motion.div style={{ y: ly }} className="size-full">
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}
