// Draws the app icons (a chat bubble with a heart) into public/ before each build.
// Plain node, no dependencies.
import { writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";

const within = (v, a, b) => Math.max(a, Math.min(b, v));
/** True inside the bubble: a rounded box with a tail at the lower left. x and y run from 0 to 1. */
function bubble(x, y) {
  const r = 0.145;
  if (Math.hypot(x - within(x, 0.21 + r, 0.79 - r), y - within(y, 0.235 + r, 0.665 - r)) <= r) return true;
  return y > 0.6 && y < 0.8 && x > 0.313 - (y - 0.6) * 0.1 && x < 0.52 - (y - 0.62) * 1.27;
}
function heart(x, y) {
  const u = (x - 0.5) / 0.128;
  const v = (0.455 - y) / 0.128;
  return (u * u + v * v - 1) ** 3 - u * u * v ** 3 <= 0;
}
function color(x, y) {
  if (heart(x, y)) return [219, 39, 119];
  if (bubble(x, y)) return [255, 255, 255];
  return [219 - 60 * y, 39 - 15 * y, 119 + 20 * y];
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

const SUB = 4;
for (const size of [192, 512]) {
  const rows = Buffer.alloc(size * (size * 3 + 1));
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const sum = [0, 0, 0];
      for (let s = 0; s < SUB * SUB; s++) {
        const c = color((px + ((s % SUB) + 0.5) / SUB) / size, (py + (Math.floor(s / SUB) + 0.5) / SUB) / size);
        for (let i = 0; i < 3; i++) sum[i] += c[i];
      }
      for (let i = 0; i < 3; i++) rows[py * (size * 3 + 1) + 1 + px * 3 + i] = Math.round(sum[i] / (SUB * SUB));
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 2, 0, 0, 0], 8);
  writeFileSync(
    new URL(`../public/icon-${size}.png`, import.meta.url),
    Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), chunk("IHDR", header), chunk("IDAT", deflateSync(rows, { level: 9 })), chunk("IEND", Buffer.alloc(0))]),
  );
}
