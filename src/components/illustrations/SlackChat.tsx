"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Hash, Link2, Loader2, SendHorizontal } from "lucide-react";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/brand/Avatar";

/**
 * SlackChat: illustration for Process step 2, "Development".
 *
 * A Slack-style #daily-updates channel that plays a short scripted exchange:
 * client asks for a motion tweak → Sri replies with a Vercel preview (Building… → Ready)
 * → client approves ("Ship it.") with a 🚀 reaction → deploy bot confirms production.
 * Every message is preceded by a typing indicator; bubbles spring in; the log auto-scrolls.
 *
 * Interactive: visitors can type in the composer. Their bubble appears and Sri "types"
 * a short reply. Once someone has typed, the script stops looping so their thread stays.
 *
 * Runs only while on screen. Reduced motion: the whole thread renders instantly.
 */

type Who = "alex" | "sri" | "you" | "bot";
type Msg = {
  id: string;
  who: Who;
  text: string;
  time: string;
  preview?: "building" | "ready";
  reactions?: string[];
};

const PEOPLE: Record<Who, { name: string; side: "left" | "right" }> = {
  alex: { name: "Alex", side: "left" },
  you: { name: "You", side: "left" },
  sri: { name: site.persona, side: "right" },
  bot: { name: "Vercel", side: "left" },
};

type Step =
  | { kind: "typing"; who: Who; ms: number }
  | { kind: "msg"; msg: Msg }
  | { kind: "patch"; id: string; patch: Partial<Msg> }
  | { kind: "wait"; ms: number };

const SCRIPT: Step[] = [
  { kind: "wait", ms: 500 },
  { kind: "typing", who: "alex", ms: 1100 },
  {
    kind: "msg",
    msg: { id: "m1", who: "alex", time: "9:41 AM", text: "Morning, can we bump the hero motion slightly? Feels a touch fast on mobile." },
  },
  { kind: "wait", ms: 700 },
  { kind: "typing", who: "sri", ms: 1600 },
  {
    kind: "msg",
    msg: {
      id: "m2",
      who: "sri",
      time: "9:42 AM",
      preview: "building",
      text: "Absolutely. I eased the spring and added a 40ms delay on enter so it lands softer on small screens. Pushing a preview now.",
    },
  },
  { kind: "wait", ms: 1700 },
  { kind: "patch", id: "m2", patch: { preview: "ready" } },
  { kind: "wait", ms: 900 },
  { kind: "typing", who: "alex", ms: 1200 },
  { kind: "msg", msg: { id: "m3", who: "alex", time: "9:46 AM", text: "Perfect, this is exactly the cadence we wanted. Ship it." } },
  { kind: "wait", ms: 450 },
  { kind: "patch", id: "m2", patch: { reactions: ["🚀"] } },
  { kind: "wait", ms: 1100 },
  { kind: "msg", msg: { id: "m4", who: "bot", time: "9:47 AM", text: "hero-spring-v3 deployed to production" } },
];

/** Short canned replies so the composer feels alive (wired to the real assistant in Step 8). */
function replyTo(text: string): string {
  const t = text.toLowerCase();
  if (/(price|cost|how much|budget|quote|\$)/.test(t))
    return "Projects are fixed-price, scoped on a quick call so there are no surprises. Want the booking link?";
  if (/(how long|timeline|when|deadline|fast|weeks?)/.test(t))
    return "Most landing pages ship in 1–2 weeks, with a fresh preview in this channel every day.";
  if (/^(hi|hey|hello|yo|hola)\b/.test(t)) return "Hey! 👋 What are you building?";
  if (/(stack|next|react|tech|framework)/.test(t))
    return "Next.js, Tailwind, GSAP and Motion, deployed on Vercel. Fast by default, easy to hand over.";
  return "Love it, noted. I'll fold that into today's build and drop a preview here.";
}

