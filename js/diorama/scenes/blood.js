// Exodus 7. At dawn on the river stairs the LORD tells Moses: I have made you a god to Pharaoh, and Aaron
// your prophet; I will harden his heart and multiply my wonders. Moses is eighty, Aaron eighty-three.
// In the court Aaron casts down his rod and it becomes a serpent; Pharaoh's sorcerers do the same with
// their enchantments, but Aaron's rod swallows their rods. Pharaoh's heart is hard. In the morning, at
// the royal landing where Pharaoh goes down to the water, Aaron stretches the rod over the Nile and
// strikes it: the river turns to blood, the fish die, the river stinks; the magicians do likewise, and
// Pharaoh turns and goes into his house. The Egyptians dig round the river for water, seven days.
// Its own: a river turned. A royal stair of white stone going down into the Nile, and the whole breadth
// of the water going red under it; before that, serpents on a polished floor seen from the floor.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n >= 10 && n <= 13 ? 'court' : 'stairs');

  const SKIES = {
    dawn: { cols: [0x5a6aa6, 0x9c90b2, 0xeab4a4, 0xf8cca6, 0xffe2c0], amb: [0.96, 0.88, 0.84] },
    morning: { cols: [0x7aa4d4, 0xaac4dc, 0xe8e2d0, 0xf8ead0, 0xfff4e2], amb: [1.06, 1.02, 0.96] },
    red: { cols: [0x8a7090, 0xb48a90, 0xd8a08a, 0xe8aa84, 0xf0b888], amb: [1.04, 0.88, 0.8] },
  };
  const skyName = (n) => (n <= 9 ? 'dawn' : n <= 19 ? 'morning' : 'red');

  // ================================================================ the river stairs (7:1-9, 14-25)
  const WATER_Y = 176;
  function paintStairs(k) {
    const L = k.layer(520, 270);
    // the far bank: palms and fields, low
    for (let x = 0; x < 520; x++) for (let y = 150; y < 160; y++) L.put(x, y, y < 152 ? 0x9ab070 : 0x7a9a58);
    // the landing: a white stone platform at the left, steps going down into the water
    for (let x = 0; x < 260; x++) {
      const edge = 160 + Math.max(0, x - 140) * 0.9;
      for (let y = Math.floor(edge); y < 270; y++) {
        const step = x > 140 ? Math.floor((x - 140) / 10) : -1;
        let c = step >= 0 ? ((x - 140) % 10 < 2 ? 0xc8b898 : 0xf0e6d0) : (Math.floor(x / 24) + Math.floor(y / 12)) % 2 ? 0xe8dcc4 : 0xf2e8d4;
        if (y - edge < 2) c = 0xfffaee;
        L.put(x, y, c);
      }
    }
    // a pylon gate behind the landing, Pharaoh's house beyond
    for (let x = 20; x < 140; x++) for (let y = 70; y < 162; y++) { const w = 60 - (y - 70) * 0.06; if (Math.abs(x - 80) > w) continue; L.put(x, y, y < 76 ? 0x2a4a8a : Math.abs(x - 80) < 12 && y > 110 ? 0x2a1e20 : (x + y) % 17 === 0 ? 0xd8cab0 : 0xf0e4cc); }
    return L;
  }
  function stairs(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 380, n <= 9 ? 140 : 40, { r: 12, halo: 80 });
    f.layer(A.stairL, 1, { x: -20, y: 0 });
    const P = f.at(1);
    // the river, turning red from the stroke (7:20) and stinking for seven days (7:21-25)
    const red = s.track('red', n >= 20 ? 1 : 0, n === 20 ? 4 : 1);
    for (let x = 0; x < 480; x++) for (let y = WATER_Y - 18; y < 270; y++) {
      if (x < 240 && y > 160 + Math.max(0, x - 120) * 0.9) continue; // the landing covers it
      const r = Math.sin(x * 0.15 - t * 1.5 + y * 0.8) * Math.sin(y * 0.4 + t), sp = (x - 240) / 240 + (y - WATER_Y) / 90;
      const k = clamp(red * 1.6 - Math.max(0, -sp) * 0.2, 0, 1) * (n === 20 ? clamp(v / 3 - Math.abs(x - 240) / 300, 0, 1) : 1);
      const blue = r > 0.7 ? 0x9ac4d0 : y < WATER_Y - 14 ? 0x5a8ca0 : 0x3a7090, bloody = r > 0.7 ? 0xc85a4a : y < WATER_Y - 14 ? 0x8a2a2a : 0x6a1a1e;
      P.put(x, y, k > 0.5 ? bloody : blue);
    }
    f.water(0, WATER_Y - 18, 480, 270, WATER_Y - 19, 1);
    // dead fish floating (7:21)
    if (n >= 21) for (let i = 0; i < 12; i++) { const x = 260 + Math.round(h2(i, 1) * 200), y = 186 + Math.round(h2(i, 2) * 70); P.put(x, y, 0xd8d0c0); P.put(x + 1, y, 0xd8d0c0); P.put(x + 2, y, 0xb8b0a0); P.put(x - 1, y - 1, 0xb8b0a0); }
    // the Egyptians digging round the river for water (7:24)
    if (n >= 24) for (let i = 0; i < 4; i++) { const x = 40 + i * 40; P.ellipse(x, 252, 10, 3, 0x6a5440); D.person(D.scaled(P, x + 10, 250, 2), x + 10, 250, { who: i % 2 ? 'egyptian' : 'egyptwoman', figure: 'crowd', dir: -1, pose: 'work', frame: t * 2 + i }); }
    // the seven days (7:25)
    if (n === 25) for (let i = 0; i < 7; i++) P.glow(300 + i * 20, 60, [0.9, 0.5, 0.4], 1);
    const at = {};
    at.moses = { person: 'moses', x: 150, dir: 1, scale: 3, y: 222, hold: 'staff', look: n <= 9 ? 'up' : 'ahead', hand: n === 16 || n === 17 || n === 18 ? [8, -16] : n === 6 ? [6, -20] : n === 9 ? [9, -10] : null };
    if (n === 8) at.moses.dir = -1;
    at.aaron = { person: 'aaron', x: n === 20 ? 205 : 185, dir: 1, scale: 3, y: n === 20 ? 236 : 226, hold: n === 20 || n === 19 ? undefined : undefined, hand: n === 20 ? (v < 2 ? [6, -26] : [10, -6]) : n === 19 ? [6, -18] : n === 2 ? [7, -14] : n === 9 ? [3, -22] : null, look: n === 8 ? 'up' : 'ahead' };
    if (n >= 15) at.pharaoh = { person: 'newking', x: n === 23 ? 40 : 90, dir: n === 23 ? -1 : 1, scale: 3, y: 214, hand: n === 16 ? null : n === 22 ? [9, -12] : null, look: n === 21 ? 'down' : 'ahead' };
    if (n === 22) for (let i = 0; i < 2; i++) at[`mg${i}`] = { person: 'egyptian', cloth: [0xf8f4ea, 0x3a3a3a, 0x222222], x: 110 + i * 20, dir: 1, scale: 3, y: 230 + i * 6, hand: [9, -12] };
    D.drawCast(f, s, A.stMem, at, { moses: 150, aaron: 185, pharaoh: 40, mg0: 110, mg1: 130 }, { walk: () => ({ pace: 40, max: 3 }), wind: 0.4 });
    // the rod held out over the river (7:20)
    if (n === 20) { const R = P.as('rod'); for (let i = 0; i < 24; i++) R.put(205 + 24 + i, 236 - 60 + Math.round(i * (v < 2 ? -0.6 : 0.9)), PAL.wood[2]); }
    A.voice = s.track('voice', n <= 9 || n === 14 || n === 19 ? 1 : 0, 2);
    if (A.voice > 0.01) f.light(160, 120, 160, A.voice * 0.5, 1);
    A.where = 'stairs'; A.stink = n >= 21;
  }

  // ================================================================ the court, from the floor (7:10-13)
  function paintCourt(k) {
    const L = k.layer(480, 270);
    for (let x = 0; x < 480; x++) for (let y = 0; y < 190; y++) L.put(x, y, y < 14 ? ((x >> 3) % 2 ? 0x2a4a8a : 0xd8b048) : (x + y) % 23 === 0 ? 0xe0d2b8 : 0xeee4d0);
    for (const cx of [60, 420]) for (let y = 14; y < 190; y++) for (let d = -10; d <= 10; d++) L.put(cx + d, y, y < 28 ? (d < 0 ? 0x3a8a5a : 0x5aaa6a) : (y - 28) % 30 < 2 ? 0xc84a3a : d < -4 ? 0xc8c0b0 : 0xf0e8dc);
    // the throne on its dais under a canopy, at the back
    L.rect(200, 120, 80, 70, (x, y) => (y < 124 ? 0x2a4a8a : 0xe8d8bc));
    L.rect(226, 150, 28, 40, (x, y) => (y < 154 ? 0xf0cc80 : 0xcc9850));
    // the polished floor, holding reflections, running at us
    for (let x = 0; x < 480; x++) for (let y = 190; y < 270; y++) L.put(x, y, (Math.floor(x / 40 - (y - 190) / 30) + Math.floor((y - 190) / 14)) % 2 ? 0xd8c8a8 : 0xc8b494);
    return L;
  }
  function serpent(P, x, y, len, t, seed, col) {
    const S = D.scaled(P.as('serpents'), x, y, 2);
    for (let i = 0; i < len; i++) { const yy = y + Math.round(Math.sin(i / 3 + t * 4 + seed) * 2); S.put(x + i, yy, (i % 3) ? col : mixc(col, 0x000000, 0.3)); S.put(x + i, yy - 1, mixc(col, 0xffffff, 0.2)); }
    S.put(x + len, y + Math.round(Math.sin(len / 3 + t * 4 + seed) * 2) - 1, 0xd83a2a);
  }
  function court(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    f.layer(A.courtL, 1);
    const P = f.at(1);
    f.water(0, 190, 480, 270, 189, 1);
    // the rods cast down and become serpents (7:10-12); Aaron's swallows theirs
    if (n >= 10) {
      const swallow = n === 12 ? clamp((v - 2) / 4, 0, 1) : n > 12 ? 1 : 0;
      serpent(P, 180, 236, 22 + Math.round(swallow * 8), t, 0, 0x6a8a3a);
      if (n >= 11) for (let i = 0; i < 3; i++) { if (swallow > (i + 1) / 4) continue; serpent(P, 280 + i * 40, 230 + i * 10, 16, t, i + 1, 0x8a6a3a); }
    }
    D.person(D.scaled(P, 240, 186, 2), 240, 186, { who: 'newking', figure: 'pharaoh', dir: -1, pose: 'sit', hand: n === 11 ? [8, -14] : null, look: n === 13 ? 'ahead' : 'down' });
    const at = {
      moses: { person: 'moses', x: 70, dir: 1, scale: 4, y: 262, hold: 'staff', look: 'down' },
      aaron: { person: 'aaron', x: 120, dir: 1, scale: 4, y: 266, hand: n === 10 ? [10, -6] : null, look: 'down' },
    };
    if (n >= 11) for (let i = 0; i < 3; i++) at[`mg${i}`] = { person: 'egyptian', cloth: [0xf8f4ea, 0x3a3a3a, 0x222222], x: 360 + i * 36, dir: -1, scale: 4, y: 256 + (i % 2) * 8, hand: n === 11 ? [10, -6] : null, look: n === 12 ? 'down' : 'ahead' };
    D.drawCast(f, s, A.coMem, at, { moses: 70, aaron: 120, mg0: 480, mg1: 480, mg2: 480 }, { walk: () => ({ pace: 50, max: 3 }), wind: 0 });
    A.where = 'court';
  }

  D.scene({
    id: 'blood',
    textArea: 'top',
    verses: {
      '7:1': 'Dawn on the royal river stairs. The LORD says to Moses: see, I have made you a god to Pharaoh, and Aaron your brother shall be your prophet.',
      '7:2': 'You shall speak all I command you, and Aaron shall speak to Pharaoh, that he send the children of Israel out of his land.',
      '7:3': 'I will harden Pharaoh’s heart, and multiply my signs and wonders in Egypt.',
      '7:4': 'Pharaoh will not listen, that I may lay my hand on Egypt and bring out my armies, my people, by great judgments.',
      '7:5': 'The Egyptians shall know that I am the LORD when I stretch out my hand on Egypt.',
      '7:6': 'Moses and Aaron do as the LORD commands them.',
      '7:7': 'Moses is eighty years old, and Aaron eighty-three, when they speak to Pharaoh.',
      '7:8': 'The LORD speaks to Moses and Aaron:',
      '7:9': 'when Pharaoh says, show a wonder, say to Aaron: take your rod and cast it before Pharaoh, and it shall become a serpent.',
      '7:10': 'The court, seen from the polished floor. Aaron casts down his rod before Pharaoh, and it becomes a serpent.',
      '7:11': 'Pharaoh calls his wise men and sorcerers; the magicians do the same with their enchantments.',
      '7:12': 'Every man casts down his rod and they become serpents; but Aaron’s rod swallows up their rods.',
      '7:13': 'Pharaoh’s heart is hardened, and he does not listen, as the LORD said.',
      '7:14': 'The river stairs again. The LORD says: Pharaoh’s heart is hard; he refuses to let the people go.',
      '7:15': 'Go to Pharaoh in the morning as he goes down to the water; stand on the river’s brink with the rod that became a serpent.',
      '7:16': 'Say: the LORD God of the Hebrews sent me to you: let my people go, that they may serve me in the wilderness; and you have not listened.',
      '7:17': 'Thus says the LORD: by this you shall know I am the LORD: I will strike the waters with the rod, and they shall be turned to blood.',
      '7:18': 'The fish shall die, the river shall stink, and the Egyptians shall loathe to drink of it.',
      '7:19': 'Say to Aaron: take your rod and stretch out your hand over the waters of Egypt, its rivers, streams, ponds and pools, that they become blood.',
      '7:20': 'Aaron lifts up the rod and strikes the waters in the sight of Pharaoh; all the waters of the river are turned to blood.',
      '7:21': 'The fish in the river die, the river stinks, and the Egyptians cannot drink its water; there is blood throughout all Egypt.',
      '7:22': 'The magicians of Egypt do the same with their enchantments; Pharaoh’s heart is hardened.',
      '7:23': 'Pharaoh turns and goes into his house, and does not take even this to heart.',
      '7:24': 'All the Egyptians dig round about the river for water to drink.',
      '7:25': 'Seven days are fulfilled after the LORD has struck the river.',
    },

    setup(k) { return { stairL: paintStairs(k), stMem: {}, courtL: paintCourt(k), coMem: {} }; },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyName(n), where === 'court' ? 20 : 150, 3);
      f.haze = 0.09; f.wash = 0.65;
      if (where === 'court') court(f, s, A, t, v, n); else stairs(f, s, A, t, v, n);
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'stairs' && A.stink) D.haze(f, t, 150, 200, 0xc8a090, 0.35, 0.03);
    },
  });
})(globalThis.Diorama);
