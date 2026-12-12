# CLAUDE.md

## Project

Cross-stitch pattern designer ("wyszywanko"). Single-page, 100% client-side app: the user picks a canvas size,
draws coloured crosses (X) on a grid, or imports a photo that gets downscaled into a grid of coloured crosses,
then downloads the pattern as PNG. No backend, no network calls; images never leave the browser.
Planned deployment: GitHub Pages (static `dist/`).

## Stack & commands

- React 18 + TypeScript (strict) + Vite 7, Ant Design 5, SCSS, react-toastify, i18next (en/pl), lucide-react.
- `npm run dev` — dev server on :3000
- `npm run build` — `tsc && vite build` (this is the only check; there are no tests or linter yet)
- `npm run preview` — serve `dist/` on :3000

## Architecture

- `src/context/CanvasContext.tsx` — all app state, read via `useCanvas()`. `board` is the list of drawn crosses;
  `history` is an undo stack of snapshots (board + grid sizing, max 50). Every board change goes through an action
  (`applyBoard`, `loadImage`, `clearBoard`, `setSizing`) so it is undoable with Ctrl/Cmd+Z. Actions that replace
  the board wholesale bump `redrawKey`, which makes `MyCanvas` repaint everything.
- `src/context/ThemeContext.tsx` + `src/styling/themes.scss` — light/dark via `data-theme` on `<html>`.
- `src/components/MyCanvas.tsx` — two stacked `<canvas>`: background (`canvasBackID`, grid) and front
  (`canvasFrontID`, crosses). Mouse/touch handlers paint single cells directly on the canvas; full repaint only
  on sizing/`redrawKey` change.
- `src/components/DragDrop.tsx` — image upload → modal to choose grid size → `scaleImage` (box average on the raw
  `ImageData`) → `compressImage` (posterise) → `pixelsToBoard` → `loadImage`.
- `src/canvas-func/` — drawing helpers: `DrawCheckedGrid` (also resizes both canvases), `DrawX`, `Erase`,
  `ImageScaling`.
- `src/components/DebugPanel.tsx` — dev-only (`import.meta.env.DEV`) memory/board counter; not in the prod bundle.
- `src/Exports.ts` — constants (`mmToPx`, `unit` = one cell = 5 mm in px, paper sizes A4–A6) and the `X` class
  (one drawn cross) stored in `board`.
- `src/i18n/` — translations; every user-facing string goes to both `en.json` and `pl.json`.

## Conventions / gotchas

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
