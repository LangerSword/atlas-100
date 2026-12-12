// 021–040 — instruments, tools, puzzles
export const list = [
{
  n: 21, slug: 'drawn-wave', title: 'Scope, Drawn', blurb: 'Press and drag to write a waveform into the buffer. The beam reads it back.',
  tags: ['canvas', 'instrument'], pal: ['#061012', '#CFE9F0', '#4FD1C5', '#FFB86B'], pair: 'ms', chrome: 'bar',
  script: `
const NB = 540; let buf = new Float32Array(NB), pen = -1, hold = 0;
function box() { return { x: 44, y: 58, w: W - 84, h: H - 150 }; }
__init = function () { buf = new Float32Array(NB); pen = -1; hold = 0; }; __pd = function () { pen = -1; };
__pu = function () { pen = -1; };
__pm = function () {
  if (!P.down) return; const g = box(); const i = Math.round(cl((P.x - g.x) / g.w, 0, 1) * (NB - 1));
  const v = cl((g.y + g.h / 2 - P.y) / (g.h * 0.44), -1, 1); if (pen < 0) pen = i;
  const a = Math.min(pen, i), b = Math.max(pen, i); for (let k = a; k <= b; k++) buf[k] = v; pen = i; hold = 2.6;
};
function val(i, tt) {
  const ph = i / NB;
  const idle = Math.sin(ph * TAU * 2 + tt * 1.2) * 0.2 + Math.sin(ph * TAU * 5 - tt * 0.63) * 0.11 + Math.sin(ph * TAU * 11 + tt * 1.7) * 0.04;
  return cl(idle + buf[i], -1.05, 1.05);
}
function draw(t, dt) {
  const g = box(); hold -= dt; if (hold <= 0) for (let i = 0; i < NB; i++) buf[i] *= 0.984;
  ctx.fillStyle = 'rgba(6,16,18,0.30)'; ctx.fillRect(0, 0, W, H);
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(207,233,240,0.07)'; ctx.beginPath();
  for (let i = 0; i <= 10; i++) { const x = g.x + (g.w * i) / 10; ctx.moveTo(x, g.y); ctx.lineTo(x, g.y + g.h); }
  for (let j = 0; j <= 6; j++) { const y = g.y + (g.h * j) / 6; ctx.moveTo(g.x, y); ctx.lineTo(g.x + g.w, y); }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(207,233,240,0.15)'; ctx.beginPath(); ctx.moveTo(g.x, g.y + g.h / 2); ctx.lineTo(g.x + g.w, g.y + g.h / 2); ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i < NB; i++) {
    const x = g.x + (i / (NB - 1)) * g.w, y = g.y + g.h / 2 - val(i, t) * g.h * 0.44;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.strokeStyle = 'rgba(79,209,197,0.7)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(226,248,244,0.9)'; ctx.lineWidth = 0.8; ctx.stroke();
  const bi = Math.floor(((t * 0.26) % 1) * NB);
  const bxp = g.x + (bi / (NB - 1)) * g.w, byp = g.y + g.h / 2 - val(bi, t) * g.h * 0.44;
  ctx.strokeStyle = 'rgba(255,184,107,0.3)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(bxp, g.y); ctx.lineTo(bxp, g.y + g.h); ctx.stroke();
  ctx.fillStyle = '#FFB86B'; ctx.beginPath(); ctx.arc(bxp, byp, 3.5, 0, TAU); ctx.fill();
  if (P.moved && !P.down) {
    const i = Math.round(cl((P.x - g.x) / g.w, 0, 1) * (NB - 1)); const y = g.y + g.h / 2 - val(i, t) * g.h * 0.44;
    ctx.strokeStyle = 'rgba(207,233,240,0.28)'; ctx.beginPath(); ctx.moveTo(g.x, y); ctx.lineTo(g.x + g.w, y); ctx.stroke();
  }
  let pk = 0, used = 0;
  for (let i = 0; i < NB; i++) { const a = Math.abs(buf[i]); if (a > pk) pk = a; if (a > 0.02) used++; }
  ctx.fillStyle = 'rgba(207,233,240,0.45)'; ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
  ctx.fillText('CH 1   ' + Math.round((used / NB) * 100) + '% written   peak ' + pk.toFixed(2), W - 28, H - 22);
  ctx.textAlign = 'left';
}`,
},
{
  n: 22, slug: 'piano-roll', title: 'Piano Roll', blurb: 'Click cells to place notes. The playhead runs the loop and lights whatever it crosses.',
  tags: ['canvas', 'music'], pal: ['#0E0B13', '#F4EDE4', '#FF7A59', '#8BD3DD'], pair: 'gs', chrome: 'bar',
  script: `
const STEPS = 16, ROWS = 10, NAMES = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5'];
const LOW = [255, 122, 89], HIGH = [139, 211, 221];
let grid = new Uint8Array(STEPS * ROWS), glow = new Float32Array(STEPS * ROWS), pos = 0, col = -1, paint = 1, bpm = 104;
function rowMix(k) {
  return 'rgb(' + Math.round(lerp(LOW[0], HIGH[0], k)) + ',' + Math.round(lerp(LOW[1], HIGH[1], k)) + ',' + Math.round(lerp(LOW[2], HIGH[2], k)) + ')';
}
const SEED = [[0, 0], [3, 1], [6, 2], [8, 4], [10, 5], [12, 3], [14, 2], [2, 6], [7, 7], [11, 8], [15, 9], [4, 3], [9, 1]];
__init = function () {
  grid = new Uint8Array(STEPS * ROWS); glow = new Float32Array(STEPS * ROWS);
  SEED.forEach(function (c) { grid[c[1] * STEPS + c[0]] = 1; }); pos = 0; col = -1;
};
function geom() { return { x: 66, y: 80, w: W - 100, h: H - 164 }; }
function pickCell() {
  const g = geom(), cw = g.w / STEPS, ch = g.h / ROWS;
  const c = Math.floor((P.x - g.x) / cw), r = ROWS - 1 - Math.floor((P.y - g.y) / ch);
  return c >= 0 && c < STEPS && r >= 0 && r < ROWS ? { c: c, r: r } : null;
}
__pd = function () { const k = pickCell(); if (k) { paint = grid[k.r * STEPS + k.c] ? 0 : 1; grid[k.r * STEPS + k.c] = paint; } };
__pm = function () { if (!P.down) return; const k = pickCell(); if (k) grid[k.r * STEPS + k.c] = paint; };
function draw(t, dt) {
  const g = geom(), cw = g.w / STEPS, ch = g.h / ROWS; pos += (dt * bpm * 4) / 60; if (pos >= STEPS) pos -= STEPS;
  const nc = Math.floor(pos);
  if (nc !== col) { col = nc; for (let r = 0; r < ROWS; r++) if (grid[r * STEPS + col]) glow[r * STEPS + col] = 1; }
  for (let i = 0; i < glow.length; i++) glow[i] *= Math.exp(-dt * 7);
  ctx.fillStyle = '#0E0B13'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,122,89,0.055)'; ctx.fillRect(g.x + pos * cw, g.y, cw, g.h);
  ctx.strokeStyle = 'rgba(244,237,228,0.08)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let c = 0; c <= STEPS; c++) { ctx.moveTo(g.x + c * cw, g.y); ctx.lineTo(g.x + c * cw, g.y + g.h); }
  for (let r = 0; r <= ROWS; r++) { ctx.moveTo(g.x, g.y + r * ch); ctx.lineTo(g.x + g.w, g.y + r * ch); }
  ctx.stroke(); ctx.strokeStyle = 'rgba(244,237,228,0.2)'; ctx.beginPath();
  for (let c = 0; c <= STEPS; c += 4) { ctx.moveTo(g.x + c * cw, g.y); ctx.lineTo(g.x + c * cw, g.y + g.h); }
  ctx.stroke();
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < STEPS; c++) {
    const i = r * STEPS + c, litV = glow[i]; if (!grid[i]) continue; const col2 = rowMix(r / (ROWS - 1));
    ctx.fillStyle = col2; ctx.globalAlpha = 0.42 + litV * 0.58;
    ctx.beginPath(); ctx.roundRect(g.x + c * cw + 3, g.y + (ROWS - 1 - r) * ch + 3, cw - 6, ch - 6, 4); ctx.fill();
    ctx.globalAlpha = 1;
    if (litV > 0.05) {
      ctx.strokeStyle = col2; ctx.globalAlpha = litV * 0.6; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(g.x + c * cw + cw / 2, g.y + (ROWS - 1 - r) * ch + ch / 2, 12 + litV * 10, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  ctx.font = '9px "JetBrains Mono", monospace';
  for (let r = 0; r < ROWS; r++) {
    const y = g.y + (ROWS - 1 - r) * ch + ch / 2 + 3;
    ctx.fillStyle = r % 2 ? 'rgba(244,237,228,0.32)' : 'rgba(244,237,228,0.55)';
    ctx.fillRect(46, g.y + (ROWS - 1 - r) * ch + ch / 2 - 4, 12, 8); ctx.fillText(NAMES[r], 8, y);
  }
  ctx.fillStyle = 'rgba(244,237,228,0.5)'; ctx.font = '10px "JetBrains Mono", monospace';
  for (let c = 0; c < STEPS; c += 4) ctx.fillText(String(c / 4 + 1), g.x + c * cw + 2, g.y - 8);
  ctx.strokeStyle = '#F4EDE4'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(g.x + pos * cw, g.y - 2); ctx.lineTo(g.x + pos * cw, g.y + g.h); ctx.stroke();
  ctx.fillStyle = 'rgba(244,237,228,0.5)'; ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
  ctx.fillText(bpm + ' bpm   ·   4 bars   ·   click to place', W - 24, H - 24); ctx.textAlign = 'left';
}`,
},
{
  n: 23, slug: 'bezier-studio', title: 'Bezier Studio', blurb: 'Four points, one curve. Drag any of them and watch the construction follow.',
  tags: ['canvas', 'tool'], pal: ['#F2F1EC', '#1B1A18', '#C8452F', '#8A877D'], pair: 'sg', chrome: 'corner',
  script: `
let pts = [], dragI = -1, u = 0;
function layout() {
  const x0 = 64, y0 = 96, w = W - 128, h = H - 200;
  pts = [
    { x: x0 + w * 0.1, y: y0 + h * 0.74 },
    { x: x0 + w * 0.33, y: y0 + h * 0.02 },
    { x: x0 + w * 0.6, y: y0 + h * 1.0 },
    { x: x0 + w * 0.9, y: y0 + h * 0.24 }
  ];
}
__init = layout; __rs = layout;
function bez(a, b, c, d, s) {
  const m = 1 - s; return m * m * m * a + 3 * m * m * s * b + 3 * m * s * s * c + s * s * s * d;
}
__pd = function () {
  dragI = -1; let best = 22;
  pts.forEach(function (p, i) { const d = Math.hypot(p.x - P.x, p.y - P.y); if (d < best) { best = d; dragI = i; } });
};
__pm = function () { if (dragI >= 0 && P.down) { pts[dragI].x = cl(P.x, 26, W - 26); pts[dragI].y = cl(P.y, 90, H - 52); } };
__pu = function () { dragI = -1; };
function draw(t, dt) {
  ctx.fillStyle = '#F2F1EC'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(27,26,24,0.14)';
  for (let y = 92; y < H - 44; y += 26) for (let x = 40; x < W - 26; x += 26) ctx.fillRect(x, y, 1.5, 1.5);
  u = (t * 0.3) % 1; const p0 = pts[0], p1 = pts[1], p2 = pts[2], p3 = pts[3];
  ctx.setLineDash([3, 5]); ctx.strokeStyle = 'rgba(27,26,24,0.3)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.moveTo(p3.x, p3.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
  ctx.setLineDash([]); ctx.beginPath();
  for (let i = 0; i <= 180; i++) {
    const s = i / 180, x = bez(p0.x, p1.x, p2.x, p3.x, s), y = bez(p0.y, p1.y, p2.y, p3.y, s);
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.strokeStyle = '#1B1A18'; ctx.lineWidth = 1.8; ctx.stroke();
  const ax = lerp(p0.x, p1.x, u), ay = lerp(p0.y, p1.y, u); const bx = lerp(p1.x, p2.x, u), by = lerp(p1.y, p2.y, u);
  const cx = lerp(p2.x, p3.x, u), cy = lerp(p2.y, p3.y, u); const dx = lerp(ax, bx, u), dy = lerp(ay, by, u);
  const ex = lerp(bx, cx, u), ey = lerp(by, cy, u); const fx = lerp(dx, ex, u), fy = lerp(dy, ey, u);
  ctx.strokeStyle = 'rgba(200,69,47,0.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(ex, ey); ctx.stroke(); ctx.fillStyle = 'rgba(200,69,47,0.85)';
  [[ax, ay], [bx, by], [cx, cy], [dx, dy], [ex, ey]].forEach(function (q) { ctx.beginPath(); ctx.arc(q[0], q[1], 2.2, 0, TAU); ctx.fill(); });
  ctx.fillStyle = '#F2F1EC'; ctx.lineWidth = 1.4;
  pts.forEach(function (p, i) {
    const anchor = i === 0 || i === 3; ctx.strokeStyle = anchor ? '#1B1A18' : '#C8452F';
    if (anchor) { ctx.beginPath(); ctx.rect(p.x - 5, p.y - 5, 10, 10); ctx.fill(); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, 4.6, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = 'rgba(27,26,24,0.6)'; ctx.font = '9px "JetBrains Mono", monospace';
    ctx.fillText('P' + i + '  ' + Math.round(p.x) + ',' + Math.round(p.y), p.x + 10, p.y - 9);
    ctx.fillStyle = '#F2F1EC';
  });
  ctx.fillStyle = '#C8452F'; ctx.beginPath(); ctx.arc(fx, fy, 4, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1B1A18'; ctx.font = 'italic 30px "Instrument Serif", Georgia, serif';
  ctx.fillText('t ' + u.toFixed(2), 40, 82);
  ctx.fillStyle = 'rgba(27,26,24,0.5)'; ctx.font = '9.5px "JetBrains Mono", monospace';
  ctx.fillText('cubic · de casteljau · drag any point', W - 262, 74);
}`,
},
{
  n: 24, slug: 'easing-lab', title: 'Easing Lab', blurb: 'Seven cubic-bezier timings, one travelling dot. Pick a curve and watch the pace.',
  tags: ['canvas', 'motion'], pal: ['#0C1418', '#E7F2EE', '#A3E635', '#F472B6'], pair: 'ms', chrome: 'side',
  script: `
const CURVES = [
  ['linear', 0, 0, 1, 1], ['sine', 0.37, 0, 0.63, 1], ['quad', 0.45, 0, 0.55, 1],
  ['cubic', 0.65, 0, 0.35, 1], ['expo', 0.87, 0, 0.13, 1], ['circ', 0.85, 0, 0.15, 1], ['back', 0.34, 1.56, 0.64, 1]
]; let sel = 4, ph = 0, hold = 0, trail = [];
function ease(p, x) {
  let lo = 0, hi = 1, u = x;
  for (let i = 0; i < 14; i++) {
    const v = 3 * p[0] * (1 - u) * (1 - u) * u + 3 * p[2] * (1 - u) * u * u + u * u * u;
    if (v < x) lo = u; else hi = u; u = (lo + hi) * 0.5;
  }
  return 3 * p[1] * (1 - u) * (1 - u) * u + 3 * p[3] * (1 - u) * u * u + u * u * u;
}
function box() { return { x: 46, y: 96, w: W - 300, h: H - 214 }; }
function rows() { return { x: W - 238, y: 96, w: 202, h: 44 }; }
__pd = function () {
  const r = rows(); const k = Math.floor((P.y - r.y) / r.h);
  if (P.x > r.x && k >= 0 && k < CURVES.length) { sel = k; hold = 0; ph = 0; trail = []; }
  else { ph = 0; hold = 0; trail = []; }
};
function draw(t, dt) {
  const g = box(), c = CURVES[sel];
  if (hold > 0) { hold -= dt; if (hold <= 0) { ph = 0; trail = []; } }
  else { ph += dt / 1.5; if (ph >= 1) { ph = 1; hold = 0.55; } }
  const curve = [c[1], c[2], c[3], c[4]]; const p = ease(curve, ph);
  trail.push(p); if (trail.length > 26) trail.shift(); ctx.fillStyle = '#0C1418'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(231,242,238,0.07)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let i = 0; i <= 4; i++) {
    ctx.moveTo(g.x + (g.w * i) / 4, g.y - 10); ctx.lineTo(g.x + (g.w * i) / 4, g.y + g.h);
    ctx.moveTo(g.x, g.y + (g.h * i) / 4); ctx.lineTo(g.x + g.w, g.y + (g.h * i) / 4);
  }
  ctx.stroke(); const X = function (v) { return g.x + v * g.w; };
  const Y = function (v) { return g.y + g.h - (v + 0.14) * (g.h / 1.28); };
  ctx.setLineDash([2, 6]); ctx.strokeStyle = 'rgba(231,242,238,0.18)';
  ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(1), Y(1)); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath();
  for (let i = 0; i <= 140; i++) { const v = i / 140; const y = ease(curve, v); i ? ctx.lineTo(X(v), Y(y)) : ctx.moveTo(X(v), Y(y)); }
  ctx.strokeStyle = '#A3E635'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(231,242,238,0.25)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(X(ph), g.y - 10); ctx.lineTo(X(ph), g.y + g.h); ctx.stroke();
  ctx.fillStyle = '#F472B6'; ctx.beginPath(); ctx.arc(X(ph), Y(p), 6, 0, TAU); ctx.fill(); const ty = g.y + g.h + 44;
  ctx.strokeStyle = 'rgba(231,242,238,0.16)'; ctx.beginPath(); ctx.moveTo(g.x, ty); ctx.lineTo(g.x + g.w, ty); ctx.stroke();
  for (let i = 0; i < trail.length; i++) {
    const a = (i / trail.length) * 0.4; ctx.fillStyle = 'rgba(244,114,182,' + a.toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(g.x + ph * g.w - (trail.length - i) * 9, ty - (trail[i] - 0.5) * 26, 3, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = '#E7F2EE'; ctx.beginPath(); ctx.arc(g.x + ph * g.w, ty - (p - 0.5) * 26, 5, 0, TAU); ctx.fill();
  const r = rows();
  CURVES.forEach(function (cv, i) {
    const y = r.y + i * r.h; const on = i === sel;
    if (on) { ctx.fillStyle = 'rgba(163,230,53,0.1)'; ctx.fillRect(r.x - 10, y, r.w + 10, r.h - 6); }
    ctx.fillStyle = on ? '#A3E635' : 'rgba(231,242,238,0.45)'; ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText(cv[0], r.x, y + 24); const bx = r.x + r.w - 76, by = y + 6, bw = 62, bh = 28;
    ctx.strokeStyle = on ? 'rgba(163,230,53,0.6)' : 'rgba(231,242,238,0.18)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(bx, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.moveTo(bx, by); ctx.lineTo(bx, by + bh); ctx.stroke();
    ctx.beginPath();
    for (let k = 0; k <= 30; k++) {
      const v = k / 30, yy = ease([cv[1], cv[2], cv[3], cv[4]], v);
      const px2 = bx + v * bw, py2 = by + bh - (yy + 0.1) * (bh / 1.2) + 1;
      k ? ctx.lineTo(px2, py2) : ctx.moveTo(px2, py2);
    }
    ctx.strokeStyle = on ? '#F472B6' : 'rgba(231,242,238,0.4)'; ctx.lineWidth = 1.4; ctx.stroke();
  });
  ctx.fillStyle = 'rgba(231,242,238,0.5)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('cubic-bezier(' + c[1] + ', ' + c[2] + ', ' + c[3] + ', ' + c[4] + ')', g.x, g.y - 22);
}`,
},
{
  n: 25, slug: 'contrast-check', title: 'Contrast, Measured', blurb: 'Two swatches and a WCAG verdict. Drag the right panel until the numbers turn over.',
  tags: ['tool', 'type'], pal: ['#101010', '#F5F5F2', '#E23D28', '#5B5B5B'], pair: 'sg', chrome: 'bar',
  script: `
let cA = [244, 241, 233], cB = [122, 139, 153], hue = 208, li = 0.44;
function hsl(h, s, l) {
  const k = function (n) { return (n + h / 30) % 12; }; const a = s * Math.min(l, 1 - l);
  const f = function (n) { return l - a * Math.max(-1, Math.min(Math.min(k(n) - 3, 9 - k(n)), 1)); };
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}
function lum(c) {
  const f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
}
function ratio() { const a = lum(cA), b = lum(cB); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }
function css(c) { return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')'; }
function hexOf(c) {
  return '#' + c.map(function (v) { return Math.round(cl(v, 0, 255)).toString(16).padStart(2, '0'); }).join('').toUpperCase();
}
function pick() {
  const sx = W * 0.54; if (P.x < sx) return; hue = cl(((P.x - sx) / (W - sx)) * 360, 0, 359);
  li = cl(1 - (P.y - 90) / (H - 170), 0.06, 0.96); cB = hsl(hue, 0.4, li);
}
__pd = function () { pick(); }; __pm = function () { if (P.down) pick(); };
function draw(t, dt) {
  const sx = Math.round(W * 0.54), r = ratio(); ctx.fillStyle = css(cA); ctx.fillRect(0, 0, sx, H);
  ctx.fillStyle = css(cB); ctx.fillRect(sx, 0, W - sx, H); const dark = lum(cB) > 0.38;
  const onB = dark ? '#141414' : '#F6F4EE';
  ctx.fillStyle = css(cB); ctx.font = 'italic ' + Math.round(Math.min(H * 0.42, W * 0.2)) + 'px "Instrument Serif", Georgia, serif';
  ctx.fillText('Aa', W * 0.05, H * 0.62);
  ctx.fillStyle = css(cA); ctx.font = 'italic ' + Math.round(Math.min(H * 0.42, W * 0.2)) + 'px "Instrument Serif", Georgia, serif';
  ctx.fillText('Aa', sx + W * 0.05, H * 0.62); ctx.strokeStyle = css(cB); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(W * 0.05, H * 0.68); ctx.lineTo(W * 0.05 + W * 0.13, H * 0.68); ctx.stroke();
  ctx.strokeStyle = css(cA);
  ctx.beginPath(); ctx.moveTo(sx + W * 0.05, H * 0.68); ctx.lineTo(sx + W * 0.05 + W * 0.13, H * 0.68); ctx.stroke();
  ctx.fillStyle = '#17150F'; ctx.font = '500 13px "JetBrains Mono", monospace'; const big = r.toFixed(2);
  ctx.font = '500 64px "Space Grotesk", sans-serif'; ctx.fillText(big, W * 0.05, H - 96);
  const bw = ctx.measureText(big).width; ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText(': 1', W * 0.05 + bw + 4, H - 100);
  const tests = [['AA normal', 4.5], ['AA large', 3], ['AAA normal', 7]];
  ctx.font = '11px "JetBrains Mono", monospace';
  tests.forEach(function (tt, i) {
    const ok = r >= tt[1]; ctx.fillStyle = ok ? 'rgba(23,21,15,0.7)' : '#E23D28';
    ctx.fillText(tt[0].padEnd(12, ' ') + tt[1].toFixed(1) + '    ' + (ok ? 'pass' : 'fail'), W * 0.05, H - 62 + i * 18);
  });
  ctx.fillStyle = onB; ctx.font = 'italic 44px "Instrument Serif", Georgia, serif';
  ctx.fillText(r >= 4.5 ? 'passes' : r >= 3 ? 'large only' : 'fails', sx + W * 0.05, H - 40);
  ctx.font = '10px "JetBrains Mono", monospace'; ctx.globalAlpha = 0.65;
  ctx.fillText(hexOf(cA) + '  on  ' + hexOf(cB), sx + W * 0.05, H - 92); ctx.globalAlpha = 1;
}`,
},
{
  n: 26, slug: 'type-specimen', title: 'Specimen, Adjusted', blurb: 'One word, two axes. Drag sideways for tracking, up and down for weight.',
  tags: ['type', 'tool'], pal: ['#F4F1E8', '#141312', '#B5432A', '#7B7A72'], pair: 'gs', chrome: 'side',
  script: `
const WORD = 'Handgloves', WTS = [400, 500, 700]; let wi = 1, tr = 0, lp = null;
__pd = function () { lp = { x: P.x, y: P.y }; };
__pm = function () {
  if (!P.down || !lp) return; tr = cl(tr + (P.x - lp.x) * 0.2, -7, 26); wi = cl(wi - (P.y - lp.y) * 0.018, 0, 2);
  lp = { x: P.x, y: P.y };
};
__pu = function () { lp = null; };
function draw(t, dt) {
  ctx.fillStyle = '#F4F1E8'; ctx.fillRect(0, 0, W, H); const wt = WTS[Math.round(wi)];
  const col = Math.max(W - 340, 250); const y0 = 92; ctx.font = wt + ' 100px "Space Grotesk", sans-serif';
  const per = ctx.measureText(WORD).width / 100;
  const size = Math.min((col - 26) / per, (col - 26) / (per + (tr / 100) * WORD.length), H * 0.38);
  ctx.font = wt + ' ' + size + 'px "Space Grotesk", sans-serif';
  const capH = ctx.measureText('H').actualBoundingBoxAscent; const xH = ctx.measureText('x').actualBoundingBoxAscent;
  const yB = y0 + capH; const rr = yB - capH, xx = yB - xH; ctx.font = '9px "JetBrains Mono", monospace';
  [[rr, 'cap'], [xx, 'x'], [yB, 'base']].forEach(function (gd) {
    ctx.strokeStyle = 'rgba(181,67,42,0.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(40, gd[0]); ctx.lineTo(col + 14, gd[0]); ctx.stroke();
    ctx.fillStyle = 'rgba(181,67,42,0.85)'; ctx.fillText(gd[1], col + 20, gd[0] + 3);
  });
  ctx.fillStyle = '#141312'; ctx.font = wt + ' ' + size + 'px "Space Grotesk", sans-serif'; let x = 44;
  for (const ch of WORD) { ctx.fillText(ch, x, yB); x += ctx.measureText(ch).width + (tr / 100) * size; }
  ctx.font = '9.5px "JetBrains Mono", monospace'; ctx.fillStyle = 'rgba(20,19,18,0.55)';
  ctx.fillText('space grotesk · 400 500 700', 44, yB + 30); ctx.font = wt + ' 26px "Space Grotesk", sans-serif';
  ctx.fillStyle = 'rgba(20,19,18,0.62)'; ctx.fillText('abcdefghijklmnopqrstuvwxyz', 44, yB + 70);
  ctx.fillStyle = 'rgba(20,19,18,0.35)'; ctx.fillText('&?¿!  £€$  @ #  § %', 44, yB + 106); const cx2 = col + 84;
  ctx.font = '9.5px "JetBrains Mono", monospace'; ctx.fillStyle = 'rgba(20,19,18,0.4)';
  ctx.fillText('SPACE GROTESK', cx2, 96); ctx.fillStyle = '#141312';
  ctx.font = wt + ' 13px "Space Grotesk", sans-serif';
  const body = ['The quick brown fox jumps over the lazy dog, again and again, at any weight the slider allows. Set in a single family, on one fixed measure, with nothing else to distract the eye from the letterform.'];
  let by = 124; const words = body[0].split(' '); const mw = Math.max(140, W - cx2 - 44); let line = '';
  words.forEach(function (w2) {
    const test = line ? line + ' ' + w2 : w2;
    if (ctx.measureText(test).width > mw) { ctx.fillText(line, cx2, by); by += 18; line = w2; }
    else line = test;
  });
  if (line) { ctx.fillText(line, cx2, by); by += 18; }
  ctx.fillStyle = 'rgba(20,19,18,0.7)'; ctx.font = '11px "JetBrains Mono", monospace';
  ctx.fillText('0123456789', cx2, by + 18); ctx.fillText('ABCDEFGHIJKLM', cx2, by + 36);
  const bars = [[by + 84, 'wght', (Math.round(wi) / 2), String(wt)], [by + 126, 'trck', (tr + 7) / 33, (tr > 0 ? '+' : '') + Math.round(tr)]];
  bars.forEach(function (b) {
    const yy = b[0], bw = mw; ctx.strokeStyle = 'rgba(20,19,18,0.2)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx2, yy); ctx.lineTo(cx2 + bw, yy); ctx.stroke(); ctx.fillStyle = '#B5432A';
    ctx.beginPath(); ctx.arc(cx2 + bw * cl(b[2], 0, 1), yy, 4, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(20,19,18,0.55)'; ctx.font = '9px "JetBrains Mono", monospace';
    ctx.fillText(b[1], cx2, yy - 9); ctx.textAlign = 'right'; ctx.fillText(b[3], cx2 + bw, yy - 9);
    ctx.textAlign = 'left';
  });
}`,
},
{
  n: 27, slug: 'hue-wheel', title: 'Harmonic Wheel', blurb: 'Spin the wheel for a hue; five swatches fall out of it in the scheme you pick.',
  tags: ['colour', 'tool'], pal: ['#0B0B0F', '#FAFAF7', '#FF4D6D', '#FFD166'], pair: 'sm', chrome: 'corner',
  script: `
const MODES = [
  ['analogous', [0, -26, 26, -52, 52]], ['complement', [0, 180, 20, 160, -20]],
  ['triad', [0, 120, 240, 60, 300]], ['tetrad', [0, 90, 180, 270, 45]], ['split', [0, 150, 210, 30, 330]]
]; let hue = 214, sat = 0.76, mode = 0, wheel = null, wc = null, R = 0, cx = 0, cy = 0;
function hsl(h, s, l) {
  const k = function (n) { return (n + h / 30) % 12; }; const a = s * Math.min(l, 1 - l);
  const f = function (n) { return l - a * Math.max(-1, Math.min(Math.min(k(n) - 3, 9 - k(n)), 1)); };
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}
function css(c) { return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')'; }
function hexOf(c) {
  return '#' + c.map(function (v) { return Math.round(cl(v, 0, 255)).toString(16).padStart(2, '0'); }).join('').toUpperCase();
}
function luma(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
function mk() {
  R = Math.floor(Math.min(H - 250, W * 0.36)); cx = 70 + R / 2; cy = 80 + R / 2;
  wheel = document.createElement('canvas'); wheel.width = R; wheel.height = R; wc = wheel.getContext('2d');
  const img = wc.createImageData(R, R);
  for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) {
    const dx = (x - R / 2) / (R / 2), dy = (y - R / 2) / (R / 2);
    const rr = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) * 180) / Math.PI; const k = (y * R + x) * 4;
    if (rr > 1) { img.data[k + 3] = 0; continue; }
    const c = hsl(a, Math.min(1, rr * 1.06), 0.5);
    img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255;
  }
  wc.putImageData(img, 0, 0);
}
__init = mk; __rs = mk;
function pick() {
  hue = ((Math.atan2(P.y - cy, P.x - cx) * 180) / Math.PI + 360) % 360;
  sat = cl(Math.hypot(P.x - cx, P.y - cy) / (R / 2), 0, 1);
}
__pd = function () {
  if (Math.hypot(P.x - cx, P.y - cy) < R / 2 + 8) pick(); else mode = (mode + 1) % MODES.length;
};
__pm = function () { if (P.down && Math.hypot(P.x - cx, P.y - cy) < R / 2 + 40) pick(); };
function draw(t, dt) {
  ctx.fillStyle = '#0B0B0F'; ctx.fillRect(0, 0, W, H); ctx.drawImage(wheel, cx - R / 2, cy - R / 2);
  const offs = MODES[mode][1]; const base = hsl(hue, sat, 0.56); const ma = (hue * Math.PI) / 180;
  ctx.strokeStyle = 'rgba(250,250,247,0.14)'; ctx.lineWidth = 1;
  offs.forEach(function (o) {
    const a = ((hue + o) * Math.PI) / 180; const rr = R / 2 - 16;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); ctx.stroke();
  });
  offs.forEach(function (o, i) {
    const a = ((hue + o) * Math.PI) / 180; const rr = R / 2 - 16;
    const c = hsl(((hue + o) % 360 + 360) % 360, sat, 0.56); ctx.fillStyle = css(c);
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, i ? 4 : 6, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(11,11,15,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
  });
  ctx.strokeStyle = '#FAFAF7'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(cx + Math.cos(ma) * R * 0.5 * sat, cy + Math.sin(ma) * R * 0.5 * sat, 9, 0, TAU); ctx.stroke();
  ctx.fillStyle = css(base); ctx.beginPath(); ctx.arc(cx + Math.cos(ma) * R * 0.5 * sat, cy + Math.sin(ma) * R * 0.5 * sat, 5, 0, TAU); ctx.fill();
  const tx = cx + R / 2 + 50, tw = W - tx - 44, th = (H - 190) / 5;
  ctx.fillStyle = 'rgba(250,250,247,0.45)'; ctx.font = '9.5px "JetBrains Mono", monospace';
  ctx.fillText(MODES[mode][0].toUpperCase(), tx, 88); ctx.textAlign = 'right';
  ctx.fillText('hue ' + Math.round(hue) + '°   sat ' + Math.round(sat * 100) + '%', tx + tw, 88);
  ctx.textAlign = 'left';
  offs.forEach(function (o, i) {
    const h2 = ((hue + o) % 360 + 360) % 360; const c = hsl(h2, sat, 0.56); const y = 104 + i * th;
    ctx.fillStyle = css(c); ctx.beginPath(); ctx.roundRect(tx, y, tw, th - 8, 6); ctx.fill();
    ctx.fillStyle = luma(c) > 128 ? '#111114' : '#FAFAF7'; ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText(hexOf(c), tx + 12, y + th / 2); ctx.textAlign = 'right';
    ctx.fillText(Math.round(h2) + '°', tx + tw - 12, y + th / 2); ctx.textAlign = 'left';
  });
  ctx.fillStyle = 'rgba(250,250,247,0.35)'; ctx.font = '9px "JetBrains Mono", monospace';
  ctx.fillText('click the ring to change scheme', tx, H - 48);
}`,
},
{
  n: 28, slug: 'maze-carve', title: 'Carve', blurb: 'A recursive backtracker digs one cell at a time, then walks the route it left behind.',
  tags: ['canvas', 'algorithm'], pal: ['#0F1B2D', '#E8EEF7', '#7CE0D3', '#FF9F45'], pair: 'gs', chrome: 'bar',
  script: `
let cols = 0, rows = 0, cs = 22, mg = null, vis = null, stack = [], cur = 0, phase = 0, sol = [], si = 0, hold = 0, ox = 0, oy = 0;
const DIRS = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
function mk() {
  cs = Math.max(12, Math.floor(Math.min((W - 80) / 31, (H - 156) / 17)));
  cols = Math.floor((W - 80) / cs); rows = Math.floor((H - 156) / cs);
  ox = (W - cols * cs) / 2; oy = 100 + (H - 146 - rows * cs) / 2; mg = new Uint8Array(cols * rows).fill(15);
  vis = new Uint8Array(cols * rows); vis[0] = 1; stack = [0]; cur = 0; phase = 0; sol = []; si = 0; hold = 0;
}
__init = mk; __rs = mk; __pd = mk;
function step() {
  const x = cur % cols, y = Math.floor(cur / cols), opts = [];
  for (const d of DIRS) {
    const nx = x + d[0], ny = y + d[1];
    if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && !vis[ny * cols + nx]) opts.push([nx, ny, d[2], d[3]]);
  }
  if (opts.length) {
    const o = opts[Math.floor(Math.random() * opts.length)]; mg[cur] &= ~o[2]; mg[o[1] * cols + o[0]] &= ~o[3];
    vis[o[1] * cols + o[0]] = 1; stack.push(o[1] * cols + o[0]); cur = o[1] * cols + o[0];
  } else if (stack.length > 1) { stack.pop(); cur = stack[stack.length - 1]; }
  else { phase = 1; bfs(); }
}
function bfs() {
  const prev = new Int32Array(cols * rows).fill(-1), seen = new Uint8Array(cols * rows), q = [0]; seen[0] = 1;
  for (let h = 0; h < q.length; h++) {
    const c = q[h]; const x = c % cols, y = Math.floor(c / cols);
    for (const d of DIRS) {
      if (mg[c] & d[2]) continue; const n = (y + d[1]) * cols + (x + d[0]); if (seen[n]) continue;
      seen[n] = 1; prev[n] = c; q.push(n);
    }
  }
  sol = []; let c = cols * rows - 1;
  while (c >= 0) { sol.push(c); c = prev[c]; }
  sol.reverse(); si = 0;
}
function draw(t, dt) {
  if (phase === 0) for (let k = 0; k < 5 && phase === 0; k++) step();
  else { si += dt * Math.max(30, sol.length * 1.2); if (si > sol.length + 10) { hold += dt; if (hold > 1.2) mk(); } }
  ctx.fillStyle = '#0F1B2D'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(124,224,211,0.05)';
  for (let i = 0; i < cols * rows; i++) if (vis[i]) ctx.fillRect(ox + (i % cols) * cs, oy + Math.floor(i / cols) * cs, cs, cs);
  ctx.strokeStyle = 'rgba(232,238,247,0.42)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let i = 0; i < cols * rows; i++) {
    const x = ox + (i % cols) * cs, y = oy + Math.floor(i / cols) * cs, w = mg[i];
    if (w & 1) { ctx.moveTo(x, y); ctx.lineTo(x + cs, y); }
    if (w & 2) { ctx.moveTo(x + cs, y); ctx.lineTo(x + cs, y + cs); }
    if (w & 4) { ctx.moveTo(x, y + cs); ctx.lineTo(x + cs, y + cs); }
    if (w & 8) { ctx.moveTo(x, y); ctx.lineTo(x, y + cs); }
  }
  ctx.stroke();
  if (vis[cur] && phase === 0) {
    ctx.fillStyle = 'rgba(124,224,211,0.85)';
    ctx.fillRect(ox + (cur % cols) * cs + cs * 0.25, oy + Math.floor(cur / cols) * cs + cs * 0.25, cs * 0.5, cs * 0.5);
  }
  if (phase === 1 && sol.length) {
    const n = Math.min(sol.length, Math.floor(si)); ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const c = sol[i], x = ox + (c % cols) * cs + cs / 2, y = oy + Math.floor(c / cols) * cs + cs / 2;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.strokeStyle = 'rgba(255,159,69,0.9)'; ctx.lineWidth = Math.max(2, cs * 0.18);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); const last = sol[Math.min(n, sol.length) - 1];
    ctx.fillStyle = '#FF9F45';
    ctx.beginPath(); ctx.arc(ox + (last % cols) * cs + cs / 2, oy + Math.floor(last / cols) * cs + cs / 2, Math.max(3, cs * 0.2), 0, TAU); ctx.fill();
    ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
  }
  ctx.fillStyle = 'rgba(232,238,247,0.45)'; ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
  ctx.fillText(cols + ' × ' + rows + '   ' + (phase === 0 ? 'carving ' + stack.length : 'route ' + sol.length + ' cells') + '   recursive backtracker', W - 28, H - 22);
  ctx.textAlign = 'left';
}`,
},
{
  n: 29, slug: 'a-star', title: 'A*, Painted', blurb: 'Draw walls with the pointer, click once to move the goal. The frontier chases it.',
  tags: ['canvas', 'algorithm'], pal: ['#12100E', '#EFE9DE', '#6EE7A8', '#E879F9'], pair: 'ms', chrome: 'corner',
  script: `let cols = 0, rows = 0, cs = 20, ox = 0, oy = 0, wall = null, gS = null, fS = null, from = null, open = [], closed = null, inOpen = null, start = 0, goal = 0, phase = 0, path = [], pi = 0, expand = 0;
let downCell = -1, painting = false, downX = 0, downY = 0, paintVal = 1;
function hh(n) { return Math.abs((n % cols) - (goal % cols)) + Math.abs(Math.floor(n / cols) - Math.floor(goal / cols)); }
function mk() {
  cols = Math.max(16, Math.floor((W - 64) / 19)); rows = Math.max(8, Math.floor((H - 216) / 19));
  cs = Math.min((W - 64) / cols, (H - 216) / rows); ox = (W - cols * cs) / 2; oy = 84;
  wall = new Uint8Array(cols * rows);
  for (let x = 5; x < cols - 4; x += 5) for (let y = 0; y < rows; y++) if (y !== 2 + ((x * 7) % Math.max(3, rows - 5))) wall[y * cols + x] = 1;
  start = (rows - 3) * cols + 3; goal = 2 * cols + (cols - 4); wall[start] = 0; wall[goal] = 0; reset();
}
__init = mk; __rs = mk;
function reset() {
  gS = new Float32Array(cols * rows).fill(1e9); fS = new Float32Array(cols * rows);
  from = new Int32Array(cols * rows).fill(-1); closed = new Uint8Array(cols * rows); inOpen = new Uint8Array(cols * rows);
  gS[start] = 0; fS[start] = hh(start); inOpen[start] = 1; open = [start]; phase = 0; path = []; pi = 0; expand = 0;
}
function cellAt(x, y) { const c = Math.floor((x - ox) / cs), r = Math.floor((y - oy) / cs); return c >= 0 && c < cols && r >= 0 && r < rows ? r * cols + c : -1; }
__pd = function () {
  downCell = cellAt(P.x, P.y); downX = P.x; downY = P.y; painting = false;
  if (downCell >= 0 && downCell !== start && downCell !== goal) { paintVal = wall[downCell] ? 0 : 1; wall[downCell] = paintVal; painting = true; reset(); }
};
__pm = function () {
  if (!P.down) return; if (!painting && Math.hypot(P.x - downX, P.y - downY) > 6) painting = true;
  const c = cellAt(P.x, P.y); if (painting && c >= 0 && c !== start && c !== goal && wall[c] !== paintVal) { wall[c] = paintVal; reset(); }
};
__pu = function () {
  if (!painting) { const c = cellAt(P.x, P.y); if (c >= 0 && !wall[c] && c !== start) { goal = c; reset(); } }
};
function stepA() {
  if (!open.length) { phase = 2; return; }
  let bi = 0; for (let k = 1; k < open.length; k++) if (fS[open[k]] < fS[open[bi]]) bi = k;
  const c = open.splice(bi, 1)[0]; inOpen[c] = 0;
  if (c === goal) {
    path = []; let n = goal; while (n >= 0) { path.push(n); n = from[n]; }
    path.reverse(); phase = 1; pi = 0; return;
  }
  closed[c] = 1; expand++; const x = c % cols, y = Math.floor(c / cols);
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
    const nx = x + d[0], ny = y + d[1]; if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) return;
    const n = ny * cols + nx; if (wall[n] || closed[n]) return; const ng = gS[c] + 1;
    if (ng < gS[n]) { gS[n] = ng; fS[n] = ng + hh(n); from[n] = c; if (!inOpen[n]) { inOpen[n] = 1; open.push(n); } }
  });
}
function draw(t, dt) {
  if (phase === 0) for (let k = 0; k < 26 && phase === 0; k++) stepA();
  if (phase === 1) { pi += dt * 42; if (pi > path.length + 46) reset(); }
  ctx.fillStyle = '#12100E'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < cols * rows; i++) {
    const x = ox + (i % cols) * cs, y = oy + Math.floor(i / cols) * cs;
    if (wall[i]) { ctx.fillStyle = 'rgba(239,233,222,0.42)'; ctx.fillRect(x + 0.5, y + 0.5, cs - 1, cs - 1); }
    else if (closed[i]) { ctx.fillStyle = 'rgba(110,231,168,0.07)'; ctx.fillRect(x + 0.5, y + 0.5, cs - 1, cs - 1); }
    else if (inOpen[i]) {
      const kk = cl((fS[i] - 1) / (hh(start) + 1), 0, 1);
      ctx.fillStyle = 'rgba(' + Math.round(lerp(110, 232, kk)) + ',' + Math.round(lerp(231, 121, kk)) + ',' + Math.round(lerp(168, 249, kk)) + ',0.7)';
      ctx.fillRect(x + 1.5, y + 1.5, cs - 3, cs - 3);
    }
  }
  if (path.length) {
    const n = Math.min(path.length, Math.floor(pi)); ctx.beginPath();
    for (let i = 0; i < n; i++) { const c = path[i], px3 = ox + (c % cols) * cs + cs / 2, py3 = oy + Math.floor(c / cols) * cs + cs / 2; i ? ctx.lineTo(px3, py3) : ctx.moveTo(px3, py3); }
    ctx.strokeStyle = '#EFE9DE'; ctx.lineWidth = Math.max(2, cs * 0.24); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
    ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
  }
  const sx2 = ox + (start % cols) * cs, sy2 = oy + Math.floor(start / cols) * cs, gx2 = ox + (goal % cols) * cs, gy2 = oy + Math.floor(goal / cols) * cs;
  ctx.fillStyle = '#E879F9'; ctx.fillRect(sx2 + cs * 0.2, sy2 + cs * 0.2, cs * 0.6, cs * 0.6);
  ctx.strokeStyle = '#6EE7A8'; ctx.lineWidth = 1.6; ctx.strokeRect(gx2 + cs * 0.16, gy2 + cs * 0.16, cs * 0.68, cs * 0.68);
  ctx.fillStyle = 'rgba(239,233,222,0.45)'; ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
  ctx.fillText('expanded ' + expand + '   frontier ' + open.length + '   path ' + (phase === 1 ? path.length : 0), W - 26, H - 58);
  ctx.textAlign = 'left';
}
`,
},
{
  n: 30, slug: 'sudoku-fill', title: 'Nine by Nine', blurb: 'A generated grid solves itself, one honest deduction at a time.',
  tags: ['puzzle', 'algorithm'], pal: ['#EDE9E0', '#241F1A', '#2B6CB0', '#A09483'], pair: 'ms', chrome: 'bar',
  script: `
let grid = new Int8Array(81), solved = new Int8Array(81), give = new Uint8Array(81), reveal = new Int16Array(81), shown = 0, hover = -1, hold = 0;
function ok(g, i, v) {
  const r = Math.floor(i / 9), c = i % 9, br = r - (r % 3), bc = c - (c % 3);
  for (let k = 0; k < 9; k++) {
    if (g[r * 9 + k] === v || g[k * 9 + c] === v) return false;
    if (g[(br + Math.floor(k / 3)) * 9 + bc + (k % 3)] === v) return false;
  }
  return true;
}
function fill(g) {
  const i = g.indexOf(0); if (i < 0) return true;
  const d = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(function () { return Math.random() - 0.5; });
  for (const v of d) if (ok(g, i, v)) { g[i] = v; if (fill(g)) return true; g[i] = 0; }
  return false;
}
function order(g, out) {
  const i = g.indexOf(0); if (i < 0) return true;
  const d = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(function () { return Math.random() - 0.5; });
  for (const v of d) if (ok(g, i, v)) {
    g[i] = v; const m = out.length; out.push([i, v]); if (order(g, out)) return true; out.length = m; g[i] = 0;
  }
  return false;
}
function mk() {
  grid = new Int8Array(81); reveal = new Int16Array(81).fill(-1); shown = 0; hold = 0; fill(grid);
  give = new Uint8Array(81).fill(1); const idx = []; for (let i = 0; i < 81; i++) idx.push(i);
  idx.sort(function () { return Math.random() - 0.5; });
  for (let k = 0; k < 36; k++) { grid[idx[k]] = 0; give[idx[k]] = 0; }
  const copy = Int8Array.from(grid), seq = []; order(copy, seq); solved = copy;
  seq.forEach(function (p, k) { reveal[p[0]] = k; });
}
__init = mk; __rs = mk; __pd = mk;
function draw(t, dt) {
  const S = Math.min(H - 150, W * 0.46), cell = S / 9, gx = 56, gy = 104; shown += dt * 5.5;
  if (shown > 36 + 12) { hold += dt; if (hold > 2.2) mk(); }
  ctx.fillStyle = '#EDE9E0'; ctx.fillRect(0, 0, W, H); hover = -1;
  const hc = Math.floor((P.x - gx) / cell), hr = Math.floor((P.y - gy) / cell);
  if (hc >= 0 && hc < 9 && hr >= 0 && hr < 9) hover = hr * 9 + hc;
  if (hover >= 0) {
    ctx.fillStyle = 'rgba(43,108,176,0.07)'; ctx.fillRect(gx, gy + Math.floor(hover / 9) * cell, cell * 9, cell); ctx.fillRect(gx + (hover % 9) * cell, gy, cell, cell * 9);
  }
  ctx.strokeStyle = 'rgba(36,31,26,0.22)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let i = 0; i <= 9; i++) {
    if (i % 3 === 0) continue; ctx.moveTo(gx + i * cell, gy); ctx.lineTo(gx + i * cell, gy + S);
    ctx.moveTo(gx, gy + i * cell); ctx.lineTo(gx + S, gy + i * cell);
  }
  ctx.stroke(); ctx.strokeStyle = 'rgba(36,31,26,0.7)'; ctx.lineWidth = 1.6; ctx.beginPath();
  for (let i = 0; i <= 9; i += 3) {
    ctx.moveTo(gx + i * cell, gy); ctx.lineTo(gx + i * cell, gy + S);
    ctx.moveTo(gx, gy + i * cell); ctx.lineTo(gx + S, gy + i * cell);
  }
  ctx.stroke(); const fs = Math.round(cell * 0.52); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < 81; i++) {
    const x = gx + (i % 9) * cell + cell / 2, y = gy + Math.floor(i / 9) * cell + cell / 2;
    if (give[i]) { ctx.fillStyle = '#241F1A'; ctx.font = '500 ' + fs + 'px "JetBrains Mono", monospace'; ctx.fillText(String(grid[i]), x, y + 1); }
    else if (reveal[i] >= 0 && reveal[i] < shown) {
      const a = cl((shown - reveal[i]) / 5, 0, 1);
      ctx.fillStyle = 'rgba(43,108,176,' + (0.25 + a * 0.7).toFixed(2) + ')';
      ctx.font = '400 ' + fs + 'px "JetBrains Mono", monospace'; ctx.fillText(String(solved[i]), x, y + 1);
    }
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; const tx = gx + S + 40;
  ctx.fillStyle = 'rgba(36,31,26,0.5)'; ctx.font = '9.5px "JetBrains Mono", monospace';
  ctx.fillText('BACKTRACKING', tx, 116); ctx.fillStyle = '#241F1A'; ctx.font = '500 34px "Space Grotesk", sans-serif';
  ctx.fillText(String(Math.min(36, Math.floor(shown))), tx, 158);
  ctx.fillStyle = 'rgba(36,31,26,0.45)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('of 36 placed', tx, 176); const barW = Math.min(180, W - tx - 40);
  ctx.fillStyle = 'rgba(36,31,26,0.12)'; ctx.fillRect(tx, 192, barW, 2);
  ctx.fillStyle = '#2B6CB0'; ctx.fillRect(tx, 192, barW * cl(shown / 36, 0, 1), 2);
  ctx.fillStyle = 'rgba(36,31,26,0.45)'; ctx.fillText('45 given', tx, 226); ctx.fillText('click for a new grid', tx, 246);
}`,
},
{
  n: 31, slug: 'lights-out', title: 'Lights Out', blurb: 'Press a lamp and its four neighbours turn over too. Put every one of them out.',
  tags: ['puzzle', 'canvas'], pal: ['#0A0C14', '#D9E2F0', '#FFC65C', '#5B6EA8'], pair: 'gs', chrome: 'corner',
  script: `
const N = 5; let g = new Uint8Array(25), moves = 0, win = 0, glow = new Float32Array(25);
function press(i) {
  const x = i % N, y = Math.floor(i / N);
  [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
    const nx = x + d[0], ny = y + d[1];
    if (nx >= 0 && ny >= 0 && nx < N && ny < N) g[ny * N + nx] = g[ny * N + nx] ? 0 : 1;
  });
}
function lit() { let n = 0; for (let i = 0; i < 25; i++) n += g[i]; return n; }
function mk() {
  g = new Uint8Array(25); moves = 0; win = 0; glow = new Float32Array(25);
  for (let k = 0; k < 9; k++) press(Math.floor(rnd(25))); if (!lit()) press(12);
}
__init = mk; __rs = mk;
function geo() { const step = Math.min((H - 190) / 5, (W - 330) / 5); return { s: step * 0.86, step: step, ox: (W - step * 5) / 2 + 100 }; }
__pd = function () {
  if (win) { mk(); return; }
  const q = geo(); const c = Math.floor((P.x - q.ox) / q.step), r = Math.floor((P.y - 118) / q.step);
  if (c >= 0 && c < N && r >= 0 && r < N) { press(r * N + c); moves++; if (!lit()) win = 1; }
};
function draw(t, dt) {
  const q = geo(); ctx.fillStyle = '#0A0C14'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 25; i++) glow[i] = lerp(glow[i], g[i] ? 1 : 0, 0.16);
  for (let i = 0; i < 25; i++) {
    const x = q.ox + (i % N) * q.step, y = 118 + Math.floor(i / N) * q.step, s = q.s; const gv = glow[i];
    ctx.fillStyle = gv > 0.02 ? 'rgba(255,198,92,' + (0.06 + gv * 0.12) + ')' : 'rgba(217,226,240,0.035)';
    ctx.beginPath(); ctx.roundRect(x, y, s, s, 9); ctx.fill();
    ctx.strokeStyle = gv > 0.02 ? 'rgba(255,198,92,' + (0.2 + gv * 0.5) + ')' : 'rgba(217,226,240,0.12)';
    ctx.lineWidth = 1; ctx.stroke();
    if (gv > 0.03) {
      const rg = ctx.createRadialGradient(x + s / 2, y + s / 2, 2, x + s / 2, y + s / 2, s * 0.85);
      rg.addColorStop(0, 'rgba(255,198,92,' + (gv * 0.55) + ')'); rg.addColorStop(1, 'rgba(255,198,92,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s * 0.85, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,228,170,' + (0.5 + gv * 0.5) + ')';
      ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s * 0.1, 0, TAU); ctx.fill();
    }
  }
  const tx = q.ox + q.step * 5 + 36;
  ctx.font = '9.5px "JetBrains Mono", monospace'; ctx.fillStyle = 'rgba(217,226,240,0.42)';
  ctx.fillText('LAMPS LIT', tx, 150); ctx.fillStyle = '#D9E2F0'; ctx.font = '500 40px "Space Grotesk", sans-serif';
  ctx.fillText(String(lit()), tx, 194);
  ctx.fillStyle = 'rgba(217,226,240,0.42)'; ctx.font = '9.5px "JetBrains Mono", monospace';
  ctx.fillText('MOVES ' + moves, tx, 224); ctx.fillStyle = win ? '#FFC65C' : 'rgba(217,226,240,0.3)';
  ctx.font = 'italic 19px "Instrument Serif", Georgia, serif';
  ctx.fillText(win ? 'out. ' + moves + ' moves.' : 'press to toggle', tx, 258);
}`,
},
{
  n: 32, slug: 'fifteen-puzzle', title: 'Fifteen', blurb: 'Slide a tile into the gap. Fifteen numbers, one empty square, no shortcuts.',
  tags: ['puzzle', 'canvas'], pal: ['#EFEAE3', '#1C1B19', '#C2410C', '#9A948A'], pair: 'sg', chrome: 'side',
  script: `
let slots = [], blank = 15, moves = 0, cs = 1, ox = 0, oy = 0, done = 0;
function posOf(i) { return { x: ox + (i % 4) * cs, y: oy + Math.floor(i / 4) * cs }; }
function mk() {
  cs = Math.min(H - 170, W * 0.5, 380) / 4; ox = 64; oy = 100; slots = [];
  for (let i = 0; i < 16; i++) slots.push({ v: i === 15 ? 0 : i + 1, x: 0, y: 0 }); blank = 15;
  for (let k = 0; k < 90; k++) {
    const x = blank % 4, y = Math.floor(blank / 4), opts = [];
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
      const nx = x + d[0], ny = y + d[1]; if (nx >= 0 && ny >= 0 && nx < 4 && ny < 4) opts.push(ny * 4 + nx);
    });
    const n = opts[Math.floor(Math.random() * opts.length)];
    const tmp = slots[blank]; slots[blank] = slots[n]; slots[n] = tmp; blank = n;
  }
  slots.forEach(function (t, i) { const p = posOf(i); t.x = p.x; t.y = p.y; }); moves = 0; done = 0;
}
__init = mk; __rs = mk;
__pd = function () {
  if (done) { mk(); return; }
  const c = Math.floor((P.x - ox) / cs), r = Math.floor((P.y - oy) / cs);
  if (c < 0 || r < 0 || c > 3 || r > 3) return; const i = r * 4 + c;
  if (Math.abs((i % 4) - (blank % 4)) + Math.abs(Math.floor(i / 4) - Math.floor(blank / 4)) !== 1) return;
  const tmp = slots[blank]; slots[blank] = slots[i]; slots[i] = tmp; blank = i; moves++; let good = 1;
  for (let k = 0; k < 15; k++) if (slots[k].v !== k + 1) good = 0; if (good) done = 1;
};
function draw(t, dt) {
  ctx.fillStyle = '#EFEAE3'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = 'rgba(28,27,25,0.1)'; ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) ctx.strokeRect(ox + i * cs + 4, oy + j * cs + 4, cs - 8, cs - 8);
  const k2 = 1 - Math.exp(-dt * 15);
  slots.forEach(function (tl, i) {
    const p = posOf(i); tl.x += (p.x - tl.x) * k2; tl.y += (p.y - tl.y) * k2; if (!tl.v) return;
    const pad = cs * 0.07; ctx.fillStyle = done ? '#C2410C' : '#1C1B19';
    ctx.beginPath(); ctx.roundRect(tl.x + pad, tl.y + pad, cs - pad * 2, cs - pad * 2, 5); ctx.fill();
    ctx.fillStyle = '#EFEAE3'; ctx.font = '400 ' + Math.round(cs * 0.4) + 'px "Instrument Serif", Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(tl.v), tl.x + cs / 2, tl.y + cs / 2 + 2);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  });
  const tx = ox + cs * 4 + 46; ctx.fillStyle = 'rgba(28,27,25,0.45)'; ctx.font = '9.5px "JetBrains Mono", monospace';
  ctx.fillText('MOVES', tx, 132); ctx.fillStyle = '#1C1B19'; ctx.font = '400 44px "Instrument Serif", Georgia, serif';
  ctx.fillText(String(moves), tx, 176);
  ctx.fillStyle = 'rgba(28,27,25,0.45)'; ctx.font = '9.5px "JetBrains Mono", monospace';
  ctx.fillText(done ? 'ordered' : 'click a tile beside the gap', tx, 208);
  for (let i = 0; i < 16; i++) {
    const ok2 = slots[i].v === i + 1 || (i === 15 && slots[i].v === 0);
    ctx.fillStyle = ok2 ? '#C2410C' : 'rgba(28,27,25,0.16)';
    ctx.beginPath(); ctx.arc(tx + 5 + (i % 4) * 15, 250 + Math.floor(i / 4) * 15, ok2 ? 3.6 : 2.4, 0, TAU); ctx.fill();
  }
}`,
},
{
  n: 33, slug: 'mastermind', title: 'Four Pegs', blurb: 'Six colours, four slots, eight guesses. Black is right place, white is right colour.',
  tags: ['puzzle', 'game'], pal: ['#171115', '#F2E6EA', '#B388EB', '#F2B544'], pair: 'gs', chrome: 'bar',
  script: `const COLS = ['#F2B544', '#B388EB', '#7FD1C1', '#E8677D', '#8FA3F2', '#D9D2E8'];
let code = [], rows = [], cur = [-1, -1, -1, -1], paint = -1, mode = 0, msg = '';
function mk() {
  code = [0, 1, 2, 3, 4, 5].sort(function () { return Math.random() - 0.5; }).slice(0, 4);
  rows = []; cur = [-1, -1, -1, -1]; mode = 0; msg = '';
}
__init = mk; __rs = mk;
function grade(gg) {
  const used = [0, 0, 0, 0]; let b = 0, w = 0;
  for (let i = 0; i < 4; i++) if (gg[i] === code[i]) { b++; used[i] = 1; }
  for (let i = 0; i < 4; i++) if (gg[i] !== code[i]) for (let j = 0; j < 4; j++) if (!used[j] && code[j] === gg[i]) { used[j] = 1; w++; break; }
  return [b, w];
}
function rowY(i) { return 400 - i * 42; }
function pegX(k) { return 108 + k * 42; }
__pd = function () {
  if (mode === 2) { mk(); return; }
  const n = rows.length;
  for (let k = 0; k < 4; k++) if (Math.hypot(P.x - pegX(k), P.y - rowY(n)) < 17) { cur[k] = paint >= 0 ? paint : (cur[k] + 1) % 6; return; }
  if (Math.hypot(P.x - (pegX(3) + 74), P.y - rowY(n)) < 24 && cur.every(function (v) { return v >= 0; })) {
    const fb = grade(cur); rows.push({ g: cur.slice(), fb: fb }); cur = [-1, -1, -1, -1];
    if (fb[0] === 4) { mode = 2; msg = 'cracked in ' + rows.length; }
    else if (rows.length === 8) { mode = 2; msg = 'out of guesses'; }
    return;
  }
  for (let k = 0; k < 6; k++) if (Math.hypot(P.x - (W - 104), P.y - (150 + k * 34)) < 16) paint = paint === k ? -1 : k;
};
function draw(t, dt) {
  ctx.fillStyle = '#171115'; ctx.fillRect(0, 0, W, H); const n = rows.length;
  ctx.strokeStyle = 'rgba(242,230,234,0.06)'; ctx.lineWidth = 1;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(64, rowY(i) + 20); ctx.lineTo(420, rowY(i) + 20); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(242,230,234,0.1)';
  for (let i = rows.length; i < 8; i++) for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(pegX(k), rowY(i), 12, 0, TAU); ctx.stroke(); }
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    for (let k = 0; k < 4; k++) { ctx.fillStyle = COLS[r.g[k]]; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.arc(pegX(k), rowY(i), 13, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    const tot = r.fb[0] + r.fb[1];
    for (let k = 0; k < tot; k++) {
      const px2 = 322 + (k % 2) * 13, py2 = rowY(i) - 7 + Math.floor(k / 2) * 14;
      if (k < r.fb[0]) { ctx.fillStyle = '#F2E6EA'; ctx.beginPath(); ctx.arc(px2, py2, 3.6, 0, TAU); ctx.fill(); }
      else { ctx.strokeStyle = 'rgba(242,230,234,0.75)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(px2, py2, 3.4, 0, TAU); ctx.stroke(); }
    }
  }
  if (mode < 2) {
    for (let k = 0; k < 4; k++) {
      ctx.strokeStyle = paint >= 0 ? 'rgba(242,181,68,0.7)' : 'rgba(242,230,234,0.28)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(pegX(k), rowY(n), 13, 0, TAU); ctx.stroke();
      if (cur[k] >= 0) { ctx.fillStyle = COLS[cur[k]]; ctx.beginPath(); ctx.arc(pegX(k), rowY(n), 9, 0, TAU); ctx.fill(); }
    }
    ctx.strokeStyle = 'rgba(242,230,234,0.25)';
    ctx.beginPath(); ctx.roundRect(pegX(3) + 50, rowY(n) - 13, 48, 26, 13); ctx.stroke();
    ctx.fillStyle = 'rgba(242,230,234,0.45)'; ctx.font = '9px "JetBrains Mono", monospace';
    ctx.fillText('CHECK', pegX(3) + 57, rowY(n) + 4);
  }
  ctx.font = '9.5px "JetBrains Mono", monospace'; ctx.fillStyle = 'rgba(242,230,234,0.4)';
  ctx.fillText('SECRET', W - 240, 120); ctx.fillText('PEGS', W - 136, 120);
  const solved = mode === 2 && rows.length && rows[rows.length - 1].fb[0] === 4;
  for (let k = 0; k < 4; k++) {
    ctx.fillStyle = solved ? COLS[code[k]] : 'rgba(242,230,234,0.06)';
    ctx.beginPath(); ctx.arc(W - 234 + k * 28, 142, 10, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(242,230,234,0.16)'; ctx.lineWidth = 1; ctx.stroke();
  }
  for (let k = 0; k < 6; k++) {
    const py4 = 150 + k * 34; ctx.fillStyle = COLS[k];
    ctx.beginPath(); ctx.arc(W - 104, py4, paint === k ? 13 : 10, 0, TAU); ctx.fill();
    if (paint === k) { ctx.strokeStyle = '#F2E6EA'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(W - 104, py4, 17, 0, TAU); ctx.stroke(); }
  }
  ctx.fillStyle = 'rgba(242,230,234,0.45)'; ctx.fillText('guess ' + Math.min(8, n + 1) + ' of 8', 108, 448);
  ctx.fillStyle = '#F2B544'; ctx.font = 'italic 17px "Instrument Serif", Georgia, serif'; ctx.fillText(msg, 108, 68);
}
`,
},
{
  n: 34, slug: 'hangman', title: 'Six Strokes', blurb: 'One word, six wrong letters. The drawing is your only clock.',
  tags: ['puzzle', 'canvas'], pal: ['#101214', '#E9E6DF', '#D94F3D', '#6E7472'], pair: 'sm', chrome: 'corner',
  script: `
const WORDS = ['ATELIER', 'MARIGOLD', 'QUARRY', 'LANTERN', 'TUNDRA', 'OBSIDIAN', 'HARBOUR', 'VESSEL', 'COMPASS', 'LICHEN', 'GLACIER', 'PENUMBRA', 'SUNDIAL', 'TERRACE', 'BRAMBLE', 'COPPER', 'FOXGLOVE', 'GRAVEL', 'JUNIPER', 'MORTAR'];
const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']; let word = '', used = {}, wrong = 0, st = 0, prog = [], msg = '';
function mk() {
  word = WORDS[Math.floor(Math.random() * WORDS.length)];
  used = {}; wrong = 0; st = 0; prog = [0, 0, 0, 0, 0, 0]; msg = '';
}
__init = mk; __rs = mk;
function kx() { const kw = Math.min(34, (W - 60) / 10); return { kw: kw, x0: Math.max(288, W - 30 - kw * 10) }; }
function keys() {
  const k = kx(), kh = 34, ys = 330, w0 = k.kw * 10; const out = [];
  ROWS.forEach(function (r, ri) {
    for (let i = 0; i < r.length; i++) out.push({ ch: r[i], x: k.x0 + (w0 - r.length * k.kw) / 2 + i * k.kw, y: ys + ri * 38, w: k.kw - 5, h: kh });
  });
  return out; }
__pd = function () {
  if (st) { mk(); return; }
  for (const k of keys()) {
    if (P.x > k.x && P.x < k.x + k.w && P.y > k.y && P.y < k.y + k.h && !used[k.ch]) {
      used[k.ch] = 1; if (word.indexOf(k.ch) < 0) { wrong++; if (wrong >= 6) st = 2; }
      else if (word.split('').every(function (c) { return used[c]; })) st = 1; return;
    }
  }
};
function draw(t, dt) {
  ctx.fillStyle = '#101214'; ctx.fillRect(0, 0, W, H); const cx = W * 0.21, base = H * 0.64, top = H * 0.1;
  ctx.strokeStyle = 'rgba(233,230,223,0.32)'; ctx.lineWidth = 1.4; ctx.beginPath();
  ctx.moveTo(cx - 78, base); ctx.lineTo(cx + 26, base); ctx.moveTo(cx - 46, base); ctx.lineTo(cx - 46, top);
  ctx.moveTo(cx - 46, top); ctx.lineTo(cx + 34, top); ctx.lineTo(cx + 34, top + 18); ctx.stroke();
  const parts = [
    [[cx + 34, top + 18], [cx + 34, top + 24]],
    [[cx + 34, top + 24], [cx + 34, top + 66]],
    [[cx + 34, top + 32], [cx + 12, top + 50]],
    [[cx + 34, top + 32], [cx + 56, top + 50]],
    [[cx + 34, top + 66], [cx + 16, top + 92]],
    [[cx + 34, top + 66], [cx + 52, top + 92]]
  ]; for (let i = 0; i < 6; i++) prog[i] = lerp(prog[i], wrong > i ? 1 : 0, 0.18); ctx.lineCap = 'round';
  parts.forEach(function (p, i) {
    if (prog[i] < 0.02) return; ctx.strokeStyle = wrong > i ? 'rgba(217,79,61,0.9)' : 'rgba(233,230,223,0.5)';
    ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
    ctx.lineTo(lerp(p[0][0], p[1][0], prog[i]), lerp(p[0][1], p[1][1], prog[i])); ctx.stroke();
  });
  if (prog[0] > 0.9) {
    const r = 10 * prog[0]; ctx.strokeStyle = 'rgba(217,79,61,0.9)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx + 34, top + 30, r, 0, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(233,230,223,0.75)';
    ctx.beginPath(); ctx.arc(cx + 30, top + 27, 1.3, 0, TAU); ctx.arc(cx + 38, top + 27, 1.3, 0, TAU); ctx.fill();
  }
  ctx.lineCap = 'butt'; const kbb = kx(), bw2 = W - 40 - kbb.x0; const step2 = Math.min(56, bw2 / word.length);
  const ws = Math.min(30, step2 * 0.7); ctx.font = '400 ' + Math.round(ws) + 'px "JetBrains Mono", monospace';
  const w0 = kbb.x0 + (bw2 - word.length * step2) / 2;
  for (let i = 0; i < word.length; i++) {
    const ch = word[i], x = w0 + i * step2;
    if (used[ch] || st === 2) {
      ctx.fillStyle = st === 2 && !used[ch] ? 'rgba(233,230,223,0.3)' : '#E9E6DF'; ctx.fillText(ch, x, H * 0.36);
    }
    ctx.strokeStyle = 'rgba(233,230,223,0.22)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, H * 0.38); ctx.lineTo(x + step2 * 0.66, H * 0.38); ctx.stroke();
  }
  ctx.font = '9.5px "JetBrains Mono", monospace'; ctx.fillStyle = 'rgba(233,230,223,0.42)';
  ctx.fillText(word.length + ' letters   ·   ' + (6 - wrong) + ' left', w0, H * 0.28);
  keys().forEach(function (k) {
    const miss = used[k.ch] && word.indexOf(k.ch) < 0; const hit = used[k.ch] && word.indexOf(k.ch) >= 0;
    if (hit) { ctx.fillStyle = 'rgba(233,230,223,0.9)'; ctx.beginPath(); ctx.roundRect(k.x, k.y, k.w, k.h, 4); ctx.fill(); }
    else if (miss) { ctx.fillStyle = 'rgba(217,79,61,0.16)'; ctx.beginPath(); ctx.roundRect(k.x, k.y, k.w, k.h, 4); ctx.fill(); }
    else { ctx.strokeStyle = 'rgba(233,230,223,0.14)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(k.x, k.y, k.w, k.h, 4); ctx.stroke(); }
    ctx.fillStyle = hit ? '#101214' : miss ? '#D94F3D' : 'rgba(233,230,223,0.7)';
    ctx.font = '11px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText(k.ch, k.x + k.w / 2, k.y + k.h / 2 + 4); ctx.textAlign = 'left';
  });
  if (st) { ctx.fillStyle = st === 1 ? '#E9E6DF' : '#D94F3D'; ctx.font = 'italic 26px "Instrument Serif", Georgia, serif';
    ctx.fillText(st === 1 ? 'solved — click for another' : 'the word was ' + word, kbb.x0, H * 0.5); }
}`,
},
{
  n: 35, slug: 'word-ladder', title: 'Ladder', blurb: 'One letter per rung, every rung a real word. The shortest climb is found, not guessed.',
  tags: ['puzzle', 'type'], pal: ['#111110', '#EFEDE6', '#C9A227', '#5A5A55'], pair: 'ms', chrome: 'side',
  script: `
const DICT = ('able ache acid aged area army away back bake bald ball band bank bare bark barn base bath bead beam bean bear beat beef been beer bell belt bend bent best bike bill bind bird bite blue boat body bold bolt bond bone book boom boot bore born both bowl burn bury bush busy cage cake call calm came camp card care cart case cash cast cave cell chat chip city clad clam clan clap claw clay clip club clue coal coat code coil coin cold colt comb come cone cook cool cope copy cord core corn cost crab crew crop crow cube curl cute dare dark dart dash data date dawn dead deaf deal dear debt deck deed deep deer desk dial dice diet dime dine dire dish disk done doom door dose down drag draw drew drop drum duck duel dull dust duty each earn ease east easy echo edge else even ever evil exit face fact fade fail fair fall fame farm fast fate fear feat feed feel feet fell felt fern file fill film find fine fire firm fish fist five flag flat flew flip flow foam foil fold folk fond font food fool foot ford fork form fort four free frog from fuel full fund fuse gain game gate gave gear gift girl give glad goal goat goes gold golf gone good gown grab gray grew grey grid grin grip grow gulf hair half hall hand hang hard harm hate have hawk head heal heap hear heat heel held help herb here hero hide high hill hint hire hold hole home hook hope horn host hour huge hung hunt hurt idea inch into iron item join joke jump jury just keen keep kept kick kind king kiss kite knee knew know lack lady lake land lane last late lazy lead leaf lean left lend lens less life lift like line link lion list live load loan lock long look lose loss lost love luck made mail main make male many mark mass meal mean meat meet melt menu mere mice mild mile milk mill mind mine mint miss mode mood moon more most move much must name navy near neck need news next nice nine none noon nose note once only onto open over pack page paid pain pair palm park part pass past path peak pear peel peer pick pile pine pink pipe plan play plot plug plus poem poet pole pool poor pose post pull pure push quit race rail rain rake rank rare rate read real rent rest rice rich ride ring rise risk road rock role roll roof room root rope rose rule rush safe said sail salt same sand save seat seed seek seem seen self sell send sent ship shoe shop shot show shut sick side sign silk sing sink site size skin slip slow snap snow soft soil sold some song soon sort soul spot star stay step stop such suit sure take tale talk tall tank tape task team tear tell tend term test text than that them then they thin this thus tide tidy tile till time tiny tire told toll tone took tool tore torn tour town trap tree trim trip true tube tune turn twin type unit upon used user vary vast very view vote wait wake walk wall want ward warm warn wash wave weak wear week well went were west what when wide wife wild will wind wine wing wire wise wish with wood word wore work worm worn wrap yard year your zero zone').split(' ');
let start = '', goal = '', ladder = [], step2 = 0, hold = 0, nb = [];
function neigh(w) {
  const out = [];
  for (const v of DICT) {
    if (v === w) continue; let d = 0; for (let i = 0; i < 4; i++) if (v[i] !== w[i]) d++; if (d === 1) out.push(v);
  }
  return out;
}
function mk() {
  const a = DICT[Math.floor(Math.random() * DICT.length)]; const prev = {}, seen = {}, q = [a]; seen[a] = 1;
  let far = a;
  for (let h = 0; h < q.length; h++) {
    const c = q[h];
    for (const n of neigh(c)) if (!seen[n]) { seen[n] = 1; prev[n] = c; q.push(n); }
  }
  let best = -1;
  for (const w of q) {
    let d = 0, t2 = w;
    while (prev[t2]) { t2 = prev[t2]; d++; }
    if (d > best && d < 9) { best = d; far = w; }
  }
  ladder = []; let c = far;
  while (c) { ladder.push(c); c = prev[c]; }
  ladder.reverse();
  if (ladder.length < 4) { mk(); return; }
  start = ladder[0]; goal = far; step2 = 0; hold = 0;
}
__init = mk; __rs = mk; __pd = mk;
function draw(t, dt) {
  step2 += dt * 3.2; const shown = Math.max(1, Math.floor(step2));
  if (shown > ladder.length + 2) { hold += dt; if (hold > 1.6) mk(); }
  ctx.fillStyle = '#111110'; ctx.fillRect(0, 0, W, H);
  const cx = W * 0.4, lh = Math.min(46, (H - 170) / Math.max(ladder.length, 5));
  const y0 = 100 + Math.max(0, (H - 170 - (ladder.length - 1) * lh) / 2); const adv = 22;
  ctx.strokeStyle = 'rgba(239,237,230,0.1)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(cx - 30, y0 - 12); ctx.lineTo(cx - 30, y0 + (ladder.length - 1) * lh + 22); ctx.stroke();
  ctx.font = '400 26px "JetBrains Mono", monospace';
  ladder.forEach(function (w, i) {
    if (i >= shown) {
      const y = y0 + i * lh; ctx.fillStyle = 'rgba(239,237,230,0.09)';
      for (let k = 0; k < 4; k++) ctx.fillRect(cx + k * adv, y - 8, adv * 0.6, 3); return;
    }
    const y = y0 + i * lh; let diff = -1;
    if (i > 0) for (let k = 0; k < 4; k++) if (w[k] !== ladder[i - 1][k]) diff = k; const newest = i === shown - 1;
    ctx.fillStyle = 'rgba(239,237,230,' + (newest ? '0.95' : '0.45') + ')';
    for (let k = 0; k < 4; k++) {
      const x = cx + k * adv;
      if (k === diff) {
        ctx.fillStyle = 'rgba(201,162,39,' + (newest ? '1' : '0.55') + ')'; ctx.fillRect(x - 5, y - 21, adv, 28);
        ctx.fillStyle = '#111110'; ctx.fillText(w[k], x, y); ctx.fillStyle = 'rgba(239,237,230,0.9)';
      } else ctx.fillText(w[k], x, y);
    }
    ctx.fillStyle = 'rgba(239,237,230,0.22)'; ctx.font = '9px "JetBrains Mono", monospace';
    ctx.fillText(String(i + 1).padStart(2, '0'), cx - 46, y - 2); ctx.font = '400 26px "JetBrains Mono", monospace';
  });
  ctx.font = '9.5px "JetBrains Mono", monospace'; ctx.fillStyle = 'rgba(239,237,230,0.42)';
  ctx.fillText('BREADTH FIRST', W - 210, 104);
  ctx.fillStyle = '#EFEDE6'; ctx.font = '400 30px "Instrument Serif", Georgia, serif';
  ctx.fillText(String(ladder.length) + ' rungs', W - 210, 142);
  ctx.fillStyle = 'rgba(239,237,230,0.42)'; ctx.font = '9.5px "JetBrains Mono", monospace';
  ctx.fillText('click for a new pair', W - 210, 166); ctx.fillText(DICT.length + ' words, 4 letters', W - 210, 184);
}`,
},
{
  n: 36, slug: 'reaction-time', title: 'Reaction', blurb: 'Wait for green, then click. Ten tries make a histogram you can read honestly.',
  tags: ['canvas', 'test'], pal: ['#07100C', '#E7F6EC', '#3EF08C', '#FF6B6B'], pair: 'sm', chrome: 'bar',
  script: `
let st = 0, clock = 0, armAt = 0, goMs = 0, res = 0, times = [], flash = 0;
__pd = function () {
  if (st === 1) { st = 4; return; }
  if (st === 2) {
    res = Math.round(performance.now() - goMs); times.push(res); if (times.length > 10) times.shift(); st = 3; return;
  }
  if (st === 0 || st === 3 || st === 4) { st = 1; armAt = clock + 1.4 + rnd(2.4); }
};
function draw(t, dt) {
  clock += dt;
  if (st === 1 && clock > armAt) { st = 2; goMs = performance.now(); }
  flash = lerp(flash, st === 2 ? 1 : 0, 0.25); const go = flash;
  ctx.fillStyle = go > 0.02 ? 'rgba(' + Math.round(lerp(7, 62, go)) + ',' + Math.round(lerp(16, 240, go)) + ',' + Math.round(lerp(12, 140, go)) + ',1)' : '#07100C';
  ctx.fillRect(0, 0, W, H); const ink = go > 0.5 ? '#07100C' : '#E7F6EC'; ctx.textAlign = 'center';
  if (st === 2) {
    ctx.fillStyle = ink; ctx.font = '700 ' + Math.round(Math.min(W * 0.16, 90)) + 'px "Instrument Sans", system-ui, sans-serif';
    ctx.fillText('CLICK', W / 2, H * 0.44);
  } else if (st === 1) {
    ctx.fillStyle = 'rgba(231,246,236,0.4)'; ctx.font = '500 16px "Instrument Sans", system-ui, sans-serif';
    ctx.fillText('hold', W / 2, H * 0.42);
  } else if (st === 3) {
    ctx.fillStyle = ink; ctx.font = '500 ' + Math.round(Math.min(W * 0.13, 74)) + 'px "Instrument Sans", system-ui, sans-serif';
    ctx.fillText(res + ' ms', W / 2, H * 0.4);
    ctx.fillStyle = 'rgba(231,246,236,0.45)'; ctx.font = '500 13px "Instrument Sans", system-ui, sans-serif';
    ctx.fillText('click for another', W / 2, H * 0.4 + 34);
  } else if (st === 4) {
    ctx.fillStyle = '#FF6B6B'; ctx.font = '500 26px "Instrument Sans", system-ui, sans-serif';
    ctx.fillText('too soon', W / 2, H * 0.42);
    ctx.fillStyle = 'rgba(231,246,236,0.4)'; ctx.font = '500 13px "Instrument Sans", system-ui, sans-serif';
    ctx.fillText('click to try again', W / 2, H * 0.42 + 26);
  } else {
    ctx.fillStyle = 'rgba(231,246,236,0.55)'; ctx.font = '500 16px "Instrument Sans", system-ui, sans-serif';
    ctx.fillText('click to arm the light', W / 2, H * 0.42);
  }
  ctx.textAlign = 'left'; const bx = 64, bw = W - 128, by = H - 72, bh = 96;
  ctx.strokeStyle = 'rgba(231,246,236,0.14)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by); ctx.stroke();
  ctx.strokeStyle = 'rgba(231,246,236,0.05)';
  ctx.beginPath(); ctx.moveTo(bx, by - bh / 3); ctx.lineTo(bx + bw, by - bh / 3);
  ctx.moveTo(bx, by - (bh * 2) / 3); ctx.lineTo(bx + bw, by - (bh * 2) / 3); ctx.stroke();
  const mx = Math.max(360, times.length ? Math.max.apply(null, times) : 360); const step2 = bw / 10;
  for (let i = 0; i < 10; i++) {
    const v = times[times.length - 10 + i]; if (v == null) continue; const h2 = (v / mx) * bh;
    ctx.fillStyle = i === 9 ? 'rgba(62,240,140,0.85)' : 'rgba(231,246,236,0.22)';
    ctx.fillRect(bx + i * step2 + step2 * 0.22, by - h2, step2 * 0.56, h2);
    ctx.fillStyle = 'rgba(231,246,236,0.4)'; ctx.font = '9px "JetBrains Mono", monospace';
    ctx.fillText(String(v), bx + i * step2 + step2 * 0.2, by - h2 - 6);
  }
  ctx.fillStyle = 'rgba(231,246,236,0.4)'; ctx.font = '9px "JetBrains Mono", monospace';
  ctx.fillText('last ten · 0–' + mx + ' ms', bx, by + 16);
  if (times.length > 1) {
    const sorted = times.slice().sort(function (a, b) { return a - b; });
    ctx.fillText('best ' + sorted[0] + '   median ' + sorted[Math.floor(sorted.length / 2)], bx + bw - 150, by + 16);
  }
}`,
},
{
  n: 37, slug: 'whack-a-mole', title: 'Hex Moles', blurb: 'They surface on a honeycomb and stay for a breath. Tap fast, keep the streak.',
  tags: ['game', 'canvas'], pal: ['#1A1026', '#F6E9FF', '#FF3D9A', '#5EEAD4'], pair: 'gs', chrome: 'corner',
  script: `const R = 25;
let hexes = [], moles = [], score = 0, streak = 0, best = 0, clock = 0, spawnT = 0, over = 0, sparks = [];
function mk() {
  hexes = []; moles = []; score = 0; streak = 0; best = 0; clock = 0; spawnT = 0; over = 0; sparks = [];
  const w = Math.sqrt(3) * R, vg = 1.5 * R;
  const cols = Math.floor((W - 120) / w), rows = Math.floor((H - 232) / vg);
  const ox = (W - cols * w) / 2 + w / 2, oy = 92 + R;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = ox + c * w + (r % 2 ? w / 2 : 0);
    if (x > 56 && x < W - 56) hexes.push({ x: x, y: oy + r * vg, m: -1, lit: 0 });
  }
}
__init = mk; __rs = mk;
function hexPath(x, y, rr) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i * TAU) / 6; i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath();
}
__pd = function () {
  if (over) { mk(); return; }
  let hit = -1;
  for (let i = 0; i < hexes.length; i++) if (hexes[i].m >= 0 && Math.hypot(P.x - hexes[i].x, P.y - hexes[i].y) < R * 0.95) { hit = i; break; }
  if (hit < 0) { streak = 0; return; }
  const h = hexes[hit];
  score++; streak++; best = Math.max(best, streak); h.lit = 1; moles.splice(h.m, 1); h.m = -1;
  for (let k = 0; k < 7; k++) sparks.push({ x: h.x, y: h.y, vx: rnd(3, -3), vy: rnd(2, -4), life: 1 });
};
function draw(t, dt) {
  if (!over) {
    clock += dt; spawnT -= dt;
    if (spawnT <= 0) {
      spawnT = Math.max(0.34, 0.72 - score * 0.008); const free = [];
      hexes.forEach(function (h, i) { if (h.m < 0) free.push(i); });
      if (free.length && moles.length < 4) { const i = free[Math.floor(Math.random() * free.length)]; hexes[i].m = moles.length; moles.push({ h: i, t: 0, life: 1.15 }); }
    }
    for (let i = moles.length - 1; i >= 0; i--) {
      const m = moles[i]; m.t += dt; if (m.t > m.life) { hexes[m.h].m = -1; moles.splice(i, 1); }
    }
    if (clock > 42) over = 1;
  }
  for (const h of hexes) h.lit *= Math.exp(-dt * 6);
  ctx.fillStyle = '#1A1026'; ctx.fillRect(0, 0, W, H);
  const hov = P.moved ? hexes.findIndex(function (h) { return Math.hypot(P.x - h.x, P.y - h.y) < R * 0.92; }) : -1;
  hexes.forEach(function (h, i) {
    hexPath(h.x, h.y, R * 0.92);
    ctx.fillStyle = i === hov ? 'rgba(246,233,255,0.09)' : 'rgba(246,233,255,0.035)'; ctx.fill();
    ctx.strokeStyle = 'rgba(246,233,255,' + (0.1 + h.lit * 0.35) + ')'; ctx.lineWidth = 1; ctx.stroke();
  });
  for (const m of moles) {
    const h = hexes[m.h], rise = 1 - Math.pow(1 - Math.min(1, m.t * 6), 3), r = R * 0.52 * rise;
    ctx.fillStyle = '#FF3D9A'; ctx.beginPath(); ctx.arc(h.x, h.y + R * 0.1 * (1 - rise), r, 0, TAU); ctx.fill();
    if (rise > 0.6) {
      ctx.fillStyle = '#1A1026'; ctx.beginPath(); ctx.arc(h.x - r * 0.32, h.y - r * 0.2, r * 0.13, 0, TAU); ctx.arc(h.x + r * 0.32, h.y - r * 0.2, r * 0.13, 0, TAU); ctx.fill();
      ctx.fillStyle = '#5EEAD4'; ctx.beginPath(); ctx.arc(h.x, h.y + r * 0.25, r * 0.12, 0, TAU); ctx.fill();
    }
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const sp = sparks[i]; sp.x += sp.vx; sp.y += sp.vy; sp.vy += 0.13; sp.life -= dt * 2.2;
    if (sp.life <= 0) { sparks.splice(i, 1); continue; }
    ctx.fillStyle = 'rgba(94,234,212,' + sp.life.toFixed(2) + ')'; ctx.fillRect(sp.x, sp.y, 3, 3);
  }
  ctx.fillStyle = 'rgba(246,233,255,0.45)'; ctx.font = '9.5px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
  ctx.fillText('SCORE ' + score + '   STREAK ' + streak + '   ' + Math.max(0, Math.ceil(42 - clock)) + 's', W - 26, 48);
  if (over) {
    ctx.fillStyle = 'rgba(246,233,255,0.85)'; ctx.font = '500 24px "Space Grotesk", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(score + ' hit — longest run ' + best, W / 2 + 90, H / 2);
    ctx.fillStyle = 'rgba(246,233,255,0.45)'; ctx.font = '500 12px "Space Grotesk", sans-serif';
    ctx.fillText('click to go again', W / 2 + 90, H / 2 + 26);
  }
  ctx.textAlign = 'left';
}
`,
},
{
  n: 38, slug: 'digit-span', title: 'Digit Span', blurb: 'Digits arrive one at a time. Give them back in order and the next round is longer.',
  tags: ['test', 'canvas'], pal: ['#0A0A0A', '#F2EFE9', '#FFB020', '#3B82F6'], pair: 'ms', chrome: 'side',
  script: `
let seq = [], level = 3, idx = 0, st = 'idle', timer = 0, input = '', best = 3, spin = 0, msg = '', wait = 0.8;
function next() {
  seq = []; for (let i = 0; i < level; i++) seq.push(Math.floor(Math.random() * 10));
  idx = -1; st = 'show'; timer = 0.45; input = ''; msg = '';
}
__init = function () { next(); };
function pad() {
  const w = 62, h = 52, gx = W - 250, gy = 146; const out = [];
  for (let i = 0; i < 10; i++) {
    const c = i === 9 ? 1 : i % 3, r = i === 9 ? 3 : Math.floor(i / 3);
    out.push({ d: String((i + 1) % 10), x: gx + c * w, y: gy + r * h, w: w - 8, h: h - 8 }); }
  return out; }
__pd = function () {
  if (st === 'fail') { level = 3; next(); return; }
  if (st !== 'type') return;
  for (const k of pad()) {
    if (P.x > k.x && P.x < k.x + k.w && P.y > k.y && P.y < k.y + k.h) {
      if (input.length < level) input += k.d;
      if (input.length === level) {
        if (input === seq.join('')) { best = Math.max(best, level); level++; next(); }
        else { st = 'fail'; msg = 'it was ' + seq.join(''); }
      }
      return;
    }
  }
};
function draw(t, dt) {
  spin += dt;
  if (st === 'show') {
    timer -= dt;
    if (timer <= 0) {
      idx++;
      if (idx >= seq.length) { st = 'type'; }
      else timer = 0.72;
    }
  } else if (st === 'idle') { wait -= dt; if (wait <= 0) next(); }
  ctx.fillStyle = '#0A0A0A'; ctx.fillRect(0, 0, W, H);
  const cx = W * 0.32, cy = H * 0.5, rr = Math.min(120, H * 0.26);
  ctx.strokeStyle = 'rgba(242,239,233,0.1)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.stroke(); ctx.strokeStyle = 'rgba(242,239,233,0.05)';
  ctx.beginPath(); ctx.arc(cx, cy, rr * 1.32, 0, TAU); ctx.stroke();
  const show = st === 'show' && idx >= 0 && idx < seq.length;
  if (show && timer > 0.12) {
    const a = cl((0.72 - timer) / 0.2, 0, 1); ctx.fillStyle = 'rgba(255,176,32,' + (0.1 + a * 0.12) + ')';
    ctx.beginPath(); ctx.arc(cx, cy, rr * 1.05, 0, TAU); ctx.fill(); ctx.fillStyle = '#FFB020';
    ctx.font = '500 ' + Math.round(rr * 0.95) + 'px "JetBrains Mono", monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(seq[idx]), cx, cy + 4);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  } else if (st === 'type' || st === 'fail') {
    ctx.fillStyle = 'rgba(242,239,233,0.85)';
    ctx.font = '500 ' + Math.round(rr * 0.62) + 'px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText(input.split('').join(' '), cx, cy + rr * 0.2); ctx.textAlign = 'left';
    if (st === 'fail') {
      ctx.fillStyle = '#FFB020'; ctx.font = '500 13px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText(msg + ' — click to restart at 3', cx, cy + rr + 58); ctx.textAlign = 'left';
    }
  }
  ctx.strokeStyle = 'rgba(242,239,233,0.14)'; ctx.lineWidth = 2; ctx.beginPath();
  ctx.arc(cx, cy, rr, -Math.PI / 2, -Math.PI / 2 + (idx + 1) / level * TAU); ctx.stroke();
  for (const k of pad()) {
    const on = st === 'type';
    ctx.strokeStyle = on ? 'rgba(242,239,233,0.22)' : 'rgba(242,239,233,0.08)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(k.x, k.y, k.w, k.h, 8); ctx.stroke();
    ctx.fillStyle = on ? 'rgba(242,239,233,0.75)' : 'rgba(242,239,233,0.22)';
    ctx.font = '500 17px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText(k.d, k.x + k.w / 2, k.y + k.h / 2 + 6); ctx.textAlign = 'left';
  }
  ctx.fillStyle = 'rgba(242,239,233,0.42)'; ctx.font = '9.5px "JetBrains Mono", monospace';
  ctx.fillText('SPAN ' + level + '   BEST ' + best, 52, 88); ctx.fillStyle = 'rgba(242,239,233,0.28)';
  ctx.fillText(st === 'show' ? 'watch' : st === 'type' ? 'type it back' : 'span test', 52, 106);
}`,
},
{
  n: 39, slug: 'barcode', title: 'Code 39', blurb: 'Type and the bars redraw. Wide and narrow, nine elements a character, no guessing.',
  tags: ['tool', 'type'], pal: ['#F7F5EF', '#131211', '#2B7A78', '#B8B2A7'], pair: 'sm', chrome: 'bar',
  script: `
const TBL = { '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', 'A': 'wnnnnwnnw', 'B': 'nnwnnwnnw', 'C': 'wnwnnwnnn', 'D': 'nnnnwwnnw', 'E': 'wnnnwwnnn', 'F': 'nnwnwwnnn', 'G': 'nnnnnwwnw', 'H': 'wnnnnwwnn', 'I': 'nnwnnwwnn', 'J': 'nnnnwwwnn', 'K': 'wnnnnnnww', 'L': 'nnwnnnnww', 'M': 'wnwnnnnwn', 'N': 'nnnnwnnww', 'O': 'wnnnwnnwn', 'P': 'nnwnwnnwn', 'Q': 'nnnnnnwww', 'R': 'wnnnnnwwn', 'S': 'nnwnnnwwn', 'T': 'nnnnwnwwn', 'U': 'wwnnnnnnw', 'V': 'nwwnnnnnw', 'W': 'wwwnnnnnn', 'X': 'nwnnwnnnw', 'Y': 'wwnnwnnnn', 'Z': 'nwwnwnnnn', '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', '\$': 'nwnwnwnnn', '/': 'nwnwnnnwn', '+': 'nwnnnwnwn', '%': 'nnnwnwnwn', '*': 'nwnnwnwnn' };
let text = 'ATLAS-100', scan = 0;
__init = function () {
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Backspace') { text = text.slice(0, -1); return; }
    const c = e.key.toUpperCase(); if (c.length === 1 && TBL[c] && text.length < 22) text += c;
  });
};
__pd = function () {
  const opts = ['ATLAS-100', 'BATCH B · 21-40', 'CODE 39', 'HANDGLOVES', 'NO NETWORK'];
  text = opts[(opts.indexOf(text) + 1) % opts.length];
};
function bars() {
  const out = []; const chars = ('*' + text + '*').split('');
  chars.forEach(function (c, ci) {
    const p = TBL[c] || TBL['-'];
    for (let i = 0; i < 9; i++) {
      const wide = p[i] === 'w'; out.push({ bar: i % 2 === 0, w: wide ? 3 : 1, at: ci });
      if (i % 2 === 1 && !(i === 8 && ci === chars.length - 1)) out.push({ bar: true, w: wide ? 3 : 1, at: -1 });
    }
  });
  return out;
}
function draw(t, dt) {
  scan = (t * 0.42) % 1.35 - 0.15; ctx.fillStyle = '#F7F5EF'; ctx.fillRect(0, 0, W, H); const list = bars();
  let total = 0; list.forEach(function (b) { total += b.w; }); total += 20;
  const x0 = 60, avail = W - 120, mod = avail / total; const h = Math.min(210, H * 0.44), y0 = H * 0.34;
  let x = x0 + mod * 10; const sx = x0 + avail * scan; ctx.fillStyle = '#131211';
  list.forEach(function (b) {
    if (b.bar) {
      const near = Math.abs(x - sx) < 14; ctx.fillStyle = near ? '#2B7A78' : '#131211';
      const guard = b.at === -1 && false;
      ctx.fillRect(x, y0 + (guard ? -10 : 0), Math.max(0.8, b.w * mod), h + (guard ? 20 : 0));
    }
    x += b.w * mod;
  });
  ctx.fillStyle = 'rgba(19,18,17,0.9)'; ctx.fillRect(sx, y0 - 16, 1, h + 32); const tw = ctx.measureText(text).width;
  ctx.font = '400 22px "JetBrains Mono", monospace'; const tw2 = ctx.measureText(text).width;
  ctx.fillStyle = '#131211'; ctx.fillText(text.split('').join('\u2009'), W / 2 - tw2 / 2 - 6, y0 + h + 40);
  ctx.font = '9.5px "JetBrains Mono", monospace'; ctx.fillStyle = 'rgba(19,18,17,0.5)';
  ctx.fillText(total - 20 + ' MODULES   ' + text.length + ' CHARS   CODE 39', x0, H - 76);
  ctx.fillStyle = 'rgba(19,18,17,0.35)'; ctx.fillText('type to rewrite · click for a preset', x0, H - 58);
  ctx.textAlign = 'right'; ctx.fillText(scan > 0 && scan < 1 ? 'scanning' : 'idle', W - 60, H - 58);
  ctx.textAlign = 'left';
}`,
},
{
  n: 40, slug: 'metronome', title: 'Metronome', blurb: '96 to the minute until you tap a faster one. Four beats, and the first one carries.',
  tags: ['instrument', 'canvas'], pal: ['#140F1B', '#F0E6D8', '#C9A66B', '#E0557A'], pair: 'sg', chrome: 'corner',
  script: `
let bpm = 96, clock = 0, beat = 0, acc = [3, 1, 1, 1], taps = [], lit = [0, 0, 0, 0], swing = 0;
const NAMES = [[0, 'largo'], [66, 'adagio'], [76, 'andante'], [108, 'moderato'], [132, 'allegro'], [168, 'presto']];
function tapAt(x, y) {
  for (let i = 0; i < 4; i++) {
    if (x > W - 244 + i * 40 && x < W - 244 + i * 40 + 32 && y > H - 106 && y < H - 74) {
      acc[i] = acc[i] > 1 ? 1 : 3; return true;
    }
  }
  return false;
}
__pd = function () {
  if (tapAt(P.x, P.y)) return; taps.push(performance.now()); if (taps.length > 6) taps.shift();
  if (taps.length > 2) {
    const d = []; for (let i = 1; i < taps.length; i++) d.push(taps[i] - taps[i - 1]);
    d.sort(function (a, b) { return a - b; }); const med = d[Math.floor(d.length / 2)];
    if (med > 200) bpm = cl(Math.round(60000 / med), 40, 208);
  }
};
function draw(t, dt) {
  clock += dt; const per = 60 / bpm, phase = (clock % per) / per; const b = Math.floor(clock / per) % 4;
  if (b !== beat) { beat = b; lit[beat] = acc[beat] / 3; }
  for (let i = 0; i < 4; i++) lit[i] *= Math.exp(-dt * 5); ctx.fillStyle = '#140F1B'; ctx.fillRect(0, 0, W, H);
  const px2 = W * 0.34, py2 = H * 0.2, L = Math.min(H * 0.56, 300); const ang = -Math.cos(phase * Math.PI) * 0.46;
  ctx.strokeStyle = 'rgba(240,230,216,0.16)'; ctx.lineWidth = 1;
  for (let i = -6; i <= 6; i++) {
    const a = (i / 12) * 0.92 - Math.PI / 2; ctx.beginPath();
    ctx.moveTo(px2 + Math.cos(a) * L * 0.7, py2 + Math.sin(a) * L * 0.7);
    ctx.lineTo(px2 + Math.cos(a) * L * 0.82, py2 + Math.sin(a) * L * 0.82); ctx.stroke();
  }
  const ex = px2 + Math.sin(ang) * L, ey = py2 + Math.cos(ang) * L;
  ctx.strokeStyle = '#C9A66B'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(px2, py2); ctx.lineTo(ex, ey); ctx.stroke(); const wt = 0.28; ctx.fillStyle = '#F0E6D8';
  ctx.beginPath(); ctx.arc(px2 + Math.sin(ang) * L * wt, py2 + Math.cos(ang) * L * wt, 9, 0, TAU); ctx.fill();
  ctx.fillStyle = '#E0557A'; ctx.beginPath(); ctx.arc(px2, py2, 6, 0, TAU); ctx.fill(); ctx.lineCap = 'butt';
  const name = NAMES.filter(function (n) { return bpm >= n[0]; }).pop()[1];
  ctx.fillStyle = 'rgba(240,230,216,0.45)'; ctx.font = '9.5px "JetBrains Mono", monospace';
  ctx.fillText('BPM · ' + name.toUpperCase(), W * 0.62, H * 0.3);
  ctx.fillStyle = '#F0E6D8'; ctx.font = '400 ' + Math.round(Math.min(W * 0.14, 84)) + 'px "Instrument Serif", Georgia, serif';
  ctx.fillText(String(bpm), W * 0.62, H * 0.3 + 78);
  ctx.fillStyle = 'rgba(240,230,216,0.4)'; ctx.font = '9.5px "JetBrains Mono", monospace';
  ctx.fillText('4 / 4   ·   tap anywhere to set', W * 0.62, H * 0.3 + 100);
  for (let i = 0; i < 4; i++) {
    const x = W * 0.62 + i * 22, y = H * 0.3 + 136;
    ctx.strokeStyle = acc[i] > 1 ? '#C9A66B' : 'rgba(201,166,107,0.35)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(x, y, 5.5, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(224,85,122,' + lit[i].toFixed(2) + ')';
    ctx.beginPath(); ctx.arc(x, y, 5.5 * lit[i], 0, TAU); ctx.fill();
  }
  ctx.fillStyle = 'rgba(240,230,216,0.35)'; ctx.font = '9px "JetBrains Mono", monospace';
  ctx.fillText('BEATS', W * 0.62, H * 0.3 + 162);
  for (let i = 0; i < 4; i++) {
    const x = W - 244 + i * 40; ctx.strokeStyle = 'rgba(240,230,216,0.18)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(x, H - 106, 32, 32, 4); ctx.stroke();
    ctx.fillStyle = acc[i] > 1 ? '#C9A66B' : 'rgba(240,230,216,0.12)';
    ctx.beginPath(); ctx.roundRect(x + 5, H - 101, 22, 22, 3); ctx.fill();
    ctx.fillStyle = acc[i] > 1 ? '#140F1B' : 'rgba(240,230,216,0.5)'; ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText(String(i + 1), x + 13, H - 86);
  }
  ctx.fillStyle = 'rgba(240,230,216,0.35)'; ctx.font = '9px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
  ctx.fillText('ACCENT', W - 244, H - 114); ctx.textAlign = 'left';
}`,
},
];
