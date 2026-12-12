// 041–060 — physical toys and simulations
export const list = [
{
  n: 41, slug: 'cloth-in-wind', title: 'Cloth in Wind', blurb: 'A flag pinned at one edge, folding against a wind that will not settle.',
  tags: ['canvas', 'physics'], pal: ['#101418', '#D8DEE6', '#C2A15B', '#6E8CA0'], pair: 'sg', chrome: 'side',
  script: `
const GX = 30, GY = 18;
let ps = [], cs = [], gust = 0.3, clock = 0;
function mk() {
  const w = Math.min(W * 0.58, 430), h = Math.min(H * 0.4, 250);
  const ox = W * 0.44 - w * 0.5, oy = H * 0.5 - h * 0.42;
  ps = []; cs = [];
  for (let y = 0; y <= GY; y++) for (let x = 0; x <= GX; x++) {
    const px = ox + (x / GX) * w, py = oy + (y / GY) * h;
    ps.push({ x: px, y: py, z: 0, ox: px, oy: py, oz: 0, pin: x === 0 });
  }
  const id = (x, y) => y * (GX + 1) + x;
  const add = (a, b, k) => {
    const A = ps[a], B = ps[b];
    cs.push([a, b, Math.hypot(B.x - A.x, B.y - A.y, B.z - A.z), k]);
  };
  for (let y = 0; y <= GY; y++) for (let x = 0; x <= GX; x++) {
    if (x < GX) add(id(x, y), id(x + 1, y), 1);
    if (y < GY) add(id(x, y), id(x, y + 1), 1);
    if (x < GX && y < GY) { add(id(x, y), id(x + 1, y + 1), 0.7); add(id(x + 1, y), id(x, y + 1), 0.7); }
    if (x < GX && y < GY - 1) add(id(x, y), id(x, y + 2), 0.12);
  }
}
__init = mk; __rs = mk;
function step(dt) {
  gust += ((P.down ? 1 : 0.3) - gust) * 0.035;
  for (const p of ps) {
    if (p.pin) continue;
    const vx = (p.x - p.ox) * 0.982, vy = (p.y - p.oy) * 0.982, vz = (p.z - p.oz) * 0.982;
    p.ox = p.x; p.oy = p.y; p.oz = p.z;
    const free = 1;
    const turb = Math.sin(clock * 2.2 + p.oy * 0.014 + p.ox * 0.004) * 0.55 + Math.sin(clock * 5.7 + p.oy * 0.05 + p.x * 0.008) * 0.35;
    let ax = (620 + gust * 1900) * (0.62 + turb * 0.7);
    let ay = 70 + 150 * turb;
    let az = 420 * turb + Math.sin(clock * 11 + p.ox * 0.055 + p.oy * 0.04) * 480 * gust;
    if (P.moved) {
      const ddx = p.x - P.x, ddy = p.y - P.y, d2 = ddx * ddx + ddy * ddy;
      if (d2 < 22000) { const d = Math.sqrt(d2) + 1; ax += ddx / d * 1200; ay += ddy / d * 800; az += 1800; }
    }
    p.x += vx + ax * dt * dt;
    p.y += vy + ay * dt * dt;
    p.z += vz + az * dt * dt;
    p.z = cl(p.z, -200, 200);
  }
  for (let it = 0; it < 4; it++) for (const c of cs) {
    const A = ps[c[0]], B = ps[c[1]];
    const dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z;
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
    const k = (d - c[2]) / d * 0.5 * c[3] * 0.85;
    if (!A.pin) { A.x += dx * k; A.y += dy * k; A.z += dz * k; }
    if (!B.pin) { B.x -= dx * k; B.y -= dy * k; B.z -= dz * k; }
  }
}
const PX = (p) => p.x + p.z * 0.14;
const PY = (p) => p.y + p.z * 0.05;
function draw(t, dt) {
  clock = t;
  ctx.fillStyle = '#101418'; ctx.fillRect(0, 0, W, H);
  step(dt);
  const LX = -0.42, LY = -0.5, LZ = 0.76;
  const border = [];
  for (let x = 0; x <= GX; x++) border.push(ps[x]);
  for (let y = 1; y <= GY; y++) border.push(ps[y * (GX + 1) + GX]);
  for (let x = GX - 1; x >= 0; x--) border.push(ps[GY * (GX + 1) + x]);
  for (let y = GY - 1; y > 0; y--) border.push(ps[y * (GX + 1)]);
  ctx.beginPath();
  for (let i = 0; i < border.length; i++) { const p = border[i]; i ? ctx.lineTo(PX(p), PY(p)) : ctx.moveTo(PX(p), PY(p)); }
  ctx.closePath(); ctx.fillStyle = 'rgb(148,156,168)'; ctx.fill();
  for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) {
    const i = y * (GX + 1) + x;
    const a = ps[i], b = ps[i + 1], c = ps[i + GX + 1], d = ps[i + GX + 2];
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
    const vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    const sh = Math.abs((nx * LX + ny * LY + nz * LZ) / nl);
    const lit = cl(0.34 + sh * 0.62, 0.26, 1);
    const band = x > GX - 4 ? 1 : 0;
    const R = cl((band ? 206 : 214) * lit + 14, 0, 255) | 0;
    const G = cl((band ? 176 : 220) * lit + 12, 0, 255) | 0;
    const B = cl((band ? 104 : 228) * lit + 10, 0, 255) | 0;
    ctx.fillStyle = 'rgb(' + R + ',' + G + ',' + B + ')';
    ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.7;
    const qx = (a.x + b.x + c.x + d.x) / 4 + (a.z + b.z + c.z + d.z) * 0.035;
    const qy = (a.y + b.y + c.y + d.y) / 4;
    const grow = (px, py) => [qx + (px - qx) * 1.02, qy + (py - qy) * 1.02];
    const p1 = grow(PX(a), PY(a)), p2 = grow(PX(b), PY(b)), p3 = grow(PX(d), PY(d)), p4 = grow(PX(c), PY(c));
    ctx.beginPath();
    ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]);
    ctx.lineTo(p3[0], p3[1]); ctx.lineTo(p4[0], p4[1]);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#C2A15B';
  for (let y = 0; y <= GY; y += 2) {
    const p = ps[y * (GX + 1)];
    ctx.beginPath(); ctx.arc(PX(p), PY(p), 2.6, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(110,140,160,0.16)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(PX(ps[0]), PY(ps[0]) - 30); ctx.lineTo(PX(ps[0]), PY(ps[0])); ctx.stroke();
}`,
},
{
  n: 42, slug: 'slinky', title: 'Slinky', blurb: 'A spring that hangs under its own weight, stretches, and keeps ringing.',
  tags: ['canvas', 'physics'], pal: ['#0C0B10', '#CFCBE0', '#7FD1C1', '#E8D9B5'], pair: 'ms', chrome: 'corner',
  script: `
let m = [], top = { x: 0, y: 0 }, rest0 = 6, grab = -1;
function mk() {
  const n = 38;
  top = { x: W * 0.5, y: H * 0.15 };
  rest0 = 4.2;
  m = [];
  for (let i = 0; i < n; i++) m.push({ x: top.x + Math.sin(i * 0.09) * 10, y: top.y + rest0 * i, vx: 0, vy: 0 });
  m[0].pin = true;
}
__init = mk; __rs = mk;
__pd = function () {
  grab = -1;
  let bd = 4900;
  for (let i = 1; i < m.length; i++) {
    const d = (m[i].x - P.x) * (m[i].x - P.x) + (m[i].y - P.y) * (m[i].y - P.y);
    if (d < bd) { bd = d; grab = i; }
  }
};
__pu = function () { if (grab > 0) { m[grab].vx *= 0.2; m[grab].vy *= 0.2; } grab = -1; };
function step(dt) {
  const n = m.length, h = dt / 7, g = 700, K = 2800, Kb = 500;
  const fx = new Float32Array(n), fy = new Float32Array(n);
  for (let sub = 0; sub < 7; sub++) {
    for (let i = 0; i < n; i++) { fx[i] = 0; fy[i] = g; }
    for (let i = 0; i < n - 1; i++) {
      const a = m[i], b = m[i + 1];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      const f = (d - rest0) * K, ux = dx / d, uy = dy / d;
      const rv = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;
      const fv = f + rv * 34;
      fx[i] += ux * fv; fy[i] += uy * fv;
      fx[i + 1] -= ux * fv; fy[i + 1] -= uy * fv;
    }
    for (let i = 0; i < n - 2; i++) {
      const a = m[i], b = m[i + 2];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      const f = (d - rest0 * 2) * Kb;
      fx[i] += dx / d * f; fy[i] += dy / d * f;
      fx[i + 2] -= dx / d * f; fy[i + 2] -= dy / d * f;
    }
    for (let i = 0; i < n; i++) {
      const p = m[i];
      if (p.pin) { p.x = top.x; p.y = top.y; p.vx = 0; p.vy = 0; continue; }
      if (i === grab) { p.x = lerp(p.x, P.x, 0.55); p.y = lerp(p.y, P.y, 0.55); p.vx = 0; p.vy = 0; continue; }
      p.vx = cl((p.vx + fx[i] * h) * 0.998, -3000, 3000);
      p.vy = cl((p.vy + fy[i] * h) * 0.998, -3000, 3000);
      p.x += p.vx * h; p.y += p.vy * h;
    }
  }
}
function draw(t, dt) {
  ctx.fillStyle = '#0C0B10'; ctx.fillRect(0, 0, W, H);
  step(dt);
  const curve = [], n = m.length;
  for (let i = 0; i < n - 1; i++) {
    const a = m[i], b = m[i + 1];
    const seg = Math.min(30, Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 2.5)));
    for (let s = 0; s < seg; s++) curve.push({ x: lerp(a.x, b.x, s / seg), y: lerp(a.y, b.y, s / seg) });
  }
  curve.push({ x: m[n - 1].x, y: m[n - 1].y });
  for (let i = 3; i < curve.length - 3; i += 3) {
    const a = curve[i - 3], b = curve[i + 3];
    const ang = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2;
    const k = i / curve.length, rad = 16 - Math.abs(k - 0.5) * 7, ph = i * 0.5;
    ctx.beginPath(); ctx.ellipse(curve[i].x, curve[i].y, rad, rad * 0.24, ang, 0, TAU);
    ctx.strokeStyle = 'rgba(207,203,224,' + (0.1 + 0.13 * (0.5 + 0.5 * Math.sin(ph))) + ')';
    ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(curve[i].x, curve[i].y, rad, rad * 0.24, ang, Math.PI * 0.94, Math.PI * 2.06);
    ctx.strokeStyle = 'rgba(240,236,252,' + (0.26 + 0.42 * (0.5 + 0.5 * Math.sin(ph + 1.2))) + ')';
    ctx.lineWidth = 1.1; ctx.stroke();
  }
  ctx.fillStyle = '#7FD1C1';
  ctx.fillRect(top.x - 30, top.y - 12, 60, 4);
  ctx.fillRect(top.x - 3, top.y - 8, 6, 8);
  ctx.beginPath(); ctx.arc(m[n - 1].x, m[n - 1].y, 6, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(232,217,181,0.45)'; ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
  const len = Math.hypot(m[n - 1].x - top.x, m[n - 1].y - top.y);
  ctx.fillText('hang ' + Math.round(len) + 'px · 38 coils', W - 20, 32);
  ctx.textAlign = 'left';
}`,
},
{
  n: 43, slug: 'cut-rope', title: 'Cut Rope', blurb: 'Pull it, throw it, then click once to sever it. Every half falls on its own.',
  tags: ['canvas', 'physics'], pal: ['#0F0D14', '#EADFD3', '#FF8B5E', '#5BC0BE'], pair: 'gs', chrome: 'bar',
  script: `
let pts = [], links = [], grab = -1, travel = 0, hitX = 0, hitY = 0, cut = 0, clock = 0;
function mk() {
  const n = 42, x0 = W * 0.5, y0 = H * 0.1;
  pts = []; links = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + Math.sin(i * 0.16) * 26, y = y0 + i * ((H * 0.8) / 42);
    pts.push({ x, y, ox: x, oy: y, pin: i === 0 });
  }
  for (let i = 0; i < n - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    links.push({ a: i, b: i + 1, l: Math.hypot(b.x - a.x, b.y - a.y), on: true });
  }
}
__init = mk; __rs = mk;
__pd = function () {
  travel = 0; hitX = P.x; hitY = P.y;
  grab = -1;
  let bd = 3600;
  for (let i = 1; i < pts.length; i++) {
    const d = (pts[i].x - P.x) * (pts[i].x - P.x) + (pts[i].y - P.y) * (pts[i].y - P.y);
    if (d < bd) { bd = d; grab = i; }
  }
};
__pm = function () { travel += Math.hypot(P.x - (P.px || P.x), P.y - (P.py || P.y)); };
__pu = function () {
  if (travel < 40) {
    let bi = -1, bd = 1e9;
    for (let i = 0; i < links.length; i++) {
      if (!links[i].on) continue;
      const a = pts[links[i].a], b = pts[links[i].b];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const d = (mx - hitX) * (mx - hitX) + (my - hitY) * (my - hitY);
      if (d < bd) { bd = d; bi = i; }
    }
    if (bi >= 0 && bd < 9000) { links[bi].on = false; cut = 1; }
  }
  grab = -1;
};
function step(dt) {
  const g = 980;
  for (const p of pts) {
    if (p.pin) continue;
    const vx = (p.x - p.ox) * 0.99, vy = (p.y - p.oy) * 0.99;
    p.ox = p.x; p.oy = p.y;
    let ax = Math.sin(clock * 0.9 + p.y * 0.006) * 30, ay = g;
    if (P.moved) { const dx = p.x - P.x, dy = p.y - P.y, d2 = dx * dx + dy * dy; if (d2 < 7000) { const d = Math.sqrt(d2) + 1; ax += dx / d * 900; ay += dy / d * 900; } }
    p.x += vx + ax * dt * dt; p.y += vy + ay * dt * dt;
  }
  if (grab >= 0 && P.down) { const p = pts[grab]; p.x = lerp(p.x, P.x, 0.5); p.y = lerp(p.y, P.y, 0.5); }
  for (let it = 0; it < 6; it++) for (const l of links) {
    if (!l.on) continue;
    const A = pts[l.a], B = pts[l.b];
    const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1;
    const k = (d - l.l) / d * 0.5;
    if (!A.pin) { A.x += dx * k; A.y += dy * k; }
    if (!B.pin) { B.x -= dx * k; B.y -= dy * k; }
  }
}
function draw(t, dt) {
  clock = t;
  ctx.fillStyle = '#0F0D14'; ctx.fillRect(0, 0, W, H);
  step(dt);
  cut *= 0.94;
  const runs = [];
  let run = [];
  for (const l of links) { if (l.on) run.push(l); else if (run.length) { runs.push(run); run = []; } }
  if (run.length) runs.push(run);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const r of runs) {
    const path = (dx, dy) => {
      ctx.beginPath();
      ctx.moveTo(pts[r[0].a].x + dx, pts[r[0].a].y + dy);
      for (const l of r) ctx.lineTo(pts[l.b].x + dx, pts[l.b].y + dy);
    };
    path(8, 10); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 10; ctx.stroke();
    path(0, 0); ctx.strokeStyle = 'rgba(234,223,211,0.95)'; ctx.lineWidth = 9; ctx.stroke();
    path(-1.5, -2.5); ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 2.6; ctx.stroke();
  }
  for (let i = 0; i < pts.length; i++) {
    if (links.some((l) => l.on && (l.a === i || l.b === i))) continue;
    const p = pts[i];
    ctx.strokeStyle = 'rgba(255,139,94,' + (0.5 + cut * 0.5) + ')';
    ctx.lineWidth = 1.4;
    for (let k = 0; k < 3; k++) {
      const a = Math.sin(i * 7 + k * 2.1 + t * 3) * 6;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(a) * 9, p.y + 6 + k * 3); ctx.stroke();
    }
  }
  ctx.fillStyle = '#5BC0BE';
  const a0 = pts[0];
  ctx.beginPath(); ctx.arc(a0.x, a0.y, 4, 0, TAU); ctx.fill();
  const tip = pts[pts.length - 1];
  ctx.strokeStyle = 'rgba(91,192,190,0.85)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(tip.x, tip.y + 6, 7, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(234,223,211,0.12)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, H * 0.92); ctx.lineTo(W, H * 0.92); ctx.stroke();
  ctx.fillStyle = 'rgba(234,223,211,0.38)'; ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
  ctx.fillText('drag to pull · click to cut', W - 20, H - 18);
  ctx.textAlign = 'left';
}`,
},
{
  n: 44, slug: 'jelly-block', title: 'Jelly Block', blurb: 'A slab of gelatin on a lattice of springs. Squeeze it and it argues back.',
  tags: ['canvas', 'physics'], pal: ['#120C1D', '#F2E9FF', '#FF5EA8', '#38E8C6'], pair: 'sm', chrome: 'corner',
  script: `
const N = 9;
let p = [], sp = [], A0 = 1, base = { x: 0, y: 0, r: 0 }, clock = 0;
function mk() {
  p = []; sp = [];
  base = { x: W * 0.5, y: H * 0.54, r: Math.min(W, H) * 0.24 };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / (N - 1) - 0.5, v = y / (N - 1) - 0.5;
    const px = base.x + u * base.r * 1.8, py = base.y + v * base.r * 1.55;
    p.push({ x: px, y: py, ox: px, oy: py });
  }
  const id = (x, y) => y * N + x;
  const add = (a, b, k) => { const A = p[a], B = p[b]; sp.push([a, b, Math.hypot(B.x - A.x, B.y - A.y), k]); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (x < N - 1) add(id(x, y), id(x + 1, y), 1);
    if (y < N - 1) add(id(x, y), id(x, y + 1), 1);
    if (x < N - 1 && y < N - 1) { add(id(x, y), id(x + 1, y + 1), 0.7); add(id(x + 1, y), id(x, y + 1), 0.7); }
  }
  A0 = base.r * base.r * 2.6;
}
__init = mk; __rs = mk;
function step(dt) {
  for (const q of p) {
    const vx = (q.x - q.ox) * 0.94, vy = (q.y - q.oy) * 0.94;
    q.ox = q.x; q.oy = q.y;
    let ax = 0, ay = 90;
    if (P.down || P.moved) {
      const dx = q.x - P.x, dy = q.y - P.y, d2 = dx * dx + dy * dy;
      if (d2 < 12000) { const d = Math.sqrt(d2) + 1, f = (P.down ? 2600 : 700) * (1 - d2 / 12000); ax += dx / d * f; ay += dy / d * f; }
    }
    q.x += vx + ax * dt * dt; q.y += vy + ay * dt * dt;
  }
  for (let it = 0; it < 5; it++) {
    for (const c of sp) {
      const A = p[c[0]], B = p[c[1]];
      const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1;
      const k = (d - c[2]) / d * 0.5 * c[3];
      A.x += dx * k; A.y += dy * k; B.x -= dx * k; B.y -= dy * k;
    }
    let area = 0;
    for (let i = 0; i < N; i++) {
      const a = p[i], b = p[(i + 1) % N] || a;
      area += (p[i].x * p[N * N - N + i].y - p[N * N - N + i].x * p[i].y);
    }
    area = Math.abs(area) * 0.5;
    const push = cl((A0 - area) / A0, -0.5, 0.5) * 0.35;
    for (const q of p) {
      const dx = q.x - base.x, dy = q.y - base.y, d = Math.hypot(dx, dy) || 1;
      q.x += dx / d * push; q.y += dy / d * push;
    }
  }
}
function draw(t, dt) {
  ctx.fillStyle = '#120C1D'; ctx.fillRect(0, 0, W, H);
  step(dt);
  clock = t;
  const ring = [];
  for (let x = 0; x < N; x++) ring.push(p[x]);
  for (let y = 1; y < N; y++) ring.push(p[y * N + N - 1]);
  for (let x = N - 2; x >= 0; x--) ring.push(p[(N - 1) * N + x]);
  for (let y = N - 2; y > 0; y--) ring.push(p[y * N]);
  ctx.beginPath();
  for (let i = 0; i <= ring.length; i++) {
    const a = ring[i % ring.length], b = ring[(i + 1) % ring.length];
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    i ? ctx.quadraticCurveTo(a.x, a.y, mx, my) : ctx.moveTo(mx, my);
  }
  const g = ctx.createLinearGradient(base.x - base.r, base.y - base.r, base.x + base.r, base.y + base.r);
  g.addColorStop(0, 'rgba(255,94,168,0.92)');
  g.addColorStop(0.55, 'rgba(196,60,150,0.75)');
  g.addColorStop(1, 'rgba(56,232,198,0.72)');
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  const gl = ctx.createRadialGradient(base.x - base.r * 0.55, base.y - base.r * 0.6, 2, base.x - base.r * 0.4, base.y - base.r * 0.45, base.r * 0.9);
  gl.addColorStop(0, 'rgba(255,255,255,0.42)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gl; ctx.fillRect(base.x - base.r * 2, base.y - base.r * 2, base.r * 4, base.r * 4);
  ctx.strokeStyle = 'rgba(242,233,255,0.16)'; ctx.lineWidth = 0.7;
  for (const c of sp) {
    const a = p[c[0]], b = p[c[1]];
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  for (let i = 0; i <= ring.length; i++) {
    const a = ring[i % ring.length], b = ring[(i + 1) % ring.length];
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    i ? ctx.quadraticCurveTo(a.x, a.y, mx, my) : ctx.moveTo(mx, my);
  }
  ctx.strokeStyle = 'rgba(242,233,255,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = 'rgba(242,233,255,0.45)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('9×9 lattice · hold to press', 22, H - 22);
}`,
},
{
  n: 45, slug: 'stirred-pool', title: 'Stirred Pool', blurb: 'Six hundred particles resolved by position, not force. Hold and circle to stir.',
  tags: ['canvas', 'simulation', 'fluid'], pal: ['#071014', '#DCEAF2', '#46C2FF', '#FFB03A'], pair: 'gs', chrome: 'bar',
  script: `
const d0 = 13, Hh = 26;
let n = 0, px, py, vx, vy, ox, oy, heads, next, rad, gwt = 0, ght = 0, pad = 26, spCool, spWarm, off, oc;
function blob(r, g, b) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 31);
  gr.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',0.9)');
  gr.addColorStop(0.42, 'rgba(' + r + ',' + g + ',' + b + ',0.4)');
  gr.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  return c;
}
function mk() {
  n = W > 700 ? 620 : 380;
  px = new Float32Array(n); py = new Float32Array(n);
  vx = new Float32Array(n); vy = new Float32Array(n);
  ox = new Float32Array(n); oy = new Float32Array(n);
  next = new Int32Array(n);
  rad = new Float32Array(n);
  gwt = Math.ceil(W / Hh) + 2; ght = Math.ceil(H / Hh) + 2;
  heads = new Int32Array(gwt * ght);
  const cols = Math.max(10, Math.floor((W - pad * 2) / d0));
  for (let i = 0; i < n; i++) {
    px[i] = pad + 8 + (i % cols) * d0 + rnd(d0 * 0.7);
    py[i] = H - pad - 10 - Math.floor(i / cols) * d0 + rnd(d0 * 0.7);
  }
  for (let i = 0; i < n; i++) rad[i] = rnd(6.6, 5.6);
  spCool = blob(126, 214, 255); spWarm = blob(255, 176, 58);
  off = document.createElement('canvas');
  off.width = Math.ceil(W * 0.5); off.height = Math.ceil(H * 0.5); oc = off.getContext('2d');
}
__init = mk; __rs = mk;
function stir(f) {
  for (let i = 0; i < n; i++) {
    const dx = px[i] - P.x, dy = py[i] - P.y, d = Math.hypot(dx, dy) + 1;
    if (d < 150) {
      const k = (1 - d / 150) * f;
      vx[i] += (-dy / d) * k; vy[i] += (dx / d) * k;
      if (P.down) { vx[i] += (dx / d) * k * 0.8; vy[i] += (dy / d) * k * 0.8; }
    }
  }
}
__pd = function () { stir(160); };
__pm = function () { if (P.down) stir(52); };
function draw(t, dt) {
  const step = Math.min(0.033, dt), g = 900;
  for (let i = 0; i < n; i++) {
    ox[i] = px[i]; oy[i] = py[i];
    vy[i] += g * step;
    vx[i] *= 0.994; vy[i] *= 0.994;
    px[i] += vx[i] * step; py[i] += vy[i] * step;
  }
  for (let it = 0; it < 3; it++) {
    heads.fill(-1);
    for (let i = 0; i < n; i++) {
      const c = cl((py[i] / Hh) | 0, 0, ght - 1) * gwt + cl((px[i] / Hh) | 0, 0, gwt - 1);
      next[i] = heads[c]; heads[c] = i;
    }
    for (let i = 0; i < n; i++) {
      const gx = cl((px[i] / Hh) | 0, 0, gwt - 1), gy = cl((py[i] / Hh) | 0, 0, ght - 1);
      for (let jy = -1; jy <= 1; jy++) for (let jx = -1; jx <= 1; jx++) {
        const X = gx + jx, Y = gy + jy;
        if (X < 0 || Y < 0 || X >= gwt || Y >= ght) continue;
        for (let j = heads[Y * gwt + X]; j >= 0; j = next[j]) {
          if (j <= i) continue;
          const dx = px[j] - px[i], dy = py[j] - py[i], r2 = dx * dx + dy * dy;
          if (r2 > Hh * Hh) continue;
          const r = Math.sqrt(r2) + 0.001, dd = rad[i] + rad[j];
          if (r < dd) {
            const f = (dd - r) / r * 0.45;
            px[i] -= dx * f; py[i] -= dy * f; px[j] += dx * f; py[j] += dy * f;
          } else if (it === 0) {
            const f = Math.min(0.3, (r - dd) / r * 0.05);
            px[i] += dx * f; py[i] += dy * f; px[j] -= dx * f; py[j] -= dy * f;
          }
        }
      }
    }
    for (let i = 0; i < n; i++) {
      px[i] = cl(px[i], pad, W - pad);
      py[i] = cl(py[i], pad, H - pad);
    }
  }
  let fast = 0;
  for (let i = 0; i < n; i++) {
    vx[i] = (px[i] - ox[i]) / step * 0.86;
    vy[i] = (py[i] - oy[i]) / step * 0.86;
    if (Math.hypot(vx[i], vy[i]) > 260) fast++;
  }
  oc.globalCompositeOperation = 'source-over';
  oc.clearRect(0, 0, off.width, off.height);
  oc.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const sp = Math.hypot(vx[i], vy[i]);
    oc.globalAlpha = 0.09 + cl(sp / 400, 0, 1) * 0.14;
    oc.drawImage(sp > 260 ? spWarm : spCool, px[i] / 2 - 14, py[i] / 2 - 14, 28, 28);
  }
  oc.globalAlpha = 1; oc.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#071014'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(off, 0, 0, W, H);
  for (let i = 0; i < n; i++) {
    const sp = Math.hypot(vx[i], vy[i]);
    const deep = cl((py[i] - H * 0.62) / (H * 0.36), 0, 1);
    ctx.fillStyle = 'rgba(' + Math.round(150 - deep * 70) + ',' + Math.round(226 - deep * 40) + ',' + Math.round(255 - deep * 20) + ',' + (0.3 - deep * 0.15) + ')';
    ctx.beginPath(); ctx.arc(px[i], py[i], rad[i] * 0.55, 0, TAU); ctx.fill();
    if (sp > 110) {
      ctx.fillStyle = 'rgba(255,196,110,' + cl(sp / 520, 0, 0.6) + ')';
      ctx.beginPath(); ctx.arc(px[i], py[i], 2, 0, TAU); ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(220,234,242,0.13)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(pad, pad); ctx.lineTo(pad, H - pad); ctx.lineTo(W - pad, H - pad); ctx.lineTo(W - pad, pad); ctx.stroke();
  ctx.fillStyle = 'rgba(220,234,242,0.4)'; ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
  ctx.fillText(n + ' particles · ' + d0 + 'px spacing · ' + fast + ' in motion', W - 20, H - 14);
  ctx.textAlign = 'left';
}`,
},
{
  n: 46, slug: 'smoke-plume', title: 'Smoke', blurb: 'A hot source at the floor. Buoyancy folds the plume into ribbons on the way up.',
  tags: ['canvas', 'simulation', 'fluid'], pal: ['#140F0C', '#F3E4CE', '#E0703A', '#8FA9A0'], pair: 'ms', chrome: 'corner',
  script: `
let NX = 0, NY = 0, u, v, d, u0, v0, d0, pr, dv, curl, img, off, oc;
function mk() {
  NX = cl(Math.floor(W / 4.6), 90, 190);
  NY = Math.max(44, Math.round(NX * H / W));
  const n = NX * NY;
  u = new Float32Array(n); v = new Float32Array(n); d = new Float32Array(n);
  u0 = new Float32Array(n); v0 = new Float32Array(n); d0 = new Float32Array(n);
  pr = new Float32Array(n); dv = new Float32Array(n); curl = new Float32Array(n);
  off = document.createElement('canvas'); off.width = NX; off.height = NY;
  oc = off.getContext('2d'); img = oc.createImageData(NX, NY);
  for (let i = 0; i < 150; i++) sim(1 / 60, 0, i * 1.7);
}
__init = mk; __rs = mk;
const IX = (x, y) => x + y * NX;
function advect(dst, src, uu, vv, dt) {
  for (let y = 1; y < NY - 1; y++) for (let x = 1; x < NX - 1; x++) {
    const i = IX(x, y);
    const nx = cl(x - uu[i] * dt, 0.6, NX - 1.6), ny = cl(y - vv[i] * dt, 0.6, NY - 1.6);
    const x0 = nx | 0, y0 = ny | 0, fx = nx - x0, fy = ny - y0;
    const a = src[IX(x0, y0)], b = src[IX(x0 + 1, y0)];
    const c = src[IX(x0, y0 + 1)], e = src[IX(x0 + 1, y0 + 1)];
    dst[i] = (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + e * fx) * fy;
  }
}
function confine(dt) {
  const a = 9;
  for (let y = 1; y < NY - 1; y++) for (let x = 1; x < NX - 1; x++) {
    const i = IX(x, y);
    curl[i] = 0.5 * ((v[i + 1] - v[i - 1]) - (u[i + NX] - u[i - NX]));
  }
  for (let y = 1; y < NY - 1; y++) for (let x = 1; x < NX - 1; x++) {
    const i = IX(x, y);
    let nx = 0.5 * (Math.abs(curl[i + 1]) - Math.abs(curl[i - 1]));
    let ny = 0.5 * (Math.abs(curl[i + NX]) - Math.abs(curl[i - NX]));
    const l = Math.hypot(nx, ny) + 1e-4;
    nx /= l; ny /= l;
    u[i] += a * dt * ny * curl[i];
    v[i] -= a * dt * nx * curl[i];
  }
}
function project(iters) {
  for (let y = 1; y < NY - 1; y++) for (let x = 1; x < NX - 1; x++) {
    const i = IX(x, y);
    dv[i] = -0.5 * (u[i + 1] - u[i - 1] + v[i + NX] - v[i - NX]);
    pr[i] = 0;
  }
  for (let k = 0; k < iters; k++) for (let y = 1; y < NY - 1; y++) for (let x = 1; x < NX - 1; x++) {
    const i = IX(x, y);
    pr[i] = (dv[i] + pr[i - 1] + pr[i + 1] + pr[i - NX] + pr[i + NX]) * 0.25;
  }
  for (let y = 1; y < NY - 1; y++) for (let x = 1; x < NX - 1; x++) {
    const i = IX(x, y);
    u[i] -= 0.5 * (pr[i + 1] - pr[i - 1]);
    v[i] -= 0.5 * (pr[i + NX] - pr[i - NX]);
  }
}
function sim(dt, t, seedT) {
  const tt = seedT === undefined ? t : seedT;
  const sx = NX * 0.5 + Math.sin(tt * 0.6) * NX * 0.035, sy = NY - 3;
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
    const i = IX(x, y), dx = (x - sx) / 2.6, dy = (y - sy) / 2.6;
    const g = Math.exp(-(dx * dx + dy * dy)) * (0.75 + 0.35 * Math.sin(tt * 2.3));
    d[i] += g * 4.4 * dt;
    v[i] -= g * 22 * dt;
    u[i] += Math.sin(tt * 1.7 + y * 0.22) * 1.3 * dt + Math.sin(tt * 3.1 + y * 0.06) * 0.7 * dt;
  }
  if (P.moved) {
    const mx = cl((P.x / W) * NX, 2, NX - 3) | 0, my = cl((P.y / H) * NY, 2, NY - 3) | 0;
    for (let j = -3; j <= 3; j++) for (let k = -3; k <= 3; k++) {
      const X = mx + k, Y = my + j;
      if (X < 1 || Y < 1 || X >= NX - 1 || Y >= NY - 1 || k * k + j * j > 10) continue;
      d[IX(X, Y)] = Math.min(1.8, d[IX(X, Y)] + 0.35);
      u[IX(X, Y)] = cl(u[IX(X, Y)] + (P.x - P.px) * 0.05, -40, 40);
      v[IX(X, Y)] = cl(v[IX(X, Y)] + (P.y - P.py) * 0.05, -40, 40);
    }
  }
  confine(dt);
  u0.set(u); v0.set(v); d0.set(d);
  advect(u, u0, u0, v0, dt); advect(v, v0, u0, v0, dt);
  project(16);
  advect(d, d0, u, v, dt);
  for (let x = 0; x < NX; x++) { u[IX(x, 0)] = 0; v[IX(x, 0)] = 0; u[IX(x, NY - 1)] = 0; v[IX(x, NY - 1)] = 0; }
  for (let y = 0; y < NY; y++) { u[IX(0, y)] = 0; v[IX(0, y)] = 0; u[IX(NX - 1, y)] = 0; v[IX(NX - 1, y)] = 0; }
  const damp = Math.pow(0.8, dt), vd = Math.pow(0.74, dt);
  for (let i = 0; i < NX * NY; i++) {
    d[i] = cl(d[i] * damp, 0, 2);
    u[i] = cl(u[i] * vd, -60, 60); v[i] = cl(v[i] * vd, -60, 60);
  }
}
function render() {
  for (let i = 0; i < NX * NY; i++) {
    const c = Math.min(1, d[i] * 0.8), w = Math.pow(c, 1.1), k = i * 4;
    img.data[k] = 20 + w * 226;
    img.data[k + 1] = 15 + w * 196;
    img.data[k + 2] = 12 + w * 148;
    img.data[k + 3] = 255;
  }
  oc.putImageData(img, 0, 0);
}
function draw(t, dt) {
  sim(dt, t);
  render();
  ctx.fillStyle = '#140F0C'; ctx.fillRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(off, 0, 0, W, H);
  const gl = ctx.createRadialGradient(W * 0.5, H, 2, W * 0.5, H, H * 0.45);
  gl.addColorStop(0, 'rgba(224,112,58,0.22)'); gl.addColorStop(1, 'rgba(224,112,58,0)');
  ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(243,228,206,0.42)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText(NX + '×' + NY + ' cells · pressure projection', 22, H - 22);
}`,
},
{
  n: 47, slug: 'snow-globe', title: 'Snow Globe', blurb: 'Tilt it and the snow finds a new floor. Shake it and it starts over.',
  tags: ['canvas', 'toy', 'physics'], pal: ['#0B1020', '#E8F1FF', '#9FD8FF', '#FF8FA3'], pair: 'sm', chrome: 'bar',
  script: `
let fl = [], G = { x: 0, y: 0 }, cx = 0, cy = 0, R = 0, tilt = 0, shake = 0;
function mk() {
  cx = W * 0.5; cy = H * 0.46; R = Math.min(W * 0.34, H * 0.34);
  fl = [];
  for (let i = 0; i < 260; i++) {
    const a = rnd(TAU), r = Math.sqrt(rnd(1)) * R * 0.92;
    fl.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, vx: 0, vy: 0, s: rnd(2.6, 0.9), ph: rnd(TAU) });
  }
}
__init = mk; __rs = mk;
__pd = function () {
  shake = 1;
  for (const f of fl) { f.vx += rnd(220, -220); f.vy += rnd(160, -260); }
};
function draw(t, dt) {
  shake *= 0.97;
  ctx.fillStyle = '#0B1020'; ctx.fillRect(0, 0, W, H);
  const tx = P.moved ? cl(P.x / W - 0.5, -0.5, 0.5) : Math.sin(t * 0.5) * 0.12;
  const ty = P.moved ? cl(P.y / H - 0.5, -0.5, 0.5) : 0.15;
  tilt += (tx * 0.22 - tilt) * 0.05;
  G.x += (tx * 620 - G.x) * 0.045;
  G.y += (ty * 420 + 420 - G.y) * 0.045;
  for (const f of fl) {
    f.vx += G.x * dt * 1.4; f.vy += G.y * dt * 1.4;
    f.vx += Math.sin(t * 1.4 + f.ph) * 16 * dt;
    f.vy += Math.cos(t * 1.1 + f.ph * 2) * 11 * dt;
    f.vx *= 0.975; f.vy *= 0.975;
    f.x += f.vx * dt; f.y += f.vy * dt;
    const d = Math.hypot(f.x, f.y), lim = R - f.s - 4;
    if (d > lim) {
      const nx = f.x / d, ny = f.y / d, dot = f.vx * nx + f.vy * ny;
      f.x = nx * lim; f.y = ny * lim;
      f.vx -= nx * dot * 1.4; f.vy -= ny * dot * 1.4;
      f.vx *= 0.86; f.vy *= 0.86;
    }
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  const gl = ctx.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.1, 0, 0, R * 1.05);
  gl.addColorStop(0, 'rgba(159,216,255,0.2)');
  gl.addColorStop(0.65, 'rgba(30,52,86,0.55)');
  gl.addColorStop(1, 'rgba(12,20,38,0.95)');
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fillStyle = gl; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(232,241,255,0.1)';
  ctx.beginPath(); ctx.moveTo(-R, R * 0.42); ctx.quadraticCurveTo(0, R * 0.08, R, R * 0.42); ctx.lineTo(R, R); ctx.lineTo(-R, R); ctx.fill();
  ctx.fillStyle = 'rgba(20,30,52,0.92)';
  ctx.beginPath(); ctx.moveTo(-R * 0.3, R * 0.55); ctx.lineTo(-R * 0.3, R * 0.34); ctx.lineTo(-R * 0.16, R * 0.18); ctx.lineTo(-R * 0.02, R * 0.34); ctx.lineTo(-R * 0.02, R * 0.55); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(159,216,255,0.55)';
  ctx.fillRect(-R * 0.2, R * 0.36, R * 0.05, R * 0.06);
  ctx.fillStyle = 'rgba(20,30,52,0.9)';
  for (let i = 0; i < 3; i++) {
    const bx = R * (0.18 + i * 0.14), by = R * 0.5, h = R * (0.3 - i * 0.04);
    ctx.beginPath(); ctx.moveTo(bx, by - h); ctx.lineTo(bx + h * 0.32, by); ctx.lineTo(bx - h * 0.32, by); ctx.closePath(); ctx.fill();
  }
  for (const f of fl) {
    ctx.fillStyle = 'rgba(232,241,255,' + (0.35 + f.s * 0.22) + ')';
    ctx.beginPath(); ctx.arc(f.x, f.y, f.s, 0, TAU); ctx.fill();
  }
  ctx.restore();
  const rg = ctx.createRadialGradient(-R * 0.34, -R * 0.4, R * 0.05, -R * 0.2, -R * 0.25, R * 0.9);
  rg.addColorStop(0, 'rgba(255,255,255,0.34)'); rg.addColorStop(0.35, 'rgba(255,255,255,0.04)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fillStyle = rg; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.strokeStyle = 'rgba(232,241,255,0.5)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, R, -2.5, -1.5); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#131A2C';
  ctx.beginPath();
  ctx.moveTo(cx - R * 0.6, cy + R * 0.93); ctx.lineTo(cx + R * 0.6, cy + R * 0.93);
  ctx.lineTo(cx + R * 0.44, cy + R * 1.24); ctx.lineTo(cx - R * 0.44, cy + R * 1.24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(159,216,255,0.35)';
  ctx.fillRect(cx - R * 0.44, cy + R * 1.18, R * 0.88, 2);
  ctx.fillStyle = 'rgba(232,241,255,0.4)'; ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
  ctx.fillText('tilt ' + (tilt * 57.3).toFixed(0) + '°  ·  g ' + Math.round(Math.hypot(G.x, G.y)) + ' px/s²', W - 20, H - 18);
  ctx.textAlign = 'left';
}`,
},
{
  n: 48, slug: 'catapult', title: 'Catapult', blurb: 'Drag to set angle and tension. The dotted line is where the stone will go.',
  tags: ['canvas', 'physics', 'toy'], pal: ['#EFE6D4', '#2A2118', '#C4532F', '#4A6B5A'], pair: 'sg', chrome: 'corner',
  script: `
const G = 1150;
let px0 = 0, py0 = 0, ang = 0.9, power = 0.55, aiming = false, stones = [], crates = [], hits = 0, autoT = 0, shots = 0;
function mk() {
  px0 = W * 0.2; py0 = H * 0.7;
  crates = [];
  const cw = Math.min(34, W * 0.045);
  for (let i = 0; i < 6; i++) crates.push({ x: W * 0.74 + (i % 3) * cw * 1.06, y: py0 + 12 - Math.floor(i / 3) * cw * 1.06, w: cw, h: cw, a: 0, vx: 0, vy: 0, wv: 0, free: false });
  stones = []; hits = 0; shots = 0;
}
__init = mk; __rs = mk;
const TIP = () => ({ x: px0 + Math.cos(ang) * 96, y: py0 - Math.sin(ang) * 96 });
__pd = function () { aiming = true; autoT = performance.now() / 1000; };
__pm = function () {
  if (!aiming) return;
  const tipX = px0 + Math.cos(ang) * 96;
  ang = cl(Math.atan2(py0 - P.y, Math.max(20, P.x - px0)), 0.08, 1.45);
  power = cl(Math.hypot(P.x - px0, P.y - py0) / 260, 0.2, 1);
};
function fire() {
  if (stones.length > 5) return;
  const tp = TIP(), sp = 330 + power * 700;
  stones.push({ x: tp.x, y: tp.y, vx: Math.cos(ang) * sp, vy: -Math.sin(ang) * sp, trail: [] });
  shots++;
}
__pu = function () { if (aiming) { aiming = false; fire(); } };
function draw(t, dt) {
  ctx.fillStyle = '#EFE6D4'; ctx.fillRect(0, 0, W, H);
  if (!P.moved && t - autoT > 3.2) { autoT = t; ang = 0.55 + rnd(0.5); power = 0.45 + rnd(0.4); fire(); }
  ctx.strokeStyle = 'rgba(42,33,24,0.16)'; ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 26) { ctx.beginPath(); ctx.moveTo(x, py0 + 12); ctx.lineTo(x - 14, H); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, py0 + 12); ctx.lineTo(W, py0 + 12); ctx.strokeStyle = 'rgba(42,33,24,0.5)'; ctx.stroke();
  if (aiming) {
    const tp = TIP(), sp = 330 + power * 700;
    ctx.beginPath();
    let x = tp.x, y = tp.y, vx = Math.cos(ang) * sp, vy = -Math.sin(ang) * sp;
    ctx.moveTo(x, y);
    for (let i = 0; i < 90; i++) {
      vy += G * 0.016; x += vx * 0.016; y += vy * 0.016;
      if (y > py0 + 10) break;
      ctx.lineTo(x, y);
    }
    ctx.setLineDash([3, 6]); ctx.strokeStyle = 'rgba(196,83,47,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.strokeStyle = '#2A2118'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(px0 - 46, py0); ctx.lineTo(px0, py0 + 6); ctx.lineTo(px0 + 46, py0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px0 - 46, py0); ctx.lineTo(px0 + 46, py0); ctx.stroke();
  const tp = TIP();
  ctx.strokeStyle = '#C4532F'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(tp.x, tp.y); ctx.stroke();
  ctx.fillStyle = '#C4532F'; ctx.beginPath(); ctx.arc(px0, py0, 6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2A2118'; ctx.beginPath(); ctx.arc(tp.x, tp.y, 9, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(42,33,24,0.35)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(tp.x, tp.y); ctx.lineTo(px0 - 26, py0 + 2); ctx.stroke();
  for (let i = stones.length - 1; i >= 0; i--) {
    const st = stones[i];
    st.vy += G * dt; st.x += st.vx * dt; st.y += st.vy * dt;
    st.trail.push([st.x, st.y]); if (st.trail.length > 90) st.trail.shift();
    ctx.beginPath();
    for (let k = 0; k < st.trail.length; k++) { const q = st.trail[k]; k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
    ctx.strokeStyle = 'rgba(196,83,47,0.28)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#2A2118'; ctx.beginPath(); ctx.arc(st.x, st.y, 6, 0, TAU); ctx.fill();
    for (const c of crates) {
      if (c.free) continue;
      if (Math.abs(st.x - c.x) < c.w * 0.7 && Math.abs(st.y - c.y) < c.h * 0.7) {
        c.free = true; c.vx = st.vx * 0.22; c.vy = st.vy * 0.16 - 90; c.wv = rnd(4, -4);
        st.vx *= -0.2; st.vy *= 0.3; hits++;
      }
    }
    if (st.y > py0 + 14 || st.x > W + 40) stones.splice(i, 1);
  }
  for (const c of crates) {
    if (c.free) {
      c.vy += G * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.wv * dt;
      if (c.y > py0 + 12 - c.h / 2) { c.y = py0 + 12 - c.h / 2; c.vy *= -0.24; c.vx *= 0.72; c.wv *= 0.6; }
    }
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a);
    ctx.fillStyle = c.free ? 'rgba(74,107,90,0.9)' : '#4A6B5A';
    ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
    ctx.strokeStyle = 'rgba(239,230,212,0.5)'; ctx.lineWidth = 1; ctx.strokeRect(-c.w / 2 + 3, -c.h / 2 + 3, c.w - 6, c.h - 6);
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(42,33,24,0.55)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('shots ' + shots + '  ·  crates ' + hits + '  ·  v₀ ' + Math.round(330 + power * 700) + ' px/s', 22, H - 22);
}`,
},
{
  n: 49, slug: 'domino-run', title: 'Domino Run', blurb: 'Eighteen tiles, one push, and a front that travels faster than any single tile falls.',
  tags: ['canvas', 'physics'], pal: ['#F3EDE1', '#221E1A', '#E0452F', '#1F6FEB'], pair: 'ms', chrome: 'side',
  script: `
const N = 18;
let dom = [], gap = 0, hw = 0, hh = 0, rest = 0, clock = 0, idle = 0;
function mk() {
  dom = [];
  gap = Math.min(34, (W * 0.82) / N);
  hw = Math.max(5, gap * 0.24); hh = Math.min(gap * 2.6, H * 0.24);
  const x0 = W * 0.5 - (gap * (N - 1)) / 2;
  for (let i = 0; i < N; i++) dom.push({ x: x0 + i * gap, a: 0, w: 0 });
  rest = 0;
}
__init = mk; __rs = mk;
__pd = function () {
  if (rest > 0.5) { mk(); return; }
  if (dom[0].a < 0.02) dom[0].w = 3.4;
  idle = 0;
};
function draw(t, dt) {
  clock = t;
  ctx.fillStyle = '#F3EDE1'; ctx.fillRect(0, 0, W, H);
  const base = H * 0.72, AL = 15.5;
  let allDown = true;
  for (let i = 0; i < N; i++) {
    const d = dom[i];
    if (d.a < 1.5) allDown = false;
    if (d.a > 0 || d.w > 0) {
      d.w += (AL * Math.sin(Math.max(0.001, d.a)) - d.w * 1.15) * dt;
      d.a = Math.max(0, d.a + d.w * dt);
    }
    if (d.a > Math.PI / 2) { d.a = Math.PI / 2; d.w = 0; }
    if (i < N - 1) {
      const reach = Math.sin(d.a) * hh;
      const nxt = dom[i + 1];
      if (reach > gap - hw * 1.2 && nxt.a < d.a - 0.05) {
        nxt.w = Math.max(nxt.w, d.w * 0.85 + 1.4);
      }
    }
    const tx = -Math.sin(d.a) * hh, ty = -Math.cos(d.a) * hh;
    ctx.save(); ctx.translate(d.x, base); ctx.rotate(d.a);
    ctx.fillStyle = 'rgba(34,30,26,0.1)';
    ctx.fillRect(-hw + 3, -hh + 4, hw * 2, hh);
    ctx.fillStyle = d.a > 1.4 ? 'rgba(224,69,47,0.85)' : '#FBF7EE';
    ctx.fillRect(-hw, -hh, hw * 2, hh);
    ctx.strokeStyle = '#221E1A'; ctx.lineWidth = 1; ctx.strokeRect(-hw, -hh, hw * 2, hh);
    ctx.fillStyle = '#E0452F';
    ctx.beginPath(); ctx.arc(0, -hh * 0.68, hw * 0.36, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -hh * 0.34, hw * 0.36, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(34,30,26,0.12)';
    ctx.beginPath(); ctx.moveTo(d.x - hw, base + 3); ctx.lineTo(d.x + hw, base + 3); ctx.stroke();
  }
  if (allDown) { rest += dt; if (rest > 2.2) { mk(); idle = 0; } }
  else {
    idle += dt;
    if (!P.moved && idle > 3.4 && dom[0].a < 0.02) { dom[0].w = 3.4; idle = 0; }
  }
  ctx.fillStyle = 'rgba(34,30,26,0.5)'; ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
  const down = dom.filter((d) => d.a > 1.4).length;
  ctx.fillText(down + '/' + N + ' down · click to push', W - 20, 32);
  ctx.textAlign = 'left';
}`,
},
{
  n: 50, slug: 'newtons-cradle', title: "Newton's Cradle", blurb: 'Five steel balls, one pull. Momentum walks out on the far side and walks back.',
  tags: ['canvas', 'physics'], pal: ['#0A0E12', '#DFE7EE', '#7AA7C7', '#C9A227'], pair: 'gs', chrome: 'corner',
  script: `
let bal = [], piv = [], r = 20, L = 200, grab = -1, g = 2400, clock = 0;
function mk() {
  r = Math.min(24, W * 0.032); L = Math.min(H * 0.42, 230);
  const cx = W * 0.5, barY = H * 0.2;
  piv = []; bal = [];
  for (let i = 0; i < 5; i++) {
    const x = cx + (i - 2) * (r * 2 + 0.6);
    piv.push({ x, y: barY });
    bal.push({ a: i === 0 ? -0.62 : 0, v: 0 });
  }
}
__init = mk; __rs = mk;
__pd = function () {
  grab = -1;
  let bd = 90 * 90;
  for (let i = 0; i < 5; i++) {
    const p = piv[i], c = { x: p.x + Math.sin(bal[i].a) * L, y: p.y + Math.cos(bal[i].a) * L };
    const d = (c.x - P.x) * (c.x - P.x) + (c.y - P.y) * (c.y - P.y);
    if (d < bd) { bd = d; grab = i; }
  }
};
__pm = function () {
  if (grab < 0 || !P.down) return;
  const p = piv[grab];
  bal[grab].a = cl(Math.asin(cl((P.x - p.x) / L, -0.95, 0.95)), -1.25, 1.25);
  bal[grab].v = 0;
};
__pu = function () { grab = -1; };
function draw(t, dt) {
  ctx.fillStyle = '#0A0E12'; ctx.fillRect(0, 0, W, H);
  const barY = H * 0.2;
  ctx.fillStyle = '#1B2630';
  ctx.fillRect(W * 0.5 - 160 - r * 2, barY - 7, 12, H * 0.52);
  ctx.fillRect(W * 0.5 + 148 + r * 2, barY - 7, 12, H * 0.52);
  ctx.fillStyle = '#C9A227';
  ctx.fillRect(W * 0.5 - 160 - r * 2, barY - 9, 320 + r * 4, 6);
  const gph = -g / L;
  for (let s = 0; s < 4; s++) {
    for (let i = 0; i < 5; i++) {
      if (i === grab) continue;
      bal[i].v += gph * Math.sin(bal[i].a) * dt;
      bal[i].a += bal[i].v * dt;
    }
    for (let i = 0; i < 4; i++) {
      const p1 = bal[i], p2 = bal[i + 1];
      const x1 = Math.sin(p1.a), x2 = Math.sin(p2.a);
      const contact = (r * 2 + 0.4) / L;
      if (x2 - x1 < contact) {
        const over = (contact - (x2 - x1)) * 0.5;
        p1.a -= over; p2.a += over;
        if (p1.v > p2.v) { const tv = p1.v; p1.v = p2.v * 0.985; p2.v = tv * 0.985; }
      }
    }
  }
  for (let i = 0; i < 5; i++) {
    const p = piv[i], a = bal[i].a;
    const cx = p.x + Math.sin(a) * L, cy = p.y + Math.cos(a) * L;
    ctx.strokeStyle = 'rgba(223,231,238,0.28)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(p.x - 9, p.y); ctx.lineTo(cx, cy); ctx.moveTo(p.x + 9, p.y); ctx.lineTo(cx, cy); ctx.stroke();
    ctx.fillStyle = '#1B2630'; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, TAU); ctx.fill();
    const gr = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
    gr.addColorStop(0, '#F4F8FB');
    gr.addColorStop(0.45, '#8FA9BC');
    gr.addColorStop(1, '#31424F');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(223,231,238,0.3)'; ctx.lineWidth = 0.8; ctx.stroke();
  }
  ctx.fillStyle = 'rgba(223,231,238,0.4)'; ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
  ctx.fillText('5 balls · drag one · g = 9.8 m/s²', W - 20, 32);
  ctx.textAlign = 'left';
}`,
},
{
  n: 51, slug: 'orbit-trails', title: 'Gravity Well', blurb: 'Seventeen bodies around one star. Click anywhere to drop in another moon.',
  tags: ['canvas', 'simulation', 'space'], pal: ['#050311', '#E8E3FF', '#FFD166', '#FF6FA5'], pair: 'sm', chrome: 'bar',
  script: `
const GRAV = 900, MSTAR = 3000, GM = GRAV * MSTAR;
let bod = [], clock = 0;
function mk() {
  bod = [];
  bod.push({ x: W * 0.5, y: H * 0.5, vx: 0, vy: 0, m: MSTAR, fixed: true, trail: [] });
  for (let i = 0; i < 17; i++) {
    const r = 62 + i * 15.5 + rnd(12);
    const a = rnd(TAU);
    const sp = Math.sqrt(GM / r) * (1 + rnd(0.06, -0.03));
    bod.push({
      x: W * 0.5 + Math.cos(a) * r, y: H * 0.5 + Math.sin(a) * r,
      vx: -Math.sin(a) * sp, vy: Math.cos(a) * sp, m: 1 + i * 0.02, trail: [],
    });
  }
}
__init = mk; __rs = mk;
__pd = function () {
  const dx = P.x - W * 0.5, dy = P.y - H * 0.5, r = Math.hypot(dx, dy) + 1;
  const sp = Math.sqrt(GM / r);
  bod.push({ x: P.x, y: P.y, vx: -dy / r * sp, vy: dx / r * sp, m: 1.4, trail: [] });
  if (bod.length > 40) bod.splice(1, 1);
};
function draw(t, dt) {
  ctx.fillStyle = 'rgba(5,3,17,0.16)'; ctx.fillRect(0, 0, W, H);
  const h = Math.min(0.008, dt);
  for (let i = 0; i < bod.length; i++) {
    const b = bod[i];
    if (b.fixed) continue;
    let ax = 0, ay = 0;
    for (let j = 0; j < bod.length; j++) {
      if (i === j) continue;
      const o = bod[j];
      const dx = o.x - b.x, dy = o.y - b.y;
      const d2 = dx * dx + dy * dy + 400;
      const f = (GRAV * (o.m || 1)) / (d2 * Math.sqrt(d2));
      ax += dx * f; ay += dy * f;
    }
    b.vx += ax * h; b.vy += ay * h;
    b.x += b.vx * h; b.y += b.vy * h;
    b.trail.push(b.x, b.y);
    if (b.trail.length > 360) b.trail.splice(0, 2);
  }
  ctx.lineWidth = 1;
  for (let i = 1; i < bod.length; i++) {
    const b = bod[i], tr = b.trail;
    ctx.beginPath();
    for (let k = 0; k < tr.length; k += 2) k ? ctx.lineTo(tr[k], tr[k + 1]) : ctx.moveTo(tr[k], tr[k + 1]);
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,111,165,0.3)' : 'rgba(232,227,255,0.2)';
    ctx.stroke();
  }
  const s = bod[0];
  const gl = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, 120);
  gl.addColorStop(0, 'rgba(255,209,102,0.9)'); gl.addColorStop(0.15, 'rgba(255,209,102,0.3)'); gl.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(s.x, s.y, 120, 0, TAU); ctx.fill();
  ctx.fillStyle = '#FFF0C2'; ctx.beginPath(); ctx.arc(s.x, s.y, 7, 0, TAU); ctx.fill();
  for (let i = 1; i < bod.length; i++) {
    const b = bod[i];
    const gg = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, 9);
    gg.addColorStop(0, i % 3 === 0 ? 'rgba(255,111,165,0.95)' : 'rgba(232,227,255,0.95)');
    gg.addColorStop(1, 'rgba(255,111,165,0)');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(b.x, b.y, 9, 0, TAU); ctx.fill();
    ctx.fillStyle = '#E8E3FF'; ctx.beginPath(); ctx.arc(b.x, b.y, 1.8, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = 'rgba(232,227,255,0.4)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText(bod.length - 1 + ' bodies · click to add · pairwise gravity', 22, H - 18);
}`,
},
{
  n: 52, slug: 'water-surface', title: 'Water Surface', blurb: 'A one-dimensional wave you can tap. The bright band is the sun caught on the slope.',
  tags: ['canvas', 'physics', 'water'], pal: ['#071821', '#C7E8F5', '#4E8CC4', '#FFE9B0'], pair: 'sg', chrome: 'side',
  script: `
let N = 0, hgt, vel, base = 0, clock = 0;
function mk() {
  N = Math.max(80, Math.min(260, Math.floor(W / 3)));
  hgt = new Float32Array(N); vel = new Float32Array(N);
  base = H * 0.53;
  for (let i = 0; i < N; i++) vel[i] = Math.sin(i * 0.11) * 0.5 + Math.sin(i * 0.037 + 2) * 0.4;
}
__init = mk; __rs = mk;
__pd = function () {
  const i = cl(Math.floor((P.x / W) * N), 2, N - 3);
  for (let k = -4; k <= 4; k++) {
    const j = i + k;
    if (j > 0 && j < N - 1) vel[j] += 1.9 * (1 - Math.abs(k) / 5);
  }
};
function draw(t, dt) {
  const steps = 2;
  for (let s = 0; s < steps; s++) {
    for (let i = 1; i < N - 1; i++) {
      vel[i] += (hgt[i - 1] + hgt[i + 1] - hgt[i] * 2) * 0.16;
      vel[i] *= 0.996;
    }
    let mean = 0;
    for (let i = 1; i < N - 1; i++) { hgt[i] += vel[i]; mean += hgt[i]; }
    mean /= N - 2;
    for (let i = 0; i < N; i++) hgt[i] -= mean;
    hgt[0] = hgt[1]; hgt[N - 1] = hgt[N - 2];
  }
  ctx.fillStyle = '#071821'; ctx.fillRect(0, 0, W, H);
  const sky = ctx.createLinearGradient(0, 0, 0, base);
  sky.addColorStop(0, 'rgba(78,140,196,0.16)'); sky.addColorStop(1, 'rgba(7,24,33,0)');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, base);
  const sunX = W * 0.72, sunY = H * 0.16;
  const sg = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, 90);
  sg.addColorStop(0, 'rgba(255,233,176,0.85)'); sg.addColorStop(1, 'rgba(255,233,176,0)');
  ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sunX, sunY, 90, 0, TAU); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, base + hgt[0]);
  for (let i = 1; i < N; i++) ctx.lineTo((i / (N - 1)) * W, base + hgt[i]);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  const wg = ctx.createLinearGradient(0, base, 0, H);
  wg.addColorStop(0, 'rgba(78,140,196,0.85)');
  wg.addColorStop(0.45, 'rgba(18,54,78,0.95)');
  wg.addColorStop(1, 'rgba(5,18,26,1)');
  ctx.fillStyle = wg; ctx.fill();
  for (let i = 0; i < N - 1; i++) {
    const x = (i / (N - 1)) * W, x2 = ((i + 1) / (N - 1)) * W;
    const y = base + hgt[i], y2 = base + hgt[i + 1];
    const slope = hgt[i + 1] - hgt[i];
    const lit = Math.exp(-Math.pow((slope + 0.7) * 3.2, 2));
    if (lit < 0.12) continue;
    ctx.strokeStyle = 'rgba(255,233,176,' + (lit * 0.75) + ')';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x, y + 1); ctx.lineTo(x2, y2 + 1); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,233,176,' + (lit * 0.16) + ')';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x, y + 5); ctx.lineTo(x2, y2 + 5); ctx.stroke();
  }
  ctx.beginPath();
  for (let i = 0; i < N; i++) { const x = (i / (N - 1)) * W; i ? ctx.lineTo(x, base + hgt[i]) : ctx.moveTo(x, base + hgt[i]); }
  ctx.strokeStyle = 'rgba(199,232,245,0.85)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(199,232,245,0.12)'; ctx.lineWidth = 1;
  for (let k = 1; k < 5; k++) {
    ctx.beginPath();
    for (let i = 0; i < N; i += 2) {
      const x = (i / (N - 1)) * W, y = base + hgt[i] * (1 - k * 0.16) + k * 26 + Math.sin(i * 0.2 + t * 1.4) * 2;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(199,232,245,0.4)'; ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
  ctx.fillText(N + ' columns · tap the surface', W - 20, H - 18);
  ctx.textAlign = 'left';
}`,
},
{
  n: 53, slug: 'balloon', title: 'Balloon', blurb: 'Hold to fill it. Let go too late and you lose it in a hundred pieces.',
  tags: ['canvas', 'toy', 'physics'], pal: ['#FBEFF0', '#3A1F26', '#E14B63', '#7FB7A6'], pair: 'gs', chrome: 'bar',
  script: `
let r = 52, target = 52, state = 'idle', shards = [], conf = [], wob = 0, hold = 0, autoT = 0, pops = 0;
const R0 = 52, RMAX = 168;
function mk() { r = R0; target = R0; state = 'idle'; shards = []; conf = []; hold = 0; pops = 0; }
__init = mk; __rs = mk;
__pd = function () { if (state === 'pop') { shards = []; conf = []; state = 'idle'; r = R0; } hold = 0; };
function pop(cx, cy) {
  state = 'pop';
  for (let i = 0; i < 16; i++) {
    const a = -2.6 + (i / 15) * 2.6 + rnd(0.1);
    shards.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, a: a, vx: Math.cos(a) * rnd(520, 260), vy: Math.sin(a) * rnd(420, 120), rot: a, w: rnd(9, -9), s: rnd(1.4, 0.7) });
  }
  for (let i = 0; i < 70; i++) conf.push({ x: cx + rnd(40, -40), y: cy + rnd(40, -40), vx: rnd(340, -340), vy: rnd(60, -420), h: rnd(30, -30) });
  pops++;
}
function draw(t, dt) {
  ctx.fillStyle = '#FBEFF0'; ctx.fillRect(0, 0, W, H);
  const cx = W * 0.5, cy = H * 0.46;
  if (!P.moved && t - autoT > 4.2) { autoT = t; if (state !== 'inflating') { state = 'inflating'; hold = 0; } }
  if (P.down && state !== 'pop') { state = 'inflating'; hold += dt; }
  if (!P.down && state === 'inflating') {
    if (r > RMAX * 0.94 || hold > 2.9) pop(cx, cy);
    else state = 'deflate';
  }
  if (state === 'inflating') {
    if (!P.moved && autoT === t) hold += dt;
    target = Math.min(RMAX, R0 + hold * 74);
    if (target > RMAX * 0.96 && P.down) { state = 'burst'; }
  }
  if (state === 'burst') { pop(cx, cy); state = 'pop'; }
  if (state === 'deflate') { target = R0; if (r < R0 + 3) state = 'idle'; }
  r += (target - r) * 0.18;
  wob = Math.sin(t * 6.2) * (0.02 + (r / RMAX) * 0.05);
  ctx.fillStyle = 'rgba(58,31,38,0.07)';
  ctx.beginPath(); ctx.ellipse(cx + 6, H * 0.83, r * 0.7, r * 0.12, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(58,31,38,0.05)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, H * 0.83); ctx.lineTo(W, H * 0.83); ctx.stroke();
  if (state !== 'pop') {
    const tilt = Math.sin(t * 1.7) * 0.05;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt);
    ctx.strokeStyle = 'rgba(58,31,38,0.35)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, r); ctx.quadraticCurveTo(r * 0.3, r + 26, r * 0.14, r + 58); ctx.stroke();
    ctx.fillStyle = '#3A1F26';
    ctx.beginPath(); ctx.moveTo(-6, r - 2); ctx.lineTo(6, r - 2); ctx.lineTo(2.5, r + 9); ctx.lineTo(-2.5, r + 9); ctx.closePath(); ctx.fill();
    const g = ctx.createRadialGradient(-r * 0.34, -r * 0.4, r * 0.05, 0, 0, r * 1.06);
    g.addColorStop(0, 'rgba(255,168,180,0.98)');
    g.addColorStop(0.45, 'rgba(225,75,99,0.95)');
    g.addColorStop(0.85, 'rgba(170,40,66,0.95)');
    g.addColorStop(1, 'rgba(120,24,46,0.95)');
    ctx.beginPath(); ctx.ellipse(0, 0, r * (1 + wob), r * (1 - wob * 0.6), 0, 0, TAU);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(120,24,46,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,240,0.5)';
    ctx.beginPath(); ctx.ellipse(-r * 0.38, -r * 0.44, r * 0.16, r * 0.1, -0.6, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(58,31,38,0.45)'; ctx.font = '10px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('r ' + Math.round(r) + 'px · strain ' + (r / R0).toFixed(2) + '× · pops ' + pops, W - 20, H - 18);
    ctx.textAlign = 'left';
  } else {
    for (let i = shards.length - 1; i >= 0; i--) {
      const sh = shards[i];
      sh.vy += 900 * dt; sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.rot += sh.w * dt; sh.vx *= 0.99;
      ctx.save(); ctx.translate(sh.x, sh.y); ctx.rotate(sh.rot);
      ctx.fillStyle = 'rgba(206,58,84,0.9)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(16 * sh.s, -10 * sh.s, 26 * sh.s, 2 * sh.s); ctx.quadraticCurveTo(12 * sh.s, 9 * sh.s, 0, 0); ctx.fill();
      ctx.restore();
      if (sh.y > H + 60) shards.splice(i, 1);
    }
    for (let i = conf.length - 1; i >= 0; i--) {
      const c = conf[i];
      c.vy += 620 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= 0.985;
      ctx.fillStyle = i % 3 ? 'rgba(127,183,166,0.9)' : 'rgba(225,75,99,0.9)';
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.h + t * 3); ctx.fillRect(-3, -1.6, 6, 3.2); ctx.restore();
      if (c.y > H + 30) conf.splice(i, 1);
    }
    ctx.fillStyle = 'rgba(58,31,38,0.5)'; ctx.font = '500 15px "Space Grotesk", sans-serif';
    ctx.fillText('pop — click to tie a new one', W * 0.5 - 110, H * 0.86);
    ctx.fillStyle = 'rgba(58,31,38,0.4)'; ctx.font = '10px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('strain at burst ' + (RMAX / R0).toFixed(2) + '× · pops ' + pops, W - 20, H - 18);
    ctx.textAlign = 'left';
  }
}`,
},
{
  n: 54, slug: 'pinball', title: 'Pinball', blurb: 'Two flippers, three bumpers, one ball. Flippers fire on pointer down.',
  tags: ['game', 'canvas'], pal: ['#0E0618', '#F1E7FF', '#FF3FA4', '#36E1C9'], pair: 'ms', chrome: 'corner',
  script: `
let ball = { x: 0, y: 0, vx: 0, vy: 0, r: 9 }, bumpers = [], flips = [], score = 0, balls = 3, tiltL = 0, tiltR = 0;
const GRAV = 760;
function mk() {
  const L = W * 0.06, Rr = W * 0.94, T = H * 0.1, B = H * 0.97;
  bumpers = [
    { x: W * 0.34, y: H * 0.34, r: 26 },
    { x: W * 0.66, y: H * 0.34, r: 26 },
    { x: W * 0.5, y: H * 0.54, r: 30 },
    { x: W * 0.5, y: H * 0.2, r: 18 },
  ];
  flips = [
    { px: W * 0.34, py: H * 0.87, len: Math.min(82, W * 0.12), sg: 1, lift: 0 },
    { px: W * 0.66, py: H * 0.87, len: Math.min(82, W * 0.12), sg: -1, lift: 0 },
  ];
  ball = { x: W * 0.5, y: T + 46, vx: rnd(90, -90), vy: 0, r: 9 };
  score = 0; balls = 3;
}
__init = mk; __rs = mk;
function resetBall() { ball.x = W * 0.5; ball.y = H * 0.13; ball.vx = rnd(120, -120); ball.vy = 0; }
function segHit(a, b, rad) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const u = cl(((ball.x - a.x) * dx + (ball.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  const px2 = a.x + dx * u, py2 = a.y + dy * u;
  return { d: Math.hypot(ball.x - px2, ball.y - py2), nx: ball.x - px2, ny: ball.y - py2, px: px2, py: py2 };
}
function bounce(dx, dy, rest, extra) {
  const d = Math.hypot(dx, dy) || 1;
  const nx = dx / d, ny = dy / d;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + rest) * vn * nx; ball.vy -= (1 + rest) * vn * ny;
    ball.vx += (extra ? extra.x : 0); ball.vy += (extra ? extra.y : 0);
  }
}
function draw(t, dt) {
  const L = W * 0.05, Rr = W * 0.95, T = H * 0.1, B = H * 0.99;
  const k = Math.min(dt, 0.033);
  const press = P.down ? (P.x < W / 2 ? -1 : 1) : 0;
  tiltL += ((press === -1 ? 1 : 0) - tiltL) * 0.4;
  tiltR += ((press === 1 ? 1 : 0) - tiltR) * 0.4;
  flips[0].lift = tiltL;
  flips[1].lift = tiltR;
  ball.vy += GRAV * k;
  ball.x += ball.vx * k; ball.y += ball.vy * k;
  ball.vx *= 0.9995; ball.vy *= 0.9995;
  if (ball.x < L + ball.r) { ball.x = L + ball.r; bounce(1, 0, 0.72); }
  if (ball.x > Rr - ball.r) { ball.x = Rr - ball.r; bounce(-1, 0, 0.72); }
  if (ball.y < T + ball.r) { ball.y = T + ball.r; bounce(0, 1, 0.72); }
  if (ball.y > B + 30) { balls--; if (balls <= 0) { balls = 3; score = 0; } resetBall(); }
  for (const b of bumpers) {
    const d = Math.hypot(ball.x - b.x, ball.y - b.y);
    if (d < b.r + ball.r) {
      ball.x = b.x + (ball.x - b.x) / d * (b.r + ball.r);
      ball.y = b.y + (ball.y - b.y) / d * (b.r + ball.r);
      const sp = Math.max(430, Math.hypot(ball.vx, ball.vy));
      ball.vx = (ball.x - b.x) / d * sp; ball.vy = (ball.y - b.y) / d * sp;
      score += 100; b.hit = 1;
    }
  }
  for (const f of flips) {
    const th = -0.4 + f.lift * 1.05;
    const tip = { x: f.px + f.sg * Math.cos(th) * f.len, y: f.py + Math.sin(th) * f.len };
    const h = segHit({ x: f.px, y: f.py }, tip, 7);
    if (h.d < ball.r + 7) {
      ball.x = h.px + (h.nx / (h.d || 1)) * (ball.r + 7);
      ball.y = h.py + (h.ny / (h.d || 1)) * (ball.r + 7);
      bounce(-h.nx, -h.ny, 0.45, { x: f.lift * f.sg * 150, y: -f.lift * 760 });
    }
  }
  for (const b of bumpers) b.hit = (b.hit || 0) * 0.9;
  ctx.fillStyle = '#0E0618'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,63,164,0.6)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, B); ctx.moveTo(Rr, T); ctx.lineTo(Rr, B); ctx.moveTo(L, T); ctx.lineTo(Rr, T); ctx.stroke();
  for (const b of bumpers) {
    const g = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, b.r);
    g.addColorStop(0, 'rgba(255,255,255,' + (0.6 + b.hit * 0.4) + ')');
    g.addColorStop(0.5, 'rgba(255,63,164,' + (0.55 + b.hit * 0.45) + ')');
    g.addColorStop(1, 'rgba(120,20,80,0.9)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(54,225,201,' + (0.4 + b.hit * 0.6) + ')'; ctx.lineWidth = 2; ctx.stroke();
  }
  for (const f of flips) {
    const th = -0.4 + f.lift * 1.05;
    const tip = { x: f.px + f.sg * Math.cos(th) * f.len, y: f.py + Math.sin(th) * f.len };
    const nx = -Math.sin(th) * f.sg, ny = Math.cos(th);
    ctx.beginPath();
    ctx.moveTo(f.px - nx * 6, f.py - ny * 6);
    ctx.lineTo(f.px + nx * 6, f.py + ny * 6);
    ctx.lineTo(tip.x + nx * 2.6, tip.y + ny * 2.6);
    ctx.lineTo(tip.x - nx * 2.4, tip.y - ny * 2.4);
    ctx.closePath();
    ctx.fillStyle = '#36E1C9'; ctx.fill();
    ctx.fillStyle = 'rgba(14,6,24,0.55)';
    ctx.beginPath(); ctx.arc(f.px, f.py, 4.5, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,63,164,0.25)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(W * 0.5 - 52, B + 26); ctx.lineTo(W * 0.5 + 52, B + 26); ctx.stroke();
  for (const sg of [-1, 1]) {
    const bx = W * 0.5 + sg * (W * 0.27);
    ctx.beginPath();
    ctx.moveTo(bx, H * 0.68); ctx.lineTo(bx + sg * 46, H * 0.78); ctx.lineTo(bx, H * 0.8);
    ctx.closePath();
    ctx.fillStyle = 'rgba(54,225,201,0.16)'; ctx.fill();
    ctx.strokeStyle = 'rgba(54,225,201,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  const bg = ctx.createRadialGradient(ball.x - 3, ball.y - 4, 1, ball.x, ball.y, ball.r);
  bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(1, '#9C7BB0');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(241,231,255,0.6)'; ctx.font = '11px "JetBrains Mono", monospace';
  ctx.fillText('score ' + score + '   balls ' + balls + '   bumpers fire', 22, 30);
}`,
},
{
  n: 55, slug: 'field-lines', title: 'Field Lines', blurb: 'Trace a dipole by integration. Drag the magnet and the whole field bends with it.',
  tags: ['canvas', 'physics', 'math'], pal: ['#15120E', '#E8DCC8', '#B98045', '#7E9AA8'], pair: 'sg', chrome: 'side',
  script: `
let mx = 0, my = 0, mdx = 0, mdy = 1, drag = false, offX = 0, offY = 0, filing = [];
function field(x, y, out) {
  const dx = x - mx, dy = y - my, r2 = dx * dx + dy * dy + 220;
  const r = Math.sqrt(r2);
  const mdotr = mdx * dx + mdy * dy;
  const s = 90000 / (r2 * r);
  out.x = s * (3 * mdotr * dx / r2 - mdx);
  out.y = s * (3 * mdotr * dy / r2 - mdy);
  return out;
}
function mk() {
  mx = W * 0.5; my = H * 0.5; mdx = 0; mdy = 1;
  filing = [];
  for (let i = 0; i < 460; i++) filing.push({ x: rnd(W), y: rnd(H), ph: rnd(TAU) });
}
__init = mk; __rs = mk;
__pd = function () {
  if (Math.hypot(P.x - mx, P.y - my) < 90) { drag = true; offX = mx - P.x; offY = my - P.y; }
};
__pm = function () { if (drag) { mx = P.x + offX; my = P.y + offY; } };
__pu = function () { drag = false; };
function draw(t, dt) {
  ctx.fillStyle = '#15120E'; ctx.fillRect(0, 0, W, H);
  if (!P.moved) { mdx = Math.sin(t * 0.35) * 0.2; mdy = 1; }
  else if (!drag) {
    const a = Math.atan2(P.y - my, P.x - mx) + Math.PI / 2;
    mdx = Math.cos(a) * 0.55; mdy = Math.sin(a) * 0.55;
  }
  const p = { x: 0, y: 0 }, q = { x: 0, y: 0 };
  for (const f of filing) {
    field(f.x, f.y, p);
    const ang = Math.atan2(p.y, p.x);
    const mag = Math.hypot(p.x, p.y);
    const d = Math.hypot(f.x - mx, f.y - my);
    const al = cl(mag * 260, 0.05, 0.5) * (d < 260 ? 1 : 0.45);
    const wob = Math.sin(t * 1.2 + f.ph) * 0.1;
    const cx = Math.cos(ang + wob) * 6, cy = Math.sin(ang + wob) * 6;
    ctx.strokeStyle = 'rgba(232,220,200,' + al * 0.7 + ')';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(f.x - cx, f.y - cy); ctx.lineTo(f.x + cx, f.y + cy); ctx.stroke();
  }
  const seeds = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    for (const sgn of [1, -1]) {
      seeds.push({ x: mx + mdx * 34 * sgn + Math.cos(a) * 9, y: my + mdy * 34 * sgn + Math.sin(a) * 9, d: sgn });
    }
  }
  ctx.lineWidth = 1;
  for (const sd of seeds) {
    let x = sd.x, y = sd.y;
    ctx.beginPath(); ctx.moveTo(x, y);
    let life = 0;
    for (let i = 0; i < 460 && life < 2600; i++) {
      field(x, y, p);
      const m = Math.hypot(p.x, p.y) + 1e-6;
      const st = Math.min(6, 900 / m + 1.2);
      field(x + p.x / m * st * 0.5, y + p.y / m * st * 0.5, q);
      const m2 = Math.hypot(q.x, q.y) + 1e-6;
      x += q.x / m2 * st; y += q.y / m2 * st;
      life += st;
      if (x < -60 || y < -60 || x > W + 60 || y > H + 60) break;
      const d2 = (x - mx) * (x - mx) + (y - my) * (y - my);
      if (i > 6 && d2 < 34 * 34) break;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(185,128,69,0.42)'; ctx.stroke();
  }
  ctx.save(); ctx.translate(mx, my); ctx.rotate(Math.atan2(mdy, mdx) - Math.PI / 2);
  ctx.fillStyle = '#7E9AA8'; ctx.fillRect(-24, -60, 48, 60);
  ctx.fillStyle = '#B98045'; ctx.fillRect(-24, 0, 48, 60);
  ctx.fillStyle = 'rgba(21,18,14,0.85)'; ctx.font = '500 14px "Space Grotesk", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('S', 0, -34); ctx.fillText('N', 0, 44);
  ctx.textAlign = 'left';
  ctx.restore();
  ctx.strokeStyle = 'rgba(232,220,200,0.16)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(mx, my, 92, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(232,220,200,0.4)'; ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
  ctx.fillText('dipole · 24 traced lines · drag the magnet', W - 20, 30);
  ctx.textAlign = 'left';
}`,
},
{
  n: 56, slug: 'vector-field', title: 'Vector Field', blurb: 'Arrows you can read at a glance, particles you cannot. The cursor adds a vortex.',
  tags: ['canvas', 'math', 'simulation'], pal: ['#050A07', '#D6FFE2', '#39FF88', '#2A6BFF'], pair: 'ms', chrome: 'bar',
  script: `
let par = [], vort = { x: 0, y: 0, s: 0 };
function F(x, y, t) {
  const a = Math.sin((y + t * 22) * 0.011) * 1.7;
  const b = Math.cos((x - t * 16) * 0.008) * 1.4;
  return [a + Math.sin(t * 0.5) * 0.4, b];
}
function mk() {
  par = [];
  for (let i = 0; i < 260; i++) par.push({ x: rnd(W), y: rnd(H), px: 0, py: 0, life: rnd(1), sp: rnd(1.5, 0.6) });
}
__init = mk; __rs = mk;
__pd = function () { vort.x = P.x; vort.y = P.y; vort.s = 1; };
__pm = function () { if (!P.down) { vort.x = P.x; vort.y = P.y; vort.s = Math.min(1, vort.s + 0.08); } };
function draw(t, dt) {
  ctx.fillStyle = 'rgba(5,10,7,0.13)'; ctx.fillRect(0, 0, W, H);
  vort.s *= 0.985;
  for (const p of par) {
    const v = F(p.x, p.y, t);
    let vx = v[0], vy = v[1];
    if (vort.s > 0.01) {
      const dx = p.x - vort.x, dy = p.y - vort.y, d = Math.hypot(dx, dy) + 1;
      const f = (1 - cl(d / 260, 0, 1)) * 4.2 * vort.s;
      vx += (-dy / d) * f; vy += (dx / d) * f;
    }
    p.px = p.x; p.py = p.y;
    p.x += vx * 34 * p.sp * dt; p.y += vy * 34 * p.sp * dt;
    p.life -= dt * 0.09;
    if (p.x < 0 || p.x > W || p.y < 0 || p.y > H || p.life <= 0) { p.x = rnd(W); p.y = rnd(H); p.px = p.x; p.py = p.y; p.life = 1; continue; }
    ctx.strokeStyle = 'rgba(57,255,136,' + (0.1 + p.life * 0.45) + ')';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
  }
  const gap = W > 700 ? 38 : 30;
  for (let y = gap; y < H; y += gap) for (let x = gap; x < W; x += gap) {
    const v = F(x, y, t);
    let vx = v[0], vy = v[1];
    if (vort.s > 0.01) {
      const dx = x - vort.x, dy = y - vort.y, d = Math.hypot(dx, dy) + 1;
      const f = (1 - cl(d / 260, 0, 1)) * 5.4 * vort.s;
      vx += (-dy / d) * f; vy += (dx / d) * f;
    }
    const m = Math.hypot(vx, vy), a = Math.atan2(vy, vx), l = cl(m * 9, 4, gap * 0.92);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.strokeStyle = 'rgba(214,255,226,' + cl(0.16 + m * 0.22, 0.1, 0.7) + ')';
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-l / 2, 0); ctx.lineTo(l / 2, 0);
    ctx.moveTo(l / 2, 0); ctx.lineTo(l / 2 - 4, -2.4); ctx.moveTo(l / 2, 0); ctx.lineTo(l / 2 - 4, 2.4);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(214,255,226,0.4)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(par.length + ' tracers · ' + Math.round(W / 38) + '×' + Math.round(H / 38) + ' arrows · click for a vortex', W - 20, 86);
  ctx.textAlign = 'left';
}`,
},
{
  n: 57, slug: 'block-tower', title: 'Block Tower', blurb: 'Drop blocks on a pile. Each one lands with the spin you gave it.',
  tags: ['canvas', 'physics', 'toy'], pal: ['#17161A', '#EDE9E3', '#E5533D', '#4B7BEC'], pair: 'sm', chrome: 'corner',
  script: `
const GRAV = 1500;
let blocks = [], floorY = 0;
function spawn(x, y, w, h, a, vx, wv) {
  blocks.push({ x, y, w, h, a, vx: vx || 0, vy: 0, wv: wv || 0, still: 0, settled: false, tone: rnd(1) });
}
function mk() {
  blocks = []; floorY = H * 0.9;
  let y = floorY;
  for (let i = 0; i < 6; i++) {
    const hh = rnd(22, 15), ww = rnd(96, 58);
    y -= hh / 2 + 1;
    spawn(W * 0.5 + rnd(14, -14), y, ww, hh, 0, 0, 0);
    blocks[blocks.length - 1].settled = true;
    blocks[blocks.length - 1].tone = i === 2 ? 0.9 : i === 4 ? 0.3 : 0.6;
    y -= hh / 2;
  }
  spawn(W * 0.5 + rnd(36, -36), floorY - 300, rnd(84, 52), rnd(22, 15), rnd(0.5, -0.5), rnd(50, -50), rnd(1.4, -1.4));
}
__init = mk; __rs = mk;
__pd = function () { spawn(cl(P.x, 60, W - 60), cl(P.y, 90, floorY - 200), rnd(84, 46), rnd(22, 14), rnd(0.55, -0.55), rnd(90, -90), rnd(2.2, -2.2)); };
function corners(b) {
  const c = Math.cos(b.a), s = Math.sin(b.a), o = [];
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    o.push({ x: b.x + (sx * b.w / 2) * c - (sy * b.h / 2) * s, y: b.y + (sx * b.w / 2) * s + (sy * b.h / 2) * c });
  }
  return o;
}
function surfaceAt(x, self) {
  let top = floorY;
  for (const b of blocks) {
    if (b === self || !b.settled) continue;
    const cs = corners(b), minX = Math.min(...cs.map((c) => c.x)), maxX = Math.max(...cs.map((c) => c.x));
    if (x > minX - 2 && x < maxX + 2) top = Math.min(top, Math.min(...cs.map((c) => c.y)));
  }
  return top;
}
function draw(t, dt) {
  ctx.fillStyle = '#17161A'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(237,233,227,0.16)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(W, floorY); ctx.stroke();
  const h = Math.min(dt, 0.033) / 2;
  for (let s = 0; s < 2; s++) {
    for (const b of blocks) {
      if (b.settled) continue;
      b.vy += GRAV * h;
      b.x += b.vx * h; b.y += b.vy * h; b.a += b.wv * h;
      b.vx *= 0.998;
      const I = b.w * b.h * (b.w * b.w + b.h * b.h) / 12;
      const cs = corners(b);
      let contact = 0, deepest = 0;
      for (const c of cs) {
        const sy = surfaceAt(c.x, b);
        if (c.y > sy) {
          deepest = Math.max(deepest, c.y - sy);
          contact++;
          const rx = c.x - b.x, ry = c.y - b.y;
          const vyAt = b.vy + b.wv * rx;
          if (vyAt > 0) {
            const j = -(1.14) * vyAt / (1 + (rx * rx) / I);
            b.vy += j; b.wv += (-j * rx) / I;
            b.vx *= 0.82; b.wv *= 0.94;
          }
        }
      }
      if (contact) b.y -= deepest * 0.62;
      if (b.x < 26) { b.x = 26; b.vx = Math.abs(b.vx) * 0.3; }
      if (b.x > W - 26) { b.x = W - 26; b.vx = -Math.abs(b.vx) * 0.3; }
      if (Math.abs(b.vy) < 26 && Math.abs(b.wv) < 0.6 && contact) b.still += h; else b.still = 0;
      if (b.still > 0.35) {
        b.settled = true; b.vy = 0; b.vx = 0; b.wv = 0;
        const snap = Math.round(b.a / Math.PI) * Math.PI;
        if (Math.abs(b.a - snap) < 0.35) b.a = snap;
      }
    }
  }
  for (const b of blocks) {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(-b.w / 2 + 5, -b.h / 2 + 7, b.w, b.h);
    ctx.fillStyle = b.tone > 0.7 ? '#4B7BEC' : b.tone > 0.4 ? '#EDE9E3' : '#E5533D';
    ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.fillStyle = 'rgba(23,22,26,0.18)';
    ctx.fillRect(-b.w / 2, b.h / 2 - 3, b.w, 3);
    ctx.strokeStyle = 'rgba(23,22,26,0.5)'; ctx.lineWidth = 1; ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.restore();
  }
  const settled = blocks.filter((b) => b.settled).length;
  ctx.fillStyle = 'rgba(237,233,227,0.45)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText(blocks.length + ' blocks · ' + settled + ' at rest · click to drop', 22, H - 18);
}`,
},
{
  n: 58, slug: 'pendulum-wave', title: 'Pendulum Wave', blurb: 'Twenty-four pendulums tuned so they line up, unlace and line up again.',
  tags: ['canvas', 'physics'], pal: ['#F5F2EC', '#1B1A18', '#B4532A', '#3C5A99'], pair: 'sg', chrome: 'bar',
  script: `
let N = 24, arms = [], top = 0, base = 0, phase = 0;
let T0 = 0;
function mk() {
  N = W > 700 ? 24 : 15;
  top = H * 0.15; base = H * 0.93;
  arms = [];
  T0 = 11;
  for (let i = 0; i < N; i++) {
    const n = 15 + i * 0.45;
    const T = T0 / n;
    arms.push({ L: (base - top) * 0.86 * Math.pow(15 / n, 2), T: T });
  }
}
__init = mk; __rs = mk;
let resetQ = 0;
__pd = function () { resetQ = 1; };
function draw(t, dt) {
  ctx.fillStyle = '#F5F2EC'; ctx.fillRect(0, 0, W, H);
  if (resetQ) { phase = t; resetQ = 0; }
  const gap = (W * 0.86) / (N - 1), x0 = W * 0.5 - (gap * (N - 1)) / 2;
  ctx.strokeStyle = 'rgba(27,26,24,0.28)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x0 - gap, top); ctx.lineTo(x0 + gap * N, top); ctx.stroke();
  for (let i = 0; i < N; i++) {
    const a = arms[i];
    const ang = 0.34 * Math.cos((t - phase) * TAU / a.T);
    const px2 = x0 + i * gap, py2 = top;
    const bx = px2 + Math.sin(ang) * a.L, by = py2 + Math.cos(ang) * a.L;
    ctx.strokeStyle = 'rgba(27,26,24,0.2)';
    ctx.beginPath(); ctx.moveTo(px2, py2); ctx.lineTo(bx, by); ctx.stroke();
    ctx.fillStyle = '#1B1A18';
    ctx.beginPath(); ctx.arc(bx, by, 4.2, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(180,83,42,0.85)';
    ctx.beginPath(); ctx.arc(px2, py2, 1.6, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(60,90,153,0.22)';
    ctx.beginPath(); ctx.moveTo(bx, by + 6); ctx.lineTo(bx, base + 8); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(27,26,24,0.45)'; ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
  ctx.fillText(N + ' pendulums · L ∝ 1/n² · click to restart', W - 20, H - 18);
  ctx.textAlign = 'left';
}`,
},
{
  n: 59, slug: 'harmonograph', title: 'Harmonograph', blurb: 'Four decaying sines, two axes, one ink line that never quite closes.',
  tags: ['canvas', 'math'], pal: ['#F7F4ED', '#23211D', '#8A8279', '#B8894A'], pair: 'ms', chrome: 'side',
  script: `
let f = [], ph = 0, pts = [], done = 0, idleT = 0, detune = 0, ink = null, ic = null;
function seed() {
  ph = rnd(TAU);
  f = [
    { a: 1, k: rnd(2.01, 2.0004), d: rnd(0.012, 0.004), p: rnd(TAU) },
    { a: rnd(0.5, 0.2), k: rnd(3.02, 3.0006), d: rnd(0.02, 0.008), p: rnd(TAU) },
    { a: 1, k: rnd(1.505, 1.5004), d: rnd(0.014, 0.005), p: rnd(TAU) },
    { a: rnd(0.46, 0.18), k: rnd(2.03, 2.001), d: rnd(0.025, 0.01), p: rnd(TAU) },
  ];
  pts = []; done = 0;
  if (!ink) { ink = document.createElement('canvas'); ic = ink.getContext('2d'); }
  ink.width = W; ink.height = H;
  ic.clearRect(0, 0, W, H);
}
__init = seed; __rs = function () { seed(); };
__pd = function () { seed(); };
__pm = function () { if (P.down) detune = cl((P.x / W - 0.5) * 0.02, -0.01, 0.01); };
function draw(t, dt) {
  ctx.fillStyle = '#F7F4ED'; ctx.fillRect(0, 0, W, H);
  const cx = W * 0.5, cy = H * 0.52, R = Math.min(W, H) * 0.4;
  const steps = 26;
  for (let s = 0; s < steps && done < 6400; s++) {
    const tt = 0.0075 * (pts.length / 2);
    const e1 = Math.exp(-f[0].d * tt), e2 = Math.exp(-f[1].d * tt);
    const x = f[0].a * Math.sin(f[0].k * tt + f[0].p) * e1 + f[1].a * Math.sin((f[1].k + detune) * tt + f[1].p) * e2;
    const e3 = Math.exp(-f[2].d * tt), e4 = Math.exp(-f[3].d * tt);
    const y = f[2].a * Math.sin(f[2].k * tt + f[2].p) * e3 + f[3].a * Math.sin(f[3].k * tt + f[3].p) * e4;
    pts.push(cx + x * R * 0.86, cy + y * R * 0.86);
    done++;
  }
  if (pts.length > 4) {
    ic.strokeStyle = 'rgba(35,33,29,0.66)'; ic.lineWidth = 0.75;
    ic.beginPath();
    ic.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ic.lineTo(pts[i], pts[i + 1]);
    ic.stroke();
  }
  ctx.drawImage(ink, 0, 0);
  if (pts.length > 4) {
    ctx.fillStyle = '#B8894A';
    ctx.beginPath(); ctx.arc(pts[pts.length - 2], pts[pts.length - 1], 1.9, 0, TAU); ctx.fill();
  }
  const decayed = pts.length > 4 ? Math.exp(-f[0].d * (0.0075 * pts.length / 2)) : 1;
  if (decayed < 0.02 || done >= 6400) idleT += dt;
  if (idleT > 1.4) { seed(); idleT = 0; }
  ctx.fillStyle = 'rgba(35,33,29,0.42)'; ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
  ctx.fillText('ratio ' + f[0].k.toFixed(4) + ' : ' + f[2].k.toFixed(4) + ' · amplitude ' + Math.round(decayed * 100) + '%', W - 20, 32);
  ctx.textAlign = 'left';
}`,
},
{
  n: 60, slug: 'kinetic-sculpture', title: 'Kinetic Sculpture', blurb: 'Five brass arms, five different speeds. The tip never repeats its own path.',
  tags: ['canvas', 'math', 'motion'], pal: ['#0B0A08', '#E7DCC6', '#C89A4B', '#6D8F86'], pair: 'gs', chrome: 'corner',
  script: `
let arms = [], trace = [], clock = 0, speed = 1;
function mk() {
  arms = [];
  const base = Math.min(W, H) * 0.42;
  for (let i = 0; i < 5; i++) arms.push({ len: base * 0.34 * Math.pow(0.66, i), k: (i % 2 ? -1 : 1) * (0.33 + i * 0.19), off: rnd(TAU) });
  trace = [];
}
__init = mk; __rs = mk;
__pd = function () { trace = []; };
function draw(t, dt) {
  ctx.fillStyle = '#0B0A08'; ctx.fillRect(0, 0, W, H);
  const target = P.down ? 2.6 : P.moved ? cl(1 + P.y / H * 1.6, 0.2, 2.4) : 1;
  speed += (target - speed) * 0.05;
  let x = W * 0.5, y = H * 0.52, a = 0;
  const joints = [{ x, y }];
  for (let i = 0; i < arms.length; i++) {
    a += Math.sin(t * arms[i].k * speed * 0.5 + arms[i].off) * 0.9;
    x += Math.cos(a) * arms[i].len;
    y += Math.sin(a) * arms[i].len;
    joints.push({ x, y });
  }
  trace.push(x, y);
  if (trace.length > 900) trace.splice(0, 2);
  ctx.beginPath();
  for (let i = 0; i < trace.length; i += 2) i ? ctx.lineTo(trace[i], trace[i + 1]) : ctx.moveTo(trace[i], trace[i + 1]);
  ctx.strokeStyle = 'rgba(109,143,134,0.4)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.lineCap = 'round';
  for (let i = 0; i < joints.length - 1; i++) {
    const p = joints[i], q = joints[i + 1];
    ctx.strokeStyle = 'rgba(200,154,75,' + (0.35 + i * 0.13) + ')';
    ctx.lineWidth = 7 - i * 1.1;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
    ctx.strokeStyle = 'rgba(231,220,198,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 1); ctx.lineTo(q.x, q.y - 1); ctx.stroke();
    ctx.fillStyle = '#E7DCC6';
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.6, 4.6 - i * 0.7), 0, TAU); ctx.fill();
  }
  ctx.fillStyle = '#C89A4B';
  ctx.beginPath(); ctx.arc(joints[joints.length - 1].x, joints[joints.length - 1].y, 4.4, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(231,220,198,0.12)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(W * 0.5, H * 0.52, 26, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(231,220,198,0.42)'; ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'right';
  ctx.fillText('ω ' + speed.toFixed(2) + '× · 5 arms · hold to speed up', W - 20, H - 18);
  ctx.textAlign = 'left';
}`,
},
];
