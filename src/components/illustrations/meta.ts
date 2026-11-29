/** Plain metadata for the /lab index (server-safe: no component imports). */
export const illustrations = [
  {
    name: "figma-canvas",
    title: "FigmaCanvas",
    section: "Process · Step 1",
    description: "Faux Figma file: multiplayer cursor selects, resizes and snaps a frame; AirPods battery device.",
  },
  {
    name: "slack-chat",
    title: "SlackChat",
    section: "Process · Step 2",
    description: "Live #daily-updates channel: scripted client exchange with typing, preview build status, reaction and deploy bot. Type to chat.",
  },
  {
    name: "slider-card",
    title: "SliderCard",
    section: "Process · Step 3",
    description: "Dark segmented slider that paints the sentence word by word; tick haptics, snap with spring overshoot, idle demo. Drag or use arrow keys.",
  },
  {
    name: "update-feed",
    title: "UpdateFeed",
    section: "Process · Step 4",
    description: "Project update timeline: cards slide in, checkmarks draw, review flips Pending → Approved, progress ring fills to 100%.",
  },
  {
    name: "browser-mock",
    title: "BrowserMock",
    section: "Services · Card 1",
    description: "macOS browser showing a miniature of this site. Hover: 3D tilt + the inner page scrolls itself. Touch: auto-scroll loop.",
  },
  {
    name: "phone-lock-screen",
    title: "PhoneLockScreen3D",
    section: "Services · Card 2",
    description: "CSS-3D iPhone with SVG ocean wallpaper, live clock and a grouped notification. Tilts to the cursor; hover fans the stack.",
  },
  {
    name: "keyboard-prompt",
    title: "KeyboardPrompt",
    section: "Services · Card 3",
    description: "Glass prompt box over a 3D keyboard: real keys press as prompts type, then the deliverable and a 'Schema / Sitemap / Core Web Vitals' checklist pop in.",
  },
  {
    name: "video-call",
    title: "VideoCall",
    section: "Services · Card 4",
    description: "Strategy call: client portrait, turn-taking speakers with waveform + captions, REC timer, toggles. Drag the self-view; it snaps to corners.",
  },
  {
    name: "globe-avatars",
    title: "GlobeAvatars",
    section: "Services · Card 5",
    description: "Aceternity 3D Globe (R3F): night-lights Earth, violet atmosphere, client avatars pinned to cities. Drag to spin; lazy-loaded.",
  },
] as const;

export type IllustrationName = (typeof illustrations)[number]["name"];
