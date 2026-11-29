/**
 * Sample-content switch.
 *
 * Anything marked `placeholder: true` (sample case studies, stats, testimonials) is shown while
 * developing so the design can be judged, but is LEFT OUT of production builds. Invented proof can
 * never go live by accident: if every item in a block is a sample, the block doesn't render at all.
 *
 * To preview production behaviour locally: `npm run build && npm start`.
 */
export const SHOW_SAMPLES = process.env.NODE_ENV !== "production";

export function visible<T extends { placeholder?: boolean }>(items: T[]): T[] {
  return SHOW_SAMPLES ? items : items.filter((i) => !i.placeholder);
}
