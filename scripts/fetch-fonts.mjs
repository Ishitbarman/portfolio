/**
 * Runs automatically before `npm run dev` and `npm run build` (predev/prebuild).
 *
 * Clash Display and Satoshi are free to self-host, but their licence
 * (src/fonts/FFL-LICENSE.txt, section 02) forbids redistributing the font
 * files, including through a repository. So they're gitignored, and fetched
 * straight from Fontshare when missing. (JetBrains Mono is OFL: committed.)
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "src", "fonts");
// Vercel and most CI keep node_modules/.cache between builds, so a rebuild doesn't depend on Fontshare being up.
const CACHE = path.join(ROOT, "node_modules", ".cache", "fonts");
const FONTS = { "ClashDisplay-Variable.woff2": "clash-display", "Satoshi-Variable.woff2": "satoshi" };

/** Read one file out of a zip (stored or deflated), by file name. */
function unzipOne(zip, name) {
  let end = zip.length - 22;
  while (end >= 0 && zip.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error("not a zip file");
  let p = zip.readUInt32LE(end + 16);
  for (let i = zip.readUInt16LE(end + 10); i > 0; i--) {
    const [method, size, n, extra, comment, at] = [
      zip.readUInt16LE(p + 10), zip.readUInt32LE(p + 20), zip.readUInt16LE(p + 28),
      zip.readUInt16LE(p + 30), zip.readUInt16LE(p + 32), zip.readUInt32LE(p + 42),
    ];
    if (path.posix.basename(zip.toString("utf8", p + 46, p + 46 + n)) === name) {
      const start = at + 30 + zip.readUInt16LE(at + 26) + zip.readUInt16LE(at + 28);
      const data = zip.subarray(start, start + size);
      return method === 8 ? zlib.inflateRawSync(data) : data;
    }
    p += 46 + n + extra + comment;
  }
  throw new Error(`${name} not found in the download`);
}

for (const [file, slug] of Object.entries(FONTS)) {
  const out = path.join(DIR, file);
  if (fs.existsSync(out)) continue;
  const cached = path.join(CACHE, file);
  if (!fs.existsSync(cached)) {
    try {
      const res = await fetch(`https://api.fontshare.com/v2/fonts/download/${slug}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const font = unzipOne(Buffer.from(await res.arrayBuffer()), file);
      if (font.toString("latin1", 0, 4) !== "wOF2") throw new Error("not a woff2 file");
      fs.mkdirSync(CACHE, { recursive: true });
      fs.writeFileSync(cached, font);
    } catch (e) {
      console.error(
        `fonts: couldn't download ${file} (${e.message}).\n` +
          `  Get it from https://www.fontshare.com/fonts/${slug} and put it in src/fonts/.`,
      );
      process.exit(1);
    }
  }
  fs.copyFileSync(cached, out);
  console.log(`fonts: added ${file}`);
}
