/**
 * Proof & Trust content. Edit here; the section updates automatically.
 *
 * Only factual content lives here: the tools and your guarantees.
 */
/**
 * Tools in the orbit, one array per ring (inside → out). Keep it to tools you actually use.
 * Every name needs a glyph in components/proof/ToolIcon.tsx (TypeScript will remind you).
 */
export const toolRings = [
  // design + front end
  ["Figma", "React", "Next.js", "TypeScript", "Tailwind"],
  // motion, back end + data
  ["GSAP", "Three.js", "Node.js", "C#", "Prisma", "PostgreSQL"],
  // Microsoft, cloud + AI
  ["Power Apps", "Power Automate", "SQL Server", "Azure", "AWS", "Vercel", "OpenAI", "Claude"],
] as const;
export const tools = toolRings.flat();
export type Tool = (typeof toolRings)[number][number];

/**
 * Guarantees, typed out in the terminal card: `command` is what gets typed, `output` the line it prints.
 * `title` + `body` are the plain-text version for screen readers. Make sure each one is true.
 */
export const guarantees = [
  {
    title: "Reply within 24h",
    body: "Every message, every weekday.",
    command: "promise reply --within 24h",
    output: "✔ Replies within 24h, every weekday.",
  },
  {
    title: "Fixed price",
    body: "Agreed up front. No surprise invoices.",
    command: "promise price --fixed",
    output: "✔ Agreed up front. No surprise invoices.",
  },
  {
    title: "Unlimited revisions in scope",
    body: "We iterate until it's right.",
    command: "promise revisions --unlimited",
    output: "✔ Unlimited, within the agreed scope.",
  },
  {
    title: "You own everything",
    body: "Code, designs and accounts are yours.",
    command: "promise ownership --all",
    output: "✔ Code, designs and accounts are yours.",
  },
] as const;
