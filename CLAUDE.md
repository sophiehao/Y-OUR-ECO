# Y-OUR-ECO

> Project brief for Claude. Read this before starting any task in this repo.
> Lines marked **[FILL IN]** or **[OPEN QUESTION]** are still undecided. Ask
> Sophie instead of guessing.

## What this is

Y-OUR-ECO is a personal nature-archiving platform. People log wildlife
sightings and their own experiences of nature, and each entry grows a plant in
a living 3D ecosystem. Over time, a person's archive becomes a garden you can
look at and explore.

It is a design-led project (CMU, Fall 2026 studio). It grows out of Sophie's
printed field guide, "A Guide to Fauna and Flora", so the app should feel like
a tactile, analog field journal (paper, folders, paperclips, ruled lines)
rather than a slick app. The visual quality of the ecosystem is the core of the
product: protect it in every change.

## What's already built (the repo today)

- **Stack:** React 18 + TypeScript + Vite, with CSS Modules for styling. No
  other libraries yet. Run it with `npm run dev`, and check types with
  `npm run typecheck`.
- **App shell:** `src/App.tsx` draws the blurred meadow background, the
  navigation and the current section's page. Sections: **Home, Logging,
  Community, Map, Profile**. Only Logging is built; the others render a
  placeholder.
- **Stage:** `src/components/stage/Stage.tsx` scales the 1728 × 1117 Figma
  frame to the window. Lay pages out in design pixels on that 1728-wide frame,
  as the Logging page does. `useStageSize()` gives the live stage size.
- **Navigation:** `src/components/navigation/` is the top bar (icon nav,
  "Y(OUR) ECO" wordmark, check-in button). The selected section is kept in the
  URL hash. `DEFAULT_SECTION` in `useNavSection.ts` is currently `'logging'`.
- **Design tokens:** `src/styles/global.css` holds the colors (`--color-*`),
  fonts (`--font-body` ABC Favorit, `--font-mono` ABC Synt Mono,
  `--font-heading` Linux Biolinum, `--font-display` Scatterplot) and motion
  (`--ease-out` and durations). Use the variables. If a design uses a color
  that isn't there yet, add it as a token instead of hard-coding it. The
  Dinamo trial font files are git-ignored (see `src/styles/fonts.css`).
- **Logging page:** `src/pages/LoggingPage.tsx` shows a binder of **nine
  sighting folders**: Fireflies, Bees, Crickets, Butterflies, Moths, Frogs &
  toads, Birds, Flowers, Moss & lichen. It has a grid view, a page modal for a
  single log and a new-log form.
- **Data (sample only, no backend):** `src/data/categories.ts` (the nine
  categories with their tab icons, badges and folder art) and
  `src/data/logs.ts` (sample sightings with photos, names, dates, captions,
  location and map crop, transcribed from Figma).
- **Assets:** icons in `src/assets/icons/`, line and ornament SVGs in
  `src/assets/ui/`, species photos in `src/assets/photos/`, folder art in
  `src/assets/folders/`.

## The three entry types (ecosystem brief)

Every entry is one of three types. **Each entry becomes exactly one whole
plant** in the visualization, so the number of plants of a type equals the
number of entries of that type.

| Entry type | Plant form | Look |
|---|---|---|
| **Logs** | Branching plant | Organic branches ending in small flat circular disks (the disks are decoration, not separate data points). Some have translucent webbing between twigs. |
| **Memories** | Lichen | Soft, ruffled lobes layered into an irregular rosette, dotted with small round cups with pale rims. |
| **Reflections** | Mushroom | Fan-shaped shelf caps with gill lines and a pale rim, stacked up a thin stalk in 1–3 clusters, plus a few tiny button caps. |

What each entry type holds (fields such as text, date, location, species,
photos, tags) is **[FILL IN]**. The existing sample logs in `src/data/logs.ts`
show what a sighting log holds today.

