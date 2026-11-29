"use client";

import { useState, type ComponentType } from "react";
import { RotateCcw } from "lucide-react";
import { FigmaCanvas } from "@/components/illustrations/FigmaCanvas";
import { SlackChat } from "@/components/illustrations/SlackChat";
import { SliderCard } from "@/components/illustrations/SliderCard";
import { UpdateFeed } from "@/components/illustrations/UpdateFeed";
import { BrowserMock } from "@/components/illustrations/BrowserMock";
import { PhoneLockScreen3D } from "@/components/illustrations/PhoneLockScreen3D";
import { KeyboardPrompt } from "@/components/illustrations/KeyboardPrompt";
import { VideoCall } from "@/components/illustrations/VideoCall";
import { GlobeAvatars } from "@/components/illustrations/GlobeAvatars";
import type { IllustrationName } from "@/components/illustrations/meta";

const registry: Record<IllustrationName, ComponentType> = {
  "figma-canvas": FigmaCanvas,
  "slack-chat": SlackChat,
  "slider-card": SliderCard,
  "update-feed": UpdateFeed,
  "browser-mock": BrowserMock,
  "phone-lock-screen": PhoneLockScreen3D,
  "keyboard-prompt": KeyboardPrompt,
  "video-call": VideoCall,
  "globe-avatars": GlobeAvatars,
};

const SIZES = [
  { label: "Panel", w: "100%" },
  { label: "768", w: "768px" },
  { label: "375", w: "375px" },
];

/** Renders one illustration alone, with replay and width presets for inspection. */
export function LabStage({ name }: { name: IllustrationName }) {
  const Component = registry[name];
  const [key, setKey] = useState(0);
  const [size, setSize] = useState(SIZES[0]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {SIZES.map((s) => (
          <button
            key={s.label}
            onClick={() => setSize(s)}
            className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
              size.label === s.label ? "border-ink bg-ink text-white" : "border-line bg-white hover:bg-neutral-50"
            }`}
          >
            {s.label}
          </button>
        ))}
        <button
          onClick={() => setKey((k) => k + 1)}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium hover:bg-neutral-50"
        >
          <RotateCcw className="size-4" /> Replay
        </button>
      </div>
      <div className="mx-auto overflow-hidden rounded-[24px] bg-checker ring-1 ring-line transition-[max-width] duration-500" style={{ maxWidth: size.w }}>
        <div className="h-[clamp(340px,52vw,620px)] p-6 sm:p-10">
          <Component key={key} />
        </div>
      </div>
    </div>
  );
}
