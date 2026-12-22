// The page of every painted scene, in Chrome.   PLAYWRIGHT=/path/to/playwright-core node test/scenes.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core');

const root = path.join(__dirname, '..'), url = 'file://' + path.join(root, 'index.html');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  // everyone sees the tab, with debug off, and every painted scene is on it with its picture
  await page.goto(url);
  assert.strictEqual(await page.evaluate(() => Flags.on()), false);
  await page.click('#open-scenes');
  assert.strictEqual(await page.getAttribute('#open-scenes', 'aria-current'), 'page');
  const painted = fs.readdirSync(path.join(root, 'js/diorama/scenes')).map((f) => f.replace('.js', '')).sort();
  const shown = await page.$$eval('.tile img', (imgs) => imgs.map((i) => i.getAttribute('src')));
  assert.deepStrictEqual(shown.map((s) => path.basename(s, '.jpg')).sort(), painted);
  for (const src of shown) assert(fs.existsSync(path.join(root, src)), `${src} is missing`);
  assert.match(await page.textContent('.quiet'), new RegExp(`^${painted.length} scenes from \\d+ books so far$`));

  // a picture opens its story; a flagged one says so
  await page.click('.tile >> text=Noah Builds the Ark');
  await page.waitForFunction(() => document.getElementById('passage-label').textContent === 'Genesis 6');
  await page.evaluate(() => Flags.toggle('ark', 'Genesis 6'));
  await page.keyboard.press('e');
  assert.deepStrictEqual(await page.$$eval('.tile small', (all) => all.map((s) => s.textContent).filter((s) => s.includes('Flagged'))), ['Genesis 6 · Flagged for redesign']);
  await page.reload();
  assert.strictEqual(await page.textContent('.narrow h1'), 'Scenes');

  // on a phone the page fits, and while reading the tab makes way for the chapter's name
  const phone = await browser.newPage({ viewport: { width: 375, height: 760 }, isMobile: true });
  phone.on('pageerror', (e) => errors.push(e.message));
  await phone.goto(`${url}#scenes`);
  assert(await phone.isVisible('#open-scenes'));
  assert(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'the scenes are wider than the phone');
  await phone.locator('.tile').first().click();
  await phone.waitForSelector('.v.reading');
  assert(await phone.isHidden('#open-scenes'));

  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log('scenes checks passed');
})().catch((e) => { console.error(e); process.exit(1); });
