import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Footer } from "./Footer";

/**
 * The signature "blueprint" shell: a white page with a gutter on both sides
 * and a content column bounded by dotted vertical guide lines.
 */
export function PageFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="min-h-dvh overflow-x-clip bg-white">
      <div className={cn("frame-guides mx-[clamp(12px,4.6vw,88px)] min-h-dvh", className)}>
        {children}
        <Footer />
      </div>
    </div>
  );
}
