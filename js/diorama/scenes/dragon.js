// Revelation 12-13. A woman clothed with the sun, standing on the moon, and a red dragon as wide as the night, sweeping the stars
// down with its tail; war among the clouds; a red canyon where the earth opens and drinks the flood; the beast that comes up out of
// the sea; and by torchlight a colossal image, with everyone small and in line before it. Its own: many heads against a sky.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, mixc, smooth } = D, R = (D.REV = D.REV || {});       // D.REV: painters shared by this book
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const WHITE = [0xffffff, 0xf4e8d4, 0xc4b4ac];
  D.PEOPLE.dragonWoman = { ...D.PEOPLE.mary, cloth: [0xfff0b0, 0xf0c468, 0xb8843c] };

  const SKIES = {
    sign: { cols: [0x080824, 0x10123c, 0x201c54, 0x40306c, 0x74507c], amb: [0.66, 0.62, 0.86] },
    war: { cols: [0x2c3c74, 0x6c6c98, 0xb890a0, 0xf0b888, 0xffe4a4], amb: [0.92, 0.82, 0.82] },
    won: { cols: [0x4c88c8, 0x8cbcdc, 0xcce0dc, 0xf8f0cc, 0xfffce4], amb: [1, 0.98, 0.94] },
    woe: { cols: [0x0c1024, 0x202038, 0x44304c, 0x84444c, 0xd87850], amb: [0.6, 0.52, 0.64] },
    wild: { cols: [0x5c84b0, 0x98acb8, 0xd8c8b0, 0xf4dca4, 0xffecb8], amb: [0.98, 0.88, 0.8] },
    wildLate: { cols: [0x30305c, 0x6c4c70, 0xb46c68, 0xec9c60, 0xffcc78], amb: [0.84, 0.68, 0.68] },
    beach: { cols: [0x10141c, 0x242c34, 0x44504c, 0x74806c, 0xb0b07c], amb: [0.62, 0.68, 0.66] },
    beachRed: { cols: [0x140c18, 0x341c28, 0x683434, 0xa85c40, 0xe49858], amb: [0.68, 0.56, 0.58] },
    dawnlet: { cols: [0x182840, 0x344c64, 0x64808c, 0xa8b09c, 0xe8d8a4], amb: [0.7, 0.74, 0.78] },
    image: { cols: [0x0c0818, 0x1c1030, 0x381c44, 0x602c4c, 0x984850], amb: [0.5, 0.42, 0.58] },
  };
  const placeOf = (c, n) => (c === 12 ? (n <= 5 ? 'sign' : n === 6 || (n >= 13 && n <= 16) ? 'wild' : n <= 12 ? 'war' : 'beach') : n <= 10 ? 'beach' : 'image');
  const skyOf = (c, n) => (c === 12 ? (n <= 5 ? 'sign' : n === 6 ? 'wild' : n <= 9 ? 'war' : n <= 11 ? 'won' : n === 12 ? 'woe' : n <= 16 ? 'wildLate' : 'beachRed') : n >= 11 ? 'image' : n === 7 ? 'beachRed' : n >= 8 ? 'dawnlet' : 'beach');

  // ---------------------------------------------------------------- shared: a beast of many heads
  // one head at (x, y), its neck coming from below; dir 1 looks right; s its size; o: kind 'dragon' | 'lion', horns, crown, gape
  R.beastHead = function (L, x, y, dir, s, C, o) {
    const S = (l) => l.map(([a, b, r]) => [x + dir * a * s, y + b * s, Math.max(0.7, r * s)]), gape = o.gape ?? 0.5, HORN = [0xfff0d0, 0xd8bc98, 0x94786c, 0x5c4a4c];
    if (o.kind === 'lion') for (let b = -15 * s; b <= 15 * s; b++) for (let a = -15 * s; a <= 12 * s; a++) { const g = Math.atan2(b, a), d = Math.hypot(a, b) / (s * (12.5 + Math.sin(g * 12) * 2)); if (d < 1) L.put(x + dir * (a - 3 * s), y + b, pick(o.mane || C, d * 1.8 + Math.sin(g * 17 + d * 5) * 0.6, x + a, y + b)); }
    for (const h of o.horns === 2 ? [-3.4, 2.4] : o.horns ? [-0.6] : []) R.limb(L, S([[h, -5, 2.3], [h - 3, -11, 1.7], [h - 1, -17, 0.6]]), HORN, 0);
    // the mouth, dark and hot between the jaws
    R.limb(L, S([[6, 4, 4], [16, 5, 3]]), [0xc83c30, 0x7c1c24, 0x40101c], 0.4);
    R.limb(L, S([[1, 5, 4], [9, 7 + gape * 3, 3], [17, 8 + gape * 5, 1.9]]), C, 0.9);
    R.limb(L, S([[0, 0, 7.2], [9, -0.6, 5.2], [17, 1, 3.9], [20, 2.4, 2.8]]), C, 0);
    for (let i = 0; i < 6; i++) { const tx = 8 + i * 2.1; for (let j = 0; j < (i % 3 === 1 ? 4 : 2.4) * s; j++) L.put(x + dir * tx * s, y + 4.2 * s + j, 0xfffcec); if (i % 2) for (let j = 0; j < 2 * s; j++) L.put(x + dir * tx * s, y + (7 + gape * 4) * s - j, 0xe8dcc8); }
    if (o.kind !== 'lion') { R.limb(L, S([[-5, -3, 2.6], [-12, -6, 1.2], [-16, -5, 0.5]]), C, 0.6); R.limb(L, S([[-4, 3, 2.4], [-11, 4, 0.6]]), C, 1.2); } else R.limb(L, S([[-3, -7, 2.2], [-3.4, -9, 1.6]]), C, 0.3);
    L.rect(x + dir * 17.5 * s, y - 0.6 * s, Math.max(1, s), Math.max(1, s), 0x20101c);
    for (let a = 0; a < Math.max(2, 2.6 * s); a++) for (let b = 0; b < Math.max(1, 1.6 * s); b++) L.glow(x + dir * (4.6 * s + a), y - 2.6 * s + b, a < 1.3 * s ? [1, 0.88, 0.4] : [1, 0.56, 0.16], 1.25);
    if (o.crown) for (let a = -5.4; a <= 5.4; a += 0.5 / s) for (let j = 0; j < (Math.abs(D.mod(a + 5.4, 3.6) - 1.8) < 0.8 ? 4 : 7) * s * 0.8; j++) L.glow(x + dir * (a - 0.6) * s, y - 6.4 * s - j, j < 1.4 * s ? [0.78, 0.46, 0.18] : a < 0 ? [1, 0.88, 0.46] : [0.94, 0.68, 0.3], 0.95);
  };
  // seven necks out of (x, y), swaying; o: n frame phase 0..1, spread [from, to] radians from upright, len, r, s, dir, cols, kind, horns: 'ten', crowns
  R.sevenHeads = function (L, x, y, o) {
    const order = [0, 6, 1, 5, 2, 4, 3];
    for (const i of order) {
      const u = i / 6, a = lerp(o.spread[0], o.spread[1], u) + Math.sin(o.n * 6.283 + i * 1.3) * 0.05, len = o.len * (0.84 + 0.2 * Math.sin(u * 3.14) + (i % 2) * 0.08), dir = o.face ? o.face(i) : o.dir, bend = (u - 0.5) * 1.2;
      const P = []; for (let q = 0; q <= 5; q++) { const v = q / 5, g = a - bend * (1 - v) * 0.7 + Math.sin(v * 3.6 + o.n * 6.283 + i) * 0.09; P.push([x + (i - 3) * o.r * 0.42 * (1 - v) + Math.sin(g) * len * v, y - Math.cos(g) * len * v, lerp(o.r, o.r * 0.56, v)]); }
      const back = i === 0 || i === 6 || i === 1 || i === 5; R.limb(L, P, o.cols, back ? 0.8 : 0.2, 0.9, o.soft);
      const [hx, hy] = P[5]; for (let q = 1; q < 5; q++) for (let j = 0; j < 3; j++) { const b = P[q], c = P[q + 1] || b, v = j / 3, px = lerp(b[0], c[0], v), py = lerp(b[1], c[1], v); R.limb(L, [[px - dir * b[2] * 0.9, py, 1.6 * o.s], [px - dir * (b[2] + 3 * o.s), py - 2 * o.s, 0.6]], o.cols, 1.2); }
      R.beastHead(L, hx, hy - 2 * o.s, dir, o.s, o.cols, { kind: o.kind, mane: o.mane, horns: i < 3 ? 2 : 1, crown: o.crowns, gape: 0.5 + 0.5 * Math.sin(o.n * 6.283 + i * 2) });
      if (o.each) o.each(i, hx, hy, dir);
    }
  };
  const RED = [0xffa070, 0xe85040, 0xb02c38, 0x74203c, 0x441a34], HOT = [0xffd890, 0xf0a060, 0xb86848];
  function paintDragon(k) {
    return [0, 1, 2, 3, 4, 5].map((j) => {
      const L = k.layer(330, 240), n = j / 6, w = Math.sin(n * 6.283);
      // the tail goes away behind it and round over its back; then haunch, belly, breast
      R.limb(L, [[96, 196, 26], [58, 206, 20], [28, 190, 15], [14, 158, 11.5], [20, 120, 9], [44, 92 + w * 3, 7], [72, 78 + w * 6, 5.4], [96, 58 + w * 9, 4], [120, 50 + w * 12, 2.6]], RED, 0.7, 1);
      R.limb(L, [[120, 50 + w * 12, 3.4], [136, 40 + w * 12, 5], [146, 44 + w * 12, 1]], RED, 0.2);
      for (let i = 0; i < 15; i++) { const T = [[58, 206, 20], [28, 190, 15], [14, 158, 11.5], [20, 120, 9], [44, 92 + w * 3, 7], [72, 78 + w * 6, 5.4]], v = i / 15 * 5, a = Math.floor(v), u = v - a, p = T[a], q = T[Math.min(5, a + 1)]; const x = lerp(p[0], q[0], u), y = lerp(p[1], q[1], u), r = lerp(p[2], q[2], u), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; R.limb(L, [[x + dy / l * r * 0.8, y - dx / l * r * 0.8, r * 0.3], [x + dy / l * (r + 6), y - dx / l * (r + 6), 0.7]], RED, 1.2); }
      for (const [x, y, d] of [[112, 206, 1.3], [176, 196, 1.3]]) R.limb(L, [[x, y, 13], [x + 16, y + 14, 8], [x + 8, y + 26, 5], [x + 22, y + 32, 3.4]], RED, d);
      R.limb(L, [[96, 194, 28], [134, 188, 30], [170, 172, 29], [186, 150, 25]], RED, 0.1, 1);
      for (let i = 0; i < 11; i++) R.limb(L, [[120 + i * 7.4, 212 - i * 3.6 - (i > 6 ? (i - 6) * 3 : 0), 7.5], [127 + i * 7.4, 207 - i * 3.6 - (i > 6 ? (i - 6) * 3 : 0), 6.8]], HOT, 0.2 + (i % 2) * 0.35);
      for (const [x, y] of [[88, 204], [156, 200]]) { R.limb(L, [[x, y, 15], [x + 18, y + 10, 9], [x + 6, y + 24, 5.6], [x + 20, y + 31, 4]], RED, 0.2); for (let c = 0; c < 3; c++) R.limb(L, [[x + 18 + c * 4, y + 31, 1.8], [x + 24 + c * 4, y + 35, 0.6]], [0xfff0d0, 0xd8bc98], 0); }
      R.sevenHeads(L, 190, 142, { n, spread: [-0.7, 1.5], len: 96, r: 13, s: 1.12, dir: 1, cols: RED, kind: 'dragon', crowns: true });
      return L;
    });
  }
  // the beast out of the sea: a leopard's body, a bear's feet, a lion's mouths; ten crowned horns
  function paintBeast(k) {
    const FUR = [0xf8d088, 0xd09850, 0x98683c, 0x644434, 0x3c2c2c], MANE = [0xb87840, 0x7c4c34, 0x4c302c, 0x2c1e24];
    return [0, 1, 2, 3, 4, 5].map((j) => {
      const L = k.layer(300, 250), n = j / 6;
      const leg = (x, y, d) => { R.limb(L, [[x, y, 17], [x + 5, y + 26, 12], [x - 1, y + 50, 11], [x + 6, y + 60, 12]], FUR, d, 0.8); for (let c = 0; c < 4; c++) R.limb(L, [[x + 9 + c * 4, y + 66, 2.4], [x + 13 + c * 4, y + 71, 0.8]], [0xf4ecdc, 0xb0a090, 0x6c6060], 0); };
      leg(74, 176, 1.4); leg(158, 174, 1.4);
      R.limb(L, [[62, 158, 22], [40, 160, 11], [22, 152, 7.4], [12, 134, 6], [12, 112, 5.2], [22, 94, 4.6], [32, 78, 4.2], [30, 62, 4.6], [20, 54, 3.2]], FUR, 0.5, 0.6); R.limb(L, [[30, 62, 5], [19, 53, 3.4]], MANE, 0.4);
      R.limb(L, [[66, 158, 32], [112, 152, 33], [160, 146, 36], [176, 128, 28]], FUR, 0, 0.8);
      for (let i = 0; i < 54; i++) { const x = 40 + h2(i, 801) * 140, y = 124 + h2(i, 802) * 54 - (x - 40) * 0.08; for (let a = 0; a < 12; a++) { const g = a / 12 * 6.28; if (h2(i, a) > 0.3) L.put(x + Math.cos(g) * 4, y + Math.sin(g) * 3, 0x3c2828), L.put(x + Math.cos(g) * 3.2, y + Math.sin(g) * 2.4, 0x5c3c30); } }
      leg(58, 178, 0.1); leg(144, 176, 0.1);
      for (let b = -44; b <= 44; b++) for (let a = -44; a <= 40; a++) { const g = Math.atan2(b, a), d = Math.hypot(a, b) / (34 + Math.sin(g * 15) * 4); if (d < 1) L.put(178 + a, 130 + b, pick(MANE, 0.6 + (b / 44 + 0.5) * 1.5 + Math.sin(g * 21 + d * 6) * 0.7, a + 50, b + 50)); }
      R.sevenHeads(L, 178, 122, { soft: true, n, spread: [-0.8, 1.35], len: 88, r: 14, s: 1.2, dir: 1, cols: FUR, mane: MANE, kind: 'lion', crowns: false, each(i, hx, hy) {
        // a crown on every horn, and a name of blasphemy on every head; the third had a wound that is healed
        for (const h of i < 3 ? [-4.4, 1.4] : [-1.6]) for (let a = -3; a <= 3; a++) for (let q = 0; q < (Math.abs(a) % 3 === 0 ? 5 : 3); q++) L.glow(hx + h * 1.2 + a, hy - 24 - q, [1, 0.8, 0.36], 0.95);
        for (let a = 0; a < 5; a++) L.put(hx - 2 + a, hy - 9 + (a % 2), 0x20101c); if (i === 3) for (let q = 0; q < 12; q++) L.glow(hx - 6 + q * 0.5, hy - 8 + q, [0.96, 0.4, 0.34], 0.9);
      } });
      return L;
    });
  }
  // the same layer with its glow turned into plain colour, for D.heel, which keeps no glow
  const asPaint = (k, L) => { const M = k.layer(L.w, L.h); for (let i = 0; i < L.alb.length; i++) M.alb[i] = Math.min(1, L.alb[i] + L.emis[i]); M.mask.set(L.mask); return M; };
  const cycle = (f, F, t, x, y, o) => f.layer(F[Math.floor(D.mod(t, 1) * F.length)], 1, { x: Math.round(x), y: Math.round(y), ...o });

  // ---------------------------------------------------------------- a great wonder in heaven
  function paintSign(k) {
    const sun = k.layer(200, 200), moon = k.layer(120, 40), hills = k.layer(560, 60), GOLD = [0xfffce8, 0xfff0b0, 0xfcd070, 0xe49c48, 0xb06838, 0x7c4438];
    for (let y = 0; y < 200; y++) for (let x = 0; x < 200; x++) { const d = Math.hypot(x - 100, y - 100), a = Math.atan2(y - 100, x - 100), ray = 66 + Math.max(0, Math.sin(a * 14)) ** 3 * 30 + Math.max(0, Math.sin(a * 14 + 3.14)) ** 3 * 16; if (d < 63) sun.glow(x, y, d < 44 ? [1, 0.95, 0.68] : d < 54 ? [1, 0.88, 0.52] : [1, 0.76, 0.36], 1); else if (d < ray && 1.2 - (d - 60) / (ray - 60) > bayer(x, y)) sun.glow(x, y, [1, 0.74, 0.34], 0.95); }
    for (let y = 0; y < 40; y++) for (let x = 0; x < 120; x++) { const u = (x - 60) / 58, d = Math.hypot(u, (y + 16) / 52), e = Math.hypot(u * 1.02, (y + 30) / 50); if (d < 1 && e > 1) moon.glow(x, y, D.rgb(pick([0xffffff, 0xe8ecf4, 0xb8c4dc, 0x8c9cc4], (y / 40) * 2.4 + vnoise(x / 6, y / 5, 811), x, y)), 1); }
    D.paintRange(hills, { ridge: D.ridge(812, 40, 24, 100, 0.45), cols: [0x5c5080, 0x3c3464, 0x28244c, 0x1a1838], grain: 26, seed: 812 });
    const woman = (arms) => { const L = k.layer(110, 140); R.robed(L, 55, 134, 122, { cols: [0xffffff, 0xfff4cc, 0xf8d890, 0xe0a864, 0xb07850], hair: [0x8c5c44, 0x5c3a34, 0x3c262c], girdle: false, folds: 11, sleeve: 1.2, arms }); return L; };
    return { sun, moon, hills, hold: woman([[[10, -95, 7], [22, -76, 6], [6, -62, 4.4]], [[-10, -95, 7], [-22, -76, 6], [-5, -66, 4.4]]]), up: woman([[[10, -95, 7], [28, -104, 6], [36, -128, 4]], [[-10, -95, 7], [-28, -104, 6], [-36, -128, 4]]]) };
  }
  function sign(f, s, A, t, v, n) {
    const S = A.sign, P = f.at(1), X = n >= 3 ? 372 : 250, x = Math.round(s.track('womanX', X, 3)), y = 196, come = s.track('dragon', n >= 3 ? 1 : 0, 3);
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 1);
    f.layer(S.sun, 1, { x: x - 100, y: y - 164 - 6 }); f.layer(S.moon, 1, { x: x - 60, y: y - 12 }); f.light(x, y - 70, 150, 0.35, 1);
    const up = n === 5 && v > 1.6; f.layer(up ? S.up : S.hold, 1, { x: x - 55, y: y - 134 + (n === 2 ? Math.round(Math.sin(v * 2.4) * 1.5) : 0) });
    for (let i = 0; i < 12; i++) { const a = Math.PI + (i + 0.5) / 12 * Math.PI, sx = Math.round(x + Math.cos(a) * 24), sy = Math.round(y - 116 + Math.sin(a) * 21), k = n === 1 ? clamp((v - 0.6 - i * 0.2) / 0.4, 0, 1) : 1; for (let q = -2; q <= 2; q++) { P.glow(sx + q, sy, [1, 1, 1], k * (1.3 - Math.abs(q) * 0.3)); P.glow(sx, sy + q, [1, 1, 1], k * (1.3 - Math.abs(q) * 0.3)); } }
    if (come > 0.01) { cycle(f, A.dragon, t * 0.32, lerp(-330, n === 4 ? 14 : 0, come) + Math.sin(t * 0.8) * 3, 6 + Math.sin(t * 1.1) * 3); f.light(150, 130, 190, 0.45 * come, 1); }
    if (n === 5) { const u = smooth(clamp((v - 1.4) / 4, 0, 1)), cx = Math.round(lerp(x, x - 6, u)), cy = Math.round(lerp(y - 66, -20, u)); for (let a = -5; a <= 5; a++) for (let b = -7; b <= 7; b++) { const d = Math.hypot(a / 5, b / 7.4); if (d < 1) P.glow(cx + a, cy + b, b < -2 && Math.abs(a) < 3 ? [0.96, 0.74, 0.54] : d > 0.76 ? [0.9, 0.86, 0.8] : [1, 1, 1], 1.1); } f.light(cx, cy, 60, 0.9, 1); A.caught = clamp((v - 1) / 1.4, 0, 1); }
    f.layer(S.hills, 1, { x: -40, y: 216 }); D.person(P, 210, 262, { who: 'patmosJohn', dir: n >= 3 && v < 3 ? -1 : 1, look: 'up', hand: n === 3 && v > 1 ? [4, -22] : null }); f.light(210, 250, 40, 0.7, 1);
    A.sweep = n === 4 ? v : -1;
  }

  // ---------------------------------------------------------------- the wilderness
  function paintWild(k) {
    const C = [0xffd8a0, 0xf0a070, 0xc87058, 0x944c4c, 0x643444, 0x40243a], far = k.layer(600, 130), wall = k.layer(560, 270), land = k.layer(560, 110);
    const mesa = R.through([[0, 60], [60, 56], [70, 94], [150, 100], [160, 40], [260, 36], [272, 84], [360, 90], [372, 52], [470, 50], [480, 100], [600, 104]], 1.6, 821);
    D.paintRange(far, { ridge: mesa, cols: [0xf8c8a0, 0xd8988c, 0xac7484, 0x845c78], foot: 0xf4d0a4, grain: 13, strata: 11, light: 1, seed: 822 });
    // two walls of banded rock; in the right one, a green place cut into the foot of it
    for (let y = 0; y < 270; y++) for (let x = 0; x < 560; x++) { const sx = x - 40, L = 96 - y * 0.05 + Math.sin(y / 19) * 9 + Math.sin(y / 5) * 2, Rr = 344 - (y > 120 ? (y - 120) * 0.12 : 0) + Math.sin(y / 23 + 2) * 10 + Math.sin(y / 6) * 2; if (sx > L && sx < Rr) continue; const e = sx <= L ? L - sx : sx - Rr, nook = Math.hypot((sx - 416) / 46, Math.min(0, y - 214) / 58); if (sx > 370 && sx < 462 && y < 226 && nook < 1) { wall.put(x, y, pick([0x945050, 0x643848, 0x40283c, 0x281c30], 0.4 + nook * 2 + (y < 180 ? 0.4 : 0), x, y)); continue; } const band = y + Math.sin(sx / 40) * 5 + vnoise(sx / 18, y / 9, 823) * 6; wall.put(x, y, pick(C, 1.5 + clamp(e / 110, 0, 1) * 2 + (h2(Math.floor(band / 13), 4) - 0.5) * 1.3 + (D.mod(band, 13) < 2 ? 0.9 : 0) + (vnoise(sx / 4, y / 9, 824) - 0.5) * 0.9 - (e < 3 ? 1.4 : 0), x, y)); }
    D.paintLand(land, { top: 180, line: (x) => 206 + Math.sin(x / 60) * 4, bottom: 290, seed: 825, cols: [0xfcd8a0, 0xe4a878, 0xbc7c60, 0x885450, 0x5c3a44], marks: [['ripple', 5, [0xffe8bc, 0xd8986c, 0x945c50]], ['stone', 2.4, [0xffe8c4, 0xb87860, 0x6c4448]]] });
    return { far, wall, land, palm: D.paintPlant(k, 'date', 826, 0.62), bush: D.paintPlant(k, 'broom', 827, 0.8, [0xd8e08c, 0x94ac5c, 0x5c7c44, 0x3c5838]) };
  }
  function wild(f, s, A, t, v, n) {
    const W = A.wild, P = f.at(1), cast = {}, gap = s.track('gape', n === 16 ? (v < 0.8 ? 0 : 1) : 0, 1.6), NX = 410, NY = 226;
    f.camera(0); D.shine(f, n === 6 ? 210 : 226, n === 6 ? 62 : 122, { r: n === 6 ? 10 : 17, halo: 170, cols: n === 6 ? undefined : [0xffe8a0, 0xff9c58] });
    f.layer(W.far, 0.3, { x: -60, y: 84 }); f.layer(W.land, 1, { x: -40, y: 180 }); f.layer(W.wall, 1, { x: -40 });
    // the place prepared for her: palms, green ground and a spring
    for (let i = 0; i < 260; i++) { const x = NX - 44 + h2(i, 828) * 96, y = 218 + h2(i, 829) * 22 * Math.sin((x - NX + 46) / 98 * 3.14); P.rect(x, y, 1, 2, [0xd0dc7c, 0x8cac54, 0x5c8448][i % 3]); } P.ellipse(NX + 26, 234, 15, 4, (x, y) => (Math.sin(x / 3 + t * 2) > 0.7 ? 0xffffff : 0x5cb0b8)); D.place(f, W.palm, 384, 224); D.place(f, W.bush, 446, 226); f.light(NX, 206, 74, 0.45, 1);
    // the flood, out of the serpent's mouth; and the crack that drinks it
    const run = n === 15 ? clamp((v - 1) / 3.6, 0, 1) : n === 16 ? 1 - smooth(clamp((v - 2.4) / 3, 0, 1)) * 0.92 : 0, reach = n === 15 ? lerp(120, 344, run) : lerp(120, 262, clamp(run * 4, 0, 1)), high = n === 15 ? 1 : run;
    if (gap > 0) for (let x = 214; x < 312; x++) { const u = (x - 262) / 50, w = gap * 13 * Math.sqrt(Math.max(0, 1 - u * u)) * (0.8 + h2(x >> 2, 5) * 0.4), c = 240 + Math.sin(x / 7) * 3; for (let y = c - w; y <= c + w; y++) P.put(x, y, y < c - w + 2 ? 0xffd8a0 : pick([0x642c34, 0x341a28, 0x180e1a, 0x08060c], (y - c + w) / 6, x, y)); }
    if (run > 0.03 && (n === 15 || n === 16)) for (let x = n === 15 ? 118 : 96; x < reach; x++) { const u = clamp((reach - x) / 60, 0, 1) * (n === 15 ? clamp((x - 112) / 44, 0.12, 1) : clamp((x - 90) / 60, 0.1, 1)), base = 252 - 6 * clamp((x - 120) / 200, 0, 1), top = base - (10 + 32 * u ** 0.6 * high + Math.sin(x / 11 - t * 9) * 4 + Math.sin(x / 4 - t * 13) * 2), low = base + 5 + Math.sin(x / 13) * 3 + h2(x >> 1, 9) * 3; for (let y = top; y < low; y++) { const d = (y - top) / Math.max(1, low - top); P.put(x, y, d < 0.1 || y > low - 1.5 || (d < 0.4 && Math.sin(x / 5 - t * 14 + y) > 0.75) ? 0xf4fcf4 : pick([0x9cd4cc, 0x5ca4ac, 0x3c7890, 0x2c5470], d * 3.4 + Math.sin(x / 9 - t * 10 + y / 4) * 0.5, x, y)); } }
    if (n === 15) for (let i = 0; i < 74; i++) { const q = i / 74, k = clamp((v - 0.6) * 2, 0, 1); if (q > k) break; const x = lerp(114, 146, q), y = lerp(160, 250, q * q); for (let w = -3 - q * 7; w <= 3 + q * 7; w++) P.put(x + w, y, Math.sin(w * 1.4 + i / 4 - t * 14) > 0.2 ? 0xf4fcf4 : 0x5ca4ac); }
    if (n === 13 || n >= 15) { const at = s.track('stalk', n === 13 && v < 0.5 ? 0 : 1, 3); cycle(f, A.dragonSmall, t * 0.4, lerp(-190, -34, at), 116); f.light(80, 200, 110, 0.5, 1); }
    // the woman; and with the wings of a great eagle
    const fly = n === 14 ? smooth(clamp((v - 1.4) / 4.6, 0, 1)) : 0, x = n === 13 ? (v < 1.5 ? 236 : 300) : n === 14 ? lerp(300, NX - 6, fly) : NX - 6, y = n === 14 ? Math.round(lerp(240, NY, fly) - Math.sin(fly * 3.14) * 104) : n === 13 ? 240 : NY;
    if (n === 14) { const k = clamp(v / 1.2, 0, 1); R.wings(f.at(1, { reveal: k }), Math.round(x), y, 1.9, 1, 1, t * (fly > 0 && fly < 1 ? 4 : 1), [0xf4d8a0, 0xb88850, 0x7c5438, 0x4c3430]); D.person(D.scaled(P, Math.round(x), y, 1.5), Math.round(x), y, { who: 'dragonWoman', dir: 1, look: 'up' }); f.light(x, y - 20, 70, 0.8, 1); }
    else { const scale = 1.5; cast.dwoman = { person: 'dragonWoman', scale, x: Math.round(x), y, dir: n === 13 && v < 1.5 ? -1 : n >= 15 ? -1 : 1, pose: n === 6 && v > 1.2 ? 'sit' : 'stand', look: n === 6 ? 'up' : 'ahead', hand: n === 6 && v > 2 ? [8, -12] : null, held: n === 6 && v > 2 ? (Q, a, b) => { Q.ellipse(a, b - 2, 5, 3, 0xe8b468); Q.ellipse(a - 1, b - 3, 3, 1, 0xffe4a0); } : undefined }; D.drawCast(f, s, A.mem, cast, { dwoman: 300 }); f.light(x, y - 20, 60, 0.7, 1); }
    A.crack = gap;
  }

  // ---------------------------------------------------------------- there was war in heaven
  function paintWar(k) {
    const heap = (seed, n, y0, y1, dim, C) => { const L = k.layer(620, 250), Q = []; for (let i = 0; i < n; i++) { const x = h2(i, seed) * 620; Q.push([x, lerp(y0, y1, h2(i, seed + 1)) + Math.sin(x / 70 + seed) * 16, 15 + h2(i, seed + 2) * 22, dim + h2(i, seed + 3) * 0.8]); } Q.sort((a, b) => a[1] - b[1]); R.billows(L, Q, 360, -60, C, { base: 1.9 }); return L; };
    const C = [0xfffcec, 0xfce0b4, 0xf0b494, 0xc48494, 0x8c6490, 0x5c4c7c];
    return { back: heap(831, 90, 60, 180, 0.2, C), front: heap(835, 110, 90, 190, 0.5, C), michael: R.angel(k, 104, { cols: [0xffffff, 0xffeeb4, 0xf0c060, 0xb47c40, 0x7c5038], feathers: [0xffffff, 0xfff0c0, 0xf4c878, 0xb88050, 0x7c5048], raise: -1.05, arms: [[[8, -81, 5], [24, -88, 5], [36, -98, 3.4]], [[-8, -81, 5], [4, -70, 5], [16, -80, 3.4]]].map((a) => a.map((p) => p.map((q) => q / 104))) }), host: R.angel(k, 52, { raise: -0.9 }), abyss: null };
  }
  function war(f, s, A, t, v, n) {
    const W = A.war, P = f.at(1), cast2 = n === 9 ? smooth(clamp((v - 0.6) / 4, 0, 1)) : 0;
    f.camera(0); if (n >= 10 && n <= 11) D.shine(f, 240, 96, { r: 22, halo: 260 }); else D.overcast(f);
    if (n === 12) { // the sea and the land under it, and a dark thing gone down there
      D.drawSea(f, t, 196, [0xf0a878, 0x7c4c58, 0x4c3448, 0x2c2034], 0.6); f.layer(A.sign.hills, 1, { x: -30, y: 168, clipBottom: 208 }); cycle(f, A.dragonSmall, t * 0.5, 60 + Math.sin(t * 0.5) * 8, 104); f.light(130, 190, 130, 0.7, 1); }
    f.layer(W.back, 0.5, { x: -80 + Math.round(Math.sin(t * 0.16) * 8), y: n === 12 ? -76 : 74 });
    const M = W.michael;
    if (n <= 9) {
      const press = n === 7 ? smooth(clamp(v / 3, 0, 1)) * 20 : n === 8 ? 20 + clamp(v / 4, 0, 1) * 40 : 60;
      if (n < 9) cycle(f, A.dragon, t * 0.6, -14 - press + Math.sin(t * 1.7) * 4, 26 + Math.sin(t * 2) * 3);
      else { const L = A.dragonFall; if (cast2 < 1) f.layer(L, 1, { x: Math.round(lerp(-50, 60, cast2)), y: Math.round(lerp(26, 300, cast2 ** 1.6)) }); }
      f.light(130, 150, 150, 0.4 * (1 - cast2), 1);
      [[446, 100], [410, 226], [466, 176], [398, 54]].forEach(([x, y], i) => { const L = W.host, dx = n === 7 ? (1 - clamp((v - i * 0.3) / 1.4, 0, 1)) * 120 : 0; f.layer(L, 1, { x: Math.round(x - press * 0.7 + dx - L.w / 2 + Math.sin(t * 1.4 + i) * 3), y: Math.round(y - L.h + 40) }); });
      const mx = Math.round(330 - press * 0.9 + Math.sin(t * 1.9) * 3), my = 212; f.layer(M, 1, { x: mx - M.w / 2, y: my - M.h }); f.light(mx, my - 60, 110, 0.35, 1);
      // his spear, leading down and left
      for (let j = -30; j < 78; j++) { const px = mx - 8 - j * 0.86, py = my - 84 + j * 0.34; for (let w = 0; w < 3; w++) P.glow(px, py + w, j > 62 ? [1, 1, 1] : [[1, 0.94, 0.6], [0.96, 0.74, 0.34], [0.66, 0.42, 0.22]][w], j > 62 ? 1.2 : 0.95); if (j > 62) for (let w = -(78 - j) * 0.2; w < (78 - j) * 0.2 + 2; w++) P.glow(px, py + w, [1, 1, 0.94], 1.2); }
    }
    if (n === 10 || n === 11) {
      f.layer(W.front, 1, { x: -70, y: 96 });
      const N = n === 10 ? 20 : 26; D.drawCrowd(f, s, A.mem, 'brethren', 26, (i) => (i >= N ? null : { x: 40 + (i % 13) * 33 + Math.round(h2(i, 841) * 12), y: Math.round(202 + Math.floor(i / 13) * 26 + Math.sin(i * 1.3) * 7), dir: i % 13 < 6 ? 1 : -1, cloth: WHITE, look: 'up', hand: n === 10 && v > 1 + h2(i, 842) * 2 ? [5, -21] : n === 11 && v > 0.8 ? [4, -15] : null })); 
      if (n === 11) { R.lamb(P, 240, 172, 1.5, -1, t); f.light(240, 150, 80, 0.2, 1); } f.light(240, 120, 260, 0.3, 1);
    } else f.layer(W.front, 1, { x: -70 + Math.round(Math.sin(t * 0.2) * 6), y: n === 12 ? -118 : 118 });
    if (n === 12) for (let i = 0; i < 9; i++) { const x = 40 + i * 50, y = 66 + Math.round(Math.sin(i * 1.9) * 8); R.wings(P, x, y, 1, i % 2 ? 1 : -1, 1, t * 2 + i); D.person(P, x, y, { who: 'angel', cloth: WHITE, dir: i % 2 ? 1 : -1, figure: 'crowd', hand: v > 0.8 + i * 0.1 ? [5, -20] : null }); }
    A.fallAt = n === 9 && cast2 > 0 && cast2 < 1 ? cast2 : -1;
  }

  // ---------------------------------------------------------------- the sand of the sea
  const SHORE = (x) => 214 + Math.sin(x / 47) * 5 + (x - 240) * 0.03;
  function paintBeach(k) {
    const sand = k.layer(560, 80); D.paintLand(sand, { top: 200, line: (x) => SHORE(x - 40), bottom: 290, seed: 851, cols: [0xdcd0a0, 0xb8a47c, 0x8c7c6c, 0x605860, 0x403e50], marks: [['ripple', 8, [0xf0e4b8, 0xa89478, 0x605860]], ['stone', 1.6, [0xf4e8c8, 0x9c8c7c, 0x504c58]]] }); return { sand };
  }
  function beach(f, s, A, t, v, n, c) {
    const P = f.at(1), rise = s.track('beastUp', c === 12 ? 0 : n === 1 ? (v < 0.4 ? 0 : 1) : 1, 4.4), cast = {}, saints = c === 13 && n >= 7;
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, saints && n >= 8 ? 0.4 : 0.2);
    const calm = n >= 8 && c === 13; D.drawSea(f, t, 168, calm ? [0xfff0c0, 0x7c9ca0, 0x4c7080, 0x2c4c60] : [0xd8e0c0, 0x5c706c, 0x3c5058, 0x243440], 0.6);
    // up out of the water, streaming
    if (rise > 0.01) { const y = Math.round(lerp(236, 4, rise)), x = 108; cycle(f, A.beast, t * 0.3, x + Math.sin(t * 0.6) * 3, y, { clipBottom: 206, tint: n === 9 || n === 10 ? [0.4, 0.44, 0.54] : [1, 1, 1] }); f.light(270, 120, 190, 0.8, 1);
      for (let i = 0; i < 90; i++) { const a = h2(i, 852) * 200 + 130, w = Math.sin(t * 4 + i); P.rect(a, 203 + w * 2 + (i % 3) * 2, 6, 1, 0xf0f8f0); } }
    if (c === 12) { cycle(f, A.dragonSmall, t * 0.5, 14 + Math.sin(t * 0.9) * 4, 98); f.light(90, 180, 130, 0.6, 1); }
    f.layer(A.beach.sand, 1, { x: -40, y: 200 });
    if (c === 13 && n >= 2 && n <= 5) { cycle(f, A.dragonSmall, t * 0.4, -30 + (n === 2 ? 0 : -8), 116); f.light(70, 214, 100, 0.6, 1); }
    if (c === 13 && n === 2) { const k = clamp((v - 1.4) / 1.4, 0, 1); for (let i = 0; i < 90 * k; i++) { const u = i / 90, x = lerp(150, 288, u), y = lerp(186, 118, u) - Math.sin(u * 3.14) * 26 + Math.sin(i / 4 - v * 7) * 3; for (let w = -2; w <= 2; w++) P.glow(x, y + w, Math.abs(w) < 1 ? [1, 0.94, 0.6] : [0.96, 0.44, 0.2], 1.1); } f.light(288, 118, 90, k, 1); }
    if (n === 3 && c === 13) { const k = clamp((v - 0.8) / 2, 0, 1); f.light(300, 40, 70, 1.4 * Math.sin(k * 3.14) + 0.4, 1); }
    // all the world wondering after it
    if (c === 13 && n >= 3 && n <= 6) D.drawCrowd(f, s, A.mem, 'wonder', 30, (i) => ({ x: 196 + (i % 10) * 26 + Math.round(h2(i, 853) * 14), y: 230 + Math.floor(i / 10) * 13 + Math.round(h2(i, 854) * 5), dir: -1, look: 'up', pose: n >= 4 && v > 0.8 + h2(i, 855) * 1.5 ? 'kneel' : 'stand', hand: n === 3 && v > 1 + h2(i, 856) * 2 ? [5, -20] : n === 4 && v > 1 ? [6, -15] : null }));
    if (c === 13 && (n === 5 || n === 6)) { const k = clamp((v - 0.6) / 0.8, 0, 1); for (let r = 0; r < 4; r++) { const u = D.mod(v * 0.5 + r / 4, 1), R0 = 10 + u * 170; for (let a = 0; a < 120; a++) { const g = -2.6 + a / 120 * 2.6; const x = 330 + Math.cos(g) * R0, y = 78 + Math.sin(g) * R0 * 0.6; if (k * (1 - u) > bayer(Math.round(x), Math.round(y))) P.glow(x, y, [0.9, 0.3 + (n === 6 ? 0.2 : 0), 0.24], 0.9); } } if (n === 6) { for (let b = -16; b <= 16; b++) for (let a = -58; a <= 58; a++) { const d = Math.hypot(a / 58, b / 16); if (1 - d > bayer(a + 90, b + 60) * 0.8) P.glow(62 + a, 46 + b, d < 0.35 ? [1, 1, 0.9] : [1, 0.92, 0.66], 1); } f.light(62, 46, 90, 0.7, 1); } }
    // the saints, few, with their faces to it
    if (saints || c === 12) { const N = [['saA', 'noah', 356], ['saB', 'ruth', 382], ['saC', 'cainan', 404], ['saD', 'jochebed', 430], ['saE', 'boaz', 338]];
      N.forEach(([key, person, x], i) => { const back = c === 13 && n === 7 && v > 2 ? 18 : 0; cast[key] = { person, scale: 1.5, cloth: c === 13 && n >= 8 ? WHITE : undefined, x: x + back, y: 246 + (i % 3) * 6, dir: -1, look: n === 10 ? 'up' : 'ahead', pose: c === 13 && n === 7 && v > 2.4 && i % 2 ? 'kneel' : c === 13 && n === 10 && v > 1 ? 'kneel' : 'stand', hand: c === 13 && n === 9 && v > 0.8 + i * 0.3 ? [3, -26] : null }; }); f.light(384, 230, 90, n === 7 ? 0.5 : 0.85, 1); }
    if (c === 13 && n === 7) D.drawCrowd(f, s, A.mem, 'spears', 10, (i) => ({ scale: 1.5, x: v < 0.6 ? 190 - i * 12 : 218 + (i % 5) * 21 + (i > 4 ? 11 : 0), y: 236 + Math.floor(i / 5) * 14 + (i * 3) % 5, dir: 1, hold: 'staff', cloth: [0x7c4448, 0x502c3c, 0x301e2c], turban: [0xc8ccd8, 0x74809c] }));
    if (c === 13 && n === 8) { D.drawCrowd(f, s, A.mem, 'wonder', 30, (i) => ({ x: 40 + (i % 10) * 24 + Math.round(h2(i, 853) * 14), y: 232 + Math.floor(i / 10) * 13 + Math.round(h2(i, 854) * 5), dir: 1, look: 'up', pose: 'kneel' })); const o = clamp((v - 1) / 1.4, 0, 1); R.book(P, 400, 176, 0, o, 1.1); f.light(400, 180, 80, 0.8 * o, 1); }
    if (c === 13 && n <= 2) { cast.bjohn = { person: 'patmosJohn', x: 400, y: 246, dir: -1, look: 'up', hand: n === 1 && v > 2 ? [4, -22] : null }; f.light(400, 234, 44, 0.8, 1); }
    D.drawCast(f, s, A.mem, cast, { saA: 356, saB: 382, saC: 404, saD: 430, saE: 338, bjohn: 400 }, { fade: 0.8 });
    A.rising = c === 13 && n === 1 ? clamp(v / 4.4, 0, 1) : 0;
  }

  // ---------------------------------------------------------------- the image
  function paintImage(k) {
    const C = [0xffd890, 0xd89458, 0x9c5c4c, 0x643c48, 0x3c2840, 0x241a30], hall = k.layer(480, 270), stat = k.layer(150, 220), hoof = k.layer(120, 110), S = [0xb49cac, 0x7c6884, 0x544868, 0x38304e, 0x241f38, 0x161428];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const d = Math.abs(x - 250);
      if (y >= 208) { const p = (y - 208) / 62; hall.put(x, y, pick(S, 1.3 + clamp(Math.hypot((x - 250) / 190, (p - 0.3)) * 1.8, 0, 3) + (D.mod((x - 250) / (1 + p) + 600, 34) < 1 || D.mod(Math.sqrt(p) * 5, 1) < 0.08 ? 0.7 : 0), x, y)); continue; }
      const pyl = d > 128 && d < 206 - (208 - y) * 0.06 && y > 34, low = d >= 200 && y > 118;
      if (pyl || low) hall.put(x, y, pick(S, (pyl ? 1.9 : 3) + (d - 128) / 80 + (h2(Math.floor((x + (Math.floor(y / 14) % 2) * 16) / 32), Math.floor(y / 14)) - 0.5) * 0.7 + (y % 14 === 0 || (x + (Math.floor(y / 14) % 2) * 16) % 32 === 0 ? 0.6 : 0) - (pyl && y < 42 ? 1.4 : 0), x, y));
    }
    // the image: seated like a king of Babylon, all of gilt bronze, its face a lion's
    for (let y = 176; y < 220; y++) { const w = 58 + Math.floor((y - 176) / 11) * 5; for (let x = -w; x <= w; x++) stat.put(75 + x, y, pick(S, 1 + (x + w) / w * 0.8 + ((y - 176) % 11 < 2 ? -0.9 : 0), x + 80, y)); }
    R.robed(stat, 75, 180, 142, { cols: C.map((c) => c), folds: 15, sleeve: 1.1, skin: 0xd89458, arms: [[[11, -111, 9], [28, -88, 8], [10, -78, 6]], [[-11, -111, 9], [-28, -88, 8], [-12, -72, 6]]] });
    for (let y = 40; y < 180; y++) for (const x of [58, 59, 60]) stat.put(x, y, pick(C, x - 57.6 + (y % 20 < 2 ? 1 : 0), x, y)); R.limb(stat, [[59, 40, 6], [59, 34, 3]], C, -0.3); // a sceptre
    for (let y = 70; y < 180; y++) for (let x = 20; x < 130; x++) { const p = (y * 150 + x) * 3; if (stat.mask[p / 3] && (y % 26 === 0 || y > 172)) { stat.alb[p] *= 0.7; stat.alb[p + 1] *= 0.66; stat.alb[p + 2] *= 0.8; } }
    for (let b = -30; b <= 28; b++) for (let a = -28; a <= 28; a++) { const g = Math.atan2(b, a), d = Math.hypot(a, b) / (24 + Math.sin(g * 14) * 2.4); if (d < 1) stat.put(75 + a, 50 + b, pick(C, 1 + d * 2.4 + Math.sin(g * 18) * 0.6, a + 60, b + 60)); } R.limb(stat, [[75, 46, 14], [75, 56, 10]], C, 0); R.limb(stat, [[75, 58, 7.5], [75, 62, 6.5]], C, -0.4); stat.rect(71, 54, 9, 3, 0x3c2840); stat.rect(70, 64, 11, 2, 0x3c2840); for (const e of [66, 81]) stat.rect(e, 44, 5, 3, 0x241a30);
    for (let a = -17; a <= 17; a++) for (let j = 0; j < (Math.abs(D.mod(a + 17, 11.3) - 5.6) < 2.6 ? 7 : 13); j++) stat.put(75 + a, 27 - j, pick(C, j < 3 ? 2 : 0.4 + (a + 17) / 22, a + 40, j));
    // the second beast: heavy, shaggy, with the horns of a lamb
    const F = [0xb0a4ac, 0x786c80, 0x50465c, 0x342d42, 0x201c2e]; for (const [x, d] of [[34, 1.3], [78, 1.3], [24, 0.2], [70, 0.2]]) R.limb(hoof, [[x, 74, 9], [x + 2, 92, 6], [x + 1, 103, 5]], F, d); R.limb(hoof, [[26, 60, 21], [56, 58, 23], [76, 52, 19]], F, 0.2, 2.2); R.limb(hoof, [[78, 48, 14], [92, 38, 11]], F, 0.1, 2); R.limb(hoof, [[92, 36, 10], [103, 41, 6.6], [109, 44, 4.6]], F, 0); R.limb(hoof, [[95, 47, 4], [106, 51, 2.6]], F, 1); for (const e of [0, 6]) R.limb(hoof, [[88 + e, 27, 3.4], [82 + e, 19, 2.8], [86 + e, 12, 1.8], [91 + e, 14, 0.9]], [0xfff0d0, 0xd8bc98, 0x94786c], 0); for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) hoof.glow(97 + a, 35 + b, [1, 0.6, 0.2], 1.25);
    return { hall, stat, hoof };
  }
  function image(f, s, A, t, v, n) {
    const G = A.image, P = f.at(1), X = 250, made = s.track('made', n >= 14 && !(n === 14 && v < 0.8) ? 1 : 0, 3), alive = s.track('alive', n === 15 && v > 1 ? 1 : n > 15 ? 0.6 : 0, 1.6), from = s.track('hoofUp', n === 11 && v < 0.5 ? 0 : 1, 3), cast = {};
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 0.6); f.layer(G.hall, 1);
    if (made > 0.01) { f.layer(G.stat, 1, { x: X - 75, y: 4, clipBottom: 226, reveal: 1, grow: made }); if (alive > 0) { for (const e of [-9, 6]) for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) P.glow(X + e + a, 48 + b, [1, 0.44 + 0.2 * Math.sin(t * 5), 0.16], alive * 1.3); const g = Math.max(0, Math.sin(v * 5)) * (n === 15 ? 1 : 0); for (let a = -5; a <= 5; a++) for (let b = 0; b < 2 + g * 3; b++) P.glow(X + a, 68 + b, [1, 0.5, 0.2], alive); f.light(X, 54, 90, alive * 0.9, 1); } }
    for (const x of [126, 374]) { P.rect(x - 8, 196, 17, 4, 0xd89058); P.rect(x - 2, 200, 5, 14, 0x74484c); D.fire(P, t + x, x, 196, 7, 22, 1); f.light(x, 186, 130, 0.9, 1); }
    const hx = n <= 13 ? 60 : 24; if (from > 0.02) { const x = Math.round(s.track('hoofX', hx, 2)); f.layer(G.hoof, 1, { x: x - 20, y: Math.round(lerp(232, 126, from)), clipBottom: 230 }); if (from < 1) for (let i = 0; i < 26; i++) P.poly([[x + h2(i, 861) * 110 - 24, 230 - h2(i, 862) * 16 * from], [x + h2(i, 861) * 110 - 16, 231], [x + h2(i, 861) * 110 - 28, 232]], 0x7c6884); f.light(x + 70, 160, 60, 0.7, 1); }
    // fire out of the sky, for people to see
    if (n === 13) { const k = clamp((v - 0.8) / 0.7, 0, 1); for (let y = 0; y < 214 * k; y++) { const w = 5 + Math.sin(y / 9 - v * 16) * 2 + (y > 190 ? (y - 190) * 0.7 : 0), c = X + Math.sin(y / 23 + v * 3) * 5; for (let a = -w; a <= w; a++) P.glow(c + a, y, Math.abs(a) < w * 0.35 ? [1, 1, 0.84] : Math.abs(a) < w * 0.7 ? [1, 0.8, 0.36] : [0.96, 0.44, 0.16], 1.1); } f.light(X, 130, 190, k, 1); f.light(X, 214, 130, k, 1); }
    const all = (n === 12 || n === 14 || n === 15 || n === 13);
    if (all) D.drawCrowd(f, s, A.mem, 'gather', 28, (i) => { const side = i % 2 ? 1 : -1, j = i >> 1, stand = n === 15 && (i === 9 || i === 12); return { x: Math.round(X + side * (56 + (j % 7) * 21 + h2(i, 863) * 8)), y: 226 + Math.floor(j / 7) * 18 + Math.round(h2(i, 864) * 7), scale: 1, cloth: stand ? WHITE : undefined, dir: n === 12 ? -1 : -side, look: 'up', pose: stand ? 'stand' : (n === 15 && v > 1.4 + h2(i, 865)) || (n === 12 && v > 1.4 + h2(i, 865)) ? 'kneel' : 'stand', hand: n === 13 && v > 1.2 + h2(i, 866) ? [5, -21] : n === 14 && i % 3 === 0 && v > 0.6 ? [7, -18] : null }; });
    if (n === 11) { cast.ijohn = { person: 'patmosJohn', x: 300, y: 242, dir: -1, look: 'ahead', hand: v > 2 ? [4, -20] : null }; f.light(300, 230, 44, 0.8, 1); }
    // the line before the table, and the mark in the hand or the forehead
    if (n >= 16) {
      const LINE = n === 18 ? 0 : 11; if (LINE) for (let i = 0; i < LINE; i++) { const u = i * 32 - D.mod(v * 7, 32) + (n === 17 ? 40 : 0), x = Math.round(198 + u), done = false; if (x > 470 || x < 176) continue; const WHO = ['pharaoh', 'cainan', 'son', 'ruth', 'lot', 'jared', 'boaz', 'naomi'], who = WHO[D.mod(i + Math.floor(v * 7 / 32), 8)]; D.person(D.scaled(P, x, 250, 1.5), x, 250, { who: D.PEOPLE[who] ? who : 'cainan', figure: 'crowd', dir: -1, pose: 'walk', frame: v * 3 + i, hand: x < 214 ? [8, -14] : null, turban: who === 'pharaoh' ? [0xfff0a0, 0xe0a040] : undefined }); }
      if (n === 16 || n === 17) { P.rect(146, 234, 40, 4, 0x9c6c58); P.rect(149, 238, 4, 16, 0x5c4048); P.rect(179, 238, 4, 16, 0x5c4048); D.person(D.scaled(P, 140, 252, 1.5), 140, 252, { who: 'lot', dir: 1, cloth: [0x9c5c7c, 0x643c5c, 0x3c2844], hand: Math.sin(v * 2) > 0 ? [8, -16] : [8, -20], figure: 'crowd' }); D.fire(P, t, 170, 233, 5, 8, 1); f.light(170, 226, 70, 0.9, 1); if (n === 17) { for (let i = 0; i < 5; i++) { P.ellipse(152 + i * 6, 231, 3, 2, 0xe8b468); } } }
      if (n === 16) for (let i = 0; i < 26; i++) { const x = 60 + i * 15, y = 214 + (i % 3) * 5; if (x > 130 && x < 200) continue; D.person(P, x, y, { who: D.FOLK[i % 16], figure: 'crowd', dir: i % 2 ? 1 : -1, look: 'down' }); const k = clamp((v - 0.8 - h2(i, 867) * 3) / 0.4, 0, 1); P.glow(x + (i % 2 ? 3 : -3), i % 3 ? y - 25 : y - 11, [1, 0.24, 0.2], 1.3 * k); P.glow(x + (i % 2 ? 4 : -4), i % 3 ? y - 25 : y - 11, [1, 0.24, 0.2], 1.3 * k); }
      if (n === 17) { cast.none1 = { person: 'noah', scale: 1.5, x: v > 2 ? 70 : 104, y: 256, dir: v > 2 ? -1 : 1, look: v > 2 ? 'down' : 'ahead', hand: v < 2 ? [8, -15] : null }; cast.none2 = { person: 'jochebed', scale: 1.5, x: v > 2 ? 42 : 80, y: 260, dir: v > 2 ? -1 : 1, look: 'down' }; f.light(74, 234, 50, 0.5, 1); }
      if (n === 18) {
        // six hundred threescore and six, counted out in lights on the stones, and a man bending over them
        for (let g = 0; g < 3; g++) for (let i = 0; i < 6; i++) { const k = clamp((v - 0.6 - g * 0.9 - i * 0.13) / 0.3, 0, 1), x = 196 + g * 46 + (i % 3) * 9, y = 238 + Math.floor(i / 3) * 9; for (let a = -2; a <= 2; a++) for (let b = -1; b <= 1; b++) P.glow(x + a, y + b, [1, 0.42 + b * 0.1, 0.22], k * 1.1); if (k > 0) f.light(x, y, 18, 0.3 * k, 1); }
        cast.counts = { person: 'noah', scale: 1.5, x: 346, y: 254, dir: -1, look: 'down', pose: 'kneel', hand: v > 0.8 ? [8, -8] : null }; f.light(340, 236, 50, 0.6, 1);
      }
    }
    D.drawCast(f, s, A.mem, cast, { ijohn: 300, none1: 104, none2: 80, counts: 346 }, { fade: 0.8 }); A.hoofDust = n === 11 ? 1 - from : 0;
  }

  D.scene({
    id: 'dragon',
    textArea: 'top',
    verses: {
      '12:1': 'A woman stands in the night sky, clothed with the sun, the moon under her feet, and twelve stars round her head.',
      '12:2': 'She is with child, and cries out, holding herself.',
      '12:3': 'Another sign: a great red dragon comes into the sky, with seven heads and seven crowns.',
      '12:4': 'Its tail sweeps down a third of the stars. It waits in front of her for the child.',
      '12:5': 'The child is born, and is caught up in light, out of its reach.',
      '12:6': 'Far off in a red wilderness there is a green place ready for her, and she is fed.',
      '12:7': 'War in heaven. Michael comes on through the clouds with his angels, spear down.',
      '12:8': 'The dragon gives ground.',
      '12:9': 'It is thrown out, and goes down through the clouds burning.',
      '12:10': 'The sky is clean and full of light. A great voice, and all of them lift their hands.',
      '12:11': 'Among them stands the Lamb; it was by him they overcame.',
      '12:12': 'Above, the angels are glad. Below, over a dark sea, the dragon has come down in its rage.',
      '12:13': 'It hunts the woman through the canyon.',
      '12:14': 'She is given the wings of a great eagle, and flies to her place among the rocks.',
      '12:15': 'The serpent pours a river out of its mouth after her.',
      '12:16': 'The earth opens its mouth and drinks the river down.',
      '12:17': 'The dragon goes off along the shore, after the rest of her children.',
      '13:1': 'John stands on the sand. A beast rises out of the sea, seven heads and ten crowned horns.',
      '13:2': 'It has a leopard’s coat, a bear’s feet, a lion’s mouths. The dragon gives it his power.',
      '13:3': 'One of its heads had been wounded to death, and is healed. Everyone comes to stare.',
      '13:4': 'They go down on their knees to it. Who can fight with it?',
      '13:5': 'All its mouths speak, and the sound goes out over the water.',
      '13:6': 'It shouts at heaven itself, where a light is showing.',
      '13:7': 'Spearmen come against the few who will not kneel, and they are beaten down.',
      '13:8': 'The whole earth bows; but a book is open over the few, with names in it.',
      '13:9': 'If anyone has an ear, let him hear. They stand and listen.',
      '13:10': 'They kneel to wait it out. The beast is only a shadow on the sea now.',
      '13:11': 'Another beast comes up out of the ground, with two horns like a lamb.',
      '13:12': 'It drives the people to their knees before the first.',
      '13:13': 'It makes fire come down out of the sky, while they all look.',
      '13:14': 'It has them build an image: feet, knees, breast, and a crowned head as high as the towers.',
      '13:15': 'The image opens its eyes and speaks. All of them kneel but two.',
      '13:16': 'They are marked, small and great, rich and poor, on the hand or on the forehead.',
      '13:17': 'Two without the mark come to buy bread, and are sent away.',
      '13:18': 'A man kneels to count the number, three times six, burning on the stones.',
    },
    setup(k) {
      const dragon = paintDragon(k), small = dragon.map((L) => R.half(k, L)), beast = paintBeast(k);
      return { mem: {}, dragon, dragonSmall: small, dragonFall: D.heel(k, asPaint(k, dragon[0]), 0.9, 165, 130), beast, sign: paintSign(k), wild: paintWild(k), war: paintWar(k), beach: paintBeach(k), image: paintImage(k), stars: D.makeStars(210, 520, 200) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, [c, n] = s.cur.split(':').map(Number), where = placeOf(c, n);
      A.where = where; A.c = c; A.n = n; A.sweep = -1; A.caught = 0; A.fallAt = -1;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(c, n), { sign: 230, wild: 190, war: 230, beach: 168, image: 200 }[where], 2);
      f.haze = 0.08; f.wash = 0.5; f.warmColor = [1, 0.8, 0.52];
      ({ sign, wild, war, beach, image })[where](f, s, A, t, v, n, c);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, w = A.where, n = A.n;
      if (A.sweep >= 0) for (let i = 0; i < 110; i++) { const a = h2(i, 871) * 1.4, at = v * 0.6 - a; if (at < 0 || at > 1.4) continue; const x = 40 + a * 190 + at * 46 + (h2(i, 886) - 0.5) * 170, y = 20 + h2(i, 872) * 70 + at * at * 170; for (let q = 0; q < 14; q++) { const g = 1 - q / 14; f.add(x - q * 0.5, y - q * 1.7, g, g, g * 0.86); if (q < 4) f.add(x + 1 - q * 0.5, y - q * 1.7, g, g, g * 0.86); } }
      if (A.caught) D.shaft(f, t, 368, 150, A.caught, { spread: 34, lean: -10, color: 0xffffff });
      if (A.fallAt >= 0) { const u = A.fallAt, x = lerp(115, 225, u), y = lerp(156, 430, u ** 1.6); for (let i = 0; i < 420; i++) { const q = h2(i, 873), a = (h2(i, 874) - 0.5) * 130 * (1 - q * 0.5), g = (1 - q) * 0.9; f.add(x - q * 70 + a, y - 20 - q * 190 + Math.sin(t * 9 + i) * 3, g, g * 0.5, g * 0.14); } }
      if (w === 'wild' && A.crack > 0 && v > 1) for (let i = 0; i < 16; i++) { const u = D.mod(h2(i, 875) + t * 0.6, 1); f.puff(262 + (h2(i, 876) - 0.5) * 80, 236 - u * 16, 4 + u * 6, 0.6 * (1 - u) * A.crack, 0xf4e0cc); }
      if (w === 'beach') { if (A.rising > 0 && A.rising < 1) for (let i = 0; i < 160; i++) { const u = D.mod(h2(i, 877) + v * 0.8, 1), x = 130 + h2(i, 878) * 200; f.blend(x, 60 + h2(i, 879) * 60 + u * 100, 0xe8f4ec, 0.8); f.blend(x, 61 + h2(i, 879) * 60 + u * 100, 0xb0c8c4, 0.7); } D.haze(f, t, 160, 214, 0xb8c4b8, 0.16, 10); }
      if (w === 'war' && n !== 12) for (let i = 0; i < 40; i++) f.add(D.mod(h2(i, 880) * 480 + t * 9, 480), 60 + h2(i, 881) * 180, 0.4, 0.34, 0.2);
      if (w === 'image' && A.hoofDust > 0.02) for (let i = 0; i < 14; i++) f.puff(60 + h2(i, 882) * 90, 226 - h2(i, 883) * 20, 9, A.hoofDust * 0.7, 0x7c6884);
      if (w === 'image' && n === 13 && v > 1) for (let i = 0; i < 50; i++) { const u = D.mod(h2(i, 884) + v * 0.7, 1), a = h2(i, 885) * 6.28; f.add(250 + Math.cos(a) * u * 90, 212 - Math.abs(Math.sin(a)) * u * 60, 1 - u, 0.6 * (1 - u), 0.2 * (1 - u)); }
    },
  });
})(globalThis.Diorama);