const nowTime = () => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export function SlackChat({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLOListElement>(null);
  const visible = useRef(false);
  const userJoined = useRef(false);

  const [messages, setMessages] = useState<Msg[]>([]);
  const [typing, setTyping] = useState<Who | null>(null);
  const [draft, setDraft] = useState("");

  // ---- visibility gate
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // ---- auto-scroll to newest
  useEffect(() => {
    const el = log.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [messages, typing, reduce]);

  /**
   * Each replay gets its own id prefix ("r2:m1"). When the thread is cleared, the old bubbles
   * are still mid exit-animation inside AnimatePresence (and stay there longer when the tab is in
   * the background), so reusing plain "m1" would briefly put two children with the same key.
   */
  const apply = useCallback((step: Step, run: number) => {
    if (step.kind === "msg") setMessages((m) => [...m, { ...step.msg, id: `r${run}:${step.msg.id}` }]);
    if (step.kind === "patch") {
      const id = `r${run}:${step.id}`;
      setMessages((m) => m.map((x) => (x.id === id ? { ...x, ...step.patch } : x)));
    }
  }, []);
  const uid = useRef(0);

  // ---- script runner (time only advances while visible)
  useEffect(() => {
    if (reduce) {
      const all: Msg[] = [];
      SCRIPT.forEach((s) => {
        if (s.kind === "msg") all.push({ ...s.msg });
        if (s.kind === "patch") {
          const i = all.findIndex((m) => m.id === s.id);
          if (i >= 0) all[i] = { ...all[i], ...s.patch };
        }
      });
      setMessages(all);
      return;
    }

    let cancelled = false;
    const sleep = async (ms: number) => {
      let left = ms;
      while (left > 0 && !cancelled) {
        await new Promise((r) => setTimeout(r, 100));
        if (visible.current) left -= 100;
      }
    };

    (async () => {
      for (let run = 1; !cancelled; run++) {
        for (const step of SCRIPT) {
          if (cancelled || userJoined.current) return;
          if (step.kind === "wait") await sleep(step.ms);
          else if (step.kind === "typing") {
            setTyping(step.who);
            await sleep(step.ms);
            if (!cancelled) setTyping(null);
          } else apply(step, run);
        }
        await sleep(9000);
        if (cancelled || userJoined.current) return;
        setMessages([]); // clear and replay
        await sleep(700);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reduce, apply]);

  // ---- visitor sends a message
  const send = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    userJoined.current = true;
    setDraft("");
    setTyping(null);
    setMessages((m) => [...m, { id: `you-${++uid.current}`, who: "you", text, time: nowTime() }]);

    const wait = (ms: number) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
    await wait(450);
    setTyping("sri");
    await wait(1100 + Math.min(text.length * 12, 900));
    setTyping(null);
    setMessages((m) => [...m, { id: `sri-${++uid.current}`, who: "sri", text: replyTo(text), time: nowTime() }]);
  };

  return (
    <div
      ref={root}
      className={cn(
        "flex size-full flex-col overflow-hidden rounded-[20px] bg-white shadow-card ring-1 ring-black/[0.04]",
        className,
      )}
    >
      {/* ---------- header ---------- */}
      <header className="flex items-center gap-2.5 border-b border-neutral-100 px-4 py-3 md:px-5">
        <p className="flex items-center gap-0.5 text-[16px] font-semibold tracking-[-0.01em] text-ink md:text-[17px]">
          <Hash className="size-4 text-subtle" strokeWidth={2.4} />
          daily-updates
        </p>
        <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[12px] font-medium text-muted">Shared channel</span>
        <span className="ml-auto flex items-center gap-1.5 text-[13px] font-medium text-muted">
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/70" />
            <span className="relative size-2 rounded-full bg-emerald-500" />
          </span>
          Live
        </span>
      </header>

      {/* ---------- messages ---------- */}
      <ol
        ref={log}
        aria-live="polite"
        aria-label="#daily-updates conversation"
        data-lenis-prevent
        className="flex flex-1 flex-col gap-4 overflow-y-auto overscroll-contain bg-neutral-50/70 px-3 py-4 [scrollbar-width:thin] md:px-4"
      >
        <li className="self-center rounded-full bg-neutral-200/70 px-3.5 py-1 text-[12px] font-medium text-neutral-600">Today</li>

        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <Message key={m.id} msg={m} reduce={!!reduce} />
          ))}
          {typing && <TypingRow key={`typing-${typing}`} who={typing} />}
        </AnimatePresence>
      </ol>

      {/* ---------- composer ---------- */}
      <form onSubmit={send} className="border-t border-neutral-100 p-2.5 md:p-3">
        <label className="flex items-center gap-2 rounded-[12px] border border-neutral-200 bg-white py-1.5 pr-1.5 pl-3 transition-[border-color,box-shadow] focus-within:border-brand/50 focus-within:shadow-[0_0_0_3px_rgb(91_20_255_/_0.12)]">
          <span className="sr-only">Message #daily-updates</span>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={200}
            placeholder="Message #daily-updates"
            className="min-w-0 flex-1 bg-transparent py-1 text-[14px] text-ink outline-none placeholder:text-subtle md:text-[15px]"
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Send message"
            className="grid size-8 place-items-center rounded-[9px] bg-brand text-white transition-colors duration-200 hover:bg-brand-600 disabled:bg-neutral-200 disabled:text-neutral-400"
          >
            <SendHorizontal className="size-4" />
          </button>
        </label>
      </form>
    </div>
  );
}

/* ================= rows ================= */

const bubbleIn = {
  initial: { opacity: 0, y: 14, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, scale: 0.98, transition: { duration: 0.15 } },
  transition: { type: "spring", stiffness: 300, damping: 24 },
} as const;

function Message({ msg, reduce }: { msg: Msg; reduce: boolean }) {
  const person = PEOPLE[msg.who];
  const right = person.side === "right";

  if (msg.who === "bot") {
    return (
      <motion.li layout={!reduce} {...(reduce ? {} : bubbleIn)} className="flex items-start gap-2.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-black text-white md:size-10">
          <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden>
            <path d="M12 3l10 18H2z" />
          </svg>
        </span>
        <div className="min-w-0">
          <Meta name="Vercel" time={msg.time} tag="APP" />
          <div className="mt-1.5 flex items-center gap-2 rounded-[12px] border border-emerald-200 bg-emerald-50 px-3 py-2 text-[13px] text-emerald-900 md:text-[14px]">
            <span className="grid size-4 place-items-center rounded-full bg-emerald-500 text-white">
              <Check className="size-3" strokeWidth={3} />
            </span>
            <span>
              <code className="font-mono text-[12px] md:text-[13px]">hero-spring-v3</code> deployed to production
            </span>
          </div>
        </div>
      </motion.li>
    );
  }

  return (
    <motion.li
      layout={!reduce}
      {...(reduce ? {} : bubbleIn)}
      className={cn("flex items-start gap-2.5", right && "flex-row-reverse")}
    >
      <ChatAvatar who={msg.who} />
      <div className={cn("flex min-w-0 max-w-[86%] flex-col", right && "items-end")}>
        <Meta name={person.name} time={msg.time} right={right} />
        <div
          className={cn(
            "mt-1.5 rounded-[18px] px-3.5 py-2.5 text-[14px] leading-[1.55] md:px-4 md:py-3 md:text-[15px]",
            right
              ? "rounded-tr-[6px] bg-gradient-to-br from-brand to-brand-2 text-white shadow-[0_10px_24px_-12px_rgb(91_20_255_/_0.6)]"
              : "rounded-tl-[6px] border border-neutral-200/80 bg-white text-ink shadow-[0_2px_6px_-2px_rgb(0_0_0_/_0.06)]",
          )}
        >
          {msg.text}
          {msg.preview && <PreviewCard status={msg.preview} />}
        </div>
        <AnimatePresence>
          {msg.reactions?.map((r) => (
            <motion.span
              key={r}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 15 }}
              className="-mt-2 mr-3 inline-flex items-center gap-1 rounded-full border border-brand/20 bg-white px-2 py-0.5 text-[12px] font-medium text-brand shadow-sm"
            >
              {r} 1
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
    </motion.li>
  );
}

function PreviewCard({ status }: { status: "building" | "ready" }) {
  return (
    <span className="mt-2.5 flex items-center gap-3 rounded-[10px] border-l-[3px] border-white/50 bg-white/[0.14] px-3 py-2">
      <span className="min-w-0 flex-1">
        <span className="block text-[10.5px] font-semibold tracking-[0.06em] text-white/70">VERCEL.APP</span>
        <span className="block truncate text-[13px] font-semibold md:text-[14px]">Preview · hero-spring-v3</span>
      </span>
      <AnimatePresence mode="wait" initial={false}>
        {status === "building" ? (
          <motion.span
            key="b"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-medium"
          >
            <Loader2 className="size-3 animate-spin" /> Building
          </motion.span>
        ) : (
          <motion.span
            key="r"
            initial={{ opacity: 0, y: 4, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
            className="flex items-center gap-1 rounded-full bg-emerald-400/90 px-2 py-0.5 text-[11px] font-semibold text-emerald-950"
          >
            <Check className="size-3" strokeWidth={3} /> Ready
          </motion.span>
        )}
      </AnimatePresence>
      <Link2 className="size-3.5 shrink-0 text-white/70" />
    </span>
  );
}

function TypingRow({ who }: { who: Who }) {
  const right = PEOPLE[who].side === "right";
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      className={cn("flex items-center gap-2.5", right && "flex-row-reverse")}
      aria-label={`${PEOPLE[who].name} is typing`}
    >
      <ChatAvatar who={who} />
      <span
        className={cn(
          "flex items-center gap-1 rounded-[16px] px-3.5 py-3",
          right ? "rounded-tr-[6px] bg-brand/10" : "rounded-tl-[6px] border border-neutral-200/80 bg-white",
        )}
      >
        {[0, 1, 2].map((i) => (
          <span key={i} className={cn("typing-dot size-1.5 rounded-full", right ? "bg-brand" : "bg-neutral-400")} />
        ))}
      </span>
    </motion.li>
  );
}

function Meta({ name, time, right, tag }: { name: string; time: string; right?: boolean; tag?: string }) {
  return (
    <p className={cn("flex items-center gap-2 text-[12px] text-subtle md:text-[13px]", right && "flex-row-reverse")}>
      <span className="font-semibold text-ink">{name}</span>
      {tag && <span className="rounded bg-neutral-200/80 px-1 text-[10px] font-semibold text-neutral-600">{tag}</span>}
      <span>{time}</span>
    </p>
  );
}

function ChatAvatar({ who }: { who: Who }) {
  if (who === "sri")
    return (
      <span className="size-9 shrink-0 overflow-hidden rounded-full bg-white ring-2 ring-brand/40 ring-offset-1 md:size-10">
        <Avatar className="size-full" />
      </span>
    );
  if (who === "alex")
    return (
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-neutral-500 to-neutral-800 text-[14px] font-semibold text-white ring-1 ring-black/5 md:size-10">
        A
      </span>
    );
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-neutral-800 text-[12px] font-semibold text-white md:size-10">
      You
    </span>
  );
}
