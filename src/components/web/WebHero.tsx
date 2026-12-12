"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import type { SideConfig } from "@/sides/registry";
import { Portrait } from "@/components/Portrait";
import { HeroLayout, PORTRAIT_BOX } from "@/components/sections/HeroLayout";
import { introDone, isInstant } from "@/components/intro/IntroShell";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Web hero. Every element marked [data-wire] gets a wireframe box during the
 * "build" intro; when the intro hands over, the real content fills in and the
 * portrait drops in last, as the final component.
 */
export function WebHero({ side }: { side: SideConfig }) {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = section.current!;
    let tl: gsap.core.Timeline | undefined;
    const reveal = (e: Event) => {
      el.dataset.intro = "in";
      const parts = el.querySelectorAll<HTMLElement>("[data-wire]:not([data-wire='<img />'])");
      const photo = el.querySelector<HTMLElement>("[data-wire='<img />']");
      if (isInstant(e)) {
        tl?.kill(); // may be mid-reveal
        gsap.set([...parts, photo], { autoAlpha: 1, y: 0 });
        return;
      }
      if (prefersReducedMotion()) {
        tl = gsap.timeline().to([...parts, photo], { autoAlpha: 1, duration: 0.5 });
        return;
      }
      tl = gsap
        .timeline()
        .fromTo(parts, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.07, ease: "power3.out" })
        // the portrait drops in as the final component
        .fromTo(photo, { autoAlpha: 0, y: -90 }, { autoAlpha: 1, y: 0, duration: 0.75, ease: "back.out(1.5)" }, 0.55);
    };
    window.addEventListener(introDone("web"), reveal);
    return () => {
      window.removeEventListener(introDone("web"), reveal);
      tl?.kill();
    };
  }, []);

  return (
    <HeroLayout
      sectionRef={section}
      dataIntro="pending"
      className="web-hero"
      text={
        <>
          <p data-wire="<span />" className="eyebrow mb-5 w-fit">
            {side.name} / {side.persona}
          </p>
          <h1 data-wire="<h1 />" id="hero-title" className="side-hero-title w-fit text-balance">
            {side.persona}
          </h1>
          <p data-wire="<p />" className="mt-6 max-w-xl text-step-1 text-muted">
            {side.content.tagline}
          </p>
          <a
            data-wire="<Button />"
            href="#featured-title"
            className="mt-8 inline-flex rounded-full bg-accent-fill px-6 py-3 font-medium text-on-accent hover:opacity-90"
          >
            See the builds ↓
          </a>
        </>
      }
      art={
        <>
          <div aria-hidden className="hero-glow" />
          <div aria-hidden className="web-grid-bg pointer-events-none absolute -inset-x-[20%] -inset-y-[10%]" />
          <div data-wire="<img />" className={PORTRAIT_BOX} style={{ aspectRatio: "895 / 1120" }}>
            <Portrait image="web" priority placeholder={false} className="hero-portrait absolute inset-0 block h-full w-full" />
          </div>
        </>
      }
    />
  );
}
