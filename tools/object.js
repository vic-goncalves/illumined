// Shows one modelled thing alone, three times its size, on plain grey, to judge it before it goes into a scene.
//   node tools/object.js OUT.png sculptShip ['{"cutaway":true}'] [layer: back or front]
const { spawnSync } = require('child_process');
const { loadScenes } = require('./load');

const [out, name, options, which] = process.argv.slice(2), D = loadScenes(), K = 3;
let W, H, px;
const k = { layer(w, h) { W = w; H = h; const L = { px: new Int32Array(w * h).fill(-1), put(x, y, c) { if (Array.isArray(c)) c = c.reduce((s, v) => s * 256 + Math.round(Math.min(1, v) * 255), 0); L.px[y * w + x] = c; } }; return L; } };
const begun = performance.now(), made = D[name](k, JSON.parse(options || '{}'));
px = (which ? made[which] : made.back || made).px;
console.log(`${name}: ${Math.round(performance.now() - begun)}ms to model`);
const buf = Buffer.alloc(W * K * H * K * 3);
for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) { const c = px[Math.floor(y / K) * W + Math.floor(x / K)], v = c < 0 ? 0x8c9098 : c; buf.writeUIntBE(v, (y * W * K + x) * 3, 3); }
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W * K}x${H * K}`, '-i', '-', '-frames:v', '1', out], { input: buf });
if (r.status !== 0) throw new Error(r.stderr.toString());
