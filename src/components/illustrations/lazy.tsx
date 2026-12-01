"use client";

import dynamic from "next/dynamic";

/**
 * The section illustrations, code-split. They only ever render inside <LazyMount> (when scrolled
 * near), so their code now downloads at that moment too instead of with the first page load.
 */
export const FigmaCanvas = dynamic(() => import("./FigmaCanvas").then((m) => m.FigmaCanvas), { ssr: false });
export const SlackChat = dynamic(() => import("./SlackChat").then((m) => m.SlackChat), { ssr: false });
export const SliderCard = dynamic(() => import("./SliderCard").then((m) => m.SliderCard), { ssr: false });
export const UpdateFeed = dynamic(() => import("./UpdateFeed").then((m) => m.UpdateFeed), { ssr: false });
export const BrowserMock = dynamic(() => import("./BrowserMock").then((m) => m.BrowserMock), { ssr: false });
export const PhoneLockScreen3D = dynamic(() => import("./PhoneLockScreen3D").then((m) => m.PhoneLockScreen3D), { ssr: false });
export const KeyboardPrompt = dynamic(() => import("./KeyboardPrompt").then((m) => m.KeyboardPrompt), { ssr: false });
export const VideoCall = dynamic(() => import("./VideoCall").then((m) => m.VideoCall), { ssr: false });
export const GlobeAvatars = dynamic(() => import("./GlobeAvatars").then((m) => m.GlobeAvatars), { ssr: false });
