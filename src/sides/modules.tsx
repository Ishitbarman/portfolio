/**
 * Optional per-side building blocks layered onto the shared SideLayout.
 * A side without an entry here still gets the full shared layout.
 *
 *   hero:     replaces the default hero
 *   projects: replaces the default featured + "more work" sections
 *   afterAbout: a section right after "About"
 *   extras:   extra sections after the skills section
 *   overlay:  things rendered once on top of the page (intros, easter eggs)
 */
import type { ReactNode } from "react";
import type { SideConfig, SideId } from "./registry";
import { projectsForSide, featuredForSide } from "@/lib/projects";
import { achievements } from "@/content/profile";
import type { Achievement } from "@/content/types";
import { CyberHero } from "@/components/cyber/CyberHero";
import { CaseFiles } from "@/components/cyber/CaseFiles";
import { CtfSection } from "@/components/cyber/CtfSection";
import { BreachIntro } from "@/components/cyber/BreachIntro";
import { TerminalOverlay } from "@/components/cyber/TerminalOverlay";
import { AiHero } from "@/components/ai/AiHero";
import { AiIntro } from "@/components/ai/AiIntro";
import { WebHero } from "@/components/web/WebHero";
import { WebIntro } from "@/components/web/WebIntro";
import { WireframeAssembly } from "@/components/web/WireframeAssembly";

export interface SideModule {
  hero?: (side: SideConfig) => ReactNode;
  projects?: (side: SideConfig) => ReactNode;
  afterAbout?: (side: SideConfig) => ReactNode;
  extras?: (side: SideConfig) => ReactNode;
  overlay?: (side: SideConfig) => ReactNode;
}

function cyberCases(side: SideConfig) {
  const all = projectsForSide(side.id);
  const featured = featuredForSide(side.id);
  const rest = all.filter((p) => !p.featured).sort((a, b) => b.year - a.year || a.name.localeCompare(b.name));
  // stable case numbers: oldest first
  const byAge = [...all].sort((a, b) => a.year - b.year || a.name.localeCompare(b.name));
  const caseNumbers = Object.fromEntries(byAge.map((p, i) => [p.slug, i + 1]));
  const wins = Object.fromEntries(
    achievements.filter((a) => a.projectSlug).map((a) => [a.projectSlug!, a] as [string, Achievement]),
  );
  return { ordered: [...featured, ...rest], caseNumbers, wins };
}

export const sideModules: Partial<Record<SideId, SideModule>> = {
  web: {
    hero: (side) => <WebHero side={side} />,
    afterAbout: () => <WireframeAssembly />,
    overlay: () => <WebIntro />,
  },
  ai: {
    hero: (side) => <AiHero side={side} />,
    overlay: () => <AiIntro />,
  },
  cyber: {
    hero: (side) => <CyberHero side={side} />,
    projects: (side) => {
      const { ordered, caseNumbers, wins } = cyberCases(side);
      return (
        <CaseFiles
          projects={ordered}
          caseNumbers={caseNumbers}
          achievements={wins}
          title={side.content.projectsTitle}
          intro={side.content.projectsIntro}
        />
      );
    },
    extras: () => <CtfSection />,
    overlay: (side) => (
      <>
        <BreachIntro />
        <TerminalOverlay
          projects={cyberCases(side).ordered.map(({ name, slug, description, year }) => ({ name, slug, description, year }))}
          skills={side.content.skills}
        />
      </>
    ),
  },
};
