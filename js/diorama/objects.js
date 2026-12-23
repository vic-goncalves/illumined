// Big things that more than one scene needs, painted by hand the way the ark, the boat of Mark 4 and the tower of Babel are:
// seen from the side, in fine single pixels, from four or five colours of one material. Every tone is built from the same
// parts: where the light falls on the form, a little grain, and the seams of whatever it is made of.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp } = D;
  const WOOD = [0xc89c70, 0xa47850, 0x80583c, 0x5e4030, 0x402c26];
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, cols.length - 1)];
  const mod = (v, n) => ((v % n) + n) % n;

  // A curve through points, as y for a given x; and a closed outline drawn smoothly through points, as a test for a pixel.
  const through = (pts) => (x) => {
    let i = 0;
    while (i < pts.length - 2 && x > pts[i + 1][0]) i++;
    const slope = (j) => { const a = pts[Math.max(0, j - 1)], b = pts[Math.min(pts.length - 1, j + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); };
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], w = x1 - x0, u = clamp((x - x0) / w, 0, 1);
    return y0 * (1 + 2 * u) * (1 - u) ** 2 + slope(i) * w * u * (1 - u) ** 2 + y1 * u * u * (3 - 2 * u) + slope(i + 1) * w * u * u * (u - 1);
  };
  const outline = (pts) => {
    const n = pts.length, edge = [];
    pts.forEach((b, i) => {
      const a = pts[(i + n - 1) % n], c = pts[(i + 1) % n], d = pts[(i + 2) % n];
      for (let j = 0; j < 6; j++) {
        const u = j / 6;
        edge.push([0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u ** 3)));
      }
    });
    const xs = edge.map((p) => p[0]), ys = edge.map((p) => p[1]);
    const inside = (x, y) => { let hit = false; for (let i = 0, j = edge.length - 1; i < edge.length; j = i++) { const [xi, yi] = edge[i], [xj, yj] = edge[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit; } return hit; };
    return { inside, x0: Math.floor(Math.min(...xs)), x1: Math.ceil(Math.max(...xs)), y0: Math.floor(Math.min(...ys)), y1: Math.ceil(Math.max(...ys)) };
  };
  // One carved or modelled piece: lit along its upper left edge, dark along its lower right. tone(x, y, u, v) adds marks to it
  // (u and v run 0 to 1 across and down the piece), or returns a colour above 99.
  const piece = (L, cols, pts, base = 0, tone = () => 0) => {
    const o = outline(pts), W = o.x1 - o.x0, H = o.y1 - o.y0;
    for (let y = o.y0; y <= o.y1; y++) for (let x = o.x0; x <= o.x1; x++) {
      if (!o.inside(x, y)) continue;
      const u = (x - o.x0) / W, v = (y - o.y0) / H, mark = tone(x, y, u, v);
      if (mark > 99) { L.put(x, y, mark); continue; }
      const lit = !o.inside(x - 1, y - 1), dark = !o.inside(x + 1, y + 1);
      const t = base + 0.7 + u * 0.7 + v * 1.1 + (vnoise(x / 9, y / 6, 77) - 0.5) * 0.9 + mark;
      L.put(x, y, lit ? cols[clamp(base, 0, 4)] : dark ? cols[clamp(base + 3, 0, 4)] : pick(cols, t, x, y));
    }
  };

  D.piece = piece; // for a scene's own beasts and carved things

  // The same layer turned about [cx, cy], mirrored, or stamped onto another.
  const redraw = (k, L, from) => { const M = k.layer(L.w, L.h); for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const [u, v] = from(x, y); if (u < 0 || v < 0 || u >= L.w || v >= L.h) continue; const q = v * L.w + u; if (L.mask[q]) M.put(x, y, [L.alb[q * 3], L.alb[q * 3 + 1], L.alb[q * 3 + 2]]); } return M; };
  D.heel = (k, L, angle, cx, cy) => { const c = Math.cos(angle), s = Math.sin(angle); return redraw(k, L, (x, y) => [Math.round(cx + (x - cx) * c + (y - cy) * s), Math.round(cy - (x - cx) * s + (y - cy) * c)]); };
  D.flip = (k, L) => redraw(k, L, (x, y) => [L.w - 1 - x, y]);
  D.stamp = (onto, L, ox, oy) => { for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const q = y * L.w + x; if (L.mask[q]) onto.put(x + ox, y + oy, [L.alb[q * 3], L.alb[q * 3 + 1], L.alb[q * 3 + 2]]); } };

  // ---------------------------------------------------------------- a seagoing merchant ship, 330 long, bow to the right
  // Three layers of the same size: `back` (far rail, mast, sail), `front` (the near side, over people's shins), and `open` (in place
  // of `front`, the near side taken off to show the hold). People at scale 2 stand on row SHIP.deck, and SHIP.hold below.
  D.SHIP = { w: 400, h: 226, middle: 200, deck: 167, hold: 201 };
  D.paintShip = function (k) {
    const { w, h, middle: M, deck, hold } = D.SHIP, HALF = 152, back = k.layer(w, h), front = k.layer(w, h), open = k.layer(w, h);
    const rail = (d) => 157 - 27 * Math.abs(d / HALF) ** 2.6 - (d < 0 ? 7 * (d / HALF) ** 2 : 0), keel = (d) => 213 - 48 * Math.abs(d / HALF) ** 3.6;
    const plank = (d, y) => {
      const top = rail(d), u = (y - top) / (keel(d) - top), strake = Math.floor(u * 8), seam = u * 8 - strake;
      if (y - top < 3) return y - top < 1 ? 0xe0bc8c : 0xb48a60;
      if (strake === 2 && seam > 0.14) return seam < 0.4 ? 0xc89c70 : 0x9c7048; // the wale, a heavier plank that girds her
      let tone = 0.6 + u * 2.6 + (vnoise(d / 14 + strake * 9, strake, 5) - 0.5) * 1.2;
      if (seam < 0.17) tone += 1.1;
      if (mod(d + strake * 41, 67) === 0) tone += 1.2;
      return pick(WOOD, tone, d + 200, y);
    };
    for (let d = -HALF + 5; d <= HALF - 5; d++) for (let y = Math.round(rail(d)) - 5; y < Math.max(rail(d) + 12, Math.abs(d) < 128 ? deck : 0); y++) back.put(M + d, y, y < rail(d) - 3 ? 0xa88460 : (d + 200) % 19 < 2 ? 0x5e4030 : 0x3a2a26);
    for (let d = -128; d <= 128; d++) for (let y = deck - 1; y < deck + 5; y++) back.put(M + d, y, y < deck ? 0xb48a60 : (d + 200) % 23 === 0 ? WOOD[3] : WOOD[2]);
    // the mast, its yard, and the sail rolled up under it
    for (let y = 26; y < deck; y++) for (let i = 0; i < 6; i++) back.put(M - 3 + i, y, i === 0 ? 0xb08a64 : i < 3 ? 0x93704f : i < 5 ? 0x73553e : 0x4e3a2e);
    for (let d = -84; d <= 84; d++) {
      const y = 40 + Math.round((d / 84) ** 2 * 3), tied = mod(d, 21) < 2, deep = tied ? 5 : 6 + Math.round(Math.sin((mod(d, 21) / 21) * Math.PI) * 3);
      for (let j = 0; j < 3; j++) back.put(M + d, y + j, j ? 0x5a4436 : 0x93704f);
      if (Math.abs(d) < 80) for (let j = 0; j < deep; j++) { const fold = Math.sin(d * 0.5 + j * 1.3); back.put(M + d, y + 3 + j, tied ? 0x6a4e3c : j === deep - 1 ? 0x927050 : fold > 0.5 ? 0xd4b48c : fold < -0.6 ? 0xa07c58 : 0xbc986c); }
    }
    for (const [x0, y0, d] of [[M, 28, -132], [M, 28, 132], [M - 82, 43, -112], [M + 82, 43, 112]]) back.line(x0, y0, M + d, rail(d) - 2, 0x7a6450, 1);
    for (let d = -HALF; d <= HALF; d++) for (let y = Math.round(rail(d)); y <= keel(d); y++) {
      const c = plank(d, y); front.put(M + d, y, c);
      const cut = Math.abs(d) < 114 && y > deck + 4 && y < keel(d) - 5 && y < hold + 1;
      if (y < deck && Math.abs(d) < 122) continue; // no rail in the way of the deck
      if (!cut) { open.put(M + d, y, y === deck || (y > hold && y < hold + 2 && Math.abs(d) < 114) ? 0xb48a60 : c); continue; }
      const rib = mod(d, 28), dim = 0.6 + (y - deck) / 26 + Math.abs(d) / 90;
      open.put(M + d, y, rib < 3 ? (rib ? WOOD[2] : WOOD[1]) : y < deck + 7 ? 0x241a1c : pick([0x6a4c3a, 0x523a30, 0x3e2c28, 0x2c2022], dim + (mod(y, 6) === 0 ? 0.9 : 0), d + 200, y));
    }
    for (const d of [-96, -82, -68, 62, 76, 90]) D.paintJar(open, M + d, hold, 17);
    // stem and stern: the planks run up into them, and the stern curls over
    const post = (pts) => (L) => pts.forEach(([x, y, r]) => { for (let i = -r; i <= r; i++) L.put(x + i, y, i <= -r + 1 ? 0xc89c70 : i < r * 0.4 ? 0xa47850 : i < r ? 0x80583c : 0x5e4030); });
    const bow = [], stern = [];
    for (let i = 0; i <= 60; i++) { const u = i / 60; bow.push([M + 147 + 10 * Math.sin(u * 2.2), Math.round(158 - i), Math.round(5 - u * 2)]); stern.push([M - 147 - 13 * Math.sin(u * 2.6), Math.round(156 - i), Math.round(6 - u * 2)]); }
    for (let a = 0; a <= 3.4; a += 0.04) { const cx = M - 142, cy = 96, r = 12; for (let q = -3; q <= 3; q++) for (const L of [front, open]) L.put(cx - Math.cos(a) * (r + q), cy - Math.sin(a) * (r + q), q > 1 ? 0xc89c70 : q > -2 ? 0xa47850 : 0x5e4030); }
    for (const L of [front, open]) { post(bow)(L); post(stern)(L); }
    // the steering oar, over the near side
    for (const L of [front, open]) { for (let i = 0; i < 74; i++) for (let j = 0; j < 3; j++) L.put(M - 112 - i * 0.42 + j, 130 + i, j ? 0x80583c : 0xc89c70); for (let i = 0; i < 20; i++) for (let j = -4; j < 5; j++) L.put(M - 142 - i * 0.42 + j, 202 + i, j < -2 ? 0xc89c70 : j < 2 ? 0xa47850 : 0x5e4030); }
    return { back, front, open };
  };

  // A clay jar with a narrow neck, standing at x on row y.
  D.paintJar = function (L, x, y, tall) {
    for (let j = 0; j < tall; j++) {
      const u = j / tall, half = u < 0.12 ? tall * 0.17 : u < 0.24 ? tall * 0.11 : tall * (0.13 + 0.19 * Math.sin(clamp((u - 0.2) / 0.8, 0, 1) * 2.75));
      for (let d = -Math.round(half); d <= Math.round(half); d++) L.put(x + d, y - tall + j, u > 0.42 && u < 0.5 ? PAL.terra[3] : pick([PAL.terra[0], PAL.terra[1], PAL.terra[2], PAL.terra[3]], 0.9 + (d / half) * 1.5 + u * 0.6, x + d, j));
    }
  };

  // ---------------------------------------------------------------- the great whale, 390 long, facing left; gape 0 shut to 1 open
  // The whale of Creation, near to. Its jaw is hinged under the eye, at x 122.
  D.paintWhale = function (k, gape) {
    const L = k.layer(400, 220), HINGE = 122, B = [0x9cb4cc, 0x6c88ac, 0x48648c, 0x30486c], INK = 0x22344f;
    const top = through([[4, 80], [18, 62], [60, 42], [125, 30], [195, 33], [275, 58], [356, 88]]), lip = through([[4, 84], [40, 94], [84, 100], [HINGE, 98]]), low = through([[4, 94], [16, 108], [46, 126], [96, 141], [176, 140], [262, 116], [356, 100]]);
    const open = (x, p) => gape * Math.max(0, 1 - x / HINGE) ** p, up = (x) => -18 * open(x, 1), down = (x) => 78 * open(x, 0.9);
    const back = (x, y, v) => pick(B, v * 3.4 + (vnoise(x / 9, y / 4, 3) - 0.5) * 1.1, x, y);
    const belly = (x, y, row) => (mod(Math.round(row), 5) === 0 ? 0xa8b4c4 : bayer(x, y) < 0.12 ? 0xc4ccd4 : 0xd8dce0);
    const FIN = [B[1], B[1], B[2], B[3], INK];
    piece(L, FIN, [[338, 88], [356, 82], [372, 62], [394, 48], [390, 68], [374, 88], [358, 98]], 0); // the flukes
    piece(L, FIN, [[338, 100], [356, 96], [376, 106], [396, 126], [380, 124], [362, 114]], 1);
    for (let i = 0; i < 36; i++) { const x = 234 + i, rise = 19 * Math.sin(Math.min(1, i / 27) * 1.57) * (i > 27 ? 1 - (i - 27) / 9 : 1); for (let y = top(x) - rise; y < top(x) + 3; y++) L.put(x, y, i < 6 || y < top(x) - rise + 1 ? B[1] : B[2]); } // the back fin
    for (let x = 4; x < HINGE; x++) { // inside the mouth: the far lip, the dark, and the tongue
      const y0 = lip(x) + up(x), y1 = lip(x) + down(x);
      for (let y = Math.round(y0); y <= y1; y++) { const v = (y - y0) / Math.max(1, y1 - y0), deep = x - 22 - 34 * Math.sin(v * Math.PI) ** 0.7; if (deep < 0) continue; L.put(x, y, deep < 3 ? B[3] : v > 0.74 ? pick([0xb86c74, 0x8c4a58, 0x5c2e40], deep / 34, x, y) : pick([0x5c2e40, 0x3a1c2c, 0x20101c], deep / 14, x, y)); }
    }
    for (let x = 4; x < 356; x++) {
      const jaw = x < HINGE, y0 = top(x) + up(x), y1 = jaw ? lip(x) + up(x) : low(x), full = low(x) - top(x), white = jaw ? 2 : 0.62 + 0.38 * clamp((x - 210) / 70, 0, 1);
      for (let y = Math.round(y0); y <= y1; y++) { const v = (y - y0) / full; L.put(x, y, y - y0 < 1 ? B[0] : v > white ? belly(x, y, low(x) - y) : back(x, y, v / 0.7)); }
      if (!jaw) continue;
      const start = 6 + 10 * gape;
      if (gape) for (let j = 0; j < 10 * Math.sin(((x - 4) / (HINGE - 4)) * Math.PI) ** 0.5; j++) if (x % 3) L.put(x, lip(x) + up(x) + j, j < 7 ? 0xd8ccb0 : 0xa8987c); // baleen
      L.put(x, lip(x) + up(x), INK);
      if (x < start) continue;
      const a = lip(x) + down(x), b = low(x) + 74 * open(x, 1.05), round = Math.min(1, Math.sqrt((x - start) / 11)), mid = (a + b) / 2;
      for (let y = Math.round(mid - (mid - a) * round); y <= mid + (b - mid) * round; y++) L.put(x, y, y < a + 3 ? B[1] : belly(x, y, b - y));
    }
    piece(L, FIN, [[152, 118], [168, 112], [186, 122], [206, 144], [226, 174], [204, 168], [180, 148], [160, 132]], 0); // the near flipper
    for (let a = 0.2; a < 3; a += 0.08) L.put(136 - Math.cos(a) * 7, 86 - Math.sin(a) * 5, B[3]);
    L.rect(134, 84, 5, 4, 0x10182a); L.rect(135, 84, 1, 1, 0xf0f4f8);
    return L;
  };

  // ---------------------------------------------------------------- a winged bull with a man's head, carved against a wall, facing left
  D.paintBull = function (k) {
    const L = k.layer(200, 190), S = [0xf0e0c0, 0xd8c09c, 0xb89c7c, 0x907460, 0x64504a], far = 1;
    const leg = (dx, base) => piece(L, S, [[50 + dx, 122], [72 + dx, 122], [70 + dx, 142], [65 + dx, 158], [68 + dx, 176], [48 + dx, 176], [52 + dx, 158], [51 + dx, 142]], base, (x, y) => (y > 169 ? 1.4 : y === 168 ? 2 : 0));
    const hind = (dx, base) => piece(L, S, [[136 + dx, 108], [166 + dx, 104], [170 + dx, 126], [160 + dx, 142], [163 + dx, 158], [166 + dx, 176], [146 + dx, 176], [149 + dx, 158], [144 + dx, 140]], base, (x, y) => (y > 169 ? 1.4 : y === 168 ? 2 : 0));
    leg(20, far); hind(-24, far);
    piece(L, S, [[168, 94], [176, 100], [177, 126], [175, 148], [169, 152], [170, 126], [169, 106]], 1, (x, y) => (y > 138 && y % 3 === 0 ? 1 : 0));
    piece(L, S, [[50, 96], [84, 88], [120, 90], [150, 86], [168, 94], [172, 114], [160, 130], [130, 132], [100, 136], [68, 136], [48, 124]], 0, (x, y, u, v) => (v > 0.7 && y % 4 === 0 ? 0.8 : 0));
    leg(0, 0); hind(0, 0);
    piece(L, S, [[38, 58], [62, 56], [76, 84], [78, 118], [62, 134], [46, 126], [38, 100]], 0);
    // the wing: three rows of feathers, each longer than the one below it
    piece(L, S, [[60, 104], [58, 84], [72, 62], [98, 42], [136, 26], [184, 14], [176, 34], [160, 54], [138, 74], [108, 92], [82, 106]], 0, (x, y) => {
      const along = (x - 60) * 0.86 - (y - 100) * 0.5, across = (x - 60) * 0.5 + (y - 100) * 0.86 + along * along * 0.0022;
      if (along < 34) return mod(across + (mod(Math.floor(along / 6), 2) ? 3 : 0), 6) < 1.2 || mod(along, 6) < 1 ? 1.5 : 0;
      return mod(across, 6) < 1.1 ? 1.7 : mod(along + Math.floor(across / 6) * 9, 46) < 1.2 ? 1.2 : -0.3;
    });
    const curls = (x, y) => (mod(y, 6) < 1 ? 1.8 : mod(x + (mod(Math.floor(y / 6), 2) ? 2 : 0), 5) < 1 ? 1.2 : 0);
    piece(L, S, [[56, 36], [70, 40], [76, 58], [68, 74], [54, 66]], 1, curls);
    piece(L, S, [[34, 36], [50, 30], [64, 36], [64, 54], [54, 64], [38, 62], [33, 55], [27, 51], [32, 44]], 0);
    piece(L, S, [[32, 57], [46, 58], [60, 54], [58, 78], [50, 104], [36, 104], [31, 80]], 1, curls);
    L.rect(33, 55, 9, 1, S[4]); L.rect(37, 42, 8, 2, S[4]); L.rect(38, 46, 5, 3, 0x3c3034); L.rect(38, 46, 2, 1, S[0]);
    piece(L, S, [[34, 34], [33, 8], [48, 6], [66, 8], [66, 34], [50, 36]], 0, (x, y) => (y < 12 ? (x % 4 < 2 ? 1.6 : -0.5) : y < 14 || y > 30 ? 1.8 : 0));
    for (const y of [18, 25]) { L.line(66, y + 5, 46, y + 4, S[0], 2); L.line(46, y + 4, 36, y - 2, S[0], 2); L.line(66, y + 7, 46, y + 6, S[3], 1); } // horns laid round the crown
    for (let y = 177; y < 190; y++) for (let x = 26; x < 186; x++) L.put(x, y, y < 179 ? S[0] : pick(S, 1.2 + (y - 179) / 9 + vnoise(x / 8, y / 4, 78), x, y));
    return L;
  };

  // ---------------------------------------------------------------- a temple tower and a city wall, to stand behind and before a D.paintTown
  // cols: [light, mid, dark, darkest]; x is the tower's middle, base the row of its foot. Brick, buttressed, like Babel's.
  D.paintZiggurat = function (L, x, base, o) {
    const { w, h, cols: B } = o, S = [B[2], B[3], D.mixc(B[3], 0x1c1418, 0.3)], BLUE = [0x8cb8c8, 0x5c8ca4, 0x40687c, 0x2c4c60];
    const tiers = [[1, 0.4], [0.72, 0.26], [0.46, 0.18], [0.2, 0.16]], bay = Math.max(9, Math.round(w / 11)), first = Math.round(h * tiers[0][1]);
    let foot = base;
    tiers.forEach(([wide, tall], n) => {
      const high = Math.round(h * tall), full = Math.round(w * wide), left = x - Math.round(full / 2), front = Math.round(full * 0.8), P = n === 3 ? BLUE : B;
      for (let y = 0; y < high; y++) for (let i = 0; i < full; i++) {
        const d = high - 1 - y, inset = Math.round((y / high) * 3), course = i + (Math.floor(d / 3) % 2) * 3;
        if (i < inset || i > full - inset - 1) continue;
        const grain = vnoise((left + i) / 7, d / 3, n), brick = d % 3 === 2 || course % 6 === 5 ? 0.6 : 0, eave = d > 1 && d < 5 ? 0.6 : 0, butt = i % bay;
        if (i < front) L.put(left + i, foot - y, d === 0 ? 0xfce4bc : pick(P, 0.35 + grain * 1.1 + (butt > bay * 0.68 ? 1 : butt === 0 ? -0.6 : 0) + brick + eave, i, d));
        else L.put(left + i, foot - y, d === 0 ? P[2] : pick(n === 3 ? BLUE.slice(2) : S, 0.2 + grain * 1.3 + (d % 3 === 2 ? 0.7 : 0), i, d));
      }
      if (n === 3) for (let y = 0; y < high * 0.6; y++) for (let i = -2; i < 2; i++) L.put(x + i - full * 0.1, foot - y, 0x2a1a1c);
      foot -= high;
    });
    const cx = x - Math.round(w * 0.1);
    for (let y = 0; y < first + Math.round(h * 0.26); y++) { const half = Math.round(w * 0.035 + (1 - y / h) * w * 0.02); for (let d = -half - 1; d <= half + 1; d++) L.put(cx + d, base - y, Math.abs(d) > half ? 0xfce0b4 : y % 3 === 0 ? B[3] : y % 3 === 1 ? B[0] : B[1]); }
  };
  D.paintCityWall = function (L, x0, x1, base, o) {
    const { h, gap = 40, cols: B } = o;
    for (let x = x0; x < x1; x++) {
      const at = mod(x - x0, gap), tower = at < 14, high = h + (tower ? 5 : 0) + (at % 4 < 2 ? 2 : 0);
      for (let y = 0; y < high; y++) L.put(x, base - y, high - y < 2 ? 0xfce4bc : pick(B, 0.5 + vnoise(x / 7, y / 3, 81) * 1.2 + (tower ? (at > 10 ? 1.6 : 0) : at < 18 ? 1.8 : 0.5) + (y % 3 === 0 ? 0.5 : 0), x, y));
    }
    if (o.door) for (let y = 0; y < h - 1; y++) for (let d = -5; d < 5; d++) L.put(o.door + d, base - y, y > h - 4 ? 0x5c8ca4 : 0x2a1a1c);
  };

  // ---------------------------------------------------------------- a king's throne on three steps, facing left, for people at scale 3 or 4
  D.paintThrone = function (k, robe) {
    const L = k.layer(190, 150), G = [0xfce49c, 0xe4b454, 0xb47c38, 0x7c5030], ST = [0xf0dcc0, 0xd4bca0, 0xb09884, 0x84706c], RED = [0xb85c5c, 0x94404c, 0x6c2c40], CLOTH = [0x9c74bc, 0x74509c, 0x543878, 0x3a2656];
    for (let n = 0; n < 3; n++) for (let y = 0; y < 9; y++) for (let x = 8 + n * 16; x < 184 - n * 10; x++) L.put(x, 148 - n * 9 - y, y > 6 ? ST[0] : y === 6 ? ST[2] : pick(ST, 1 + vnoise(x / 9, n * 5 + y / 4, 83) * 0.9 + ((x + n * 23) % 44 === 0 ? 1.4 : 0) + (x > 166 - n * 10 ? 1 : 0), x, y));
    const bar = (x, y, w, h, vertical = h > w) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = vertical ? i / w : j / h; L.put(x + i, y + j, u < 0.25 ? G[0] : u < 0.6 ? G[1] : u < 0.85 ? G[2] : G[3]); } };
    const post = (x, y0, y1) => { bar(x, y0, 7, y1 - y0); for (let y = y0 + 6; y < y1 - 4; y += 11) L.rect(x - 1, y, 9, 3, (px, py) => (py === y ? G[0] : G[2])); L.rect(x - 2, y1 - 5, 11, 5, (px, py) => (py < y1 - 3 ? G[1] : G[3])); };
    post(134, 26, 121); L.ellipse(137, 22, 6, 6, (px, py) => (px + py < 158 ? G[0] : G[2])); // the back, seen edge on
    for (let y = 34; y < 84; y++) for (let x = 128; x < 134; x++) L.put(x, y, pick(RED, (y % 12 < 1 ? 1.4 : 0.2) + (x - 128) / 7, x, y));
    post(72, 60, 121); post(122, 84, 121);
    bar(66, 58, 72, 6, false); L.ellipse(66, 61, 6, 6, (px, py) => (px + py < 126 ? G[0] : G[2])); // the arm
    bar(70, 88, 64, 7, false); L.ellipse(102, 85, 29, 6, (px, py) => pick(RED, (py - 80) / 5, px, py));
    for (let y = 95; y < 116; y++) for (let x = 80; x < 122; x++) if (mod(x, 7) < 2) L.put(x, y, G[2 + (mod(x, 7) ? 1 : 0)]);
    if (robe) piece(L, CLOTH, [[64, 62], [82, 55], [112, 70], [126, 78], [128, 88], [116, 92], [100, 94], [97, 112], [90, 123], [74, 124], [56, 122], [60, 98]], 0, (x, y, u, v) => (v > 0.92 ? (y % 3 ? 0xe4b454 : 0xfce49c) : Math.sin(x * 0.75 - y * 0.1) > 0.55 ? 1.3 : Math.sin(x * 0.75 - y * 0.1) < -0.75 ? -0.7 : 0));
    return L;
  };

  // ---------------------------------------------------------------- a rough shelter of poles and dry branches, 104 wide, 70 high, for people at scale 2
  // They sit between `back` (the far poles) and `front` (the near poles and the thatch).
  D.paintBooth = function (k) {
    const back = k.layer(124, 80), front = k.layer(124, 80), STRAW = [0xe2c690, 0xc8a670, 0xa07c50, 0x735840, 0x4e3c30];
    const pole = (L, x, y0, y1, dim) => {
      for (let y = y0; y < y1; y++) for (let d = -1; d <= 1; d++) L.put(x + Math.round(Math.sin(y / 13 + x)) + d, y, PAL.wood[clamp(dim + d + 1 + (vnoise(d, y / 5, x) > 0.72 ? 1 : 0), 0, 4)]);
    };
    pole(back, 26, 14, 72, 2); pole(back, 98, 14, 71, 2); pole(front, 14, 11, 77, 0); pole(front, 108, 12, 76, 0);
    for (let x = 8; x < 116; x++) for (let j = 0; j < 3; j++) front.put(x, 17 + j + Math.round(Math.sin(x / 24)), PAL.wood[j + 1]);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 76; i++) { // handfuls of branch laid one over another
      const x = 4 + h2(i, row + 91) * 114, y = 6 + row * 4 + h2(i, row + 94) * 3 + ((x - 62) / 62) ** 2 * 3, long = 6 + h2(i, row + 97) * 5, lean = (h2(i, row + 100) - 0.5) * 9, own = Math.floor(h2(i, row + 103) * 3);
      for (let q = 0; q < long; q++) front.put(x + (lean * q) / long, y + q, STRAW[clamp(own + (q > long - 3 ? 1 : 0) + (row === 2 ? 1 : 0), 0, 4)]);
    }
    return { back, front };
  };
})(globalThis.Diorama);

