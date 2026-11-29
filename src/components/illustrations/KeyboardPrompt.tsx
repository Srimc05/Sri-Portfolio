"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, Check, Loader2, Paperclip, Search, Settings2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScaleToFit } from "./ScaleToFit";

/**
 * KeyboardPrompt: illustration for Services card 3, "Copywriting and SEO".
 *
 * A glassy "Ask me anything…" box floats over a 3D-tilted mechanical keyboard. Prompts type
 * themselves; every character presses and lights up its real key (Shift for capitals and
 * quotes, Space between words). Return sends, the button spins, then the prompt collapses to
 * a chip and the deliverable appears, with "Checked: Schema ✓ Sitemap ✓ Core Web Vitals ✓" popping in.
 * Cycles through three prompts. Time only advances while on screen.
 * Reduced motion: shows the first prompt's result, static.
 */

const W = 600;
const H = 420;

type Script = { prompt: string; result: string; detail: string };
// Deliverables, not promised outcomes: nobody can guarantee a ranking or an AI citation.
const SCRIPTS: Script[] = [
  { prompt: "Make my services page easy to find on Google", result: "Search-ready page", detail: "Title, meta description and headings tuned" },
  { prompt: "Help AI assistants understand my business", result: "Structured data added", detail: "Organisation, services and FAQ schema" },
  { prompt: "Write a meta description for my pricing page", result: "Snippet-ready, 154 characters", detail: "Clear offer, keyword up front, no truncation" },
];

/** The technical checks that ship with every page. */
const CHECKS = ["Schema", "Sitemap", "Core Web Vitals"];

/* ---------------- keyboard layout ---------------- */

type KeyDef = { id: string; label: string; w?: number };
const k = (label: string, w?: number, id?: string): KeyDef => ({ id: id ?? label.toLowerCase(), label, w });
const ROWS: KeyDef[][] = [
  [k("`"), ..."1234567890".split("").map((c) => k(c)), k("-"), k("="), k("delete", 1.6)],
  [k("tab", 1.5), ..."QWERTYUIOP".split("").map((c) => k(c)), k("["), k("]"), k("\\", 1.1)],
  [k("caps", 1.8), ..."ASDFGHJKL".split("").map((c) => k(c)), k(";"), k("'"), k("return", 1.8)],
  [k("shift", 2.3, "shift-l"), ..."ZXCVBNM".split("").map((c) => k(c)), k(","), k("."), k("/"), k("shift", 2.3, "shift-r")],
  [k("fn"), k("ctrl"), k("opt"), k("cmd", 1.3), k("", 5.6, "space"), k("cmd", 1.3, "cmd-r"), k("opt", 1, "opt-r"), k("←", 1, "left"), k("→", 1, "right")],
];

/** Which key(s) a character presses. */
function keysFor(ch: string): string[] {
  if (ch === " ") return ["space"];
  if (/[a-z0-9]/.test(ch)) return [ch];
  if (/[A-Z]/.test(ch)) return ["shift-l", ch.toLowerCase()];
  const map: Record<string, string[]> = {
    "“": ["shift-r", "'"],
    "”": ["shift-r", "'"],
    '"': ["shift-r", "'"],
    "'": ["'"],
    ",": [","],
    ".": ["."],
    "/": ["/"],
    "-": ["-"],
    "#": ["shift-l", "3"],
    "?": ["shift-r", "/"],
  };
  return map[ch] ?? [];
}

type Phase = "idle" | "typing" | "sending" | "result";

