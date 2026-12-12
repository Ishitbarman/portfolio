/**
 * npm run og
 *
 * Renders the share images (1200×630 JPG) and raster icons:
 *   public/og/<hub|side|profile>.jpg         portrait cards, from the registry + profile content
 *   public/og/projects/<slug>.jpg            from each project's cover (run `npm run covers` first)
 *   src/app/apple-icon.png, favicon.ico      from src/app/icon.svg
 *
 * JPG files instead of next/og: next/og can't read woff2 fonts, and a static
 * export would write its images without a file extension.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { profile } from "../../src/content/profile";
import { sides } from "../../src/sides/registry";
import images from "../../src/data/images.json";
import covers from "../../src/data/covers.json";
import { launch, sleep } from "../lib/browser.mjs";
import { THEMES as SIDE_THEMES, esc } from "../covers/template.mjs";

const THEMES: Record<string, typeof SIDE_THEMES.none | undefined> = SIDE_THEMES;

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const PUB = path.join(ROOT, "public");
const OUT = path.join(PUB, "og");
const url = (p: string) => pathToFileURL(p).href;
const font = (f: string) => url(path.join(ROOT, "src", "fonts", f));

const FONTS = `@font-face{font-family:Clash;src:url("${font("ClashDisplay-Variable.woff2")}") format("woff2");font-weight:200 700}
@font-face{font-family:Satoshi;src:url("${font("Satoshi-Variable.woff2")}") format("woff2");font-weight:300 900}
@font-face{font-family:JBM;src:url("${font("jetbrains-mono-latin-400-normal.woff2")}") format("woff2")}
*{box-sizing:border-box;margin:0}html,body{width:1200px;height:630px;overflow:hidden}`;

interface Card { side: string; label: string; title: string; sub: string; image: string; cutout?: boolean; upper?: boolean }

function cardHtml(c: Card) {
  const t = THEMES[c.side] ?? { ...SIDE_THEMES.none, bg: "#08080a", accent: "#f4f4f5" };
  const img = url(path.join(PUB, (images as Record<string, { webp: string }>)[c.image].webp));
  const mask = c.cutout
    ? "linear-gradient(to bottom,#000 82%,transparent)"
    : "radial-gradient(ellipse 52% 56% at 50% 46%,#000 60%,transparent)";
  return `<!doctype html><meta charset="utf-8"><style>${FONTS}
body{background:${t.bg};color:${t.fg};font-family:Satoshi;position:relative}
.glow{position:absolute;inset:0;background:radial-gradient(45% 75% at 78% 50%,${t.accent}3a,transparent 72%)}
img{position:absolute;right:50px;top:20px;height:630px;-webkit-mask-image:${mask};mask-image:${mask}}
.t{position:absolute;left:70px;top:0;bottom:0;width:660px;display:flex;flex-direction:column;justify-content:center}
.l{font:22px JBM;letter-spacing:.14em;text-transform:uppercase;color:${t.accent}}
h1{font:600 112px/.94 Clash;letter-spacing:-.03em;margin:26px 0 30px;${c.upper ? "text-transform:uppercase;font-size:100px;" : ""}}
p.s{font-size:31px;line-height:1.35;color:${t.muted};max-width:560px}
.b{position:absolute;left:70px;bottom:48px;font:20px JBM;color:${t.muted}}</style>
<div class="glow"></div><img src="${img}"><div class="t"><p class="l">${esc(c.label)}</p><h1>${esc(c.title)}</h1><p class="s">${esc(c.sub)}</p></div>`;
}

async function main() {
  fs.mkdirSync(path.join(OUT, "projects"), { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "og-"));
  const { send, close } = await launch(1200, 630);
  const shoot = async (html: string, w: number, h: number, format: "jpeg" | "png", bg = true) => {
    const file = path.join(tmp, "page.html");
    fs.writeFileSync(file, html);
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await send("Emulation.setDefaultBackgroundColorOverride", bg ? {} : { color: { r: 0, g: 0, b: 0, a: 0 } });
    await send("Page.navigate", { url: url(file) });
    await send("Runtime.evaluate", {
      expression: `new Promise(r=>{const f=()=>document.readyState==="complete"?document.fonts.ready.then(()=>setTimeout(r,150)):setTimeout(f,50);f()})`,
      awaitPromise: true,
    });
    await sleep(150);
    const r = await send("Page.captureScreenshot", { format, ...(format === "jpeg" ? { quality: 84 } : {}) });
    return Buffer.from(r.result.data, "base64");
  };

  try {
    const cards: [string, Card][] = [
      ["hub", { side: "hub", label: "Sides of Ishit", title: profile.name, sub: profile.pitch, image: "headshot" }],
      ["profile", { side: "none", label: "Full profile", title: profile.name, sub: `${profile.role}. ${profile.seeking}`, image: "headshot" }],
      ...sides.map((s): [string, Card] => [
        s.id,
        {
          side: s.id,
          label: `${profile.name} / ${s.name}`,
          title: s.persona,
          sub: s.content.tagline,
          image: `${s.portrait}-cut` in images ? `${s.portrait}-cut` : s.portrait,
          cutout: `${s.portrait}-cut` in images,
          upper: s.headingEffect === "decrypt",
        },
      ]),
    ];
    for (const [name, card] of cards) {
      const buf = await shoot(cardHtml(card), 1200, 630, "jpeg");
      fs.writeFileSync(path.join(OUT, `${name}.jpg`), buf);
      console.log(`  og/${name}.jpg (${Math.round(buf.length / 1024)} KB)`);
    }

    // projects: the cover, cropped to 1200×630 (styled covers keep their title at the bottom)
    const slugs = Object.keys(covers);
    for (const slug of slugs) {
      const c = (covers as Record<string, { src: string; kind: string }>)[slug];
      const buf = await shoot(
        `<!doctype html><style>*{margin:0}img{display:block;width:1200px;height:630px;object-fit:cover;object-position:${c.kind === "screenshot" ? "top" : "bottom"}}</style><img src="${url(path.join(PUB, c.src))}">`,
        1200, 630, "jpeg",
      );
      fs.writeFileSync(path.join(OUT, "projects", `${slug}.jpg`), buf);
    }
    for (const f of fs.readdirSync(path.join(OUT, "projects"))) {
      if (!slugs.includes(f.replace(/\.jpg$/, ""))) fs.rmSync(path.join(OUT, "projects", f)); // no longer public
    }
    console.log(`  og/projects: ${slugs.length} images`);

    // raster icons from the SVG
    const svg = fs.readFileSync(path.join(ROOT, "src", "app", "icon.svg"), "utf8");
    const icon = (s: number, square = false) =>
      `<!doctype html><style>*{margin:0}svg{display:block;width:${s}px;height:${s}px}</style>${square ? svg.replace('rx="14"', "") : svg}`;
    fs.writeFileSync(path.join(ROOT, "src", "app", "apple-icon.png"), await shoot(icon(180, true), 180, 180, "png"));
    const sizes = [16, 32, 48];
    const pngs: Buffer[] = [];
    for (const s of sizes) pngs.push(await shoot(icon(s), s, s, "png", false));
    const head = Buffer.alloc(6 + 16 * sizes.length);
    head.writeUInt16LE(1, 2);
    head.writeUInt16LE(sizes.length, 4);
    let offset = head.length;
    sizes.forEach((s, i) => {
      const o = 6 + 16 * i;
      head.writeUInt8(s, o);
      head.writeUInt8(s, o + 1);
      head.writeUInt16LE(1, o + 4);
      head.writeUInt16LE(32, o + 6);
      head.writeUInt32LE(pngs[i].length, o + 8);
      head.writeUInt32LE(offset, o + 12);
      offset += pngs[i].length;
    });
    fs.writeFileSync(path.join(ROOT, "src", "app", "favicon.ico"), Buffer.concat([head, ...pngs]));
    console.log("  apple-icon.png, favicon.ico");
  } finally {
    await close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
