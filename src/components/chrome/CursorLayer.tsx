"use client";

import dynamic from "next/dynamic";
import { getSide } from "@/sides/registry";
import { useSide } from "@/providers/SideProvider";
import { useMotionPrefs } from "@/lib/motion";

// Each cursor is its own chunk, loaded only on the side that uses it.
const cursors = {
  reticle: dynamic(() => import("@/components/cyber/ReticleCursor"), { ssr: false }),
  ring: dynamic(() => import("@/components/web/RingCursor"), { ssr: false }),
  node: dynamic(() => import("@/components/ai/NodeCursor"), { ssr: false }),
} as const;

/**
 * Renders the current side's custom cursor (from the registry's `cursor`
 * field). Off on touch devices and for reduced motion: the native cursor
 * stays.
 */
export function CursorLayer() {
  const { routeTheme } = useSide();
  const { lite } = useMotionPrefs();
  const kind = routeTheme ? getSide(routeTheme)?.cursor : undefined;
  if (lite || !kind || kind === "none" || !(kind in cursors)) return null;
  const Cursor = cursors[kind as keyof typeof cursors];
  return <Cursor key={kind} />;
}
