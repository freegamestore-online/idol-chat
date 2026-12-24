/** Reads the star library: one text file per style in library/, made to be read and checked by people too. */
import type { StyleId } from "./styles";

export interface Photo {
  /** File name on Wikimedia Commons. */
  file: string;
  author: string;
  license: string;
  /** Where the faces are, so crops keep them. */
  focus?: string;
}

export interface Reply {
  /** What the player says. */
  say: string;
  /** The answer. Playful, but never an opinion, feeling or plan of the star. */
  back: string;
}

export interface Clue {
  id: string;
  star: string;
  /** Checked against the Wikipedia article in `wiki` (default: the star's own). Never holds the star's name. */
  text: string;
  wiki?: string;
  /** A question to the player that follows from the clue. */
  ask?: string;
  replies?: Reply[];
}

export interface Star {
  id: string;
  name: string;
  style: StyleId;
  era: string;
  /** Debut or first release, with a group if that came first. In classical music, the year of birth. */
  year: number;
  /** The country they come from, as in "I'm from ...". */
  land: string;
  kind: "solo" | "group";
  /** Wikipedia article the facts were checked against. */
  wiki: string;
  /** Other names that would give the star away. The search in the guess list knows them too. */
  aliases: string[];
  photo?: Photo;
  /** What the mystery idol answers when the player asks. */
  who: string;
  from: string;
  debut: string;
  /** From the hardest to the easiest. */
  clues: Clue[];
}

/**
 * # id|name|era|year|land|s or g (solo or group)|Wikipedia article, if not the name
 * a other names          p photo: file|author|license|where the faces are
 * w who, if not "Just one person."     f from     d debut
 * c clue, hardest first  s its own source article  ? question to the player  - reply|answer
 */
export function parse(style: StyleId, text: string): Star[] {
  const stars: Star[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line) continue;
    const mark = line[0];
    const rest = line.slice(2);
    const cut = rest.split("|");
    if (mark === "#") {
      const [id, name, era, year, land, kind, wiki] = cut as [string, string, string, string, string, string, string?];
      stars.push({ id, name, style, era, year: Number(year), land, kind: kind === "g" ? "group" : "solo", wiki: wiki ?? name.replaceAll(" ", "_"), aliases: [], who: "Just one person.", from: "", debut: "", clues: [] });
      continue;
    }
    const star = stars.at(-1)!;
    const clue = star.clues.at(-1);
    if (mark === "a") star.aliases = cut;
    else if (mark === "p") star.photo = { file: cut[0]!, author: cut[1]!, license: cut[2]!, ...(cut[3] ? { focus: cut[3] } : {}) };
    else if (mark === "w") star.who = rest;
    else if (mark === "f") star.from = rest;
    else if (mark === "d") star.debut = rest;
    else if (mark === "c") star.clues.push({ id: `${star.id}-${star.clues.length + 1}`, star: star.id, text: rest });
    else if (mark === "s") clue!.wiki = rest;
    else if (mark === "?") {
      clue!.ask = rest;
      clue!.replies = [];
    } else if (mark === "-") clue!.replies!.push({ say: cut[0]!, back: cut[1]! });
    else throw new Error(`Unknown line in ${style}: ${line}`);
  }
  return stars;
}
