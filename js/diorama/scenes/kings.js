// Genesis 14. A war, told by banners: four kings' colours against five in the vale of Siddim by the
// salt sea, white salt and black tar pits under a hard glare. The five rebel and are beaten; Lot is led
// away from Sodom. At Mamre a runner reaches Abram, who arms his household at dusk; by night two lines of
// torches close on the enemy's fires and scatter them. At dawn Lot is brought back, and in the gold of
// morning in the king's dale Melchizedek, king of Salem, brings out bread and wine and blesses Abram.
// Its own: wide and military. White salt pans and black tar in front of a hard blue sea and red cliffs,
// armies drawn up in ranks from front to back under their banners; a raid lit only by fire; and Salem,
// a small city stacked up its hill above a terraced valley.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, rgb } = D;
  const WORLD_W = 2320;
  const HORIZON = 168;
  const FEET = 240;
  const SODOM = 700, MAMRE = 1150, CAMP = 1640, DALE = 2040;
  const PITS = [[216, 24, 15], [346, 19, 7], [452, 26, 19], [84, 18, 5], [286, 11, 24]];

  const SKIES = {
    glare: { cols: [0x9ab0c8, 0xc8d0d4, 0xe8e8e0, 0xf4f2ea, 0xfaf8f2], amb: [1.12, 1.1, 1.04] },
    march: { cols: [0x8a7a6a, 0xb09a80, 0xd8b890, 0xe8c89c, 0xf0d4a8], amb: [1, 0.9, 0.76] },
    battle: { cols: [0x6a6a78, 0x8e8a8c, 0xb4aa9c, 0xccbea8, 0xdccab0], amb: [0.92, 0.88, 0.84] },
    grey: { cols: [0x5a6070, 0x787c88, 0x9a9a9c, 0xb4b0a8, 0xc4beb2], amb: [0.84, 0.84, 0.86] },
    evening: { cols: [0x343c6c, 0x6a5a80, 0xc88a7a, 0xf0b07a, 0xfcd49a], amb: [0.9, 0.78, 0.7] },
    dusk: { cols: [0x22264a, 0x4a3a62, 0x9a4e58, 0xd8704c, 0xf0a060], amb: [0.8, 0.64, 0.58] },
    night: { cols: [0x070a1a, 0x0e1430, 0x18224a, 0x24305a, 0x323e68], amb: [0.36, 0.38, 0.56] },
    dawn: { cols: [0x4a5a8c, 0x8a88aa, 0xd8a89a, 0xf6c890, 0xfff0c8], amb: [0.94, 0.86, 0.8] },
    morning: { cols: [0x6a8ac0, 0xa8b0c4, 0xf0d4b0, 0xfce4b8, 0xfff4dc], amb: [1.04, 0.96, 0.84] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n <= 4 ? 'glare' : n <= 7 ? 'march' : n <= 10 ? 'battle' : n <= 12 ? 'grey' : n === 13 ? 'evening' : n === 14 ? 'dusk' : n === 15 ? 'night' : n === 16 ? 'dawn' : 'morning');
  const SUN = { glare: [240, 30], march: [300, 70], battle: [260, 80], grey: [260, 100], evening: [430, 170], dusk: [440, 190], night: [300, 320], dawn: [60, 186], morning: [140, 110] };
  const CAM = (n) => (n <= 4 ? 80 : n <= 7 ? 160 : n <= 11 ? 120 : n === 12 ? 480 : n <= 14 ? MAMRE - 220 : n === 15 ? CAMP - 240 : n === 16 ? CAMP - 120 : DALE - 260);

  // the banners: the four kings (from the east) and the five of the plain
  const FOUR = [0x7a2a2a, 0x2a3a7a, 0x3a5a2a, 0x5a2a6a], FIVE = [0xd8a040, 0xe8e0c8, 0xc8603a, 0x6aa0c0, 0xa0a050];

  const START = { abram: MAMRE + 20, lot: SODOM + 20, captor: SODOM + 40, runner: MAMRE + 200, sarai: MAMRE - 10, melchizedek: DALE + 60, sodomking: DALE - 40, m1: MAMRE - 40, m2: MAMRE - 56, m3: MAMRE - 72, m4: MAMRE + 40, m5: MAMRE + 56, m6: MAMRE + 72 };
  const MEN = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'], MEN_LOOK = { m1: 'son', m2: 'son2', m3: 'jabal', m4: 'tubalcain', m5: 'nahor', m6: 'lot' };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    if (n === 12) { at.lot = { x: SODOM - 80, dir: -1, look: 'down' }; at.captor = { person: 'tubalcain', x: SODOM - 60, dir: -1, hold: 'staff', hand: [3, -13] }; }
    if (n === 13) { at.abram = { x: MAMRE + 20, dir: 1, look: 'ahead' }; at.sarai = { x: MAMRE - 6, dir: 1 }; at.runner = { person: 'son', x: v < 2.5 ? MAMRE + 160 : MAMRE + 50, dir: -1, hand: v > 2.5 ? [7, -18] : null }; }
    if (n === 14) {
      at.abram = { x: MAMRE + 20, dir: 1, pose: 'raise' };
      MEN.forEach((k, i) => { at[k] = { person: MEN_LOOK[k], x: MAMRE + 50 + i * 16, dir: -1, hold: 'staff', hand: [3, -13] }; });
    }
    if (n === 15) {
      // two lines closing on the camp by night, torches high
      MEN.forEach((k, i) => { const left = i < 3; at[k] = { person: MEN_LOOK[k], x: left ? CAMP - 150 + clamp(v / 4, 0, 1) * 90 + i * 14 : CAMP + 150 - clamp(v / 4, 0, 1) * 90 - (i - 3) * 14, dir: left ? 1 : -1, pose: 'raise' }; });
      at.abram = { x: CAMP - 160 + clamp(v / 4, 0, 1) * 90, dir: 1, pose: 'raise' };
    }
    if (n === 16) {
      at.abram = { x: CAMP - 40, dir: 1, hand: [6, -16] }; at.lot = { x: CAMP - 24, dir: -1, smile: true };
      MEN.forEach((k, i) => { at[k] = { person: MEN_LOOK[k], x: CAMP - 100 - i * 16, dir: 1, hold: i % 2 ? 'sack' : 'staff', hand: [3, -13] }; });
    }
    if (n >= 17) {
      at.abram = { x: DALE + 20, dir: n === 21 || n >= 22 ? -1 : 1, pose: n === 22 || n === 23 ? 'raise' : n === 19 ? 'kneel' : 'stand', look: n === 22 ? 'up' : 'ahead', hold: n === 20 ? 'sack' : null, hand: n === 20 ? [7, -14] : null };
      at.lot = { x: DALE - 6, dir: 1 };
      at.sodomking = { x: DALE - 40, dir: 1, hand: n === 21 ? [7, -16] : null, look: n === 23 ? 'down' : 'ahead' };
      if (n >= 18) at.melchizedek = { x: DALE + 52, dir: -1, pose: n === 19 ? 'raise' : 'stand', hold: n === 18 ? 'sack' : null, hand: [5, -14], old: true };
      if (n === 24) MEN.slice(0, 4).forEach((k, i) => { at[k] = { person: MEN_LOOK[k], x: DALE + 100 + i * 16, dir: i % 2 ? 1 : -1, pose: 'sit' }; });
    }
    return at;
  }

  // a company of soldiers under a banner, in a rank, at x facing dir; fallen soldiers are not drawn
  function company(f, P, x, dir, banner, count, t, opts) {
    opts = opts || {};
    const looks = ['son', 'son2', 'tubalcain', 'jabal', 'nahor', 'haran'];
    const feet = FEET + (opts.rank || 0) * 7 - 12; // ranks from back to front
    for (let i = 0; i < count; i++) {
      const sx = Math.round(x - dir * i * 11), walk = opts.walking;
      D.person(P, sx, feet + (i % 2) * 3, { who: looks[(i + banner) % looks.length], figure: 'crowd', dir, pose: walk ? 'walk' : opts.pose || 'stand', frame: t * 4 + i, hold: 'staff', hand: walk ? null : [3, -13] });
    }
    // the banner: a pole and a cloth waving
    const bx = Math.round(x + dir * 6), wave = (j) => Math.round(Math.sin(t * 4 + j * 0.8) * 1.2);
    for (let y = feet - 50; y < feet - 2; y++) P.put(bx, y, PAL.wood[3]);
    const cloth = rgb(opts.color);
    for (let j = 0; j < 15; j++) for (let y = 0; y < 10 - j * 0.35; y++) { const fold = 1 + Math.sin(t * 4 + j * 0.8) * 0.16; P.put(bx - dir * (j + 1), feet - 49 + y + wave(j), cloth.map((v) => v * fold)); }
    P.put(bx, feet - 51, PAL.honey[1]); P.put(bx, feet - 52, PAL.honey[0]);
  }

  const bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
  const land = (x) => HORIZON + 22 * clamp((x - 480) / 160, 0, 1) - 14 * bump(x, 980, 130) - 24 * bump(x, 1420, 90) - 26 * bump(x, 1860, 90) + (x > 560 ? Math.sin(x / 19) * 1.3 : 0);
  const SALT = [0xc8d4d0, 0xe4e4dc, 0xf4f0e6, 0xe8dfd0, 0xd4c6b4], MARL = [0xe8d4b0, 0xd4b88c, 0xbc9a6e, 0xa07e58], OAKS = [0xc0cc98, 0x9cb06c, 0x7c9650, 0x5e7c40, 0x466236], DAN = [0xa8b494, 0x849870, 0x647c54, 0x4a6242], VINE = [0xdcd4a0, 0xbcc07c, 0x98a85c, 0x748c48, 0x56703a];
  function country(x, y) {
    const e = x + (bayer(x, y) - 0.5) * 40 + (vnoise(x / 30, y / 11, 8) - 0.5) * 100;
    return e < 540 ? SALT : e < 860 ? MARL : e < 1420 ? OAKS : e < 1860 ? DAN : VINE;
  }
  function paintSodom(L) {
    D.paintTown(L, { rise: () => 34, rows: 3, seed: 91, cols: [0xf0d0a4, 0xd4a87c, 0xac7c58, 0x785040], haze: 0.15 });
    for (let x = 0; x < L.w; x++) { const tower = Math.abs((x % 64) - 32) < 9, top = L.h - (tower ? 38 : 25); for (let y = top + (x % 6 < 3 ? 0 : 3); y < L.h; y++) L.put(x, y, y < top + 4 ? 0xf4dcb4 : y % 4 === 3 || (x + (Math.floor(y / 4) % 2) * 4) % 9 === 8 ? 0xa87a58 : tower && x % 64 > 34 ? 0xb08460 : 0xcca27a); }
    for (let y = 0; y < 22; y++) for (let d = -9; d <= 9; d++) if (y < 14 || Math.hypot(d, y - 14) < 9) L.put(96 + d, L.h - 1 - y, 0x22161a);
  }
  D.scene({
    id: 'kings',
    textArea: 'top',
    verses: {
      '14:1': 'Glaring noon by the salt sea. From the east come four kings under four banners, their armies behind them.',
      '14:2': 'From the cities of the plain come five kings under five banners to meet them.',
      '14:3': 'They gather in the vale of Siddim, white with salt beside the sea.',
      '14:4': 'The five kings’ men raise their spears and pull down the banner of the king of Elam: they will serve him no more.',
      '14:5': 'Dust. The four kings’ armies march under their banners, and smoke rises from towns they burn along the horizon.',
      '14:6': 'More smoke, further off, toward the mountains of the south.',
      '14:7': 'They turn back, and towns burn behind them.',
      '14:8': 'The five kings go out to meet them in the vale.',
      '14:9': 'Four banners face five across the salt.',
      '14:10': 'The five break and run; two of their kings fall into the black tar pits, and the rest flee for the hills.',
      '14:11': 'Grey afternoon. The victors carry off the goods of Sodom and Gomorrah.',
      '14:12': 'At Sodom’s gate, Lot is led away by a soldier with a spear.',
      '14:13': 'Evening at the oaks of Mamre. A runner comes to Abram, pointing back the way he came.',
      '14:14': 'Dusk. Abram raises his arm, and the men of his house take up spears.',
      '14:15': 'Night. Two lines of torches close on the enemy’s campfires from both sides, and the camp scatters.',
      '14:16': 'Dawn. Lot stands free beside Abram; the men carry back the goods.',
      '14:17': 'Morning in the king’s dale: the king of Sodom comes out to meet Abram.',
      '14:18': 'Melchizedek, king of Salem, in white, comes with bread and wine.',
      '14:19': 'Abram kneels, and Melchizedek lifts his hands over him in blessing.',
      '14:20': 'Abram gives him a tenth of all.',
      '14:21': 'The king of Sodom holds out his hand: keep the goods, give me the people.',
      '14:22': 'Abram lifts his hand toward heaven.',
      '14:23': 'He refuses everything, down to a thread; the king of Sodom lowers his eyes.',
      '14:24': 'The young men sit and eat their share.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 130);
      D.paintLand(ground, {
        top: 140, line: land, seed: 91, cols: country,
        marks: [['crack', 3.2, [0, 0, 0xb0a8a0], (x) => x < 560], ['stone', 2, [0xffffff, 0xf0ece4, 0xb4b0b0], (x, y) => x < 560 && y > 196], ['grass', 8, [0xb8c878, 0x88a054, 0x4a683a], (x) => x > 860], ['stone', 1.4, [0xece0cc, 0xb0a08c, 0x706458], (x) => x > 620]],
        over: (x, y, p) => {
          const shore = 186 + Math.sin(x / 47) * 4 + Math.sin(x / 17) * 2 - Math.max(0, x - 420) * 0.14;
          if (x < 560 && y < shore) return y > shore - 2 ? 0xffffff : (x * 3 + y * 17) % 41 < 5 ? 0xd4ecec : y < 174 ? 0x78b4c0 : 0x5498ac; // the salt sea
          if (x > 1900 && (y - Math.round(land(x))) % 12 === 7 && p < 0.55) return 0xa89c84; // terraces below Salem
          return null;
        },
      });
      const cliffs = k.layer(1100, 90); D.paintRange(cliffs, { ridge: (x) => 22 + D.ridge(92, 18, 26, 70, 0.5)(x) * 0.8 - clamp((x - 230) / 260, 0, 1) * -26, cols: [0xe0b8a0, 0xc4947c, 0xa47464, 0x845c58], foot: 0xdcc0ac, strata: 8, grain: 11, seed: 92 });
      const hills = k.layer(1500, 80); D.paintRange(hills, { ridge: (x) => D.ridge(93, 60, 50, 64, 0.6)(x) + (x < 330 ? (330 - x) * 0.6 : 0), cols: [0xa8b8ac, 0x8ca094, 0x74887c, 0x5c7068], foot: 0xb4c0ac, grain: 22, seed: 93 });
      const pillars = [[14, 34], [10, 22], [18, 28]].map(([w, h], i) => { const L = k.layer(w, h); for (let y = 0; y < h; y++) { const half = (w / 2 - 1) * (0.5 + 0.5 * (y / h)) * (0.75 + vnoise(y / 4, i, 5) * 0.5); for (let d = -half; d <= half; d++) L.put(w / 2 + d, y, d < -half * 0.2 ? 0xffffff : d < half * 0.5 ? 0xe4e0dc : 0xb0b4bc); } return L; });
      const sodom = k.layer(192, 84); paintSodom(sodom);
      const salem = k.layer(250, 120); D.paintTown(salem, { rise: (x) => 74 * Math.sin(clamp(x / 250, 0, 1) * Math.PI) + 4, rows: 6, seed: 94, cols: [0xfcf0d8, 0xe4d0ac, 0xbca484, 0x887464], haze: 0.25 });
      const oaks = [D.paintPlant(k, 'oak', 231, 1.15), D.paintPlant(k, 'oak', 232, 0.9)];
      const tent = D.paintTent(k, { w: 76, h: 38, poles: 3, cols: [0x8c6c5c, 0x60483f, 0x3e2e2c], stripe: 0xb88c60 });
      const enemy = FOUR.map((c, i) => D.paintTent(k, { w: 44 + (i % 2) * 10, h: 30, poles: 2 + (i % 2), cols: [0xb8a08c, 0x847064, 0x54443e], stripe: c, open: [0.3, 0.7] }));
      const cypress = [0, 1].map((i) => D.paintPlant(k, 'cypress', 233 + i, 0.8 + i * 0.3));
      const dustcloud = k.layer(700, 60); D.paintCloud(dustcloud, 'cirrus', 95, [0xf4e4c8, 0xd8c0a0], 0.8);
      return { ground, cliffs, hills, pillars, sodom, salem, oaks, tent, enemy, cypress, dustcloud, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), 4));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      f.wash = 0.7;
      if (sky === 'night') D.overcast(f); else D.shine(f, sx, sy, { veil: s.track('veil', n >= 5 && n <= 12 ? 0.7 : 0, 2), r: n <= 4 ? 12 : 8, halo: n <= 4 ? 80 : 46 });
      const pall = s.track('pall', n >= 5 && n <= 12 ? 1 : 0, 3);
      if (pall > 0.01) D.drift(f, t, A.dustcloud, 0.1, 6, { y: 84, reveal: pall });
      D.drawStars(f, t, A.stars || (A.stars = D.makeStars(200, 560, 150)), night);

      f.layer(A.cliffs, 0.3, { y: 106 });
      f.layer(A.hills, 0.6, { y: 126 });
      f.layer(A.ground, 1, { y: 140 });
      const P = f.at(1);
      for (const [x, i, y] of [[40, 0, 198], [286, 1, 194], [392, 2, 200], [520, 0, 204], [150, 2, 192]]) D.place(f, A.pillars[i], x, y);
      // tar pits in the vale: black and glossy, with a crust round them
      for (const [x, r, dy] of PITS) { const y = FEET + dy; P.ellipse(x, y, r + 3, 6.5, (px, py) => (bayer(px, py) < 0.6 ? 0x6a5c54 : 0xa8988c)); P.ellipse(x, y, r, 5, (px, py) => (py < y - 3 ? 0x54505c : 0x141016)); const b = (t * 0.5 + x) % 3; if (b < 1) P.ellipse(x + Math.sin(x) * r * 0.5, y, 1 + b * 2, 1 + b, 0x3a3640); }
      D.place(f, A.sodom, SODOM + 30, 214);
      D.place(f, A.salem, 2130, 198);
      for (const [x, i, y] of [[1966, 1, 206], [1984, 0, 212], [2262, 1, 208], [2284, 0, 202]]) D.place(f, A.cypress[i], x, y);
      D.place(f, A.oaks[0], MAMRE - 84, 224);
      D.place(f, A.oaks[1], MAMRE + 180, 218);
      D.place(f, A.tent, MAMRE - 14, 226);
      if (n >= 14) A.enemy.forEach((T, i) => D.place(f, T, CAMP - 84 + i * 62, [214, 206, 212, 220][i]));
      // the armies and their banners
      if (n >= 5 && n <= 7) { const mx = s.track('march', 60 + (n - 5) * 90 + s.vt * 6, 1); FOUR.forEach((c, i) => company(f, P, Math.round(mx + 150 - i * 38), 1, i, 4, t, { color: c, walking: true, rank: i })); }
      if (n <= 4 || (n >= 8 && n <= 10)) {
        const fourX = s.track('fourX', n === 1 ? 140 : 200, 4), fiveX = s.track('fiveX', n === 1 ? 640 : n === 10 ? 760 : 470, n === 10 ? 3 : 4);
        if (n !== 2) FOUR.forEach((c, i) => company(f, P, Math.round(fourX - i * 22), 1, i, 5, t, { color: c, rank: i, walking: n === 1 || n === 8 }));
        if (n >= 2) FIVE.forEach((c, i) => { if (n === 10 && i < 2 && s.vt > 1.5) return; company(f, P, Math.round(fiveX - 60 + i * 24), n === 10 ? 1 : -1, i + 2, n === 10 ? 2 : 4, t, { color: c, rank: i * 0.8, walking: n === 2 || n === 8 || n === 10, pose: n === 4 ? 'raise' : null }); });
        // the banner of the king of Elam, pulled down (14:4)
        if (n === 4) { const fall = clamp(s.vt / 2, 0, 1); for (let j = 0; j < 30; j++) for (let w = 0; w < (j > 20 ? 8 : 1); w++) P.put(Math.round(330 + Math.sin(fall * 1.5) * j + w), Math.round(FEET + 8 - Math.cos(fall * 1.5) * j), j > 20 ? FOUR[0] : PAL.wood[3]); }
        // two kings sinking into the tar (14:10)
        if (n === 10) PITS.slice(0, 2).forEach(([x], i) => {
          const sink = clamp((s.vt - 0.5 - i * 0.6) / 2, 0, 1);
          if (sink < 1) D.person(f.at(1, { reveal: 1 - sink }), x, FEET + 10 + Math.round(sink * 12), { who: i ? 'sodomking' : 'lamech', dir: 1, pose: 'raise', frame: 0 });
        });
      }
      // the march: smoke of burning towns along the horizon (14:5-7)
      A.burning = n >= 5 && n <= 7 ? n - 4 : 0;
      // the plunder (14:11): soldiers carrying goods away west
      if (n === 11) for (let i = 0; i < 6; i++) { const x = Math.round(560 - ((s.vt * 18 + i * 30) % 260)); D.person(P, x, FEET + (i % 2) * 3, { who: ['son', 'son2', 'tubalcain'][i % 3], dir: -1, pose: 'walk', frame: t * 4 + i, hold: 'sack', hand: [4, -13] }); }
      // the enemy camp at night (14:15): fires, and men fleeing
      if (n === 15 || n === 16) {
        for (const x of [CAMP - 30, CAMP + 10, CAMP + 50]) { D.fire(P, t + x, x, FEET - 4, 5, n === 15 ? 15 : 4, 1); f.light(x, FEET - 8, n === 15 ? 76 : 30, n === 15 ? 0.7 : 0.3, 1); }
        if (n === 15 && s.vt > 3) for (let i = 0; i < 4; i++) D.person(P, Math.round(CAMP + 60 + (s.vt - 3) * 30 + i * 12), FEET + 2, { who: ['son2', 'tubalcain', 'jabal', 'haran'][i], dir: 1, pose: 'walk', frame: t * 6 + i });
      }

      // the people
      const at = D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET + 2, spread: n === 15 ? 22 : 10, walk: () => (n === 15 ? { min: 0.3 } : {}) });
      // torches held high in the night raid (14:15)
      A.torches = [];
      if (n === 15) for (const k of [...MEN, 'abram']) if (at[k]) { const tx = at[k].x + (at[k].x < CAMP ? 4 : -4); const ty = at[k].y - 31; A.torches.push([tx, ty]); P.rect(tx, ty, 1, 6, PAL.wood[2]); D.fire(P, t + tx, tx, ty, 2, 7, 1); f.light(tx, ty, 44, 0.6, 1); }
      // bread and wine (14:18) on a stone between them
      if (n >= 18 && n <= 20) { P.rect(DALE + 29, FEET - 5, 17, 7, PAL.stone[2]); P.rect(DALE + 28, FEET - 7, 19, 3, PAL.stone[0]); P.ellipse(DALE + 33, FEET - 9, 4, 2, PAL.honey[2]); P.rect(DALE + 40, FEET - 14, 4, 7, 0x8a3a4a); P.rect(DALE + 41, FEET - 16, 2, 2, 0xa85a5a); }
      // the blessing, as light over Abram (14:19-20), and Abram's hand to heaven (14:22)
      const voice = s.track('voice', n === 19 || n === 20 || n === 22 ? 1 : 0, 2);
      if (voice > 0.01) f.light(DALE + 30, FEET - 30, 70, voice * 0.6, 1);
    },

    post(f, s, A) {
      const t = s.now, n = n_(s.cur);
      // towns burning on the horizon (14:5-7)
      for (let k = 0; k < A.burning; k++) {
        const x = f.sx([180, 420, 300][k], 0.3);
        D.particles(t, 0.15, 6, (i, age, kk) => f.puff(x + age * 5 + Math.sin(age + i) * 2, 136 - age * 10, 2 + kk * 8, 0.35 * (1 - kk), 0x3a3034));
        for (let i = 0; i < 5; i++) f.add(x + (h2(i, k) - 0.5) * 10, 138, 0.6, 0.26, 0.08);
      }
      // dust of the march and the battle
      const dust = s.track('dust', (n >= 5 && n <= 10) ? 1 : 0, 2);
      D.haze(f, t, 176, 262, 0xe0c8a0, dust * 0.75, 0.3);
      for (let i = 0; i < 40 && dust > 0.01; i++) f.blend(((h2(i, 1) * 560 + t * (30 + h2(i, 2) * 30)) % 560) - 40, 170 + h2(i, 3) * 90, PAL.sand[1], 0.4 * dust);
      // sparks from the torches
      for (const [tx, ty] of A.torches || []) D.particles(t + tx, 0.2, 1, (i, age, k) => f.add(f.sx(tx, 1) + Math.sin(age * 5 + i) * 2, ty - 4 - age * 14, 0.6 * (1 - k), 0.35 * (1 - k), 0.1 * (1 - k)));
    },
  });
})(globalThis.Diorama);
