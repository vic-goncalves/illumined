// How the phone's square picture frames a scene: every verse whole, with the square it would show marked on it.
//   node tools/square.js OUT_DIR [sceneId ...]      Without ids, every scene. Writes OUT_DIR/ID.png
// Also prints each verse whose own line names someone in the picture who is left out of the square all the while.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const { loadScenes, loadOutline } = require('./load');
const [out, ...ids] = process.argv.slice(2);
if (!out) throw new Error('usage: node tools/square.js OUT_DIR [sceneId ...]');
fs.mkdirSync(out, { recursive: true });
const B = loadOutline(), D = loadScenes(), { W, H } = D, px = new Uint8ClampedArray(W * H * 4), COLS = 5, w = W / 2, h = H / 2;
for (const seg of B.books.flatMap((b) => B.segments(b.code)).filter((s) => s.scene && (!ids.length || ids.includes(s.scene)))) {
  const def = D.scenes.find((d) => d.id === seg.scene), refs = B.refs(seg), stage = new D.Stage(), cam = new D.Camera(stage), rows = Math.ceil(refs.length / COLS);
  const sheet = Buffer.alloc(w * COLS * h * rows * 4);
  refs.forEach((ref, i) => {
    let t = i * 6 + 1, x = 0;
    stage.show(def, refs, i, t);
    const missed = new Map();
    for (let dt = 0.1; dt < 4.1; dt += 0.2) {
      stage.render(t + dt, px); x = cam.follow(H);
      if (dt > 3) for (const s of cam.subjects()) if (s.named > 2.4 && !s.minor && s.w > 60) { const k = `${Math.round(s.x / 20)}`; missed.set(k, (missed.get(k) ?? true) && (s.x < x + 6 || s.x > x + H - 6) && s); }
    }
    const lost = [...missed.values()].filter(Boolean);
    if (lost.length) console.log(`${def.id} ${ref}: square ${Math.round(x)}-${Math.round(x + H)}, out of it at ${lost.map((s) => Math.round(s.x)).join(', ')}`);
    x = Math.round(x);
    for (let y = 0; y < h; y++) for (let c = 0; c < w; c++) {
      const p = (y * 2 * W + c * 2) * 4, o = ((Math.floor(i / COLS) * h + y) * w * COLS + (i % COLS) * w + c) * 4, inside = c * 2 >= x && c * 2 < x + H, k = inside ? 1 : 0.35;
      for (let q = 0; q < 3; q++) sheet[o + q] = px[p + q] * k;
      sheet[o + 3] = 255;
    }
  });
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w * COLS}x${h * rows}`, '-i', '-', '-frames:v', '1', path.join(out, `${def.id}.png`)], { input: sheet });
  if (r.status) throw new Error(r.stderr.toString());
}
