// Genesis 20. The dry south country: Abraham's tents on the edge of Gerar, and the house of King
// Abimelech seen open-fronted like a doll's house, its painted rooms and court lit by lamps. Sarah is
// taken in; that night a light comes down over the sleeping king, and the dream is told through his
// waking, pleading and bowing in his bedchamber under the moon. At dawn the court is full of frightened
// servants; Abraham stands before the king; gifts of flocks and servants go out to the tents, silver is
// laid before Sarah, and at evening Abraham prays and a light rests on the house, where a child is born.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp } = D;
  const WORLD_W = 760;
  const HORIZON = 192;
  const FEET = 242;
  const TENTS = 80, ROOM = 400, COURT = 500, HOUSE_X = 360, HOUSE_W = 230;

  const SKIES = {
    dust: { cols: [0x8aa0bc, 0xbcc0c0, 0xe4d8c0, 0xf0e2c4, 0xf6ead4], amb: [1.08, 1.02, 0.9] },
    night: { cols: [0x0a0e22, 0x121a36, 0x1c284a, 0x283656, 0x344262], amb: [0.42, 0.46, 0.64] },
    dawn: { cols: [0x3a4a7a, 0x7a7c9c, 0xd0a49a, 0xf0c49c, 0xfadcb4], amb: [0.92, 0.84, 0.8] },
    morning: { cols: [0x7494c0, 0xa8bccc, 0xdcd8c4, 0xece2c8, 0xf4ead4], amb: [1.04, 1.0, 0.92] },
    noon: { cols: [0x88a6c8, 0xc0ccd4, 0xece8dc, 0xf8f0dc, 0xfcf6e8], amb: [1.12, 1.08, 0.98] },
    dusk: { cols: [0x2e2e5a, 0x5a4468, 0xa45c62, 0xd8805a, 0xf0a868], amb: [0.88, 0.7, 0.64] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n <= 2 ? 'dust' : n <= 7 ? 'night' : n === 8 ? 'dawn' : n <= 13 ? 'morning' : n <= 16 ? 'noon' : 'dusk');
  const SUN = { dust: [300, 60], night: [300, 320], dawn: [600, 190], morning: [560, 100], noon: [300, 26], dusk: [40, 190] };
  const CAM = (n) => (n === 1 ? 0 : n === 2 ? 60 : n <= 7 ? 250 : n <= 13 ? 280 : n === 14 ? 150 : n === 15 ? 40 : n === 16 ? 180 : 230);

  const START = { abraham: TENTS - 40, sarah: TENTS - 56, king: ROOM + 4, s1: COURT + 60, s2: COURT + 76, s3: COURT + 92, m1: COURT + 40, queen: COURT + 30 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    // Abraham and Sarah
    const abe = { person: 'abram', old: true, x: TENTS + 30, dir: 1 };
    const sarah = { person: 'sarai', old: true, x: TENTS + 14, dir: 1 };
    if (n === 1) { abe.x = TENTS + 40; sarah.x = TENTS + 22; }
    if (n === 2) { abe.hand = [7, -15]; sarah.x = v > 2 ? COURT - 30 : TENTS + 60; sarah.look = 'down'; }
    if (n >= 3 && n <= 7) { delete abe.x; sarah.x = COURT + 66; sarah.dir = -1; sarah.look = n === 7 ? 'up' : 'down'; }
    if (n >= 8 && n <= 13) { abe.x = COURT - 20; abe.dir = 1; sarah.x = COURT + 66; sarah.dir = -1; }
    if (n === 11) Object.assign(abe, { pose: 'kneel', look: 'down' });
    if (n === 12) { abe.hand = [8, -14]; sarah.x = COURT + 10; sarah.dir = -1; }
    if (n === 13) { abe.dir = -1; abe.hand = [8, -16]; }
    if (n >= 14) { abe.x = n === 17 ? COURT - 40 : TENTS + 60; sarah.x = n >= 17 ? TENTS + 20 : TENTS + 44; sarah.dir = 1; }
    if (n === 16) { sarah.x = TENTS + 120; sarah.look = 'down'; }
    if (n === 17) Object.assign(abe, { pose: 'kneel', look: 'up', dir: 1 });
    if (n === 18) abe.x = TENTS + 70;
    if (abe.x !== undefined) at.abraham = abe;
    at.sarah = sarah;
    // Abimelech: asleep and dreaming in his chamber (3-7), then in his court
    const king = { person: 'abimelech', x: ROOM + 4, dir: 1 };
    if (n <= 2) { king.x = COURT + 40; king.dir = -1; if (n === 2) king.hand = [7, -14]; }
    else if (n === 3) Object.assign(king, { pose: 'lie' });
    else if (n === 4) Object.assign(king, { pose: 'kneel', look: 'up' });
    else if (n === 5) Object.assign(king, { pose: 'raise', look: 'up' });
    else if (n === 6) Object.assign(king, { pose: 'kneel', look: 'down' });
    else if (n === 7) Object.assign(king, { pose: 'kneel', look: 'up', hand: [6, -14] });
    else if (n <= 13) Object.assign(king, { x: n >= 10 ? COURT + 4 : COURT + 20, dir: -1, pose: n === 8 ? 'raise' : 'stand', hand: n === 9 ? [8, -14] : n === 10 ? [7, -10] : null, look: n === 12 ? 'down' : 'ahead' });
    else Object.assign(king, { x: n === 15 ? TENTS + 150 : n === 16 ? TENTS + 150 : COURT + 20, dir: -1, hand: n === 15 ? [8, -18] : n === 16 ? [7, -12] : null, pose: n === 17 || n === 18 ? 'stand' : 'stand' });
    at.king = king;
    // servants of the court (2 and 8-16)
    if (n === 2) { at.s1 = { person: 'egyptian', x: v > 2 ? COURT - 10 : TENTS + 76, dir: v > 2 ? 1 : -1 }; }
    if (n >= 8 && n <= 13) ['s1', 's2', 's3'].forEach((k, i) => { at[k] = { person: ['egyptian', 'son2', 'jabal'][i], x: COURT + 70 + i * 16, dir: -1, look: n === 8 ? 'down' : 'ahead', pose: n === 8 && i === 1 ? 'kneel' : 'stand' }; });
    if (n === 14) ['s1', 's2', 's3'].forEach((k, i) => { at[k] = { person: ['egyptian', 'son2', 'jabal'][i], x: TENTS + 100 + i * 16, dir: -1 }; });
    if (n === 14) at.m1 = { person: 'daughter2', x: TENTS + 150, dir: -1 };
    // the queen and her maids, healed (17-18)
    if (n >= 17) { at.queen = { person: 'milcah', x: COURT + 40, dir: -1, hold: n === 18 ? 'baby' : null, hand: n === 18 ? [3, -15] : null, smile: n === 18 }; at.m1 = { person: 'daughter2', x: COURT + 58, dir: -1, look: n === 18 ? 'down' : 'ahead' }; }
    return at;
  }

  // The king's house, open at the front: a bedchamber, a painted wall, columns and a court.
  function paintHouse(k) {
    const L = k.layer(HOUSE_W, 64);
    const wall = (x, y) => { const n = vnoise(x * 0.3, y * 0.3, 201) + bayer(x, y) * 0.15; return n > 0.7 ? PAL.sand[0] : n > 0.35 ? 0xe8d8bc : PAL.sand[1]; };
    L.rect(0, 10, L.w, L.h - 10, wall); // back wall, whitewashed
    for (let x = 4; x < L.w - 4; x++) { L.put(x, 26, (x >> 2) % 2 ? PAL.terra[2] : 0x2a2030); L.put(x, 27, PAL.terra[3]); if ((x >> 3) % 3 === 0) L.put(x, 25, PAL.terra[2]); } // a painted band
    L.rect(0, 4, L.w, 6, (x, y) => (y === 4 ? PAL.wood[0] : (x >> 1) % 3 === 0 ? PAL.wood[3] : PAL.wood[2])); // roof beams
    L.rect(0, 0, L.w, 4, (x, y) => (y === 0 ? PAL.sand[0] : PAL.sand[2])); // the roof
    for (const cx of [2, 80, 150, L.w - 4]) L.rect(cx, 10, 3, L.h - 10, (x, y) => (x === cx ? PAL.wood[1] : PAL.wood[3])); // columns
    L.rect(82, 10, 4, L.h - 10, (x) => PAL.terra[1]); // the chamber's wall
    // the king's bed
    L.rect(ROOM - HOUSE_X - 20, L.h - 7, 50, 3, PAL.wood[2]); L.rect(ROOM - HOUSE_X - 20, L.h - 9, 50, 2, (x) => ((x >> 2) % 2 ? 0x6a4a7a : 0x8a5a8a));
    L.rect(ROOM - HOUSE_X - 18, L.h - 4, 2, 4, PAL.wood[3]); L.rect(ROOM - HOUSE_X + 27, L.h - 4, 2, 4, PAL.wood[3]);
    L.rect(0, L.h - 1, L.w, 1, PAL.stone[2]); // the floor
    // the gate of the court on the right, with a window
    L.rect(L.w - 30, 34, 10, 8, 0x2a1c1c);
    return L;
  }

  D.scene({
    id: 'gerar',
    textArea: 'top',
    verses: {
      '20:1': 'The dry south country near Gerar. Abraham and Sarah pitch their tents on the edge of the town.',
      '20:2': 'Abraham calls Sarah his sister, and the king’s servant leads her away into the house of Abimelech.',
      '20:3': 'Night under the moon. In his bedchamber the king sleeps, and a light comes down over him.',
      '20:4': 'He wakes on his knees, looking up into the light.',
      '20:5': 'He lifts his hands: he did it in innocence.',
      '20:6': 'He bows his head as the light answers him.',
      '20:7': 'He looks up again; in her room nearby, Sarah lifts her head.',
      '20:8': 'Dawn. Abimelech rises and calls his servants into the court; they shrink back, afraid.',
      '20:9': 'Abraham is brought before the king, who points at him.',
      '20:10': 'What did you see, the king asks, his hand held out.',
      '20:11': 'Abraham bows his head: he thought there was no fear of God in this place.',
      '20:12': 'He gestures toward Sarah: she is his sister, his father’s daughter, and his wife.',
      '20:13': 'He turns and points far away, back the way they have wandered.',
      '20:14': 'Noon. Sheep, oxen and servants are led out to Abraham’s tents, and Sarah is given back to him.',
      '20:15': 'Abimelech stretches out his arm over all the land: dwell where you please.',
      '20:16': 'A box of silver shines at Sarah’s feet as the king speaks to her.',
      '20:17': 'Evening. Abraham kneels and prays, and a light rests over the king’s house.',
      '20:18': 'In the court the queen holds a newborn child, healed.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'dry', HORIZON - 4, HORIZON, { seed: 201, color: (x, wy, d, n) => (d < 1 ? PAL.sand[0] : n > 0.55 ? PAL.sand[1] : h2(x, wy) < 0.04 ? PAL.green[4] : h2(x + 7, wy) < 0.05 ? PAL.terra[1] : PAL.sand[2]) });
      const far = k.layer(1000, 30); D.paintHills(far, true, { phase: 3.3, ripple: 0.02 });
      const hills = k.layer(900, 26); D.paintHills(hills, false, { phase: 1.2, ripple: 0.03, height: 16, color: (x, y) => (vnoise(x * 0.06, y * 0.2, 202) > 0.5 ? PAL.sand[1] : PAL.sand[2]) });
      const house = paintHouse(k);
      // town houses behind the palace
      const town = k.layer(520, 40);
      for (let i = 0; i < 14; i++) { const x = i * 36 + Math.floor(h2(i, 203) * 10), w = 22 + Math.floor(h2(i, 204) * 12), h = 14 + Math.floor(h2(i, 205) * 22); town.rect(x, town.h - h, w, h, (xx, y) => (y === town.h - h ? PAL.sand[0] : xx === x + w - 1 ? PAL.stone[2] : PAL.stone[1])); town.rect(x + 4, town.h - h + 5, 3, 3, 0x3a2c2c); }
      const tents = [0, 1].map(() => { const L = k.layer(34, 22); for (let y = 0; y < L.h; y++) { const half = 3 + (y / L.h) * 14; for (let x = Math.round(17 - half); x <= 17 + half; x++) L.put(x, y, (x >> 2) % 2 ? 0x3a302c : 0x4a3e36); } L.rect(14, L.h - 8, 6, 8, 0x1c1418); return L; });
      const acacia = D.paintTree(k, 'olive', 206, 0.9, [0xa8a878, 0x868a5e, 0x6a7048, 0x4c5236]);
      return { ground, far, hills, house, town, tents, acacia, stars: D.makeStars(240, 700, 170), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), 5));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      if (night < 0.45) D.drawSun(f, sx, sy);
      D.drawStars(f, t, A.stars, night);
      // the moon over the house (20:3-7)
      const moon = s.track('moon', n >= 3 && n <= 7 ? 1 : 0, 2);
      if (moon > 0.01) { const M = f.at(0.04, { sky: true, reveal: moon }); for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) { const r = Math.hypot(dx, dy); if (r <= 6.5 && Math.hypot(dx - 3, dy - 1) > 5) M.put(270 + dx, 40 + dy, r < 4 ? PAL.cream : PAL.stone[0]); } }

      f.layer(A.far, 0.3, { y: HORIZON - 28 });
      f.layer(A.hills, 0.55, { y: HORIZON - 22 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });
      f.layer(A.town, 0.85, { x: 260, y: FEET - A.town.h - 30 });
      f.layer(A.tents[0], 1, { x: TENTS - 30, y: FEET - 21 });
      f.layer(A.tents[1], 1, { x: TENTS + 4, y: FEET - 21 });
      f.layer(A.acacia, 1, { x: 250 - A.acacia.w / 2, y: FEET - A.acacia.h + 2 });
      f.layer(A.house, 1, { x: HOUSE_X, y: FEET - A.house.h + 1 });
      const P = f.at(1);
      // lamps in the house at night and at dusk
      const lamps = s.track('lamps', n >= 3 && n <= 7 ? 1 : n >= 17 ? 0.8 : 0, 2);
      if (lamps > 0.01) for (const x of [ROOM + 30, COURT + 64]) { P.glow(x, FEET - 18, [1, 0.62, 0.26], lamps); P.glow(x, FEET - 19, [1, 0.86, 0.5], lamps * (0.8 + 0.2 * Math.sin(t * 6 + x))); P.rect(x - 1, FEET - 17, 3, 17, PAL.wood[3]); f.light(x, FEET - 18, 30, lamps * 0.6, 1); }
      // the flocks and herds given to Abraham (20:14 on)
      const flock = s.track('flock', n >= 14 ? 1 : 0, 2);
      for (let i = 0; i < 7; i++) {
        const home = TENTS + 130 + i * 15, x = Math.round(flock >= 0.99 ? home : COURT - 40 + (home - COURT + 40) * flock);
        if (n >= 14 || flock > 0.01) D.creature(P, i % 3 === 2 ? 'ox' : 'sheep', x, FEET + 4 + (i % 2) * 4, { dir: -1, frame: flock < 0.99 ? t * 5 + i : 0, pose: flock >= 0.99 && i % 2 ? 'graze' : undefined });
      }
      // the silver laid before Sarah (20:16)
      const silver = s.track('silver', n >= 16 ? 1 : 0, 1.5);
      if (silver > 0.01) { const S = f.at(1, { reveal: silver }).as('silver'); S.rect(TENTS + 128, FEET - 5, 8, 5, (x, y) => (y === FEET - 5 ? PAL.wood[1] : PAL.wood[2])); for (let i = 0; i < 4; i++) S.glow(TENTS + 129 + i * 2, FEET - 6, [0.9, 0.92, 0.95], 0.5 + 0.3 * Math.sin(t * 3 + i)); }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET, walk: () => (n === 2 || n === 14 ? { pace: 50, max: 4 } : {}) });

      // the light of the dream (20:3-7) and the light over the house after Abraham prays (20:17-18)
      A.dream = s.track('dream', n >= 3 && n <= 7 ? (n === 6 ? 1.3 : 1) : 0, 2);
      if (A.dream > 0.01) f.light(ROOM + 4, FEET - 40, 46, A.dream * 0.8, 1);
      A.bless = s.track('bless', n >= 17 ? 1 : 0, 3);
      if (A.bless > 0.01) f.light(COURT, FEET - 40, 120, A.bless * 0.5, 1);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.dream > 0.01) {
        const cx = f.sx(ROOM + 4, 1);
        for (let i = 0; i < 26; i++) { const k = ((t * 0.25 + h2(i, 1)) % 1), y = FEET - 70 + k * 50, x = cx + (h2(i, 2) - 0.5) * 30 * (1 - k * 0.5); f.add(x, y, 0.5 * A.dream * (1 - k), 0.46 * A.dream * (1 - k), 0.3 * A.dream * (1 - k)); }
      }
      if (A.bless > 0.01) for (let i = 0; i < 20; i++) { const a = t * 0.3 + i * 0.9; f.add(f.sx(COURT, 1) + Math.cos(a) * (40 + i * 3), FEET - 60 + Math.sin(a * 1.2) * 14, 0.3 * A.bless, 0.28 * A.bless, 0.18 * A.bless); }
      // dust blowing across the dry ground by day
      if (A.n <= 2 || (A.n >= 14 && A.n <= 16)) for (let i = 0; i < 30; i++) f.blend(((h2(i, 4) * 520 + t * 22) % 520) - 20, HORIZON + 10 + h2(i, 5) * 60, PAL.sand[0], 0.25);
    },
  });
})(globalThis.Diorama);
