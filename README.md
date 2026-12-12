# Atlas — 100 interfaces

One hundred small interactive pages. Each has its own mechanic, palette, type pairing and frame.
No frameworks, no CDN, no build step at runtime — the pages are static HTML with a canvas.

**Live: https://langersword.github.io/atlas-100/**

## What's in it

| Range | Domain |
|---|---|
| 001–020 | canvas mechanics: simulation, physics, games, space |
| 021–040 | instruments and puzzles: bezier editor, WCAG contrast, A*, sudoku, barcode |
| 041–060 | physical toys: cloth, SPH fluid, smoke, n-body, harmonograph |
| 061–080 | type and language: split-flap, word clock, caesar wheel, pong, tetris |
| 081–100 | twenty Three.js scenes, including a full-screen raymarched metaball field |

## Every page has

- **An instrument panel** reading live values from the simulation — fps, the seed, and up to three
  page-specific numbers.
- **A reproducible seed.** `?seed=` replaces `Math.random` with a mulberry32, so any page replays
  exactly. `s` reseeds, `r` resets to the same seed.
- **Keyboard**: `space` pause, `h` hide chrome, `f` fullscreen, `[` `]` walk the atlas.
- **A hint** that says how to touch it, then gets out of the way.

## Development

```bash
npm i
node src/build.mjs     # src/mechanics/*.mjs -> pages/*.html + index.html
node src/lint.mjs      # field + syntax checks, no browser
node src/verify.mjs    # headless: console errors, blank canvases, thumbnails
```

A page is one object in `src/mechanics/<letter>.mjs`; `src/build.mjs` wraps it in a shell that owns
the canvas, the loop, the pointer, the chrome and the instrument panel. `CONTRACT.md` has the exact
rules, including the names the shell already owns.

## Deploy

GitHub Pages serves `master` from the repository root. Pushing to `master` redeploys.
