// Flags scenes for redesign, in Chrome.   PLAYWRIGHT=/path/to/playwright-core node test/flags.js [screenshot]
const assert = require('assert');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core');

const url = 'file://' + path.join(__dirname, '..', 'index.html');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const at = async (place) => { await page.goto('about:blank'); await page.goto(`${url}#${place}`); await page.waitForSelector('.v.reading'); };
  const flag = () => page.textContent('#flag');

  // off until asked for
  await at('GEN.18.2');
  assert(!(await page.isVisible('#flag')));
  await page.keyboard.press('x');
  await page.keyboard.press('s');
  assert.strictEqual(await page.locator('#copy-flags').count(), 0);
  await page.click('[aria-label="Debug"] >> text=On');

  // on everywhere, after a reload too
  await at('GEN.18.2');
  assert.strictEqual(await flag(), 'Flag scene');
  await page.click('#flag');
  assert.strictEqual(await flag(), 'Flagged for redesign');
  await at('JON.3.4');
  assert.strictEqual(await flag(), 'Flag scene');
  await page.keyboard.press('x');
  if (process.argv[2]) await page.screenshot({ path: process.argv[2] });
  await at('GEN.18.9'); // another verse of the same scene
  assert.strictEqual(await flag(), 'Flagged for redesign');
  await at('PSA.23.1'); // nothing painted, nothing to flag
  assert(!(await page.isVisible('#flag')));

  // the list, and taking one off it
  await page.evaluate(() => { navigator.clipboard.writeText = async (t) => { window.copied = t; }; });
  await page.keyboard.press('s');
  await page.click('#copy-flags');
  const copied = await page.evaluate(() => window.copied);
  assert.match(copied, /^Scenes to redesign:\n- mamre: Genesis 18.*\n- nineveh: Jonah 3.*$/);
  await at('GEN.18.2');
  await page.click('#flag');
  assert.strictEqual(await flag(), 'Flag scene');
  assert.strictEqual(await page.evaluate(() => Flags.count()), 1);
  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log('flag checks passed');
})().catch((e) => { console.error(e); process.exit(1); });
