import { starById } from "../content/stars";
import { StarPhoto } from "./StarPhoto";

const TINTS = [
  ["#fbcfe8", "#9d174d"],
  ["#bfdbfe", "#1e3a8a"],
  ["#fde68a", "#78350f"],
  ["#bbf7d0", "#065f46"],
  ["#ddd6fe", "#4c1d95"],
] as const;

/** The same silhouette for everyone, so it gives nothing away. After the reveal, the star's photo. */
export function Avatar({ n, star, className = "size-12" }: { n: number; star?: string; className?: string }) {
  if (star) return <StarPhoto star={starById.get(star)!} mini className={`shrink-0 rounded-full ${className}`} />;
  const [bg, ink] = TINTS[n % TINTS.length]!;
  return (
    <svg viewBox="0 0 64 64" className={`shrink-0 rounded-full ${className}`} aria-hidden="true">
      <rect width="64" height="64" fill={bg} />
      <path d="M10 64c0-13 10-18 22-18s22 5 22 18z" fill={ink} />
      <circle cx="32" cy="29" r="15" fill={ink} />
      <path d="M27.5 25.5c0-6 9.5-6 9.5-.2 0 4-4.7 4-4.7 7.7M32.3 37.2v.1" fill="none" stroke={bg} strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  );
}
