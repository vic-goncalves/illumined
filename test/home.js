// Drives the home page, finding a passage, plans, note ranges, the view panel and export/import in Chrome. Saves screenshots.
//   PLAYWRIGHT=/path/to/playwright-core node test/home.js [OUT_DIR]
const fs = require('fs');
const os = require('os');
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
  const watch = (page) => { page.setDefaultTimeout(6000); page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text())); };
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  watch(page);
  await page.clock.install({ time: new Date('2026-12-21T09:00:00') }); // a Monday
  await page.goto(url);
  const hero = () => page.textContent('.hero h1');
  const texts = (selector) => page.$$eval(selector, (els) => els.map((e) => e.textContent));
  const undo = () => page.click('#toast-undo');
  const at = (label) => page.waitForFunction((l) => document.getElementById('passage-label').textContent === l, label);

  // someone new: one obvious thing to do, at the top of the page, and nothing about a past they don't have
  assert.strictEqual(await hero(), 'Genesis 1');
  assert.strictEqual(await page.evaluate(() => scrollY), 0);
  assert.strictEqual(await page.$('#recents'), null);
  assert.strictEqual(await page.$('#see-bible'), null, 'progress is shown before there is any');
  await page.waitForFunction(() => document.querySelector('.hero img').naturalWidth > 0);
  await shot(page, 'home-new');
  await page.click('#continue');
  await at('Genesis 1');
  await page.click('#step-on');
  await page.clock.runFor(400);
  // the browser's Back returns home, which now offers the same verse
  await page.goBack();
  await page.waitForSelector('.at-home');
  assert.strictEqual(await hero(), 'Genesis 1:2');

  // one box finds a reference or words; the exact phrase comes first
  const find = async (q) => { await page.click('#open-picker'); await page.fill('#find', q); await page.clock.runFor(300); };
  await find('mark 4:38');
  assert.strictEqual(await page.textContent('.found.go strong'), 'Mark 4:38');
  await page.keyboard.press('Enter');
  await at('Mark 4');
  assert.strictEqual(await page.$eval('.v.reading', (v) => v.dataset.v), '38');
  await find('peace be still');
  await page.waitForSelector('.found');
  assert.strictEqual((await texts('.found small'))[0], 'Mark 4:39');
  await shot(page, 'search');
  await page.fill('#find', 'zzyzx');
  await page.clock.runFor(300);
  await page.waitForSelector('text=Nothing found');
  await page.click('#picker-close');

  // a passage looked up, and read around in, leaves the reader's own place alone, which Home continues from
  await page.click('#step-on');
  await page.clock.runFor(400);
  await page.click('#open-home');
  assert.strictEqual(await hero(), 'Genesis 1:2');
  assert.deepStrictEqual(await texts('#recents strong'), ['Mark 4']);
  await page.click('#recents .tile');
  await at('Mark 4');
  await page.clock.runFor(400);
  await page.reload();
  await at('Mark 4');
  await page.click('#open-home');
  assert.strictEqual(await hero(), 'Genesis 1:2', 'a reload loses the place');
  await page.click('#continue');
  await at('Genesis 1');
  assert.strictEqual(await page.$eval('.v.reading', (v) => v.dataset.v), '2');
  // finishing a chapter there makes it the place; undo makes it a visit again
  await find('mark 4:41');
  await page.keyboard.press('Enter');
  await at('Mark 4');
  await page.click('#step-on');
  await at('Mark 5');
  await page.clock.runFor(400);
  assert.strictEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('illumined.place')).chapter), 5);
  await undo();
  await at('Mark 4');
  await page.clock.runFor(400);
  await page.click('#open-home');
  assert.strictEqual(await hero(), 'Genesis 1:2');

  // looked up straight after moving, before the place has had time to be saved: still only a visit
  const quick = await browser.newPage();
  quick.setDefaultTimeout(6000);
  await quick.goto(url);
  await quick.waitForSelector('#continue');
  await quick.evaluate(async () => {
    const at = async (label) => { while (document.getElementById('passage-label').textContent !== label) await new Promise((r) => setTimeout(r, 5)); };
    document.getElementById('continue').click();
    await at('Genesis 1');
    location.hash = '#ROM.8.28';
    history.replaceState(null, '', '#GEN.1.1'); // as saving the place does, when it falls between the two
    await at('Romans 8');
  });
  await quick.click('#open-home');
  assert.strictEqual(await quick.textContent('.hero h1'), 'Genesis 1');
  assert.strictEqual(await quick.title(), 'Pixel Bible');
  assert(await quick.evaluate(async () => {
    const i = new Image();
    i.src = document.querySelector('link[rel="icon"]').href;
    await i.decode();
    return i.naturalWidth > 0;
  }), 'the website icon is missing');
  await quick.close();

  // a plan: tap what, tap how much, start. No typing, and it says when it ends
  const eyebrow = () => page.textContent('.hero small');
  await page.click('#choose-plan');
  await shot(page, 'choose');
  assert.match(await page.textContent('#plan-sum'), /January 5, 2027/); // Mark, 16 chapters from December 21
  await page.click('.choice:has-text("Choose books")');
  assert(await page.isDisabled('#start-plan'), 'a plan of nothing can be started');
  await page.click('.book-chips button:text-is("Ruth")');
  await page.click('.pills button:text-is("2")');
  assert.match(await page.textContent('#plan-sum'), /December 22, 2026/);
  await page.click('#start-plan'); // on to the plan, where today is the first thing
  assert.strictEqual(await page.getAttribute('#open-plan', 'aria-current'), 'page');
  assert.strictEqual(await page.getAttribute('#read-today', 'aria-label'), 'Read Ruth 1');
  await page.click('#open-home');
  // today's chapters are on Home as well, to tick there, with the way to the rest
  const today = () => page.$$eval('.home .plan-row li', (els) => els.map((e) => `${e.textContent}${e.matches('.done') ? ' ✓' : ''}`));
  assert.deepStrictEqual(await today(), ['Ruth 1', 'Ruth 2']);
  await page.click('[aria-label="Ruth 1 read"]');
  assert.deepStrictEqual(await today(), ['Ruth 1 ✓', 'Ruth 2']);
  assert.strictEqual(await hero(), 'Ruth 2');
  assert.match(await page.textContent('.plan-row small'), /1 of 4 read/);
  await undo();
  assert.deepStrictEqual(await today(), ['Ruth 1', 'Ruth 2']);
  await page.click('#see-plan');
  await page.waitForSelector('#read-today');
  await page.click('#open-home');
  assert.strictEqual(await hero(), 'Ruth 1');
  assert.strictEqual(await eyebrow(), 'Today’s reading · 2 chapters left');

  // reading it finishes it, however the reader got there; opening alone records nothing
  await page.goto(url + '#RUT.1.22');
  await page.waitForSelector('.at-end');
  assert.strictEqual(await page.evaluate(() => Progress.all().length), 0);
  assert.strictEqual(await page.textContent('#read-status'), 'For Ruth');
  await page.click('#step-on');
  await at('Ruth 2'); // today's other reading
  const finished = () => page.evaluate(() => [Progress.count('RUT', 1), Plans.current().items.filter((i) => i.doneAt).length]);
  assert.deepStrictEqual(await finished(), [22, 1]);
  await undo();
  await at('Ruth 1');
  assert.deepStrictEqual(await finished(), [0, 0]);
  await page.click('#step-on');
  await at('Ruth 2');
  await page.clock.runFor(400);
  await page.reload();
  await at('Ruth 2');
  assert.strictEqual(await page.textContent('#read-status'), 'For Ruth');

  // the plan is a list to tick; what is ticked by mistake can be unticked
  await page.click('#open-home');
  await page.click('#open-plan');
  // each day's heading, then its chapters
  const list = () => page.$$eval('.plan-row:has(.checklist) strong, .checklist li', (els) => els.map((e) => (e.matches('strong') ? e.textContent : `${e.textContent}${e.matches('.done') ? ' ✓' : ''}`)));
  assert.deepStrictEqual(await list(), ['Today', 'Ruth 1 ✓', 'Ruth 2', 'Tomorrow', 'Ruth 3', 'Ruth 4']);
  assert.strictEqual(await page.textContent('.plan-row small'), 'Monday, December 21 · 1 chapter to read');
  await shot(page, 'plan-today');
  await page.click('[aria-label="Ruth 2 read"]');
  assert.deepStrictEqual(await list(), ['Today', 'Ruth 1 ✓', 'Ruth 2 ✓', 'Tomorrow', 'Ruth 3', 'Ruth 4']);
  assert.strictEqual(await page.textContent('.plan-row small'), 'Monday, December 21 · ✓ Done');
  const verses = () => page.evaluate(() => Progress.count('RUT', 2));
  // the browser's Back leaves the plan, and Home has followed it
  await page.goBack();
  assert.strictEqual(await eyebrow(), 'Done for today. Next up');
  assert.strictEqual(await hero(), 'Ruth 3');
  await page.click('#open-plan');
  await page.click('[aria-label="Ruth 2 read"]');
  assert.strictEqual(await verses(), 0, 'unticking leaves the chapter in the reading history');
  await undo();
  assert.strictEqual(await verses(), 23);
  await page.focus('[aria-label="Ruth 2 read"]');
  await page.keyboard.press('Enter');
  assert.strictEqual(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Ruth 2 read', 'ticking loses the keyboard’s place');
  await page.click('.pills button:text-is("1")');
  assert.deepStrictEqual(await list(), ['Today', 'Ruth 1 ✓', 'Tomorrow', 'Ruth 2', 'Wednesday, December 23', 'Ruth 3', 'Thursday, December 24', 'Ruth 4']);
  await shot(page, 'plan');
  // the plan is a page of its own: a chapter opened from it leads Back to it
  await page.click('.checklist .item >> nth=2');
  await at('Ruth 3');
  await page.goBack();
  await page.waitForSelector('.checklist');
  await page.reload();
  assert.strictEqual(await page.textContent('.narrow h1'), 'Ruth');

  // days missed: the reading has simply waited
  await page.clock.setFixedTime(new Date('2026-12-26T09:00:00'));
  await page.click('#brand');
  assert.strictEqual(await hero(), 'Ruth 2');
  assert.strictEqual(await eyebrow(), 'Today’s reading');
  await page.click('#open-plan'); // today comes first, and what was read before is out of the way
  assert.deepStrictEqual(await list(), ['Today', 'Ruth 2', 'Tomorrow', 'Ruth 3', 'Monday, December 28', 'Ruth 4']);
  await page.click('text=Show all 4');
  assert.deepStrictEqual((await list()).slice(6), ['Already read', 'Ruth 1 ✓']);

  // a chapter of the plan read ahead, found some other way, is ticked in the plan too; and unticked with it
  await page.goto(url + '#RUT.4.22');
  await page.waitForSelector('.at-end');
  await page.click('#step-on');
  await page.waitForSelector('.at-home'); // that was today's, so home
  assert.match(await page.textContent('#toast-text'), /Ruth 4 finished. Done for today/);
  const fourth = () => page.evaluate(() => [Progress.isRead('RUT', 4), !!Plans.current().items[3].doneAt]);
  assert.deepStrictEqual(await fourth(), [true, true]);
  await page.goto(url + '#RUT.4.22');
  await page.click('#mark-unread');
  assert.deepStrictEqual(await fourth(), [false, false]);

  // read again on a later day: counted, and taking it back leaves the first reading and the plan alone
  await page.goto(url + '#RUT.1.22');
  await at('Ruth 1');
  assert.strictEqual(await page.textContent('#step-on'), 'Finish chapter');
  assert(await page.isVisible('#mark-unread'));
  await page.click('#step-on');
  await at('Ruth 2');
  const first = () => page.evaluate(() => [Progress.times('RUT', 1), !!Plans.current().items[0].doneAt]);
  assert.deepStrictEqual(await first(), [2, true]);
  await page.click('#step-back');
  await at('Ruth 1');
  assert.match(await page.textContent('#read-status'), /read this twice, last on December 26/);
  await page.click('#mark-unread');
  assert.deepStrictEqual(await first(), [1, true]);
  await undo();
  assert.deepStrictEqual(await first(), [2, true]);

  // the history: what was read on which day, latest first, and the year with those days coloured
  await page.click('#open-home');
  await page.click('#see-history');
  const past = () => page.$$eval('.plan-row.past', (els) => els.map((e) => [e.querySelector('strong').textContent, ...[...e.querySelectorAll('.pill')].map((b) => b.textContent)]));
  assert.deepStrictEqual(await past(), [['Today', 'Ruth 1'], ['Monday, December 21', 'Ruth 1']]);
  assert.strictEqual(await page.locator('.weeks i').count(), 52 * 7 + 7); // to today, a Saturday
  assert.deepStrictEqual(await page.$$eval('.weeks i', (s) => s.map((i, n) => (i.dataset.times ? n : -1)).filter((n) => n >= 0)), [365, 370]);
  assert.match(await page.textContent('.year small'), /read on 2 days/);
  assert.strictEqual(await page.$eval('.weeks i[data-times]', (i) => getComputedStyle(i).backgroundColor), 'rgb(196, 147, 106)', 'days read are not coloured');
  await shot(page, 'history');
  await page.reload();
  await page.click('.past .pill >> nth=1');
  await at('Ruth 1');

  // the whole Bible at once: a square for every chapter, deeper for each time it was read
  await page.click('#open-home');
  await page.click('#see-bible');
  assert.match(await page.textContent('.read-sum'), /^1 of 1,189 chapters read$/);
  assert.strictEqual(await page.locator('.map-squares i').count(), 1189);
  assert.deepStrictEqual(await page.$$eval('.map-squares i[data-times]', (s) => s.map((i) => i.dataset.times)), ['2']);
  assert.deepStrictEqual(await texts('.map-key span'), ['Not read', 'Once', 'Twice']);
  await shot(page, 'bible');
  const mapped = await page.$eval('.map-squares [data-times="2"]', (el) => getComputedStyle(el).backgroundColor);
  await page.click('.map-book[aria-label="Ruth, 1 of 4 chapters read"]');
  assert.strictEqual(await page.locator('.chapter-grid button').first().getAttribute('aria-label'), 'Chapter 1, read twice');
  // the same colour in both places, a different one from unread, and the number still legible on it
  const paint = (selector) => page.$eval(selector, (el) => getComputedStyle(el).backgroundColor);
  const twice = await paint('.chapter-grid [data-times="2"]');
  assert.strictEqual(twice, mapped);
  assert.notStrictEqual(twice, await paint('.chapter-grid button:not([data-times])'));
  assert.notStrictEqual(twice, await page.$eval('.chapter-grid [data-times="2"]', (el) => getComputedStyle(el).color));
  await page.click('#picker-close');

  // another plan takes this one's place, and stopping one leaves the reading history; both can be undone
  await page.click('#open-plan');
  await page.click('button:text-is("Change plan")');
  await page.click('#start-plan');
  assert.strictEqual(await page.getAttribute('#read-today', 'aria-label'), 'Read Mark 1');
  await undo();
  assert.strictEqual(await page.getAttribute('#read-today', 'aria-label'), 'Read Ruth 2');
  await page.click('button:text-is("Stop plan")');
  assert.strictEqual(await page.evaluate(() => Progress.times('RUT', 1)), 2);
  await undo();
  assert.strictEqual(await hero(), 'Ruth 2');

  // a note across verses, from a selection; it sits under its last verse and shows on each of them
  await page.goto(url + '#MAR.4.37');
  await page.waitForSelector('#passage-label:text("Mark 4")');
  await page.evaluate(() => {
    const r = document.createRange();
    r.setStart(document.querySelector('[data-v="37"]').childNodes[1], 4);
    r.setEnd(document.querySelector('[data-v="39"]').childNodes[1], 9);
    getSelection().removeAllRanges(); getSelection().addRange(r);
  });
  await page.waitForSelector('#selbar:not([hidden])');
  await page.click('#sel-note');
  assert.strictEqual(await page.inputValue('#tool-to'), '39');
  await page.keyboard.type('From storm to calm.');
  await page.click('#tool-done');
  assert.strictEqual(await page.$eval('.note-inline', (n) => `${n.previousElementSibling.dataset.v} ${n.dataset.label}`), '39 Note · Verses 37–39');
  await page.click('#open-view');
  await page.click('#modes [data-mode="immersive"]');
  await page.click('#open-view');
  for (const [v, seen] of [[36, false], [37, true], [38, true], [39, true], [40, false]]) {
    await page.click(`.dot[data-ref="4:${v}"]`);
    assert.strictEqual(await page.isVisible('.note-inline'), seen, `note at verse ${v}`);
  }
  await page.click('.dot[data-ref="4:38"]');
  await shot(page, 'note-range');
  // shorten it from the writing box
  await page.click('.note-inline');
  await page.selectOption('#tool-to', '37');
  await page.click('#tool-done');
  assert.strictEqual(await page.evaluate(() => Notes.get('MAR.4.37').to), undefined);

  // text size and colours change the page at once and are remembered
  const size = () => page.$eval('#text', (t) => parseFloat(getComputedStyle(t).fontSize));
  const before = await size();
  const verse = () => page.$eval('.v.reading', (v) => v.dataset.v), place = await verse();
  await page.click('#open-view');
  await page.click('#larger');
  assert(await size() > before);
  await page.mouse.click(5, 500); // clicking elsewhere closes the menu
  assert(await page.isHidden('#view-panel'));
  await page.click('#open-settings');
  assert.strictEqual(await page.isVisible('#open-view'), false, 'how a chapter looks is offered where there is none');
  // settings has the same controls, with a line of text to try the size on
  const sample = () => page.$eval('.sample', (t) => parseFloat(getComputedStyle(t).fontSize)), small = await sample();
  assert.strictEqual(await page.textContent('#size'), '110%');
  await page.click('#larger');
  assert(await sample() > small, 'the sample does not show the new size');
  await page.click('#modes [data-mode="study"]');
  assert.strictEqual(await page.getAttribute('body', 'data-mode'), 'study');
  await page.click('#modes [data-mode="immersive"]');
  await page.click('.pills button:text-is("Dark")');
  await page.keyboard.press('Escape'); // closes settings, back where you were
  await page.waitForSelector('body:not(.at-home) .v.reading');
  assert.strictEqual(await verse(), place);
  assert(await size() > before);
  await page.reload();
  await page.waitForSelector('.v.reading');
  assert(await size() > before);
  assert.strictEqual(await page.getAttribute('html', 'data-theme'), 'dark');
  await shot(page, 'dark');

  // everything goes out in the export and comes back in a new browser
  await page.click('#open-settings');
  await page.click('.pills button:text-is("Light")');
  assert.strictEqual(await page.getAttribute('html', 'data-theme'), 'light');
  assert.strictEqual(await page.$('#sign-in'), null, 'signing in is offered where it cannot work');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#save-copy')]);
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'illumined-')), 'export.json');
  await download.saveAs(file);
  const other = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
  watch(other);
  await other.goto(url + '#MAR.4.37');
  await other.waitForSelector('.v.reading');
  await other.tap('#open-home');
  await other.tap('#open-settings');
  await other.setInputFiles('#load-file', file);
  await other.waitForSelector('#toast:not([hidden])');
  assert.match(await other.textContent('#toast-text'), /1 note, 2 readings, 1 plan/);
  await shot(other, 'phone-account');
  assert(await other.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'phone page scrolls sideways');
  await other.tap('#open-home');
  assert(await other.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'phone home scrolls sideways');
  await shot(other, 'phone-home');
  assert.notStrictEqual(await other.$eval('.hero', (e) => getComputedStyle(e).borderRadius), '0px', 'square corners on a phone');
  await other.tap('#open-picker');
  assert.notStrictEqual(await other.evaluate(() => document.activeElement.id), 'find', 'the keyboard would cover the books');
  await other.tap('#picker-close');
  await other.tap('#see-bible');
  assert(await other.$eval('#picker-body', (b) => b.scrollWidth <= b.clientWidth), 'the Bible is wider than the phone');
  await other.tap('#picker-close');
  await other.tap('#open-plan');
  assert(await other.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'the plan is wider than the phone');
  assert.strictEqual(await other.textContent('.narrow h1'), 'Ruth');
  await shot(other, 'phone-plan');

  await browser.close();
  assert.deepStrictEqual(errors, [], 'console errors');
  console.log('home checks passed');
})().catch((e) => { console.error(e); process.exit(1); });
