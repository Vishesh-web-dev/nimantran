// Records a section's scroll reveal as a burst of frames, to catch flicker and
// pop-in that single screenshots miss.
// Usage: node scripts/dev/reveal.mjs <url> <selector> <outDir> [width] [height] [frames] [gapMs]
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const { chromium } = require(`${process.env.HOME}/.npm/_npx/9833c18b2d85bc59/node_modules/playwright`);
const [url, selector, out, w = '400', h = '860', n = '18', gap = '100'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({
  executablePath: `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`,
});
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(url);
await page.waitForTimeout(2500);
const top = await page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top + scrollY, selector);
await page.mouse.move(+w / 2, +h / 2);
// Wheel to just above the target, like a person scrolling.
for (let y = await page.evaluate(() => scrollY); y < top - +h * 1.15; y = await page.evaluate(() => scrollY)) {
  await page.mouse.wheel(0, 320);
  await page.waitForTimeout(80);
}
await page.waitForTimeout(900);
const files = [];
for (let i = 0; i < +n; i++) {
  if (i < 6) await page.mouse.wheel(0, 150);
  const f = `${out}/f-${String(i).padStart(2, '0')}.jpg`;
  await page.screenshot({ path: f, type: 'jpeg', quality: 50 });
  files.push(f);
  await page.waitForTimeout(+gap);
}
await browser.close();
// Contact sheet, 6 per row.
execFileSync('python3', ['-I', '-c', `
import sys
from PIL import Image
fs=sys.argv[2:]; ims=[Image.open(f) for f in fs]
w,h=ims[0].size; s=0.42 if w<800 else 0.22; cw,ch=int(w*s),int(h*s); cols=6
rows=(len(ims)+cols-1)//cols
sheet=Image.new('RGB',(cw*cols,ch*rows),'white')
for i,im in enumerate(ims): sheet.paste(im.resize((cw,ch)),((i%cols)*cw,(i//cols)*ch))
sheet.save(sys.argv[1],quality=70)
`, `${out}/sheet.jpg`, ...files]);
console.log(JSON.stringify({ sheet: `${out}/sheet.jpg`, errors }));
