/** Pure rules for the example "Light Grid" game, kept apart from React so they are testable. */
export const SIZE = 4;
export const ROUNDS = 10;

/** Points for a tap: more for a quick one, never less than 1. */
export function pointsFor(reactionMs: number): number {
  return Math.max(1, Math.round(10 - reactionMs / 150));
}

/** A grid with a single lit cell. */
export function litGrid(lit: { row: number; col: number }, size = SIZE): boolean[][] {
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => r === lit.row && c === lit.col),
  );
}

/** A random lit cell that differs from the previous one. */
export function nextCell(
  prev: { row: number; col: number } | null,
  random: () => number = Math.random,
  size = SIZE,
): { row: number; col: number } {
  for (;;) {
    const row = Math.min(size - 1, Math.floor(random() * size));
    const col = Math.min(size - 1, Math.floor(random() * size));
    if (!prev || prev.row !== row || prev.col !== col) return { row, col };
    random = Math.random;
  }
}
