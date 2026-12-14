// Exodus 1. The land of Goshen and the delta beyond it, with the pyramids small on the horizon. On the left,
// the Hebrew village of mud-brick houses among palms, where Jacob comes in with his sons and, after the
// quiet of Joseph's tomb, the houses and the people multiply. In the middle, the brick fields under a
// white sky: a mud pit, rows of bricks drying, men bent to the work and carrying, taskmasters with rods,
// and the walls of the treasure city rising course by course. On the right, the painted hall of the new
// king, where he takes counsel and calls in the midwives; a night when the midwives save a son alive;
// two houses built for them; and last, a red evening on the terrace above the river, where Pharaoh
// gives his charge.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 1460;
  const HORIZON = 168;
  const FEET = 234;
  const PIT = 500, CITY = 610, HALL = 1010, THRONE = 1200, RIVER = 1336;
  const HOUSES = [24, 70, 118, 164, 212, 300, 344, 390, 436, 262];
  const MIDWIFE_HOUSES = [452, 404];

  const SKIES = {
    gold: { cols: [0x4a5a8a, 0x8a8aa0, 0xd8b890, 0xf0d0a0, 0xfce8c4], amb: [1.04, 0.94, 0.82] },
    dusk: { cols: [0x241c3c, 0x4a2e52, 0x8a4a5a, 0xc0705a, 0xe09a6a], amb: [0.76, 0.6, 0.6] },
    day: { cols: [0x5a88c0, 0x90b0d0, 0xd0d4c8, 0xe8e0c8, 0xf6eed8], amb: [1.04, 1.0, 0.92] },
    court: { cols: [0x6a7aa0, 0xa0a8b8, 0xdcd0b8, 0xecdcbc, 0xf8ecd4], amb: [1.0, 0.96, 0.88] },
    glare: { cols: [0xb8a888, 0xd8c8a4, 0xecdcb8, 0xf6e8c8, 0xfff4de], amb: [1.16, 1.04, 0.86] },
    night: { cols: [0x060818, 0x0c1028, 0x161c40, 0x1e2650, 0x283058], amb: [0.4, 0.42, 0.6] },
    blood: { cols: [0x2a1424, 0x5a1e2c, 0x9a3428, 0xc85a30, 0xe88a44], amb: [0.92, 0.62, 0.52] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const PLACE = (n) => (n <= 7 ? 'village' : n <= 10 ? 'hall' : n <= 14 ? 'field' : n <= 16 ? 'hall' : n === 17 ? 'village' : n <= 19 ? 'hall' : n <= 21 ? 'village' : 'river');
  const skyName = (n) => (n <= 5 ? 'gold' : n === 6 ? 'dusk' : n === 7 || n === 20 || n === 21 ? 'day' : n === 17 ? 'night' : n >= 11 && n <= 14 ? 'glare' : n === 22 ? 'blood' : 'court');
  const SUN = { gold: [120, 150], dusk: [380, 196], day: [300, 50], court: [1100, 70], glare: [700, 24], night: [300, 320], blood: [1400, 190] };
  const CAM = { village: 0, field: 430, hall: 920, river: 980 };

  const SONS = ['reuben', 'simeon', 'levi', 'judah', 'issachar', 'zebulun', 'benjamin', 'dan', 'naphtali', 'gad', 'asher'];
  const SON_LOOK = ['son', 'son2', 'shem', 'ham', 'japheth', 'enos', 'cainan', 'mahalaleel', 'jared', 'lamech2', 'haran'];
  const NAMED = { 2: [0, 1, 2, 3], 3: [4, 5, 6], 4: [7, 8, 9, 10] };
  const START = { jacob: 330, joseph: 120, king: THRONE, sh: HALL + 60, pu: HALL + 80, tm1: 560, tm2: 760, c1: THRONE - 70, c2: THRONE - 90, mother: 160 };
  SONS.forEach((k, i) => (START[k] = 470 + i * 8));

  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    if (n <= 5) {
      // Jacob comes in with his sons; Joseph, in Egyptian dress, goes out to meet them
      at.jacob = { x: n === 1 ? lerp(330, 250, clamp(v / 4, 0, 1)) : 250, dir: -1, old: true, hold: 'staff', hand: [3, -13], smile: n === 5 };
      at.joseph = { x: 214, dir: 1, hand: n === 1 ? [7, -14] : n === 5 ? [6, -18] : null, smile: true };
      SONS.forEach((k, i) => {
        const named = (NAMED[n] || []).includes(i);
        at[k] = { person: SON_LOOK[i], x: 276 + i * 16, dir: -1, pose: named ? 'raise' : 'stand', look: named ? 'up' : 'ahead' };
      });
    }
    if (n >= 8 && n <= 10 || n >= 15 && n <= 16 || n >= 18 && n <= 19) {
      at.king = { person: 'newking', x: n === 10 ? THRONE - 26 : THRONE, dir: -1, pose: n === 8 || n === 15 ? 'sit' : 'stand', hand: n === 9 ? [8, -14] : n === 10 ? [6, -20] : n === 16 ? [8, -10] : n === 18 ? [8, -18] : null, look: n === 8 ? 'ahead' : 'down' };
      if (n <= 10) { at.c1 = { person: 'egyptian', x: THRONE - 70, dir: 1, look: n === 10 ? 'up' : 'ahead', pose: n === 8 ? 'kneel' : n === 10 ? 'raise' : 'stand' }; at.c2 = { person: 'taskmaster', x: THRONE - 96, dir: 1, hand: n === 10 ? [7, -16] : null }; }
      else {
        at.sh = { person: 'shiphrah', x: THRONE - 64, dir: 1, pose: n === 15 || n === 18 ? 'kneel' : 'stand', look: n === 16 ? 'down' : 'ahead', hand: n === 19 ? [7, -14] : null };
        at.pu = { person: 'puah', x: THRONE - 84, dir: 1, pose: n === 15 || n === 18 ? 'kneel' : 'stand', look: n === 16 ? 'down' : 'ahead', hand: n === 19 ? [6, -10] : null };
      }
    }
    if (n >= 11 && n <= 14) {
      at.tm1 = { person: 'taskmaster', x: 568, dir: -1, hold: 'staff', pose: n >= 13 ? 'raise' : 'stand', hand: n >= 13 ? null : [3, -13] };
      at.tm2 = { person: 'taskmaster', x: 760, dir: -1, hold: 'staff', hand: [3, -13], look: n === 12 ? 'down' : 'ahead' };
    }
    if (n === 17) {
      // night: a son born, and the midwives keep him alive
      at.mother = { person: 'daughter', x: 150, dir: 1, pose: 'sit', look: 'up', smile: true };
      at.sh = { person: 'shiphrah', x: 176, dir: -1, hold: 'baby', hand: [3, -15], smile: true };
      at.pu = { person: 'puah', x: 196, dir: -1, hold: 'fire', hand: [5, -14] };
    }
    if (n === 21) {
      at.sh = { person: 'shiphrah', x: MIDWIFE_HOUSES[0] - 24, dir: -1, smile: true, hand: [6, -16] };
      at.pu = { person: 'puah', x: MIDWIFE_HOUSES[1] - 24, dir: 1, smile: true };
    }
    if (n === 22) at.king = { person: 'newking', x: 1318, dir: 1, pose: 'stand', hand: [9, -16], look: 'ahead' };
    return at;
  }

  // the Hebrews: a crowd of a given size spread between x0 and x1, some at work
  const FOLK = ['son', 'son2', 'daughter', 'daughter2', 'shemwife', 'hamwife', 'japhethwife', 'shem', 'ham', 'japheth', 'wife', 'noahwife'];
  function crowd(f, count, x0, x1, seed, t, mode) {
    const people = [];
    for (let i = 0; i < count; i++) people.push({ i, x: x0 + h2(i, seed) * (x1 - x0), back: (i * 7) % 3 });
    people.sort((a, b) => b.back - a.back);
    for (const { i, x, back } of people) {
      const P = f.at(1);
      const o = { who: FOLK[i % FOLK.length], figure: 'crowd', dir: h2(i, seed + 1) > 0.5 ? 1 : -1, frame: t * 3 + i };
      let px = x;
      if (mode === 'work') {
        if (i % 3 === 0) { // carrying bricks from the pit to the walls
          const k = (t * 0.06 + h2(i, seed + 2)) % 1, out = k < 0.5;
          px = PIT + 30 + (out ? k * 2 : (1 - k) * 2) * 100; o.dir = out ? 1 : -1; o.pose = 'walk';
          if (out) { o.hold = 'sack'; o.hand = [4, -14]; }
        } else o.pose = 'work';
      } else if (mode === 'still') o.pose = i % 4 === 0 ? 'sit' : 'stand';
      else if (i % 5 === 0) { o.pose = 'walk'; px = x + Math.sin(t * 0.3 + i) * 12; o.dir = Math.cos(t * 0.3 + i) > 0 ? 1 : -1; }
      D.person(P, Math.round(px), FEET - 6 - back * 3, o);
    }
  }

  function paintHouse(k, seed) {
    const L = k.layer(30, 22);
    L.rect(1, 5, 28, 17, (x, y) => (h2(x + seed, y) < 0.06 ? PAL.terra[3] : y === 5 || x > 25 ? PAL.terra[2] : (x + (y >> 1) * 4) % 8 === 0 ? PAL.terra[2] : PAL.terra[1]));
    L.rect(0, 3, 30, 2, PAL.wood[2]);
    for (let x = 1; x < 30; x += 3) L.put(x, 2, PAL.wood[3]);
    L.rect(8 + (seed % 3) * 4, 11, 6, 11, PAL.ink);
    L.rect(20, 9, 3, 3, PAL.wood[4]);
    return L;
  }

  // The treasure city: walls of mud brick with towers, a ramp of earth and scaffolding, granaries behind.
  function paintCity(k) {
    const W = 330, H = 96, L = k.layer(W, H);
    const brick = (x, y) => (y % 4 === 0 ? PAL.terra[3] : (x + (y >> 2) * 3) % 7 === 0 ? PAL.terra[3] : h2(x, y) < 0.05 ? PAL.terra[0] : PAL.terra[2]);
    for (let i = 0; i < 4; i++) { const cx = 120 + i * 50; L.ellipse(cx, 30, 16, 22, (x, y) => (x > cx + 8 ? PAL.terra[3] : y < 16 ? PAL.terra[1] : PAL.terra[2])); }
    L.rect(70, 40, 240, 56, brick);
    for (const tx of [60, 150, 230, 300]) { L.rect(tx, 24, 22, 72, (x, y) => (x > tx + 17 ? PAL.terra[4] : brick(x, y))); for (let x = tx; x < tx + 22; x += 5) L.rect(x, 20, 3, 4, PAL.terra[3]); }
    L.rect(176, 66, 18, 30, PAL.ink);
    // the ramp of earth they drag the bricks up
    for (let y = 40; y < H; y++) for (let x = Math.round(70 - (y - 40) * 1.2); x < 70; x++) L.put(x, y, (x + y) % 5 === 0 ? PAL.sand[2] : PAL.wood[1]);
    // scaffolding of poles on the unfinished side
    for (let x = 238; x < 300; x += 12) L.line(x, 30, x, 96, PAL.wood[3]);
    for (let y = 36; y < 96; y += 14) L.line(236, y, 300, y, PAL.wood[3]);
    return L;
  }

  // The king's hall: a cutaway of painted walls and lotus columns, a dais and a throne.
  function paintHall(k) {
    const W = 290, H = 112, L = k.layer(W, H);
    L.rect(0, 10, W, 98, (x, y) => (y < 18 ? (x % 8 < 4 ? PAL.honey[2] : 0xa83a2a) : y > 92 ? PAL.stone[2] : (x % 24 < 2 ? 0x24484e : y % 26 === 0 ? PAL.honey[3] : 0x2e5a62)));
    // rows of painted signs on the back wall
    for (let r = 0; r < 3; r++) for (let x = 6; x < W - 6; x += 6) if (h2(x, r + 40) > 0.3) L.rect(x, 28 + r * 22, 2 + (h2(x, r) > 0.6 ? 1 : 0), 3, h2(x, r + 9) > 0.5 ? PAL.honey[1] : 0x8ac0b0);
    L.rect(0, 0, W, 10, (x, y) => (y === 9 ? PAL.stone[3] : PAL.stone[1]));
    L.rect(0, 104, W, 8, (x, y) => (y === 104 ? PAL.stone[0] : PAL.stone[2]));
    for (const cx of [14, 96, 236, 280]) {
      L.rect(cx - 5, 18, 10, 86, (x, y) => (x > cx + 2 ? PAL.stone[2] : (y >> 3) % 3 === 0 ? 0xd8c8a0 : PAL.cream));
      L.ellipse(cx, 18, 9, 6, (x, y) => (y < 16 ? 0x5a9a7a : PAL.honey[2]));
      L.rect(cx - 5, 96, 10, 2, 0xa83a2a);
    }
    // the dais and the throne
    L.rect(THRONE - HALL - 30, 96, 60, 8, (x, y) => (y === 96 ? PAL.honey[1] : PAL.honey[3]));
    L.rect(THRONE - HALL + 2, 66, 12, 30, (x, y) => (x > THRONE - HALL + 11 ? PAL.honey[4] : PAL.honey[2]));
    L.rect(THRONE - HALL - 6, 84, 20, 4, PAL.honey[3]);
    return L;
  }

  D.scene({
    id: 'bondage',
    textArea: 'top',
    verses: {
      '1:1': 'Gold morning in Goshen. Old Jacob comes in among the mud-brick houses with his sons, and Joseph goes out to meet him.',
      '1:2': 'Reuben, Simeon, Levi and Judah lift their hands as they are named.',
      '1:3': 'Then Issachar, Zebulun and Benjamin.',
      '1:4': 'Then Dan, Naphtali, Gad and Asher.',
      '1:5': 'Seventy souls: wives and children fill the village behind them, and Jacob smiles.',
      '1:6': 'Dusk. Joseph is dead, and all that generation: the village stands empty, and a tomb among the palms.',
      '1:7': 'Day again, and the land is filled: houses crowd the village and the people are everywhere.',
      '1:8': 'A painted hall. A new king sits on the throne, his counsellors bowed before him.',
      '1:9': 'He stands and points out toward Goshen: they are more and mightier than we.',
      '1:10': 'He lifts his hand: let us deal wisely with them.',
      '1:11': 'A white sky over the brick fields. Taskmasters with rods stand over the Hebrews, and the walls of a treasure city begin to rise.',
      '1:12': 'Yet the more they are afflicted, the more of them there are; the walls climb higher.',
      '1:13': 'The taskmasters raise their rods; the work goes on with rigour.',
      '1:14': 'Mortar and brick: men bent over the pit, men carrying, rows of bricks drying, and the city walls standing tall.',
      '1:15': 'In the hall, the two Hebrew midwives, Shiphrah and Puah, kneel before the king.',
      '1:16': 'He leans toward them and gives his order.',
      '1:17': 'Night in Goshen. By lamplight a mother sits at her door, and the midwife holds up her newborn son, alive.',
      '1:18': 'In the hall the king rises in anger: why have ye done this thing?',
      '1:19': 'The midwives stand and answer him.',
      '1:20': 'Day in Goshen: the people multiply, more than ever.',
      '1:21': 'Two new houses are built for the midwives, and they stand smiling at their doors.',
      '1:22': 'A red evening on the terrace above the river. Pharaoh points to the Nile and gives his charge.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'dry', HORIZON - 4, HORIZON, {
        seed: 301,
        color(x, wy, d, n) {
          if (x > RIVER + (vnoise(x * 0.1, wy * 0.2, 302) - 0.5) * 10) return wy % 5 === 0 && h2(x, wy) < 0.3 ? PAL.blue[2] : n > 0.5 ? PAL.blue[3] : PAL.blue[4];
          if (x > RIVER - 14 && h2(x, wy) < 0.4) return PAL.green[4];
          if (d < 1) return PAL.sand[0];
          // green fields of Goshen, the trodden brown brick fields, the paved court of the king
          if (x < 470 + (bayer(x, wy) - 0.5) * 30) return h2(x, wy) < 0.08 ? PAL.green[4] : h2(x + 7, wy) < 0.06 ? PAL.green[1] : n > 0.5 ? PAL.green[2] : PAL.green[3];
          if (x < 960 + (bayer(x, wy) - 0.5) * 30) return h2(x, wy) < 0.07 ? PAL.terra[3] : h2(x + 5, wy) < 0.08 ? PAL.wood[1] : n > 0.55 ? PAL.sand[1] : PAL.sand[2];
          return (x + wy * 3) % 16 === 0 || wy % 8 === 0 ? PAL.stone[2] : PAL.stone[1];
        },
      });
      // far horizon with the pyramids
      const far = k.layer(1000, 50);
      for (let i = 0; i < 5; i++) {
        const cx = 120 + i * 190 + h2(i, 303) * 60, hh = 14 + h2(i, 304) * 26;
        for (let y = 0; y < hh; y++) for (let dx = -y * 1.1; dx <= y * 1.1; dx++) far.put(Math.round(cx + dx), 50 - hh + y, dx > 0 ? 0xb89a78 : 0xe0c8a0);
      }
      for (let x = 0; x < 1000; x++) for (let y = 46; y < 50; y++) far.put(x, y, 0xc8b490);
      const palms = [0, 1, 2, 3, 4, 5].map((i) => D.paintTree(k, 'palm', 310 + i, 0.8 + (i % 3) * 0.15));
      const houses = HOUSES.map((x, i) => paintHouse(k, i * 5 + 1));
      const midwife = MIDWIFE_HOUSES.map((x, i) => paintHouse(k, i * 7 + 3));
      const tomb = k.layer(36, 20);
      tomb.poly([[0, 20], [4, 2], [32, 2], [36, 20]], (x, y) => (x > 28 ? PAL.stone[3] : y < 4 ? PAL.stone[0] : PAL.stone[1]));
      tomb.rect(15, 10, 6, 10, PAL.ink);
      const reeds = k.layer(124, 20);
      for (let i = 0; i < 70; i++) { const x = h2(i, 320) * 124, hh = 8 + h2(i, 321) * 12; reeds.line(x, 20, x + (h2(i, 322) - 0.5) * 3, 20 - hh, i % 3 ? PAL.green[3] : PAL.green[4]); }
      return { ground, far, palms, houses, midwife, tomb, reeds, city: paintCity(k), hall: paintHall(k), stars: D.makeStars(300, 900, 160), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n), place = PLACE(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM[place], 4));
      f.haze = sky === 'glare' ? 0.16 : 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      if (night < 0.45) D.drawSun(f, sx, sy);
      D.drawStars(f, t, A.stars, night);

      f.layer(A.far, 0.3, { y: HORIZON - 46 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });
      // palms along the village and by the river
      [40, 140, 236, 330, 1320, 1440].forEach((x, i) => f.layer(A.palms[i], 0.92, { x: x - A.palms[i].w / 2, y: FEET - 12 - A.palms[i].h }));
      f.layer(A.reeds, 1, { x: RIVER - 20, y: FEET - 24 });

      // the village grows: four houses, then eight, then ten (1:7, 1:20)
      const many = n >= 7 && n !== 17 ? (n >= 20 ? 10 : 8) : 5;
      A.houses.forEach((L, i) => { if (i < many) f.layer(L, 1, { x: HOUSES[i] - 15, y: FEET - 30 - (i % 2) * 3 }); });
      // Joseph's tomb (1:6 on)
      if (n >= 6) f.layer(A.tomb, 1, { x: 282, y: FEET - 34, reveal: s.track('tomb', 1, 3) });
      // the houses God made for the midwives (1:21)
      const mw = s.track('mw', n === 21 ? 1 : n === 22 ? 1 : 0, 3);
      if (mw > 0.01 && n >= 21) A.midwife.forEach((L, i) => f.layer(L, 1, { x: MIDWIFE_HOUSES[i] - 15, y: FEET - 24 - i * 2, grow: mw }));

      // the treasure city rising (1:11-14), and finished for good after
      const rise = s.track('rise', n < 11 ? 0 : n === 11 ? 0.35 : n === 12 ? 0.6 : n === 13 ? 0.8 : 1, 4);
      if (rise > 0.01) f.layer(A.city, 1, { x: CITY, y: FEET - A.city.h, grow: rise });
      // the mud pit and the bricks drying in rows
      const P = f.at(1);
      P.ellipse(PIT, FEET + 6, 26, 5, (x, y) => (y < FEET + 4 ? PAL.wood[2] : PAL.wood[3]));
      const bricks = Math.floor(s.track('bricks', n < 11 ? 4 : n === 11 ? 20 : n === 12 ? 40 : n === 13 ? 60 : 84, 4));
      for (let i = 0; i < bricks; i++) { const bx = 540 + (i % 12) * 6, by = FEET + 10 + Math.floor(i / 12) * 4; P.rect(bx, by, 4, 2, PAL.terra[1]); P.put(bx + 3, by + 1, PAL.terra[3]); }

      f.layer(A.hall, 1, { x: HALL, y: FEET + 6 - A.hall.h });

      // the Hebrews
      if (n === 5) crowd(f, 14, 20, 250, 330, t, 'still');
      if (n === 7 || n === 20) crowd(f, n === 20 ? 26 : 18, 8, 460, 331, t, 'live');
      if (n === 21) crowd(f, 12, 8, 330, 331, t, 'live');
      if (n >= 11 && n <= 14) crowd(f, n === 11 ? 8 : n === 12 ? 14 : 18, PIT - 30, PIT + 160, 332, t, 'work');

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET, walk: () => ({}) });

      // light: the hall lamps, the lamp at the door at night, the counsel and the charge
      if (place === 'hall') for (const x of [HALL + 60, HALL + 250]) { P.glow(x, FEET - 30, [1, 0.7, 0.36], 0.6); f.light(x, FEET - 30, 40, 0.4, 1); }
      if (n === 17) { f.light(190, FEET - 14, 50, 0.9, 1); P.glow(150, FEET - 18, [1, 0.62, 0.28], 0.6); }
      const halo = s.track('lMid', n === 17 || n === 21 ? 1 : 0, 2);
      if (halo > 0.01) f.light(n === 21 ? 420 : 176, FEET - 20, 40, halo * 0.5, 1);
      if (n === 22) { f.light(RIVER + 40, FEET, 60, 0.4, 1); f.light(1318, FEET - 16, 30, 0.6, 1); }
      f.water(RIVER, HORIZON, WORLD_W, 270, HORIZON, 1);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // dust over the brick fields
      if (n >= 11 && n <= 14) for (let i = 0; i < 40; i++) f.blend(((h2(i, 1) * 520 + t * 8) % 520) - 20, FEET - 10 - h2(i, 3) * 40 + Math.sin(t + i) * 2, PAL.sand[1], 0.25);
    },
  });
})(globalThis.Diorama);
