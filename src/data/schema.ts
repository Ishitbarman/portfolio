import { z } from "zod";

/** Every side id a project can be tagged with. Add new sides here first. */
export const SIDE_IDS = ["web", "ai", "cyber", "beyond"] as const;
export const sideIdSchema = z.enum(SIDE_IDS);
export type ProjectSide = z.infer<typeof sideIdSchema>;

export const MAX_FEATURED_PER_SIDE = 4;

const url = z.union([z.url(), z.literal("")]);

/** Shape of an entry in the private portfolio-data repo. */
export const sourceProjectSchema = z.object({
  name: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  description: z.string().min(1),
  longDescription: z.string().min(1),
  stack: z.array(z.string()),
  category: z.enum(["SDE", "AI/ML", "Cybersecurity", "Web", "Other"]),
  sides: z.array(sideIdSchema),
  repo: url,
  live: url,
  visibility: z.enum(["public", "private"]),
  featured: z.boolean(),
  year: z.number().int(),
});
export type SourceProject = z.infer<typeof sourceProjectSchema>;

/** Public shape committed to data/projects.json (no visibility field). */
export const projectSchema = sourceProjectSchema.omit({ visibility: true });
export type Project = z.infer<typeof projectSchema>;

export const ctfEntrySchema = z.object({
  event: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, "YYYY-MM or YYYY-MM-DD"),
  rank: z.string().min(1),
  category: z.string().min(1),
  writeup: url,
});
export type CtfEntry = z.infer<typeof ctfEntrySchema>;
