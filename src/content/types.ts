export interface SkillGroup {
  group: string;
  items: string[];
}

export interface Highlight {
  value: string;
  label: string;
}

export interface SideContent {
  /** Short line under the persona name in the hero. */
  tagline: string;
  about: {
    eyebrow: string;
    headline: string;
    body: string[];
  };
  skills: SkillGroup[];
  highlights: Highlight[];
  /** Order of featured projects on this side (slugs). Unlisted featured projects follow. */
  featuredOrder: string[];
  projectsTitle: string;
  projectsIntro: string;
}

export interface Achievement {
  title: string;
  event: string;
  year: number;
  detail: string;
  projectSlug?: string;
}

export interface Role {
  role: string;
  org: string;
  start: string;
  end: string;
  points: string[];
}

export interface Education {
  degree: string;
  school: string;
  period: string;
  detail: string;
}

export interface Certification {
  name: string;
  issuer: string;
  year: number;
}
