"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

interface TrailPt {
  x: number;
  y: number;
  t: number;
}

const LIFE = 700; // ms a trail node lives
const SPACING = 26; // px between dropped nodes
const LINK = 140; // px: trail nodes within this distance of the cursor connect to it

/**
 * AI side cursor: a glowing node that drops fading nodes behind it, linked
 * like a little network (to each other and back to the cursor).
 * Decorative only; never rendered on touch / reduced motion.
 */
export default function NodeCursor() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const node = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("custom-cursor");
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const n = node.current!;
    const nx = gsap.quickTo(n, "x", { duration: 0.12, ease: "power3.out" });
    const ny = gsap.quickTo(n, "y", { duration: 0.12, ease: "power3.out" });
    const trail: TrailPt[] = [];
    let cx = -999;
    let cy = -999;
    let raf = 0;
    let shown = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = innerWidth * dpr;
      cv.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const draw = () => {
      raf = 0;
      const now = performance.now();
      while (trail.length && now - trail[0].t > LIFE) trail.shift();
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.lineWidth = 1;
      for (let i = 0; i < trail.length; i++) {
        const p = trail[i];
        const life = 1 - (now - p.t) / LIFE;
        if (i > 0) {
          const q = trail[i - 1];
          ctx.strokeStyle = `rgba(139,92,246,${0.5 * life})`;
          ctx.beginPath();
          ctx.moveTo(q.x, q.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
        const d = Math.hypot(p.x - cx, p.y - cy);
        if (d < LINK) {
          ctx.strokeStyle = `rgba(34,211,238,${0.35 * life * (1 - d / LINK)})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(cx, cy);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(180,156,251,${0.85 * life})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5 + 1.5 * life, 0, Math.PI * 2);
        ctx.fill();
      }
      if (trail.length) raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      if (!shown) {
        shown = true;
        gsap.set(n, { x: e.clientX, y: e.clientY });
        gsap.to(n, { autoAlpha: 1, duration: 0.2 });
      }
      nx(e.clientX);
      ny(e.clientY);
      cx = e.clientX;
      cy = e.clientY;
      const last = trail[trail.length - 1];
      if (!last || Math.hypot(last.x - cx, last.y - cy) > SPACING) trail.push({ x: cx, y: cy, t: performance.now() });
      const t = e.target instanceof Element ? e.target : null;
      n.dataset.hover = t?.closest("a, button, [data-project-card], [data-rail-card]") ? "1" : "";
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const onLeave = () => {
      shown = false;
      gsap.to(n, { autoAlpha: 0, duration: 0.2 });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", resize);
    return () => {
      html.classList.remove("custom-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[var(--z-cursor)]">
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      <div ref={node} className="node-cursor invisible absolute top-0 left-0" />
    </div>
  );
}
