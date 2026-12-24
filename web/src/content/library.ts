import { parse, type Star } from "./parse";
import { STYLES } from "./styles";

const files = import.meta.glob<string>("./library/*.txt", { query: "?raw", import: "default", eager: true });

/** Every star of every style, style by style and era by era. */
export const LIBRARY: Star[] = STYLES.flatMap((s) => parse(s.id, files[`./library/${s.id}.txt`]!));
