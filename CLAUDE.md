# CLAUDE.md

## Project

Cross-stitch pattern designer ("wyszywanko"). Single-page, 100% client-side app: the user picks a canvas size,
draws coloured crosses (X) on a grid, or imports a photo that gets downscaled into a grid of coloured crosses,
then downloads the pattern as PNG. No backend, no network calls; images never leave the browser.
Deployed to GitHub Pages (static `dist/`) by `.github/workflows/deploy.yml` on every push to `main`.

## Stack & commands

- React 18 + TypeScript (strict) + Vite 7, Ant Design 5, SCSS, react-toastify, i18next (en/pl), lucide-react.
- `npm run dev` — dev server on :3000
- `npm run build` — `tsc && vite build` (this is the only check; there are no tests or linter yet)
- `npm run preview` — serve `dist/` on :3000 under `/cross-stitch-designer/` (the production base path; `vite.config.ts` sets it for build and preview only, dev stays on `/`)

## Architecture

- `src/context/CanvasContext.tsx` — all app state, read via `useCanvas()`. `board` is the list of drawn crosses;
  `history` is an undo stack of snapshots (board + grid sizing, max 50). Every board change goes through an action
  (`applyBoard`, `loadImage`, `clearBoard`, `setSizing`) so it is undoable with Ctrl/Cmd+Z. Actions that replace
  the board wholesale bump `redrawKey`, which makes `MyCanvas` repaint everything. `fabric` (white/ecru/black) is a
  view setting (`setFabric`), deliberately not in the undo snapshots.
- `src/context/ThemeContext.tsx` + `src/styling/themes.scss` — light/dark via `data-theme` on `<html>`; the design
  tokens are CSS variables there. `src/styling/antdTheme.ts` holds the same values for antd's `ConfigProvider`
  (a deliberate duplicate: keep both in sync). `components/AntdTheme.tsx` applies it.
- One responsive component tree. `hooks/useMedia.ts` (`useLayout()`: phone <768, tablet, desktop) drives
  `components/layout/AppShell`, which also sets `html[data-layout]`; CSS keys off that attribute (antd popups render
  outside `.app`). `--hit` / `--field` are the touch-aware sizes (44px on tablet/phone).
- `src/components/layout/` — `AppShell`, `Sidebar` (desktop), `ToolRail` + legend panel + zoom (tablet), `Dock` +
  "More" sheet (phone), `LegendColumn`. `src/components/controls/` — one component per setting (tool, colour, width,
  canvas size, fabric, clear, undo, language, theme, help, legend, photo drop). `src/components/ui/` — shared
  primitives (`SegmentedControl` over antd Segmented, `IconButton`, `Stepper`, `ChoiceButtons`, `Section`, …).
  Side panels collapse (state in `AppShell`: per-panel `PanelHide` buttons, a header toggle for all, floating reopen
  buttons on the stage; on tablet the right panel is the legend overlay). `ui/StableLabel` keeps a label as wide as its
  longest translation so switching language doesn't shift header controls.
- `src/components/MyCanvas.tsx` — two stacked `<canvas>`: background (`canvasBackID`, aida grid) and front
  (`canvasFrontID`, crosses), plus rulers and a cursor marker (DOM updates, no state). Mouse/touch handlers paint
  single cells directly on the canvas; full repaint only on sizing/`redrawKey`/fabric change. Touch coordinates are
  scaled by `canvas.width / rect.width` so painting works when zoomed.
- `src/components/import/` — `PhotoImportProvider` (`usePhotoImport()`, window-wide drop) and `ImportDialog`
  (grid size, live preview) → `scaleImage` (box average on raw `ImageData`) → `compressImage` (posterise) →
  `pixelsToBoard` → `loadImage`.
- `src/canvas-func/` — drawing helpers: `DrawCheckedGrid` (also resizes both canvases), `DrawX` (`drawCross`),
  `Erase`, `ImageScaling`.
  Vector export: `vector.ts` is pure geometry → SVG / PDF (no DOM, no app imports, so a node script can run it; grid lines
  are pre-mixed with the fabric colour, the PDF writer is hand-rolled, no dependency); `exportPattern.ts` adapts the app
  state to it and is lazy-loaded from `Header` (PNG still comes straight from the canvases). `numbers` (view setting like
  `fabric`, `controls/NumbersField`) turns the ruler numbers on screen and in PDF/SVG on/off; PNG never has them.
  Grid ink/opacities (`aida()`) and `CROSS_HALF` are shared by the canvas and the vector code: change them in one place.
