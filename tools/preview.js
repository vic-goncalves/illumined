// Renders every verse of every painted scene (or one scene) to 1920x1080 PNGs for review.
//   node tools/preview.js OUT_DIR [sceneId] [seconds into each verse, default 4]
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { eachVerseFrame } = require('./frames');

const [outDir, only, secs] = process.argv.slice(2);
if (!outDir) throw new Error('usage: node tools/preview.js OUT_DIR [sceneId] [seconds]');
fs.mkdirSync(outDir, { recursive: true });

eachVerseFrame(only, Number(secs || 4), ({ D, seg, def, ref, index, rgba }) => {
  const file = path.join(outDir, `${def.id}-${String(index).padStart(2, '0')}.png`);
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${D.W}x${D.H}`, '-i', '-',
    '-vf', `scale=${D.W * 4}:${D.H * 4}:flags=neighbor`, '-frames:v', '1', file], { input: Buffer.from(rgba.buffer) });
  if (r.status !== 0) throw new Error(r.stderr.toString());
  console.log(`${file}  ${seg.code} ${ref}`);
});
