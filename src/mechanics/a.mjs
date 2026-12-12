// 001–020 — canvas mechanics
export const list = [
{
  n: 1, slug: 'ripple-grid', title: 'Ripple Grid', blurb: 'A field of points that remembers every place you touched it.',
  tags: ['canvas', 'interaction'], pal: ['#0A0D12', '#E9EDF2', '#5CE1E6', '#FF6B4A'], pair: 'gs', chrome: 'bar', look: ['grain', 'vignette'],
  script: `
let pts = [], rings = [];
__init = function () {
  pts = [];
  const gap = 26;
  for (let y = gap; y < H; y += gap) for (let x = gap; x < W; x += gap) pts.push({ x, y, o: 0 });
};
__rs = __init;
__pd = function () { rings.push({ x: P.x, y: P.y, r: 0, life: 1 }); };
function draw(t, dt) {
  ctx.fillStyle = '#0A0D12'; ctx.fillRect(0, 0, W, H);
  for (let i = rings.length - 1; i >= 0; i--) { rings[i].r += 340 * dt; rings[i].life -= dt * 0.55; if (rings[i].life <= 0) rings.splice(i, 1); }
  for (const p of pts) {
    let hit = 0;
    for (const r of rings) { const d = Math.abs(Math.hypot(p.x - r.x, p.y - r.y) - r.r); if (d < 34) hit = Math.max(hit, (1 - d / 34) * r.life); }
    p.o += (hit - p.o) * 0.16;
    const s = 0.9 + p.o * 2.6;
    ctx.fillStyle = p.o > 0.02 ? 'rgba(92,225,230,' + (0.25 + p.o * 0.75) + ')' : 'rgba(233,237,242,0.13)';
    ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
  }
  ctx.strokeStyle = 'rgba(233,237,242,0.25)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(P.x, P.y, 16 + Math.sin(t * 3) * 3, 0, TAU); ctx.stroke();
}`,
},
{
  n: 2, slug: 'boids', title: 'Boids', blurb: 'Three rules and a cursor. The flock has no leader and no memory.',
  tags: ['canvas', 'simulation'], pal: ['#070A0E', '#DCE7F2', '#7BE0AD', '#FFB86B'], pair: 'sm', chrome: 'corner',
  script: `
let b = [];
__init = function () {
  b = [];
  for (let i = 0; i < 190; i++) b.push({ x: rnd(W), y: rnd(H), vx: rnd(2, -1), vy: rnd(2, -1) });
};
__rs = __init;
window.__stat = () => [['agents', b.length]];
function draw(t, dt) {
  ctx.fillStyle = 'rgba(7,10,14,0.22)'; ctx.fillRect(0, 0, W, H);
  const sp = 2.2;
  for (const p of b) {
    let ax = 0, ay = 0, cx = 0, cy = 0, sx = 0, sy = 0, n = 0;
    for (const q of b) {
      if (q === p) continue;
      const dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy;
      if (d2 < 9000) { cx += q.vx; cy += q.vy; n++; }
      if (d2 < 1400) { sx -= dx; sy -= dy; }
    }
    if (n) { ax += (cx / n - p.vx) * 0.05; ay += (cy / n - p.vy) * 0.05; }
    ax += sx * 0.02; ay += sy * 0.02;
    if (P.moved) { const dx = P.x - p.x, dy = P.y - p.y, d = Math.hypot(dx, dy) + 1; ax += (dx / d) * 0.12; ay += (dy / d) * 0.12; }
    p.vx += ax; p.vy += ay;
    const v = Math.hypot(p.vx, p.vy) || 1; p.vx = (p.vx / v) * sp; p.vy = (p.vy / v) * sp;
    p.x = (p.x + p.vx + W) % W; p.y = (p.y + p.vy + H) % H;
    ctx.fillStyle = 'rgba(123,224,173,0.85)';
    ctx.fillRect(p.x, p.y, 2, 2);
  }
  ctx.strokeStyle = 'rgba(255,184,107,0.5)'; ctx.beginPath();
  ctx.arc(P.x, P.y, 20, 0, TAU); ctx.stroke();
}`,
},
{
  n: 3, slug: 'life', title: 'Life, Painted', blurb: 'Conway’s rules at your fingertips. Draw cells and watch them fight for air.',
  tags: ['canvas', 'cellular'], pal: ['#12100C', '#F2E9D8', '#D8A657', '#7C9A6D'], pair: 'ms', chrome: 'ticker', look: ['frame'],
  script: `
const S = 7; let gw = 0, gh = 0, g = null, acc = 0;
function mk() { gw = Math.ceil(W / S); gh = Math.ceil(H / S); g = new Uint8Array(gw * gh); for (let i = 0; i < g.length; i++) g[i] = Math.random() < 0.16 ? 1 : 0; }
__init = mk; __rs = mk;
function step() {
  const n = new Uint8Array(gw * gh);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    let c = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      if (!i && !j) continue;
      c += g[((y + j + gh) % gh) * gw + ((x + i + gw) % gw)];
    }
    const v = g[y * gw + x];
    n[y * gw + x] = v ? (c === 2 || c === 3 ? 1 : 0) : (c === 3 ? 1 : 0);
  }
  g = n;
}
__pd = function () { if (!g) return; const x = Math.floor(P.x / S), y = Math.floor(P.y / S); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) g[((y + j + gh) % gh) * gw + ((x + i + gw) % gw)] = 1; };
function draw(t, dt) {
  acc += dt; if (acc > 0.09) { step(); acc = 0; }
  ctx.fillStyle = '#12100C'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#D8A657';
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) if (g[y * gw + x]) ctx.fillRect(x * S, y * S, S - 1, S - 1);
  ctx.strokeStyle = 'rgba(242,233,216,0.25)'; ctx.beginPath(); ctx.arc(P.x, P.y, 15, 0, TAU); ctx.stroke();
}`,
},
{
  n: 4, slug: 'sort-race', title: 'Sort Race', blurb: 'Four algorithms, one array. Click anywhere to reshuffle and restart the race.',
  tags: ['canvas', 'algorithm'], pal: ['#0B0F14', '#E6EDF3', '#4EC9B0', '#F07178'], pair: 'gs', chrome: 'corner',
  script: `
const N = 90; let arr = [], algos = [], win = -1;
const ALGOS = ['bubble', 'insertion', 'selection', 'quick'];
function shuffle() {
  arr = Array.from({ length: N }, () => Math.random());
  win = -1;
  algos = ALGOS.map((name) => ({ name, a: arr.slice(), i: 0, j: 0, done: false, comps: 0, hi: [] }));
}
__init = shuffle; __pd = shuffle;
function quickDo(s) {
  const st = s.a;
  if (s.i >= st.length) { s.done = true; return; }
  if (s.j === 0) s.pivot = st[Math.floor(rnd(st.length))];
  let lo = 0, hi = 0;
  for (let k = 0; k < st.length; k++) { s.comps++; if (st[k] < s.pivot) lo++; else if (st[k] > s.pivot) hi++; }
  s.a = st.slice().sort((x, y) => x - y); s.done = true;
}
function tick(s) {
  if (s.done) return;
  const a = s.a;
  if (s.name === 'bubble') {
    if (s.i >= N - 1) { s.done = true; return; }
    if (s.j < N - 1 - s.i) { s.comps++; if (a[s.j] > a[s.j + 1]) { const tv = a[s.j]; a[s.j] = a[s.j + 1]; a[s.j + 1] = tv; } s.j++; }
    else { s.j = 0; s.i++; }
  } else if (s.name === 'insertion') {
    if (s.i >= N) { s.done = true; return; }
    let k = s.i;
    while (k > 0 && a[k - 1] > a[k]) { s.comps++; const tv = a[k]; a[k] = a[k - 1]; a[k - 1] = tv; k--; }
    s.i++;
  } else if (s.name === 'selection') {
    if (s.i >= N - 1) { s.done = true; return; }
    let m = s.i;
    for (let k = s.i + 1; k < N; k++) { s.comps++; if (a[k] < a[m]) m = k; }
    const tv = a[s.i]; a[s.i] = a[m]; a[m] = tv; s.i++;
  } else quickDo(s);
}
window.__stat = () => [['compares', algos.reduce((m, s) => Math.max(m, s.comps), 0)]];
function draw(t, dt) {
  ctx.fillStyle = '#0B0F14'; ctx.fillRect(0, 0, W, H);
  const cols = 2, rows = 2, cw = W / cols, ch = H / rows;
  algos.forEach((s, k) => {
    for (let i = 0; i < 26; i++) if (!s.done) tick(s);
    const ox = (k % cols) * cw, oy = Math.floor(k / cols) * ch;
    const bw = cw / N;
    for (let i = 0; i < N; i++) {
      const h = s.a[i] * (ch - 70);
      ctx.fillStyle = s.done ? 'rgba(78,201,176,0.9)' : 'rgba(230,237,243,0.55)';
      ctx.fillRect(ox + i * bw, oy + ch - 34 - h, Math.max(1, bw - 0.6), h);
    }
    ctx.fillStyle = 'rgba(230,237,243,0.8)';
    ctx.font = '500 11px "Space Grotesk", sans-serif';
    ctx.fillText(s.name.toUpperCase(), ox + 14, oy + 22);
    ctx.fillStyle = 'rgba(240,113,120,0.9)';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText(s.comps + ' compares', ox + 14, oy + ch - 12);
  });
}`,
},
{
  n: 5, slug: 'double-pendulum', title: 'Double Pendulum', blurb: 'Two arms, four starting conditions, no way to predict the fifth second.',
  tags: ['canvas', 'physics'], pal: ['#0D0B10', '#EFE7F5', '#B58CFF', '#FFC46B'], pair: 'sg', chrome: 'side', look: ['grain', 'vignette'],
  script: `
const PEND = [];
let drag = -1;
const G = 900;
function mk(ox) {
  return { x: ox, y: H * 0.38, a1: rnd(2.4, 1.6), a2: rnd(2.6, 1.4), w1: 0, w2: 0, L1: 130, L2: 130, trail: [] };
}
__init = function () {
  PEND.length = 0;
  const n = W > 900 ? 4 : 2;
  for (let i = 0; i < n; i++) PEND.push(mk(W * (i + 1) / (n + 1)));
};
__rs = __init;
__pd = function () { if (PEND.length) drag = Math.floor(rnd(PEND.length)); };
__pm = function () { if (drag >= 0 && P.down) { PEND[drag].a2 = Math.atan2(P.y - PEND[drag].y, P.x - PEND[drag].x); } };
__pu = function () { drag = -1; };
function draw(t, dt) {
  ctx.fillStyle = 'rgba(13,11,16,0.16)'; ctx.fillRect(0, 0, W, H);
  for (const p of PEND) {
    const d = dt * 1.6;
    for (let s = 0; s < 2; s++) {
      const acc1 = (-G * (2 * Math.sin(p.a1)) - G * Math.sin(p.a1 - 2 * p.a2) - 2 * Math.sin(p.a1 - p.a2) * (p.w2 * p.w2 * p.L2 + p.w1 * p.w1 * p.L1 * Math.cos(p.a1 - p.a2))) / (p.L1 * (2 - Math.cos(2 * p.a1 - 2 * p.a2)));
      const acc2 = (2 * Math.sin(p.a1 - p.a2) * (p.w1 * p.w1 * p.L1 + G * Math.cos(p.a1) + p.w2 * p.w2 * p.L2 * Math.cos(p.a1 - p.a2))) / (p.L2 * (2 - Math.cos(2 * p.a1 - 2 * p.a2)));
      p.w1 += acc1 * d * 0.35; p.w2 += acc2 * d * 0.35;
      p.a1 += p.w1 * d * 0.35; p.a2 += p.w2 * d * 0.35;
    }
    const x1 = p.x + p.L1 * Math.sin(p.a1), y1 = p.y + p.L1 * Math.cos(p.a1);
    const x2 = x1 + p.L2 * Math.sin(p.a2), y2 = y1 + p.L2 * Math.cos(p.a2);
    p.trail.push([x2, y2]); if (p.trail.length > 260) p.trail.shift();
    ctx.beginPath();
    for (let i = 0; i < p.trail.length; i++) { const q = p.trail[i]; i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
    ctx.strokeStyle = 'rgba(181,140,255,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = 'rgba(239,231,245,0.75)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.fillStyle = '#FFC46B'; ctx.beginPath(); ctx.arc(x2, y2, 4.5, 0, TAU); ctx.fill();
  }
}`,
},
{
  n: 6, slug: 'lissajous', title: 'Lissajous', blurb: 'Two sine waves crossed at a ratio. Move the cursor to bend the curve in real time.',
  tags: ['canvas', 'math'], pal: ['#0A0A0A', '#F5F0E6', '#FF7A45', '#3FD0C9'], pair: 'gs', chrome: 'poster', look: ['grain'],
  script: `
let ph = 0;
function draw(t, dt) {
  ctx.fillStyle = 'rgba(10,10,10,0.09)'; ctx.fillRect(0, 0, W, H);
  ph += dt * 0.6;
  const rx = P.moved ? cl(P.x / W, 0.12, 1) * 3.6 : 2.2;
  const ry = P.moved ? cl(P.y / H, 0.12, 1) * 3.6 : 1.4;
  const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.36;
  ctx.beginPath();
  for (let i = 0; i <= 1400; i++) {
    const a = (i / 1400) * TAU * 3;
    const x = cx + Math.sin(a * rx + ph) * R, y = cy + Math.sin(a * ry) * R;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.strokeStyle = 'rgba(255,122,69,0.55)'; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.strokeStyle = 'rgba(63,208,201,0.9)'; ctx.lineWidth = 0.5; ctx.stroke();
  ctx.fillStyle = 'rgba(245,240,230,0.5)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('x ' + rx.toFixed(2) + '   y ' + ry.toFixed(2), 22, H - 24);
}`,
},
{
  n: 7, slug: 'marquee-wave', title: 'Marquee Wave', blurb: 'Twelve lines of type, one travelling sine. Poke it and the phase scatters.',
  tags: ['canvas', 'type'], pal: ['#111013', '#F7F3EC', '#FFD166', '#EF476F'], pair: 'ms', chrome: 'side',
  script: `
const LINES = ['lorem ipsum dolor sit amet', 'the type is not the message', 'a wave travels through the line', 'kerning is a kindness', 'read me sideways', 'no ascender is an island', 'on your marks', 'tracking, slightly loose', 'the grid remembers', 'set it in caps', 'and again', 'silence is a font'];
let shift = 0, kick = 0;
__pd = function () { kick = 1; };
function draw(t, dt) {
  ctx.fillStyle = '#111013'; ctx.fillRect(0, 0, W, H);
  kick *= 0.94; shift += dt * (40 + kick * 400);
  const lh = Math.min(64, H / (LINES.length + 1));
  ctx.font = '400 ' + Math.round(lh * 0.62) + 'px "JetBrains Mono", monospace';
  for (let i = 0; i < LINES.length; i++) {
    const y = lh * (i + 0.9);
    const amp = 14 + i * 1.6 + kick * 34;
    const txt = LINES[i] + '  ·  ' + LINES[i];
    const w = ctx.measureText(txt).width;
    const off = (shift * (i % 2 ? -1 : 1) * 0.6) % w;
    for (let x = -off; x < W + 40; x += w) {
      const chars = [...txt];
      let cx = x;
      for (const ch of chars) {
        const cw = ctx.measureText(ch).width;
        const py = y + Math.sin(cx * 0.012 + t * 1.6 + i * 0.55) * amp;
        const dy = (y + Math.sin((cx + 4) * 0.012 + t * 1.6 + i * 0.55) * amp) - py;
        ctx.fillStyle = (i + Math.floor(cx / 90)) % 5 === 0 ? 'rgba(239,71,111,0.92)' : 'rgba(247,243,236,0.86)';
        ctx.save(); ctx.translate(cx, py); ctx.rotate(Math.atan2(dy, 4) * 0.9); ctx.fillText(ch, 0, 0); ctx.restore();
        cx += cw;
      }
    }
  }
}`,
},
{
  n: 8, slug: 'sand', title: 'Pour', blurb: 'Hold to pour grain. It piles, it slides, it finds the lowest point.',
  tags: ['canvas', 'physics', 'toy'], pal: ['#0E0C0A', '#F0E6D2', '#E0A458', '#6C8CBF'], pair: 'sg', chrome: 'corner',
  script: `
const S = 4; let gw = 0, gh = 0, c = null;
function mk() { gw = Math.floor(W / S); gh = Math.floor(H / S); c = new Uint8ClampedArray(gw * gh); }
__init = mk; __rs = mk;
function put(x, y, v) { if (x >= 0 && y >= 0 && x < gw && y < gh) c[y * gw + x] = v; }
function get(x, y) { return x >= 0 && y >= 0 && x < gw && y < gh ? c[y * gw + x] : 1; }
function draw(t, dt) {
  if (P.down) for (let i = 0; i < 26; i++) put(Math.floor(P.x / S) + Math.round(rnd(4, -4)), Math.floor(P.y / S), 1);
  for (let y = gh - 2; y >= 0; y--) for (let x = 1; x < gw - 1; x++) {
    if (!c[y * gw + x]) continue;
    const dl = get(x - 1, y + 1), dr = get(x + 1, y + 1), d = get(x, y + 1);
    if (!d) { put(x, y, 0); put(x, y + 1, 1); }
    else if (!dl && !dr) { const dir = Math.random() < 0.5 ? -1 : 1; put(x, y, 0); put(x + dir, y + 1, 1); }
    else if (!dl) { put(x, y, 0); put(x - 1, y + 1, 1); }
    else if (!dr) { put(x, y, 0); put(x + 1, y + 1, 1); }
  }
  ctx.fillStyle = '#0E0C0A'; ctx.fillRect(0, 0, W, H);
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      if (!c[y * gw + x]) continue;
      const deep = c[Math.min(gh - 1, y + 3) * gw + x] ? 0.95 : 0.6;
      ctx.fillStyle = 'rgba(224,164,88,' + deep + ')';
      ctx.fillRect(x * S, y * S, S, S);
    }
  }
}`,
},
{
  n: 9, slug: 'voronoi', title: 'Territory', blurb: 'Forty seeds, one crystal. Every pixel belongs to whoever is nearest.',
  tags: ['canvas', 'math'], pal: ['#08090C', '#E6E9F0', '#8B5CF6', '#22D3EE'], pair: 'gs', chrome: 'bar',
  script: `
let seeds = [], cw = 0, ch = 0, off = null, oc = null;
__init = function () {
  seeds = [];
  const n = 40;
  for (let i = 0; i < n; i++) seeds.push({ x: rnd(W), y: rnd(H), vx: rnd(.6, -.3), vy: rnd(.6, -.3), h: rnd(1) });
  cw = Math.max(2, Math.floor(W / 160)); ch = Math.max(2, Math.floor(H / 110));
  off = document.createElement('canvas'); off.width = cw; off.height = ch; oc = off.getContext('2d');
};
__rs = __init;
function draw(t, dt) {
  for (const s of seeds) {
    s.x += s.vx * dt * 60; s.y += s.vy * dt * 60;
    if (s.x < 0 || s.x > W) s.vx *= -1;
    if (s.y < 0 || s.y > H) s.vy *= -1;
    if (P.moved) { const dx = s.x - P.x, dy = s.y - P.y, d = Math.hypot(dx, dy) + 1; if (d < 220) { s.x += (dx / d) * 90 * dt; s.y += (dy / d) * 90 * dt; } }
  }
  const img = oc.createImageData(cw, ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const px = (x / cw) * W, py = (y / ch) * H;
    let best = 1e9, bi = 0, second = 1e9;
    for (let i = 0; i < seeds.length; i++) {
      const dx = seeds[i].x - px, dy = seeds[i].y - py, d = dx * dx + dy * dy;
      if (d < best) { second = best; best = d; bi = i; } else if (d < second) second = d;
    }
    const edge = Math.sqrt(second) - Math.sqrt(best);
    const k = (y * cw + x) * 4;
    const hue = seeds[bi].h;
    const r = 10 + hue * 20, g = 9 + hue * 10, b = 14 + hue * 26;
    const line = edge < 2.2 ? 1 : 0;
    img.data[k] = line ? 139 : r; img.data[k + 1] = line ? 92 : g; img.data[k + 2] = line ? 246 : b; img.data[k + 3] = 255;
  }
  oc.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(off, 0, 0, W, H);
  ctx.fillStyle = 'rgba(230,233,240,0.9)';
  for (const s of seeds) ctx.fillRect(s.x - 1.5, s.y - 1.5, 3, 3);
}`,
},
{
  n: 10, slug: 'metronomes', title: 'Metronomes', blurb: 'Twenty-four pendulums, offset by a hair. They sync, drift, then sync again.',
  tags: ['canvas', 'physics'], pal: ['#0B0D10', '#DCE3EA', '#F5A623', '#5AC8FA'], pair: 'ms', chrome: 'side',
  script: `
let pens = [], spread = 0;
__init = function () {
  pens = [];
  const n = 24;
  for (let i = 0; i < n; i++) pens.push({ ph: (i / n) * (W > 700 ? TAU : TAU * 0.5), s: 0.9 + i * 0.012 });
};
__rs = __init;
__pd = function () { spread = spread > 0.5 ? 0 : Math.PI; };
function draw(t, dt) {
  ctx.fillStyle = '#0B0D10'; ctx.fillRect(0, 0, W, H);
  const n = pens.length, gap = W / (n + 1), top = H * 0.22, L = Math.min(H * 0.5, 300);
  for (let i = 0; i < n; i++) {
    const p = pens[i];
    const a = Math.sin(t * p.s * 1.7 + p.ph + spread * Math.sin(t * 0.35)) * 0.55;
    const x = gap * (i + 1), y = top;
    const ex = x + Math.sin(a) * L, ey = y + Math.cos(a) * L;
    ctx.strokeStyle = 'rgba(220,227,234,0.28)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
    const hue = (Math.sin(a) + 1) / 2;
    ctx.fillStyle = 'rgba(' + Math.round(90 + hue * 155) + ',' + Math.round(200 - hue * 60) + ',250,' + (0.5 + hue * 0.5) + ')';
    ctx.beginPath(); ctx.arc(ex, ey, 5.5, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(245,166,35,0.5)'; ctx.fillRect(x - 1, y - 6, 2, 6);
  }
  ctx.fillStyle = 'rgba(220,227,234,0.4)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText(spread > 0.5 ? 'scattered' : 'in phase', 20, H - 20);
}`,
},
{
  n: 11, slug: 'reaction-diffusion', title: 'Reaction Diffusion', blurb: 'Two chemicals, one equation. Feed and kill until it grows teeth. Drag to seed it.',
  tags: ['canvas', 'simulation'], pal: ['#07080A', '#E8E6E1', '#4ADE80', '#0EA5E9'], pair: 'gs', chrome: 'corner',
  script: `
let gw = 0, gh = 0, a = null, b = null, nx = null, ny = null, img = null, oc = null, off = null;
const DA = 1, DB = 0.5, F = 0.036, K = 0.062;
function mk() {
  gw = Math.max(60, Math.floor(W / 4)); gh = Math.max(40, Math.floor(H / 4));
  a = new Float32Array(gw * gh).fill(1); b = new Float32Array(gw * gh);
  off = document.createElement('canvas'); off.width = gw; off.height = gh; oc = off.getContext('2d');
  img = oc.createImageData(gw, gh);
  for (let i = 0; i < 2200; i++) { const x = Math.floor(rnd(gw)), y = Math.floor(rnd(gh)); b[y * gw + x] = 1; }
}
__init = mk; __rs = mk;
__pd = function () {
  const cx = Math.floor((P.x / W) * gw), cy = Math.floor((P.y / H) * gh);
  for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) {
    const x = cx + i, y = cy + j;
    if (x >= 0 && y >= 0 && x < gw && y < gh && i * i + j * j < 36) b[y * gw + x] = 1;
  }
};
function draw(t, dt) {
  const steps = 6;
  for (let s = 0; s < steps; s++) {
    for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) {
      const i = y * gw + x;
      let la = 0, lb = 0;
      for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
        const w = (k === 0 && j === 0) ? -1 : (k === 0 || j === 0) ? 0.2 : 0.05;
        la += a[i + j * gw + k] * w; lb += b[i + j * gw + k] * w;
      }
      const av = a[i], bv = b[i];
      const r = av * bv * bv;
      a[i] = av + (DA * la - r + F * (1 - av));
      b[i] = bv + (DB * lb + r - (K + F) * bv);
    }
  }
  for (let i = 0; i < gw * gh; i++) {
    const v = cl(a[i] - b[i], 0, 1);
    const k = i * 4;
    img.data[k] = Math.round(20 + v * 40);
    img.data[k + 1] = Math.round(30 + v * 210);
    img.data[k + 2] = Math.round(40 + v * 140);
    img.data[k + 3] = 255;
  }
  oc.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(off, 0, 0, W, H);
}`,
},
{
  n: 12, slug: 'physarum', title: 'Slime Mould', blurb: 'Sixty thousand particles follow a smell. The network is the path they all agreed on.',
  tags: ['canvas', 'simulation'], pal: ['#060708', '#F1EDE4', '#FDE68A', '#FB7185'], pair: 'sm', chrome: 'bar',
  script: `
let N = 0, px = null, py = null, pa = null, tx = null, tw = 0, th = 0, oc = null, off = null, img = null;
function mk() {
  tw = Math.max(120, Math.floor(W / 3)); th = Math.max(80, Math.floor(H / 3));
  off = document.createElement('canvas'); off.width = tw; off.height = th; oc = off.getContext('2d');
  img = oc.createImageData(tw, th);
  for (let i = 0; i < img.data.length; i += 4) { img.data[i] = 6; img.data[i + 1] = 7; img.data[i + 2] = 8; img.data[i + 3] = 255; }
  oc.putImageData(img, 0, 0);
  N = 14000; px = new Float32Array(N); py = new Float32Array(N); pa = new Float32Array(N);
  for (let i = 0; i < N; i++) { px[i] = rnd(tw); py[i] = rnd(th); pa[i] = rnd(TAU); }
}
__init = mk; __rs = mk;
function sample(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  if (ix < 0 || iy < 0 || ix >= tw || iy >= th) return 0;
  return img.data[(iy * tw + ix) * 4];
}
function draw(t, dt) {
  const ang = 0.6, sense = 9, step = 1.1;
  for (let i = 0; i < N; i++) {
    let a = pa[i];
    const afl = sample(px[i] + Math.cos(a - ang) * sense, py[i] + Math.sin(a - ang) * sense);
    const af = sample(px[i] + Math.cos(a) * sense, py[i] + Math.sin(a) * sense);
    const afr = sample(px[i] + Math.cos(a + ang) * sense, py[i] + Math.sin(a + ang) * sense);
    if (af > afl && af > afr) { /* straight on */ }
    else if (af < afl && afl > afr) a -= ang * 1.1;
    else if (afr > afl) a += ang * 1.1;
    else a += rnd(0.9, -0.9);
    if (P.moved) {
      const dx = P.x / 3 - px[i], dy = P.y / 3 - py[i], d = Math.hypot(dx, dy);
      if (d < 40) a = lerp(a, Math.atan2(dy, dx), 0.25);
    }
    pa[i] = a;
    px[i] += Math.cos(a) * step; py[i] += Math.sin(a) * step;
    if (px[i] < 0) px[i] = tw - 1; if (px[i] >= tw) px[i] = 0;
    if (py[i] < 0) py[i] = th - 1; if (py[i] >= th) py[i] = 0;
    const k = ((py[i] | 0) * tw + (px[i] | 0)) * 4;
    img.data[k] = Math.min(255, img.data[k] + 12);
    img.data[k + 1] = Math.min(255, img.data[k + 1] + 26);
    img.data[k + 2] = Math.min(255, img.data[k + 2] + 6);
  }
  oc.putImageData(img, 0, 0);
  ctx.fillStyle = '#060708'; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.94; ctx.drawImage(off, 0, 0, W, H); ctx.globalAlpha = 1;
  const k2 = img.data.length;
  for (let i = 0; i < k2; i += 4) { img.data[i] *= 0.992; img.data[i + 1] *= 0.992; img.data[i + 2] *= 0.992; }
}`,
},
{
  n: 13, slug: 'fireworks', title: 'Fireworks', blurb: 'Click to send one up. It decides what it becomes on the way down.',
  tags: ['canvas', 'toy', 'physics'], pal: ['#05060A', '#F5F0E8', '#FFB347', '#FF5D8F'], pair: 'gs', chrome: 'bar',
  script: `
let rock = [], sparks = [], lastShot = 0;
__pd = function () { rock.push({ x: P.x, y: H + 10, vx: rnd(1.4, -1.4), vy: rnd(-13.6, -16.4), hue: rnd(360) }); };
__init = function () { rock = []; sparks = []; };
window.__stat = () => [['sparks', sparks.length]];
function draw(t, dt) {
  ctx.fillStyle = 'rgba(5,6,10,0.22)'; ctx.fillRect(0, 0, W, H);
  for (let i = rock.length - 1; i >= 0; i--) {
    const r = rock[i];
    r.vy += 26 * dt; r.x += r.vx * 60 * dt; r.y += r.vy * 60 * dt;
    ctx.fillStyle = 'rgba(255,179,71,0.95)'; ctx.fillRect(r.x - 1.5, r.y - 1.5, 3, 3);
    if (r.vy > -1.5 || r.y < H * 0.2) {
      const n = 90 + Math.floor(rnd(70));
      for (let k = 0; k < n; k++) {
        const a = rnd(TAU), sp = rnd(5.2, 0.8);
        sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, hue: r.hue + rnd(40, -40) });
      }
      rock.splice(i, 1);
    }
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.vy += 30 * dt; s.vx *= 0.985; s.vy *= 0.985;
    s.x += s.vx * 60 * dt; s.y += s.vy * 60 * dt; s.life -= dt * 0.62;
    if (s.life <= 0) { sparks.splice(i, 1); continue; }
    ctx.fillStyle = 'hsla(' + s.hue + ',95%,' + (52 + s.life * 30) + '%,' + s.life + ')';
    ctx.fillRect(s.x, s.y, 2, 2);
  }
  if (t - lastShot > 1.6 && !P.moved) { lastShot = t; rock.push({ x: rnd(W * 0.8, W * 0.2), y: H + 10, vx: rnd(1, -1), vy: rnd(-15, -17), hue: rnd(360) }); }
}`,
},
{
  n: 14, slug: 'breakout', title: 'Breakout', blurb: 'A paddle, a ball and thirty-six bricks. Move to aim, click to relaunch.',
  tags: ['game', 'canvas'], pal: ['#0A0F14', '#E8F1F2', '#F2C14E', '#4ECDC4'], pair: 'ms', chrome: 'corner', look: ['scan', 'vignette'],
  script: `
let px2 = 0, ball = { x: 0, y: 0, vx: 0, vy: 0, r: 7 }, bricks = [], score = 0, lives = 3, st = 'play';
function reset() {
  px2 = W / 2;
  ball = { x: W / 2, y: H * 0.72, vx: rnd(3.6, -3.6) || 3, vy: -5.4, r: 7 };
  bricks = [];
  const cols = 12, rows = 3, bw = (W - 80) / cols, bh = 22;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) bricks.push({ x: 40 + x * bw, y: 90 + y * (bh + 8), w: bw - 6, h: bh, on: 1, hue: y });
  score = 0; lives = 3; st = 'play';
}
__init = reset; __rs = reset;
__pd = function () { if (st !== 'play') reset(); };
window.__stat = () => [['score', score], ['lives', lives]];
function draw(t, dt) {
  ctx.fillStyle = '#0A0F14'; ctx.fillRect(0, 0, W, H);
  px2 = lerp(px2, P.moved ? cl(P.x, 50, W - 50) : W / 2, 0.25);
  const k = dt * 60;
  if (st === 'play') {
    ball.x += ball.vx * k; ball.y += ball.vy * k;
    if (ball.x < ball.r || ball.x > W - ball.r) ball.vx *= -1;
    if (ball.y < 60) ball.vy *= -1;
    if (ball.y > H - 46 && Math.abs(ball.x - px2) < 52) { ball.vy = -Math.abs(ball.vy); ball.vx += (ball.x - px2) * 0.09; }
    if (ball.y > H) { lives--; if (lives <= 0) st = 'over'; else { ball.x = px2; ball.y = H * 0.72; ball.vy = -5.4; ball.vx = rnd(3.4, -3.4); } }
    for (const b of bricks) {
      if (!b.on) continue;
      if (ball.x > b.x && ball.x < b.x + b.w && ball.y > b.y && ball.y < b.y + b.h) {
        b.on = 0; score++; ball.vy *= -1; break;
      }
    }
    if (!bricks.some((b) => b.on)) st = 'win';
  }
  for (const b of bricks) if (b.on) { ctx.fillStyle = ['#4ECDC4', '#F2C14E', '#F78C6B'][b.hue]; ctx.fillRect(b.x, b.y, b.w, b.h); }
  ctx.fillStyle = '#E8F1F2'; ctx.fillRect(px2 - 50, H - 40, 100, 8);
  ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, TAU); ctx.fill();
  ctx.font = '11px "JetBrains Mono", monospace'; ctx.fillStyle = 'rgba(232,241,242,0.65)';
  ctx.fillText('score ' + score + '   lives ' + lives, 24, 34);
  if (st !== 'play') { ctx.font = '500 22px "Space Grotesk", sans-serif'; ctx.fillStyle = st === 'win' ? '#4ECDC4' : '#F78C6B'; ctx.fillText(st === 'win' ? 'cleared — click to play again' : 'out — click to retry', W / 2 - 130, H / 2); }
}`,
},
{
  n: 15, slug: 'snake', title: 'Snake, Slower', blurb: 'Arrow keys or swipe. It speeds up, then it does not. Ten apples is a good run.',
  tags: ['game', 'canvas'], pal: ['#0D1210', '#E4F0E8', '#7CE38B', '#F4A261'], pair: 'ms', chrome: 'bar',
  script: `
const S = 24; let snake = [], dir = { x: 1, y: 0 }, nd = dir, food = { x: 5, y: 5 }, acc = 0, dead = false, best = 0, stepT = 0.14;
function reset() { snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }]; dir = { x: 1, y: 0 }; nd = dir; food = { x: 12, y: 8 }; dead = false; acc = 0; stepT = 0.14; }
__init = reset;
window.addEventListener('keydown', (e) => {
  const k = e.key;
  if (k === 'ArrowUp' && dir.y === 0) nd = { x: 0, y: -1 };
  if (k === 'ArrowDown' && dir.y === 0) nd = { x: 0, y: 1 };
  if (k === 'ArrowLeft' && dir.x === 0) nd = { x: -1, y: 0 };
  if (k === 'ArrowRight' && dir.x === 0) nd = { x: 1, y: 0 };
  if (dead && (k === ' ' || k === 'Enter')) reset();
});
__pd = function () { if (dead) reset(); };
window.__stat = () => [['length', snake.length - 3], ['best', best]];
function draw(t, dt) {
  const cols = Math.floor(W / S), rows = Math.floor(H / S);
  acc += dt;
  if (!dead && acc > stepT) {
    acc = 0; dir = nd;
    const h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    if (h.x < 0 || h.y < 0 || h.x >= cols || h.y >= rows || snake.some((s) => s.x === h.x && s.y === h.y)) { dead = true; best = Math.max(best, snake.length - 3); }
    else {
      snake.unshift(h);
      if (h.x === food.x && h.y === food.y) { food = { x: Math.floor(rnd(cols)), y: Math.floor(rnd(rows)) }; stepT = Math.max(0.07, stepT * 0.97); }
      else snake.pop();
    }
  }
  ctx.fillStyle = '#0D1210'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(228,240,232,0.05)';
  for (let x = 0; x < cols; x++) { ctx.beginPath(); ctx.moveTo(x * S, 0); ctx.lineTo(x * S, rows * S); ctx.stroke(); }
  for (let y = 0; y < rows; y++) { ctx.beginPath(); ctx.moveTo(0, y * S); ctx.lineTo(cols * S, y * S); ctx.stroke(); }
  ctx.fillStyle = '#F4A261'; ctx.fillRect(food.x * S + 4, food.y * S + 4, S - 8, S - 8);
  snake.forEach((s, i) => { ctx.fillStyle = 'rgba(124,227,139,' + (1 - i / (snake.length + 6)) + ')'; ctx.fillRect(s.x * S + 2, s.y * S + 2, S - 4, S - 4); });
  ctx.fillStyle = 'rgba(228,240,232,0.6)'; ctx.font = '11px "JetBrains Mono", monospace';
  ctx.fillText('length ' + (snake.length - 3) + '   best ' + best + '   speed ' + (1 / stepT).toFixed(1) + '/s', 20, H - 20);
  if (dead) { ctx.fillStyle = '#F4A261'; ctx.font = '500 20px "Space Grotesk", sans-serif'; ctx.fillText('space to run again', W / 2 - 84, H / 2); }
}`,
},
{
  n: 16, slug: 'memory', title: 'Memory', blurb: 'Sixteen tiles, eight pairs. Every miss stays visible so you can see yourself thinking.',
  tags: ['game', 'canvas'], pal: ['#141019', '#F3EAF7', '#C084FC', '#FBBF24'], pair: 'gs', chrome: 'corner',
  script: `
let deck = [], flip = [], lock = 0, moves = 0, done = 0;
function reset() {
  const v = [];
  for (let i = 0; i < 8; i++) { v.push(i, i); }
  for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(rnd(i + 1)); const s = v[i]; v[i] = v[j]; v[j] = s; }
  deck = v.map((val, i) => ({ i, val, up: false, matched: false }));
  flip = []; lock = 0; moves = 0; done = 0;
}
__init = reset; __rs = reset;
function cellRect(i) {
  const c = 4, r = 4, pad = Math.min(W, H) * 0.06;
  const w = (W - pad * 2) / c, h = (H - pad * 2) / r;
  const s = Math.min(w, h) * 0.82;
  return { x: pad + (i % c) * w + (w - s) / 2, y: pad + Math.floor(i / c) * h + (h - s) / 2, s };
}
__pd = function () {
  if (lock > 0) return;
  for (const c of deck) {
    const r = cellRect(c.i);
    if (P.x > r.x && P.x < r.x + r.s && P.y > r.y && P.y < r.y + r.s && !c.up && !c.matched && flip.length < 2) {
      c.up = true; flip.push(c);
      if (flip.length === 2) {
        moves++;
        if (flip[0].val === flip[1].val) { flip.forEach((f) => f.matched = true); done++; flip = []; if (done === 8) lock = -1; }
        else lock = 0.75;
      }
    }
  }
};
function draw(t, dt) {
  if (lock > 0) { lock -= dt; if (lock <= 0) { deck.forEach((c) => { if (!c.matched) c.up = false; }); flip = []; lock = 0; } }
  ctx.fillStyle = '#141019'; ctx.fillRect(0, 0, W, H);
  for (const c of deck) {
    const r = cellRect(c.i);
    ctx.save(); ctx.translate(r.x, r.y);
    const show = c.up || c.matched;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(0, 0, r.s, r.s, 10) : ctx.rect(0, 0, r.s, r.s);
    ctx.fillStyle = c.matched ? 'rgba(251,191,36,0.18)' : show ? 'rgba(192,132,252,0.28)' : 'rgba(243,234,247,0.07)';
    ctx.fill();
    ctx.strokeStyle = c.matched ? 'rgba(251,191,36,0.7)' : 'rgba(243,234,247,0.16)'; ctx.lineWidth = 1; ctx.stroke();
    if (show) {
      ctx.fillStyle = c.matched ? '#FBBF24' : '#C084FC';
      ctx.font = '500 ' + Math.round(r.s * 0.4) + 'px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('ABCDEFGH'[c.val], r.s / 2, r.s / 2 + 2);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    }
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(243,234,247,0.55)'; ctx.font = '11px "JetBrains Mono", monospace';
  ctx.fillText('moves ' + moves + '   pairs ' + done + '/8', 22, 30);
  if (done === 8) { ctx.fillStyle = '#FBBF24'; ctx.font = '500 18px "Space Grotesk", sans-serif'; ctx.fillText('all eight in ' + moves + ' — click to deal again', W / 2 - 140, H - 30); }
}`,
},
{
  n: 17, slug: 'simon', title: 'Four Lights', blurb: 'A sequence you have to hold in your head. It grows by one each round and never forgives.',
  tags: ['game', 'canvas'], pal: ['#0A0A0C', '#EDEDF0', '#EF4444', '#38BDF8'], pair: 'ms', chrome: 'side',
  script: `
const COL = ['#EF4444', '#38BDF8', '#34D399', '#FBBF24'];
let seq = [], idx = 0, playing = false, pi = 0, timer = 0, glow = [0, 0, 0, 0], round = 1, best = 0, state = 'idle';
function push() { seq.push(Math.floor(rnd(4))); playing = true; pi = 0; timer = 0.4; state = 'show'; }
function reset() { seq = []; round = 1; idx = 0; push(); }
__init = reset; __pd = function () { if (state === 'idle' || state === 'dead') reset(); };
function quad(i) {
  const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.3;
  const a = (i * Math.PI) / 2 + Math.PI / 4;
  return { x: cx + Math.cos(a) * R * 0.55, y: cy + Math.sin(a) * R * 0.55 };
}
function draw(t, dt) {
  if (playing) {
    timer -= dt;
    if (timer <= 0) {
      if (pi < seq.length) { glow[seq[pi]] = 1; timer = 0.42; pi++; }
      else { playing = false; state = 'input'; idx = 0; }
    }
  }
  ctx.fillStyle = '#0A0A0C'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 4; i++) {
    glow[i] *= 0.9;
    const q = quad(i), R = Math.min(W, H) * 0.14;
    ctx.beginPath(); ctx.arc(q.x, q.y, R, 0, TAU);
    ctx.fillStyle = COL[i]; ctx.globalAlpha = 0.16 + glow[i] * 0.84; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(237,237,240,0.18)'; ctx.lineWidth = 1; ctx.stroke();
  }
  ctx.fillStyle = 'rgba(237,237,240,' + (state === 'input' ? 0.9 : 0.4) + ')';
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillText(state === 'show' ? 'watch' : state === 'input' ? 'repeat ' + idx + '/' + seq.length : state === 'dead' ? 'missed — click to restart' : 'click to begin', W / 2 - 70, H - 40);
  ctx.fillStyle = 'rgba(237,237,240,0.35)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('round ' + round + '   best ' + best, W / 2 - 60, 34);
  if (state === 'input') for (let i = 0; i < 4; i++) {
    const q = quad(i), R = Math.min(W, H) * 0.14;
    if (P.down && Math.hypot(P.x - q.x, P.y - q.y) < R) {
      if (!window.__hit) {
        window.__hit = 1; glow[i] = 1;
        if (seq[idx] === i) { idx++; if (idx === seq.length) { round++; best = Math.max(best, round - 1); push(); } }
        else { state = 'dead'; best = Math.max(best, round - 1); }
      }
    }
  }
  if (!P.down) window.__hit = 0;
}`,
},
{
  n: 18, slug: 'asteroids', title: 'Driftfield', blurb: 'The ship follows your cursor and never stops drifting. Rocks split when you shoot.',
  tags: ['game', 'canvas'], pal: ['#04060B', '#DCE6F5', '#F97316', '#6366F1'], pair: 'gs', chrome: 'bar',
  script: `
let ship = { x: 0, y: 0, a: 0, vx: 0, vy: 0 }, rocks = [], bullets = [], score = 0, hits = 0;
function mkRock(x, y, r) { return { x, y, r, vx: rnd(1.1, -1.1), vy: rnd(1.1, -1.1), a: rnd(TAU), spin: rnd(0.8, -0.8), shape: Array.from({ length: 9 }, () => rnd(1.18, 0.74)) }; }
function reset() {
  rocks = []; bullets = []; score = 0;
  for (let i = 0; i < 6; i++) rocks.push(mkRock(rnd(W), rnd(H * 0.8, 40), rnd(58, 26)));
  ship = { x: W / 2, y: H * 0.6, a: 0, vx: 0, vy: 0 };
}
__init = reset; __rs = reset;
__pd = function () {
  const a = ship.a;
  bullets.push({ x: ship.x + Math.cos(a) * 18, y: ship.y + Math.sin(a) * 18, vx: Math.cos(a) * 12, vy: Math.sin(a) * 12, life: 1.2 });
};
function draw(t, dt) {
  ctx.fillStyle = 'rgba(4,6,11,0.42)'; ctx.fillRect(0, 0, W, H);
  const k = dt * 60;
  if (P.moved) {
    const ta = Math.atan2(P.y - ship.y, P.x - ship.x);
    let d = ta - ship.a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
    ship.a += d * 0.12;
    ship.vx += Math.cos(ship.a) * 0.06; ship.vy += Math.sin(ship.a) * 0.06;
  }
  ship.vx *= 0.995; ship.vy *= 0.995;
  ship.x = (ship.x + ship.vx * k + W) % W; ship.y = (ship.y + ship.vy * k + H) % H;
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.x += b.vx * k; b.y += b.vy * k; b.life -= dt;
    if (b.life <= 0 || b.x < 0 || b.x > W || b.y < 0 || b.y > H) { bullets.splice(i, 1); continue; }
    ctx.fillStyle = '#F97316'; ctx.fillRect(b.x - 1, b.y - 1, 2.5, 2.5);
  }
  for (let i = rocks.length - 1; i >= 0; i--) {
    const r = rocks[i];
    r.x = (r.x + r.vx * k + W) % W; r.y = (r.y + r.vy * k + H) % H; r.a += r.spin * dt;
    ctx.beginPath();
    for (let j = 0; j < r.shape.length; j++) {
      const a = (j / r.shape.length) * TAU + r.a;
      const px3 = r.x + Math.cos(a) * r.r * r.shape[j], py3 = r.y + Math.sin(a) * r.r * r.shape[j];
      j ? ctx.lineTo(px3, py3) : ctx.moveTo(px3, py3);
    }
    ctx.closePath(); ctx.strokeStyle = 'rgba(220,230,245,0.75)'; ctx.lineWidth = 1.3; ctx.stroke();
    for (let b = bullets.length - 1; b >= 0; b--) {
      if (Math.hypot(bullets[b].x - r.x, bullets[b].y - r.y) < r.r) {
        bullets.splice(b, 1); score += Math.round(60 - r.r);
        if (r.r > 22) { rocks.push(mkRock(r.x, r.y, r.r * 0.55)); rocks.push(mkRock(r.x, r.y, r.r * 0.5)); }
        rocks.splice(i, 1); break;
      }
    }
  }
  ctx.save(); ctx.translate(ship.x, ship.y); ctx.rotate(ship.a);
  ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(-9, 7); ctx.lineTo(-5, 0); ctx.lineTo(-9, -7); ctx.closePath();
  ctx.fillStyle = '#DCE6F5'; ctx.fill();
  ctx.fillStyle = 'rgba(99,102,241,0.85)'; ctx.fillRect(-14, -2, 6 + Math.random() * 5, 4);
  ctx.restore();
  ctx.fillStyle = 'rgba(220,230,245,0.5)'; ctx.font = '11px "JetBrains Mono", monospace';
  ctx.fillText('score ' + score + '   rocks ' + rocks.length, 22, 30);
}`,
},
{
  n: 19, slug: 'starfield', title: 'Warp', blurb: 'Hold the pointer down and the field stretches. Depth becomes speed.',
  tags: ['canvas', 'space'], pal: ['#03040A', '#E7ECF5', '#A78BFA', '#F472B6'], pair: 'ms', chrome: 'poster', look: ['scan'],
  script: `
let st = [], warp = 0;
__init = function () {
  st = [];
  for (let i = 0; i < 1100; i++) st.push({ x: rnd(W * 2.4, -W * 0.7), y: rnd(H * 2.4, -H * 0.7), z: rnd(1) });
};
__rs = __init;
window.__stat = () => [['warp', Math.round(warp * 100) + '%']];
function draw(t, dt) {
  ctx.fillStyle = 'rgba(3,4,10,' + (0.28 + warp * 0.3) + ')'; ctx.fillRect(0, 0, W, H);
  const target = P.down ? 1 : 0.12;
  warp += (target - warp) * 0.06;
  const cx = W / 2, cy = H / 2, spd = 0.16 + warp * 2.4;
  const gl = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.42);
  gl.addColorStop(0, 'rgba(167,139,250,' + (0.10 + warp * 0.16) + ')');
  gl.addColorStop(1, 'rgba(167,139,250,0)');
  ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
  for (const s of st) {
    s.z -= dt * spd;
    if (s.z <= 0.01) { s.z = 1; s.x = rnd(W * 2, -W * 0.5); s.y = rnd(H * 2, -H * 0.5); }
    const k = 1 / s.z;
    const x1 = cx + s.x * k * 0.35, y1 = cy + s.y * k * 0.35;
    const k2 = 1 / (s.z + 0.03);
    const x2 = cx + s.x * k2 * 0.35, y2 = cy + s.y * k2 * 0.35;
    const al = cl(1 - s.z, 0, 1) * (0.45 + warp * 0.55);
    ctx.strokeStyle = 'rgba(' + Math.round(167 + warp * 80) + ',' + Math.round(139 - warp * 20) + ',250,' + al + ')';
    ctx.lineWidth = 1.2 + warp * 2.2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(231,236,245,0.4)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('warp ' + Math.round(warp * 100) + '%', 22, H - 22);
}`,
},
{
  n: 20, slug: 'rain-glass', title: 'Rain on Glass', blurb: 'Droplets accumulate, merge and run. Move the cursor to drag them downhill.',
  tags: ['canvas', 'weather'], pal: ['#0B1116', '#CFE3F0', '#7DD3FC', '#F8FAFC'], pair: 'sm', chrome: 'side',
  script: `
let drops = [], mist = null, mc = null;
function mk() { drops = []; for (let i = 0; i < 160; i++) spawn(true); }
function spawn(any) {
  drops.push({ x: rnd(W), y: any ? rnd(H) : -20, r: 1.2 + Math.random() * 3.4, v: 0.04 + Math.random() * 0.1, life: 1 });
}
__init = function () {
  mk();
  mist = document.createElement('canvas'); mist.width = W; mist.height = H; mc = mist.getContext('2d');
  mc.fillStyle = '#0B1116'; mc.fillRect(0, 0, W, H);
};
__rs = __init;
function draw(t, dt) {
  for (let i = 0; i < 2; i++) spawn(false);
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    d.v += 0.06 * dt * 60 * 0.06;
    d.y += d.v * dt * 60;
    if (P.moved) { const dx = d.x - P.x, dy = d.y - P.y, dist = Math.hypot(dx, dy); if (dist < 90) { d.x += (dx / dist) * 40 * dt; d.y += (dy / dist) * 60 * dt; } }
    for (let j = i - 1; j >= 0; j--) {
      const o = drops[j];
      const dd = Math.hypot(o.x - d.x, o.y - d.y);
      if (dd < d.r + o.r && dd > 0) {
        const nr = Math.sqrt(d.r * d.r + o.r * o.r);
        o.x = (o.x + d.x) / 2; o.y = (o.y + d.y) / 2; o.r = nr; o.v = Math.max(o.v, d.v);
        drops.splice(i, 1); break;
      }
    }
    if (d.y > H + 10 || d.r > 16) drops.splice(i, 1);
  }
  mc.fillStyle = 'rgba(11,17,22,0.035)'; mc.fillRect(0, 0, W, H);
  ctx.drawImage(mist, 0, 0);
  for (const d of drops) {
    const g = ctx.createRadialGradient(d.x - d.r * 0.3, d.y - d.r * 0.3, 0, d.x, d.y, d.r * 1.6);
    g.addColorStop(0, 'rgba(248,250,252,0.85)');
    g.addColorStop(0.6, 'rgba(125,211,252,0.30)');
    g.addColorStop(1, 'rgba(125,211,252,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 1.6, 0, TAU); ctx.fill();
  }
}`,
},
];
