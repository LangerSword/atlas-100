/* Atlas runtime — wrapped so page scripts can use any name they like.
   Exposes exactly two things at the top level: `rnd` and `window.__rt`. */
const rnd = (function () {
  const q = new URLSearchParams(location.search).get('seed');
  let s = q ? ((parseInt(q, 36) >>> 0) || 1) : ((Math.random() * 4294967295) >>> 0);
  const start = s;
  const f = (a = 1, b = 0) => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return b + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (a - b);
  };
  f.seed = () => start;
  f.reseed = (v) => { s = v === undefined ? ((Math.random() * 4294967295) >>> 0) : v; };
  return f;
})();

window.__rt = (function () {
  const el = document.getElementById('inst');
  let fps = 60, acc = 0, frames = 0, paused = false;

  function paint() {
    const rows = [['fps', Math.round(fps)], ['seed', rnd.seed().toString(36).slice(0, 6)]];
    if (window.__stat) { try { (window.__stat() || []).slice(0, 3).forEach((r) => rows.push(r)); } catch (e) {} }
    el.innerHTML = rows.map((kv) => '<span>' + kv[0] + '<b>' + kv[1] + '</b></span>').join('');
  }

  function tick(dt) {
    frames++; acc += dt;
    if (acc > 0.4) { fps = frames / acc; frames = 0; acc = 0; paint(); }
  }

  const setPaused = (v) => { paused = v; document.body.classList.toggle('paused', v); };
  const jump = (rel) => { const a = document.querySelector('.nv a[rel=' + rel + ']'); if (a) location.href = a.href; };

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === ' ') { e.preventDefault(); setPaused(!paused); }
    else if (k === 'h') document.body.classList.toggle('bare');
    else if (k === 'f') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); }
    else if (k === 'r') { rnd.reseed(rnd.seed()); if (window.__init) window.__init(); document.body.classList.remove('touched'); }
    else if (k === 's') { rnd.reseed(); if (window.__init) window.__init(); }
    else if (k === 'i') location.href = '../index.html';
    else if (k === 'arrowright' || k === ']') jump('next');
    else if (k === 'arrowleft' || k === '[') jump('prev');
    if (window.__key) window.__key(k, e);
  });

  const touch = () => document.body.classList.add('touched');
  window.addEventListener('pointerdown', touch, { once: true, passive: true });
  window.addEventListener('pointermove', touch, { once: true, passive: true });

  return { paint, tick, isPaused: () => paused };
})();
