"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/**
 * Crosshair reticle that follows the pointer and locks on to any [data-lock]
 * element: corner brackets snap to its bounds with "TARGET ACQUIRED".
 * Decorative only (aria-hidden); never rendered on touch / reduced motion.
 */
export default function ReticleCursor() {
  const root = useRef<HTMLDivElement>(null);
  const ret = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("custom-cursor");
    const r = ret.current!;
    const b = box.current!;
    const xTo = gsap.quickTo(r, "x", { duration: 0.18, ease: "power3.out" });
    const yTo = gsap.quickTo(r, "y", { duration: 0.18, ease: "power3.out" });
    let target: HTMLElement | null = null;
    let raf = 0;
    let shown = false;

    const track = () => {
      if (!target) return;
      const rect = target.getBoundingClientRect();
      gsap.set(b, { x: rect.left - 6, y: rect.top - 6, width: rect.width + 12, height: rect.height + 12 });
      raf = requestAnimationFrame(track);
    };

    const lock = (el: HTMLElement) => {
      target = el;
      root.current!.dataset.locked = "1";
      cancelAnimationFrame(raf);
      const rect = el.getBoundingClientRect();
      gsap.fromTo(
        b,
        { autoAlpha: 0, x: rect.left - 40, y: rect.top - 40, width: rect.width + 80, height: rect.height + 80 },
        {
          autoAlpha: 1, x: rect.left - 6, y: rect.top - 6, width: rect.width + 12, height: rect.height + 12,
          duration: 0.35, ease: "expo.out", overwrite: true,
          // once locked, follow the element through scrolling
          onComplete: () => {
            if (target === el) raf = requestAnimationFrame(track);
          },
        },
      );
    };
    const release = () => {
      target = null;
      cancelAnimationFrame(raf);
      delete root.current!.dataset.locked;
      gsap.to(b, { autoAlpha: 0, duration: 0.2, overwrite: true });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      if (!shown) {
        shown = true;
        gsap.set(r, { x: e.clientX, y: e.clientY });
        gsap.to(r, { autoAlpha: 1, duration: 0.2 });
      }
      xTo(e.clientX);
      yTo(e.clientY);
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-lock]") : null;
      if (el !== target) {
        if (el) lock(el);
        else release();
      }
    };
    const onLeave = () => {
      shown = false;
      gsap.to(r, { autoAlpha: 0, duration: 0.2 });
      release();
    };
    const onDown = () => gsap.to(r, { scale: 0.75, duration: 0.1, yoyo: true, repeat: 1 });

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    document.addEventListener("pointerleave", onLeave);
    return () => {
      html.classList.remove("custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={root} aria-hidden className="reticle pointer-events-none fixed inset-0 z-[var(--z-cursor)]">
      <div ref={box} className="reticle-box invisible absolute top-0 left-0">
        <span className="rb rb-tl" />
        <span className="rb rb-tr" />
        <span className="rb rb-bl" />
        <span className="rb rb-br" />
        <span className="reticle-label">Target acquired</span>
      </div>
      <div ref={ret} className="reticle-cross invisible absolute top-0 left-0">
        <svg width="44" height="44" viewBox="-22 -22 44 44" fill="none" strokeWidth="1.25">
          <circle r="13" className="rc-ring" />
          <path d="M0 -21 V-8 M0 8 V21 M-21 0 H-8 M8 0 H21" className="rc-ticks" />
          <circle r="1.6" className="rc-dot" />
        </svg>
      </div>
    </div>
  );
}
