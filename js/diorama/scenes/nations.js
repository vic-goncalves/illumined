// Genesis 10. One long day, one long land, west to east. At dawn the three families part at a
// crossroads below Ararat. Westward, Japheth's sons reach the sea and sail to the isles in silver
// morning light; across the plains, Ham's line builds in the gold of noon: Nimrod the hunter, Babel and
// its sister cities, Nineveh's walls, the towns of Canaan; eastward, Shem's line pitches its tents in
// the highlands at dusk, and in Peleg's days the land is divided by a river. At night every settlement
// of every nation is a fire in the dark.
// Its own: the world in miniature, like the long band of an illuminated map. The ground itself changes
// under the travelling camera: cliffs and islands, green vale, baked plain, terraced hills, high pasture.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 2260;
  // a low horizon: a thin band of land under a wide sky, the whole earth seen from far off
  const HORIZON = 198;
  const FEET = 246;
  const COAST = 300; // about where the western sea ends
  const shore = (y) => COAST + 34 - (y - 190) * 0.7 + (vnoise(y / 9, 1, 4) - 0.5) * 26;
  const LEFT = COAST - 80;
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
  // the lie of the land, west to east: coast, vale below Ararat, flat Shinar, Canaan's hills, the highlands
  const bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
  const land = (x) => 200 - 20 * bump(x, 400, 80) - 14 * bump(x, 760, 120) - 24 * bump(x, 1690, 130) - 40 * bump(x, 2180, 190) - 12 * bump(x, 1900, 60) + Math.sin(x / 33) * 2;
  const GREEN = [0xc0d4a0, 0xa0bc78, 0x7ea058, 0x608646, 0x486c3a], PLAIN = [0xf0dcb4, 0xe0c08c, 0xcea670, 0xb88c5c, 0xa0764c], HILL = [0xe4dcb8, 0xccc090, 0xb0a470, 0x948a58, 0x766e46], HIGH = [0xc8d0b8, 0xa8b490, 0x8a9a74, 0x6c805e, 0x52684c];
  const region = (x, y) => { const e = x + (bayer(x, y) - 0.5) * 70 + (vnoise(x / 30, y / 12, 8) - 0.5) * 90; return e < 900 ? GREEN : e < 1530 ? PLAIN : e < 1830 ? HILL : HIGH; };
  // where a settlement stands: staggered up and down the slope, so they fill the land rather than line it
  const standsAt = (p, i) => (p.kind === 'babel' ? 232 : p.kind === 'great' ? 230 : Math.round(lerp(land(p.x), 244, [0.28, 0.75, 0.5, 0.95, 0.4][i % 5])));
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
  const BRICK = [0xf0d0a0, 0xd8a878, 0xb88058, 0x84583f], STONE = [0xf0e4c8, 0xd4c4a0, 0xb09c7c, 0x80705c];
  function paintHuts(L, seed) { // thatched and round
    for (let i = 0; i < 5; i++) {
      const x = 8 + i * 11, w = 5 + h2(i, seed) * 2, h = 9 + h2(i, seed + 1) * 3, y = L.h - 1 - (i % 2) * 5;
      for (let j = 0; j < 5; j++) for (let d = -w + 1; d < w; d++) L.put(x + d, y - j, d > w * 0.4 ? 0xa08058 : Math.abs(d) < 1.5 ? 0x2a1c18 : 0xd8bc90);
      for (let j = 0; j < h; j++) { const half = (w + 2) * (1 - j / h); for (let d = -half; d <= half; d++) L.put(x + d, y - 5 - j, d > half * 0.3 ? 0x84683c : (d + j) % 3 === 0 ? 0xa88a50 : 0xc8a868); }
    }
  }
  function paintWalls(L, seed, cols, towers) { // a walled city, its roofs showing over the wall
    const inner = { w: L.w, h: L.h, put: (x, y, c) => { if (y < L.h - 8 && x > 5 && x < L.w - 6) L.put(x, y, c); }, glow() {} };
    D.paintTown(inner, { rise: (x) => (L.h - 34) * Math.sin((x / L.w) * Math.PI), rows: 3, seed, cols, haze: 0.2 });
    for (let x = 0; x < L.w; x++) {
      const tower = (x * towers / L.w) % 1 < 9 / (L.w / towers), top = L.h - (tower ? 21 : 13);
      for (let y = top + (x % 4 < 2 ? 0 : 2); y < L.h; y++) L.put(x, y, y < top + 2 ? cols[0] : y % 3 === 2 || (x + (Math.floor(y / 3) % 2) * 3) % 6 === 5 ? cols[2] : x % Math.round(L.w / towers) === 8 ? cols[3] : cols[1]);
    }
    for (let y = 0; y < 10; y++) for (let d = -4; d <= 4; d++) if (y < 6 || Math.abs(d) < 10 - y) L.put(L.w / 2 + d, L.h - 1 - y, 0x22161a);
  }
  function paintZiggurat(L) {
    for (let step = 0; step < 5; step++) {
      const w = L.w - step * 15, x0 = Math.round(step * 6.4), h = 13, top = L.h - (step + 1) * h;
      for (let y = top; y < top + h; y++) for (let x = 0; x < w; x++) L.put(x0 + x, y, y === top ? 0xfce4bc : x > w * 0.78 ? (y % 3 === 2 ? 0x644038 : 0x805044) : y % 3 === 2 || x % 9 === 8 ? BRICK[2] : BRICK[1]);
    }
    for (let y = 8; y < L.h; y++) for (let d = -2; d <= 2; d++) L.put(L.w * 0.42 + d, y, y % 2 ? BRICK[0] : BRICK[3]);
  }
  function paintIsle(L, seed) {
    const ridge = (x) => L.h - 3 - Math.max(0, 1 - Math.abs(x - L.w / 2) / (L.w / 2)) ** 0.5 * (L.h - 22) - vnoise(x / 7, 2, seed) * 5;
    for (let x = 0; x < L.w; x++) for (let y = Math.round(ridge(x)), top = y; y < L.h; y++) L.put(x, y, y - top < 4 + vnoise(x / 5, 1, seed) * 4 ? (y === top ? 0xb4cc7c : bayer(x, y) < 0.5 ? 0x84a458 : 0x66884a) : [0xf0e4d0, 0xd4c0a8, 0xa8968c, 0x7c7078][clamp(Math.floor((x / L.w) * 2.4 + vnoise(x / 3, y / 9, seed) * 1.6), 0, 3)]);
    for (let i = 0; i < 5; i++) { const x = L.w * (0.28 + i * 0.1), y = ridge(x) + 2; for (let j = 0; j < 6; j++) for (let d = 0; d < 6; d++) L.put(x + d, y - j, j === 5 ? 0xd88458 : d > 3 ? 0xc4b8b0 : d === 1 && j < 3 ? 0x3a4468 : 0xfcf4e4); }
  }
  const SIZE = { village: [64, 28], city: [66, 46], great: [118, 58], babel: [78, 66], town: [42, 38], isle: [88, 44] };
  const CLOTHS = [[[0xb08a70, 0x80604e, 0x54403a], 0xd0a880], [[0x8c4c40, 0x683834, 0x44282a], 0xc89868], [[0xe0d0b4, 0xb8a488, 0x84705c], 0x9c5c48]];
  function paintPlace(k, p, i) {
    if (p.kind === 'tents') { const [cols, stripe] = CLOTHS[i % 3]; return D.paintTent(k, { w: 30 + (i % 3) * 7, h: 19 + (i % 2) * 3, poles: 2 + (i % 2), cols, stripe }); }
    const [w, h] = SIZE[p.kind], L = k.layer(w, h);
    if (p.kind === 'village') paintHuts(L, i);
    else if (p.kind === 'town') paintWalls(L, 20 + i, STONE, 2);
    else if (p.kind === 'city') paintWalls(L, 20 + i, BRICK, 3);
    else if (p.kind === 'great') paintWalls(L, 40 + i, BRICK, 5);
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
      const groundL = k.layer(WORLD_W - LEFT, 120);
      const rivers = (x, y) => { const d = (y - 190) / 80; if (y < 196) return 9; return Math.min(Math.abs(x - 1525 - Math.sin(y / 9) * 10 * d - (y - 200) * 0.4) / (2 + d * 9), Math.abs(x - RIFT - Math.sin(y / 7) * 8 * d + (y - 200) * 0.3) / (2 + d * 10)); };
      const rel = (fn) => (x, ...r) => fn(x + LEFT, ...r);
      D.paintLand(groundL, {
        top: 150, seed: 51, line: rel(land), cols: rel(region),
        marks: [['grass', 8, [0xb4cc80, 0x84a458, 0x4c6c3c], rel((x) => x < 900 || x > 1830)], ['stone', 1.2, [0xf0e8d4, 0xb8ac98, 0x7c7068], rel((x) => x > 1530)], ['crack', 0.8, [0, 0, 0x9c7450], rel((x) => x > 930 && x < 1480)]],
        over: rel((x, y, p) => {
          const r = rivers(x, y);
          if (r < 1) return (x * 5 + y * 13) % 17 < 3 ? 0xd8ecf0 : r > 0.75 ? 0x78a0b4 : 0x94bccc;
          if (r < 1.5) return 0x7c9c58;
          const sand = x - shore(y) - (vnoise(x / 9, y / 4, 6) - 0.5) * 8;
          if (sand < 0) return false;
          if (sand < 8 + p * 20) return sand < 2 ? 0xfcf8ec : bayer(x, y) < 0.3 ? 0xe0cca4 : 0xf0e0bc; // the beach
          // fields on the plain near the cities, terraces on Canaan's hills
          if (x > 1030 && x < 1480 && p > 0.16 && p < 0.5 && vnoise(x / 24, y / 6, 14) > 0.56) return (x + y * 2) % 5 < 2 ? 0xa4b464 : 0x8ca054;
          if (x > 1560 && x < 1800 && (y - Math.round(land(x))) % 9 === 4) return 0x8c7c60;
          return null;
        }),
      });
      const far = k.layer(1200, 130);
      const highs = (x) => 112 - 78 * bump(x, 250, 62) - 34 * bump(x, 318, 34) - 70 * bump(x, 720, 66) - 44 * bump(x, 640, 40) - 20 * bump(x, 90, 60);
      D.paintRange(far, { ridge: (x) => highs(x) - D.ridge(52, 0, 1, 40, 0.7)(x) * -14, cols: [0xc4d0e0, 0xa4b4cc, 0x889cbc, 0x7088ac], foot: 0xccd4d4, snow: 13, grain: 14, seed: 52 });
      const hills = k.layer(1700, 60); D.paintRange(hills, { ridge: (x) => D.ridge(53, 42, 34, 60, 0.4)(x) + 12 * bump(x, 800, 150), cols: [0xb8c0a4, 0x9cac8c, 0x849878, 0x6c8468], foot: 0xc0c8ac, grain: 26, seed: 53 });
      const sky = k.layer(1100, 60); D.paintCloud(sky, 'cumulus', 54, [0xfffdf6, 0xf4ecdc, 0xd8d4d4, 0xb4b8c8], 0.45);
      const places = PLACES.map((p, i) => paintPlace(k, p, i));
      const palms = [0.6, 0.5, 0.7].map((z, i) => D.paintPlant(k, 'date', 131 + i, z));
      const woods = ['cypress', 'oak', 'cypress'].map((kind, i) => D.paintPlant(k, kind, 141 + i, [0.5, 0.36, 0.62][i]));
      return { ground: groundL, far, hills, sky, places, palms, woods, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', Math.min(CAM[n], WORLD_W - 480), n === 6 || n === 21 || n === 32 || n === 20 ? 5 : 4));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      f.wash = 0.7;
      if (sky !== 'night') D.shine(f, sx, sy, { r: sky === 'dusk' ? 11 : 8 }); else D.overcast(f);
      D.drawStars(f, t, A.stars || (A.stars = D.makeStars(220, 560, 160)), night);

      if (night < 0.9) D.drift(f, t, A.sky, 0.15, 1, { x: -20, y: 70, reveal: 1 - night });
      f.layer(A.far, 0.3, { x: 0, y: 92 });
      f.layer(A.hills, 0.6, { x: 0, y: 160 });
      // the western sea, out to the coast
      if (f.sx(COAST + 70, 1) > 0) {
        const P0 = f.at(1);
        const x1 = Math.min(COAST + 70, f.camX + f.W + 2);
        for (let y = HORIZON - 2; y < 270; y++) for (let x = Math.floor(f.camX) - 2; x < x1; x++) {
          const row = h2(y, 7) * 6.3, wave = Math.sin(x * 0.09 + t * 0.8 + row) * Math.sin(x * 0.02 - t * 0.4 + row);
          P0.put(x, y, wave > 0.6 ? PAL.blue[1] : y < HORIZON + 10 ? PAL.blue[2] : y < 230 ? PAL.blue[3] : PAL.blue[4]);
        }
        f.water(f.camX - 2, HORIZON - 2, x1, 270, HORIZON - 2, 1);
      }
      f.layer(A.ground, 1, { x: LEFT, y: 150 });
      [[540, 0], [556, 2], [600, 1], [690, 1], [850, 2], [868, 0], [1580, 2], [1655, 0], [1745, 2], [1870, 1], [1990, 0], [2060, 2], [2075, 0], [2160, 1]].forEach(([x, i], j) => D.place(f, A.woods[i], x, land(x) + 5 + (j % 3) * 4));

      // the settlements, each rising in its verse
      const back = PLACES.map((p, i) => [p, i]).sort((a, b) => standsAt(...a) - standsAt(...b));
      back.forEach(([p, i]) => {
        const up = s.track(`place${i}`, s.reached(p.at) && !(s.is(p.at) && s.vt < (p.after || 0.3)) ? 1 : 0, 2.5);
        if (up <= 0.01) return;
        const L = A.places[i], y = p.kind === 'isle' ? HORIZON + 14 + (i % 3) * 9 - L.h : standsAt(p, i) - L.h;
        if (p.kind !== 'isle' && up > 0.5) f.at(1).shadow(p.x, y + L.h, L.w * 0.4, L.h * 0.7);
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
      [[1496, 212], [1556, 218], [1512, 238], [1574, 240], [1100, 214], [1290, 216]].forEach(([x, y], i) => D.place(f, A.palms[i % 3], x, y));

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
      if (n === 1) for (const [x1, y1] of [[CROSS - 250, 214], [CROSS + 250, 216], [CROSS + 60, 270]]) for (let u = 0; u < 1; u += 0.004) { const x = lerp(CROSS + 10, x1, u), y = lerp(FEET - 2, y1, u ** 0.8) + Math.sin(u * 9) * 2, w = 1 + (y - 204) * 0.07; for (let j = -w; j <= w; j++) P.put(x, y + j, bayer(Math.round(x), Math.round(y + j)) < 0.5 ? 0xd8c498 : 0xc4ac7c); }
      // last light on the mountain of the east (10:30)
      const peak = s.track('peak', n === 30 ? 1 : 0, 2);
      if (peak > 0.01) f.light(720, 112, 80, peak * 0.9, 0.3);

      D.drawCast(f, s, A.mem, castFor(n, s.vt), START, { feet: () => FEET + 4, spread: 10, walk: () => ({ pace: 30, max: 6 }) });
    },

    post(f, s) {
      const t = s.now, n = n_(s.cur);
      // smoke from the cities of Shinar in the noon heat (10:10-12)
      if (n >= 10 && n <= 12) D.particles(t, 0.2, 5, (i, age, k) => {
        const x = [1060, 1130, 1190, 1240, 1330][D.mod(i, 5)];
        f.puff(f.sx(x, 1) + age * 3, 200 - age * 9, 1.5 + k * 3, 0.15 * (1 - k), PAL.stone[1]);
      });
    },
  });
})(globalThis.Diorama);
