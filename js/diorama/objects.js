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