// The tabernacle and its court (Exodus 26-27, 40), for the scenes that stand in the camp.
(function (D) {
  'use strict';
  const { PAL, vnoise, bayer, clamp, mixc } = D;

  const LINEN = [0xfffcf2, 0xf2ece0, 0xd6d4dc, 0xaab0c8];
  const BRONZE = [0xffd08a, 0xd8944e, 0xa8663a, 0x784430, 0x4c2c2a];
  const SKIN_RED = [0xe07858, 0xbc4c40, 0x943638, 0x6c2832, 0x48202c];
  const DYED = [[0x5c84d8, 0x3a58ac, 0x263a78], [0xa06ac0, 0x744494, 0x4c2c68], [0xe85c50, 0xb83840, 0x7e2434]]; // blue, purple, scarlet
  // The linen hangings of the court on their pillars, silver above and brass below. gate: [from, to] of the dyed hanging.
  D.paintHangings = function (L, x0, x1, base, h, step, gate) {
    for (let x = x0; x < x1; x++) {
      const along = D.mod(x - x0, step) / step, top = Math.round(base - h + Math.sin(along * Math.PI) * h * 0.07);
      const dyed = gate && x >= gate[0] && x < gate[1];
      for (let y = top; y <= base - 1; y++) {
        const u = (y - top) / h, fold = Math.sin(x * 0.9 + Math.sin(x / 7) * 2) * 0.5 + (vnoise(x / 3, u * 2, 901) - 0.5);
        if (dyed) L.put(x, y, DYED[Math.floor(u * 6) % 3][clamp(Math.floor(0.8 + fold + bayer(x, y) * 0.8), 0, 2)]);
        else L.put(x, y, LINEN[clamp(Math.floor(0.5 + fold * 1.1 + u * 0.9 + bayer(x, y) * 0.8), 0, 3)]);
      }
    }
    const thick = h > 40 ? 3 : 2;
    for (let x = x0; x <= x1; x += step) {
      for (let y = base - h - 2; y <= base; y++) for (let i = 0; i < thick; i++) {
        L.put(x + i, y, y < base - h + 2 ? (i ? 0xb8c0cc : 0xf4f8fc) : y > base - 3 ? BRONZE[1 + i] : i ? PAL.wood[2] : PAL.wood[0]);
      }
    }
  };

  // The altar of brass-covered wood (Exodus 27:1-8): w wide, a horn at each corner, a grate half way up its side.
  D.paintAltar = function (k, w) {
    const h = Math.round(w * 0.58), horn = Math.round(w * 0.12), L = k.layer(w + 4, h + horn), base = h + horn - 1, mid = horn + Math.round(h * 0.46), big = w > 60;
    for (let y = horn; y <= base; y++) for (let x = 2; x < w + 2; x++) {
      const u = (x - 2) / w, v = (y - horn) / h;
      let tone = 0.9 + u * 1.3 + v * 0.9 + (vnoise(x / 6, y / 5, 903) - 0.5) * 1.1;
      const edge = Math.min(x - 2, w + 1 - x);
      if (y - horn < (big ? 4 : 2) || edge < (big ? 4 : 2)) tone = 0.3 + u * 1.2;
      else if (y - horn === (big ? 4 : 2)) tone = 3.6;
      if (y > mid) {
        const g = big ? 5 : 4, cross = D.mod(x + y, g) === 0 || D.mod(x - y, g) === 0;
        if (edge >= (big ? 4 : 2) && y < base - 3) tone = cross ? 1 + u : 4.4;
      }
      if (y === mid) tone = 0.2 + u;
      L.put(x, y, BRONZE[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, 4)]);
    }
    for (const [hx, d] of [[2, -1], [w + 1, 1]]) for (let j = 0; j < horn; j++) {
      const wide = Math.max(1, Math.round((1 - j / horn) * horn * 0.7));
      for (let i = 0; i < wide; i++) L.put(hx - d * i + Math.round(d * (j / horn) ** 2 * 2), horn - j, i === 0 ? BRONZE[d < 0 ? 0 : 2] : BRONZE[1 + (i > wide / 2)]);
    }
    return L;
  };

  // The tabernacle from its long side, door to the right: rams' skins dyed red over the gilded boards, badgers'
  // skins over them, and at the end the hanging of the door on its gilt pillars. s: size.
  D.paintTabernacle = function (k, s) {
    const W = Math.round(300 * s), H = Math.round(116 * s), L = k.layer(W + 40, H + 4), base = H + 3, end = Math.round(262 * s), roof = 4;
    const lap = (x) => roof + H * 0.3 + Math.abs(Math.sin((x / (22 * s)) * Math.PI)) * 4 * s;
    const hem = (x) => base - 15 * s + Math.abs(Math.sin((x / (31 * s)) * Math.PI)) * 4 * s;
    for (let x = 0; x < end; x++) {
      const sag = Math.sin((x / (62 * s)) * Math.PI) ** 2 * 3 * s, top = Math.round(roof + sag), panel = D.mod(x, Math.round(31 * s));
      for (let y = top; y <= base; y++) {
        const v = (y - top) / H, fold = Math.sin(x / (4.2 * s) + Math.sin(y / (17 * s)) * 0.8) * 0.45 + (vnoise(x / 8, y / 14, 905) - 0.5) * 1.4;
        let c;
        if (y < lap(x)) c = [0x9c8c94, 0x6c6478, 0x4c4a62, 0x343650][clamp(Math.floor(0.4 + v * 5 + fold * 0.8 + (y > lap(x) - 2 ? 1.4 : 0) + bayer(x, y) * 0.7), 0, 3)];
        else if (y < hem(x)) c = SKIN_RED[clamp(Math.floor(0.5 + (v - 0.3) * 2.2 + fold * 0.9 + (y < lap(x) + 3 ? 1.6 : 0) + (panel < 1 ? 1.3 : 0) + bayer(x, y) * 0.7), 0, 4)];
        else c = y > base - 3 * s ? [0xe4e8f0, 0xa4acbc][x % 7 < 5 ? 0 : 1] : [0xffe08c, 0xe8b04c, 0xa87030][panel % Math.max(4, Math.round(8 * s)) < 1 ? 2 : bayer(x, y) < 0.4 ? 0 : 1];
        L.put(x, y, y === top ? 0xb8a8a8 : c);
      }
    }
    for (let x = end; x < W; x++) { // the east end, narrow and in its own light
      const u = (x - end) / (W - end), top = Math.round(roof + 1 + u * 7 * s), low = Math.round(base - u * 2 * s);
      for (let y = top; y <= low; y++) {
        const v = (y - top) / (low - top), post = D.mod(x - end, Math.round(9 * s)) < Math.max(1.5, 2.4 * s);
        const c = v < 0.07 ? SKIN_RED[2] : post ? (v > 0.95 ? BRONZE[2] : v < 0.12 ? 0xfff0b0 : D.mod(x - end, Math.round(9 * s)) < 1 ? 0xffe08c : 0xc88c3c) : DYED[Math.floor(v * 9) % 3][clamp(Math.floor(vnoise(x / 2, y / 20, 907) * 2 + bayer(x, y)), 0, 2)];
        L.put(x, y, c);
      }
    }
    for (let i = 0; i < 9; i++) { const x = Math.round((14 + i * 31) * s); if (x < end) L.line(x, hem(x), x - 5 * s, base, 0xd8c8a0); }
    return L;
  };

  // The cloud upon the tabernacle (Exodus 40:34-38), lying along its roof and always turning over; fire: 0 by day to 1 at night.
  const CLOUD = [0xffffff, 0xf4f2f4, 0xd8deec, 0xb4c0dc, 0x909cc4];
  const FLAME = [[1, 0.98, 0.82], [1, 0.86, 0.5], [0.98, 0.62, 0.28], [0.8, 0.36, 0.26], [0.44, 0.2, 0.34]];
  D.drawCloud = function (P, t, cx, base, rx, ry, fire) {
    for (let dx = -rx; dx <= rx; dx++) {
      const u = dx / rx, heap = Math.sqrt(1 - u * u), knob = 0.62 + 0.5 * Math.abs(Math.sin(dx / (ry * 0.42) + Math.sin(t * 0.13) * 0.6)) * (0.6 + vnoise(dx / 21, t * 0.1, 911) * 0.8);
      const tall = ry * heap * Math.min(1.1, knob), sink = ry * 0.16 * heap * (0.6 + vnoise(dx / 9, t * 0.15, 912));
      for (let y = Math.round(-tall); y <= sink; y++) {
        const v = -y / Math.max(1, tall), n = vnoise(dx / 13 + t * 0.12, y / 8 + t * 0.1, 913) * 0.65 + vnoise(dx / 5 - t * 0.1, y / 4, 914) * 0.35;
        const tone = (1 - v) * 2.1 + u * 0.8 + (0.5 - n) * 4 + bayer(cx + dx, base + y) * 0.8;
        const grey = CLOUD[clamp(Math.floor(tone), 0, 4)];
        if (fire > 0) P.glow(cx + dx, base + y, mixc(mixc(grey, 0x3c2c5c, 0.45), FLAME[clamp(Math.floor(v * 3 + (0.5 - n) * 5 + Math.abs(u) * 1.4 + bayer(cx + dx, base + y) * 0.8), 0, 4)], fire), 0.95);
        else P.put(cx + dx, base + y, CLOUD[clamp(Math.floor(tone), 0, 4)]);
      }
    }
  };

  // The smoke going up, in post: one column that widens and leans as it climbs, lit on its left side. (x, y) on the
  // screen; size its half width at birth; k how much; lean how far it has drifted by the top of the frame.
  D.rise = function (f, t, x, y, size, k, lean, tint) {
    if (k <= 0.02) return;
    const dark = mixc(tint, 0x5c5470, 0.5);
    for (let row = 0; row < y; row++) {
      const up = y - row, u = up / y, half = size * (0.8 + u * 3.6), cx = x + lean * u * u + Math.sin(up / 19 - t * 0.8) * size * (0.25 + u * 0.9);
      const thin = Math.min(1, k) * Math.min(1, up / 5) * (1 - u * 0.72);
      for (let d = -Math.ceil(half); d <= half; d++) {
        const e = 1 - (d / half) ** 2, n = vnoise(d / 6 + 40, (up - t * 14) / 8, 921) * 0.7 + vnoise(d / 2.6 + 40, (up - t * 20) / 4, 922) * 0.3;
        const a = e * 1.5 * thin + (n - 0.6) * 2.2;
        if (a > bayer(Math.round(cx + d), row) * 0.8) f.blend(cx + d, row, d / half + (0.5 - n) * 1.4 > 0.15 ? dark : tint, 0.3 + 0.3 * thin);
      }
    }
  };
  D.TABERNACLE = { LINEN, BRONZE, DYED, SKIN_RED };
})(globalThis.Diorama);

