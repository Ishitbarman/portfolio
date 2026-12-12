"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { webAssembly } from "@/content/sides/web";
import { useMotionPrefs } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

/**
 * Web side "3D/motion": a wireframe UI + backend assembling itself as you
 * scroll. Blocks start scattered in 3D space and snap into a page layout
 * (front end) wired to an API and a database (back end). Scrubbed by scroll,
 * pinned on desktop; static and fully assembled on touch / reduced motion.
 */
export function WireframeAssembly() {
  const section = useRef<HTMLElement>(null);
  const { lite } = useMotionPrefs();

  useEffect(() => {
    if (lite) return;
    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray<HTMLElement>(".wa-block");
      gsap.set(blocks, {
        x: () => gsap.utils.random(-320, 320),
        y: () => gsap.utils.random(-220, 220),
        z: () => gsap.utils.random(-600, -150),
        rotateX: () => gsap.utils.random(-60, 60),
        rotateY: () => gsap.utils.random(-70, 70),
        opacity: 0.15,
      });
      gsap.set(".wa-status", { autoAlpha: 0 }); // hidden only while the scrubbed version runs
      gsap
        .timeline({
          scrollTrigger: { trigger: section.current, start: "top top", end: "+=140%", pin: true, scrub: 0.7 },
        })
        .to(blocks, { x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, opacity: 1, duration: 1, stagger: 0.08, ease: "power3.out" })
        .to(".wa-block", { "--fill": 1, duration: 0.4, stagger: 0.04 }, ">-0.1")
        .to(".wa-status", { autoAlpha: 1, duration: 0.2 }, ">");
    }, section);
    return () => ctx.revert();
  }, [lite]);

  return (
    <section ref={section} aria-labelledby="assembly-title" className="border-t border-line">
      <div className="container-x grid items-center lg:min-h-svh gap-12 py-14 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <p className="eyebrow mb-4">{webAssembly.eyebrow}</p>
          <h2 id="assembly-title" className="text-step-4">
            {webAssembly.title}
          </h2>
          <p className="mt-6 max-w-md text-muted">{webAssembly.body}</p>
          <p className="wa-status mt-8 font-mono text-sm text-accent-text">✓ Layout assembled</p>
        </div>
        <div aria-hidden className="wa-stage [perspective:1100px]">
          <div className="wa-browser rounded-[var(--radius)] border border-line bg-surface/70 p-3 sm:p-4">
            <div className="mb-3 flex gap-1.5">
              <span className="size-2.5 rounded-full bg-line" />
              <span className="size-2.5 rounded-full bg-line" />
              <span className="size-2.5 rounded-full bg-line" />
            </div>
            <div className="wa-grid grid gap-2.5 sm:gap-3">
              {webAssembly.blocks.map((b) => (
                <div key={b.id} data-label={b.label} className="wa-block relative" style={{ gridArea: b.area, ...(lite ? { ["--fill" as string]: 1 } : null) }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
