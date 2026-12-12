"use client";

import { Canvas, type CanvasProps } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import { useMotionPrefs } from "@/lib/motion";

interface Props extends Omit<CanvasProps, "children" | "frameloop" | "dpr"> {
  children: React.ReactNode;
  className?: string;
}

/**
 * Shared R3F canvas wrapper for every side's scene:
 * - device pixel ratio capped (1.5 on desktop, 1 on touch)
 * - stops rendering when scrolled off-screen or the tab is hidden
 * - reduced motion: renders on demand (a still frame), no animation loop
 */
export function SceneCanvas({ children, className, ...rest }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const { reduced, touch } = useMotionPrefs();

  useEffect(() => {
    const el = wrap.current!;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const frameloop = reduced ? "demand" : visible && tabVisible ? "always" : "never";

  return (
    <div ref={wrap} className={className} aria-hidden>
      <Canvas
        frameloop={frameloop}
        dpr={touch ? 1 : [1, 1.5]}
        gl={{ antialias: !touch, alpha: true, powerPreference: "high-performance" }}
        {...rest}
      >
        <Suspense fallback={null}>{children}</Suspense>
      </Canvas>
    </div>
  );
}
