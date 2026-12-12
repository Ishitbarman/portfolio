"use client";

import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

/** Soft round sprite for point clouds. */
export function makeDotTexture(inner = "rgba(255,255,255,1)", mid = "rgba(255,255,255,0.6)"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.3, mid);
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/**
 * Window pointer in normalised device coords relative to the canvas.
 * The canvases sit behind page content, so we listen on window instead of
 * relying on R3F's own pointer events.
 */
export function usePointerNdc(enabled: boolean) {
  const { gl } = useThree();
  const ndc = useRef(new THREE.Vector2(10, 10));
  const active = useRef(false);
  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: PointerEvent) => {
      const r = gl.domElement.getBoundingClientRect();
      ndc.current.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      active.current = true;
    };
    const onLeave = () => (active.current = false);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled, gl]);
  return { ndc, active };
}
