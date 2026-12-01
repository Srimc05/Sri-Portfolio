"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, CircleCheck, Hash, Loader2, SendHorizontal } from "lucide-react";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Avatar as BrandAvatar } from "@/components/brand/Avatar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

/**
 * SlackChat: illustration for Process step 2, "Development".
 *
 * A Slack-style #daily-updates channel that plays a short scripted exchange:
 * client asks for a motion tweak → Sri replies with a Vercel preview (Building… → Ready)
 * → client approves ("Ship it.") with a 🚀 reaction → deploy bot confirms production.
 * Every message is preceded by a typing indicator; messages fade in; the log auto-scrolls.
 * The inside is built from shadcn/ui parts (Avatar, Badge, Card, Input, Separator), laid out as a
 * plain Slack thread: avatar, name and time, then the text. No chat bubbles.
 *
 * Interactive: visitors can type in the composer. Their message appears and Sri "types"
 * a short reply. Once someone has typed, the script stops looping so their thread stays.
 *
 * Runs only while on screen. Reduced motion: the whole thread renders instantly.
 */

type Who = "tyler" | "sri" | "you" | "bot";
type Msg = {
  id: string;
  who: Who;
  text: string;
  time: string;
  preview?: "building" | "ready";
  reactions?: string[];
};

const PEOPLE: Record<Who, { name: string }> = {
  tyler: { name: "Tyler Durden" },
  you: { name: "You" },
  sri: { name: site.persona },
  bot: { name: "Vercel" },
};

type Step =
  | { kind: "typing"; who: Who; ms: number }
  | { kind: "msg"; msg: Msg }
  | { kind: "patch"; id: string; patch: Partial<Msg> }
  | { kind: "wait"; ms: number };

const SCRIPT: Step[] = [
  { kind: "wait", ms: 500 },
  { kind: "typing", who: "tyler", ms: 1100 },
  {
    kind: "msg",
    msg: { id: "m1", who: "tyler", time: "9:41 AM", text: "Morning, can we bump the hero motion slightly? Feels a touch fast on mobile." },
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
  { kind: "typing", who: "tyler", ms: 1200 },
  { kind: "msg", msg: { id: "m3", who: "tyler", time: "9:46 AM", text: "Perfect, this is exactly the cadence we wanted. Ship it." } },
  { kind: "wait", ms: 450 },
  { kind: "patch", id: "m2", patch: { reactions: ["🚀"] } },
  { kind: "wait", ms: 1100 },
  { kind: "msg", msg: { id: "m4", who: "bot", time: "9:47 AM", text: "hero-spring-v3 deployed to production" } },
];

/** Short canned replies so the composer feels alive. */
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
   * Each replay gets its own id prefix ("r2:m1"). When the thread is cleared, the old rows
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
      className={cn("flex size-full flex-col overflow-hidden rounded-[20px] bg-white shadow-card ring-1 ring-black/[0.04]", className)}
    >
      {/* ---------- header ---------- */}
      <header className="flex items-center gap-2 px-4 py-3 md:px-5">
        <p className="flex items-center gap-0.5 text-[15px] font-semibold tracking-[-0.01em] text-foreground md:text-base">
          <Hash className="size-4 text-muted-foreground" strokeWidth={2.4} />
          daily-updates
        </p>
        <Badge variant="outline" className="font-normal text-muted-foreground">
          Shared channel
        </Badge>
        <span className="ml-auto flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          Live
        </span>
      </header>
      <Separator />

      {/* ---------- messages ---------- */}
      <ol
        ref={log}
        aria-live="polite"
        aria-label="#daily-updates conversation"
        data-lenis-prevent
        className="flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-4 py-4 [scrollbar-width:thin] md:px-5"
      >
        <li className="flex items-center gap-3" aria-hidden>
          <Separator className="flex-1" />
          <span className="text-xs font-medium text-muted-foreground">Today</span>
          <Separator className="flex-1" />
        </li>

        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <Message key={m.id} msg={m} reduce={!!reduce} />
          ))}
          {typing && <TypingRow key={`typing-${typing}`} who={typing} />}
        </AnimatePresence>
      </ol>

      {/* ---------- composer ---------- */}
      <Separator />
      <form onSubmit={send} className="flex items-center gap-2 p-3">
        <label className="sr-only" htmlFor="slack-composer">
          Message #daily-updates
        </label>
        <Input
          id="slack-composer"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={200}
          placeholder="Message #daily-updates"
          autoComplete="off"
          className="h-9 bg-white"
        />
        {/* shadcn Button styling (default variant, icon size) */}
        <button
          type="submit"
          disabled={!draft.trim()}
          aria-label="Send message"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
        >
          <SendHorizontal className="size-4" />
        </button>
      </form>
    </div>
  );
}

