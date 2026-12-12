import type { Metadata } from "next";

/**
 * Canonical site URL, used for canonical links, share images and the sitemap.
 * NEXT_PUBLIC_SITE_URL wins (custom domain); on Vercel the project's
 * production domain is picked up automatically.
 */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? (vercel ? `https://${vercel}` : "https://ishitbarman.vercel.app")
).replace(/\/$/, "");
export const SITE_NAME = "Sides of Ishit";

/** Title, description, canonical URL and share card for one page. Images come from `npm run og`. */
export function pageMeta({
  title,
  description,
  path,
  image,
  imageAlt,
}: {
  /** Omit on the hub: it uses the layout's default title. */
  title?: string;
  description: string;
  path: string;
  /** File in public/og, without extension. */
  image: string;
  imageAlt: string;
}): Metadata {
  const shareTitle = title ? `${title} / Ishit Barman` : `Ishit Barman / ${SITE_NAME}`;
  const images = [{ url: `/og/${image}.jpg`, width: 1200, height: 630, alt: imageAlt }];
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_IN", url: path, title: shareTitle, description, images },
    twitter: { card: "summary_large_image", title: shareTitle, description, images },
  };
}
