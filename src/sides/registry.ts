/**
 * The sides registry. Every side-aware part of the site (routes, hub portals,
 * nav switcher, sitemap, OG images, theme bootstrapping) is generated from
 * this list.
 *
 * To add a side (e.g. "beyond"):
 *   1. add its id to SIDE_IDS in src/data/schema.ts (already there for "beyond")
 *   2. add a theme file src/styles/themes/<id>.css and import it in globals.css
 *   3. add a content file src/content/sides/<id>.ts
 *   4. add an entry below
 *   5. (optional) add a hero / intro / extra sections in src/sides/modules.tsx
 *   6. run `npm run og` for its share image
 */
import type { ProjectSide } from "@/data/schema";
import type { SideContent } from "@/content/types";
import { webContent } from "@/content/sides/web";
import { aiContent } from "@/content/sides/ai";
import { cyberContent } from "@/content/sides/cyber";

export type SideId = ProjectSide;
export type CursorKind = "ring" | "node" | "reticle" | "none";
/** Page-transition style used when entering the side. */
export type TransitionKind = "grid" | "dissolve" | "scan" | "fade";

export interface SideConfig {
  id: SideId;
  /** Label used on portals and in the switcher. */
  name: string;
  /** Persona title. */
  persona: string;
  route: `/${string}`;
  order: number;
  cursor: CursorKind;
  transition: TransitionKind;
  /** Optional effect applied to section headings on this side. */
  headingEffect?: "decrypt";
  /** Portrait key in src/data/images.json. */
  portrait: string;
  content: SideContent;
  meta: {
    title: string;
    description: string;
  };
}

export const sides: SideConfig[] = [
  {
    id: "web",
    name: "Web Dev",
    persona: "The Builder",
    route: "/web",
    order: 1,
    cursor: "ring",
    transition: "grid",
    portrait: "web",
    content: webContent,
    meta: {
      title: "Web Dev / The Builder",
      description:
        "Ishit Barman's web development side: MERN-stack apps, dashboards and open-source contributions.",
    },
  },
  {
    id: "ai",
    name: "AI/ML",
    persona: "The Mind",
    route: "/ai",
    order: 2,
    cursor: "node",
    transition: "dissolve",
    portrait: "ai",
    content: aiContent,
    meta: {
      title: "AI/ML / The Mind",
      description:
        "Ishit Barman's AI/ML side: LLM systems, deep learning and ML apps, including Top 3 at the TCS Hackathon and Top 50 of 1000 at Code Red 3.0.",
    },
  },
  {
    id: "cyber",
    name: "Cybersecurity",
    persona: "The Threat Actor",
    route: "/cyber",
    order: 3,
    cursor: "reticle",
    transition: "scan",
    headingEffect: "decrypt",
    portrait: "cyber",
    content: cyberContent,
    meta: {
      title: "Cybersecurity / The Threat Actor",
      description:
        "Ishit Barman's cybersecurity side: CTFs, Kali Linux, AI security builds, and leading cybersecurity at DSC-JSSSTU.",
    },
  },
].sort((a, b) => a.order - b.order) as SideConfig[];

export function getSide(id: string): SideConfig | undefined {
  return sides.find((s) => s.id === id);
}

export function isSideId(id: string | null | undefined): id is SideId {
  return !!id && sides.some((s) => s.id === id);
}

/** Theme ids that aren't sides but still have a theme (hub, profile). */
export type ThemeId = SideId | "hub" | "profile";
