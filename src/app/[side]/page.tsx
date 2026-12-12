import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSide, sides } from "@/sides/registry";
import { SideLayout } from "@/components/sections/SideLayout";
import { sideModules } from "@/sides/modules";
import { pageMeta } from "@/lib/site";
import { NavMark } from "@/components/chrome/NavMark";

export const dynamicParams = false;

export function generateStaticParams() {
  return sides.map((s) => ({ side: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/[side]">): Promise<Metadata> {
  const side = getSide((await params).side);
  if (!side) return {};
  return pageMeta({
    ...side.meta,
    path: side.route,
    image: side.id,
    imageAlt: `${side.persona}: Ishit Barman's ${side.name} side`,
  });
}

export default async function SidePage({ params }: PageProps<"/[side]">) {
  const side = getSide((await params).side);
  if (!side) notFound();
  const mod = sideModules[side.id];
  return (
    <div className={side.id === "cyber" ? "scanlines" : undefined}>
      <NavMark kind="side" side={side.id} />
      <SideLayout side={side} hero={mod?.hero?.(side)} projects={mod?.projects?.(side)} afterAbout={mod?.afterAbout?.(side)} extras={mod?.extras?.(side)} />
      {mod?.overlay?.(side)}
    </div>
  );
}
