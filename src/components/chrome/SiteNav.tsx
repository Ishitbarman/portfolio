"use client";

import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { sides } from "@/sides/registry";
import { profile } from "@/content/profile";
import { TransitionLink } from "./TransitionLink";
import { ProfileThemeToggle } from "./ProfileThemeToggle";
import { useMotionPrefs } from "@/lib/motion";

/**
 * Persistent nav: monogram, side switcher (generated from the registry, with
 * a sliding active pill), full-profile link and resume download.
 * Background is near-opaque with a light blur so scrolling content never
 * smears through.
 */
export function SiteNav() {
  const pathname = usePathname();
  const { reduced } = useMotionPrefs();
  return (
    <header className="no-print fixed inset-x-0 top-0 z-[var(--z-nav)] border-b border-line bg-[rgb(var(--bg-rgb)/0.97)] backdrop-blur-[4px] transition-[background-color] duration-500">
      <nav
        aria-label="Main"
        className="container-x flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3"
      >
        <TransitionLink
          href="/"
          className="font-display text-xl font-semibold tracking-tight"
          aria-label={`${profile.monogram}, ${profile.name}, home`}
        >
          {profile.monogram}
        </TransitionLink>

        <ul
          aria-label="Sides"
          className="order-last flex w-full items-center justify-center gap-1 rounded-full border border-line bg-surface p-1 text-sm md:order-none md:w-auto"
        >
          {sides.map((s) => {
            const active = pathname === s.route;
            return (
              <li key={s.id} className="relative flex-1 md:flex-none">
                {active && (
                  <motion.span
                    layoutId="side-pill"
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-accent-fill"
                    transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
                <TransitionLink
                  href={s.route}
                  aria-current={active ? "page" : undefined}
                  className={`relative block rounded-full px-3 py-1.5 text-center whitespace-nowrap transition-colors ${
                    active ? "text-on-accent" : "text-muted hover:text-fg"
                  }`}
                >
                  {s.name}
                </TransitionLink>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2 text-sm">
          {pathname === "/profile" && <ProfileThemeToggle />}
          {/* on the profile itself this slot leads back to the hub instead */}
          {pathname === "/profile" ? (
            <TransitionLink href="/" className="rounded-full border border-line px-4 py-2 whitespace-nowrap hover:border-fg">
              <span aria-hidden>← </span>Sides
            </TransitionLink>
          ) : (
            <TransitionLink href="/profile" className="rounded-full border border-line px-4 py-2 whitespace-nowrap hover:border-fg">
              <span className="sm:hidden">Full profile</span>
              <span className="hidden sm:inline">View full profile</span>
            </TransitionLink>
          )}
          <a
            href={profile.resume}
            download="Ishit-Barman-Resume.pdf"
            className="rounded-full bg-fg px-4 py-2 font-medium whitespace-nowrap text-bg hover:opacity-90"
          >
            Resume
          </a>
        </div>
      </nav>
    </header>
  );
}