Plants of the same type must never look identical: each one varies in size,
lean, tilt, arrangement and slight color.

> **[OPEN QUESTION] How do the three entry types relate to the nine sighting
> folders?** The ecosystem brief describes three entry types (Logs, Memories,
> Reflections). The built Logging page organizes sightings into nine species
> folders. For example, is every sighting in the nine folders a "Log" (one
> branching plant each), with Memories and Reflections as separate kinds of
> entry? Or should the folder category affect the plant? Don't merge, rename or
> restructure either model until Sophie answers.

## The ecosystem visualization

A prototype already exists: a single-file Three.js (r160) "generator" page with
a tuning panel, built to find the look. It is `organic-sphere/index.html` in
the project files. It will be added to this repo as a reference when Sophie
says so. Treat it as the source of truth for the look, and reuse its geometry
and shader code instead of reinventing it.

Key elements to keep:
- **Two views:** a **Sphere** (plants growing all over a globe) and a
  **Terrain** (an expansive flat landscape with a central forest, smaller
  patches and sparse outskirts, fading into the horizon with fog).
- **Surface web:** a lacy, connected web shell with irregular holes partly
  covering the surface. Default color `#689284` (R104 G146 B132).
- **Particles:** tiny drifting particles (`#B9B2AA`) that get pushed aside by
  the cursor and float back.
- **Motion:** slow auto-rotation. The user can drag to rotate. In Terrain the
  camera can't go below the ground, right-drag pans and scroll zooms.
- **Light background.** The model must read clearly against it.
- **No hover tooltips, legends or labels on the visualization** unless Sophie
  asks for them.

Plant colors (6, each plant takes one at random, weighted):
`#4BD600` `#99D100` `#407D5D` `#14A800` `#1A9900` `#F6D0A9`

In the real platform, the sliders that set plant counts are replaced by real
entries.

- How the Three.js scene fits into the React app (a React component wrapping
  the scene, and whether to add a helper library such as react-three-fiber):
  **[FILL IN]**. Until decided, use plain Three.js inside a React component,
  and keep tunable values (colors, sizes, counts, speeds) together in one
  config file.

## Home page

Sophie will attach designs and images for the home page. Follow them closely:
layout, type, spacing and color come from her designs (the 1728px-wide Figma
frame), not from defaults. The step-by-step task brief for building Home is
`docs/home-brief.md` in this repo.

- The 3D ecosystem is the centerpiece of the home page.
- Build it as `src/pages/HomePage.tsx` (+ `HomePage.module.css`) in place of
  the placeholder in `App.tsx`. Once it exists, make Home the default section.
- Which view the home shows (Sphere, Terrain or both): **[FILL IN]**
- Other content on the home page (title, entry buttons, stats, recent logs,
  etc.): **[FILL IN]**
- Whether the home uses real data yet or sample data: **[FILL IN]** (today
  only the sample data in `src/data/` exists).

Figma file: https://www.figma.com/design/L69eSzPMoYgkjWGgWaKfey/F26-Project

## Still to decide

- Where entries are stored (a backend or database) and user accounts: **[FILL IN]**
- Hosting: **[FILL IN]**

## Working rules

- Match Sophie's designs exactly. When a design is unclear, ask rather than
  invent.
- Reuse what's already built (stage, navigation, tokens, category and log
  data) instead of rebuilding it.
- Keep the hand-made, paper-and-folder feel consistent with the Logging page.
- Don't change the look of the ecosystem without being asked.
- Don't change the Logging page or shared components unless the task needs
  it, and say so when you do.
- Use semantic HTML, alt text on meaningful images and keyboard-focusable
  controls. Respect `prefers-reduced-motion`, as `global.css` does.
- Explain changes in plain language. Sophie is a designer, not primarily an
  engineer.
- Don't add features or pages that weren't asked for.
- Check visual work in the browser before saying it's done.
- Don't commit or push unless Sophie asks.
