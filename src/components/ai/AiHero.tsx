"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import type { SideConfig } from "@/sides/registry";
import { Portrait } from "@/components/Portrait";
import { HeroLayout, PORTRAIT_BOX } from "@/components/sections/HeroLayout";
import { introDone, isInstant } from "@/components/intro/IntroShell";
import { getImage } from "@/lib/images";
import { prefersReducedMotion } from "@/lib/motion";
import { PointCloudReveal, type PointCloudHandle } from "./PointCloudReveal";

const NeuralFieldScene = dynamic(() => import("@/components/scenes/NeuralField"), { ssr: false });

/**
 * AI hero: neural-network scene behind; after the "model boot" intro the
 * portrait resolves out of a point cloud (only once it's on screen), and the
 * title words drift in.
 */
export function AiHero({ side }: { side: SideConfig }) {
  const section = useRef<HTMLElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const cloud = useRef<PointCloudHandle>(null);

  useEffect(() => {
    const el = section.current!;
    const box = stack.current!;
    const photo = box.querySelector<HTMLElement>(".ai-photo")!;
    const canvas = box.querySelector<HTMLElement>("canvas")!;
    let introOver = false;
    let inView = false;
    let started = false;
    let settled = false;
    let tl: gsap.core.Timeline | undefined;
    let swap: gsap.core.Timeline | undefined;

    // Final state, at any point: before, during or after the reveal.
    const settle = () => {
      started = settled = true;
      tl?.kill();
      swap?.kill();
      cloud.current?.stop();
      el.dataset.intro = "in";
      gsap.set(el.querySelectorAll(".rv, .rv-word"), { autoAlpha: 1, y: 0, filter: "none" });
      gsap.set(photo, { autoAlpha: 1 });
      gsap.set(canvas, { autoAlpha: 0 });
    };

    const reveal = async () => {
      gsap.set(photo, { autoAlpha: 0 }); // stays hidden until the cloud settles
      el.dataset.intro = "in";
      if (prefersReducedMotion()) {
        tl = gsap.timeline().to(el.querySelectorAll(".rv"), { autoAlpha: 1, duration: 0.5 }).to(photo, { autoAlpha: 1, duration: 0.6 }, 0);
        return;
      }
      tl = gsap
        .timeline()
        .fromTo(el.querySelectorAll(".rv"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power3.out" })
        .fromTo(
          el.querySelectorAll(".rv-word"),
          { autoAlpha: 0, y: 30, filter: "blur(10px)" },
          { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.9, stagger: 0.09, ease: "power3.out" },
          0.1,
        );
      await cloud.current?.play(1600);
      if (settled) return;
      swap = gsap.timeline().to(photo, { autoAlpha: 1, duration: 0.5, ease: "power2.out" }).to(canvas, { autoAlpha: 0, duration: 0.5 }, 0);
    };
    const maybe = () => {
      if (started || !introOver || !inView) return;
      started = true;
      void reveal();
    };
    const onDone = (e: Event) => {
      if (isInstant(e)) return settle(); // skipped, or back from one of this side's projects
      introOver = true;
      maybe();
    };
    window.addEventListener(introDone("ai"), onDone);
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.intersectionRatio >= 0.5;
        maybe();
      },
      { threshold: [0, 0.5, 1] },
    );
    io.observe(box);
    return () => {
      window.removeEventListener(introDone("ai"), onDone);
      io.disconnect();
      settled = true;
      tl?.kill();
      swap?.kill();
    };
  }, []);

  const words = side.persona.split(" ");
  return (
    <HeroLayout
      sectionRef={section}
      dataIntro="pending"
      backdrop={
        // the network spans the whole hero and reacts to the cursor anywhere in it
        <div className="ai-backdrop pointer-events-none absolute inset-0 z-0">
          <NeuralFieldScene />
        </div>
      }
      text={
        <>
          <p className="rv eyebrow mb-5">
            {side.name} / {side.persona}
          </p>
          <h1 id="hero-title" className="side-hero-title text-balance">
            {words.map((w, i) => (
              <span key={i} className="rv-word inline-block">
                {w}
                {i < words.length - 1 ? " " : ""}
              </span>
            ))}
          </h1>
          <p className="rv mt-6 max-w-xl text-step-1 text-muted">{side.content.tagline}</p>
        </>
      }
      art={
        <>
          <div aria-hidden className="hero-glow" />
          <div ref={stack} className={PORTRAIT_BOX} style={{ aspectRatio: "895 / 1120" }}>
            <Portrait image="ai" priority placeholder={false} className="ai-photo hero-portrait absolute inset-0 block h-full w-full" />
            <PointCloudReveal ref={cloud} src={getImage("ai").webp} className="hero-portrait pointer-events-none absolute inset-0 h-full w-full" />
          </div>
        </>
      }
    />
  );
}
