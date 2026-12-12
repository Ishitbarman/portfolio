"use client";

import { useSyncExternalStore } from "react";

function mediaStore(query: string) {
  return {
    subscribe(cb: () => void) {
      if (typeof window === "undefined") return () => {};
      const mql = window.matchMedia(query);
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    get() {
      return typeof window !== "undefined" && window.matchMedia(query).matches;
    },
  };
}

const reducedStore = mediaStore("(prefers-reduced-motion: reduce)");
const coarseStore = mediaStore("(hover: none), (pointer: coarse)");

/**
 * reduced: the user prefers reduced motion. Glitches and heavy animation become fades.
 * touch:   coarse pointer / no hover. No custom cursors, lighter scenes, vertical stacks.
 * Both are false during SSR so the server markup is the full-motion version;
 * components must treat motion as progressive enhancement.
 */
export function useMotionPrefs() {
  const reduced = useSyncExternalStore(reducedStore.subscribe, reducedStore.get, () => false);
  const touch = useSyncExternalStore(coarseStore.subscribe, coarseStore.get, () => false);
  return { reduced, touch, lite: reduced || touch };
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
