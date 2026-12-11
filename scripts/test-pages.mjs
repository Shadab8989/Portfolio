// Page + responsive smoke test against the built site (npm run build && npx astro preview --port 4322).
// Usage: CHROME_PATH=<edge or chrome> node scripts/test-pages.mjs [baseUrl] [shotsDir]
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const BASE = process.argv[2] || 'http://localhost:4322';
const SHOTS = process.argv[3] || '.hallmark/test-shots';
const WIDTHS = [320, 375, 414, 700, 768, 1024, 1280, 1440, 1920];
const SLUGS = ['zoho-finance-pipeline', 'crm-ai', 'delisting-automation', 'document-pipelines', 'aliexpress-sourcing', 'paypal-laravel', 'marketplace-integrations', 'order-operations', 'zob-connect-hrms'];
const PAGES = ['/', ...SLUGS.map((s) => `/work/${s}/`), '/404.html'];
mkdirSync(SHOTS, { recursive: true });

const problems = [];
const bad = (where, msg) => problems.push(`${where}: ${msg}`);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH, headless: true });
const ctx = browser.defaultBrowserContext();
await ctx.overridePermissions(BASE, ['clipboard-read', 'clipboard-write', 'clipboard-sanitized-write']);
const links = new Set();

for (const path of PAGES) {
  for (const w of WIDTHS) {
    const page = await browser.newPage();
    const where = `${path} @${w}`;
    page.on('console', (m) => m.type() === 'error' && bad(where, `console error: ${m.text()}`));
    page.on('pageerror', (e) => bad(where, `page error: ${e.message}`));
    page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/404.html') && !r.url().includes('favicon.ico')) bad(where, `HTTP ${r.status()} ${r.url()}`); });
    await page.setViewport({ width: w, height: 900 });
    await page.goto(BASE + path, { waitUntil: 'networkidle0' });
    const r = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const over = [...document.querySelectorAll('body *')].filter((el) => {
        const b = el.getBoundingClientRect(); const cs = getComputedStyle(el);
        return b.width && b.right > vw + 1 && cs.position !== 'fixed' && !el.closest('dialog') && !el.closest('.pl');
      }).slice(0, 4).map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} right=${Math.round(el.getBoundingClientRect().right)}`);
      const imgs = [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src);
      const wrapBtn = [...document.querySelectorAll('.btn')].filter((b) => b.offsetHeight && b.getClientRects().length && b.scrollHeight > 60).map((b) => b.textContent.trim());
      const small = [...document.querySelectorAll('a, button')].filter((el) => { const b = el.getBoundingClientRect(); return b.width && b.height && b.height < 24 && getComputedStyle(el).display !== 'inline' && !el.closest('.footer') && !el.closest('dialog'); }).slice(0, 3).map((el) => el.textContent.trim().slice(0, 20));
      return {
        scrollW: document.documentElement.scrollWidth, vw, over, imgs, wrapBtn, small,
        h1: document.querySelectorAll('h1').length, title: document.title, desc: !!document.querySelector('meta[name=description]')?.content,
        hrefs: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
      };
    });
    if (r.scrollW > r.vw + 1) bad(where, `horizontal scroll: ${r.scrollW} > ${r.vw}`);
    r.over.forEach((o) => bad(where, `overflows viewport: ${o}`));
    r.imgs.forEach((i) => bad(where, `broken image ${i}`));
    r.wrapBtn.forEach((t) => bad(where, `button wraps: ${t}`));
    if (r.h1 !== 1) bad(where, `${r.h1} h1 elements`);
    if (!r.title || !r.desc) bad(where, 'missing title or description');
    r.hrefs.forEach((h) => h.startsWith('/') && links.add(h.split('#')[0] || '/'));
    if (w === 375 || w === 1440) await page.screenshot({ path: `${SHOTS}/${(path.replace(/\W+/g, '_') || 'home')}-${w}.png`, fullPage: true });
    await page.close();
  }
}

// Interactions on the home page at 1440.
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto(BASE + '/', { waitUntil: 'networkidle0' });
await page.click('.nav .theme-btn');
await page.click('[data-set-mode="light"]');
if (await page.$eval('html', (h) => h.dataset.theme) !== 'light') bad('theme', 'Light did not switch the theme');
if (await page.$eval('[data-set-mode="light"]', (b) => b.getAttribute('aria-pressed')) !== 'true') bad('theme', 'Light not marked pressed');
await page.click('[data-set-mode="dark"]');
if (await page.$eval('html', (h) => h.dataset.theme) !== 'dark') bad('theme', 'Dark did not switch the theme');
await page.keyboard.press('Escape');
await page.click('[data-loop-toggle]');
if (await page.$eval('[data-loop]', (f) => f.classList.contains('is-running'))) bad('hero', 'Pause did not stop the animation');
await page.click('[data-loop-toggle]');
await page.$eval('#contact', (e) => e.scrollIntoView());
await page.click('#contact button[data-copy]');
await new Promise((r) => setTimeout(r, 300));
const copied = await page.$eval('#contact [data-copy-status]', (s) => s.textContent);
if (!copied.includes('copied')) bad('copy email', `status says "${copied}"`);
await page.close();

// Phones: the nav always shows Contact and Resume.
for (const w of [320, 375]) {
  const p = await browser.newPage();
  await p.setViewport({ width: w, height: 800 });
  await p.goto(BASE + '/', { waitUntil: 'networkidle0' });
  const vis = await p.$$eval('.nav__links > *', (els) => els.filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.textContent.trim()));
  if (!vis.includes('Contact') || !vis.includes('Resume')) bad(`nav @${w}`, `shows ${JSON.stringify(vis)}`);
  await p.close();
}

// Every internal link and asset answers 200.
for (const l of [...links, '/sitemap.xml', '/robots.txt', '/og.png', '/fonts/host-grotesk-latin-500-normal.woff2']) {
  const res = await fetch(BASE + l);
  if (res.status !== 200) bad('link', `${l} -> ${res.status}`);
}
await browser.close();
console.log(`${PAGES.length} pages x ${WIDTHS.length} widths, ${links.size} internal links checked`);
console.log(problems.length ? `PROBLEMS (${problems.length}):\n` + [...new Set(problems)].join('\n') : 'ALL CLEAN');
process.exit(problems.length ? 1 : 0);
