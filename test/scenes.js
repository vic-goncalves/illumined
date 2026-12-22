// The Scenes page, how much of the Bible is painted, in Chrome.   PLAYWRIGHT=/path/to/playwright-core node test/scenes.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core');
const { loadOutline } = require('../tools/load');

const root = path.join(__dirname, '..'), url = 'file://' + path.join(root, 'index.html');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  // everyone sees the tab, with debug off; every book is on it, and the totals are the outline's
  await page.goto(url);
  assert.strictEqual(await page.evaluate(() => Flags.on()), false);
  await page.click('#open-scenes');
  assert.strictEqual(await page.getAttribute('#open-scenes', 'aria-current'), 'page');
  const painted = fs.readdirSync(path.join(root, 'js/diorama/scenes')).map((f) => f.replace('.js', '')).sort();
  const B = loadOutline(), stories = B.books.flatMap((b) => B.segments(b.code)), length = (list) => list.reduce((n, seg) => n + B.refs(seg).length, 0);
  assert.strictEqual(await page.locator('.track').count(), 66);
  assert.strictEqual(await page.locator('.strip i').count(), stories.length);
  assert.strictEqual(await page.locator('.strip i.painted').count(), painted.length);
  const done = length(stories.filter((s) => s.scene)), all = length(stories), summary = await page.textContent('.plan-row');
  assert(summary.includes(`${Math.floor((done / all) * 100)}% of the Bible painted`), summary);
  assert(summary.includes(`${done.toLocaleString('en-US')} of ${all.toLocaleString('en-US')} verses · ${painted.length} of ${stories.length} stories`), summary);

  // a book opens to all its stories, painted or not
  const book = (name) => page.locator('.track', { has: page.locator('summary strong', { hasText: new RegExp(`^${name}$`) }) });
  await book('Ruth').locator('summary').click();
  await book('Ruth').locator('.tile').first().waitFor();
  assert.strictEqual(await book('Ruth').locator('.tile').count(), B.segments('RUT').length);
  assert.strictEqual(await book('Ruth').locator('.tile.unpainted').count(), B.segments('RUT').filter((s) => !s.scene).length);
  for (const src of await page.$$eval('.tile img', (imgs) => imgs.map((i) => i.getAttribute('src')))) assert(fs.existsSync(path.join(root, src)), `${src} is missing`);

  // only the finished books
  await page.click('.pill >> text=Finished');
  const finished = B.books.filter((b) => B.segments(b.code).every((s) => s.scene)).map((b) => b.name);
  assert.deepStrictEqual(await page.$$eval('.track summary strong', (all) => all.map((s) => s.textContent)), finished);

  // a story opens where it begins; a flagged one is marked; the open book is still open on the way back
  await book('Genesis').locator('summary').click();
  await book('Genesis').locator('.tile').first().waitFor();
  await page.click('.tile >> text=Noah Builds the Ark');
  await page.waitForFunction(() => document.getElementById('passage-label').textContent === 'Genesis 6');
  await page.evaluate(() => Flags.toggle('ark', 'Genesis 6'));
  await page.keyboard.press('e');
  assert.strictEqual(await page.locator('.strip i.flagged').count(), 1);
  assert.strictEqual(await page.$$eval('.tile small', (all) => all.filter((s) => s.textContent.includes('Flagged for redesign')).length), 1);
  await page.reload();
  assert.strictEqual(await page.textContent('.narrow h1'), 'Scenes');

  // on a phone the page fits, and while reading the tab makes way for the chapter's name
  const phone = await browser.newPage({ viewport: { width: 375, height: 760 }, isMobile: true });
  phone.on('pageerror', (e) => errors.push(e.message));
  await phone.goto(`${url}#scenes`);
  assert(await phone.isVisible('#open-scenes'));
  assert(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'the scenes are wider than the phone');
  await phone.locator('.track summary').first().click();
  await phone.locator('.tile').first().click();
  await phone.waitForSelector('.v.reading');
  assert(await phone.isHidden('#open-scenes'));

  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log('scenes checks passed');
})().catch((e) => { console.error(e); process.exit(1); });
