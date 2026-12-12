# Atlas — build contract

One hundred small interactive pages. A gallery, and a build that turns `src/mechanics/*.mjs` into `pages/*.html`.

## How a page is born

Each mechanic is one object in a `src/mechanics/<letter>.mjs` array. The build wraps it in a shell
(canvas, resize, pointer, rAF, chrome) and writes `pages/NNN-slug.html`.

```js
{
  n: 21,                       // 1–100, unique across all modules
  slug: 'wave-instrument',     // kebab-case, becomes the filename
  title: 'Wave Instrument',    // ≤ 28 chars
  blurb: 'Draw a waveform, hear it.',   // ≤ 88 chars, one sentence, no marketing voice
  tags: ['canvas', 'audio'],   // 1–3, lowercase
  pal: ['#0B0D12', '#E8ECF4', '#7DD3FC', '#F0A24B'],  // bg, fg, accent, accent2
  pair: 'gs',                  // type pairing: gs grotesk+serif · sg serif-first · ms mono+sans · sm sans+mono
  chrome: 'bar',               // frame: bar | corner | side
  kind: '3d',                  // omit for canvas 2D; '3d' for Three.js
  script: `...`                // the actual page
}
```

## The script contract

The shell has already created the canvas and the loop. Your script defines:

| Name | When | Notes |
|---|---|---|
| `function draw(t, dt)` | every frame | `t` seconds since load, `dt` seconds since last frame (clamped to 50ms). **Required.** |
| `__init` | once, after load | build arrays, size-dependent state |
| `__rs` | on resize | reallocate anything sized to `W`/`H` |
| `__pm` / `__pd` / `__pu` | pointer move / down / up | pointer state is already in `P` |

Already in scope — do not redeclare:

```
cv, ctx          // canvas + 2D context (alpha:false, so paint every frame)
W, H, dpr        // css pixels
P                // { x, y, px, py, down, moved }
rnd(max, min?)   // random
cl(v, a, b)      // clamp
lerp(a, b, t)
rgba('#rrggbb', a)
TAU
```

3D pages also get `renderer, scene, camera, THREE`, plus `P.nx`, `P.ny` in −1..1. Do not call
`renderer.render` — the shell does. Resize is handled; use `__rs` for aspect-dependent setup.

**Do not declare `t`, `dt`, `last`, `frame`, `size`, `canvas`, `ctx`, `W`, `H`, `P`, `rnd`, `cl`,
`lerp`, `rgba`, `TAU`, `THREE`, `renderer`, `scene`, `camera`, `hex`.** The shell owns those names and
a collision is a blank page.

## Rules that make it an atlas and not a template

1. **One mechanic per page.** No page is another page's palette swap. If two of yours share a core
   loop, one of them is wrong.
2. **The first three seconds must read.** At 800×500 with nobody touching it, the page has to look
   composed: a background, a subject, and something moving.
3. **It responds.** Pointer, drag, click, key or a timer — every page reacts to something within a
   second of interaction.
4. **Palettes come from the pool, never the same twice.** Do not reuse a 4-colour array from another
   entry. Dark, light, muted, loud — vary it.
5. **Type is not decoration.** Use the pairing you picked: if `pair` is serif-first, set display text
   in `"Instrument Serif"`; labels and numbers in `"JetBrains Mono"`. Never fall back to Times/Arial.
6. **No network.** No CDN, no fetch, no external images. Fonts are already loaded.
7. **No frameworks.** Vanilla JS only.
8. **Performance.** Anything per-pixel goes on a small offscreen buffer scaled up. 60fps at 1440×900.
9. **Mobile.** Below 700px wide it must still work; read `W`/`H` rather than hardcoding.
10. **Honesty.** If a page shows a number, the number must come from the simulation, not a random
    constant dressed up as data.

## Definition of done

```bash
npm i                 # once
node src/lint.mjs b   # your module: field checks + syntax
node src/build.mjs    # writes pages/
node src/verify.mjs   # optional: needs a chromium; writes thumbs and reports errors/blank canvases
```

`lint` must print `0 problem(s)`. `verify` must show your numbers with `err=0` and non-blank.

**Only create or edit `src/mechanics/<your letter>.mjs`.** Do not touch `src/build.mjs`,
`src/verify.mjs`, `index.html`, `package.json` or other batches' modules — the parent merges.
