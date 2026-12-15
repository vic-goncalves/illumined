// Genesis 16. Two places: Abram's tents under the oaks of Mamre, and far out in the wilderness on the
// way to Shur, a single spring among rocks. At the camp, Sarai gives Hagar to Abram, and the household
// sours; Hagar flees into the white heat of the desert. At evening, by the spring, a light finds her: it
// speaks of a son and of descendants past counting, a wild ass runs free across the plain, and she
// stands and names the God who sees her. At dawn, back at the camp, she holds Ishmael.
// Its own: closed in. The camp is seen from among the tents, their cloth filling the frame; the desert is
// a canyon, red walls on both sides going up out of sight, one slit of sky and one thread of water.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp } = D;
  const WORLD_W = 1300;
  const HORIZON = 188;
  const FEET = 242;
  const TENTS = 150, SPRING = 1000;

  const SKIES = {
    morning: { cols: [0x6a8ac0, 0xa8b0c4, 0xf0d4b0, 0xfce4b8, 0xfff4dc], amb: [1.02, 0.96, 0.86] },
    hard: { cols: [0x5a80b8, 0x98b0c8, 0xd8d4c8, 0xece4d0, 0xf4ead8], amb: [1.1, 1.04, 0.94] },
    heat: { cols: [0xb0b0a8, 0xd0c8b4, 0xe8dcc0, 0xf4e8cc, 0xfaf0d8], amb: [1.14, 1.06, 0.9] },
    evening: { cols: [0x12204a, 0x1e3a5e, 0x3a6a78, 0x6a9a90, 0x9ab8a0], amb: [0.66, 0.76, 0.8] },
    dusk: { cols: [0x0a0e26, 0x141c40, 0x24305a, 0x3a3e6a, 0x504a70], amb: [0.5, 0.54, 0.7] },
    dawn: { cols: [0x4a5a8c, 0x8a88aa, 0xd8a89a, 0xf6c890, 0xfff0c8], amb: [0.94, 0.86, 0.8] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n <= 3 ? 'morning' : n <= 5 ? 'hard' : n === 6 ? 'heat' : n <= 9 ? 'evening' : n <= 14 ? 'dusk' : 'dawn');
  const SUN = { morning: [140, 110], hard: [260, 40], heat: [240, 30], evening: [440, 180], dusk: [440, 220], dawn: [60, 190] };
  const CAM = (n) => (n <= 5 ? 20 : n === 6 ? 380 : n <= 14 ? SPRING - 240 : 20);

  const START = { abram: TENTS + 70, sarai: TENTS + 30, hagar: TENTS - 20, hagarD: SPRING - 20, hagarC: TENTS + 100 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    if (n <= 5 || n >= 15) {
      at.abram = { x: TENTS + 70, dir: -1, old: false };
      at.sarai = { x: TENTS + 30, dir: 1 };
      at.hagar = { x: TENTS - 20, dir: 1 };
      if (n === 1) at.hagar = { x: TENTS + 120, dir: -1, hold: 'sack', hand: [4, -13] };
      if (n === 2) at.sarai.hand = [6, -16];
      if (n === 3) { at.hagar = { x: TENTS + 50, dir: 1, look: 'down' }; at.sarai = { x: TENTS + 30, dir: 1, hand: [6, -14] }; }
      if (n === 4) { at.hagar = { x: TENTS + 110, dir: -1, look: 'up', hand: [2, -10] }; at.sarai = { x: TENTS + 30, dir: 1, look: 'down' }; }
      if (n === 5) { at.sarai = { x: TENTS + 50, dir: 1, hand: [7, -18] }; at.abram = { x: TENTS + 70, dir: -1, look: 'down' }; at.hagar = { x: TENTS + 120, dir: -1 }; }
      // months later she is simply home (a new figure, the same Hagar), not walking back in
      if (n >= 15) delete at.hagar;
      if (n === 15) { at.hagarC = { person: 'hagar', x: TENTS + 100, dir: -1, hold: 'baby', hand: [3, -15], smile: true }; at.abram = { x: TENTS + 80, dir: 1, look: 'down', smile: true }; at.sarai = { x: TENTS - 10, dir: 1, look: 'ahead' }; }
      if (n === 16) { at.abram = { x: TENTS + 80, dir: 1, hold: 'baby', hand: [3, -15], smile: true }; at.hagarC = { person: 'hagar', x: TENTS + 100, dir: -1 }; at.sarai = { x: TENTS - 10, dir: 1, look: 'down' }; }
    } else if (n === 6) {
      at.abram = { x: TENTS + 70, dir: 1, hand: [6, -16] };
      at.sarai = { x: TENTS + 90, dir: 1, pose: 'raise' };
      at.hagar = { x: 700, dir: 1 }; // running out into the desert
    } else {
      at.hagarD = { person: 'hagar', x: SPRING - 20, dir: 1, pose: n === 7 || n === 9 ? 'kneel' : n === 13 ? 'raise' : 'stand', look: n === 8 || n === 13 || n === 10 ? 'up' : n === 9 ? 'down' : 'ahead', hand: n === 11 ? [2, -10] : null };
    }
    return at;
  }

  const bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
  // the canyon's two walls, seen end on; between them, at the spring, the gap
  const wall = (x) => (x < SPRING - 60 ? 18 + (x - 420) * 0.02 + 190 * clamp((x - (SPRING - 170)) / 120, 0, 1) ** 1.6 + 170 * clamp((640 - x) / 230, 0, 1) : 12 + 190 * clamp((SPRING + 130 - x) / 110, 0, 1) ** 1.5) + (vnoise(x / 9, 2, 3) - 0.5) * 14;
  D.scene({
    id: 'hagar',
    textArea: 'top',
    verses: {
      '16:1': 'Morning under the oaks of Mamre. Sarai stands by her tent; Hagar, her Egyptian maid, comes back with water.',
      '16:2': 'Sarai speaks to Abram, hand outstretched.',
      '16:3': 'She brings Hagar to Abram, who stands with his eyes on her.',
      '16:4': 'Later. Hagar stands apart, her hand on her belly, her chin lifted; Sarai looks down.',
      '16:5': 'Hard afternoon light. Sarai turns on Abram, pointing.',
      '16:6': 'Abram lifts his hand and turns away; Sarai raises her arms, and Hagar runs out into the white heat of the desert.',
      '16:7': 'Evening, far out in the wilderness by a spring among rocks. Hagar kneels at the water, and a light comes near.',
      '16:8': 'She looks up into the light.',
      '16:9': 'She bows her head.',
      '16:10': 'Stars come out over the desert, more and more.',
      '16:11': 'She stands with her hand on her belly, the light warm about her.',
      '16:12': 'Out on the plain a wild ass runs free.',
      '16:13': 'Hagar lifts her hands to the light that sees her.',
      '16:14': 'The spring shines in the dusk.',
      '16:15': 'Dawn at Mamre. Hagar holds her newborn son; Abram bends to look.',
      '16:16': 'Abram holds Ishmael in his arms; Sarai watches from her tent.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 110);
      const CAMP = [0xc0c890, 0xa4ac6c, 0x868e50, 0x6c743e], SAND = [0xf4d4a8, 0xe0ac7c, 0xc88c60, 0xac7048, 0x8c563c];
      D.paintLand(ground, {
        top: 180, line: (x) => 196 - 10 * bump(x, 60, 160) + Math.sin(x / 27) * 1.5, seed: 111, swell: 1.4,
        cols: (x, y) => (x + (vnoise(x / 30, y / 10, 112) - 0.5) * 120 + (bayer(x, y) - 0.5) * 50 < 440 ? CAMP : SAND),
        marks: [['grass', 8, [0xbcc478, 0x8c9850, 0x545c34], (x) => x < 460], ['stone', 2.4, [0xf0c8a0, 0xb88060, 0x744838], (x) => x > 460], ['ripple', 1.6, [0xf8dcb4, 0, 0xa87048], (x) => x > 460 && x < 860], ['grass', 14, [0xa8c068, 0x6c9048, 0x3c5c34], (x, y) => Math.abs(x - SPRING - 10) < 50 && y < 256]],
      });
      const cliffs = k.layer(1200, 230); // at 0.8
      D.paintRange(cliffs, { ridge: (x) => wall(x + 130), cols: [0xe8a47c, 0xc8805c, 0x9c5c48, 0x6c3e3c], strata: 15, grain: 22, seed: 113, light: 1 });
      const buttes = k.layer(900, 130); D.paintRange(buttes, { ridge: (x) => D.ridge(114, 100, 60, 46, 0.5)(x) + 12 * Math.sin(x / 30), cols: [0xe8c4a8, 0xcca48c, 0xac8678, 0x8c6c6c], foot: 0xe4ccb0, strata: 10, grain: 12, seed: 114 });
      const downs = k.layer(520, 70); D.paintRange(downs, { ridge: (x) => D.ridge(115, 36, 26, 70, 0.3)(x) + Math.max(0, x - 400) * 0.4, cols: [0xb4c09c, 0x98a880, 0x7c906c, 0x64785c], foot: 0xbcc4a0, grain: 30, seed: 115 });
      const tents = [[0x8c6c5c, 0x60483f, 0x3e2e2c, 0xb88c60, 124, 62], [0xc8ac88, 0x9c8064, 0x6a5444, 0x8c4c40, 108, 54]].map(([a, b, c, stripe, w, h], i) => D.paintTent(k, { w, h, poles: 3 + (i ^ 1), cols: [a, b, c], stripe, open: [0.2, 0.62] }));
      const oaks = [D.paintPlant(k, 'oak', 251, 1.5), D.paintPlant(k, 'oak', 252, 0.8)];
      const palm = D.paintPlant(k, 'date', 253, 0.9), brush = [0, 1].map((i) => D.paintPlant(k, i ? 'thorn' : 'broom', 254 + i, 0.8));
      // boulders about the spring
      const rocks = k.layer(90, 50);
      for (const [x, y, rx, ry] of [[58, 26, 22, 24], [26, 34, 18, 16], [78, 38, 12, 12], [12, 43, 10, 7]]) rocks.ellipse(x, y, rx, ry, (px, py) => [0xf0b890, 0xc8845f, 0x985a48, 0x643a38][clamp(Math.floor((px - x) / rx * -0.9 + (py - y) / ry * 1.1 + 1.3 + vnoise(px / 5, py / 4, x) * 0.9 + bayer(px, py) * 0.7), 0, 3)]);
      return { ground, cliffs, buttes, downs, tents, oaks, rocks, palm, brush, stars: D.makeStars(260, 560, 170), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), n === 7 ? 6 : 4));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      f.wash = 0.7;
      if (n >= 7 && n <= 14) D.overcast(f); else D.shine(f, sx, sy, { r: n === 6 ? 14 : 8, halo: n === 6 ? 90 : 46 });
      const stars = s.track('starsOut', n >= 10 && n <= 14 ? 1 : 0, 3);
      D.drawStars(f, t, A.stars, Math.max(night * 0.4, stars * (n === 10 ? 0.6 + clamp(s.vt / 5, 0, 1) * 0.8 : 1)));

      f.layer(A.downs, 0.4, { y: 144 });
      f.layer(A.buttes, 0.5, { x: 230, y: 84 });
      f.layer(A.cliffs, 0.8, { x: 0, y: 0 });
      f.layer(A.ground, 1, { y: 180 });
      const P = f.at(1);
      // Mamre: among the tents
      D.place(f, A.oaks[1], TENTS + 240, 212);
      D.place(f, A.oaks[0], TENTS - 120, 226);
      D.place(f, A.tents[1], TENTS + 168, 226);
      D.place(f, A.tents[0], TENTS + 10, 232);
      [[560, 0, 214], [640, 1, 224], [760, 0, 210], [830, 1, 222]].forEach(([x, i, y]) => D.place(f, A.brush[i], x, y));
      // the spring among its boulders: a small pool that reflects, and a palm
      D.place(f, A.palm, SPRING + 116, 226);
      D.place(f, A.rocks, SPRING + 64, 236);
      const glow = s.track('spring', n === 14 ? 1 : n >= 7 && n <= 13 ? 0.35 : 0, 2);
      P.ellipse(SPRING + 24, FEET + 7, 37, 8.5, 0x6a4438);
      P.ellipse(SPRING + 24, FEET + 7, 34, 7, (x, y) => (y < FEET + 2 ? PAL.blue[1] : PAL.blue[2]));
      f.water(SPRING - 10, FEET, SPRING + 58, FEET + 14, FEET + 1, 1);
      for (let i = 0; i < 3; i++) P.line(SPRING + 40 + i, FEET - 16, SPRING + 34 + i, FEET + 2, (x, y) => ((y + Math.floor(t * 14) + i * 3) % 5 < 2 ? 0xf0fcfc : 0xa4d0dc)); // the thread of water
      if (glow > 0.01) { f.light(SPRING + 20, FEET + 2, 60, glow * 0.7, 1); for (let i = 0; i < 9; i++) P.glow(SPRING + i * 6, FEET + 5 + (i * 7) % 6, [0.7, 0.9, 1], glow * (0.6 + 0.4 * Math.sin(t * 2 + i))); }

      // the wild ass running free (16:12)
      if (n === 12) { const k = clamp(s.vt / 5, 0, 1); D.creature(P, 'donkey', Math.round(SPRING - 200 + k * 360), FEET - 18, { dir: 1, frame: t * 7 }); }
      // the flocks at Mamre
      if (n <= 6 || n >= 15) for (let i = 0; i < 5; i++) D.creature(P, i === 4 ? 'donkey' : 'sheep', TENTS + 200 + i * 15 + Math.round(Math.sin(t * 0.2 + i) * 3), FEET + 6 + (i % 2) * 4, { dir: i % 2 ? 1 : -1, pose: 'graze' });

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET + 4, spread: 6, walk: () => (n === 6 ? { pace: 90, max: 6 } : {}) });
      // the angel of the LORD, as light (16:7-13)
      const voice = s.track('voice', n >= 7 && n <= 13 ? (n === 11 || n === 13 ? 1.2 : 1) : 0, 2);
      if (voice > 0.01) f.light(SPRING + 26, FEET - 34, 120, voice * 0.75, 1);
      A.voice = voice;
    },

    post(f, s, A) {
      const t = s.now, n = n_(s.cur);
      D.shaft(f, t, f.sx(SPRING + 18, 1), FEET - 4, A.voice * 0.8, { spread: 30, lean: 20 });
      if (A.voice > 0.01) {
        const vx = f.sx(SPRING + 26, 1);
        for (let i = 0; i < 24; i++) { const a = t * 0.6 + i * 0.7, r = 6 + (i % 5) * 5; if (Math.sin(t * 2 + i) > 0) f.add(vx + Math.cos(a) * r, FEET - 38 + Math.sin(a * 1.3) * r * 0.7, 0.5 * A.voice, 0.46 * A.voice, 0.3 * A.voice); }
      }
      // heat shimmer as she flees (16:6)
      if (n === 6) for (let i = 0; i < 50; i++) f.blend(((h2(i, 1) * 560 + t * 20) % 560) - 40, 150 + h2(i, 3) * 100 + Math.sin(t * 3 + i) * 2, PAL.sand[0], 0.35);
    },
  });
})(globalThis.Diorama);
