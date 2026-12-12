/**
 * Shared sections rendered on every side (and /profile). Phase 1: plain,
 * themed by CSS variables only. Motion is layered on in later phases.
 */
import type { SkillGroup } from "@/content/types";
import { achievements, certifications, education, leadership, profile } from "@/content/profile";
import { IstClock } from "./IstClock";
import { DecryptText } from "@/components/cyber/DecryptText";
import { SkillsMarquee } from "./SkillsMarquee";

export type HeadingEffect = "decrypt" | undefined;

/** h2 that optionally runs the side's heading effect (e.g. decrypt on the cyber side). */
export function Heading2({ id, text, effect, className = "text-step-4" }: { id: string; text: string; effect?: HeadingEffect; className?: string }) {
  if (effect === "decrypt") return <DecryptText as="h2" id={id} text={text} className={className} />;
  return (
    <h2 id={id} className={className}>
      {text}
    </h2>
  );
}

export function SectionHeading({ eyebrow, title, id, effect, className }: { eyebrow: string; title: string; id: string; effect?: HeadingEffect; className?: string }) {
  return (
    <header className="mb-12 max-w-3xl">
      <p className="eyebrow mb-4">{eyebrow}</p>
      <Heading2 id={id} text={title} effect={effect} className={className} />
    </header>
  );
}

export function SkillsSection({ skills, title = "Toolkit", effect, marquee = true }: { skills: SkillGroup[]; title?: string; effect?: HeadingEffect; marquee?: boolean }) {
  return (
    <section aria-labelledby="skills-title" className="section border-t border-line">
      <div className="container-x">
        <SectionHeading eyebrow="Skills" title={title} id="skills-title" effect={effect} />
        {marquee && <SkillsMarquee skills={skills} />}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {skills.map((g) => (
            <div key={g.group}>
              <h3 className="mb-4 font-mono text-xs uppercase tracking-widest text-accent-text">{g.group}</h3>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 sm:block sm:space-y-2">
                {g.items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LeadershipSection({ effect }: { effect?: HeadingEffect } = {}) {
  return (
    <section aria-labelledby="leadership-title" className="section border-t border-line">
      <div className="container-x">
        <SectionHeading eyebrow="Leadership & experience" title="Leading from the front" id="leadership-title" effect={effect} />
        <ol className="relative space-y-12 border-l border-line pl-8">
          {leadership.map((r) => (
            <li key={r.role + r.org} className="relative">
              <span aria-hidden className="absolute -left-[37px] top-2 size-2.5 rounded-full bg-accent" />
              <p className="font-mono text-xs uppercase tracking-widest text-muted">
                {r.start} – {r.end}
              </p>
              <h3 className="mt-2 text-step-2">
                {r.role} <span className="text-muted">/ {r.org}</span>
              </h3>
              <ul className="mt-4 max-w-2xl list-disc space-y-1.5 pl-5 text-muted marker:text-accent">
                {r.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function AchievementsSection({ effect }: { effect?: HeadingEffect } = {}) {
  return (
    <section aria-labelledby="achievements-title" className="section border-t border-line">
      <div className="container-x">
        <SectionHeading eyebrow="Achievements" title="On the leaderboard" id="achievements-title" effect={effect} />
        <ul className="grid gap-6 md:grid-cols-2">
          {achievements.map((a) => (
            <li key={a.event} data-lock className="rounded-[var(--radius-lg)] border border-line bg-surface p-8">
              <p className="font-mono text-xs uppercase tracking-widest text-muted">
                {a.event} · {a.year}
              </p>
              <p className="mt-3 font-display text-step-3 text-accent-text">{a.title}</p>
              <p className="mt-3 text-muted">{a.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Half-width column heading: sized by its column so "CERTIFICATIONS" always fits. */
const COLUMN_HEADING = "text-[min(var(--step-4),8.8cqi)]";

export function EducationSection({ effect }: { effect?: HeadingEffect } = {}) {
  return (
    <section aria-labelledby="education-title" className="section border-t border-line">
      <div className="container-x grid gap-16 lg:grid-cols-2">
        <div className="@container">
          <SectionHeading eyebrow="Education" title="Education" id="education-title" effect={effect} className={COLUMN_HEADING} />
          <ul className="space-y-8">
            {education.map((e) => (
              <li key={e.degree}>
                <p className="font-mono text-xs uppercase tracking-widest text-muted">{e.period}</p>
                <h3 className="mt-2 text-step-1 font-semibold" style={{ fontFamily: "inherit", letterSpacing: 0, lineHeight: 1.3 }}>
                  {e.degree}
                </h3>
                <p className="text-muted">
                  {e.school} · {e.detail}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div className="@container">
          <SectionHeading eyebrow="Certifications" title="Certifications" id="certs-title" effect={effect} className={COLUMN_HEADING} />
          <ul className="space-y-6">
            {certifications.map((c) => (
              <li key={c.name} className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
                <span className="text-step-1">{c.name}</span>
                <span className="font-mono text-sm text-muted">
                  {c.issuer} · {c.year}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function ContactFooter() {
  return (
    <footer aria-labelledby="contact-title" className="section border-t border-line">
      <div className="container-x">
        <p className="eyebrow mb-6">Contact</p>
        <h2 id="contact-title" className="max-w-4xl text-step-5">
          Let&apos;s build, train or break something.
        </h2>
        <p className="mt-6 max-w-xl text-muted">{profile.seeking}</p>
        <a
          href={`mailto:${profile.email}`}
          className="mt-10 inline-flex max-w-full rounded-full bg-accent-fill px-6 py-4 text-step-0 font-medium sm:px-8 sm:text-step-1 text-on-accent hover:opacity-90"
        >
          {profile.email}
        </a>
        <div className="mt-16 flex flex-col gap-6 border-t border-line pt-8 text-sm text-muted md:flex-row md:items-center md:justify-between">
          <ul className="flex flex-wrap gap-6">
            {profile.links.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className="hover:text-fg">
                  {l.label} <span aria-hidden>↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
          <p>
            {profile.location.split(",")[0]} · <IstClock />
          </p>
          <p>© {new Date().getFullYear()} {profile.name}</p>
        </div>
      </div>
    </footer>
  );
}
