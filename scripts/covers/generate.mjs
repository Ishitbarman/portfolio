/**
 * npm run covers [-- --only=slug1,slug2] [-- --no-shots] [-- --sheet=path.png]
 *
 * Generates a 1200×750 cover for every public project in data/projects.json:
 *   - projects with a live link: a clean screenshot of the live site
 *     (falls back to a styled cover if the site can't be captured)
 *   - everything else: a styled cover in the project's side theme
 *     (name, stack tiles, abstract motif seeded from the slug)
 * Output: public/images/projects/<slug>.webp + src/data/covers.json.
 *
 * Uses headless Edge/Chrome over the DevTools protocol (set BROWSER_PATH to
 * override the auto-detected browser). No extra npm dependencies.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launch, sleep } from "../lib/browser.mjs";
import { coverHtml } from "./template.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT_DIR = path.join(ROOT, "public", "images", "projects");
const MANIFEST = path.join(ROOT, "src", "data", "covers.json");
const W = 1200;
const H = 750;

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  }),
);

async function capture(send, { url, viewport, waitMs, scale = 1 }) {
  await send("Emulation.setDeviceMetricsOverride", { width: viewport.w, height: viewport.h, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url });
  const t0 = Date.now();
  // wait for load, then a settle period
  for (;;) {
    const r = await send("Runtime.evaluate", { expression: "document.readyState", returnByValue: true });
    if (r.result?.result?.value === "complete" || Date.now() - t0 > 45000) break;
    await sleep(300);
  }
  await sleep(waitMs);
  const shot = await send("Page.captureScreenshot", {
    format: "webp",
    quality: 82,
    clip: { x: 0, y: 0, width: viewport.w, height: viewport.h, scale },
  });
  return Buffer.from(shot.result.data, "base64");
}

/** Reject loading / cold-start / near-empty pages. */
const NOT_READY = /waking up|application loading|service (is )?unavailable|starting|bad gateway|deploying/i;
async function pageNotReady(send) {
  const r = await send("Runtime.evaluate", {
    expression: `(() => { const t = (document.body?.innerText || "").trim(); return t.length < 20 || ${NOT_READY}.test(t.slice(0, 400)); })()`,
    returnByValue: true,
  });
  return !!r.result?.result?.value;
}

/** Click away cookie / consent banners so the screenshot is clean. */
async function dismissBanners(send) {
  await send("Runtime.evaluate", {
    expression: `(() => {
      const re = /^(accept( all)?( cookies)?|reject( all| non-essential)?|got it|agree|i agree|ok|allow all|decline)$/i;
      const btn = [...document.querySelectorAll("button, [role=button], a")].find((b) => re.test((b.innerText || "").trim()));
      if (btn) btn.click();
      return !!btn;
    })()`,
    returnByValue: true,
  });
  await sleep(900);
}

/** Screenshot a live site; retries cold starts (e.g. sleeping free-tier hosts). */
async function screenshotLive(send, url) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const buf = await capture(send, { url, viewport: { w: 1440, h: 900 }, waitMs: attempt === 1 ? 6000 : 25000, scale: W / 1440 });
    if (await pageNotReady(send)) {
      console.log(`    …${url} not ready (attempt ${attempt}), waiting`);
      continue;
    }
    await dismissBanners(send);
    const shot = await send("Page.captureScreenshot", { format: "webp", quality: 82, clip: { x: 0, y: 0, width: 1440, height: 900, scale: W / 1440 } });
    return shot.result?.data ? Buffer.from(shot.result.data, "base64") : buf;
  }
  throw new Error("site never became ready");
}

async function main() {
  const projects = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "projects.json"), "utf8"));
  const only = typeof args.only === "string" ? new Set(args.only.split(",")) : null;
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {};
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cover-html-"));
  const { send, close } = await launch();
  try {
    for (const p of projects) {
      if (only && !only.has(p.slug)) continue;
      const out = path.join(OUT_DIR, `${p.slug}.webp`);
      let kind = "styled";
      let buf;
      if (p.live && !args["no-shots"]) {
        try {
          // 1440×900 viewport, scaled to 1200×750
          buf = await screenshotLive(send, p.live);
          kind = "screenshot";
        } catch (e) {
          console.warn(`  ! ${p.slug}: screenshot failed (${e.message}), using a styled cover`);
          buf = undefined;
        }
      }
      if (!buf) {
        const file = path.join(tmp, `${p.slug}.html`);
        fs.writeFileSync(file, coverHtml(p, { root: ROOT, width: W, height: H }));
        buf = await capture(send, { url: pathToFileURL(file).href, viewport: { w: W, h: H }, waitMs: 400 });
      }
      fs.writeFileSync(out, buf);
      manifest[p.slug] = {
        src: `/images/projects/${p.slug}.webp`,
        width: W,
        height: H,
        kind,
        alt: kind === "screenshot" ? `Screenshot of the ${p.name} live site` : "",
      };
      console.log(`  ${kind.padEnd(10)} ${p.slug} (${Math.round(buf.length / 1024)} KB)`);
    }

    // drop entries for projects that are no longer public
    const slugs = new Set(projects.map((p) => p.slug));
    for (const k of Object.keys(manifest)) if (!slugs.has(k)) delete manifest[k];
    fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
    console.log(`wrote ${path.relative(ROOT, MANIFEST)} (${Object.keys(manifest).length} covers)`);

    // optional contact sheet for review
    if (typeof args.sheet === "string") {
      const items = projects
        .filter((p) => manifest[p.slug])
        .map((p) => `<figure><img src="${pathToFileURL(path.join(ROOT, "public", manifest[p.slug].src)).href}"><figcaption>${p.name} · ${manifest[p.slug].kind}</figcaption></figure>`)
        .join("");
      const sheet = path.join(tmp, "sheet.html");
      fs.writeFileSync(
        sheet,
        `<!doctype html><style>body{margin:0;padding:24px;background:#222;font:14px system-ui;color:#ddd;display:grid;grid-template-columns:repeat(4,1fr);gap:18px}img{width:100%;display:block;border-radius:6px}figure{margin:0}figcaption{margin-top:6px}</style>${items}`,
      );
      const rows = Math.ceil(items.split("<figure>").length / 4);
      const vh = 24 * 2 + rows * 292;
      const png = await (async () => {
        await send("Emulation.setDeviceMetricsOverride", { width: 1600, height: vh, deviceScaleFactor: 1, mobile: false });
        await send("Page.navigate", { url: pathToFileURL(sheet).href });
        await sleep(1500);
        const s = await send("Page.captureScreenshot", { format: "png" });
        return Buffer.from(s.result.data, "base64");
      })();
      fs.writeFileSync(args.sheet, png);
      console.log(`contact sheet: ${args.sheet}`);
    }
  } finally {
    await close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
