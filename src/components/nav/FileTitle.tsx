import Link from "next/link";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

type Crumb = { label: string; href?: string };

/**
 * Figma-style file title that replaces the navbar at the top of the page: Figma mark,
 * "Sri / Portfolio" (or a breadcrumb on inner pages) and a "Drafts"-like badge.
 * It sits in the page flow, so it scrolls away with the hero.
 */
export function FileTitle({ crumbs = [{ label: "Portfolio" }], className }: { crumbs?: Crumb[]; className?: string }) {
  return (
    <div
      className={cn(
        "relative z-20 inline-flex items-center gap-2.5 rounded-[12px] bg-white/85 py-2 pr-3.5 pl-2.5 text-[14px] shadow-[0_6px_20px_-10px_rgb(15_23_42_/_0.35),0_0_0_1px_rgb(0_0_0_/_0.05)] backdrop-blur-md",
        className,
      )}
    >
      <Link href="/" aria-label={`${site.name}, home`} className="grid size-7 place-items-center rounded-[8px] bg-[#1e1e1e]">
        <FigmaMark />
      </Link>
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href="/" className="font-semibold text-ink transition-colors hover:text-brand">
              {site.name}
            </Link>
          </li>
          {crumbs.map((c, i) => (
            <li key={c.label} className="flex items-center gap-1.5">
              <span aria-hidden className="text-subtle">/</span>
              {c.href ? (
                <Link href={c.href} className="text-muted transition-colors hover:text-ink">
                  {c.label}
                </Link>
              ) : (
                <span aria-current={i === crumbs.length - 1 ? "page" : undefined} className="text-ink-2">
                  {c.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}

function FigmaMark() {
  return (
    <svg width="9" height="14" viewBox="0 0 38 57" aria-hidden>
      <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1abcfe" />
      <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0acf83" />
      <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19z" fill="#ff7262" />
      <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#f24e1e" />
      <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#a259ff" />
    </svg>
  );
}
