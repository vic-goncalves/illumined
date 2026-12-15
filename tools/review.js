// One look at a scene, as cheaply as it can be had: the lint, frame times, and contact sheets small
// enough to read in one go. Read the sheets only once the lint is clean.
//   node tools/review.js OUT_DIR sceneId [--every N] [--neighbours]
// Writes OUT_DIR/<id>-sheet-N.png: four verses a row, six rows a sheet, at the frame's own 480x270, every
// Nth verse (default: every verse up to 24 of them, else every second or third). --neighbours also writes
// OUT_DIR/<id>-neighbours.png: six verses of this scene and of the two scenes on either side of it in the
// outline, half size, a row each, to judge whether it looks like a different story.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { eachVerseFrame } = require('./frames');
const { loadOutline } = require('./load');

const args = process.argv.slice(2), flag = (name) => args.includes(name);
const [outDir, id] = args.filter((a) => !a.startsWith('--') && !/^\d+$/.test(a));
if (!outDir || !id) throw new Error('usage: node tools/review.js OUT_DIR sceneId [--every N] [--neighbours]');
const everyAt = args.indexOf('--every');
fs.mkdirSync(outDir, { recursive: true });
const W = 480, H = 270;

// Writes rows of frames as one PNG. frames: [{ rgba, w, h }], `cols` to a row.
function writeSheet(file, frames, cols, w, h) {
  const rows = Math.ceil(frames.length / cols), out = Buffer.alloc(cols * w * rows * h * 4);
  frames.forEach((f, i) => {
    const ox = (i % cols) * w, oy = Math.floor(i / cols) * h, step = f.w / w;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const s = (Math.floor(y * step) * f.w + Math.floor(x * step)) * 4, d = ((oy + y) * cols * w + ox + x) * 4;
      out[d] = f.rgba[s]; out[d + 1] = f.rgba[s + 1]; out[d + 2] = f.rgba[s + 2]; out[d + 3] = 255;
    }
  });
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${cols * w}x${rows * h}`, '-i', '-', '-frames:v', '1', file], { input: out });
  if (r.status !== 0) throw new Error(r.stderr.toString());
  console.log(file);
}

// the lint first: if it isn't clean, fix that before spending a look on the pictures
const lint = spawnSync('node', [path.join(__dirname, 'lint.js'), id], { encoding: 'utf8' });
process.stdout.write(lint.stdout + lint.stderr);

const frames = [], times = [];
let count = 0;
eachVerseFrame(id, 4, ({ ref, index, rgba, stage, t }) => {
  // steady-state cost of a frame here, the way the page draws it
  const a = performance.now();
  for (let k = 1; k <= 12; k++) stage.render(t + k / 60, rgba);
  times.push([(performance.now() - a) / 12, ref]);
  frames.push({ ref, index, rgba: Uint8ClampedArray.from(rgba), w: W, h: H });
  count = index + 1;
});
const every = (everyAt >= 0 && Number(args[everyAt + 1])) || Math.ceil(count / 24);
const shown = frames.filter((f) => f.index % every === 0);
for (let i = 0; i * 24 < shown.length; i++) writeSheet(path.join(outDir, `${id}-sheet-${i}.png`), shown.slice(i * 24, i * 24 + 24), 4, W, H);
console.log(`sheets: verses ${shown.map((f) => f.ref).join(' ')}`);

const slow = times.filter(([ms]) => ms > 8).sort((a, b) => b[0] - a[0]);
const avg = times.reduce((s, [ms]) => s + ms, 0) / times.length;
console.log(`frame time: average ${avg.toFixed(1)}ms` + (slow.length ? `; over 8ms: ${slow.slice(0, 6).map(([ms, ref]) => `${ref} ${ms.toFixed(1)}ms`).join(', ')}` : '; none over 8ms'));

if (flag('--neighbours')) {
  const B = loadOutline(), ids = [...new Set(B.books.flatMap((b) => B.segments(b.code)).filter((s) => s.scene).map((s) => s.scene))];
  const at = ids.indexOf(id), near = ids.slice(Math.max(0, at - 2), at + 3), strip = [];
  for (const other of near) {
    const all = [];
    eachVerseFrame(other, 4, ({ rgba }) => all.push(Uint8ClampedArray.from(rgba)));
    for (let k = 0; k < 6; k++) strip.push({ rgba: all[Math.floor((k + 0.5) * all.length / 6)], w: W, h: H });
  }
  writeSheet(path.join(outDir, `${id}-neighbours.png`), strip, 6, W / 2, H / 2);
  console.log(`neighbours, a row each: ${near.join(', ')}`);
}
