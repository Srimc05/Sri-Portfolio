import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * The one button style used across the site: a selected frame, as in Figma (globals.css
 * `.btn-frame`): square box, 2px ink border, hard drop shadow, corner selection handles that fill
 * violet on hover/focus. `whatsapp` is the same frame on the WhatsApp green.
 * Buttons never move: no lift, no press-scale, no magnetism (only an icon may nudge: `data-nudge`).
 */
const buttonVariants = cva(
  "btn-frame inline-flex shrink-0 items-center justify-center gap-2.5 whitespace-nowrap text-ink select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        brutal: "bg-white",
        whatsapp: "bg-green-500",
      },
    },
    defaultVariants: { variant: "brutal" },
  },
);

export type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Render as the child element (e.g. an <a>), shadcn-style. */
    asChild?: boolean;
  };

export function Button({ className, variant, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant }), className)} {...props} />;
}

export { buttonVariants };
