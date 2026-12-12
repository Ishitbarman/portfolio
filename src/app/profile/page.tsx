import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { achievements, allSkills, education, leadership, profile } from "@/content/profile";
import { projects, repoHost } from "@/lib/projects";
import { sides } from "@/sides/registry";
import { Portrait } from "@/components/Portrait";
import { pageMeta } from "@/lib/site";
import { PersonJsonLd } from "@/components/PersonJsonLd";
import { NavMark } from "@/components/chrome/NavMark";
import { PrintButton } from "@/components/chrome/PrintButton";
import { ProjectCard } from "@/components/sections/ProjectCard";
import { CtfSection } from "@/components/cyber/CtfSection";
import {
  AchievementsSection,
  ContactFooter,
  EducationSection,
  LeadershipSection,
  SectionHeading,
  SkillsSection,
} from "@/components/sections/Sections";

export const metadata: Metadata = pageMeta({
  title: "Full profile",
  description: `${profile.role} in Mysuru. Skills, projects, hackathon results, leadership and education. ${profile.seeking}`,
  path: "/profile",
  image: "profile",
  imageAlt: `${profile.name}, ${profile.role}`,
});

// The only page with a light mode, so browser UI follows it.
export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f5f1" },
    { media: "(prefers-color-scheme: dark)", color: "#111113" },
  ],
};

/**
 * Everything in one calm, recruiter-friendly page (light/dark toggle in the
 * nav; always prints light). No 3D, no intros.
 */
export default function ProfilePage() {
  const featured = projects.filter((p) => p.featured);
  const others = projects.filter((p) => !p.featured);
  const degree = education[0];
  const glance = [
    { value: degree.detail.replace(" (through 4 semesters)", ""), label: `${degree.degree.replace("B.E. in ", "B.E. ")}, ${degree.period}` },
    ...leadership.map((r) => ({ value: r.role, label: r.org })),
    ...achievements.map((a) => ({ value: a.title.replace(" + special mention", ""), label: `${a.event} ${a.year}` })),
    { value: String(projects.length), label: "Public projects" },
  ];

  return (
    <div className="print-urls">
      <PersonJsonLd />
      <NavMark kind="other" />
      <section aria-labelledby="profile-title" className="pt-32 pb-[var(--section-y)] print:pt-0">
        <div className="container-x grid items-center gap-12 md:grid-cols-[1.4fr_1fr] print:grid-cols-[1fr_auto]">
          <div>
            <p className="eyebrow mb-6">Full profile</p>
            <h1 id="profile-title" className="text-step-5">
              {profile.name}
            </h1>
            <p className="mt-6 text-step-1">{profile.role}, JSS Science and Technology University</p>
            <p className="mt-6 max-w-2xl text-muted">{profile.summary}</p>
            <p className="mt-4 font-medium">{profile.seeking}</p>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <li>
                <a className="underline underline-offset-4" href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>
              </li>
              {profile.links.map((l) => (
                <li key={l.label}>
                  <a className="underline underline-offset-4" href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label}
                  </a>
                </li>
              ))}
              <li>{profile.location}</li>
            </ul>
            <div className="print-hide mt-8 flex flex-wrap gap-3">
              <a href={profile.resume} download="Ishit-Barman-Resume.pdf" className="rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg hover:opacity-90">
                Download resume
              </a>
              <PrintButton />
            </div>
          </div>
          <Portrait image="headshot" priority className="block w-full max-w-sm overflow-hidden rounded-[var(--radius-lg)] md:ml-auto profile-headshot" />
        </div>

        {/* At a glance */}
        <div className="container-x mt-16">
          <h2 className="sr-only">At a glance</h2>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius)] border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
            {glance.map((g) => (
              <div key={g.label + g.value} className="flex flex-col bg-bg p-5">
                <dt className="text-sm text-muted">{g.label}</dt>
                <dd className="order-first font-display text-step-1 leading-tight font-semibold">{g.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <SkillsSection skills={allSkills} title="Technical skills" marquee={false} />

      <section aria-labelledby="featured-projects" className="section border-t border-line">
        <div className="container-x">
          <SectionHeading eyebrow="Projects" title="Featured work" id="featured-projects" />
          <p className="print-hide -mt-6 mb-12 text-muted">
            Prefer the themed tour?{" "}
            {sides.map((s, i) => (
              <span key={s.id}>
                <Link href={s.route} className="underline underline-offset-4">
                  {s.name}
                </Link>
                {i < sides.length - 1 ? " · " : ""}
              </span>
            ))}
          </p>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <li key={p.slug}>
                <ProjectCard project={p} />
              </li>
            ))}
          </ul>

          {/* Everything else, compact and scannable */}
          <h3 id="more-projects" className="mt-20 mb-6 font-mono text-xs tracking-[0.18em] text-accent-text uppercase" style={{ fontFamily: "var(--font-jbmono)" }}>
            More projects ({others.length})
          </h3>
          <ul aria-labelledby="more-projects" className="divide-y divide-line border-y border-line">
            {others.map((p) => (
              <li key={p.slug} className="grid gap-x-8 gap-y-1 py-5 md:grid-cols-[1fr_2fr_auto]">
                <Link href={`/projects/${p.slug}`} className="font-medium underline-offset-4 hover:underline">
                  {p.name}
                </Link>
                <div>
                  <p className="text-muted">{p.description}</p>
                  <p className="mt-1 font-mono text-xs text-muted">{p.stack.slice(0, 5).join(" · ")}</p>
                </div>
                <div className="flex items-start gap-4 font-mono text-xs text-muted md:justify-end">
                  <span>{p.year}</span>
                  {p.repo && (
                    <a href={p.repo} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-fg">
                      {repoHost(p.repo)}
                      <span className="sr-only"> source for {p.name} (opens in a new tab)</span>
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <LeadershipSection />
      <AchievementsSection />
      <EducationSection />
      <CtfSection />
      <ContactFooter />
    </div>
  );
}
