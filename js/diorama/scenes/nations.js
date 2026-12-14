// Genesis 10. One long day, one long land, west to east. At dawn the three families part at a
// crossroads below Ararat. Westward, Japheth's sons reach the sea and sail to the isles in silver
// morning light; across the plains, Ham's line builds in the gold of noon: Nimrod the hunter, Babel and
// its sister cities, Nineveh's walls, the towns of Canaan; eastward, Shem's line pitches its tents in
// the highlands at dusk, and in Peleg's days the land is divided by a river. At night every settlement
// of every nation is a fire in the dark.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, smooth } = D;
  const WORLD_W = 2260;
  // a low horizon: a thin band of land under a wide sky, the whole earth seen from far off
  const HORIZON = 198;
  const FEET = 246;
  const COAST = 300; // the western sea ends here
  const CROSS = 760; // the crossroads below Ararat
  const RIFT = 1990; // Peleg's river

  const SKIES = {
    dawn: { cols: [0x4a5a8c, 0x8a88aa, 0xd8a89a, 0xf6c890, 0xfff0c8], amb: [0.92, 0.84, 0.78] },
    silver: { cols: [0x7a98c0, 0xa8bcd4, 0xd4dce4, 0xe8ece8, 0xf2f2ec], amb: [0.98, 1, 1.02] },
    noon: { cols: [0x4e7cbc, 0x80a4d4, 0xc4d4dc, 0xf0e8cc, 0xfcecc4], amb: [1.08, 1.02, 0.9] },
    gold: { cols: [0x5a78a8, 0xa89a98, 0xe8c088, 0xf8d490, 0xfce4b0], amb: [1.06, 0.94, 0.76] },
    dusk: { cols: [0x2e3460, 0x6a5478, 0xc8786a, 0xf0a060, 0xfcc880], amb: [0.9, 0.74, 0.64] },
    night: { cols: [0x070a1a, 0x0e1430, 0x18224a, 0x24305a, 0x323e68], amb: [0.36, 0.38, 0.56] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n === 1 ? 'dawn' : n <= 5 ? 'silver' : n <= 12 ? 'noon' : n <= 20 ? 'gold' : n <= 30 ? 'dusk' : 'night');
  const SUN = { dawn: [120, 176], silver: [180, 90], noon: [240, 30], gold: [340, 100], dusk: [430, 182], night: [440, 320] };
  const CAM = { 1: 560, 2: 380, 3: 300, 4: 120, 5: 20, 6: 820, 7: 860, 8: 900, 9: 920, 10: 1000, 11: 1180, 12: 1240, 13: 1380, 14: 1400, 15: 1480, 16: 1500, 17: 1520, 18: 1540, 19: 1560, 20: 1180, 21: 1640, 22: 1680, 23: 1700, 24: 1740, 25: 1800, 26: 1860, 27: 1880, 28: 1900, 29: 1920, 30: 1780, 31: 1700, 32: 900 };

  // every settlement, the verse it appears in, and what it is
  const PLACES = [
    // Japheth: villages along the coast, and on the isles
    { x: 330, kind: 'village', at: '10:2' }, { x: 420, kind: 'village', at: '10:3' }, { x: 480, kind: 'tents', at: '10:2' },
    { x: 60, kind: 'isle', at: '10:4' }, { x: 170, kind: 'isle', at: '10:5' }, { x: -40, kind: 'isle', at: '10:5' },
    // Ham: Cush's tents, the cities of Shinar, Asshur's, Mizraim's river, Canaan's towns
    { x: 880, kind: 'tents', at: '10:6' }, { x: 940, kind: 'tents', at: '10:7' },
    { x: 1060, kind: 'babel', at: '10:10' }, { x: 1130, kind: 'city', at: '10:10', after: 1.5 }, { x: 1190, kind: 'city', at: '10:10', after: 3 }, { x: 1240, kind: 'city', at: '10:10', after: 4.5 },
    { x: 1330, kind: 'great', at: '10:11' }, { x: 1440, kind: 'city', at: '10:11', after: 3 }, { x: 1405, kind: 'city', at: '10:12' },
    { x: 1500, kind: 'village', at: '10:13' }, { x: 1550, kind: 'village', at: '10:14' },
    { x: 1600, kind: 'town', at: '10:15' }, { x: 1640, kind: 'town', at: '10:16' }, { x: 1680, kind: 'town', at: '10:17' }, { x: 1720, kind: 'town', at: '10:18' }, { x: 1770, kind: 'town', at: '10:19' }, { x: 1810, kind: 'town', at: '10:19', after: 1.5 },
    // Shem: tents in the eastern highlands
    { x: 1860, kind: 'tents', at: '10:21' }, { x: 1900, kind: 'tents', at: '10:22' }, { x: 1940, kind: 'tents', at: '10:23' },
    { x: 1960, kind: 'tents', at: '10:24' }, { x: 2030, kind: 'tents', at: '10:25' },
    { x: 2070, kind: 'tents', at: '10:26' }, { x: 2110, kind: 'tents', at: '10:27' }, { x: 2150, kind: 'tents', at: '10:28' }, { x: 2190, kind: 'tents', at: '10:29' }, { x: 2230, kind: 'tents', at: '10:29', after: 1.5 },
  ];
  const ground = (x) => (x < COAST ? 999 : FEET);

  const START = { noah: CROSS, shem: CROSS + 18, ham: CROSS + 34, japheth: CROSS - 18, shemwife: CROSS + 26, hamwife: CROSS + 42, japhethwife: CROSS - 26, nimrod: 980 };
  function castFor(n, v) {
    const at = {};
    if (n === 1) {
      at.noah = { x: CROSS, dir: 1, old: true, hand: [6, -18] };
      at.japheth = { x: CROSS - 20, dir: -1 }; at.japhethwife = { x: CROSS - 32, dir: -1 };
      at.ham = { x: CROSS + 24, dir: 1 }; at.hamwife = { x: CROSS + 36, dir: 1 };
      at.shem = { x: CROSS + 52, dir: 1 }; at.shemwife = { x: CROSS + 64, dir: 1 };
    }
    if (n >= 2 && n <= 3) { at.japheth = { x: 450 - n * 30, dir: -1 }; at.japhethwife = { x: 466 - n * 30, dir: -1 }; }
    if (n === 6) { at.ham = { x: 900, dir: 1 }; at.hamwife = { x: 914, dir: 1 }; }
    if (n === 8) at.nimrod = { person: 'jabal', x: 990, dir: 1, hold: 'staff', hand: [4, -14], look: 'ahead' };
    if (n === 9) at.nimrod = { person: 'jabal', x: 1010 + Math.min(v, 4) * 4, dir: 1, pose: v > 2 && v < 3.4 ? 'raise' : 'stand', hold: 'staff', hand: [5, -18] };
    if (n === 11) at.ham = { person: 'son', x: 1290, dir: 1, hand: [6, -18] }; // Asshur goes out and builds
    if (n === 21) { at.shem = { x: 1880, dir: 1, old: false }; at.shemwife = { x: 1866, dir: 1 }; }
    return at;
  }

  // ---- painters for the settlements
  function paintHuts(L) {
    for (const [x, w, h] of [[2, 12, 9], [16, 10, 8], [28, 13, 10]]) {
      for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
        const roof = y < 4, half = roof ? (y / 4) * (w / 2) : w / 2;
        if (Math.abs(i - w / 2) > half) continue;
        L.put(x + i, L.h - h + y, roof ? (i % 3 ? PAL.honey[3] : PAL.wood[2]) : i === w - 1 ? PAL.terra[3] : PAL.terra[1]);
      }
      L.put(x + Math.floor(w / 2), L.h - 2, PAL.ink); L.put(x + Math.floor(w / 2), L.h - 3, PAL.ink);
    }
  }
  function paintTents(L, seed) {
    for (const [x, w, h] of [[0, 18, 11], [20, 14, 9]]) {
      for (let y = 0; y < h; y++) { const half = 2 + (y / h) * (w / 2 - 2); for (let i = Math.round(w / 2 - half); i <= w / 2 + half; i++) L.put(x + i, L.h - h + y, Math.floor((i + seed) / 3) % 2 ? PAL.wood[3] : PAL.wood[4]); }
      for (let y = L.h - 4; y < L.h; y++) L.put(x + Math.floor(w / 2), y, PAL.ink);
    }
  }
  function paintWalls(L, towers, seed) {
    const T = PAL.terra, S = PAL.sand;
    for (let x = 0; x < L.w; x++) {
      const tower = towers.some((tx) => Math.abs(x - tx) < 4), top = tower ? 0 : 8;
      for (let y = top; y < L.h; y++) {
        let c = x % 12 === 11 ? T[3] : (y % 4 === 3 ? T[2] : vnoise(x * 0.3, y * 0.3, seed) > 0.6 ? S[1] : T[1]);
        if (y === top && x % 3 === 0) c = PAL.wood[2];
        if (tower && y > 3 && y < 6 && x % 3 === 1) c = PAL.ink;
        L.put(x, y, c);
      }
    }
    for (let y = L.h - 9; y < L.h; y++) for (let x = Math.floor(L.w / 2) - 3; x <= L.w / 2 + 3; x++) L.put(x, y, PAL.ink);
  }
  function paintZiggurat(L) {
    for (let step = 0; step < 4; step++) {
      const w = L.w - step * 14, x0 = step * 7, top = L.h - (step + 1) * 9;
      for (let y = top; y < top + 9; y++) for (let x = x0; x < x0 + w; x++) L.put(x, y, y === top ? PAL.sand[0] : x === x0 + w - 1 ? PAL.terra[3] : (x + y) % 6 === 0 ? PAL.terra[2] : PAL.sand[1]);
    }
    for (let y = 6; y < L.h; y++) L.put(Math.floor(L.w / 2), y, PAL.terra[2]); // the stair
  }
  function paintIsle(L, seed) {
    for (let x = 0; x < L.w; x++) {
      const top = Math.round(L.h - 4 - Math.max(0, 1 - Math.abs(x - L.w / 2) / (L.w / 2)) ** 0.7 * (L.h - 8));
      for (let y = top; y < L.h; y++) L.put(x, y, y - top < 2 ? PAL.green[2] : vnoise(x * 0.2, y * 0.3, seed) > 0.5 ? PAL.green[3] : PAL.stone[2]);
    }
    paintHutsAt(L, Math.floor(L.w / 2) - 10, L.h - 6 - Math.floor((L.h - 8) * 0.8) + 8);
  }
  function paintHutsAt(L, x, base) {
    for (let y = 0; y < 7; y++) for (let i = 0; i < 9; i++) if (Math.abs(i - 4) <= (y < 3 ? y * 1.4 : 4)) L.put(x + i, base - 7 + y, y < 3 ? PAL.honey[3] : PAL.terra[1]);
  }
  const SIZE = { village: [42, 12], tents: [36, 12], city: [46, 26], great: [86, 32], babel: [52, 36], town: [30, 20], isle: [70, 30] };
  function paintPlace(k, p, i) {
    const [w, h] = SIZE[p.kind], L = k.layer(w, h);
    if (p.kind === 'village') paintHuts(L);
    else if (p.kind === 'tents') paintTents(L, i);
    else if (p.kind === 'city' || p.kind === 'town') paintWalls(L, [4, w - 5], 20 + i);
    else if (p.kind === 'great') paintWalls(L, [4, 26, 60, w - 5], 40 + i);
    else if (p.kind === 'babel') paintZiggurat(L);
    else if (p.kind === 'isle') paintIsle(L, 60 + i);
    return L;
  }

  function drawBoat(P, x, y, t, dir) {
    const bob = Math.round(Math.sin(t * 1.2 + x) * 0.8);
    for (let i = -7; i <= 7; i++) { P.put(x + i, y + bob, PAL.wood[3]); if (Math.abs(i) < 6) P.put(x + i, y + 1 + bob, PAL.wood[2]); }
    for (let j = 1; j <= 9; j++) P.put(x, y - j + bob, PAL.wood[3]);
    for (let j = 1; j <= 8; j++) for (let i = 1; i <= Math.round((9 - j) * 0.6); i++) P.put(x + dir * i, y - j + bob, PAL.cream);
  }

  D.scene({
    id: 'nations',
    textArea: 'top',
    verses: {
      '10:1': 'Dawn at a crossroads below Ararat. Noah raises his hand as his three sons and their wives turn to go their ways.',
      '10:2': 'Silver morning in the west. Japheth and his wife walk toward the sea, and the first village rises on the coast.',
      '10:3': 'More of his sons’ settlements: huts and tents along the shore.',
      '10:4': 'Boats with white sails put out across the sea toward an island.',
      '10:5': 'The isles are settled, a village on each, and boats go between them.',
      '10:6': 'Noon on the plains. Ham and his wife go south and east; tents of Cush appear.',
      '10:7': 'More tents spread over the dry land.',
      '10:8': 'A strong man, Nimrod, stands with his spear above the plain.',
      '10:9': 'He hunts: a lion runs before him, and he raises his spear.',
      '10:10': 'In the land of Shinar a stepped tower rises at Babel, and then the walls of Erech, Accad and Calneh.',
      '10:11': 'Asshur goes out from there, and the long walls of Nineveh rise, and Calah beyond.',
      '10:12': 'Between them Resen, a great city.',
      '10:13': 'Afternoon gold. Mizraim’s children settle by the river among palms.',
      '10:14': 'More villages, and boats on the river.',
      '10:15': 'Westward, Canaan’s towns begin: Sidon first, by the sea.',
      '10:16': 'A second town on the hills,',
      '10:17': 'and a third,',
      '10:18': 'and a fourth: the families of the Canaanites spread abroad.',
      '10:19': 'Their towns reach down to a green plain with a lake: Sodom and Gomorrah.',
      '10:20': 'The whole of Ham’s land in the late gold light, city after city.',
      '10:21': 'Dusk in the eastern highlands. Shem, the elder, stands with his wife where the first tents rise.',
      '10:22': 'His children’s tents go up across the hills.',
      '10:23': 'More tents, and the flocks among them.',
      '10:24': 'Further east, more: the line of Arphaxad, Salah and Eber.',
      '10:25': 'In Peleg’s days the land is divided: a river cuts across it, and the tents stand on both sides.',
      '10:26': 'Joktan’s sons pitch their tents beyond the river,',
      '10:27': 'and more,',
      '10:28': 'and more,',
      '10:29': 'until the hills are full of them.',
      '10:30': 'Far to the east, a mountain, the last light on its peak.',
      '10:31': 'Night falls on the tents of Shem, each with its fire.',
      '10:32': 'Night over all the earth: the fires of every nation, scattered from the sea to the eastern mountains.',
    },

    setup(k) {
      const groundL = k.layer(WORLD_W - COAST, 270 - HORIZON + 4);
      D.paintTerrain(groundL, 'grass', HORIZON - 4, HORIZON, {
        seed: 51,
        color(x, wy, d, n) {
          const wx = x + COAST;
          // dry plains in the middle (Ham's lands), green highlands east and west
          const dry = clamp(1 - Math.abs(wx - 1250) / 420, 0, 1) * 1.3;
          if (dry > bayer(wx, wy) + 0.1) return n > 0.62 ? PAL.sand[1] : n > 0.38 ? PAL.sand[2] : PAL.terra[2];
          // the river by Mizraim's villages, and Peleg's river
          if (Math.abs(wx - 1525 - (wy - HORIZON) * 0.4) < 2 + d * 0.06 || Math.abs(wx - RIFT + (wy - HORIZON) * 0.3) < 2 + d * 0.08) return d < 6 ? PAL.blue[1] : PAL.blue[2];
          return null;
        },
      });
      const far = k.layer(2400, 60);
      for (let x = 0; x < far.w; x++) {
        const peak = x > 2050 ? Math.max(0, 1 - Math.abs(x - 2200) / 120) * 40 : 0, ararat = Math.max(0, 1 - Math.abs(x - 780) / 140) ** 1.3 * 44;
        const top = Math.round(56 - Math.max(peak, ararat, 10 + 8 * Math.sin(x * 0.013) + 4 * Math.sin(x * 0.05)));
        for (let y = top; y < far.h; y++) far.put(x, y, (ararat > 30 || peak > 28) && y - top < 6 ? PAL.blue[0] : y - top < 2 ? PAL.blue[1] : PAL.blue[2]);
      }
      const hills = k.layer(2400, 40); D.paintHills(hills, false, { phase: 0.4, ripple: 0.04, height: 22, color: (x, y) => (x > 900 && x < 1700 ? (vnoise(x * 0.08, y * 0.2, 9) > 0.55 ? PAL.terra[1] : PAL.terra[2]) : vnoise(x * 0.08, y * 0.2, 5) > 0.55 ? PAL.green[3] : PAL.green[4]) });
      const places = PLACES.map((p, i) => paintPlace(k, p, i));
      const palms = [D.paintTree(k, 'palm', 131, 0.7), D.paintTree(k, 'palm', 132, 0.6)];
      return { ground: groundL, far, hills, places, palms, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', Math.min(CAM[n], WORLD_W - 480), n === 6 || n === 21 || n === 32 || n === 20 ? 5 : 4));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      if (sky !== 'night') D.drawSun(f, sx, sy);
      D.drawStars(f, t, A.stars || (A.stars = D.makeStars(220, 560, 160)), night);

      f.layer(A.far, 0.3, { x: -60, y: HORIZON - 54 });
      f.layer(A.hills, 0.6, { x: 0, y: HORIZON - 26 });
      // the western sea, out to the coast
      if (f.sx(COAST, 1) > 0) {
        const P0 = f.at(1);
        const x1 = Math.min(COAST, f.camX + f.W + 2);
        for (let y = HORIZON - 2; y < 270; y++) for (let x = Math.floor(f.camX) - 2; x < x1; x++) {
          const row = h2(y, 7) * 6.3, wave = Math.sin(x * 0.09 + t * 0.8 + row) * Math.sin(x * 0.02 - t * 0.4 + row);
          P0.put(x, y, wave > 0.6 ? PAL.blue[1] : y < HORIZON + 10 ? PAL.blue[2] : y < 230 ? PAL.blue[3] : PAL.blue[4]);
        }
        f.water(f.camX - 2, HORIZON - 2, x1, 270, HORIZON - 2, 1);
      }
      f.layer(A.ground, 1, { x: COAST, y: HORIZON - 4 });

      // the settlements, each rising in its verse
      PLACES.forEach((p, i) => {
        const up = s.track(`place${i}`, s.reached(p.at) && !(s.is(p.at) && s.vt < (p.after || 0.3)) ? 1 : 0, 2.5);
        if (up <= 0.01) return;
        const L = A.places[i], y = p.kind === 'isle' ? HORIZON + 18 - L.h + 6 : FEET - L.h + 2 + (p.kind === 'tents' ? 0 : 0);
        f.layer(L, 1, { x: p.x - L.w / 2, y, grow: p.kind === 'isle' ? null : up, reveal: p.kind === 'isle' ? up : 1, seed: i });
        // every settlement's fire, glowing as night comes (10:31-32) and through the dusk
        const glow = clamp(night * 2.4, 0, 1) * up;
        if (glow > 0.05) {
          const fx = Math.round(p.x + (h2(i, 3) - 0.5) * 10), fy = y + L.h + 2;
          const F = f.at(1);
          for (let j = 0; j < 5; j++) F.glow(fx + Math.round(Math.sin(j * 2.3 + t * 9 + i)), fy - Math.floor(h2(j, Math.floor(t * 10) + i) * 4), j % 2 ? [1, 0.5, 0.15] : [1, 0.85, 0.45], glow);
          f.light(fx, fy - 3, 34, 0.8 * glow, 1);
        }
      });
      // palms by Mizraim's river
      if (s.reached('10:13')) { f.layer(A.palms[0], 1, { x: 1490 - A.palms[0].w / 2, y: FEET - A.palms[0].h + 2 }); f.layer(A.palms[1], 1, { x: 1570 - A.palms[1].w / 2, y: FEET - A.palms[1].h + 2 }); }

      const P = f.at(1);
      // boats: across the western sea (10:4-5), on Mizraim's river (10:14)
      if (s.reached('10:4')) for (let i = 0; i < (s.reached('10:5') ? 4 : 2); i++) {
        const k = ((t * 0.02 + i * 0.27) % 1), x = Math.round(lerp(COAST - 20, -60, k)), y = HORIZON + 14 + i * 9;
        drawBoat(P, x, y, t, -1);
      }
      if (s.reached('10:14')) drawBoat(P, Math.round(1530 + Math.sin(t * 0.2) * 20), FEET + 10, t, 1);

      // the hunt (10:9): a lion running before Nimrod
      if (n === 9) { const k = clamp(s.vt / 6, 0, 1); D.creature(P, 'lion', Math.round(1050 + k * 120), FEET + 4, { dir: 1, frame: t * 6 }); }
      // flocks among Shem's tents (10:23 on)
      if (s.reached('10:23')) for (let i = 0; i < 6; i++) D.creature(P, 'sheep', 1915 + i * 12 + Math.round(Math.sin(t * 0.2 + i) * 3), FEET + 8 + (i % 2) * 4, { dir: i % 2 ? 1 : -1, pose: 'graze' });
      // the three roads from the crossroads (10:1)
      if (n <= 1) for (let i = 0; i < 60; i++) { P.put(CROSS - 20 - i * 2, FEET + 3 + Math.round(i * 0.15), PAL.sand[1]); P.put(CROSS + 40 + i * 2, FEET + 3 + Math.round(i * 0.15), PAL.sand[1]); P.put(CROSS + 10 + Math.round(i * 0.3), FEET + 3 + i * 0.4, PAL.sand[1]); }
      // last light on the mountain of the east (10:30)
      const peak = s.track('peak', n === 30 ? 1 : 0, 2);
      if (peak > 0.01) f.light(2200, HORIZON - 40, 60, peak * 0.8, 0.3);

      D.drawCast(f, s, A.mem, castFor(n, s.vt), START, { feet: () => FEET, walk: () => ({ pace: 30, max: 6 }) });
    },

    post(f, s) {
      const t = s.now, n = n_(s.cur);
      // smoke from the cities of Shinar in the noon heat (10:10-12)
      if (n >= 10 && n <= 12) D.particles(t, 0.2, 5, (i, age, k) => {
        const x = [1060, 1130, 1190, 1240, 1330][D.mod(i, 5)];
        f.puff(f.sx(x, 1) + age * 3, FEET - 30 - age * 8, 1.5 + k * 3, 0.15 * (1 - k), PAL.stone[1]);
      });
    },
  });
})(globalThis.Diorama);
