"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, ArrowUpRight, CalendarDays, Mail, X } from "lucide-react";
import { site, whatsappUrl } from "@/lib/site";
import { SUGGESTIONS, type ChatAction, type Reply } from "@/lib/assistant";
import { useLenis } from "@/components/providers/SmoothScroll";
import { Avatar } from "@/components/brand/Avatar";
import { cn } from "@/lib/utils";

/**
 * The chat panel itself (dialog, bubbles, composer). Split from Chat.tsx so it is only downloaded
 * when the visitor first opens the chat (or quietly, once the page is idle), not on page load.
 */

export type Msg = { id: number; role: "user" | "assistant"; text: string; actions?: Reply["actions"]; streaming?: boolean };

export default function ChatPanel({
  isOpen,
  onOpenChange,
  messages,
  thinking,
  onSend,
  onClose,
}: {
  isOpen: boolean;
  onOpenChange: (o: boolean) => void;
  messages: Msg[];
  thinking: boolean;
  onSend: (t: string) => void;
  onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState("");
  const userHasAsked = messages.some((m) => m.role === "user");

  useEffect(() => {
    const el = list.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [messages, thinking, reduce]);

  const runAction = (a: ChatAction) => {
    if (a.kind === "book") window.open(site.bookingUrl || whatsappUrl || "#", "_blank", "noopener");
    if (a.kind === "email") window.location.href = `mailto:${site.email}`;
    if (a.kind === "work") {
      onClose();
      if (pathname === "/") setTimeout(() => (lenis ? lenis.scrollTo("#work", { offset: -16 }) : document.getElementById("work")?.scrollIntoView()), 250);
      else router.push("/#work");
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSend(draft);
    setDraft("");
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {isOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-[160] bg-neutral-950/25 backdrop-blur-[2px] md:bg-neutral-950/10 md:backdrop-blur-none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              />
            </Dialog.Overlay>
            <Dialog.Content
              asChild
              forceMount
              onOpenAutoFocus={(e) => {
                e.preventDefault();
                input.current?.focus({ preventScroll: true });
              }}
            >
              <motion.div
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98, transition: { duration: 0.18 } }}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className="fixed inset-2 z-[170] flex origin-bottom-right flex-col overflow-hidden rounded-[22px] bg-white shadow-[0_40px_90px_-30px_rgb(15_23_42_/_0.55),0_0_0_1px_rgb(0_0_0_/_0.06)] outline-none md:inset-auto md:right-6 md:bottom-6 md:h-[min(660px,calc(100dvh-48px))] md:w-[400px]"
              >
                {/* header */}
                <div className="flex items-center gap-3 border-b border-neutral-100 px-4 py-3.5">
                  <span className="relative">
                    <span className="block size-10 overflow-hidden rounded-full bg-white ring-2 ring-brand">
                      <Avatar className="size-full" />
                    </span>
                    <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full bg-emerald-500 ring-2 ring-white" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <Dialog.Title className="text-[16px] font-semibold text-ink">{site.persona}</Dialog.Title>
                    <Dialog.Description className="text-[13px] text-muted">Designer & developer · replies within 24h</Dialog.Description>
                  </div>
                  <Dialog.Close
                    aria-label="Close chat"
                    className="grid size-9 place-items-center rounded-full text-ink-2 transition-colors hover:bg-neutral-100"
                  >
                    <X className="size-5" />
                  </Dialog.Close>
                </div>

                {/* messages */}
                <div
                  ref={list}
                  data-lenis-prevent
                  role="log"
                  aria-live="polite"
                  aria-label={`Conversation with ${site.persona}`}
                  className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-neutral-50/70 px-4 py-5"
                >
                  {messages.map((m) => (
                    <Bubble key={m.id} msg={m} onAction={runAction} reduce={!!reduce} />
                  ))}
                  {thinking && <Thinking />}
                  {!userHasAsked && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {SUGGESTIONS.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => onSend(s)}
                          className="rounded-full bg-white px-3 py-1.5 text-[13.5px] font-medium text-ink-2 ring-1 ring-line transition-colors hover:text-brand hover:ring-brand/40"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* composer */}
                <form onSubmit={submit} className="border-t border-neutral-100 p-3">
                  <label className="flex items-center gap-2 rounded-[14px] border border-neutral-200 bg-white py-1.5 pr-1.5 pl-3.5 transition-[border-color,box-shadow] focus-within:border-brand/50 focus-within:shadow-[0_0_0_3px_rgb(91_20_255_/_0.12)]">
                    <span className="sr-only">Message {site.persona}</span>
                    <input
                      ref={input}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      maxLength={500}
                      placeholder={`Ask ${site.persona} anything…`}
                      className="min-w-0 flex-1 bg-transparent py-1.5 text-[15px] text-ink outline-none placeholder:text-subtle"
                      autoComplete="off"
                    />
                    <button
                      type="submit"
                      disabled={!draft.trim()}
                      aria-label="Send"
                      className="grid size-9 place-items-center rounded-[10px] bg-gradient-to-b from-brand-2 to-brand-600 text-white transition-[filter,opacity] hover:brightness-110 disabled:opacity-40"
                    >
                      <ArrowUp className="size-4" strokeWidth={2.6} />
                    </button>
                  </label>
                  {site.email && (
                    <p className="mt-2 text-center text-[11.5px] text-subtle">
                      Prefer email? <a href={`mailto:${site.email}`} className="font-medium text-ink-2 hover:text-brand">{site.email}</a>
                    </p>
                  )}
                </form>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

const ACTION_ICON = { book: CalendarDays, email: Mail, work: ArrowUpRight } as const;

function Bubble({ msg, onAction, reduce }: { msg: Msg; onAction: (a: ChatAction) => void; reduce: boolean }) {
  const me = msg.role === "user";
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className={cn("flex gap-2", me ? "justify-end" : "items-end")}
    >
      {!me && (
        <span className="size-7 shrink-0 overflow-hidden rounded-full bg-white ring-1 ring-line">
          <Avatar className="size-full" />
        </span>
      )}
      <div className={cn("max-w-[85%]", me && "flex justify-end")}>
        <div
          className={cn(
            "rounded-[18px] px-3.5 py-2.5 text-[14.5px] leading-[1.55]",
            me
              ? "rounded-br-[6px] bg-gradient-to-br from-brand to-brand-2 text-white"
              : "rounded-bl-[6px] bg-white text-ink ring-1 ring-line",
          )}
        >
          {msg.text}
          {msg.streaming && <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-brand" />}
        </div>
        {!!msg.actions?.length && (
          <div className="mt-2 flex flex-wrap gap-2">
            {msg.actions.map((a) => {
              const Icon = ACTION_ICON[a.kind];
              return (
                <button
                  key={a.label}
                  type="button"
                  onClick={() => onAction(a)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors",
                    a.kind === "book"
                      ? "bg-ink text-white hover:bg-brand"
                      : "bg-white text-ink ring-1 ring-line hover:text-brand hover:ring-brand/40",
                  )}
                >
                  <Icon className="size-3.5" /> {a.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function Thinking() {
  return (
    <div className="flex items-end gap-2" aria-label={`${site.persona} is typing`}>
      <span className="size-7 shrink-0 overflow-hidden rounded-full bg-white ring-1 ring-line">
        <Avatar className="size-full" />
      </span>
      <span className="flex items-center gap-1 rounded-[18px] rounded-bl-[6px] bg-white px-3.5 py-3 ring-1 ring-line">
        {[0, 1, 2].map((i) => (
          <span key={i} className="typing-dot size-1.5 rounded-full bg-neutral-400" />
        ))}
      </span>
    </div>
  );
}
