"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const CustomCursor = dynamic(() => import("./CustomCursor").then((m) => m.CustomCursor), { ssr: false });

/**
 * Loads the Figma cursor only on devices with a precise pointer (mouse/trackpad) and without
 * reduced motion. Phones and tablets never download or run it.
 */
export function CursorLoader() {
  const [wanted, setWanted] = useState(false);
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setWanted((w) => w || (fine.matches && !reduced.matches));
    update();
    fine.addEventListener("change", update);
    return () => fine.removeEventListener("change", update);
  }, []);
  return wanted ? <CustomCursor /> : null;
}
