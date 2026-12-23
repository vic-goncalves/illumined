// Catches what used to need a careful look at every frame, so only flagged frames need looking at.
//   node tools/lint.js [sceneId] [--verbose] [--fresh]
// Per verse: figures cut off at the screen edge or lost against what is behind them, and verses
// that look the same as the verse before (the choreography forgot one). Per scene: mountains and trees cut off
// flat because they were painted too tall for their layer, and how many of its
// verses could pass for a verse of another scene in the same book.
// Comparing scenes needs a thumbnail of every verse; those are kept in .cache/lint and only
// rendered again when the scene or the code it is drawn with changes (--fresh renders them all).
// Scenes still to render are shared out between worker threads, one per core.
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const { eachVerseFrame } = require('./frames');
const { ROOT, loadScenes, loadOutline } = require('./load');
const { watchPainters, watchFrames, flatTops } = require('./flat-tops');

// Thresholds, set from the painted scenes: see the paint-scene skill for what each one means.
const MIN_CONTRAST = 15; // median distance from a figure's colours to the closest colour around it, 0-441
const MIN_VERSE_CHANGE = 60; // art pixels that change from the verse before, beyond what moves on its own
const TWIN = 45; // two verses are twins when the land in them differs by less than this on average, 0-765
const MAX_TWINS = 0.3; // the share of a scene's verses that may have a twin in one other scene
const STRONG = 60; // a pixel counts as changed past this much colour difference, 0-765
const SECS = 4; // seconds each verse plays before it is checked
const TW = 24, TH = 15; // thumbnail size, for comparing scenes
const SKY = 6 * TW * 3; // the thumbnail's top six rows are left out: one clear sky is like another

