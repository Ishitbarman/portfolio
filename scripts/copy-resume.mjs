/**
 * Runs automatically before `npm run dev` and `npm run build` (predev/prebuild).
 *
 * ./resume.pdf is the single source; public/resume.pdf is a generated copy
 * (gitignored). To update the resume, replace ./resume.pdf only.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(ROOT, "resume.pdf");
if (!fs.existsSync(src)) {
  console.error("resume: ./resume.pdf is missing from the project root, can't build without it.");
  process.exit(1);
}
fs.copyFileSync(src, path.join(ROOT, "public", "resume.pdf"));
console.log("resume: copied ./resume.pdf to public/resume.pdf");
