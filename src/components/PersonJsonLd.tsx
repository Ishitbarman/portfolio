import { allSkills, leadership, profile } from "@/content/profile";
import { SITE_URL } from "@/lib/site";

/** schema.org Person (hub + profile), so search engines tie the site to Ishit's profiles. */
export function PersonJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: SITE_URL,
    image: `${SITE_URL}/images/headshot.jpg`,
    description: profile.summary,
    affiliation: [
      { "@type": "CollegeOrUniversity", name: "JSS Science and Technology University, Mysuru" },
      ...leadership.map((r) => ({ "@type": "Organization", name: r.org })),
    ],
    knowsAbout: allSkills.flatMap((g) => g.items),
    sameAs: profile.links.map((l) => l.href),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
