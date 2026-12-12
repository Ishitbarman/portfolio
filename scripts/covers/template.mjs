import path from "node:path";
import { pathToFileURL } from "node:url";

/** Side palettes (mirrors src/styles/themes/*.css). */
export const THEMES = {
  web: { bg: "#07090c", surface: "#0d1116", fg: "#f1f5f7", muted: "#9aa8b4", accent: "#2ec4d6", accent2: "#e6fbfd", label: "Web Dev" },
  ai: { bg: "#06071a", surface: "#0d0f2b", fg: "#eef0ff", muted: "#a6abd6", accent: "#8b5cf6", accent2: "#22d3ee", label: "AI/ML" },
  cyber: { bg: "#050505", surface: "#121315", fg: "#ede9e4", muted: "#a39d97", accent: "#e5372b", accent2: "#ff7a1a", label: "Cybersecurity" },
  none: { bg: "#141416", surface: "#1c1c20", fg: "#ececee", muted: "#a7a7ae", accent: "#8db0ff", accent2: "#ececee", label: "Profile" },
};

/** Deterministic PRNG from the slug, so each cover is unique but stable. */
function rng(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Short tile text for a stack item ("Node.js" → "No", "scikit-learn" → "SK"). */
function tile(name) {
  const known = {
    "Node.js": "Nd", Express: "Ex", MongoDB: "Mg", Mongoose: "Mo", React: "Re", "Next.js": "Nx", TypeScript: "TS",
    JavaScript: "JS", Python: "Py", FastAPI: "FA", Pydantic: "Pd", "scikit-learn": "SK", pandas: "Pa", NumPy: "Np",
    TensorFlow: "TF", Keras: "Ks", Streamlit: "St", LangChain: "LC", "Hugging Face": "HF", HTML: "H5", CSS: "C3",
    "Tailwind CSS": "Tw", Vite: "Vi", NestJS: "Ns", Docker: "Dk", Java: "Jv", "Gemini API": "Gm", "Google Gemini": "Gm",
    "Model Context Protocol": "MCP", "Framer Motion": "Fm", "Chart.js": "Ch", Axios: "Ax", EJS: "EJ", Leaflet: "Lf",
    Cloudinary: "Cl", "Passport.js": "Pp", Joi: "Jo", Jupyter: "Jp", NLTK: "NL", Matplotlib: "Mp", joblib: "Jl",
    "Mistral AI": "Mi", "sentence-transformers": "ST", Pillow: "Pi", SMTP: "@", Redux: "Rx", "OpenAI API": "OA",
    httpx: "hx", "TMDB API": "TM", "bank-mcp": "bk",
  };
  if (known[name]) return known[name];
  const w = name.replace(/[^A-Za-z0-9 ]/g, " ").trim().split(/\s+/);
  return (w.length > 1 ? w[0][0] + w[1][0] : name.slice(0, 2)).replace(/^./, (c) => c.toUpperCase());
}

export function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

/* ---------------- motifs (SVG, right-hand side) ---------------- */
function motifWeb(r, t) {
  let s = "";
  // browser window with wireframe blocks
  const x0 = 640, y0 = 120, w = 470, h = 380;
  s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="10" fill="${t.surface}" stroke="${t.accent}" stroke-opacity=".55"/>`;
  s += [0, 1, 2].map((i) => `<circle cx="${x0 + 20 + i * 16}" cy="${y0 + 18}" r="4" fill="${t.muted}" fill-opacity=".5"/>`).join("");
  const blocks = [
    [20, 40, w - 40, 26],
    [20, 80, (w - 50) * (0.45 + r() * 0.2), 120],
    [0, 80, 0, 120],
    [20, 215, (w - 60) / 3, 70],
    [0, 215, (w - 60) / 3, 70],
    [0, 215, (w - 60) / 3, 70],
    [20, 300, w - 40, 60],
  ];
  blocks[2][0] = 30 + blocks[1][2];
  blocks[2][2] = w - 40 - blocks[1][2] - 10;
  blocks[4][0] = 30 + blocks[3][2];
  blocks[5][0] = 40 + blocks[3][2] * 2;
  blocks.forEach(([bx, by, bw, bh], i) => {
    const filled = r() < 0.35;
    s += `<rect x="${x0 + bx}" y="${y0 + by}" width="${bw}" height="${bh}" rx="5" fill="${t.accent}" fill-opacity="${filled ? 0.16 : 0.03}" stroke="${t.accent}" stroke-opacity=".8"/>`;
    if (i === 1) s += [0, 1, 2].map((k) => `<rect x="${x0 + bx + 14}" y="${y0 + by + 18 + k * 22}" width="${bw * (0.8 - k * 0.2)}" height="8" rx="4" fill="${t.accent2}" fill-opacity=".35"/>`).join("");
  });
  return s;
}

function motifAi(r, t) {
  let s = "";
  const pts = Array.from({ length: 34 }, () => [640 + r() * 520, 70 + r() * 520]);
  for (let i = 0; i < pts.length; i++) {
    const d = pts.map((p, j) => [Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), j]).sort((a, b) => a[0] - b[0]);
    for (const [, j] of d.slice(1, 3)) s += `<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${pts[j][0]}" y2="${pts[j][1]}" stroke="${t.accent}" stroke-opacity=".45"/>`;
  }
  pts.forEach(([x, y], i) => {
    const hot = r() < 0.2;
    s += `<circle cx="${x}" cy="${y}" r="${hot ? 7 : 4}" fill="${hot ? t.accent2 : t.accent}" ${hot ? 'filter="url(#glow)"' : ""}/>`;
    if (i % 9 === 0) s += `<circle cx="${x}" cy="${y}" r="18" fill="none" stroke="${t.accent2}" stroke-opacity=".3"/>`;
  });
  return s;
}

