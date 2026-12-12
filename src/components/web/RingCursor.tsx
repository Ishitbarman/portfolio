"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/**
 * Web side cursor: a precise dot + a lagging ring. Over links/buttons the
 * ring grows; over project cards it becomes a "</>" badge.
 * Decorative only; never rendered on touch / reduced motion.
 */
export default function RingCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("custom-cursor");
    const d = dot.current!;
    const r = ring.current!;
    const dx = gsap.quickTo(d, "x", { duration: 0.08, ease: "power3.out" });
    const dy = gsap.quickTo(d, "y", { duration: 0.08, ease: "power3.out" });
    const rx = gsap.quickTo(r, "x", { duration: 0.45, ease: "power3.out" });
    const ry = gsap.quickTo(r, "y", { duration: 0.45, ease: "power3.out" });
    let shown = false;
    let mode = "";

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      if (!shown) {
        shown = true;
        gsap.set([d, r], { x: e.clientX, y: e.clientY });
        gsap.to([d, r], { autoAlpha: 1, duration: 0.2 });
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      const t = e.target instanceof Element ? e.target : null;
      const next = t?.closest("[data-project-card], [data-rail-card]") ? "code" : t?.closest("a, button, [role=button]") ? "link" : "";
      if (next !== mode) {
        mode = next;
        r.dataset.mode = mode;
      }
    };
    const onLeave = () => {
      shown = false;
      gsap.to([d, r], { autoAlpha: 0, duration: 0.2 });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      html.classList.remove("custom-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[var(--z-cursor)]">
      <div ref={ring} className="ring-cursor invisible absolute top-0 left-0">
        <span className="ring-label">&lt;/&gt;</span>
      </div>
      <div ref={dot} className="ring-dot invisible absolute top-0 left-0" />
    </div>
  );
}
