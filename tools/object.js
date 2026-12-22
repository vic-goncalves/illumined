// Shows one thing from js/diorama/objects.js alone, three times its size, on plain grey, to judge it before it goes into a scene.
//   node tools/object.js OUT.png paintShip [argument, as JSON] [layer: back, front or open]
const { spawnSync } = require('child_process');
const { loadScenes } = require('./load');

const [out, name, argument, which] = process.argv.slice(2), D = loadScenes(), K = 3;
const k = { layer: (w, h) => new D.Layer(w, h) };
const made = D[name](k, argument ? JSON.parse(argument) : undefined), shown = made.back ? (which ? [made[which]] : [made.back, made.front]) : [made], W = shown[0].w, H = shown[0].h, px = new Int32Array(W * H).fill(0x8c9098);
for (const L of shown) for (let q = 0; q < W * H; q++) if (L.mask[q]) px[q] = [0, 1, 2].reduce((v, i) => v * 256 + Math.round(Math.min(1, L.alb[q * 3 + i]) * 255), 0);
const buf = Buffer.alloc(W * K * H * K * 3);
for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) { const c = px[Math.floor(y / K) * W + Math.floor(x / K)], at = (y * W * K + x) * 3; buf.writeUIntBE(c, at, 3); }
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W * K}x${H * K}`, '-i', '-', '-frames:v', '1', out], { input: buf });
if (r.status !== 0) throw new Error(r.stderr.toString());