function motifCyber(r, t) {
  let s = "";
  const crack = (x, y, a, n, w) => {
    let d = `M${x},${y}`;
    for (let i = 0; i < n; i++) {
      a += (r() - 0.5) * 1.3;
      x += Math.cos(a) * (14 + r() * 18);
      y += Math.sin(a) * (14 + r() * 18);
      d += ` L${x.toFixed(1)},${y.toFixed(1)}`;
      if (r() < 0.12) s += crackPath(x, y, a + (r() < 0.5 ? -1 : 1), Math.round(n * 0.4), w * 0.6);
    }
    return `<path d="${d}" fill="none" stroke="${t.accent}" stroke-width="${w}" stroke-linecap="round" filter="url(#glow)"/>`;
  };
  const crackPath = (x, y, a, n, w) => crack(x, y, a, n, w);
  s += crack(850 + r() * 120, 40, Math.PI / 2, 24, 3);
  s += crack(1180, 200 + r() * 200, Math.PI - 0.3, 14, 2.2);
  s += crack(700, 600, -Math.PI / 2 + 0.4, 16, 2.2);
  // target reticle
  const cx = 820 + r() * 200, cy = 260 + r() * 160;
  s += `<circle cx="${cx}" cy="${cy}" r="56" fill="none" stroke="${t.fg}" stroke-opacity=".35"/>`;
  s += `<path d="M${cx} ${cy - 80}V${cy - 30}M${cx} ${cy + 30}V${cy + 80}M${cx - 80} ${cy}H${cx - 30}M${cx + 30} ${cy}H${cx + 80}" stroke="${t.accent2}" stroke-opacity=".7"/>`;
  return s;
}

function motifNone(r, t) {
  let s = "";
  const cx = 900, cy = 330;
  for (let i = 1; i <= 7; i++) s += `<circle cx="${cx}" cy="${cy}" r="${i * 42 + r() * 10}" fill="none" stroke="${t.accent}" stroke-opacity="${0.5 - i * 0.05}"/>`;
  return s;
}

/** Full HTML document for one styled cover. */
export function coverHtml(p, { root, width, height }) {
  const side = p.sides[0] ?? "none";
  const t = THEMES[side] ?? THEMES.none;
  const r = rng(p.slug);
  const font = (f) => pathToFileURL(path.join(root, "src", "fonts", f)).href;
  const motif = { web: motifWeb, ai: motifAi, cyber: motifCyber, none: motifNone }[side] ?? motifNone;
  const nameSize = p.name.length > 28 ? 70 : p.name.length > 18 ? 84 : 100;
  const stack = p.stack.slice(0, 5);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Clash;src:url("${font("ClashDisplay-Variable.woff2")}") format("woff2");font-weight:200 700}
@font-face{font-family:Satoshi;src:url("${font("Satoshi-Variable.woff2")}") format("woff2");font-weight:300 900}
@font-face{font-family:JBM;src:url("${font("jetbrains-mono-latin-400-normal.woff2")}") format("woff2")}
*{box-sizing:border-box;margin:0}
html,body{width:${width}px;height:${height}px;overflow:hidden;background:${t.bg};color:${t.fg};font-family:Satoshi,sans-serif}
.glow{position:absolute;inset:0;background:radial-gradient(60% 70% at 78% 45%, ${t.accent}33, transparent 70%), radial-gradient(40% 40% at 10% 100%, ${t.accent2}14, transparent 70%)}
.scan{position:absolute;inset:0;background:repeating-linear-gradient(to bottom, rgba(255,255,255,.03) 0 1px, transparent 1px 3px)}
svg{position:absolute;inset:0}
.text{position:absolute;left:64px;bottom:60px;width:620px}
.top{position:absolute;left:64px;top:56px;font:14px JBM,monospace;letter-spacing:.2em;text-transform:uppercase;color:${t.muted}}
.top b{color:${t.accent};font-weight:400}
.meta{font:15px JBM,monospace;letter-spacing:.16em;text-transform:uppercase;color:${t.accent}}
h1{font-family:Clash,sans-serif;font-weight:600;font-size:${nameSize}px;line-height:.95;letter-spacing:-.03em;margin:16px 0 28px;${side === "cyber" ? "text-transform:uppercase;" : ""}}
.stack{display:flex;flex-wrap:wrap;gap:10px}
.chip{display:flex;align-items:center;gap:8px;padding:6px 12px 6px 6px;border:1px solid ${t.accent}55;border-radius:999px;font:14px JBM,monospace;color:${t.fg}}
.ic{display:grid;place-items:center;min-width:28px;height:28px;padding:0 4px;border-radius:7px;background:${t.accent}26;color:${t.accent2 === t.fg ? t.accent : t.accent2};font:700 12px JBM,monospace}
</style></head><body>
<div class="glow"></div>${side === "cyber" ? '<div class="scan"></div>' : ""}
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<linearGradient id="fade" x1="0" x2="1"><stop offset="0" stop-color="${t.bg}"/><stop offset=".45" stop-color="${t.bg}" stop-opacity=".9"/><stop offset=".62" stop-color="${t.bg}" stop-opacity="0"/></linearGradient></defs>
${motif(r, t)}
<rect width="${width}" height="${height}" fill="url(#fade)"/></svg>
<div class="top">IB <b>/</b> ${esc(t.label)}</div>
<div class="text">
  <p class="meta">${esc(p.category)} · ${p.year}</p>
  <h1>${esc(p.name)}</h1>
  <div class="stack">${stack.map((s) => `<span class="chip"><span class="ic">${esc(tile(s))}</span>${esc(s)}</span>`).join("")}</div>
</div>
</body></html>`;
}
