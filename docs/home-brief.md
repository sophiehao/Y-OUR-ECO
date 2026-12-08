# Brief: Y(OUR) ECO — Home page

## What Y(OUR) ECO is
Y(OUR) ECO is a field-guide-style platform for noticing and logging the local
ecosystem. People log sightings across nine categories: Fireflies, Bees,
Crickets, Butterflies, Moths, Frogs & toads, Birds, Flowers, and Moss & lichen.
It grows out of a printed guide ("A Guide to Fauna and Flora"), so it should
feel like a tactile, analog field journal (paper, folders, paperclips, ruled
lines) rather than a slick app.

The app has five sections: **Home, Logging, Community, Map, Profile**. Logging
is already built. This task is **Home**.

## What already exists in this repo (reuse it, don't rebuild it)
- Stack: React 18 + TypeScript + Vite, CSS Modules. No other libraries.
  Run with `npm run dev`. Check with `npm run typecheck`.
- `src/App.tsx` is the shell: blurred meadow background, `Navigation`, and the
  current section's page. Home currently renders a placeholder there. Replace
  it with a new `src/pages/HomePage.tsx` (+ `HomePage.module.css`).
- `src/components/stage/Stage.tsx` scales the 1728 × 1117 Figma frame to the
  window. Lay Home out in **design pixels on that 1728-wide frame**, the same
  way the logging page does, and read `useStageSize()` if you need the live
  stage size.
- `src/components/navigation/` is the top bar (icon nav, "Y(OUR) ECO"
  wordmark, check-in button). Selection is kept in the URL hash. Once Home
  exists, change `DEFAULT_SECTION` in `useNavSection.ts` from `'logging'` to
  `'home'`.
- Design tokens live in `src/styles/global.css`. Use the variables (colors
  `--color-*`, fonts `--font-body` / `--font-mono` / `--font-heading` /
  `--font-display`, motion `--ease-out`, durations). Don't hard-code new hex
  values unless the design has a color that isn't there yet. If it does, add
  it as a token.
- Category data (labels, icons, badges) is in `src/data/categories.ts`, and
  sample sightings with photos are in `src/data/logs.ts`. Reuse these for any
  "recent sightings" or category content on Home rather than duplicating them.
- Icons are in `src/assets/icons/` and line/ornament SVGs in `src/assets/ui/`.

## The Home page design
I'm attaching the Home designs (screenshots / Figma exports). **Match them
closely**: positions, sizes, type styles, and spacing come from the
1728px-wide Figma frame. Where something in the images is unclear, ask me
rather than guessing.

<!-- Sophie: fill in or delete as needed -->
- Purpose of Home: _(e.g. a welcome / daily overview: what's in season, your
  recent logs, community activity, a prompt to go log something)_
- Sections on the page, top to bottom: _(list them)_
- What's clickable and where it goes: _(e.g. a recent log opens that log on
  the Logging page; a category jumps to its folder)_
- Any motion or hover states: _(describe or say "none yet")_
- Assets the design uses that aren't in `src/assets/` yet: _(attach them; put
  photos in `src/assets/photos/` and SVGs in `src/assets/icons/` or `ui/`)_

## Working rules
- Keep the hand-made, paper-and-folder feel consistent with the Logging page.
- Use semantic HTML, alt text on meaningful images, and keyboard-focusable
  controls. Respect `prefers-reduced-motion` the way `global.css` does.
- Don't change the Logging page or shared components unless Home needs it,
  and say so when you do.
- Show it running in the browser and compare it with the design images before
  calling it done.
- Don't commit or push unless I ask.
