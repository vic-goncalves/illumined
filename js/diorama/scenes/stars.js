// Genesis 15. Almost all sky: a low horizon, Abram's tent at Mamre, and above it the night. The word
// comes in a vision; Abram is led out to count the stars, and they fill the sky past counting. By day
// he lays out the offering in two rows and drives off the birds of prey. At sunset a deep sleep and a
// great darkness, and in it faint visions: his descendants bent under burdens, then going out laden,
// himself old and at peace, and the return. In the dark a smoking furnace and a burning lamp pass
// between the pieces; and at dawn the towns of the land light up along the horizon, one people after
// another.
// Its own: the sky is the subject. The earth is only a dark hill along the bottom of the frame with a man
// on its crest; everything else is the river of stars, then nothing at all, then fire.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 900;
  const HORIZON = 224;
  const crest = (x) => 250 - 26 * Math.exp(-(((x - 340) / 190) ** 2)) + Math.sin(x / 29) * 1.5; // the hill's outline
  const FEET = 240;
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

  // the towns of the peoples along the horizon at dawn (15:19-21), one after another
  const skyline = D.ridge(102, 30, 24, 90, 0.4);
  function townsOnTheHorizon(f, s, A, n) {
    const lit = n >= 19 ? (n - 18) * 3 + Math.min(3, Math.floor(s.vt / 1.4)) : 0, T = f.at(0.25);
    for (let i = 0; i < Math.min(lit, 10); i++) {
      const x = 44 + i * 46, y = Math.round(206 + skyline(x + 60)) - 13;
      f.layer(A.towns[i % 3], 0.25, { x, y });
      for (let j = 0; j < 4; j++) T.glow(x + 5 + j * 8, y + 8 + (j % 2) * 3, [1, 0.75, 0.4], 1);
    }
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
      const ground = k.layer(WORLD_W, 60);
      D.paintLand(ground, { top: 210, line: (x) => crest(x) - 6, seed: 101, cols: [0xb0b880, 0x909c60, 0x707e48, 0x566438], marks: [['grass', 26, [0xb8c078, 0x7c8c4c, 0x465434]], ['stone', 2, [0xd8d0bc, 0xa09888, 0x68625c]]] });
      const far = k.layer(700, 40); D.paintRange(far, { ridge: skyline, cols: [0x8c98b4, 0x7484a4, 0x607094, 0x4c5c80], foot: 0x8898b0, grain: 26, seed: 102 });
      const tent = D.paintTent(k, { w: 78, h: 38, poles: 3, cols: [0x9c7a66, 0x6c5246, 0x443430], stripe: 0xc09468, open: [0.34, 0.7] });
      const oak = D.paintPlant(k, 'oak', 241, 1.05);
      // the Milky Way: a long cloud of light across the whole sky, knotted and split by dark lanes
      const milky = [];
      for (let y = 0; y < 216; y++) for (let x = 0; x < 480; x++) {
        const along = x * 0.94 - y * 0.34, across = (y - 176 + x * 0.36 + Math.sin(x / 70) * 8) / 34, body = Math.exp(-across * across);
        const v = body * (0.35 + vnoise(along / 46, across * 3, 7) * 0.8) - 0.42 * Math.exp(-(((across - 0.12 - vnoise(along / 30, 1, 8) * 0.4) / 0.22) ** 2)) * vnoise(along / 22, across * 4, 9) * 1.5;
        if (v * 0.95 > 0.12 + bayer(x, y) * 0.8) milky.push([x, y, vnoise(along / 34, across, 11) > 0.56 ? [0.86, 0.72, 0.82] : [0.66, 0.76, 0.96], Math.min(0.42, v * 0.4)]);
      }
      // the whole host of stars: a few at first, then past counting (15:5), with a band of the Milky Way
      const all = [];
      for (let i = 0; i < 1400; i++) {
        const x = h2(i, 1) * 640, band = h2(i, 4) < 0.45, y = band ? 30 + x * 0.18 + (h2(i, 2) - 0.5) * 50 : h2(i, 2) * 200;
        all.push({ x: Math.floor(x), y: Math.floor(y), b: 0.12 + Math.pow(h2(i, 3), 2.5) * 0.88 });
      }
      const towns = [0, 1, 2].map((i) => { const L = k.layer(40, 16); for (let b = 0; b < 12; b++) { const x = 2 + b * 3 - (b % 2), h = 5 + h2(b, i) * 5 * Math.sin((b / 11) * Math.PI) + 2; for (let y = 0; y < h; y++) for (let d = 0; d < 5; d++) L.put(x + d, 15 - y, y > h - 1 ? 0xecd0b0 : d > 2 ? 0x8c6c68 : y === 3 && d === 1 ? 0x50404c : 0xc09c84); } return L; });
      return { ground, far, tent, oak, milky, stars: all, towns, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, n === 12 ? 4 : 3);
      f.camera(s.track('cam', CAM(n), 5));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      f.wash = 0.7;
      if (night < 0.4) D.shine(f, sx, sy, { r: n === 12 ? 13 : 8 }); else D.overcast(f);
      // stars: a few, then the countless host (15:5-8), hidden in the great darkness (15:12-17)
      const host = s.track('host', n >= 5 && n <= 8 ? 1 : 0, 3), seen = Math.round(220 + host * 1180);
      const glory = night * s.track('glory', n >= 5 && n <= 8 ? 1 : n === 1 ? 0.35 : n < 5 ? 0.25 : 0, 4);
      if (glory > 0.02) for (const [x, y, c, a] of A.milky) f.blendSky(x, y, c, Math.min(0.8, a * glory * 2.6));
      D.drawStars(f, t, A.stars.slice(0, seen), night * (n >= 12 && n <= 17 ? 0.15 : 1) * (1 + host * 0.4));

      townsOnTheHorizon(f, s, A, n);
      f.layer(A.far, 0.25, { x: -40, y: 206 });
      f.layer(A.ground, 1, { y: 210 });
      D.place(f, A.oak, TENT - 110, 250);
      D.place(f, A.tent, TENT - 12, 244);
      const P = f.at(1);
      // the lamp in the tent at night
      if (n >= 2 && n <= 4) { for (let y = 225; y < 243; y++) for (let x = TENT - 24; x <= TENT + 2; x++) if (bayer(x, y) < 1.1 - Math.abs(x - TENT + 11) / 20) P.glow(x, y, [1, 0.62, 0.28], 0.55 + 0.1 * Math.sin(t * 5)); f.light(TENT - 8, 238, 70, 0.6, 1); }

      // the animals brought (15:9), then the two rows of the offering (15:10 on), draped and still
      if (n === 9) [['ox', 0], ['sheep', 18], ['sheep', 34]].forEach(([kind, dx]) => D.creature(P, kind, ROWS + 20 + dx, FEET + 4, { dir: -1 }));
      if (n === 9) for (let i = 0; i < 2; i++) D.bird(P, ROWS + 74 + i * 6, FEET - 2, { perched: true, color: PAL.cream });
      const laid = s.p('15:10', 3);
      if (laid > 0) {
        const L = f.at(1, { reveal: laid });
        for (let i = 0; i < 3; i++) for (const row of [0, 1]) L.ellipse(ROWS + 26 + i * 30, FEET + 1 + row * 14, 9 - i, 3.6, (x, y) => [[0xb0714a, 0x8c5238, 0x663a2c], [0x8a7c74, 0x685a58, 0x483c40], [0xf0e4d0, 0xd4c4b0, 0xa49088]][i][y < FEET + row * 14 ? 0 : y < FEET + 3 + row * 14 ? 1 : 2]);
        L.put(ROWS + 120, FEET - 2, PAL.cream); L.put(ROWS + 121, FEET - 2, PAL.cream); L.put(ROWS + 120, FEET + 12, PAL.cream); L.put(ROWS + 121, FEET + 12, PAL.cream);
      }
      // birds of prey coming down (15:11)
      if (n === 11) for (let i = 0; i < 4; i++) {
        const a = t * 1.2 + i * 1.6, up = (Math.floor(s.vt / 1.2) % 2) * 30;
        D.bird(P, Math.round(ROWS + 60 + Math.cos(a) * 50), Math.round(FEET - 40 - up - Math.abs(Math.sin(a)) * 30), { frame: t * 8 + i, color: 0x2a2020 });
      }
      // the smoking furnace and the burning lamp passing between the rows (15:17)
      if (n === 17) {
        const k = clamp(s.vt / 7, 0, 1), fx = Math.round(lerp(ROWS - 10, ROWS + 140, k)), lx = fx - 22;
        P.poly([[fx - 9, FEET + 9], [fx - 6, FEET - 8], [fx + 6, FEET - 8], [fx + 9, FEET + 9]], (x, y) => (x < fx - 3 ? 0x8a5a48 : x < fx + 4 ? 0x5c3c34 : 0x3a2828));
        P.rect(fx - 7, FEET - 9, 15, 2, 0xa87058); D.fire(P, t, fx, FEET - 9, 6, 20, 1); D.fire(P, t + 4, fx, FEET + 7, 3, 7, 1);
        P.rect(lx, FEET + 2, 2, 8, PAL.wood[1]); D.fire(P, t + 9, lx, FEET + 2, 2, 11, 1);
        f.light(fx, FEET - 10, 120, 1, 1); f.light(lx, FEET - 3, 60, 0.8, 1);
        A.furnace = fx;
      } else A.furnace = null;

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: (x) => crest(x) + 8 });
      // the visions in the great darkness (15:13-16): figures half-seen in the dark sky, held still
      const vis = s.track('vision', n >= 13 && n <= 16 ? 1 : 0, 2);
      if (vis > 0.01) {
        const W = f.at(0.04, { sky: true, reveal: vis * 0.75 }), big = (x) => D.scaled(W, x, 190, 2); // close, and twice life size
        for (let y = 100; y < 206; y++) for (let x = 0; x < 480; x++) if (vnoise(x / 60 + t * 0.1, y / 16, 12) * Math.sin(((y - 100) / 106) * Math.PI) * vis > 0.3 + bayer(x, y) * 0.6) f.blendSky(x, y, n === 13 ? [0.34, 0.2, 0.16] : [0.36, 0.3, 0.2], 0.4);
        const looks = ['son', 'daughter', 'son2', 'daughter2', 'nahor', 'milcah', 'lot', 'sarai', 'haran'];
        if (n === 13) looks.forEach((who, i) => D.person(big(44 + i * 49), 44 + i * 49, 190, { figure: 'vision', who, dir: 1, pose: 'work', frame: i, hold: 'sack' }));
        if (n === 14) looks.forEach((who, i) => D.person(big(44 + i * 49), 44 + i * 49, 186 + i, { figure: 'vision', who, dir: 1, pose: 'walk', frame: i, hold: 'sack', hand: [4, -13] }));
        if (n === 15) D.person(big(230), 230, 180, { figure: 'vision', who: 'abram', pose: 'lie', dir: 1, old: true, blink: true });
        if (n === 16) ['abram', 'son', 'daughter', 'son2'].forEach((who, i) => D.person(big(170 + i * 42), 170 + i * 42, 190, { figure: 'vision', who, dir: 1, pose: 'walk', frame: i * 2 }));
      }
      // a faint glow on the sleeper while the visions come (15:12-17)
      if (n >= 13 && n <= 17) f.light(ROWS - 30, FEET - 8, 34, 0.7, 1);
      // the presence
      const voice = s.track('voice', [1, 4, 5, 6, 7, 8, 18].includes(n) ? 1 : n === 6 ? 1.2 : 0, 2);
      if (voice > 0.01) f.light((A.mem.abram ?? TENT) + 14, FEET - 30, 70, voice * 0.6, 1);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // smoke from the furnace
      if (A.furnace !== null) D.particles(t, 0.08, 3, (i, age, k) => f.puff(f.sx(A.furnace, 1) + Math.sin(age * 2 + i) * 2, FEET - 24 - age * 16, 3 + k * 9, 0.5 * (1 - k), 0x3a3430));
    },
  });
})(globalThis.Diorama);
