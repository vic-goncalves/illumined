// Clicks through a scene as a reader would and reports what stills can't show: verses where nothing moves, and people who
// jump from one place to another between two frames.   node tools/motion.js SCENE [seconds on each verse, default 4]
const { loadScenes, loadOutline } = require('./load');

const [id, secs = 4] = process.argv.slice(2), D = loadScenes(), B = loadOutline(), { W, H } = D, FPS = 20;
const STILL = 60, JUMP = 9; // pixels that change in half a second once a verse has settled; pixels moved between two frames by someone who was standing still or walking (a run builds up to it)
const seg = B.books.flatMap((b) => B.segments(b.code)).find((s) => s.scene === id);
if (!seg) throw new Error(`no story in data/outline.js uses scene "${id}"`);
const refs = B.refs(seg), def = D.scenes.find((d) => d.id === id), stage = new D.Stage(), rgba = new Uint8ClampedArray(W * H * 4);

const { drawCast } = D;
let now = {}, before = {}, pace = {}, found = 0;
D.drawCast = (...args) => { const at = drawCast(...args); for (const [key, p] of Object.entries(at || {})) now[key] = p; return at; };
const say = (line) => { found++; console.log(line); };

refs.forEach((ref, i) => {
  stage.show(def, refs, i, i * secs);
  let old = null, most = 0;
  for (let k = 0; k < secs * FPS; k++) {
    now = {};
    stage.render(i * secs + k / FPS, rgba);
    for (const [key, p] of Object.entries(now)) { const q = before[key], step = q ? Math.hypot(p.x - q.x, p.y - q.y) : 0, was = pace[key] || 0; pace[key] = step; if (step > JUMP && was < JUMP / 3) say(`${ref}  ${key} jumps from ${Math.round(q.x)},${Math.round(q.y)} to ${Math.round(p.x)},${Math.round(p.y)}`); }
    before = now;
    if (k < (secs / 2) * FPS || k % (FPS / 2)) continue;
    if (old) { let n = 0; for (let o = 0; o < rgba.length; o += 4) if (Math.abs(rgba[o] - old[o]) + Math.abs(rgba[o + 1] - old[o + 1]) + Math.abs(rgba[o + 2] - old[o + 2]) > 24) n++; most = Math.max(most, n); }
    old = rgba.slice();
  }
  if (most < STILL && !(def.quiet || []).includes(ref)) say(`${ref}  nothing moves (${most} pixels in half a second)`);
});
console.log(found ? `${found} to look at` : 'everything moves, and nobody jumps');
