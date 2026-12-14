// Genesis 13. Seen from the hill by Bethel, for once from above: the hilltop in front, and beyond its
// edge the land falling away to the green plain of Jordan, a river shining through it and the cities of
// the plain in the haze. Abram comes back rich from Egypt to his old altar; the herdsmen quarrel over
// the crowded hill; Lot looks out over the plain, chooses it, and goes down toward Sodom, whose smoke
// rises at dusk. At dawn Abram turns to the four quarters of the land, the dust of it glittering about
// him, and walks it; at evening he settles by the oaks of Mamre.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, smooth } = D;
  const WORLD_W = 1240;
  const HORIZON = 150; // the far edge of the plain, seen from above
  const FEET = 238;
  const EDGE = 840; // where the hilltop falls away to the plain
  const BETHEL = 640, MAMRE = 170, SODOM = 1120;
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
  const PLAIN_AT = 560;
  function paintPlain(L) {
    for (let x = 0; x < L.w; x++)
      for (let y = 0; y < L.h; y++) {
        const plain = clamp((x - PLAIN_AT + 60) / 120, 0, 1), n = vnoise(x * 0.06, y * 0.15, 201) * 0.7 + vnoise(x * 0.2, y * 0.4, 202) * 0.3 + (bayer(x, y) - 0.5) * 0.06;
        let c;
        if (plain > bayer(x, y) * 0.9 + 0.05) {
          const river = Math.abs(y - (L.h * 0.55 + Math.sin(x * 0.02) * 8 + Math.sin(x * 0.07) * 3)) < 1.6 + y * 0.02;
          c = river ? (y < L.h * 0.5 ? PAL.blue[1] : PAL.blue[2]) : n > 0.62 ? PAL.green[1] : n > 0.45 ? PAL.green[2] : n > 0.3 ? PAL.green[3] : PAL.green[4];
          if (!river && y < 6) c = n > 0.5 ? PAL.green[2] : PAL.blue[1];
        } else {
          // ridges: each band of hills a little darker and nearer than the one behind it
          const ridge = Math.floor((y + Math.sin(x * 0.03 + Math.floor(y / 14)) * 5) / 14), top = (y + Math.sin(x * 0.03 + ridge) * 5) % 14 < 2;
          c = top ? PAL.green[2] : n > 0.6 ? (ridge % 2 ? PAL.green[3] : PAL.stone[2]) : ridge % 2 ? PAL.green[4] : PAL.green[3];
          if (y < 4) c = PAL.blue[1];
        }
        L.put(x, y, c);
      }
    for (const [cx, w] of [[150, 22], [290, 18], [380, 26], [470, 16]])
      for (let y = 0; y < 8; y++) for (let i = 0; i < w; i++) L.put(PLAIN_AT + cx + i, 18 - y, i % 6 === 5 ? PAL.terra[3] : y === 7 ? PAL.wood[2] : PAL.sand[1]);
  }
  function paintHill(L) {
    for (let x = 0; x < L.w; x++) {
      const top = Math.round(hillTop(x) - (FEET - 12));
      for (let y = Math.max(0, top); y < L.h; y++) {
        const n = vnoise(x * 0.12, y * 0.3, 211) * 0.7 + (bayer(x, y) - 0.5) * 0.08, d = y - top;
        const rock = x > EDGE - 40 && n > 0.45;
        L.put(x, y, d < 2 ? (rock ? PAL.stone[1] : PAL.green[1]) : rock ? (n > 0.6 ? PAL.stone[2] : PAL.stone[3]) : n > 0.6 ? PAL.green[2] : n > 0.35 ? PAL.green[3] : PAL.green[4]);
      }
    }
  }
  function paintTent(L) {
    for (let y = 0; y < L.h; y++) { const half = 3 + (y / L.h) * (L.w / 2 - 3); for (let x = Math.round(L.w / 2 - half); x <= L.w / 2 + half; x++) L.put(x, y, Math.floor(x / 3) % 2 ? PAL.wood[3] : PAL.wood[4]); }
    for (let y = L.h - 7; y < L.h; y++) for (let x = Math.round(L.w / 2) - 2; x <= L.w / 2 + 2; x++) L.put(x, y, PAL.ink);
  }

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
      const plain = k.layer(1300, 140); paintPlain(plain);
      const far = k.layer(1400, 26); D.paintHills(far, true, { phase: 1.2, ripple: 0.02 });
      const hill = k.layer(WORLD_W, 100); paintHill(hill);
      const tents = [0, 1, 2].map(() => { const L = k.layer(30, 20); paintTent(L); return L; });
      const altar = k.layer(16, 11);
      for (const [x, y, rx, ry] of [[8, 8, 7, 3], [7, 5, 5, 2], [8, 2, 3.5, 2]]) altar.ellipse(x, y, rx, ry, (px, py) => (vnoise(px * 0.6, py * 0.6, 7) > 0.55 ? PAL.stone[1] : PAL.stone[2]));
      const oaks = [D.paintTree(k, 'olive', 221, 1.2, [0x9aa86a, 0x768a52, 0x566c40, 0x3a4c30]), D.paintTree(k, 'olive', 222, 1.0, [0x9aa86a, 0x768a52, 0x566c40, 0x3a4c30])];
      return { plain, far, hill, tents, altar, oaks, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), 5));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      D.drawSun(f, sx, sy);

      f.layer(A.far, 0.25, { x: -100, y: HORIZON - 22 });
      // the plain below, glowing as Lot looks at it (13:10)
      const lure = s.track('lure', n === 10 ? 1 : 0, 2);
      f.layer(A.plain, 0.55, { x: 0, y: HORIZON, tint: lure > 0.01 ? [1 + lure * 0.12, 1 + lure * 0.1, 1 - lure * 0.15] : null });
      f.layer(A.hill, 1, { y: FEET - 12 });
      const P = f.at(1);
      // Mamre (13:18), Bethel's tent and altar
      f.layer(A.oaks[0], 1, { x: MAMRE - 30 - A.oaks[0].w / 2, y: FEET - A.oaks[0].h + 2 });
      f.layer(A.oaks[1], 1, { x: MAMRE + 90 - A.oaks[1].w / 2, y: FEET - A.oaks[1].h + 2 });
      const mamre = s.p('13:18', 3);
      if (mamre > 0) { f.layer(A.tents[2], 1, { x: MAMRE - 10, y: FEET - 19, reveal: mamre, seed: 4 }); f.layer(A.altar, 1, { x: MAMRE + 58, y: FEET - 10, grow: mamre }); }
      f.layer(A.tents[0], 1, { x: BETHEL - 70, y: FEET - 19 });
      f.layer(A.altar, 1, { x: BETHEL + 40, y: FEET - 10 });
      // Lot's tents beside Abram's (13:5-10), and later far below near Sodom (13:12 on)
      const lotHere = s.track('lotHere', n >= 5 && n <= 10 ? 1 : 0, 2);
      if (lotHere > 0.01) f.layer(A.tents[1], 1, { x: BETHEL + 100, y: FEET - 19, reveal: lotHere, seed: 2 });
      const lotBelow = s.p('13:12', 3);
      if (lotBelow > 0) { const FP = f.at(0.55, { reveal: lotBelow }); for (let y = 0; y < 6; y++) for (let x = -y; x <= y; x++) FP.put(560 + 300 + x, HORIZON + 12 + y, PAL.wood[3]); }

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

      const at = D.drawCast(f, s, A.mem, castFor(s), START, { feet: (x) => Math.min(FEET, hillTop(x)), walk: () => (n === 17 ? { pace: 30, max: 6 } : {}) });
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
        const sx = f.sx(560 + 380 + 12, 0.55);
        D.particles(t, 0.12, 6, (i, age, k) => f.puff(sx + age * 4 + Math.sin(age + i) * 2, HORIZON + 8 - age * 8, 2 + k * 6, 0.4 * (1 - k) * smoke, 0x2a2024));
        for (let i = 0; i < 6; i++) f.add(sx + (h2(i, 3) - 0.5) * 14, HORIZON + 10, 0.4 * smoke, 0.12 * smoke, 0.05 * smoke);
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
