// Pipeline freeze check: the home diagram must keep painting after every interaction.
// Chrome once stopped repainting the whole SVG (packets frozen while their animations still ran), so this
// compares real screenshots, not just animation state. Run before and after any change to the diagram.
// Usage: CHROME_PATH=<chrome> node scripts/check-pipeline.mjs [baseUrl]
import puppeteer from 'puppeteer-core';

const BASE = process.argv[2] || 'http://localhost:4322';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto(BASE + '/', { waitUntil: 'networkidle0' });
await page.$eval('.pipeline', (f) => f.scrollIntoView({ block: 'center' }));
await sleep(1500);

const stage = await page.$('.pipeline__stage');
const moving = async () => {
  const a = await stage.screenshot();
  await sleep(700);
  const b = await stage.screenshot();
  const running = await page.$$eval('.pl__lanegrp.is-active .pk', (pk) => pk.flatMap((p) => p.getAnimations()).filter((x) => x.playState === 'running').length);
  return { painted: !a.equals(b), running };
};
const results = [];
const check = async (step) => { const r = await moving(); results.push({ step, ...r, ok: r.painted && r.running > 0 }); };

await check('after load');
// During a bad-record demo only that packet moves (the lane's others step aside), so check it mid-flight,
// then check the lane runs again once the demo resets (7 s).
await page.click('[data-bad]'); await sleep(250);
await check('bad record in flight (Finance)');
await sleep(7500);
await check('after the demo resets');
await page.click('.nav .theme-btn');
for (const m of ['light', 'dark', 'system']) { await page.click(`[data-set-mode="${m}"]`); await sleep(300); }
await page.keyboard.press('Escape'); await sleep(8000);
await check('theme switches + 8 s');
await page.click('[data-lane]'); await sleep(500); // first lane button: CRM
await check('lane switch (CRM)');
await page.click('[data-bad]'); await sleep(250);
await check('bad record in flight (CRM)');
await sleep(7500);
await page.click('[data-loop-toggle]'); await sleep(300); await page.click('[data-loop-toggle]'); await sleep(300);
await check('pause, then play');

await browser.close();
results.forEach((r) => console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.step}: painted=${r.painted} running=${r.running}`));
const fail = results.some((r) => !r.ok);
console.log(fail ? 'PIPELINE FROZE' : 'PIPELINE OK');
process.exit(fail ? 1 : 0);
