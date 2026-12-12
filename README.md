<div align="center">

# Sides of Ishit

**A student engineer who builds, trains and breaks (then secures) things.**<br>
One portfolio, three sides: Web Dev, AI/ML and Cybersecurity.

## [Live site → ishitbarman.vercel.app](https://ishitbarman.vercel.app)

In a hurry? Everything is on [one page](https://ishitbarman.vercel.app/profile), or grab the [resume](https://ishitbarman.vercel.app/resume.pdf).

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Three.js](https://img.shields.io/badge/Three.js-r187-000000?logo=threedotjs)](https://threejs.org)
[![GSAP](https://img.shields.io/badge/GSAP-3-0AE448?logo=gsap&logoColor=white)](https://gsap.com)
[![Vercel deploy](https://img.shields.io/github/checks-status/Ishitbarman/portfolio/main?label=Vercel&logo=vercel)](https://ishitbarman.vercel.app)

<a href="https://ishitbarman.vercel.app"><img src="docs/screenshots/hub.webp" alt="The hub: Ishit standing in front of his name in huge type" width="100%"></a>

</div>

## Preview

| Web Dev: The Builder | AI/ML: The Mind |
|---|---|
| [![Web Dev side in near-black and cyan](docs/screenshots/web.webp)](https://ishitbarman.vercel.app/web) | [![AI/ML side with a neural network behind the portrait](docs/screenshots/ai.webp)](https://ishitbarman.vercel.app/ai) |
| **Full profile, light** | **Full profile, dark** |
| [![Full profile in light mode](docs/screenshots/profile-light.webp)](https://ishitbarman.vercel.app/profile) | [![Full profile in dark mode](docs/screenshots/profile-dark.webp)](https://ishitbarman.vercel.app/profile) |

**Cybersecurity: The Threat Actor**

[![Cybersecurity side with a cracked, glowing monolith](docs/screenshots/cyber.webp)](https://ishitbarman.vercel.app/cyber)

Its entrance: a fake breach, the twist, and the mask coming off.

<img src="docs/screenshots/cyber-intro.gif" alt="A fake system breach, then the line 'Relax. I'm the one who stops this.', then a masked portrait glitches into the unmasked one" width="100%">

## The concept

I work across three fields, so the site has three personas. They share one layout and one codebase, but each has its own character:

| | Web Dev | AI/ML | Cybersecurity |
|---|---|---|---|
| **Persona** | The Builder | The Mind | The Threat Actor |
| **Intro** | A build log, then wireframes snap into the real page | A model trains, then the portrait forms from a point cloud | A fake breach, then the mask comes off |
| **Motion** | A page that assembles as you scroll | A neural network that lights up near the cursor | A 3D monolith with glowing cracks |
| **Cursor** | Dot and ring that becomes `</>` | Glowing node with a linked trail | Reticle that locks onto targets |
| **Theme** | Near-black and cyan | Deep navy, violet and cyan | Black, gunmetal and ember red |

There's also a hidden terminal on the cyber side. Press <kbd>`</kbd> to open it.

## Features

- **Signature intros** for every side, always skippable, and never replayed when you come back from one of its projects.
- **Config-driven sides:** routes, navigation, hub portals and the sitemap all come from one registry.
- **Private data stays private:** project data is synced from a private repo, public entries only, and a leak check fails the sync if anything private slips through.
- **Generated project covers:** real screenshots for live projects, themed artwork for the rest.
- **Full profile:** light and dark modes, plus a clean print / save-as-PDF version.
- **Accessible:** keyboard friendly, WCAG AA contrast in every theme, and a calm version for reduced motion.
- **Search and sharing:** each page has its own title, description and share image.

## Tech stack

| Area | Tools |
|---|---|
| Framework | Next.js 16.5.1 (static export), React 19.3.1, TypeScript 5 |
| Styling | Tailwind CSS 4.3.3 |
| Motion | GSAP 3.15.1 with ScrollTrigger, Lenis 1.3.30, Motion 15.0.2 |
| 3D | Three.js 0.187.0, React Three Fiber 9.8.2 |
| Data | Zod 4.6.7 validation |
| Hosting | Vercel |

## Architecture

```mermaid
flowchart LR
  A[("portfolio-data<br/>(private repo)")] --> B["npm run sync<br/>validate, keep public only, leak check"]
  B --> C["data/projects.json"]
  C --> D["Side pages"]
  C --> E["Full profile"]
  C --> F["Project pages"]
  C --> G["npm run covers<br/>npm run og"]
  G --> H["Covers and<br/>share images"]
```

```text
data/                 synced public projects, CTF results
src/
  app/                routes: hub, [side], profile, projects/[slug]
  sides/              registry.ts (every side), modules.tsx (custom heroes, intros, sections)
  content/            all text: profile.ts and the files for each side
  components/
    scenes/           3D scenes, loaded only on the side that uses them
    web/ ai/ cyber/   side-specific pieces
    sections/ hub/    shared sections and the landing page
  styles/themes/      one CSS file of design tokens per theme
scripts/              sync, leak check, covers, share images, photos, contrast
```

## Running locally

```bash
git clone https://github.com/Ishitbarman/portfolio.git
cd portfolio
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
```

Clash Display and Satoshi aren't in this repo, because their licence doesn't allow redistributing the font files. `dev` and `build` download them from Fontshare when they're missing.

| Command | What it does |
|---|---|
| `npm run sync` | Imports public projects from the private data repo |
| `npm run check-leaks` | Checks that no private project is mentioned in this repo |
| `npm run covers` | Generates project covers (needs Edge or Chrome) |
| `npm run og` | Generates share images and icons (needs Edge or Chrome) |
| `npm run images` | Processes the portraits (needs [uv](https://docs.astral.sh/uv/) and the original photos, which aren't in this repo) |
| `npm run contrast` | Checks WCAG AA contrast in every theme |
| `npm run lint` / `npm run typecheck` | Code checks |

## Updating content

Every push to `main` redeploys the site.

<details>
<summary><b>Add a project</b></summary>

<br>

1. Add it to `../portfolio-data/projects.json` with `"visibility": "public"`.
   - `sides` sets where it appears: any of `web`, `ai`, `cyber`. The first is its default theme, and `[]` means `/profile` only.
   - `featured: true` puts it in that side's featured section (max 4 per side).
2. Run `npm run sync`.
3. Run `npm run covers -- --only=<slug>`, then `npm run og`.
4. Commit and push.

</details>

<details>
<summary><b>Add a CTF result</b></summary>

<br>

Add an entry to `data/ctf.json`, then commit and push. The section appears on `/cyber` once there's at least one entry.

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

`date` can also be `YYYY-MM`. Use `""` for `writeup` if there isn't one yet.

</details>

<details>
<summary><b>Add a side (for example, "beyond")</b></summary>

<br>

1. **Id:** add it to `SIDE_IDS` in `src/data/schema.ts` (`beyond` is already there).
2. **Theme:** create `src/styles/themes/beyond.css`, import it in `src/app/globals.css`, and run `npm run contrast`.
3. **Hub background:** add an `.atmo-beyond` layer in `src/styles/hub.css`.
4. **Content:** create `src/content/sides/beyond.ts`.
5. **Portrait:** add the photo to `scripts/process-images.py` and run `npm run images`.
6. **Registry:** add an entry in `src/sides/registry.ts`. The route, portal, nav and sitemap follow from it.
7. **Optional:** add a custom hero, intro or sections in `src/sides/modules.tsx`.
8. **Share image:** add its colours to `THEMES` in `scripts/covers/template.mjs` and run `npm run og`.

</details>

<details>
<summary><b>Change text, the resume or the site URL</b></summary>

<br>

- **Bio, education, leadership, links:** `src/content/profile.ts`
- **Text for one side:** `src/content/sides/`
- **Resume:** replace `resume.pdf` in the project root
- **Site URL:** set `NEXT_PUBLIC_SITE_URL` in Vercel

</details>

## Performance and accessibility

Lighthouse on the live site, December 2026, across six pages (hub, three sides, profile and a project page):

| | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Desktop | 100 | 100 | 100 | 100 |
| Mobile | 94–100 | 96–100 | 100 | 100 |

**With reduced motion on:** intros become a short fade, 3D scenes hold still, text appears without scrambling, horizontal sections stack vertically, and the normal cursor and scrolling return. All the content is still there.

## Credits and licences

- **Clash Display** and **Satoshi** by Indian Type Foundry, from [Fontshare](https://www.fontshare.com), under the [ITF Free Font License](src/fonts/FFL-LICENSE.txt).
- **JetBrains Mono** by JetBrains, under the [SIL Open Font License](src/fonts/OFL-JetBrainsMono.txt).
- Libraries: see [Tech stack](#tech-stack). Each is used under its own licence.
- Portraits are AI-assisted edits of my own photos.

## Contact

I'm open to **SDE, AI/ML and Cybersecurity internships**.

[Email](mailto:ishitbarman2006@gmail.com) · [LinkedIn](https://linkedin.com/in/ishit-barman) · [GitHub](https://github.com/Ishitbarman) · [LeetCode](https://leetcode.com/u/ishit_barman)
