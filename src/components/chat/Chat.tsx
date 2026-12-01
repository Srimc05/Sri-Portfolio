"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useReducedMotion } from "motion/react";
import { getReply, GREETING } from "@/lib/assistant";
import { useLenis } from "@/components/providers/SmoothScroll";
import type { Msg } from "./ChatPanel";

/** The panel UI loads on first open (and is prefetched once the page is idle). */
const loadPanel = () => import("./ChatPanel");
const ChatPanel = dynamic(loadPanel, { ssr: false });

/* ================= context ================= */

type ChatCtx = { open: (firstMessage?: string) => void; close: () => void; isOpen: boolean };
const Ctx = createContext<ChatCtx | null>(null);

/** Open the "Talk to Sri" chat from anywhere: `const chat = useChat(); chat.open("optional question")`. */
export function useChat() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useChat must be used inside <ChatProvider>");
  return c;
}

/**
 * Chat provider: owns the conversation (kept for the whole visit, across pages) and the panel.
 * Every "Talk to Sri" button and the toolbar's Comment tool call `open()`; the hero's Ask bar calls
 * `open(question)` so the question is sent straight away.
 */
export function ChatProvider({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const [isOpen, setIsOpen] = useState(false);
  // the panel mounts on first open and then stays mounted (its exit animation and state need it)
  const [panelWanted, setPanelWanted] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([{ id: 0, role: "assistant", ...GREETING }]);
  const [thinking, setThinking] = useState(false);
  const nextId = useRef(1);
  // Replies are processed one at a time; messages sent meanwhile wait their turn (never dropped).
  const queue = useRef<Promise<void>>(Promise.resolve());

  const respond = useCallback(
    async (clean: string) => {
      setThinking(true);
      const [reply] = await Promise.all([getReply(clean), wait(reduce ? 0 : 650 + Math.random() * 450)]);
      setThinking(false);

      const id = nextId.current++;
      if (reduce) {
        setMessages((m) => [...m, { id, role: "assistant", ...reply }]);
        return;
      }
      // stream it in word by word
      setMessages((m) => [...m, { id, role: "assistant", text: "", streaming: true }]);
      const words = reply.text.split(/(\s+)/);
      let shown = "";
      for (const w of words) {
        shown += w;
        const snapshot = shown;
        setMessages((m) => m.map((x) => (x.id === id ? { ...x, text: snapshot } : x)));
        if (w.trim()) await wait(22 + Math.random() * 26);
      }
      setMessages((m) => m.map((x) => (x.id === id ? { ...x, streaming: false, actions: reply.actions } : x)));
    },
    [reduce],
  );

  const send = useCallback(
    (text: string) => {
      const clean = text.trim();
      if (!clean) return;
      // the visitor's bubble appears immediately; the answer follows after any reply in progress
      setMessages((m) => [...m, { id: nextId.current++, role: "user", text: clean }]);
      queue.current = queue.current.then(() => respond(clean)).catch(() => setThinking(false));
    },
    [respond],
  );

  const open = useCallback(
    (firstMessage?: string) => {
      setPanelWanted(true);
      setIsOpen(true);
      if (firstMessage?.trim()) setTimeout(() => send(firstMessage), 250);
    },
    [send],
  );
  const close = useCallback(() => setIsOpen(false), []);

  // stop the smooth-scroller while the modal is open so the page behind doesn't move
  useEffect(() => {
    if (!lenis) return;
    if (isOpen) lenis.stop();
    else lenis.start();
  }, [isOpen, lenis]);

  // fetch the panel's code quietly once the page has settled, so the first open is instant
  useEffect(() => {
    const id = window.setTimeout(() => {
      if ("requestIdleCallback" in window) window.requestIdleCallback(() => void loadPanel(), { timeout: 4000 });
      else void loadPanel();
    }, 5000);
    return () => window.clearTimeout(id);
  }, []);

  // Stable context value: streaming updates `messages` many times a second, and that must not
  // re-render every "Talk to Sri" button on the page, only the panel.
  const ctx = useMemo(() => ({ open, close, isOpen }), [open, close, isOpen]);

  return (
    <Ctx.Provider value={ctx}>
      {children}
      {panelWanted && (
      <ChatPanel
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        messages={messages}
        thinking={thinking}
        onSend={send}
        onClose={close}
      />
      )}
    </Ctx.Provider>
  );
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