export function KeyboardPrompt({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const keyEls = useRef<Map<string, HTMLElement>>(new Map());
  const visible = useRef(false);

  const [phase, setPhase] = useState<Phase>(reduce ? "result" : "idle");
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState(reduce ? SCRIPTS[0].prompt : "");

  useEffect(() => {
    const el = root.current!;
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { rootMargin: "60px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce) return;
    let cancelled = false;
    const sleep = async (ms: number) => {
      let left = ms;
      while (left > 0 && !cancelled) {
        const step = Math.min(left, 40);
        await new Promise((r) => setTimeout(r, step));
        if (visible.current) left -= step;
      }
    };
    const press = (ids: string[], hold = 95) => {
      const els = ids.map((id) => keyEls.current.get(id)).filter(Boolean) as HTMLElement[];
      els.forEach((e) => (e.dataset.pressed = "true"));
      setTimeout(() => els.forEach((e) => delete e.dataset.pressed), hold);
    };

    (async () => {
      for (let i = 0; !cancelled; i = (i + 1) % SCRIPTS.length) {
        const { prompt } = SCRIPTS[i];
        setIdx(i);
        setTyped("");
        setPhase("idle");
        await sleep(900);
        setPhase("typing");
        for (let c = 0; c < prompt.length && !cancelled; c++) {
          const ch = prompt[c];
          press(keysFor(ch), ch === " " ? 120 : 95);
          setTyped(prompt.slice(0, c + 1));
          await sleep(ch === " " ? 95 : 42 + Math.random() * 55);
        }
        await sleep(450);
        press(["return"], 160);
        setPhase("sending");
        await sleep(750);
        setPhase("result");
        await sleep(3600);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reduce]);

  const script = SCRIPTS[idx];

  return (
    <div ref={root} className={cn("size-full", className)}>
      <ScaleToFit width={W} height={H} max={1.15}>
        <div
          role="img"
          aria-label="A prompt box over a mechanical keyboard. Requests like 'Make my services page easy to find on Google' type themselves, and the result shows the page made search-ready, with schema, sitemap and Core Web Vitals checked."
          className="relative size-full"
          style={{
            WebkitMaskImage: "linear-gradient(to bottom, black 78%, transparent 100%)",
            maskImage: "linear-gradient(to bottom, black 78%, transparent 100%)",
          }}
        >
          <div aria-hidden className="contents">
            {/* ---------- keyboard (tilted) ---------- */}
            <div className="absolute inset-x-0 bottom-[34px] h-[300px] [perspective:900px]">
              <div
                className="absolute inset-x-[8px] bottom-0 origin-bottom rounded-[26px] bg-gradient-to-b from-[#ececef] to-[#dcdce1] p-[12px] shadow-[0_30px_60px_-20px_rgb(15_23_42_/_0.35),inset_0_1px_0_white]"
                style={{ transform: "rotateX(34deg)" }}
              >
                <div className="flex flex-col gap-[6px]">
                  {ROWS.map((row, r) => (
                    <div key={r} className="flex gap-[6px]">
                      {row.map((key) => (
                        <span
                          key={key.id}
                          ref={(el) => {
                            if (el) keyEls.current.set(key.id, el);
                          }}
                          className="kb-key grid h-[38px] place-items-center rounded-[8px] text-[10px] font-medium text-neutral-500"
                          style={{ flex: key.w ?? 1 }}
                        >
                          {key.label}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ---------- glass prompt box ---------- */}
            <div className="absolute top-[22px] left-1/2 h-[178px] w-[460px] -translate-x-1/2 overflow-hidden rounded-[20px] bg-white/80 shadow-[0_24px_60px_-20px_rgb(15_23_42_/_0.4),0_0_0_1px_rgb(0_0_0_/_0.05)] backdrop-blur-xl">
              <div className="relative h-[132px] px-4 pt-3.5">
                <AnimatePresence mode="wait" initial={false}>
                  {phase !== "result" ? (
                    <motion.p
                      key={`input-${idx}`}
                      exit={{ opacity: 0, y: -8, filter: "blur(4px)", transition: { duration: 0.25 } }}
                      className="text-[15px] leading-[1.5] text-ink"
                    >
                      {typed ? (
                        typed
                      ) : (
                        <span className="text-subtle">Ask me anything…</span>
                      )}
                      {phase !== "sending" && (
                        <span className="ml-px inline-block h-[1.1em] w-[2px] translate-y-[3px] animate-pulse bg-brand" />
                      )}
                    </motion.p>
                  ) : (
                    <Result key={`result-${idx}`} script={script} reduce={!!reduce} />
                  )}
                </AnimatePresence>
              </div>

              {/* bottom bar */}
              <div className="absolute inset-x-0 bottom-0 flex h-[46px] items-center justify-between border-t border-neutral-200/70 px-3.5 text-neutral-500">
                <span className="flex items-center gap-2.5">
                  <Paperclip className="size-[15px]" />
                  <Settings2 className="size-[15px]" />
                  <span className="rounded-full bg-brand/[0.08] px-2 py-0.5 text-[10.5px] font-medium text-brand">SEO + AEO</span>
                </span>
                <motion.span
                  animate={phase === "sending" ? { scale: [1, 0.86, 1] } : { scale: 1 }}
                  transition={{ duration: 0.35 }}
                  className={cn(
                    "grid size-[28px] place-items-center rounded-full text-white transition-colors duration-200",
                    typed && phase === "typing" ? "bg-ink" : phase === "sending" ? "bg-brand" : "bg-neutral-300",
                  )}
                >
                  {phase === "sending" ? <Loader2 className="size-3.5 animate-spin" /> : <ArrowUp className="size-3.5" strokeWidth={2.6} />}
                </motion.span>
              </div>
            </div>
          </div>
        </div>
      </ScaleToFit>
    </div>
  );
}

function Result({ script, reduce }: { script: Script; reduce: boolean }) {
  const t = (delay: number) => (reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 380, damping: 26, delay });
  return (
    <motion.div exit={{ opacity: 0, transition: { duration: 0.25 } }} className="space-y-2.5">
      <motion.p
        initial={reduce ? false : { opacity: 0, scale: 0.96, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={t(0)}
        className="ml-auto w-fit max-w-[92%] origin-right truncate rounded-[12px] rounded-br-[4px] bg-neutral-100 px-3 py-1.5 text-[12px] text-neutral-700"
      >
        {script.prompt}
      </motion.p>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={t(0.12)}
        className="flex items-center gap-2"
      >
        <span className="grid size-[22px] place-items-center rounded-[7px] bg-brand text-white">
          <Search className="size-3.5" strokeWidth={2.6} />
        </span>
        <span className="min-w-0">
          <span className="block text-[13.5px] leading-tight font-semibold text-ink">{script.result}</span>
          <span className="block truncate text-[11px] text-muted">{script.detail}</span>
        </span>
      </motion.div>
      <div className="flex items-center gap-1.5">
        <motion.span initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={t(0.25)} className="text-[11px] font-medium text-subtle">
          Checked
        </motion.span>
        {CHECKS.map((c, i) => (
          <motion.span
            key={c}
            initial={reduce ? false : { opacity: 0, scale: 0.6, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 18, delay: 0.35 + i * 0.12 }}
            className="flex items-center gap-1 rounded-full bg-white py-[3px] pr-2 pl-1.5 text-[11px] font-medium text-ink shadow-[0_1px_3px_rgb(0_0_0_/_0.1)] ring-1 ring-neutral-200"
          >
            <Check className="size-3 text-emerald-600" strokeWidth={3} />
            {c}
          </motion.span>
        ))}
      </div>
    </motion.div>
  );
}
