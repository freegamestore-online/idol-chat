import { poolOf, type Room, roomName, starById } from "../content/stars";
import { MAX_SCORE, SLOTS, scoreOf, titleOf } from "../game/engine";
import type { Save, Slot } from "../game/types";
import { Avatar } from "./Avatar";
import { StarPhoto } from "./StarPhoto";

interface Props {
  save: Save;
  room: Room;
  open: Slot | null;
  onOpen: (slot: Slot) => void;
  onStar: (id: string) => void;
  onStyles: () => void;
}

export function Inbox({ save, room, open, onOpen, onStar, onStyles }: Props) {
  const pool = new Set(poolOf(room).map((s) => s.id));
  // The newest find comes first.
  const found = Object.keys(save.found).filter((id) => pool.has(id)).reverse();
  const hidden = pool.size - found.length;
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <div className="flex items-center gap-3 px-4 pt-2 side:pt-1">
        <h2 className="text-2xl font-extrabold tracking-tight side:text-xl">Chats</h2>
        <button type="button" onClick={onStyles} aria-label={`${roomName(room)}. Change style`} className="ml-auto flex min-h-11 min-w-0 items-center gap-1 rounded-full bg-tint px-4 text-sm font-bold text-accent outline-none focus-visible:ring-2 focus-visible:ring-accent active:opacity-70">
          <span className="truncate">{roomName(room)}</span>
          <svg viewBox="0 0 24 24" className="size-4 shrink-0 fill-none stroke-current stroke-[2.5]" aria-hidden="true">
            <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <p className="px-4 pt-0.5 text-xs text-muted">
        A guessing game with clues written in advance. These are not the real stars, and no star has anything to do with it.
      </p>

      <ul aria-label="Stars you found" className="flex gap-3 overflow-x-auto overscroll-x-contain px-4 pt-3 pb-2 [scrollbar-width:none] side:hidden">
        {found.map((id) => (
          <li key={id}>
            <button type="button" onClick={() => onStar(id)} aria-label={`Scrapbook: ${starById.get(id)!.name}`} className="group flex w-16 flex-col items-center gap-1 outline-none">
              <span className="rounded-full bg-linear-to-tr from-amber-400 via-bubble to-violet-600 p-0.5 group-focus-visible:ring-2 group-focus-visible:ring-accent">
                <span className="block rounded-full bg-paper p-0.5">
                  <StarPhoto star={starById.get(id)!} mini className="size-13 rounded-full" />
                </span>
              </span>
              <span className="w-full truncate text-center text-[11px]">{starById.get(id)!.name}</span>
            </button>
          </li>
        ))}
        {hidden > 0 && (
          <li className="flex w-16 shrink-0 flex-col items-center gap-1">
            <span className="flex size-15 items-center justify-center rounded-full border-2 border-dashed border-line text-lg font-extrabold text-muted">{hidden}</span>
            <span className="text-[11px] text-muted">to find</span>
          </li>
        )}
      </ul>

      <ul className="pb-2">
        {SLOTS.map((slot) => {
          const chat = save.chats[slot];
          const unread = chat.log.length - chat.read;
          const revealed = chat.status !== "open" && !unread;
          // The preview shows the newest line that has arrived, or the waiting one.
          const last = chat.log[unread > 0 ? chat.read : chat.log.length - 1];
          const status = !revealed ? (chat.started ? "Guessing" : "New") : chat.status === "won" ? "★".repeat(scoreOf(chat)) + "☆".repeat(MAX_SCORE - scoreOf(chat)) : "Given up";
          return (
            <li key={slot}>
              <button
                type="button"
                onClick={() => onOpen(slot)}
                aria-current={open === slot ? "true" : undefined}
                className={`flex w-full items-center gap-3 pl-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset active:bg-panel ${open === slot ? "wide:bg-panel" : ""}`}
              >
                <Avatar n={chat.n} star={revealed ? chat.star : undefined} className="size-14 side:size-11" />
                <span className="flex min-h-19 min-w-0 flex-1 items-center gap-3 border-b border-line pr-4 side:min-h-15">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{revealed ? titleOf(chat) : `Mystery idol ${chat.n}`}</span>
                    <span className={`mt-0.5 block truncate text-sm ${unread ? "font-semibold text-ink" : "text-muted"}`}>
                      {last?.from === "me" && "You: "}
                      {last?.text ?? "Photo"}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className={`text-xs ${unread || chat.status === "won" ? "font-semibold text-accent" : "text-muted"}`}>{status}</span>
                    {unread > 0 && open !== slot ? (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-bubble px-1.5 text-xs font-bold text-white" aria-label={`${unread} new`}>
                        {unread}
                      </span>
                    ) : (
                      <span className="h-5" />
                    )}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
