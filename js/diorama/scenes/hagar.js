// Genesis 16. Two places: Abram's tents under the oaks of Mamre, and far out in the wilderness on the
// way to Shur, a single spring among rocks. At the camp, Sarai gives Hagar to Abram, and the household
// sours; Hagar flees into the white heat of the desert. At evening, by the spring, a light finds her: it
// speaks of a son and of descendants past counting, a wild ass runs free across the plain, and she
// stands and names the God who sees her. At dawn, back at the camp, she holds Ishmael.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, smooth } = D;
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

  function paintTent(L) {
    for (let y = 0; y < L.h; y++) { const half = 3 + (y / L.h) * (L.w / 2 - 3); for (let x = Math.round(L.w / 2 - half); x <= L.w / 2 + half; x++) L.put(x, y, Math.floor(x / 3) % 2 ? PAL.wood[3] : PAL.wood[4]); }
    for (let y = L.h - 8; y < L.h; y++) for (let x = Math.round(L.w / 2) - 2; x <= L.w / 2 + 2; x++) L.put(x, y, PAL.ink);
  }
  function paintRocks(L, seed) {
    for (const [x, w, h] of [[0, 30, 26], [24, 22, 40], [44, 28, 30], [70, 20, 18]])
      L.ellipse(x + w / 2, L.h - h / 2, w / 2, h / 2, (px, py) => { const n = vnoise(px * 0.2, py * 0.2, seed + x); return py < L.h - h + 4 ? PAL.terra[0] : n > 0.6 ? PAL.terra[1] : n > 0.35 ? PAL.terra[2] : PAL.terra[3]; });
  }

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
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'grass', HORIZON - 4, HORIZON, {
        seed: 111,
        color(x, wy, d, n) {
          const edge = vnoise(x * 0.04, wy * 0.12, 112) * 0.7 + bayer(x, wy) * 0.3;
          if ((x - 420) / 200 > edge) return n > 0.62 ? PAL.sand[0] : n > 0.38 ? PAL.sand[1] : PAL.sand[2];
          return null;
        },
      });
      const far = k.layer(1500, 30); D.paintHills(far, true, { phase: 1.6, ripple: 0.03 });
      const hills = k.layer(1500, 34); D.paintHills(hills, false, { phase: 2.7, ripple: 0.05, height: 20, color: (x, y) => (x > 600 ? (vnoise(x * 0.08, y * 0.2, 9) > 0.55 ? PAL.terra[1] : PAL.terra[2]) : vnoise(x * 0.08, y * 0.2, 5) > 0.55 ? PAL.green[3] : PAL.green[4]) });
      const tents = [0, 1].map(() => { const L = k.layer(30, 20); paintTent(L); return L; });
      const oaks = [D.paintTree(k, 'olive', 251, 1.2, [0x9aa86a, 0x768a52, 0x566c40, 0x3a4c30]), D.paintTree(k, 'olive', 252, 1.0, [0x9aa86a, 0x768a52, 0x566c40, 0x3a4c30])];
      const rocks = k.layer(96, 44); paintRocks(rocks, 7);
      const palm = D.paintTree(k, 'palm', 253, 0.6);
      return { ground, far, hills, tents, oaks, rocks, palm, stars: D.makeStars(260, 560, 170), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), n === 7 ? 6 : 4));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      if (night < 0.45) D.drawSun(f, sx, sy);
      const stars = s.track('starsOut', n >= 10 && n <= 14 ? 1 : 0, 3);
      D.drawStars(f, t, A.stars, Math.max(night * 0.4, stars * (n === 10 ? 0.6 + clamp(s.vt / 5, 0, 1) * 0.8 : 1)));

      f.layer(A.far, 0.3, { y: HORIZON - 26 });
      f.layer(A.hills, 0.6, { y: HORIZON - 28 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });
      const P = f.at(1);
      // Mamre
      f.layer(A.oaks[0], 1, { x: TENTS - 80 - A.oaks[0].w / 2, y: FEET - A.oaks[0].h + 2 });
      f.layer(A.oaks[1], 1, { x: TENTS + 180 - A.oaks[1].w / 2, y: FEET - A.oaks[1].h + 2 });
      f.layer(A.tents[0], 1, { x: TENTS - 40, y: FEET - 19 });
      f.layer(A.tents[1], 1, { x: TENTS + 4, y: FEET - 19 });
      // the spring among rocks: a small pool that reflects, and a palm
      f.layer(A.rocks, 1, { x: SPRING + 20, y: FEET - 42 });
      f.layer(A.palm, 1, { x: SPRING + 120 - A.palm.w / 2, y: FEET - A.palm.h + 2 });
      const glow = s.track('spring', n === 14 ? 1 : n >= 7 && n <= 13 ? 0.35 : 0, 2);
      P.ellipse(SPRING + 10, FEET + 4, 18, 3.5, (x, y) => (y === FEET + 1 ? PAL.blue[1] : PAL.blue[2]));
      f.water(SPRING - 10, FEET + 1, SPRING + 30, FEET + 8, FEET + 1, 1);
      if (glow > 0.01) { f.light(SPRING + 10, FEET + 2, 40, glow, 1); for (let i = 0; i < 6; i++) P.glow(SPRING - 2 + i * 5, FEET + 3, [0.7, 0.9, 1], glow * (0.6 + 0.4 * Math.sin(t * 2 + i))); }

      // the wild ass running free (16:12)
      if (n === 12) { const k = clamp(s.vt / 5, 0, 1); D.creature(P, 'donkey', Math.round(SPRING - 200 + k * 360), FEET + 6, { dir: 1, frame: t * 7 }); }
      // the flocks at Mamre
      if (n <= 6 || n >= 15) for (let i = 0; i < 5; i++) D.creature(P, i === 4 ? 'donkey' : 'sheep', TENTS + 200 + i * 15 + Math.round(Math.sin(t * 0.2 + i) * 3), FEET + 6 + (i % 2) * 4, { dir: i % 2 ? 1 : -1, pose: 'graze' });

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET, walk: () => (n === 6 ? { pace: 90, max: 6 } : {}) });
      // the angel of the LORD, as light (16:7-13)
      const voice = s.track('voice', n >= 7 && n <= 13 ? (n === 11 || n === 13 ? 1.2 : 1) : 0, 2);
      if (voice > 0.01) f.light(SPRING + 26, FEET - 34, 70, voice * 0.7, 1);
      A.voice = voice;
    },

    post(f, s, A) {
      const t = s.now, n = n_(s.cur);
      if (A.voice > 0.01) {
        const vx = f.sx(SPRING + 26, 1);
        for (let i = 0; i < 24; i++) { const a = t * 0.6 + i * 0.7, r = 6 + (i % 5) * 5; if (Math.sin(t * 2 + i) > 0) f.add(vx + Math.cos(a) * r, FEET - 38 + Math.sin(a * 1.3) * r * 0.7, 0.5 * A.voice, 0.46 * A.voice, 0.3 * A.voice); }
      }
      // heat shimmer as she flees (16:6)
      if (n === 6) for (let i = 0; i < 50; i++) f.blend(((h2(i, 1) * 560 + t * 20) % 560) - 40, 150 + h2(i, 3) * 100 + Math.sin(t * 3 + i) * 2, PAL.sand[0], 0.35);
    },
  });
})(globalThis.Diorama);
