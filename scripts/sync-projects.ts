/**
 * npm run sync
 *
 * Copies ONLY public entries from the private portfolio-data repo into
 * data/projects.json, validates them, enforces the featured-per-side limit,
 * then runs the leak guard over the whole repo.
 *
 * Source path: ../portfolio-data/projects.json (override with PORTFOLIO_DATA=...)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import {
  MAX_FEATURED_PER_SIDE,
  SIDE_IDS,
  projectSchema,
  sourceProjectSchema,
  type Project,
} from "../src/data/schema";
import { checkLeaks, defaultSource } from "./check-leaks";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "data", "projects.json");

function fail(msg: string): never {
  console.error(`sync: ${msg}`);
  process.exit(1);
}

const src = defaultSource();
if (!fs.existsSync(src)) fail(`source not found: ${src}`);

const parsed = z.array(sourceProjectSchema).safeParse(JSON.parse(fs.readFileSync(src, "utf8")));
if (!parsed.success) fail("invalid source data:\n" + z.prettifyError(parsed.error));
const all = parsed.data;

const slugs = new Set<string>();
for (const p of all) {
  if (slugs.has(p.slug)) fail(`duplicate slug "${p.slug}"`);
  slugs.add(p.slug);
}

// Whitelist fields explicitly; anything not in the public schema is dropped.
const publicProjects: Project[] = all
  .filter((p) => p.visibility === "public")
  .map((p) =>
    projectSchema.parse({
      name: p.name,
      slug: p.slug,
      description: p.description,
      longDescription: p.longDescription,
      stack: p.stack,
      category: p.category,
      sides: p.sides,
      repo: p.repo,
      live: p.live,
      featured: p.featured,
      year: p.year,
    }),
  )
  .sort((a, b) => b.year - a.year || a.name.localeCompare(b.name));

for (const side of SIDE_IDS) {
  const featured = publicProjects.filter((p) => p.featured && p.sides.includes(side));
  if (featured.length > MAX_FEATURED_PER_SIDE) {
    fail(
      `side "${side}" has ${featured.length} featured projects (max ${MAX_FEATURED_PER_SIDE}): ` +
        featured.map((p) => p.slug).join(", "),
    );
  }
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(publicProjects, null, 2) + "\n", "utf8");

const skipped = all.length - publicProjects.length;
console.log(`sync: wrote ${publicProjects.length} public projects to data/projects.json (${skipped} private skipped)`);
for (const side of SIDE_IDS) {
  const on = publicProjects.filter((p) => p.sides.includes(side));
  if (!on.length) continue;
  const feat = on.filter((p) => p.featured).map((p) => p.name);
  console.log(`  ${side.padEnd(6)} ${String(on.length).padStart(2)} projects, featured: ${feat.join(", ") || "none"}`);
}
const profileOnly = publicProjects.filter((p) => p.sides.length === 0).map((p) => p.name);
if (profileOnly.length) console.log(`  profile-only: ${profileOnly.join(", ")}`);

const hits = checkLeaks(src);
if (hits.length) fail("private project references found:\n  " + hits.join("\n  "));
console.log("sync: leak check clean.");
