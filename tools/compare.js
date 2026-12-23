// Puts a scene beside the Genesis scenes it has to live up to, at full size, and says where it differs from them.
//   node tools/compare.js OUT.png SCENE [verse,verse...]     the scene on the left, Genesis on the right
//   node tools/compare.js OUT.png --examples                 only the Genesis frames (references/genesis.png in the paint-scene skill)
const { spawnSync } = require('child_process');
const { eachVerseFrame } = require('./frames');

const EXAMPLES = [['creation', '1:12'], ['garden', '2:25'], ['fall', '3:9'], ['cain-abel', '4:9'], ['generations', '5:22'], ['ark', '6:22'], ['creation', '1:21'], ['garden', '2:10']]; // Genesis 1-6, the owner's favourites
const CLOSE = 80; // people taller than this fill a third of the frame: Genesis keeps that for a few verses
const [out, id, list] = process.argv.slice(2);
if (!id) throw new Error('usage: node tools/compare.js OUT.png SCENE [verses]');

function frames(scene, want) {
  const all = [];
  eachVerseFrame(scene, 3, ({ D, ref, rgba, stage }) => {
    let tall = 0;
    for (const [name, px] of Object.entries(stage.figures || {})) {
      if (!D.PEOPLE[name]) continue;
      const rows = [...px.keys()].map((p) => Math.floor(p / D.W));
      tall = Math.max(tall, Math.max(...rows) - Math.min(...rows) + 1);
    }
    all.push({ ref, tall, rgba: Uint8ClampedArray.from(rgba) });
  });
  if (want) return { all, shown: all.filter((f) => want.includes(f.ref)) };
  const every = Math.max(1, Math.ceil(all.length / 8));
  return { all, shown: all.filter((_, i) => i % every === 0) };
}

const examples = EXAMPLES.map(([scene, ref]) => frames(scene, [ref]).shown[0]);
const ours = id === '--examples' ? null : frames(id, list && list.split(','));
const cells = ours ? ours.shown.flatMap((f, i) => [f, examples[i % examples.length]]) : examples;

const W = 480, H = 270, rows = Math.ceil(cells.length / 2), sheet = Buffer.alloc(W * 2 * H * rows * 4);
cells.forEach(({ rgba }, i) => { for (let y = 0; y < H; y++) Buffer.from(rgba.buffer, y * W * 4, W * 4).copy(sheet, ((Math.floor(i / 2) * H + y) * W * 2 + (i % 2) * W) * 4); });
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W * 2}x${H * rows}`, '-i', '-', '-frames:v', '1', out], { input: sheet });
if (r.status !== 0) throw new Error(r.stderr.toString());

if (ours) {
  const seen = ours.all.filter((f) => f.tall), near = seen.filter((f) => f.tall > CLOSE), share = near.length / Math.max(1, seen.length);
  console.log(`people: ${seen.map((f) => f.tall).sort((a, b) => a - b)[seen.length >> 1] || 0}px tall in the middle verse; over ${CLOSE}px in ${near.length} of ${seen.length} verses`);
  if (share > 0.25) console.log(`too close: ${near.map((f) => f.ref).join(' ')}. Step back, and let the land have the frame.`);
}
