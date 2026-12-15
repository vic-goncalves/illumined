// Genesis 11:10-32. Not one homestead this time but a river: each generation of Shem's line pitches
// its camp further down the river, so the camera travels downstream through four centuries in the
// course of one long day, from Shem at dawn to Terah's sons at sunset, and on to Ur of the Chaldees,
// a walled city with a stepped temple under a crescent moon. There Haran dies; Abram and Nahor marry;
// Sarai has no child. At dawn Terah takes his household back up the river to Haran, and dies there.
// Its own: the only scene where half the frame is water. A long level reach of the Euphrates slides by,
// every camp and palm doubled in it, reeds passing close in front; the land goes from alpine foothills to
// bare silt as the river runs down to Ur.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp } = D;
  const HORIZON = 186;
  const FEET = 214; // the far bank, where the camps stand; the river runs in front of it
  const RIVER = [221, 270];
  const STEP = 250;
  const campX = (g) => 300 + g * STEP;
  const UR = campX(9) + 60;
  const UR_ = 300 + 9 * 250 + 60;
  const HARAN = UR_ - 640; // upstream from Ur, among the older camps
  const WORLD_W = UR + 520;

  // the line: father, son, and the verses of their two beats
  const GENS = [
    ['shem', '11:10', '11:11'], ['arphaxad', '11:12', '11:13'], ['salah', '11:14', '11:15'], ['eber', '11:16', '11:17'],
    ['peleg', '11:18', '11:19'], ['reu', '11:20', '11:21'], ['serug', '11:22', '11:23'], ['nahor0', '11:24', '11:25'], ['terah', '11:26'],
  ];
  // the early fathers wear borrowed looks; Terah's house has its own
  const LOOK = { shem: 'shem', arphaxad: 'enos', salah: 'cainan', eber: 'jared', peleg: 'mahalaleel', reu: 'son', serug: 'methuselah', nahor0: 'son2', terah: 'terah' };
  const n_ = (c) => Number(c.split(':')[1]);
  const genOf = (n) => (n >= 26 ? 8 : Math.floor((n - 10) / 2));

  const SKIES = [
    { cols: [0x4a5a8c, 0x8a88aa, 0xd8a89a, 0xf6c890, 0xfff0c8], amb: [0.92, 0.84, 0.78] },
    { cols: [0x6a8cc4, 0x9cb4d4, 0xd8dcd4, 0xf4e8cc, 0xfcf0d8], amb: [1, 0.96, 0.9] },
    { cols: [0x5a88c8, 0x8eb0d8, 0xc8d8e0, 0xf0ecd8, 0xfaf4e0], amb: [1.04, 1.02, 0.94] },
    { cols: [0x4e7cbc, 0x80a4d4, 0xbcd0e0, 0xece8d4, 0xf8eccc], amb: [1.08, 1.04, 0.92] },
    { cols: [0x5a84bc, 0x8ea8cc, 0xccd0d0, 0xf0e4c4, 0xfae8c0], amb: [1.06, 1, 0.88] },
    { cols: [0x5a78a8, 0x9a9aa8, 0xdcc4a0, 0xf4d4a0, 0xfce0b4], amb: [1.04, 0.94, 0.8] },
    { cols: [0x4a5a8c, 0x9a8494, 0xe8a878, 0xf8c878, 0xfce0a8], amb: [1, 0.86, 0.7] },
    { cols: [0x343c6c, 0x6a5a80, 0xc8786a, 0xf0a060, 0xfcc880], amb: [0.92, 0.76, 0.66] },
    { cols: [0x22264a, 0x4a3a62, 0x9a4e58, 0xd8704c, 0xf0a060], amb: [0.82, 0.64, 0.58] },
  ];
  const NIGHT = { cols: [0x070a1a, 0x0e1430, 0x18224a, 0x24305a, 0x323e68], amb: [0.46, 0.46, 0.64] };
  const DAWN = { cols: [0x4a5a8c, 0x8a88aa, 0xd8a89a, 0xf6c890, 0xfff0c8], amb: [0.92, 0.84, 0.78] };
  const SKY = {};
  SKIES.forEach((sk, i) => { SKY[`g${i}`] = sk; });
  Object.assign(SKY, { night: NIGHT, dawn: DAWN });
  const skyName = (n) => (n <= 26 ? `g${genOf(n)}` : n <= 30 ? 'night' : n === 31 ? 'dawn' : 'night');
  const SUN = (n) => (n <= 26 ? [60 + genOf(n) * 48, 190 - Math.sin((genOf(n) / 8) * Math.PI) * 160] : n === 31 ? [60, 186] : [300, 320]);
  const cameraFor = (n) => (n <= 26 ? campX(genOf(n)) - 200 : n <= 30 ? UR - 200 : n === 31 ? UR - 320 : HARAN - 60);

  function castFor(s) {
    const n = n_(s.cur), at = {};
    if (n <= 25) {
      const g = genOf(n), [father] = GENS[g], x = campX(g), begat = n % 2 === 0;
      const son = GENS[g + 1][0];
      at.father = { person: LOOK[father], x, dir: -1, old: !begat, smile: begat, look: begat ? 'down' : 'ahead' };
      at.mother = { person: 'wife', cloth: [[0xd8a088, 0xb87c66, 0x8a5848], [0xa8c0b0, 0x84a08c, 0x5e7866], [0xe8c890, 0xc8a46a, 0x9a7a4a]][g % 3], x: x - 18, dir: 1, hold: begat ? 'baby' : null, hand: [3, -15] };
      if (!begat) { at.son = { person: LOOK[son], x: x + 20, dir: -1 }; at.kin = { person: g % 2 ? 'daughter' : 'daughter2', x: x - 40, dir: 1 }; }
    } else if (n === 26) {
      const x = campX(8);
      at.terah = { x, dir: -1, smile: true };
      at.abram = { x: x + 20, dir: -1 }; at.nahor = { x: x + 34, dir: -1 }; at.haran = { x: x + 48, dir: -1 };
    } else if (n <= 30) {
      // in Ur
      at.terah = { x: UR - 60, dir: 1, old: true, look: n === 28 ? 'down' : 'ahead' };
      at.abram = { x: UR - 40, dir: n === 29 ? 1 : -1 }; at.nahor = { x: UR - 6, dir: -1 };
      if (n === 27) { at.haran = { x: UR + 20, dir: -1, hold: 'baby', hand: [3, -15], smile: true }; }
      if (n === 28 && !(s.vt > 2.8)) at.haran = { x: UR + 20, pose: 'lie', dir: 1, blink: true };
      if (n >= 28) at.lot = { x: UR + 36, dir: -1, look: n === 28 ? 'down' : 'ahead' };
      if (n >= 29) { at.sarai = { x: UR - 26, dir: 1, smile: n === 29 }; at.milcah = { x: UR + 8, dir: -1, hold: n === 30 ? 'baby' : null, hand: [3, -15] }; }
      if (n === 30) { at.sarai = { x: UR - 26, dir: 1, look: 'down' }; at.kin = { person: 'daughter2', x: UR + 22, dir: -1, hold: 'baby', hand: [3, -15] }; }
    } else if (n === 31) {
      // setting out west, up the river toward Haran
      for (const [who, dx] of [['terah', 0], ['abram', 14], ['sarai', 26], ['lot', 40]]) at[who] = { x: UR - 300 - dx, dir: -1, old: who === 'terah' };
    } else {
      // in Haran, years later: they are simply there (new figures, the same people), not walking in
      if (!(s.vt > 3)) at.terahH = { person: 'terah', x: HARAN + 40, pose: 'lie', dir: 1, old: true, blink: true };
      at.abramH = { person: 'abram', x: HARAN + 66, dir: -1, look: 'down' }; at.saraiH = { person: 'sarai', x: HARAN + 80, dir: -1, look: 'down' }; at.lotH = { person: 'lot', x: HARAN + 94, dir: -1, look: 'down' };
    }
    return at;
  }
  const START = { father: 300, mother: 282, son: 320, kin: 260, terah: campX(8), abram: campX(8) + 20, nahor: campX(8) + 34, haran: campX(8) + 48, lot: UR + 36, sarai: UR - 26, milcah: UR + 8,
    terahH: HARAN + 40, abramH: HARAN + 66, saraiH: HARAN + 80, lotH: HARAN + 94 };

  const bank = (x) => 222 + Math.sin(x / 70) * 2.5 + (vnoise(x / 13, 3, 9) - 0.5) * 5;
  const south = (x) => clamp((x - 900) / (UR - 900), 0, 1); // how far down the river: green at the top, silt at Ur
  const CLOTH = [[0xb08a70, 0x80604e, 0x54403a], [0x9c5a48, 0x744038, 0x4c2c2c], [0xd8c4a4, 0xb09a7c, 0x7c6854], [0x8c8478, 0x645e58, 0x423e3c]];

  // Ur: whitewashed and brick houses stepping back to the ziggurat of the moon, and the quay below
  function paintUr(L) {
    const B = [0xf0c898, 0xd4a074, 0xac7650, 0x784c3c];
    for (let step = 0, w = 170, x0 = 120; step < 4; step++, x0 += 16, w -= 34) {
      const top = 92 - (step + 1) * 20;
      for (let y = top; y < 100; y++) for (let x = 0; x < w; x++) {
        const side = x > w * 0.74, batter = (y - top) * 0.1;
        if (x < 3 - batter) continue;
        L.put(x0 + x, y, y === top ? 0xfce8c4 : side ? (y % 3 === 2 ? 0x583838 : 0x74483e) : y % 3 === 2 ? B[2] : x % 12 > 8 ? B[2] : B[1]);
      }
      for (let x = 2; x < w; x++) if (x % 10 < 5) L.put(x0 + x, top - 1, 0x5c7a48); // the terraces are planted
    }
    for (let y = 14; y < 100; y++) { const half = 3 + y * 0.05; for (let d = -half; d <= half; d++) L.put(178 + d, y, y % 2 ? B[0] : B[3]); }
    D.paintTown(L, { rise: (x) => 16 + 8 * Math.sin(x / 50), rows: 3, seed: 77, cols: [0xf4d8ac, 0xdcac7c, 0xb47e58, 0x7c5040], haze: 0.15 });
    for (let x = 0; x < L.w; x++) for (let y = L.h - 7; y < L.h; y++) L.put(x, y, y === L.h - 7 ? B[0] : (x + (y >> 1) * 4) % 9 === 0 || y % 3 === 0 ? B[3] : B[2]);
  }
  // beehive houses of mud: Haran
  function paintHives(L) {
    for (let i = 0; i < 6; i++) {
      const cx = 14 + i * 19, w = 9 + h2(i, 4) * 2, h = 20 + h2(i, 5) * 8, y0 = L.h - 1 - (i % 2) * 4;
      for (let j = 0; j < h; j++) { const half = w * Math.sqrt(1 - (j / h) ** 1.7); for (let d = -half; d <= half; d++) L.put(cx + d, y0 - j, j < 8 && Math.abs(d) < 2.4 ? 0x2a1a18 : [0xe0b88c, 0xc49870, 0xa07856, 0x785844][clamp(Math.floor(d / half * 1.3 + 1.3 + bayer(Math.round(cx + d), j) * 0.9), 0, 3)]); }
    }
  }
  D.scene({
    id: 'terah',
    textArea: 'top',
    verses: {
      '11:10': 'Dawn by a river. Shem stands by his tents; his wife holds their newborn son, Arphaxad.',
      '11:11': 'Shem, grey now, with his grown son and a daughter of the house.',
      '11:12': 'Morning, further down the river: Arphaxad’s camp, and his wife holds Salah.',
      '11:13': 'Arphaxad grows old; Salah is grown.',
      '11:14': 'Further down: Salah’s wife holds Eber.',
      '11:15': 'Eber grown beside his grey father.',
      '11:16': 'Noon, further still: Eber’s wife holds Peleg.',
      '11:17': 'Peleg grown.',
      '11:18': 'Afternoon: Peleg’s wife holds Reu.',
      '11:19': 'Reu grown.',
      '11:20': 'Reu’s camp; his wife holds Serug.',
      '11:21': 'Serug grown.',
      '11:22': 'Golden light: Serug’s wife holds Nahor.',
      '11:23': 'Nahor grown.',
      '11:24': 'Sunset: Nahor’s wife holds Terah.',
      '11:25': 'Terah grown.',
      '11:26': 'Dusk: Terah stands with his three sons, Abram, Nahor and Haran.',
      '11:27': 'Night in Ur of the Chaldees, under a crescent moon: Haran holds his newborn son, Lot.',
      '11:28': 'Haran lies dead before his father Terah; Lot stands by.',
      '11:29': 'Abram stands with his wife Sarai; Nahor with Milcah.',
      '11:30': 'Milcah and another woman hold babies; Sarai stands apart, looking down.',
      '11:31': 'Dawn. Terah sets out west up the river with Abram, Sarai and Lot, toward Haran.',
      '11:32': 'Night in Haran: Terah lies down and is gone; Abram, Sarai and Lot stand over him.',
    },

    setup(k) {
      const line = (x) => 190 - 14 * Math.exp(-(((x - 350) / 260) ** 2)) - 7 * Math.sin(x / 110) * (1 - south(x));
      const ground = k.layer(WORLD_W, 80);
      const UP = [0xb8d098, 0x98b874, 0x789c56, 0x5c8044], MID = [0xd0cc98, 0xb4b478, 0x949858, 0x787c48], DOWN = [0xf0dcb0, 0xe0c08c, 0xcca470, 0xb08858];
      D.paintLand(ground, {
        top: 160, bottom: 232, line, seed: 71,
        cols: (x, y) => { const d = south(x) + (vnoise(x / 40, y / 10, 5) - 0.5) * 0.4 + (bayer(x, y) - 0.5) * 0.2; return d < 0.25 ? UP : d < 0.7 ? MID : DOWN; },
        marks: [['grass', 12, [0xb8c880, 0x88a058, 0x4c6c3c], (x, y) => h2(x, 3) > south(x) * 0.8], ['stone', 1.5, [0xe8e0d0, 0xb0a898, 0x746c64]]],
        over: (x, y) => { const b = y - bank(x); return b > 0 ? false : b > -4 ? (b > -1 ? 0x5c4638 : h2(x, y) < 0.6 - south(x) * 0.3 ? 0x6c9048 : 0x8c7050) : null; },
      });
      const far = k.layer(1600, 110);
      D.paintRange(far, { ridge: (x) => 96 - Math.max(0, 1 - x / 760) * D.ridge(78, 0, -120, 64, 0.8)(x) - 4 * Math.sin(x / 60), cols: [0xc8d0dc, 0xa4b0c8, 0x8494b4, 0x6c7ca0], foot: 0xd0d0cc, snow: 9, grain: 15, seed: 78 });
      const camps = GENS.map((_, g) => [D.paintTent(k, { w: 56 + (g % 3) * 10, h: 30, poles: 2 + (g % 2), cols: CLOTH[g % 4], stripe: g % 2 ? 0xd0a070 : null }), D.paintTent(k, { w: 36, h: 21, poles: 2, cols: CLOTH[(g + 1) % 4] })]);
      const ur = k.layer(400, 108); paintUr(ur);
      const hives = k.layer(130, 36); paintHives(hives);
      const trees = [['cypress', 0.9], ['oak', 0.62], ['cypress', 0.75], ['tamarisk', 0.8], ['date', 0.75], ['tamarisk', 0.7], ['date', 0.9], ['date', 0.7], ['date', 1]].map(([kind, size], i) => D.paintPlant(k, kind, 151 + i, size));
      const reeds = [0, 1, 2].map((i) => D.paintPlant(k, 'papyrus', 161 + i, 0.8 + i * 0.15, [0xb0a058, 0x5c7c44, 0x446038, 0x2c4430]));
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cirrus', 79, [0xfff8ec, 0xf0dcd0], 0.6);
      return { ground, far, camps, ur, hives, trees, reeds, cloud, line, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKY, sky, HORIZON, 3);
      f.camera(s.track('cam', cameraFor(n), 5));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN(n), 3);
      f.wash = 0.7;
      if (sky !== 'night') D.shine(f, sx, sy, { r: 9 }); else D.overcast(f);
      if (night < 0.9) D.drift(f, t, A.cloud, 0.12, 2, { x: -40, y: 70, reveal: 1 - night });
      D.drawStars(f, t, A.stars || (A.stars = D.makeStars(220, 560, 160)), night);
      // the crescent moon over Ur
      if (n === 32 || (n >= 27 && n <= 30)) D.moon(f, 352, 50, 0.45, 9);
      f.layer(A.far, 0.4, { y: 90 });
      D.drawSea(f, t, 217, [0xd8e8ec, 0x8cb4c8, 0x5c88a8, 0x3c6488], 0.06);
      f.layer(A.ground, 1, { y: 160 });
      f.layer(A.ur, 1, { x: UR - 110, y: 216 - A.ur.h });
      // each generation's camp: still there behind them as the line moves on
      GENS.forEach(([, a], g) => {
        const up = s.track(`camp${g}`, s.reached(a) ? 1 : 0, 2);
        if (g !== 8) D.place(f, A.trees[g], campX(g) + 116, 206 + (g % 3) * 3);
        D.place(f, A.trees[(g + 2) % 9], campX(g) - 76, 203);
        if (up > 0.01) { D.place(f, A.camps[g][1], campX(g) + 92 - (g % 2) * 170, 204, { reveal: up, seed: g + 20 }); D.place(f, A.camps[g][0], campX(g) + 46, 209, { reveal: up, seed: g }); }
        // a fire at each camp after dark
        if (up > 0.5 && night > 0.2) { D.fire(f.at(1), t + g, campX(g) + 8, FEET + 2, 3, 9, 1); f.light(campX(g) + 8, FEET - 3, 46, 0.7 * night, 1); }
      });
      // Ur, and Haran
      const P = f.at(1);
      if (night > 0.2) for (let i = 0; i < 9; i++) { const lx = UR - 92 + i * 41, ly = 184 + Math.round(h2(i, 8) * 16); P.rect(lx, ly, 2, 4, 0x2a1a18); for (let j = 0; j < 3; j++) { P.glow(lx, ly + j, [1, 0.72, 0.35], night * 1.5); P.glow(lx + 1, ly + j, [1, 0.72, 0.35], night * 1.5); } f.light(lx, ly, 26, 0.5 * night, 1); }
      if (n >= 27 && n <= 30) f.light(UR - 10, FEET - 12, 110, 0.4 * night, 1);
      const haran = s.track('haranCamp', n >= 31 ? 1 : 0, 2);
      if (haran > 0.01) { D.place(f, A.hives, HARAN + 4, 207, { reveal: haran, seed: 2 }); D.place(f, A.hives, HARAN + 190, 202, { reveal: haran, seed: 3 }); }
      if (n === 32) { D.fire(P, t, HARAN + 20, FEET + 3, 4, 11, 1); f.light(HARAN + 20, FEET - 3, 60, 0.75, 1); }
      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET + 2, spread: 8, walk: () => (n === 31 ? { pace: 60, max: 6 } : {}) });
      // reeds close by on the near bank, sliding past faster than the land
      for (let i = 0; i < 16; i++) { const R = A.reeds[i % 3]; f.layer(R, 1.4, { x: 180 + i * 340 + h2(i, 6) * 140, y: 282 - R.h + (i % 2) * 8 }); }
    },

    post(f, s) {
      const t = s.now;
      // light glinting on the river
      for (let i = 0; i < 30; i++) {
        const x = (h2(i, 1) * 520 + t * (6 + h2(i, 2) * 6)) % 520 - 20, y = RIVER[0] + 2 + h2(i, 3) * (RIVER[1] - RIVER[0] - 4);
        if (Math.sin(t * 2 + i * 1.7) > 0.4) f.add(x, y, 0.18, 0.18, 0.16);
      }
    },
  });
})(globalThis.Diorama);
