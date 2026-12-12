// 061–080 — type, language, games
export const list = [
{
  n: 61, slug: 'text-rain', title: 'Text Rain', blurb: 'Letters fall one at a time and pile up. Click a column to drop its stack.',
  tags: ['canvas', 'type'], pal: ['#101317', '#E6E4DC', '#F0B429', '#5FAD56'], pair: 'ms', chrome: 'bar',
  script: `
const GL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+-*/=<>[]{}()#%&@'.split('');
const pick = () => GL[Math.floor(rnd(GL.length))];
let cols = [], fs = 18, cw = 0, base = 0;
function mk() {
  fs = W < 700 ? 13 : 19;
  cw = fs * 1.1;
  base = H - 12;
  const n = Math.max(8, Math.floor((W - 16) / cw));
  cols = [];
  for (let i = 0; i < n; i++) {
    const stack = [], sh = Math.floor(rnd((H / fs) * 0.55));
    for (let k = 0; k < sh; k++) stack.push({ ch: pick(), a: rnd(0.42, 0.12) });
    cols.push({ ch: pick(), y: rnd(H * 0.5, -H), v: rnd(360, 150), stack, hit: 0 });
  }
}
__init = mk; __rs = mk;
function colAt(x) { return cols[Math.floor((x - 8) / cw)]; }
__pm = function () { if (!P.down) return; const c = colAt(P.x); if (c && c.stack.length) { c.stack.pop(); c.hit = 1; } };
__pd = function () { const c = colAt(P.x); if (c) { c.stack.length = 0; c.hit = 1; c.y = -fs; } };
function draw(t, dt) {
  ctx.fillStyle = '#101317'; ctx.fillRect(0, 0, W, H);
  ctx.font = '400 ' + fs + 'px "JetBrains Mono", monospace';
  ctx.textBaseline = 'top';
  const cap = H * 0.72;
  for (let i = 0; i < cols.length; i++) {
    const c = cols[i], x = 8 + i * cw;
    c.hit *= 0.88;
    const floorY = base - c.stack.length * fs - fs;
    c.y += c.v * dt;
    if (c.y > floorY) {
      if (c.stack.length * fs < cap) { c.stack.push({ ch: c.ch, a: 1 }); c.ch = pick(); c.y = -fs * rnd(4, 0.5); c.v = rnd(380, 150); c.hit = 1; }
      else { c.y = floorY; c.stack.splice(0, 1); c.hit = 1; }
    }
    for (let k = 0; k < c.stack.length; k++) {
      const g = c.stack[k], yy = base - (k + 1) * fs;
      const top = c.stack.length - k;
      ctx.fillStyle = top < 4 ? 'rgba(240,180,41,' + (0.28 + g.a * 0.55) + ')' : 'rgba(230,228,220,' + (0.1 + g.a * (1 - k / 30)) + ')';
      ctx.fillText(g.ch, x, yy);
    }
    if (c.y < base) {
      ctx.fillStyle = 'rgba(95,173,86,' + (0.5 + c.hit * 0.5) + ')';
      ctx.fillText(c.ch, x, c.y);
    }
  }
  ctx.textAlign = 'left';
}`,
},
{
  n: 62, slug: 'ascii-blob', title: 'ASCII Field', blurb: 'Three drifting masses sampled onto a character grid. The pointer is the light.',
  tags: ['canvas', 'type'], pal: ['#F4F1E8', '#1C1B17', '#7A6A53', '#A9B39B'], pair: 'sm', chrome: 'corner',
  script: `
const RAMP = ' .:-=+*#%@';
let cw = 8, ch = 14, nc = 0, nr = 0, nodes = [];
function mk() {
  cw = W < 700 ? 7 : 8; ch = cw * 1.65;
  nc = Math.floor(W / cw); nr = Math.floor(H / ch);
  nodes = [];
  for (let i = 0; i < 3; i++) nodes.push({ a: rnd(TAU), r: rnd(0.24, 0.1), s: rnd(0.45, -0.45), rad: rnd(0.2, 0.11), ph: rnd(TAU) });
}
__init = mk; __rs = mk;
function draw(t, dt) {
  ctx.fillStyle = '#F4F1E8'; ctx.fillRect(0, 0, W, H);
  ctx.font = '400 ' + Math.round(cw * 1.5) + 'px "JetBrains Mono", monospace';
  ctx.textBaseline = 'top';
  const mx = P.moved ? P.x : W * 0.62, my = P.moved ? P.y : H * 0.34;
  const blobs = nodes.map((n, i) => {
    const a = n.a + t * n.s;
    return { x: W * 0.5 + Math.cos(a) * W * n.r, y: H * 0.52 + Math.sin(a * 1.3 + i) * H * n.r * 0.8, r: Math.min(W, H) * n.rad * (1 + Math.sin(t * 0.6 + n.ph) * 0.14) };
  });
  if (P.down) blobs.push({ x: mx, y: my, r: Math.min(W, H) * 0.15 });
  const spread = Math.min(W, H) * 0.62;
  for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) {
    const x = i * cw + cw * 0.5, y = j * ch + ch * 0.5;
    let f = 0;
    for (const b of blobs) { const dx = x - b.x, dy = y - b.y; f += (b.r * b.r) / (dx * dx + dy * dy + 60); }
    if (f < 0.1) continue;
    const lit = cl(1 - Math.hypot(x - mx, y - my) / spread, 0, 1);
    const v = cl((1 - Math.exp(-f * 1.1)) * (0.62 + lit * 0.55), 0, 0.999);
    const gi = Math.floor(v * (RAMP.length - 1));
    if (gi < 1) continue;
    ctx.fillStyle = lit > 0.52 ? 'rgba(122,106,83,' + (0.45 + v * 0.5) + ')' : 'rgba(28,27,23,' + (0.18 + v * 0.62) + ')';
    ctx.fillText(RAMP[gi], i * cw, j * ch);
  }
  ctx.fillStyle = 'rgba(28,27,23,0.4)';
  ctx.font = '10px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('three fields · hold to add a fourth', W - 22, H - 42);
  ctx.textAlign = 'left';
}`,
},
{
  n: 63, slug: 'code-rain', title: 'Code Rain', blurb: 'A wall of tokens scrolling down, each tail dimmer than the head above it.',
  tags: ['canvas', 'type'], pal: ['#050A0E', '#CFFFE0', '#2BFF88', '#7C5CFF'], pair: 'ms', chrome: 'side',
  script: `
const TOK = '01ABCDEF0123456789{}[]()<>/|=+-*&^%$#@!?~;:'.split('');
const tk = () => TOK[Math.floor(rnd(TOK.length))];
let cols = [], fs = 16, cw = 0, rows = 0;
function mk() {
  fs = W < 700 ? 12 : 16;
  cw = fs * 1.06;
  rows = Math.ceil(H / fs) + 1;
  const n = Math.ceil(W / cw) + 1;
  cols = [];
  for (let i = 0; i < n; i++) {
    const g = [];
    for (let k = 0; k < rows; k++) g.push(tk());
    cols.push({ y: rnd(H / fs, -H / fs * 0.7), v: rnd(13, 4), len: Math.round(rnd(20, 7)), g, glow: 0 });
  }
}
__init = mk; __rs = mk;
__pm = __pd = function () { const c = cols[Math.floor(P.x / cw)]; if (c) c.glow = 1; };
function draw(t, dt) {
  ctx.fillStyle = '#050A0E'; ctx.fillRect(0, 0, W, H);
  ctx.font = '400 ' + fs + 'px "JetBrains Mono", monospace';
  ctx.textBaseline = 'top';
  for (let i = 0; i < cols.length; i++) {
    const c = cols[i], cx = i * cw;
    c.glow *= 0.9;
    const near = P.moved ? cl(1 - Math.abs(P.x - cx) / 130, 0, 1) : 0;
    c.y += c.v * (1 + c.glow * 2.4 + near * 0.5) * dt;
    const head = Math.floor(c.y);
    if (Math.random() < dt * 8) c.g[((head % rows) + rows) % rows] = tk();
    for (let k = 0; k < c.len; k++) {
      const r = head - k;
      if (r < 0 || r > rows) continue;
      const a = Math.pow(1 - k / c.len, 1.6);
      const glyph = c.g[(((r % rows) + rows) % rows)];
      if (k === 0) ctx.fillStyle = 'rgba(207,255,224,' + (0.85 + c.glow * 0.15) + ')';
      else if (k < 3) ctx.fillStyle = 'rgba(43,' + Math.round(220 + c.glow * 35) + ',136,' + (0.3 + a * 0.6) + ')';
      else ctx.fillStyle = 'rgba(124,92,255,' + (a * 0.6) + ')';
      ctx.fillText(glyph, cx, r * fs);
    }
    if (head - c.len > rows) { c.y = rnd(-8, -70); c.len = Math.round(rnd(20, 7)); c.v = rnd(13, 4); }
  }
  ctx.textAlign = 'left';
}`,
},
{
  n: 64, slug: 'relay-terminal', title: 'Relay Terminal', blurb: 'A prompt that answers twelve commands, and a history that remembers the rest.',
  tags: ['canvas', 'type', 'interaction'], pal: ['#0C0A07', '#EADFC8', '#FFB347', '#8AB07A'], pair: 'ms', chrome: 'bar',
  script: `
const FILES = {
  'readme.txt': ['one hundred small machines.', 'each one its own loop. none of them shared.'],
  'd.mjs': ['export const list = [ ... twenty of them ... ]'],
  'notes.md': ['# notes', 'a terminal is a place, not a widget.', 'the caret is the only honest cursor.'],
};
const PROMPT = 'atlas@relay:~$ ';
let out = [], input = '', hist = [], hi = -1, nCmd = 0;
const say = (s) => { out.push(s); if (out.length > 200) out.shift(); };
const CMD = {
  help: () => ['the twelve verbs', '  help  ls  cat  echo  date  whoami', '  uname  ps  ping  banner  history  clear'],
  ls: () => [Object.keys(FILES).join('   ')],
  cat: (a) => FILES[a] ? FILES[a].map((l) => '  ' + l) : ['cat: ' + (a || 'missing operand') + ': no such file'],
  echo: (a) => [a],
  date: () => [new Date().toString().slice(0, 24)],
  whoami: () => ['someone holding a pointer over a canvas'],
  uname: () => ['atlas canvas-2d 100x1'],
  ps: () => ['  PID  CMD', '    1  draw(t, dt)  running', '    2  this prompt  waiting'],
  ping: () => ['ping: no network here. try echo instead.'],
  banner: () => ['+----------------------------+', '|  A T L A S   /   R E L A Y |', '+----------------------------+'],
  history: () => hist.length ? hist.map((h, i) => '  ' + (i + 1) + '  ' + h) : ['(empty)'],
  clear: () => { out = []; return []; },
};
function run(cmd) {
  const p = cmd.trim().split(' ').filter(Boolean), name = p[0] || '';
  if (!name) return;
  nCmd++;
  if (!CMD[name]) { say('relay: ' + name + ': command not found — try help'); return; }
  for (const l of CMD[name](p.slice(1).join(' '))) say(l);
}
__init = function () {
  out = []; input = ''; hist = []; hi = -1; nCmd = 0;
  ['+--------------------------------+', '|   A T L A S   /   R E L A Y    |', '+--------------------------------+', 'relay v0.4 · twelve verbs · no network', 'files: readme.txt   d.mjs   notes.md', '', 'type help, then try cat readme.txt', ''].forEach(say);
};
window.addEventListener('keydown', function (e) {
  if (e.metaKey || e.ctrlKey) return;
  if (e.key === 'Enter') { say(PROMPT + input); if (input.trim()) { hist.push(input); run(input); } input = ''; hi = -1; }
  else if (e.key === 'Backspace') input = input.slice(0, -1);
  else if (e.key === 'ArrowUp' && hist.length) { hi = hi < 0 ? hist.length - 1 : Math.max(0, hi - 1); input = hist[hi]; }
  else if (e.key === 'ArrowDown' && hi >= 0) { hi++; input = hi >= hist.length ? (hi = -1, '') : hist[hi]; }
  else if (e.key.length === 1) input += e.key;
});
function draw(t, dt) {
  ctx.fillStyle = '#0C0A07'; ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'top'; ctx.textAlign = 'left';
  const lh = 17, fs = 13, xa = 26, xb = W * 0.62, ya = 76, yb = H - 26;
  ctx.strokeStyle = 'rgba(234,223,200,0.1)'; ctx.lineWidth = 1;
  ctx.strokeRect(xa - 12.5, ya - 16.5, xb - xa + 24, yb - ya + 26);
  ctx.strokeStyle = 'rgba(234,223,200,0.07)'; ctx.beginPath();
  ctx.moveTo(xb + 11, ya - 16); ctx.lineTo(xb + 11, yb + 9); ctx.stroke();
  ctx.font = '400 ' + fs + 'px "JetBrains Mono", monospace';
  const vis = Math.max(3, Math.floor((yb - ya - 28) / lh)), start = Math.max(0, out.length - vis);
  for (let i = start; i < out.length; i++) {
    const y = ya + (i - start) * lh, line = out[i], isP = line.indexOf(PROMPT) === 0;
    if (isP) { ctx.fillStyle = 'rgba(138,176,122,0.95)'; ctx.fillText(PROMPT, xa, y); ctx.fillStyle = 'rgba(234,223,200,0.95)'; ctx.fillText(line.slice(PROMPT.length), xa + ctx.measureText(PROMPT).width, y); }
    else { ctx.fillStyle = line.charAt(0) === '+' ? 'rgba(255,179,71,0.5)' : 'rgba(234,223,200,0.66)'; ctx.fillText(line, xa, y); }
  }
  const yIn = yb - 22, pxx = xa + ctx.measureText(PROMPT).width;
  ctx.fillStyle = 'rgba(138,176,122,0.9)'; ctx.fillText(PROMPT, xa, yIn);
  ctx.fillStyle = 'rgba(234,223,200,0.95)'; ctx.fillText(input, pxx, yIn);
  if (Math.floor(t * 2.2) % 2 === 0) { ctx.fillStyle = 'rgba(255,179,71,0.9)'; ctx.fillRect(pxx + ctx.measureText(input).width + 1, yIn + 1, 7, fs + 2); }
  const d = new Date(), pad = (n) => (n < 10 ? '0' : '') + n, sx = xb + 32;
  ctx.font = '10px "JetBrains Mono", monospace'; ctx.fillStyle = 'rgba(234,223,200,0.3)'; ctx.fillText('STATUS', sx, 78);
  ctx.font = '400 21px "JetBrains Mono", monospace'; ctx.fillStyle = 'rgba(255,179,71,0.85)'; ctx.fillText(pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()), sx, 96);
  ctx.font = '10px "JetBrains Mono", monospace'; ctx.fillStyle = 'rgba(234,223,200,0.3)'; ctx.fillText('COMMANDS ' + nCmd, sx, 136);
  ctx.fillText('LINES HELD ' + out.length, sx, 154); ctx.fillText('FILES', sx, 194);
  ctx.fillStyle = 'rgba(138,176,122,0.85)'; Object.keys(FILES).forEach((f, i) => ctx.fillText(f, sx, 212 + i * 18));
  ctx.fillStyle = 'rgba(234,223,200,0.2)'; ctx.fillText('↑ ↓ recall a command', sx, H - 68); ctx.fillText('click, then type', sx, H - 50);
}`,
},
{
  n: 65, slug: 'typing-drift', title: 'Typing Drift', blurb: 'A passage, your keystrokes, and two numbers that only move when you do.',
  tags: ['canvas', 'type', 'interaction'], pal: ['#EDEAE2', '#22211D', '#2F6F4E', '#C0453A'], pair: 'sg', chrome: 'bar',
  script: `
const PASS = [
  'the atlas holds one hundred machines and every one of them keeps its own slow time',
  'a river is only a list of decisions that water made on the way downhill',
  'type slowly enough to mean it and the sentence will still arrive on schedule',
];
let txt = '', pos = 0, st = null, startAt = 0, done = false, wrong = 0, typed = 0, lines = [];
function reflow() {
  const cw = W < 700 ? 10.5 : 13.5;
  const cols = Math.max(20, Math.floor((W * 0.74) / cw));
  lines = [];
  let start = 0, sp = -1;
  for (let i = 0; i < txt.length; i++) {
    if (txt[i] === ' ') sp = i;
    if (i - start >= cols) {
      const cut = sp > start + 4 ? sp : i;
      lines.push({ s: start, e: cut });
      start = cut + 1; sp = -1;
    }
  }
  lines.push({ s: start, e: txt.length });
}
function newRun() { txt = PASS[Math.floor(rnd(PASS.length))]; pos = 0; st = new Uint8Array(txt.length); startAt = 0; done = false; wrong = 0; typed = 0; reflow(); }
__init = newRun;
__rs = function () { reflow(); };
window.addEventListener('keydown', function (e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (done) { newRun(); return; }
  if (e.key === 'Backspace') { if (pos > 0) { pos--; typed--; if (st[pos] === 2) wrong--; st[pos] = 0; } e.preventDefault(); return; }
  if (e.key.length !== 1 || pos >= txt.length) return;
  if (!startAt) startAt = performance.now();
  st[pos] = e.key === txt[pos] ? 1 : 2;
  if (st[pos] === 2) wrong++;
  pos++; typed++;
  if (pos >= txt.length) done = true;
});
function draw(t, dt) {
  const el = startAt ? (performance.now() - startAt) / 1000 : 0;
  const wpm = el > 1 ? Math.round((pos / 5) / (el / 60)) : 0;
  const acc = typed ? Math.round(((typed - wrong) / typed) * 100) : 100;
  ctx.fillStyle = '#EDEAE2'; ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#22211D'; ctx.font = '400 46px "Instrument Serif", Georgia, serif';
  ctx.fillText(wpm + ' wpm', 24, 96);
  ctx.fillStyle = '#2F6F4E'; ctx.fillText(acc + '%', 24 + ctx.measureText(wpm + ' wpm').width + 34, 96);
  ctx.fillStyle = 'rgba(34,33,29,0.45)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('WPM / ACCURACY · ' + el.toFixed(1) + 's · ' + Math.round((pos / Math.max(1, txt.length)) * 100) + '% through', 26, 124);
  const cw = W < 700 ? 10.5 : 13.5, lh = cw * 2.1;
  const x0 = (W - Math.min(W * 0.74, 78 * cw)) / 2;
  const y0 = H * 0.5 - (lines.length * lh) / 2 + 22;
  ctx.font = '400 ' + (cw * 1.35) + 'px "JetBrains Mono", monospace';
  ctx.textBaseline = 'alphabetic';
  for (let li = 0; li < lines.length; li++) {
    const L = lines[li], y = y0 + li * lh;
    for (let i = L.s; i < L.e; i++) {
      const x = x0 + (i - L.s) * cw;
      if (i === pos) {
        ctx.fillStyle = 'rgba(34,33,29,0.85)';
        ctx.fillRect(x - 1, y - cw * 1.15, cw + 1, cw * 1.5);
        ctx.fillStyle = '#EDEAE2';
      } else if (st[i] === 1) ctx.fillStyle = '#22211D';
      else if (st[i] === 2) ctx.fillStyle = '#C0453A';
      else ctx.fillStyle = 'rgba(34,33,29,0.32)';
      ctx.fillText(txt[i], x, y);
      if (st[i] === 2) { ctx.fillStyle = 'rgba(192,69,58,0.7)'; ctx.fillRect(x, y + 4, cw - 1, 1.5); }
    }
  }
  ctx.fillStyle = 'rgba(34,33,29,0.4)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText(done ? 'finished in ' + el.toFixed(1) + 's — press any key for another' : 'start typing — backspace is allowed', x0, H - 46);
}`,
},
{
  n: 66, slug: 'split-flap', title: 'Split Flap', blurb: 'Twenty-eight little hinged panels spelling one sentence, one clack at a time.',
  tags: ['canvas', 'type'], pal: ['#14161C', '#F2EEE4', '#FF7A45', '#3FC1C9'], pair: 'gs', chrome: 'corner',
  script: `
const SENT = ['ONE LETTER AT A TIME, PLEASE', 'CLICK THE BOARD FOR THE NEXT ONE', 'SIXTY PANELS AND ONE HINGE'];
const N = 28;
let cells = [], si = -1, hold = 0, cw = 0, chh = 0, x0 = 0, y0 = 0;
function mk() {
  cw = Math.min(32, (W - 50) / N); chh = cw * 2.55;
  x0 = (W - cw * N) / 2; y0 = H * 0.42 - chh * 0.5;
  cells = [];
  for (let i = 0; i < N; i++) cells.push({ cur: ' ', to: ' ', p: -1, q: false, d: 0 });
}
__init = mk; __rs = mk;
function send(str) {
  const s = str.toUpperCase().padEnd(N).slice(0, N);
  cells.forEach((c, i) => { c.to = s[i]; c.q = c.cur !== c.to; c.p = 0; c.d = rnd(0.85, 0) + i * 0.028; });
  hold = 0;
}
__pd = function () { si = (si + 1) % SENT.length; send(SENT[si]); };
function face(x, y, w, h, ch, sq, top) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, top ? y : y + h / 2, w, h / 2); ctx.clip();
  ctx.translate(w / 2 + x, y + h / 2); ctx.scale(1, Math.max(0.02, sq)); ctx.fillText(ch, 0, 0);
  ctx.restore();
}
function draw(t, dt) {
  ctx.fillStyle = '#14161C'; ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(242,238,228,0.28)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('DEPARTURES · 28 PANELS · ONE HINGE', x0, y0 - 26);
  ctx.strokeStyle = 'rgba(242,238,228,0.1)'; ctx.strokeRect(x0 - 11.5, y0 - 11.5, cw * N + 23, chh + 23);
  ctx.textAlign = 'center'; ctx.font = '500 ' + Math.round(chh * 0.62) + 'px "Space Grotesk", sans-serif';
  let flipping = 0;
  for (let i = 0; i < N; i++) {
    const c = cells[i], x = x0 + i * cw;
    if (c.q) { c.d -= dt; if (c.d <= 0) { c.p += dt / 0.13; if (c.p >= 1) { c.cur = c.to; c.p = -1; c.q = false; } } flipping++; }
    const hot = c.q && c.p > 0;
    ctx.fillStyle = hot ? 'rgba(255,122,69,0.16)' : 'rgba(242,238,228,0.055)';
    ctx.fillRect(x + 1, y0, cw - 2, chh);
    ctx.strokeStyle = 'rgba(242,238,228,0.1)'; ctx.strokeRect(x + 1.5, y0 + 0.5, cw - 3, chh - 1);
    ctx.fillStyle = hot ? '#FF7A45' : '#F2EEE4';
    if (!c.q) { if (c.cur !== ' ') ctx.fillText(c.cur, x + cw / 2, y0 + chh / 2 + 1); }
    else if (c.p < 0.5) { face(x, y0, cw, chh, c.cur, 1 - c.p * 2, true); face(x, y0, cw, chh, c.cur, 1, false); }
    else { face(x, y0, cw, chh, c.to, 1, true); face(x, y0, cw, chh, c.to, c.p * 2 - 1, false); }
    ctx.strokeStyle = 'rgba(20,22,28,0.9)'; ctx.beginPath();
    ctx.moveTo(x + 1, y0 + chh / 2); ctx.lineTo(x + cw - 1, y0 + chh / 2); ctx.stroke();
  }
  if (!flipping) { hold += dt; if (hold > 2.4) { si = (si + 1) % SENT.length; send(SENT[si]); } }
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(242,238,228,0.32)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText((flipping ? flipping + ' flipping' : 'settled') + ' · click for the next sentence', x0, y0 + chh + 26);
}`,
},
{
  n: 67, slug: 'flip-clock', title: 'Flip Clock', blurb: 'Six hinged cards and the real time, pulled from the machine once a second.',
  tags: ['canvas', 'type'], pal: ['#E7E3DA', '#16161B', '#B23A2C', '#8C8779'], pair: 'sg', chrome: 'side',
  script: `
let cards = [], lastStr = '', tz = '';
const pad = (n) => (n < 10 ? '0' : '') + n;
function stamp() { const d = new Date(); return pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()); }
__init = function () {
  const d = new Date();
  tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || 'local') + ' · ' + d.toLocaleDateString();
  lastStr = stamp();
  cards = lastStr.split('').map((ch) => ({ v: ch, pv: ch, p: -1 }));
};
__rs = function () { __init(); };
function card(x, y, w, h, a, b, p) {
  const hy = y + h / 2;
  ctx.fillStyle = '#1B1B21'; ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, w * 0.09); else ctx.rect(x, y, w, h);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.045)'; ctx.fillRect(x, y, w, h / 2 - 1);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '400 ' + Math.round(h * 0.72) + 'px "Instrument Serif", Georgia, serif';
  const show = (ch, sq, top) => {
    ctx.save(); ctx.beginPath(); ctx.rect(x, top ? y : hy, w, h / 2); ctx.clip();
    ctx.translate(x + w / 2, hy); ctx.scale(1, Math.max(0.02, sq));
    ctx.fillStyle = '#F1EDE4'; ctx.fillText(ch, 0, -h * 0.02); ctx.restore();
  };
  show(p < 0 || p < 0.5 ? a : b, p < 0 ? 1 : p < 0.5 ? 1 - p * 2 : 1, true);
  show(p < 0 || p < 0.5 ? a : b, p < 0 || p < 0.5 ? 1 : p * 2 - 1, false);
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x, hy); ctx.lineTo(x + w, hy); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 1; ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, w * 0.09); else ctx.rect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.stroke();
}
function draw(t, dt) {
  const s = stamp();
  if (s !== lastStr) {
    for (let i = 0; i < cards.length; i++) if (cards[i].v !== s[i]) { cards[i].pv = cards[i].v; cards[i].v = s[i]; cards[i].p = 0; }
    lastStr = s;
  }
  ctx.fillStyle = '#E7E3DA'; ctx.fillRect(0, 0, W, H);
  const w = Math.min((H * 0.4) * 0.74, (W * 0.84) / 7.24), h = w / 0.74;
  const gap = w * 0.1, colonW = w * 0.42, total = w * 6 + gap * 4 + colonW * 2;
  let x = (W - total) / 2;
  const y = H * 0.48 - h / 2;
  for (let i = 0; i < 6; i++) {
    const c = cards[i];
    if (c.p >= 0) { c.p += dt / 0.24; if (c.p >= 1) c.p = -1; }
    card(x, y, w, h, c.pv, c.v, c.p);
    x += w + gap;
    if (i % 2 === 1 && i < 5) {
      ctx.fillStyle = Math.floor(t) % 2 === 0 ? '#B23A2C' : 'rgba(22,22,27,0.35)';
      ctx.beginPath(); ctx.arc(x + colonW / 2, y + h * 0.34, w * 0.06, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(x + colonW / 2, y + h * 0.66, w * 0.06, 0, TAU); ctx.fill();
      x += colonW + gap;
    }
  }
  ctx.fillStyle = 'rgba(22,22,27,0.5)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(tz, (W - total) / 2, y + h + 34);
  ctx.fillStyle = 'rgba(22,22,27,0.28)';
  ctx.fillText('twenty-four hour · flips on the second', (W - total) / 2, y + h + 52);
}`,
},
{
  n: 68, slug: 'dot-matrix', title: 'Dot Matrix', blurb: 'A five-millimetre pitch, a long strip of type, and a slow rightward drift.',
  tags: ['canvas', 'type'], pal: ['#08070A', '#FFF3E2', '#FF9F1C', '#E71D36'], pair: 'sm', chrome: 'bar',
  script: `
const MSGS = ['ATLAS  /  100', 'SMALL MACHINES, LONG PATIENCE', 'DOTS AT A FIVE PIXEL PITCH'];
let mi = 0, tx = null, tctx = null, tw = 0, th = 0, dots = null, dw = 0, dh = 0, off = 0, pace = 34;
const pitch = 9;
function build(str) {
  const h = 110;
  tx = document.createElement('canvas');
  tctx = tx.getContext('2d');
  tctx.font = '700 ' + h + 'px "Space Grotesk", sans-serif';
  const w = Math.ceil(tctx.measureText(str).width) + 90;
  tx.width = w; tx.height = Math.ceil(h * 1.32);
  tctx.fillStyle = '#000'; tctx.fillRect(0, 0, tx.width, tx.height);
  tctx.fillStyle = '#fff'; tctx.font = '700 ' + h + 'px "Space Grotesk", sans-serif';
  tctx.textBaseline = 'middle';
  tctx.fillText(str, 45, tx.height * 0.55);
  tw = tx.width; th = tx.height;
  const img = tctx.getImageData(0, 0, tw, th).data;
  dw = Math.ceil(tw / pitch); dh = Math.ceil(th / pitch);
  dots = new Uint8Array(dw * dh);
  for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) {
    const sx = Math.min(tw - 1, Math.round(x * pitch + pitch / 2));
    const sy = Math.min(th - 1, Math.round(y * pitch + pitch / 2));
    dots[y * dw + x] = img[(sy * tw + sx) * 4] > 96 ? 1 : 0;
  }
}
__init = function () { mi = 0; off = 0; build(MSGS[0]); };
__pd = function () { mi = (mi + 1) % MSGS.length; build(MSGS[mi]); };
__pm = function () { if (P.down) off -= (P.x - P.px) * 2.2; };
function draw(t, dt) {
  ctx.fillStyle = '#08070A'; ctx.fillRect(0, 0, W, H);
  off += pace * dt * (P.moved && !P.down ? 1.6 : 1);
  const panelW = Math.min(W * 0.84, 660);
  const sp = panelW / 34;
  const x0 = (W - panelW) / 2, y0 = H * 0.56 - (dh * sp) / 2;
  const cols = Math.ceil(panelW / sp), rowsAll = dh;
  const r = sp * 0.34;
  for (let y = 0; y < rowsAll; y++) {
    for (let x = 0; x < cols; x++) {
      const cx = x0 + x * sp + sp / 2, cy = y0 + y * sp + sp / 2;
      const on = dots[y * dw + (((Math.floor(off) + x) % dw) + dw) % dw];
      if (on) {
        ctx.fillStyle = 'rgba(255,159,28,0.16)';
        ctx.beginPath(); ctx.arc(cx, cy, r * 1.9, 0, TAU); ctx.fill();
        ctx.fillStyle = '#FF9F1C';
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(255,243,226,0.07)';
        ctx.beginPath(); ctx.arc(cx, cy, r * 0.72, 0, TAU); ctx.fill();
      }
    }
  }
  ctx.fillStyle = 'rgba(255,243,226,0.34)';
  ctx.font = '10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('34 columns · ' + dh + ' rows · ' + dw + ' dots in the strip · drag to scrub', W / 2, y0 + dh * sp + 34);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#E71D36';
  ctx.beginPath(); ctx.arc(x0 + panelW + 16, y0 + dh * sp + 31, 3, 0, TAU); ctx.fill();
}`,
},
{
  n: 69, slug: 'morse-lamp', title: 'Morse Lamp', blurb: 'Dots, dashes and the gaps between them, timed to a single counting unit.',
  tags: ['canvas', 'type'], pal: ['#0A0E14', '#E4EDF5', '#F25F5C', '#70C1B3'], pair: 'ms', chrome: 'bar',
  script: `
const CODE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.' };
const MSGS = ['SOS', 'HELLO WORLD', 'ATLAS', 'SEND HELP'];
let segs = [], letters = [], total = 0, clock = 0, mi = 0, msg = '';
const unit = 0.085;
function build(s) {
  msg = s; segs = []; letters = []; total = 0;
  const push = (on, d, ch, sym) => { segs.push({ on, d, t0: total, ch, sym }); total += d; };
  const cs = s.split('');
  cs.forEach((ch, i) => {
    if (ch === ' ') { push(0, 7, '', -1); return; }
    const code = CODE[ch] || '';
    letters.push({ ch, t0: total });
    code.split('').forEach((sy, k) => { push(1, sy === '.' ? 1 : 3, ch, k); if (k < code.length - 1) push(0, 1, ch, k); });
    const nx = cs[i + 1];
    push(0, nx === undefined ? 0 : nx === ' ' ? 4 : 3, '', -1);
  });
  clock = 0;
}
__init = function () { mi = 0; build(MSGS[0]); };
__pd = function () { mi = (mi + 1) % MSGS.length; build(MSGS[mi]); };
function draw(t, dt) {
  clock += dt / unit; if (clock > total) clock = 0;
  let ci = 0, li = 0;
  for (let i = 0; i < segs.length; i++) { if (segs[i].t0 <= clock) ci = i; if (letters[i] && letters[i].t0 <= clock) li = i; }
  const cur = segs[ci], on = cur.on && clock - cur.t0 < cur.d, narrow = W < 700, lampX = narrow ? W * 0.5 : W * 0.24, lampY = narrow ? H * 0.13 : H * 0.44, R = Math.min(W, H) * (narrow ? 0.1 : 0.135);
  ctx.fillStyle = '#0A0E14'; ctx.fillRect(0, 0, W, H);
  if (on) { const g = ctx.createRadialGradient(lampX, lampY, R * 0.3, lampX, lampY, R * 4.2); g.addColorStop(0, 'rgba(242,95,92,0.4)'); g.addColorStop(1, 'rgba(242,95,92,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lampX, lampY, R * 4.2, 0, TAU); ctx.fill(); }
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + t * 0.12; ctx.fillStyle = 'rgba(228,237,245,' + (i % 6 === 0 ? 0.22 : 0.1) + ')'; ctx.fillRect(lampX + Math.cos(a) * R * 1.75 - 1, lampY + Math.sin(a) * R * 1.75 - 1, 2, 2); }
  ctx.beginPath(); ctx.arc(lampX, lampY, R * 1.45, 0, TAU); ctx.strokeStyle = 'rgba(112,193,179,' + (on ? 0.45 : 0.1) + ')'; ctx.lineWidth = 1; ctx.stroke();
  ctx.beginPath(); ctx.arc(lampX, lampY, R, 0, TAU); ctx.fillStyle = on ? '#F25F5C' : 'rgba(228,237,245,0.05)'; ctx.fill();
  ctx.strokeStyle = on ? 'rgba(242,95,92,0.9)' : 'rgba(228,237,245,0.22)'; ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = '500 11px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(228,237,245,0.32)'; ctx.fillText(on ? 'KEY DOWN' : 'KEY UP', lampX - 24, lampY + R * 1.72);
  ctx.font = '500 26px "JetBrains Mono", monospace';
  const widths = letters.map((L) => ctx.measureText(L.ch).width + 12);
  let lx = lampX - widths.reduce((a, b) => a + b, 0) / 2;
  for (let i = 0; i < letters.length; i++) {
    const nx = letters[i + 1] ? letters[i + 1].t0 : total;
    ctx.fillStyle = i === li ? '#F25F5C' : clock >= nx ? 'rgba(228,237,245,0.82)' : 'rgba(228,237,245,0.17)';
    ctx.fillText(letters[i].ch, lx, lampY + R * 2.45); lx += widths[i]; }
  const px = narrow ? 20 : W * 0.55, pw = narrow ? W - 40 : W * 0.38, ty = narrow ? H * 0.5 : H * 0.4, bandY = narrow ? H * 0.33 : 84;
  const unitPx = pw / Math.max(24, total);
  ctx.font = '10px "JetBrains Mono", monospace'; ctx.fillStyle = 'rgba(228,237,245,0.36)'; ctx.fillText('TRANSMITTING · ' + Math.round(1 / unit) + ' UNITS PER SECOND', px, bandY);
  ctx.fillStyle = '#E4EDF5'; ctx.font = '500 30px "JetBrains Mono", monospace'; ctx.fillText(letters[li].ch, px, bandY + 50);
  const code = CODE[letters[li].ch] || '', live = on && cur.ch === letters[li].ch ? cur.sym : -1;
  let mx = px + 40;
  for (let k = 0; k < code.length; k++) {
    const w = code[k] === '-' ? 28 : 10;
    ctx.fillStyle = k === live ? '#F25F5C' : 'rgba(228,237,245,0.24)';
    if (w > 10) ctx.fillRect(mx, bandY + 28, w, 7); else { ctx.beginPath(); ctx.arc(mx + 5, bandY + 31.5, 5, 0, TAU); ctx.fill(); }
    mx += w + 9; }
  ctx.font = '10px "JetBrains Mono", monospace'; ctx.fillStyle = 'rgba(228,237,245,0.36)'; ctx.fillText('KEYING', px, ty - 24);
  for (const s of segs) {
    if (!s.on) continue;
    ctx.fillStyle = s === cur ? '#F25F5C' : 'rgba(112,193,179,0.55)';
    ctx.fillRect(px + s.t0 * unitPx, ty, Math.max(2, s.d * unitPx - 1.5), 9); }
  ctx.strokeStyle = 'rgba(228,237,245,0.14)'; ctx.beginPath(); ctx.moveTo(px, ty + 22); ctx.lineTo(px + pw, ty + 22); ctx.stroke();
  ctx.fillStyle = '#E4EDF5'; ctx.fillRect(px + clock * unitPx, ty + 17, 1.5, 11);
  ctx.fillStyle = '#A6EDE0'; ctx.font = '15px "JetBrains Mono", monospace';
  const pat = msg.split('').map((c) => c === ' ' ? '/' : (CODE[c] || '')).join('  ');
  let yy = ty + 58, line = '';
  for (const w of pat.split('  ')) {
    if ((line + w).length > 30) { ctx.fillText(line, px, yy); yy += 18; line = ''; }
    line += w + '  ';
  }
  ctx.fillText(line, px, yy);
  ctx.font = '10px "JetBrains Mono", monospace'; ctx.fillStyle = 'rgba(228,237,245,0.34)';
  ctx.fillText('unit 1 · dash 3 · gaps 1 / 3 / 7', px, ty + 150); ctx.fillText('click for the next message', px, H - 40);
}`,
},
{
  n: 70, slug: 'sphere-light', title: 'Sphere, Lit', blurb: 'A sentence wound around a turning sphere, lit from wherever your pointer sits.',
  tags: ['canvas', 'type'], pal: ['#0B0B0D', '#EDEAE0', '#A8C0A0', '#6E7A75'], pair: 'ms', chrome: 'corner',
  script: `
const TXT = 'THE ATLAS IS A HUNDRED SMALL MACHINES AND EACH ONE TURNS IN ITS OWN DIRECTION · ';
const LAT = 21, LON = 42;
function draw(t, dt) {
  ctx.fillStyle = '#0B0B0D'; ctx.fillRect(0, 0, W, H);
  const R = Math.min(W, H) * 0.42;
  const cx = W * 0.52, cy = H * 0.5;
  const yaw = t * 0.17 + (P.moved ? (P.x / W - 0.5) * 1.1 : 0.2);
  const pitch = 0.24 + (P.moved ? (P.y / H - 0.5) * 0.55 : 0);
  let lx = P.moved ? (P.x / W - 0.5) * 2 : -0.35;
  let ly = P.moved ? -(P.y / H - 0.5) * 2 : 0.7;
  const ll = Math.hypot(lx, ly, 1);
  lx /= ll; ly /= ll;
  const lz = 1 / ll;
  const fs = Math.max(10, Math.min(17, R / 13));
  ctx.beginPath(); ctx.arc(cx, cy, R * 1.02, 0, TAU);
  ctx.strokeStyle = 'rgba(237,234,224,0.05)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < LAT; i++) {
    const th = -Math.PI / 2 + ((i + 0.5) / LAT) * Math.PI;
    const ct = Math.cos(th), st = Math.sin(th);
    const band = Math.max(5, Math.round(LON * Math.abs(ct)));
    for (let j = 0; j < band; j++) {
      const ph = (j / band) * TAU + yaw;
      const x0 = ct * Math.cos(ph), y0 = st, z0 = ct * Math.sin(ph);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const y1 = y0 * cp - z0 * sp, z1 = y0 * sp + z0 * cp;
      const sx = cx + x0 * R, sy = cy - y1 * R;
      if (z1 < -0.12) continue;
      const front = cl((z1 + 0.12) / 0.9, 0, 1);
      const lam = cl(x0 * lx + y1 * ly + z1 * lz, 0, 1);
      const glow = Math.pow(lam, 2.2);
      ctx.font = '400 ' + (fs * (0.74 + front * 0.36)).toFixed(1) + 'px "JetBrains Mono", monospace';
      const ch = TXT[(i * 7 + j) % TXT.length];
      if (glow > 0.36) { ctx.fillStyle = 'rgba(168,192,160,' + (0.35 + glow * 0.6) + ')'; }
      else ctx.fillStyle = 'rgba(237,234,224,' + (0.08 + front * 0.26 + glow * 0.22) + ')';
      ctx.fillText(ch, sx, sy);
    }
  }
  ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(237,234,224,0.3)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('light ' + (P.moved ? 'from the pointer' : 'from upper left'), W - 22, H - 44);
  ctx.textAlign = 'left';
}`,
},
{
  n: 71, slug: 'anagram-race', title: 'Anagram Race', blurb: 'Unscramble the word before the bar empties. Speed is the only multiplier.',
  tags: ['game', 'type', 'interaction'], pal: ['#150B14', '#FFE9F3', '#FF3D81', '#FFC93C'], pair: 'sg', chrome: 'bar',
  script: `
const WORDS = ['lantern', 'harbour', 'cipher', 'meridian', 'compass', 'glacier', 'mosaic', 'thimble', 'quarry', 'vintage', 'tundra', 'palace', 'fathom', 'juniper'];
let word = '', scr = '', typed = '', timer = 20, score = 0, best = 0, solved = 0, flash = 0, flashCol = '#FF3D81', done = false;
function next() {
  const w = WORDS[Math.floor(rnd(WORDS.length))], a = w.split('');
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(i + 1)); const s = a[i]; a[i] = a[j]; a[j] = s; }
  word = w; scr = a.join(''); typed = ''; timer = 20; done = false;
  if (scr === word) scr = a.slice(1).join('') + a[0];
}
__init = next;
window.addEventListener('keydown', function (e) {
  if (e.metaKey || e.ctrlKey || e.altKey || done) return;
  if (e.key === 'Backspace') { typed = typed.slice(0, -1); e.preventDefault(); return; }
  if (e.key.length !== 1 || !/[a-z]/i.test(e.key)) return;
  typed += e.key.toLowerCase();
  if (typed.length !== word.length) return;
  timer -= 0.4;
  if (typed === word) {
    score += Math.max(5, Math.round(timer * 5)); solved++; best = Math.max(best, Math.round(timer));
    flash = 1; flashCol = '#FFC93C'; done = true; setTimeout(next, 620);
  } else { typed = ''; flash = 1; flashCol = '#FF3D81'; }
});
function draw(t, dt) {
  if (!done) { timer -= dt; if (timer <= 0) { timer = 0; done = true; flash = 1; flashCol = '#FF3D81'; setTimeout(next, 700); } }
  flash *= 0.93;
  ctx.fillStyle = '#150B14'; ctx.fillRect(0, 0, W, H);
  if (flash > 0.02) { ctx.globalAlpha = flash * 0.14; ctx.fillStyle = flashCol; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center';
  const cx = W / 2, cy = H * 0.42, fs = Math.min(66, W / (scr.length + 3));
  ctx.font = '400 ' + Math.round(fs) + 'px "Instrument Serif", Georgia, serif';
  const letters = scr.toUpperCase().split(''), gap = fs * 0.18;
  const widths = letters.map((c) => ctx.measureText(c).width);
  let x = cx - (widths.reduce((a, b) => a + b, 0) + gap * (letters.length - 1)) / 2;
  for (let i = 0; i < letters.length; i++) { ctx.fillStyle = '#FFE9F3'; ctx.fillText(letters[i], x + widths[i] / 2, cy); x += widths[i] + gap; }
  const sw = Math.min(30, fs * 0.46), sgap = 8, sy = cy + fs * 0.66;
  let sx = cx - (word.length * sw + (word.length - 1) * sgap) / 2;
  for (let i = 0; i < word.length; i++) {
    const filled = i < typed.length;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(sx, sy, sw, sw * 1.3, 3); else ctx.rect(sx, sy, sw, sw * 1.3);
    ctx.fillStyle = filled ? 'rgba(255,61,129,0.14)' : 'rgba(255,233,243,0.04)'; ctx.fill();
    ctx.strokeStyle = filled ? 'rgba(255,61,129,0.65)' : 'rgba(255,233,243,0.14)'; ctx.lineWidth = 1; ctx.stroke();
    if (filled) { ctx.fillStyle = '#FF3D81'; ctx.font = '400 ' + Math.round(sw * 0.8) + 'px "JetBrains Mono", monospace'; ctx.fillText(typed[i].toUpperCase(), sx + sw / 2, sy + sw * 0.92); }
    sx += sw + sgap;
  }
  const uw = Math.max(60, fs * 5);
  ctx.fillStyle = 'rgba(255,233,243,0.18)'; ctx.fillRect(cx - uw / 2, sy + sw * 1.9, uw, 2);
  ctx.fillStyle = '#FF3D81'; ctx.fillRect(cx - uw / 2, sy + sw * 1.9, uw * cl(timer / 20, 0, 1), 2);
  ctx.textAlign = 'left'; ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(255,233,243,0.65)'; ctx.fillText(Math.ceil(timer) + 's', cx + uw / 2 + 12, sy + sw * 1.95);
  ctx.fillStyle = 'rgba(255,233,243,0.35)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText(word.length + ' letters', cx + uw / 2 + 12, sy + sw * 1.95 + 16);
  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,233,243,0.55)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText(score + ' pts · ' + solved + ' solved · best ' + best + 's left', cx, H - 66);
  ctx.fillStyle = 'rgba(255,233,243,0.3)'; ctx.fillText('type the word, it checks itself', cx, H - 48);
  ctx.textAlign = 'left';
}`,
},
{
  n: 72, slug: 'palindrome-river', title: 'Palindrome River', blurb: 'A sentence and its reflection. Only the letters that line up with their mirror agree.',
  tags: ['canvas', 'language'], pal: ['#EFF3EF', '#16211A', '#3E6B5A', '#9BB8A8'], pair: 'sg', chrome: 'corner',
  script: `
const LINES = ['A MAN A PLAN A CANAL PANAMA', 'THE RIVER REMEMBERS ITS OWN NAME', 'WAS IT A CAR OR A CAT I SAW'];
let li = 0, str = '', disp = [], dodge = [], need = 0, reveal = 0, speed = 1;
function load() {
  str = LINES[li];
  const letters = str.split('').filter((c) => c !== ' ');
  const n = letters.length;
  const dp = [];
  for (let i = 0; i < n; i++) { dp.push(new Uint8Array(n)); dp[i][i] = 1; }
  for (let len = 2; len <= n; len++) for (let i = 0; i + len - 1 < n; i++) {
    const j = i + len - 1;
    dp[i][j] = letters[i] === letters[j] ? (len === 2 ? 2 : dp[i + 1][j - 1] + 2) : Math.max(dp[i + 1][j], dp[i][j - 1]);
  }
  need = n - dp[0][n - 1];
  disp = str.split('');
  reveal = 0;
}
__init = load;
__pd = function () { li = (li + 1) % LINES.length; load(); };
__pm = function () { if (P.down) reveal = cl((P.x / W) * disp.length, 0, disp.length); };
function draw(t, dt) {
  if (!P.down) reveal = Math.min(disp.length, reveal + dt * 30);
  ctx.fillStyle = '#EFF3EF'; ctx.fillRect(0, 0, W, H);
  const cw = Math.min(34, (W * 0.9) / Math.max(8, disp.length));
  const x0 = (W - cw * disp.length) / 2;
  const axis = H * 0.46, amp = Math.min(9, H * 0.022);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '400 ' + Math.round(cw * 1.05) + 'px "Instrument Serif", Georgia, serif';
  const shown = Math.floor(reveal);
  for (let i = 0; i < shown; i++) {
    const ch = disp[i];
    if (ch === ' ') continue;
    const x = x0 + i * cw + cw / 2;
    const wav = Math.sin(i * 0.34 + t * 1.1) * amp;
    const yTop = axis - 44 + wav;
    const yBot = axis + 44 + wav * 0.6;
    const mirror = disp[disp.length - 1 - i];
    const match = mirror === ch;
    if (match) {
      ctx.strokeStyle = 'rgba(62,107,90,0.26)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, yTop + cw * 0.55); ctx.lineTo(x, yBot - cw * 0.55); ctx.stroke();
    }
    ctx.fillStyle = match ? '#3E6B5A' : '#16211A';
    ctx.fillText(ch, x, yTop);
    ctx.save(); ctx.translate(x, yBot); ctx.scale(1, -1);
    ctx.fillStyle = match ? 'rgba(62,107,90,0.55)' : 'rgba(22,33,26,0.2)';
    ctx.fillText(mirror, 0, 0);
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(62,107,90,0.22)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x0, axis); ctx.lineTo(x0 + cw * disp.length, axis); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(22,33,26,0.55)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText(need + ' insertion(s) from a palindrome · ' + disp.length + ' glyphs', W / 2, H - 62);
  ctx.fillStyle = 'rgba(22,33,26,0.32)';
  ctx.fillText('drag to lift the water · click for the next line', W / 2, H - 44);
  ctx.textAlign = 'left';
}`,
},
{
  n: 73, slug: 'caesar-wheel', title: 'Caesar Wheel', blurb: 'Two alphabets, one ring you can turn by hand, and the cipher that falls out of it.',
  tags: ['canvas', 'language', 'interaction'], pal: ['#1A1512', '#F2E6CF', '#E0A34A', '#8E4A3C'], pair: 'gs', chrome: 'side',
  script: `
const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const MSG = 'THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG';
let shiftF = 3, shift = 3, dragAng = 0;
__init = function () { shiftF = 3; shift = 3; dragAng = 0; };
__pd = function () { dragAng = Math.atan2(P.y - H * 0.48, P.x - W * 0.32); shiftF = shift; };
__pm = function () {
  if (!P.down) return;
  const a = Math.atan2(P.y - H * 0.48, P.x - W * 0.32);
  let d = a - dragAng;
  while (d > Math.PI) d -= TAU;
  while (d < -Math.PI) d += TAU;
  dragAng = a;
  shiftF += d / (TAU / 26);
  shift = ((Math.round(shiftF) % 26) + 26) % 26;
};
__pu = function () { shiftF = shift; };
function enc(letter, k) { const i = AL.indexOf(letter); return i < 0 ? letter : AL[(i + k) % 26]; }
function wrapText(str, x, y, w, fnt, col, lh) {
  ctx.font = fnt; ctx.fillStyle = col;
  let line = '';
  for (const ch of str) {
    if (ctx.measureText(line + ch).width > w && line) { ctx.fillText(line, x, y); y += lh; line = ''; }
    line += ch;
  }
  ctx.fillText(line, x, y);
  return y;
}
function draw(t, dt) {
  ctx.fillStyle = '#1A1512'; ctx.fillRect(0, 0, W, H);
  const cx = W * 0.32, cy = H * 0.48, R = Math.min(W * 0.26, H * 0.4);
  const ang = -shift * (TAU / 26);
  ctx.strokeStyle = 'rgba(242,230,207,0.12)'; ctx.lineWidth = 1;
  [1, 0.7, 0.52].forEach((k) => { ctx.beginPath(); ctx.arc(cx, cy, R * k, 0, TAU); ctx.stroke(); });
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '500 ' + Math.round(R * 0.085) + 'px "Space Grotesk", sans-serif';
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI / 2 + (i / 26) * TAU;
    ctx.fillStyle = i === 0 ? '#E0A34A' : 'rgba(242,230,207,0.82)';
    ctx.fillText(AL[i], cx + Math.cos(a) * R * 0.61, cy + Math.sin(a) * R * 0.61);
    const oa = a + ang;
    ctx.fillStyle = i === shift ? '#E0A34A' : 'rgba(242,230,207,0.42)';
    ctx.fillText(AL[i], cx + Math.cos(oa) * R * 0.85, cy + Math.sin(oa) * R * 0.85);
  }
  ctx.strokeStyle = 'rgba(224,163,74,0.45)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(cx, cy - R * 0.52); ctx.lineTo(cx, cy - R * 0.85); ctx.stroke();
  ctx.fillStyle = '#E0A34A';
  ctx.beginPath(); ctx.arc(cx, cy - R * 0.85, 3, 0, TAU); ctx.fill();
  ctx.font = '400 ' + Math.round(R * 0.3) + 'px "Instrument Serif", Georgia, serif';
  ctx.fillText(String(shift), cx, cy - R * 0.05);
  ctx.fillStyle = 'rgba(242,230,207,0.42)'; ctx.font = '9px "JetBrains Mono", monospace';
  ctx.fillText('SHIFT', cx, cy + R * 0.24);
  ctx.textAlign = 'left';
  const px = W * 0.62, lim = W - px - 28;
  ctx.fillStyle = 'rgba(242,230,207,0.38)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('PLAIN', px, 92);
  let y = wrapText(MSG, px, 118, lim, '400 15px "JetBrains Mono", monospace', 'rgba(242,230,207,0.85)', 22);
  y += 46;
  ctx.fillStyle = 'rgba(242,230,207,0.38)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('CIPHER', px, y);
  wrapText(MSG.split('').map((c) => enc(c, shift)).join(''), px, y + 26, lim, '400 15px "JetBrains Mono", monospace', '#E0A34A', 22);
  ctx.fillStyle = 'rgba(242,230,207,0.26)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('DRAG THE RING TO CHANGE THE SHIFT', px, 68);
}`,
},
{
  n: 74, slug: 'word-clock', title: 'Word Clock', blurb: 'Ten rows of letters, and only the ones that spell the actual time are lit.',
  tags: ['type', 'time'], pal: ['#0E0E0C', '#E9E4D6', '#C9B458', '#6B6A5E'], pair: 'ms', chrome: 'bar',
  script: `
const GRID = ['ITLISASAMPM', 'ACQUARTERDC', 'TWENTYFIVEX', 'HALFSTENFTO', 'PASTERUNINE', 'ONESIXTHREE', 'FOURFIVETWO', 'EIGHTELEVEN', 'SEVENTWELVE', 'TENSEOCLOCK'];
const W_ = { IT: [0, 0], IS: [0, 3], QUARTER: [1, 2], TWENTY: [2, 0], FIVE: [2, 6], HALF: [3, 0], TEN: [3, 5], TO: [3, 9], PAST: [4, 0], NINE: [4, 7], ONE: [5, 0], SIX: [5, 3], THREE: [5, 6], FOUR: [6, 0], F: [6, 4], TWO: [6, 8], EIGHT: [7, 0], ELEVEN: [7, 5], SEVEN: [8, 0], TWELVE: [8, 5], T: [9, 0], OCLOCK: [9, 5] };
const HOUR = [null, 'ONE', 'TWO', 'THREE', 'FOUR', 'F', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN', 'ELEVEN', 'TWELVE'];
const MIN = { 5: ['FIVE'], 10: ['TEN'], 15: ['QUARTER'], 20: ['TWENTY'], 25: ['TWENTY', 'FIVE'] };
let lit = {}, target = {}, txt = '';
function phrase(d) {
  let h = d.getHours() % 12; if (h === 0) h = 12;
  const r = Math.round(d.getMinutes() / 5) * 5;
  const mm = r % 60, hh = r >= 60 ? (h % 12) + 1 : h;
  const out = ['IT', 'IS'];
  if (mm === 0) out.push(HOUR[hh], 'OCLOCK');
  else if (mm === 30) out.push('HALF', 'PAST', HOUR[hh]);
  else if (mm < 30) out.push(...MIN[mm], 'PAST', HOUR[hh]);
  else out.push(...MIN[60 - mm], 'TO', HOUR[hh]);
  return out;
}
function relight(force) {
  const words = phrase(new Date());
  const set = {};
  for (const w of words) {
    const p = W_[w];
    if (!p) continue;
    for (let i = 0; i < w.length; i++) set[p[0] + ':' + (p[1] + i)] = 1;
  }
  target = set;
  txt = words.join(' ');
  if (force) lit = {};
}
__init = function () { relight(true); };
__pd = relight;
function draw(t, dt) {
  const d = new Date();
  if (d.getSeconds() === 0 || !txt) relight(false);
  ctx.fillStyle = '#0E0E0C'; ctx.fillRect(0, 0, W, H);
  const gw = 11, gh = 10;
  const cell = Math.min(W / (gw + 3.4), H / (gh + 3.2));
  const x0 = (W - cell * gw) / 2 + cell * 0.1;
  const y0 = (H - cell * gh) / 2 - cell * 0.35;
  ctx.font = '500 ' + Math.round(cell * 0.68) + 'px "JetBrains Mono", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const hx = P.moved ? P.x : -9999, hy = P.moved ? P.y : -9999;
  for (let r = 0; r < gh; r++) for (let c = 0; c < gw; c++) {
    const key = r + ':' + c;
    const on = target[key] ? 1 : 0;
    const cur = lit[key] || 0;
    lit[key] = cur + (on - cur) * Math.min(1, dt * 7);
    const x = x0 + c * cell + cell / 2, y = y0 + r * cell + cell / 2;
    const near = cl(1 - Math.hypot(x - hx, y - hy) / (cell * 2.6), 0, 1);
    const v = lit[key];
    ctx.fillStyle = v > 0.02
      ? 'rgba(233,228,214,' + (0.14 + v * 0.86) + ')'
      : 'rgba(233,228,214,' + (0.07 + near * 0.16) + ')';
    if (v > 0.6 && target[key]) ctx.fillStyle = 'rgba(201,180,88,' + (0.25 + v * 0.75) + ')';
    ctx.fillText(GRID[r][c], x, y);
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(233,228,214,0.42)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText(txt.toLowerCase() + ' · ' + d.getSeconds() + 's', W / 2, 34);
  ctx.textAlign = 'left';
}`,
},
{
  n: 75, slug: 'poem-assembler', title: 'Poem Assembler', blurb: 'Four banks of fragments and a seed. The same seed always gives the same poem.',
  tags: ['type', 'language'], pal: ['#181818', '#EFEBE2', '#B0A48C', '#5B5750'], pair: 'sg', chrome: 'corner',
  script: `
const A = ['the river remembers', 'a hinge holds', 'the lamp keeps', 'the window learns', 'the ladder forgets', 'the tide counts', 'the clock borrows', 'a wire carries'];
const B = ['what the field', 'what the room', 'what the summer', 'what the machine', 'what the kitchen', 'what the harbour'];
const C = ['forgot', 'kept', 'sold', 'buried', 'lent', 'named'];
const D = ['and every small', 'and each quiet', 'and half the', 'and none of the', 'and not one'];
const E = ['engine', 'door', 'argument', 'letter', 'promise', 'window'];
const F = ['answers in turn.', 'stays closed.', 'arrives late.', 'says yes.', 'counts to ten.'];
let seed = 4021, poem = [], built = 0;
function rng(s) {
  let a = s >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
function assemble(s) {
  const r = rng(s);
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  poem = [pick(A), pick(B) + ' ' + pick(C), pick(D) + ' ' + pick(E), pick(F)];
  built = performance.now() / 1000;
}
__init = function () { assemble(seed); };
__pu = function () { seed = (seed * 1103515245 + 12345) % 99991; assemble(seed); };
__pm = function () { if (P.down) { const s2 = Math.floor(cl(P.x / W, 0, 1) * 99990) + 1; if (s2 !== seed) { seed = s2; assemble(seed); } } };
function draw(t, dt) {
  ctx.fillStyle = '#181818'; ctx.fillRect(0, 0, W, H);
  const el = t - built;
  const fs = Math.min(40, W / 18);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.font = '400 ' + Math.round(fs) + 'px "Instrument Serif", Georgia, serif';
  const x0 = Math.max(56, W * 0.16);
  let budget = Math.floor(el * 130);
  for (let i = 0; i < poem.length; i++) {
    const line = poem[i];
    const y = H * 0.31 + i * fs * 1.5;
    let pre = '';
    for (let k = 0; k < line.length; k++) {
      ctx.fillStyle = 'rgba(239,235,226,' + (budget-- > 0 ? 1 : 0.06) + ')';
      ctx.fillText(line[k], x0 + ctx.measureText(pre).width + fs * 0.12 * i, y);
      pre += line[k];
    }
  }
  ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(176,164,140,0.9)';
  ctx.fillText('seed ' + seed, W - 190, 96);
  ctx.fillStyle = 'rgba(239,235,226,0.32)';
  ctx.fillText('click or drag for another seed', W - 190, 114);
  ctx.fillStyle = 'rgba(239,235,226,0.22)';
  for (let i = 0; i < 4; i++) ctx.fillText('0' + (i + 1), x0 - 34, H * 0.31 + i * fs * 1.5 - fs * 0.1);
  ctx.strokeStyle = 'rgba(239,235,226,0.09)';
  ctx.beginPath(); ctx.moveTo(x0 - 20, H * 0.17); ctx.lineTo(x0 - 20, H * 0.31 + fs * 1.5 * 3 + 10); ctx.stroke();
}`,
},
{
  n: 76, slug: 'table-tennis', title: 'Table Tennis', blurb: 'Your paddle follows the pointer. The other one watches the ball and guesses late.',
  tags: ['game', 'canvas'], pal: ['#0A1018', '#E8EEF4', '#00E0B8', '#FF4D6D'], pair: 'sm', chrome: 'bar',
  script: `
let bx = 0, by = 0, vx = 0, vy = 0, p1 = 0, p2 = 0, s1 = 0, s2 = 0, serve = 1, trail = [], ph = 0;
function reset(d) {
  bx = W / 2; by = H / 2;
  const a = rnd(0.5, -0.5);
  vx = Math.cos(a) * 430 * d; vy = Math.sin(a) * 430;
  serve = 1; trail = [];
}
__init = function () { s1 = 0; s2 = 0; reset(1); p1 = p2 = H / 2; };
__rs = function () { p1 = p2 = H / 2; reset(1); };
__pd = function () { if (s1 >= 7 || s2 >= 7) { s1 = s2 = 0; reset(1); } };
function draw(t, dt) {
  ctx.fillStyle = '#0A1018'; ctx.fillRect(0, 0, W, H);
  const pw = 9, ph2 = Math.max(58, H * 0.17), goal = W - 40;
  ctx.strokeStyle = 'rgba(232,238,244,0.14)'; ctx.lineWidth = 2; ctx.setLineDash([7, 11]);
  ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.setLineDash([]);
  p1 = lerp(p1, P.moved ? cl(P.y, ph2 / 2 + 30, H - ph2 / 2 - 20) : H / 2, 0.32);
  if (serve > 0) {
    serve -= dt;
    ph += dt;
    p2 = lerp(p2, by + Math.sin(ph * 1.4) * 34, 0.06);
  } else {
    ph += dt;
    const want = by + Math.sin(ph * 2.7) * 26;
    p2 += cl(want - p2, -260 * dt, 260 * dt);
    bx += vx * dt; by += vy * dt;
    if (by < 34 || by > H - 20) { by = cl(by, 34, H - 20); vy *= -1; }
    if (bx > goal - pw - 8 && bx < goal + 4 && Math.abs(by - p2) < ph2 / 2 + 6 && vx > 0) {
      vx *= -1.05; vy += (by - p2) * 4.2; bx = goal - pw - 12;
    }
    if (bx < 44 && Math.abs(by - p1) < ph2 / 2 + 6 && vx < 0) {
      vx *= -1.04; vy += (by - p1) * 4.6; bx = 44;
    }
    if (bx < -20) { s2++; serve = 0.9; reset(1); }
    if (bx > W + 20) { s1++; serve = 0.9; reset(-1); }
    if (Math.abs(vy) > 640) vy = Math.sign(vy) * 640;
    trail.push([bx, by]); if (trail.length > 14) trail.shift();
  }
  for (let i = 0; i < trail.length; i++) {
    ctx.fillStyle = 'rgba(0,224,184,' + (i / trail.length) * 0.4 + ')';
    ctx.beginPath(); ctx.arc(trail[i][0], trail[i][1], 3 + (i / trail.length) * 4, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = '#E8EEF4'; ctx.fillRect(36, p1 - ph2 / 2, pw, ph2);
  ctx.fillStyle = '#FF4D6D'; ctx.fillRect(goal, p2 - ph2 / 2, pw, ph2);
  ctx.beginPath(); ctx.arc(bx, by, 8, 0, TAU); ctx.fillStyle = '#00E0B8'; ctx.fill();
  ctx.font = '500 30px "Space Grotesk", sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(232,238,244,0.7)';
  ctx.fillText(s1 + ' : ' + s2, W / 2, 96);
  ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(232,238,244,0.35)';
  ctx.textAlign = 'center';
  ctx.fillText('first to seven · the right paddle only guesses', W / 2, H - 42);
  ctx.textAlign = 'left';
}`,
},
{
  n: 77, slug: 'tetris-lite', title: 'Tetris, Lite', blurb: 'Ten columns, seven shapes, and a line that disappears when it is finally full.',
  tags: ['game', 'canvas'], pal: ['#0D0B14', '#EDE7F6', '#7C4DFF', '#FFD166'], pair: 'gs', chrome: 'side',
  script: `
const SH = { I: [[0, 0], [1, 0], [2, 0], [3, 0]], O: [[0, 0], [1, 0], [0, 1], [1, 1]], T: [[0, 0], [1, 0], [2, 0], [1, 1]], S: [[1, 0], [2, 0], [0, 1], [1, 1]], Z: [[0, 0], [1, 0], [1, 1], [2, 1]], J: [[0, 0], [0, 1], [1, 1], [2, 1]], L: [[2, 0], [0, 1], [1, 1], [2, 1]] };
const KEYS = Object.keys(SH), COLS = 10, ROWS = 18;
let board = [], cur = null, nextK = 'T', drop = 0, lines = 0, over = false, flash = 0;
function blank() { const b = []; for (let y = 0; y < ROWS; y++) b.push(new Array(COLS).fill(0)); return b; }
function fit(cx, cy, cells) {
  const set = cells || cur.cells, ox = cx === undefined ? cur.x : cx, oy = cy === undefined ? cur.y : cy;
  for (const [x, y] of set) {
    const gx = ox + x, gy = oy + y;
    if (gx < 0 || gx >= COLS || gy >= ROWS) return false;
    if (gy >= 0 && board[gy][gx]) return false;
  }
  return true;
}
function spawn(k) {
  cur = { k, cells: SH[k].map((c) => [c[0], c[1]]), x: 3, y: 0, big: k === 'I' };
  if (!fit()) over = true;
}
function rotate() {
  const n = cur.big ? 4 : 3, rc = cur.cells.map(([x, y]) => [n - 1 - y, x]);
  for (let kick = 0; kick < 3; kick++) if (fit(cur.x + kick, cur.y, rc)) { cur.cells = rc; cur.x += kick; return; }
}
function lock() {
  for (const [x, y] of cur.cells) if (cur.y + y >= 0) board[cur.y + y][cur.x + x] = 1;
  let cleared = 0;
  for (let y = ROWS - 1; y >= 0; y--) if (board[y].every((v) => v)) { board.splice(y, 1); board.unshift(new Array(COLS).fill(0)); cleared++; y++; }
  if (cleared) { lines += cleared; flash = 1; }
  spawn(nextK); nextK = KEYS[Math.floor(rnd(KEYS.length))];
}
function reset() {
  board = blank(); lines = 0; over = false; flash = 0;
  for (let y = ROWS - 5; y < ROWS; y++) for (let x = 0; x < COLS; x++) board[y][x] = Math.random() < 0.42 ? 1 : 0;
  for (let x = 0; x < COLS; x++) if (Math.random() < 0.5) board[ROWS - 1][x] = 0;
  nextK = KEYS[Math.floor(rnd(KEYS.length))];
  spawn(KEYS[Math.floor(rnd(KEYS.length))]);
}
__init = reset;
__pd = function () { if (over) reset(); else { while (fit(cur.x, cur.y + 1)) cur.y++; lock(); } };
window.addEventListener('keydown', function (e) {
  if (!cur || over) return;
  if (e.key === 'ArrowLeft' && fit(cur.x - 1)) cur.x--;
  if (e.key === 'ArrowRight' && fit(cur.x + 1)) cur.x++;
  if (e.key === 'ArrowDown' && fit(cur.x, cur.y + 1)) cur.y++;
  if (e.key === 'ArrowUp') rotate();
  if (e.key === ' ') { while (fit(cur.x, cur.y + 1)) cur.y++; lock(); e.preventDefault(); }
});
function draw(t, dt) {
  const s = Math.min((H - 100) / ROWS, (W * 0.46) / COLS), bw = s * COLS, bh = s * ROWS;
  const x0 = Math.max(40, W * 0.44 - bw / 2), y0 = H * 0.5 - bh / 2 + 8;
  ctx.fillStyle = '#0D0B14'; ctx.fillRect(0, 0, W, H);
  if (!over) { drop += dt; if (drop > 0.52) { drop = 0; if (fit(cur.x, cur.y + 1)) cur.y++; else lock(); } }
  flash *= 0.92;
  ctx.strokeStyle = 'rgba(237,231,246,0.1)'; ctx.lineWidth = 1;
  for (let x = 0; x <= COLS; x++) { ctx.beginPath(); ctx.moveTo(x0 + x * s, y0); ctx.lineTo(x0 + x * s, y0 + bh); ctx.stroke(); }
  for (let y = 0; y <= ROWS; y++) { ctx.beginPath(); ctx.moveTo(x0, y0 + y * s); ctx.lineTo(x0 + bw, y0 + y * s); ctx.stroke(); }
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (board[y][x]) { ctx.fillStyle = 'rgba(124,77,255,' + (0.55 + flash * 0.4) + ')'; ctx.fillRect(x0 + x * s + 1, y0 + y * s + 1, s - 2, s - 2); }
  if (cur && !over) for (const [x, y] of cur.cells) { ctx.fillStyle = '#FFD166'; ctx.fillRect(x0 + (cur.x + x) * s + 1, y0 + (cur.y + y) * s + 1, s - 2, s - 2); }
  ctx.fillStyle = 'rgba(237,231,246,0.45)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText('LINES ' + lines, x0 + bw + 24, y0 + 18);
  ctx.fillStyle = 'rgba(237,231,246,0.8)'; ctx.font = '500 13px "Space Grotesk", sans-serif'; ctx.fillText('NEXT', x0 + bw + 24, y0 + 46);
  for (const [x, y] of SH[nextK]) { ctx.fillStyle = '#FFD166'; ctx.fillRect(x0 + bw + 24 + x * s * 0.7, y0 + 58 + y * s * 0.7, s * 0.7 - 2, s * 0.7 - 2); }
  ctx.fillStyle = 'rgba(237,231,246,0.35)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('← → move', x0 + bw + 24, y0 + 150); ctx.fillText('↑ rotate', x0 + bw + 24, y0 + 166); ctx.fillText('space drop', x0 + bw + 24, y0 + 182);
  if (over) {
    ctx.fillStyle = 'rgba(13,11,20,0.72)'; ctx.fillRect(x0, y0, bw, bh);
    ctx.fillStyle = '#FFD166'; ctx.font = '500 20px "Space Grotesk", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('stacked out', x0 + bw / 2, y0 + bh / 2 - 6);
    ctx.fillStyle = 'rgba(237,231,246,0.6)'; ctx.font = '11px "JetBrains Mono", monospace'; ctx.fillText(lines + ' lines · click to reset', x0 + bw / 2, y0 + bh / 2 + 18);
  }
}`,
},
{
  n: 78, slug: 'tilt-maze', title: 'Tilt Maze', blurb: 'A steel ball in a carved maze. The pointer tilts the board and gravity does the rest.',
  tags: ['game', 'physics'], pal: ['#12100D', '#F0E7D8', '#D96C3B', '#5C8A73'], pair: 'gs', chrome: 'bar',
  script: `
let wg = 0, wh = 0, walls = null, cell = 0, ox = 0, oy = 0, ball = null, goal = null, won = 0, trail = [];
function carve() {
  const cols = W < 700 ? 8 : 11, rows = W < 700 ? 6 : 7;
  wg = cols * 2 + 1; wh = rows * 2 + 1;
  walls = new Uint8Array(wg * wh).fill(1);
  const seen = new Uint8Array(cols * rows), stack = [[0, 0]];
  seen[0] = 1; walls[wg + 1] = 0;
  while (stack.length) {
    const [cx, cy] = stack[stack.length - 1];
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => cx + dx >= 0 && cy + dy >= 0 && cx + dx < cols && cy + dy < rows && !seen[(cy + dy) * cols + cx + dx]);
    if (!dirs.length) { stack.pop(); continue; }
    const [dx, dy] = dirs[Math.floor(rnd(dirs.length))], nx = cx + dx, ny = cy + dy;
    seen[ny * cols + nx] = 1;
    walls[(cy * 2 + 1 + dy) * wg + (cx * 2 + 1 + dx)] = 0; walls[(ny * 2 + 1) * wg + (nx * 2 + 1)] = 0;
    stack.push([nx, ny]);
  }
  cell = Math.min((W * 0.74) / wg, (H * 0.63) / wh);
  ox = (W - wg * cell) / 2; oy = (H - wh * cell) / 2 + 12;
  ball = { x: ox + cell * 1.5, y: oy + cell * 1.5, vx: 0, vy: 0, r: cell * 0.3 }; goal = { x: ox + (wg - 1.5) * cell, y: oy + (wh - 1.5) * cell };
  trail = []; won = 0;
}
__init = carve; __rs = carve;
__pd = function () { if (won > 0) carve(); };
function push() {
  const ci = Math.floor((ball.x - ox) / cell), cj = Math.floor((ball.y - oy) / cell);
  for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) {
    if (i < 0 || j < 0 || i >= wg || j >= wh || !walls[j * wg + i]) continue;
    const rx = ox + i * cell, ry = oy + j * cell;
    const nx = cl(ball.x, rx, rx + cell), ny = cl(ball.y, ry, ry + cell);
    let dx = ball.x - nx, dy = ball.y - ny;
    const d = Math.hypot(dx, dy);
    if (d > ball.r) continue;
    if (d < 0.01) {
      dx = ball.x - (rx + cell / 2); dy = ball.y - (ry + cell / 2);
      const px = cell / 2 + ball.r - Math.abs(dx), py = cell / 2 + ball.r - Math.abs(dy);
      if (px < py) { ball.x += Math.sign(dx || 1) * px; ball.vx *= -0.5; } else { ball.y += Math.sign(dy || 1) * py; ball.vy *= -0.5; }
      continue;
    }
    const k = (ball.r - d) / d; ball.x += dx * k; ball.y += dy * k;
    if (Math.abs(dx) > Math.abs(dy)) ball.vx *= -0.55; else ball.vy *= -0.55;
  }
}
function draw(t, dt) {
  const tx = P.moved ? cl((P.x / W - 0.5) * 2, -1, 1) : Math.sin(t * 0.6) * 0.5;
  const ty = P.moved ? cl((P.y / H - 0.5) * 2, -1, 1) : 0.4;
  if (!won) {
    ball.vx += tx * 1500 * dt; ball.vy += ty * 1500 * dt; ball.vx *= 0.985; ball.vy *= 0.985;
    ball.x += ball.vx * dt; ball.y += ball.vy * dt;
    push(); trail.push([ball.x, ball.y]); if (trail.length > 26) trail.shift();
    if (Math.hypot(ball.x - goal.x, ball.y - goal.y) < ball.r * 0.9) won = 1;
  }
  ctx.fillStyle = '#12100D'; ctx.fillRect(0, 0, W, H);
  for (let j = 0; j < wh; j++) for (let i = 0; i < wg; i++) {
    if (!walls[j * wg + i]) continue;
    ctx.fillStyle = 'rgba(240,231,216,' + ((i + j) % 2 ? 0.1 : 0.07) + ')'; ctx.fillRect(ox + i * cell + 0.5, oy + j * cell + 0.5, cell - 1, cell - 1);
  }
  ctx.strokeStyle = 'rgba(240,231,216,0.12)'; ctx.strokeRect(ox, oy, wg * cell, wh * cell);
  ctx.beginPath(); ctx.arc(goal.x, goal.y, cell * 0.34, 0, TAU); ctx.fillStyle = 'rgba(92,138,115,0.75)'; ctx.fill();
  for (let i = 0; i < trail.length; i++) {
    ctx.fillStyle = 'rgba(217,108,59,' + (i / trail.length) * 0.28 + ')';
    ctx.beginPath(); ctx.arc(trail[i][0], trail[i][1], ball.r * (0.4 + i / trail.length * 0.6), 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, TAU); ctx.fillStyle = '#D96C3B'; ctx.fill();
  ctx.beginPath(); ctx.arc(ball.x - ball.r * 0.3, ball.y - ball.r * 0.3, ball.r * 0.28, 0, TAU); ctx.fillStyle = 'rgba(240,231,216,0.55)'; ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = 'rgba(240,231,216,0.4)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('tilt ' + tx.toFixed(2) + ' / ' + ty.toFixed(2) + (won ? ' · solved, click to carve another' : ' · the pointer is gravity'), W / 2, H - 42);
  ctx.textAlign = 'left';
}`,
},
{
  n: 79, slug: 'hanoi-solver', title: 'Hanoi, Solved', blurb: 'A recursive plan played back one disc at a time, in exactly the fewest moves there are.',
  tags: ['canvas', 'algorithm'], pal: ['#1B1A17', '#E8E2D4', '#8C8474', '#C2503C'], pair: 'sg', chrome: 'bar',
  script: `
let n = 5, pegs = [[], [], []], plan = [], mi = 0, prog = 0, flying = null, hold = 0, speed = 1;
function planFor(k) {
  const out = [];
  (function rec(d, a, b, c) { if (!d) return; rec(d - 1, a, c, b); out.push([a, c]); rec(d - 1, b, a, c); })(k, 0, 1, 2);
  return out;
}
function reset(k) {
  n = k; pegs = [[], [], []];
  for (let i = n; i >= 1; i--) pegs[0].push(i);
  plan = planFor(n); mi = 0; prog = 0; flying = null; hold = 0;
}
__init = function () { reset(5); };
__pd = function () { reset(n >= 7 ? 3 : n + 1); };
function moveDur() { return 0.42 / speed; }
function draw(t, dt) {
  const baseY = H * 0.74, pw = Math.min(W * 0.25, 236);
  const pegX = [W / 2 - pw, W / 2, W / 2 + pw];
  const topY = H * 0.26;
  const discH = Math.min(24, (baseY - topY) / (n + 1));
  if (!flying && mi < plan.length) {
    const from = plan[mi][0];
    flying = { size: pegs[from].pop(), from, to: plan[mi][1] };
    prog = 0;
  }
  if (flying) {
    prog += dt / moveDur();
    if (prog >= 1) { pegs[flying.to].push(flying.size); flying = null; mi++; prog = 0; }
  } else if (mi >= plan.length) { hold += dt; if (hold > 2.6) reset(n >= 7 ? 3 : n + 1); }
  ctx.fillStyle = '#1B1A17'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(232,226,212,0.22)'; ctx.lineWidth = 3;
  for (const x of pegX) { ctx.beginPath(); ctx.moveTo(x, topY); ctx.lineTo(x, baseY); ctx.stroke(); }
  ctx.strokeRect(W * 0.5 - pw * 1.5, baseY, pw * 3, 3);
  ctx.fillStyle = 'rgba(232,226,212,0.3)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  for (let p = 0; p < 3; p++) ctx.fillText('PEG ' + (p + 1), pegX[p], baseY + 26);
  ctx.textAlign = 'left';
  for (let p = 0; p < 3; p++) {
    const stack = pegs[p];
    for (let i = 0; i < stack.length; i++) {
      const size = stack[i], w = pw * 0.2 + (size / n) * pw * 0.62;
      const y = baseY - (i + 1) * discH + 2;
      ctx.fillStyle = size % 2 ? 'rgba(232,226,212,0.86)' : 'rgba(194,80,60,0.88)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(pegX[p] - w / 2, y, w, discH - 4, discH * 0.35); else ctx.rect(pegX[p] - w / 2, y, w, discH - 4);
      ctx.fill();
    }
  }
  if (flying) {
    const p = cl(prog, 0, 1);
    const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const yStart = baseY - (pegs[flying.from].length + 1) * discH;
    const yEnd = baseY - (pegs[flying.to].length + 1) * discH;
    const x = lerp(pegX[flying.from], pegX[flying.to], e);
    const y = lerp(yStart, yEnd, e) - Math.sin(p * Math.PI) * (baseY - topY) * 0.7;
    const w = pw * 0.2 + (flying.size / n) * pw * 0.62;
    ctx.fillStyle = flying.size % 2 ? 'rgba(232,226,212,0.96)' : 'rgba(194,80,60,0.96)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x - w / 2, y, w, discH - 4, discH * 0.35); else ctx.rect(x - w / 2, y, w, discH - 4);
    ctx.fill();
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(232,226,212,0.85)'; ctx.font = '400 34px "Instrument Serif", Georgia, serif';
  ctx.fillText(mi + ' / ' + plan.length, 24, H * 0.2);
  ctx.fillStyle = 'rgba(232,226,212,0.4)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText(n + ' discs · ' + (Math.pow(2, n) - 1) + ' moves is the minimum · click for ' + (n >= 7 ? 3 : n + 1), 24, H * 0.2 + 22);
}`,
},
{
  n: 80, slug: 'reflex-duel', title: 'Reflex Duel', blurb: 'One target lights. Hit it before the rival does, three rounds out of five.',
  tags: ['game', 'interaction'], pal: ['#0B0F0C', '#E8F5E9', '#B6FF3D', '#FF2E93'], pair: 'gs', chrome: 'bar',
  script: `
const NEED = 3;
let score = [0, 0], phase = 'arm', timer = 1.2, lit = -1, litAt = 0, rival = 0, mine = 0, note = '', round = 0, flash = 0;
function arm() { phase = 'arm'; timer = rnd(2.2, 0.8); lit = -1; note = ''; }
function go() {
  lit = Math.random() < 0.5 ? 0 : 1;
  litAt = performance.now();
  rival = 175 + Math.random() * 135;
  phase = 'live'; mine = 0;
}
function settle() {
  phase = 'result'; timer = 1.5;
  if (mine && lit >= 0 && mine < rival) { score[0]++; note = 'you ' + Math.round(mine) + 'ms · rival ' + Math.round(rival) + 'ms'; }
  else if (mine) { score[1]++; note = 'rival ' + Math.round(rival) + 'ms · you ' + Math.round(mine) + 'ms'; }
  else { score[1]++; note = 'foul — nothing was lit there'; }
  round++;
  flash = 1;
}
__init = function () { score = [0, 0]; round = 0; arm(); };
__pd = function () {
  if (score[0] >= NEED || score[1] >= NEED) { score = [0, 0]; round = 0; arm(); return; }
  if (phase === 'arm') { settle(); return; }
  if (phase !== 'live') return;
  const hit = Math.hypot(P.x - (lit === 0 ? W * 0.33 : W * 0.67), P.y - H * 0.55) < Math.min(W, H) * 0.15;
  mine = hit ? performance.now() - litAt : 0;
  settle();
};
function draw(t, dt) {
  flash *= 0.9;
  if (phase === 'arm') { timer -= dt; if (timer <= 0) go(); }
  else if (phase === 'live') { if (performance.now() - litAt > rival) { mine = 0; settle(); } }
  else if (phase === 'result') { timer -= dt; if (timer <= 0) (score[0] >= NEED || score[1] >= NEED) ? null : arm(); }
  ctx.fillStyle = '#0B0F0C'; ctx.fillRect(0, 0, W, H);
  if (flash > 0.02) { ctx.fillStyle = 'rgba(182,255,61,' + flash * 0.07 + ')'; ctx.fillRect(0, 0, W, H); }
  const R = Math.min(W, H) * 0.15, cy = H * 0.55;
  for (let i = 0; i < 2; i++) {
    const cx = W * (i === 0 ? 0.33 : 0.67);
    const on = phase === 'live' && lit === i;
    const pulse = on ? 1 + Math.sin(t * 18) * 0.03 : 1;
    ctx.beginPath(); ctx.arc(cx, cy, R * pulse, 0, TAU);
    ctx.fillStyle = on ? 'rgba(182,255,61,0.9)' : 'rgba(232,245,233,0.05)';
    ctx.fill();
    ctx.strokeStyle = on ? 'rgba(182,255,61,1)' : 'rgba(232,245,233,0.18)';
    ctx.lineWidth = on ? 2 : 1; ctx.stroke();
    ctx.fillStyle = on ? '#0B0F0C' : 'rgba(232,245,233,0.3)';
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(i === 0 ? 'A' : 'B', cx, cy + 1);
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(232,245,233,0.9)'; ctx.font = '400 40px "Instrument Serif", Georgia, serif';
  ctx.fillText(score[0] + ' — ' + score[1], W / 2, H * 0.2);
  ctx.fillStyle = 'rgba(232,245,233,0.42)'; ctx.font = '11px "JetBrains Mono", monospace';
  ctx.fillText(phase === 'arm' ? 'wait for it' : phase === 'live' ? 'now' : note, W / 2, H * 0.2 + 26);
  for (let i = 0; i < NEED; i++) {
    for (let k = 0; k < 2; k++) {
      const cx = W * 0.5 + (k ? 1 : -1) * (40 + i * 22);
      ctx.beginPath(); ctx.arc(cx, H * 0.55 + Math.min(W, H) * 0.24, 5, 0, TAU);
      ctx.fillStyle = score[k] > i ? (k ? '#FF2E93' : '#B6FF3D') : 'rgba(232,245,233,0.14)';
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(232,245,233,0.28)'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('click the lit target · a bot armed with a random 175–310ms draws the other side', W / 2, H - 30);
}`,
},
];