- `src/hooks/` — `useLegend` (colour counts derived from `board`, memoised), `useNumberFormat`, `useSponsorReminder`.
- Pipette: `picking` in `CanvasContext` (tool `pick` in `ToolSwitch`, Alt+click with any tool) takes a cross's colour from `board` in `MyCanvas`; the screen pipette (`EyeDropper`, Chromium only) lives in `controls/ColorPanel`.
- `src/sponsor/` — post-download sponsor reminder: pure logic in `reminder.ts` (localStorage key
  `wyszywanko.sponsor`), `SponsorToast.tsx`. `src/colors/` — CIE Lab / CIEDE2000 and the thread catalogues: one JSON per brand in
  `colors/data/` (`{id, brand, threads: [{code, name: {en, pl}, hex}]}`, only DMC so far), lazy-loaded by `loadCatalogue()` from `App`;
  `useThreadLabel()` names the nearest thread in the UI language, `controls/ColorPanel` is the colour popover (thread grid + free picker).
- Footer shows the app version: `__APP_VERSION__` (vite `define`, from `git describe --tags`; CI checks out with `fetch-depth: 0` for it).
- Palette tools (two independent actions, each one undo step via `actions.recolor(map)`): the magnet snaps every colour to the nearest
  catalogue thread, "fewer colours" merges rare colours into similar common ones (`colors/reduce.ts`, pure greedy merge in Lab:
  a colour only merges into a more common one, so survivors are existing colours). `colors/palette.ts` adapts them to legend rows
  and to import pixels (`applyPalette`); `controls/PaletteTools` is the legend UI, `ImportDialog` has the same two options
  (snap, then limit) with a live preview. `nearestThread` shortlists by Lab distance before ΔE2000, because imports ask for thousands.
- `scripts/check-*.ts` — assert-based self-checks, run with `node scripts/check-sponsor.ts` etc.
- `src/components/DebugPanel.tsx` — dev-only (`import.meta.env.DEV`) memory/board counter, off by default: set `VITE_DEBUG_PANEL=1` in `.env.local` to show it; not in the prod bundle.
- `src/Exports.ts` — constants (`mmToPx`, `unit` = one cell = 5 mm in px, paper sizes A4–A6, `fabrics`) and the `X`
  class (one drawn cross) stored in `board`.
- `src/i18n/` — translations; every user-facing string goes to both `en.json` and `pl.json`.
- Icons come only from `lucide-react`; fonts are self-hosted via `@fontsource/*` (no network at runtime).

## Conventions / gotchas

- File names are case-sensitive on the CI runner (Linux): import paths must match the tracked file name exactly (macOS hides mismatches).
- Heavy antd parts are lazy: `ImportDialog` (`React.lazy` in `PhotoImport`) and the colour picker (`ColorField`, imported from `antd/es/color-picker`). Keep other antd imports as named imports from `'antd'`.
- SEO lives in `index.html` (meta, Open Graph, JSON-LD, static Polish copy inside `#root` that React replaces) and `public/` (`sitemap.xml`, `og-image.jpg`, the Google Search Console verification file: keep it). `robots.txt` is useless on a project site (must be at the host root), so there is none.
- `public/THIRD_PARTY_NOTICES.md` lists the shipped packages and the OFL font licences; refresh it when runtime dependencies change.
- Pixel arrays are always `pixels[y][x]` (row, column).
- A cell is identified by its pixel coordinates `x * unit, y * unit`; the board lookup key is `` `${x},${y}` ``.
- One "box" in the UI = 5×5 cells (thicker grid line every 5th line); a sizing value of N boxes = 25·N mm.
- `DrawCheckedGrid` resets canvas `width`/`height`, which also clears the front canvas — anything drawn must be
  redrawn after calling it.
- Memory: never build per-pixel JS objects for a full-size photo (that froze the tab before). Canvas memory is
  2 × width × height × 4 bytes; grids are capped at 50 boxes per side.

## Git

- Do NOT add a `Co-Authored-By: ...` trailer (or any AI attribution line) to commit messages or PR descriptions.
- Commit only when asked.
