import { z } from "zod";
import raw from "../../data/projects.json";
import ctfRaw from "../../data/ctf.json";
import { ctfEntrySchema, projectSchema, type CtfEntry, type Project } from "@/data/schema";
import type { SideId } from "@/sides/registry";
import { getSide } from "@/sides/registry";

// Validated at build time: a bad data file fails the build instead of rendering garbage.
export const projects: Project[] = z.array(projectSchema).parse(raw);
export const ctfEntries: CtfEntry[] = z
  .array(ctfEntrySchema)
  .parse(ctfRaw)
  .sort((a, b) => b.date.localeCompare(a.date));

export function projectsForSide(side: SideId): Project[] {
  return projects.filter((p) => p.sides.includes(side));
}

export function featuredForSide(side: SideId): Project[] {
  const order = getSide(side)?.content.featuredOrder ?? [];
  const rank = (slug: string) => {
    const i = order.indexOf(slug);
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };
  return projectsForSide(side)
    .filter((p) => p.featured)
    .sort((a, b) => rank(a.slug) - rank(b.slug));
}

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** Side used to theme a project page when the visitor's origin is unknown. */
export function defaultSideFor(project: Project): SideId | undefined {
  return project.sides[0];
}

export function repoHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
