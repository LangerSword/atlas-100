/* ---- reproducible randomness: ?seed= makes a page replay exactly ---- */
const QS = new URLSearchParams(location.search);
let SEED = (function () {
  const q = QS.get('seed');
  if (q) return (parseInt(q, 36) >>> 0) || 1;
  return (Math.random() * 4294967295) >>> 0;
})();
const SEED0 = SEED;
const rnd = (a = 1, b = 0) => {
  SEED = (SEED + 0x6D2B79F5) | 0;
  let tt = Math.imul(SEED ^ (SEED >>> 15), 1 | SEED);
  tt = (tt + Math.imul(tt ^ (tt >>> 7), 61 | tt)) ^ tt;
  return b + (((tt ^ (tt >>> 14)) >>> 0) / 4294967296) * (a - b);
};

/* ---- instrument panel, hint, pause, keyboard ---- */
const elInst = document.getElementById('inst');
let fps = 60, fAcc = 0, fN = 0, paused = false;
function paintInst() {
  const rows = [['fps', Math.round(fps)], ['seed', SEED0.toString(36).slice(0, 6)]];
  if (window.__stat) { try { (window.__stat() || []).slice(0, 3).forEach((r) => rows.push(r)); } catch (e) {} }
  elInst.innerHTML = rows.map((kv) => '<span>' + kv[0] + '<b>' + kv[1] + '</b></span>').join('');
}
const setPaused = (v) => { paused = v; document.body.classList.toggle('paused', v); };
const go = (sel) => { const a = document.querySelector('.nv a[rel=' + sel + ']'); if (a) location.href = a.href; };
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); setPaused(!paused); }
  else if (k === 'h') document.body.classList.toggle('bare');
  else if (k === 'f') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); }
  else if (k === 'r') { SEED = SEED0; if (window.__init) window.__init(); document.body.classList.remove('touched'); }
  else if (k === 's') { SEED = (Math.random() * 4294967295) >>> 0; if (window.__init) window.__init(); }
  else if (k === 'i') location.href = '../index.html';
  else if (k === 'arrowright' || k === ']') go('next');
  else if (k === 'arrowleft' || k === '[') go('prev');
  if (window.__key) window.__key(k, e);
});
const markTouched = () => document.body.classList.add('touched');
window.addEventListener('pointerdown', markTouched, { once: true, passive: true });
window.addEventListener('pointermove', () => markTouched(), { once: true, passive: true });
