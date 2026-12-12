# Sides of Ishit

Portfolio of Ishit Barman: one person, three sides. A hub leads to **Web Dev** (The Builder), **AI/ML** (The Mind) and **Cybersecurity** (The Threat Actor), each with its own theme, intro, 3D scene and cursor. Everything is also on one plain page at `/profile`.

Next.js (static export), TypeScript, Tailwind CSS, GSAP, Lenis, React Three Fiber and Motion.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
```

Both commands first copy `resume.pdf` into `public/` and download two fonts from Fontshare if they're missing (their licence doesn't allow committing them).

## Add a project

Project data lives in a separate private repo, `portfolio-data`, cloned next to this one. Only entries marked `"visibility": "public"` ever reach this repo.

1. Add the entry to `../portfolio-data/projects.json`. `sides` decides where it appears: any of `web`, `ai`, `cyber`. The first one is its default theme; `[]` means `/profile` only. `featured: true` puts it in that side's featured section (max 4 per side).
2. `npm run sync` copies public entries to `data/projects.json` and fails if a private project is mentioned anywhere in this repo.
3. `npm run covers -- --only=<slug>` makes its cover: a screenshot if it has a live link, otherwise a themed one.
4. `npm run og` refreshes the share images.
5. Commit and push. Vercel redeploys.

Covers and share images are rendered with a locally installed Edge or Chrome (set `BROWSER_PATH` if it isn't found).

## Add a CTF result

Add an entry to `data/ctf.json`, then commit and push. The "CTFs & Writeups" section on `/cyber` appears as soon as the file has one entry.

```json
[
  {
    "event": "Example CTF",
    "date": "2026-11-20",
    "rank": "12 / 340",
    "category": "Web, Crypto",
    "writeup": "https://example.com/writeup"
  }
]
```

`date` can be `YYYY-MM-DD` or `YYYY-MM`. Use `""` for `writeup` if there isn't one yet.

## Add a side

Sides are driven by a registry, so routes, hub portals, the nav, the sitemap and theming pick up a new one automatically. For a side called `beyond`:

1. **Id:** add it to `SIDE_IDS` in `src/data/schema.ts` (`beyond` is already there).
2. **Theme:** create `src/styles/themes/beyond.css` with a `[data-side="beyond"]` block (copy an existing theme's variables) and import it in `src/app/globals.css`. Check it with `npm run contrast`.
3. **Hub background:** add an `.atmo-beyond` layer in `src/styles/hub.css`.
4. **Content:** create `src/content/sides/beyond.ts` (about, skills, highlights, featured order).
5. **Portrait:** add the photo to `scripts/process-images.py` and run `npm run images`.
6. **Registry:** add an entry in `src/sides/registry.ts`.
7. **Optional:** a custom hero, intro or extra sections in `src/sides/modules.tsx`.
8. **Images:** add its colours to `THEMES` in `scripts/covers/template.mjs`, then run `npm run og`.

## Where to edit things

| What | Where |
|---|---|
| Name, pitch, education, leadership, achievements, links | `src/content/profile.ts` |
| Text and skills per side | `src/content/sides/*.ts` |
| Resume | replace `resume.pdf` in the project root |
| Site URL (sitemap, canonical links, share images) | `NEXT_PUBLIC_SITE_URL`, or the default in `src/lib/site.ts` |

## Scripts

| Command | Does |
|---|---|
| `npm run sync` | Import public projects from `portfolio-data` |
| `npm run check-leaks` | Check that no private project is mentioned in this repo |
| `npm run covers` / `npm run og` | Project covers / share images and icons |
| `npm run images` | Process the source photos in `./me` (not committed; needs [uv](https://docs.astral.sh/uv/)) |
| `npm run contrast` | WCAG AA contrast check for every theme |
| `npm run lint` / `npm run typecheck` | Code checks |

## Deploy

Import the repo in Vercel and deploy; no settings needed. On Vercel the production domain is picked up automatically. For a custom domain, set `NEXT_PUBLIC_SITE_URL` to it and redeploy.

## Fonts

Clash Display and Satoshi by Indian Type Foundry ([ITF Free Font License](src/fonts/FFL-LICENSE.txt), downloaded at build time). JetBrains Mono ([OFL](src/fonts/OFL-JetBrainsMono.txt)).
