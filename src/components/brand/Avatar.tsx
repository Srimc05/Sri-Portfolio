/**
 * Sri's mark: a plain "S" monogram on ink. Fills its container, so the parent sets the size and
 * the shape (rounded-full, rounded-md...). Inherits the site font.
 */
export function Avatar({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" fill="#18181b" />
      <text
        x="32"
        y="33"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#fff"
        fontSize="32"
        fontWeight="600"
        letterSpacing="-0.5"
        style={{ fontFamily: "inherit" }}
      >
        S
      </text>
    </svg>
  );
}
