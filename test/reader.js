// Drives the three reading modes in Chrome through Mark 4:35-41: stepping, a note, direct jumps, marking as
// read, restoring the place, pause and reduced motion. Saves screenshots.
//   PLAYWRIGHT=/path/to/playwright-core node test/reader.js [OUT_DIR]
const path = require('path');
const assert = require('assert');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core');

const outDir = process.argv[2];
const url = require('./site')();
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const errors = [];
  const shot = (page, name) => outDir && page.screenshot({ path: path.join(outDir, `${name}.png`) });
  const open = async (options, hash) => {
    const page = await browser.newPage(options);
    page.setDefaultTimeout(6000);
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(url + hash);
    await page.waitForSelector('.v.reading');
    return page;
  };
  const verse = (page) => page.$eval('.v.reading', (el) => Number(el.dataset.v));
  const mode = async (page, name) => { await page.click('#open-view'); await page.click(`#modes [data-mode="${name}"]`); await page.click('#open-view'); };
  const picture = (page) => page.$eval('#scene', (c) => c.toDataURL());
  // How much bluer than red a patch of open water is. Brightness swings as swells pass; this holds steady,
  // near 28 for the grey storm and 54 for the moonlit calm.
  const blueness = (page) => page.$eval('#scene', (c) => {
    const d = c.getContext('2d').getImageData(0, 225, 40, 30).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += d[i + 2] - d[i];
    return sum / (d.length / 4);
  });
  const isStorm = async (page, message) => { const b = await blueness(page); assert(b < 38, `${message} (${b})`); };
  const isCalm = async (page, message) => { const b = await blueness(page); assert(b > 46, `${message} (${b})`); };

  const page = await open({ viewport: { width: 1512, height: 860 } }, '#MAR.4.35');
  await mode(page, 'immersive');
  assert.strictEqual(await verse(page), 35);
  assert.strictEqual(await page.$$eval('.v', (els) => els.filter((el) => el.offsetParent).length), 1, 'immersive shows one verse');
  assert(await page.isHidden('#overlay'), 'the verse is set twice');
  const fits = await page.evaluate(() => document.querySelector('.stepper').getBoundingClientRect().bottom <= innerHeight);
  assert(fits, 'the buttons are below the fold');
  await page.waitForTimeout(500);
  await shot(page, 'immersive-35');

  // only an explicit step moves the text: not scrolling, and not selecting words
  await page.setViewportSize({ width: 1512, height: 420 });
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(300);
  assert.strictEqual(await verse(page), 35);
  await page.setViewportSize({ width: 1512, height: 860 });
  await page.dblclick('.v.reading');
  assert.strictEqual(await verse(page), 35);
  await page.evaluate(() => getSelection().removeAllRanges());
  await page.click('#step-on');
  await page.keyboard.press('ArrowRight');
  assert.strictEqual(await verse(page), 37);
  await page.waitForTimeout(4500);
  await isStorm(page, 'no storm at 4:37');
  await shot(page, 'immersive-37');

  // a note: one tap opens it on this verse, the scene stops while it is written, the verse stays
  await page.click('#step-on');
  await page.click('#step-note');
  assert(await page.$eval('#tool-text', (t) => t === document.activeElement));
  const held = await picture(page);
  await page.keyboard.type('Asleep in it.');
  await page.waitForTimeout(500);
  assert.strictEqual(await picture(page), held, 'the scene moved while a note was being written');
  await page.click('#tool-done');
  assert.strictEqual(await verse(page), 38);
  await page.waitForTimeout(500);
  assert.notStrictEqual(await picture(page), held, 'the scene did not start again');

  // on to the calm, back to the storm, and straight to 40: each has its own water
  await page.click('#step-on');
  await page.waitForTimeout(7500);
  await isCalm(page, 'no calm at 4:39');
  await shot(page, 'immersive-39');
  await page.click('.dot[data-ref="4:37"]');
  await page.waitForTimeout(1300);
  await isStorm(page, 'going back did not bring the storm back');
  await page.click('.dot[data-ref="4:40"]');
  await page.waitForTimeout(1300);
  await isCalm(page, 'jumping to 4:40 did not bring the calm');

  // the last Next finishes the chapter: one press marks it and opens the next; undo comes back, unmarked
  const onto = (label) => page.waitForFunction((l) => document.getElementById('passage-label').textContent === l, label);
  const times = () => page.evaluate(() => Progress.times('MAR', 4));
  assert.strictEqual(await page.textContent('#step-on'), 'Next →');
  await page.click('.dot[data-ref="4:41"]');
  assert.strictEqual(await page.textContent('#step-on'), 'Finish chapter');
  assert.strictEqual(await times(), 0);
  await page.click('#step-on');
  await onto('Mark 5');
  assert.strictEqual(await verse(page), 1);
  assert.strictEqual(await times(), 1);
  await page.waitForSelector('#toast:not([hidden])');
  const clear = await page.evaluate(() => document.getElementById('toast').getBoundingClientRect().bottom < document.querySelector('.stepper').getBoundingClientRect().top);
  assert(clear, 'the message covers the step buttons');
  await page.click('#toast-undo');
  await onto('Mark 4');
  assert.strictEqual(await verse(page), 41);
  assert.strictEqual(await times(), 0);
  // the same from Read, where the button ends the page; and finishing twice in a day is one reading
  await mode(page, 'read');
  assert.strictEqual(await page.textContent('#next'), 'Finish chapter');
  await page.click('#next');
  await onto('Mark 5');
  await page.click('#prev');
  await onto('Mark 4');
  assert.strictEqual(await page.textContent('#next'), 'Mark 5 →');
  await page.click('#next');
  await onto('Mark 5');
  assert.strictEqual(await times(), 1);
  await mode(page, 'immersive');
  await page.click('#step-back');
  await onto('Mark 4');
  assert.match(await page.textContent('#read-status'), /^✓ You read Mark 4 on /);
  // read or not read, and which, is plain from the header, the chapters and the books
  const header = () => page.$eval('#open-picker', (b) => b.classList.contains('is-read'));
  const label = (name) => page.locator(`#picker-body button[aria-label^="${name}, "]`).getAttribute('aria-label');
  assert.strictEqual(await header(), true);
  await page.evaluate(() => Progress.mark('MAR', 5, 1, 20)); // part of a chapter is not a chapter
  await page.click('#open-picker'); // on the book being read
  assert.strictEqual(await page.textContent('.read-sum'), '1 of 16 chapters read');
  assert.strictEqual(await label('Chapter 4'), 'Chapter 4, read once');
  assert.strictEqual(await label('Chapter 5'), 'Chapter 5, not read');
  assert.strictEqual(await page.locator('.chapter-grid .read').count(), 1);
  await shot(page, 'picker');
  await page.click('#picker-back');
  await page.click('[data-tab="read"]');
  assert.strictEqual(await page.textContent('.read-sum'), '1 of 1,189 chapters read');
  assert.strictEqual(await label('Mark'), 'Mark, 1 of 16 chapters read');
  assert.strictEqual(await label('Luke'), 'Luke, not read');
  // unread: what is left of a book begun, chapter by chapter; books not begun, whole; one press goes there
  await page.evaluate(() => Progress.mark('JUD', 1, 1, 25)); // a whole book
  await page.click('[data-tab="unread"]');
  assert.strictEqual(await page.textContent('.read-sum'), '1,187 chapters left to read');
  assert.deepStrictEqual(await page.$$eval('.left', (s) => s.map((b) => b.querySelector('h4').textContent)), ['Mark15 left']);
  assert.deepStrictEqual(await page.$$eval('.left button', (b) => b.map((x) => x.textContent)), [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map(String));
  assert.strictEqual(await page.locator('.book-grid button').count(), 64);
  assert.strictEqual(await page.locator('.book-grid button:has-text("Jude")').count(), 0, 'a finished book is still listed');
  await shot(page, 'unread');
  // a long book doesn't bury the rest, and opens up in place
  await page.evaluate(() => Progress.mark('PSA', 1, 1, 6));
  await page.click('[data-tab="unread"]');
  assert.strictEqual(await page.locator('.left:has-text("Psalms") .chapter-grid button').count(), 24);
  await page.click('text=Show all 149');
  assert.strictEqual(await page.locator('.left:has-text("Psalms") .chapter-grid button').count(), 149);
  assert.strictEqual(await page.locator('.show-all').count(), 0);
  await page.evaluate(() => { Progress.unread('PSA', 1); Progress.unread('JUD', 1); });
  await page.click('#picker-close');
  // a mistake can be put right later, not only while the message is up
  await page.click('#mark-unread');
  assert.strictEqual(await header(), false);
  await page.click('#toast-undo');
  assert.strictEqual(await header(), true);

  await page.click('.dot[data-ref="4:40"]');
  // study: the note is beside the chapter, the verse is the same one
  await mode(page, 'study');
  await page.waitForTimeout(300);
  assert.strictEqual(await verse(page), 40);
  assert(await page.isHidden('#stage'));
  assert.match(await page.textContent('.notebook-item'), /Verse 38.*Asleep in it\./);
  await shot(page, 'study');
  await page.click('.notebook-item');
  assert.strictEqual(await page.inputValue('#tool-text'), 'Asleep in it.');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  assert.strictEqual(await verse(page), 38);

  // every mode keeps the verse, and so does coming back through the home page
  for (const name of ['read', 'immersive', 'study', 'immersive']) {
    await mode(page, name);
    await page.waitForTimeout(400);
    assert.strictEqual(await verse(page), 38, `${name} lost the verse`);
  }
  await page.evaluate(() => history.replaceState(null, '', location.pathname));
  await page.reload();
  assert.strictEqual(await page.textContent('.hero h1'), 'Mark 4:38');
  await page.click('#continue');
  await page.waitForSelector('#passage-label:text("Mark 4")');
  assert.strictEqual(await verse(page), 38);
  assert.strictEqual(await page.getAttribute('body', 'data-mode'), 'immersive');

  // pause holds the picture, but a step still shows its verse as it ends up
  await page.keyboard.press('p');
  const paused = await picture(page);
  await page.waitForTimeout(400);
  assert.strictEqual(await picture(page), paused);
  await page.click('#step-on');
  await isCalm(page, 'a paused step did not settle on the calm');
  await page.keyboard.press('p');

  // over the edge of the chapter and back; a chapter with no scene steps the same way
  await page.click('.dot[data-ref="4:41"]');
  await page.click('#step-on');
  await page.waitForSelector('#passage-label:text("Mark 5")');
  assert.strictEqual(await verse(page), 1);
  assert(await page.isHidden('#stage'));
  await page.click('#step-on');
  assert.strictEqual(await verse(page), 2);
  await page.click('#step-back');
  await page.click('#step-back');
  await page.waitForSelector('#passage-label:text("Mark 4")');
  assert.strictEqual(await verse(page), 41);

  // reduced motion: stills, and each step is there at once
  const calmPage = await open({ viewport: { width: 1200, height: 800 }, reducedMotion: 'reduce' }, '#MAR.4.38');
  await mode(calmPage, 'immersive');
  const one = await picture(calmPage);
  await calmPage.waitForTimeout(500);
  assert.strictEqual(await picture(calmPage), one, 'the scene moves under reduced motion');
  await calmPage.click('#step-on');
  await isCalm(calmPage, 'a still of 4:39 is not calm');

  const phone = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, '#MAR.4.37');
  await mode(phone, 'immersive');
  await phone.waitForTimeout(3500);
  assert(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'phone page scrolls sideways');
  await phone.tap('#step-on');
  assert.strictEqual(await verse(phone), 38);
  await shot(phone, 'phone-immersive');
  await phone.tap('#step-note');
  await phone.keyboard.type('On the phone.');
  await phone.tap('#tool-done');
  await mode(phone, 'study');
  await phone.waitForTimeout(400);
  assert(await phone.isVisible('.note-inline'), 'the phone has no side panel, so the note belongs under its verse');
  await shot(phone, 'phone-study');

  // on a phone the scene is a window onto the whole picture, which keeps its shape and always fills it: a square over a
  // short verse, and lower over a long one, so that the verse is all in sight
  const small = await open({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true }, '#MAR.4.38');
  await mode(small, 'immersive');
  await small.waitForTimeout(600);
  const box = () => small.evaluate(() => { const r = (id) => { const q = document.getElementById(id).getBoundingClientRect(); return { l: q.left, r: q.right, w: q.width, h: q.height }; }; return { frame: r('frame'), scene: r('scene') }; });
  const { frame, scene } = await box();
  assert(Math.abs(frame.w - 358) < 1 && frame.h <= frame.w + 1 && frame.h >= (frame.w * 9) / 16 - 1, `not as wide as the page, or the wrong shape: ${frame.w} x ${frame.h}`);
  const spare = await small.evaluate(() => document.querySelector('.stepper').getBoundingClientRect().top - document.querySelector('.v.reading').getBoundingClientRect().bottom);
  assert(spare >= 0, `the verse is under the buttons by ${-spare}`);
  const tall = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, '#MAR.4.38');
  await tall.waitForTimeout(600);
  const square = await tall.$eval('#frame', (el) => [el.offsetWidth, el.offsetHeight]);
  assert(Math.abs(square[0] - square[1]) <= 1, `room for a square, but it is ${square}`);
  await tall.close();
  assert(Math.abs(scene.w / scene.h - 480 / 270) < 0.01, `the scene is stretched: ${scene.w} x ${scene.h}`);
  assert(scene.l <= frame.l + 0.6 && scene.r >= frame.r - 0.6, 'the picture does not fill its window');
  // full screen lies on its side while the phone is upright, and covers the screen; taps turn the verse
  await small.evaluate(() => { delete Element.prototype.requestFullscreen; }); // as on an iPhone
  await small.tap('#expand');
  await small.waitForTimeout(300);
  const all = await box();
  assert(Math.abs(all.scene.h / all.scene.w - 480 / 270) < 0.01 && all.scene.h > 600, `not on its side: ${all.scene.w} x ${all.scene.h}`);
  assert(all.scene.l <= all.frame.l + 0.6 && all.scene.r >= all.frame.r - 0.6 && all.frame.w === 390 && all.frame.h === 664, 'the picture does not reach the edges of the screen');
  assert(await small.isVisible('#vo-text'));
  await small.touchscreen.tap(200, 450);
  assert.strictEqual(await verse(small), 39);
  await small.touchscreen.tap(200, 60);
  assert.strictEqual(await verse(small), 38);
  // turning the phone and back closes it; turning it again opens it
  const isWide = () => small.evaluate(() => document.body.classList.contains('wide'));
  await small.setViewportSize({ width: 750, height: 342 });
  await small.waitForTimeout(300);
  assert(await isWide());
  await small.setViewportSize({ width: 390, height: 664 });
  await small.waitForTimeout(300);
  assert(!(await isWide()), 'turning the phone upright leaves full screen');
  await small.setViewportSize({ width: 750, height: 342 });
  await small.waitForTimeout(300);
  assert(await isWide(), 'turning the phone on its side fills the screen');
  await small.tap('#expand');
  assert(!(await isWide()));
  await small.close();
  await browser.close();

  assert.deepStrictEqual(errors, [], 'console errors');
  console.log('reader checks passed');
})().catch((e) => { console.error(e); process.exit(1); });
