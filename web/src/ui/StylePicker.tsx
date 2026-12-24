import { useState } from "react";
import { MIX, poolOf, type Room, roomOf, splitRoom } from "../content/stars";
import { type MusicStyle, STYLES, styleById, type StyleId } from "../content/styles";

interface Props {
  room: Room | null;
  found: Record<string, number>;
  onPick: (room: Room) => void;
}

const count = (room: Room, found: Props["found"]) => {
  const pool = poolOf(room);
  return `${pool.filter((s) => s.id in found).length} of ${pool.length} found`;
};

export function StyleIcon({ style, className }: { style: MusicStyle; className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`fill-none stroke-current stroke-[1.6] ${className}`} aria-hidden="true">
      <path d={style.icon} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const TILE = "relative overflow-hidden rounded-2xl bg-linear-to-br p-3 text-left text-white outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper active:opacity-85";

/** The first screen: a tile for every style, then its eras. The tiles follow the browse screens of music apps. */
export function StylePicker({ room, found, onPick }: Props) {
  const [open, setOpen] = useState<StyleId | null>(null);
  const style = open && styleById.get(open);
  const now = room ? splitRoom(room) : {};
  if (style) return <Eras style={style} room={room} found={found} onPick={onPick} onBack={() => setOpen(null)} />;
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-3 pb-4 side:pt-2">
      <h2 className="text-2xl font-extrabold tracking-tight side:text-xl">Who's your idol?</h2>
      <p className="mt-0.5 text-sm text-muted">Pick a style. A mystery idol from it texts you, and you guess who it is.</p>
      <p className="mt-0.5 mb-3 text-xs text-muted">A guessing game with clues written in advance. These are not the real stars.</p>
      <div className="grid grid-cols-2 gap-2.5 side:grid-cols-4">
        {STYLES.map((s) => (
          <button key={s.id} type="button" onClick={() => setOpen(s.id)} className={`${TILE} min-h-22 ${s.tint}`}>
            <span className="relative block pr-6 leading-tight font-extrabold">{s.name}</span>
            <span className="relative mt-0.5 block text-xs">{count(s.id, found)}</span>
            {now.style === s.id && <span className="relative mt-1 inline-block rounded-full bg-white px-2 text-[11px] font-bold text-black">Playing</span>}
            <StyleIcon style={s} className="absolute -right-3 -bottom-3 size-16 rotate-12 opacity-45" />
          </button>
        ))}
        <button type="button" onClick={() => onPick(MIX)} className={`${TILE} col-span-2 min-h-16 from-bubble to-violet-800 side:col-span-4`}>
          <span className="block font-extrabold">Surprise me with all styles</span>
          <span className="mt-0.5 block text-xs">
            {count(MIX, found)}
            {room === MIX && ", playing now"}
          </span>
        </button>
      </div>
    </div>
  );
}

function Eras({ style, room, found, onPick, onBack }: { style: MusicStyle; onBack: () => void } & Props) {
  const rows = [{ room: roomOf(style.id), name: "All eras" }, ...style.eras.map((e) => ({ room: roomOf(style.id, e.id), name: e.name }))];
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <button type="button" onClick={onBack} className="flex min-h-12 items-center gap-1 pr-4 pl-2 font-semibold text-accent outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset">
        <svg viewBox="0 0 24 24" className="size-6 fill-none stroke-current stroke-2" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        All styles
      </button>
      <div className={`relative mx-4 overflow-hidden rounded-3xl bg-linear-to-br p-5 text-white side:p-3 ${style.tint}`}>
        <h2 className="relative text-2xl font-extrabold tracking-tight side:text-xl">{style.name}</h2>
        <p className="relative mt-0.5 text-sm">Which years?</p>
        <StyleIcon style={style} className="absolute -right-4 -bottom-5 size-28 rotate-12 opacity-45" />
      </div>
      <ul className="px-4 py-2">
        {rows.map((row) => (
          <li key={row.room} className="border-b border-line last:border-b-0">
            <button type="button" onClick={() => onPick(row.room)} className="flex min-h-15 w-full items-center gap-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset active:bg-panel side:min-h-12">
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{row.name}</span>
                <span className="block text-xs text-muted">{count(row.room, found)}</span>
              </span>
              {room === row.room && <span className="rounded-full bg-tint px-2.5 py-1 text-xs font-bold text-accent">Playing</span>}
              <svg viewBox="0 0 24 24" className="size-5 shrink-0 fill-none stroke-muted stroke-2" aria-hidden="true">
                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
