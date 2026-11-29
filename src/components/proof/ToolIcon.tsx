import type { Tool } from "@/content/proof";
import { cn } from "@/lib/utils";

/**
 * Simplified monochrome-ish glyphs for the tool belt (not official logo files).
 * Swap any of them for licensed SVGs if you want exact brand marks.
 */
export function ToolIcon({ tool, className }: { tool: Tool; className?: string }) {
  return (
    <span
      title={tool}
      className={cn(
        "grid size-12 place-items-center rounded-[14px] bg-white shadow-[0_6px_16px_-6px_rgb(15_23_42_/_0.25)] ring-1 ring-black/5",
        className,
      )}
    >
      <span className="sr-only">{tool}</span>
      {GLYPHS[tool]}
    </span>
  );
}

const GLYPHS: Record<Tool, React.ReactNode> = {
  Figma: (
    <svg width="14" height="21" viewBox="0 0 38 57" aria-hidden>
      <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1abcfe" />
      <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0acf83" />
      <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19z" fill="#ff7262" />
      <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#f24e1e" />
      <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#a259ff" />
    </svg>
  ),
  "Next.js": (
    <span aria-hidden className="grid size-7 place-items-center rounded-full bg-black text-[13px] font-bold text-white">
      N
    </span>
  ),
  React: (
    <svg viewBox="-11.5 -10.2 23 20.5" className="size-7" aria-hidden>
      <circle r="2.05" fill="#149eca" />
      <g fill="none" stroke="#149eca" strokeWidth="1">
        <ellipse rx="11" ry="4.2" />
        <ellipse rx="11" ry="4.2" transform="rotate(60)" />
        <ellipse rx="11" ry="4.2" transform="rotate(120)" />
      </g>
    </svg>
  ),
  TypeScript: (
    <span aria-hidden className="grid size-7 place-items-end rounded-[5px] bg-[#3178c6] pr-[3px] pb-[1px] text-[11px] font-bold text-white">
      TS
    </span>
  ),
  Tailwind: (
    <svg viewBox="0 0 54 33" className="h-4 w-7" aria-hidden>
      <path
        fill="#38bdf8"
        d="M27 0c-7.2 0-11.7 3.6-13.5 10.8 2.7-3.6 5.85-4.95 9.45-4.05 2.054.513 3.522 2.004 5.147 3.653C30.744 13.09 33.808 16.2 40.5 16.2c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.513-3.522-2.004-5.147-3.653C36.756 3.11 33.692 0 27 0zM13.5 16.2C6.3 16.2 1.8 19.8 0 27c2.7-3.6 5.85-4.95 9.45-4.05 2.054.514 3.522 2.004 5.147 3.653C17.244 29.29 20.308 32.4 27 32.4c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.513-3.522-2.004-5.147-3.653C23.256 19.31 20.192 16.2 13.5 16.2z"
      />
    </svg>
  ),
  GSAP: (
    <span aria-hidden className="text-[11px] font-black tracking-tight text-[#0ae448] [text-shadow:0_0_1px_#0b8a35]">
      GSAP
    </span>
  ),
  "Three.js": (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="#111" strokeWidth="1.4" strokeLinejoin="round" aria-hidden>
      <path d="M3 21 8.5 2 21 15.5z" />
      <path d="M8.5 2 12 15.5M3 21l9-5.5 9 0" />
    </svg>
  ),
  Vercel: (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path d="M12 3l10 18H2z" fill="#000" />
    </svg>
  ),
  "Node.js": (
    <svg viewBox="0 0 24 24" className="size-7" aria-hidden>
      <path d="M12 1.8 21 7v10l-9 5.2L3 17V7z" fill="#5fa04e" />
      <text x="12" y="15.2" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fff" fontFamily="ui-sans-serif, system-ui">JS</text>
    </svg>
  ),
  "C#": (
    <svg viewBox="0 0 24 24" className="size-7" aria-hidden>
      <path d="M12 1.8 21 7v10l-9 5.2L3 17V7z" fill="#68217a" />
      <text x="12" y="15.4" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fff" fontFamily="ui-sans-serif, system-ui">C#</text>
    </svg>
  ),
  Prisma: (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
      <path d="M11.2 2.4 3.6 16.1a1 1 0 0 0 .3 1.3l6.6 4.2a1.6 1.6 0 0 0 1.3.2l7.9-2.4a1 1 0 0 0 .6-1.4L12.9 2.5a1 1 0 0 0-1.7-.1z" fill="#2d3748" />
      <path d="M12.1 4.6 18.6 18l-6.9 2.1z" fill="#fff" opacity="0.9" />
    </svg>
  ),
  PostgreSQL: (
    <span aria-hidden className="grid size-7 place-items-center rounded-[7px] bg-[#336791] text-[11px] font-bold text-white">
      Pg
    </span>
  ),
  "SQL Server": (
    <span aria-hidden className="grid h-6 place-items-center rounded-[6px] bg-[#cc2927] px-1.5 text-[9.5px] font-extrabold tracking-wide text-white">
      SQL
    </span>
  ),
  "Power Apps": (
    <svg viewBox="0 0 24 24" className="size-7" aria-hidden>
      <defs>
        <linearGradient id="pa-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e48cf2" />
          <stop offset="1" stopColor="#742774" />
        </linearGradient>
      </defs>
      <rect x="5" y="5" width="14" height="14" rx="3.5" transform="rotate(45 12 12)" fill="url(#pa-g)" />
      <rect x="9.2" y="9.2" width="5.6" height="5.6" rx="1.2" transform="rotate(45 12 12)" fill="#fff" opacity="0.85" />
    </svg>
  ),
  "Power Automate": (
    <svg viewBox="0 0 24 24" className="size-7" aria-hidden>
      <defs>
        <linearGradient id="pau-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7ab8ff" />
          <stop offset="1" stopColor="#0d5bd7" />
        </linearGradient>
      </defs>
      <path d="M3 5h9l7 7-7 7H3l7-7z" fill="url(#pau-g)" />
      <path d="M10 5h3l7 7-7 7h-3l7-7z" fill="#0b47ad" opacity="0.55" />
    </svg>
  ),
  Azure: (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
      <path d="M9.6 3h5L8 21H3z" fill="#0a6fc2" />
      <path d="M13.2 8.4 21 21H8.8l4.4-2.6h-3z" fill="#2fa7f0" />
    </svg>
  ),
  AWS: (
    <svg viewBox="0 0 32 22" className="h-5 w-8" aria-hidden>
      <text x="16" y="11" textAnchor="middle" fontSize="11" fontWeight="800" fill="#232f3e" fontFamily="ui-sans-serif, system-ui">aws</text>
      <path d="M6 15.2c6 3.6 14 3.6 20 0" fill="none" stroke="#ff9900" strokeWidth="2" strokeLinecap="round" />
      <path d="M23.4 13.6 26.4 15l-1 3" fill="none" stroke="#ff9900" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  OpenAI: (
    <span aria-hidden className="grid size-7 place-items-center rounded-[8px] bg-black">
      <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M12 3.5 19.4 7.75v8.5L12 20.5l-7.4-4.25v-8.5z" />
        <path d="M12 3.5v8.5m7.4 4.25L12 12m-7.4 4.25L12 12" />
      </svg>
    </span>
  ),
  Claude: (
    <svg viewBox="0 0 24 24" className="size-7" aria-hidden>
      <g stroke="#d97757" strokeWidth="2.4" strokeLinecap="round">
        {[0, 30, 60, 90, 120, 150].map((a) => (
          <line key={a} x1="12" y1="3.5" x2="12" y2="20.5" transform={`rotate(${a} 12 12)`} />
        ))}
      </g>
    </svg>
  ),
};
