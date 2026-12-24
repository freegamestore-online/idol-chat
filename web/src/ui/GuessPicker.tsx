import { useState } from "react";
import { MIX, poolOf, type Room, type Star, splitRoom, starById } from "../content/stars";
import { STYLES, styleById } from "../content/styles";
import { StarPhoto } from "./StarPhoto";

interface Props {
  room: Room;
  wrong: string[];
  /** The style and era to open on, when the idol has already told them. */
  told: { style?: string; era?: string };
  onGuess: (star: string) => void;
  onGiveUp: () => void;
  onClose: () => void;
}

/** "Beyoncé" is found by "beyonce", and "H.O.T." by "hot". */
const plain = (text: string) => text.normalize("NFD").replaceAll(/[\u0300-\u036f.'’]/g, "").toLowerCase();
const fits = (star: Star, words: string) => [star.name, ...star.aliases].some((name) => plain(name).includes(words));

/** A sheet with the stars it could be. A tap selects, the button guesses, so a slip costs nothing. */
export function GuessPicker({ room, wrong, told, onGuess, onGiveUp, onClose }: Props) {
  const pool = poolOf(room);
  const { style, era } = splitRoom(room);
  // All styles: a chip for each. One style: a chip for each era. One era: nothing left to narrow down.
  const chips = room === MIX ? STYLES.map((s) => ({ id: s.id as string, name: s.name })) : era ? [] : styleById.get(style!)!.eras;
  const [chip, setChip] = useState(room === MIX ? told.style : told.era);
  const [words, setWords] = useState("");
  const [star, setStar] = useState<string | null>(null);
  const search = plain(words.trim());
  // A search looks everywhere, so a name isn't missed because of a chip.
  const list = pool.filter((s) => (search ? fits(s, search) : !chip || (room === MIX ? s.style : s.era) === chip));

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex shrink-0 items-center gap-2">
        <h3 className={pool.length > 12 ? "sr-only" : "min-w-0 flex-1 pl-1 text-lg font-extrabold"}>Who is it?</h3>
        {pool.length > 12 && (
          <input
            type="search"
            value={words}
            onChange={(e) => setWords(e.target.value)}
            autoComplete="off"
            aria-label="Search for a star"
            placeholder="Who is it? Search a name"
            className="min-h-11 min-w-0 flex-1 rounded-full border border-line bg-panel px-4 text-base outline-none select-text focus-visible:ring-2 focus-visible:ring-accent"
          />
        )}
        <button type="button" onClick={onClose} aria-label="Back to the chat" className="flex size-11 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent">
          <svg viewBox="0 0 24 24" className="size-8 rounded-full bg-panel stroke-current stroke-2 p-1.5" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      {chips.length > 0 && !search && (
        <div role="group" aria-label={room === MIX ? "Styles" : "Eras"} className="-mx-3 flex shrink-0 gap-1.5 overflow-x-auto overscroll-x-contain px-3 [scrollbar-width:none]">
          {[{ id: undefined, name: "All" }, ...chips].map((c) => (
            <button key={c.name} type="button" aria-pressed={chip === c.id} onClick={() => setChip(c.id)} className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset ${chip === c.id ? "bg-bubble text-white" : "bg-tint text-accent"}`}>
              {c.name}
            </button>
          ))}
        </div>
      )}
      <div key={`${chip}${search}`} className="grid min-h-0 flex-1 grid-cols-4 content-start gap-x-1 gap-y-2 overflow-y-auto overscroll-contain py-1 wide:grid-cols-6 side:grid-cols-3">
        {list.map((s) => {
          const out = wrong.includes(s.id);
          const on = star === s.id;
          return (
            <button key={s.id} type="button" aria-label={s.name} disabled={out} aria-pressed={on} onClick={() => setStar(s.id)} className="group flex min-w-0 flex-col items-center gap-1 outline-none disabled:opacity-35">
              <span className={`relative rounded-full border-3 p-0.5 group-focus-visible:ring-2 group-focus-visible:ring-accent ${on ? "border-bubble" : "border-transparent"}`}>
                <StarPhoto star={s} mini className="size-15 rounded-full side:size-13" />
                {on && (
                  <svg viewBox="0 0 24 24" className="absolute -right-0.5 -bottom-0.5 size-6 rounded-full bg-bubble fill-none stroke-white stroke-3 p-1 ring-2 ring-paper" aria-hidden="true">
                    <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
              <span className={`w-full text-center text-[11px] leading-tight font-semibold break-words ${out ? "line-through" : ""} ${on ? "text-accent" : ""}`}>{s.name}</span>
            </button>
          );
        })}
        {!list.length && <p className="col-span-full py-6 text-center text-sm text-muted">Nobody by that name in this chat's styles and years.</p>}
      </div>
      <div className="flex shrink-0 gap-2">
        <button type="button" onClick={onGiveUp} className="min-h-12 rounded-full px-3 text-sm font-semibold text-muted outline-none focus-visible:ring-2 focus-visible:ring-accent">
          I give up
        </button>
        <button type="button" disabled={!star} onClick={() => star && onGuess(star)} className="min-h-12 min-w-0 flex-1 truncate rounded-full bg-bubble px-4 font-bold text-white outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:bg-panel disabled:text-muted">
          {star ? `It's ${starById.get(star)!.name}` : "Pick a star"}
        </button>
      </div>
    </div>
  );
}
