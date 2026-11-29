import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * shadcn/ui Button, restyled to the brand:
 * - primary: violet gradient + double ring (inner white glow, outer violet ring) + shine sweep
 * - secondary: white, 1.5px border, soft shadow
 * Buttons never move: hover only changes colour/shadow (no lift, no press-scale, no magnetism).
 */
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2.5 whitespace-nowrap font-medium select-none transition-[box-shadow,border-color,background-color] duration-300 ease-out-expo disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "btn-shine bg-gradient-to-b from-brand-2 to-brand-600 text-white shadow-btn-primary hover:shadow-btn-primary-hover",
        secondary:
          "border-[1.5px] border-neutral-300 bg-white text-ink shadow-btn-secondary hover:border-neutral-400",
        ghost: "text-ink hover:bg-neutral-100",
      },
      size: {
        sm: "h-11 rounded-[12px] px-4 text-base",
        md: "h-12 rounded-[12px] px-5 text-[17px]",
        lg: "h-[52px] rounded-btn px-5 text-[18px] md:text-[20px]",
        icon: "size-11 rounded-xl",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Render as the child element (e.g. an <a>), shadcn-style. */
    asChild?: boolean;
  };

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { buttonVariants };
