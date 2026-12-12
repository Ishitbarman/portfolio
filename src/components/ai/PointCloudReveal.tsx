"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";

export interface PointCloudHandle {
  /** Animate scattered points into the portrait. Resolves when settled. */
  play: (durationMs?: number) => Promise<void>;
  /** Drop the cloud immediately (intro skipped). A running play() resolves. */
  stop: () => void;
}

interface Pt {
  sx: number; sy: number; // start
  tx: number; ty: number; // target
  delay: number;
  c: string;
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * 2D-canvas point cloud that resolves into an image. The image is sampled on
 * a grid (only opaque pixels), each sample becomes a point that flies in from
 * a scattered, depth-shuffled cloud. Plain canvas: ~5k points, ~1.6s.
 */
export const PointCloudReveal = forwardRef<PointCloudHandle, { src: string; className?: string }>(
  function PointCloudReveal({ src, className }, ref) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const stopped = useRef(false);

    useImperativeHandle(ref, () => ({
      stop() {
        stopped.current = true;
        const cv = canvas.current;
        cv?.getContext("2d")?.clearRect(0, 0, cv.width, cv.height);
      },
      async play(durationMs = 1600) {
        const cv = canvas.current;
        if (!cv) return;
        stopped.current = false;
        const rect = cv.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        cv.width = Math.round(rect.width * dpr);
        cv.height = Math.round(rect.height * dpr);
        const ctx = cv.getContext("2d")!;
        ctx.scale(dpr, dpr);

        // sample the image at display size
        const img = new Image();
        img.src = src;
        await img.decode().catch(() => undefined);
        if (!img.naturalWidth || stopped.current) return;
        const off = document.createElement("canvas");
        off.width = Math.round(rect.width);
        off.height = Math.round(rect.height);
        const octx = off.getContext("2d", { willReadFrequently: true })!;
        octx.drawImage(img, 0, 0, off.width, off.height);
        const data = octx.getImageData(0, 0, off.width, off.height).data;
        const step = Math.max(3, Math.round(Math.sqrt((off.width * off.height) / 5200)));
        const pts: Pt[] = [];
        const cx = rect.width / 2;
        const cy = rect.height * 0.4;
        for (let y = 0; y < off.height; y += step) {
          for (let x = 0; x < off.width; x += step) {
            const i = (y * off.width + x) * 4;
            const a = data[i + 3];
            if (a < 60) continue;
            const ang = Math.random() * Math.PI * 2;
            const rad = (0.35 + Math.random() * 0.9) * Math.max(rect.width, rect.height);
            pts.push({
              sx: cx + Math.cos(ang) * rad,
              sy: cy + Math.sin(ang) * rad * 0.7,
              tx: x,
              ty: y,
              // reveal sweeps roughly top → bottom, with jitter
              delay: (y / off.height) * 0.35 + Math.random() * 0.25,
              c: `rgba(${data[i]},${data[i + 1]},${data[i + 2]},${(a / 255).toFixed(2)})`,
            });
          }
        }
        const size = step * 0.9;
        const total = durationMs / 1000;
        const span = 1 - 0.6; // each point animates over the last 40%+ of the run
        return new Promise<void>((resolve) => {
          const t0 = performance.now();
          const frame = (now: number) => {
            if (stopped.current) return resolve();
            const t = Math.min(1, (now - t0) / 1000 / total);
            ctx.clearRect(0, 0, rect.width, rect.height);
            for (const p of pts) {
              const local = Math.min(1, Math.max(0, (t - p.delay) / span));
              const e = easeOutCubic(local);
              const x = p.sx + (p.tx - p.sx) * e;
              const y = p.sy + (p.ty - p.sy) * e;
              ctx.globalAlpha = 0.25 + 0.75 * e;
              ctx.fillStyle = local < 1 ? "#b49cfb" : p.c;
              if (local > 0.85) ctx.fillStyle = p.c;
              const s = local < 1 ? size * (0.6 + 0.4 * e) : size + 0.6;
              ctx.fillRect(x, y, s, s);
            }
            if (t < 1) requestAnimationFrame(frame);
            else resolve();
          };
          requestAnimationFrame(frame);
        });
      },
    }));

    return <canvas ref={canvas} aria-hidden className={className} />;
  },
);
