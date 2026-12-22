// Writes data/thumbs/<scene id>.jpg, the still of each scene shown in the story gallery and in Today.
//   node tools/thumbs.js [sceneId ...]    (no ids: only scenes that have no still yet)
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { ROOT, loadScenes, loadOutline } = require('./load');

const B = loadOutline(), D = loadScenes(), dir = path.join(ROOT, 'data/thumbs');
fs.mkdirSync(dir, { recursive: true });
const file = (id) => path.join(dir, `${id}.jpg`), asked = process.argv.slice(2);
const segs = B.books.flatMap((b) => B.segments(b.code)).filter((s) => s.scene && (asked.length ? asked.includes(s.scene) : !fs.existsSync(file(s.scene))));
const rgba = new Uint8ClampedArray(D.W * D.H * 4);
for (const seg of segs) {
  const def = D.scenes.find((d) => d.id === seg.scene), refs = B.refs(seg), stage = new D.Stage();
  // a little past the middle, where most stories are at their fullest, once everything in the verse has happened
  stage.show(def, refs, Math.floor(refs.length * 0.6), 0);
  for (const t of [0, 4, 8]) stage.render(t, rgba);
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${D.W}x${D.H}`, '-i', '-', '-frames:v', '1', '-q:v', '4', file(seg.scene)], { input: Buffer.from(rgba.buffer) });
  if (r.status !== 0) throw new Error(r.stderr.toString());
}
console.log(`wrote ${segs.length} stills`);
