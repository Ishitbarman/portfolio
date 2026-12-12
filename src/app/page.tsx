import type { Metadata } from "next";
import { sides } from "@/sides/registry";
import { profile } from "@/content/profile";
import { pageMeta } from "@/lib/site";
import { PersonJsonLd } from "@/components/PersonJsonLd";
import { projectsForSide } from "@/lib/projects";
import { Atmosphere } from "@/components/hub/Atmosphere";
import { HubHero } from "@/components/hub/HubHero";
import { Portals } from "@/components/hub/Portals";
import { ContactFooter } from "@/components/sections/Sections";
import { NavMark } from "@/components/chrome/NavMark";

export const metadata: Metadata = pageMeta({
  description: `${profile.pitch} ${profile.role} at JSS Science and Technology University, Mysuru. ${profile.seeking}`,
  path: "/",
  image: "hub",
  imageAlt: `${profile.name}: ${profile.pitch}`,
});

export default function HubPage() {
  const counts = Object.fromEntries(sides.map((s) => [s.id, projectsForSide(s.id).length]));
  return (
    <>
      <PersonJsonLd />
      <NavMark kind="hub" />
      <Atmosphere />
      <div className="relative z-10">
        <HubHero />
        <Portals counts={counts} />
        <ContactFooter />
      </div>
    </>
  );
}
