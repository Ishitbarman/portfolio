import type { SkillGroup } from "@/content/types";

/**
 * Two counter-scrolling rows of every skill on this side. Pure CSS; pauses on
 * hover; static (wrapping) with reduced motion. The duplicated copy that makes
 * the loop seamless is hidden from screen readers.
 */
export function SkillsMarquee({ skills }: { skills: SkillGroup[] }) {
  const items = [...new Set(skills.flatMap((g) => g.items))];
  const half = Math.ceil(items.length / 2);
  const rows = [items.slice(0, half), items.slice(half)].filter((r) => r.length);
  return (
    <div className="marquee mb-16 space-y-3" aria-hidden>
      {rows.map((row, i) => (
        <div key={i} className="marquee-row overflow-hidden">
          <div className={`marquee-track flex w-max gap-3 ${i % 2 ? "marquee-rev" : ""}`}>
            {[...row, ...row].map((s, k) => (
              <span
                key={k}
                className="rounded-full border border-line px-5 py-2 font-display text-step-1 whitespace-nowrap text-fg"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