/* ================= rows ================= */

const rowIn = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, transition: { duration: 0.15 } },
  transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
} as const;

function Message({ msg, reduce }: { msg: Msg; reduce: boolean }) {
  const person = PEOPLE[msg.who];
  return (
    <motion.li layout={!reduce} {...(reduce ? {} : rowIn)} className="flex items-start gap-3">
      <ChatAvatar who={msg.who} />
      <div className="min-w-0 flex-1">
        <p className="flex items-baseline gap-2">
          <span className="text-sm font-semibold text-foreground">{person.name}</span>
          {msg.who === "bot" && (
            <Badge variant="secondary" className="px-1 py-0 text-[10px] leading-4">
              APP
            </Badge>
          )}
          <span className="text-xs text-muted-foreground">{msg.time}</span>
        </p>

        {msg.who === "bot" ? (
          <p className="mt-1 text-sm leading-relaxed text-ink-2">
            <CircleCheck className="mr-1.5 inline size-4 -translate-y-px align-middle text-emerald-600" aria-hidden />
            <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">hero-spring-v3</code> deployed to
            production
          </p>
        ) : (
          <p className="mt-1 text-sm leading-relaxed text-ink-2">{msg.text}</p>
        )}

        {msg.preview && <PreviewCard status={msg.preview} />}

        <AnimatePresence>
          {msg.reactions?.map((r) => (
            <motion.span
              key={r}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
              className="mt-2 inline-flex"
            >
              <Badge variant="outline" className="rounded-full bg-secondary/60 px-2 font-normal">
                {r} <span className="text-muted-foreground">1</span>
              </Badge>
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
    </motion.li>
  );
}

/** The Vercel link preview under Sri's message: a shadcn Card with a status Badge. */
function PreviewCard({ status }: { status: "building" | "ready" }) {
  return (
    <Card className="mt-2 max-w-sm flex-row items-center gap-3 rounded-lg bg-white px-3 py-2.5 shadow-none">
      <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
        <svg viewBox="0 0 24 24" className="size-3" fill="currentColor" aria-hidden>
          <path d="M12 3l10 18H2z" />
        </svg>
      </span>
      <span className="min-w-0 flex-1">
        <CardTitle className="truncate text-sm">Preview · hero-spring-v3</CardTitle>
        <CardDescription className="mt-1 truncate text-xs">hero-spring-v3.vercel.app</CardDescription>
      </span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={status} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          {status === "building" ? (
            <Badge variant="outline" className="font-normal text-muted-foreground">
              <Loader2 className="animate-spin" /> Building
            </Badge>
          ) : (
            <Badge variant="outline" className="font-normal">
              <Check className="text-emerald-600" strokeWidth={3} /> Ready
            </Badge>
          )}
        </motion.span>
      </AnimatePresence>
    </Card>
  );
}

function TypingRow({ who }: { who: Who }) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      className="flex items-center gap-3"
      aria-label={`${PEOPLE[who].name} is typing`}
    >
      <ChatAvatar who={who} />
      <span className="flex items-center gap-1 rounded-full bg-secondary px-3 py-2.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="typing-dot size-1.5 rounded-full bg-muted-foreground" />
        ))}
      </span>
    </motion.li>
  );
}

/** shadcn Avatar for each participant. */
function ChatAvatar({ who }: { who: Who }) {
  if (who === "sri")
    return (
      <Avatar className="size-8 border">
        <AvatarFallback className="bg-white">
          <BrandAvatar className="size-full" />
        </AvatarFallback>
      </Avatar>
    );
  if (who === "bot")
    return (
      <Avatar className="size-8">
        <AvatarFallback className="bg-primary text-primary-foreground">
          <svg viewBox="0 0 24 24" className="size-3" fill="currentColor" aria-hidden>
            <path d="M12 3l10 18H2z" />
          </svg>
        </AvatarFallback>
      </Avatar>
    );
  return (
    <Avatar className="size-8">
      <AvatarFallback className="bg-secondary text-xs font-medium text-foreground">{who === "tyler" ? "TD" : "You"}</AvatarFallback>
    </Avatar>
  );
}
