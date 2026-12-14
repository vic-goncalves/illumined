// Genesis 14. A war, told by banners: four kings' colours against five in the vale of Siddim by the
// salt sea, white salt and black tar pits under a hard glare. The five rebel and are beaten; Lot is led
// away from Sodom. At Mamre a runner reaches Abram, who arms his household at dusk; by night two lines of
// torches close on the enemy's fires and scatter them. At dawn Lot is brought back, and in the gold of
// morning in the king's dale Melchizedek, king of Salem, brings out bread and wine and blesses Abram.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, smooth } = D;
  const WORLD_W = 2320;
  const HORIZON = 180;
  const FEET = 240;
  const VALE = 300, SODOM = 700, MAMRE = 1150, CAMP = 1640, DALE = 2040;
  const PITS = [[230, 14], [330, 10], [420, 12]];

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
    for (let i = 0; i < count; i++) {
      const sx = Math.round(x - dir * i * 11), walk = opts.walking;
      D.person(P, sx, FEET + (i % 2) * 3, { who: looks[(i + banner) % looks.length], figure: 'crowd', dir, pose: walk ? 'walk' : opts.pose || 'stand', frame: t * 4 + i, hold: 'staff', hand: walk ? null : [3, -13] });
    }
    // the banner: a pole and a cloth waving
    const bx = Math.round(x + dir * 6), wave = (j) => Math.round(Math.sin(t * 4 + j * 0.8) * 1.2);
    for (let y = FEET - 44; y < FEET - 2; y++) P.put(bx, y, PAL.wood[3]);
    for (let j = 0; j < 10; j++) for (let y = 0; y < 6; y++) P.put(bx + dir * (j + 1), FEET - 43 + y + wave(j), opts.color);
  }

  function paintVale(L) {
    // salt flats: white crust, cracked, with the dark salt sea at the left
    for (let x = 0; x < L.w; x++) for (let y = 0; y < L.h; y++) {
      if (x > 440 && (x - 440) / 120 > vnoise(x * 0.05, y * 0.15, 303) * 0.7 + bayer(x, y) * 0.3) continue;
      const sea = x < 120 - y * 0.6;
      const n = vnoise(x * 0.1, y * 0.25, 301) * 0.7 + (bayer(x, y) - 0.5) * 0.08, crack = Math.abs(vnoise(x * 0.07, y * 0.2, 302) - 0.5) < 0.02;
      L.put(x, y, sea ? (y < 3 ? PAL.blue[1] : (x + y * 3) % 9 ? PAL.blue[3] : PAL.blue[2]) : crack ? PAL.stone[3] : n > 0.6 ? PAL.cream : n > 0.35 ? PAL.stone[0] : PAL.stone[1]);
    }
  }
  function paintWalls(L, seed) {
    for (let x = 0; x < L.w; x++) for (let y = 0; y < L.h; y++) {
      if (y < 3 && x % 6 < 3) continue;
      L.put(x, y, x % 30 === 29 ? PAL.terra[3] : y % 4 === 3 ? PAL.terra[2] : vnoise(x * 0.3, y * 0.3, seed) > 0.6 ? PAL.sand[1] : PAL.terra[1]);
    }
    for (let y = L.h - 14; y < L.h; y++) for (let x = Math.floor(L.w / 2) - 4; x <= L.w / 2 + 4; x++) L.put(x, y, PAL.ink);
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
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'dry', HORIZON - 4, HORIZON, {
        seed: 91,
        color(x, wy, d, n) {
          // dry and sandy near the salt sea, greening toward Mamre, with ragged edges between
          const edge = vnoise(x * 0.04, wy * 0.12, 92) * 0.7 + bayer(x, wy) * 0.3;
          if ((x - 820) / 160 > edge) return n > 0.6 ? PAL.green[2] : n > 0.35 ? PAL.green[3] : PAL.green[4];
          return n > 0.6 ? PAL.sand[0] : n > 0.35 ? PAL.sand[1] : PAL.sand[2];
        },
      });
      const vale = k.layer(560, 270 - HORIZON + 4); paintVale(vale);
      const far = k.layer(WORLD_W, 34); D.paintHills(far, true, { phase: 2.1, ripple: 0.03 });
      const hills = k.layer(WORLD_W, 36); D.paintHills(hills, false, { phase: 4.4, ripple: 0.05, height: 22, color: (x, y) => (x < 800 ? (vnoise(x * 0.08, y * 0.2, 9) > 0.55 ? PAL.terra[2] : PAL.stone[3]) : vnoise(x * 0.08, y * 0.2, 5) > 0.55 ? PAL.green[3] : PAL.green[4]) });
      const sodom = k.layer(120, 36); paintWalls(sodom, 1);
      const salem = k.layer(110, 40); paintWalls(salem, 2);
      const oaks = [D.paintTree(k, 'olive', 231, 1.2, [0x9aa86a, 0x768a52, 0x566c40, 0x3a4c30]), D.paintTree(k, 'olive', 232, 1.0, [0x9aa86a, 0x768a52, 0x566c40, 0x3a4c30])];
      const tent = k.layer(28, 18);
      for (let y = 0; y < 18; y++) { const half = 3 + (y / 18) * 11; for (let x = Math.round(14 - half); x <= 14 + half; x++) tent.put(x, y, Math.floor(x / 3) % 2 ? PAL.wood[3] : PAL.wood[4]); }
      return { ground, vale, far, hills, sodom, salem, oaks, tent, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), 4));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      if (night < 0.4) D.drawSun(f, sx, sy);
      D.drawStars(f, t, A.stars || (A.stars = D.makeStars(200, 560, 150)), night);

      f.layer(A.far, 0.3, { y: HORIZON - 30 });
      f.layer(A.hills, 0.6, { y: HORIZON - 30 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });
      f.layer(A.vale, 1, { x: 0, y: HORIZON - 4 });
      const P = f.at(1);
      // tar pits in the vale
      for (const [x, r] of PITS) P.ellipse(x, FEET + 8, r, 3, (px, py) => ((px + py) % 5 ? 0x141010 : 0x2a2220));
      f.layer(A.sodom, 1, { x: SODOM - 60, y: FEET - 35 });
      f.layer(A.salem, 0.9, { x: 1880, y: FEET - 44 });
      f.layer(A.oaks[0], 1, { x: MAMRE - 60 - A.oaks[0].w / 2, y: FEET - A.oaks[0].h + 2 });
      f.layer(A.oaks[1], 1, { x: MAMRE + 110 - A.oaks[1].w / 2, y: FEET - A.oaks[1].h + 2 });
      f.layer(A.tent, 1, { x: MAMRE - 30, y: FEET - 17 });

      // the armies and their banners
      if (n >= 5 && n <= 7) { const mx = s.track('march', 60 + (n - 5) * 90 + s.vt * 6, 1); FOUR.forEach((c, i) => company(f, P, Math.round(mx + 120 - i * 34), 1, i, 2, t, { color: c, walking: true })); }
      if (n <= 4 || (n >= 8 && n <= 10)) {
        const fourX = s.track('fourX', n === 1 ? 140 : 200, 4), fiveX = s.track('fiveX', n === 1 ? 640 : n === 10 ? 760 : 470, n === 10 ? 3 : 4);
        if (n !== 2) FOUR.forEach((c, i) => company(f, P, Math.round(fourX - i * 34), 1, i, 2, t, { color: c, walking: n === 1 || n === 8 }));
        if (n >= 2) FIVE.forEach((c, i) => { if (n === 10 && i < 2 && s.vt > 1.5) return; company(f, P, Math.round(fiveX + i * 30), n === 10 ? 1 : -1, i + 2, n === 10 ? 1 : 2, t, { color: c, walking: n === 2 || n === 8 || n === 10, pose: n === 4 ? 'raise' : null }); });
        // the banner of the king of Elam, pulled down (14:4)
        if (n === 4) { const fall = clamp(s.vt / 2, 0, 1); for (let j = 0; j < 30; j++) P.put(Math.round(330 + Math.sin(fall * 1.5) * j), Math.round(FEET - 1 - Math.cos(fall * 1.5) * j), j > 20 ? FOUR[2] : PAL.wood[3]); }
        // two kings sinking into the tar (14:10)
        if (n === 10) PITS.slice(0, 2).forEach(([x], i) => {
          const sink = clamp((s.vt - 0.5 - i * 0.6) / 2, 0, 1);
          if (sink < 1) D.person(f.at(1, { reveal: 1 - sink }), x, FEET + 6 + Math.round(sink * 20), { who: i ? 'sodomking' : 'lamech', dir: 1, pose: 'raise', frame: 0 });
        });
      }
      // the march: smoke of burning towns along the horizon (14:5-7)
      A.burning = n >= 5 && n <= 7 ? n - 4 : 0;
      // the plunder (14:11): soldiers carrying goods away west
      if (n === 11) for (let i = 0; i < 6; i++) { const x = Math.round(560 - ((s.vt * 18 + i * 30) % 260)); D.person(P, x, FEET + (i % 2) * 3, { who: ['son', 'son2', 'tubalcain'][i % 3], dir: -1, pose: 'walk', frame: t * 4 + i, hold: 'sack', hand: [4, -13] }); }
      // the enemy camp at night (14:15): fires, and men fleeing
      if (n === 15 || n === 16) {
        for (const x of [CAMP - 30, CAMP + 10, CAMP + 50]) { for (let i = 0; i < 4; i++) P.glow(x + Math.sin(i * 2 + t * 9), FEET - h2(i, Math.floor(t * 10)) * 4, [1, 0.6, 0.2], n === 15 ? 1 : 0.4); f.light(x, FEET - 4, 30, n === 15 ? 0.6 : 0.2, 1); }
        if (n === 15 && s.vt > 3) for (let i = 0; i < 4; i++) D.person(P, Math.round(CAMP + 60 + (s.vt - 3) * 30 + i * 12), FEET + 2, { who: ['son2', 'tubalcain', 'jabal', 'haran'][i], dir: 1, pose: 'walk', frame: t * 6 + i });
      }

      // the people
      const at = D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET, walk: () => (n === 15 ? { min: 0.3 } : {}) });
      // torches held high in the night raid (14:15)
      A.torches = [];
      if (n === 15) for (const k of [...MEN, 'abram']) if (at[k]) { const tx = at[k].x + (at[k].x < CAMP ? 4 : -4); A.torches.push(tx); P.glow(tx, FEET - 32, [1, 0.75, 0.3], 1); P.glow(tx, FEET - 33, [1, 0.5, 0.15], 1); f.light(tx, FEET - 30, 26, 0.6, 1); }
      // bread and wine (14:18) on a stone between them
      if (n >= 18 && n <= 20) { P.rect(DALE + 32, FEET - 4, 10, 4, PAL.stone[2]); P.ellipse(DALE + 35, FEET - 6, 2.5, 1.5, PAL.honey[2]); P.rect(DALE + 39, FEET - 9, 3, 5, 0x6a2a3a); }
      // the blessing, as light over Abram (14:19-20), and Abram's hand to heaven (14:22)
      const voice = s.track('voice', n === 19 || n === 20 || n === 22 ? 1 : 0, 2);
      if (voice > 0.01) f.light(DALE + 30, FEET - 30, 70, voice * 0.6, 1);
    },

    post(f, s, A) {
      const t = s.now, n = n_(s.cur);
      // towns burning on the horizon (14:5-7)
      for (let k = 0; k < A.burning; k++) {
        const x = f.sx([620, 900, 340][k], 0.6);
        D.particles(t, 0.15, 6, (i, age, kk) => f.puff(x + age * 5 + Math.sin(age + i) * 2, HORIZON - 4 - age * 9, 2 + kk * 6, 0.35 * (1 - kk), 0x3a3034));
        for (let i = 0; i < 5; i++) f.add(x + (h2(i, k) - 0.5) * 10, HORIZON - 2, 0.5, 0.2, 0.06);
      }
      // dust of the march and the battle
      const dust = s.track('dust', (n >= 5 && n <= 10) ? 1 : 0, 2);
      for (let i = 0; i < 40 && dust > 0.01; i++) f.blend(((h2(i, 1) * 560 + t * (30 + h2(i, 2) * 30)) % 560) - 40, 170 + h2(i, 3) * 90, PAL.sand[1], 0.4 * dust);
      // sparks from the torches
      for (const tx of A.torches || []) D.particles(t + tx, 0.2, 1, (i, age, k) => f.add(f.sx(tx, 1) + Math.sin(age * 5 + i) * 2, FEET - 34 - age * 14, 0.6 * (1 - k), 0.35 * (1 - k), 0.1 * (1 - k)));
    },
  });
})(globalThis.Diorama);
