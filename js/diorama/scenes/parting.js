// Genesis 13. Seen from the hill by Bethel, for once from above: the hilltop in front, and beyond its
// edge the land falling away to the green plain of Jordan, a river shining through it and the cities of
// the plain in the haze. Abram comes back rich from Egypt to his old altar; the herdsmen quarrel over
// the crowded hill; Lot looks out over the plain, chooses it, and goes down toward Sodom, whose smoke
// rises at dusk. At dawn Abram turns to the four quarters of the land, the dust of it glittering about
// him, and walks it; at evening he settles by the oaks of Mamre.
// Its own: looked down on. The verse sits over a high pale horizon; below it the whole Jordan valley lies
// spread like a carpet, its river looping through fields, and the people stand on the brink of it.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp } = D;
  const WORLD_W = 1240;
  const HORIZON = 118; // the far edge of the plain, seen from above
  const FEET = 238;
  const EDGE = 840; // where the hilltop falls away to the plain
  const BETHEL = 640, MAMRE = 170;
  const hillTop = (x) => (x < EDGE ? FEET : FEET + (x - EDGE) * 1.4);

  const SKIES = {
    noon: { cols: [0x5a88c8, 0x8eb0d8, 0xc8d8e0, 0xf0ecd8, 0xfaf4e0], amb: [1.08, 1.04, 0.94] },
    late: { cols: [0x5a78a8, 0x9a9aa8, 0xdcc4a0, 0xf4d4a0, 0xfce0b4], amb: [1.04, 0.94, 0.8] },
    dust: { cols: [0x8a96a8, 0xb4b4b0, 0xd8ccb4, 0xe8d8bc, 0xf0e0c4], amb: [1, 0.96, 0.88] },
    gold: { cols: [0x4a5a8c, 0x9a8494, 0xe8a878, 0xf8c878, 0xfce0a8], amb: [1.02, 0.9, 0.74] },
    dusk: { cols: [0x22264a, 0x4a3a62, 0x9a4e58, 0xd8704c, 0xf0a060], amb: [0.84, 0.66, 0.6] },
    dawn: { cols: [0x6a8ac0, 0xa8b0c4, 0xf0d4b0, 0xfce4b8, 0xfff4dc], amb: [1, 0.94, 0.86] },
    evening: { cols: [0x343c6c, 0x6a5a80, 0xc88a7a, 0xf0b07a, 0xfcd49a], amb: [0.92, 0.8, 0.72] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n <= 2 ? 'noon' : n <= 4 ? 'late' : n <= 9 ? 'dust' : n <= 12 ? 'gold' : n === 13 ? 'dusk' : n <= 17 ? 'dawn' : 'evening');
  const SUN = { noon: [240, 36], late: [380, 100], dust: [200, 70], gold: [420, 130], dusk: [440, 160], dawn: [60, 150], evening: [440, 160] };
  const CAM = (n) => (n <= 2 ? 120 : n <= 9 ? 420 : n === 12 ? 740 : n <= 13 ? 680 : n <= 17 ? 440 : 40);

  const START = { abram: 300, sarai: 284, lot: 320, h1: 260, h2: 340, h3: 360, h4: 244 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    const company = (x, dir) => { at.abram = { x, dir }; at.sarai = { x: x - 16, dir }; at.lot = { x: x + 22, dir }; at.h1 = { person: 'son', x: x - 36, dir }; at.h4 = { person: 'daughter2', x: x - 52, dir }; at.h2 = { person: 'son2', x: x + 40, dir }; at.h3 = { person: 'jabal', x: x + 58, dir }; };
    if (n <= 2) company(n === 1 ? 360 : 420, 1);
    else if (n <= 4) { company(BETHEL - 30, 1); at.abram = { x: BETHEL + 26, dir: 1, pose: n === 4 ? 'raise' : 'stand', look: 'up' }; }
    else if (n <= 6) company(BETHEL - 20, 1);
    else if (n === 7) {
      company(BETHEL - 20, 1);
      // Abram's herdsman and Lot's, face to face, one shoving
      at.h1 = { person: 'son', x: BETHEL + 60, dir: 1, pose: v % 2 < 1 ? 'reach' : 'raise' }; at.h3 = { person: 'jabal', x: BETHEL + 74, dir: -1, hand: [6, -16] };
    } else if (n <= 9) {
      at.abram = { x: BETHEL + 40, dir: 1, hand: n === 9 ? [7, -18] : [6, -16] }; at.lot = { x: BETHEL + 62, dir: -1 };
      at.sarai = { x: BETHEL - 10, dir: 1 }; at.h1 = { person: 'son', x: BETHEL - 30, dir: 1 }; at.h3 = { person: 'jabal', x: BETHEL + 90, dir: -1 };
      if (n === 9) at.abram.dir = 1;
    } else if (n === 10) {
      at.lot = { x: EDGE - 20, dir: 1, look: 'ahead' }; at.abram = { x: BETHEL + 60, dir: 1 }; at.h3 = { person: 'jabal', x: EDGE - 50, dir: 1 };
    } else if (n <= 13) {
      // Lot goes down to the plain with his herdsmen and is lost to view
      at.abram = { x: EDGE - 30, dir: 1, look: 'down' }; at.sarai = { x: EDGE - 48, dir: 1 };
      if (n === 11 && v < 3) { at.lot = { x: EDGE + 10, dir: 1 }; at.h3 = { person: 'jabal', x: EDGE - 4, dir: 1 }; }
      // Abram dwells in Canaan: he turns back to his own tent (13:12)
      if (n >= 12) { at.abram = { x: BETHEL - 30, dir: -1 }; at.sarai = { x: BETHEL - 50, dir: -1 }; }
    } else if (n <= 17) {
      const quarter = Math.floor(v / 1.5) % 4;
      at.abram = { x: n === 17 ? BETHEL + 120 : BETHEL + 40, dir: quarter % 2 ? -1 : 1, look: quarter === 0 ? 'up' : 'ahead' };
      if (n === 16) at.abram = { x: BETHEL + 40, dir: 1, pose: 'kneel', look: 'down', hand: [5, -4] };
    } else {
      at.abram = { x: MAMRE + 40, dir: 1, pose: 'raise', look: 'up' }; at.sarai = { x: MAMRE + 10, dir: 1 }; at.h1 = { person: 'son', x: MAMRE - 20, dir: 1 }; at.h4 = { person: 'daughter2', x: MAMRE - 40, dir: 1 };
    }
    return at;
  }

  // The land below the hilltop, all the way across: Canaan's hills receding on the left, ridge behind
  // ridge, turning into the green plain of Jordan on the right (from x 560), with its river and cities.
  const PLAIN = 0.4; // how far off it is; CITIES are in its own columns
  const CITIES = [[478, 20, 44], [560, 13, 34], [622, 24, 52], [700, 16, 40], [752, 30, 48]], SODOM_X = 622;
  const jordan = (y) => 520 + Math.sin(Math.log(y + 5) * 5.2) * (34 + y * 0.75) + y * 0.4;
  function paintPlain(L) {
    const G = [0xc4d4c0, 0xb0c89c, 0x98b878, 0x7ea45c, 0x64904a, 0x4e7c40], F = [0xd8cc84, 0xb8b864, 0x8cac54, 0x749850, 0xa89c5c];
    D.paintLand(L, {
      line: 0, bottom: L.h, seed: 201, cols: G, swell: 0.7,
      over: (x, y) => {
        if (y > 9 && y < 17 && x > 690) return (x + y * 7) % 13 < 3 ? 0xf0f4f0 : 0x9cc0d0; // the salt sea, far south
        const d = Math.abs(x - jordan(y)), w = 1.2 + y * 0.075;
        if (d < w) return (x * 3 + y * 7) % 16 < 4 ? 0xf0f4e8 : d > w * 0.65 ? 0x6ca4bc : 0x94c8d8;
        if (d < w * 2.6 + 2) return vnoise(x / (2 + y * 0.04), y / 2, 5) > 0.45 ? 0x4c7a40 : 0x64944a; // the thickets along it
        // watered fields, each its own colour, foreshortened with distance
        const row = Math.floor(Math.log(y + 6) * 7), depth = y + 6, col = Math.floor((x + row * 31) / (9 + depth * 0.42));
        const kind = h2(col, row); if (kind < 0.45 || x < 250) return null;
        const c = F[Math.floor(h2(row, col) * 5)];
        return (x + row * 31) % Math.floor(9 + depth * 0.42) < 1 ? 0x58884a : y % 3 === 0 && y > 20 && bayer(x, y) < 0.5 ? 0x84a050 : y < 12 ? null : c;
      },
    });
    for (let i = 0; i < 260; i++) { const x = 240 + h2(i, 1) * (L.w - 240), y = 12 + h2(i, 2) ** 1.3 * (L.h - 14), r = 1 + y * 0.028; if (Math.abs(x - jordan(y)) > 8 + y * 0.1) L.ellipse(x, y, r * 1.4, r, (px, py) => (py < y && px < x + 1 ? 0x7ca44c : 0x3e6638)); }
    CITIES.forEach(([x, y, w], i) => {
      for (let r = 2; r >= 0; r--) for (let b = 0; b < w - r * 8; b += 5 + (b % 3)) { const h = 4 + h2(b, i + r) * 5, bx = x - w / 2 + r * 4 + b; for (let j = 0; j < h; j++) for (let dx = 0; dx < 6; dx++) L.put(bx + dx, y - r * 4 - j, dx > 3 ? 0xa87c60 : j > h - 2 ? 0xfcecd0 : j === 2 && dx === 1 ? 0x5c4440 : 0xe0bc90); }
      for (let dx = -w / 2 - 2; dx < w / 2 + 3; dx++) for (let j = 0; j < 4; j++) L.put(x + dx, y + j, j === 0 ? 0xf8e4c0 : Math.abs(dx) < 2 ? 0x3c2a28 : dx % 5 === 0 ? 0x9c7458 : 0xc89c74);
    });
  }
  // the brink: worn limestone turf, then rock dropping out of sight
  const brink = (x) => hillTop(x) - 26 + Math.sin(x / 41) * 4 + Math.sin(x / 13) * 1.5 + (x > EDGE ? -(x - EDGE) * 0.5 : 0);
  const CHALK = [0xf0e4cc, 0xd4c4a8, 0xac9c88, 0x80746c, 0x5c5456];
  D.scene({
    id: 'parting',
    textArea: 'top',
    verses: {
      '13:1': 'Noon. Abram comes up out of Egypt with Sarai, Lot and all their people.',
      '13:2': 'His flocks and herds are many; camels carry his wealth, glinting with silver and gold.',
      '13:3': 'Late afternoon: he comes back to the hill by Bethel, where his tent first stood.',
      '13:4': 'At the old altar he lifts his hands and calls on the name of the LORD.',
      '13:5': 'Lot’s tents and flocks crowd the hill beside Abram’s.',
      '13:6': 'There are too many animals for the land: the hill is crowded and the grass worn.',
      '13:7': 'Dust: Abram’s herdsman and Lot’s shove at each other among the mingled flocks.',
      '13:8': 'Abram goes to Lot and speaks with him, hand outstretched.',
      '13:9': 'He points out over the land: the hills one way, the plain the other.',
      '13:10': 'Lot goes to the edge and looks out: the plain of Jordan below glows green and gold, watered everywhere.',
      '13:11': 'Lot goes down toward the plain with his herdsmen and flocks, and Abram watches him go.',
      '13:12': 'Far below, Lot’s tent stands near the cities of the plain; Abram turns back to his own tent.',
      '13:13': 'Dusk. Dark smoke rises from Sodom on the plain.',
      '13:14': 'Dawn. Abram stands on the hill and turns to every quarter, the land lighting up around him.',
      '13:15': 'He keeps turning, north and south, east and west.',
      '13:16': 'He kneels and takes up dust, and the dust of the land glitters about him, more than can be counted.',
      '13:17': 'He rises and walks out across the land.',
      '13:18': 'Evening by the oaks of Mamre: Abram’s tent, a new altar, and his hands raised.',
    },

    setup(k) {
      const plain = k.layer(960, 160); paintPlain(plain);
      const moab = k.layer(720, 60); D.paintRange(moab, { ridge: (x) => D.ridge(204, 38, 26, 110, 0.35)(x), cols: [0xd0c4cc, 0xb4acc4, 0x9c98b8, 0x8488ac], foot: 0xd0ccd0, strata: 9, grain: 24, seed: 204 });
      // Canaan's own hills, shouldering in from the west and stepping down to the plain
      const judah = [0, 1].map((i) => { const L = k.layer(900, 150); D.paintRange(L, { ridge: (x) => D.ridge(205 + i, 60 + i * 38, 46, 80, 0.4)(x) + Math.max(0, x - (300 + i * 130)) * (0.5 + i * 0.1), cols: [[0xbcc8a8, 0xa0b090, 0x849878, 0x6c8268], [0xb8c48c, 0x98a870, 0x788c58, 0x5c7048]][i], grain: 30, strata: 12, seed: 205 + i }); return L; });
      const hill = k.layer(WORLD_W, 110);
      D.paintLand(hill, {
        top: 190, line: brink, seed: 211, cols: [0xd8d09c, 0xbcb878, 0x9ca25c, 0x7e8a4a, 0x62723e],
        marks: [['grass', 9, [0xccd088, 0x98a458, 0x546838], (x) => x < EDGE - 10], ['stone', 1.2, CHALK.slice(0, 3)], ['grass', 0.8, [0xe86c54, 0xb84840, 0x5c7840], (x) => x < EDGE]],
        over: (x, y) => { const edge = x - EDGE + 24 + (vnoise(x / 12, y / 8, 12) - 0.5) * 60; if (edge < 0 && vnoise(x / 17, y / 6, 13) < 0.76) return null; const d = y - brink(x); return CHALK[clamp(Math.floor(d / 13 + vnoise(x / 5, y / 4, 14) * 2 + (Math.floor(d) % 8 < 1 ? 1 : 0) + bayer(x, y) * 0.7), 0, 4)]; },
      });
      const tents = [[0x8c6c5c, 0x60483f, 0x3e2e2c], [0xa05848, 0x783e38, 0x4e2a2a], [0x8c6c5c, 0x60483f, 0x3e2e2c]].map((cols, i) => D.paintTent(k, { w: 62, h: 33, poles: 2 + (i & 1), cols, stripe: i === 1 ? 0xe0b070 : 0xb88c60 }));
      const altar = k.layer(16, 11);
      for (const [x, y, rx, ry] of [[8, 8, 7, 3], [7, 5, 5, 2], [8, 2, 3.5, 2]]) altar.ellipse(x, y, rx, ry, (px, py) => (vnoise(px * 0.6, py * 0.6, 7) > 0.55 ? PAL.stone[1] : PAL.stone[2]));
      const oaks = [D.paintPlant(k, 'oak', 221, 1.2), D.paintPlant(k, 'oak', 222, 0.95)];
      const cloud = k.layer(800, 50); D.paintCloud(cloud, 'bars', 223, [0xfff8e8, 0xf0dcc8, 0xd0c0c4], 0.5);
      return { plain, moab, judah, cloud, hill, tents, altar, oaks, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), 5));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      f.wash = 0.7;
      D.shine(f, sx, Math.min(sy, 100), { veil: s.track('veil', n >= 5 && n <= 9 ? 0.5 : 0, 2) });
      D.drift(f, t, A.cloud, 0.08, 1, { x: -20, y: 62 });

      f.layer(A.moab, 0.2, { x: -40, y: HORIZON - 42 });
      // the plain below, glowing as Lot looks at it (13:10)
      const lure = s.track('lure', n === 10 ? 1 : 0, 2);
      f.layer(A.plain, PLAIN, { x: 0, y: HORIZON, tint: lure > 0.01 ? [1 + lure * 0.12, 1 + lure * 0.04, 1 - lure * 0.06] : null });
      f.layer(A.judah[0], 0.5, { y: 70 });
      f.layer(A.judah[1], 0.7, { y: 92 });
      f.layer(A.hill, 1, { y: 190 });
      const P = f.at(1);
      // Mamre (13:18), Bethel's tent and altar
      D.place(f, A.oaks[0], MAMRE - 40, 222);
      D.place(f, A.oaks[1], MAMRE + 130, 226);
      const mamre = s.p('13:18', 3);
      if (mamre > 0) { D.place(f, A.tents[2], MAMRE + 4, 229, { reveal: mamre, seed: 4 }); f.layer(A.altar, 1, { x: MAMRE + 58, y: FEET - 10, grow: mamre }); }
      D.place(f, A.tents[0], BETHEL - 68, 228);
      f.layer(A.altar, 1, { x: BETHEL + 40, y: FEET - 10 });
      // Lot's tents beside Abram's (13:5-10), and later far below near Sodom (13:12 on)
      const lotHere = s.track('lotHere', n >= 5 && n <= 10 ? 1 : 0, 2);
      if (lotHere > 0.01) D.place(f, A.tents[1], BETHEL + 128, 226, { reveal: lotHere, seed: 2 });
      const lotBelow = s.p('13:12', 3);
      if (lotBelow > 0) { const FP = f.at(PLAIN, { reveal: lotBelow }); for (const [dx, dy] of [[-50, 12], [-40, 15], [-60, 17]]) for (let y = 0; y < 6; y++) for (let x = -5; x <= 5; x++) FP.put(SODOM_X + dx + x, HORIZON + 14 + dy + y, y > 2 && Math.abs(x) < 4 ? 0x3c2424 : y === 0 ? 0xc87c5c : 0x8c4c40); }

      // the flocks: Abram's, and Lot's crowding beside them (13:5-9); camels with Abram's wealth
      const crowd = n >= 5 && n <= 9 ? 2 : 1;
      for (let i = 0; i < 6 * crowd; i++) {
        const x = (n <= 2 ? 240 : BETHEL - 140) + i * (crowd > 1 ? 14 : 18) + Math.round(Math.sin(t * 0.3 + i) * 3);
        if (n >= 10 && i >= 6) continue;
        D.creature(P, i % 4 === 3 ? 'ox' : 'sheep', x, FEET + 6 + (i % 3) * 4, { dir: i % 2 ? 1 : -1, pose: n === 7 ? null : 'graze', frame: n === 7 ? t * 6 + i : 0 });
      }
      if (n <= 4) for (let i = 0; i < 2; i++) {
        const x = (n <= 2 ? 450 : BETHEL - 60) + i * 22;
        D.creature(P, 'camel', x, FEET + 4, { dir: 1 });
        if (n === 2) for (let j = 0; j < 3; j++) P.glow(x + 3 + j * 2, FEET - 8, j % 2 ? [0.9, 0.9, 0.95] : [1, 0.85, 0.4], 0.6 + 0.4 * Math.sin(t * 4 + j + i));
      }

      const at = D.drawCast(f, s, A.mem, castFor(s), START, { feet: (x) => Math.max(FEET, hillTop(x)) - 2, spread: 12, walk: () => (n === 17 ? { pace: 30, max: 6 } : {}) });
      A.abramX = at.abram?.x;

      // the presence at the altar (13:4) and in the promise (13:14-17)
      const voice = s.track('voice', n === 4 || (n >= 14 && n <= 17) ? 1 : 0, 2);
      A.voiceX = n === 4 ? BETHEL + 40 : (A.abramX ?? BETHEL + 40);
      if (voice > 0.01) f.light(A.voiceX, FEET - 30, n >= 14 ? 160 : 60, voice * 0.55, 1);
      A.voice = voice;
    },

    post(f, s, A) {
      const t = s.now, n = n_(s.cur);
      // dust of the quarrel (13:7)
      if (n === 7) D.particles(t, 0.05, 2, (i, age, k) => f.puff(f.sx(BETHEL + 66, 1) + (h2(i, 1) - 0.5) * 30 + age * 6, FEET - 2 - age * 8, 2 + k * 3, 0.35 * (1 - k), PAL.sand[1]));
      // Sodom's smoke (13:13)
      const smoke = s.track('sodom', n === 13 ? 1 : n > 13 ? 0.3 : 0, 2);
      if (smoke > 0.01) {
        const sx = f.sx(SODOM_X, PLAIN);
        D.particles(t, 0.12, 6, (i, age, k) => f.puff(sx + age * 4 + Math.sin(age + i) * 2, HORIZON + 16 - age * 10, 2 + k * 9, 0.4 * (1 - k) * smoke, 0x2a2024));
        for (let i = 0; i < 6; i++) f.add(sx + (h2(i, 3) - 0.5) * 14, HORIZON + 18, 0.4 * smoke, 0.12 * smoke, 0.05 * smoke);
      }
      // the dust of the earth, glittering, more than can be counted (13:16)
      const dust = s.track('glitter', n === 16 ? 1 : 0, 2);
      if (dust > 0.01) for (let i = 0; i < 400; i++) {
        const x = h2(i, 1) * 480, y = 120 + h2(i, 2) * 150 - ((t * (4 + h2(i, 3) * 6)) % 40);
        if (Math.sin(t * 3 + i * 1.3) > 0.3) f.add(x, y, 0.45 * dust, 0.4 * dust, 0.25 * dust);
      }
      // the land lighting up around Abram in each quarter he turns to (13:14-15)
      const land = s.track('land', n === 14 || n === 15 ? 1 : 0, 2);
      if (land > 0.01) {
        const q = Math.floor(s.vt / 1.5) % 4, cx = [380, 100, 300, 180][q];
        for (let y = FEET - 30; y < 270; y++) for (let x = 0; x < 480; x++) {
          const d = Math.hypot((x - cx) / 140, (y - FEET) / 30);
          if (d < 1 && (1 - d) * land * 0.7 > bayer(x, y)) f.blend(x, y, PAL.honey[0], 0.18);
        }
      }
    },
  });
})(globalThis.Diorama);
