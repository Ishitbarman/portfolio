import { ctfEntries } from "@/lib/projects";
import { DecryptText } from "./DecryptText";

function formatDate(d: string) {
  const [y, m, day] = d.split("-").map(Number);
  const date = new Date(Date.UTC(y, (m ?? 1) - 1, day ?? 1));
  return new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric", ...(day ? { day: "numeric" } : {}), timeZone: "UTC" }).format(date);
}

/**
 * CTFs & Writeups, driven by data/ctf.json. Renders nothing while the file
 * is empty, so the section appears automatically once the first entry lands.
 */
export function CtfSection() {
  if (!ctfEntries.length) return null;
  return (
    <section aria-labelledby="ctf-title" className="section border-t border-line">
      <div className="container-x">
        <p className="eyebrow mb-4">Competition log</p>
        <DecryptText as="h2" id="ctf-title" text="CTFs & Writeups" className="mb-12 text-step-4" />
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Capture the Flag competitions with rank, category and writeup links</caption>
          <thead className="hidden font-mono text-xs uppercase tracking-[0.18em] text-muted md:table-header-group">
            <tr className="border-b border-line">
              <th scope="col" className="py-3 pr-4 font-normal">Date</th>
              <th scope="col" className="py-3 pr-4 font-normal">Event</th>
              <th scope="col" className="py-3 pr-4 font-normal">Category</th>
              <th scope="col" className="py-3 pr-4 font-normal">Rank</th>
              <th scope="col" className="py-3 font-normal">Writeup</th>
            </tr>
          </thead>
          <tbody>
            {ctfEntries.map((c) => (
              <tr
                key={c.event + c.date}
                data-lock
                className="grid grid-cols-2 gap-x-4 gap-y-1 border-b border-line py-5 md:table-row md:py-0"
              >
                <td className="col-span-2 font-mono text-xs text-muted md:py-5 md:pr-4 md:text-sm">{formatDate(c.date)}</td>
                <th scope="row" className="col-span-2 text-step-1 font-medium md:py-5 md:pr-4">{c.event}</th>
                <td className="text-muted md:py-5 md:pr-4">{c.category}</td>
                <td className="font-mono text-accent-text md:py-5 md:pr-4">{c.rank}</td>
                <td className="col-span-2 md:py-5">
                  {c.writeup ? (
                    <a href={c.writeup} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-accent-text">
                      Read writeup ↗<span className="sr-only"> for {c.event} (opens in a new tab)</span>
                    </a>
                  ) : (
                    <span className="text-muted">Coming soon</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
