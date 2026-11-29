import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  color: string;
  className?: string;
};

/**
 * A Figma-style multiplayer cursor: arrow + name tag.
 * The arrow tip sits exactly at the element's (0,0), so position it with transforms.
 * Children with [data-cursor-arrow] / [data-cursor-ripple] can be animated by a parent timeline.
 */
export const MultiplayerCursor = forwardRef<HTMLDivElement, Props>(function MultiplayerCursor(
  { label, color, className },
  ref,
) {
  return (
    <div ref={ref} className={cn("pointer-events-none absolute top-0 left-0 z-30 will-change-transform", className)}>
      {/* click ripple, centred on the tip */}
      <span
        data-cursor-ripple
        className="absolute top-0 left-0 size-9 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0"
        style={{ background: `radial-gradient(circle, ${color}55, ${color}00 70%)`, border: `1.5px solid ${color}66` }}
      />
      <div data-cursor-arrow className="relative origin-top-left">
        <svg width="18" height="20" viewBox="0 0 18 20" className="drop-shadow-[0_1.5px_2px_rgb(0_0_0_/_0.25)]">
          <path
            d="M1.5 1.2v14.6l4.1-3.9 2.8 6.3 2.6-1.1-2.8-6.2h5.7z"
            fill={color}
            stroke="white"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
        <span
          className="absolute top-[16px] left-[13px] rounded-[5px] rounded-tl-[2px] px-1.5 py-[2px] text-[10px] leading-none font-semibold whitespace-nowrap text-white shadow-[0_2px_6px_-1px_rgb(0_0_0_/_0.25)]"
          style={{ background: color }}
        >
          {label}
        </span>
      </div>
    </div>
  );
});
