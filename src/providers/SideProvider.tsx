"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { isSideId, sides, type ThemeId } from "@/sides/registry";

interface SideCtx {
  /** Theme implied by the route ("hub", "profile", a side id), or null on project pages. */
  routeTheme: ThemeId | null;
  /** Temporarily show another theme (hub portal hover); null restores. Resets on navigation. */
  preview: (theme: ThemeId | null) => void;
}

const Ctx = createContext<SideCtx>({ routeTheme: "hub", preview: () => {} });

/** Pure, SSR-safe mapping from a pathname to its theme. */
function routeThemeFor(pathname: string): ThemeId | null {
  const p = pathname.replace(/\/$/, "") || "/";
  const side = sides.find((s) => s.route === p);
  if (side) return side.id;
  if (p === "/profile") return "profile";
  if (p.startsWith("/projects/")) return null; // decided by ?from= or the project's own side
  return "hub";
}

export function SideProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const routeTheme = routeThemeFor(pathname);
  // A preview only applies on the page where it was started, so navigating clears it.
  const [previewState, setPreviewState] = useState<{ path: string; theme: ThemeId } | null>(null);
  const previewing = previewState?.path === pathname ? previewState.theme : null;

  useEffect(() => {
    const root = document.documentElement;
    if (previewing) {
      root.dataset.side = previewing;
    } else if (routeTheme) {
      root.dataset.side = routeTheme;
    } else {
      // project page: ?from=<side> wins; otherwise the page's <ThemeOverride> sets it.
      const from = new URLSearchParams(window.location.search).get("from");
      if (isSideId(from)) root.dataset.side = from;
    }
  }, [routeTheme, previewing, pathname]);

  const preview = useCallback(
    (theme: ThemeId | null) => setPreviewState(theme ? { path: pathname, theme } : null),
    [pathname],
  );
  const value = useMemo(() => ({ routeTheme, preview }), [routeTheme, preview]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSide() {
  return useContext(Ctx);
}

/** Project pages: theme by ?from=<side>, else fall back to the project's own side. */
export function ThemeOverride({ theme }: { theme: ThemeId }) {
  useEffect(() => {
    const from = new URLSearchParams(window.location.search).get("from");
    document.documentElement.dataset.side = isSideId(from) ? from : theme;
  }, [theme]);
  return null;
}
