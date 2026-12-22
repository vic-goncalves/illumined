// Rules for passages, plans and coverage, without a browser.   node test/plans.js
const assert = require('assert');
const store = {};
globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
const B = require('../tools/load').loadOutline();
require('../js/progress.js');
require('../js/plans.js');
const { Plans, Progress } = globalThis;

const labels = (typed) => (B.findPassage(typed) || []).map(B.rangeLabel);
assert.deepStrictEqual(labels('Mark 4:35-41'), ['Mark 4:35–41']);
assert.deepStrictEqual(labels('gen 1-3'), ['Genesis 1', 'Genesis 2', 'Genesis 3']);
assert.deepStrictEqual(labels('Luke 1:70-2:20'), ['Luke 1:70–80', 'Luke 2:1–20']);
assert.deepStrictEqual(labels('Psalm 23'), ['Psalms 23']);
assert.deepStrictEqual(labels('1 John 4:8'), ['1 John 4:8']);
assert.deepStrictEqual(labels('Jude 3-5'), ['Jude 3–5']);
assert.deepStrictEqual(labels('John 3'), ['John 3']);
assert.strictEqual(labels('Ruth').length, 4);
for (const bad of ['', 'Mark 17', 'Mark 4:42', 'Mark 4:9-3', 'Mark 5-3', 'Nowhere 3', '4:35']) assert.strictEqual(B.findPassage(bad), null, bad);

const MON = '2026-12-21', TUE = '2026-12-22', WED = '2026-12-23';
const at = (day) => new Date(`${day}T12:00:00`).getTime(); // local noon
const dates = (today) => { const days = Plans.schedule(today); return Plans.current().items.filter((i) => days.has(i.id)).map((i) => `${i.chapter} ${days.get(i.id)}`); };
const due = (today) => Plans.due(today).map((i) => i.chapter);

// a missed day waits, and reading ahead uses up today
assert.deepStrictEqual(due(MON), []);
Plans.start('Genesis', 1, B.findPassage('Genesis 1-3'));
assert.deepStrictEqual(dates(MON), [`1 ${MON}`, `2 ${TUE}`, `3 ${WED}`]);
assert.deepStrictEqual(due(WED), [1]);
const undo = Plans.complete('GEN', 1, at(MON));
assert.deepStrictEqual(due(MON), []);
assert.deepStrictEqual(due(TUE), [2]);
undo();
assert.deepStrictEqual(due(MON), [1]);
// read out of order, and more than a day's share
Plans.complete('GEN', 2, at(MON)); Plans.complete('GEN', 3, at(MON));
assert.deepStrictEqual(dates(MON), [`1 ${TUE}`]);
Plans.reopen('GEN', 2); Plans.reopen('GEN', 3);
Plans.setPace(2);
assert.deepStrictEqual(dates(MON), [`1 ${MON}`, `2 ${MON}`, `3 ${TUE}`]);

// overlapping marks count each verse once; merging the same export twice adds nothing
Progress.mark('GEN', 3, 1, 10); Progress.mark('GEN', 3, 5, 12);
assert.strictEqual(Progress.count('GEN', 3), 12);
assert.strictEqual(Progress.readAt('GEN', 3, 1, 13), null);
assert.strictEqual(Progress.merge(JSON.parse(JSON.stringify(Progress.all()))), 0);
assert.strictEqual(Progress.merge([{ id: 'x', code: 'GEN', chapter: 3, from: 13, to: 24, at: 1 }, { id: 'y', code: 'GEN', chapter: 3, from: 1, to: 99, at: 1 }, null]), 1);
assert.strictEqual(Progress.count('GEN', 3), 24);
assert(Progress.isRead('GEN', 3));
assert.strictEqual(Progress.chaptersRead(B.book('GEN')), 1);
const { undo: restore } = Progress.unread('GEN', 3);
assert(!Progress.isRead('GEN', 3));
restore();
assert.strictEqual(Progress.times('GEN', 3), 1); // three overlapping marks, but the end only once
Progress.mark('GEN', 3, 1, 24);
assert.strictEqual(Progress.times('GEN', 3), 2);
Progress.unread('GEN', 3);
assert.strictEqual(Progress.times('GEN', 3), 1);
// an imported plan never replaces the one being followed, and a broken one is refused
const exported = JSON.parse(JSON.stringify(Plans.current()));
assert.strictEqual(Plans.merge(exported), 0);
Plans.stop();
assert.strictEqual(Plans.merge({ ...exported, items: [{ id: 'x', code: 'GEN', chapter: 99, from: 1, to: 2 }] }), 0);
assert.strictEqual(Plans.merge(undefined), 0);
assert.strictEqual(Plans.merge(exported), 1);
assert.strictEqual(Plans.current().name, 'Genesis');

// a plan from the older list is picked up, and stopping it doesn't bring it back
const reload = () => { delete require.cache[require.resolve('../js/plans.js')]; require('../js/plans.js'); return globalThis.Plans; };
delete store['illumined.plan.v2'];
store['illumined.plans.v1'] = JSON.stringify([{ ...exported, name: 'Older' }]);
assert.strictEqual(reload().current().name, 'Older');
globalThis.Plans.stop();
assert.strictEqual(reload().current(), null);
console.log('plan checks passed');
