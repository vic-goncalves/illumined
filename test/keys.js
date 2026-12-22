// Uses the app by keyboard alone, in Chrome.   PLAYWRIGHT=/path/to/playwright-core node test/keys.js [OUT_DIR]
const path = require('path');
const assert = require('assert');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core');

const outDir = process.argv[2];
const url = 'file://' + path.join(__dirname, '..', 'index.html');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const shot = (name) => outDir && page.screenshot({ path: path.join(outDir, `${name}.png`) });
  const press = async (...keys) => { for (const k of keys) await page.keyboard.press(k); };
  const at = (label) => page.waitForFunction((l) => document.getElementById('passage-label').textContent === l, label);
  const focused = () => page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim());
  const verse = (n) => page.waitForFunction((v) => document.querySelector('.v.reading').dataset.v === v, String(n));
  const open = () => page.evaluate(() => document.getElementById('picker').open);

  // Enter starts reading; the arrows turn the page
  await page.goto(url);
  await page.waitForSelector('#continue');
  await press('Enter');
  await at('Genesis 1');
  await press('ArrowRight');
  await verse(2);

  // the box: a passage, then a bare number within the book being read
  await press('/');
  await page.keyboard.type('romans 8:28');
  await page.waitForSelector('.found.go');
  await press('Enter');
  await at('Romans 8');
  await verse(28);
  await press('Meta+k');
  await page.keyboard.type('5:3');
  await page.waitForSelector('.found.go:has-text("Romans 5:3")');
  await press('Enter');
  await at('Romans 5');
  await page.waitForFunction(() => location.hash === '#ROM.5.3');
  await press('g'); // Home, and on from where the reading was
  await page.waitForSelector('.at-home');
  await press('Enter');
  await at('Genesis 1');
  await verse(2);

  // the chapters and the whole Bible by arrows
  await press('/', 'ArrowDown', 'ArrowDown', 'ArrowDown');
  assert.strictEqual(await focused(), 'Chapter 1, not read');
  await press('ArrowRight', 'ArrowRight');
  assert.strictEqual(await focused(), 'Chapter 3, not read');
  const perRow = await page.$$eval('.chapter-grid button', (b) => b.filter((x) => x.offsetTop === b[0].offsetTop).length);
  await press('ArrowDown');
  assert.strictEqual(await focused(), `Chapter ${3 + perRow}, not read`);
  await press('ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowUp');
  assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'find');
  await press('Backspace'); // nothing typed: out to the books
  await press('ArrowDown', 'ArrowDown');
  assert.strictEqual(await focused(), 'Genesis');
  await press('ArrowDown');
  assert.strictEqual(await focused(), 'Exodus');
  await shot('keys-bible');
  await press('Enter');
  await page.waitForSelector('.chapters-head h2:text("Exodus")');
  await press('Escape');
  assert.strictEqual(await open(), false);

  // the mouse and the keys mix: a book clicked, then on by arrows, and back out again
  await press('/', 'Backspace');
  await page.click('.book-grid button:text-is("Exodus")');
  assert.strictEqual(await focused(), 'Chapter 1, not read');
  await press('ArrowRight');
  assert.strictEqual(await focused(), 'Chapter 2, not read');
  await page.click('#picker-back');
  assert.strictEqual(await focused(), 'Genesis'); // the book being read
  await press('ArrowDown');
  assert.strictEqual(await focused(), 'Exodus');
  await page.evaluate(() => document.activeElement.blur()); // as a click on a bare part of the box does
  await press('ArrowDown');
  assert(await page.evaluate(() => document.getElementById('picker').contains(document.activeElement)), 'the arrows are lost');
  await press('Escape');
  assert.strictEqual(await open(), false);

  // straight to what is unread, and into it
  await press('u');
  assert.strictEqual(await page.getAttribute('[data-tab="unread"]', 'aria-pressed'), 'true');
  await press('Escape');

  // actions by name and by key
  await press('/');
  await page.keyboard.type('dark');
  await page.waitForSelector('.found.act');
  await press('Enter');
  assert.strictEqual(await page.getAttribute('html', 'data-theme'), 'dark');
  await press('t');
  assert.strictEqual(await page.getAttribute('html', 'data-theme'), 'light');
  await press('?');
  await page.waitForSelector('.found.act:has-text("Finish chapter")');
  await shot('keys-actions');
  const listed = await page.$$eval('.found.act kbd', (k) => k.map((x) => x.textContent));
  assert.strictEqual(new Set(listed).size, listed.length, 'two actions share a key');
  await press('Escape');
  await press('n');
  await page.keyboard.type('dark'); // letters in a note are only letters
  assert.strictEqual(await page.inputValue('#tool-text'), 'dark');
  await press('Escape');
  await press('d');
  await at('Genesis 2');
  assert.strictEqual(await page.evaluate(() => Progress.times('GEN', 1)), 1);
  await press('Meta+p'); // the browser's own shortcuts are left alone
  assert.strictEqual(await page.getAttribute('#pause', 'aria-pressed'), 'false');

  // the notes, the settings, and a plan from start to tick
  await press('l', 'ArrowDown', 'ArrowDown');
  assert.match(await focused(), /dark$/);
  await press('Escape');
  await press('a', 'ArrowRight', 'Enter');
  assert.strictEqual(await page.getAttribute('body', 'data-mode'), 'read');
  await press('Escape', 's');
  await page.waitForSelector('.at-home');
  await press('s');
  await page.waitForSelector('body:not(.at-home)');
  await press('g');
  await page.waitForSelector('.at-home');
  await press('ArrowDown', 'ArrowDown');
  assert.strictEqual(await focused(), 'Choose a plan');
  await press('Enter');
  await page.waitForSelector('#start-plan');
  await press('ArrowDown', 'ArrowDown', 'Enter');
  assert.strictEqual(await page.textContent('.choice[aria-pressed="true"] strong'), 'The four Gospels');
  await page.focus('#start-plan');
  await press('Enter');
  await page.waitForSelector('#read-today');
  await press('g', 'y'); // Home, and to the plan by its key
  await page.waitForSelector('.checklist');
  await press('ArrowDown', 'ArrowDown', 'ArrowLeft'); // the Read button, the chapter, its tick
  assert.strictEqual(await focused(), 'Matthew 1 read');
  await press('Enter');
  assert.strictEqual(await page.evaluate(() => Progress.isRead('MAT', 1)), true);

  // without a scene the line being read is marked too, one per press, even where the page is too short to scroll
  const marked = () => page.$eval('.v.reading', async (v) => {
    await Promise.all(v.getAnimations().map((a) => a.finished)); // the colour fades in
    return [v.dataset.v, getComputedStyle(v).backgroundColor !== 'rgba(0, 0, 0, 0)'];
  });
  await page.goto(url + '#PSA.117.1');
  await at('Psalms 117');
  assert(await page.evaluate(() => document.body.classList.contains('no-scene') && document.body.dataset.mode === 'read'));
  assert.deepStrictEqual(await marked(), ['1', false]);
  await press('ArrowDown');
  assert.deepStrictEqual(await marked(), ['2', true]);
  await page.goto(url + '#ROM.5.1');
  await at('Romans 5');
  await press('ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp');
  assert.deepStrictEqual(await marked(), ['5', true]);
  await page.waitForTimeout(900); // the page catches up without moving the line
  assert.deepStrictEqual(await marked(), ['5', true]);
  assert(await page.$eval('.v.reading', (v) => { const r = v.getBoundingClientRect(); return r.top > 64 && r.bottom < innerHeight; }), 'the line is off the screen');
  await shot('keys-line');
  await page.mouse.move(700, 500);
  await page.mouse.wheel(0, 300);
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.v.reading')).backgroundColor === 'rgba(0, 0, 0, 0)');

  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log('keyboard checks passed');
})().catch((e) => { console.error(e); process.exit(1); });
