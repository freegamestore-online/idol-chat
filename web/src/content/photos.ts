import type { Star } from "./parse";

/** Where the game serves a star's photo from. scripts/get-photos.mjs puts it there at build time. */
export const photoPath = ({ id, photo }: Star) =>
  photo && `/photos/${id}.${photo.file.toLowerCase().endsWith(".png") ? "png" : "jpg"}`;
