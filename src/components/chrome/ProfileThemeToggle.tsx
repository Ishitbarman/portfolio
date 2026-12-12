"use client";

import { useEffect, useSyncExternalStore } from "react";

type Mode = "light" | "dark";
const KEY = "ib:profile-theme";
const CHANGE = "ib:mode-change";
const mq = () => window.matchMedia("(prefers-color-scheme: dark)");

function stored(): Mode | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
}

function apply(mode: Mode) {
  document.documentElement.dataset.mode = mode;
  window.dispatchEvent(new Event(CHANGE));
}

const subscribe = (cb: () => void) => {
  window.addEventListener(CHANGE, cb);
  return () => window.removeEventListener(CHANGE, cb);
};
const getMode = (): Mode => (document.documentElement.dataset.mode === "dark" ? "dark" : "light");

/**
 * Light/dark toggle for /profile (side pages keep their own themes).
 * Default follows prefers-color-scheme; an explicit choice is remembered in
 * localStorage. The boot script applies the mode before first paint, so
 * there's no flash. Colours ease between modes (instant with reduced motion,
 * via the global theme transition rules); printing always uses light.
 */
export function ProfileThemeToggle() {
  const mode = useSyncExternalStore(subscribe, getMode, () => "light" as Mode);

  // Follow system changes while the visitor hasn't picked a mode.
  useEffect(() => {
    const m = mq();
    const onChange = () => {
      if (!stored()) apply(m.matches ? "dark" : "light");
    };
    m.addEventListener("change", onChange);
    return () => m.removeEventListener("change", onChange);
  }, []);

  const next: Mode = mode === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => {
        try {
          localStorage.setItem(KEY, next);
        } catch {}
        apply(next);
      }}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className="grid size-9 place-items-center rounded-full border border-line text-fg hover:border-fg"
    >
      {mode === "dark" ? (
        // moon (currently dark)
        <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      ) : (
        // sun (currently light)
        <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      )}
    </button>
  );
}
