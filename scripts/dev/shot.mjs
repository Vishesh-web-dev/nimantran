// Headless screenshots of the invite site for design review.
//   node scripts/dev/shot.mjs <url> <outDir> [intro|scroll|both] [width] [height]
// intro:  screenshots of the opening screen, then at intervals after tapping .intro-tap
// scroll: skips the intro (?nointro) and captures the page every 90% of a viewport
// Writes PNG/JPEG frames plus contact sheets (sheet-*.jpg) in outDir.
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pw = require(process.env.PW_PATH ?? `${process.env.HOME}/.npm/_npx/9833c18b2d85bc59/node_modules/playwright`);

const [url, out, mode = 'both', w = '400', h = '860'] = process.argv.slice(2);
if (!url || !out) {
  console.error('usage: node shot.mjs <url> <outDir> [intro|scroll|both] [width] [height]');
  process.exit(1);
}
mkdirSync(out, { recursive: true });
const width = Number(w);
const height = Number(h);
const exe = process.env.CHROME_PATH ?? `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`;
const browser = await pw.chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const frames = { intro: [], scroll: [] };

if (mode === 'intro' || mode === 'both') {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2600);
  let i = 0;
  const snap = async () => {
    const p = `${out}/intro-${String(i++).padStart(2, '0')}.jpg`;
    await page.screenshot({ path: p, type: 'jpeg', quality: 75 });
    frames.intro.push(p);
  };
  await snap();
  const tap = page.locator('.intro-tap').first();
  if (await tap.count()) {
    await tap.click();
    for (const t of [500, 700, 700, 700, 700, 900, 1200, 2000]) {
      await page.waitForTimeout(t);
      await snap();
    }
  }
}

if (mode === 'scroll' || mode === 'both') {
  const u = new URL(url);
  u.searchParams.set('nointro', '1');
  await page.goto(u.toString(), { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  let y = 0;
  let i = 0;
  while (y < total && i < 40) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(1300);
    const p = `${out}/scroll-${String(i++).padStart(2, '0')}.jpg`;
    await page.screenshot({ path: p, type: 'jpeg', quality: 65 });
    frames.scroll.push(p);
    y += Math.round(height * 0.9);
  }
}
await browser.close();

for (const [name, list] of Object.entries(frames)) {
  if (!list.length) continue;
  const py = `
import sys
from PIL import Image
fs=sys.argv[2:]; out=sys.argv[1]
ims=[Image.open(f) for f in fs]
w,h=ims[0].size; cols=6
for part in range(0,len(ims),12):
  chunk=ims[part:part+12]; rows=(len(chunk)+cols-1)//cols
  s=Image.new('RGB',(w*cols,h*rows),'white')
  for i,im in enumerate(chunk): s.paste(im,((i%cols)*w,(i//cols)*h))
  scale=min(1.0, 1800/(w*cols)); s=s.resize((int(w*cols*scale),int(h*rows*scale))); s.save(f'{out}-{part//12}.jpg',quality=82)
`;
  execFileSync('python3', ['-c', py, `${out}/sheet-${name}`, ...list]);
}
console.log(JSON.stringify({ frames: { intro: frames.intro.length, scroll: frames.scroll.length }, sheets: `${out}/sheet-*.jpg`, errors: errors.slice(0, 20) }, null, 1));
