"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSyncExternalStore, type MouseEvent } from "react";
import { isSideId } from "@/sides/registry";
import { sideOriginFor } from "@/lib/nav-memory";

export interface SideLink {
  id: string;
  name: string;
  route: string;
}

/** ?from=<side> on the client (static pages can't read it at build time). */
function useFromSide(fallback: string): string {
  return useSyncExternalStore(
    () => () => {},
    () => {
      const from = new URLSearchParams(window.location.search).get("from");
      return isSideId(from) ? from : fallback;
    },
    () => fallback,
  );
}

const plainClick = (e: MouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

/**
 * "← Back to <Side>" at the top of every project page.
 * If the previous history entry is that side (side → project, possibly via
 * project → project replaces), it pops history so the hierarchy stays
 * project → side → hub and the side restores its scroll. Otherwise (direct
 * visit, no history) it's a normal link to the side.
 */
export function BackToSide({ fallbackSide, sides }: { fallbackSide: string; sides: SideLink[] }) {
  const router = useRouter();
  const sideId = useFromSide(fallbackSide);
  const side = sides.find((s) => s.id === sideId) ?? sides.find((s) => s.id === fallbackSide);
  if (!side) return null;
  return (
    <Link
      href={side.route}
      onClick={(e) => {
        if (!plainClick(e)) return;
        if (sideOriginFor(side.id)) {
          e.preventDefault();
          router.back();
        }
      }}
      className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 font-mono text-xs tracking-[0.16em] text-accent-text uppercase hover:border-accent"
    >
      <span aria-hidden>←</span> Back to {side.name}
    </Link>
  );
}

/**
 * Previous / next project within the side the visitor is browsing.
 * Uses router.replace so project pages never stack in history: Back always
 * returns to the side.
 */
export function ProjectPager({
  slug,
  fallbackSide,
  order,
}: {
  slug: string;
  fallbackSide: string;
  /** side id → ordered [slug, name] list */
  order: Record<string, [string, string][]>;
}) {
  const router = useRouter();
  const sideId = useFromSide(fallbackSide);
  const list = order[sideId] ?? order[fallbackSide] ?? [];
  const i = list.findIndex(([s]) => s === slug);
  if (i < 0 || list.length < 2) return null;
  const prev = list[(i - 1 + list.length) % list.length];
  const next = list[(i + 1) % list.length];
  const href = (s: string) => `/projects/${s}?from=${sideId}`;
  const go = (e: MouseEvent, s: string) => {
    if (!plainClick(e)) return;
    e.preventDefault();
    router.replace(href(s));
  };
  return (
    <nav aria-label="More projects on this side" className="mt-20 grid gap-4 border-t border-line pt-10 sm:grid-cols-2">
      <Link href={href(prev[0])} replace onClick={(e) => go(e, prev[0])} className="group rounded-[var(--radius)] border border-line p-6 hover:border-accent">
        <span className="font-mono text-xs tracking-[0.16em] text-muted uppercase">← Previous</span>
        <span className="mt-2 block text-step-1 font-medium group-hover:text-accent-text">{prev[1]}</span>
      </Link>
      <Link
        href={href(next[0])}
        replace
        onClick={(e) => go(e, next[0])}
        className="group rounded-[var(--radius)] border border-line p-6 text-right hover:border-accent"
      >
        <span className="font-mono text-xs tracking-[0.16em] text-muted uppercase">Next →</span>
        <span className="mt-2 block text-step-1 font-medium group-hover:text-accent-text">{next[1]}</span>
      </Link>
    </nav>
  );
}
