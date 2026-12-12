"use client";

import { gsap } from "gsap";
import { IntroShell } from "@/components/intro/IntroShell";
import { webBuild } from "@/content/sides/intro-scripts";

/**
 * Web Dev intro, "build" (~4.4s, then the hero fills in and the portrait drops):
 *   0.0–0.6  `$ npm run build` types out
 *   0.6–2.0  build log, ending in ✓ Build complete
 *   2.0–2.5  hold
 *   2.5–3.5  the log clears and wireframe boxes fly in, snapping onto the real
 *            hero elements (every element marked [data-wire] in the hero)
 *   3.5–3.9  hold on the wireframe
 *   3.9      hand over: real content fills the boxes, boxes fade, the portrait
 *            box waits for the portrait to drop in, then fades
 */
export function WebIntro() {
  return (
    <IntroShell
      id="web"
      label="Intro animation: the site builds itself"
      reducedLine={webBuild.reduced}
      className="text-[#f1f5f7]"
      build={({ el, q, done }) => {
        const layer = q(".wb-wires")[0];
        layer.replaceChildren(); // fresh boxes on every build (dev StrictMode re-runs effects)
        // boxes for every hero element marked [data-wire], built at play time
        const targets = [...document.querySelectorAll<HTMLElement>("[data-wire]")].filter((t) => t.offsetParent);
        const boxes = targets.map((t) => {
          const r = t.getBoundingClientRect();
          const b = document.createElement("div");
          b.className = "wb-box";
          b.dataset.img = t.dataset.wire === "<img />" ? "1" : "";
          Object.assign(b.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
          const label = document.createElement("span");
          label.className = "wb-label";
          label.textContent = t.dataset.wire ?? "";
          b.appendChild(label);
          layer.appendChild(b);
          return b;
        });
        const imgBoxes = boxes.filter((b) => b.dataset.img);
        const otherBoxes = boxes.filter((b) => !b.dataset.img);
        gsap.set(boxes, {
          autoAlpha: 0,
          x: () => gsap.utils.random(-260, 260),
          y: () => gsap.utils.random(-180, 180),
          rotateX: () => gsap.utils.random(-50, 50),
          rotateY: () => gsap.utils.random(-50, 50),
          z: () => gsap.utils.random(-400, -120),
        });
        const cmd = q(".wb-cmd-char");
        return gsap
          .timeline()
          .to(cmd, { autoAlpha: 1, duration: 0.01, stagger: 0.035 }, 0.05)
          .to(q(".wb-line"), { autoAlpha: 1, duration: 0.12, stagger: 0.17 }, 0.65)
          // 2.0–2.5 hold, then the terminal clears and the layout assembles
          .to(q(".wb-term"), { autoAlpha: 0, y: -20, duration: 0.35, ease: "power2.in" }, 2.5)
          .to(q(".wb-bg"), { autoAlpha: 0.0, duration: 0.6 }, 2.6)
          .to(boxes, { autoAlpha: 1, x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, duration: 0.8, stagger: 0.07, ease: "back.out(1.4)" }, 2.6)
          // hold on the finished wireframe, then hand over to the real layout
          .call(done, [], 3.9)
          .to(otherBoxes, { autoAlpha: 0, duration: 0.45, stagger: 0.05 }, 4.0)
          .to(imgBoxes, { autoAlpha: 0, duration: 0.35 }, 4.9)
          .set(el, { autoAlpha: 0 }, 5.25);
      }}
    >
      <div className="wb-bg absolute inset-0 bg-[#07090c]" />
      <div className="wb-grid pointer-events-none absolute inset-0" />
      <div className="wb-term absolute inset-0 flex items-center justify-center px-[var(--gutter)] pb-12">
        <pre className="w-full max-w-2xl rounded-[var(--radius)] border border-[#2ec4d6]/25 bg-[#0d1116]/90 p-6 font-mono text-[clamp(0.7rem,1.5vw,0.92rem)] leading-relaxed text-[#9aa8b4] shadow-[0_0_80px_rgb(46_196_214/0.12)]">
          <span className="block text-[#f1f5f7]">
            {[...webBuild.command].map((ch, i) => (
              <span key={i} className="wb-cmd-char invisible opacity-0">
                {ch}
              </span>
            ))}
          </span>
          {webBuild.log.map((l) => (
            <span key={l} className={`wb-line invisible block opacity-0 ${l.startsWith("✓") ? "text-[#2ec4d6]" : ""}`}>
              {l}
            </span>
          ))}
        </pre>
      </div>
      <div className="wb-wires absolute inset-0 [perspective:900px]" />
    </IntroShell>
  );
}
