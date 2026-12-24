/** The styles and eras a player can pick. The eras are a rough guide to when a star is best known, or when a K-pop star debuted. */
export type StyleId = "kpop" | "pop" | "rock" | "hiphop" | "rnb" | "electronic" | "latin" | "country" | "jazz" | "classical" | "reggae" | "asia";

export interface MusicStyle {
  id: StyleId;
  name: string;
  /** The tile's colours. */
  tint: string;
  /** The tile's drawing. */
  icon: string;
  eras: { id: string; name: string }[];
}

export const STYLES: MusicStyle[] = [
  { id: "kpop", name: "K-pop", tint: "from-pink-600 to-fuchsia-700", icon: "M9 3h6v6l-1.5 2.5v8a1.5 1.5 0 0 1-3 0v-8L9 9zM9 6.5h6M4 5l1.5 1M20 5l-1.5 1M4 11l1.5-1M20 11l-1.5-1",
    eras: [{ id: "first", name: "90s and 2000s" }, { id: "boom", name: "2010 to 2017" }, { id: "new", name: "2018 to now" }] },
  { id: "pop", name: "Pop", tint: "from-violet-600 to-purple-800", icon: "M12 3a3.5 3.5 0 0 1 3.5 3.5v5a3.5 3.5 0 0 1-7 0v-5A3.5 3.5 0 0 1 12 3zM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6",
    eras: [{ id: "70s90s", name: "70s to 90s" }, { id: "2000s", name: "2000s" }, { id: "2010s", name: "2010s to now" }] },
  { id: "rock", name: "Rock", tint: "from-red-600 to-rose-800", icon: "M13 3 5 13.5h5.5L9.5 21 19 9.8h-6z",
    eras: [{ id: "50s70s", name: "50s to 70s" }, { id: "80s", name: "80s" }, { id: "90s", name: "90s" }, { id: "2000s", name: "2000s to now" }] },
  { id: "hiphop", name: "Hip hop", tint: "from-amber-700 to-orange-800", icon: "M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5zM10.5 13a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM18.5 13a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM8 6l1-3h6l1 3",
    eras: [{ id: "80s90s", name: "80s and 90s" }, { id: "2000s", name: "2000s" }, { id: "2010s", name: "2010s to now" }] },
  { id: "rnb", name: "R&B and soul", tint: "from-fuchsia-700 to-indigo-800", icon: "M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.5 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z",
    eras: [{ id: "classic", name: "50s to 70s" }, { id: "modern", name: "80s to now" }] },
  { id: "electronic", name: "Electronic", tint: "from-cyan-700 to-blue-800", icon: "M4 14v-4M8 18V6M12 21V3M16 17V7M20 14v-4",
    eras: [{ id: "classic", name: "70s to 90s" }, { id: "modern", name: "2000s to now" }] },
  { id: "latin", name: "Latin", tint: "from-orange-600 to-red-700", icon: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4",
    eras: [{ id: "classic", name: "The classics" }, { id: "modern", name: "90s to now" }] },
  { id: "country", name: "Country and folk", tint: "from-yellow-700 to-amber-900", icon: "M19.5 4.5 13 11M17.5 3l3.5 3.5M10.5 9.5c-2-.5-3 .5-3.4 1.7-.4 1-1 1.2-1.9 1.5-2 .7-2.7 3.2-.6 5.9 2.3 2.9 5.5 2.9 6.5.8.5-1 .7-1.6 1.7-2 1.3-.5 2.2-1.6 1.7-3.6z",
    eras: [{ id: "classic", name: "50s to 70s" }, { id: "modern", name: "80s to now" }] },
  { id: "jazz", name: "Jazz and blues", tint: "from-sky-700 to-indigo-900", icon: "M4 10v5M4 12.5h12.5M16.5 12.5 21 8v9zM7.5 12.5V9M10.5 12.5V9M13.5 12.5V9M7 12.5v2.5a2 2 0 0 0 2 2h3a2 2 0 0 0 2-2v-2.5",
    eras: [{ id: "early", name: "20s to mid 40s" }, { id: "later", name: "Mid 40s to now" }] },
  { id: "classical", name: "Classical", tint: "from-stone-600 to-stone-800", icon: "M9 18.5V5l10-2v13.5M9 9l10-2M9 18.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z",
    eras: [{ id: "early", name: "Baroque and Classical era" }, { id: "romantic", name: "Romantic era" }, { id: "modern", name: "1900 to now" }] },
  { id: "reggae", name: "Reggae and Afrobeats", tint: "from-emerald-700 to-green-900", icon: "M5 7c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3zM5 7l2 12c.2 1 2.3 1.8 5 1.8s4.8-.8 5-1.8l2-12M8 10l4 10M16 10l-4 10",
    eras: [{ id: "classic", name: "50s to 80s" }, { id: "modern", name: "90s to now" }] },
  { id: "asia", name: "J-pop and C-pop", tint: "from-teal-700 to-cyan-900", icon: "M12 3v2M8 5h8M7 8c0-1.7 2.2-3 5-3s5 1.3 5 3v6c0 1.7-2.2 3-5 3s-5-1.3-5-3zM8 17h8M12 19v3M7.2 11h9.6",
    eras: [{ id: "classic", name: "60s to 2000" }, { id: "new", name: "2008 to now" }] },
];

export const styleById = new Map(STYLES.map((s) => [s.id, s]));
export const eraName = (style: StyleId, era: string) => styleById.get(style)!.eras.find((e) => e.id === era)!.name;
