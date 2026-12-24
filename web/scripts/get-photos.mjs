// Copies the openly licensed star photos from Wikimedia Commons into public/photos before each
// build, because the store's pages only show pictures served by the game itself.
// A photo that can't be fetched is skipped: the game then draws a name card for that star.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { commonsImage } from "../src/content/commons.ts";
import { parse } from "../src/content/parse.ts";
import { photoPath } from "../src/content/photos.ts";
import { STYLES } from "../src/content/styles.ts";

const STARS = STYLES.flatMap(({ id }) => parse(id, readFileSync(new URL(`../src/content/library/${id}.txt`, import.meta.url), "utf8")));

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "OpenPhotoBuild/1.0" }, signal: AbortSignal.timeout(15000) });
      const type = res.headers.get("content-type") ?? "";
      if (res.ok && type.startsWith("image/")) return Buffer.from(await res.arrayBuffer());
      throw new Error(`${res.status} ${type}`);
    } catch (error) {
      if (attempt === 3) throw error;
      await wait(attempt * 2000);
    }
  }
}

mkdirSync("public/photos", { recursive: true });
let saved = 0;
let bytes = 0;
let missed = 0;
for (const star of STARS) {
  const path = photoPath(star);
  if (!path) continue;
  if (existsSync(`public${path}`)) {
    saved++;
    continue;
  }
  // Commons keeps ready-made copies at these widths. PNG photos are heavy, so they get the smaller one.
  const url = new URL(commonsImage(star.photo.file));
  if (path.endsWith(".png")) url.searchParams.set("width", "330");
  try {
    const data = await get(url);
    writeFileSync(`public${path}`, data);
    saved++;
    bytes += data.length;
  } catch (error) {
    missed++;
    console.log(`::warning::No photo for ${star.name}: ${error.message}`);
    // With the first three all failing there is no way to Commons from here, so stop asking.
    if (missed === 3 && saved === 0) break;
  }
  await wait(300);
}
console.log(`get-photos: ${saved} photos ready, ${missed} missed, ${Math.round(bytes / 1024)} KB fetched`);
