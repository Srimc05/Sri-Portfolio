"use client";

import { useCallback, useEffect, useState, type ComponentType, type SVGProps } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useLenis } from "@/components/providers/SmoothScroll";
import { useChat } from "@/components/chat/Chat";

/**
 * Site navigation as a Figma (UI3) toolbar docked at the bottom of the screen.
 * Each tool is a section and uses Figma's real shortcut key; Comment opens the chat.
 * - The active tool follows the section you're reading.
 * - Hover shows a Figma-style tooltip with the shortcut.
 * - Shortcuts are ignored while typing, with modifier keys held, or while the chat is open.
 * It's visible from the start on every page; on inner pages the tools link back to the home sections.
 */

type Tool = {
  id: string;
  label: string;
  key: string;
  /** Section id on the home page, or "chat". */
  target: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const TOOLS: Tool[] = [
  { id: "move", label: "Home", key: "V", target: "top", Icon: MoveIcon },
  { id: "frame", label: "Process", key: "F", target: "process", Icon: FrameIcon },
  { id: "pen", label: "Services", key: "P", target: "services", Icon: PenIcon },
  { id: "rect", label: "Work", key: "R", target: "work", Icon: RectIcon },
  { id: "text", label: "Tools & promises", key: "T", target: "proof", Icon: TextIcon },
  { id: "hand", label: "Contact", key: "H", target: "contact", Icon: HandIcon },
];
const COMMENT: Tool = { id: "comment", label: `Talk to ${site.persona}`, key: "C", target: "chat", Icon: CommentIcon };

/** Active tool colour: the brand violet (was Figma blue). */
const ACTIVE = "#5b14ff";

export function FigmaToolbar() {
  const pathname = usePathname();
  const router = useRouter();
  const lenis = useLenis();
  const chat = useChat();
  const reduce = useReducedMotion();
  const onHome = pathname === "/";

  const [active, setActive] = useState<string>("top");
  const [tip, setTip] = useState<string | null>(null);

  // active tool = whichever section is under the middle of the viewport, recomputed per scroll frame.
  // (An IntersectionObserver band can report the wrong section when one long scroll crosses
  // several section boundaries at once.)
  useEffect(() => {
    if (!onHome) return;
    let raf = 0;
    const compute = () => {
      raf = 0;
      const mid = window.innerHeight / 2;
      for (const t of TOOLS) {
        const r = document.getElementById(t.target)?.getBoundingClientRect();
        if (r && r.top <= mid && r.bottom >= mid) {
          setActive((a) => (a === t.target ? a : t.target));
          return;
        }
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [onHome]);

  const go = useCallback(
    (tool: Tool) => {
      if (tool.target === "chat") return chat.open();
      if (!onHome) return router.push(tool.target === "top" ? "/" : `/#${tool.target}`);
      const el = document.getElementById(tool.target);
      if (!el) return;
      if (lenis) lenis.scrollTo(tool.target === "top" ? 0 : el, { offset: tool.target === "top" ? 0 : -16 });
      else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    },
    [chat, onHome, router, lenis, reduce],
  );

  // Figma shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (chat.isOpen || document.querySelector('[role="dialog"]')) return;
      const tool = [...TOOLS, COMMENT].find((x) => x.key === e.key.toUpperCase());
      if (!tool) return;
      e.preventDefault();
      go(tool);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, chat.isOpen]);

  return (
    <AnimatePresence>
      {(
        <motion.nav
          aria-label="Site"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24, transition: { duration: 0.2 } }}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-3 md:bottom-6"
        >
          <div
            className="flex items-center gap-0.5 rounded-[14px] bg-white p-1.5 shadow-[0_12px_32px_-10px_rgb(15_23_42_/_0.35),0_2px_6px_-2px_rgb(15_23_42_/_0.12),0_0_0_1px_rgb(0_0_0_/_0.06)]"
            onMouseLeave={() => setTip(null)}
          >
            {TOOLS.map((tool) => (
              <ToolButton
                key={tool.id}
                tool={tool}
                active={onHome && active === tool.target}
                showTip={tip === tool.id}
                onHover={setTip}
                onClick={() => go(tool)}
                reduce={!!reduce}
              />
            ))}
            <span aria-hidden className="mx-1 h-6 w-px bg-neutral-200" />
            <ToolButton tool={COMMENT} showTip={tip === COMMENT.id} onHover={setTip} onClick={() => go(COMMENT)} reduce={!!reduce} accent />
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}

function ToolButton({
  tool,
  active,
  showTip,
  onHover,
  onClick,
  reduce,
  accent,
}: {
  tool: Tool;
  active?: boolean;
  showTip: boolean;
  onHover: (id: string | null) => void;
  onClick: () => void;
  reduce: boolean;
  accent?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => onHover(tool.id)}
      onFocus={() => onHover(tool.id)}
      onBlur={() => onHover(null)}
      aria-label={`${tool.label} (${tool.key})`}
      aria-current={active ? "location" : undefined}
      aria-keyshortcuts={tool.key}
      className={cn(
        "relative grid size-10 place-items-center rounded-[10px] transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-brand/50 md:size-11",
        active ? "text-white" : accent ? "text-brand hover:bg-brand/[0.08]" : "text-neutral-700 hover:bg-neutral-100",
      )}
    >
      {active && (
        <motion.span
          layoutId="figma-active-tool"
          className="absolute inset-0 rounded-[10px]"
          style={{ background: ACTIVE }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }}
        />
      )}
      <tool.Icon className="relative size-[18px]" />

      {/* Figma-style tooltip */}
      <AnimatePresence>
        {showTip && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            transition={{ duration: 0.12, delay: 0.15 }}
            className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 hidden -translate-x-1/2 items-center gap-2 rounded-[7px] bg-[#1e1e1e] px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap text-white shadow-lg md:flex"
          >
            {tool.label}
            <kbd className="rounded-[4px] bg-white/15 px-1.5 font-sans text-[11px] text-white/80">{tool.key}</kbd>
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

/* ---------------- Figma-style tool icons (1.6px strokes) ---------------- */

const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function MoveIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M5.5 4.2 18 9.6l-5.3 1.7-2 5.5z" fill="currentColor" fillOpacity={0.12} />
    </svg>
  );
}
function FrameIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M8 3v18M16 3v18M3 8h18M3 16h18" />
    </svg>
  );
}
function PenIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M12 3.5 17.5 13 12 20.5 6.5 13z" />
      <circle cx="12" cy="12.2" r="1.4" />
      <path d="M12 3.5v7.3" />
    </svg>
  );
}
function RectIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <rect x="4.5" y="4.5" width="15" height="15" rx="1.5" />
    </svg>
  );
}
function TextIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M5 6V4.5h14V6M12 4.5v15M9.5 19.5h5" />
    </svg>
  );
}
function HandIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M8 12.5V6.8a1.4 1.4 0 0 1 2.8 0v4.7M10.8 11.2V5.4a1.4 1.4 0 0 1 2.8 0v5.8M13.6 11.2V6.6a1.4 1.4 0 0 1 2.8 0v6.2" />
      <path d="M16.4 10.5a1.4 1.4 0 0 1 2.8 0v3.6a6.4 6.4 0 0 1-6.4 6.4h-.6a5.6 5.6 0 0 1-4.5-2.3L5 14.8a1.5 1.5 0 0 1 2.3-1.9L8 13.7" />
    </svg>
  );
}
function CommentIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M12 3.8a8 8 0 0 1 0 16H4.5v-8A8 8 0 0 1 12 3.8z" />
    </svg>
  );
}
