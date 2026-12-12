import { sides } from "@/sides/registry";

/**
 * Fixed background layers, one per theme. The visible one follows
 * <html data-side>, so a portal hover preview makes that side's colours and
 * motion bleed into the whole page. Pure CSS (see styles/hub.css).
 */
export function Atmosphere() {
  return (
    <div className="atmo" aria-hidden>
      <div className="atmo-hub" />
      {sides.map((s) => (
        <div key={s.id} className={`atmo-${s.id}`} />
      ))}
    </div>
  );
}
