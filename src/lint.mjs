/**
 * Pre-flight for mechanics modules: no browser needed.
 *   node src/lint.mjs            all modules
 *   node src/lint.mjs b          one module
 */
import * as A from './mechanics/a.mjs';
import * as B from './mechanics/b.mjs';
import * as C from './mechanics/c.mjs';
import * as D from './mechanics/d.mjs';
import * as E from './mechanics/e.mjs';

const MODS = { a: A, b: B, c: C, d: D, e: E };
const only = process.argv[2];
const PAIRS = ['gs', 'sg', 'ms', 'sm'];
const CHROME = ['bar', 'corner', 'side', 'poster', 'ticker'];
const LOOK = ['grain', 'scan', 'frame', 'vignette'];

let bad = 0, total = 0;
const nums = new Map();

for (const [key, mod] of Object.entries(MODS)) {
  if (only && key !== only) continue;
  if (!Array.isArray(mod.list)) { console.error(`${key}: missing export const list`); bad++; continue; }
  for (const e of mod.list) {
    total++;
    const fail = (msg) => { console.error(`  ${key}/${e.n ?? '?'} ${e.slug ?? ''}: ${msg}`); bad++; };
    if (typeof e.n !== 'number') fail('n must be a number');
    if (nums.has(e.n)) fail(`number ${e.n} already used by ${nums.get(e.n)}`);
    nums.set(e.n, `${key}/${e.slug}`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.slug || '')) fail('slug must be kebab-case');
    if (!e.title || e.title.length > 28) fail('title 1–28 chars');
    if (!e.blurb || e.blurb.length > 88) fail('blurb 1–88 chars');
    if (!Array.isArray(e.tags) || !e.tags.length || e.tags.length > 3) fail('tags: 1–3');
    if (!Array.isArray(e.pal) || e.pal.length !== 4 || !e.pal.every((p) => /^#[0-9a-fA-F]{6}$/.test(p))) fail('pal must be 4 × #rrggbb');
    if (!PAIRS.includes(e.pair)) fail(`pair must be one of ${PAIRS.join(', ')}`);
    if (!CHROME.includes(e.chrome)) fail(`chrome must be one of ${CHROME.join(', ')}`);
    if (e.look && (!Array.isArray(e.look) || e.look.some((f) => !LOOK.includes(f)))) fail(`look must be drawn from ${LOOK.join(', ')}`);
    if (e.kind && e.kind !== '3d') fail("kind is either absent or '3d'");
    if (typeof e.script !== 'string' || e.script.length < 200) fail('script too short');
    if (typeof e.script === 'string') {
      if (e.kind === '3d' && !/THREE\./.test(e.script)) fail('3d scripts must use THREE');
      if (e.kind !== '3d' && /THREE\./.test(e.script)) fail("2d script uses THREE — set kind: '3d'");
      if (!/function\s+draw\s*\(/.test(e.script)) fail('script must define draw(t, dt)');
      try { new Function(e.script); } catch (err) { fail('syntax: ' + err.message); }
    }
  }
}

const missing = [];
for (let i = 1; i <= 100; i++) if (!nums.has(i)) missing.push(i);

console.log(`${total} entries checked, ${bad} problem(s)`);
if (missing.length && !only) console.log(`not written yet: ${missing.length === 100 ? 'all' : missing.join(', ')}`);
if (bad) process.exit(1);
