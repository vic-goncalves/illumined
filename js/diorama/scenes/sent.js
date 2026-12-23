// Matthew 10. A bare mountaintop above a sea of mist, before dawn: the twelve are called up one by one into the light, and later go
// down by twos. A narrow lane at blue dusk with one door that opens and one that does not. White sheep in a black wood full of eyes.
// A hall of dark columns where one man stands bound before a throne. An almond tree in blossom, with sparrows, and a cup of water.
// Its own: how little light there is, and that it always falls on the one who was sent.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, mixc } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const LANE = new Set([11, 12, 13, 14, 15, 21, 35, 36, 37]), HALL = new Set([17, 18, 19, 20, 22, 28, 32, 33]), ALMOND = new Set([29, 30, 31, 40, 41, 42]);
  const placeOf = (n) => (n === 16 ? 'wolves' : LANE.has(n) ? 'lane' : HALL.has(n) ? 'hall' : ALMOND.has(n) ? 'almond' : 'hill');

  const STEEL = [0xe4e8f0, 0x8c98b0];
  D.PEOPLE.guard = { ...D.PEOPLE.lot, cloth: [0xdc6450, 0xb03c38, 0x742830] };
  D.PEOPLE.governor = { ...D.PEOPLE.haran, cloth: [0xf4ece0, 0xd0c0c0, 0x8c4c7c] };
  D.PEOPLE.householder = { ...D.PEOPLE.noah, cloth: [0xf0b868, 0xc48844, 0x885830] };

  const SKIES = {
    before: { cols: [0x0c1838, 0x1c3058, 0x3c5480, 0x7c84a4, 0xc4a4a4], amb: [0.6, 0.64, 0.84] },
    dawn: { cols: [0x2c4880, 0x6c7ca8, 0xc49ca4, 0xf8bc88, 0xffe0a0], amb: [0.9, 0.8, 0.8] },
    risen: { cols: [0x3c78b8, 0x7cacd0, 0xc0d8d8, 0xf8ecc4, 0xfff4cc], amb: [1.04, 1, 0.92] },
    storm: { cols: [0x24283c, 0x3c4054, 0x5c5c68, 0x7c7478, 0x988884], amb: [0.66, 0.66, 0.76] },
    cleft: { cols: [0x18142c, 0x382440, 0x6c3448, 0xac4c48, 0xe07c50], amb: [0.68, 0.54, 0.6] },
    cross: { cols: [0x48204c, 0x903c50, 0xd86c48, 0xf8a850, 0xffd878], amb: [0.74, 0.5, 0.5] },
    lane: { cols: [0x14285c, 0x28487c, 0x5078a0, 0x90a4b8, 0xdcc0ac], amb: [0.68, 0.72, 0.94] },
    sodom: { cols: [0x200c1c, 0x501828, 0x942c2c, 0xdc5c34, 0xfca04c], amb: [0.66, 0.44, 0.46] },
    wood: { cols: [0x0c2438, 0x184050, 0x2c6068, 0x508484, 0x88aca0], amb: [0.56, 0.7, 0.86] },
    hall: { cols: [0x201828, 0x302030, 0x402838, 0x503040, 0x603848], amb: [0.86, 0.74, 0.8] },
    cold: { cols: [0x101420, 0x181c2c, 0x202438, 0x283044, 0x303850], amb: [0.4, 0.44, 0.56] },
    blossom: { cols: [0x6cacc8, 0x9cccd4, 0xc8e4dc, 0xecf4e0, 0xfcf8e4], amb: [1.04, 1.02, 0.98] },
    welcome: { cols: [0x7898bc, 0xb8b8c8, 0xf0d0bc, 0xfce4b8, 0xfff0c8], amb: [1.04, 0.94, 0.84] },
  };
  const skyOf = (n) => (n <= 6 ? 'before' : n === 7 ? 'dawn' : n <= 10 ? 'risen' : n <= 14 ? 'lane' : n === 15 ? 'sodom' : n === 16 ? 'wood' : n === 21 ? 'lane' : n === 33 ? 'cold' : HALL.has(n) ? 'hall'
    : n <= 25 ? 'storm' : n === 26 ? 'dawn' : n === 27 ? 'risen' : n <= 31 ? 'blossom' : n === 34 ? 'cleft' : n <= 37 ? 'lane' : n <= 39 ? 'cross' : 'welcome');

  // ---------------------------------------------------------------- the mountaintop
  const CREST = (x) => 208 - 14 * Math.exp(-(((x - 230) / 170) ** 2)) + 44 * clamp((x - 400) / 90, 0, 1) ** 1.6 - 20 * Math.exp(-(((x - 10) / 60) ** 2)) + Math.sin(x / 23) * 1.5;
  function paintHill(k) {
    const R = [
      [0.12, 150, (x) => D.ridge(601, 122, 50, 58, 0.7)(x) - 74 * Math.exp(-(Math.abs((x - 372) / 84) ** 1.4)) - 40 * Math.exp(-(Math.abs((x - 200) / 60) ** 1.5)), [0xb4bcd8, 0x8c9cc4, 0x7084b0, 0x5c709c], 20, 601, 44, 24],
      [0.24, 100, (x) => D.ridge(602, 70, 40, 96, 0.5)(x) - 34 * Math.exp(-(((x - 520) / 70) ** 2)), [0x9cacc8, 0x7488ac, 0x586c94, 0x44587c], 24, 602, 112, 0],
      [0.4, 100, (x) => D.ridge(603, 52, 34, 120, 0.4)(x), [0x84a49c, 0x5c8084, 0x44646c, 0x344c58], 28, 603, 132, 0],
      [0.6, 100, (x) => 46 - 24 * Math.exp(-(((x - 520) / 110) ** 2)) - 20 * Math.exp(-(((x - 40) / 120) ** 2)) + Math.sin(x / 31) * 3, [0x7c9c70, 0x587c5c, 0x3c5c4c, 0x2c443c], 34, 604, 160, 0],
    ].map(([depth, h, ridge, cols, grain, seed, y, snow]) => { const L = k.layer(660, h + 30); D.paintRange(L, { ridge, cols, grain, seed, snow, light: 1 }); return { L, depth, y }; });
    // one road goes down over the near hill, turning, to the villages
    const near = R[3].L;
    for (let i = 0; i < 700; i++) { const u = i / 700, x = 380 + Math.sin(u * 9) * (24 + u * 60) + u * 60, y = 30 + u * 74, w = 1 + u * 2.4; for (let d = -w; d <= w; d++) if (near.mask[Math.round(y) * near.w + Math.round(x + d)]) near.put(x + d, y, d < 0 ? 0xf4e0b0 : 0xccac84); }
    const vill = k.layer(660, 60), LIME = [0xe0ccb4, 0xb8a49c, 0x887c88, 0x5c5870];
    D.paintVillage(vill, { x0: 150, x1: 214, base: (x) => 50 + Math.sin(x / 20) * 2, cols: LIME, rows: 2, seed: 611, lit: 0.5 });
    D.paintVillage(vill, { x0: 500, x1: 562, base: (x) => 48 - 4 * Math.sin((x - 500) / 20), cols: LIME, rows: 3, seed: 612, lit: 0.5 });
    const crest = k.layer(600, 110);
    D.paintLand(crest, {
      top: 170, line: (x) => CREST(x - 60), bottom: 280, seed: 605, swell: 1.4,
      cols: (x, y) => (vnoise(x / 60, y / 14, 606) > 0.74 ? [0xd8d4b0, 0xacac88, 0x848870, 0x606c5c] : [0xb4c078, 0x849c5c, 0x5c7c4c, 0x40603f, 0x2c4634]),
      marks: [['grass', 12, [0xd0d888, 0x7c9850, 0x3c5c3c]], ['stone', 0.6, [0xf4ecdc, 0xb4a8a4, 0x6c6474]]],
    });
    return { R, vill, crest, pine: D.paintPlant(k, 'oak', 607, 1.25, [0xa4b468, 0x7c9850, 0x587844, 0x3c5c3c, 0x284432]) };
  }
  const TWELVE = ['peter', 'andrew', 'james', 'john', 'philip', 'bartholomew', 'thomas', 'matthew', 'jamesless', 'thaddaeus', 'zealot', 'judas'];
  const SPOT = [[214, 6], [198, 14], [182, 5], [168, 13], [272, 6], [290, 14], [306, 6], [322, 13], [228, 24], [262, 26], [200, 28], [340, 22]];
  function hill(f, s, A, t, v, n) {
    const H = A.hill, mist = s.track('mist', n <= 6 ? 1 : n <= 10 ? 0.45 : n <= 25 ? 0.95 : n === 26 ? 0.1 : n === 27 ? 0.05 : 0.5, 4);
    A.mist = mist;
    f.camera(s.track('hillCam', n <= 4 ? 20 : n <= 10 ? 44 : n <= 27 ? 40 : 24, 5));
    if (n <= 6) { D.drawStars(f, t, A.stars, 0.7); D.moon(f, 92, 54, 0.22, 9); }
    else if (n >= 38) D.shine(f, 304, n === 39 ? 146 : 138, { r: 52, halo: 230, cols: [0xfff0b0, 0xffb858] });
    else if (n === 34) D.overcast(f);
    else if (n >= 23 && n <= 25) D.overcast(f);
    else D.shine(f, 352, n === 7 || n === 26 ? 132 : 88, { r: 11, halo: 150 });
    const sink = s.track('sink', n >= 38 ? 1 : 0, 2);
    const [dr, dg, db] = s.track('hillTint', n >= 38 ? [0.62, 0.36, 0.42] : n === 34 ? [0.66, 0.46, 0.56] : [1, 1, 1], 2.4);
    H.R.forEach(({ L, depth, y }, i) => {
      f.layer(L, depth, { x: -70, y: y + Math.round(sink * [150, 84, 58, 34][i]), tint: [dr, dg, db] });
      if (i === 3) f.layer(H.vill, 0.6, { x: -70, y: 168 + Math.round(sink * 34), tint: [dr, dg, db] });
      // mist lying in the valleys between one range and the next
      const P = f.at(1), rows = 26 + mist * 20, base = [140, 162, 188, 216][i] + 6;
      const tone = n <= 6 ? [0x7c8cb4, 0xa4acc8] : n >= 38 ? [0xe08c5c, 0xf8b470] : n === 34 ? [0x7c3c4c, 0xa85450] : n >= 23 && n <= 25 ? [0x747888, 0x8c8c98] : [0xe8d8d0, 0xfff0d8];
      const x0 = Math.floor(f.camX);
      if (mist > 0.06 && sink < 0.5) for (let q = 0; q < rows; q++) { const wy = base - rows / 2 + q, full = Math.sin((q / rows) * Math.PI) * mist; for (let x = 0; x < 480; x += 1) { const m = A.fog[(q * 3 + i * 37) % 128 * 512 + (Math.floor(x + t * (3 + i * 1.6) + i * 90) % 512)]; if (m * full > bayer(x, wy) * 0.62) P.put(x0 + x, wy, tone[q < rows * 0.35 ? 1 : 0]); } }
    });
    const P = f.at(1);
    if (n !== 34) D.flock(P, t, 5, 120, 0x4c5474);
    f.layer(H.crest, 1, { x: -60, y: 170 });
    D.place(f, H.pine, 44, CREST(44) + 10);
    D.windGrass(P, t, [-10, 520, 206, 266], n >= 34 ? [0xc87c58, 0x6c4c44] : [0xe0e498, 0x8ca45c], { count: 90, seed: 608, on: (x, y) => y > CREST(x) + 6 });
    const cast = {}, J = 246;
    const row = (x, d) => Math.round(CREST(x) + d);
    if (n <= 10) {
      cast.jesus = { x: J, y: row(J, 10), dir: n === 1 ? -1 : n <= 4 ? (Math.floor(v * 0.8) % 2 ? 1 : -1) : 1, hand: n === 1 && v > 1 ? [7, -15] : n >= 5 && n !== 9 ? [7, -18] : null, z: 1e6 };
      const named = n === 1 ? 0 : n === 2 ? 4 : n === 3 ? 10 : 12;
      TWELVE.forEach((who, i) => {
        const [x, d] = SPOT[i], group = i < 4 ? 2 : i < 10 ? 3 : 4, turn = group === n ? clamp((v - 0.4 - (i - [0, 0, 0, 4, 10][n]) * 0.8) / 0.6, 0, 1) : 0;
        const here = i < named, off = n === 10 && v > 1.6 + Math.floor(i / 2) * 0.35;
        cast[who] = { x: n === 1 && v < 0.3 ? x + (x < J ? -120 : 90) : off ? 396 + (i % 2) * 12 + Math.floor(i / 2) * 13 : x, y: row(x, d) + (turn > 0 && turn < 1 ? -1 : 0), dir: x < J ? 1 : -1, look: turn > 0 ? 'up' : n === 9 ? 'down' : 'ahead', hand: n === 8 && v > 0.8 + i * 0.12 ? [6, -20] : n === 9 && v > 1 ? [7, -13] : null, z: off ? 1e6 + i : (row(x, d)) * 1000 + x };
        cast[who].y = Math.round(s.track(`${who}Row`, off ? row(396, 12 + (i % 2) * 4) : row(x, d), 2.2));
        if (n >= 2 && n <= 4 && (here || turn > 0)) f.light(x, row(x, d) - 14, 20 + turn * 12, 0.16 + (group === n ? 0.7 * turn : 0), 1);
        if (n === 9 && v > 1.4) for (let q = 0; q < 3; q++) { const a = D.mod(v * 0.9 + h2(i, q), 1); P.glow(x + (x < J ? 8 : -8), row(x, d) - 13 + a * 14, [1, 0.8, 0.3], 1.1); }
        if (n === 8 && v > 1) f.light(x, row(x, d) - 18, 22, 0.3, 1);
      });
      if (n >= 9) for (let q = 0; q < 12; q++) { const u = clamp(v - 1.6 - q * 0.08, 0, 1); if (n === 10 && u > 0) P.line(222 + q * 5, row(240, 30) - Math.round((1 - u) * 14), 236 + q * 4, row(240, 34) - Math.round((1 - u) * 14), q % 2 ? 0x9c7450 : 0xc49c68, 1); }
      f.light(J, row(J, -8), 74, n === 1 ? 0.8 : 0.55, 1);
      if (n === 6) { for (let i = 0; i < 26; i++) { const x = 330 + h2(i, 621) * 140, y = 192 + h2(i, 622) * 14; P.glow(x, y, [0.98, 0.96, 0.9], 0.9); P.glow(x + 1, y, [0.98, 0.96, 0.9], 0.9); P.glow(x, y + 1, [0.8, 0.8, 0.84], 0.8); } f.light(404, 200, 70, 0.7, 1); }
      if (n === 7 || n === 8) [[128, 206], [150, 208], [452, 200], [480, 204], [506, 198]].forEach(([x, y], i) => f.light(x, y, 34, clamp(v - 1 - i * 0.5, 0, 1) * 0.9, 1));
    }
    if (n === 23) { const run = clamp(v / 7, 0, 1), Q = f.at(0.6); [0, 11].forEach((d, i) => { const x = lerp(140, 480, run) - d; D.person(Q, Math.round(x), Math.round(224 - 7 * Math.sin((x - 90) / 90)), { who: i ? 'andrew' : 'philip', dir: 1, pose: 'walk', frame: t * 7 + i }); }); f.light(lerp(140, 480, run) - 5, 214, 40, 0.9, 0.6); }
    if (n === 24 || n === 25) {
      const x = n === 24 ? (v < 0.3 ? 150 : 262) : 300;
      cast.master = { person: 'jesus', scale: 2, x, y: 222, dir: 1 }; cast.pupil = { person: 'john', scale: 2, x: n === 24 ? x - 74 : x - 42, y: 222, dir: 1, look: n === 24 ? 'down' : 'ahead' };
      for (let i = 0; i < 12; i++) if (110 + i * 13 < (n === 24 ? lerp(150, 262, clamp(v / 4, 0, 1)) : 300)) P.rect(110 + i * 13, 222 + (i % 2) * 3, 5, 2, 0x3c4438);
      f.light(x, 196, 80, 0.7, 1);
    }
    if (n === 26 || n === 27) {
      cast.master = { person: 'jesus', scale: 2, x: 228, y: 222, dir: 1, hand: n === 26 ? [8, -18] : v < 2.4 ? [5, -21] : null };
      cast.pupil = { person: 'john', scale: 2, x: n === 27 && v > 2.4 ? 330 : 256, y: 222, dir: n === 27 && v < 2.4 ? -1 : 1, hand: n === 27 && v > 4 ? [6, -23] : null, look: n === 26 ? 'ahead' : 'up' };
      f.light(230, 196, 90, 0.5, 1);
    }
    if (n === 34) cast.master = { person: 'jesus', scale: 2, x: 196, y: 220, dir: 1, look: 'ahead' }, f.light(196, 194, 80, 0.7, 1);
    if (n >= 38) {
      // men going over the ridge into the sun, each under his cross
      [0, 1, 2, 3].forEach((i) => {
        const x = Math.round(n === 38 ? lerp(70 - i * 58, 262 - i * 62, clamp(v / 6, 0, 1)) : lerp(262 - i * 62, 330 - i * 62, clamp(v / 7, 0, 1))), y = Math.round(CREST(x) + 6), lost = i === 0 ? 1 - clamp((x - 268) / 50, 0, 1) : 1;
        const Q = f.at(1, { reveal: lost }), who = ['jesus', 'peter', 'andrew', 'james'][i], S = D.scaled(Q, x, y, 2);
        const WOOD = [0x6c3838, 0x38202c];
        const sx = x - 8, sy = y - 42;
        for (let j = -30; j < 46; j++) for (let w = 0; w < 5; w++) Q.put(sx - j * 0.86, sy - 8 + j * 0.62 + w, WOOD[w > 1 ? 1 : 0]);
        S.shadow && S.shadow(x, y, 4, 25);
        D.person(S, x, y, { who, dir: 1, pose: v < 7 ? 'walk' : 'stand', frame: t * 3 + i, look: 'down', hand: [3, -21] });
        for (let j = -17; j < 18; j++) for (let w = 0; w < 5; w++) Q.put(sx + 14 + j * 0.62, sy - 18 + j * 0.86 + w * 0.5, WOOD[w > 1 ? 1 : 0]);
      });
    }
    D.drawCast(f, s, A.mem, cast, { jesus: J, master: 150, pupil: 80, ...Object.fromEntries(TWELVE.map((w, i) => [w, SPOT[i][0] + (SPOT[i][0] < J ? -120 : 90)])) }, { fade: 1.1, walk: () => ({ pace: 34, max: 5 }) });
  }

  // ---------------------------------------------------------------- the lane
  const GAP = [206, 282], DOOR1 = 128, DOOR2 = 334, STREET = 222;
  function paintLane(k) {
    const walls = k.layer(560, 234), street = k.layer(560, 64), beyond = k.layer(160, 90);
    const edge = (y, side) => (side < 0 ? GAP[0] + Math.round(Math.sin(y / 40) * 2) : GAP[1] + Math.round(Math.sin(y / 33 + 1) * 2));
    for (let y = 0; y < 234; y++) for (let x = 0; x < 560; x++) {
      const sx = x - 40; if (sx > edge(y, -1) && sx < edge(y, 1)) continue;
      const left = sx <= GAP[0] + 4, foot = left ? STREET - 1 : STREET + 2; if (y > foot) continue;
      const c = Math.floor(y / 13), wide = 24 + (c % 3) * 6, xx = x + h2(c, left ? 631 : 632) * 40, near = left ? edge(y, -1) - sx : sx - edge(y, 1);
      let tone = 1.6 + clamp(near / 150, 0, 1) * 2 + (h2(Math.floor(xx / wide), c + 633) - 0.5) * 1.1 + (vnoise(x / 7, y / 5, 634) - 0.5) * 0.8 + (y % 13 === 0 || xx % wide < 1 ? 1 : y % 13 === 1 ? -0.5 : 0) - (y > 190 ? 0 : (190 - y) / 400);
      if (near < 3) tone = 0.2; else if (near < 7) tone -= 0.5;
      walls.put(x, y, pick([0xe8d8d4, 0xacacc4, 0x7c80a4, 0x545c84, 0x384068, 0x242a4c], tone, x, y));
    }
    for (const d of [DOOR1, DOOR2]) { const X = d + 40; for (let y = 146; y < STREET; y++) for (let x = -5; x < 41; x++) { const arch = y < 164 ? Math.hypot((x - 17.5) / 17.5, (y - 164) / 14) : 0, inside = x >= 0 && x < 36 && arch < 1; if (!inside) { if (arch < 1.3 && x > -5) walls.put(X + x, y, pick([0xe8d8d4, 0xacacc4, 0x7c80a4, 0x545c84], 0.6 + h2(Math.floor(y / 9), x < 0 ? 1 : 2) * 1.4 + (y % 9 === 0 ? 1 : 0), x, y)); } else walls.put(X + x, y, pick([0xa87858, 0x7c5448, 0x543c40, 0x382c38], 0.8 + (x % 9 === 0 ? 1.6 : 0) + (y === 172 || y === 200 ? -0.8 : 0) + (vnoise(x / 2, y / 9, 635) - 0.5), x, y)); } }
    for (const [wx, wy] of [[70, 84], [360, 70], [418, 96]]) { walls.rect(wx + 36, wy - 4, 26, 4, 0xacacc4); walls.rect(wx + 40, wy, 18, 24, 0x1c2040); for (let q = 0; q < 18; q += 5) walls.rect(wx + 40 + q, wy, 1, 24, 0x545c84); }
    for (let y = 0; y < 64; y++) for (let x = 0; x < 560; x++) { const p = y / 64, r = Math.floor(Math.sqrt(p) * 7), wide = 18 + r * 7, xx = x + h2(r, 636) * 40, sx = x - 40, lit = clamp(1 - Math.abs(sx - 244) / (44 + p * 70), 0, 1); const tone = 3.4 - lit * 2 + (h2(Math.floor(xx / wide), r + 637) - 0.5) * 1.1 + (xx % wide < 1.2 || Math.sqrt(p) * 7 - r < 0.12 ? 0.9 : 0); street.put(x, y, pick([0xe4d4d0, 0xb0acc0, 0x7c7c9c, 0x54587c, 0x343a5c], tone, x, y)); }
    for (let r = 0; r < 6; r++) for (let x = GAP[0] - 4; x < GAP[1] + 6; x++) for (let j = 0; j < 7; j++) if (r < 5) walls.put(x + 40, STREET - 36 + r * 7 + j, j < 2 ? 0xf0dcd0 : pick([0xacacc4, 0x7c80a4, 0x545c84], 0.4 + (j - 2) / 4 + (h2(Math.floor((x + r * 9) / 17), r) - 0.5), x, j));
    D.paintRange(beyond, { ridge: (x) => 34 + Math.sin(x / 19) * 5 - x * 0.06, cols: [0x90a0bc, 0x6c80a4, 0x50648c, 0x3c5078], grain: 26, seed: 638 });
    D.paintVillage(beyond, { x0: 34, x1: 122, base: (x) => 62, cols: [0xf0dcd0, 0xacacc4, 0x7c80a4, 0x545c84], rows: 3, seed: 639, lit: 0.4 });
    return { walls, street, beyond, fig: D.paintPlant(k, 'broom', 640, 0.7, [0xe898a8, 0xa8b070, 0x708858, 0x486048]) };
  }
  function lane(f, s, A, t, v, n) {
    const L = A.lane, P = f.at(1), two = { scale: 2 }, cast = {}, back = {};
    f.camera(0);
    f.layer(L.beyond, 0.2, { x: 164, y: 118 });
    if (n === 15) { for (let i = 0; i < 5; i++) D.fire(f.at(0.2), t + i, 206 + i * 17, 186, 9, 22 + (i % 2) * 14, clamp(v / 2, 0, 1)); f.light(244, 176, 170, 0.9 * clamp(v / 2, 0, 1), 1); }
    f.layer(L.walls, 1, { x: -40 }); f.layer(L.street, 1, { x: -40, y: STREET });
    const open = s.track('door1', (n === 12 && v > 1.6) || (n > 12 && n < 35) || n >= 35 ? 1 : 0, 1.2), open2 = s.track('door2', n === 14 && v < 2.6 && v > 0.5 ? 0.25 : 0, 0.6);
    for (const [d, k] of [[DOOR1, open], [DOOR2, open2]]) if (k > 0.01) for (let y = 151; y < STREET; y++) for (let x = 0; x < 36 * k; x++) if (y > 164 || Math.hypot((x - 17.5) / 17.5, (y - 164) / 14) < 1) P.glow(d + x, y, y > 212 ? [0.9, 0.56, 0.3] : [1, 0.74 - (y - 150) / 420, 0.38], 0.98);
    const peace = s.track('peace', n >= 13 && n <= 15 ? 1 : 0.5, 2);
    f.light(DOOR1 + 22, 214, 96 + peace * 70, open * (0.9 + peace * 0.6) * (0.92 + 0.08 * Math.sin(t * 6) * Math.sin(t * 2.3)), 1);
    if (open > 0.5) D.fire(P, t, DOOR1 + 30, 188, 2, 7, 1);
    if (open2 > 0) f.light(DOOR2 + 6, 206, 50, open2 * 2, 1);
    A.spill = open;
    if (n <= 15) {
      const at2 = n >= 14, x = n === 11 ? 226 : at2 ? 300 : 190;
      cast.lpeter = { ...two, person: 'peter', x: n === 11 && v < 0.3 ? 236 : x, y: 240, dir: at2 ? (n === 14 && v > 3 ? -1 : 1) : n === 11 ? 1 : -1, hand: n === 11 && v > 2.6 ? [7, -15] : n === 12 && v > 2.4 ? [8, -18] : n === 14 && v < 2.6 ? [8, -19] : null, look: n === 14 && v > 3 ? 'down' : 'ahead' };
      cast.ljohn = { ...two, person: 'john', x: n === 11 && v < 0.3 ? 256 : at2 ? 262 : x + 36, y: 246, dir: at2 ? 1 : -1, look: n === 14 && v > 3 ? 'down' : 'ahead', smile: n === 13 };
      if (n === 11) cast.asked = { ...two, person: 'cainan', x: 298, y: 242, dir: -1, hand: v > 3.4 ? [8, -16] : null }, cast.lpeter.dir = v > 1.5 ? 1 : -1;
      if ((n === 12 && v > 2.4) || n === 13) back.host = { ...two, person: 'householder', x: DOOR1 + 20, y: STREET + 4, dir: 1, hand: n === 13 ? [8, -15] : null, smile: true };
      if (n === 15) { cast.lpeter.x = 262; cast.ljohn.x = 226; cast.lpeter.dir = cast.ljohn.dir = 1; }
    }
    if (n === 21) {
      cast.betrayer = { ...two, person: 'cain', x: 176, y: 238, dir: 1, hand: [9, -18] };
      cast.taken = { ...two, person: 'abel', x: v < 0.3 ? 200 : 286, y: 242, dir: v > 2.6 ? -1 : 1, look: v > 2.6 ? 'ahead' : 'down' };
      cast.g1 = { ...two, person: 'guard', turban: STEEL, x: v < 0.3 ? 236 : 324, y: 240, dir: 1, hold: 'staff' };
      cast.g2 = { ...two, person: 'guard', turban: STEEL, x: v < 0.3 ? 220 : 254, y: 246, dir: 1, hand: [8, -15] };
      back.oldfather = { ...two, person: 'householder', old: true, x: DOOR1 + 18, y: STREET + 4, dir: 1, look: 'down' };
      f.light(286, 214, 60, 0.6, 1);
    }
    if (n >= 35) {
      cast.vfather = { ...two, person: 'householder', old: true, x: n === 35 && v < 1.4 ? 172 : 140, y: 244, dir: n === 35 && v > 1.4 ? -1 : 1, look: n === 37 ? 'ahead' : 'down', hand: n === 37 ? [8, -16] : null };
      cast.vson = { ...two, person: 'ishmael', x: n === 35 ? (v < 1.4 ? 200 : 236) : n === 36 ? 236 : v > 1.4 ? 268 : 236, y: 242, dir: n === 36 && v > 1.5 ? -1 : 1, look: n === 36 ? 'ahead' : 'ahead' };
      if (n <= 36) { cast.vmother = { ...two, person: 'jochebed', x: v > 1.4 || n === 36 ? 84 : 104, y: 238, dir: -1, look: 'down' }; cast.vdaughter = { ...two, person: 'daughter2', x: v > 1.4 || n === 36 ? 330 : 128, y: 246, dir: v > 1.4 || n === 36 ? 1 : -1 }; cast.vlaw = { ...two, person: 'hagar', x: v > 1.4 || n === 36 ? 372 : 236, y: 240, dir: 1, look: 'down' }; }
      if (n === 37) { back.waits = { ...two, person: 'jesus', x: 246, y: STREET - 26, dir: -1, hand: v > 1 ? [8, -14] : null }; f.light(246, 172, 90, 1, 1); if (v > 1.4) Object.assign(cast.vson, { x: 246, dir: 1, look: 'up' }); }
      if (n >= 36) f.light(cast.vson.x, 214, 56, 0.55, 1);
    }
    D.drawCast(f, s, A.mem, back, { host: DOOR1 + 4, oldfather: DOOR1 + 4, waits: 246 }, { fade: 0.9 });
    D.place(f, L.fig, 104, 228); D.place(f, L.fig, 390, 230);
    D.drawCast(f, s, A.mem, cast, { lpeter: 236, ljohn: 256, asked: 298, betrayer: 176, taken: 200, g1: 236, g2: 220, vfather: 172, vson: 200, vmother: 104, vdaughter: 128, vlaw: 236 }, { fade: 0.8, walk: () => ({ pace: 40, max: 3 }) });
    f.light(n <= 15 ? cast.lpeter.x : 230, 212, 60, 0.3, 1);
    A.shake = n === 14 && v > 3 ? 1 : 0; A.tears = n === 35 || n === 36;
  }

  // ---------------------------------------------------------------- sheep in the midst of wolves
  const WOLF = ['..................kk.k...', '..................kkkk...', '................kkkkekk..', '...............kkkkkkkkkk', '...kkkkkkkkkkkkkkkkkkkkk.', '.kkkkkkkkkkkkkkkkkk......', 'k.kkkkkkkkkkkkkkkkk......', 'k.kkkkkkkkkkkkkkkk.......', '..kkkkk......kkkkk.......', '..kk.kk......kk.kk.......', '..kk..kk.....kk..k.......', '..k...kk.....kk..kk......', '..kk...kk....kkk..kk.....'];
  function paintWolves(k) {
    const far = k.layer(600, 210), mid = k.layer(600, 230), near = k.layer(600, 262), land = k.layer(600, 110);
    D.paintGrove(far, { trunks: 20, girth: 10, base: (x) => 178 + Math.sin(x / 30) * 3, bark: [0x74a0a4, 0x5c888c, 0x487078], leaf: [0x6c9c98, 0x548484, 0x406c70, 0x305860], canopy: 118, gap: [270, 350], seed: 651 });
    D.paintGrove(mid, { trunks: 11, girth: 24, base: (x) => 188 + Math.sin(x / 26) * 4, bark: [0x3c6470, 0x2c4c5c, 0x20384c, 0x182a3c], leaf: [0x38646c, 0x284c58, 0x1c3a48, 0x142c3c], canopy: 88, gap: [250, 376], seed: 652 });
    D.paintGrove(near, { trunks: 6, girth: 60, base: (x) => 218 + Math.sin(x / 26) * 5, bark: [0x20384c, 0x16283c, 0x101e30, 0x0c1626], leaf: [0x1c3a48, 0x142c3c, 0x0e2030, 0x0a1826], canopy: 60, gap: [130, 480], seed: 653 });
    D.paintLand(land, { top: 160, line: (x) => 182 + Math.sin(x / 44) * 3, bottom: 270, seed: 654, cols: (x, y) => { const d = Math.hypot((x - 300) / 150, (y - 214) / 34) + (bayer(x, y) - 0.5) * 0.34 + (vnoise(x / 13, y / 4, 658) - 0.5) * 0.3; return d < 1 ? [0xd0e8c8, 0x9cc4ac, 0x6c9c90, 0x487874] : d < 1.35 ? [0x5c8c88, 0x3c6c70, 0x28505c] : [0x24485a, 0x1a3648, 0x122638]; }, marks: [['grass', 14, [0xb0d8c0, 0x548480, 0x1c3a4c]]] });
    D.footGrass(near, (x) => 218 + Math.sin(x / 26) * 5, [0x305c68, 0x1c3a4c, 0x10202f], 655); D.footGrass(mid, (x) => 188 + Math.sin(x / 26) * 4, [0x5c8c88, 0x38646c, 0x20404c], 656);
    return { far, mid, near, land };
  }
  function wolves(f, s, A, t, v) {
    const W = A.wolves, P = f.at(1);
    f.camera(0);
    D.moon(f, 246, 60, 1, 14);
    f.layer(W.far, 1, { x: -60, y: 4 }); f.layer(W.mid, 1, { x: -60, y: 0 }); f.layer(W.land, 1, { x: -60, y: 160 });
    f.warmColor = [0.8, 0.95, 1]; f.light(244, 206, 130, 0.7, 1);
    const near = clamp((v - 1) / 7, 0, 1);
    const wolf = (x, y, dir, k) => { const Q = D.scaled(P.as('wolf'), x, y, k); WOLF.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.') { const px = x + (dir > 0 ? i - 12 : 12 - i), py = y - 12 + j; if (row[i] === 'e') Q.glow(px, py, [1, 0.76, 0.24], 1.2); else Q.put(px, py, j < 4 && i > 16 ? 0x3c5468 : j < 6 && (row[i - 1] === '.' || !WOLF[j - 1] || WOLF[j - 1][i] === '.') ? 0x6c98a4 : 0x1c2c40); } }); };
    D.drawFlock(f, t, A.sheep, 11, [190, 304, 206, 230], { seed: 657, scale: 1 });
    wolf(Math.round(lerp(90, 132, near)), 220, 1, 2); wolf(Math.round(lerp(420, 366, near)), 214, -1, 2); wolf(Math.round(lerp(400, 372, near)), 244, -1, 2);
    // the eyes in the dark
    [[60, 164], [84, 178], [118, 158], [150, 172], [352, 168], [384, 156], [410, 176], [446, 162], [36, 196], [462, 194], [326, 178], [172, 160]].forEach(([x, y], i) => { const k = clamp(v * 0.9 - i * 0.35, 0, 1) * ((t + i * 0.7) % 3.6 < 0.14 ? 0 : 1); if (k > 0) { P.glow(x, y, [1, 0.72, 0.2], k * 1.2); P.glow(x + 1, y, [1, 0.86, 0.4], k * 1.2); P.glow(x + 5, y, [1, 0.72, 0.2], k * 1.2); P.glow(x + 6, y, [1, 0.86, 0.4], k * 1.2); } });
    const dove = clamp((v - 3.4) / 2.6, 0, 1), dx = Math.round(lerp(300, 246, dove)), dy = Math.round(lerp(80, 188, dove) - Math.sin(dove * 3.1) * 12);
    if (dove > 0) { const Q = P.as('dove'), up = dove < 1 && Math.floor(t * 8) % 2; Q.ellipse(dx, dy, 5, 3, 0xffffff); Q.rect(dx - 9, dy, 5, 2, 0xe0ecf0); Q.ellipse(dx + 5, dy - 3, 2, 2, 0xffffff); if (dove < 1) for (let i = 0; i < 9; i++) Q.rect(dx - 2 - i * 0.4, dy - 2 + (up ? -i : i * 0.6), 4, 1, 0xf4fcff); f.light(dx, dy, 34, 0.7, 1); }
    f.layer(W.near, 1.1, { x: -60 + Math.round(Math.sin(t * 0.5)), y: 0 });
  }

  // ---------------------------------------------------------------- before governors and kings
  function paintHall(k) {
    const L = k.layer(560, 270), RED = [0xf0a080, 0xc07060, 0x904c54, 0x68384c, 0x462a40, 0x2c1e34];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 560; x++) {
      const sx = x - 40;
      if (y < 214) { const c = Math.floor(y / 22), xx = x + (c % 2) * 26; let tone = 3 + Math.abs(sx - 170) / 170 + (h2(Math.floor(xx / 52), c + 661) - 0.5) * 0.5 + (y % 22 === 0 || xx % 52 === 0 ? 0.6 : 0) - (y > 150 ? (y - 150) / 130 : 0); L.put(x, y, pick(RED, tone, x, y)); }
      else { const p = (y - 214) / 56, r = Math.floor(Math.sqrt(p) * 4), wide = 60 + r * 18, u = (sx - 240) / (1 + p * 0.5), q = Math.floor(u / wide + (r % 2) * 0.5), d = Math.hypot((sx - 168) / 92, (p - 0.42) / 0.5); L.put(x, y, pick([0xf4d8b4, 0xc89c84, 0x8c6468, 0x5c4454, 0x3c2e44, 0x281e32], 1.2 + clamp(d, 0, 2) * 1.9 + (h2(q, r) > 0.5 ? 0.7 : 0) + (D.mod(u + (r % 2) * wide / 2, wide) < 1.3 || Math.sqrt(p) * 4 - r < 0.06 ? 0.7 : 0), x, y)); }
    }
    // columns: fluted, dark, running up out of the frame
    const column = (cx, w, foot, dark) => { for (let y = 0; y < foot; y++) { const base = foot - y, bulge = base < 12 ? 5 - base * 0.1 : base < 17 ? 3 : 0, h = w / 2 + bulge; for (let d = -h; d <= h; d++) { const u = d / h, flute = base >= 17 ? Math.cos((u * 0.9) * Math.PI * 6) * 0.5 : base === 11 ? 1 : 0; const facing = cx < 170 ? u : -u; L.put(cx + 40 + d, y, pick([0xffe0ac, 0xf0b088, 0xc07c6c, 0x905860, 0x643e54, 0x402c48, 0x281e38], 2.3 + dark - facing * 1.7 + flute + (y < 60 ? (60 - y) / 45 : 0), cx + d, y)); } } };
    for (const x of [96, 244]) column(x, 22, 206, 0.6);
    for (const x of [24, 316]) column(x, 40, 226, 0.2);
    column(-26, 60, 250, 1); column(462, 58, 256, 1.6);
    for (let y = 0; y < 60; y++) for (let x = 0; x < 560; x++) if (y < 34) L.put(x, y, pick([0x48263c, 0x2c1c30, 0x1c1426], 0.5 + (34 - y) / 12 + (y > 28 ? -0.6 : 0) + (x % 34 < 2 ? 0.7 : 0), x, y));
    return L;
  }
  function hall(f, s, A, t, v, n) {
    const P = f.at(1), two = { scale: 2 }, X = 168, held = n !== 33;
    f.camera(0);
    f.layer(A.hall, 1, { x: -40 });
    D.place(f, A.throne, 384, 244);
    const cast = {}, G = 398;
    const shaft = s.track('spirit', n === 17 ? 0 : n === 18 ? 0.15 : n === 19 ? 0.6 : n === 33 ? 0 : 1, 2.4); A.shaft = shaft;
    for (const x of [60, 280, 430]) { P.rect(x - 1, 176, 3, 50, 0x5c3c40); P.rect(x - 7, 172, 15, 4, 0xd89850); P.rect(x - 5, 176, 11, 2, 0x8c5438); D.fire(P, t + x, x, 172, 5, 15, n === 33 ? 0.5 : 1); f.light(x, 160, 104, (n === 33 ? 0.4 : 0.95) * (0.94 + 0.06 * Math.sin(t * 8 + x)), 1); }
    D.person(D.scaled(P, G, 180, 2), G, 180, { who: 'governor', dir: -1, pose: 'sit', turban: [0xf4d070, 0xc89038], look: n === 18 ? 'ahead' : 'down', hand: n === 18 || (n === 28 && v > 0.6) || n === 32 ? [8, -14] : null });
    cast.bound = { ...two, person: 'andrew', x: n === 17 && v < 0.3 ? 40 : n === 33 && v > 1.6 ? 118 : X, y: 242, dir: n === 33 && v > 1.6 ? -1 : 1, look: n === 17 || n === 33 ? 'down' : n === 19 || n === 32 ? 'up' : 'ahead', hand: n === 20 || n === 32 ? [7, -18] : n === 17 || n === 18 || n === 19 ? [4, -10] : null, held: n >= 17 && n <= 19 ? (Q, x, y) => { Q.rect(x - 4, y - 2, 8, 4, 0xf0d8a8); Q.rect(x - 4, y, 8, 1, 0x9c7450); } : undefined };
    cast.h1 = { ...two, person: 'guard', turban: STEEL, x: n === 17 && v < 0.3 ? 6 : n === 28 ? 214 : 112, y: 238, dir: n === 28 ? -1 : 1, hold: n === 28 ? undefined : 'staff', hand: n === 28 && v > 0.8 ? [7, -23] : null, ...(n === 28 ? { held: (Q, x, y, d) => { for (let i = 0; i < 26; i++) Q.rect(x + d * i * 0.55, y - i, 3, 1, i < 5 ? 0x74503c : i % 9 === 0 ? 0xffffff : 0xc4d0e0); } } : {}) };
    if (n !== 28) cast.h2 = { ...two, person: 'guard', turban: STEEL, x: n === 17 && v < 0.3 ? 74 : 224, y: 246, dir: n === 17 && v < 3 ? 1 : -1, hold: 'staff' };
    if (n === 33 && v > 1.6) { cast.h1.x = 60; cast.h2.x = 224; }
    if (n === 22) D.drawCrowd(f, s, A.mem, 'haters', 9, (i) => ({ scale: 2, x: i < 4 ? 26 + i * 25 : 262 + (i - 4) * 27, y: 252 + (i % 3) * 5, dir: i < 4 ? 1 : -1, hand: Math.sin(t * 1.6 + i) > -0.4 ? [8, -19] : null }), { fade: 0.8 }); 
    D.drawCast(f, s, A.mem, cast, { bound: 40, h1: 6, h2: 74 }, { fade: 0.7, walk: () => ({ pace: 42, max: 3.4 }) });
    f.light(X, 206, 76, 0.35 + shaft * 0.75, 1); f.light(G - 6, 172, 60, 0.5, 1);
  }

  // ---------------------------------------------------------------- the almond tree
  function paintAlmond(k) {
    const far = k.layer(600, 100), hill = k.layer(600, 90), land = k.layer(600, 110), well = k.layer(62, 40), house = k.layer(130, 128);
    D.paintRange(far, { ridge: D.ridge(671, 54, 40, 100, 0.5), cols: [0xd8e8ec, 0xb4d0dc, 0x94b8cc, 0x7ca4bc], foot: 0xecf4e4, grain: 24, snow: 8, seed: 671 });
    D.paintRange(hill, { ridge: (x) => 34 + Math.sin(x / 70 + 1) * 13 + Math.sin(x / 23) * 1.5, cols: [0xd4e4a4, 0xb0cc88, 0x8cb078, 0x70986c], foot: 0xdcecb8, grain: 40, seed: 672 });
    const PET = [0xffffff, 0xfcdce0, 0xf0b4c4, 0xd48ca8];
    D.paintLand(land, { top: 160, line: (x) => 194 - 10 * Math.exp(-(((x - 180) / 110) ** 2)) + Math.sin(x / 40) * 2, bottom: 272, seed: 673, cols: [0xdce89c, 0xacc870, 0x7ca858, 0x588848, 0x406c40], marks: [['grass', 13, [0xe4f0a8, 0x8cb45c, 0x487440]]],
      over: (x, y) => { const d = Math.hypot((x - 190) / 170, (y - 222) / 32); return h2(x * 3 + 1, y * 7) < (1 - d) * 0.34 ? PET[Math.floor(h2(x, y) * 3)] : D.trail(x, y, 238 + Math.sin(x / 50) * 4, 6 * clamp((x - 250) / 60, 0, 1), [0xf8ecc8, 0xdcc49c], 674); } });
    for (let y = 0; y < 40; y++) for (let x = 0; x < 62; x++) { const u = (x - 31) / 29; if (y < 12) { const d = Math.hypot(u, (y - 9) / 8); if (d < 1) well.put(x, y, d < 0.72 ? (y > 9 ? 0x5c98a8 : 0x3c5868) : pick([0xffffff, 0xe4dcd0, 0xb8acb0], d * 1.6 + (h2(Math.floor(x / 8), 1) - 0.5), x, y)); else if (y > 9 && Math.abs(u) < 1) well.put(x, y, 0xe4dcd0); } else if (Math.abs(u) < 1) { const c = Math.floor(y / 7), xx = x + (c % 2) * 6; well.put(x, y, pick([0xf8f0e4, 0xd8ccc4, 0xa89ca4, 0x7c7488], 0.5 + (u + 1) * 0.9 + (h2(Math.floor(xx / 12), c + 675) - 0.5) + (y % 7 === 0 || xx % 12 === 0 ? 0.9 : 0), x, y)); } }
    for (let y = 8; y < 128; y++) for (let x = 0; x < 130; x++) { const c = Math.floor(y / 11), xx = x + h2(c, 676) * 30, door = x > 40 && x < 74 && y > 62; const tone = 0.4 + x / 130 + (h2(Math.floor(xx / 24), c + 677) - 0.5) * 0.9 + (y % 11 === 0 || xx % 24 < 1 ? 0.8 : 0) + (y < 12 ? -0.6 : y < 15 ? 1.4 : 0); house.put(x, y, door ? (x < 43 || x > 71 || y < 66 ? 0xb08c74 : pick([0x8c6054, 0x5c4048, 0x3c2c3c], (y - 66) / 30, x, y)) : pick([0xfcf0d8, 0xe4ccac, 0xbca08c, 0x907880], tone, x, y)); }
    for (let i = 0; i < 260; i++) { const x = 84 + h2(i, 678) * 46, y = 10 + Math.pow(h2(i, 679), 1.3) * 74; house.ellipse(x, y, 2.6, 2, i % 5 === 0 ? 0xf0b4c4 : [0xb4d078, 0x7ca858, 0x50804c][i % 3]); }
    return { far, hill, land, well, house, tree: D.paintPlant(k, 'oak', 680, 1.75, [0xffffff, 0xfcdce0, 0xf0b4c4, 0xd084a4, 0x94608c]) };
  }
  const PERCH = [[96, 112], [120, 104], [142, 118], [214, 110], [238, 100], [262, 114], [286, 106], [176, 96]];
  function sparrow(P, x, y, dir, fly, t) {
    const Q = P.as('sparrow'), C = [0xd8a070, 0x94604c, 0xfcecd4, 0x3c2c34];
    Q.ellipse(x, y, 4, 3, (px, py) => (py > y ? C[2] : px * dir < x * dir ? C[1] : C[0])); Q.ellipse(x + dir * 3, y - 3, 2, 2, (px, py) => (py < y - 3 ? C[1] : C[2]));
    Q.put(x + dir * 6, y - 3, C[3]); Q.put(x + dir * 4, y - 4, C[3]); Q.rect(x - dir * 6 - (dir < 0 ? 0 : 1), y, 3, 2, C[1]);
    if (fly) for (let i = 0; i < 7; i++) Q.rect(x - 1 - i * 0.3, y - 1 + (Math.floor(t * 11) % 2 ? -i : i * 0.7), 3, 1, C[i % 2]);
  }
  function almond(f, s, A, t, v, n) {
    const M = A.almond, P = f.at(1), two = { scale: 2 }, cast = {}, X = 190;
    f.camera(s.track('almCam', n <= 31 ? 0 : n === 42 ? 60 : 96, 4));
    D.shine(f, 392, 58, { r: 10, halo: 130 });
    D.drift(f, t, A.cloud, 0.08, 1.4, { x: -70, y: 56 });
    f.layer(M.far, 0.2, { x: -50, y: 104 }); f.layer(M.hill, 0.5, { x: -50, y: 134 }); f.layer(M.land, 1, { x: 0, y: 160 });
    D.place(f, M.house, 494, 228);
    D.place(f, M.tree, X + Math.round(Math.sin(t * 0.6)), 226);
    D.place(f, M.well, 316, 236);
    f.light(X, 214, 120, 0.12, 1);
    if (n === 29 || n === 30 || n === 31) {
      const up = n === 31 && v > 1.2, fall = n === 29 ? clamp((v - 1.8) / 2.4, 0, 1) : 1;
      PERCH.forEach(([x, y], i) => { const g = up ? (v - 1.2) * (22 + i * 3) : 0; if (i === 3 && !up) return; if (up || n < 31 || v < 1.2) sparrow(P, Math.round(x + g * (i % 2 ? 1.6 : 1)), Math.round(y - g * 1.5 + (up ? 0 : Math.sin(t * 2 + i) > 0.9 ? -1 : 0)), i % 2 ? 1 : -1, up, t + i); });
      const fx = Math.round(214 + Math.sin(fall * 5) * 7 + (up ? (v - 1.2) * 34 : 0)), fy = Math.round(up ? 230 - (v - 1.2) * 44 : lerp(110, 231, fall * fall));
      sparrow(P, fx, fy, 1, up || (fall > 0 && fall < 1), t); f.light(fx, fy, 42, fall > 0 ? 0.9 : 0.2, 1); A.fallen = [fx, fy, fall];
      cast.ajohn = { ...two, person: 'john', x: n === 29 ? 296 : 254, y: 246, dir: -1, pose: n === 30 ? 'kneel' : 'stand', look: n === 31 && v > 1 ? 'up' : 'down', hand: n === 30 ? [9, -4] : null, smile: n === 31 };
      if (n >= 30) { cast.ajesus = { ...two, person: 'jesus', x: 292, y: 244, dir: -1, look: n === 31 ? 'up' : 'down', hand: n === 30 && v > 1 ? [9, -14] : null }; }
    }
    if (n >= 40) {
      const H = 444;
      if (n <= 41) { cast.hostess = { ...two, person: 'joanna', x: H, y: 240, dir: -1, hand: n === 40 && v > 2 ? [8, -15] : null, smile: true, ...(n === 41 && v > 0.8 ? { held: (Q, x, y) => { Q.ellipse(x, y - 1, 6, 3, 0xd89858); Q.ellipse(x - 1, y - 2, 4, 1.4, 0xf8d090); } } : {}) }; }
      if (n === 40) { cast.apeter = { ...two, person: 'peter', x: v < 0.3 ? 250 : 408, y: 244, dir: 1, hand: v > 3 ? [6, -15] : null }; cast.aandrew = { ...two, person: 'andrew', x: v < 0.3 ? 210 : 368, y: 240, dir: 1 }; f.light(426, 212, 74, clamp(v - 2, 0, 1) * 0.6, 1); }
      if (n === 41) { cast.prophet = { ...two, person: 'elijah', x: 404, y: 244, dir: 1, hand: v > 1.6 ? [8, -13] : null, hold: v > 1.6 ? undefined : 'staff' }; cast.righteous = { ...two, person: 'methuselah', old: true, x: 366, y: 240, dir: 1 }; }
      if (n === 42) {
        cast.giver = { ...two, person: 'joanna', x: v < 1.8 ? 344 : 288, y: 252, dir: -1, look: 'down', smile: true, held: (Q, x, y) => { Q.rect(x - 3, y - 6, 7, 7, 0xc87850); Q.rect(x - 3, y - 6, 7, 2, 0xa4e0ec); Q.rect(x - 3, y - 4, 2, 5, 0xf0a878); }, hand: v > 3 ? [9, -9] : [6, -13] };
        [[240, 254, 1, 'son2'], [218, 250, 1, 'daughter']].forEach(([x, y, d, who], i) => D.person(D.scaled(P, x, y, 1.5), x, y, { who, dir: d, look: 'up', hand: i === 0 && v > 3.2 ? [6, -18] : null, smile: true, blink: (t + i) % 4 < 0.1 }));
        f.light(262, 226, 80, 0.6 * clamp(v - 2, 0, 1), 1);
      }
    }
    D.drawCast(f, s, A.mem, cast, { ajohn: 296, ajesus: 330, hostess: 470, apeter: 250, aandrew: 210, prophet: 404, righteous: 366, giver: 344 }, { fade: 0.9, walk: () => ({ pace: 42, max: 4 }) });
  }

  D.scene({
    id: 'sent',
    textArea: 'top',
    verses: {
      '10:1': 'A mountaintop before dawn, over a sea of mist. Jesus calls, and twelve men come up to him from both sides.',
      '10:2': 'Light touches them as they are named: Peter and Andrew, James and John.',
      '10:3': 'Philip and Bartholomew; Thomas and Matthew; James and Thaddaeus.',
      '10:4': 'Simon the Canaanite. And Judas, last, at the edge of the ring.',
      '10:5': 'Jesus points down the mountain, along the road.',
      '10:6': 'Far below in the mist, a scattered flock shows white.',
      '10:7': 'The sun comes up. One after another the villages catch the light.',
      '10:8': 'The twelve lift up their hands, and there is light in them.',
      '10:9': 'They turn out their purses, and the coins fall glinting in the grass.',
      '10:10': 'They lay their staves down in a heap, and two by two they go off down the road.',
      '10:11': 'Blue dusk in a narrow lane. Two of them ask a man who here is worthy, and he points to a door.',
      '10:12': 'They greet the house. The door opens, and lamplight falls across the stones.',
      '10:13': 'The master of the house holds out his hand; the warm light spreads over the whole wall.',
      '10:14': 'Across the lane a door opens a crack and shuts again. They turn away and shake the dust from their feet.',
      '10:15': 'Between the houses the sky goes red: a city burns, far off, and long ago.',
      '10:16': 'Moonlight in a black wood. Sheep crowd together in the one bright place; eyes open all round them, and a dove comes down.',
      '10:17': 'A hall of dark columns. Soldiers bring in one of the twelve with his hands bound.',
      '10:18': 'A governor leans down from his throne and points at him.',
      '10:19': 'He has no words ready. He looks up.',
      '10:20': 'Light falls on him from above, his hands are free, and he speaks.',
      '10:21': 'The lane again. A man stands in his own doorway and points out his brother, and soldiers take him away.',
      '10:22': 'A crowd shouts at the man in the hall, fists up on every side; he stands still in the light.',
      '10:23': 'Under a storm sky two small figures run along the road from one town to the next.',
      '10:24': 'On the mountain the master walks ahead, and the disciple sets his feet in the footprints.',
      '10:25': 'The disciple catches up, and they stand side by side.',
      '10:26': 'The mist draws off the valleys, and every road and village lies uncovered.',
      '10:27': 'He speaks a word close in the disciple’s ear; and then, in full sun, the disciple calls it out over the land.',
      '10:28': 'A soldier lifts his sword before the man in the hall. The light on him does not change.',
      '10:29': 'An almond tree white with blossom, and sparrows in it. One flutters down to the ground.',
      '10:30': 'John kneels beside it. Jesus lays a hand on his hair, among the falling petals.',
      '10:31': 'The sparrow gets up, and all of them fly.',
      '10:32': 'Before the governor the man lifts his hand and says whose he is, and the light over him widens.',
      '10:33': 'Another day he turns away and says nothing, and the hall goes cold and dark.',
      '10:34': 'A red sky over the mountain, and one blade of light that cuts it from top to bottom.',
      '10:35': 'In the lane a family comes apart: son from father, daughter from mother, each turning away.',
      '10:36': 'A young man looks back at his own house from the far side of the light.',
      '10:37': 'His father holds out a hand; but Jesus stands waiting on the steps, and he goes to him.',
      '10:38': 'Before an enormous sun men go up over the ridge, each one bent under a cross, following the first.',
      '10:39': 'The first goes into the light and is lost in it, and the next comes after.',
      '10:40': 'Morning at a white house beyond the almond tree. A woman welcomes two travellers at her door.',
      '10:41': 'She brings out bread for a prophet, and for an old man with him.',
      '10:42': 'She draws a cup of cold water at the well, and gives it to a child.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 685, [0xffffff, 0xfcf4f0, 0xe4e4ec, 0xc4d0e0], 0.45);
      const fog = new Float32Array(128 * 512); for (let y = 0; y < 128; y++) for (let x = 0; x < 512; x++) { const w = x / 512; fog[y * 512 + x] = lerp(vnoise(x / 60, y / 26, 688), vnoise((x - 512) / 60, y / 26, 688), w) * 1.3; }
      return { mem: {}, hill: paintHill(k), lane: paintLane(k), wolves: paintWolves(k), hall: paintHall(k), almond: paintAlmond(k), throne: D.paintThrone(k, false), cloud, fog,
        sheep: D.beasts(k, 'sheep', [0xfffff4, 0xe4f0e4, 0xb4ccc8, 0x84a4a8, 0x3c5460], 1), stars: D.makeStars(150, 560, 150) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { hill: 170, lane: 170, wolves: 180, hall: 214, almond: 160 }[where], n === 27 ? 3 : 2);
      f.haze = 0.09; f.wash = 0.5;
      ({ hill, lane, wolves, hall, almond })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = A.n;
      if (A.where === 'hill') {
        if (n === 34) { const k = clamp(v / 1.4, 0, 1), bx = 300; for (let y = 0; y < 200 * k; y++) { const w = 2.5 + Math.sin(y / 200 * 3.1) * 3; for (let d = -26; d <= 26; d++) { const a = Math.abs(d) < w ? 1 : 0.5 * (1 - Math.abs(d) / 27); if (a > bayer(bx + d, y)) f.add(bx + d, y, 0.85 * a, 0.74 * a, 0.6 * a); } } }
        if (n === 23) for (let i = 0; i < 160; i++) { const x = D.mod(h2(i, 691) * 540 - t * 150, 520) - 20, y = D.mod(h2(i, 692) * 290 + t * 260, 290) - 10; for (let j = 0; j < 5; j++) f.blend(x + j * 0.6, y - j, 0xc4ccdc, 0.3); }
        if (n <= 10) D.shaft(f, t, f.sx(246, 1), 204, n <= 6 ? 0.7 : 0.4, { spread: 34, lean: 60, color: n <= 6 ? 0xc4d4fc : 0xfff0c0 });
      }
      if (A.where === 'lane') {
        if (A.shake) for (const x of [262, 300]) D.particles(t, 0.06, 1.6, (i, age, u) => f.puff(x + (h2(i, 693) - 0.5) * 20 + age * 5, 242 - age * 5, 2 + u * 5, 0.6 * (1 - u), 0xd8c0a8));
        if (A.tears) { const k = clamp((n === 36 ? 9 : v - 1) / 1.4, 0, 1); for (let y = 0; y < 270 * k; y++) { const x = 204 + y * 0.03; for (let d = -9; d <= 9; d++) { const a = (Math.abs(d) < 1.6 ? 0.9 : 0.4 * (1 - Math.abs(d) / 10)); if (a > bayer(Math.round(x + d), y)) f.add(x + d, y, 0.5 * a, 0.5 * a, 0.56 * a); } } }
      }
      if (A.where === 'wolves') D.shaft(f, t, 244, 226, 0.9, { spread: 90, lean: 10, color: 0xc4f0f0 });
      if (A.where === 'hall') D.shaft(f, t, 168, 246, A.shaft, { spread: n === 32 ? 64 : 40, lean: -50, color: 0xffecc4 });
      if (A.where === 'almond') for (let i = 0; i < 46; i++) { const u = D.mod(h2(i, 694) + t * (0.03 + h2(i, 695) * 0.03), 1), x = D.mod(h2(i, 696) * 520 + u * 80 + Math.sin(t + i) * 9 - f.camX, 520) - 10, y = 60 + u * 200; f.blend(x, y, i % 3 ? 0xfce4e8 : 0xffffff, 0.95); f.blend(x + 1, y, 0xf0b4c4, 0.9); }
    },
  });
})(globalThis.Diorama);