// Cattle, sheep and goats true to size, for the scenes of the offerings.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp } = D;
  const FACE = [0xa47c60, 0x7c5848, 0x5c4038, 0x402c2c, 0x2c2024];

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
  D.beasts = function (k, kind, cols, z) {
    const make = (pose, step) => { const R = paintBeast(k, kind, cols, z, pose, step); return { 1: R, '-1': D.flip(k, R) }; };
    return { stand: make('stand', 0), one: make('stand', 1), two: make('stand', 2), graze: make('graze', 0), down: make('down', 0) };
  };
  // Stands at (x, foot row); name: for the one the verse is about.
  D.drawBeast = function (f, B, x, y, o) {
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
  };
  D.gait = (t, walking) => (walking ? (Math.floor(t * 4) % 2 ? 'one' : 'two') : 'stand');

  // A flock spread over the box [x0, x1, y0, y1] in loose knots: each grazes, lifts its head, and walks on a few steps.
  // kind: a D.creature that grazes ('sheep', 'goat', ...), or what D.beasts returned. o: seed, scale (of a creature).
  D.drawFlock = function (f, t, kind, count, [x0, x1, y0, y1], o) {
    const { seed = 5, scale = 1 } = o || {}, knots = Math.ceil(count / 4), beasts = typeof kind !== 'string', P = f.at(1);
    const step = 5 * scale * (beasts ? 2 : 1), WALK = 0.22, flock = [];
    for (let i = 0; i < count; i++) {
      const r = (n) => h2(i, seed * 19 + n), knot = i % knots, middle = (knot + 0.2 + h2(knot, seed) * 0.6) / knots;
      const home = x0 + clamp(middle + (r(1) - 0.5) * 0.9 / knots, 0, 1) * (x1 - x0), y = Math.round(y0 + r(2) * (y1 - y0));
      const turn = t / (8 + r(3) * 6) + r(4) * 2, u = turn % 1, dir = Math.floor(turn) % 2 ? -1 : 1, gone = Math.min(1, u / WALK);
      const x = Math.round(clamp(home + dir * step * (gone * 2 - 1), x0, x1));
      flock.push({ x, y, dir, walking: u < WALK, up: u > 0.55 && u < 0.7 });
    }
    for (const { x, y, dir, walking, up } of flock.sort((a, b) => a.y - b.y)) {
      if (beasts) D.drawBeast(f, kind, x, y, { dir, pose: walking || up ? D.gait(t, walking) : 'graze' });
      else D.creature(scale > 1 ? D.scaled(P, x, y, scale) : P, kind, x, y, { dir, pose: walking || up ? undefined : 'graze', frame: walking ? t * 3 : 0 });
    }
  };

  // The altar L (from D.paintAltar) standing at (x, foot row y) with its fire in it: k 0 is out, 0.2 embers, 1 a blaze.
  // Returns the [x, row] its smoke rises from, for D.rise.
  D.drawAltar = function (f, t, L, x, y, k) {
    const w = L.w - 4, rim = y - L.h + 1 + Math.round(w * 0.12), tall = 6 + w * (0.1 + 0.45 * k);
    if (k > 0.02) {
      D.fire(f.at(1).as('fire'), t, x, rim + Math.min(3, Math.round(w * 0.08)), Math.round(w * (0.2 + 0.14 * k)), Math.round(tall), 1);
      f.light(x, rim - 4, Math.min(130, w * (1 + 1.4 * k)), 0.3 + 0.6 * k + Math.sin(t * 7) * 0.04, 1);
    }
    D.place(f, L, x, y);
    return [x, Math.round(rim - tall * 0.5)];
  };
})(globalThis.Diorama);

