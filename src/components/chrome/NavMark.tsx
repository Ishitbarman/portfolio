"use client";

import { useEffect } from "react";
import { isSideId } from "@/sides/registry";
import { currentPath, markRoute, saveScroll, type RouteKind } from "@/lib/nav-memory";

/**
 * Marks the current page in the navigation memory. Side pages also keep
 * their scroll position saved, so returning from a project restores it.
 * For project pages, `side` is the fallback; ?from=<side> wins.
 */
export function NavMark({ kind, side }: { kind: RouteKind; side?: string }) {
  useEffect(() => {
    let resolved = side;
    if (kind === "project") {
      const from = new URLSearchParams(window.location.search).get("from");
      if (isSideId(from)) resolved = from;
    }
    const path = currentPath();
    markRoute({ kind, side: resolved, path });

    if (kind !== "side") return;
    let t = 0;
    const onScroll = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => saveScroll(path, window.scrollY), 120);
    };
    // save right away on any click too (e.g. opening a project mid-scroll)
    const onClick = () => saveScroll(path, window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("click", onClick, true);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("click", onClick, true);
    };
  }, [kind, side]);
  return null;
}
