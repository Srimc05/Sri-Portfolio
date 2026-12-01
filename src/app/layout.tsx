import type { Metadata, Viewport } from "next";
import { Geist_Mono, Instrument_Sans } from "next/font/google";
import { site } from "@/lib/site";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { FigmaToolbar } from "@/components/nav/FigmaToolbar";
import { Preloader } from "@/components/intro/Preloader";
import { CursorLoader } from "@/components/cursor/CursorLoader";
import { INTRO_SEEN_KEY } from "@/lib/intro-key";
import { ChatProvider } from "@/components/chat/Chat";
import "./globals.css";

const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});
const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.role}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { title: `${site.name} | ${site.role}`, description: site.description, type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the pre-paint script may add "intro-skip" to <html> before React hydrates
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Skip the intro before first paint on repeat visits in this session (no flash). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("${INTRO_SEEN_KEY}")==="1")document.documentElement.classList.add("intro-skip")}catch(e){}`,
          }}
        />
        <noscript>
          <style>{`[data-hero-title],[data-hero-reveal],[data-reveal]{visibility:visible!important}.intro-overlay{display:none!important}`}</style>
        </noscript>
      </head>
      <body className="font-sans">
        <a
          href="#main"
          className="sr-only z-[100] rounded-lg bg-brand px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <Preloader />
        <CursorLoader />
        <SmoothScroll>
          <ChatProvider>
            {children}
            <FigmaToolbar />
          </ChatProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
