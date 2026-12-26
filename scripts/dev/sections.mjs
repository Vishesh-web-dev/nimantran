// Screenshots each listed section of a page (after its reveal settles).
// Usage: node scripts/dev/sections.mjs <url> <outDir> <width> <height> <sec,sec,...>
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(`${process.env.HOME}/.npm/_npx/9833c18b2d85bc59/node_modules/playwright`);
const [url, out, w, h, list] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'warning' && m.text().includes('[i18n]') && errors.push(m.text()));
await page.goto(url);
await page.waitForTimeout(3000);
await page.mouse.move(+w / 2, +h / 2);
for (const id of list.split(',')) {
  const sel = id.startsWith('#') || id.startsWith('.') ? id : `#sec-${id}`;
  const top = await page.evaluate((s) => { const el = document.querySelector(s); return el ? el.getBoundingClientRect().top + scrollY : null; }, sel);
  if (top == null) { errors.push('missing ' + sel); continue; }
  for (let y = await page.evaluate(() => scrollY); Math.abs(y - (top - 40)) > 200; y = await page.evaluate(() => scrollY)) {
    await page.mouse.wheel(0, y < top - 40 ? 400 : -400);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(2600);
  await page.screenshot({ path: `${out}/${id.replace(/[#.]/g, '')}.jpg`, type: 'jpeg', quality: 60 });
}
await browser.close();
console.log(JSON.stringify({ errors: [...new Set(errors)] }));
