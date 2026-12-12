"use client";

import { sides } from "@/sides/registry";
import { useSide } from "@/providers/SideProvider";
import { TransitionLink } from "@/components/chrome/TransitionLink";
import { Portrait } from "@/components/Portrait";

/**
 * One portal per registry entry. Hovering or focusing a portal previews that
 * side's theme across the whole page (colours + atmosphere layer); clicking
 * plays the side's themed transition.
 */
export function Portals({ counts }: { counts: Record<string, number> }) {
  const { preview } = useSide();
  return (
    <section id="sides" aria-labelledby="sides-title" className="relative z-10 scroll-mt-24 pb-16 md:pb-20">
      <div className="container-x">
        <div className="mb-10 flex items-end justify-between gap-6 border-t border-line pt-10">
          <h2 id="sides-title" className="text-step-4">
            Pick a side
          </h2>
          <p className="hidden max-w-xs text-right text-sm text-muted md:block">
            Same person, three ways of working. Or skip the tour and{" "}
            <TransitionLink href="/profile" className="underline underline-offset-4 hover:text-fg">
              view the full profile
            </TransitionLink>
            .
          </p>
        </div>
        <ul className="grid gap-4 md:grid-cols-3" onPointerLeave={() => preview(null)}>
          {sides.map((s) => (
            <li key={s.id} data-side={s.id} className="portal">
              <TransitionLink
                href={s.route}
                onPointerEnter={() => preview(s.id)}
                onFocus={() => preview(s.id)}
                onBlur={() => preview(null)}
                className="group relative flex h-full min-h-[22rem] flex-col justify-between overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface/80 p-[clamp(1.25rem,4cqi,2rem)] text-fg backdrop-blur-sm transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-accent focus-visible:border-accent"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-1/4 -bottom-1/3 size-[90%] rounded-full opacity-40 blur-3xl transition-opacity duration-700 group-hover:opacity-90"
                  style={{ background: "radial-gradient(circle, var(--accent), transparent 65%)" }}
                />
                {/* Side portrait: fades in on hover/focus, static on touch (see hub.css) */}
                <Portrait
                  image={s.portrait}
                  alt=""
                  placeholder={false}
                  className="portal-portrait pointer-events-none absolute top-0 right-0 block h-full w-auto"
                  imgClassName="h-full w-full object-cover object-top"
                />
                <span aria-hidden className="portal-scrim pointer-events-none absolute inset-0" />
                <span className="relative flex items-center justify-between font-mono text-xs uppercase tracking-[0.18em] text-accent-text">
                  <span>0{s.order}</span>
                  <span>{counts[s.id] ?? 0} projects</span>
                </span>
                <span className="relative">
                  <span className="portal-name block font-display font-semibold tracking-tight">{s.name}</span>
                  <span className="mt-3 flex items-end justify-between gap-4">
                    <span>
                      <span className="block font-medium">{s.persona}</span>
                      <span className="mt-1 block text-sm text-muted">{s.content.tagline}</span>
                    </span>
                    <span aria-hidden className="portal-arrow text-step-2 text-accent-text">
                      ↗
                    </span>
                  </span>
                </span>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
