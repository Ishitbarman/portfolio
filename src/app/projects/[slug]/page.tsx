import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { defaultSideFor, featuredForSide, getProject, projects, projectsForSide, repoHost } from "@/lib/projects";
import { sides } from "@/sides/registry";
import { achievementFor } from "@/content/profile";
import { ThemeOverride } from "@/providers/SideProvider";
import { ContactFooter } from "@/components/sections/Sections";
import { pageMeta } from "@/lib/site";
import { NavMark } from "@/components/chrome/NavMark";
import { ProjectCover } from "@/components/ProjectCover";
import { BackToSide, ProjectPager } from "@/components/chrome/ProjectNavLinks";

const sideLinks = sides.map((s) => ({ id: s.id, name: s.name, route: s.route }));

/** Each side's project order (featured first, then newest), for prev/next. */
const sideOrder: Record<string, [string, string][]> = Object.fromEntries(
  sides.map((s) => {
    const featured = featuredForSide(s.id);
    const rest = projectsForSide(s.id)
      .filter((p) => !p.featured)
      .sort((a, b) => b.year - a.year || a.name.localeCompare(b.name));
    return [s.id, [...featured, ...rest].map((p) => [p.slug, p.name] as [string, string])];
  }),
);

/** Project titles vary a lot: shrink on narrow screens until the longest word fits. */
function fitTitle(name: string, maybeUppercase: boolean) {
  const longest = Math.max(...name.split(/[\s-]+/).map((w) => w.length));
  const em = (longest * (maybeUppercase ? 0.8 : 0.64)).toFixed(2); // ~width of that word
  return `min(var(--step-5), calc((100vw - 2 * var(--gutter)) / ${em}))`;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return pageMeta({
    title: project.name,
    description: project.description,
    path: `/projects/${project.slug}`,
    image: `projects/${project.slug}`,
    imageAlt: project.name,
  });
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const sideId = defaultSideFor(project);
  const win = achievementFor(project.slug);

  return (
    <>
      <ThemeOverride theme={sideId ?? "profile"} />
      <NavMark kind="project" side={sideId} />
      <article className="pt-36 pb-[var(--section-y)]">
        <div className="container-x">
          <nav aria-label="Breadcrumb" className="mb-10">
            {sideId ? (
              <BackToSide fallbackSide={sideId} sides={sideLinks} />
            ) : (
              <Link
                href="/profile"
                className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 font-mono text-xs tracking-[0.16em] text-accent-text uppercase hover:border-accent"
              >
                <span aria-hidden>←</span> Back to full profile
              </Link>
            )}
          </nav>
          <p className="eyebrow mb-4">
            {project.category} · {project.year}
          </p>
          <h1 className="max-w-5xl" style={{ fontSize: fitTitle(project.name, project.sides.includes("cyber")) }}>
            {project.name}
          </h1>
          {win && (
            <p className="mt-6 inline-flex rounded-full bg-accent-fill px-4 py-1.5 text-sm font-medium text-on-accent">
              {win.event} {win.year}: {win.title}
            </p>
          )}
          <p className="mt-8 max-w-3xl text-step-2">{project.description}</p>

          <div className="mt-12 overflow-hidden rounded-[var(--radius-lg)] border border-line">
            <ProjectCover slug={project.slug} priority />
          </div>

          <div className="mt-16 grid gap-12 border-t border-line pt-12 lg:grid-cols-[2fr_1fr]">
            <div className="max-w-2xl space-y-6 text-step-1 text-muted">
              <p>{project.longDescription}</p>
            </div>
            <aside className="space-y-8">
              <div>
                <h2 className="mb-3 font-mono text-xs uppercase tracking-widest text-accent-text">Stack</h2>
                <ul className="flex flex-wrap gap-2">
                  {project.stack.map((t) => (
                    <li key={t} className="rounded-full border border-line px-3 py-1 text-sm">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-3">
                {project.repo && (
                  <a href={project.repo} target="_blank" rel="noopener noreferrer" className="rounded-full border border-line px-5 py-3 hover:border-fg">
                    Source on {repoHost(project.repo)} ↗<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
                {project.live && (
                  <a href={project.live} target="_blank" rel="noopener noreferrer" className="rounded-full bg-accent-fill px-5 py-3 font-medium text-on-accent">
                    Live demo ↗<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </div>
            </aside>
          </div>
          {sideId && <ProjectPager slug={project.slug} fallbackSide={sideId} order={sideOrder} />}
        </div>
      </article>
      <ContactFooter />
    </>
  );
}
