// Catches what used to need a careful look at every frame, so only flagged frames need looking at.
//   node tools/lint.js [sceneId] [--verbose]
// Per verse: figures cut off at the screen edge or lost against what is behind them, and verses
// that look the same as the verse before (the choreography forgot one). Per scene: whether it looks
// too much like another scene in the same book.
const { eachVerseFrame } = require('./frames');

const args = process.argv.slice(2);
const verbose = args.includes('--verbose');
const only = args.find((a) => !a.startsWith('--'));

// Thresholds, set from the painted scenes: see the paint-scene skill for what each one means.
const MIN_CONTRAST = 15; // median distance from a figure's colours to the closest colour around it, 0-441
const MIN_VERSE_CHANGE = 60; // art pixels that change from the verse before, beyond what moves on its own
const MIN_SCENE_DISTANCE = 35; // how different two scenes in one book must look on average, 0-765
const STRONG = 60; // a pixel counts as changed past this much colour difference, 0-765

const warnings = [];
const scenes = new Map(); // id -> { book, thumb: summed thumbnail, frames }
let prev = null;

// Every scene is rendered, so a new scene can be compared with the rest of its book; per-verse
// checks run only on the scene asked for.
eachVerseFrame(null, 4, ({ D, seg, def, ref, rgba, stage, t }) => {
  const { W, H } = D;
  const where = `${def.id} ${ref}`;
  const checking = !only || def.id === only;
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
    if (!visible.size) { if (verbose) console.log(`${where}  ${name}: hidden`); continue; }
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
    if (verbose) console.log(`${where}  ${name}: ${visible.size}px, contrast ${contrast.toFixed(0)}`);
    if (!wanderers.has(name) && (x0 <= 0 || x1 >= W - 1)) warnings.push(`${where}  ${name} is cut off at the ${x0 <= 0 ? 'left' : 'right'} edge`);
    // visions are drawn faint on purpose
    if (name !== 'vision' && visible.size > 12 && contrast < MIN_CONTRAST) warnings.push(`${where}  ${name} blends into what is around it (contrast ${contrast.toFixed(0)} < ${MIN_CONTRAST})`);
  }

  // rendered after the figure checks: rendering replaces the figures the stage remembers
  if (checking) { stage.render(t + 0.4, later[0]); stage.render(t + 1.3, later[1]); }

  // a small thumbnail of the frame, for comparing scenes
  const TW = 48, TH = 27, thumb = new Float32Array(TW * TH * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = (((y * TH) / H | 0) * TW + ((x * TW) / W | 0)) * 3, o = (y * W + x) * 4;
    thumb[t] += rgba[o]; thumb[t + 1] += rgba[o + 1]; thumb[t + 2] += rgba[o + 2];
  }
  const cell = (W / TW) * (H / TH);
  for (let i = 0; i < thumb.length; i++) thumb[i] /= cell;
  const diff = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]); return d / (a.length / 3); };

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
    if (verbose) console.log(`${where}  change from the verse before: ${change}px`);
    if (change < MIN_VERSE_CHANGE && !(def.quiet || []).includes(ref)) warnings.push(`${where}  looks the same as the verse before (${change} pixels changed < ${MIN_VERSE_CHANGE}): give this verse its own visible moment`);
  }
  if (checking) {
    const mv = new Uint8Array(W * H);
    for (let p = 0; p < W * H; p++) mv[p] = moving(p) ? 1 : 0;
    prev = { id: def.id, frame, moving: mv };
  } else prev = null;

  if (!scenes.has(def.id)) scenes.set(def.id, { book: seg.code, thumb: new Float32Array(thumb.length), frames: 0 });
  const sc = scenes.get(def.id);
  for (let i = 0; i < thumb.length; i++) sc.thumb[i] += thumb[i];
  sc.frames++;
});

// Scenes are compared by their average frame, so two scenes with the same setting, light and
// framing come out close even when the figures differ.
{
  const list = [...scenes].map(([id, sc]) => ({ id, book: sc.book, thumb: sc.thumb.map((v) => v / sc.frames) }));
  for (const a of list) for (const b of list) {
    if (a.id >= b.id || a.book !== b.book || (only && a.id !== only && b.id !== only)) continue;
    let d = 0;
    for (let i = 0; i < a.thumb.length; i++) d += Math.abs(a.thumb[i] - b.thumb[i]);
    d /= a.thumb.length / 3;
    if (verbose) console.log(`${a.id} vs ${b.id}: scene distance ${d.toFixed(1)}`);
    if (d < MIN_SCENE_DISTANCE) warnings.push(`${a.id} and ${b.id} look alike (scene distance ${d.toFixed(1)} < ${MIN_SCENE_DISTANCE}): change the light, palette or framing of the newer one`);
  }
}

for (const w of warnings) console.log(`warn  ${w}`);
console.log(warnings.length ? `${warnings.length} warning(s)` : 'lint: no warnings');
process.exitCode = warnings.length ? 1 : 0;
