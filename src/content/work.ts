/**
 * Selected Work: every case study on the site comes from this file.
 *
 * Only `slug`, `title`, `client`, `summary`, `tags`, `accent` and `cover` are required. Every other
 * field is optional, and the card and case-study page only render the parts that are filled in,
 * so never invent numbers or quotes to fill a gap: leave the field out until you have the real thing.
 *
 * Images live in /public/work/<slug>/ and are referenced as "/work/<slug>/file.png".
 */

export type Cover =
  /** `position` is the CSS object-position used when the frame crops the image (default "center"). */
  | { type: "image"; src: string; alt: string; position?: string }
  | { type: "mock"; variant: "dashboard" | "mobile" | "landing" | "legacy" };

export type Metric = {
  /** Final value. */
  value: number;
  /** Optional starting value, for before → after metrics like "2.1s → 0.8s". */
  from?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label: string;
};

export type CaseStudy = {
  slug: string;
  title: string;
  client: string;
  summary: string;
  tags: string[];
  /** Brand colour for this project's badges, bullets and diagram. */
  accent: string;
  cover: Cover;
  /** Public URL of the shipped site. Swap for the custom domain when it's live. */
  liveUrl?: string;
  role?: string;
  year?: string;
  timeline?: string;
  /** The headline number on the card (only if it's real and measured). */
  metric?: Metric;
  /** Up to three numbers for the case-study page. */
  metrics?: Metric[];
  problem?: string[];
  process?: { title: string; body: string }[];
  /** What was built. */
  solution?: string[];
  results?: string[];
  beforeAfter?: { before: Cover; after: Cover; caption: string };
  /** Steps for the animated flow diagram (shown under the process). */
  flow?: string[];
  /** Extra screenshots, shown under "What I built". Desktop shots are 16:10, phone shots 390×844. */
  gallery?: { src: string; alt: string; caption: string; device: "desktop" | "phone" }[];
  /** Only with the client's permission. */
  quote?: { text: string; name: string; role: string };
  /** Sample content: shows a "Sample" badge and is hidden in production builds. */
  placeholder?: boolean;
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "hari-shankar-builders",
    title: "Hari Shankar Builders",
    client: "Hari Shankar Builders",
    role: "Design · Development · SEO",
    year: "2026",
    timeline: "2 weeks",
    summary: "Taking a Chennai builder, trusted since 2001, online to reach customers across Tamil Nadu.",
    tags: ["Construction", "React", "Tailwind CSS", "SEO"],
    accent: "#7c1cff",
    liveUrl: "https://builder-orcin-kappa.vercel.app/", // TODO: custom domain when it's live
    cover: {
      type: "image",
      src: "/work/hari-shankar-builders/cover.webp",
      position: "center top", // any crop eats the empty lawn at the bottom, never the nav
      alt: "Hari Shankar Builders homepage: a modern house at dusk behind the headline “Building Trust. Creating Homes.”",
    },
    problem: [
      "Hari Shankar Builders has been building in Chennai since 2001 and has completed over 50 projects, but the business had no presence online. New customers found them through word of mouth or not at all.",
      "They wanted a website that would bring in customers from across Tamil Nadu: one that shows the quality of their work, explains how they build, and makes asking for a quote effortless.",
    ],
    process: [
      { title: "Research", body: "Looked at what people need before they call a builder: proof of past work, a clear process, and an easy way to get in touch." },
      { title: "Wireframes", body: "Mapped seven pages and the shortest path from a first visit to a quote request, before any visual design." },
      { title: "Design", body: "An image-led layout with one accent colour, so the buildings carry each page and the quote button is always easy to find." },
      { title: "Build", body: "React and Tailwind CSS on Vite, responsive from phone to desktop, with a scroll-driven animation for the construction process." },
      { title: "Launch", body: "Search basics in place (a descriptive title, meta description and clean heading structure), then deployed on Vercel." },
    ],
    flow: ["Research", "Wireframes", "Design", "Build", "Launch"],
    solution: [
      "Seven pages: Home, About, Services, Projects, Our Process, Blog and Contact.",
      "A free-quote form, one click away in the header of every page, that asks for exactly what the team needs to call back: name, phone, location, construction type and a short description.",
      "Projects can be filtered by residential, commercial and industrial, and each one has its own page with the location, category, completion year and built-up area.",
      "The process section walks through seven stages, from the first consultation to the handover, and draws each one as you scroll.",
      "Fully responsive: on phones the navigation collapses into a menu, service cards become a swipeable row, and the calls to action go full width.",
    ],
    gallery: [
      { device: "desktop", src: "/work/hari-shankar-builders/services.webp", caption: "Services", alt: "Services section: four construction services listed beside a photo of a residential project." },
      { device: "desktop", src: "/work/hari-shankar-builders/project-page.webp", caption: "Project page", alt: "The Courtyard Residence project page with location, category, completion year and built-up area." },
      { device: "desktop", src: "/work/hari-shankar-builders/process.webp", caption: "Scroll-driven process", alt: "Process section at stage 4 of 7, with an animated line drawing of a building, an estimate and a permit." },
      { device: "desktop", src: "/work/hari-shankar-builders/quote-form.webp", caption: "Free-quote form", alt: "Quote form asking for name, phone, email, project location, construction type and a description." },
      { device: "phone", src: "/work/hari-shankar-builders/phone-home.webp", caption: "Home", alt: "Home page on a phone: headline, intro and two full-width buttons." },
      { device: "phone", src: "/work/hari-shankar-builders/phone-services.webp", caption: "Services", alt: "Services on a phone as a swipeable row of cards." },
      { device: "phone", src: "/work/hari-shankar-builders/phone-projects.webp", caption: "Projects", alt: "Projects page on a phone with category filters and the first project card." },
    ],
    // TODO (from Sri): results + metrics (Lighthouse / enquiries) once the site is complete.
  },
];

import { visible } from "./samples";

/** Case studies that should render (samples are dropped in production builds). */
export const publishedCaseStudies = () => visible(caseStudies);
export const getCaseStudy = (slug: string) => publishedCaseStudies().find((c) => c.slug === slug);