// Renders the scenes in `ids`, in outline order, running the per-verse checks on those in `checks`.
// Returns id -> { book, thumbs: one thumbnail per verse, logs, warnings }.
function renderScenes(ids, checks, verbose) {
  checks = new Set(checks);
  const scenes = new Map(), drawn = new Map(), flat = new Set();
  let prev = null;
  const loaded = loadScenes();
  watchPainters(loaded);
  for (const def of loaded.scenes) if (checks.has(def.id)) drawn.set(def.id, watchFrames(def));
  eachVerseFrame(ids, SECS, ({ D, seg, def, ref, rgba, stage, t }) => {
    if (!scenes.has(def.id)) scenes.set(def.id, { book: seg.code, thumbs: [], logs: [], warnings: [] });
    const sc = scenes.get(def.id), warnings = sc.warnings, log = (line) => { if (verbose) sc.logs.push(line); };
    const { W, H } = D;
    const where = `${def.id} ${ref}`;
    const checking = checks.has(def.id);
    // what moves on its own (twinkling, wind, blinks, walk cycles): pixels that change a moment later
    const frame = Uint8ClampedArray.from(rgba), later = [new Uint8ClampedArray(rgba.length), new Uint8ClampedArray(rgba.length)];
    const differs = (a, b, p) => Math.abs(a[p * 4] - b[p * 4]) + Math.abs(a[p * 4 + 1] - b[p * 4 + 1]) + Math.abs(a[p * 4 + 2] - b[p * 4 + 2]) > STRONG;
    const moving = (p) => differs(frame, later[0], p) || differs(frame, later[1], p);
    rgba = frame;
    const at = (p) => [rgba[p * 4], rgba[p * 4 + 1], rgba[p * 4 + 2]];
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

    // animals, birds and crowds (armies, passers-by) wander through the frame's edges; people and named
    // figures should not
    const wanderers = new Set([...Object.keys(D.SPRITES), 'bird', 'crowd', 'vision']);
    for (const [name, written] of Object.entries(checking ? stage.figures || {} : {})) {
      // pixels still showing the figure (not painted over by something in front of it)
      const visible = new Set();
      for (const [p, v] of written) {
        const i = p * 3, now = v < 0 ? -(stage.emis[i] + stage.emis[i + 1] * 7 + stage.emis[i + 2] * 49) : stage.alb[i] + stage.alb[i + 1] * 7 + stage.alb[i + 2] * 49;
        if (now === v) visible.add(p);
      }
      if (!visible.size) { if (verbose) log(`${where}  ${name}: hidden`); continue; }
      let x0 = W, x1 = 0;
      // How far each pixel's colour is from the closest colour around the figure (within 3 pixels).
      // A camouflaged figure finds its own colours right beside it; a clear one does not. The median
      // keeps one bright stripe along an otherwise lost figure from hiding the problem.
      const R = 3, near = [];
      for (const p of visible) {
        const x = p % W, y = (p / W) | 0, c = at(p);
        x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        let best = Infinity;
        for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
          const qx = x + dx, qy = y + dy, q = qy * W + qx;
          if (qx < 0 || qy < 0 || qx >= W || qy >= H || written.has(q)) continue;
          best = Math.min(best, dist(c, at(q)));
        }
        if (best < Infinity) near.push(best);
      }
      near.sort((a, b) => a - b);
      const contrast = near.length ? near[near.length >> 1] : 0;
      if (verbose) log(`${where}  ${name}: ${visible.size}px, contrast ${contrast.toFixed(0)}`);
      if (!wanderers.has(name) && (x0 <= 0 || x1 >= W - 1)) warnings.push(`${where}  ${name} is cut off at the ${x0 <= 0 ? 'left' : 'right'} edge`);
      // visions are drawn faint on purpose
      if (name !== 'vision' && visible.size > 12 && contrast < MIN_CONTRAST) warnings.push(`${where}  ${name} blends into what is around it (contrast ${contrast.toFixed(0)} < ${MIN_CONTRAST})`);
    }

    if (checking) for (const { what, L, run } of flatTops(D, stage, drawn.get(def.id))) {
      if (flat.has(L)) continue; // once for each layer, at the first verse that shows it
      flat.add(L);
      warnings.push(`${where}  ${what} is cut off flat at the top of its layer, ${run} pixels wide: lower it or make the layer taller`);
    }

    // rendered after the figure checks: rendering replaces the figures the stage remembers
    if (checking) { stage.render(t + 0.4, later[0]); stage.render(t + 1.3, later[1]); }

    // a small thumbnail of the frame, for comparing scenes
    const thumb = new Float32Array(TW * TH * 3);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const t = (((y * TH) / H | 0) * TW + ((x * TW) / W | 0)) * 3, o = (y * W + x) * 4;
      thumb[t] += rgba[o]; thumb[t + 1] += rgba[o + 1]; thumb[t + 2] += rgba[o + 2];
    }
    const cell = (W / TW) * (H / TH);
    for (let i = 0; i < thumb.length; i++) thumb[i] /= cell;

    if (checking && prev && prev.id === def.id) {
      // what changed and holds still, plus how much more (or less) is moving than before: more
      // birds, drifting dust, someone who starts walking. Counting how much moves, not where,
      // keeps a blink caught in one verse but not the other from counting as a change.
      let change = 0, movingNow = 0, movingBefore = 0;
      for (let p = 0; p < W * H; p++) {
        const m = moving(p);
        movingNow += m ? 1 : 0; movingBefore += prev.moving[p];
        if (m || prev.moving[p]) continue;
        const o = p * 4;
        if (Math.abs(frame[o] - prev.frame[o]) + Math.abs(frame[o + 1] - prev.frame[o + 1]) + Math.abs(frame[o + 2] - prev.frame[o + 2]) > STRONG) change++;
      }
      change += Math.abs(movingNow - movingBefore);
      if (verbose) log(`${where}  change from the verse before: ${change}px`);
      if (change < MIN_VERSE_CHANGE && !(def.quiet || []).includes(ref)) warnings.push(`${where}  looks the same as the verse before (${change} pixels changed < ${MIN_VERSE_CHANGE}): give this verse its own visible moment`);
    }
    if (checking) {
      const mv = new Uint8Array(W * H);
      for (let p = 0; p < W * H; p++) mv[p] = moving(p) ? 1 : 0;
      prev = { id: def.id, frame, moving: mv };
    } else prev = null;

    sc.thumbs.push(Array.from(thumb, Math.round));
  });

  return Object.fromEntries(scenes);
}

