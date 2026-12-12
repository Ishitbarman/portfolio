"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile } from "@/content/profile";
import { Portrait } from "@/components/Portrait";
import { IntroSequence } from "./IntroSequence";
import { useMotionPrefs } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

const LINES = [profile.firstName.toUpperCase(), profile.lastName.toUpperCase()];

/**
 * One copy of the name, split into chars. Below lg the name sits above the
 * photo in normal flow, fully readable. From lg it's layered for depth: the
 * outline copy (in front of the photo, lg only) shows just the last line, which always sits across the torso, so no
 * stroke ever crosses the face. Its first line is kept invisible purely so
 * both copies stay perfectly aligned.
 */
function NameLayer({ outline = false }: { outline?: boolean }) {
  return (
    <div
      className={`name-layer hub-name pointer-events-none text-center lg:absolute lg:inset-x-0 ${
        outline ? "hub-name--outline z-20 hidden lg:block" : "relative z-0"
      }`}
      aria-hidden
    >
      {LINES.map((line, li) => (
        <span
          key={line}
          className="hub-name-line"
          style={outline && li < LINES.length - 1 ? { visibility: "hidden" } : undefined}
        >
          {[...line].map((c, i) => (
            <span key={i} className="char">
              {c}
            </span>
          ))}
        </span>
      ))}
    </div>
  );
}

/**
 * Hub hero: huge kinetic name with the cut-out portrait layered between a
 * filled copy (behind) and an outline copy (in front). Chars thin out near
 * the cursor; name and photo drift apart on scroll and with the pointer.
 */
export function HubHero() {
  const stage = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [instant, setInstant] = useState(false);
  const { reduced, touch } = useMotionPrefs();

  // Entrance, once the intro has finished (or was skipped / already seen).
  useEffect(() => {
    if (!ready) return;
    const el = stage.current!;
    el.dataset.state = "in";
    if (reduced || instant) return; // skipped, or back from a side: final state, no entrance
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .fromTo(".name-layer .char", { yPercent: 115, rotate: 6 }, { yPercent: 0, rotate: 0, duration: 1.2, stagger: 0.035 })
        .fromTo(".hub-photo", { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.4 }, 0.15)
        .fromTo(".hub-reveal", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.08 }, 0.5);
    }, el);
    return () => ctx.revert();
  }, [ready, reduced, instant]);

  // Scroll parallax: the name lifts faster than the photo for depth.
  useEffect(() => {
    if (!ready || reduced) return;
    const ctx = gsap.context(() => {
      const st = { trigger: stage.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to(".name-layer", { yPercent: -35, ease: "none", scrollTrigger: st });
      gsap.to(".hub-photo-wrap", { yPercent: 10, ease: "none", scrollTrigger: st });
    }, stage);
    return () => ctx.revert();
  }, [ready, reduced]);

  // Pointer: parallax + variable-weight "breathing" chars near the cursor.
  useEffect(() => {
    if (!ready || reduced || touch) return;
    const el = stage.current!;
    const layers = el.querySelectorAll<HTMLElement>(".name-layer");
    const photo = el.querySelector<HTMLElement>(".hub-photo-wrap")!;
    const nameX = gsap.quickTo(layers, "x", { duration: 0.9, ease: "power3.out" });
    const photoX = gsap.quickTo(photo, "x", { duration: 1.1, ease: "power3.out" });
    const photoY = gsap.quickTo(photo, "y", { duration: 1.1, ease: "power3.out" });
    // chars of both copies, index-aligned
    const fill = [...layers[0].querySelectorAll<HTMLElement>(".char")];
    const line = [...layers[1].querySelectorAll<HTMLElement>(".char")];
    let px = -9999,
      py = -9999,
      raf = 0;

    const paint = () => {
      raf = 0;
      fill.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
        const t = Math.max(0, 1 - d / 320); // 0 far .. 1 under cursor
        const w = Math.round(600 - t * t * 400); // 600 -> 200
        c.style.setProperty("--w", String(w));
        line[i]?.style.setProperty("--w", String(w));
      });
    };
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      const nx = e.clientX / innerWidth - 0.5;
      const ny = e.clientY / innerHeight - 0.5;
      nameX(nx * -28);
      photoX(nx * 18);
      photoY(ny * 10);
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      px = py = -9999;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [ready, reduced, touch]);

  return (
    <>
      <IntroSequence
        onDone={(skipped) => {
          setInstant(skipped);
          setReady(true);
        }}
      />
      <section aria-labelledby="hub-title" className="relative overflow-hidden">
        {/* Layout: stacked below lg (name, photo, text: nothing overlaps);
            depth layout from lg (photo right of centre in front of the name,
            text bottom-left). --ph = photo height. */}
        <div ref={stage} data-state="pre" className="hub-stage relative mx-auto max-w-[1800px] lg:h-svh lg:min-h-[640px]">
          <h1 id="hub-title" className="sr-only">
            {profile.name}: {profile.pitch}
          </h1>

          <NameLayer />

          <div className="hub-photo-wrap relative z-10 mx-auto w-fit lg:absolute lg:bottom-0 lg:left-[64%] lg:-translate-x-1/2 xl:left-[57%]">
            <Portrait
              image="hub"
              priority
              placeholder={false}
              className="hub-photo block h-[var(--ph)] w-auto"
              imgClassName="h-full w-full object-contain object-bottom"
            />
          </div>

          <NameLayer outline />

          <div className="hub-info relative z-30 px-[var(--gutter)] pt-8 pb-12 lg:absolute lg:bottom-[7svh] lg:left-0 lg:w-[min(32rem,40vw)] lg:p-0 lg:pl-[var(--gutter)] xl:w-[34rem]">
            {/* Two deliberate lines at every width, never a stray "· Mysuru". */}
            <p className="hub-reveal eyebrow mb-4 leading-relaxed">
              <span className="block min-[360px]:whitespace-nowrap">Information Science &amp; Engineering</span>
              <span className="block min-[360px]:whitespace-nowrap">Student · {profile.location.split(",")[0]}, India</span>
            </p>
            <p className="hub-reveal max-w-xl text-step-2 font-medium leading-tight">{profile.pitch}</p>
            <div className="hub-reveal mt-6 flex flex-wrap gap-3">
              <Link href="/profile" className="rounded-full bg-fg px-6 py-3 font-medium text-bg hover:opacity-90">
                View full profile
              </Link>
              <a href="#sides" className="rounded-full border border-line px-6 py-3 hover:border-fg">
                Pick a side ↓
              </a>
            </div>
          </div>

          <p className="hub-reveal absolute right-[var(--gutter)] bottom-[7svh] z-30 hidden max-w-[16rem] text-right font-mono text-xs uppercase leading-relaxed tracking-[0.18em] text-muted xl:block">
            {profile.seeking}
          </p>
        </div>
      </section>
    </>
  );
}
