"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { prefersReducedMotion } from "@/lib/motion";
import { getSide, sides, type ThemeId, type TransitionKind } from "@/sides/registry";
import { TransitionOverlay, type OverlayHandle } from "@/components/chrome/TransitionOverlay";

interface Pending {
  href: string;
  theme: ThemeId;
  kind: TransitionKind;
  label: string;
  origin: { x: number; y: number };
}

interface TransitionCtx {
  /** Navigate with the themed transition for the destination. */
  go: (href: string, origin?: { x: number; y: number }) => void;
}

const Ctx = createContext<TransitionCtx>({ go: () => {} });

/** Work out the destination's theme, transition style and label from its href. */
function describe(href: string): Omit<Pending, "href" | "origin"> {
  const url = new URL(href, "http://x");
  const path = url.pathname.replace(/\/$/, "") || "/";
  const side = sides.find((s) => s.route === path) ?? getSide(url.searchParams.get("from") ?? "");
  if (side) return { theme: side.id, kind: side.transition, label: `${side.name}: ${side.persona}` };
  if (path === "/profile") return { theme: "profile", kind: "fade", label: "Full profile" };
  return { theme: "hub", kind: "fade", label: "Loading" };
}

export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, setPending] = useState<Pending | null>(null);
  const overlay = useRef<OverlayHandle>(null);
  const busy = useRef(false);
  const fromPath = useRef<string | null>(null);

  const go = useCallback(
    (href: string, origin?: { x: number; y: number }) => {
      if (busy.current) return;
      const target = new URL(href, window.location.href);
      if (target.pathname === window.location.pathname && target.search === window.location.search) return;
      busy.current = true;
      fromPath.current = window.location.pathname;
      router.prefetch(href);
      setPending({
        href,
        origin: origin ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 },
        ...describe(href),
      });
    },
    [router],
  );

  // Phase 1: overlay mounted -> cover the screen, then navigate.
  useEffect(() => {
    if (!pending) return;
    let cancelled = false;
    const reduced = prefersReducedMotion();
    overlay.current?.cover(pending, reduced).then(() => {
      if (cancelled) return;
      document.documentElement.dataset.side = pending.theme;
      router.push(pending.href);
    });
    // Safety net: never leave the screen covered.
    const failSafe = window.setTimeout(() => {
      busy.current = false;
      setPending(null);
    }, 4000);
    return () => {
      cancelled = true;
      window.clearTimeout(failSafe);
    };
  }, [pending, router]);

  // Phase 2: the new route rendered -> reveal it and hand focus to the content.
  useEffect(() => {
    if (!pending || fromPath.current === null || pathname === fromPath.current) return;
    fromPath.current = null;
    const reduced = prefersReducedMotion();
    // wait one frame so the new page has painted under the overlay
    const raf = requestAnimationFrame(() => {
      overlay.current?.reveal(pending, reduced).then(() => {
        busy.current = false;
        setPending(null);
        document.getElementById("main")?.focus({ preventScroll: true });
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname, pending]);

  return (
    <Ctx.Provider value={{ go }}>
      {children}
      {pending && <TransitionOverlay ref={overlay} theme={pending.theme} kind={pending.kind} label={pending.label} />}
    </Ctx.Provider>
  );
}

export function useTransitionNav() {
  return useContext(Ctx);
}
