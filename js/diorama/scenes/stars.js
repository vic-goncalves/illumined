// Genesis 15. Almost all sky: a low horizon, Abram's tent at Mamre, and above it the night. The word
// comes in a vision; Abram is led out to count the stars, and they fill the sky past counting. By day
// he lays out the offering in two rows and drives off the birds of prey. At sunset a deep sleep and a
// great darkness, and in it faint visions: his descendants bent under burdens, then going out laden,
// himself old and at peace, and the return. In the dark a smoking furnace and a burning lamp pass
// between the pieces; and at dawn the towns of the land light up along the horizon, one people after
// another.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, smooth } = D;
  const WORLD_W = 900;
  const HORIZON = 214;
  const FEET = 248;
  const TENT = 220, ROWS = 360; // the two rows of the offering run from ROWS rightward

  const SKIES = {
    vision: { cols: [0x0a0c22, 0x1a1a40, 0x2e2a58, 0x4a3e6a, 0x5e4c70], amb: [0.42, 0.42, 0.58] },
    night: { cols: [0x04060e, 0x080c1e, 0x0e1430, 0x18224a, 0x24305a], amb: [0.34, 0.36, 0.54] },
    morning: { cols: [0x6a8ac0, 0xa8b0c4, 0xf0d4b0, 0xfce4b8, 0xfff4dc], amb: [1.02, 0.96, 0.86] },
    afternoon: { cols: [0x5a78a8, 0x9a9aa8, 0xdcc4a0, 0xf4d4a0, 0xfce0b4], amb: [1.04, 0.94, 0.8] },
    sunset: { cols: [0x22264a, 0x4a3a62, 0x9a4e58, 0xd8704c, 0xf0a060], amb: [0.84, 0.66, 0.6] },
    dark: { cols: [0x020204, 0x040408, 0x06060c, 0x0a0a12, 0x0e0e18], amb: [0.2, 0.2, 0.28] },
    dawn: { cols: [0x4a5a8c, 0x8a88aa, 0xd8a89a, 0xf6c890, 0xfff0c8], amb: [0.94, 0.86, 0.8] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n === 1 ? 'vision' : n <= 8 ? 'night' : n <= 10 ? 'morning' : n === 11 ? 'afternoon' : n === 12 ? 'sunset' : n <= 17 ? 'dark' : n === 18 ? 'vision' : 'dawn');
  const SUN = { vision: [300, 320], night: [300, 320], morning: [120, 120], afternoon: [380, 90], sunset: [440, 206], dark: [300, 320], dawn: [60, 206] };
  const CAM = (n) => (n <= 8 ? 40 : n <= 17 ? 160 : 160 + (n - 18) * 20);

  const START = { abram: TENT + 50, eliezer: TENT - 20 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    if (n === 1) at.abram = { x: TENT + 50, dir: 1, look: 'up', pose: 'kneel' };
    else if (n <= 4) {
      at.abram = { x: TENT + 40, dir: n === 2 ? -1 : 1, look: n === 4 ? 'up' : 'ahead', hand: n === 2 ? [6, -16] : null };
      if (n === 2 || n === 3) at.eliezer = { x: TENT - 20, dir: 1 };
    } else if (n <= 8) at.abram = { x: TENT + 90, dir: 1, look: 'up', pose: n === 6 || n === 8 ? 'kneel' : 'stand', hand: n === 5 ? [6, -22] : n === 8 ? [6, -14] : null };
    else if (n <= 10) at.abram = { x: n === 9 ? ROWS - 30 : ROWS + 30 + Math.floor(v / 2) % 3 * 30, dir: 1, pose: n === 10 ? 'work' : 'stand' };
    else if (n === 11) at.abram = { x: ROWS + 60, dir: Math.floor(v / 1.2) % 2 ? 1 : -1, pose: 'raise' };
    else if (n <= 17) at.abram = { x: ROWS - 30, dir: 1, pose: 'lie', blink: true };
    else at.abram = { x: ROWS - 30, dir: 1, look: 'up', pose: n === 18 ? 'kneel' : 'stand' };
    return at;
  }

  D.scene({
    id: 'stars',
    textArea: 'top',
    verses: {
      '15:1': 'A deep blue night at Mamre. Abram kneels outside his tent, and a light comes to him.',
      '15:2': 'He stands and turns toward his tent, where Eliezer, the steward of his house, waits.',
      '15:3': 'Abram looks at Eliezer: no son of his own.',
      '15:4': 'Abram looks up again.',
      '15:5': 'Led out under the open sky, he lifts his hand toward the stars, and they fill the sky past counting.',
      '15:6': 'He kneels under them, and a warm light rests on him.',
      '15:7': 'He stands, still looking up.',
      '15:8': 'He kneels and opens his hands, asking how he will know.',
      '15:9': 'Morning: a heifer, a goat, a ram and two doves are brought out beside him.',
      '15:10': 'Abram lays out the offering in two rows, the birds whole.',
      '15:11': 'Birds of prey come down, and he waves his arms and drives them away.',
      '15:12': 'Sunset. A deep sleep falls on Abram, and darkness closes over everything.',
      '15:13': 'In the dark, a vision: a long line of people bent under burdens in a land not theirs.',
      '15:14': 'The same people walk upright, laden with goods, coming out.',
      '15:15': 'An old man lies at peace.',
      '15:16': 'A family of four walks home again.',
      '15:17': 'In the dark, a smoking furnace and a burning lamp pass slowly between the two rows.',
      '15:18': 'A light before dawn. Abram rises and stands, looking up.',
      '15:19': 'Dawn: towns light up one by one along the horizon, the land of the Kenites and the Kenizzites and the Kadmonites,',
      '15:20': 'of the Hittites, the Perizzites and the Rephaims,',
      '15:21': 'of the Amorites, the Canaanites, the Girgashites and the Jebusites.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'grass', HORIZON - 4, HORIZON, { seed: 101 });
      const far = k.layer(1100, 22); D.paintHills(far, true, { phase: 0.4, ripple: 0.03 });
      const tent = k.layer(34, 22);
      for (let y = 0; y < 22; y++) { const half = 3 + (y / 22) * 14; for (let x = Math.round(17 - half); x <= 17 + half; x++) tent.put(x, y, Math.floor(x / 3) % 2 ? PAL.wood[3] : PAL.wood[4]); }
      for (let y = 14; y < 22; y++) for (let x = 15; x <= 19; x++) tent.put(x, y, 0x140c0c);
      const oak = D.paintTree(k, 'olive', 241, 1.1, [0x9aa86a, 0x768a52, 0x566c40, 0x3a4c30]);
      // the whole host of stars: a few at first, then past counting (15:5), with a band of the Milky Way
      const all = [];
      for (let i = 0; i < 1400; i++) {
        const x = h2(i, 1) * 640, band = h2(i, 4) < 0.45, y = band ? 30 + x * 0.18 + (h2(i, 2) - 0.5) * 50 : h2(i, 2) * 200;
        all.push({ x: Math.floor(x), y: Math.floor(y), b: 0.12 + Math.pow(h2(i, 3), 2.5) * 0.88 });
      }
      const towns = [0, 1, 2].map((i) => { const L = k.layer(18, 8); for (let x = 0; x < 18; x++) for (let y = 0; y < 8; y++) if (!(y < 3 && x % 5 > 2)) L.put(x, y, x === 17 ? PAL.terra[3] : PAL.sand[1]); return L; });
      return { ground, far, tent, oak, stars: all, towns, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, n === 12 ? 4 : 3);
      f.camera(s.track('cam', CAM(n), 5));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      if (night < 0.4) D.drawSun(f, sx, sy);
      // stars: a few, then the countless host (15:5-8), hidden in the great darkness (15:12-17)
      const host = s.track('host', n >= 5 && n <= 8 ? 1 : 0, 3), seen = Math.round(220 + host * 1180);
      D.drawStars(f, t, A.stars.slice(0, seen), night * (n >= 12 && n <= 17 ? 0.15 : 1) * (1 + host * 0.4));

      f.layer(A.far, 0.25, { x: -40, y: HORIZON - 18 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });
      f.layer(A.oak, 1, { x: TENT - 70 - A.oak.w / 2, y: FEET - A.oak.h + 2 });
      f.layer(A.tent, 1, { x: TENT, y: FEET - 21 });
      const P = f.at(1);
      // the lamp in the tent at night
      if (n >= 2 && n <= 4) { for (let y = FEET - 7; y < FEET + 1; y++) for (let x = TENT + 15; x <= TENT + 19; x++) P.glow(x, y, [1, 0.62, 0.28], 0.6 + 0.1 * Math.sin(t * 5)); f.light(TENT + 17, FEET - 4, 30, 0.5, 1); }

      // the animals brought (15:9), then the two rows of the offering (15:10 on), draped and still
      if (n === 9) [['ox', 0], ['sheep', 18], ['sheep', 34]].forEach(([kind, dx]) => D.creature(P, kind, ROWS + 20 + dx, FEET + 4, { dir: -1 }));
      if (n === 9) for (let i = 0; i < 2; i++) D.bird(P, ROWS + 74 + i * 6, FEET - 2, { perched: true, color: PAL.cream });
      const laid = s.p('15:10', 3);
      if (laid > 0) {
        const L = f.at(1, { reveal: laid });
        for (let i = 0; i < 3; i++) for (const row of [0, 1]) L.ellipse(ROWS + 26 + i * 30, FEET - 1 + row * 10, 7, 3, (x, y) => ((x + y) % 4 ? 0x5a3a34 : 0x4a2e2a));
        L.put(ROWS + 120, FEET - 2, PAL.cream); L.put(ROWS + 121, FEET - 2, PAL.cream); L.put(ROWS + 120, FEET + 8, PAL.cream); L.put(ROWS + 121, FEET + 8, PAL.cream);
      }
      // birds of prey coming down (15:11)
      if (n === 11) for (let i = 0; i < 4; i++) {
        const a = t * 1.2 + i * 1.6, up = (Math.floor(s.vt / 1.2) % 2) * 30;
        D.bird(P, Math.round(ROWS + 60 + Math.cos(a) * 50), Math.round(FEET - 40 - up - Math.abs(Math.sin(a)) * 30), { frame: t * 8 + i, color: 0x2a2020 });
      }
      // the smoking furnace and the burning lamp passing between the rows (15:17)
      if (n === 17) {
        const k = clamp(s.vt / 7, 0, 1), fx = Math.round(lerp(ROWS - 10, ROWS + 140, k)), lx = fx - 22;
        P.ellipse(fx, FEET + 2, 5, 4, 0x2a2420); for (let i = 0; i < 8; i++) P.glow(fx + Math.sin(i * 2 + t * 8) * 2, FEET - 3 - h2(i, Math.floor(t * 10)) * 6, [1, 0.5, 0.15], 1);
        P.glow(lx, FEET - 1, [1, 0.85, 0.5], 1); P.glow(lx, FEET - 2, [1, 0.95, 0.7], 1); P.glow(lx, FEET - 3, [1, 0.7, 0.3], 0.8);
        f.light(fx, FEET - 6, 50, 0.9, 1); f.light(lx, FEET - 3, 30, 0.7, 1);
        A.furnace = fx;
      } else A.furnace = null;
      // the towns of the peoples along the horizon at dawn (15:19-21)
      const lit = n >= 19 ? (n - 18) * 3 + Math.min(3, Math.floor(s.vt / 1.4)) : 0;
      for (let i = 0; i < Math.min(lit, 10); i++) {
        const x = 300 + i * 52, L = A.towns[i % 3];
        f.layer(L, 0.6, { x, y: HORIZON - 8 });
        f.at(0.6).glow(x + 8, HORIZON - 3, [1, 0.75, 0.4], 0.9);
      }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET });
      // the visions in the great darkness (15:13-16): figures half-seen in the dark sky, held still
      const vis = s.track('vision', n >= 13 && n <= 16 ? 1 : 0, 2);
      if (vis > 0.01) {
        const V = f.at(0.04, { sky: true, reveal: vis * 0.55 });
        const looks = ['son', 'daughter', 'son2', 'daughter2', 'nahor', 'milcah', 'lot', 'sarai', 'haran'];
        if (n === 13) looks.forEach((who, i) => D.person(V, 70 + i * 40, 160, { figure: 'vision', who, dir: 1, pose: 'work', frame: i, hold: 'sack' }));
        if (n === 14) looks.forEach((who, i) => D.person(V, 90 + i * 38, 130 + i * 3, { figure: 'vision', who, dir: 1, pose: 'walk', frame: i, hold: 'sack', hand: [4, -13] }));
        if (n === 15) D.person(V, 220, 160, { figure: 'vision', who: 'abram', pose: 'lie', dir: 1, old: true, blink: true });
        if (n === 16) ['abram', 'son', 'daughter', 'son2'].forEach((who, i) => D.person(V, 180 + i * 18, 160, { figure: 'vision', who, dir: 1, pose: 'walk', frame: i * 2 }));
      }
      // a faint glow on the sleeper while the visions come (15:12-17)
      if (n >= 13 && n <= 17) f.light(ROWS - 30, FEET - 4, 26, 0.35, 1);
      // the presence
      const voice = s.track('voice', [1, 4, 5, 6, 7, 8, 18].includes(n) ? 1 : n === 6 ? 1.2 : 0, 2);
      if (voice > 0.01) f.light((A.mem.abram ?? TENT) + 14, FEET - 30, 70, voice * 0.6, 1);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // smoke from the furnace
      if (A.furnace !== null) D.particles(t, 0.08, 3, (i, age, k) => f.puff(f.sx(A.furnace, 1) + Math.sin(age * 2 + i) * 2, FEET - 8 - age * 14, 2 + k * 5, 0.4 * (1 - k), 0x3a3430));
    },
  });
})(globalThis.Diorama);
