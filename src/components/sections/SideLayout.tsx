import type { SideConfig } from "@/sides/registry";
import { featuredForSide, projectsForSide } from "@/lib/projects";
import { Portrait } from "@/components/Portrait";
import { ProjectCard } from "./ProjectCard";
import { FeaturedRail } from "./FeaturedRail";
import {
  AchievementsSection,
  ContactFooter,
  EducationSection,
  LeadershipSection,
  Heading2,
  SectionHeading,
  SkillsSection,
} from "./Sections";

/**
 * The shared section sequence every side renders. Side-specific extras
 * (case files, CTF log, terminal...) slot in after the skills section.
 */
export function SideLayout({
  side,
  hero,
  projects,
  afterAbout,
  extras,
}: {
  side: SideConfig;
  /** Replaces the default hero. */
  hero?: React.ReactNode;
  /** Replaces the default featured + "more work" sections. */
  projects?: React.ReactNode;
  /** Section right after "About" (e.g. the web side's wireframe assembly). */
  afterAbout?: React.ReactNode;
  extras?: React.ReactNode;
}) {
  const { content } = side;
  const fx = side.headingEffect;
  const featured = featuredForSide(side.id);
  const featuredSlugs = new Set(featured.map((p) => p.slug));
  const rest = projectsForSide(side.id).filter((p) => !featuredSlugs.has(p.slug));

  return (
    <>
      {/* Hero: heading + portrait always fit the first viewport (100svh). */}
      {hero ?? (
      <section aria-labelledby="hero-title" className="side-hero relative overflow-hidden">
        <div className="container-x grid min-h-svh items-center gap-8 pt-36 pb-10 md:pt-28 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:pt-24 lg:pb-6">
          <div className="relative z-10">
            <p className="eyebrow mb-5">
              {side.name} / {side.persona}
            </p>
            <h1 id="hero-title" className="side-hero-title text-balance">
              {side.persona}
            </h1>
            <p className="mt-6 max-w-xl text-step-1 text-muted">{content.tagline}</p>
          </div>
          <div className="relative flex justify-center lg:justify-end">
            <div aria-hidden className="hero-glow" />
            <Portrait
              image={side.portrait}
              priority
              className="hero-portrait relative block h-auto w-[min(100%,calc(58svh*0.8),448px)] lg:w-[min(100%,calc((100svh-8.5rem)*0.8))]"
            />
          </div>
        </div>
      </section>
      )}

      {/* About */}
      <section aria-labelledby="about-title" className="section border-t border-line">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow mb-4">{content.about.eyebrow}</p>
            <Heading2 id="about-title" text={content.about.headline} effect={fx} />
          </div>
          <div className="space-y-6 text-step-1 text-muted">
            {content.about.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <dl className="grid grid-cols-1 gap-6 pt-6 sm:grid-cols-3">
              {content.highlights.map((h) => (
                <div key={h.label} className="flex flex-col border-t border-line pt-4">
                  <dt className="text-sm">{h.label}</dt>
                  <dd className="order-first font-display text-step-3 text-fg">{h.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {afterAbout}

      {projects ?? (
        <>
      {/* Featured: pinned horizontal rail (vertical stack on touch / reduced motion) */}
      {featured.length > 0 && (
        <FeaturedRail
          projects={featured}
          side={side.id}
          title={content.projectsTitle}
          intro={content.projectsIntro}
          effect={fx}
        />
      )}

      {/* All other projects */}
      {rest.length > 0 && (
        <section aria-labelledby="more-title" className="section border-t border-line">
          <div className="container-x">
            <SectionHeading eyebrow="More work" title="Also on this side" id="more-title" effect={fx} />
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((p) => (
                <li key={p.slug}>
                  <ProjectCard project={p} from={side.id} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

        </>
      )}

      <SkillsSection skills={content.skills} effect={fx} />
      {extras}
      <LeadershipSection effect={fx} />
      <AchievementsSection effect={fx} />
      <EducationSection effect={fx} />
      <ContactFooter />
    </>
  );
}
