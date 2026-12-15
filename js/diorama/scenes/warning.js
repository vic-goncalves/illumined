// Exodus 11. Two places side by side. On the left, Goshen under the stars, its doors lit: the Hebrew
// women borrowing silver and gold from their Egyptian neighbours, and Moses honoured even by Pharaoh's
// servants. On the right, Pharaoh's great hall in the dark, closed to the sky but for a high window
// with the moon in it: columns as thick as towers, two seated colossi behind the throne, braziers.
// Moses and Aaron stand before the king and give the last warning; the firstborn of the throne and the
// girl at the mill show faintly as it is spoken; a red cry flickers on the walls. In Goshen a dog sleeps
// at a door. The servants bow, Moses goes out in great anger, and the king turns his back.
// Its own: black stone. Two colossi sit in the dark either side of the throne, too tall for the frame;
// the floor is polished like water and holds the fires upside down. One blade of moonlight comes in.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const WORLD_W = 1000;
  const HORIZON = 168;
  const FEET = 232;
  const HALL = 500, THRONE = 860, DAIS = 815, FLOOR = 214;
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
      if (n === 8) Object.assign(m, { x: v < 2.5 ? 620 : 536, dir: v < 2.5 ? 1 : -1, look: 'down' });
      if (n === 10) Object.assign(m, { x: 640, pose: 'raise', hold: null, hand: null, look: 'up' });
      Object.assign(a, { x: m.x - 24 * m.dir, dir: m.dir, hand: n === 10 ? [7, -18] : null, hold: n === 10 ? 'staff' : null });
      if (n === 8 && v >= 2.5) a.x = 560;
      at.pharaoh = { person: 'newking', x: THRONE, dir: n === 10 && v > 2 ? 1 : -1, pose: n === 6 || n === 10 ? 'stand' : 'sit', look: n === 5 ? 'down' : 'ahead', hand: n === 8 ? [8, -14] : null };
      if (n === 8) ['s1', 's2', 's3'].forEach((k, i) => (at[k] = { person: i % 2 ? 'taskmaster' : 'egyptian', x: 694 + i * 24, dir: -1, pose: 'kneel', look: 'down' }));
    }
    if (a.x !== undefined) at.aaron = a;
    at.moses = m;
    // Goshen: the women borrowing (11:2) and Egyptians honouring Moses (11:3)
    if (n === 2) { at.w1 = { person: 'daughter', x: 110, dir: 1, hand: [7, -12], smile: true }; at.w2 = { person: 'egyptwoman', x: 128, dir: -1, hold: 'jar', hand: [6, -12] }; }
    if (n === 3) { at.e1 = { person: 'egyptian', x: 270, dir: -1, pose: 'kneel', look: 'down' }; at.e2 = { person: 'egyptwoman', x: 292, dir: -1, look: 'down' }; }
    return at;
  }

  const BASALT = [0x9890ac, 0x6c6684, 0x484560, 0x2c2a40, 0x1a1828];
  // A seated king in basalt, hands on his knees, seen from the front: cx is his middle, base his feet.
  function colossus(L, cx, base) {
    const block = (x0, y0, w, h, dark) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w; L.put(cx + x0 + x, base + y0 + y, BASALT[clamp(Math.floor(0.4 + u * 2.4 + (dark || 0) + (vnoise((cx + x) / 5, (y0 + y) / 7, 611) - 0.5) * 1.2 + (y < 2 ? -1 : 0) + bayer(x, y) * 0.8), 0, 4)]); } };
    block(-46, -120, 92, 120, 1.3); // the throne block
    for (const x of [-32, 6]) { block(x, -74, 26, 70, 0); block(x - 2, -8, 30, 8, -0.4); block(x, -84, 26, 14, -0.6); }
    block(-34, -98, 68, 16, 0.2); // lap
    block(-30, -158, 60, 62, 0.2); block(-42, -156, 14, 62, 0); block(28, -156, 14, 62, 0.8); for (const x of [-34, 12]) block(x, -92, 22, 8, -0.8);
    block(-24, -206, 48, 52, 0.6); // the headcloth, striped
    for (let y = -204; y < -156; y += 5) for (const x of [-24, 16]) L.rect(cx + x, base + y, 8, 2, 0x84703c);
    block(-15, -198, 30, 38, -0.2); // the face
    for (const x of [-10, 4]) { L.rect(cx + x, base - 186, 7, 3, BASALT[4]); L.rect(cx + x - 1, base - 190, 9, 1, BASALT[3]); } L.rect(cx - 2, base - 184, 4, 9, BASALT[0]); L.rect(cx - 6, base - 170, 12, 2, BASALT[4]); L.rect(cx - 4, base - 160, 8, 18, BASALT[2]);
  }
  // Pharaoh's hall by night. The window is cut through so the sky and the moon show in it.
  function paintHall(k) {
    const W = WORLD_W - HALL, L = k.layer(W, 270), wall = [0x5c5470, 0x443e58, 0x302c44, 0x1e1c2e];
    for (let x = 0; x < W; x++) for (let y = 0; y < FLOOR; y++) {
      const row = Math.floor(y / 22), j = y % 22 === 0 || (x + (row % 2) * 24) % 48 === 0;
      L.put(x, y, wall[clamp(Math.floor(0.8 + vnoise(x / 30, y / 18, 612) * 1.5 + (100 - y) / 130 + (j ? 1 : 0) + bayer(x, y) * 0.8), 0, 3)]);
    }
    for (let x = 0; x < W; x++) for (const [y, c] of [[188, 0x84703c], [189, 0x5c4c34], [206, 0x84703c]]) L.put(x, y, c);
    colossus(L, THRONE - HALL - 82, FLOOR + 4); colossus(L, THRONE - HALL + 82, FLOOR + 4);
    for (let x = 0; x < W; x++) for (let y = FLOOR; y < 270; y++) L.put(x, y, y === FLOOR ? 0x6c6684 : D.mod((x - 250) * 30 / (y - FLOOR + 24), 30) < 0.7 || [222, 235, 254].includes(y) ? 0x14121e : vnoise(x / 40, y / 5, 613) > 0.55 ? 0x2c2a3c : 0x242232);
    // the dais and the gold throne
    const tx = THRONE - HALL;
    for (let i = 0; i < 4; i++) L.rect(tx - 46 + i * 6, FEET + 3 - i * 4, 92 - i * 12 + 14, 4, (x, y) => (y === FEET + 3 - i * 4 ? 0xb8984c : 0x4c4454));
    L.rect(tx + 8, 168, 20, 54, (x, y) => (y < 171 || x < tx + 10 ? 0xfcdc8c : (y >> 2) % 3 === 0 ? 0x2c5c70 : 0xb8843c));
    L.ellipse(tx + 18, 160, 13, 9, (x, y) => (Math.hypot(x - tx - 18, y - 160) < 5 ? 0xc84c38 : 0xfcdc8c)); // a sun disc over it
    for (let y = 44; y < 100; y++) for (let x = 88; x < 112; x++) { const rim = x < 91 || x > 108 || y < 47 || y > 96; if (rim) L.put(x, y, 0x6c6684); else L.mask[y * W + x] = 0; }
    return L;
  }

  function paintColumns(k) {
    const L = k.layer(WORLD_W - HALL, 262);
    for (const cx of [34, 186]) {
      for (let y = 0; y < 250; y++) for (let d = -25; d <= 25; d++) { const u = d / 25, rib = D.mod(Math.round(Math.asin(clamp(u, -1, 1)) * 9), 3) === 0; L.put(cx + d, y, y % 70 > 64 ? (u < 0.4 ? 0x84703c : 0x4c4030) : BASALT[clamp(Math.floor(1.2 + u * 1.9 + (rib ? 0.8 : 0) + bayer(cx + d, y) * 0.8), 0, 4)]); }
      L.rect(cx - 32, 250, 64, 10, (x, y) => (y < 252 ? BASALT[0] : x > cx + 10 ? BASALT[4] : BASALT[2]));
    }
    return L;
  }

  // the lane in Goshen: house fronts shoulder to shoulder, [x, feet row, width, height]
  const FRONTS = [[4, 206, 78, 52], [94, 200, 64, 44], [172, 207, 92, 64], [280, 201, 70, 46], [366, 206, 96, 56]];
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
      const ground = k.layer(HALL, 110);
      D.paintLand(ground, { top: 160, line: 176, seed: 601, cols: [0xa89c84, 0x948470, 0x7c6c5c, 0x64564c], marks: [['stone', 3, [0xd0c4a8, 0x948470, 0x584c48]], ['grass', 1.6, [0x9ca468, 0x74804c, 0x4c5838]]], over: (x, y) => D.trail(x, y, 234 + Math.sin(x / 40) * 3, 13, [0xb8a88c, 0xa09078], 602) });
      const fronts = FRONTS.map(([, , w, h], i) => {
        const L = k.layer(w + 10, h + 12), base = L.h - 1;
        D.paintHouse(L, 1, base, { w, h, cols: [0xe8ccac, 0xc8a482, 0xa08068, 0x705850], side: 7, windows: [[w - 16, 12]], lit: true, door: 12 + (i % 2) * 14, doorH: 30, seed: 620 + i });
        for (let y = 2; y < 28; y++) for (let x = 2; x < 10; x++) L.put(13 + (i % 2) * 14 + x, base - y, mixc(0xffc870, 0xc07038, y / 28)); // lamplight in the doorway
        return L;
      });
      const palms = [1.3, 1.1].map((size, i) => D.paintPlant(k, 'date', 610 + i, size));
      return { ground, fronts, palms, hall: paintHall(k), cols: paintColumns(k), stars: D.makeStars(420, 900, 160), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), v = s.vt, sky = skyName(n);
      D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', inHall(n) ? 510 : 10, 2.4));
      f.haze = 0.08;
      D.drawStars(f, t, A.stars, 1);
      f.wash = 0.8; D.overcast(f);
      // the moon: over the lane, and then in the high window of the hall
      D.moon(f, f.camX > 250 ? f.sx(HALL + 101, 1) : 396, f.camX > 250 ? 64 : 44, 0.8, 9);

      f.layer(A.ground, 1, { y: 160 });
      D.place(f, A.palms[0], 88, 184); D.place(f, A.palms[1], 356, 182);
      const P = f.at(1);
      [1, 3, 0, 2, 4].forEach((i) => { const [x, y] = FRONTS[i]; f.layer(A.fronts[i], 1, { x, y: y - A.fronts[i].h + 1 }); f.light(x + 19 + (i % 2) * 14, y - 8, 54, 0.5, 1); });
      // the sleeping dog (11:7)
      if (n === 7) { const D_ = P.as('dog'), dx = 210, dy = FEET - 14; D_.rect(dx, dy - 4, 10, 4, PAL.wood[1]); D_.rect(dx + 9, dy - 6, 4, 4, PAL.wood[1]); D_.put(dx + 12, dy - 7, PAL.wood[2]); D_.put(dx + 11, dy - 4, PAL.wood[3]); D_.rect(dx - 3, dy - 2, 3, 1, PAL.wood[2]); D_.rect(dx, dy - 1, 10, 1, PAL.wood[2]); }

      f.layer(A.hall, 1, { x: HALL, y: 0 });
      f.water(HALL, FLOOR, WORLD_W, 270, FLOOR, 1);
      const red = s.track('red', n === 6 ? 1 : 0, 1);
      // braziers
      if (f.camX > 20) for (const x of [HALL + 232, HALL + 404]) { const flick = 0.85 + Math.sin(t * 9 + x) * 0.08 - (n === 10 ? 0.25 : 0); P.rect(x - 2, 192, 5, 28, 0x5c4c34); P.rect(x - 8, 219, 17, 3, 0x84703c); P.ellipse(x, 190, 12, 5, (xx, y) => (y < 189 ? 0xfcdc8c : 0x84703c)); D.fire(P, t + x, x, 187, 8, 26, flick); f.light(x, 178, 130, flick * 0.8, 1); }

      // the firstborn of the throne and the maidservant at the mill, faint as they are spoken (11:5)
      const vis = s.track('vis', n === 5 ? 1 : 0, 1.5);
      if (vis > 0.01) {
        const V = f.at(1, { reveal: vis * 0.6 });
        D.person(V, THRONE + 34, FEET - 10, { who: 'son2', figure: 'vision', dir: -1 });
        V.ellipse(HALL + 262, FEET, 11, 5, PAL.stone[1]); V.ellipse(HALL + 262, FEET - 4, 8, 3, PAL.stone[0]);
        D.person(V, HALL + 246, FEET + 2, { who: 'egyptwoman', figure: 'vision', dir: 1, pose: 'work', frame: t * 3 });
      }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: (x) => feet(x) + 3, spread: 6, walk: () => (n === 8 ? { pace: 60, max: 3 } : {}) });
      f.layer(A.cols, 1.0, { x: HALL, y: 0 });

      // the LORD's word to Moses (11:1, 11:9); his anger (11:8)
      const word = s.track('word', n === 1 || n === 9 ? 1 : 0, 2);
      if (word > 0.01) f.light(220, FEET - 30, 70, word * 0.8, 1);
      if (n === 3) f.light(220, FEET - 16, 40, 0.5, 1);
      A.red = red; A.n = n;
    },

    post(f, s, A) {
      const t = s.now;
      // moonlight falling from the window across the floor
      if (f.camX > 250) D.shaft(f, t, f.sx(HALL + 150, 1), 246, 0.8, { spread: 34, lean: -62, color: 0xb8c8f0 });
      if (A.red > 0.01) for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) { const g = A.red * (0.12 + 0.08 * Math.sin(t * 6 + x * 0.02 + y * 0.03)); f.add(x, y, g, g * 0.1, g * 0.1); }
      if (A.n === 10) for (let i = 0; i < 20; i++) { const k = (t * 0.5 + h2(i, 1)) % 1; f.add(f.sx(640 + (h2(i, 2) - 0.5) * 40, 1), FEET - 30 - k * 50, 0.4 * (1 - k), 0.36 * (1 - k), 0.2 * (1 - k)); }
    },
  });
})(globalThis.Diorama);