// The court seen from its gate, and the holy place within (Exodus 26:31-37, 27:9-19, 30:1-6).
(function (D) {
  'use strict';
  const { vnoise, bayer, clamp, lerp, mixc } = D;
  const { LINEN, BRONZE, DYED, SKIN_RED } = D.TABERNACLE;
  const GOLD = [0xffeeb0, 0xf4c868, 0xc88c3c, 0x8c5a34, 0x54362c];
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, cols.length - 1)];

  D.paintCourtWalls = function (L, FAR) { // on a 560 layer drawn at x -40; FAR: the foot of the far wall
    D.paintHangings(L, 150, 411, FAR, 19, 20);
    for (let x = 0; x < 560; x++) {
      const out = x < 150 ? (150 - x) / 150 : x > 410 ? (x - 410) / 150 : -1;
      if (out < 0) continue;
      const q = out ** 1.25, base = Math.round(FAR + q * 88), h = 19 + q * 52, left = x < 280;
      const along = D.mod(Math.log(1 + out * 2.2) * 7.5, 1), post = along < 0.05 + 0.05 * (1 - out), top = base - h + Math.sin(along * Math.PI) * h * 0.06;
      for (let y = Math.round(top); y <= base; y++) {
        const u = (y - top) / h, fold = Math.sin(along * 26) * 0.45 + (vnoise(x / 5, u * 2, 31) - 0.5);
        L.put(x, y, post ? (u < 0.07 ? 0xf4f8fc : u > 0.94 ? BRONZE[1] : 0x8c6448) : LINEN[clamp(Math.floor((left ? 1.2 : 0.3) + fold + u * 0.8 + bayer(x, y) * 0.8), 0, 3)]);
      }
    }
  };

  // The tent from the front: the dyed hanging of the door on its pillars, and the skins falling away on either side.
  D.paintTentFront = function (k) {
    const L = k.layer(104, 62), base = 61;
    for (let x = 0; x < 104; x++) for (let y = 3; y <= base; y++) {
      const out = Math.max(20 - x, x - 83, 0), top = 4 + ((x - 52) / 32) ** 2 * 1.6, flare = 3 + (y / base) ** 1.5 * 15;
      if (y < top || out > flare) continue;
      const fold = Math.sin((x + out * y * 0.03) / 2.4) * 0.5 + (vnoise(x / 4, y / 12, 41) - 0.5);
      L.put(x, y, y < top + 7 ? pick([0xa494a0, 0x746c84, 0x504e6a, 0x383a56], (y - top) / 3 + fold, x, y) : pick(SKIN_RED, 0.7 + out / 9 + fold + (x > 52 ? 0.7 : 0), x, y));
    }
    D.paintHangings(L, 20, 81, base, 46, 15, [20, 83]);
    return L;
  };

  // The holy place, looking west: the veil between gilded walls, the lampstand on the south, the table on the north.
  const WIDE = [128, 352], ROOF = 20, FLOOR = 200, LAMPS = [-30, -20, -10, 0, 10, 20, 30];
  D.HOLY = { WIDE, ROOF, FLOOR };
  // Woven in gold thread: a robed figure with its wings spread on either side, feathers hanging from the edge of each.
  function paintCherub(L, cx, dir) {
    const THREAD = [0xfce8a4, 0xe0b458, 0xb07c44, 0x785050];
    for (const side of [-1, 1]) for (let i = 0; i <= 80; i++) {
      const u = i / 80, x = cx + side * (4 + u * 36), top = 106 - 34 * Math.sin(u * 2.1) + (side === dir ? -4 : 6) * u, quill = D.mod(u * 9, 1);
      const long = (14 + 40 * u) * (1 - Math.max(0, u - 0.82) * 2.6) * (0.86 + 0.14 * Math.sin(quill * Math.PI));
      for (let y = Math.round(top); y < top + long; y++) {
        const v = (y - top) / long;
        L.put(Math.round(x), y, v < 0.09 ? THREAD[0] : quill < 0.16 && v > 0.3 ? THREAD[3] : Math.abs(v - 0.32) < 0.03 ? THREAD[3] : pick(THREAD, 0.5 + v * 1.5 + quill * 0.5, x, y));
      }
    }
    for (let y = 100; y < 170; y++) {
      const half = 5 + ((y - 100) / 70) ** 1.4 * 9;
      for (let x = Math.round(cx - half); x <= cx + half; x++) L.put(x, y, y % 11 === 5 || y > 166 ? THREAD[0] : pick(THREAD, 1 + ((x - cx) / half) * 0.9 + (D.mod(x - cx, 5) === 0 ? 1 : 0), x, y));
    }
    L.ellipse(cx - dir, 91, 6, 7, THREAD[3]);
    L.rect(dir > 0 ? cx - 1 : cx - 4, 87, 6, 9, THREAD[0]);
    L.rect(cx - 6, 84, 13, 2, THREAD[1]);
    L.put(cx + dir * 3, 90, 0x503048);
  }
  D.paintHolyPlace = function (k) {
    const L = k.layer(480, 270), [A0, A1] = WIDE;
    for (let x = 0; x < 480; x++) {
      const q = x < A0 ? x / A0 : x >= A1 ? (479 - x) / (479 - A1) : 1, top = lerp(-34, ROOF, q), low = lerp(268, FLOOR, q), left = x < 240;
      for (let y = 0; y < 270; y++) {
        let c;
        if (y < top || (q === 1 && y < ROOF)) { // the roof of ten curtains, joined across
          const near = (ROOF - y) / (ROOF + 34), band = Math.floor(Math.log(1 + near * 5) * 5);
          c = mixc(band % 2 ? DYED[band % 3][1] : 0x8c7c98, 0x181434, 0.45 + bayer(x, y) * 0.15);
        } else if (y > low) c = pick([0xb88c68, 0x94684f, 0x70493f, 0x503434], 0.4 + Math.abs(x - 240) / 150 + (vnoise(x / 19, y / 3, 71) - 0.5) * 2.2, x, y);
        else if (q < 1) { // gilded boards, and the bars that hold them
          const v = (y - top) / (low - top), deep = 1 / (1.9 - q), board = D.mod(deep * 19, 1), bar = [0.2, 0.5, 0.8].some((b) => Math.abs(v - b) < 0.016);
          const tone = 0.9 + (left ? 0 : 0.4) + (vnoise(x / 11, y / 40, 72) - 0.5) * 1.4 + (board < 0.12 ? 1.4 : board > 0.88 ? -0.9 : 0) + Math.abs(v - 0.55) * 1.6;
          c = v > 0.96 ? pick([0xf0f4fc, 0xa8b0c4, 0x6c7490], board * 2.4, x, y) : bar ? GOLD[board < 0.1 ? 3 : 0] : pick(GOLD, tone, x, y);
        } else {
          const fold = Math.sin(x / 5.2 + Math.sin(y / 46 + x / 40) * 1.2), edge = Math.min(x - A0, A1 - 1 - x, y - ROOF - 6, FLOOR - 4 - y);
          const dye = edge < 5 ? DYED[2] : edge < 7 ? GOLD : edge < 15 ? DYED[1] : [0x4870c4, 0x30509c, 0x223a7c, 0x182858];
          c = pick(dye, 1 + fold * 0.8 + (vnoise(x / 9, y / 30, 73) - 0.5) + (y - ROOF < 8 ? 1 : 0), x, y);
        }
        L.put(x, y, c);
      }
    }
    paintCherub(L, 192, 1);
    paintCherub(L, 288, -1);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { // the four pillars, seen over and under the veil
      const x = A0 + j + Math.round((i * (A1 - A0 - 7)) / 3);
      for (let y = ROOF; y < FLOOR + 2; y++) if (i % 3 === 0 || y < ROOF + 6) L.put(x, y, y > FLOOR - 5 ? 0xc8d0e0 : pick(GOLD, j * 0.55, x, y));
    }
    return { room: L, lampstand: paintLampstand(k), incense: paintIncense(k), table: paintTable(k) };
  };
  function paintLampstand(k) {
    const L = k.layer(70, 68), c = 35, bar = (x, y, wide) => { for (let i = 0; i < wide; i++) L.put(Math.round(x) + i, Math.round(y), GOLD[i === 0 ? 0 : i < wide - 1 ? 1 : 3]); };
    for (let y = 7; y < 62; y++) bar(c - 1, y, 4);
    for (const r of [10, 20, 30]) for (let a = 0; a <= 1; a += 0.008) for (const d of [-1, 1]) bar(c + d * r * Math.cos(a * Math.PI / 2), 9 + r * 1.05 * Math.sin(a * Math.PI / 2), 3);
    for (const x of LAMPS) { L.rect(c + x - 3, 6, 8, 2, GOLD[0]); L.rect(c + x - 2, 8, 6, 2, GOLD[2]); }
    for (const y of [20, 30, 40, 50]) L.rect(c - 3, y, 8, 3, (x) => GOLD[x < c ? 0 : x < c + 3 ? 1 : 3]);
    D.piece(L, GOLD, [[c - 3, 58], [c + 4, 58], [c + 8, 63], [c + 15, 67], [c - 14, 67], [c - 7, 63]], 0);
    return L;
  }
  function paintIncense(k) {
    const L = k.layer(30, 44);
    for (let y = 10; y < 44; y++) for (let x = 5; x < 25; x++) {
      const rim = x < 8 || x > 21 || y < 13 || y > 40;
      L.put(x, y, y === 13 || (x === 8 && !(y > 40)) ? GOLD[3] : pick(GOLD, (rim ? 0.5 : 1.3) + (x - 5) / 13 + y / 60, x, y));
    }
    L.rect(3, 7, 24, 3, (x) => GOLD[x < 18 ? 0 : 1]);
    for (const x of [3, 24]) D.piece(L, GOLD, [[x, 7], [x + 2, 7], [x + (x < 9 ? 0 : 3), 1]], 0);
    return L;
  }
  // The seven flames of a lampstand placed at (x, foot row).
  D.drawLamps = function (P, t, x, y) {
    for (const [i, dx] of LAMPS.entries()) {
      const tall = 5 + Math.sin(t * 6 + i * 2) * 1.2;
      for (let j = 0; j < tall; j++) P.glow(x + 1 + dx, y - 63 - j, j < 2 ? 0xffe8a0 : 0xffb850, 1.2);
      P.glow(x + 2 + dx, y - 63, 0xfff4d0, 1.3);
      P.glow(x + 2 + dx, y - 64, 0xffd880, 1.2);
    }
  };
  function paintTable(k) {
    const L = k.layer(62, 50);
    for (const x of [5, 52]) L.rect(x, 22, 4, 28, (px) => GOLD[px === x ? 0 : px > x + 2 ? 3 : 1]);
    L.rect(2, 19, 58, 5, (x, y) => GOLD[y === 19 ? 0 : y === 23 ? 3 : 1 + (x > 36)]);
    L.rect(6, 38, 50, 2, GOLD[2]);
    for (const x of [10, 34]) for (let i = 0; i < 6; i++) L.rect(x + (i % 2), 17 - i * 3, 18, 2, (px, y) => [0xf4cc88, 0xd89c58, 0xa86c40][(px > x + 12) + ((y + i) % 2)]);
    return L;
  }
})(globalThis.Diorama);

