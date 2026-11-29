"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { PageFrame } from "@/components/layout/PageFrame";

/**
 * Route error boundary. If a client-side exception slips through, visitors get this panel
 * (inside the normal frame, with the nav still working) instead of Next's blank
 * "Application error" page.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageFrame>
      <main id="main" className="grid min-h-dvh place-items-center px-4 pt-24">
        <div className="max-w-md text-center">
          <p className="font-mono text-[13px] text-subtle">Something went wrong</p>
          <h1 className="mt-2 text-[clamp(1.8rem,4vw,2.4rem)] leading-tight font-semibold tracking-heading text-heading">
            This page hit a snag.
          </h1>
          <p className="mt-3 text-[17px] leading-[1.6] text-muted">It&apos;s on my side, not yours. Try again, or head back home.</p>
          <div className="mt-8 flex justify-center gap-3">
            <button
              onClick={reset}
              className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-gradient-to-b from-brand-2 to-brand-600 px-5 font-medium text-white shadow-btn-primary"
            >
              <RotateCcw className="size-4" /> Try again
            </button>
            <a href="/" className="inline-flex h-12 items-center rounded-[12px] border-[1.5px] border-neutral-300 bg-white px-5 font-medium text-ink">
              Home
            </a>
          </div>
        </div>
      </main>
    </PageFrame>
  );
}
