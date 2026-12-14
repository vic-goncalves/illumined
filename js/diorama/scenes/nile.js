// Exodus 2. The Nile runs across the front of the picture, green-brown and slow, with papyrus along its
// edge. On the near bank, a Levite's hut under palms, where a son is born and hidden by lamplight; the
// flags where his mother lays the little ark, and his sister watching. Downstream, the white bathing
// steps and canopy of Pharaoh's daughter, who draws him out of the water and calls him Moses. Beyond,
// a brickyard where Moses, grown, sees an Egyptian strike a Hebrew. Then the land gives way to the red
// mountains of Midian: a well with stone troughs, the priest's daughters and their flock, his tent, a
// wife and a son for the stranger. Last, night by the river, the people crying out, and a light from
// heaven coming down to them.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 1720;
  const HORIZON = 150;
  const FEET = 202;
  const SHORE = 208; // the river runs from here to the bottom of the picture
  const RIVER_END = 900;
  const HUT = 90, ARK = 304, STEPS = 600, YARD = 780, WELL = 1250, TENT = 1490;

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
  const CAM = (n) => (n <= 2 ? 0 : n <= 4 ? 110 : n <= 10 ? 260 : n <= 14 ? 480 : n === 15 ? 1040 : n <= 17 ? 1040 : n <= 22 ? 1220 : 60);

  const START = { amram: HUT + 30, mother: HUT + 14, miriam: 210, princess: STEPS + 40, maid1: STEPS + 64, maid2: STEPS + 84, moses: 700, egyptian: YARD + 20, heb1: YARD + 40, heb2: YARD + 60, reuel: TENT, zipporah: TENT - 40, sh1: 1120, sh2: 1140, sh3: 1160 };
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
      at.moses = { x: n === 11 ? 700 : n === 12 ? (v < 2.6 ? 740 : YARD + 22) : n <= 14 ? 720 : 1232, dir: n === 12 && v < 2.6 ? (Math.sin(s.now * 2) > 0 ? 1 : -1) : 1, look: n === 11 ? 'ahead' : n === 14 ? 'down' : 'ahead', pose: n === 12 && v >= 2.6 ? 'work' : n === 15 ? 'sit' : 'stand', hand: n === 13 ? [8, -14] : null, frame: s.now * 3 };
      if (n === 11 || n === 12 && v < 2.6) at.egyptian = { person: 'taskmaster', x: YARD + 20, dir: 1, pose: n === 11 ? 'raise' : 'stand', hold: 'staff' };
      if (n === 11) at.heb1 = { person: 'son', x: YARD + 42, dir: -1, pose: 'kneel', look: 'down' };
      if (n === 13 || n === 14) { at.heb1 = { person: 'son', x: 760, dir: 1, pose: n === 13 ? 'raise' : 'stand', hand: n === 14 ? [8, -14] : null, look: n === 14 ? 'ahead' : 'down' }; at.heb2 = { person: 'son2', x: 776, dir: -1, pose: n === 13 ? 'kneel' : 'stand', look: 'down' }; if (n === 14) at.heb1.dir = -1; }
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

  // the white bathing steps and a canopy on four posts
  function paintSteps(k) {
    const L = k.layer(130, 70);
    for (let i = 0; i < 6; i++) L.rect(10 + i * 6, 44 + i * 4, 120 - i * 12, 4, (x, y) => (y === 44 + i * 4 ? PAL.cream : PAL.stone[1]));
    L.rect(14, 4, 104, 6, (x, y) => (y < 6 ? (x % 6 < 3 ? 0x7ac0c0 : PAL.cream) : (x % 4 < 2 ? PAL.honey[2] : 0xa83a2a)));
    for (const cx of [20, 46, 86, 112]) L.rect(cx - 2, 10, 4, 34, (x, y) => (x > cx ? PAL.stone[2] : PAL.cream));
    return L;
  }

  function paintHut(k) {
    const L = k.layer(44, 26);
    L.rect(2, 6, 40, 20, (x, y) => (h2(x, y + 50) < 0.06 ? PAL.wood[2] : x > 37 || y === 6 ? PAL.wood[1] : PAL.wood[0]));
    L.rect(0, 3, 44, 3, (x, y) => (x % 3 === 0 ? PAL.green[4] : PAL.sand[2]));
    L.rect(12, 13, 7, 13, PAL.ink);
    return L;
  }

  function paintWell(k) {
    const L = k.layer(90, 22);
    L.rect(2, 8, 22, 14, (x, y) => ((x + (y >> 1) * 3) % 6 === 0 ? PAL.stone[3] : y === 8 ? PAL.stone[0] : PAL.stone[1]));
    L.rect(4, 7, 18, 2, PAL.ink);
    // the long troughs
    for (const tx of [30, 62]) { L.rect(tx, 15, 26, 6, (x, y) => (y === 15 ? PAL.stone[0] : PAL.stone[2])); L.rect(tx + 2, 16, 22, 2, PAL.blue[3]); }
    return L;
  }

  function paintTent(k) {
    const L = k.layer(80, 32);
    for (let y = 0; y < 32; y++) { const half = 14 + y * 0.9; for (let x = Math.round(40 - half); x <= 40 + half; x++) L.put(x, y, (x >> 2) % 2 ? 0xb88a5a : 0x9a6e46); }
    L.rect(34, 16, 12, 16, PAL.ink);
    return L;
  }

  D.scene({
    id: 'nile',
    textArea: 'top',
    verses: {
      '2:1': 'Rose morning by the Nile. At a reed-roofed hut, a man of Levi takes a daughter of Levi by the hand.',
      '2:2': 'Night. She sits at the door with her goodly son, hidden by lamplight, under three moons.',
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
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'dry', HORIZON - 4, HORIZON, {
        seed: 401,
        color(x, wy, d, n) {
          if (d < 1) return PAL.sand[0];
          const edge = RIVER_END + (vnoise(wy * 0.1, 1, 402) - 0.5) * 40;
          if (x < edge && wy >= SHORE + Math.round(Math.sin(x * 0.05) * 1.5)) return (wy + (x >> 3)) % 7 === 0 && h2(x, wy) < 0.4 ? 0x7aa098 : n > 0.5 ? 0x4e7a74 : 0x3e6660;
          if (x < edge && wy >= SHORE - 2) return PAL.wood[1];
          // the green bank of the Nile, then the red sand of Midian
          const east = (x - 960) / 140 > vnoise(x * 0.05, wy * 0.2, 403) * 0.5 + bayer(x, wy) * 0.5;
          if (east) return h2(x, wy) < 0.02 ? PAL.terra[3] : h2(x + 3, wy) < 0.04 ? PAL.terra[1] : n > 0.5 ? PAL.terra[0] : PAL.sand[1];
          // the trodden yard by the brick stacks
          if ((x - 690) / 50 > vnoise(x * 0.05, wy * 0.2, 406) * 0.5 + bayer(x, wy) * 0.5) return h2(x, wy) < 0.05 ? PAL.wood[1] : n > 0.5 ? PAL.sand[1] : PAL.sand[2];
          return h2(x, wy) < 0.07 ? PAL.green[4] : h2(x + 7, wy) < 0.05 ? PAL.sand[1] : n > 0.5 ? PAL.green[2] : PAL.green[3];
        },
      });
      // the red mountains of Midian, low and far over the delta
      const far = k.layer(1300, 70);
      for (let x = 0; x < 1300; x++) {
        const rise = clamp((x - 420) / 200, 0, 1);
        const h = 4 + rise * (34 + 26 * Math.abs(Math.sin(x * 0.011 + 1.3)) + 8 * vnoise(x * 0.06, 0, 404));
        for (let y = Math.round(70 - h); y < 70; y++) far.put(x, y, rise < 0.05 ? 0x9aa890 : y < 70 - h + 3 ? 0xd89078 : vnoise(x * 0.12, y * 0.25, 405) + (bayer(x, y) - 0.5) * 0.3 > 0.58 ? 0xa45a5a : 0xb86a62);
      }
      const palms = [0, 1, 2, 3, 4].map((i) => D.paintTree(k, 'palm', 410 + i, 0.85 + (i % 3) * 0.12));
      const reeds = k.layer(RIVER_END, 30);
      for (let i = 0; i < 420; i++) {
        const x = h2(i, 420) * (RIVER_END - 20), hh = 8 + h2(i, 421) * 20;
        if (x > STEPS - 10 && x < STEPS + 140) continue; // the steps run down into the water
        reeds.line(x, 30, x + (h2(i, 422) - 0.5) * 4, 30 - hh, i % 3 ? PAL.green[3] : PAL.green[4]);
        if (i % 4 === 0) reeds.put(Math.round(x + (h2(i, 422) - 0.5) * 4), Math.round(30 - hh), PAL.green[1]);
      }
      return { ground, far, palms, reeds, hut: paintHut(k), steps: paintSteps(k), well: paintWell(k), tent: paintTent(k), stars: D.makeStars(300, 900, 140), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), v = s.vt, sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), n === 15 ? 7 : 4));
      f.haze = sky === 'heat' ? 0.15 : 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      if (night < 0.45) D.drawSun(f, sx, sy);
      D.drawStars(f, t, A.stars, night);
      // three moons for the three months she hid him (2:2)
      if (n === 2) { const P = f.at(0, { sky: true }); [[120, 50], [220, 36], [330, 50]].forEach(([x, y], i) => P.ellipse(x, y, 5, 5, (px, py) => ((px - x) * (i - 1) > 1 ? 0x1a2040 : PAL.cream))); }

      f.layer(A.far, 0.45, { y: HORIZON - 66 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });
      [30, 170, 430, 1010, 1600].forEach((x, i) => f.layer(A.palms[i], 0.95, { x: x - A.palms[i].w / 2, y: FEET - 10 - A.palms[i].h }));
      f.layer(A.hut, 1, { x: HUT - 22, y: FEET - 26 });
      f.layer(A.steps, 1, { x: STEPS - 10, y: FEET + 24 - A.steps.h });
      f.layer(A.well, 1, { x: WELL - 13, y: FEET - 20 });
      f.layer(A.tent, 1, { x: TENT - 40, y: FEET - 31 });
      const P = f.at(1);
      // bricks stacked in the yard, and the mound of sand (2:12 on)
      for (let i = 0; i < 6; i++) P.rect(YARD + 56 + i * 9, FEET - 6 - (i % 2) * 3, 7, 6 + (i % 2) * 3, (x, y) => ((x + y) % 4 === 0 ? PAL.terra[3] : PAL.terra[1]));
      const mound = s.track('mound', n === 12 && v > 3 || n >= 13 && n <= 14 ? 1 : 0, 2);
      if (mound > 0.01) P.ellipse(YARD + 30, FEET, Math.round(12 * mound), Math.max(1, Math.round(4 * mound)), (x, y) => (y < FEET - 2 ? PAL.sand[0] : PAL.sand[1]));

      // the ark of bulrushes, floating in the flags (2:3-5); empty and pulled up on the bank after
      const ark = s.track('ark', n === 3 ? (v > 2 ? 1 : 0) : n >= 4 && n <= 5 ? 1 : 0, 1.2);
      if (n === 5 && v > 4) {} else if (ark > 0.01) {
        const bob = Math.round(Math.sin(t * 1.5)), ax = ARK + (n === 5 ? Math.round(clamp((v - 3.4) / 0.6, 0, 1) * 6) : 0), ay = SHORE + 6 + bob;
        const M = f.at(1, { reveal: ark }).as('ark');
        M.ellipse(ax, ay, 9, 3, (x, y) => ((x + y) % 3 === 0 ? PAL.honey[4] : y < ay ? PAL.honey[2] : PAL.honey[3]));
        M.rect(ax - 7, ay - 4, 14, 2, (x, y) => (x % 2 ? PAL.honey[3] : PAL.honey[2]));
      }
      if (n >= 6 && n <= 10) { const M = f.at(1); M.ellipse(ARK + 20, FEET + 2, 8, 2, PAL.honey[3]); M.rect(ARK + 14, FEET - 1, 12, 1, PAL.wood[3]); }

      f.layer(A.reeds, 1, { x: 0, y: SHORE - 20 });

      // the flock at the well (2:16-20) and the people crying in the night (2:23-25)
      if (n >= 16 && n <= 22) for (let i = 0; i < 8; i++) { const near = n <= 17; D.creature(P, 'sheep', (near ? WELL + 40 : TENT + 30) + i * 11, FEET + 6 + (i % 2) * 5, { dir: i % 2 ? 1 : -1, pose: 'graze', frame: t * 4 + i }); }
      if (n >= 23) for (let i = 0; i < 16; i++) { const x = 40 + i * 24 + Math.round(h2(i, 430) * 10); D.person(f.at(1), x, FEET - (i % 2) * 3, { who: ['son', 'daughter', 'son2', 'jochebed', 'shem', 'daughter2', 'ham', 'shemwife'][i % 8], figure: 'crowd', dir: i % 2 ? 1 : -1, pose: n === 23 ? (i % 3 ? 'kneel' : 'raise') : n === 24 ? 'raise' : i % 3 === 0 ? 'kneel' : 'stand', look: 'up' }); }

      // the boy Moses (2:10)
      if (n === 10) child(P, STEPS - 24, FEET, 1);

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET, walk: () => (n === 15 ? { pace: 70, max: 7 } : n === 8 ? { pace: 60, max: 3 } : {}) });

      f.water(0, SHORE, RIVER_END, 270, SHORE, 1);
      // light: the lamp at the hut (2:2), the naming (2:10), and the mercy of God (2:24-25)
      if (n === 2) { P.glow(HUT + 12, FEET - 6, [1, 0.62, 0.28], 0.7); f.light(HUT + 16, FEET - 10, 40, 0.8, 1); }
      if (n === 1) f.light(HUT + 26, FEET - 16, 40, 0.5, 1);
      if (n === 10) f.light(STEPS - 20, FEET - 10, 50, 0.6, 1);
      if (n === 21 || n === 22) { P.glow(TENT, FEET - 8, [1, 0.62, 0.3], 0.6); f.light(TENT - 30, FEET - 14, 50, 0.6, 1); }
      A.mercy = s.track('mercy', n >= 24 ? 1 : 0, 3);
      if (A.mercy > 0.01) f.light(240, FEET - 30, 180, A.mercy * 0.7, 1);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // the cry going up (2:23), and the light coming down (2:24-25)
      if (n === 23) for (let i = 0; i < 30; i++) { const k = (t * 0.15 + h2(i, 1)) % 1; f.add(f.sx(40 + h2(i, 2) * 380, 1), FEET - 30 - k * 160, 0.12 * (1 - k), 0.14 * (1 - k), 0.22 * (1 - k)); }
      if (A.mercy > 0.01) for (let i = 0; i < 40; i++) { const k = (t * 0.2 + h2(i, 3)) % 1; f.add(f.sx(240, 1) + (h2(i, 4) - 0.5) * 360, k * (FEET - 20), 0.4 * A.mercy * (1 - k * 0.6), 0.36 * A.mercy * (1 - k * 0.6), 0.24 * A.mercy * (1 - k * 0.6)); }
      // heat shimmer in the brickyard
      if (n >= 11 && n <= 14) for (let i = 0; i < 40; i++) f.blend(((h2(i, 5) * 520 + t * 10) % 520) - 20, HORIZON + 4 + h2(i, 6) * 40 + Math.sin(t * 3 + i) * 1.5, PAL.cream, 0.25);
    },
  });
})(globalThis.Diorama);
