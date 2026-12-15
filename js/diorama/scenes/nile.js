// Exodus 2. The Nile runs across the front of the picture, green-brown and slow, with papyrus along its
// edge. On the near bank, a Levite's hut under palms, where a son is born and hidden by lamplight; the
// flags where his mother lays the little ark, and his sister watching. Downstream, the white bathing
// steps and canopy of Pharaoh's daughter, who draws him out of the water and calls him Moses. Beyond,
// a brickyard where Moses, grown, sees an Egyptian strike a Hebrew. Then the land gives way to the red
// mountains of Midian: a well with stone troughs, the priest's daughters and their flock, his tent, a
// wife and a son for the stranger. Last, night by the river, the people crying out, and a light from
// heaven coming down to them.
// Its own: the water. We look from the river itself, through papyrus taller than anyone, and whatever
// happens on the bank happens again upside down below it. Midian has none: rose sand, and great bare
// rocks standing up out of it like ships.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 1740;
  const HORIZON = 150;
  const FEET = 204;
  const SHORE = 212; // the river runs from here to the bottom of the picture
  const RIVER_END = 1070;
  const HUT = 90, ARK = 304, STEPS = 600, YARD = 860, WELL = 1250, TENT = 1490;

  const SKIES = {
    rose: { cols: [0x4c5a8c, 0x9a90b0, 0xe4b4a8, 0xf8d4b4, 0xfff0dc], amb: [1.0, 0.9, 0.86] },
    lamp: { cols: [0x0a0c22, 0x121838, 0x1e2650, 0x2a325a, 0x363e64], amb: [0.42, 0.44, 0.62] },
    river: { cols: [0x4a82c4, 0x7ca8d8, 0xb4d0e0, 0xdce8e0, 0xf0f2e4], amb: [1.02, 1.02, 0.96] },
    heat: { cols: [0x8aa0b8, 0xc0c4c0, 0xe8dcc0, 0xf4e4c0, 0xfcf0d8], amb: [1.12, 1.02, 0.86] },
    flight: { cols: [0x6a5a80, 0xb08088, 0xe0a07c, 0xf0bc88, 0xfcdcac], amb: [1.04, 0.86, 0.74] },
    midian: { cols: [0x5a7ab4, 0x9aaccc, 0xe0ccb4, 0xf0d4b0, 0xfce4c4], amb: [1.06, 0.96, 0.86] },
    dusk: { cols: [0x2a2a58, 0x5a4a74, 0xa86a7a, 0xd88a74, 0xf0b07c], amb: [0.86, 0.72, 0.7] },
    night: { cols: [0x04061a, 0x0a1030, 0x141c46, 0x1c2650, 0x242e58], amb: [0.36, 0.4, 0.6] },
    mercy: { cols: [0x2a2c5c, 0x5a5480, 0xb08a8c, 0xe8b48c, 0xfcdca4], amb: [0.9, 0.82, 0.76] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n === 1 ? 'rose' : n === 2 ? 'lamp' : n <= 10 ? 'river' : n <= 14 ? 'heat' : n === 15 ? 'flight' : n <= 20 ? 'midian' : n <= 22 ? 'dusk' : n === 23 ? 'night' : 'mercy');
  const SUN = { rose: [60, 140], lamp: [300, 320], river: [400, 40], heat: [700, 20], flight: [1300, 140], midian: [1200, 50], dusk: [1500, 150], night: [300, 320], mercy: [240, 150] };
  const CAM = (n) => (n <= 2 ? 0 : n <= 4 ? 110 : n <= 10 ? 260 : n <= 14 ? 600 : n === 15 ? 1080 : n <= 17 ? 1080 : n <= 22 ? 1220 : 60);

  const START = { amram: HUT + 30, mother: HUT + 14, miriam: 210, princess: STEPS + 40, maid1: STEPS + 64, maid2: STEPS + 84, moses: 780, egyptian: YARD + 20, heb1: YARD + 40, heb2: YARD + 60, reuel: TENT, zipporah: TENT - 40, sh1: 1120, sh2: 1140, sh3: 1160 };
  const DAUGHTERS = ['zipporah', 'daughter', 'daughter2', 'milcah', 'shemwife', 'hamwife', 'japhethwife'];

  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    if (n === 1) { at.amram = { x: HUT + 34, dir: -1, hand: [6, -12], smile: true }; at.mother = { person: 'jochebed', x: HUT + 18, dir: 1, hand: [6, -12], smile: true }; }
    if (n === 2) at.mother = { person: 'jochebed', x: HUT + 20, dir: 1, pose: 'sit', hold: 'baby', hand: [3, -15], look: 'down' };
    if (n === 3) at.mother = { person: 'jochebed', x: ARK - 14, dir: 1, pose: v < 2 ? 'stand' : 'kneel', hold: v < 2 ? 'baby' : null, hand: v < 2 ? [3, -15] : [8, -4], look: 'down' };
    if (n >= 2 && n <= 10 || n >= 23) at.miriam = { x: n === 2 ? HUT + 40 : n <= 4 ? 220 : n <= 6 ? 236 : n === 7 ? ARK + 4 : n === 8 ? (v < 2 ? ARK : HUT + 50) : ARK + 6, dir: n === 8 && v >= 2 ? -1 : 1, look: n === 4 ? 'ahead' : 'ahead', hand: n === 7 ? [7, -16] : null, smile: n === 9 || n === 10 };
    if (n >= 23) delete at.miriam;
    if (n >= 5 && n <= 10) {
      at.princess = { x: n === 5 ? STEPS + 10 : n === 10 ? STEPS - 10 : ARK + 34, dir: -1, hold: n === 6 || n === 7 || n === 8 ? 'baby' : null, hand: n === 5 ? [7, -16] : n === 6 || n === 7 || n === 8 ? [3, -15] : n === 9 ? [7, -10] : n === 10 ? [6, -18] : null, look: n === 6 ? 'down' : 'ahead', smile: n === 10 };
      at.maid1 = { person: 'egyptian', x: n === 5 ? lerp(STEPS - 20, ARK + 12, clamp(v / 4, 0, 1)) : ARK + 58, dir: -1, hold: n === 5 && v > 4 ? 'baby' : null, hand: n === 5 && v > 3.6 ? [7, -6] : null };
      at.maid2 = { person: 'egyptian', x: n === 5 ? STEPS + 36 : ARK + 76, dir: -1 };
    }
    if (n >= 8 && n <= 10) at.mother = { person: 'jochebed', x: n === 8 ? (v < 2 ? HUT + 14 : HUT + 30) : n === 9 ? ARK + 10 : STEPS - 36, dir: n === 8 ? -1 : 1, hold: n === 9 ? 'baby' : null, hand: n === 9 ? [3, -15] : null, smile: n === 9 };
    if (n >= 11 && n <= 15) {
      at.moses = { x: n === 11 ? 790 : n === 12 ? (v < 2.6 ? 830 : YARD + 22) : n <= 14 ? 810 : 1232, dir: n === 12 && v < 2.6 ? (Math.sin(s.now * 2) > 0 ? 1 : -1) : 1, look: n === 11 ? 'ahead' : n === 14 ? 'down' : 'ahead', pose: n === 12 && v >= 2.6 ? 'work' : n === 15 ? 'sit' : 'stand', hand: n === 13 ? [8, -14] : null, frame: s.now * 3 };
      if (n === 11 || n === 12 && v < 2.6) at.egyptian = { person: 'taskmaster', x: YARD + 20, dir: 1, pose: n === 11 ? 'raise' : 'stand', hold: 'staff' };
      if (n === 11) at.heb1 = { person: 'son', x: YARD + 42, dir: -1, pose: 'kneel', look: 'down' };
      if (n === 13 || n === 14) { at.heb1 = { person: 'son', x: 850, dir: 1, pose: n === 13 ? 'raise' : 'stand', hand: n === 14 ? [8, -14] : null, look: n === 14 ? 'ahead' : 'down' }; at.heb2 = { person: 'son2', x: 868, dir: -1, pose: n === 13 ? 'kneel' : 'stand', look: 'down' }; if (n === 14) at.heb1.dir = -1; }
    }
    if (n >= 16) {
      const atWell = n <= 17, atTent = n >= 18 && n <= 22;
      if (n >= 16) at.moses = { x: n === 16 ? WELL - 18 : n === 17 ? WELL + 8 : n === 18 || n === 19 ? WELL - 18 : n === 20 ? WELL - 6 : TENT - 60, dir: n >= 20 ? 1 : 1, pose: n === 16 ? 'sit' : n === 17 ? 'raise' : n <= 19 ? 'sit' : 'stand', look: n === 16 ? 'down' : 'ahead', smile: n >= 21 };
      if (n === 22) Object.assign(at.moses, { x: TENT - 56, pose: 'kneel', look: 'up', dir: 1 });
      if (n === 17) Object.assign(at.moses, { pose: 'reach', hold: 'jar', hand: [7, -10], dir: 1 });
      if (n >= 23) delete at.moses;
      if (atWell || atTent) {
        DAUGHTERS.forEach((p, i) => {
          if (n >= 21 && i > 0) return;
          const k = i === 0 ? 'zipporah' : `d${i}`;
          const x = atWell ? (n === 17 ? WELL + 40 + i * 12 : WELL + 22 + i * 12) : n === 21 || n === 22 ? TENT - 40 : TENT - 30 - i * 12;
          at[k] = { person: p, x, dir: atWell ? -1 : n === 19 ? -1 : 1, figure: i === 0 ? undefined : 'crowd', hold: n === 16 && i % 2 === 0 ? 'jar' : null, hand: n === 16 && i % 2 === 0 ? [3, -15] : n === 19 && i < 3 ? [7, -16] : null, look: n === 17 ? 'down' : 'ahead', smile: n >= 21 };
          if (n === 20 && i === 1) { at[k].x = WELL + 40; at[k].dir = -1; }
          if (n === 22 && i === 0) Object.assign(at[k], { hold: 'baby', hand: [3, -15], look: 'down' });
        });
      }
      if (n === 17) ['sh1', 'sh2', 'sh3'].forEach((k, i) => (at[k] = { person: ['ham', 'cainan', 'jared'][i], figure: 'crowd', x: 1120 + i * 20 - clamp(v / 4, 0, 1) * 60, dir: v > 1.5 ? -1 : 1, hold: 'staff', pose: v > 1.5 ? 'walk' : 'stand', frame: s.now * 3 }));
      if (atTent || n === 18) at.reuel = { x: TENT + 6, dir: -1, old: true, hand: n === 18 || n === 20 ? [7, -16] : n === 21 ? [6, -10] : null, look: 'ahead', smile: n >= 21 };
    }
    return at;
  }

  // Moses as a little boy (2:10), about half a person tall, in red.
  function child(P, x, y, dir) {
    P = P.as('moses');
    const C = D.PEOPLE.jochebed.skin, cloth = [0xd85a4a, 0xb04436];
    const at = (dx, dy, c) => P.put(x + dir * dx, y + dy, c);
    at(-1, -1, C[2]); at(1, -1, C[2]);
    for (let dy = -7; dy <= -2; dy++) for (let dx = -2; dx <= 1; dx++) at(dx, dy, dx === 1 ? cloth[0] : cloth[1]);
    for (let dy = -12; dy <= -8; dy++) for (let dx = -2; dx <= 1; dx++) at(dx, dy, dx === 1 ? C[0] : C[1]);
    at(-2, -12, 0x3a2620); at(-1, -12, 0x3a2620); at(0, -12, 0x3a2620); at(-2, -11, 0x3a2620);
    at(1, -10, 0x24161a); at(2, -5, C[1]);
  }

  // the palace landing: white stairs going down into the river under a painted pavilion
  function paintSteps(k) {
    const L = k.layer(190, 140), W = [0xfffaf0, 0xe8dccc, 0xc0b0a8, 0x94868c];
    for (let y = 22; y < 92; y++) for (let x = 24; x < 166; x++) if (y < 84 || x % 30 < 15) L.put(x, y, [0x4c8c98, 0x3c7484, 0x2c5c70][clamp(Math.floor(vnoise(x / 14, y / 10, 431) * 2 + bayer(x, y) * 0.7), 0, 2)]); // a blue hanging
    L.rect(10, 4, 170, 5, (x, y) => (y === 4 ? 0xfff0c0 : 0xd8a850)); L.rect(14, 9, 162, 10, (x) => ((x >> 2) % 3 === 0 ? 0xc04c3c : (x >> 2) % 3 === 1 ? 0xf4e8d0 : 0x2c7c80)); L.rect(10, 19, 170, 3, 0xd8a850);
    for (const cx of [22, 64, 126, 168]) { for (let y = 22; y < 92; y++) { const w = 5 + (y < 34 ? (34 - y) * 0.5 : 0); for (let d = -w; d <= w; d++) L.put(cx + d, y, y < 34 ? (D.mod(d, 3) < 1 ? 0x2c6c4c : 0x64a878) : W[d < -1 ? 0 : d < 2 ? 1 : d < 4 ? 2 : 3]); } L.rect(cx - 7, 88, 14, 4, W[1]); }
    for (let i = 0; i < 11; i++) L.rect(i * 2, 92 + i * 5, 190 - i * 4, 5, (x, y) => (y === 92 + i * 5 ? W[0] : x > 182 - i * 4 ? W[2] : W[1]));
    return L;
  }

  function paintHut(k) {
    const L = k.layer(82, 62);
    D.paintHouse(L, 4, 61, { w: 60, h: 40, cols: [0xe8cca4, 0xc8a480, 0xa07c60, 0x705448], side: 12, windows: [[48, 10]], door: 14, doorH: 25, beams: false, seed: 432 });
    for (let x = 0; x < 80; x++) for (let y = 0; y < 13 - Math.abs(x - 40) * 0.12; y++) L.put(x, 22 - y, h2(x, y >> 1) < 0.3 ? 0x8c8450 : (x * 3 + y) % 7 < 2 ? 0xe0cc88 : 0xb8a464); // thatch
    return L;
  }

  function paintWell(k) {
    const L = k.layer(150, 34), C = [0xfce0cc, 0xd8ac98, 0xa87c74, 0x745058];
    const rough = (x0, y0, w, h) => L.rect(x0, y0, w, h, (x, y) => (y === y0 ? C[0] : (y - y0) % 6 === 5 || (x + Math.floor((y - y0) / 6) * 5) % 11 === 0 ? C[3] : C[clamp(Math.floor(0.6 + ((x - x0) / w) * 1.5 + vnoise(x / 3, y / 3, 433) * 0.8), 0, 3)]));
    rough(4, 12, 40, 21); L.ellipse(24, 12, 20, 5, C[0]); L.ellipse(24, 12, 15, 3, 0x2c2028);
    for (const x of [56, 106]) { rough(x, 22, 40, 10); L.rect(x + 3, 22, 34, 4, (xx, y) => (y === 22 ? 0xbcdce4 : 0x5c94a8)); }
    return L;
  }
  D.scene({
    id: 'nile',
    textArea: 'top',
    verses: {
      '2:1': 'Rose morning by the Nile. At a reed-roofed hut, a man of Levi takes a daughter of Levi by the hand.',
      '2:2': 'Night. She sits at the door with her goodly son, hidden by lamplight, as the moon wastes and fills again.',
      '2:3': 'Day. She carries him to the river and lays the little ark of bulrushes in the flags.',
      '2:4': 'His sister stands afar off, watching it rock among the reeds.',
      '2:5': 'Pharaoh’s daughter comes down the white steps to wash; she sees the ark, and her maid wades to fetch it.',
      '2:6': 'She opens it and holds the weeping babe, and has compassion on him.',
      '2:7': 'His sister comes up and speaks: shall I call a nurse of the Hebrew women?',
      '2:8': 'Go: and the girl runs home to call the child’s mother.',
      '2:9': 'The mother takes her own son to nurse, and smiles.',
      '2:10': 'The child, grown a little, is brought to the steps; Pharaoh’s daughter lifts her hand: his name is Moses.',
      '2:11': 'A hot day in the brickyard. Moses, grown, sees an Egyptian strike a Hebrew.',
      '2:12': 'He looks this way and that; then he kneels and hides the Egyptian in the sand.',
      '2:13': 'The next day two Hebrews strive together; Moses holds out his hand to stop them.',
      '2:14': 'Who made thee a prince and a judge over us? Moses looks down, afraid.',
      '2:15': 'He flees east into Midian, under red mountains, and sits down by a well.',
      '2:16': 'The priest of Midian’s seven daughters come with jars and fill the troughs for their flock.',
      '2:17': 'Shepherds drive them off; Moses stands up, drives the shepherds away, and draws water for the flock.',
      '2:18': 'The daughters come home to Reuel’s tent; he lifts his hand: so soon?',
      '2:19': 'They point back toward the well: an Egyptian delivered us.',
      '2:20': 'Call him, that he may eat bread. One daughter runs back to the well.',
      '2:21': 'Dusk at the tent. Moses stands content with Reuel, and Zipporah is given to him.',
      '2:22': 'She bears a son, Gershom: a stranger in a strange land.',
      '2:23': 'Night by the Nile in Egypt. The children of Israel kneel and cry out under the bondage.',
      '2:24': 'God hears: a light comes down from heaven over them.',
      '2:25': 'And God looks upon them; the dawn breaks rose over the river.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 126);
      const BANK = [0xc0cc88, 0x94b05c, 0x6c9048, 0x4c7040], YARD = [0xe4cca0, 0xccac80, 0xac8c68], ROSE = [0xf4d0b8, 0xe8b498, 0xd4947c, 0xb87468, 0x945858];
      const shore = (x) => SHORE + Math.sin(x / 33) * 2 + Math.sin(x / 13) * 1.3 + Math.max(0, x - RIVER_END + 70) ** 1.6 * 0.12;
      const edge = (x, y) => (vnoise(x / 20, y / 7, 403) - 0.5) * 70 + (bayer(x, y) - 0.5) * 20;
      D.paintLand(ground, {
        top: 144, line: (x) => (x < 980 ? 160 : 160 - Math.sin(clamp((x - 980) / 240, 0, 1) * 1.57) * 6 + Math.sin(x / 50) * 2), seed: 401,
        cols: (x, y) => { const e = x + edge(x, y); return e > 1010 ? ROSE : e > 735 ? YARD : BANK; },
        marks: [['grass', 8, [0xc8d488, 0x80a04c, 0x405c38], (x) => x < 740], ['clod', 2, [0xf0dcb4, 0, 0x94785c], (x) => x > 760 && x < 1000], ['ripple', 2.5, [0xfce4d0, 0, 0xb87868], (x) => x > 1040]],
        over: (x, y) => { const d = y - shore(x); return x < RIVER_END + 60 && d > 0 ? false : x < RIVER_END + 40 && d > -4 ? (d > -2 ? 0x4c4034 : 0x84684c) : null; },
      });
      // the far bank's palms and the desert edge; then the rocks of Midian, sheer sided
      const delta = k.layer(520, 40);
      for (let x = 0; x < delta.w; x++) { const top = 18 + Math.sin(x / 34) * 4 + Math.sin(x / 11); for (let y = Math.round(top); y < 40; y++) delta.put(x, y, y < top + 6 ? (y < top + 1 ? 0xf8e4c0 : 0xe4ccac) : vnoise(x / 4, 2, 434) * 14 + 22 > y ? 0xd4c498 : bayer(x, y) < 0.5 ? 0x8ca478 : 0x7c986c); }
      const jebel = (seed, base, tall, len) => (x) => { const n = vnoise(x / len, 1, seed), m = vnoise(x / (len * 0.35), 2, seed + 1); return base - tall * D.smooth(clamp((n - 0.42) * 7, 0, 1)) * (0.7 + m * 0.4) - vnoise(x / 7, 3, seed) * 3; };
      const rocksFar = k.layer(760, 110); D.paintRange(rocksFar, { ridge: jebel(435, 106, 66, 46), cols: [0xe8b8ac, 0xcc9498, 0xac7888, 0x8c6078], grain: 8, foot: 0xe8c0b0, seed: 435 });
      const rocks = k.layer(1200, 140); D.paintRange(rocks, { ridge: (x) => (x < 560 ? 140 : jebel(436, 137, 112, 58)(x)), cols: [0xf0a888, 0xcc7864, 0x9c5458, 0x6c3c50], grain: 10, seed: 436 });
      const palms = [1.35, 1.1, 1.25, 0.8, 1.15].map((size, i) => D.paintPlant(k, 'date', 410 + i, size));
      const reeds = [0, 1, 2].map((i) => D.paintPlant(k, 'papyrus', 440 + i, 1.1 + i * 0.35));
      const tent = D.paintTent(k, { w: 120, h: 56, poles: 4, cols: [0xb48c64, 0x8c6448, 0x644434], stripe: 0xe8d0a8, open: [0.3, 0.78] });
      return { ground, delta, rocksFar, rocks, palms, reeds, hut: paintHut(k), steps: paintSteps(k), well: paintWell(k), tent, stars: D.makeStars(300, 900, 140), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), v = s.vt, sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), n === 15 ? 7 : 4));
      f.haze = sky === 'heat' ? 0.15 : 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      f.wash = 0.7;
      const red = s.track('red', n >= 15 && n <= 22 ? 1 : 0, 3);
      if (night < 0.45) D.shine(f, sx - f.camX * 0.04, sy); else D.overcast(f);
      D.drawStars(f, t, A.stars, night);
      // the moon, wasting and filling again through the three months she hid him (2:2)
      if (n === 2) D.moon(f, 320, 46, 0.55 + 0.45 * Math.cos(v * 0.5), 10);

      f.layer(A.delta, 0.2, { y: HORIZON - 26, reveal: 1 - red });
      f.layer(A.rocksFar, 0.25, { y: HORIZON - 88, reveal: red });
      f.layer(A.rocks, 0.6, { y: HORIZON - 116, reveal: red });
      const onRiver = f.camX < RIVER_END;
      if (onRiver) D.drawSea(f, t, SHORE - 4, [0xc4dcc8, 0x6c9c90, 0x44786c, 0x2c5850], 0.1);
      f.layer(A.ground, 1, { y: 144 });
      [[24, 192], [184, 186], [470, 190], [1046, 184], [1640, 180]].forEach(([x, y], i) => D.place(f, A.palms[i], x, y));
      D.place(f, A.hut, HUT - 6, FEET - 6);
      f.layer(A.steps, 1, { x: STEPS - 36, y: SHORE + 4 - 112, clipBottom: 262 });
      D.place(f, A.well, WELL + 50, FEET - 4);
      D.place(f, A.tent, TENT + 10, FEET - 8);
      const P = f.at(1);
      // bricks stacked in the yard, and the mound of sand (2:12 on)
      for (let r = 0; r < 6; r++) for (let i = 0; i < 12 - r; i++) { const bx = YARD + 66 + i * 9 + r * 5, by = FEET - 16 - r * 5; P.rect(bx, by, 9, 5, (x, y) => (y === by ? 0xe8bc90 : x === bx || y === by + 4 ? 0x885440 : i === 11 - r ? 0x9c6850 : 0xc08c68)); }
      const mound = s.track('mound', n === 12 && v > 3 || n >= 13 && n <= 14 ? 1 : 0, 2);
      if (mound > 0.01) P.ellipse(YARD + 30, FEET, Math.round(12 * mound), Math.max(1, Math.round(4 * mound)), (x, y) => (y < FEET - 2 ? PAL.sand[0] : PAL.sand[1]));

      // the ark of bulrushes, floating in the flags (2:3-5); empty and pulled up on the bank after
      const ark = s.track('ark', n === 3 ? (v > 2 ? 1 : 0) : n >= 4 && n <= 5 ? 1 : 0, 1.2);
      if (n === 5 && v > 4) {} else if (ark > 0.01) {
        const bob = Math.round(Math.sin(t * 1.5)), ax = ARK + (n === 5 ? Math.round(clamp((v - 3.4) / 0.6, 0, 1) * 6) : 0), ay = SHORE + 6 + bob;
        const M = f.at(1, { reveal: ark }).as('ark');
        M.ellipse(ax, ay, 12, 5, (x, y) => ((x + y) % 3 === 0 ? PAL.honey[4] : y < ay ? PAL.honey[2] : PAL.honey[3]));
        M.ellipse(ax + 2, ay - 4, 8, 4, (x, y) => ((x + y) % 4 === 0 ? PAL.honey[4] : PAL.honey[1]));
      }
      if (n >= 6 && n <= 10) { const M = f.at(1); M.ellipse(ARK + 20, FEET + 2, 8, 2, PAL.honey[3]); M.rect(ARK + 14, FEET - 1, 12, 1, PAL.wood[3]); }

      // papyrus in the shallows; the nearest stands close enough to look through
      if (onRiver) {
        for (const [x, y, i] of [[254, 224, 0], [352, 230, 0], [446, 226, 1], [530, 230, 0], [30, 230, 1], [778, 232, 0], [970, 230, 1]]) D.place(f, A.reeds[i], x, y, { flat: true });
        for (const x of [20, 600, 1010]) D.place(f, A.reeds[2], x, 290, { flat: true, depth: 1.25 });
      }

      // the flock at the well (2:16-20) and the people crying in the night (2:23-25)
      if (n >= 16 && n <= 22) for (let i = 0; i < 8; i++) { const near = n <= 17; D.creature(P, 'sheep', (near ? WELL + 30 : TENT + 40) + i * 19, FEET + 14 + (i % 3) * 9, { dir: i % 2 ? 1 : -1, pose: 'graze', frame: t * 4 + i }); }
      if (n >= 23) for (let i = 0; i < 16; i++) { const x = 70 + i * 27 + Math.round(h2(i, 430) * 14); D.person(f.at(1), x, FEET + 2 - (i % 3) * 8, { who: ['son', 'daughter', 'son2', 'jochebed', 'shem', 'daughter2', 'ham', 'shemwife'][i % 8], figure: 'crowd', dir: i % 2 ? 1 : -1, pose: n === 23 ? (i % 3 ? 'kneel' : 'raise') : n === 24 ? 'raise' : i % 3 === 0 ? 'kneel' : 'stand', look: 'up' }); }

      // the boy Moses (2:10)
      if (n === 10) child(P, STEPS - 24, FEET, 1);

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET + (n >= 15 && n <= 22 ? 4 : 0), spread: n >= 15 && n <= 22 ? 14 : 5, walk: () => (n === 15 ? { pace: 70, max: 7 } : n === 8 ? { pace: 60, max: 3 } : {}) });

      // light: the lamp at the hut (2:2), the naming (2:10), and the mercy of God (2:24-25)
      if (n === 2) { D.fire(P, t, HUT + 44, FEET, 2, 8); f.light(HUT + 36, FEET - 10, 84, 0.8, 1); }
      if (n === 1) f.light(HUT + 26, FEET - 16, 40, 0.5, 1);
      if (n === 10) f.light(STEPS - 20, FEET - 10, 50, 0.6, 1);
      if (n === 21 || n === 22) { D.fire(P, t, TENT - 22, FEET + 14, 5, 16); f.light(TENT - 24, FEET + 4, 90, 0.7, 1); }
      A.mercy = s.track('mercy', n >= 24 ? 1 : 0, 3);
      if (A.mercy > 0.01) f.light(240, FEET - 30, 180, A.mercy * 0.7, 1);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // the cry going up (2:23), and the light coming down (2:24-25)
      if (n === 23) for (let i = 0; i < 30; i++) { const k = (t * 0.15 + h2(i, 1)) % 1; f.add(f.sx(40 + h2(i, 2) * 380, 1), FEET - 30 - k * 160, 0.12 * (1 - k), 0.14 * (1 - k), 0.22 * (1 - k)); }
      D.shaft(f, t, f.sx(260, 1), FEET, A.mercy, { spread: 170, lean: 70 });
      // heat shimmer in the brickyard
      if (n >= 11 && n <= 14) for (let i = 0; i < 40; i++) f.blend(((h2(i, 5) * 520 + t * 10) % 520) - 20, HORIZON + 4 + h2(i, 6) * 40 + Math.sin(t * 3 + i) * 1.5, PAL.cream, 0.25);
    },
  });
})(globalThis.Diorama);
