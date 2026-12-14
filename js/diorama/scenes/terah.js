// Genesis 11:10-32. Not one homestead this time but a river: each generation of Shem's line pitches
// its camp further down the river, so the camera travels downstream through four centuries in the
// course of one long day, from Shem at dawn to Terah's sons at sunset, and on to Ur of the Chaldees,
// a walled city with a stepped temple under a crescent moon. There Haran dies; Abram and Nahor marry;
// Sarai has no child. At dawn Terah takes his household back up the river to Haran, and dies there.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, smooth } = D;
  const HORIZON = 186;
  const FEET = 228; // the far bank, where the camps stand; the river runs in front of it
  const RIVER = [234, 252];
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

  function paintCamp(L, seed) {
    for (const [x, w, h] of [[0, 22, 14], [24, 18, 12], [44, 20, 13]]) {
      for (let y = 0; y < h; y++) { const half = 2 + (y / h) * (w / 2 - 2); for (let i = Math.round(w / 2 - half); i <= w / 2 + half; i++) L.put(x + i, L.h - h + y, Math.floor((i + seed) / 3) % 2 ? PAL.wood[3] : PAL.wood[4]); }
      for (let y = L.h - 5; y < L.h; y++) L.put(x + Math.floor(w / 2), y, PAL.ink);
    }
  }
  function paintUr(L) {
    const T = PAL.terra, S = PAL.sand;
    for (let x = 0; x < L.w; x++)
      for (let y = 30; y < L.h; y++) {
        const merlon = y < 33 && x % 6 > 2;
        if (y < 33 && !merlon) continue;
        L.put(x, y, x % 40 === 39 ? T[3] : y % 4 === 3 ? T[2] : vnoise(x * 0.3, y * 0.3, 7) > 0.6 ? S[1] : T[1]);
      }
    // the stepped temple behind the walls
    for (let step = 0; step < 3; step++) {
      const w = 90 - step * 26, x0 = 150 + step * 13, top = 30 - step * 10;
      for (let y = top; y < top + 10; y++) for (let x = x0; x < x0 + w; x++) L.put(x, y, y === top ? S[0] : x === x0 + w - 1 ? T[3] : (x + y) % 5 ? S[1] : T[2]);
    }
    for (let y = L.h - 12; y < L.h; y++) for (let x = 120; x < 128; x++) L.put(x, y, PAL.ink); // gate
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
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'grass', HORIZON - 4, HORIZON, {
        seed: 71,
        color(x, wy, d, n) {
          if (wy >= RIVER[0] && wy < RIVER[1]) return wy === RIVER[0] ? PAL.blue[1] : (x + wy * 3) % 11 === 0 ? PAL.blue[2] : wy < RIVER[0] + 6 ? PAL.blue[3] : PAL.blue[4];
          if (wy >= RIVER[1] && wy < RIVER[1] + 2) return PAL.green[4];
          // drier toward Ur
          if (x > UR - 700 && vnoise(x * 0.04, wy * 0.1, 3) > 0.5 - (x - UR + 700) / 1400) return n > 0.5 ? PAL.sand[1] : PAL.sand[2];
          return null;
        },
      });
      const far = k.layer(WORLD_W, 30); D.paintHills(far, true, { phase: 2.5, ripple: 0.03 });
      const camps = GENS.map((_, g) => { const L = k.layer(64, 16); paintCamp(L, g); return L; });
      const ur = k.layer(320, 62); paintUr(ur);
      const harans = k.layer(64, 16); paintCamp(harans, 11);
      const palms = [D.paintTree(k, 'palm', 151, 0.6), D.paintTree(k, 'palm', 152, 0.75)];
      return { ground, far, camps, ur, harans, palms, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKY, sky, HORIZON, 3);
      f.camera(s.track('cam', cameraFor(n), 5));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN(n), 3);
      if (sky !== 'night') D.drawSun(f, sx, sy);
      D.drawStars(f, t, A.stars || (A.stars = D.makeStars(220, 560, 160)), night);
      // the crescent moon over Ur
      const moon = s.track('moon', n >= 27 && n <= 30 ? 1 : n === 32 ? 0.6 : 0, 3);
      if (moon > 0.01) { const sk = f.at(0.04, { sky: true, reveal: moon }); for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (Math.hypot(x, y) <= 7 && Math.hypot(x - 3, y - 2) > 6) sk.put(f.camX * 0.04 + 360 + x, 54 + y, PAL.blue[0]); }

      f.layer(A.far, 0.4, { y: HORIZON - 26 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });
      // each generation's camp: still there behind them as the line moves on
      GENS.forEach(([, a], g) => {
        const up = s.track(`camp${g}`, s.reached(a) ? 1 : 0, 2);
        if (up > 0.01) f.layer(A.camps[g], 1, { x: campX(g) + 16, y: FEET - 15, reveal: up, seed: g });
        if (g % 2 === 0) f.layer(A.palms[g % 4 ? 1 : 0], 1, { x: campX(g) + 96, y: FEET - A.palms[0].h + 2 });
        // a fire at each camp after dark
        if (up > 0.5 && night > 0.2) { f.at(1).glow(campX(g) + 8, FEET - 1, [1, 0.6, 0.25], night * 1.5); f.light(campX(g) + 8, FEET - 3, 24, 0.6 * night, 1); }
      });
      // Ur, and Haran
      f.layer(A.ur, 1, { x: UR - 100, y: FEET - 61 });
      const P = f.at(1);
      if (night > 0.2) for (let i = 0; i < 6; i++) { P.glow(UR - 60 + i * 44, FEET - 18, [1, 0.7, 0.35], night * 1.4); f.light(UR - 60 + i * 44, FEET - 18, 22, 0.5 * night, 1); }
      const haran = s.track('haranCamp', n >= 31 ? 1 : 0, 2);
      if (haran > 0.01) f.layer(A.harans, 1, { x: HARAN - 40, y: FEET - 15, reveal: haran, seed: 2 });
      if (n === 32) { P.glow(HARAN - 50, FEET - 1, [1, 0.6, 0.25], 1); f.light(HARAN - 50, FEET - 3, 30, 0.7, 1); }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET, walk: () => (n === 31 ? { pace: 60, max: 6 } : {}) });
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
