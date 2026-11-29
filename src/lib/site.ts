/**
 * Brand variables: the one place to change name, links and copy.
 * Everything in the UI reads from here.
 */
export const site = {
  name: "Sri",
  /** The persona shown on "Talk to …" buttons, chat bubbles, cursor label, etc. */
  persona: "Sri",
  role: "UI/UX designer & front-end developer",
  tagline: "Design-led interfaces that earn trust in the first scroll",
  description:
    "Sri is a freelance UI/UX designer and front-end developer building custom sites with clear hierarchy, intentional motion, and performance that holds up.",
  url: "https://example.com", // TODO: your production domain
  /** Leave empty until real: every email link/button hides itself and WhatsApp is used instead. */
  email: "srimcatwork@gmail.com" as string,
  /** Leave empty until real: "Book a call" actions open WhatsApp instead. */
  bookingUrl: "" as string, // TODO: your Cal.com link
  /**
   * WhatsApp number in international format, digits only (e.g. "91XXXXXXXXXX").
   * Empty = the hero WhatsApp button falls back to the on-site chat.
   */
  whatsapp: "919176030110",
  whatsappMessage: "Hi Sri, I found your portfolio and would like to talk about a website.",
  /** Footer clock. IANA zone, e.g. "Asia/Kolkata", "Europe/London". */
  timeZone: "Asia/Kolkata", // TODO: confirm
  /** Footer availability badge, e.g. "December 2026". Set to null to hide it. */
  availableFrom: null as string | null,
  /** Profile URLs. Empty ones are hidden in the footer. */
  socials: {
    github: "https://github.com/Srimc05" as string,
    linkedin: "https://www.linkedin.com/in/sri-sudhan-mc-97430b248/" as string,
    instagram: "https://www.instagram.com/_srii.__05/" as string,
  },
  // in page order
  nav: [
    { label: "Process", href: "#process" },
    { label: "Services", href: "#services" },
    { label: "Work", href: "#work" },
  ],
} as const;

export type NavItem = (typeof site.nav)[number];

/** wa.me link with the ready-made message, or null if no number is set. */
export const whatsappUrl = site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(site.whatsappMessage)}` : null;

/** Section anchors are in-page on the home page and "/#id" everywhere else. */
export const sectionHref = (hash: string, pathname: string | null) => (pathname === "/" ? hash : `/${hash}`);
