// Leviticus 3. The offering that is shared: the fat goes up to the LORD from the altar, and the rest is a meal for the
// one who brought it (7:15). Three beasts, each fetched from the country it thrives in, and the tabernacle as it stood on
// the plains by Jordan (Numbers 33:48-49): cattle from Bashan over the lake of Chinnereth, a lamb from the palm groves,
// a goat from the gorges. The door of the tent looks east, so its morning sun stands over the altar.
// Its own: water. A lake far below an oak, the red tent and its fire lying upside down in a still river by day and again by
// moonlight, a pool among palm trunks, a waterfall between stepped cliffs. Once we stand inside the dyed door and look
// out past the altar at the sunrise; and last a plain of tents, a hearth at every one, under the river of stars.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const { LINEN, BRONZE, DYED } = D.TABERNACLE;
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n === 1 ? 'bashan' : n <= 5 ? 'river' : n <= 7 ? 'palms' : n <= 11 ? 'door' : n === 12 ? 'gorge' : n <= 16 ? 'river' : 'tents');
  const SKIES = {
    bright: { cols: [0x2c74c4, 0x5ca0dc, 0x98cce8, 0xd0e8e8, 0xf8f0d0], amb: [1.05, 1.03, 0.94] },
    river: { cols: [0x2468b8, 0x4c98d4, 0x8cc8e4, 0xc8e8e4, 0xfcf0c8], amb: [1.06, 1.02, 0.94] },
    palms: { cols: [0x3c8850, 0x78b45c, 0xbcd870, 0xf4ec98, 0xfff8c8], amb: [1.02, 1.02, 0.84] },
    sunrise: { cols: [0x4c5cac, 0x9c80bc, 0xf09c94, 0xffc880, 0xfff0b0], amb: [1.04, 0.92, 0.82] },
    risen: { cols: [0x3c7cc8, 0x78b0dc, 0xc4d8dc, 0xfce0a8, 0xfff4c0], amb: [1.08, 1, 0.86] },
    gorge: { cols: [0x3480cc, 0x68acdc, 0xa8d4e4, 0xe4e8d0, 0xfce8b8], amb: [1.08, 1, 0.9] },
    coral: { cols: [0x3c3c8c, 0x8c589c, 0xe07888, 0xfca46c, 0xffdc8c], amb: [0.98, 0.8, 0.76] },
    dusk: { cols: [0x20246c, 0x58408c, 0xac5890, 0xec8070, 0xfcb870], amb: [0.82, 0.68, 0.8] },
    violet: { cols: [0x141a54, 0x342c78, 0x703c88, 0xb85880, 0xec9070], amb: [0.7, 0.6, 0.82] },
    moonlit: { cols: [0x0c1244, 0x1c2464, 0x3c3480, 0x744488, 0xb46080], amb: [0.5, 0.48, 0.76] },
    stars: { cols: [0x080c30, 0x101a50, 0x202c70, 0x3c4084, 0x745888], amb: [0.5, 0.54, 0.82] },
  };
  const skyOf = (n) => ({ 1: 'bright', 6: 'palms', 7: 'palms', 8: 'sunrise', 9: 'sunrise', 10: 'risen', 11: 'risen', 12: 'gorge', 13: 'coral', 14: 'dusk', 15: 'violet', 16: 'moonlit', 17: 'stars' }[n] || 'river');

  const GRASS = [0xc8dc88, 0x98c464, 0x68a048, 0x48803c, 0x305c34];
  const TURF = [['grass', 13, [0xe4f0a0, 0x9ccc60, 0x386c38]], ['stone', 2, [0xf0e4d0, 0xb4a89c, 0x706870]]];
  const flowers = (many, a, b) => ['grass', many, [a, b, 0x486c38]];
  const WATER = [0xa8dce0, 0x64b0c8, 0x3c84a8, 0x286088, 0x1c4470];
  const PRIEST = { cloth: [0xfffaf0, 0xe8e0d4, 0xb4acb0], turban: [0xfffaf0, 0xc8c0c4] };
  const RED_COW = [0xe8a468, 0xc87844, 0x9c5434, 0x6c3830, 0x40242c];
  const COATS = [RED_COW, [0xf8ecd4, 0xdcc8ac, 0xb09880, 0x7c685c, 0x4c4044], [0x847478, 0x5c5058, 0x423a46, 0x2c2834, 0x1c1a24], [0xf0c88c, 0xd09c5c, 0xa47444, 0x704c38, 0x44302c]];
  const WOOL = [0xfffcf0, 0xf0e4d0, 0xd0c0b0, 0x9c8c8c, 0x6c5c64], FACE = [0xa47c60, 0x7c5848, 0x5c4038, 0x402c2c, 0x2c2024];
  const GOAT = [0x8c7c80, 0x5c5058, 0x403842, 0x2c2632, 0x1c1822];

  // A skyline stretched to run from row `high` down to row `low`, so no peak is cut off by the top of its layer.
  function fitted(ridge, wide, high, low) {
    const rows = Array.from({ length: wide + 8 }, (_, i) => ridge(i - 4)), min = Math.min(...rows), span = Math.max(...rows) - min;
    return (x) => high + ((ridge(x) - min) / span) * (low - high);
  }
  const waterTone = (x, y, seed) => {
    const band = vnoise(x / 34, y / 2.2, seed) * 1.8 + vnoise(x / 11, y / 1.4, seed + 1) * 0.9;
    return WATER[clamp(Math.floor(0.6 + band + bayer(x, y) * 0.7), 0, 4)];
  };

  // ================================================================ the beasts, from the side, facing right
  // pose: 'stand' (step 0 to 2 for walking), 'graze' or 'down'; z: 1 beside people at scale 1, 2 beside people at scale 2.
  const SHAPES = {
    cow: {
      w: 50, h: 31, hoof: 30, legs: [[8, 4], [31, 4]], belly: 17,
      body: [[4, 9], [9, 7], [20, 8], [28, 6], [34, 5], [38, 9], [36, 16], [30, 20], [22, 19], [11, 19], [5, 15]],
      head: [[34, 5], [38, 4], [42, 6], [46, 12], [45, 15], [41, 14], [36, 13]],
      low: [[34, 7], [39, 11], [43, 20], [46, 26], [44, 29], [40, 27], [37, 20], [32, 15]],
    },
    sheep: {
      w: 38, h: 24, hoof: 23, legs: [[9, 3], [22, 3]], belly: 15,
      body: [[5, 8], [8, 5], [13, 6], [17, 4], [22, 5], [27, 7], [28, 13], [24, 17], [18, 16], [12, 18], [6, 15]],
      head: [[25, 4], [29, 3], [34, 8], [34, 11], [30, 11], [26, 10]],
      low: [[25, 9], [29, 11], [34, 19], [33, 22], [30, 21], [26, 15]],
    },
    goat: {
      w: 38, h: 29, hoof: 28, legs: [[8, 3], [22, 3]], belly: 17,
      body: [[4, 11], [9, 9], [18, 10], [24, 8], [28, 11], [27, 17], [22, 20], [15, 19], [8, 20], [4, 16]],
      head: [[24, 11], [26, 4], [30, 3], [35, 8], [34, 10], [30, 10], [28, 15]],
      low: [[24, 11], [28, 13], [34, 22], [33, 26], [30, 25], [26, 18]],
    },
  };
  function paintBeast(k, kind, cols, z, pose, step) {
    const S = SHAPES[kind], L = k.layer(S.w * z, S.h * z), down = pose === 'down', drop = down ? S.hoof - S.belly - 4 : 0;
    const at = (pts, dy) => pts.map(([x, y]) => [x * z, (y + dy) * z]);
    const skin = kind === 'sheep' ? FACE : cols, stride = step ? (step === 1 ? 3 : -2) : 0;
    const leg = ([x, thick], sway, base) => {
      D.piece(L, skin, at([[x, S.belly - 1], [x + thick, S.belly - 1], [x + thick - 1 + sway * 0.5, S.hoof - 5], [x + thick - 1 + sway, S.hoof], [x + sway, S.hoof], [x + sway * 0.4, S.hoof - 5]], 0), base);
    };
    if (!down) S.legs.forEach(([x, thick], i) => leg([x + 4, thick], i ? -stride : stride, 2));
    if (kind === 'cow') L.line(4 * z, (10 + drop) * z, 2 * z, (22 + drop / 3) * z, cols[3], z);
    if (kind === 'goat') D.piece(L, cols, at([[5, 11], [1, 6], [3, 6], [7, 10]], drop), 0);
    D.piece(L, cols, at(S.body, drop), 0);
    if (kind === 'sheep') {
      // the broad, fat tail of the Levant's sheep, and curls in the wool
      D.piece(L, cols, at([[3, 7], [8, 6], [9, 12], [8, 18], [4, 19], [1, 14]], down ? drop - 1 : 0), 1);
      for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (L.mask[y * L.w + x] && y < (S.belly + drop) * z && x < 28 * z && D.mod(x + (y >> 1) * 3, 5) === 0 && y % 2) L.put(x, y, cols[vnoise(x / 4, y / 4, 77) > 0.5 ? 0 : 2]);
    }
    if (!down) S.legs.forEach((l, i) => leg(l, i ? stride : -stride, 0));
    else D.piece(L, skin, at([[12, S.hoof - 2], [26, S.hoof - 2], [31, S.hoof - 1], [28, S.hoof], [14, S.hoof]], 0), 1);
    const low = pose === 'graze', dy = down ? drop + 5 : 0, head = at(low ? S.low : S.head, low ? 0 : Math.min(dy, S.hoof - (kind === 'cow' ? 16 : kind === 'goat' ? 16 : 12)));
    D.piece(L, skin, head, 0);
    const [hx, hy] = head[1], [ex, ey] = low ? head[2] : [head[2][0], head[2][1]];
    L.rect(ex - (low ? 2 : 2) * z, ey + (low ? 1 : 1) * z, z, down ? 1 : z, 0x140e14);
    if (kind === 'cow') {
      L.line(hx, hy, hx + 4 * z, hy - 3 * z, 0xf8ecd0, z);
      L.line(hx - z, hy + z, hx - 4 * z, hy + 2 * z, cols[3], z);
    } else if (kind === 'goat') {
      L.line(hx + z, hy, hx - 2 * z, hy - 3 * z, 0xd8c8a4, z);
      L.line(hx - 2 * z, hy - 3 * z, hx - 5 * z, hy - 2 * z, 0xb09c80, z);
      L.line(ex + 2 * z, ey + 4 * z, ex + z, ey + 6 * z, cols[2], z);
    } else L.line(hx, hy + 2 * z, hx - 2 * z, hy + 5 * z, FACE[2], z);
    return L;
  }
  function beasts(k, kind, cols, z) {
    const make = (pose, step) => { const R = paintBeast(k, kind, cols, z, pose, step); return { 1: R, '-1': D.flip(k, R) }; };
    return { stand: make('stand', 0), one: make('stand', 1), two: make('stand', 2), graze: make('graze', 0), down: make('down', 0) };
  }
  // Stands at (x, foot row); name: for the one the verse is about.
  function drawBeast(f, B, x, y, o) {
    const L = B[o.pose || 'stand'][o.dir || 1], show = o.show === undefined ? 1 : o.show;
    if (show <= 0.01) return;
    const x0 = Math.round(x - L.w / 2), y0 = y - L.h + 1;
    f.at(1).shadow(x, y, L.w * 0.36, L.h * 0.5);
    if (!o.name) { f.layer(L, 1, { x: x0, y: y0, reveal: show }); return; }
    const P = f.at(1, { reveal: show }).as(o.name);
    for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
      const q = j * L.w + i;
      if (L.mask[q]) P.put(x0 + i, y0 + j, [L.alb[q * 3], L.alb[q * 3 + 1], L.alb[q * 3 + 2]]);
    }
  }
  const gait = (t, walking) => (walking ? (Math.floor(t * 4) % 2 ? 'one' : 'two') : 'stand');

  // A bronze dish with the fat in it, and later the kidneys and the caul.
  function drawDish(P, x, y, half, red) {
    P.rect(x - half, y, half * 2 + 1, 1, BRONZE[0]);
    P.rect(x - half + 1, y + 1, half * 2 - 1, Math.max(1, half >> 2), BRONZE[2]);
    for (let d = -half + 1; d < half; d++) {
      const tall = Math.round(Math.sqrt(1 - (d / half) ** 2) * half * (0.22 + 0.4 * Math.abs(Math.sin(d * 4.4 / half + 0.8))));
      for (let j = 1; j <= tall; j++) P.put(x + d, y - j, red && D.mod(d, half) < half * 0.45 && j > tall - half * 0.4 - 1 ? (j === tall ? 0xc85450 : 0x8c3038) : j === tall ? 0xfff8e4 : 0xecd4b0);
    }
  }
  function drawEmbers(f, t, x, y, w, k) {
    const P = f.at(1), log = Math.max(2, Math.round(w * 0.05));
        for (let i = 0; i < 3; i++) {
      const half = w * (0.36 - i * 0.05);
      P.line(x - half, y - i * log, x + half, y - i * log - (i % 2), PAL.wood[3 - (i % 2)], log);
    }
    D.fire(P.as('fire'), t, x, y - log * 2, Math.round(w * 0.3), Math.round(w * (0.18 + 0.32 * k)), 1);
    for (let i = 0; i < 9; i++) P.glow(x + (h2(i, 71) - 0.5) * w * 0.6, y - h2(i, 72) * log * 2, 0xff9c40, 0.8 + Math.sin(t * 3 + i) * 0.3);
  }
  const bowl = (P, x, y, big) => {
    P.rect(x - big, y, big * 2 + 1, 1, BRONZE[0]);
    P.rect(x - big + 1, y + 1, big * 2 - 1, big > 2 ? 2 : 1, BRONZE[2]);
    P.rect(x - big + 1, y - 1, big * 2 - 1, 1, 0x9c2830);
  };
  // The blood on the sides of the altar, round about.
  function drawSprinkled(P, x, top, w, k) {
    if (k < 0.01) return;
    for (let i = 0; i < 22; i++) {
      const run = (1 + h2(i, 82) * w * 0.12) * clamp(k * 2 - h2(i, 83), 0, 1), px = Math.round(x - w * 0.43 + h2(i, 81) * w * 0.86);
      for (let j = 0; j < run; j++) P.put(px, top + Math.round(h2(i, 84) * w * 0.07) + j, j < 2 ? 0xb03034 : 0x7c2028);
    }
  }
  function drawWind(P, t, x0, x1, y0, y1, many, light, dark) {
    for (let i = 0; i < many; i++) {
      const x = Math.round(x0 + h2(i, 63) * (x1 - x0)), y = Math.round(y0 + h2(i, 64) * (y1 - y0)), gust = Math.sin(t * 1.5 - x / 44), tall = 2 + (y - 150) / 17;
      for (let j = 0; j < tall; j++) P.put(Math.round(x + gust * 2 * (j / tall) ** 2), y - j, gust > 0.4 ? light : dark);
    }
  }
  function drawGlints(P, t, x0, x1, y0, y1, many, colour, inside) {
    for (let i = 0; i < many; i++) {
      const y = Math.round(y0 + h2(i, 91) * (y1 - y0)), x = Math.round(x0 + D.mod(h2(i, 92) * (x1 - x0) + t * (2 + h2(i, 93) * 3), x1 - x0)), k = Math.sin(t * 1.4 + i * 2.3);
      if (k > 0.1 && (!inside || inside(x, y))) P.rect(x, y, Math.round(2 + k * 7), 1, colour);
    }
  }

  // Reflections only on the water itself, for a pool or a brook with grass round it.
  function reflectIn(f, x0, x1, y0, y1, axis, inside) {
    for (let y = y0; y < y1; y++) for (let x = x0, from = null; x <= x1; x++) {
      const wet = x < x1 && inside(x, y);
      if (wet && from === null) from = x;
      if (!wet && from !== null) { f.water(from, y, x, y + 1, axis, 1); from = null; }
    }
  }

  // ================================================================ Bashan, above the lake (3:1)
  const brow = (x) => 184 - 14 * Math.exp(-(((x - 60) / 120) ** 2)) + 10 * Math.sin(x / 97 + 1) + 3 * Math.sin(x / 23);
  function paintBashan(k) {
    const far = k.layer(560, 100), lake = k.layer(560, 80), land = k.layer(560, 270);
    D.paintRange(far, { ridge: fitted(D.ridge(33, 44, 62, 74, 0.6), 560, 6, 54), cols: [0xb8d0dc, 0x94b4d0, 0x7898c0, 0x6480ac], foot: 0xc8dcd0, grain: 24, light: 1, seed: 311 });
    for (let y = 0; y < 80; y++) for (let x = 0; x < 560; x++) lake.put(x, y, waterTone(x, y * 1.6, 312));
    // the far shore, green, and headlands running out from it
    for (let x = 0; x < 560; x++) {
      const deep = 8 + 4 * Math.max(0, Math.sin(x / 44)) + vnoise(x / 9, 0, 313) * 2;
      for (let y = 0; y < deep; y++) lake.put(x, y, y > deep - 1.5 ? 0xf0e0b0 : [0xa8cc90, 0x7cac74, 0x5c9068][Math.floor(vnoise(x / 6, y / 2, 314) * 2.9)]);
    }
    D.paintLand(land, { top: 0, line: brow, seed: 315, cols: GRASS, marks: [['grass', 14, [0xe4f0a0, 0x9ccc60, 0x386c38]], flowers(3, 0xf47460, 0xd83c3c), flowers(0.8, 0xfff8e8, 0xe8dcc0)] });
    // black basalt, breaking through the turf
    [[330, 208, 13], [348, 213, 8], [478, 232, 20], [448, 239, 10], [30, 246, 15], [236, 200, 7]].forEach(([x, y, r], i) => {
      const edge = Array.from({ length: 9 }, (_, j) => { const a = Math.PI + (j / 8) * Math.PI, q = r * (0.85 + h2(j, 316 + i) * 0.35); return [x + 40 + Math.cos(a) * q, y + Math.sin(a) * q * 0.8]; });
      D.piece(land, [0xa8a8b4, 0x7c7c90, 0x585870, 0x3c3c54, 0x2c2a40], [...edge, [x + 40 + r * 0.6, y + 3], [x + 40 - r * 0.7, y + 3]], 0);
    });
    return { far, lake, land };
  }
  function bashan(f, s, A, t, v) {
    f.camera(s.track('camB', 0, 3));
    D.shine(f, 404, 40, { r: 9, halo: 100 });
    D.drift(f, t, A.fair, 0.1, 1.8, { x: 60, y: 62 });
    f.layer(A.bashan.far, 0.3, { x: -40, y: 58 });
    f.layer(A.bashan.lake, 1, { x: -40, y: 136 });
    f.water(-40, 147, 520, 200, 144, 1);
    const P = f.at(1);
    drawGlints(P, t, -10, 490, 147, 184, 46, 0xdcf4f0);
    f.layer(A.bashan.land, 1, { x: -40 });
    drawWind(P, t, 0, 480, 196, 268, 130, 0xe8f0a8, 0x8cbc58);
    D.flock(f.at(0), t, 6, 104, 0x4c6888);
    [[286, 190, 1, 1], [312, 187, -1, 2], [386, 196, 1, 0], [424, 192, -1, 3], [452, 200, 1, 1], [386, 224, -1, 3], [330, 230, 1, 2]].forEach(([x, y, dir, c], i) => {
      const up = Math.sin(t * 0.35 + i * 2.4) > 0.6;
      drawBeast(f, A.cows[c], x + Math.sin(t * 0.12 + i) * 5, y, { dir, pose: up ? 'stand' : 'graze' });
    });
    D.place(f, A.bigOak, 84, 226);
    const cow = D.walk(s, A.mem, 'bcow', v < 0.4 ? 322 : 214, { pace: 26, max: 6 });
    drawBeast(f, A.cows[0], cow.x, 240, { dir: -1, pose: gait(t, cow.walking), name: 'cow' });
    const man = A.mem.bman;
    D.drawCast(f, s, A.mem, {
      bman: { ...HERDSMAN, x: v < 0.4 ? 290 : 176, y: 242, dir: cow.walking ? -1 : 1, hand: cow.walking ? null : [9, -17], look: 'ahead' },
      bboy: { person: 'isaac', x: 404, y: 238, dir: -1, hold: 'staff', cloth: [0x7cb8c4, 0x4c8c9c, 0x305c70] },
    }, { bman: 290, bboy: 404 }, { walk: () => ({ pace: 26, max: 6 }), wind: 0.4 });
    if (man !== undefined && cow.walking) P.line(man + 5, 226, cow.x - 20, 223, 0xe8d4a8);
  }

  // ================================================================ the tabernacle over the river (3:2-5, 13-16)
  const HERDSMAN = { person: 'boaz', cloth: [0xf0b850, 0xc88434, 0x8c5830] }, SHEPHERD = { person: 'jacob', cloth: [0x74b8d0, 0x4484ac, 0x2c587c] }, GOATMAN = { person: 'lot', cloth: [0xe87c5c, 0xb84c44, 0x7c3038] };
  const shore = (x) => 213 + 3 * Math.sin(x / 61) + 2 * Math.sin(x / 19 + 1), AXIS = 210, ALTAR = 292, ALTAR_TOP = 175;
  function paintRiver(k) {
    const far = k.layer(700, 100), hills = k.layer(700, 70), land = k.layer(700, 270), court = k.layer(700, 46), reeds = k.layer(700, 90);
    D.paintRange(far, { ridge: fitted(D.ridge(47, 30, 56, 84, 0.6), 420, 5, 50), cols: [0xe0b8c4, 0xb494bc, 0x8c78ac, 0x6c6098], foot: 0xe8d4cc, grain: 24, light: -1, seed: 321 });
    D.paintRange(hills, { ridge: D.ridge(23, 26, 16, 90, 0.3), cols: [0xb8d48c, 0x8cb470, 0x689460, 0x4c7854], foot: 0xc4d898, grain: 20, light: -1, seed: 322 });
    D.paintLand(land, {
      top: 0, line: 154, seed: 323, cols: GRASS, marks: [...TURF, flowers(4, 0xf89cb0, 0xd85c80), flowers(2, 0xffe878, 0xe8b840)],
      over: (x, y) => {
        const edge = shore(x - 60);
        if (y > edge + 4) return waterTone(x, y, 324);
        if (y > edge) return y > edge + 2.5 ? 0x5c4838 : [0xe8cc9c, 0xc8a478][(x + y) & 1];
        return D.trail(x, y, 199 + Math.sin(x / 40) * 2, 3.5 + 6 * Math.exp(-(((x - 372) / 62) ** 2)), [0xf0d8a8, 0xd0ac7c], 325);
      },
    });
    D.paintHangings(court, 50, 520, 44, 36, 26);
    // the near bank: rushes, with oleander in flower among them
    const blade = (x, base, tall, lean, cols) => { for (let j = 0; j < tall; j++) { const u = j / tall; reeds.put(x + lean * u * u, base - j, cols[u > 0.7 ? 0 : u > 0.3 ? 1 : 2]); if (u < 0.5) reeds.put(x + 1 + lean * u * u, base - j, cols[2]); } };
    for (let i = 0; i < 520; i++) {
      const x = h2(i, 326) * 700, bank = Math.min(1, Math.abs(((x - 60) - 270) / 250) ** 2.2);
      if (h2(i, 327) > bank * 1.3 + 0.12) continue;
      blade(x, 89, 9 + bank * 54 * (0.5 + h2(i, 328) * 0.6), (h2(i, 329) - 0.4) * 22, i % 3 ? [0xa8d070, 0x5c9850, 0x2c5c3c] : [0xd4e088, 0x7cac54, 0x386840]);
    }
    for (const cx of [38, 96, 556, 640]) for (let i = 0; i < 70; i++) {
      const a = h2(i, cx) * 6.3, r = Math.sqrt(h2(i, cx + 1)), x = cx + Math.cos(a) * r * 26, y = 62 + Math.sin(a) * r * 17, bloom = i % 3 === 0;
      if (bloom) { reeds.rect(x, y, 3, 2, 0xf890a8); reeds.rect(x, y - 1, 2, 1, 0xffd0d8); reeds.put(x + 1, y + 2, 0xc85078); }
      else for (let j = 0; j < 7; j++) reeds.put(x + j, y - Math.sin(j / 2) * 3, j < 4 ? 0x3c7848 : 0x78ac58);
    }
    return { far, hills, land, court, reeds };
  }
  function river(f, s, A, t, v, n) {
    const night = n >= 13, late = s.track('riverNight', n >= 16 ? 1 : n === 15 ? 0.35 : 0, 4), R = A.river;
    f.camera(s.track('camR', { 2: 50, 3: 66, 4: 58, 5: 30, 13: 110, 14: 118, 15: 104, 16: 84 }[n], 4));
    D.drawStars(f, t, A.stars, s.track('riverStars', { 14: 0.15, 15: 0.6, 16: 1 }[n] || 0, 4));
    if (night) {
      D.overcast(f);
      const moonY = s.track('moonY', { 13: 130, 14: 62, 15: 54, 16: 46 }[n], 5);
      D.moon(f, 408, moonY, 1, 11);
    } else D.shine(f, 420, 54, { r: 9, halo: 84 });
    if (!night) D.drift(f, t, A.fair, 0.1, 1.6, { x: 190, y: 58 });
    f.layer(R.far, 0.25, { x: -50, y: 76 });
    f.layer(R.hills, 0.5, { x: -50, y: 122 });
    [[424, 0], [470, 1], [16, 2], [548, 2], [596, 0]].forEach(([x, i]) => D.place(f, A.palmsFar[i], x, 162, { depth: 0.8, flat: true }));
    f.layer(R.land, 1, { x: -60 });
    f.water(-60, 212, 640, 270, AXIS, 1);
    const P = f.at(1);
    drawGlints(P, t, -10, 640, 219, 268, 50, night ? 0xb890c0 : 0xd0f0ec, (x, y) => y > shore(x) + 6);
    f.layer(R.court, 1, { x: -60, y: 138 });
    P.shadow(120, 192, 96, 40);
    f.layer(A.tent, 1, { x: 28, y: 193 - A.tent.h });
    D.drawCloud(P, t, 122, 126, 84, 30, late);
    if (late > 0.02) f.light(122, 118, 150, late * 0.7, 1);

    const day = n <= 5, beast = day ? A.cows[0] : A.goats, kind = day ? 'bullock' : 'goat', first = day ? 2 : 13, step = n - first;
    const down = s.track('downR' + kind, step > 0 || v > 4.4 ? 1 : 0, 1), gone = s.track('goneR' + kind, step >= 2 ? 1 : 0, 2);
    const red = s.track('redR' + kind, step > 0 || v > 5.6 ? 1 : 0, 2), burn = s.track('burnR' + kind, step === 3 && v > 1.4 ? 1.7 : 0.6, 1.6);
    const beastX = D.walk(s, A.mem, 'beastR' + kind, step === 0 && v < 0.15 ? 420 : 352, { pace: 38, max: 2.4 });

    P.shadow(ALTAR, 200, 20, 14);
    D.place(f, A.altarSmall, ALTAR, 200, { flat: true });
    drawSprinkled(P, ALTAR, 182, 38, red);
    drawEmbers(f, t, ALTAR, ALTAR_TOP + 2, 40, burn);
    f.light(ALTAR, 172, night ? 120 : 60, (night ? 0.42 : 0.25) * (0.7 + burn * 0.3) + Math.sin(t * 7) * 0.03, 1);
    A.smoke = { x: f.sx(ALTAR), y: 162, size: 3.4, k: 0.35 + burn * 0.4, lean: night ? 60 : -80, tint: night ? 0xe0a8b0 : 0xf0ece4 };

    // the fire again in the water, broken up by the ripples
    for (let y = 244; y < 268; y++) {
      const u = (y - 244) / 24, half = (9 + burn * 4) * (1 - u * 0.75), sway = Math.sin(y * 1.1 + t * 2.4) * (1 + u * 2.5);
      for (let d = -half; d <= half; d++) {
        const lit = (1 - Math.abs(d) / half) * (night ? 1.5 : 0.8) * (0.55 + burn * 0.35) - u * 0.3;
        if (lit > bayer(Math.round(ALTAR + d), y)) P.glow(ALTAR + d + sway, y, Math.abs(d) < half * 0.4 ? 0xf8c868 : 0xe08444, night ? 0.9 : 0.75);
      }
    }

    const owner = day ? HERDSMAN : GOATMAN, key = day ? 'm' : 'g', cast = {};
    const reach = day ? 31 : 22;
    const priest = (id, person, x, y, o) => { cast[key + id] = { person, ...PRIEST, x, y, ...o }; };
    const own = (x, o) => { cast[key + 'man'] = { ...owner, x, y: 206, ...o }; };
    if (step === 0) {
      own(v < 0.15 ? 420 - reach : 352 - reach, { dir: v > 2.2 ? 1 : -1, hand: v > 2.2 && v < 4.6 ? [9, day ? -18 : -16] : null, look: v > 2.2 ? 'down' : 'ahead' });
      priest('a', 'aaron', v > 5 ? 316 : 262, 203, { dir: v > 5 ? -1 : 1, hand: v > 5 ? [7, -14] : null });
      priest('b', 'eleazar', 268, v > 5 ? 207 : 200, { dir: 1, hand: v > 5 ? [7, -14] : null });
    } else if (step === 1) {
      own(352 - reach, { dir: 1, pose: 'kneel', look: 'down', hand: v > 1 ? [8, -8] : null });
      priest('a', 'aaron', 304, 206, { dir: 1, look: v > 2 ? 'down' : 'ahead' });
      priest('b', 'eleazar', 262, 201, { dir: 1, hand: v > 2 && v < 4 ? [7, -19] : null, hold: v < 4 ? 'wood' : null });
    } else if (step === 2) {
      own(v > 1.2 ? 336 : 352 - reach, { dir: v > 0.8 ? -1 : 1, hand: [8, -15], look: 'ahead' });
      priest('a', 'aaron', 318, 206, { dir: 1, hand: v > 2.4 ? [7, -15] : null });
      priest('b', 'eleazar', 262, 201, { dir: 1, look: Math.sin(t * 0.7) > 0 ? 'up' : 'ahead' });
    } else {
      own(344, { dir: -1, look: 'up', pose: night && v > 3 ? 'kneel' : 'stand' });
      priest('a', 'aaron', 318, 203, { dir: -1, hand: v > 0.8 && v < 4.4 ? [8, -21] : null, look: v > 3 ? 'up' : 'ahead' });
      priest('b', 'eleazar', 262, 201, { dir: 1, look: 'up' });
    }
    const starts = day ? { mman: 389, ma: 262, mb: 268 } : { gman: 398, ga: 262, gb: 268 };
    const drawIt = () => {
      drawBeast(f, beast, beastX.x, 207, { dir: -1, pose: gait(t, beastX.walking), name: kind, show: (1 - down) * (1 - gone) });
      drawBeast(f, beast, beastX.x, 207, { dir: -1, pose: 'down', name: kind, show: down * (1 - gone) });
    };
    drawIt();
    D.drawCast(f, s, A.mem, cast, starts, { walk: () => ({ pace: 30, max: 2.4 }), wind: 0.3 });
    const man = A.mem[key + 'man'], aaron = A.mem[key + 'a'];
    if (step === 0 && v > 5 && aaron !== undefined) { bowl(P, aaron - 8, 189, 2); bowl(P, A.mem[key + 'b'] + 8, 193, 2); }
    if (step === 1) { const fat = s.track('fatR' + kind, v > 1.4 ? 1 : 0, 1.5); if (fat > 0) drawDish(f.at(1, { reveal: fat }).as('dish'), 334, 211, 6, false); }
    if (step === 2 && man !== undefined) drawDish(P.as('dish'), man - 9, 190, 5, true);
    if (step === 3 && v < 1.8 && aaron !== undefined) drawDish(P.as('dish'), aaron - 10, 182, 5, true);
    if (night && man !== undefined) f.light(330, 196, 60, 0.3, 1);
    if (!night) D.flock(f.at(0), t, 5, 100, 0x5c7898);
    if (day) for (let i = 0; i < 3; i++) { // egrets over the water
      const x = D.mod(t * (9 + i) + i * 61, 700) - 80;
      D.bird(P, x, 224 + i * 5 + Math.sin(t + i) * 2, { frame: t * 3 + i, dir: 1, color: 0xfffcf4 });
    }
    f.layer(R.reeds, 1.25, { x: -40, y: 184 });
  }

  // ================================================================ among the palms (3:6-7)
  const pool = (x, y) => ((x - 262) / (74 + 6 * Math.sin(y / 3))) ** 2 + ((y - 209) / 12) ** 2 < 1;
  function paintTrunk(L, x, base, wide, lean, cols, seed) {
    for (let j = 0; j <= base; j++) {
      const u = j / base, half = wide * (0.5 - u * 0.1) + Math.max(0, 7 - j) * 0.7, cx = x + lean * u * u;
      const ring = D.mod(j + Math.round(vnoise(j / 9, 0, seed) * 3), Math.max(5, Math.round(wide * 0.5)));
      for (let d = -half; d <= half; d++) {
        const across = (d + half) / (half * 2), scar = Math.abs(across - 0.5) * 3;
        let tone = 0.2 + across * 2.8 + (vnoise((x + d) / 3, j / 4, seed + 1) - 0.5);
        if (Math.floor(ring + scar) === 1) tone += 1.6;
        if (Math.floor(ring + scar) === 2) tone -= 0.7;
        L.put(cx + d, base - j, cols[clamp(Math.floor(tone + bayer(x + d, j) * 0.7), 0, 4)]);
      }
    }
  }
  // One arching leaf: a rib, and leaflets off both sides of it that hang as it droops.
  function paintFrond(L, x, y, angle, long, cols) {
    const at = (u) => [x + Math.cos(angle) * u * long, y + Math.sin(angle) * u * long + u * u * long * 0.55];
    for (let i = 0; i < long; i++) {
      const u = i / long, [px, py] = at(u), [qx, qy] = at(u + 0.02), way = Math.atan2(qy - py, qx - px);
      const leaf = Math.sin(Math.min(1, u * 0.9 + 0.14) * Math.PI) ** 0.7 * long * 0.24;
      if (i % 2 === 0) for (const side of [-1, 1]) for (let j = 1; j < leaf; j++) {
        const a = way + side * 0.85;
        L.put(px + Math.cos(a) * j, py + Math.sin(a) * j + (j / leaf) ** 2 * leaf * 0.35, cols[j > leaf * 0.75 ? 0 : side < 0 ? 2 : 3]);
      }
      L.rect(px, py, long > 60 ? 2 : 1, long > 60 ? 2 : 1, cols[1]);
    }
  }
  function paintPalms(k) {
    const far = k.layer(640, 200), mid = k.layer(640, 230), land = k.layer(640, 270), near = k.layer(640, 270);
    const PALE = [0xe8e8a0, 0xd4d888, 0xbcc878, 0xa4b46c, 0x90a464], MID = [0xe8b87c, 0xc08c5c, 0x94684c, 0x6c4c40, 0x4c3838], NEAR = [0xd89c64, 0xa06c48, 0x70483c, 0x482f34, 0x2c2028];
    const crown = (L, x, y, long, cols, seed) => { for (let i = 0; i < 13; i++) paintFrond(L, x, y, -Math.PI * 1.12 + (i / 12) * Math.PI * 1.24, long * (0.85 + h2(i, seed) * 0.3), cols); };
    for (let i = 0; i < 17; i++) { const x = 8 + i * 38 + h2(i, 331) * 18, y = 18 + h2(i, 332) * 34; if (x > 440 && x < 520) continue; paintTrunk(far, x, 199, 5, (h2(i, 333) - 0.5) * 20, PALE, 334 + i); crown(far, x, y, 34, [0xdce890, 0xc4d47c, 0xacc46c, 0x98b464], i); }
    // bushes along the edge of the wood, pale with light
    for (let x = 0; x < 640; x++) {
      const tall = 13 + vnoise(x / 13, 0, 339) * 22 + vnoise(x / 4, 0, 340) * 5;
      if (x > 470 && x < 560) continue;
      for (let y = 0; y < tall; y++) far.put(x, 199 - y, [0xe4ec94, 0xc4d878, 0xa0c064, 0x88ac5c][clamp(Math.floor((y / tall < 0.8 ? 1 : 0) + vnoise(x / 6, y / 4, 341) * 2.4 + bayer(x, y) * 0.6), 0, 3)]);
    }
    [[64, 218, 11, 14, 62], [172, 206, 9, -12, 74], [352, 206, 9, 10, 70], [548, 214, 11, -10, 66]].forEach(([x, base, wide, lean, top], i) => {
      paintTrunk(mid, x, base, wide, lean, MID, 340 + i);
      for (let y = 0; y < top; y++) for (let d = -20; d <= 20; d++) if (mid.mask[y * 640 + Math.round(x + lean + d)]) mid.mask[y * 640 + Math.round(x + lean + d)] = 0;
      for (let j = 0; j < 40; j++) { const a = h2(j, 345 + i) * 6, r = h2(j, 346 + i); mid.rect(x + lean * 0.6 + Math.cos(a) * r * 10, top + 9 + Math.sin(a) * r * 7, 2, 2, j % 3 ? 0xb85c34 : 0xf0a850); }
      crown(mid, x + lean * 0.62, top, 58, [0xe0ec80, 0x9cbc54, 0x74a448, 0x48803c], 350 + i);
    });
    D.paintLand(land, {
      top: 0, line: (x) => 172 + Math.sin(x / 70) * 5, seed: 336,
      cols: (x, y) => (vnoise(x / 26, y / 5, 343) > 0.58 ? [0xf4f0a0, 0xd8e078, 0xb0cc58, 0x88b048, 0x688c3c] : [0xb0cc70, 0x7cac50, 0x548c44, 0x386c3c, 0x285034]),
      marks: [['grass', 13, [0xf0f4a0, 0x90c058, 0x2c5c38]], flowers(3, 0xffe470, 0xe8a838)],
      over: (x, y) => {
        if (pool(x - 40, y)) return waterTone(x, y, 338);
        if (pool(x - 40, y - 2) || pool((x - 40 - 262) * 0.96 + 262, y)) return (x + y) & 1 ? 0xe0c490 : 0xb8946c;
        return null;
      },
    });
    [[18, 262, 24, 20], [468, 260, 20, -14], [606, 264, 24, -10]].forEach(([x, base, wide, lean], i) => paintTrunk(near, x, base, wide, lean, NEAR, 360 + i));
    [[-10, -14, 0.1, 150], [-10, -10, 0.42, 130], [40, -26, 0.5, 120], [200, -40, 0.7, 84], [250, -34, 2.3, 96], [420, -30, 2.5, 110], [430, -26, 0.5, 120], [640, -16, 2.9, 150], [650, -10, 2.6, 130], [560, -30, 2.2, 90]].forEach(([x, y, a, long]) => paintFrond(near, x, y, a, long, [0x5c9048, 0x2c5438, 0x3c7040, 0x1e4034]));
    return { far, mid, land, near };
  }
  function palms(f, s, A, t, v, n) {
    f.camera(s.track('camP', n === 7 ? 92 : 14, 4));
    D.shine(f, n === 7 ? 368 : 446, 96, { r: 8, halo: 150 });
    f.layer(A.palms.far, 0.7, { x: -30, y: -8 });
    // the tabernacle, white and red, where the wood opens
    f.layer(A.courtFar, 0.94, { x: 418, y: 152 });
    f.layer(A.tentFar, 0.94, { x: 430, y: 176 - A.tentFar.h });
    D.drawCloud(f.at(0.94), t, 458, 158, 26, 10, 0);
    f.layer(A.palms.land, 1, { x: -40 });
    reflectIn(f, 180, 344, 197, 224, 196, pool);
    const P = f.at(1);
    f.layer(A.palms.mid, 1, { x: -40 });
    drawGlints(P, t, 190, 330, 200, 219, 16, 0xf4fcd0, (x, y) => pool(x, y) && pool(x + 9, y));
    drawWind(P, t, 0, 580, 232, 268, 80, 0xf0f4a0, 0x74a848);
    const lamb = D.walk(s, A.mem, 'plamb', n === 7 && v > 0.2 ? 440 : 326, { pace: 30, max: 4 });
    [[196, 222, 1, 0], [222, 228, 1, 1], [250, 230, -1, 2], [304, 227, -1, 3], [334, 212, -1, 4], [120, 214, 1, 5], [142, 236, -1, 6], [98, 244, 1, 7], [286, 246, 1, 8]].forEach(([x, y, dir, i]) => {
      const sip = i < 5 && Math.sin(t * 0.5 + i * 1.9) > -0.3, eat = i >= 5 && Math.sin(t * 0.4 + i * 2.7) > -0.2;
      drawBeast(f, A.sheep, x + (i >= 5 ? Math.sin(t * 0.2 + i * 2) * 4 : 0), y, { dir, pose: sip || eat ? 'graze' : 'stand' });
    });
    drawBeast(f, A.sheep, lamb.x, 238, { dir: 1, pose: gait(t, lamb.walking), name: 'lamb' });
    D.drawCast(f, s, A.mem, {
      pman: { ...SHEPHERD, x: n === 7 ? (v > 0.2 ? 474 : 356) : v > 0.6 ? 356 : 384, y: 240, dir: n === 7 ? 1 : -1, hand: n === 6 && v > 2 ? [8, -13] : null, look: n === 6 && v > 1.6 ? 'down' : 'ahead' },
      pgirl: { person: 'rachel', x: 160, y: 226, dir: 1, hold: 'staff', cloth: [0xf0a0a8, 0xcc6078, 0x8c3c5c], look: Math.sin(t * 0.4) > 0.5 ? 'down' : 'ahead' },
    }, { pman: 384, pgirl: 160 }, { walk: () => ({ pace: 30, max: 4 }), wind: 0.2 });
    f.layer(A.palms.near, 1.15, { x: -40 });
  }

  // ================================================================ out through the door of the tent (3:8-11)
  const FAR_GATE = [214, 290];
  function paintDoor(k) {
    const far = k.layer(560, 80), land = k.layer(560, 130), court = k.layer(560, 40), door = k.layer(560, 270);
    D.paintRange(far, { ridge: fitted(D.ridge(61, 26, 46, 80, 0.55), 560, 4, 46), cols: [0xf0b0a0, 0xb888a8, 0x84689c, 0x605088], foot: 0xf4d0a8, grain: 22, light: 1, seed: 371 });
    D.paintLand(land, {
      top: 150, line: 172, seed: 372, cols: [0xe8d898, 0xb8c46c, 0x88a450, 0x608444, 0x44643c], marks: [...TURF, flowers(2, 0xffe078, 0xe8a040)],
      over: (x, y) => D.trail(x, y, 212 + Math.sin(x / 33) * 4, 17, [0xf8dcA8, 0xdcac7c], 373),
    });
    D.paintHangings(court, 0, 560, 38, 30, 38, FAR_GATE);
    // Inside is dark: the dyed hanging drawn aside to left and right, and what is left of it above
    const dim = (c, x) => mixc(c, 0x1c1430, 0.5 - 0.3 * Math.max(0, 1 - Math.abs(Math.abs(x - 280) - 172) / 30));
    for (let x = 0; x < 560; x++) {
      const off = Math.abs(x - 280) / 280, swag = 44 + 34 * off ** 2 + 5 * Math.sin(Math.abs(x - 280) / 13);
      for (let y = 0; y < swag; y++) {
        const fold = Math.sin(x * 0.24 + Math.sin(y / 30 + x / 50) * 2) * 0.8 + (vnoise(x / 5, y / 26, 374) - 0.5), band = Math.floor((y + 24 * (1 - off * off)) / 17) % 3;
        door.put(x, y, y > swag - 3 ? 0xc88c44 : mixc(DYED[band][clamp(Math.floor(1.2 + fold + bayer(x, y) * 0.6), 0, 2)], 0x1c1430, 0.46));
      }
      const inner = 196 - 0; // half the width of the opening at the floor
      for (let y = 0; y < 256; y++) {
        const tie = Math.exp(-(((y - 168) / 34) ** 2)), edge = inner - 14 + 24 * tie - 22 * Math.exp(-(((y - 60) / 60) ** 2)), d = Math.abs(x - 280) - edge;
        if (d < 0) continue;
        const pinch = 1 + tie * 1.2, fold = Math.sin(d * 0.42 * pinch + Math.sin(y / 40)) * 0.9 + (vnoise(d / 4, y / 30, 375) - 0.5) * 0.7;
        const c = DYED[Math.floor((y + d * 0.25) / 26) % 3][clamp(Math.floor(1 + fold + bayer(x, y) * 0.6), 0, 2)];
        door.put(x, y, d < 1.5 ? 0xf0b464 : Math.abs(y - 168) < 3 && d < 46 ? BRONZE[clamp(Math.floor(d / 14), 0, 3)] : dim(c, x));
      }
    }
    for (const cx of [280 - 186, 280 + 178]) for (let y = 0; y < 252; y++) for (let i = 0; i < 9; i++) {
      const lit = cx < 280 ? 8 - i : i, socket = y > 243;
      door.put(cx + i, y, (socket ? BRONZE : [0xffe094, 0xe0a850, 0xb07838, 0x7c4c34, 0x4c3030])[clamp(Math.floor(lit * 0.42 + bayer(cx + i, y) * 0.8), 0, 4)]);
    }
    for (let y = 250; y < 270; y++) for (let x = 0; x < 560; x++) {
      const tone = 0.7 + Math.abs(x - 280) / 110 + (y - 250) / 14 + (vnoise(x / 10, y / 3, 376) - 0.5) * 1.4;
      door.put(x, y, y === 250 ? 0xe8b070 : [0xb08058, 0x805848, 0x583c40, 0x3a2838, 0x261c2c][clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, 4)]);
    }
    return { far, land, court, door };
  }
  function door(f, s, A, t, v, n) {
    f.camera(s.track('camD', { 8: 6, 9: 10, 10: 2, 11: -4 }[n], 4));
    D.shine(f, s.track('sunDx', 300 + (n - 8) * 7, 5), s.track('sunDy', { 8: 98, 9: 92, 10: 84, 11: 76 }[n], 5), { r: 10, halo: 130 });
    f.layer(A.door.far, 0.3, { x: -40, y: 98 });
    [[96, 1], [136, 0], [368, 2]].forEach(([x, i]) => D.place(f, A.palmsFar[i], x, 166, { depth: 0.8, flat: true }));
    f.layer(A.door.land, 1, { x: -40, y: 150 });
    f.layer(A.door.court, 1, { x: -40, y: 137 });
    const P = f.at(1), X = 206;
    const down = s.track('downL', n > 8 || v > 4.4 ? 1 : 0, 1), gone = s.track('goneL', n >= 10 ? 1 : 0, 2), red = s.track('redL', n > 8 || v > 5.6 ? 1 : 0, 2);
    const burn = s.track('burnL', n === 11 && v > 1.6 ? 1.5 : 0.6, 1.6), lamb = D.walk(s, A.mem, 'dlamb', n === 8 && v < 0.15 ? 372 : 316, { pace: 36, max: 2 });
    P.shadow(X, 217, 36, 26);
    D.place(f, A.altar, X, 216, { flat: true });
    drawSprinkled(P, X, 178, 70, red);
    drawEmbers(f, t, X, 170, 72, burn);
    f.light(X, 160, 110, 0.4 + burn * 0.2 + Math.sin(t * 6) * 0.03, 1);
    A.smoke = { x: f.sx(X), y: 146, size: 5, k: 0.35 + burn * 0.45, lean: 46, tint: 0xfce0b8 };
    drawBeast(f, A.bigSheep, lamb.x, 236, { dir: -1, pose: gait(t, lamb.walking), name: 'lamb', show: 1 - down });
    drawBeast(f, A.bigSheep, lamb.x, 236, { dir: -1, pose: 'down', name: 'lamb', show: down * (1 - gone) });
    const cast = {}, priest = (id, person, x, y, o) => { cast[id] = { person, ...PRIEST, scale: 2, x, y, ...o }; }, own = (x, o) => { cast.dman = { ...SHEPHERD, scale: 2, x, y: 230, ...o }; };
    if (n === 8) {
      own(v < 0.15 ? 392 : 354, { dir: -1, hand: v > 1.8 && v < 4.6 ? [10, -18] : null, look: v > 1.8 ? 'down' : 'ahead' });
      priest('da', 'aaron', v > 5 ? 258 : 270, 222, { dir: v > 5 ? -1 : 1, hand: v > 5 ? [7, -14] : null });
      priest('db', 'eleazar', 146, 224, { dir: 1, hand: v > 5 ? [7, -14] : null });
    } else if (n === 9) {
      own(354, { dir: -1, pose: 'kneel', look: 'down', hand: v > 1 ? [9, -8] : null });
      priest('da', 'aaron', 264, 222, { dir: 1, look: 'down' });
      priest('db', 'eleazar', 146, 224, { dir: 1, hold: v < 3.4 ? 'wood' : null, hand: v < 3.4 ? [8, -19] : null });
    } else if (n === 10) {
      own(v > 1 ? 308 : 354, { dir: -1, hand: [8, -15] });
      priest('da', 'aaron', 264, 222, { dir: 1, hand: v > 2.6 ? [7, -15] : null });
      priest('db', 'eleazar', 146, 224, { dir: 1 });
    } else {
      own(326, { dir: -1, look: 'up' });
      priest('da', 'aaron', 260, 222, { dir: -1, hand: v > 0.6 && v < 4.6 ? [8, -21] : null, look: v > 3 ? 'up' : 'ahead' });
      priest('db', 'eleazar', 146, 224, { dir: 1, look: 'up' });
    }
    D.drawCast(f, s, A.mem, cast, { dman: 392, da: 270, db: 146 }, { walk: () => ({ pace: 40, max: 2.4 }), wind: 0.3 });
    const { dman, da, db } = A.mem;
    if (n === 8 && v > 5 && da !== undefined) { bowl(P, da - 16, 193, 4); bowl(P, db + 16, 195, 4); }
    if (n === 9) { const fat = s.track('fatL', v > 1.4 ? 1 : 0, 1.5); if (fat > 0) drawDish(f.at(1, { reveal: fat }).as('dish'), 290, 240, 13, false); }
    if (n === 10 && dman !== undefined) drawDish(P.as('dish'), dman - 19, 199, 11, true);
    if (n === 11 && v < 2 && da !== undefined) drawDish(P.as('dish'), da - 20, 181, 11, true);
    D.flock(f.at(0), t, 4, 96, 0x6c5080);
    f.layer(A.door.door, 1.2, { x: -36 });
  }

  // ================================================================ the gorge (3:12)
  const LEDGES = [[-60, 36, -10], [36, 74, 40], [74, 108, 84], [108, 142, 126], [142, 166, 160], [322, 346, 162], [346, 380, 120], [380, 418, 74], [418, 456, 32], [456, 560, -10]];
  function paintGorge(k) {
    const back = k.layer(560, 200), sides = k.layer(560, 230), land = k.layer(560, 270);
    D.paintRange(back, { ridge: (x) => 52 + vnoise(x / 30, 0, 381) * 16 + 20 * Math.exp(-(((x - 284) / 26) ** 2)), cols: [0xf8d0b0, 0xe0a898, 0xb88494, 0x906c8c], strata: 23, grain: 26, light: -1, seed: 382 });
    const step = (x) => { const hit = LEDGES.find(([a, b]) => x >= a && x < b); return hit ? hit[2] : 300; };
    const rough = (x) => (vnoise(x / 9, 1, 383) - 0.5) * 7;
    const ridge = (x) => { let sum = 0; for (let d = -3; d <= 3; d++) sum += step(x - 40 + d * 1.5 + rough(x)); return sum / 7 + vnoise(x / 8, 0, 384) * 5; };
    D.paintRange(sides, { ridge, cols: [0xffc484, 0xe08c5c, 0xb0604c, 0x7c4048], strata: 15, grain: 15, light: -1, seed: 385 });
    // green on every ledge, hanging over its lip
    for (let x = 0; x < 560; x++) {
      const top = Math.round(ridge(x));
      if (top > 200 || Math.abs(ridge(x + 2) - ridge(x - 2)) > 7) continue;
      const hang = 2 + vnoise(x / 4, 0, 386) * 11 * (vnoise(x / 15, 0, 387) > 0.45 ? 1 : 0.3);
      for (let j = -2; j < hang; j++) sides.put(x, top + j, j < 0 ? 0xd4e880 : j < hang * 0.4 ? 0x8cc05c : j < hang * 0.8 ? 0x5c9448 : 0x386840);
    }
    D.paintLand(land, {
      top: 0, line: (x) => 186 + Math.sin(x / 50) * 3, seed: 388, cols: GRASS, marks: [['grass', 12, [0xe4f0a0, 0x9ccc60, 0x386c38]], ['stone', 1.2, [0xffe0bc, 0xd0a084, 0x8c6060]], flowers(4, 0xf8a4c0, 0xd05c90)],
      over: (x, y) => (inBrook(x - 40, y) ? waterTone(x, y, 389) : inBrook(x - 44, y - 2) || inBrook(x - 36, y - 1) ? ((x + y) & 1 ? 0xf0cca0 : 0xb88868) : null),
    });
    return { back, sides, land };
  }
  const inBrook = (x, y) => ((x - 244) / 52) ** 2 + ((y - 200) / 9) ** 2 < 1 || (y > 200 && Math.abs(x - (252 + (y - 200) * 1.5 + 12 * Math.sin((y - 200) / 14))) < 9 + (y - 200) * 0.32);
  function gorge(f, s, A, t, v) {
    f.camera(0);
    D.shine(f, 150, 34, { r: 8, halo: 90 });
    D.drift(f, t, A.fair, 0.1, 1.5, { x: 20, y: 18 });
    const P = f.at(1);
    f.layer(A.gorge.back, 1, { x: -40 });
    f.layer(A.gorge.sides, 1, { x: -40 });
    f.layer(A.gorge.land, 1, { x: -40 });
    // the fall: threads of white water, and the wet rock beside it
    for (let y = 80; y < 196; y++) {
      const u = (y - 80) / 116, half = 6 + u * 7;
      for (let d = -half - 3; d <= half + 3; d++) {
        const x = Math.round(244 + d), n = vnoise(d / 2.2 + 30, (y - t * 74) / 17, 391) + vnoise(d / 5 + 9, (y - t * 90) / 34, 392) * 0.6;
        if (Math.abs(d) > half) { if (bayer(x, y) < 0.5) P.put(x, y, 0x806078); continue; }
        P.put(x, y, n > 1 ? 0xffffff : n > 0.75 ? 0xdcf0f4 : n > 0.5 ? 0xa8d4e4 : 0x78acd0);
      }
    }
    for (let i = 0; i < 40; i++) { const x = 244 + (h2(i, 393) - 0.5) * 36, up = D.mod(t * 5 + h2(i, 394) * 9, 9); P.rect(x, 197 - up * (1 - Math.abs(x - 244) / 22), 2, 1, 0xf8fcfc); }
    reflectIn(f, 180, 480, 191, 270, 190, inBrook);
    drawGlints(P, t, 196, 380, 196, 268, 60, 0xe0f8f4, (x, y) => inBrook(x, y) && inBrook(x + 8, y));
    drawWind(P, t, 0, 200, 206, 268, 70, 0xe8f0a8, 0x8cbc58);
    [[54, 41, 1, 0], [92, 85, 1, 1], [126, 127, -1, 2], [364, 121, -1, 3], [400, 75, 1, 4], [436, 33, -1, 5]].forEach(([x, y, dir, i]) => {
      drawBeast(f, A.herd[i % 3], x + Math.sin(t * 0.2 + i * 2) * 2, y + 1, { dir, pose: Math.sin(t * 0.5 + i * 2.2) > 0 ? 'graze' : 'stand' });
    });
    D.place(f, A.acacia, 440, 214);
    D.place(f, A.broom, 58, 214); D.place(f, A.broom, 22, 232);
    [[100, 222, 1, 6], [60, 246, 1, 7], [352, 208, -1, 8], [424, 240, -1, 9]].forEach(([x, y, dir, i]) => drawBeast(f, A.herd[i % 3], x + Math.sin(t * 0.2 + i) * 4, y, { dir, pose: Math.sin(t * 0.4 + i * 2) > -0.2 ? 'graze' : 'stand' }));
    const goat = D.walk(s, A.mem, 'xgoat', v < 0.3 ? 140 : 216, { pace: 24, max: 4.5 });
    drawBeast(f, A.goats, goat.x, 236, { dir: 1, pose: gait(t, goat.walking), name: 'goat' });
    D.drawCast(f, s, A.mem, { xman: { ...GOATMAN, x: v < 0.3 ? 172 : 248, y: 238, dir: 1, hold: 'staff', look: 'ahead' } }, { xman: 172 }, { walk: () => ({ pace: 24, max: 4.5 }), wind: 0.4 });
    if (A.mem.xman !== undefined) P.line(goat.x + 14, 221, A.mem.xman - 4, 224, 0xf0dcb0);
    D.flock(f.at(0), t, 5, 60, 0x4c5c88);
  }

  // ================================================================ throughout all your dwellings (3:17)
  const HEARTHS = [[22, 178], [70, 172], [128, 180], [186, 174], [232, 181], [296, 175], [342, 182], [398, 173], [446, 180], [12, 198], [160, 196], [360, 200], [452, 204]];
  function paintTents(k) {
    const sky = k.layer(520, 170), far = k.layer(560, 70), land = k.layer(560, 270);
    // the river of stars, with its dark rift
    for (let x = 0; x < 520; x++) for (let y = 0; y < 128; y++) {
      const mid = 142 - x * 0.3 + Math.sin(x / 60) * 9, d = (y - mid) / 27, cloud = vnoise(x / 24, y / 11, 405) * 0.7 + vnoise(x / 7, y / 5, 401) * 0.45;
      const rift = Math.exp(-(((y - mid - 3 + Math.sin(x / 31) * 7) / 6) ** 2)) * 0.55;
      const k1 = (Math.exp(-d * d) * (0.35 + cloud) - rift) * Math.min(1, (128 - y) / 50);
      if (k1 > 0.2 + bayer(x, y) * 0.5) sky.glow(x, y, k1 > 0.86 ? 0x9c84c4 : k1 > 0.62 ? 0x7068b4 : k1 > 0.42 ? 0x4c509c : 0x343c84, 0.9);
      if (k1 > 0.3 && h2(x, y) > 0.965) sky.glow(x, y, 0xe8dcf0, 1);
    }
    D.paintRange(far, { ridge: fitted(D.ridge(71, 20, 46, 90, 0.55), 560, 4, 44), cols: [0x8c80b8, 0x685c9c, 0x4c4480, 0x383468], foot: 0x7868a0, grain: 24, light: 1, seed: 406 });
    D.paintLand(land, {
      top: 0, line: (x) => 160 + Math.sin(x / 90) * 3, seed: 407, cols: [0x9cb088, 0x74987c, 0x54806c, 0x3c645c, 0x2c484c], marks: [['grass', 12, [0xb0cc90, 0x68946c, 0x2c5048]], ['stone', 0.9, [0xd0c4c8, 0x988c9c, 0x605870]]],
      over: (x, y) => D.trail(x, y, 238 + Math.sin(x / 36) * 4, 4 + 13 * Math.exp(-(((x - 336) / 66) ** 2)), [0xd8b490, 0xb08c78], 408),
    });
    const goatHair = [0xa47c70, 0x745454, 0x503c44], sizes = [[26, 12, 1], [40, 18, 2], [56, 24, 2]];
    const small = sizes.map(([w, h, poles], i) => D.paintTent(k, { w, h, poles, cols: goatHair, stripe: i ? 0xb86c50 : null, open: [0.3, 0.7] }));
    const big = D.paintTent(k, { w: 148, h: 60, poles: 3, cols: [0xb08474, 0x7c5854, 0x543e48], stripe: 0xc87850, open: [0.3, 0.86] });
    // lamplight inside, wherever a tent stands open
    for (const L of [...small, big]) for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      const q = (y * L.w + x) * 3;
      if (!L.mask[q / 3] || L.alb[q] + L.alb[q + 1] + L.alb[q + 2] > 0.55) continue;
      const near = 1 - Math.min(1, Math.hypot((x - L.w * 0.54) / (L.w * 0.26), (y - L.h * 0.8) / (L.h * 0.5)));
      L.glow(x, y, [0x5c2c34, 0x8c4438, 0xc87040, 0xf0a854][clamp(Math.floor(near * 4 + bayer(x, y) * 0.8), 0, 3)], 0.9);
    }
    return { sky, far, land, small, big };
  }
  function tents(f, s, A, t, v) {
    const T = A.tents, P = f.at(1);
    f.camera(s.track('camT', 0, 3));
    D.overcast(f);
    f.layer(T.sky, 0, { x: -20, y: 0 });
    D.drawStars(f, t, A.stars, 1);
    f.layer(T.far, 0.3, { x: -30, y: 106 });
    f.layer(T.land, 1, { x: -40 });
    drawWind(P, t, 0, 480, 236, 268, 60, 0xb0cc90, 0x5c8868);
    HEARTHS.forEach(([x, y], i) => {
      const size = y < 178 ? 0 : y < 190 ? 1 : 2, L = T.small[size];
      D.place(f, L, x + 14 + size * 8, y - 2, { flat: true });
      D.fire(P, t + i * 7, x, y + 2, 1 + size, 5 + size * 2, 1);
      f.light(x + 4, y - 3, 22 + size * 10, 0.62 + Math.sin(t * 5 + i) * 0.08, 1);
      if (size === 2) for (const d of [-1, 1]) D.person(P, x + d * (6 + size * 3), y + 3 + size, { who: d < 0 ? 'japheth' : 'leah', dir: -d, pose: 'sit', figure: 'crowd' });
    });
    D.place(f, T.big, 108, 226);
    f.light(118, 208, 62, 0.75, 1);
    const FX = 296, FY = 236, given = v > 1.4;
    P.ellipse(FX, FY + 1, 13, 3, 0x584048);
    D.fire(P.as('fire'), t, FX, FY, 8, 22, 1);
    for (let i = 0; i < 7; i++) P.rect(FX - 14 + i * 4.4, FY + (i % 2) + 1, 4, 3, i % 2 ? 0xa88c8c : 0x786470);
    f.light(FX, FY - 8, 150, 1 + Math.sin(t * 6) * 0.05, 1);
    const sit = (person, x, y, dir, i, o) => ({ person, x, y, dir, pose: 'sit', look: Math.sin(t * 0.5 + i * 2.1) > 0.4 ? 'down' : 'ahead', ...o });
    D.drawCast(f, s, A.mem, {
      tfather: { ...HERDSMAN, x: 250, y: 236, dir: 1, hand: given ? [9, -14] : null, look: v > 4 ? 'up' : 'ahead' },
      tmother: sit('ruth', 268, 246, 1, 1, { cloth: [0x7cacdc, 0x4c78b0, 0x304c80] }),
      tgrand: sit('terah', 340, 240, -1, 2, { old: true }),
      tnana: sit('sarai', 356, 247, -1, 3, { cloth: [0xc890cc, 0x945c9c, 0x603c70] }),
      tgirl: sit('miriam', 326, 229, -1, 4, { cloth: [0xf49c8c, 0xcc6058, 0x8c3c44], hand: v > 3 ? [7, -11] : null }),
      tson: sit('isaac', 306, 252, -1, 5, { cloth: [0x90cc90, 0x5c9c68, 0x3c6c50] }),
    }, { tfather: 250, tmother: 268, tgrand: 340, tnana: 356, tgirl: 326, tson: 306 }, { wind: 0.2 });
    // the meal on its cloth; the fat stands apart on a stone, not eaten
    P.ellipse(284, 250, 12, 3, (x) => (x % 5 < 2 ? 0xe8d0a8 : 0xc86850));
    for (let i = 0; i < 3; i++) P.ellipse(278 + i * 6, 248 - (i % 2), 3, 1, i % 2 ? 0xa85c40 : 0xf0c484);
    if (given) P.rect(258, 220, 4, 2, 0xf0c484);
    P.rect(222, 235, 13, 5, 0x988c9c); P.rect(222, 235, 13, 1, 0xd0c4c8);
    drawDish(P.as('dish'), 228, 233, 5, false);
    A.smoke = { x: f.sx(FX), y: 212, size: 2.4, k: 0.4, lean: 50, tint: 0xd8a8a8 };
  }

  D.scene({
    id: 'peace-offering', textArea: 'top',
    verses: {
      '3:1': 'The heights of Bashan, above a blue lake. From the herd grazing round a great oak, a man leads out one red cow without a blemish.',
      '3:2': 'By the river, at the door of the tabernacle, he lays his hand on the head of his bullock. It goes down, and Aaron’s sons go round the altar with their bowls.',
      '3:3': 'He kneels beside it, and the fat is laid in a bronze dish, for the LORD.',
      '3:4': 'With the two kidneys and the caul added, he carries the dish to the priest.',
      '3:5': 'The priest lays it on the burning wood. The fire leaps, on the bank and in the water, and the smoke goes up over the river.',
      '3:6': 'Green light in a palm grove, where a flock drinks at a pool. The shepherd looks over a lamb without blemish.',
      '3:7': 'He walks out with it through the trees, toward the tabernacle in the open sun.',
      '3:8': 'Sunrise, seen from inside the door of the tent. He lays his hand on the lamb’s head; it lies down, and the priests go round the altar.',
      '3:9': 'He kneels and sets apart the fat and the whole broad tail.',
      '3:10': 'The kidneys and the caul go with them, and he brings the dish across the court.',
      '3:11': 'The priest gives it to the fire, the food of the offering, and the smoke goes up past the sun.',
      '3:12': 'A gorge with a waterfall, and goats on every ledge. A man leads one of them down along the brook.',
      '3:13': 'Sundown on the river. He lays his hand on the goat’s head before the tabernacle; it goes down, and the bowls are carried round the altar.',
      '3:14': 'The moon comes up. He kneels and lays the fat in the dish.',
      '3:15': 'The first stars. He holds out all of it, the kidneys and the caul with the fat, and the priest reaches to take it.',
      '3:16': 'All the fat is the LORD’s. The altar blazes, and burns again in the dark water, and the cloud over the tent fills with fire.',
      '3:17': 'Tents to the edge of the plain, a hearth at every one. A family shares its meal, and the fat stands apart on a stone, not eaten.',
    },
    setup(k) {
      const fair = k.layer(900, 70);
      D.paintCloud(fair, 'cumulus', 301, [0xffffff, 0xf4f4f0, 0xd4e0ec, 0xb0c4dc], 0.4);
      const courtFar = k.layer(90, 26);
      D.paintHangings(courtFar, 0, 86, 25, 9, 9);
      const goats = beasts(k, 'goat', GOAT, 1);
      const herd = [goats, beasts(k, 'goat', RED_COW, 1), beasts(k, 'goat', COATS[1], 1)];
      return {
        mem: {}, goats, herd, fair, courtFar, stars: D.makeStars(130, 520, 150),
        bashan: paintBashan(k), river: paintRiver(k), palms: paintPalms(k), door: paintDoor(k), gorge: paintGorge(k), tents: paintTents(k),
        cows: COATS.map((c) => beasts(k, 'cow', c, 1)), sheep: beasts(k, 'sheep', WOOL, 1), bigSheep: beasts(k, 'sheep', WOOL, 2),
        bigOak: D.paintPlant(k, 'oak', 302, 1.6, [0xd4e480, 0xa0c45c, 0x70a048, 0x48783c, 0x2c5434]),
        palmsFar: [1, 0.8, 1.15].map((size, i) => D.paintPlant(k, 'date', 303 + i, size, [0xb8d470, 0x84b054, 0x5c8c48, 0x3c6c40])),
        acacia: D.paintPlant(k, 'acacia', 306, 1), broom: D.paintPlant(k, 'broom', 307, 1),
        tent: D.paintTabernacle(k, 0.62), tentFar: D.paintTabernacle(k, 0.19), altar: D.paintAltar(k, 72), altarSmall: D.paintAltar(k, 38),
      };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      A.smoke = null;
      D.daylight(f, s, SKIES, skyOf(n), { door: 172, tents: 166, palms: 180 }[where] || 156, 3);
      f.haze = 0.08; f.wash = 0.45;
      ({ bashan, river, palms, door, gorge, tents })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, where = placeOf(num(s.cur)), S = A.smoke;
      if (S) D.rise(f, t, S.x, S.y, S.size, S.k, S.lean, S.tint);
      if (where === 'palms') {
        [[330, 0.7], [420, 0.85], [240, 0.55]].forEach(([x, k], i) => D.shaft(f, t, x - f.camX * 0.7, 214 + i * 8, k + Math.sin(t * 0.5 + i) * 0.05, { spread: 24, lean: 60, color: 0xfff4b0 }));
      } else if (where === 'gorge') D.haze(f, t, 182, 204, 0xf0fcfc, 0.22, 5);
      else if (where === 'river') D.haze(f, t, 146, 162, num(s.cur) > 5 ? 0xe090a0 : 0xf4f4dc, 0.16, 4);
    },
  });
})(globalThis.Diorama);
