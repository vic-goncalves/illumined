// Exodus 11. Two places side by side. On the left, Goshen under the stars, its doors lit: the Hebrew
// women borrowing silver and gold from their Egyptian neighbours, and Moses honoured even by Pharaoh's
// servants. On the right, Pharaoh's great hall in the dark, closed to the sky but for a high window
// with the moon in it: columns as thick as towers, two seated colossi behind the throne, braziers.
// Moses and Aaron stand before the king and give the last warning; the firstborn of the throne and the
// girl at the mill show faintly as it is spoken; a red cry flickers on the walls. In Goshen a dog sleeps
// at a door. The servants bow, Moses goes out in great anger, and the king turns his back.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 900;
  const HORIZON = 168;
  const FEET = 232;
  const HALL = 380, THRONE = 800, DAIS = 760;
  const feet = (x) => (x >= DAIS ? FEET - 12 : FEET);

  const SKIES = {
    stars: { cols: [0x04061a, 0x0a1030, 0x141c44, 0x1e264e, 0x2a3258], amb: [0.42, 0.44, 0.62] },
    hall: { cols: [0x0a0814, 0x140e22, 0x22162c, 0x2e1c30, 0x3a2234], amb: [0.5, 0.42, 0.44] },
    cry: { cols: [0x1a0610, 0x2e0a14, 0x4a1018, 0x5e161a, 0x6e1c1c], amb: [0.62, 0.36, 0.36] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const inHall = (n) => n >= 4 && n <= 6 || n === 8 || n === 10;
  const skyName = (n) => (inHall(n) ? (n === 6 ? 'cry' : 'hall') : 'stars');

  const START = { moses: 200, aaron: 170, pharaoh: THRONE, s1: 640, s2: 670, s3: 700, w1: 100, w2: 130, e1: 290, e2: 310 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    const m = { old: true, hold: 'staff', hand: [3, -13], dir: 1 }, a = { person: 'aaron', old: true, dir: 1 };
    if (!inHall(n)) {
      Object.assign(m, { x: 220, look: n === 1 || n === 9 ? 'up' : 'ahead' });
      if (n === 2) Object.assign(m, { x: 200, dir: -1, hold: null, hand: [7, -16] });
      if (n === 3) m.smile = false;
      if (n === 7) Object.assign(m, { x: 250, dir: -1, look: 'down' });
      if (n === 9) Object.assign(m, { pose: 'kneel', hold: null, hand: null });
      Object.assign(a, { x: m.x - 26 * m.dir, dir: m.dir });
      if (n === 1 || n === 9) delete a.x;
    } else {
      Object.assign(m, { x: 620, pose: n === 6 ? 'raise' : 'stand', hold: n === 6 ? null : 'staff', hand: n === 6 ? null : n === 4 || n === 5 ? [8, -16] : [3, -13] });
      if (n === 8) Object.assign(m, { x: v < 2.5 ? 620 : 470, dir: v < 2.5 ? 1 : -1, look: 'down' });
      if (n === 10) Object.assign(m, { x: 640, pose: 'raise', hold: null, hand: null, look: 'up' });
      Object.assign(a, { x: m.x - 24 * m.dir, dir: m.dir, hand: n === 10 ? [7, -18] : null, hold: n === 10 ? 'staff' : null });
      if (n === 8 && v >= 2.5) a.x = 500;
      at.pharaoh = { person: 'newking', x: THRONE, dir: n === 10 && v > 2 ? 1 : -1, pose: n === 6 || n === 10 ? 'stand' : 'sit', look: n === 5 ? 'down' : 'ahead', hand: n === 8 ? [8, -14] : null };
      if (n === 8) ['s1', 's2', 's3'].forEach((k, i) => (at[k] = { person: i % 2 ? 'taskmaster' : 'egyptian', x: 690 + i * 18, dir: -1, pose: 'kneel', look: 'down' }));
    }
    if (a.x !== undefined) at.aaron = a;
    at.moses = m;
    // Goshen: the women borrowing (11:2) and Egyptians honouring Moses (11:3)
    if (n === 2) { at.w1 = { person: 'daughter', x: 110, dir: 1, hand: [7, -12], smile: true }; at.w2 = { person: 'egyptwoman', x: 128, dir: -1, hold: 'jar', hand: [6, -12] }; }
    if (n === 3) { at.e1 = { person: 'egyptian', x: 270, dir: -1, pose: 'kneel', look: 'down' }; at.e2 = { person: 'egyptwoman', x: 292, dir: -1, look: 'down' }; }
    return at;
  }

  function paintHouse(k, seed) {
    const L = k.layer(34, 26);
    L.rect(1, 5, 32, 21, (x, y) => (h2(x + seed, y) < 0.05 ? PAL.terra[3] : y === 5 || x > 29 ? PAL.terra[2] : PAL.terra[1]));
    L.rect(0, 3, 34, 2, PAL.wood[2]);
    L.rect(12, 12, 8, 14, PAL.ink);
    return L;
  }

  // The hall: dark walls, banded in gold and red, closed overhead, with a high window; colossi and
  // columns. A hole is cut in the mask for the window so the night sky shows through.
  function paintHall(k) {
    const W = WORLD_W - HALL, H = 270, L = k.layer(W, H);
    L.rect(0, 0, W, H, (x, y) => (y > FEET - 4 ? (((x >> 3) + (y >> 2)) % 2 ? 0x3a2a26 : 0x2e201e) : y % 40 === 0 ? PAL.honey[3] : y % 40 === 2 ? 0x8a2a22 : (h2(x, y) < 0.03 ? 0x2a1a1c : 0x36222a)));
    // two seated colossi behind the throne
    for (const cx of [THRONE - HALL - 44, THRONE - HALL + 50]) {
      L.rect(cx - 14, 70, 28, 72, 0x4a3438); L.rect(cx - 8, 46, 16, 26, 0x4a3438); L.rect(cx - 10, 40, 20, 8, PAL.honey[3]);
      L.rect(cx - 14, 142, 36, 18, 0x42302e); L.rect(cx - 16, 160, 40, FEET - 160, 0x3a2a28);
      for (let y = 46; y < 142; y += 6) L.put(cx + 6, y, 0x5a4448);
    }
    // the dais and the throne
    for (let i = 0; i < 4; i++) L.rect(DAIS - HALL - 10 + i * 4, FEET - 3 - i * 3, W - (DAIS - HALL) + 10, 3, (x, y) => (y === FEET - 3 - i * 3 ? PAL.honey[2] : PAL.honey[4]));
    L.rect(THRONE - HALL + 2, FEET - 44, 14, 32, (x, y) => (x > THRONE - HALL + 13 ? PAL.honey[4] : PAL.honey[2]));
    // the window
    for (let y = 26; y < 76; y++) for (let x = 210; x < 236; x++) { if (y < 30 && Math.abs(x - 223) > (y - 26) * 4) continue; L.mask[y * W + x] = 0; }
    L.rect(206, 74, 34, 4, PAL.stone[3]);
    return L;
  }

  function paintColumns(k) {
    const W = WORLD_W - HALL, H = FEET + 8, L = k.layer(W, H);
    for (const cx of [20, 150, 290]) {
      L.rect(cx - 16, 26, 32, H - 26, (x, y) => (x > cx + 8 ? 0x2a1c1e : x < cx - 10 ? 0x5a4440 : (y >> 4) % 4 === 0 ? 0x6a504a : 0x4e3a38));
      L.ellipse(cx, 22, 26, 10, (x, y) => (y < 20 ? 0x3e5a4a : PAL.honey[4]));
      L.rect(cx - 30, 0, 60, 14, 0x24181c);
      for (let y = 60; y < H - 20; y += 30) L.rect(cx - 16, y, 32, 2, PAL.honey[4]);
    }
    return L;
  }

  D.scene({
    id: 'warning',
    textArea: 'top',
    verses: {
      '11:1': 'Night in Goshen, its doors lit under the stars. Moses looks up as the LORD speaks: yet one plague more.',
      '11:2': 'Moses tells the people; a Hebrew woman borrows silver and gold from her Egyptian neighbour.',
      '11:3': 'Egyptians bow their heads as Moses passes, very great in the land.',
      '11:4': 'Pharaoh’s dark hall, the moon in its high window. Moses and Aaron stand before the throne: about midnight.',
      '11:5': 'All the firstborn shall die, from the firstborn of Pharaoh to the girl behind the mill.',
      '11:6': 'Moses lifts his hands; a red light flickers on the walls: a great cry throughout all Egypt.',
      '11:7': 'In Goshen, a dog sleeps quiet at a lighted door: not a dog shall move his tongue against Israel.',
      '11:8': 'The servants bow down; Moses turns and goes out from Pharaoh in a great anger.',
      '11:9': 'Moses kneels under the stars: Pharaoh shall not hearken unto you.',
      '11:10': 'Moses and Aaron raise their hands and staff before him; but Pharaoh turns his back.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'dry', HORIZON - 4, HORIZON, {
        seed: 601,
        color(x, wy, d, n) { if (d < 1) return 0x6a6a5a; return h2(x, wy) < 0.05 ? PAL.green[5] : h2(x + 3, wy) < 0.04 ? PAL.sand[2] : n > 0.5 ? PAL.green[3] : PAL.green[4]; },
      });
      const houses = [0, 1, 2, 3].map((i) => paintHouse(k, i * 3));
      const palms = [0, 1].map((i) => D.paintTree(k, 'palm', 610 + i, 1.25));
      return { ground, houses, palms, hall: paintHall(k), cols: paintColumns(k), stars: D.makeStars(300, 900, 160), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), v = s.vt, sky = skyName(n);
      D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', inHall(n) ? 420 : 0, 3));
      f.haze = 0.08;
      D.drawStars(f, t, A.stars, 1);
      // the moon, seen through the high window of the hall
      const M = f.at(1, { sky: true });
      M.ellipse(HALL + 223, 48, 7, 7, (x, y) => ((x - HALL - 223) ** 2 + (y - 48) ** 2 < 30 && x > HALL + 225 ? 0xe8e4d4 : PAL.cream));

      f.layer(A.ground, 1, { y: HORIZON - 4 });
      [30, 330].forEach((x, i) => f.layer(A.palms[i], 0.95, { x: x - A.palms[i].w / 2, y: FEET - 8 - A.palms[i].h }));
      [40, 120, 200, 290].forEach((x, i) => f.layer(A.houses[i], 1, { x: x - 17, y: FEET - 28 - (i % 2) * 2 }));
      const P = f.at(1);
      // lamps in the doors of Goshen
      [40, 120, 200, 290].forEach((x, i) => { P.glow(x - 1, FEET - 8 - (i % 2) * 2, [1, 0.66, 0.3], 0.7); f.light(x, FEET - 10, 26, 0.5, 1); });
      // the sleeping dog (11:7)
      if (n === 7) { const D_ = P.as('dog'), dx = 132, dy = FEET + 2; D_.rect(dx, dy - 4, 10, 4, PAL.wood[1]); D_.rect(dx + 9, dy - 6, 4, 4, PAL.wood[1]); D_.put(dx + 12, dy - 7, PAL.wood[2]); D_.put(dx + 11, dy - 4, PAL.wood[3]); D_.rect(dx - 3, dy - 2, 3, 1, PAL.wood[2]); D_.rect(dx, dy - 1, 10, 1, PAL.wood[2]); }

      f.layer(A.hall, 1, { x: HALL, y: 0 });
      const red = s.track('red', n === 6 ? 1 : 0, 1);
      // braziers
      for (const x of [HALL + 90, HALL + 300]) { const flick = 0.75 + Math.sin(t * 9 + x) * 0.1 - (n === 10 ? 0.3 : 0); P.rect(x - 4, FEET - 14, 8, 14, PAL.honey[4]); P.glow(x, FEET - 18, [1, 0.6, 0.24], flick); f.light(x, FEET - 24, 70, flick * 0.8, 1); }

      // the firstborn of the throne and the maidservant at the mill, faint as they are spoken (11:5)
      const vis = s.track('vis', n === 5 ? 1 : 0, 1.5);
      if (vis > 0.01) {
        const V = f.at(1, { reveal: vis * 0.6 });
        D.person(V, THRONE + 24, FEET - 12, { who: 'son2', figure: 'vision', dir: -1 });
        V.ellipse(HALL + 130, FEET - 2, 9, 3, PAL.stone[1]);
        D.person(V, HALL + 116, FEET, { who: 'egyptwoman', figure: 'vision', dir: 1, pose: 'work', frame: t * 3 });
      }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: (x) => feet(x), walk: () => (n === 8 ? { pace: 60, max: 3 } : {}) });
      f.layer(A.cols, 1.0, { x: HALL, y: 0 });

      // the LORD's word to Moses (11:1, 11:9); his anger (11:8)
      const word = s.track('word', n === 1 || n === 9 ? 1 : 0, 2);
      if (word > 0.01) f.light(220, FEET - 30, 70, word * 0.8, 1);
      if (n === 3) f.light(220, FEET - 16, 40, 0.5, 1);
      A.red = red; A.n = n;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.red > 0.01) for (let y = 0; y < FEET; y += 2) for (let x = 0; x < 480; x += 2) { const g = A.red * (0.12 + 0.08 * Math.sin(t * 6 + x * 0.02 + y * 0.03)); f.add(x, y, g, g * 0.1, g * 0.1); }
      if (A.n === 10) for (let i = 0; i < 20; i++) { const k = (t * 0.5 + h2(i, 1)) % 1; f.add(f.sx(640 + (h2(i, 2) - 0.5) * 40, 1), FEET - 30 - k * 50, 0.4 * (1 - k), 0.36 * (1 - k), 0.2 * (1 - k)); }
    },
  });
})(globalThis.Diorama);
