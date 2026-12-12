import type { ReactNode, Ref } from "react";

/**
 * Shared side-hero grid. Text left / art right on desktop; in stacked layouts
 * (below lg) the art comes FIRST so portrait reveals always play on screen.
 * Heading + art fit the first viewport (100svh).
 */
export function HeroLayout({
  text,
  art,
  sectionRef,
  className = "",
  dataIntro,
  backdrop,
}: {
  text: ReactNode;
  art: ReactNode;
  /** Full-hero layer behind everything (e.g. a 3D scene). */
  backdrop?: ReactNode;
  sectionRef?: Ref<HTMLElement>;
  className?: string;
  dataIntro?: string;
}) {
  return (
    <section ref={sectionRef} aria-labelledby="hero-title" data-intro={dataIntro} className={`side-hero relative overflow-hidden ${className}`}>
      {backdrop}
      <div className="relative container-x grid min-h-svh items-center gap-8 pt-36 pb-10 md:pt-28 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:pt-24 lg:pb-6">
        <div className="relative z-10">
          {/* soft scrim behind the copy only, so a backdrop scene stays visible elsewhere */}
          {backdrop && <div aria-hidden className="hero-scrim" />}
          {text}
        </div>
        <div className="relative order-first flex justify-center lg:order-none lg:justify-end">{art}</div>
      </div>
    </section>
  );
}

/** Portrait box sized so heading + portrait share the first screen. */
export const PORTRAIT_BOX = "relative z-10 w-[min(100%,calc(58svh*0.8),448px)] lg:w-[min(100%,calc((100svh-8.5rem)*0.8))]";
