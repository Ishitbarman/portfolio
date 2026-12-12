"use client";

import { createContext, useContext, useEffect, useRef, type RefObject } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotionPrefs } from "@/lib/motion";
import { restoreScrollFor } from "@/lib/nav-memory";
import { sides } from "@/sides/registry";

gsap.registerPlugin(ScrollTrigger);

const LenisCtx = createContext<RefObject<Lenis | null> | null>(null);

/**
 * Lenis smooth scroll driven by GSAP's ticker, so ScrollTrigger and Lenis share
 * one clock. Disabled for reduced motion and on touch devices, where native
 * scrolling is better.
 */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  const { reduced, touch } = useMotionPrefs();
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (reduced || touch) return;
    const instance = new Lenis({ autoRaf: false, lerp: 0.1 });
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    lenisRef.current = instance;
    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      lenisRef.current = null;
    };
  }, [reduced, touch]);

  // New route: start at the top, except when returning to a side from one of
  // its own projects: then restore where the visitor was (after pinned
  // sections and layout have settled).
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const to = (y: number) => {
      if (lenisRef.current) lenisRef.current.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
    };
    const side = sides.find((s) => s.route === pathname)?.id;
    const y = restoreScrollFor(pathname, side);
    if (y == null) {
      to(0);
      ScrollTrigger.refresh();
      return;
    }
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        to(y);
      });
    });
    // once more after images / fonts settle
    const t = window.setTimeout(() => {
      ScrollTrigger.refresh();
      to(y);
    }, 400);
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
      window.clearTimeout(t);
    };
  }, [pathname]);

  return <LenisCtx.Provider value={lenisRef}>{children}</LenisCtx.Provider>;
}

/** Ref to the active Lenis instance (null when smooth scroll is off). */
export function useLenis() {
  return useContext(LenisCtx);
}
