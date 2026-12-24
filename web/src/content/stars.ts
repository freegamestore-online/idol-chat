/** The real artists behind the mystery chats. Nothing here is shown before the player has guessed or given up. */
import { LIBRARY } from "./library";
import type { Star } from "./parse";
import { eraName, STYLES, type StyleId, styleById } from "./styles";

export type { Clue, Photo, Star } from "./parse";

export const STARS: Star[] = LIBRARY;
export const starById = new Map(STARS.map((s) => [s.id, s]));
export const wikiUrl = (title: string) => `https://en.wikipedia.org/wiki/${encodeURI(title)}`;

/** What the player picked: every style ("mix"), a whole style ("rock") or one era of it ("rock/90s"). */
export type Room = string;
export const MIX: Room = "mix";
export const roomOf = (style: StyleId, era?: string): Room => (era ? `${style}/${era}` : style);
export function splitRoom(room: Room): { style?: StyleId; era?: string } {
  const [style, era] = room.split("/") as [StyleId, string?];
  return room === MIX ? {} : { style, era };
}
export const isRoom = (room: unknown): room is Room => typeof room === "string" && (room === MIX || poolOf(room).length > 0);
export function poolOf(room: Room): Star[] {
  const { style, era } = splitRoom(room);
  return STARS.filter((s) => (!style || s.style === style) && (!era || s.era === era));
}
export function roomName(room: Room): string {
  const { style, era } = splitRoom(room);
  if (!style) return "All styles";
  return era ? `${styleById.get(style)!.name}, ${eraName(style, era)}` : styleById.get(style)!.name;
}
export const ROOMS: Room[] = [MIX, ...STYLES.flatMap((s) => [s.id, ...s.eras.map((e) => roomOf(s.id, e.id))])];
