/**
 * sessionStorage key: the intro plays once per browser session.
 * Kept in a plain (non-"use client") module so the server layout's inline script gets the
 * actual string. Importing it from a "use client" file yields a client reference instead.
 */
export const INTRO_SEEN_KEY = "sri-intro-seen";
