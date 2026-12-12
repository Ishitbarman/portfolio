"use client";

import { gsap } from "gsap";
import { IntroShell, introDone } from "@/components/intro/IntroShell";
import { breachHeadline, breachLog, breachTwist } from "@/content/sides/cyber-story";

export const BREACH_DONE = introDone("cyber");

/**
 * The cyber side's entrance (~5.1s, then the hero's 1.5s masked beat + glitch):
 *   0.0–1.9  fake logs scroll at a readable pace (two dim flickers, 0.7s apart)
 *   1.9–3.1  "SYSTEM COMPROMISED" holds, RGB-split jitter
 *   3.1–3.4  hard cut to black (a beat of darkness)
 *   3.4–4.9  "Relax. I'm the one who stops this." holds
 *   4.9–5.1  fade out → hero reveal
 * Photosensitivity: only 2 dim/brighten flickers in total; everything else
 * is movement, not luminance flashing.
 */
export function BreachIntro() {
  return (
    <IntroShell
      id="cyber"
      label="Intro animation: a fake system breach"
      reducedLine={breachTwist}
      className="bg-[#050505] text-[#ede9e4]"
      build={({ el, q }) => {
        const tl = gsap.timeline();
        tl.to(q(".br-dim"), { opacity: 0.55, duration: 0.05, yoyo: true, repeat: 1, ease: "none" }, 0.15)
          .to(q(".br-dim"), { opacity: 0.55, duration: 0.05, yoyo: true, repeat: 1, ease: "none" }, 0.85)
          .to(q(".br-line"), { autoAlpha: 1, duration: 0.01, stagger: 0.16 }, 0.1)
          .to(q(".br-alert"), { autoAlpha: 1, scale: 1, duration: 0.3, ease: "expo.out" }, 1.9)
          .to(q(".br-rgb-r"), { x: () => gsap.utils.random(-12, 4), duration: 0.05, repeat: 11, repeatRefresh: true, ease: "none" }, 1.95)
          .to(q(".br-rgb-c"), { x: () => gsap.utils.random(-4, 12), duration: 0.05, repeat: 11, repeatRefresh: true, ease: "none" }, 1.95)
          .set(q(".br-rgb-r, .br-rgb-c"), { x: 0 }, 2.6)
          // hard cut: everything off, 0.3s of darkness
          .set(q(".br-stage"), { autoAlpha: 0 }, 3.1)
          .to(q(".br-twist"), { autoAlpha: 1, duration: 0.15 }, 3.4)
          .to(el, { autoAlpha: 0, duration: 0.2, ease: "power2.in" }, 4.9);
        return tl;
      }}
    >
      <div className="br-dim pointer-events-none absolute inset-0 bg-black opacity-0" />
      <div className="br-stage absolute inset-0">
        <div className="br-scan pointer-events-none absolute inset-0" />
        <pre className="absolute top-[12vh] left-[var(--gutter)] max-w-[90vw] overflow-hidden font-mono text-[clamp(0.7rem,1.6vw,0.95rem)] leading-relaxed text-[#a39d97]">
          {breachLog.map((l) => (
            <span
              key={l}
              className={`br-line block ${l.includes("ALERT") ? "text-[#ff5d4f]" : l.includes("WARN") ? "text-[#ff7a1a]" : ""}`}
            >
              {l}
            </span>
          ))}
        </pre>
        <div className="absolute inset-x-0 bottom-[16vh] flex justify-center px-[var(--gutter)]">
          <div className="br-alert scale-95 border border-[#e5372b] bg-[#e5372b]/10 px-[clamp(1rem,4vw,3rem)] py-[clamp(0.75rem,2vw,1.5rem)] shadow-[0_0_80px_rgb(229_55_43/0.35)]">
            <p className="font-mono text-xs tracking-[0.3em] text-[#ff5d4f]">!! WARNING !!</p>
            <p className="relative mt-2 font-display text-[clamp(1.8rem,6vw,5rem)] leading-none font-semibold">
              <span className="br-rgb-r absolute inset-0 text-[#ff2a2a] mix-blend-screen">{breachHeadline}</span>
              <span className="br-rgb-c absolute inset-0 text-[#2ee6ff] mix-blend-screen">{breachHeadline}</span>
              <span className="relative">{breachHeadline}</span>
            </p>
          </div>
        </div>
      </div>
      <p className="br-twist absolute inset-0 flex items-center justify-center px-[var(--gutter)] text-center font-display text-[clamp(1.6rem,4.5vw,4rem)] leading-tight">
        {breachTwist}
      </p>
    </IntroShell>
  );
}
