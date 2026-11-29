import { cn } from "@/lib/utils";

/**
 * [ILLUSTRATION: Sri, black & white line-art avatar]
 * Placeholder line-art drawn in SVG. When you have the real artwork,
 * drop it in /public/avatar.png and swap the <svg> for next/image.
 */
export function Avatar({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" fill="#fff" />
      <path d="M12 64c1.5-12 9-19 20-19s18.5 7 20 19z" fill="#111" />
      <path d="M27 45h10l-2.5 8h-5z" fill="#fff" />
      <path d="M30 53l2 6 2-6" stroke="#fff" strokeWidth="1.5" fill="none" />
      <circle cx="32" cy="28" r="11.5" fill="#fff" stroke="#111" strokeWidth="2.4" />
      <path d="M19.5 27c-.5-11 6-16.5 13.5-16.5 8.5 0 13 6.5 12.5 13-4.5-3.5-10-4.5-15-3.2-4.5 1.2-7.5 3.6-11 6.7z" fill="#111" />
      <rect x="23.5" y="26" width="7.5" height="4.6" rx="1.6" fill="#111" />
      <rect x="33" y="26" width="7.5" height="4.6" rx="1.6" fill="#111" />
      <path d="M31 28h2" stroke="#111" strokeWidth="1.5" />
      <path d="M28.5 35.2c2.3 1.6 4.7 1.6 7 0" stroke="#111" strokeWidth="1.7" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** The small square avatar tile used inside primary buttons. Static (buttons never move). */
export function AvatarChip({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <span
      style={{ width: size, height: size }}
      className={cn(
        "relative inline-block shrink-0 overflow-hidden rounded-[9px] bg-white ring-2 ring-white shadow-[0_0_0_3.5px_#3b0a9e]",
        className,
      )}
    >
      <Avatar className="size-full" />
    </span>
  );
}
