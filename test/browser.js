// Drives the site in Chrome: reading, scene sync, notes, the story drawer. Saves screenshots.
//   PLAYWRIGHT=/path/to/playwright-core node test/browser.js OUT_DIR
const path = require('path');
const assert = require('assert');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core');

const outDir = process.argv[2];
const url = 'file://' + path.join(__dirname, '..', 'index.html');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const errors = [];
  const shot = (page, name) => outDir && page.screenshot({ path: path.join(outDir, `${name}.png`) });

  // in Read mode: test/reader.js covers the others
  const reading = async (options) => {
    const page = await browser.newPage(options);
    page.setDefaultTimeout(8000);
    await page.addInitScript(() => localStorage.setItem('illumined.mode', 'read'));
    return page;
  };

  // a 14-inch MacBook Pro window: 1512 wide, about 860 tall below the browser's own toolbar
  const page = await reading({ viewport: { width: 1512, height: 860 }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  await page.goto(url + '#GEN.1');
  await page.waitForSelector('.v');
  assert.strictEqual(await page.textContent('#seg-title'), 'In the Beginning');
  assert.strictEqual(await page.textContent('#vo-ref'), 'Genesis 1:1');
  assert.match(await page.textContent('#vo-text'), /In the beginning God created/);
  await page.waitForTimeout(1200);
  await shot(page, 'desktop-gen1');

  // scrolling the text moves the scene, and the verse shown in it, to the verse being read
  // bring verse 21 to the reading line: the middle of the area below the header
  await page.evaluate(() => {
    const r = document.querySelector('[data-v="21"]').getBoundingClientRect(), bar = document.getElementById('bar').getBoundingClientRect().bottom;
    scrollTo(0, scrollY + (r.top + r.bottom) / 2 - (bar + innerHeight) / 2);
  });
  await page.waitForTimeout(1300);
  assert.strictEqual(await page.textContent('#vo-ref'), 'Genesis 1:21');
  assert.match(await page.textContent('#vo-text'), /great whales/);
  assert(await page.$eval('[data-v="21"]', (el) => el.classList.contains('reading')));
  assert.match(await page.textContent('#moment'), /whale goes by/);
  assert.match(await page.textContent('#seg-ref'), /21 of 34/);
  // clicking a verse goes to it
  await page.click('[data-v="23"]');
  await page.waitForTimeout(1200);
  assert.strictEqual(await page.textContent('#vo-ref'), 'Genesis 1:23');
  assert(await page.isHidden('#tools'));
  await page.click('[data-v="21"]');
  await page.waitForTimeout(1200);
  assert.strictEqual(await page.textContent('#vo-ref'), 'Genesis 1:21');
  // the picture's middle is level with the verse being read
  const gap = await page.evaluate(() => {
    const f = document.getElementById('frame').getBoundingClientRect(), v = document.querySelector('.v.reading').getBoundingClientRect();
    return Math.abs((f.top + f.bottom) / 2 - (v.top + v.bottom) / 2);
  });
  assert(gap < 12, `scene and reading verse are ${gap}px apart`);
  // no empty space around the page, yet the first and last verses are still reached at the ends
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(400);
  assert.strictEqual(await page.textContent('#vo-ref'), 'Genesis 1:31');
  const pageGap = await page.evaluate(() => innerHeight - document.querySelector('.page').getBoundingClientRect().bottom);
  assert(pageGap < 120, `${pageGap}px of empty space below the page`);
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(400);
  assert.strictEqual(await page.textContent('#vo-ref'), 'Genesis 1:1');
  const topGap = await page.evaluate(() => document.querySelector('.page').getBoundingClientRect().top - document.getElementById('bar').getBoundingClientRect().bottom);
  assert(topGap < 40, `${topGap}px of empty space above the page`);
  await page.click('[data-v="21"]');
  await page.waitForTimeout(1200);

  // the down arrow steps to the next verse, scene and all
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(900);
  assert.strictEqual(await page.textContent('#vo-ref'), 'Genesis 1:22');
  assert.strictEqual(await page.$$eval('.dot.current', (d) => d.length), 1);
  await page.keyboard.press('ArrowUp');
  await page.waitForTimeout(900);
  assert.strictEqual(await page.textContent('#vo-ref'), 'Genesis 1:21');
  await shot(page, 'desktop-gen1-fish');

  // the tip shows until the first note
  assert(await page.isVisible('#note-tip'));

  // + opens a writing box under the verse, focused: type straight away, pick a colour beside it
  await page.click('[data-v="21"] .v-add');
  assert(await page.isVisible('#tools'));
  assert(await page.$eval('#tool-text', (t) => t === document.activeElement));
  await page.keyboard.type('Great whales!');
  await page.click('#tools [data-color="gold"]');
  assert.strictEqual(await page.textContent('#tool-status'), 'Saved');
  await shot(page, 'desktop-note-writing');
  await page.click('#tool-done');
  assert(await page.isHidden('#tools'));
  assert.strictEqual(await page.textContent('.note-inline'), 'Great whales!');
  assert.strictEqual(await page.textContent('#notes-count'), '1');
  assert(await page.isHidden('#note-tip'));
  assert.strictEqual(await page.getAttribute('.dot[data-ref="1:21"]', 'data-mark'), 'note');
  await shot(page, 'desktop-note-inline');

  // it all survives a reload, and the reading marker is untouched
  await page.reload();
  await page.waitForSelector('.v');
  assert(await page.$eval('[data-v="21"]', (el) => el.classList.contains('hl-gold') && el.classList.contains('has-note')));
  assert.strictEqual(await page.$$eval('.v.reading', (v) => v.length), 1);
  assert.strictEqual(await page.textContent('.note-inline'), 'Great whales!');

  // clicking a note opens it; ⌘↵ finishes
  await page.click('.note-inline');
  assert.strictEqual(await page.inputValue('#tool-text'), 'Great whales!');
  await page.keyboard.press('Meta+Enter');
  assert(await page.isHidden('#tools'));

  // delete is one click, with undo
  await page.click('.note-inline');
  await page.click('#tool-delete');
  assert.strictEqual(await page.$$eval('.note-inline', (n) => n.length), 0);
  assert.match(await page.textContent('#toast-text'), /Note deleted/);
  await shot(page, 'desktop-note-undo');
  await page.click('#toast-undo');
  assert.strictEqual(await page.textContent('.note-inline'), 'Great whales!');

  // select words across two verses: the bar highlights both
  await page.evaluate(() => {
    const r = document.createRange();
    r.setStart(document.querySelector('[data-v="22"]').childNodes[1], 10);
    r.setEnd(document.querySelector('[data-v="23"]').childNodes[1], 12);
    getSelection().removeAllRanges(); getSelection().addRange(r);
  });
  await page.waitForTimeout(200);
  assert(await page.isVisible('#selbar'));
  await shot(page, 'desktop-selection');
  await page.click('#selbar [data-color="sage"]');
  assert(await page.$eval('[data-v="22"]', (el) => el.classList.contains('hl-sage')));
  assert(await page.$eval('[data-v="23"]', (el) => el.classList.contains('hl-sage')));
  assert(await page.isHidden('#selbar'));

  // H cycles the highlight on the verse being read; N writes on it
  await page.click('[data-v="20"]');
  await page.waitForTimeout(900);
  await page.keyboard.press('h');
  assert(await page.$eval('[data-v="20"]', (el) => el.classList.contains('hl-gold')));
  await page.keyboard.press('h');
  assert(await page.$eval('[data-v="20"]', (el) => el.classList.contains('hl-rose')));
  await page.keyboard.press('n');
  assert(await page.$eval('#tool-text', (t) => t === document.activeElement));
  await page.keyboard.press('Escape');
  assert(await page.isHidden('#tools'));

  // the notes panel: grouped, quoting the verse, searchable, and a click goes to the note, ready to edit
  await page.click('#open-notes');
  await page.waitForSelector('.note-item');
  assert.strictEqual(await page.textContent('.note-group'), 'Genesis 1');
  assert.match(await page.textContent('.drawer-body'), /great whales, and every living creature/);
  assert.strictEqual(await page.$$eval('.note-item', (n) => n.length), 4);
  await page.fill('.notes-search', 'whales!');
  assert.strictEqual(await page.$$eval('.note-item', (n) => n.length), 1);
  await shot(page, 'desktop-notes');
  await page.click('.note-item');
  await page.waitForTimeout(1200);
  assert(await page.isHidden('#drawer'));
  assert.strictEqual(await page.textContent('#vo-ref'), 'Genesis 1:21');
  assert.strictEqual(await page.inputValue('#tool-text'), 'Great whales!');
  await page.keyboard.press('Escape');

  await page.goto(url + '#GEN.2.4');
  await page.waitForSelector('#seg-title:text("The Garden of Eden")');
  assert.strictEqual(await page.textContent('#vo-ref'), 'Genesis 2:4');

  await page.goto(url + '#GEN.2.23');
  await page.waitForTimeout(3000);
  assert.strictEqual(await page.textContent('#vo-ref'), 'Genesis 2:23');
  await shot(page, 'desktop-eden');

  // the first unpainted story that opens a chapter after a painted one: no scene at all, just the page, centred
  const edge = await page.evaluate(() => {
    for (const { code } of Bible.books) {
      const segs = Bible.segments(code), i = segs.findIndex((seg, j) => !seg.scene && j > 0 && segs[j - 1].scene && seg.start[1] === 1);
      // going back a chapter lands on its first verse, which may be an earlier story than the one just before
      if (i >= 0) return { book: code, chapter: segs[i].start[0], before: Bible.segmentAt(code, segs[i].start[0] - 1, 1).title };
    }
  });
  await page.goto(url + `#${edge.book}.${edge.chapter}.1`);
  await page.waitForTimeout(1200);
  assert(await page.isHidden('#stage'));
  const centred = await page.evaluate(() => { const r = document.querySelector('.page').getBoundingClientRect(); return Math.abs((r.left + r.right) / 2 - innerWidth / 2); });
  assert(centred < 2, `page is ${centred}px off centre`);
  await shot(page, 'desktop-unpainted');
  // and back to a painted chapter, by the chapter links as a reader would: the scene returns at full size
  await page.click('#prev');
  await page.waitForTimeout(1200);
  assert(await page.isVisible('#stage'));
  assert(await page.$eval('#scene', (c) => c.getBoundingClientRect().width > 600), 'scene did not come back at full size');
  assert.strictEqual(await page.textContent('#seg-title'), edge.before);
  await page.goto(url + '#GEN.2.23');
  await page.waitForTimeout(1500);
  assert.strictEqual(await page.textContent('#vo-ref'), 'Genesis 2:23');

  // full screen at 1080p: whole-number 4x scaling
  const full = await reading({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  full.on('pageerror', (e) => errors.push(e.message));
  await full.goto(url + '#GEN.1.27');
  await full.waitForTimeout(800);
  await full.click('#expand');
  await full.waitForTimeout(1500);
  assert.strictEqual(await full.$eval('#scene', (c) => c.getBoundingClientRect().width), 1920);
  await shot(full, 'fullscreen-gen1-27');
  await full.close();


  await page.click('#open-picker');
  await page.click('#picker-back');
  await page.click('#picker-body button:has-text("Psalms")');
  await page.click('.chapter-grid button:text-is("23")');
  await page.waitForSelector('#passage-label:text("Psalms 23")');
  await shot(page, 'desktop-psalm23');

  const phone = await reading({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true });
  phone.on('pageerror', (e) => errors.push(e.message));
  await phone.goto(url + '#GEN.15.5');
  await phone.waitForTimeout(1500);
  assert(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'phone page scrolls sideways');
  await shot(phone, 'phone-gen15');
  await phone.goto(url + '#GEN.3.24');
  await phone.waitForTimeout(1500);
  await shot(phone, 'phone-gen3');

  // one frame that fails to draw doesn't stop the ones after it
  const faulty = await reading({ viewport: { width: 1400, height: 900 } }), faults = [];
  faulty.on('pageerror', (e) => faults.push(e.message));
  await faulty.goto(url + '#GEN.18.2');
  await faulty.waitForSelector('.v.reading');
  await faulty.waitForTimeout(1200);
  await faulty.evaluate(() => {
    const def = Diorama.scenes.find((d) => d.id === 'mamre'), { frame } = def;
    window.drawn = 0;
    def.frame = (...args) => { if (window.drawn++ === 0) throw new Error('one bad frame'); return frame(...args); };
  });
  await faulty.waitForFunction(() => window.drawn > 5);
  assert.deepStrictEqual(faults, ['one bad frame']);

  await browser.close();
  assert.deepStrictEqual(errors, [], 'console errors');
  console.log('browser checks passed');
})().catch((e) => { console.error(e); process.exit(1); });
