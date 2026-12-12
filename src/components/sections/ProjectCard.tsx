import Link from "next/link";
import type { Project } from "@/data/schema";
import type { SideId } from "@/sides/registry";
import { achievementFor } from "@/content/profile";
import { ProjectCover } from "@/components/ProjectCover";

interface Props {
  project: Project;
  from?: SideId;
  size?: "lg" | "md";
  /** Used in the featured rail: tighter wherever the rail is pinned (`rail:`), so it fits a short viewport. */
  compact?: boolean;
}

export function ProjectCard({ project, from, size = "md", compact = false }: Props) {
  const chips = compact ? 4 : 6;
  const win = achievementFor(project.slug);
  const href = `/projects/${project.slug}${from ? `?from=${from}` : ""}`;
  return (
    <article
      data-project-card
      data-lock
      className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface p-6 transition-colors hover:border-accent"
    >
      <div className="-mx-6 -mt-6 mb-6 overflow-hidden border-b border-line">
        <ProjectCover slug={project.slug} aspect={compact ? "aspect-[16/10] rail:aspect-[16/7]" : "aspect-[16/10]"} className="transition-transform duration-700 group-hover:scale-[1.03]" />
      </div>
      <div className="mb-4 flex items-center justify-between gap-4 font-mono text-xs uppercase tracking-widest text-muted">
        <span>{project.category}</span>
        <span>{project.year}</span>
      </div>
      <h3 className={size === "lg" && !compact ? "text-step-3" : "text-step-2"}>
        <Link href={href} className="after:absolute after:inset-0 after:content-['']">
          {project.name}
        </Link>
      </h3>
      {win && (
        <p className="mt-3 inline-flex w-fit rounded-full bg-accent-fill px-3 py-1 text-xs font-medium text-on-accent">
          {win.event}: {win.title}
        </p>
      )}
      <p className={`mt-4 text-muted ${compact ? "rail:line-clamp-2" : ""}`}>{project.description}</p>
      <ul className="mt-auto flex flex-wrap gap-2 pt-6" aria-label="Tech stack">
        {project.stack.slice(0, chips).map((t) => (
          <li key={t} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-xs text-muted">
            {t}
          </li>
        ))}
        {project.stack.length > chips && (
          <li className="px-1 font-mono text-xs text-muted">+{project.stack.length - chips}</li>
        )}
      </ul>
    </article>
  );
}
