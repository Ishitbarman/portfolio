"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import type { SideConfig } from "@/sides/registry";
import { Portrait } from "@/components/Portrait";
import { DecryptText } from "./DecryptText";
import { BREACH_DONE } from "./BreachIntro";
import { isInstant } from "@/components/intro/IntroShell";
import { OPEN_TERMINAL } from "./TerminalOverlay";
import { prefersReducedMotion } from "@/lib/motion";

// The 3D scene is its own chunk and only ever loads on this side.
const MonolithScene = dynamic(() => import("@/components/scenes/Monolith"), { ssr: false });

/**
 * Cyber hero: decrypting title, the monolith behind the portrait, and the
 * masked → unmasked reveal after the breach intro:
 *   1. a ~1.5s beat on the masked portrait (slow push-in, red glint in the eyes)
 *   2. a short glitch into the unmasked portrait
 * The reveal waits until the intro has finished AND the portrait is at least
 * half on screen, so it never plays off-screen (e.g. on narrow layouts).
 */
export function CyberHero({ side }: { side: SideConfig }) {
  const stack = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stack.current!;
    const masked = el.querySelector<HTMLElement>(".cy-masked")!;
    const slices = el.querySelectorAll<HTMLElement>(".cy-slice");
    const glints = el.querySelectorAll<HTMLElement>(".cy-glint");
    let introDone = false;
    let inView = false;
    let started = false;
    let tl: gsap.core.Timeline | undefined;

    const play = () => {
      if (prefersReducedMotion()) {
        tl = gsap.timeline().to(masked, { autoAlpha: 0, duration: 0.8, ease: "power1.inOut" }, 1.0);
        return;
      }
      const G = 1.5; // glitch starts after the ~1.5s masked beat
      tl = gsap
        .timeline()
        // the beat: slow push-in while a red glint fades into the eyes
        .fromTo(el, { scale: 1 }, { scale: 1.035, duration: G + 0.1, ease: "power1.inOut" }, 0)
        .fromTo(glints, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: "power2.out" }, 0.25)
        // glitch (~0.5s): three swaps on same-luminance images (no flashing)
        .set(slices, { autoAlpha: 1 }, G)
        .to(slices, { x: (i) => (i % 2 ? 18 : -14), duration: 0.06, ease: "none" }, G)
        .set([masked, ...glints], { autoAlpha: 0 }, G + 0.08)
        .to(slices, { x: (i) => (i % 2 ? -10 : 12), duration: 0.06, ease: "none" }, G + 0.18)
        .set(masked, { autoAlpha: 1 }, G + 0.22)
        .to(slices, { x: 0, duration: 0.06, ease: "none" }, G + 0.32)
        .set(masked, { autoAlpha: 0 }, G + 0.38)
        .to(slices, { autoAlpha: 0, duration: 0.12 }, G + 0.4)
        .to(el, { scale: 1, duration: 0.8, ease: "power2.out" }, G + 0.38);
    };
    const maybeStart = () => {
      if (started || !introDone || !inView) return;
      started = true;
      play();
    };

    const onIntroDone = (e: Event) => {
      if (isInstant(e)) {
        // skipped (possibly mid-reveal), or back from one of this side's
        // projects: unmasked, no beat
        started = true;
        tl?.kill();
        gsap.set([masked, ...glints], { autoAlpha: 0 });
        gsap.set(slices, { autoAlpha: 0, x: 0 });
        gsap.set(el, { scale: 1 });
        return;
      }
      introDone = true;
      maybeStart();
    };
    window.addEventListener(BREACH_DONE, onIntroDone);
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.intersectionRatio >= 0.5;
        maybeStart();
      },
      { threshold: [0, 0.5, 1] },
    );
    io.observe(el);
    return () => {
      window.removeEventListener(BREACH_DONE, onIntroDone);
      io.disconnect();
      tl?.kill();
    };
  }, []);

  return (
    <section aria-labelledby="hero-title" className="side-hero relative overflow-hidden">
      <div className="container-x grid min-h-svh items-center gap-8 pt-36 pb-10 md:pt-28 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:pt-24 lg:pb-6">
        <div className="relative z-10">
          <p className="eyebrow mb-5">
            {side.name} / {side.persona}
          </p>
          <DecryptText
            as="h1"
            id="hero-title"
            text={side.persona}
            trigger="event"
            eventName={BREACH_DONE}
            duration={1100}
            className="side-hero-title text-balance"
          />
          <p className="mt-6 max-w-xl text-step-1 text-muted">{side.content.tagline}</p>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_TERMINAL))}
            className="mt-8 inline-flex items-center gap-3 rounded-full border border-line px-4 py-2 font-mono text-xs tracking-[0.18em] text-muted uppercase hover:border-accent hover:text-fg"
          >
            <kbd className="rounded border border-line px-1.5 py-0.5 text-accent-text">`</kbd> open terminal
          </button>
        </div>

        <div className="relative order-first flex justify-center lg:order-none lg:justify-end">
          <div aria-hidden className="hero-glow" />
          {/* Monolith sits behind the portrait and bleeds past it */}
          <div className="monolith-wrap pointer-events-none absolute -inset-x-[30%] -inset-y-[12%] z-0">
            <MonolithScene />
          </div>
          <div
            ref={stack}
            className="cy-stack relative z-10 origin-[50%_35%] w-[min(100%,calc(58svh*0.8),448px)] lg:w-[min(100%,calc((100svh-8.5rem)*0.8))]"
            style={{ aspectRatio: "820 / 1025" }}
          >
            <Portrait image="cyber-cut" priority placeholder={false} className="absolute inset-0 block h-full w-full" />
            {/* decorative glitch slices of the unmasked image */}
            <div aria-hidden className="pointer-events-none absolute inset-0 z-20">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="cy-slice invisible absolute inset-x-0 overflow-hidden"
                  style={{ top: `${18 + i * 11}%`, height: "7%" }}
                >
                  <Portrait
                    image="cyber-cut"
                    alt=""
                    placeholder={false}
                    className="absolute inset-x-0 block w-full"
                    style={{ top: `${-((18 + i * 11) / 7) * 100}%`, height: `${(100 / 7) * 100}%` }}
                  />
                </div>
              ))}
            </div>
            <Portrait
              image="cyber-masked-cut"
              priority
              placeholder={false}
              alt=""
              className="cy-masked absolute inset-0 block h-full w-full"
            />
            {/* red glint on the eyes during the masked beat (eye centres from the aligned crop) */}
            <span aria-hidden className="cy-glint" style={{ left: "42.3%", top: "31.5%" }} />
            <span aria-hidden className="cy-glint" style={{ left: "56.9%", top: "31.3%" }} />
          </div>
        </div>
      </div>
    </section>
  );
}
