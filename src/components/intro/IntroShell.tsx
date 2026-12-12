"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { gsap } from "gsap";
import { usePathname } from "next/navigation";
import { prefersReducedMotion } from "@/lib/motion";
import { useLenis } from "@/providers/LenisProvider";
import { shouldPlayIntro } from "@/lib/nav-memory";

/** Window event fired when an intro hands over to its page (e.g. "intro-done:cyber"). */
export const introDone = (id: string) => `intro-done:${id}`;

/** How long after the intro a key / click still skips the hero's own reveal (longest: cyber, ~2.7s). */
const REVEAL_WINDOW = 3000;

/**
 * detail of the intro-done event. instant = show the final state right now:
 * the intro wasn't played, or the visitor skipped it. It can also arrive a
 * second time, mid-reveal, so listeners must be able to settle at any point.
 */
export interface IntroDoneDetail {
  instant: boolean;
}
export function isInstant(e: Event): boolean {
  return !!(e as CustomEvent<IntroDoneDetail>).detail?.instant;
}

export interface IntroCtx {
  el: HTMLDivElement;
  /** querySelectorAll inside the intro */
  q: (sel: string) => HTMLElement[];
  /** Hand over to the page now (the intro may keep animating out afterwards). */
  done: () => void;
}

interface Props {
  /** Side id ("hub", "web", "ai", "cyber"): names the done event. */
  id: string;
  /** Builds the full-motion timeline. Call ctx.done() (or let it complete) to hand over. */
  build: (ctx: IntroCtx) => gsap.core.Timeline;
  /** One line shown in the reduced-motion version (a plain fade). */
  reducedLine: string;
  /** Screen-reader description of what's playing. */
  label: string;
  className?: string;
  style?: CSSProperties;
  /** Called when the intro hands over; instant = not played or skipped: show the final state. */
  onDone?: (instant: boolean) => void;
  children: ReactNode;
}

/**
 * Shared shell for every side's intro:
 * - plays when entering from the hub, another side, or a fresh load; does NOT
 *   play when returning from one of this side's own project pages (hub: only
 *   on a fresh load). See lib/nav-memory.ts. Unmounts when finished.
 * - skippable from the first frame: Skip button, any key, or a click/tap
 *   (a visible "Press any key to skip" hint is always on screen)
 *   Skipping lands on the finished page, not on the start of the hero reveal.
 * - reduced motion: the intro's one line fades in and out, nothing else
 * - pauses smooth scrolling while it plays
 * - fires `intro-done:<id>` so the page can run its reveal
 * Photosensitivity is each intro's job: no more than 3 flashes per second.
 */
export function IntroShell({ id, build, reducedLine, label, className = "", style, onDone, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  // Decided once per mount. On the server (and so on a fresh load's hydration) it plays.
  // Use the route being rendered, not window.location: on a client-side link
  // navigation the new page renders before the URL updates.
  const pathname = usePathname();
  const [active, setActive] = useState(() => typeof window === "undefined" || shouldPlayIntro(id, pathname));
  const buildRef = useRef(build);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    buildRef.current = build;
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    const el = root.current;
    if (!el) {
      // intro skipped (e.g. back from one of this side's projects): page shows its final state
      onDoneRef.current?.(true);
      window.dispatchEvent(new CustomEvent<IntroDoneDetail>(introDone(id), { detail: { instant: true } }));
      return;
    }
    lenis?.current?.stop();
    const handOver = (instant: boolean) => {
      lenis?.current?.start();
      onDoneRef.current?.(instant);
      window.dispatchEvent(new CustomEvent<IntroDoneDetail>(introDone(id), { detail: { instant } }));
    };
    let handedOver = false;
    const done = () => {
      if (handedOver) return;
      handedOver = true;
      handOver(false);
    };
    let revealTimer = 0;
    const finish = () => {
      done();
      setActive(false);
      // the hero's own reveal is still running: it stays skippable until it's over
      revealTimer = window.setTimeout(stopListening, REVEAL_WINDOW);
    };
    const q = (sel: string) => [...el.querySelectorAll<HTMLElement>(sel)];

    let tl: gsap.core.Timeline;
    if (prefersReducedMotion()) {
      gsap.set(q(".ix-stage"), { autoAlpha: 0 });
      tl = gsap
        .timeline()
        .fromTo(q(".ix-reduced"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 })
        .to(el, { autoAlpha: 0, duration: 0.4 }, "+=0.8");
    } else {
      tl = buildRef.current({ el, q, done });
    }
    tl.eventCallback("onComplete", finish);

    window.addEventListener("keydown", skip);
    // Window, not the panel: it may already be sliding away. And click, not
    // pointerdown: the panel must still be there when the tap ends, or the tap
    // would land on whatever link is underneath. Covers the Skip button too.
    window.addEventListener("click", skip);
    return () => {
      stopListening();
      tl.kill();
    };

    // Skip = the page's finished state right now, whether the intro is still
    // playing or the hero is already mid-reveal.
    function skip() {
      stopListening();
      tl.kill();
      handedOver = true;
      setActive(false);
      handOver(true);
    }
    function stopListening() {
      window.clearTimeout(revealTimer);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("click", skip);
    }
  }, [id, lenis]);

  if (!active) return null;
  return (
    <div
      ref={root}
      className={`intro-shell no-print fixed inset-0 z-[var(--z-overlay)] overflow-hidden ${className}`}
      style={style}
    >
      <p className="sr-only" role="status">
        {label}. Press any key to skip.
      </p>
      <div className="ix-stage absolute inset-0" aria-hidden>
        {children}
      </div>
      <p aria-hidden className="ix-reduced absolute inset-0 flex items-center justify-center px-[var(--gutter)] text-center font-display text-[clamp(1.6rem,4vw,3.5rem)] leading-tight">
        {reducedLine}
      </p>
      {/* skip affordances: always visible from the first frame, kept clear of the nav */}
      <div className="ix-bar absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-4 px-[var(--gutter)] pb-4">
        <p aria-hidden className="ix-hint font-mono text-xs tracking-[0.22em] uppercase">
          <span className="ix-hint-key">Press any key to skip</span>
          <span className="ix-hint-tap">Tap anywhere to skip</span>
        </p>
        <button
          type="button"
          className="ix-skip shrink-0 rounded-full border px-4 py-2 font-mono text-xs tracking-[0.2em] uppercase"
        >
          Skip intro
        </button>
      </div>
    </div>
  );
}
