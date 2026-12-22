// Luke 24. One long country from Jerusalem westward. On the left, a garden under olive trees with a
// tomb cut in the rock, its round stone rolled away: the women come at first light with spices, find
// it empty, and two men in shining garments stand by them. Next to it the city wall of Jerusalem, a
// house with a lamp in its upper room where the eleven are gathered, and the porch of the temple. Then
// the road to Emmaus, threescore furlongs through hills and olive groves under the afternoon sun, where
// a stranger walks with two of them and the things they speak of rise faintly over the road. At the
// end of the road, the village, a house, a table: he breaks the bread and is gone. They run back by
// night; he stands in the midst of the eleven and eats before them. Last, the hill at Bethany at dawn,
// his hands lifted, and he is carried up into heaven.
// Its own: Judaea in spring, and nearness. Six places, each framed for itself: a rock face and a black
// doorway; a green country of terraces with the things they speak of standing up behind the hill; then
// the one close table in the whole book, three people twice as large as anywhere else, and the bread.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, mixc } = D;
  const HORIZON = 176;
  const FEET = 232;
  // where each place begins in the world (its left edge on the screen), and the middle of its action
  const GARDEN = 0, TOMB = 300, UPPER = 580, ROOM = UPPER + 240, ROAD0 = 1340, VILLAGE = 2000, INN = 2560, TABLE = INN + 240, HILL = 3120, BETHANY = HILL + 250, COURT = 3700, TEMPLE = COURT + 240;
  const SKIES = {
    first: { cols: [0x1a2248, 0x3a3a68, 0x7a6080, 0xc08a86, 0xe8b498], amb: [0.78, 0.72, 0.76] },
    morning: { cols: [0x5a86c4, 0x90b0d4, 0xd4dcd8, 0xece8d8, 0xf8f4e4], amb: [1.02, 1.0, 0.96] },
    road: { cols: [0x4a7ab8, 0x88a8cc, 0xd8d4c4, 0xf0e0c0, 0xfcecd0], amb: [1.04, 0.98, 0.9] },
    evening: { cols: [0x2a2c5a, 0x5a4a72, 0xb07070, 0xe0946c, 0xf8c078], amb: [0.9, 0.74, 0.68] },
    night: { cols: [0x04061a, 0x0a1030, 0x141c44, 0x1c264e, 0x262e56], amb: [0.4, 0.42, 0.6] },
    lamps: { cols: [0x04061a, 0x0a1030, 0x141c44, 0x1c264e, 0x262e56], amb: [0.66, 0.56, 0.52] },
    bethany: { cols: [0x3a5a9a, 0x7a96c4, 0xd8c8c0, 0xf8dcb4, 0xfff0d8], amb: [1.02, 0.96, 0.9] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n <= 8 ? 'first' : n <= 12 ? 'morning' : n <= 28 ? 'road' : n <= 32 ? 'evening' : n === 33 ? 'night' : n <= 49 ? 'lamps' : n <= 52 ? 'bethany' : 'morning');
  // where the two disciples are on the road, verse by verse
  const walkX = (n, v) => (n < 13 ? ROAD0 : n > 28 ? VILLAGE + 190 : Math.round(lerp(ROAD0 + (n - 13) * 50, ROAD0 + (n - 12) * 50, clamp(v / 8, 0, 1))));
  const CAM = (n, v) => (n <= 8 || n === 12 ? GARDEN : n <= 11 ? UPPER : n <= 28 ? walkX(n, v) - 200 : n === 29 ? VILLAGE : n <= 32 ? INN : n === 33 ? 1560 : n <= 49 ? UPPER : n <= 52 ? HILL : COURT);

  const START = { magdalene: TOMB - 190, joanna: TOMB - 210, marymother: TOMB - 230, peter: ROOM, cleopas: ROAD0, disciple: ROAD0 - 20, jesus: ROAD0 - 60, a1: TOMB, a2: TOMB - 104, cleopasT: TABLE + 76, discipleT: TABLE - 76, jesusT: TABLE, jesusB: BETHANY, peterB: BETHANY - 60, cleopasB: BETHANY - 88, cleopasR: ROOM + 60 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    // the women at the tomb (24:1-8), and telling the apostles (24:9-11)
    if (n <= 8) {
      const base = n === 1 ? lerp(TOMB - 210, TOMB - 92, clamp(v / 5, 0, 1)) : TOMB - 76;
      ['magdalene', 'joanna', 'marymother'].forEach((w, i) => {
        const o = { x: Math.round(base + i * 19), y: FEET + 4 + [0, 9, 3][i], dir: 1, hold: n <= 2 ? 'jar' : null, hand: n <= 2 ? [3, -15] : null, look: n === 2 ? 'ahead' : 'ahead' };
        if (n === 1) o.dir = 1;
        if (n === 3) Object.assign(o, { x: TOMB - 30 + i * 13, y: FEET - 2 + i * 4, look: 'down' });
        if (n === 4) o.look = 'up';
        if (n === 5) Object.assign(o, { pose: 'kneel', look: 'down' });
        if (n === 6 || n === 7) Object.assign(o, { pose: 'kneel', look: 'up' });
        if (n === 8) Object.assign(o, { smile: true, hand: i === 0 ? [6, -18] : null });
        at[w] = o;
      });
      if (n >= 4) { at.a1 = { person: 'angel', x: TOMB + 4, y: FEET - 2, dir: -1, hand: n === 6 ? [8, -16] : null }; at.a2 = { person: 'angel2', x: TOMB - 108, y: FEET + 2, dir: 1, hand: n === 7 ? [8, -18] : null }; }
    }
    if (n >= 9 && n <= 11) {
      ['magdalene', 'joanna', 'marymother'].forEach((w, i) => (at[w] = { x: ROOM - 78 + i * 19, y: 234 + i * 4, dir: 1, hand: i === 0 || n === 10 ? [8, -14] : null, smile: true }));
      at.peter = { x: ROOM + 10, dir: -1, look: n === 11 ? 'down' : 'ahead', pose: n === 11 ? 'sit' : 'stand' };
    }
    if (n === 12) at.peter = { x: v < 2.5 ? TOMB - 70 : TOMB - 20, dir: 1, pose: v < 2.5 ? 'walk' : 'reach', hand: v < 2.5 ? null : [8, -6], look: 'down', frame: s.now * 5 };
    // the road (24:13-28)
    if (n >= 13 && n <= 28) {
      const x = walkX(n, v), stop = n === 17 || n === 18 || n === 28;
      at.cleopas = { x, dir: 1, pose: stop ? 'stand' : 'walk', frame: s.now * 3, look: n === 17 || n === 21 ? 'down' : 'ahead', hand: n === 18 || n === 19 ? [8, -14] : null };
      at.disciple = { x: x - 20, y: FEET + 5, dir: 1, pose: stop ? 'stand' : 'walk', frame: s.now * 3 + 1, look: n === 17 || n === 21 ? 'down' : 'ahead', hand: n === 22 || n === 23 ? [8, -14] : null };
      if (n >= 15) at.jesus = { x: n === 15 ? Math.round(lerp(x - 80, x - 40, clamp(v / 5, 0, 1))) : n === 28 ? x + 40 : x - 40, dir: n === 17 || n === 18 ? 1 : 1, pose: stop ? 'stand' : 'walk', frame: s.now * 3 + 2, hand: n === 17 || n >= 25 && n <= 27 ? [8, -14] : null };
      if (n === 17 || n === 18) { at.cleopas.dir = -1; at.disciple.dir = -1; at.disciple.x = x + 18; }
    }
    // Emmaus (24:29-32)
    if (n === 29) {
      at.cleopas = { x: VILLAGE + 214, dir: 1, hand: [8, -12] }; at.disciple = { x: VILLAGE + 192, y: FEET + 5, dir: 1, hand: [8, -12] };
      at.jesus = { x: VILLAGE + 244, dir: -1 };
    }
    if (n >= 30 && n <= 32) { // close to, at the table; its edge is drawn over their knees
      const o = { scale: 3, y: 268, look: n === 31 ? 'up' : 'ahead', smile: n >= 31, hand: n === 32 ? [4, -15] : null };
      at.cleopasT = { ...o, person: 'cleopas', x: TABLE + 96, dir: -1 }; at.discipleT = { ...o, person: 'disciple', x: TABLE - 96, dir: 1 };
      if (n === 30) at.jesusT = { person: 'jesus', scale: 3, x: TABLE, y: 260, dir: 1, hand: [6, -15], look: 'down' };
    }
    if (n === 33) { at.cleopas = { x: Math.round(lerp(1880, 1730, clamp(v / 5, 0, 1))), dir: -1, pose: 'walk', frame: s.now * 5 }; at.disciple = { x: Math.round(lerp(1904, 1754, clamp(v / 5, 0, 1))), dir: -1, pose: 'walk', frame: s.now * 5 + 1 }; }
    // the eleven (24:34-49)
    if (n >= 34 && n <= 49) {
      const near = n === 40 || n === 41;
      at.peter = { x: near ? ROOM - 4 : ROOM - 30, dir: 1, hand: n === 34 ? [7, -16] : n === 40 ? [8, -8] : null, pose: n === 37 ? 'kneel' : n === 41 ? 'raise' : n >= 43 && n <= 48 ? 'sit' : 'stand', look: n === 37 || n === 40 ? 'down' : 'ahead', smile: n === 34 || n === 41 };
      at.cleopasR = { person: 'cleopas', x: near ? ROOM + 30 : ROOM + 40, dir: -1, hand: n === 35 ? [7, -14] : n === 42 ? [7, -12] : null, hold: n === 42 ? 'jar' : null, pose: n === 37 ? 'kneel' : n === 41 ? 'raise' : n >= 44 && n <= 48 ? 'sit' : 'stand', smile: n >= 41 };
      if (n >= 36) at.jesus = { x: ROOM + 16, dir: n === 42 || n === 43 ? 1 : -1, hand: n === 38 || n === 39 || n === 40 ? [8, -12] : n === 43 ? [4, -18] : n === 43 ? [4, -18] : n === 46 ? [8, -20] : n >= 44 && n <= 48 ? [7, -16] : n === 49 ? [5, -22] : null, look: n === 40 ? 'down' : n === 49 ? 'up' : 'ahead' };
    }
    // Bethany (24:50-52), the temple (24:53)
    if (n >= 50 && n <= 52) {
      if (n <= 51) at.jesusB = { person: 'jesus', x: BETHANY, dir: -1, pose: 'raise', y: n === 51 ? Math.round(202 - clamp(v / 6, 0, 1) * 130) : 202 };
      at.peterB = { person: 'peter', x: BETHANY - 60, y: 209, dir: 1, pose: n === 52 ? 'kneel' : 'stand', look: 'up' };
      at.cleopasB = { person: 'cleopas', x: BETHANY - 88, y: 215, dir: 1, pose: n === 52 ? 'kneel' : 'stand', look: 'up' };
    }
    if (n === 53) { at.peter = { x: TEMPLE + 20, dir: 1, pose: 'raise', look: 'up', smile: true }; at.magdalene = { x: TEMPLE - 6, dir: 1, pose: 'raise', look: 'up', smile: true }; }
    return at;
  }

  // the eleven, sitting in the room
  const ELEVEN = ['shem', 'ham', 'japheth', 'son', 'son2', 'jabal', 'jubal', 'enos', 'cainan'];
  const elevenX = (i) => (i < 5 ? ROOM - 176 + i * 25 : ROOM + 82 + (i - 5) * 27), elevenY = (i) => 214 + [26, 0, 34, 0, 30, 30, 0, 34, 26][i];
  function eleven(f, t, n) {
    const P = f.at(1);
    ELEVEN.forEach((w, i) => {
      const o = { who: w, figure: 'crowd', dir: i % 2 ? -1 : 1, pose: n === 37 ? 'kneel' : n === 36 || n >= 43 ? 'sit' : i % 3 ? 'sit' : 'stand', look: n === 37 ? 'down' : n === 36 || n === 49 ? 'up' : 'ahead', smile: n === 41 || n === 34 || n === 43 };
      if (n === 11 && i % 2) o.dir = 1;
      D.person(P, elevenX(i), elevenY(i), o);
    });
  }

  const LIME = [0xfcf0d8, 0xe4d0b0, 0xbca48c, 0x8c7870, 0x645660];
  // the rock face with the doorway cut in it, and the groove the stone ran in; row 0 is world row 46
  function paintTomb(k) {
    const W = 420, H = 196, L = k.layer(W, H);
    D.paintRange(L, { ridge: (x) => 20 + 150 * (1 - D.smooth(clamp((x - 20) / 90, 0, 1))) ** 1.4 + D.ridge(1201, 16, 30, 60, 0.6)(x) * 0.8 + 40 * D.smooth(clamp((x - 330) / 90, 0, 1)), cols: LIME, strata: 17, grain: 17, seed: 1201 });
    const dx = TOMB - 130, floor = 184;
    L.rect(dx - 30, floor - 70, 60, 70, (x, y) => (y < floor - 66 || x < dx - 27 ? LIME[0] : x > dx + 26 ? LIME[3] : LIME[vnoise(x / 6, y / 5, 1202) > 0.5 ? 1 : 2])); // the dressed front
    L.rect(dx - 17, floor - 50, 34, 50, (x, y) => (y < floor - 47 || x > dx + 14 ? 0x584850 : mixc(0x18121a, 0x3c3038, clamp((y - floor + 26) / 60, 0, 1)))); L.rect(dx - 13, floor - 13, 22, 4, 0x6c5c5c); // the shelf within
    L.rect(dx - 60, floor - 3, 190, 12, (x, y) => (y < floor - 1 ? LIME[0] : y < floor + 3 ? LIME[4] : LIME[2]));
    for (let i = 0; i < 60; i++) { const x = 118 + h2(i, 1203) * 280, y = 34 + h2(i, 1204) * 30, n = 3 + h2(i, 1205) * 9; for (let j = 0; j < n; j++) L.put(x + Math.sin(j) * 1.4, y + j, j % 3 ? 0x7c9458 : 0x4c6444); } // caper and ivy hanging
    return L;
  }

  // the upper room, filling the frame: three arches of dressed stone, the middle one open to the city
  function paintRoom(k) {
    const W = 580, H = 270, L = k.layer(W, H), P = [0xf4dcb8, 0xd8b890, 0xb0906c, 0x84685c], FLOOR = 208, mid = ROOM - UPPER + 50;
    for (let x = 0; x < W; x++) {
      const b = D.mod(x - mid - 40 + 150, 300) - 150, half = 112, arch = Math.abs(b) < half ? 130 - Math.sqrt(half * half - b * b) * 0.72 : 999, wx = x - mid + 168, open = Math.abs(wx) < 30;
      for (let y = 0; y < FLOOR; y++) {
        const inArch = y > arch, rim = inArch && y < arch + 6 || Math.abs(Math.abs(b) - half) < 4 && y > 128;
        if (open && y > 92 - Math.sqrt(900 - wx ** 2) * 0.6 + 20 && y < 158) { if (Math.abs(wx) > 27) L.put(x, y, P[3]); continue; }
        const block = y % 15 === 0 || (x + (Math.floor(y / 15) % 2) * 13) % 26 === 0;
        L.put(x, y, rim ? (b < 0 ? 0xfcecd0 : P[3]) : P[clamp(Math.floor((inArch ? 1.0 : 0.3) + vnoise(x / 18, y / 12, 1206) * 1.2 + (block && !inArch ? 0.8 : 0) + (y < 60 ? (60 - y) / 50 : 0) + bayer(x, y) * 0.7), 0, 3)]);
      }
      for (let y = FLOOR; y < H; y++) { const d = y - FLOOR + 14, tile = (Math.floor((x - mid) / d + 100) + Math.floor(700 / d)) % 2; L.put(x, y, y === FLOOR ? P[3] : [0xc49870, 0xa87c5c][tile]); }
    }
    for (let x = 0; x < W; x += 58) L.rect(x + 8, 0, 12, 22, (px, y) => (y > 19 ? 0x3c2824 : px < x + 11 ? 0x9c7048 : 0x684430)); // beams
    L.rect(mid - 202, 158, 68, 4, 0xfcecd0);
    return L;
  }

  // the room at Emmaus, close to: rough plaster, a deep window with the last of the day in it, a shelf
  function paintInn(k) {
    const W = 560, H = 270, L = k.layer(W, H), C = [0xd8a478, 0xac7858, 0x7c5044, 0x503438], wx = 396;
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
      if (Math.abs(x - wx) < 34 && y > 92 && y < 162) { const r = Math.min(34 - Math.abs(x - wx), y - 92, 162 - y); if (r > 7) continue; L.put(x, y, x > wx + 20 || y > 154 ? C[0] : C[3]); continue; }
      L.put(x, y, C[clamp(Math.floor(0.6 + vnoise(x / 34, y / 24, 1207) * 1.5 + vnoise(x / 7, y / 5, 1208) * 0.8 + (y < 70 ? (70 - y) / 60 : 0) + bayer(x, y) * 0.7), 0, 3)]);
    }
    L.rect(0, 18, W, 16, (x, y) => (y < 21 ? 0x9c7048 : y > 31 ? 0x2c1c20 : vnoise(x / 22, y / 2, 1210) > 0.5 ? 0x704a34 : 0x583828));
    L.rect(70, 150, 96, 5, (x, y) => (y < 152 ? 0xb0805c : 0x5c3c30));
    [[84, 10, 0xb86c48], [108, 13, 0xd0b08c], [132, 9, 0x8c5c48], [152, 11, 0xc89060]].forEach(([x, r, c]) => { L.ellipse(x, 150 - r, r * 0.8, r, (px) => (px < x - 1 ? mixc(c, 0xffe0b0, 0.25) : px > x + r * 0.35 ? mixc(c, 0x301c20, 0.4) : c)); L.rect(x - 3, 146 - r * 2, 7, 4, c); });
    for (let i = 0; i < 4; i++) { const x = 190 + i * 7; L.line(x, 34, x, 56 + i * 4, 0x6c4c34); L.ellipse(x, 60 + i * 4, 4, 5, 0xd8c08c); }
    return L;
  }

  // Jerusalem on its ridge: a long wall with towers, houses stacked behind, the gold-roofed temple
  function paintCity(k) {
    const W = 520, H = 100, L = k.layer(W, H);
    D.paintTown(L, { rise: (x) => 30 + 12 * Math.sin(x / 70), rows: 4, seed: 1211, cols: [0xfcf0dc, 0xdcc8ac, 0xb89c88, 0x8c747c], haze: 0.35, hazeCol: 0xe4d8d0, lit: 0.35, x0: 20, x1: 500 });
    L.rect(300, 14, 64, 46, (x, y) => (y < 18 ? 0xfcdc8c : x > 354 ? 0xb8a49c : (x - 300) % 11 < 3 && y > 24 ? 0xd8c8b4 : 0xfcf4e4)); L.rect(318, 4, 30, 12, (x, y) => (y < 7 ? 0xfcdc8c : 0xf4e8d4));
    for (let x = 0; x < W; x++) { const tower = x % 74 < 16, top = tower ? 62 : 72; for (let y = top - (x % 6 < 3 ? 3 : 0); y < H; y++) L.put(x, y, (y - top) % 6 === 5 || (x + (y / 6 | 0) * 5) % 12 === 0 ? 0xb8a08c : tower && x % 74 > 12 ? 0xac9484 : 0xdcc8ac); }
    return L;
  }

  const TERRACES = [0xd4d49c, 0xa8b87c, 0x7c9c68, 0x587c5c];
  // a hill stepped with terraces: each step a low wall of white stone over a strip of green
  function paintTerraces(L, crest, step, cols, seed) {
    for (let x = 0; x < L.w; x++) {
      const top = Math.round(crest(x)), lean = (crest(x + 6) - crest(x - 6)) / 12;
      for (let y = top; y < L.h; y++) {
        const d = y - top, bed = d + (vnoise(x / 40, 2, seed) - 0.5) * step * 1.4, r = D.mod(bed, step), field = h2(Math.floor(bed / step), Math.floor((x + Math.floor(bed / step) * 37) / 88));
        L.put(x, y, d < 1 ? cols[0] : r < 2 && d > 4 ? (r < 1 ? 0xf0e4cc : 0xa89888) : cols[clamp(Math.floor(0.5 + field * 1.5 + (r / step) * 0.9 - lean * 1.2 + bayer(x, y) * 0.8), 0, 3)]);
      }
    }
    for (let i = 0; i < L.w / 13; i++) { const x = h2(i, seed + 1) * L.w, y = crest(x) + 6 + h2(i, seed + 2) * (L.h - crest(x) - 8), r = 2.5 + h2(i, seed + 3) * 3; L.ellipse(x, y - r, r * 1.3, r, (px, py) => (py < y - r ? 0x94a884 : 0x50684c)); }
  }
  const hillTop = (x) => 46 + Math.sin(x / 120) * 13 + Math.sin(x / 47 + 1) * 4; // row in the near hills layer
  // The things they speak of, twice life size: on the road they stand up behind the hill, pale with
  // distance; in the upper room the lamps throw them on the wall. ground(x): the row they stand on.
  function tell(Q, kind, cx, ground, pale) {
    const wash = (c) => mixc(c, pale, 0.42), P = D.shapes({ put: (x, y, c) => { const own = typeof c === 'function' ? c(Math.round(x), Math.round(y)) : c; if (own !== null && own !== undefined) Q.put(x, y, wash(own)); }, glow: (x, y, c, a) => Q.glow(x, y, c, a) }); P.as = () => P;
    const who = (w, dx, o) => { const x = cx + dx; D.person(D.scaled(P, x, ground(x), 2), x, ground(x), Object.assign({ who: w, figure: 'vision', dir: 1 }, o)); };
    const orb = (dx, r) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.hypot(x, y) <= r) P.glow(cx + dx + x, ground(cx + dx) - 6 + y, Math.hypot(x, y) < r - 3 ? [1, 0.97, 0.82] : [1, 0.84, 0.5], 1); };
    const cross = (dx, h) => { const g = ground(cx + dx); P.rect(cx + dx - 2, g - h, 4, h, 0x4c3838); P.rect(cx + dx - h * 0.24, g - h * 0.8, h * 0.48, 4, 0x4c3838); };
    const cave = (dx) => { const g = ground(cx + dx); P.ellipse(cx + dx, g - 8, 34, 30, (x, y) => (Math.hypot((x - cx - dx) / 15, (y - g + 4) / 22) < 1 ? 0x2c2028 : y < g - 26 ? 0xe4d4bc : 0xb8a490)); };
    if (kind === 'crosses') { cross(-56, 46); cross(0, 60); cross(56, 46); }
    if (kind === 'teach') { who('jesus', -66, { hand: [8, -16] }); for (let i = 0; i < 5; i++) who(ELEVEN[i], -18 + i * 27, { pose: 'sit', dir: -1 }); }
    if (kind === 'dawn') orb(0, 26);
    if (kind === 'women') ['magdalene', 'joanna', 'marymother'].forEach((w, i) => who(w, -34 + i * 32, { hold: 'jar', hand: [3, -15] }));
    if (kind === 'angels') { who('angel', -30, { hand: [8, -16] }); who('angel2', 30, { dir: -1 }); }
    if (kind === 'empty') { cave(26); who('peter', -44, { look: 'down' }); }
    if (kind === 'prophets') { who('moses', -70, { old: true, hold: 'staff', hand: [3, -13] }); ['noah', 'enoch', 'methuselah'].forEach((w, i) => who(w, -8 + i * 40, { old: true, dir: -1, hand: [6, -12] })); }
    if (kind === 'bread') { who('disciple', -54, {}); who('jesus', 0, { hand: [6, -15], look: 'down' }); who('cleopas', 54, { dir: -1 }); const g = ground(cx); P.rect(cx - 80, g - 20, 160, 20, (x, y) => (y < g - 16 ? 0xfcf4e4 : 0xa87c60)); for (const d of [-8, 8]) P.ellipse(cx + d, g - 23, 6, 4, 0xd89c5c); }
    if (kind === 'risen') { cave(-70); orb(0, 20); cross(50, 38); cross(74, 46); cross(98, 38); }
    if (kind === 'nations') ['egyptian', 'son', 'abimelech', 'phichol', 'hagar', 'ishmael', 'daughter2', 'zipporah'].forEach((w, i) => who(w, -92 + i * 26, { dir: i % 2 ? 1 : -1, smile: true }));
  }
  const speakOf = (f, s, kind, ground) => { const a = s.track('told', kind ? 1 : 0, 1.5); if (a > 0.01 && kind) tell(f.at(0, { reveal: a }), kind, 270, ground, 0xfcecd0); };
  const speakOnWall = (f, s, kind) => { const a = s.track('thrown', kind ? 1 : 0, 1.5); if (a > 0.01 && kind) tell(f.at(1, { reveal: a, shadow: false }), kind, ROOM + 40, () => 204, 0xb87c50); };

  D.scene({
    id: 'emmaus',
    textArea: 'top',
    verses: {
      '24:1': 'Very early on the first day of the week, the women come into the garden with the spices they had prepared.',
      '24:2': 'The great round stone is rolled away from the tomb.',
      '24:3': 'They go in, and the body of the Lord Jesus is not there.',
      '24:4': 'As they wonder, two men in shining garments stand by them.',
      '24:5': 'Afraid, they bow their faces to the earth: why seek ye the living among the dead?',
      '24:6': 'He is not here, but is risen: remember how he spake unto you in Galilee.',
      '24:7': 'The Son of man must be crucified, and the third day rise again. Three crosses stand faint on a far hill.',
      '24:8': 'And they remember his words.',
      '24:9': 'Morning in Jerusalem. They come back and tell the eleven, gathered in the upper room.',
      '24:10': 'Mary Magdalene, and Joanna, and Mary the mother of James, and the others with them.',
      '24:11': 'Their words seem to them idle tales; Peter sits with his head down.',
      '24:12': 'Then Peter runs to the tomb, stoops down, and sees the linen clothes laid by themselves.',
      '24:13': 'The same day two of them walk out on the road to Emmaus, threescore furlongs.',
      '24:14': 'They talk together of all these things.',
      '24:15': 'Jesus himself draws near and goes with them.',
      '24:16': 'But their eyes are holden, that they should not know him.',
      '24:17': 'What manner of communications are these? They stand still, looking sad.',
      '24:18': 'Cleopas answers: art thou only a stranger in Jerusalem?',
      '24:19': 'Concerning Jesus of Nazareth, a prophet mighty in deed and word.',
      '24:20': 'How the chief priests and our rulers delivered him, and crucified him.',
      '24:21': 'But we trusted it had been he which should have redeemed Israel; this is the third day.',
      '24:22': 'Certain women of our company were early at the sepulchre.',
      '24:23': 'They found not his body, and saw a vision of angels, which said he was alive.',
      '24:24': 'Some of us went and found it even so: but him they saw not.',
      '24:25': 'O fools, and slow of heart to believe all that the prophets have spoken.',
      '24:26': 'Ought not Christ to have suffered these things, and to enter into his glory?',
      '24:27': 'Beginning at Moses and all the prophets, he expounds to them the scriptures.',
      '24:28': 'They draw near the village, and he makes as though he would go further.',
      '24:29': 'Evening. They constrain him: abide with us, for the day is far spent.',
      '24:30': 'At the table he takes bread, and blesses it, and breaks it, and gives to them.',
      '24:31': 'Their eyes are opened and they know him; and he vanishes out of their sight.',
      '24:32': 'Did not our heart burn within us while he talked with us by the way?',
      '24:33': 'They rise the same hour and hurry back by night to Jerusalem.',
      '24:34': 'They find the eleven gathered: the Lord is risen indeed, and hath appeared to Simon.',
      '24:35': 'And they tell how he was known of them in breaking of bread.',
      '24:36': 'As they speak, Jesus himself stands in the midst of them: peace be unto you.',
      '24:37': 'They are terrified, and suppose they have seen a spirit.',
      '24:38': 'Why are ye troubled?',
      '24:39': 'Behold my hands and my feet, that it is I myself.',
      '24:40': 'He shews them his hands and his feet.',
      '24:41': 'They believe not for joy, and wonder: have ye here any meat?',
      '24:42': 'They give him a piece of broiled fish, and of an honeycomb.',
      '24:43': 'And he takes it, and eats before them.',
      '24:44': 'All things must be fulfilled, written in the law of Moses, the prophets and the psalms.',
      '24:45': 'Then he opens their understanding of the scriptures.',
      '24:46': 'Thus it behoved Christ to suffer, and to rise from the dead the third day.',
      '24:47': 'Repentance and remission of sins preached in his name among all nations, beginning at Jerusalem.',
      '24:48': 'And ye are witnesses of these things.',
      '24:49': 'Tarry in the city until ye be endued with power from on high.',
      '24:50': 'Dawn on the hill at Bethany. He lifts up his hands and blesses them.',
      '24:51': 'While he blesses them he is parted from them, and carried up into heaven.',
      '24:52': 'They worship him, and go back to Jerusalem with great joy.',
      '24:53': 'And they are continually in the temple, praising and blessing God. Amen.',
    },

    setup(k) {
      const FLOWERS = [['stone', 3, [0xe85c4c, 0xc03c3c, 0x7c2c34]], ['stone', 1.4, [0xfcf4e0, 0xe8d8c0, 0x8c8068]], ['grass', 9, [0xc8d088, 0x94a860, 0x587448]]];
      const MEADOW = [0xc4c890, 0xa4b074, 0x849860, 0x647c50, 0x4c6444];
      const garden = k.layer(560, 90); D.paintLand(garden, { top: 190, line: (x) => 206 + Math.sin(x / 50) * 3, seed: 1220, cols: MEADOW, marks: FLOWERS, over: (x, y) => D.trail(x, y, 238 - Math.max(0, x - 180) * 0.04, 8, [0xe8d8b4, 0xccb890], 1221) });
      const road = k.layer(1480, 100); D.paintLand(road, { top: 176, line: (x) => 194 + Math.sin(x / 70) * 5, seed: 1222, cols: MEADOW, marks: FLOWERS, over: (x, y) => D.trail(x, y, 236 + Math.sin(x / 90) * 3, 12, [0xf4e8cc, 0xdcc8a4], 1223) });
      const hill = k.layer(600, 100); D.paintLand(hill, { top: 172, line: (x) => 194 + ((x - 250) / 300) ** 2 * 66 + Math.sin(x / 17) * 1.5, seed: 1224, cols: [0xe0d8a4, 0xb8bc80, 0x8ca068, 0x647c54], marks: FLOWERS });
      const hills = k.layer(1300, 100); paintTerraces(hills, hillTop, 12, TERRACES, 1225);
      const back = k.layer(900, 60); D.paintRange(back, { ridge: D.ridge(1226, 34, 24, 110, 0.2), cols: [0xc4ccb4, 0xa8b8ac, 0x90a4a4, 0x7c9098], foot: 0xd8dcc8, grain: 22, seed: 1226 });
      // what is seen from Bethany: the wilderness falling away to the Salt Sea, and Moab beyond it
      const vale = k.layer(760, 130); D.paintRange(vale, { ridge: D.ridge(1227, 34, 18, 90, 0.3), cols: [0xdcc8d4, 0xbcb0cc, 0xa098c0, 0x8884b0], foot: 0xe8d8d8, grain: 14, seed: 1227 }); vale.rect(0, 46, 760, 10, (x, y) => (y < 48 || vnoise(x / 20, y, 1228) > 0.7 ? 0xf0f0ec : 0xa8c0d8)); const wild = k.layer(760, 90); D.paintRange(wild, { ridge: D.ridge(1229, 40, 26, 44, 0.5), cols: [0xf4dcb8, 0xdcb898, 0xb89488, 0x947880], grain: 12, seed: 1229 });
      const olives = [1.15, 0.8, 0.95, 0.7, 0.9, 1].map((size, i) => D.paintPlant(k, 'oak', 1230 + i, size, [0xdce0c0, 0xacb894, 0x7c8f74, 0x566c5c, 0x3c5048]));
      const houses = [[0, 70, 52, 1], [86, 56, 40, 0], [172, 92, 62, 1]].map(([x, w, h, door], i) => { const L = k.layer(w + 22, h + 4); D.paintHouse(L, 0, h + 3, { w, h, cols: [0xfcecd0, 0xdcc0a0, 0xb09080, 0x7c6468], brick: i === 1, side: 14, door: door ? 18 : 30, doorH: 32, windows: [[w - 16, 14], [w - 30, 14]], lit: true, seed: 1240 + i }); return [x, L]; });
      // the temple's court: a porch of white pillars, and the gold front of the house behind it
      const court = k.layer(560, 270);
      for (let x = 0; x < 560; x++) for (let y = 214; y < 270; y++) court.put(x, y, y === 214 ? 0xfcf4e4 : D.mod((x - 260) * 22 / (y - 200), 22) < 0.8 || [222, 233, 250].includes(y) ? 0xb8a89c : vnoise(x / 30, y / 4, 1250) > 0.5 ? 0xf0e4d0 : 0xe0d0bc);
      court.rect(170, 44, 180, 170, (x, y) => (y < 52 ? 0xfcdc8c : y < 56 ? 0xb88440 : x > 336 ? 0xb8a49c : (x - 170) % 45 < 9 ? ((x - 170) % 45 > 6 ? 0xc4b4a8 : 0xfcf8ec) : 0xe4d8c8)); court.rect(236, 96, 48, 118, (x, y) => (y < 101 || x < 240 || x > 279 ? 0xfcdc8c : (x - 260) % 10 === 0 || y % 14 === 0 ? 0x8c6030 : 0xd8a44c));
      for (let i = 0; i < 34; i++) court.ellipse(228 + i * 2, 90 + Math.sin(i / 3) * 3, 3, 3, i % 2 ? 0xfce49c : 0xb88440); // the golden vine over the door
      for (const cx of [26, 92, 428, 494]) { for (let y = 78; y < 214; y++) for (let d = -11; d <= 11; d++) court.put(cx + d, y, [0xfcf8f0, 0xf0e4d4, 0xd0c0b4, 0xa89894][clamp(Math.floor(0.8 + (d / 11) * 1.6 + bayer(cx + d, y) * 0.8), 0, 3)]); court.rect(cx - 16, 70, 32, 9, (x, y) => (y < 73 ? 0xfcdc8c : 0xf0e4d4)); court.rect(cx - 15, 208, 30, 7, 0xe0d0bc); }
      for (const [x0, w] of [[0, 122], [398, 162]]) court.rect(x0, 52, w, 18, (x, y) => (y < 55 ? 0xfcf8ec : y > 66 ? 0xa89894 : x % 14 < 3 ? 0xd8a44c : 0xe8dccc));
      return { garden, road, hill, hills, back, vale, wild, olives, houses, court, tomb: paintTomb(k), room: paintRoom(k), inn: paintInn(k), city: paintCity(k), stars: D.makeStars(300, 900, 160), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), v = s.vt, sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      const onRoad = n >= 13 && n <= 28;
      f.camera(s.track('place', onRoad ? ROAD0 - 200 : CAM(n, v), 1.6) + s.track('along', onRoad ? walkX(n, v) - ROAD0 : 0, 1.6));
      f.haze = 0.08; f.wash = 0.7;
      const cam = f.camX, sun = { first: [70, 170], morning: [120, 46], road: [350, 44], evening: [400, 132], bethany: [380, 120] }[sky];
      const [sx, sy] = s.track('sun', sun || [240, 330], 3);
      if (sky !== 'night' && sky !== 'lamps') D.shine(f, sx, sy, { veil: sky === 'road' ? 0.1 : 0 }); else D.overcast(f);
      D.drawStars(f, t, A.stars, Math.max(night, sky === 'first' ? 0.3 : 0));
      if ((sky === 'night' || sky === 'lamps')) D.moon(f, n === 33 ? 372 : 300, n === 33 ? 48 : 118, 1, 9);

      // ---- what lies behind each place
      if (cam < 2700) f.layer(A.back, 0.12, { y: 118 });
      if (cam < 1240) f.layer(A.city, 0.4, { x: cam > 520 ? UPPER * 0.4 - 130 : -190, y: cam > 520 ? 92 : 112 });
      const kind = { 7: 'crosses', 19: 'teach', 20: 'crosses', 21: 'dawn', 22: 'women', 23: 'angels', 24: 'empty', 27: 'prophets', 35: 'bread', 44: 'prophets', 46: 'risen', 47: 'nations' }[n];
      if (cam > 1000 && cam < 2500) {
        speakOf(f, s, kind, (x) => Math.round(104 + hillTop(x + cam * 0.4 - 380)) + 2);
        f.layer(A.hills, 0.4, { x: 380, y: 104 });
      }
      if (cam > 2700 && cam < 3600) { f.layer(A.vale, 0.1, { x: 210, y: 128 }); f.layer(A.wild, 0.3, { x: 820, y: 168 }); }

      // ---- the places
      f.layer(A.garden, 1, { x: GARDEN, y: 190 });
      f.layer(A.tomb, 1, { x: 130, y: 46 });
      D.place(f, A.olives[0], 62, 226); D.place(f, A.olives[4], 512, 246);
      f.layer(A.road, 1, { x: 1120, y: 176 });
      [[1240, 212, 1], [1468, 206, 3], [1640, 214, 2], [1852, 205, 3], [1990, 212, 5]].forEach(([x, y, i]) => D.place(f, A.olives[i], x, y));
      for (const [x, L] of A.houses) D.place(f, L, VILLAGE + 280 + x * 0.9, 218 - (x === 86 ? 8 : 0));
      f.layer(A.hill, 1, { x: HILL - 20, y: 172 }); D.place(f, A.olives[2], HILL + 440, 216);
      f.layer(A.court, 1, { x: COURT - 20, y: 0 });
      f.layer(A.room, 1, { x: UPPER - 50, y: 0 });
      f.layer(A.inn, 1, { x: INN - 40, y: 0 });
      const P = f.at(1);
      // three crosses on a far hill (24:7)
      if (n === 7 && cam < 200) { const C = f.at(0, { reveal: s.p('24:7', 2) }); for (let x = 84; x < 212; x++) for (let y = Math.round(206 - 40 * Math.sin((x - 84) / 128 * Math.PI)); y < 210; y++) C.put(x, y, y < 208 - 40 * Math.sin((x - 84) / 128 * Math.PI) ? 0xb0949c : 0x84707c); for (const [x, h] of [[128, 20], [148, 28], [168, 20]]) { C.rect(x, 168 - h, 2, h, 0x3c3040); C.rect(x - 6, 173 - h, 14, 2, 0x3c3040); } }
      // the round stone, rolled away along its groove
      const ox = TOMB + 58; P.ellipse(ox, 206, 24, 24, (x, y) => { const r = Math.hypot(x - ox, y - 206), a = (x - ox) * 0.6 + (y - 206) * 0.8; return r > 22.5 ? LIME[4] : r > 20 ? (a < 0 ? LIME[0] : LIME[3]) : LIME[clamp(Math.floor(1.2 + a / 22 + (vnoise(x / 4, y / 4, 1260) - 0.5) * 1.6 + bayer(x, y) * 0.7), 0, 3)]; });
      // the linen clothes, laid by themselves (24:12)
      if (n === 12 || n === 3) { P.ellipse(TOMB - 4, 217, 8, 2.4, PAL.cream); P.ellipse(TOMB + 7, 216, 3, 2, 0xe0dce4); }
      const upstairs = n >= 34 && n <= 49 || n >= 9 && n <= 11;
      if (upstairs) {
        speakOnWall(f, s, kind);
        // a long low table set for supper, with the eleven about it
        P.rect(ROOM - 150, 218, 330, 5, (x, y) => (y < 220 ? 0xfcf4e4 : 0xd0bca8)); P.rect(ROOM - 150, 223, 330, 7, (x, y) => (x % 19 < 3 ? 0xa85c4c : 0xb8a494));
        for (let i = 0; i < 11; i++) { const x = ROOM - 136 + i * 30; if (i % 3 === 0) { P.rect(x, 210, 6, 8, 0xb0704c); P.rect(x + 1, 208, 4, 2, 0x84503c); } else P.ellipse(x + 3, 217, 6, 2, i % 3 === 1 ? 0xd8a064 : 0x9c6448); }
        eleven(f, t, n);
      }
      // the cloud that takes him up (24:51)
      if (n === 51) { const C = f.at(1, { reveal: clamp((v - 2.5) / 3, 0, 1) }), cy = 206 - clamp(v / 6, 0, 1) * 130; for (const [dx, dy, r] of [[-30, 4, 13], [-14, -1, 17], [6, 2, 19], [26, 3, 14], [42, 7, 9]]) C.ellipse(BETHANY + dx, Math.round(cy + dy), r, r * 0.6, (x, y) => (y < cy + dy - r * 0.15 ? PAL.cream : y < cy + dy + r * 0.3 ? 0xe8dcdc : 0xc0b8cc)); }
      if (n === 53) for (let i = 0; i < 12; i++) { const x = COURT + 30 + i * 38 + h2(i, 1261) * 14; if (Math.abs(x - TEMPLE) > 30) D.person(P, Math.round(x), Math.round(226 + h2(i, 1262) * 30), { who: ELEVEN[i % 9], figure: 'crowd', dir: x < TEMPLE ? 1 : -1, pose: i % 3 ? 'raise' : 'kneel', look: 'up', smile: true }); }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: (x) => (x > UPPER && x < UPPER + 480 || x > COURT ? 240 : FEET), walk: () => ([13, 29, 33, 34, 50, 53].includes(n) ? { pace: 500, max: 1.5, min: 0.5 } : n === 12 ? { pace: 90, max: 3 } : n === 1 ? { pace: 40, max: 5 } : {}) });

      // the table at Emmaus, between us and them: a cloth, a cup, a lamp, and the bread, whole until he breaks it
      if (cam > 2200 && cam < 3000) {
        P.rect(TABLE - 164, 226, 328, 44, (x, y) => (y < 232 ? (y === 226 ? 0xfcf4e4 : 0xe8d8c4) : y < 248 + Math.sin(x / 9) * 2 ? ((x + (y >> 3)) % 23 < 2 ? 0xa85c4c : (x + Math.round(Math.sin(y / 5) * 2)) % 17 < 3 ? 0xb8a494 : 0xd4c0ac) : 0x4c3028));
        const broken = n > 30 || n === 30 && v > 3.5 ? 1 : 0, gap = broken * 11;
        const loaf = (x0, side) => P.ellipse(x0, 222, 13, 6, (x, y) => ((x - x0) * side > 3 + (y % 3) && broken ? null : y < 219 ? 0xe8b474 : y < 224 ? 0xc48850 : 0x8c5838));
        if (broken) { loaf(TABLE - gap, 1); loaf(TABLE + gap, -1); P.rect(TABLE - gap + 2, 219, 2, 7, 0xfcecc8); P.rect(TABLE + gap - 3, 219, 2, 7, 0xfcecc8); } else loaf(TABLE, 0);
        P.rect(TABLE + 40, 214, 11, 12, (x, y) => (y < 216 ? 0x50242c : x > TABLE + 47 ? 0x84503c : 0xc08058)); P.rect(TABLE + 42, 226, 7, 2, 0x84503c);
        P.ellipse(TABLE - 46, 223, 9, 4, (x, y) => (y < 221 ? 0xd89868 : 0x8c5440)); D.fire(P, t, TABLE - 38, 219, 2, 11);
        f.light(TABLE - 30, 196, 190, 0.85, 1);
      }
      // what they set before him in the upper room (24:42-43)
      if (n >= 41 && n <= 43) { const x = ROOM + 46; P.rect(x - 14, 246, 34, 3, 0xb0805c); P.rect(x - 12, 249, 3, 8, 0x6c4838); P.rect(x + 15, 249, 3, 8, 0x6c4838); if (n >= 42) { P.ellipse(x - 5, 244, 7, 2.4, 0xb8a89c); P.rect(x - 14, 242, 3, 5, 0x8c7c78); P.rect(x + 8, 240, 8, 6, (px, y) => ((px + y) % 3 ? 0xf0b848 : 0xa86c28)); } }

      // lights: the shining men (24:4-7), the lamps of the upper room, the risen Lord
      if (n >= 4 && n <= 8) { f.light(TOMB + 4, FEET - 18, 62, 0.8, 1); f.light(TOMB - 108, FEET - 14, 62, 0.8, 1); }
      if (cam > 300 && cam < 1100) for (const dx of [-100, 192]) { P.line(ROOM + dx, 22, ROOM + dx, 92, 0x4c3830); P.ellipse(ROOM + dx, 96, 9, 4, (x, y) => (y < 95 ? 0xf0c078 : 0x9c6438)); if (night > 0.3 || n >= 34 && n <= 49) { D.fire(P, t + dx, ROOM + dx, 93, 3, 10); f.light(ROOM + dx, 130, 190, 0.75, 1); } }
      if (n === 29) f.light(VILLAGE + 280, FEET - 30, 110, 0.6, 1);
      const lord = s.track('lord', n === 36 || n === 49 || n >= 50 && n <= 51 || n === 31 ? 1 : n >= 37 && n <= 48 ? 0.5 : 0, 1.5);
      if (lord > 0.01) f.light(n >= 50 ? BETHANY : n === 31 ? TABLE : ROOM + 16, n === 51 ? 186 - clamp(v / 6, 0, 1) * 130 : n >= 50 ? 186 : 216, n === 31 ? 130 : 74, lord * 0.8, 1);
      if (n === 39 || n === 40) { const hy = n === 39 ? 228 : 238; for (const dx of [-6, 8]) { P.glow(ROOM + 16 + dx, hy, [1, 0.9, 0.7], 0.9); f.light(ROOM + 16 + dx, hy, 16, 0.9, 1); } }
      if (n === 45) [...ELEVEN.map((w, i) => [elevenX(i), elevenY(i)]), [ROOM - 30, 240], [ROOM + 40, 240]].forEach(([x, y]) => { for (const d of [-1, 0, 1]) P.glow(x + d, y - 35 + Math.abs(d), [1, 0.92, 0.6], 0.9); f.light(x, y - 24, 20, 0.7, 1); });
      if (n === 32) for (const dx of [-96, 96]) f.light(TABLE + dx, 214, 46, 0.5 + Math.sin(t * 2) * 0.2, 1);
      A.n = n; A.lord = lord;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // he vanishes out of their sight (24:31)
      if (n === 31) for (let i = 0; i < 90; i++) { const k = (t * 0.3 + h2(i, 1)) % 1; f.add(f.sx(TABLE + (h2(i, 2) - 0.5) * 44, 1), 216 - k * 110, 0.5 * (1 - k), 0.46 * (1 - k), 0.3 * (1 - k)); }
      // light from heaven at the ascension (24:51)
      if (n === 51 || n === 52) D.shaft(f, t, f.sx(BETHANY, 1), 204, n === 51 ? 1 : 0.5, { spread: 52, color: 0xfff4d8 });
    },
  });
})(globalThis.Diorama);
