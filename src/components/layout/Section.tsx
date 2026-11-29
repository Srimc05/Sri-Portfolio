import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

type SectionProps = ComponentPropsWithoutRef<"section"> & {
  /** Draw a dotted horizontal divider above the section (default: true). */
  divider?: boolean;
  /** Remove the default inner padding (for edge-to-edge grids). */
  flush?: boolean;
};

/** A page section on the 8px grid, separated from the previous one by a dotted divider. */
export function Section({ divider = true, flush = false, className, children, ...props }: SectionProps) {
  return (
    <section
      className={cn(
        "relative scroll-mt-24",
        divider && "dots-t",
        !flush && "px-4 py-20 sm:px-8 md:px-10 md:py-28",
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}
