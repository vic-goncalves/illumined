// Genesis 20. The dry south country: Abraham's tents on the edge of Gerar, and the house of King
// Abimelech seen open-fronted like a doll's house, its painted rooms and court lit by lamps. Sarah is
// taken in; that night a light comes down over the sleeping king, and the dream is told through his
// waking, pleading and bowing in his bedchamber under the moon. At dawn the court is full of frightened
// servants; Abraham stands before the king; gifts of flocks and servants go out to the tents, silver is
// laid before Sarah, and at evening Abraham prays and a light rests on the house, where a child is born.
// Its own: an interior. The king's house fills the frame, red tapered columns and a painted wall in the
// manner of the sea peoples, night seen only through its window; outside are gold barley and the sea.
(function (D) {
  'use strict';
  const { PAL, vnoise, bayer, clamp } = D;
  const WORLD_W = 860;
  const HORIZON = 160;
  const FEET = 240;
  const TENTS = 80, HOUSE_X = 340, HOUSE_W = 500, GATE = HOUSE_X + 72, ROOM = HOUSE_X + 130, COURT = HOUSE_X + 250;
  const FLOOR = 204;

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
  const CAM = (n) => (n === 1 ? 0 : n === 2 ? 90 : n <= 7 ? 336 : n <= 13 ? 350 : n === 15 ? 30 : n <= 16 ? 70 : n === 17 ? 120 : 350);
  const indoors = (n) => (n >= 3 && n <= 13) || n === 18;
  const START = { abraham: TENTS - 40, sarah: TENTS - 56, king: ROOM + 4, s1: COURT + 60, s2: COURT + 76, s3: COURT + 92, m1: COURT + 40, queen: COURT + 30 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    // Abraham and Sarah
    const abe = { person: 'abram', old: true, x: TENTS + 30, dir: 1 };
    const sarah = { person: 'sarai', old: true, x: TENTS + 14, dir: 1 };
    if (n === 1) { abe.x = TENTS + 40; sarah.x = TENTS + 22; }
    if (n === 2) { abe.hand = [7, -15]; sarah.x = v > 2 ? GATE - 14 : TENTS + 60; sarah.look = 'down'; }
    if (n >= 3 && n <= 7) { delete abe.x; sarah.x = COURT + 66; sarah.dir = -1; sarah.look = n === 7 ? 'up' : 'down'; }
    if (n >= 8 && n <= 13) { abe.x = COURT - 20; abe.dir = 1; sarah.x = COURT + 66; sarah.dir = -1; }
    if (n === 11) Object.assign(abe, { pose: 'kneel', look: 'down' });
    if (n === 12) { abe.hand = [8, -14]; sarah.x = COURT + 10; sarah.dir = -1; }
    if (n === 13) { abe.dir = -1; abe.hand = [8, -16]; }
    if (n >= 14) { abe.x = n === 17 ? TENTS + 190 : TENTS + 60; sarah.x = n >= 17 ? TENTS + 20 : TENTS + 44; sarah.dir = 1; }
    if (n === 16) { sarah.x = TENTS + 120; sarah.look = 'down'; }
    if (n === 17) Object.assign(abe, { pose: 'kneel', look: 'up', dir: 1 });
    if (n === 18) delete abe.x;
    if (abe.x !== undefined) at.abraham = abe;
    at.sarah = sarah;
    // Abimelech: asleep and dreaming in his chamber (3-7), then in his court
    const king = { person: 'abimelech', x: ROOM + 4, dir: 1 };
    if (n <= 2) { king.x = GATE + 22; king.dir = -1; if (n === 2) king.hand = [7, -14]; }
    else if (n === 3) Object.assign(king, { pose: 'lie', y: 186, x: ROOM + 10 });
    else if (n === 4) Object.assign(king, { pose: 'kneel', look: 'up' });
    else if (n === 5) Object.assign(king, { pose: 'raise', look: 'up' });
    else if (n === 6) Object.assign(king, { pose: 'kneel', look: 'down' });
    else if (n === 7) Object.assign(king, { pose: 'kneel', look: 'up', hand: [6, -14] });
    else if (n <= 13) Object.assign(king, { x: n >= 10 ? COURT + 4 : COURT + 20, dir: -1, pose: n === 8 ? 'raise' : 'stand', hand: n === 9 ? [8, -14] : n === 10 ? [7, -10] : null, look: n === 12 ? 'down' : 'ahead' });
    else Object.assign(king, { x: n === 15 ? TENTS + 150 : n === 16 ? TENTS + 150 : COURT + 20, dir: -1, hand: n === 15 ? [8, -18] : n === 16 ? [7, -12] : null, pose: n === 17 || n === 18 ? 'stand' : 'stand' });
    if (n !== 1 && n !== 17) at.king = king;
    // servants of the court (2 and 8-16)
    if (n === 2) { at.s1 = { person: 'egyptian', x: v > 2 ? GATE + 2 : TENTS + 76, dir: v > 2 ? 1 : -1 }; }
    if (n >= 8 && n <= 13) ['s1', 's2', 's3'].forEach((k, i) => { at[k] = { person: ['egyptian', 'son2', 'jabal'][i], x: COURT + 70 + i * 16, dir: -1, look: n === 8 ? 'down' : 'ahead', pose: n === 8 && i === 1 ? 'kneel' : 'stand' }; });
    if (n === 14) ['s1', 's2', 's3'].forEach((k, i) => { at[k] = { person: ['egyptian', 'son2', 'jabal'][i], x: TENTS + 100 + i * 16, dir: -1 }; });
    if (n === 14) at.m1 = { person: 'daughter2', x: TENTS + 150, dir: -1 };
    // the queen and her maids, healed (17-18)
    if (n === 18) { at.queen = { person: 'milcah', x: COURT + 40, dir: -1, hold: n === 18 ? 'baby' : null, hand: n === 18 ? [3, -15] : null, smile: n === 18 }; at.m1 = { person: 'daughter2', x: COURT + 58, dir: -1, look: n === 18 ? 'down' : 'ahead' }; }
    return at;
  }

  const WALLS = [0xf0d8ac, 0xdcb884, 0xbc9064], RED = [0xd87050, 0xb04838, 0x7c2c30], INDIGO = [0x46649c, 0x304878, 0x223258];
  // A running spiral, the sea peoples' favourite border.
  const spiral = (x, y) => { const u = D.mod(x, 18) - 9, v = y - 7, r = Math.hypot(u, v); return Math.abs(y - 7) > 6.4 ? 1 : r < 7 && D.mod(r - (Math.atan2(v, u) / 6.283) * 4, 4) < 1.7 ? 1 : 0; };
  // Inside the king's house: his chamber with a window on the night, then the court with its throne and
  // colonnade. The window and colonnade are left empty, so the country outside shows through.
  function paintHall(k) {
    const L = k.layer(HOUSE_W, 270);
    const open = (x, y) => (x > 34 && x < 78 && y > 108 && y < 166) || (x > 330 && x < 476 && y > 102 && y < 176);
    for (let x = 0; x < L.w; x++) for (let y = 0; y < FLOOR; y++) {
      const room = x < 196, n = vnoise(x / 22, y / 14, 201) * 0.9 + vnoise(x / 4, y / 4, 202) * 0.35 + (y < 90 ? (90 - y) / 60 : 0);
      let c = room ? INDIGO[clamp(Math.floor(n + bayer(x, y) * 0.8), 0, 2)] : WALLS[clamp(Math.floor(n + bayer(x, y) * 0.8), 0, 2)];
      if (y < 26) c = D.mod(x, 22) < 7 ? (D.mod(x, 22) === 0 ? 0x6c4638 : 0x4c3030) : 0x2c1e26; // beams
      else if (y < 30) c = 0x6c4638;
      else if (y >= 86 && y < 100) c = spiral(x, y - 86) ? (room ? 0xe0b870 : RED[1]) : room ? INDIGO[2] : WALLS[0];
      else if (y >= 178) c = y < 181 ? (room ? 0xe0b870 : INDIGO[1]) : RED[y > 198 ? 2 : vnoise(x / 9, y / 5, 5) > 0.6 ? 0 : 1];
      if (open(x, y)) { if (open(x - 4, y) && open(x, y - 4) && open(x + 4, y) && open(x, y + 4)) continue; c = y > 160 ? 0xf4e4c4 : 0x7c5442; }
      L.put(x, y, c);
    }
    // the floor: dressed slabs, pale in the court, running toward us
    D.paintLand(L, { line: FLOOR, seed: 203, cols: [0xa88c74, 0xbc9c80, 0xc8a88a], swell: 0.5, over: (x, y) => { const z = 60 / (y - FLOOR + 14), u = (x - 250) * z * 0.075, v = z * 5, cell = Math.floor(u) + Math.floor(v); return D.mod(u, 1) < 0.03 * z || D.mod(v, 1) < 0.05 ? 0x7c5c50 : cell % 2 ? (bayer(x, y) < 0.3 ? 0xa4785e : 0x94664e) : null; } });
    // frescoes: leaping dolphins over the bed, a gryphon's reeds behind the throne
    for (const [cx, cy, d] of [[112, 124, 1], [150, 138, 1]]) for (let i = -13; i <= 13; i++) { const y = cy + (i * i) / 16, w = 4.4 * Math.sqrt(1 - (i / 14) ** 2); for (let j = -w; j <= w; j++) L.put(cx + i * d, y + j, j > w * 0.2 ? PAL.cream : 0x7cb0c8); if (i === -13) for (let j = -4; j <= 4; j++) L.put(cx + i - Math.abs(j) / 2, y + j, 0x7cb0c8); if (i === 9) L.put(cx + i, y - 1, 0x14202c); }
    for (let i = 0; i < 9; i++) { const x = 222 + i * 11; for (let j = 0; j < 44 - Math.abs(i - 4) * 4; j++) { L.put(x + Math.sin(j / 9 + i) * 2, 177 - j, 0x6c8c5c); if (j % 9 === 8) for (let b = 1; b < 5; b++) { L.put(x + b, 177 - j - b, 0x86a468); L.put(x - b, 177 - j - b, 0x6c8c5c); } } L.ellipse(x, 132 + Math.abs(i - 4) * 4, 3, 2.4, i % 2 ? RED[0] : 0xe8b868); }
    // the bed, with a purple cover and lion feet
    L.rect(96, 190, 90, 7, PAL.wood[1]); L.rect(96, 196, 90, 4, PAL.wood[3]); for (const x of [98, 180]) L.rect(x, 198, 5, 16, (xx, y) => (xx === x ? PAL.wood[1] : PAL.wood[3]));
    L.rect(100, 182, 84, 9, (x, y) => ((x + y) % 12 < 2 ? 0xe0b870 : y === 182 ? 0xb488b4 : 0x84548c)); L.rect(168, 170, 18, 14, (x, y) => (y < 172 ? 0xfff4dc : 0xe4d4bc)); L.rect(184, 160, 4, 40, PAL.wood[2]);
    // the throne on its step
    L.rect(238, 206, 64, 7, (x, y) => (y === 206 ? 0xf8ecd4 : 0xc8b49c)); L.rect(246, 199, 48, 7, (x, y) => (y === 199 ? 0xf8ecd4 : 0xbca890));
    L.rect(258, 176, 26, 23, (x, y) => (y === 176 ? 0xf0cc80 : x > 279 ? 0x9c6c38 : 0xcc9850)); L.rect(261, 146, 20, 30, (x, y) => (Math.hypot(x - 271, y - 156) > 11 && y < 156 ? null : (x + y) % 7 === 0 ? 0xf0cc80 : RED[1]));
    // the wall between the rooms, and columns that taper downward
    L.rect(192, 30, 16, 184, (x, y) => (x < 194 ? 0x6c4638 : x > 205 ? 0x9c7454 : 0xd0a878));
    for (const cx of [322, 372, 426, 484]) { for (let y = 46; y < 208; y++) { const w = 8 - (y - 46) * 0.018; for (let d = -w; d <= w; d++) L.put(cx + d, y, RED[d < -w * 0.3 ? 0 : d < w * 0.5 ? 1 : 2]); } L.rect(cx - 13, 30, 26, 8, INDIGO[1]); L.ellipse(cx, 42, 12, 5, 0xe0b870); L.rect(cx - 9, 207, 18, 4, 0xe8dcc8); }
    return L;
  }
  // The house from outside: a blank whitewashed wall with a stepped top, a red-framed gate, a high window.
  function paintFront(k) {
    const L = k.layer(HOUSE_W, 214);
    for (let x = 0; x < L.w; x++) { const top = (x % 26 < 13 ? 46 : 54) + (x > 150 ? 26 : 0); for (let y = top; y < 210; y++) { const n = vnoise(x / 16, y / 12, 204) + (y - 60) / 260 + (vnoise(x / 3, y / 30, 205) > 0.8 ? 0.3 : 0); L.put(x, y, y - top < 2 ? 0xfffaec : x < 12 ? 0xc0a890 : x > 144 && x < 152 ? 0xa48c80 : y > 198 ? RED[1] : [0xf8ecd4, 0xe8d4b4, 0xd0b494][clamp(Math.floor(n + bayer(x, y) * 0.7 - 0.1), 0, 2)]); } }
    const g = GATE - HOUSE_X;
    L.rect(g - 24, 122, 48, 88, (x) => RED[x < g - 18 ? 0 : 1]); L.rect(g - 28, 116, 56, 8, INDIGO[1]); L.rect(g - 16, 132, 32, 78, (x, y) => (x < g - 12 ? 0x4c3030 : 0x1e1418));
    for (let x = 14; x < 144; x++) for (let y = 0; y < 14; y++) if (spiral(x, y)) L.put(x, y + 84, INDIGO[0]);
    for (const x of [172, 210]) { L.rect(x, 104, 14, 18, RED[1]); L.rect(x + 3, 107, 8, 13, 0x2c1e26); }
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
      const ground = k.layer(WORLD_W, 110);
      // barley in strips, some standing, some cut to stubble
      D.paintLand(ground, {
        top: 160, line: (x) => 172 + Math.sin(x / 70) * 5, seed: 201, cols: [0xf0dca0, 0xe4c880, 0xd0ac64, 0xb48c50, 0x947040],
        marks: [['grass', 9, [0xf8e4a0, 0xd8b868, 0x9c7840]], ['stone', 1.2, [0xf8ecd4, 0xc8b498, 0x8c7864]]],
        over: (x, y) => D.trail(x, y, 244 + Math.sin(x / 60) * 4, 9, [0xe8d0ac, 0xd4b890], 206) || (y < 212 && D.mod(Math.floor((x + (y - 170) * 2.4 + vnoise(x / 20, y / 8, 9) * 14) / 74), 3) === 1 ? (bayer(x, y) < 0.5 ? 0xb4b074 : 0x9ca064) : null),
      });
      // the coast: dunes, and the sea beyond them
      const coast = k.layer(700, 40);
      for (let x = 0; x < coast.w; x++) { const dune = 16 + Math.sin(x / 37) * 4 + Math.sin(x / 15) * 2; for (let y = 4; y < 40; y++) coast.put(x, y, y < dune ? (y === 4 ? 0xb4d0dc : vnoise(x / 18, y * 1.3, 207) > 0.62 ? 0x8cb8cc : 0x6898b8) : y - dune < 2 ? 0xfff0cc : bayer(x, y) < 0.4 ? 0xf0d8ac : 0xe4c898); }
      const palms = [0, 1].map((i) => D.paintPlant(k, 'date', 208 + i, 1.1 - i * 0.25));
      const tents = [D.paintTent(k, { w: 104, h: 54, poles: 3, cols: [0x7c6858, 0x5c4a42, 0x3c3030], stripe: 0xa88c6c, open: [0.4, 0.88] }), D.paintTent(k, { w: 70, h: 40, poles: 3, cols: [0x7c6858, 0x5c4a42, 0x3c3030], stripe: 0x9c5444, shut: true })];
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cirrus', 209, [0xfffaf0, 0xf4e4d0, 0xe4ccc0], 0.5);
      return { ground, coast, palms, tents, cloud, hall: paintHall(k), front: paintFront(k), stars: D.makeStars(240, 700, 170), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), n === 3 || n === 18 ? 1.6 : 5));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      const inside = s.track('inside', indoors(n) ? 1 : 0, 1.6);
      f.wash = 0.65;
      if (night < 0.45 && inside < 0.5) D.shine(f, sx, sy); else D.overcast(f);
      D.drift(f, t, A.cloud, 0.08, 0.8, { y: 60, reveal: 1 - night });
      D.drawStars(f, t, A.stars, night);
      // the moon in the chamber window (20:3-7)
      if (n >= 3 && n <= 7) D.moon(f, 56, 128, 0.35, 8);
      f.layer(A.coast, 0.2, { y: 144 });
      f.layer(A.ground, 1, { y: 160 });
      D.place(f, A.palms[1], 292, 190); D.place(f, A.palms[1], 702, 184); D.place(f, A.palms[0], 778, 188);
      D.place(f, A.tents[1], TENTS - 32, 212); D.place(f, A.tents[0], TENTS + 36, 222);
      f.layer(A.hall, 1, { x: HOUSE_X, y: 0, reveal: inside });
      f.layer(A.front, 1, { x: HOUSE_X, y: 12, reveal: 1 - inside });
      const P = f.at(1);
      // standing lamps in the house by night and at dusk
      const lamps = inside * s.track('lamps', n >= 3 && n <= 7 ? 1 : n >= 17 ? 0.8 : 0, 2);
      if (lamps > 0.01) for (const x of [ROOM - 48, COURT - 22, COURT + 130]) { P.rect(x - 1, 178, 3, 46, PAL.wood[1]); P.rect(x - 6, 222, 13, 2, PAL.wood[2]); P.ellipse(x, 177, 6, 2.4, 0xe0b870); D.fire(P, t + x, x, 175, 2, 10, lamps); f.light(x, 172, 92, lamps * 0.7, 1); }
      // the flocks and herds given to Abraham (20:14 on)
      const flock = s.track('flock', n >= 14 ? 1 : 0, 2);
      for (let i = 0; i < 7; i++) {
        const home = TENTS + 122 + i * 19, x = Math.round(flock >= 0.99 ? home : GATE + (home - GATE) * flock);
        if (inside > 0.5) continue;
        if (n >= 14 || flock > 0.01) D.creature(P, i % 3 === 2 ? 'ox' : 'sheep', x, FEET - 18 + (i % 3) * 8, { dir: -1, frame: flock < 0.99 ? t * 5 + i : 0, pose: flock >= 0.99 && i % 2 ? 'graze' : undefined });
      }
      // the silver laid before Sarah (20:16)
      const silver = s.track('silver', n >= 16 ? 1 : 0, 1.5);
      if (silver > 0.01 && inside < 0.5) { const S = f.at(1, { reveal: silver }).as('silver'); S.rect(TENTS + 128, FEET - 5, 8, 5, (x, y) => (y === FEET - 5 ? PAL.wood[1] : PAL.wood[2])); for (let i = 0; i < 4; i++) S.glow(TENTS + 129 + i * 2, FEET - 6, [0.9, 0.92, 0.95], 0.5 + 0.3 * Math.sin(t * 3 + i)); }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET + 2, spread: n >= 8 ? 7 : 0, walk: () => (n === 2 || n === 14 ? { pace: 50, max: 4 } : {}) });

      // the light of the dream (20:3-7) and the light over the house after Abraham prays (20:17-18)
      A.dream = s.track('dream', n >= 3 && n <= 7 ? (n === 6 ? 1.3 : 1) : 0, 2);
      if (A.dream > 0.01) f.light(ROOM + 4, FEET - 40, 110, A.dream * 0.7, 1);
      A.bless = s.track('bless', n >= 17 ? 1 : 0, 3);
      if (A.bless > 0.01) f.light(n === 17 ? HOUSE_X + 70 : COURT + 40, FEET - 60, 150, A.bless * 0.5, 1);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.dream > 0.01) {
        D.shaft(f, t, f.sx(ROOM + 4, 1), FEET - 8, A.dream * 0.8, { spread: 30, lean: -80, color: 0xfff0c8 });
      }
      if (A.bless > 0.01) for (let i = 0; i < 20; i++) { const a = t * 0.3 + i * 0.9; f.add(f.sx(A.n === 17 ? HOUSE_X + 70 : COURT + 40, 1) + Math.cos(a) * (40 + i * 3), FEET - 60 + Math.sin(a * 1.2) * 14, 0.3 * A.bless, 0.28 * A.bless, 0.18 * A.bless); }

    },
  });
})(globalThis.Diorama);
