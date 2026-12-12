import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { readdir, mkdir } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const only = process.argv[2] ? Number(process.argv[2]) : null;

const files = (await readdir(path.join(ROOT, 'pages')))
  .filter((f) => f.endsWith('.html'))
  .sort()
  .filter((f) => !only || Number(f.slice(0, 3)) === only);

await mkdir(path.join(ROOT, 'thumbs'), { recursive: true });

const CANDIDATES = [process.env.CHROME_PATH, '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', `${process.env.HOME}/.local/bin/chromium`].filter(Boolean);
const exe = CANDIDATES.find((p) => existsSync(p));
const browser = await chromium.launch(exe ? {
  executablePath: exe,
  args: ['--hide-scrollbars', '--force-color-profile=srgb', '--enable-unsafe-swiftshader'],
} : { args: ['--hide-scrollbars', '--enable-unsafe-swiftshader'] });

const report = [];
for (const f of files) {
  const n = Number(f.slice(0, 3));
  const page = await browser.newPage({ viewport: { width: 800, height: 500 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto('file://' + path.join(ROOT, 'pages', f), { waitUntil: 'load' });
  await page.waitForTimeout(500);

  // poke it: move, drag, click
  await page.mouse.move(200, 180);
  await page.mouse.move(560, 320, { steps: 12 });
  await page.mouse.down();
  await page.mouse.move(300, 240, { steps: 10 });
  await page.mouse.up();
  await page.mouse.click(430, 260);
  await page.waitForTimeout(900);

  const stats = await page.evaluate(() => {
    const cv = document.getElementById('c');
    if (!cv) return { err: 'no canvas' };
    const s = document.createElement('canvas');
    s.width = 64; s.height = 40;
    const c = s.getContext('2d');
    try { c.drawImage(cv, 0, 0, 64, 40); } catch (e) { return { err: String(e) }; }
    const d = c.getImageData(0, 0, 64, 40).data;
    let sum = 0, sum2 = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) {
      const v = (d[i] + d[i + 1] + d[i + 2]) / 3;
      sum += v; sum2 += v * v; n++;
    }
    const mean = sum / n;
    return { mean: +mean.toFixed(1), sd: +Math.sqrt(Math.max(0, sum2 / n - mean * mean)).toFixed(2) };
  });

  await page.screenshot({ path: path.join(ROOT, 'thumbs', `${String(n).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 84 });
  await page.close();

  const blank = stats.err || stats.sd < 0.8;
  report.push({ n, file: f, sd: stats.sd, mean: stats.mean, errors: errors.length, blank, msg: (errors[0] || '').slice(0, 70) });
}

await browser.close();

const bad = report.filter((r) => r.errors || r.blank);
for (const r of report) console.log(`${String(r.n).padStart(3, '0')}  sd=${String(r.sd).padEnd(6)} mean=${String(r.mean).padEnd(6)} err=${r.errors} ${r.blank ? 'BLANK ' : ''}${r.msg}`);
console.log(`\n${report.length} checked, ${bad.length} problem(s)`);
if (bad.length) process.exit(1);
