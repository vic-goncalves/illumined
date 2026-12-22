// Draws the app's icon, the sun rising out of an open Bible, on a 32 x 32 grid.
// node tools/icon.js: writes icon.svg (rounded, for the browser tab) and icon.png (square, for home screens).
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const N = 32, SCALE = 16;
const grid = Array.from({ length: N }, () => Array(N).fill(null));
const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < N && y < N) grid[y][x] = c; };

// dawn, in the app's own colours: bands of brown to gold, each dithered into the next
const SKY = ['#43220f', '#5e3420', '#7a4a30', '#94623f', '#b27f56', '#cf9f6c', '#e8c48d'];
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  const t = Math.min(y / 3.4, SKY.length - 1), i = Math.floor(t), mix = t - i;
  put(x, y, SKY[Math.min(SKY.length - 1, i + (mix > ((x + y) % 2 ? 0.35 : 0.75) ? 1 : 0))]);
}
for (const [x, y] of [[4, 4], [9, 2], [27, 3], [23, 6], [3, 9], [29, 9]]) put(x, y, '#f4e6c8');

// the sun and its rays, mirrored about the book's fold
const both = (x, y, c) => { put(16 + x, y, c); put(15 - x, y, c); };
for (const [x, y] of [[0, 4], [0, 5], [0, 6], [5, 6], [5, 7], [4, 8], [9, 10], [8, 11], [11, 15], [10, 15]]) both(x, y, '#f6d9a0');
for (let y = 9; y < 23; y++) for (let x = 0; x < 8; x++) {
  const d = Math.hypot(x + 0.5, y - 15.5);
  if (d < 7) both(x, y, d < 5 ? '#fff3cf' : '#e9b64a');
}

// the ground, then the book: cover, pages, lines of text, ribbon
for (let y = 23; y < N; y++) for (let x = 0; x < N; x++) put(x, y, y === 23 && x % 2 ? '#5e3420' : '#2a1509');
const TOP = [19, 18, 17, 17, 17, 17, 17, 18, 18, 18, 19, 19];
for (let x = 0; x < 13; x++) for (let y = (TOP[x] || 19) + 1; y <= (TOP[x] || 19) + 10; y++) both(x, y, y > (TOP[x] || 19) + 9 ? '#6d4028' : '#9a6240');
TOP.forEach((top, x) => {
  for (let y = top; y < top + 9; y++) both(x, y, y === top + 8 ? '#d9c7a6' : x === 0 ? '#d9c7a6' : '#fffdf8');
  if (x > 1 && x < 11) for (const line of [2, 4, 6]) if (line < 6 || x < 8) both(x, top + line, '#c4a27c');
});
for (let y = 19; y < 30; y++) put(16, y, '#a33a2e');
put(17, 30, '#a33a2e'); put(15, 30, '#a33a2e');

// how far in each of the first and last rows starts, for rounded corners
const INSET = [6, 4, 3, 2, 1, 1];
const inset = (y) => INSET[Math.min(y, N - 1 - y)] || 0;
function svg() {
  const rects = [];
  for (let y = 0; y < N; y++) for (let x = inset(y), end; x < N - inset(y); x = end) {
    for (end = x + 1; end < N - inset(y) && grid[y][end] === grid[y][x]; end++);
    rects.push(`<path fill="${grid[y][x]}" d="M${x} ${y}h${end - x}v1h-${end - x}z"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges">${rects.join('')}</svg>\n`;
}

function png() {
  const size = N * SCALE, raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) raw.write(grid[Math.floor(y / SCALE)][Math.floor(x / SCALE)].slice(1), y * (size * 3 + 1) + 1 + x * 3, 'hex');
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(zlib.crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0); head.writeUInt32BE(size, 4); head[8] = 8; head[9] = 2; // 8 bits a channel, RGB
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const root = path.join(__dirname, '..');
fs.writeFileSync(path.join(root, 'icon.svg'), svg());
fs.writeFileSync(path.join(root, 'icon.png'), png());