if (!isMainThread) {
  const { ids, checks, verbose } = workerData;
  parentPort.postMessage(renderScenes(ids, checks, verbose));
} else {
  main().catch((e) => { console.error(e.message || e); process.exitCode = 2; });
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--alone')) {                                       // only this scene's own faults, without comparing it with the others: seconds, not minutes
    const id = args.find((x) => !x.startsWith('-')), found = renderScenes([id], [id], false), sc = found[id] || Object.values(found)[0];
    for (const w of sc.warnings) console.log(`warn  ${w}`);
    console.log(sc.warnings.length ? `${sc.warnings.length} warning(s)` : 'lint: no warnings');
    process.exit(sc.warnings.length ? 1 : 0);
  }
  const verbose = args.includes('--verbose'), fresh = args.includes('--fresh');
  const only = args.find((a) => !a.startsWith('--'));

  const B = loadOutline(), D = loadScenes();
  const segs = B.books.flatMap((b) => B.segments(b.code)).filter((s) => s.scene);
  const order = [...new Set(segs.map((s) => s.scene))];
  if (only && !order.includes(only)) throw new Error(`no story in data/outline.js uses scene "${only}"`);
  const checks = only ? [only] : order;

  // A scene's thumbnails depend on its own file, its verses, and the shared drawing code.
  const read = (f) => fs.readFileSync(path.join(ROOT, f));
  const shared = crypto.createHash('sha256');
  for (const f of ['js/diorama/engine.js', 'js/diorama/characters.js', 'js/diorama/nature.js', 'js/diorama/materials.js', 'js/diorama/land.js', 'tools/frames.js', 'tools/load.js', 'tools/lint.js']) shared.update(read(f));
  const sharedKey = shared.digest('hex');
  const keyOf = (id) => {
    const def = D.scenes.find((d) => d.id === id);
    const passages = segs.filter((s) => s.scene === id).map((s) => [s.code || '', B.refs(s)]);
    return crypto.createHash('sha256').update(sharedKey).update(fs.readFileSync(def.file)).update(JSON.stringify(passages)).digest('hex');
  };
  const cacheDir = path.join(ROOT, '.cache', 'lint');
  const cacheFile = (id) => path.join(cacheDir, `${id}.json`);

  const results = new Map(); // id -> rendered or cached scene
  const toRender = [];
  for (const id of order) {
    if (checks.includes(id) || fresh) { toRender.push(id); continue; }
    try {
      const c = JSON.parse(fs.readFileSync(cacheFile(id), 'utf8'));
      if (c.key !== keyOf(id)) throw new Error('stale');
      results.set(id, { book: c.book, thumbs: c.thumbs, logs: [], warnings: [] });
    } catch { toRender.push(id); }
  }

  // Share the scenes out by number of verses, longest first, so the threads finish together.
  const verses = (id) => segs.filter((s) => s.scene === id).reduce((n, s) => n + B.refs(s).length, 0);
  const threads = Math.max(1, Math.min(toRender.length, (os.availableParallelism ? os.availableParallelism() : os.cpus().length)));
  const jobs = Array.from({ length: threads }, () => ({ ids: [], load: 0 }));
  for (const id of [...toRender].sort((a, b) => verses(b) - verses(a))) {
    const job = jobs.reduce((a, b) => (b.load < a.load ? b : a));
    job.ids.push(id); job.load += verses(id);
  }
  const done = await Promise.all(jobs.filter((j) => j.ids.length).map((j) => new Promise((resolve, reject) => {
    const w = new Worker(__filename, { workerData: { ids: j.ids, checks: checks.filter((id) => j.ids.includes(id)), verbose } });
    w.once('message', resolve);
    w.once('error', reject);
    w.once('exit', (code) => { if (code) reject(new Error(`lint worker exited with ${code}`)); });
  })));
  fs.mkdirSync(cacheDir, { recursive: true });
  for (const part of done) for (const [id, sc] of Object.entries(part)) {
    results.set(id, sc);
    fs.writeFileSync(cacheFile(id), JSON.stringify({ key: keyOf(id), book: sc.book, thumbs: sc.thumbs }));
  }

  // per-verse findings, in outline order
  const warnings = [];
  for (const id of order) {
    const sc = results.get(id);
    for (const line of sc.logs) console.log(line);
    warnings.push(...sc.warnings);
  }

  // Scenes are compared verse by verse, not by their average frame: averaging a story's days and nights
  // together hides that half of it is the same picture as the story before.
  const apart = (a, b) => { let d = 0; for (let i = SKY; i < a.length; i++) d += Math.abs(a[i] - b[i]); return d / ((a.length - SKY) / 3); };
  for (const [i, later] of order.entries()) for (const earlier of order.slice(0, i)) {
    const a = results.get(later), b = results.get(earlier);
    if (a.book !== b.book || (only && later !== only && earlier !== only)) continue;
    const twins = a.thumbs.filter((x) => b.thumbs.some((y) => apart(x, y) < TWIN)).length / a.thumbs.length;
    if (verbose) console.log(`${later} in ${earlier}: ${Math.round(twins * 100)}% twins`);
    if (twins > MAX_TWINS) warnings.push(`${later} looks like ${earlier} (${Math.round(twins * 100)}% of its verses could be verses of it): change its framing first, then its light and palette`);
  }

  for (const w of warnings) console.log(`warn  ${w}`);
  console.log(warnings.length ? `${warnings.length} warning(s)` : 'lint: no warnings');
  process.exitCode = warnings.length ? 1 : 0;
}
