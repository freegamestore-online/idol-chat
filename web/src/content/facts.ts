import type { Clue } from "./parse";
import { STARS, starById } from "./stars";

/** Every clue in the game. The facts themselves are in library/, one file per style. */
export const CLUES: Clue[] = STARS.flatMap((s) => s.clues);
export const cluesOf = (star: string): Clue[] => starById.get(star)?.clues ?? [];
export const clueWiki = (x: Clue) => x.wiki ?? starById.get(x.star)!.wiki;
