import { clueWiki, cluesOf } from "../content/facts";
import { commonsPage, licenseUrl } from "../content/commons";
import { poolOf, roomName, roomOf, type Star, STARS, starById, wikiUrl } from "../content/stars";
import { STYLES } from "../content/styles";
import { MAX_SCORE, TOTAL_STARS } from "../game/engine";
import { creditLine, StarPhoto } from "./StarPhoto";

function Score({ n, className }: { n: number; className: string }) {
  return (
    <span role="img" aria-label={`${n} of ${MAX_SCORE} stars`} className={`block text-accent ${className}`}>
      {"★".repeat(n)}
      <span className="text-muted">{"☆".repeat(MAX_SCORE - n)}</span>
    </span>
  );
}

/** The stars the player has found, each with a page of clues and sources, and the photo credits. */
export function Scrapbook({ found, page, onPage }: { found: Record<string, number>; page: string | null; onPage: (id: string | null) => void }) {
  const star = page && page in found ? starById.get(page) : undefined;
  if (star) return <StarPage key={star.id} star={star} score={found[star.id]!} onBack={() => onPage(null)} />;

  const stars = STARS.filter((s) => s.id in found);
  const hidden = TOTAL_STARS - stars.length;
  const got = (style: (typeof STYLES)[number]["id"]) => poolOf(style).filter((s) => s.id in found).length;
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-3 pb-4">
      <h2 className="text-2xl font-extrabold tracking-tight side:text-xl">Scrapbook</h2>
      <p className="mt-0.5 text-sm text-muted">
        {hidden === 0 ? "You found every star!" : stars.length ? `${hidden} still hidden.` : "Empty for now. Every star you guess right is kept here, with all their clues."}
      </p>
      <progress value={stars.length} max={TOTAL_STARS} aria-label="Stars found" className="mt-2 block h-2 w-full appearance-none overflow-hidden rounded-full bg-line [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-bubble [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-bubble" />

      {[...STYLES].sort((a, b) => Number(got(b.id) > 0) - Number(got(a.id) > 0)).map((style) => {
        const pool = poolOf(style.id);
        const mine = pool.filter((s) => s.id in found);
        return (
          <section key={style.id} aria-label={style.name} className="mt-4 border-t border-line pt-3">
            <h3 className="flex items-baseline justify-between gap-2 font-bold">
              {style.name}
              <span className="text-xs font-semibold text-muted">
                {mine.length} of {pool.length}
              </span>
            </h3>
            {mine.length > 0 && (
              <ul className="mt-2 grid grid-cols-3 gap-2 side:grid-cols-6">
                {mine.map((s) => (
                  <li key={s.id}>
                    <button type="button" onClick={() => onPage(s.id)} aria-label={s.name} className="block w-full overflow-hidden rounded-2xl bg-panel pb-2 text-center outline-none focus-visible:ring-2 focus-visible:ring-accent active:opacity-80">
                      <StarPhoto star={s} className="aspect-square w-full" />
                      <span className="mt-1.5 block truncate px-1 text-xs font-bold">{s.name}</span>
                      <Score n={found[s.id]!} className="text-[11px] leading-tight" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}

      <section className="mt-6">
        <h3 className="mb-2 text-sm font-bold text-muted">Photo credits</h3>
        <p className="mb-2 text-xs text-muted">All photos come from Wikimedia Commons and are shown smaller and cropped. Stars without an open licensed photo have a drawn card.</p>
        <ul className="flex flex-col gap-1.5 text-xs">
          {STARS.filter((s) => s.photo).map((s) => (
            <li key={s.id}>
              <span className="font-semibold">{s.name}:</span> {s.photo!.author},{" "}
              {licenseUrl(s.photo!.license) ? (
                <a href={licenseUrl(s.photo!.license)} target="_blank" rel="noreferrer" className="text-accent underline">{s.photo!.license}</a>
              ) : (
                s.photo!.license
              )}
              ,{" "}
              <a href={commonsPage(s.photo!.file)} target="_blank" rel="noreferrer" className="text-accent underline">original</a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function StarPage({ star, score, onBack }: { star: Star; score: number; onBack: () => void }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <button type="button" onClick={onBack} className="flex min-h-12 items-center gap-1 pr-4 pl-2 font-semibold text-accent outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset">
        <svg viewBox="0 0 24 24" className="size-6 fill-none stroke-current stroke-2" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        All stars
      </button>
      <div className="flex flex-col gap-4 px-4 pb-5">
        <figure className="mx-auto w-full max-w-sm overflow-hidden rounded-3xl bg-panel">
          <StarPhoto star={star} whole className="w-full" />
          {star.photo && <figcaption className="px-3 py-1.5 text-[11px] text-muted">{creditLine(star)}</figcaption>}
        </figure>
        <div className="text-center">
          <h2 className="text-2xl font-extrabold tracking-tight">{star.name}</h2>
          <p className="text-sm text-muted">{roomName(roomOf(star.style, star.era))}</p>
          <Score n={score} className="text-lg" />
        </div>
        <section className="rounded-2xl bg-panel p-4">
          <h3 className="mb-2 text-xs font-bold text-muted">The clues, as the game wrote them</h3>
          <ul className="flex flex-col divide-y divide-line text-sm">
            {cluesOf(star.id).map((x) => (
              <li key={x.id} className="py-2 first:pt-0 last:pb-0">
                {x.text}{" "}
                <a href={wikiUrl(clueWiki(x))} target="_blank" rel="noreferrer" className="text-accent underline">Source</a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
