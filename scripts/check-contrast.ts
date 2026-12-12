/**
 * WCAG contrast check for every theme's text/background pairs.
 *   npx tsx scripts/check-contrast.ts
 * Parses the hex values straight from src/styles/themes/*.css and base.css.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function lum(hex: string): number {
  const n = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
export function ratio(a: string, b: string): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function vars(file: string): Record<string, string> {
  const css = fs.readFileSync(file, "utf8");
  const out: Record<string, string> = {};
  for (const m of css.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g)) out[m[1]] ??= m[2];
  return out;
}

// [foreground var, background var, minimum ratio, note]
const PAIRS: [string, string, number, string][] = [
  ["fg", "bg", 4.5, "body text"],
  ["muted", "bg", 4.5, "secondary text"],
  ["fg", "surface", 4.5, "text on cards"],
  ["muted", "surface", 4.5, "secondary text on cards"],
  ["accent-text", "bg", 4.5, "small accent text"],
  ["accent-text", "surface", 4.5, "small accent text on cards"],
  ["accent", "bg", 3, "large text / UI graphics"],
  ["on-accent", "accent-fill", 4.5, "button labels"],
];

const themes: [string, string][] = [
  ["hub", path.join(ROOT, "src/styles/base.css")],
  ...fs
    .readdirSync(path.join(ROOT, "src/styles/themes"))
    .filter((f) => f.endsWith(".css"))
    .map((f) => [f.replace(".css", ""), path.join(ROOT, "src/styles/themes", f)] as [string, string]),
];

let failed = 0;
for (const [name, file] of themes) {
  const v = vars(file);
  console.log(`\n${name}`);
  for (const [fg, bg, min, note] of PAIRS) {
    if (!v[fg] || !v[bg]) continue;
    const r = ratio(v[fg], v[bg]);
    const ok = r >= min;
    if (!ok) failed++;
    console.log(`  ${ok ? "ok  " : "FAIL"} ${fg.padEnd(12)} on ${bg.padEnd(8)} ${r.toFixed(2).padStart(5)}:1  (min ${min}, ${note})`);
  }
}
process.exit(failed ? 1 : 0);
