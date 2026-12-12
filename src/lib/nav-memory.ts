"use client";

/**
 * In-app navigation memory (sessionStorage + module state). Answers:
 *   - "where did the visitor come from?" → decides whether intros play
 *   - "is the previous history entry this project's side?" → Back link
 *   - "where was the visitor scrolled on that side?" → scroll restore
 *
 * Every page marks itself on mount (see <NavMark>). No referrer guessing.
 */

export type RouteKind = "hub" | "side" | "project" | "other";
export interface RouteRec {
  kind: RouteKind;
  side?: string;
  path: string;
}
interface Store {
  cur: RouteRec | null;
  prev: RouteRec | null;
  /** The side page a chain of project pages was opened from (survives project → project replaces). */
  origin: { side: string; path: string } | null;
}

const KEY = "ib:nav";
const SCROLL_KEY = "ib:scroll";

// Module state resets on every full page load, which is how we detect "fresh".
let marks = 0;
let firstPath: string | null = null;

function read(): Store {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "") as Store;
  } catch {
    return { cur: null, prev: null, origin: null };
  }
}
function write(s: Store) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}

export function currentPath(): string {
  return window.location.pathname.replace(/\/$/, "") + window.location.search || "/";
}

function navType(): string {
  const e = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  return e?.type ?? "navigate";
}

/** Record that the page at rec.path is now showing. Idempotent per path. */
export function markRoute(rec: RouteRec) {
  const s = read();
  if (s.cur?.path === rec.path && marks > 0) return; // StrictMode re-run / same page
  if (marks === 0) firstPath = rec.path;
  marks++;
  const prev = s.cur;
  let origin = s.origin;
  if (rec.kind === "project") {
    if (prev?.kind === "side" && prev.side === rec.side) origin = { side: rec.side!, path: prev.path };
    else if (prev?.kind !== "project") origin = null;
  } else {
    origin = null;
  }
  write({ cur: rec, prev, origin });
}

/** True for the first route of a freshly loaded (or reloaded) document. */
function isFresh(path: string): boolean {
  const first = marks === 0 || (marks === 1 && firstPath === path);
  return first && navType() !== "back_forward";
}

/** The page the visitor arrived from, for the page at `path` (null if fresh / unknown). */
export function cameFrom(path = currentPath()): RouteRec | null {
  if (isFresh(path)) return null;
  const s = read();
  return s.cur?.path === path ? s.prev : s.cur;
}

/**
 * Should the intro for `id` play right now?
 *  - side intros: yes, unless returning from one of that side's own project pages
 *  - hub intro: only on a fresh load / direct visit
 */
export function shouldPlayIntro(id: string, path = currentPath()): boolean {
  const from = cameFrom(path);
  if (!from) return true;
  if (id === "hub") return false;
  return !(from.kind === "project" && from.side === id);
}

/** If the previous history entry is `side`'s page, return its path (so Back can pop history). */
export function sideOriginFor(side: string): string | null {
  const s = read();
  return s.origin?.side === side ? s.origin.path : null;
}

/* ---------------- scroll positions of side pages ---------------- */
export function saveScroll(path: string, y: number) {
  try {
    const all = JSON.parse(sessionStorage.getItem(SCROLL_KEY) ?? "{}") as Record<string, number>;
    all[path] = Math.round(y);
    sessionStorage.setItem(SCROLL_KEY, JSON.stringify(all));
  } catch {}
}

/** Scroll position to restore for `path`: only when returning from that side's own project. */
export function restoreScrollFor(path: string, side: string | undefined): number | null {
  if (!side) return null;
  const from = cameFrom(path);
  if (!(from?.kind === "project" && from.side === side)) return null;
  try {
    const all = JSON.parse(sessionStorage.getItem(SCROLL_KEY) ?? "{}") as Record<string, number>;
    return typeof all[path] === "number" ? all[path] : null;
  } catch {
    return null;
  }
}

