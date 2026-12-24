import { useState } from "react";
import { photoPath } from "../content/photos";
import type { Star } from "../content/stars";

const TINTS = ["from-fuchsia-600 to-indigo-700", "from-rose-700 to-orange-700", "from-sky-600 to-violet-700", "from-emerald-700 to-cyan-800"];

/** "Miles Davis" is MD, "ABBA" is A. */
const initials = (name: string) => {
  const words = name.replace(/^The /, "").split(" ").filter((w) => /^[\p{L}\p{N}]/u.test(w));
  return [...new Set([words[0], words.length > 1 ? words.at(-1) : undefined])].map((w) => w?.[0]?.toUpperCase() ?? "").join("");
};

/** The star's photo, or a drawn card where there is no open licensed photo or it can't load. */
export function StarPhoto({ star, className, whole, mini, onLoad }: { star: Star; className: string; /** Too small for the name: initials instead. */ mini?: boolean; /** Keep the photo's own shape, so nobody in a group is cut off. */ whole?: boolean; onLoad?: () => void }) {
  const [broken, setBroken] = useState(false);
  const { photo } = star;
  if (photo && !broken) {
    return (
      <img
        src={photoPath(star)}
        alt={star.name}
        loading="lazy"
        draggable={false}
        onLoad={onLoad}
        onError={() => setBroken(true)}
        className={`bg-line object-cover ${whole ? "h-auto max-h-80" : ""} ${className}`}
        // dynamic: every photo has its faces in a different place
        style={{ objectPosition: photo.focus ?? "50% 30%" }}
      />
    );
  }
  const tint = TINTS[[...star.id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % TINTS.length];
  return (
    <div role="img" aria-label={`${star.name}, name card`} className={`flex flex-col items-center justify-center gap-1 overflow-hidden bg-linear-to-br p-2 text-center text-white ${tint} ${whole ? "h-36" : ""} ${className}`}>
      {!mini && <svg viewBox="0 0 24 24" className="h-1/4 max-h-8 fill-white" aria-hidden="true">
        <path d="m12 2 2.9 6.6 7.1.7-5.4 4.7 1.6 7L12 17.3l-6.2 3.7 1.6-7L2 9.3l7.1-.7z" />
      </svg>}
      <span className={`leading-tight font-extrabold break-words ${whole ? "text-2xl" : "text-sm"}`}>{mini ? initials(star.name) : star.name}</span>
    </div>
  );
}

export const creditLine = (star: Star) => (star.photo ? `Photo: ${star.photo.author}, ${star.photo.license}` : "");
