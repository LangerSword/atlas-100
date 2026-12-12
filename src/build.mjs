import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import * as B1 from './mechanics/a.mjs';
import * as B2 from './mechanics/b.mjs';
import * as B3 from './mechanics/c.mjs';
import * as B4 from './mechanics/d.mjs';
import * as B5 from './mechanics/e.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const RUNTIME_TEXT = "/* Atlas runtime — wrapped so page scripts can use any name they like.\n   Exposes exactly two things at the top level: `rnd` and `window.__rt`. */\nconst rnd = (function () {\n  const q = new URLSearchParams(location.search).get('seed');\n  let s = q ? ((parseInt(q, 36) >>> 0) || 1) : ((Math.random() * 4294967295) >>> 0);\n  const start = s;\n  const f = (a = 1, b = 0) => {\n    s = (s + 0x6D2B79F5) | 0;\n    let t = Math.imul(s ^ (s >>> 15), 1 | s);\n    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;\n    return b + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (a - b);\n  };\n  f.seed = () => start;\n  f.reseed = (v) => { s = v === undefined ? ((Math.random() * 4294967295) >>> 0) : v; };\n  return f;\n})();\n\nwindow.__rt = (function () {\n  const el = document.getElementById('inst');\n  let fps = 60, acc = 0, frames = 0, paused = false;\n\n  function paint() {\n    const rows = [['fps', Math.round(fps)], ['seed', rnd.seed().toString(36).slice(0, 6)]];\n    if (window.__stat) { try { (window.__stat() || []).slice(0, 3).forEach((r) => rows.push(r)); } catch (e) {} }\n    el.innerHTML = rows.map((kv) => '<span>' + kv[0] + '<b>' + kv[1] + '</b></span>').join('');\n  }\n\n  function tick(dt) {\n    frames++; acc += dt;\n    if (acc > 0.4) { fps = frames / acc; frames = 0; acc = 0; paint(); }\n  }\n\n  const setPaused = (v) => { paused = v; document.body.classList.toggle('paused', v); };\n  const jump = (rel) => { const a = document.querySelector('.nv a[rel=' + rel + ']'); if (a) location.href = a.href; };\n\n  window.addEventListener('keydown', (e) => {\n    const k = e.key.toLowerCase();\n    if (k === ' ') { e.preventDefault(); setPaused(!paused); }\n    else if (k === 'h') document.body.classList.toggle('bare');\n    else if (k === 'f') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); }\n    else if (k === 'r') { rnd.reseed(rnd.seed()); if (window.__init) window.__init(); document.body.classList.remove('touched'); }\n    else if (k === 's') { rnd.reseed(); if (window.__init) window.__init(); }\n    else if (k === 'i') location.href = '../index.html';\n    else if (k === 'arrowright' || k === ']') jump('next');\n    else if (k === 'arrowleft' || k === '[') jump('prev');\n    if (window.__key) window.__key(k, e);\n  });\n\n  const touch = () => document.body.classList.add('touched');\n  window.addEventListener('pointerdown', touch, { once: true, passive: true });\n  window.addEventListener('pointermove', touch, { once: true, passive: true });\n\n  return { paint, tick, isPaused: () => paused };\n})();\n";
const P = (...p) => path.join(ROOT, ...p);

const ENTRIES = [...B1.list, ...B2.list, ...B3.list, ...B4.list, ...B5.list];

const FONTS = {
  grotesk: `"Space Grotesk",system-ui,sans-serif`,
  serif: `"Instrument Serif",Georgia,serif`,
  sans: `"Instrument Sans",system-ui,sans-serif`,
  mono: `"JetBrains Mono",ui-monospace,monospace`,
};
const PAIR = {
  gs: `"Space Grotesk",system-ui,sans-serif`,
  sg: `"Instrument Serif",Georgia,serif`,
  ms: `"JetBrains Mono",ui-monospace,monospace`,
  sm: `"Instrument Sans",system-ui,sans-serif`,
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function nav(e) {
  const i = ENTRIES.findIndex((x) => x.n === e.n);
  const prev = ENTRIES[(i - 1 + ENTRIES.length) % ENTRIES.length];
  const next = ENTRIES[(i + 1) % ENTRIES.length];
  return {
    prev: prev.n, next: next.n,
    html: `<nav class="nv" aria-label="atlas navigation">
      <a href="${String(prev.n).padStart(3, '0')}-${prev.slug}.html" rel="prev">‹ ${String(prev.n).padStart(3, '0')}</a>
      <a href="../index.html" rel="index">atlas</a>
      <a href="${String(next.n).padStart(3, '0')}-${next.slug}.html" rel="next">${String(next.n).padStart(3, '0')} ›</a>
    </nav>`,
  };
}

function hintFor(e) {
  if (e.hint) return e.hint;
  const t = e.tags || [];
  if (t.includes('game')) return 'click to start &middot; arrows to play';
  if (t.includes('simulation') || t.includes('physics')) return 'drag to disturb it';
  if (t.includes('type')) return 'type &middot; the page listens';
  if (t.includes('audio')) return 'click to hear it';
  return 'move the pointer';
}

function chrome(e, n) {
  const tags = e.tags.map((t) => `<span>${esc(t)}</span>`).join('');
  if (e.chrome === 'corner') {
    return `<header class="hud hud--corner">
      <div class="hud__n">${String(e.n).padStart(3, '0')}</div>
      <div class="hud__t"><h1>${esc(e.title)}</h1><p>${esc(e.blurb)}</p><div class="tags">${tags}</div></div>
    </header>${n.html}`;
  }
  if (e.chrome === 'poster') {
    return `<header class="hud hud--poster">
      <span class="hud__n">${String(e.n).padStart(3, '0')}</span>
      <h1>${esc(e.title)}</h1>
    </header>${n.html}`;
  }
  if (e.chrome === 'ticker') {
    const line = `${esc(e.title)} &nbsp;&middot;&nbsp; ${esc(e.blurb)} &nbsp;&middot;&nbsp; `;
    return `<header class="hud hud--ticker"><div class="tk">${'<span>' + line + '</span>'.repeat(6)}</div></header>${n.html}`;
  }
  if (e.chrome === 'side') {
    return `<header class="hud hud--side">
      <div class="side__label">${esc(e.title)}</div>
      <div class="side__n">${String(e.n).padStart(3, '0')}</div>
    </header>
    <div class="hud hud--foot"><p>${esc(e.blurb)}</p><div class="tags">${tags}</div></div>${n.html}`;
  }
  return `<header class="hud hud--bar">
      <div class="hud__l"><span class="dot"></span><h1>${esc(e.title)}</h1><span class="n">${String(e.n).padStart(3, '0')}</span></div>
      <div class="hud__r"><p>${esc(e.blurb)}</p></div>
    </header>${n.html}`;
}

const baseCSS = (e) => `
:root{
  --bg:${e.pal[0]}; --fg:${e.pal[1]}; --a:${e.pal[2]}; --b:${e.pal[3]};
  --f:${PAIR[e.pair] || PAIR.gs};
  --hair:color-mix(in srgb, var(--fg) 16%, transparent);
  --dim:color-mix(in srgb, var(--fg) 48%, transparent);
  --ease:cubic-bezier(.22,1,.36,1);
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%}
body{background:var(--bg);color:var(--fg);font-family:var(--f);overflow:hidden;cursor:${e.cursor || 'crosshair'};-webkit-font-smoothing:antialiased}
canvas{position:fixed;inset:0;width:100%;height:100%;display:block;touch-action:none}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.hud{position:fixed;z-index:6;display:flex;gap:18px;pointer-events:none}
.hud h1{font-size:13px;font-weight:500;letter-spacing:-.01em}
.hud p{font-size:11.5px;line-height:1.45;color:var(--dim);max-width:34ch}
.tags{display:flex;gap:5px;flex-wrap:wrap;margin-top:7px}
.tags span{font-family:${FONTS.mono};font-size:8.5px;letter-spacing:.14em;text-transform:uppercase;padding:3px 6px;border:1px solid var(--hair);color:var(--dim);border-radius:3px}
.nv{position:fixed;z-index:7;display:flex;gap:12px;font-family:${FONTS.mono};font-size:9px;letter-spacing:.18em;text-transform:uppercase}
.nv a{color:var(--dim);text-decoration:none;padding:5px 8px;border:1px solid transparent;border-radius:4px;transition:color .5s var(--ease),border-color .5s var(--ease)}
.nv a:hover{color:var(--fg);border-color:var(--hair)}
/* instrument panel */
.inst{position:fixed;z-index:6;right:18px;bottom:52px;display:flex;flex-direction:column;gap:4px;
  font-family:${FONTS.mono};font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:var(--dim);
  text-align:right;pointer-events:none;font-variant-numeric:tabular-nums}
.inst b{color:var(--fg);font-weight:400;margin-left:10px}
.inst i{display:block;width:100%;height:1px;background:var(--hair);margin:3px 0 5px}
/* interaction hint */
.hint{position:fixed;z-index:6;left:50%;bottom:26px;transform:translateX(-50%);
  font-family:${FONTS.mono};font-size:9.5px;letter-spacing:.24em;text-transform:uppercase;color:var(--dim);
  display:flex;align-items:center;gap:11px;pointer-events:none;
  transition:opacity 1s var(--ease),transform 1s var(--ease)}
.hint em{font-style:normal;color:var(--a)}
.hint s{display:block;width:22px;height:1px;background:var(--hair);text-decoration:none}
body.touched .hint{opacity:0;transform:translateX(-50%) translateY(6px)}
/* pause */
.pause{position:fixed;inset:0;z-index:5;display:grid;place-items:center;pointer-events:none;
  background:color-mix(in srgb,var(--bg) 74%,transparent);
  font-family:${FONTS.mono};font-size:10px;letter-spacing:.34em;text-transform:uppercase;color:var(--dim);
  opacity:0;transition:opacity .5s var(--ease)}
body.paused .pause{opacity:1}
body.bare .hud,body.bare .nv,body.bare .inst,body.bare .hint{opacity:0}
/* optional per-page treatments */
.fx{position:fixed;inset:0;pointer-events:none;z-index:4}
.fx--grain{opacity:.055;mix-blend-mode:screen;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
  background-size:160px 160px}
.fx--scan{opacity:.22;background:repeating-linear-gradient(to bottom,rgba(0,0,0,0) 0 2px,rgba(0,0,0,.55) 2px 3px)}
.fx--frame{border:1px solid var(--hair);inset:14px}
.fx--vignette{background:radial-gradient(120% 100% at 50% 45%,transparent 45%,rgba(0,0,0,.62) 100%)}
/* poster chrome */
.hud--poster{left:0;top:0;bottom:0;padding:26px 18px;flex-direction:column;justify-content:space-between;align-items:center;gap:0}
.hud--poster .hud__n{font-family:${FONTS.mono};font-size:10px;letter-spacing:.3em;color:var(--a)}
.hud--poster h1{writing-mode:vertical-rl;font-family:${FONTS.serif};font-weight:400;
  font-size:clamp(26px,4.4vw,52px);line-height:1;letter-spacing:-.01em;color:var(--fg)}
.hud--poster ~ .nv{left:20px;bottom:16px}
/* ticker chrome */
.hud--ticker{left:0;right:0;bottom:0;height:34px;align-items:center;overflow:hidden;
  background:color-mix(in srgb, var(--bg) 92%, transparent);
  -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);
  border-top:1px solid var(--hair);font-family:${FONTS.mono};font-size:10px;letter-spacing:.28em;text-transform:uppercase;color:var(--dim)}
.hud--ticker .tk{display:flex;gap:44px;white-space:nowrap;animation:tk 34s linear infinite}
.hud--ticker b{color:var(--fg);font-weight:400}
@keyframes tk{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.hud--ticker ~ .nv{right:20px;top:16px}
.hud--ticker ~ .inst{bottom:48px}
.hud--ticker ~ .hint{bottom:52px}
@media (max-width:640px){.inst{display:none}.hint{bottom:56px;font-size:8.5px}}
/* bar */
.hud--bar{top:0;left:0;right:0;padding:16px 20px;align-items:flex-start;justify-content:space-between;gap:30px}
.hud--bar .hud__l{display:flex;align-items:center;gap:11px}
.hud--bar .dot{width:6px;height:6px;border-radius:50%;background:var(--a);box-shadow:0 0 12px 1px var(--a)}
.hud--bar .n{font-family:${FONTS.mono};font-size:9px;letter-spacing:.2em;color:var(--dim)}
.hud--bar .hud__r p{text-align:right;margin-left:auto}
.hud--bar ~ .nv{left:20px;bottom:16px}
/* corner */
.hud--corner{left:22px;bottom:104px;flex-direction:column;gap:6px;max-width:min(340px,62vw)}
.hud--corner .hud__n{font-family:${FONTS.mono};font-size:9px;letter-spacing:.24em;color:var(--a)}
.hud--corner h1{font-size:19px;letter-spacing:-.02em}
.hud--corner .nv{position:fixed}
.hud--corner ~ .nv{right:20px;bottom:16px}
/* side */
.hud--side{left:0;top:0;bottom:0;padding:18px 12px;align-items:center;justify-content:space-between;flex-direction:column}
.hud--side .side__label{writing-mode:vertical-rl;transform:rotate(180deg);font-family:${FONTS.mono};font-size:9.5px;letter-spacing:.32em;text-transform:uppercase;color:var(--dim)}
.hud--side .side__n{font-family:${FONTS.mono};font-size:9px;letter-spacing:.2em;color:var(--a)}
.hud--foot{right:22px;bottom:52px;flex-direction:column;align-items:flex-end;text-align:right;gap:0;max-width:min(360px,58vw)}
.hud--side ~ .nv{left:44px;bottom:18px}
@media (max-width:640px){
  .hud--corner,.hud--foot{max-width:calc(100% - 44px)}
  .hud--bar .hud__r{display:none}
  .hud p{font-size:11px}
}
`;

function shell2d(e) {
  const n = nav(e);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(e.title)} — Atlas ${String(e.n).padStart(3, '0')}</title>
<meta name="description" content="${esc(e.blurb)}">
<link rel="stylesheet" href="../assets/fonts.css">
<style>${baseCSS(e)}${e.css || ''}</style>
</head>
<body>
<canvas id="c"></canvas>
${(e.look || []).map((f) => `<div class="fx fx--${f}" aria-hidden="true"></div>`).join('')}
${chrome(e, n)}
<div class="hint">
  <s></s><span>${hintFor(e)}</span><s></s>
</div>
<div class="inst" id="inst" aria-hidden="true"></div>
<div class="pause" aria-hidden="true">paused &middot; space to resume</div>
<script>
(() => {
const cv = document.getElementById('c'), ctx = cv.getContext('2d', { alpha: false });
let W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1);
const P = { x: -9e3, y: -9e3, px: -9e3, py: -9e3, down: false, moved: false };
const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgba = (h, al) => { const [r, g, b] = hex(h); return \`rgba(\${r},\${g},\${b},\${al})\`; };
const TAU = Math.PI * 2;
window.addEventListener('resize', () => { size(); if (window.__rs) window.__rs(); });
window.addEventListener('pointermove', (ev) => { P.x = ev.clientX; P.y = ev.clientY; P.moved = true; if (window.__pm) window.__pm(ev); }, { passive: true });
window.addEventListener('pointerdown', (ev) => { P.x = ev.clientX; P.y = ev.clientY; P.down = true; if (window.__pd) window.__pd(ev); }, { passive: true });
window.addEventListener('pointerup', () => { P.down = false; if (window.__pu) window.__pu(); });
function size() {
  W = cv.clientWidth; H = cv.clientHeight;
  cv.width = Math.floor(W * dpr); cv.height = Math.floor(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
size();
${RUNTIME_TEXT}
${e.script}
if (window.__init) window.__init();
window.__rt.paint();
let last = performance.now(), t0 = last;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!window.__rt.isPaused()) {
    const t = (now - t0) / 1000;
    window.__rt.tick(dt);
    draw(t, dt);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
</script>
</body>
</html>
`;
}

function shell3d(e) {
  const n = nav(e);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(e.title)} — Atlas ${String(e.n).padStart(3, '0')}</title>
<meta name="description" content="${esc(e.blurb)}">
<link rel="stylesheet" href="../assets/fonts.css">
<style>${baseCSS(e)}${e.css || ''}</style>
</head>
<body>
<canvas id="c"></canvas>
${(e.look || []).map((f) => `<div class="fx fx--${f}" aria-hidden="true"></div>`).join('')}
${chrome(e, n)}
<div class="hint">
  <s></s><span>${hintFor(e)}</span><s></s>
</div>
<div class="inst" id="inst" aria-hidden="true"></div>
<div class="pause" aria-hidden="true">paused &middot; space to resume</div>
<script src="../vendor/three.iife.js"></script>
<script>
(() => {
const cv = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 200);
camera.position.set(0, 0, 6);
let W = 0, H = 0;
const P = { x: 0, y: 0, nx: 0, ny: 0, down: false, moved: false };
const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const C = (h) => new THREE.Color(h);
window.addEventListener('resize', () => { size(); if (window.__rs) window.__rs(); });
window.addEventListener('pointermove', (ev) => {
  P.x = ev.clientX; P.y = ev.clientY; P.moved = true;
  P.nx = (ev.clientX / W) * 2 - 1; P.ny = -(ev.clientY / H) * 2 + 1;
  if (window.__pm) window.__pm(ev);
}, { passive: true });
window.addEventListener('pointerdown', () => { P.down = true; if (window.__pd) window.__pd(); }, { passive: true });
window.addEventListener('pointerup', () => { P.down = false; if (window.__pu) window.__pu(); });
function size() {
  W = cv.clientWidth; H = cv.clientHeight;
  renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.updateProjectionMatrix();
}
size();
${RUNTIME_TEXT}
${e.script}
if (window.__init) window.__init();
window.__rt.paint();
let last = performance.now(), t0 = last;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!window.__rt.isPaused()) {
    const t = (now - t0) / 1000;
    window.__rt.tick(dt);
    draw(t, dt);
  }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
</script>
</body>
</html>
`;
}

/* ---------- gallery ---------- */
function indexHTML() {
  const items = ENTRIES.map((e) => ({
    n: e.n,
    slug: e.slug,
    title: e.title,
    blurb: e.blurb,
    tags: e.tags,
    pal: e.pal,
    href: `pages/${String(e.n).padStart(3, '0')}-${e.slug}.html`,
    thumb: `thumbs/${String(e.n).padStart(3, '0')}.jpg`,
    kind: e.kind === '3d' ? '3D' : '2D',
  }));

  const marquee = [0, 1, 2].map((c) => {
    const col = items.filter((_, i) => i % 3 === c);
    const strip = [...col, ...col].map((it) => `<img src="${it.thumb}" alt="" loading="lazy" width="800" height="500">`).join('');
    return `<div class="mq__col" style="animation-duration:${58 + c * 11}s">${strip}</div>`;
  }).join('');

  const cards = items.map((it) => `
      <a class="card" href="${it.href}" data-tags="${it.tags.join(' ')}" data-title="${esc((it.title + ' ' + it.blurb + ' ' + it.tags.join(' ')).toLowerCase())}"
         style="--bg:${it.pal[0]};--fg:${it.pal[1]};--a:${it.pal[2]};--b:${it.pal[3]}">
        <div class="card__art"><img src="${it.thumb}" alt="" loading="lazy" width="800" height="500"><span class="card__kind">${it.kind}</span></div>
        <div class="card__meta">
          <span class="card__n">${String(it.n).padStart(3, '0')}</span>
          <h2>${esc(it.title)}</h2>
          <p>${esc(it.blurb)}</p>
        </div>
      </a>`).join('');

  const tags = [...new Set(items.flatMap((i) => i.tags))].sort();

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Atlas — 100 interfaces</title>
<meta name="description" content="One hundred small interactive pages. Each one its own mechanic, palette and frame.">
<link rel="stylesheet" href="assets/fonts.css">
<style>
:root{
  --paper:#0A0B0C; --ink:#EDEAE3; --dim:rgba(237,234,227,.46); --hair:rgba(237,234,227,.12);
  --ease:cubic-bezier(.22,1,.36,1);
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{background:var(--paper);color:var(--ink);font-family:"Space Grotesk",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
.top{position:relative;padding:clamp(40px,6vw,90px) clamp(20px,4vw,56px) clamp(24px,4vw,44px);overflow:hidden}
.top__grid{position:relative;display:grid;grid-template-columns:1.15fr .85fr;gap:clamp(24px,4vw,60px);align-items:center}
.mq{position:relative;height:clamp(320px,44vh,520px);display:grid;grid-template-columns:repeat(3,1fr);gap:10px;overflow:hidden;
  -webkit-mask-image:linear-gradient(to bottom,transparent,#000 14%,#000 86%,transparent);
  mask-image:linear-gradient(to bottom,transparent,#000 14%,#000 86%,transparent)}
.mq__col{display:flex;flex-direction:column;gap:10px;animation:mq 64s linear infinite;will-change:transform}
.mq__col img{width:100%;height:auto;border-radius:8px;border:1px solid rgba(237,234,227,.10);display:block}
.mq__col:nth-child(2){margin-top:-70px}
.mq__col:nth-child(3){margin-top:-140px}
@keyframes mq{from{transform:translateY(0)}to{transform:translateY(-50%)}}
.top__acts{position:relative;display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-top:28px}
.btn{display:inline-flex;align-items:center;gap:11px;padding:11px 11px 11px 20px;border-radius:999px;border:none;cursor:pointer;
  font-family:"Space Grotesk",sans-serif;font-size:13px;background:#EDEAE3;color:#0A0B0C;
  transition:transform .6s var(--ease),box-shadow .6s var(--ease)}
.btn:hover{transform:translateY(-2px);box-shadow:0 24px 40px -28px rgba(237,234,227,.6)}
.btn .disc{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:rgba(10,11,12,.10);transition:transform .6s var(--ease)}
.btn:hover .disc{transform:translate(2px,-1px) scale(1.05)}
.btn svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.1}
.keys{font-family:"JetBrains Mono",monospace;font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:var(--dim)}
@media (max-width:900px){.top__grid{grid-template-columns:1fr}.mq{display:none}}
.top::before{content:"";position:absolute;inset:-40% -10% auto;height:120%;background:
  radial-gradient(50% 50% at 20% 20%,rgba(240,162,75,.16),transparent 70%),
  radial-gradient(45% 45% at 78% 10%,rgba(99,199,214,.13),transparent 70%);pointer-events:none}
.top h1{position:relative;font-family:"Instrument Serif",Georgia,serif;font-weight:400;font-size:clamp(44px,8.5vw,124px);line-height:.92;letter-spacing:-.03em}
.top h1 em{font-style:italic;color:#F0A24B}
.top p{position:relative;margin-top:20px;max-width:52ch;color:var(--dim);font-size:clamp(13.5px,1.1vw,16px);line-height:1.62}
.stats{position:relative;display:flex;gap:clamp(18px,3vw,44px);margin-top:30px;font-family:"JetBrains Mono",monospace;font-size:9.5px;letter-spacing:.2em;text-transform:uppercase;color:var(--dim)}
.stats b{display:block;font-family:"Space Grotesk",sans-serif;font-size:clamp(20px,2.2vw,30px);letter-spacing:-.01em;color:var(--ink);text-transform:none;margin-top:6px}
.bar{position:sticky;top:0;z-index:9;display:flex;gap:6px;flex-wrap:wrap;align-items:center;
  padding:12px clamp(20px,4vw,56px);background:rgba(10,11,12,.82);
  -webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border-top:1px solid var(--hair);border-bottom:1px solid var(--hair)}
.chip{font-family:"JetBrains Mono",monospace;font-size:9px;letter-spacing:.16em;text-transform:uppercase;
  padding:7px 11px;border:1px solid var(--hair);border-radius:999px;color:var(--dim);cursor:pointer;background:none;
  transition:color .4s var(--ease),border-color .4s var(--ease),background .4s var(--ease)}
.chip:hover{color:var(--ink)}
.chip.on{color:#0A0B0C;background:var(--ink);border-color:var(--ink)}
.search{margin-left:auto;font-family:"JetBrains Mono",monospace;font-size:10px;letter-spacing:.1em;
  background:none;border:1px solid var(--hair);border-radius:999px;color:var(--ink);padding:7px 12px;width:min(210px,40vw);outline:none}
.search:focus{border-color:rgba(237,234,227,.4)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:clamp(12px,1.6vw,20px);padding:clamp(18px,3vw,36px) clamp(20px,4vw,56px) clamp(60px,8vw,110px)}
.card{display:flex;flex-direction:column;border:1px solid var(--hair);border-radius:16px;overflow:hidden;background:#0E1011;
  transition:transform .7s var(--ease),border-color .7s var(--ease),box-shadow .7s var(--ease)}
.card:hover{transform:translateY(-4px);border-color:rgba(237,234,227,.3);box-shadow:0 30px 60px -40px #000}
.card__art{position:relative;aspect-ratio:8/5;background:var(--bg);overflow:hidden}
.card__art img{width:100%;height:100%;object-fit:cover;display:block;filter:saturate(.92);transition:transform 1.1s var(--ease)}
.card:hover .card__art img{transform:scale(1.035)}
.card__kind{position:absolute;top:9px;right:9px;font-family:"JetBrains Mono",monospace;font-size:8px;letter-spacing:.16em;
  padding:3px 6px;border-radius:3px;background:rgba(0,0,0,.55);color:#EDEAE3;border:1px solid rgba(255,255,255,.16)}
.card__meta{padding:14px 16px 18px;display:flex;flex-direction:column;gap:6px;border-top:1px solid var(--hair)}
.card__n{font-family:"JetBrains Mono",monospace;font-size:9px;letter-spacing:.2em;color:var(--a)}
.card__meta h2{font-size:15.5px;font-weight:500;letter-spacing:-.01em}
.card__meta p{font-size:12.5px;line-height:1.5;color:var(--dim)}
.emptypad{padding:60px 56px;color:var(--dim);font-size:14px}
footer{padding:clamp(30px,5vw,60px) clamp(20px,4vw,56px);border-top:1px solid var(--hair);
  display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;
  font-family:"JetBrains Mono",monospace;font-size:9px;letter-spacing:.18em;text-transform:uppercase;color:var(--dim)}
@media (max-width:640px){
  .grid{grid-template-columns:1fr;gap:14px}
  .search{width:100%;margin-left:0;order:-1}
}
</style>
</head>
<body>
<header class="top">
  <div class="top__grid">
    <div>
      <h1>One hundred<br><em>small</em> interfaces.</h1>
      <p>Each page is its own mechanic, its own palette, its own frame. Some are toys, some are
      instruments, some are just a way of looking at a number. None of them is the same page twice.</p>
      <div class="stats">
        <div>pages<b>100</b></div>
        <div>in three.js<b>20</b></div>
        <div>dependencies<b>0</b></div>
      </div>
      <div class="top__acts">
        <button class="btn" id="shuffle">open one at random
          <span class="disc"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 5h3l4 6h3M3 11h3l4-6h3M11 3l2 2-2 2M11 9l2 2-2 2"/></svg></span>
        </button>
        <span class="keys">space pause &middot; r reset &middot; s reseed &middot; h hide &middot; f full &middot; ?seed= replay</span>
      </div>
    </div>
    <div class="mq" aria-hidden="true">${marquee}<div class="mq__fade"></div></div>
  </div>
</header>
<div class="bar" id="bar">
  <button class="chip on" data-tag="all">all</button>
  ${tags.map((t) => `<button class="chip" data-tag="${t}">${t}</button>`).join('')}
  <input class="search" id="q" type="search" placeholder="search 100 pages" aria-label="search">
</div>
<main class="grid" id="grid">${cards}</main>
<div class="emptypad" id="empty" hidden>nothing matches that. try another word.</div>
<footer>
  <span>space pause &middot; r reset &middot; s reseed &middot; h hide chrome &middot; f fullscreen &middot; [ ] navigate &middot; ?seed= replays a page</span>
  <span>atlas &mdash; 100 interfaces &middot; rendered by chromium</span>
</footer>
<script>
(() => {
  const cards = [...document.querySelectorAll('.card')];
  const chips = [...document.querySelectorAll('.chip')];
  const q = document.getElementById('q');
  const empty = document.getElementById('empty');
  let tag = 'all', term = '';
  const apply = () => {
    let shown = 0;
    for (const c of cards) {
      const okTag = tag === 'all' || c.dataset.tags.split(' ').includes(tag);
      const okTerm = !term || c.dataset.title.includes(term);
      const on = okTag && okTerm;
      c.hidden = !on;
      if (on) shown++;
    }
    empty.hidden = shown > 0;
  };
  chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((x) => x.classList.toggle('on', x === c));
    tag = c.dataset.tag; apply();
  }));
  q.addEventListener('input', () => { term = q.value.trim().toLowerCase(); apply(); });
  const shuffle = document.getElementById('shuffle');
  if (shuffle) shuffle.addEventListener('click', () => {
    const pool = cards.filter((c) => !c.hidden);
    const pick = pool[Math.floor(Math.random() * pool.length)] || cards[0];
    location.href = pick.getAttribute('href');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
    if (e.key === 'Escape') { q.value = ''; term = ''; apply(); q.blur(); }
  });
})();
</script>
</body>
</html>
`;
}

/* ---------- build ---------- */
await rm(P('pages'), { recursive: true, force: true });
await mkdir(P('pages'), { recursive: true });
await mkdir(P('thumbs'), { recursive: true });

const seen = new Set();
for (const e of ENTRIES) {
  if (seen.has(e.n)) throw new Error(`duplicate number ${e.n}`);
  seen.add(e.n);
  if (!e.pal || e.pal.length !== 4) throw new Error(`bad palette on ${e.n}`);
  const file = P('pages', `${String(e.n).padStart(3, '0')}-${e.slug}.html`);
  await writeFile(file, e.kind === '3d' ? shell3d(e) : shell2d(e));
}
await writeFile(P('index.html'), indexHTML());
await writeFile(P('atlas.json'), JSON.stringify(ENTRIES.map(({ n, slug, title, blurb, tags, pal, kind, pair, chrome }) => ({ n, slug, title, blurb, tags, pal, kind, pair, chrome })), null, 1));

const missing = [];
for (let i = 1; i <= 100; i++) if (!seen.has(i)) missing.push(i);
console.log(`built ${ENTRIES.length} pages`);
if (missing.length) console.log(`missing numbers: ${missing.join(', ')}`);
