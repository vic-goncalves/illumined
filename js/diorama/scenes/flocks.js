// Genesis 30. Jacob's camp in Haran: four tents in a row on the slope, Leah's, Bilhah's, Zilpah's and
// Rachel's. Rachel, childless, envies her sister and gives Jacob her maid; Leah gives hers; sons are born
// at one tent door after another, and each is named. At wheat harvest Reuben brings mandrakes from the
// field. At last God remembers Rachel, and Joseph is born. Then the watering troughs: Jacob asks for
// only the speckled and spotted for his wages, sets peeled rods of poplar, white-striped, in the water
// where the flocks drink, and the flocks bring forth speckled young; the man grows exceedingly rich.
// Its own: a family counted out at tent doors, children gathering one by one in front of four tents;
// then the long troughs close to us, the striped rods standing in the water and the flock in it upside down.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 24 ? 'tents' : 'troughs');

  const SKIES = {
    day: { cols: [0x70a0d4, 0xa0c0dc, 0xdedfd0, 0xf2e8cc, 0xfaf0dc], amb: [1.08, 1.04, 0.96] },
    harvest: { cols: [0x6894cc, 0x9cb8d4, 0xe8dcb8, 0xf8e4b0, 0xfeecc4], amb: [1.12, 1.04, 0.9] },
    evening: { cols: [0x4a5a9a, 0x8a7aa6, 0xe09c84, 0xf6b878, 0xffd294], amb: [1.0, 0.86, 0.74] },
    dawn: { cols: [0x5a6aa6, 0x9a8eb2, 0xecb4a4, 0xfacca4, 0xffe2bc], amb: [0.96, 0.88, 0.84] },
    morning: { cols: [0x7ca8d8, 0xaac8e0, 0xe4e8dc, 0xf6f0dc, 0xfcf8ec], amb: [1.06, 1.06, 1.0] },
  };
  const skyName = (n) => (n <= 13 ? 'day' : n <= 15 ? 'harvest' : n === 16 ? 'evening' : n <= 21 ? 'day' : n <= 24 ? 'dawn' : n <= 36 ? 'morning' : n <= 42 ? 'day' : 'evening');

  // ================================================================ the four tents (30:1-24)
  const DOORS = { leah: 140, bilhah: 380, zilpah: 600, rachel: 840 }, TENT_Y = 222;
  // who is born when, at whose door: [verse the baby appears, verse it is named, mother]
  const BIRTHS = [[5, 6, 'bilhah', 'Dan'], [7, 8, 'bilhah', 'Naphtali'], [10, 11, 'zilpah', 'Gad'], [12, 13, 'zilpah', 'Asher'], [17, 18, 'leah', 'Issachar'], [19, 20, 'leah', 'Zebulun'], [21, 21, 'leah', 'Dinah'], [23, 24, 'rachel', 'Joseph']];
  const CLOTHS = [0xd8a088, 0x9ab0c8, 0xc8b870, 0xa8c890, 0xe0c0a0, 0xb8a0c8, 0xe8a8b8, 0xf0e4c8, 0x88b0a8, 0xd0c098, 0xa0b8d8, 0xc89878];
  function drawBaby(P, x, y) {
    const B = D.scaled(P, x, y, 3);
    for (let dx = 0; dx < 5; dx++) for (let dy = 0; dy < 3; dy++) B.put(x + dx, y + dy, dy === 0 ? PAL.cream : PAL.sand[0]);
    B.put(x + 5, y, 0xc88a64); B.put(x + 5, y + 1, 0xa86a4c);
  }
  function paintTents(k) {
    const far = k.layer(1300, 50);
    D.paintRange(far, { ridge: D.ridge(381, 20, 10, 90, 0.4), cols: [0xd0c4b0, 0xb8ac9c, 0xa0968c, 0x8a8280], foot: 0xe0d4c0, grain: 28, seed: 381 });
    const land = k.layer(1300, 120);
    D.paintLand(land, { top: 150, line: (x) => 168 + Math.sin(x / 70) * 4, seed: 382, swell: 0.6, cols: [0xd8c8a0, 0xc8b484, 0xb89c6c, 0xa48658, 0x8a6e48], marks: [['grass', 16, [0xd8cc90, 0xa89c60, 0x6c6440]], ['stone', 3, [0xf0e4cc, 0xc0aa8c, 0x806c58]]] });
    const tents = ['leah', 'bilhah', 'zilpah', 'rachel'].map((who, i) => D.paintTent(k, { w: 200 - (i === 1 || i === 2 ? 40 : 0), h: 108 - (i === 1 || i === 2 ? 16 : 0), poles: 3, cols: [[0x5a4a48, 0x423634, 0x2c2426], [0x6a5a50, 0x4c4038, 0x342c28], [0x6a5a50, 0x4c4038, 0x342c28], [0x5a4a48, 0x423634, 0x2c2426]][i], stripe: [0x6a8ab0, 0xa8c090, 0xc8b878, 0xd88a9a][i], open: [0.32, 0.68] }));
    return { far, land, tents };
  }
  // the wheat at harvest (30:14), a band across the front
  function drawWheat(P, t, gold) {
    for (let x = -10; x < 1100; x++) {
      if (h2(x, 383) < 0.45) continue;
      const h = 20 + h2(x, 384) * 16, base = 270, sway = Math.round(Math.sin(t * 1.1 + x / 16) * 2);
      for (let j = 0; j < h; j++) P.put(x + Math.round(sway * j / h), base - j, j > h - 4 ? (gold ? 0xf0d488 : 0xc8d080) : gold ? (j % 3 ? 0xd8b060 : 0xb89048) : 0x9aae5a);
    }
  }
  const TENT_START = { jacob: 1000, rachel: DOORS.rachel + 40, leah: DOORS.leah + 40, bilhah: DOORS.bilhah + 40, zilpah: DOORS.zilpah + 40, reuben: 260 };
  function tentCast(n, v) {
    const at = {};
    const sit = (who, o) => { at[who] = Object.assign({ person: who, x: DOORS[who] + 40, dir: -1, scale: 3, y: TENT_Y + 14, pose: 'sit' }, o); };
    sit('leah', { look: 'ahead' }); sit('bilhah', {}); sit('zilpah', {}); sit('rachel', { look: 'down' });
    const ja = { person: 'jacob', x: DOORS.rachel + 130, dir: -1, scale: 3, y: TENT_Y + 30 };
    if (n === 1) { Object.assign(at.rachel, { pose: 'stand', x: DOORS.rachel + 30, y: TENT_Y + 26, dir: 1, hand: [7, -16] }); Object.assign(ja, { x: DOORS.rachel + 110 }); }
    if (n === 2) { Object.assign(at.rachel, { pose: 'stand', x: DOORS.rachel + 30, y: TENT_Y + 26, dir: 1, look: 'down' }); Object.assign(ja, { x: DOORS.rachel + 110, hand: [6, -22] }); }
    if (n === 3) { Object.assign(at.rachel, { pose: 'stand', x: DOORS.rachel + 20, y: TENT_Y + 26, dir: 1, hand: [8, -14] }); Object.assign(at.bilhah, { pose: 'stand', x: DOORS.rachel - 20, y: TENT_Y + 22, dir: 1, look: 'down' }); Object.assign(ja, { x: DOORS.rachel + 110 }); }
    if (n === 4) { Object.assign(at.rachel, { pose: 'stand', x: DOORS.rachel + 10, y: TENT_Y + 20, dir: 1 }); Object.assign(at.bilhah, { pose: 'stand', x: DOORS.rachel + 70, y: TENT_Y + 28, dir: 1, look: 'down' }); Object.assign(ja, { x: DOORS.rachel + 110 }); }
    if (n >= 5 && n <= 8) { ja.x = DOORS.bilhah + 150; Object.assign(at.rachel, { pose: 'stand', x: DOORS.bilhah + 90, y: TENT_Y + 24, dir: -1, smile: n === 6 || n === 8, hand: n === 8 ? [6, -20] : n === 6 ? [6, -14] : null }); }
    if (n === 9) { Object.assign(at.leah, { pose: 'stand', x: DOORS.zilpah - 60, y: TENT_Y + 24, dir: 1, hand: [8, -14] }); Object.assign(at.zilpah, { pose: 'stand', x: DOORS.zilpah + 10, dir: 1 }); }
    if (n >= 10 && n <= 13) Object.assign(at.leah, { pose: 'stand', x: DOORS.zilpah - 50, y: TENT_Y + 24, dir: 1, smile: n === 11 || n === 13, hand: n === 13 ? [6, -20] : n === 11 ? [7, -14] : null });
    if (n === 14 || n === 15) { at.reuben = { person: 'son', x: n === 14 ? 230 : 200, dir: -1, scale: 3, y: TENT_Y + 34, hand: [7, -12] }; Object.assign(at.leah, { pose: 'stand', x: 150, y: TENT_Y + 28, dir: 1, hand: n === 15 ? [6, -16] : [7, -10] }); Object.assign(at.rachel, { pose: 'stand', x: 290, y: TENT_Y + 30, dir: -1, hand: n === 14 ? [8, -12] : [6, -14], look: n === 15 ? 'down' : 'ahead' }); }
    if (n === 16) { Object.assign(at.leah, { pose: 'stand', x: 280, y: TENT_Y + 30, dir: 1, hand: [8, -14] }); Object.assign(ja, { x: 360, y: TENT_Y + 34, hold: 'staff' }); }
    if (n >= 17 && n <= 21) Object.assign(at.leah, { smile: n !== 17, look: n === 21 ? 'down' : 'ahead', hand: n === 18 || n === 20 ? [6, -20] : null });
    if (n === 22) Object.assign(at.rachel, { pose: 'kneel', look: 'up', hand: [6, -20] });
    if (n >= 23) Object.assign(at.rachel, { smile: true, look: 'down', hand: n === 24 ? [6, -20] : null });
    if (n === 24) Object.assign(ja, { x: DOORS.rachel + 120, dir: -1, smile: true });
    if ((n >= 1 && n <= 4) || n === 16 || n === 24 || n >= 5 && n <= 8) at.jacob = ja;
    // whoever is out of the picture stays in her tent
    const cam = TENT_CAM(n);
    for (const key of Object.keys(at)) if (at[key].x < cam + 24 || at[key].x > cam + 456) delete at[key];
    return at;
  }
  const TENT_CAM = (n) => (n <= 4 ? DOORS.rachel - 220 : n <= 8 ? DOORS.bilhah - 180 : n <= 13 ? DOORS.zilpah - 220 : n <= 16 ? 20 : n <= 21 ? 20 : DOORS.rachel - 220);
  function tents(f, s, A, t, v, n) {
    f.camera(s.track('tentCam', TENT_CAM(n), 3));
    D.shine(f, n === 16 ? 440 : n >= 22 ? 60 : 380, n === 16 ? 120 : n >= 22 ? 140 : 30, { r: 11, halo: 70 });
    const T = A.tents;
    f.layer(T.far, 0.3, { x: -40, y: 116 });
    f.layer(T.land, 1, { x: -40, y: 150 });
    ['leah', 'bilhah', 'zilpah', 'rachel'].forEach((who, i) => D.place(f, T.tents[i], DOORS[who], TENT_Y));
    const P = f.at(1);
    // the children, gathering in front of their mothers' tents. Leah's first four were born before (29:32-35)
    const kids = [];
    for (let i = 0; i < 4; i++) kids.push({ mother: 'leah', from: 0, i });
    BIRTHS.forEach(([born, named, mother], i) => kids.push({ mother, from: named + 1, born, i: i + 4 }));
    const count = {};
    for (const kd of kids) {
      const mx = DOORS[kd.mother], c = count[kd.mother] = (count[kd.mother] || 0) + 1;
      if (n >= kd.from) {
        const show = kd.from === 0 ? 1 : s.track(`kid${kd.i}`, 1, 1.5);
        D.child(f.at(1, { reveal: show }).as('children'), mx - 70 + c * 22 + Math.round(Math.sin(t * 0.3 + kd.i) * 4), TENT_Y + 36 + (c % 2) * 8, { cloth: CLOTHS[kd.i % CLOTHS.length], dir: c % 2 ? 1 : -1, t, seed: kd.i });
      }
    }
    // the newborn, in the arms of the one who names it
    const born = BIRTHS.find(([b, nm]) => n >= b && n <= nm);
    A.newborn = null;
    const at = D.drawCast(f, s, A.tentMem, tentCast(n, v), TENT_START, { walk: () => ({ pace: 40, max: 4 }), wind: 0.5 });
    if (born) {
      const holder = born[2] === 'bilhah' && n === born[1] ? 'rachel' : born[2] === 'zilpah' && n === born[1] ? 'leah' : born[2];
      const h = at[holder];
      if (h) { const sitting = (tentCast(n, v)[holder] || {}).pose === 'sit'; drawBaby(P.as('baby'), Math.round(h.x) - 10, h.y - (sitting ? 30 : 40)); f.light(h.x, h.y - 40, 70, 0.35, 1); }
    }
    // the mandrakes in Reuben's hands (30:14-15)
    if ((n === 14 || n === 15) && at.reuben) { const M = D.scaled(P.as('mandrakes'), Math.round(at.reuben.x) - 24, at.reuben.y - 38, 3), x = Math.round(at.reuben.x) - 24, y = at.reuben.y - 38; for (let i = 0; i < 4; i++) { M.put(x + i, y, 0xe8b860); M.put(x + i, y + 1, 0xd89840); M.put(x + i, y - 1 - (i % 2), 0x6a8a44); } }
    // God remembers Rachel (30:22)
    A.remember = s.track('remember', n === 22 ? 1 : n >= 23 && n <= 24 ? 0.4 : 0, 2.5);
    if (A.remember > 0.01) f.light(DOORS.rachel + 40, TENT_Y - 30, 120, A.remember * 0.7, 1);
    drawWheat(P, t, n >= 14 && n <= 16);
  }

  // ================================================================ the watering troughs (30:25-43)
  const WATER = [206, 238], FOLD = 150;
  function paintTroughs(k) {
    const far = k.layer(560, 40);
    D.paintRange(far, { ridge: D.ridge(391, 16, 8, 100, 0.3), cols: [0xccc4b8, 0xb4aca4, 0x9c9690, 0x88827e], foot: 0xe0d8c8, grain: 30, seed: 391 });
    const land = k.layer(560, 110);
    D.paintLand(land, { top: 126, line: 124, bottom: WATER[0] + 2, seed: 392, swell: 0.5, cols: [0xd0c8a0, 0xbcb488, 0xa8a070, 0x928a5c, 0x7c7448], marks: [['grass', 20, [0xccc88c, 0x9c9a60, 0x646440]], ['clod', 4, [0xc8b890, 0x9c8868, 0x6c5c48]]] });
    // the fold: a low wall of field stones across the middle
    for (let x = 0; x < 560; x++) for (let y = FOLD - 12; y < FOLD; y++) { if (x > 200 && x < 230) continue; const b = Math.floor(x / 9 + (y % 2) * 0.5); land.put(x, y - 126, (x % 9 === 0 || y === FOLD - 12) ? PAL.stone[3] : h2(b, y >> 2) > 0.5 ? PAL.stone[1] : PAL.stone[2]); }
    // the trough: hewn stone along the whole front, water standing in it
    const trough = k.layer(560, 270 - WATER[0] + 4);
    for (let x = 0; x < 560; x++) for (let y = 0; y < trough.h; y++) {
      const wy = y + WATER[0] - 4;
      let c;
      if (wy < WATER[0]) c = wy === WATER[0] - 4 ? 0xe8dcc4 : 0xc8b898; // the far lip
      else if (wy <= WATER[1]) continue; // the water, drawn each frame
      else if (wy < WATER[1] + 4) c = wy === WATER[1] + 1 ? 0xf0e4cc : 0xd8c8a8; // the near lip
      else c = vnoise(x / 10, wy / 5, 393) > 0.55 ? 0x9a8a74 : (x + wy) % 11 === 0 ? 0x8a7a66 : 0xb4a48a;
      trough.put(x, y, c);
    }
    return { far, land, trough };
  }
  // a sheep or goat of the flock: plain, or speckled and spotted (Jacob's), or ring-streaked
  function drawBeast(P, x, y, kind, o, t) {
    D.creature(P, 'sheep', x, y, o);
    if (kind === 'plain') return;
    const dir = o.dir || 1;
    for (let i = 0; i < 5; i++) { const dx = Math.floor(h2(x * 3 + i, 1) * 8) - 5, dy = -4 - Math.floor(h2(x * 3 + i, 2) * 3); P.put(x + dir * dx, y + dy, kind === 'brown' ? 0x8a5a3a : 0x3a2a24); if (kind === 'ring') P.put(x + dir * dx + 1, y + dy, 0x3a2a24); }
  }
  const TROUGH_START = { jacob: 120, laban: 360, son1: 520, son2: 540, man1: 520, man2: 540 };
  function troughCast(n, v) {
    const at = {};
    const ja = { person: 'jacob', x: 150, dir: 1, scale: 3, y: 202 };
    const lb = { person: 'laban', x: 300, dir: -1, scale: 3, y: 200, old: true };
    if (n === 25 || n === 26) ja.hand = [8, -14];
    if (n === 27 || n === 28) lb.hand = n === 28 ? [8, -12] : [7, -16];
    if (n === 29 || n === 30) ja.hand = [6, -18];
    if (n === 31) ja.hand = [7, -10];
    if (n === 32 || n === 33) Object.assign(ja, { x: 230, hand: [8, -8], look: 'down' });
    if (n === 34) Object.assign(lb, { hand: [9, -12], smile: true });
    if (n === 35 || n === 36) Object.assign(lb, { x: n === 36 ? 470 : 330, dir: 1, hand: n === 35 ? [7, -14] : null });
    if (n >= 37) Object.assign(ja, { x: n === 37 ? 100 : 200, pose: n === 37 ? 'work' : n === 38 || n === 41 ? 'kneel' : 'stand', look: 'down', hand: n === 38 || n === 41 ? [8, -4] : null, smile: n === 43 });
    if (n === 40 || n === 42) Object.assign(ja, { x: 260, hold: 'staff', look: 'ahead' });
    if (n === 43) Object.assign(ja, { x: 230, hold: 'staff', look: 'ahead' });
    at.jacob = ja;
    if (n <= 36) at.laban = lb;
    if (n === 35 || n === 36) { at.son1 = { person: 'son2', x: n === 36 ? 500 : 380, dir: 1, scale: 2, y: 178, hold: 'staff' }; at.son2 = { person: 'jubal', x: n === 36 ? 530 : 410, dir: 1, scale: 2, y: 184, hold: 'staff' }; }
    if (n === 43) { at.man1 = { person: 'son', x: 340, dir: -1, scale: 3, y: 198, hold: 'staff' }; at.man2 = { person: 'daughter', x: 400, dir: -1, scale: 3, y: 202 }; }
    return at;
  }
  // the rods of poplar, hazel and plane with white streaks peeled in them (30:37-41), standing in the water
  function drawRods(P, t, k, n) {
    if (k <= 0.01) return;
    const R = P.as('rods');
    for (let i = 0; i < 9; i++) {
      const x = 34 + i * 52 + Math.floor(h2(i, 4) * 10), top = WATER[0] - 58 - Math.floor(h2(i, 5) * 14);
      for (let y = top; y <= WATER[1] - 4; y++) for (let w = 0; w < 2; w++) R.put(x + w + (y < top + 10 ? (i % 2) : 0), y, (Math.floor((y - top) / 4) + i) % 2 ? 0xf6f0e0 : w ? 0x5a6a34 : 0x7a8a4a);
    }
  }
  function troughs(f, s, A, t, v, n) {
    f.camera(s.track('troughCam', n === 36 ? 40 : 0, 3));
    D.shine(f, n >= 43 ? 430 : 360, n >= 43 ? 110 : 30, { r: 11, halo: 70 });
    const T = A.troughs;
    f.layer(T.far, 0.3, { x: -40, y: 96 });
    f.layer(T.land, 1, { x: -40, y: 126 });
    const P = f.at(1);
    // the flock: Laban's plain ones, Jacob's speckled ones growing in number (30:39-43)
    const mine = n <= 31 ? 0 : n <= 34 ? 0 : n <= 38 ? 0 : n <= 39 ? 6 : n <= 42 ? 10 : 16;
    const shown = s.track('mine', mine, 3);
    for (let i = 0; i < 22; i++) {
      const x = 30 + ((i * 47) % 440) + Math.round(Math.sin(t * 0.12 + i) * 4), y = 170 + ((i * 13) % 44);
      if (n >= 35 && n <= 36 && i % 4 === 0) continue; // the spotted taken away by Laban's sons
      const kind = i < shown ? (i % 3 === 0 ? 'ring' : i % 3 === 1 ? 'speckled' : 'brown') : n < 35 && i % 4 === 0 ? 'speckled' : 'plain';
      drawBeast(P, x, y, kind, { dir: i % 2 ? 1 : -1, pose: (t * 0.3 + i) % 5 < 3 ? 'graze' : undefined }, t);
    }
    // the ones drinking at the trough, their heads down to the water (30:38)
    const drink = n >= 38 && n <= 42;
    if (drink || n <= 34) for (let i = 0; i < 6; i++) { const x = 60 + i * 74; drawBeast(D.scaled(P, x, WATER[0] - 1, 2), x, WATER[0] - 1, n >= 39 && i % 2 ? 'speckled' : 'plain', { dir: i % 2 ? 1 : -1, pose: 'graze' }, t); }
    // the spotted driven off three days' journey (30:35-36): a few small ones going away
    if (n === 35 || n === 36) for (let i = 0; i < 5; i++) drawBeast(P, Math.round(400 + i * 14 + (n === 36 ? clamp(v / 6, 0, 1) * 120 : 0)), 176 + (i % 2) * 6, 'speckled', { dir: 1, frame: t * 4 + i }, t);
    // camels and asses (30:43)
    if (n === 43) { for (let i = 0; i < 2; i++) D.creature(P, 'camel', 420 + i * 30, 168 + i * 4, { dir: -1, frame: 0 }); for (let i = 0; i < 2; i++) D.creature(P, 'donkey', 60 + i * 24, 172 + i * 6, { dir: 1, pose: 'graze' }); }
    D.drawCast(f, s, A.troughMem, troughCast(n, v), TROUGH_START, { walk: () => ({ pace: 40, max: 5 }), wind: 0.4 });
    // the water, reflecting everything over it, and the rods standing in it
    const W = f.at(1);
    for (let x = -40; x < 560; x++) for (let y = WATER[0]; y <= WATER[1]; y++) W.put(x, y, (x + y * 3 + Math.floor(t * 3)) % 23 === 0 ? 0xc8e4e8 : y === WATER[0] ? 0x8ab8c4 : 0x5a8ea4);
    f.water(-40, WATER[0], 560, WATER[1], WATER[0] - 1, 1);
    f.layer(T.trough, 1, { x: -40, y: WATER[0] - 4 });
    drawRods(P, t, s.track('rods', n >= 38 && n <= 42 ? 1 : 0, 2), n);
    // the peeled rods in Jacob's hands as he strips them (30:37)
    if (n === 37) { const R = P.as('rods'); for (let i = 0; i < 4; i++) for (let j = 0; j < 40; j++) R.put(112 + i * 5 + Math.floor(j / 10), 196 - j, (Math.floor(j / 3) + i) % 2 ? 0xf6f0e0 : 0x7a8a4a); }
  }

  D.scene({
    id: 'flocks',
    textArea: 'top',
    verses: {
      '30:1': 'Before her tent Rachel, still childless, turns to Jacob while Leah’s four boys play: give me children, or I die.',
      '30:2': 'Jacob flings up his hand in anger: am I in God’s place, who has kept children from you?',
      '30:3': 'Rachel brings her maid Bilhah: she shall bear upon my knees, and I shall have children by her.',
      '30:4': 'She gives Bilhah to Jacob as a wife.',
      '30:5': 'Bilhah bears Jacob a son.',
      '30:6': 'Rachel takes him up: God has judged me and heard my voice. She calls him Dan.',
      '30:7': 'Bilhah bears a second son.',
      '30:8': 'With great wrestlings I have wrestled with my sister, and prevailed: Naphtali.',
      '30:9': 'Leah, who has stopped bearing, brings her maid Zilpah to Jacob.',
      '30:10': 'Zilpah bears Jacob a son.',
      '30:11': 'Leah holds him up: a troop comes! She calls him Gad.',
      '30:12': 'Zilpah bears a second son.',
      '30:13': 'Happy am I, for the daughters will call me blessed: Asher.',
      '30:14': 'Wheat harvest. Reuben brings mandrakes from the field to his mother; Rachel asks for some.',
      '30:15': 'Is it a small thing that you took my husband? Rachel looks down: then he shall lie with you tonight, for the mandrakes.',
      '30:16': 'Evening. Jacob comes in from the field, and Leah goes out to meet him.',
      '30:17': 'God hearkens to Leah, and she bears a fifth son.',
      '30:18': 'God has given me my hire: Issachar.',
      '30:19': 'She bears a sixth son.',
      '30:20': 'God has given me a good gift; now my husband will dwell with me: Zebulun.',
      '30:21': 'Afterward she bears a daughter, and calls her Dinah.',
      '30:22': 'Dawn. God remembers Rachel; she kneels in the light at her tent door, and he hears her.',
      '30:23': 'She bears a son: God has taken away my reproach.',
      '30:24': 'She lifts him up and calls him Joseph: the LORD shall add to me another son.',
      '30:25': 'Morning at the watering troughs. Jacob says to Laban: send me away to my own country.',
      '30:26': 'Give me my wives and children, for whom I served you, and let me go.',
      '30:27': 'Laban holds up his hand: stay; I have learned that the LORD blesses me for your sake.',
      '30:28': 'Name your wages, and I will give them.',
      '30:29': 'You know how I have served you, and how your cattle fared with me.',
      '30:30': 'It was little before I came, and now it has grown to a multitude.',
      '30:31': 'Give me nothing; only do this, and I will feed your flock again.',
      '30:32': 'I will go through your flock today and take out every speckled and spotted one, and every brown lamb: that shall be my hire.',
      '30:33': 'Any not speckled or spotted found with me shall count as stolen.',
      '30:34': 'Laban smiles and gives his hand: let it be as you say.',
      '30:35': 'That day Laban takes out all the striped and spotted goats and brown sheep and gives them to his sons.',
      '30:36': 'His sons drive them away, three days’ journey off; Jacob feeds the rest of Laban’s flock.',
      '30:37': 'Jacob cuts green rods of poplar, almond and plane, and peels white streaks in them.',
      '30:38': 'He sets the rods in the troughs, where the flocks come to drink.',
      '30:39': 'The flocks conceive before the rods, and bring forth young that are striped, speckled and spotted.',
      '30:40': 'He sets the lambs apart, and keeps his own flocks by themselves.',
      '30:41': 'Whenever the stronger ones conceive, he lays the rods before their eyes in the troughs.',
      '30:42': 'For the feeble he leaves them out: so the feeble are Laban’s and the stronger Jacob’s.',
      '30:43': 'Evening. The man grows exceedingly rich: flocks, servants, camels and asses.',
    },

    setup(k) {
      return { tents: paintTents(k), tentMem: {}, troughs: paintTroughs(k), troughMem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyName(n), where === 'tents' ? 150 : 126, 3);
      f.haze = 0.08; f.wash = 0.65;
      if (where === 'tents') tents(f, s, A, t, v, n); else troughs(f, s, A, t, v, n);
      A.n = n; A.where = where;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'tents' && A.n >= 14 && A.n <= 16) D.particles(t, 0.15, 3, (i, age, k) => f.add(h2(i, 1) * 480, 250 - age * 12, 0.4 * (1 - k), 0.32 * (1 - k), 0.12 * (1 - k)));
      if (A.where === 'troughs') for (let i = 0; i < 20; i++) { const x = D.mod(h2(i, 1) * 500 + t * 3, 500) - 10, y = WATER[0] + 2 + (i % 4) * 4; if (Math.sin(t * 2 + i * 1.7) > 0.6) f.add(x, y, 0.4, 0.4, 0.3); }
    },
  });
})(globalThis.Diorama);
