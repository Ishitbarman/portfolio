/**
 * Leak guard: makes sure no private project name or slug appears anywhere in
 * this repo. The forbidden terms are read from the private portfolio-data repo
 * at run time and only ever held in memory.
 *
 *   npx tsx scripts/check-leaks.ts          (also runs at the end of npm run sync)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const SKIP_DIRS = new Set(["node_modules", ".next", "out", ".git", "me", ".vercel"]);
const TEXT_EXT = new Set([
  ".ts", ".tsx", ".js", ".mjs", ".cjs", ".json", ".md", ".mdx", ".css", ".html",
  ".txt", ".yml", ".yaml", ".svg", ".py", ".xml", ".env", "",
]);

function* walk(dir: string): Generator<string> {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* walk(path.join(dir, entry.name));
    } else if (TEXT_EXT.has(path.extname(entry.name).toLowerCase())) {
      yield path.join(dir, entry.name);
    }
  }
}

export function privateTerms(sourceFile: string): string[] {
  const all = JSON.parse(fs.readFileSync(sourceFile, "utf8")) as Array<{
    name: string;
    slug: string;
    repo?: string;
    visibility: string;
  }>;
  const terms = new Set<string>();
  for (const p of all.filter((p) => p.visibility !== "public")) {
    terms.add(p.name.toLowerCase());
    terms.add(p.slug.toLowerCase());
    if (p.repo) terms.add(p.repo.toLowerCase().replace(/\/$/, "").split("/").pop()!);
  }
  return [...terms].filter((t) => t.length >= 4);
}

export function checkLeaks(sourceFile: string): string[] {
  const terms = privateTerms(sourceFile);
  const hits: string[] = [];
  for (const file of walk(ROOT)) {
    const text = fs.readFileSync(file, "utf8").toLowerCase();
    terms.forEach((term, i) => {
      // report the term by index only, so the name never lands in logs either
      if (text.includes(term)) hits.push(`${path.relative(ROOT, file)} (private term #${i + 1})`);
    });
  }
  return hits;
}

export function defaultSource(): string {
  return path.resolve(ROOT, process.env.PORTFOLIO_DATA ?? "../portfolio-data/projects.json");
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const src = defaultSource();
  if (!fs.existsSync(src)) {
    console.log(`check-leaks: ${src} not found, skipping (nothing private to compare against).`);
    process.exit(0);
  }
  const hits = checkLeaks(src);
  if (hits.length) {
    console.error("check-leaks: private project references found:\n  " + hits.join("\n  "));
    process.exit(1);
  }
  console.log("check-leaks: clean, no private project references in the repo.");
}
