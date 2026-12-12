"use client";

import { useEffect, useRef, useSyncExternalStore, type FocusEvent } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Project } from "@/data/schema";
import type { SideId } from "@/sides/registry";
import { useLenis } from "@/providers/LenisProvider";
import { ProjectCard } from "./ProjectCard";
import { Heading2, type HeadingEffect } from "./Sections";

gsap.registerPlugin(ScrollTrigger);

/** Same condition as the `rail:` variant in globals.css. */
const RAIL_QUERY =
  "(hover: hover) and (pointer: fine) and (min-height: 680px) and (prefers-reduced-motion: no-preference)";

/**
 * Featured projects as a pinned horizontal rail: the section pins and the
 * cards slide sideways as you scroll down. Touch devices and reduced motion
 * get a plain vertical stack instead. Which one is shown is pure CSS (`rail:`
 * variant); JS only adds the pinning. Keyboard focus on an off-screen card
 * scrolls the rail to it.
 */
export function FeaturedRail({
  projects,
  side,
  title,
  intro,
  effect,
}: {
  projects: Project[];
  side: SideId;
  title: string;
  intro: string;
  effect?: HeadingEffect;
}) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const lenis = useLenis();
  const canRail = projects.length >= 3;
  const rail =
    useSyncExternalStore(
      (cb) => {
        const m = window.matchMedia(RAIL_QUERY);
        m.addEventListener("change", cb);
        return () => m.removeEventListener("change", cb);
      },
      () => window.matchMedia(RAIL_QUERY).matches,
      () => false,
    ) && canRail;

  useEffect(() => {
    if (!rail) return;
    const ctx = gsap.context(() => {
      const t = track.current!;
      const distance = () => Math.max(0, t.scrollWidth - t.clientWidth);
      const tween = gsap.to(t, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (st) => {
            if (bar.current) bar.current.style.transform = `scaleX(${st.progress})`;
          },
        },
      });
      trigger.current = tween.scrollTrigger ?? null;
    }, section);
    return () => {
      trigger.current = null;
      ctx.revert();
    };
  }, [rail]);

  // Tabbing to a card that's off to the side: scroll the page to where the
  // rail shows it (the browser can't do that for a transformed track).
  const onFocus = (e: FocusEvent<HTMLUListElement>) => {
    const st = trigger.current;
    const t = track.current;
    const card = e.target.closest<HTMLElement>("[data-rail-card]");
    if (!st || !t || !card || !e.target.matches(":focus-visible")) return;
    const distance = t.scrollWidth - t.clientWidth;
    const offset = card.offsetLeft - (t.firstElementChild as HTMLElement).offsetLeft;
    const y = st.start + (distance > 0 ? Math.min(1, offset / distance) : 0) * (st.end - st.start);
    if (lenis?.current) lenis.current.scrollTo(y, { immediate: true });
    else window.scrollTo(0, y);
  };

  return (
    <section ref={section} aria-labelledby="featured-title" className="border-t border-line">
      <div className={`section flex flex-col ${canRail ? "rail:min-h-svh rail:justify-center rail:py-10!" : ""}`}>
        <div className={`container-x mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between ${canRail ? "rail:mb-8" : ""}`}>
          <div className="max-w-3xl">
            <p className="eyebrow mb-4">Featured · {String(projects.length).padStart(2, "0")}</p>
            <Heading2 id="featured-title" text={title} effect={effect} />
            <p className="mt-4 max-w-xl text-muted">{intro}</p>
          </div>
          {canRail && (
            <div aria-hidden className="hidden rail:block h-px w-40 overflow-hidden bg-line">
              <div ref={bar} className="h-full origin-left scale-x-0 bg-accent" />
            </div>
          )}
        </div>
        <ul
          ref={track}
          onFocus={onFocus}
          className={`container-x grid gap-6 md:grid-cols-2 ${
            canRail
              ? "rail:flex rail:max-w-none! rail:pr-[var(--gutter)]! rail:pl-[max(var(--gutter),calc((100vw-var(--max-w))/2+var(--gutter)))]!"
              : ""
          }`}
        >
          {projects.map((p) => (
            <li key={p.slug} data-rail-card className={canRail ? "rail:w-[min(78vw,520px)] rail:flex-none" : undefined}>
              <ProjectCard project={p} from={side} size="lg" compact={canRail} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
