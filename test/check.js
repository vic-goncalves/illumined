// Consistency checks for the outline and scenes, plus a render of every beat.
//   node test/check.js [sceneId]    (with an id, only that scene is rendered; the outline is always checked whole)
const assert = require('assert');
const { loadScenes, loadOutline } = require('../tools/load');

const B = loadOutline();
const D = loadScenes();
const ids = new Set(D.scenes.map((s) => s.id));
const used = new Set();

for (const book of B.books) {
  const segs = B.segments(book.code);
  assert(segs.length, `${book.code} has no outline`);
  assert.deepStrictEqual(segs[0].start, [1, 1], `${book.code} outline must start at 1:1`);
  for (const [i, s] of segs.entries()) {
    const [c, v] = s.start;
    assert(c >= 1 && c <= book.verses.length && v >= 1 && v <= book.verses[c - 1], `${book.code} ${c}:${v} does not exist`);
    if (i > 0) assert(B.cmp(segs[i - 1].start, s.start) < 0, `${book.code} ${c}:${v} is out of order`);
    assert(B.cmp(s.start, s.end) <= 0, `${book.code} ${c}:${v} ends before it starts`);
    if (!s.scene) continue;
    assert(ids.has(s.scene), `${book.code} ${c}:${v} names unknown scene ${s.scene}`);
    used.add(s.scene);
    const choreographed = Object.keys(D.scenes.find((d) => d.id === s.scene).verses);
    assert.deepStrictEqual(choreographed, B.refs(s), `scene ${s.scene} must describe each verse of ${B.label(s)}, in order`);
  }
}
for (const d of D.scenes) if (!d.hidden) assert(used.has(d.id), `scene ${d.id} is not used in the outline`);
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
for (const f of fs.readdirSync(path.join(__dirname, '..', 'js/diorama/scenes')))
  assert(html.includes(`js/diorama/scenes/${f}`), `index.html does not load js/diorama/scenes/${f}`);
for (const id of used) assert(fs.existsSync(path.join(__dirname, '..', 'data/thumbs', `${id}.jpg`)), `${id} has no still: run node tools/thumbs.js`);

assert.strictEqual(B.label(B.segmentAt('GEN', 1, 5)), 'Genesis 1:1–2:3');
assert.strictEqual(B.label(B.segmentAt('GEN', 2, 9)), 'Genesis 2:4–25');
assert.strictEqual(B.label(B.segmentAt('GEN', 7, 3)), 'Genesis 7');
assert.strictEqual(B.refs(B.segmentAt('GEN', 1, 1)).length, 34);
assert.strictEqual(B.label(B.segmentAt('EXO', 3, 1)), 'Exodus 3');
assert.strictEqual(B.label(B.segmentAt('JUD', 1, 3)), 'Jude 1–25');

// animal sprites: every row of a frame is the same width
for (const [kind, s] of Object.entries(D.SPRITES))
  for (const rows of [...s.frames, s.graze, s.rest].filter(Boolean))
    assert(rows.every((r) => r.length === rows[0].length), `${kind} sprite rows differ in width`);

// every verse of every painted scene renders, read in order and jumped to directly, and isn't blank; each
// scene is checked on a worker thread of its own, since every jump builds the scene again from its setup
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
function checkScene(seg) {
  const rgba = new Uint8ClampedArray(D.W * D.H * 4);
  let verses = 0;
  const lum = () => { let l = 0; for (let p = 0; p < rgba.length; p += 4) l += rgba[p] + rgba[p + 1] + rgba[p + 2]; return l / (rgba.length / 4); };
  const def = D.scenes.find((d) => d.id === seg.scene), refs = B.refs(seg), stage = new D.Stage();
  refs.forEach((ref, i) => {
    stage.show(def, refs, i, i * 20);
    for (let t = 0; t <= 12; t += 0.5) stage.render(i * 20 + t, rgba);
    assert(lum() > 4, `${def.id} ${ref} rendered blank`);
    const direct = new D.Stage();
    direct.show(def, refs, i, 0);
    direct.render(1, rgba);
    verses++;
  });
  // Skipping a verse settles everyone where they belong at once: arriving by a skip looks the same as
  // arriving at that verse directly, so nobody slides across the screen replaying the verse the reader
  // skipped. (Anyone busy walking back and forth in the verse itself does so either way.) Positions are
  // the leftmost pixel each person drew.
  const where = (stage) => Object.fromEntries(Object.entries(stage.figures).filter(([n, m]) => D.PEOPLE[n] && m.size).map(([n, m]) => [n, Math.min(...[...m.keys()].map((p) => p % D.W))]));
  for (let i = 0; i + 2 < refs.length; i++) {
    const skipped = new D.Stage();
    skipped.show(def, refs, i, 0);
    for (let t = 0; t < 6; t += 0.25) skipped.render(t, rgba);
    skipped.show(def, refs, i + 2, 6);
    skipped.render(6.4, rgba);
    const direct = new D.Stage();
    direct.show(def, refs, i + 2, 0);
    direct.render(0.4, rgba);
    const want = where(direct);
    for (const [who, x] of Object.entries(where(skipped)))
      if (who in want) assert(Math.abs(x - want[who]) <= 3, `${def.id} ${refs[i]} -> ${refs[i + 2]}: ${who} is ${x - want[who]}px from where arriving directly puts them`);
  }
  return verses;
}

if (!isMainThread) {
  parentPort.on('message', (seg) => { try { parentPort.postMessage({ verses: checkScene(seg) }); } catch (e) { parentPort.postMessage({ error: e.message }); } });
} else {
  const only = process.argv[2];
  if (only) assert(ids.has(only), `no scene ${only}`);
  const queue = B.books.flatMap((b) => B.segments(b.code)).filter((s) => s.scene && (!only || s.scene === only));
  let verses = 0, running = 0;
  const done = () => console.log(`ok: ${B.books.length} books, ${B.books.reduce((n, b) => n + B.segments(b.code).length, 0)} segments, ${D.scenes.length} scenes, ${verses} verses rendered`);
  for (let w = 0; w < Math.min(require('os').cpus().length, queue.length); w++) {
    const worker = new Worker(__filename);
    running++;
    const next = () => (queue.length ? worker.postMessage(queue.shift()) : (worker.terminate(), --running || done()));
    worker.on('message', (m) => { if (m.error) { console.error(m.error); process.exit(1); } verses += m.verses; next(); });
    worker.on('error', (e) => { console.error(e); process.exit(1); });
    next();
  }
}