// Small things the offerings need, and the camp from far away.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp } = D;
  const { LINEN, BRONZE } = D.TABERNACLE;

  // A bronze bowl or dish with its rim at (x, y). fat: 0 to 1, heaped in it; kidneys: on top of the fat.
  D.drawVessel = function (P, x, y, half, fat, kidneys) {
    P.rect(x - half, y, half * 2 + 1, 2, BRONZE[0]);
    P.rect(x - half + 1, y + 2, half * 2 - 1, 1, BRONZE[2]);
    if (!fat) return;
    for (let d = 2 - half; d <= half - 2; d++) for (let j = 1; j <= (4 - Math.abs(d) * 0.5) * fat; j++) {
      P.put(x + d, y - j, kidneys && Math.abs(Math.abs(d) - 3) < 1.2 ? 0xa03c40 : j > 2 ? 0xfff8e4 : 0xecd4b0);
    }
  };

  // The pale heap where the altar's ashes are poured out (Leviticus 4:12, 6:11), for D.place.
  D.paintAshHeap = function (k) {
    const L = k.layer(100, 26), ASH = [0xf8f4f0, 0xdcd8dc, 0xb4b0bc, 0x888494];
    for (let x = 0; x < 100; x++) {
      const e = 1 - ((x - 50) / 50) ** 2, tall = 21 * e ** 0.8 * (0.82 + 0.3 * vnoise(x / 11, 1, 88));
      for (let y = Math.round(25 - tall); y < 26 - 5 * (1 - e) ** 2; y++) {
        L.put(x, y, ASH[clamp(Math.floor(0.2 + x / 60 + (vnoise(x / 7, y / 3, 89) - 0.4) * 2 + bayer(x, y) * 0.7), 0, 3)]);
      }
    }
    return L;
  };

  // The camp from a hill: tents all round the tabernacle, whose court has its near wall on row y. Over 280 px of land from x - 126.
  // dark: 0 to 1, fire in the cloud; lit(i): whether tent i has its lamp burning.
  D.paintCamp = (k, cols) => ({ tent: D.paintTabernacle(k, 0.17), dots: [0, 1].map((i) => D.paintTent(k, { w: 17 + i * 5, h: 8 + i, poles: 1, shut: true, cols: cols[i] })) });
  D.drawCamp = function (f, t, C, x, y, depth, dark, lit) {
    const P = f.at(depth), white = (px) => LINEN[px % 9 ? 0 : 3];
    for (let i = 0; i < 46; i++) {
      const tx = Math.round(x - 126 + h2(i, 11) * 280), ty = Math.round(y - 32 + i);
      if (Math.abs(tx - x) < 50 && ty > y - 25 && ty < y + 5) continue;
      f.layer(C.dots[i % 2], depth, { x: tx, y: ty - 8 });
      if (lit && lit(i)) for (let j = 0; j < 12; j++) P.glow(tx + 8 + (j % 4), ty - 1 - (j >> 2), j > 7 ? 0xffa848 : 0xffd880, 1.2);
    }
    P.rect(x - 38, y - 14, 84, 5, white);
    f.layer(C.tent, depth, { x: x - 32, y: y - 25 });
    D.drawCloud(P, t, x - 9, y - 23, 24, 12, dark);
    if (dark > 0.1) f.light(x - 9, y - 27, 60, dark * 0.8, depth);
    P.rect(x - 40, y - 6, 88, 6, white);
  };

  // The high priest's garments (Exodus 28): the blue robe with its bells, the ephod, the breastplate of twelve stones, the mitre
  // and its golden plate. Give it a cast or crowd entry with its own `name`, `scale` and `hand`; they are drawn over the body.
  const ROBE = [0x5c84d8, 0x3a58ac, 0x263a78], GOLD = 0xffdc78, GILT = 0xd49c38, SCARLET = 0xd04840;
  const STONES = [0xe04840, 0x48b070, 0x4878e0, 0xf0f0ff, 0xa058c8, 0x40b8c0];
  function vestments(put, drop) {
    const low = drop ? -7 : -3;
    for (let dy = -18; dy <= low; dy++) {
      const back = dy > -11 ? -4 : -3;
      for (let dx = back; dx <= 3; dx++) {
        let c = ROBE[dx <= back + 1 ? 2 : dx === 3 ? 0 : 1];
        if (dy === low) c = D.mod(dx, 2) ? GOLD : SCARLET;
        else if (dy <= -8 && dx >= -3) c = dx === -3 ? GILT : [GOLD, 0x784898, GILT, SCARLET][D.mod(dy, 4)];
        put(dx, dy + drop, c);
      }
    }
    for (let dy = -17; dy <= -12; dy++) for (let dx = 0; dx <= 4; dx++) {
      put(dx, dy + drop, dx % 2 === 1 && D.mod(dy, 2) === 0 ? STONES[D.mod(dx + dy * 2, 6)] : dx === 0 || dy === -12 ? GILT : GOLD);
    }
    for (let dy = -30; dy <= -27; dy++) for (let dx = -3; dx <= 2; dx++) {
      if (dy === -30 && (dx === -3 || dx === 2)) continue;
      put(dx, dy + drop, dy === -27 && dx >= 0 ? (dx === 1 ? 0xfff4c0 : GOLD) : D.mod(dx + dy * 2, 4) === 0 || dx === -3 ? 0xc8c0c4 : 0xfffaf0);
    }
  }
  D.highPriest = function (entry) {
    const hand = entry.hand || [-1, -10], drop = entry.pose === 'kneel' ? 6 : 0, k = entry.scale || 1, carry = entry.held;
    return {
      cloth: ROBE, ...entry, hand,
      held(P, hx, hy, dir) {
        const x = hx - dir * hand[0] * k, y = hy - hand[1] * k, S = D.scaled(P.as ? P.as(entry.name) : P, x, y, k);
        const put = (dx, dy, c) => S.put(x + dir * dx, y + dy, c);
        vestments(put, drop);
        const from = -18 + drop, reach = Math.max(Math.abs(hand[0]), Math.abs(hand[1] - from), 1);
        for (let i = 0; i <= reach; i++) {
          const u = i / reach, ax = Math.round(hand[0] * u), ay = Math.round(from + (hand[1] - from) * u);
          put(ax, ay, u > 0.75 ? 0xc88a64 : ROBE[u > 0.4 ? 1 : 0]);
          put(ax - 1, ay, u > 0.75 ? 0xa86a4c : ROBE[2]);
        }
        if (carry) carry(P, hx, hy, dir);
      },
    };
  };
  // A dark wall with one great arch in it, to look out of. The opening is left unpainted, so the world outside shows.
  // o: x0, x1 (the opening), spring (row where the arch begins to curve), floor (row), cols (5, lit to dark), light (-1 lit from the left), seed
  D.paintArchway = function (L, o) {
    const { x0, x1, spring, floor, cols, seed = 1 } = o, cx = (x0 + x1) / 2, r = (x1 - x0) / 2, rise = o.rise || r, ring = o.ring || 17, side = o.light || -1;
    const pickTone = (tone, x, y) => cols[D.clamp(Math.floor(tone + D.bayer(x, y) * 0.8), 0, cols.length - 1)];
    for (let y = 0; y < floor; y++) for (let x = 0; x < L.w; x++) {
      const dx = (x - cx) / r, dy = y < spring ? (y - spring) / rise : 0, d = Math.hypot(dx, dy);
      if (y >= spring ? Math.abs(dx) < 1 : d < 1) continue;
      const out = y >= spring ? Math.abs(x - cx) - r : (d - 1) * r;       // how far from the opening
      let tone;
      if (out < ring) {
        const along = y >= spring ? (y - spring) / 21 + 40 : (Math.atan2(dy, dx) + Math.PI) * 5.1;
        tone = 1.5 + (D.h2(Math.floor(along), seed) - 0.5) * 0.9 + out / ring * 1.1;
        if (out < 3) tone = dx * side < 0 ? 0.1 : 0.9;                     // the edge that catches the day
        if (along % 1 < 0.09 || out > ring - 1.5) tone += 1.3;
      } else {
        const course = Math.floor(y / 15), wide = 30 + (course % 3) * 5, xx = x + D.h2(course, seed) * 40, block = Math.floor(xx / wide);
        tone = 2.5 + (D.h2(block, course + seed) - 0.5) * 0.9 + D.clamp(out / 170, 0, 1) * 1.6 + (D.vnoise(x / 6, y / 4, seed) - 0.5) * 0.9;
        if (y % 15 === 0 || xx % wide < 1) tone += 0.9; else if (y % 15 === 1) tone -= 0.5;
      }
      L.put(x, y, pickTone(tone, x, y));
    }
  };

  // Standing barley or wheat: each stalk bends under a bearded ear. Stalks grow from the layer's bottom row. cols: 4, light to dark.
  D.paintBarley = function (L, count, tall, size, cols, seed) {
    const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => D.h2(b, seed + 5) - D.h2(a, seed + 5));
    for (const i of order) {
      const x0 = D.h2(i, seed) * L.w, h = tall * (0.72 + D.h2(i, seed + 1) * 0.28), lean = (D.h2(i, seed + 2) - 0.35) * 14 * size, w = size > 1.5 ? 2 : 1;
      const at = (u) => [x0 + lean * u * u, L.h - 1 - h * u];
      for (let j = 0; j < h; j++) { const [x, y] = at(j / h); for (let d = 0; d < w; d++) L.put(x + d, y, j < h * 0.4 ? cols[3] : d ? cols[2] : cols[1 + (i % 2)]); }
      if (i % 3 === 0) { const [lx, ly] = at(0.5); for (let j = 0; j < 11 * size; j++) L.put(lx + j * (i % 2 ? 1 : -1), ly - Math.sin((j / (11 * size)) * 2.4) * 5 * size, cols[2]); }
      let [x, y] = at(1);
      for (let j = 0; j < 13 * size; j++) {
        const a = -1.2 + (j / (13 * size)) * 1.7, dx = Math.cos(a) * (lean >= 0 ? 1 : -1);
        x += dx * 0.8; y += Math.sin(a) * 0.8;
        const half = (1 + size * 0.9) * Math.sin(Math.PI * Math.min(1, (j + 2) / (13 * size)));
        for (let d = -half; d <= half; d++) L.put(x + d * 0.5, y + d * 0.7, (j + (d > 0 ? 1 : 0)) % 3 === 0 ? cols[2] : d < 0 ? cols[0] : cols[1]);
        if (j % 3 === 1) for (let b = 0; b < 6 * size; b++) L.put(x + dx * b, y - b * 0.55 - 1, cols[0]);
      }
    }
  };

  // A Galilee fishing boat, side on, bow to the right. Returns { back, front, w, deck }, both layers w x (deck + w * 0.2): draw back, the people
  // standing on row `deck` from the layer's top (hidden to the knee), then front. sail: 1 set, 0 bare mast.
  D.paintBoat = function (k, w, sail) {
    const tall = Math.round(w * 0.74), deck = tall + 4, h = deck + Math.round(w * 0.2), back = k.layer(w, h), front = k.layer(w, h);
    const WOOD = [0xe0b07c, 0xb8845c, 0x8c6048, 0x644438, 0x422e2e], cx = w * 0.46;
    const rim = (x) => { const u = (x / (w - 1)) * 2 - 1; return tall - Math.pow(Math.abs(u), 2.6) * w * (u > 0 ? 0.17 : 0.13); };
    const keel = (x) => { const u = (x / (w - 1)) * 2 - 1; return rim(x) + w * 0.19 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 3.2)), 0.6); };
    for (let y = 4; y < tall + 6; y++) for (let d = 0; d < Math.max(2, w / 50); d++) back.put(cx + d, y, d ? WOOD[3] : WOOD[1]);
    if (sail) {
      const top = 10, foot = tall - w * 0.13;
      for (let y = top; y < foot; y++) {
        const v = (y - top) / (foot - top), left = cx - w * (0.3 - v * 0.02), right = cx + w * (0.3 + Math.sin(v * Math.PI) * 0.09);
        for (let x = left; x < right; x++) {
          const u = (x - left) / (right - left), seam = Math.abs((u * 5) % 1 - 0.5) > 0.46;
          back.put(x, y, [0xfff4d8, 0xf0dcb0, 0xd4b48c, 0xac8870][D.clamp(Math.floor(u * 1.7 + v * 0.8 + (seam ? 0.8 : 0) + D.bayer(x, y) * 0.8), 0, 3)]);
        }
      }
      back.line(cx - w * 0.32, top - 1, cx + w * 0.33, top - 1, WOOD[2], 2);
    }
    for (let x = 0; x < w; x++) {
      const r = rim(x), b = keel(x), u = x / w;
      for (let y = Math.round(r) - 3; y <= r; y++) back.put(x, y, WOOD[3]);
      for (let y = Math.round(r); y <= b; y++) {
        const v = (y - r) / Math.max(1, w * 0.19), plank = ((y - r) / Math.max(3, w / 26)) % 1;
        let tone = 0.7 + v * 2.1 + u * 0.7 + (D.vnoise(x / 13, y / 2, 5) - 0.5) * 1.2 + (plank < 0.25 ? 0.8 : 0);
        if (y - r < 2) tone = 0;
        front.put(x, y, WOOD[D.clamp(Math.floor(tone + D.bayer(x, y) * 0.7), 0, 4)]);
      }
    }
    return { back, front, w, h, deck };
  };

  // A village far off: small flat-roofed houses, 7 to 15 px wide, heaped on a rise. base: (x) => foot row. lit: 0..1 of them with a lamp in the window.
  D.paintVillage = function (L, o) {
    const { x0, x1, base, cols, seed = 1, rows = 3, lit = 0 } = o, mid = (x0 + x1) / 2, half = (x1 - x0) / 2;
    for (let r = rows - 1; r >= 0; r--) for (let x = x0 + r * half * 0.2, i = 0; x < x1 - r * half * 0.2 - 6; i++) {
      const w = 7 + Math.floor(D.h2(i, seed + r) * 8), h = 6 + Math.floor(D.h2(i, seed + r + 20) * 6) + (D.h2(i, seed + r + 40) > 0.86 ? 7 : 0);
      const foot = Math.round(base(x + w / 2) - r * 6 * (1 - Math.abs(x - mid) / half * 0.5) + D.h2(i, seed + r + 60) * 2), own = D.h2(i, seed + r + 80) * 0.8;
      for (let a = 0; a < w; a++) for (let b = 0; b <= h + (r ? 5 : 1); b++) {
        const side = a > w * 0.66;                                         // one wall to the light, one away
        L.put(x + a, foot - h + b, b === 0 ? cols[0] : cols[D.clamp(Math.floor((side ? 2 : 0.5) + own + r * 0.15 + D.bayer(a, b) * 0.7), 0, cols.length - 1)]);
      }
      if (w > 8) { const wy = foot - h + 3, wx = x + 2 + Math.floor(D.h2(i, seed + 7) * 3); if (D.h2(i, seed + r + 90) < lit) { L.glow(wx, wy, [1, 0.8, 0.4], 1.2); L.glow(wx, wy + 1, [1, 0.7, 0.3], 1.1); } else { L.put(wx, wy, cols[cols.length - 1]); L.put(wx, wy + 1, cols[cols.length - 1]); } }
      x += w - 1 + Math.floor(D.h2(i, seed + r + 30) * 4);
    }
  };

  // Grass standing over the foot of a painted layer (a wood's trunks), so nothing ends in a cut. row: (x) => the foot row.
  D.footGrass = function (L, row, cols, seed) {
    for (let x = 0; x < L.w; x++) {
      const y = Math.round(row(x)); let on = false;
      for (let j = 0; j < 4; j++) if (L.mask[Math.min(L.h - 1, y - j) * L.w + x]) on = true;
      if (!on) continue;
      for (let i = 0; i < 2; i++) { const h = 3 + D.h2(x, seed + i) * 7; for (let j = 0; j < h; j++) L.put(x + (D.h2(x, seed + 9) - 0.5) * j * 0.6, y + 1 - j, cols[j > h * 0.7 ? 0 : j > h * 0.35 ? 1 : 2]); }
    }
  };
})(globalThis.Diorama);
