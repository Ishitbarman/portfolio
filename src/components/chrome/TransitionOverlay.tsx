"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { gsap } from "gsap";
import type { ThemeId, TransitionKind } from "@/sides/registry";

export interface OverlayHandle {
  cover: (opts: { kind: TransitionKind; origin: { x: number; y: number } }, reduced: boolean) => Promise<void>;
  reveal: (opts: { kind: TransitionKind; origin: { x: number; y: number } }, reduced: boolean) => Promise<void>;
}

const COLS = 10;
const SLICES = 7;

/**
 * Full-screen themed curtain between routes. Rendered with the DESTINATION
 * theme (data-side) so it previews where you're going. No variant flashes:
 * every effect is a single wipe, well under 3 flashes per second.
 */
export const TransitionOverlay = forwardRef<OverlayHandle, { theme: ThemeId; kind: TransitionKind; label: string }>(
  function TransitionOverlay({ theme, kind, label }, ref) {
    const root = useRef<HTMLDivElement>(null);

    const run = (tl: gsap.core.Timeline) => new Promise<void>((resolve) => tl.eventCallback("onComplete", () => resolve()));

    useImperativeHandle(ref, () => ({
      cover({ kind, origin }, reduced) {
        const el = root.current!;
        const tl = gsap.timeline();
        gsap.set(el, { visibility: "visible" });
        if (reduced || kind === "fade") {
          tl.fromTo(el.querySelector(".tx-fade"), { opacity: 0 }, { opacity: 1, duration: reduced ? 0.2 : 0.35, ease: "power2.out" });
        } else if (kind === "grid") {
          tl.fromTo(
            el.querySelectorAll(".tx-col"),
            { scaleY: 0, transformOrigin: "50% 100%" },
            { scaleY: 1, duration: 0.5, ease: "expo.inOut", stagger: { each: 0.035, from: "center" } },
          ).fromTo(el.querySelector(".tx-label"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.25 }, "-=0.2");
        } else if (kind === "dissolve") {
          const r = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y));
          tl.fromTo(
            el.querySelector(".tx-orb"),
            { clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` },
            { clipPath: `circle(${r + 40}px at ${origin.x}px ${origin.y}px)`, duration: 0.7, ease: "power3.inOut" },
          )
            .fromTo(el.querySelector(".tx-dots"), { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.6, ease: "power2.out" }, 0.1)
            .fromTo(el.querySelector(".tx-label"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.25 }, "-=0.25");
        } else if (kind === "scan") {
          tl.fromTo(
            el.querySelectorAll(".tx-slice"),
            { xPercent: (i) => (i % 2 ? 101 : -101) },
            { xPercent: 0, duration: 0.42, ease: "power4.inOut", stagger: 0.03 },
          )
            .fromTo(el.querySelector(".tx-scan"), { yPercent: -100, opacity: 1 }, { yPercent: 2000, duration: 0.45, ease: "none" }, 0.15)
            .fromTo(el.querySelector(".tx-label"), { opacity: 0 }, { opacity: 1, duration: 0.15 }, "-=0.2");
        }
        return run(tl);
      },
      reveal({ kind }, reduced) {
        const el = root.current!;
        const tl = gsap.timeline({ onComplete: () => void gsap.set(el, { visibility: "hidden" }) });
        if (reduced || kind === "fade") {
          tl.to(el.querySelector(".tx-fade"), { opacity: 0, duration: reduced ? 0.2 : 0.4, ease: "power2.inOut" });
        } else if (kind === "grid") {
          tl.to(el.querySelector(".tx-label"), { opacity: 0, duration: 0.15 }).to(
            el.querySelectorAll(".tx-col"),
            { scaleY: 0, transformOrigin: "50% 0%", duration: 0.55, ease: "expo.inOut", stagger: { each: 0.035, from: "edges" } },
            "<",
          );
        } else if (kind === "dissolve") {
          tl.to(el.querySelector(".tx-label"), { opacity: 0, duration: 0.15 })
            .to(el.querySelector(".tx-dots"), { opacity: 0, scale: 0.9, duration: 0.5, ease: "power2.in" }, "<")
            .to(el.querySelector(".tx-orb"), { opacity: 0, filter: "blur(18px)", duration: 0.6, ease: "power2.inOut" }, "<0.05");
        } else if (kind === "scan") {
          tl.to(el.querySelector(".tx-label"), { opacity: 0, duration: 0.1 }).to(
            el.querySelectorAll(".tx-slice"),
            { xPercent: (i) => (i % 2 ? -101 : 101), duration: 0.45, ease: "power4.inOut", stagger: 0.03 },
            "<",
          );
        }
        return run(tl);
      },
    }));

    return (
      <div
        ref={root}
        data-side={theme}
        className="tx-root pointer-events-auto fixed inset-0 z-[var(--z-overlay)]"
        style={{ visibility: "hidden" }}
      >
        <p role="status" className="sr-only">
          {label}
        </p>

        {(kind === "fade") && <div className="tx-fade absolute inset-0 bg-bg" />}

        {kind === "grid" && (
          <div className="absolute inset-0 flex">
            {Array.from({ length: COLS }, (_, i) => (
              <div key={i} className="tx-col tx-gridpaper h-full flex-1 border-r border-line bg-bg" />
            ))}
          </div>
        )}

        {kind === "dissolve" && (
          <>
            <div className="tx-orb absolute inset-0" style={{ background: "radial-gradient(circle at 50% 50%, var(--surface-2), var(--bg) 70%)" }} />
            <div className="tx-dots absolute inset-0" aria-hidden />
          </>
        )}

        {kind === "scan" && (
          <>
            <div className="absolute inset-0 flex flex-col">
              {Array.from({ length: SLICES }, (_, i) => (
                <div key={i} className="tx-slice w-full flex-1 bg-bg" style={{ borderBottom: "1px solid var(--line)" }} />
              ))}
            </div>
            <div className="tx-scan absolute inset-x-0 top-0 h-[6vh] opacity-0" style={{ background: "linear-gradient(to bottom, transparent, var(--glow), transparent)" }} />
          </>
        )}

        {kind !== "fade" && (
          <p aria-hidden className="tx-label absolute bottom-[8vh] left-[var(--gutter)] font-mono text-sm uppercase tracking-[0.2em] text-accent-text opacity-0">
            {label}
          </p>
        )}
      </div>
    );
  },
);
