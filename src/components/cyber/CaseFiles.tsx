"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Project } from "@/data/schema";
import type { Achievement } from "@/content/types";
import { DecryptText } from "./DecryptText";
import { ProjectCover } from "@/components/ProjectCover";

interface Props {
  projects: Project[];
  /** slug → case number, stable by year (oldest = CASE-001) */
  caseNumbers: Record<string, number>;
  achievements: Record<string, Achievement>;
  title: string;
  intro: string;
}

const FILTER_FROM = 6; // filters appear once there are this many case files

/**
 * Security projects as case-file dossiers. Every project tagged "cyber"
 * appears automatically. The layout adapts:
 *   1 file   → one wide dossier
 *   2–3      → first wide, the rest in pairs
 *   4+       → 3-column grid, priority file spans two columns
 *   6+       → year / stack filters appear
 */
export function CaseFiles({ projects, caseNumbers, achievements, title, intro }: Props) {
  const [year, setYear] = useState<number | null>(null);
  const [stack, setStack] = useState<string | null>(null);

  const years = useMemo(() => [...new Set(projects.map((p) => p.year))].sort((a, b) => b - a), [projects]);
  const stacks = useMemo(() => {
    const freq = new Map<string, number>();
    projects.forEach((p) => p.stack.forEach((s) => freq.set(s, (freq.get(s) ?? 0) + 1)));
    return [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([s]) => s);
  }, [projects]);

  const shown = projects.filter((p) => (!year || p.year === year) && (!stack || p.stack.includes(stack)));
  const many = projects.length >= 4;
  const grid =
    shown.length === 1 ? "grid-cols-1" : many ? "md:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2";

  return (
    <section aria-labelledby="cases-title" className="section border-t border-line">
      <div className="container-x">
        <header className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <p className="eyebrow mb-4">Case files · {String(projects.length).padStart(2, "0")} on record</p>
            <DecryptText as="h2" id="cases-title" text={title} className="text-step-4" />
            <p className="mt-4 text-muted">{intro}</p>
          </div>
        </header>

        {projects.length >= FILTER_FROM && (
          <div role="group" aria-label="Filter case files" className="mb-8 flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-[0.14em]">
            <FilterChip active={!year && !stack} onClick={() => (setYear(null), setStack(null))}>
              All
            </FilterChip>
            {years.map((y) => (
              <FilterChip key={y} active={year === y} onClick={() => setYear(year === y ? null : y)}>
                {y}
              </FilterChip>
            ))}
            <span aria-hidden className="mx-2 h-4 w-px bg-line" />
            {stacks.map((s) => (
              <FilterChip key={s} active={stack === s} onClick={() => setStack(stack === s ? null : s)}>
                {s}
              </FilterChip>
            ))}
            <span className="ml-auto text-muted" aria-live="polite">
              {shown.length} / {projects.length}
            </span>
          </div>
        )}

        {projects.length === 0 ? (
          <p className="text-muted">New case files are being declassified. Check back soon.</p>
        ) : (
          <ul className={`grid gap-5 ${grid}`}>
            {shown.map((p, i) => {
              const wide = shown.length === 1 || (i === 0 && p.featured && shown.length !== 2);
              return (
                <li key={p.slug} className={wide ? (many ? "md:col-span-2" : "md:col-span-2") : undefined}>
                  <Dossier project={p} n={caseNumbers[p.slug]} win={achievements[p.slug]} wide={wide} />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 transition-colors ${
        active ? "border-accent bg-accent-fill text-on-accent" : "border-line text-muted hover:border-fg hover:text-fg"
      }`}
    >
      {children}
    </button>
  );
}

function Dossier({ project: p, n, win, wide }: { project: Project; n: number; win?: Achievement; wide: boolean }) {
  const caseId = `CASE-${String(n).padStart(3, "0")}`;
  return (
    <article
      data-lock
      aria-labelledby={`case-${p.slug}`}
      className={`dossier group relative h-full overflow-hidden rounded-[var(--radius)] border border-line bg-surface p-6 transition-colors hover:border-accent sm:p-8 ${
        wide ? "lg:grid lg:grid-cols-[1.4fr_1fr] lg:gap-12" : "flex flex-col"
      }`}
    >
      <span aria-hidden className="dossier-scan" />
      <div className="relative flex flex-col">
        <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs uppercase tracking-[0.18em] text-muted">
          <span className="text-accent-text">{caseId}</span>
          <span>{p.year}</span>
          <span>{p.category}</span>
          {p.featured && <span className="rounded-sm border border-accent px-1.5 py-0.5 text-accent-text">Priority</span>}
        </div>
        <h3 id={`case-${p.slug}`} className={wide ? "text-step-4" : "text-step-3"}>
          <DecryptText text={p.name} />
        </h3>
        {win && (
          <p className="mt-4 inline-flex w-fit rounded-sm bg-accent-fill px-3 py-1 font-mono text-xs uppercase tracking-[0.12em] text-on-accent">
            {win.event}: {win.title}
          </p>
        )}
        <p className="mt-4 max-w-2xl text-muted">{wide ? p.longDescription : p.description}</p>
      </div>

      <div className={`relative flex flex-col ${wide ? "mt-8 lg:mt-0" : "mt-auto pt-6"}`}>
        {/* evidence photo: the project cover */}
        <figure className="dossier-cover relative mb-6 overflow-hidden rounded-sm border border-line">
          <ProjectCover slug={p.slug} />
          <figcaption aria-hidden className="absolute top-2 right-2 bg-[rgb(var(--bg-rgb)/0.8)] px-1.5 py-0.5 font-mono text-[0.65rem] tracking-[0.2em] text-accent-text uppercase">
            Exhibit A
          </figcaption>
        </figure>
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-muted">Evidence / stack</p>
        <ul className="flex flex-wrap gap-2" aria-label="Tech stack">
          {p.stack.map((t) => (
            <li key={t} className="rounded-sm border border-line px-2 py-0.5 font-mono text-xs text-fg">
              {t}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3 text-sm">
          <Link
            href={`/projects/${p.slug}?from=cyber`}
            className="rounded-full bg-accent-fill px-4 py-2 font-medium text-on-accent hover:opacity-90"
          >
            Open case file <span aria-hidden>→</span>
            <span className="sr-only">: {p.name}</span>
          </Link>
          {p.repo && (
            <a href={p.repo} target="_blank" rel="noopener noreferrer" className="rounded-full border border-line px-4 py-2 hover:border-fg">
              Source ↗<span className="sr-only"> for {p.name} (opens in a new tab)</span>
            </a>
          )}
          {p.live && (
            <a href={p.live} target="_blank" rel="noopener noreferrer" className="rounded-full border border-line px-4 py-2 hover:border-fg">
              Live ↗<span className="sr-only"> demo of {p.name} (opens in a new tab)</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
