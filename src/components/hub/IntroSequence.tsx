"use client";

import { gsap } from "gsap";
import { IntroShell } from "@/components/intro/IntroShell";
import { profile } from "@/content/profile";

/**
 * Hub intro (~1.9s): monogram + counter, then the panel lifts away.
 * Plays on a fresh load only (not when coming back from a side); skip hint
 * visible from the first frame (IntroShell).
 */
export function IntroSequence({ onDone }: { onDone: (instant: boolean) => void }) {
  return (
    <IntroShell
      id="hub"
      label="Intro animation"
      reducedLine={profile.name}
      onDone={onDone}
      className="bg-[#08080a] text-[#f4f4f5]"
      build={({ el, q }) => {
        const count = { v: 0 };
        const counter = q(".intro-count")[0];
        return gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .fromTo(q(".intro-char"), { yPercent: 110 }, { yPercent: 0, duration: 0.8, stagger: 0.08 })
          .to(
            count,
            {
              v: 100,
              duration: 0.95,
              ease: "power2.inOut",
              onUpdate: () => {
                if (counter) counter.textContent = String(Math.round(count.v)).padStart(3, "0");
              },
            },
            0,
          )
          .fromTo(q(".intro-bar"), { scaleX: 0 }, { scaleX: 1, duration: 0.95, ease: "power2.inOut" }, 0)
          .to(q(".intro-char"), { yPercent: -110, duration: 0.45, ease: "expo.in", stagger: 0.04 }, 1.0)
          .to(el, { yPercent: -100, duration: 0.7, ease: "expo.inOut" }, 1.15);
      }}
    >
      <div className="flex h-full flex-col justify-between p-[var(--gutter)] pb-16">
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">Sides of Ishit</div>
        <div className="flex justify-center overflow-hidden font-display text-[clamp(6rem,28vw,22rem)] font-semibold leading-[0.8] tracking-[-0.05em]">
          <span className="intro-char inline-block">I</span>
          <span className="intro-char inline-block">B</span>
        </div>
        <div>
          <div className="intro-bar mb-4 h-px origin-left bg-zinc-200" />
          <div className="flex justify-between font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
            <span>Builds · Trains · Breaks · Secures</span>
            <span className="intro-count">000</span>
          </div>
        </div>
      </div>
    </IntroShell>
  );
}
