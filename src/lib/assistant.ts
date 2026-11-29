import { site } from "./site";

/**
 * The "Talk to Sri" assistant's brain, mock version.
 *
 * `getReply` is the only thing the chat UI calls. To go live with a real model later, replace its
 * body with a `fetch("/api/chat", …)` to a route handler that calls your LLM, and keep returning
 * the same `Reply` shape. Nothing in the UI needs to change.
 */

export type ChatAction =
  | { kind: "book"; label: string }
  | { kind: "email"; label: string }
  | { kind: "work"; label: string };

export type Reply = { text: string; actions?: ChatAction[] };

export const SUGGESTIONS = [
  "What's your process?",
  "How much for a landing page?",
  "How fast can you ship?",
  "Book a call",
] as const;

export const GREETING: Reply = {
  text: `Hi, I'm ${site.persona}. Ask me anything about working together, or pick a question below.`,
};

// "Book" opens the booking page, or WhatsApp until one is set; "Email" only exists once an email is set.
const BOOK: ChatAction = { kind: "book", label: site.bookingUrl ? "Book a 20-min call" : "Message me on WhatsApp" };
const EMAIL: ChatAction | null = site.email ? { kind: "email", label: "Email me" } : null;
const acts = (...a: (ChatAction | null)[]) => a.filter((x): x is ChatAction => !!x);
const WORK: ChatAction = { kind: "work", label: "See my work" };

type Rule = { test: RegExp; reply: () => Reply };

const RULES: Rule[] = [
  {
    test: /\b(book|call|meet|meeting|schedule|chat live|talk)\b/i,
    reply: () => ({
      text: site.bookingUrl
        ? "Let's do it. Pick any slot that suits you. It's a relaxed 20 minutes: you tell me what you're building, I'll tell you how I'd approach it and what it would take."
        : "Let's do it. Message me on WhatsApp and we'll set up a relaxed 20-minute call: you tell me what you're building, I'll tell you how I'd approach it and what it would take.",
      actions: acts(BOOK, EMAIL),
    }),
  },
  {
    test: /\b(price|pricing|cost|how much|budget|quote|rate|charge|\$|₹|€|£)\b/i,
    reply: () => ({
      text: "Every project is fixed-price, agreed before any work starts, so there are no surprise invoices. The number depends on scope: a focused landing page is very different from a multi-page product site. The fastest way to an exact quote is a short call.",
      actions: acts(BOOK, EMAIL),
    }),
  },
  {
    test: /\b(process|how do you work|approach|steps|workflow)\b/i,
    reply: () => ({
      text: "Four stages: (1) Design, pixel-level in Figma, (2) Development with Next.js and a modern stack, (3) Microinteractions that make it feel alive, and (4) Communication, with daily updates and a live preview link you can open anytime. Nothing gets lost in the handoff because there isn't one: I design and build.",
      actions: [WORK, BOOK],
    }),
  },
  {
    test: /\b(how (fast|long|quick)|timeline|deadline|when can|turnaround|weeks?|days?)\b/i,
    reply: () => ({
      text: "A landing page usually ships in 1–2 weeks; a full multi-page site in 3–5. You'll see a first preview within the week, and fresh previews in our channel every day after that.",
      actions: [BOOK],
    }),
  },
  {
    test: /\b(available|availability|free|start|capacity|book you)\b/i,
    reply: () => ({
      text: site.availableFrom
        ? `I'm taking on new projects from ${site.availableFrom}. Message me with what you need and I'll confirm a start date.`
        : "I'm currently booked, but let's talk. I can tell you exactly when a spot opens up.",
      actions: acts(BOOK, EMAIL),
    }),
  },
  {
    test: /\b(stack|tech|next\.?js|react|framework|cms|tailwind|gsap|three|power ?apps|power ?automate|c#|\.net|prisma|database|sql|postgres|aws|azure|ai|openai|claude)\b/i,
    reply: () => ({
      text: "Figma for design; React, Next.js, TypeScript and Tailwind for the front end; GSAP, Motion and Three.js for animation. On the back end, Node.js or C# with Prisma, PostgreSQL or SQL Server. Power Apps and Power Automate for internal tools and workflows, OpenAI and Claude for AI features, hosted on Vercel, AWS or Azure.",
    }),
  },
  {
    test: /\b(redesign|existing|revamp|refresh|improve|audit|optimi[sz]e)\b/i,
    reply: () => ({
      text: "Happy to. I usually start with a quick audit of your current site: what's slowing it down, where visitors drop off, and what's hurting trust. Then we decide together whether it needs a polish or a rebuild.",
      actions: [BOOK],
    }),
  },
  {
    test: /\b(seo|google|rank|chatgpt|perplexity|search)\b/i,
    reply: () => ({
      text: "SEO is built in, not bolted on: clean semantics, structured data, fast pages and answer-first copy, so Google and AI assistants like ChatGPT and Perplexity can understand your site and point people to it.",
    }),
  },
  {
    test: /\b(work|portfolio|examples?|case stud(y|ies)|projects?)\b/i,
    reply: () => ({ text: "Here's recent work, each with a link to the live site.", actions: [WORK] }),
  },
  {
    test: /^\s*(hi|hey|hello|yo|hola|namaste|good (morning|afternoon|evening))\b/i,
    reply: () => ({ text: "Hi! What are you building: a new site, a redesign, or something in between?" }),
  },
];

const FALLBACK: Reply = {
  text: "Good question, and one that's easier to answer properly in a quick conversation. Message me and I'll get back to you within 24 hours.",
  actions: acts(BOOK, EMAIL),
};

/** Returns the assistant's reply. Async so it can become a real API call without UI changes. */
export async function getReply(message: string): Promise<Reply> {
  const rule = RULES.find((r) => r.test.test(message));
  return rule ? rule.reply() : FALLBACK;
}
