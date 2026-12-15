// Exodus 8. Frogs come up out of the river into Pharaoh's house and every house: the bedchamber, the
// ovens, the kneading troughs. Entreat the LORD. Tomorrow. Moses cries to the LORD and the frogs die in
// heaps, and the land stinks; Pharaoh hardens his heart. Aaron strikes the dust, and it becomes lice on
// man and beast; the magicians cannot: this is the finger of God. Then swarms of flies on Pharaoh and his
// servants and all Egypt, but none in Goshen where Israel dwells. Go, sacrifice in the land. Not here, three
// days' journey. Only not far. The flies go, not one remains; Pharaoh hardens his heart this time also.
// Its own: the plagues indoors and the line across the land. Close in an Egyptian house, frogs on the
// bed, in the oven and the bread; then a land seen across a boundary, black swarms on one side and Goshen
// clear on the other.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 15 ? 'house' : n <= 19 ? 'dust' : 'line');

  const SKIES = {
    house: { cols: [0x7aa4d4, 0xaac4dc, 0xe8e2d0, 0xf8ead0, 0xfff4e2], amb: [1.0, 0.96, 0.9] },
    dust: { cols: [0xa8a8a0, 0xc8bca4, 0xe4cca0, 0xf0d098, 0xf8dca8], amb: [1.08, 0.98, 0.84] },
    swarm: { cols: [0x6a7a8a, 0x9a9a98, 0xccc0a8, 0xdccca8, 0xe8d8b8], amb: [1.0, 0.96, 0.88] },
  };
  const skyName = (n) => (n <= 15 ? 'house' : n <= 19 ? 'dust' : 'swarm');

  // ================================================================ an Egyptian house (8:1-15)
  const FLOOR = 236;
  function paintHouse(k) {
    const L = k.layer(480, 270);
    for (let x = 0; x < 480; x++) for (let y = 0; y < FLOOR; y++) L.put(x, y, y < 30 ? (y % 6 === 0 ? 0x6a4c34 : 0x8a6a4a) : (x + y) % 23 === 0 ? 0xe0d2b8 : y > 120 && y < 126 ? 0x3a6aa0 : 0xeee4d0);
    for (let y = 40; y < 100; y++) for (let x = 400; x < 450; x++) if (x < 403 || x > 447 || y < 43 || y > 97) L.put(x, y, 0x8a6a54); else L.put(x, y, 0x9ac4e0); // a high window
    D.paintLand(L, { top: 0, line: FLOOR, seed: 861, cols: [0xc8b494, 0xb8a080, 0xa88c6c] });
    // the bed (left), the oven (middle), the kneading trough (right)
    L.rect(30, 200, 110, 10, (x, y) => (y === 200 ? 0xf4ecdc : 0xe4d8c4)); L.rect(30, 210, 110, 6, PAL.wood[2]); for (const x of [34, 134]) L.rect(x, 214, 4, 22, PAL.wood[3]);
    for (let dy = 0; dy < 46; dy++) { const w = 22 - dy * 0.15; for (let dx = -w; dx <= w; dx++) L.put(240 + Math.round(dx), FLOOR - dy, dx > w * 0.4 ? 0x8a5a3a : 0xb07a50); } L.ellipse(240, FLOOR - 14, 8, 6, 0x2a1414);
    L.rect(330, 212, 70, 14, (x, y) => (y < 215 ? 0xc49a6a : 0x8a6440)); L.rect(336, 208, 58, 6, 0xe8d8b0);
    return L;
  }
  function frogs(P, count, t, dead) {
    const F = P.as('frogs');
    for (let i = 0; i < count; i++) {
      const spot = h2(i, 7), x = Math.round(h2(i, 1) * 470 + 5), y = spot < 0.25 ? 196 + Math.round(h2(i, 2) * 6) : spot < 0.45 ? 204 + Math.round(h2(i, 2) * 6) : FLOOR + 4 + Math.round(h2(i, 3) * 28);
      const hop = !dead && Math.sin(t * 2 + i) > 0.95 ? -2 : 0, S = D.scaled(F, x, y + hop, 2);
      const c = dead ? 0x6a6a4a : 0x5a8a3a, c2 = dead ? 0x8a8a6a : 0x8ab05a;
      S.put(x, y + hop, c); S.put(x + 1, y + hop, c); S.put(x + 2, y + hop, c); S.put(x + 1, y + hop - 1, c2); S.put(x, y + hop - 1, c2); S.put(x + 2, y + hop - 1, 0x2a2a1a);
      if (dead) S.put(x + 1, y + hop + 1, 0x4a4a3a);
    }
  }
  function house(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    f.layer(A.houseL, 1);
    f.light(425, 100, 200, 0.6, 1);
    const P = f.at(1);
    // the frogs: coming (8:6), everywhere (8:3-14), dead in heaps (8:13-14)
    const count = n <= 5 ? 0 : n === 6 ? Math.round(clamp(v / 6, 0, 1) * 70) : 70;
    const dead = n >= 13;
    if (count) frogs(P, count, t, dead);
    if (n >= 14) for (let i = 0; i < 4; i++) P.ellipse(60 + i * 110, FLOOR + 20, 16, 5, 0x5a5a3a);
    // Pharaoh in his house with Moses and Aaron (8:8-12); a servant shooing frogs (8:3-7)
    const at = {};
    if (n >= 1 && n <= 7) at.servant = { person: 'egyptwoman', x: 360, dir: -1, scale: 3, y: FLOOR + 6, pose: n >= 6 ? 'work' : 'stand', look: 'down', hand: n === 6 ? [2, -22] : null };
    if (n >= 8 && n <= 15) { at.pharaoh = { person: 'newking', x: 330, dir: -1, scale: 3, y: FLOOR + 6, hand: n === 8 ? [8, -14] : n === 10 ? [9, -12] : n === 15 ? [9, -10] : null, look: n === 15 ? 'ahead' : 'down' }; at.moses = { person: 'moses', x: 170, dir: 1, scale: 3, y: FLOOR + 10, hold: 'staff', hand: n === 9 || n === 10 || n === 11 ? [8, -14] : n === 12 ? [5, -24] : null, look: n === 12 ? 'up' : 'ahead' }; at.aaron = { person: 'aaron', x: 140, dir: 1, scale: 3, y: FLOOR + 14 }; }
    if (n <= 4) { at.moses = { person: 'moses', x: 170, dir: 1, scale: 3, y: FLOOR + 10, hold: 'staff', look: n <= 2 ? 'up' : 'ahead', hand: n === 2 ? [8, -14] : n === 3 ? [6, -22] : null }; if (n === 3 && at.servant) at.servant.look = 'ahead'; }
    if (n === 5) { at.aaron = { person: 'aaron', x: 140, dir: 1, scale: 3, y: FLOOR + 14, hand: [6, -24] }; }
    if (n === 7) for (let i = 0; i < 2; i++) at[`mg${i}`] = { person: 'egyptian', cloth: [0xf8f4ea, 0x3a3a3a, 0x222222], x: 200 + i * 30, dir: 1, scale: 3, y: FLOOR + 10, hand: [8, -12] };
    D.drawCast(f, s, A.hMem, at, { servant: 360, pharaoh: 480, moses: 170, aaron: 140, mg0: 200, mg1: 230 }, { walk: () => ({ pace: 40, max: 3 }), wind: 0 });
    A.where = 'house'; A.stink = n >= 14;
  }

  // ================================================================ the dust become lice (8:16-19)
  function dust(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 380, 40, { r: 13, halo: 90 });
    f.layer(A.dustL, 1);
    const P = f.at(1);
    for (let i = 0; i < 5; i++) D.creature(D.scaled(P, 300 + i * 30, 222 + (i % 2) * 8, 2), i % 2 ? 'ox' : 'donkey', 300 + i * 30, 222 + (i % 2) * 8, { dir: -1, pose: n >= 17 ? undefined : 'graze', frame: t * 6 + i });
    const at = {
      aaron: { person: 'aaron', x: 150, dir: 1, scale: 3, y: 246, hand: n === 16 || (n === 17 && v < 2) ? [10, -6] : null, look: 'down' },
      moses: { person: 'moses', x: 110, dir: 1, scale: 3, y: 240, hold: 'staff' },
    };
    if (n >= 17) for (let i = 0; i < 3; i++) at[`e${i}`] = { person: i % 2 ? 'egyptwoman' : 'egyptian', x: 230 + i * 30, dir: -1, scale: 3, y: 248 + (i % 2) * 6, pose: n >= 17 ? 'work' : 'stand', frame: t * 6, hand: [2, -18] };
    if (n >= 18) for (let i = 0; i < 2; i++) at[`mg${i}`] = { person: 'egyptian', cloth: [0xf8f4ea, 0x3a3a3a, 0x222222], x: 380 + i * 30, dir: -1, scale: 3, y: 244 + i * 6, hand: n === 19 ? [5, -24] : [10, -6], look: n === 19 ? 'up' : 'down' };
    D.drawCast(f, s, A.dMem, at, { aaron: 150, moses: 110, e0: 230, e1: 260, e2: 290, mg0: 480, mg1: 480 }, { walk: () => ({ pace: 40, max: 3 }), wind: 0.4 });
    A.lice = s.track('lice', n >= 17 ? 1 : n === 16 ? 0.4 : 0, 3);
    A.where = 'dust';
  }

  // ================================================================ the line between Egypt and Goshen (8:20-32)
  const LINE = 250;
  function line(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 420, 30, { r: 11, halo: 70 });
    f.layer(A.lineL, 1);
    const P = f.at(1);
    const at = {};
    if (n <= 23 || n >= 29) at.moses = { person: 'moses', x: n >= 29 ? 300 : LINE + 30, dir: n >= 29 ? -1 : 1, scale: 3, y: 246, hold: 'staff', hand: n === 20 || n === 23 ? [8, -14] : n === 21 ? [6, -22] : n === 30 ? [5, -24] : n === 29 ? [8, -12] : null, look: n === 30 ? 'up' : 'ahead' };
    if (n >= 25 && n <= 29) at.pharaoh = { person: 'newking', x: 160, dir: 1, scale: 3, y: 240, hand: n === 25 || n === 28 ? [8, -14] : n === 29 ? null : null };
    if (n >= 25 && n <= 28) at.moses = { person: 'moses', x: 230, dir: -1, scale: 3, y: 244, hold: 'staff', hand: n === 26 ? [8, -14] : n === 27 ? [5, -22] : null, look: n === 27 ? 'up' : 'ahead' };
    if (n === 32) at.pharaoh = { person: 'newking', x: 120, dir: -1, scale: 3, y: 240 };
    D.drawCast(f, s, A.lMem, at, { moses: LINE + 30, pharaoh: 120 }, { walk: () => ({ pace: 40, max: 3 }), wind: 0.4 });
    A.flies = s.track('flies', n >= 24 && n <= 30 ? 1 : n === 31 ? 0 : 0, n === 31 ? 3 : 2);
    A.where = 'line';
  }

  D.scene({
    id: 'swarms',
    textArea: 'top',
    verses: {
      '8:1': 'An Egyptian house, quiet. The LORD says to Moses: go to Pharaoh and say, let my people go, that they may serve me.',
      '8:2': 'If you refuse, I will strike all your borders with frogs.',
      '8:3': 'The river shall swarm with frogs, and they shall come into your house, your bedchamber, your bed, your ovens and your kneading troughs.',
      '8:4': 'The frogs shall come up on you, on your people, and on all your servants.',
      '8:5': 'Say to Aaron: stretch out your hand with your rod over the streams and pools, and bring up frogs on Egypt.',
      '8:6': 'Aaron stretches out his hand; the frogs come up and cover the land, into the house, onto the bed, into the oven and the bread.',
      '8:7': 'The magicians do the same with their enchantments and bring up frogs.',
      '8:8': 'Pharaoh calls Moses and Aaron: entreat the LORD to take away the frogs, and I will let the people go.',
      '8:9': 'Moses: set the time when I shall entreat for you, that the frogs be destroyed.',
      '8:10': 'Tomorrow. Be it as you say, that you may know there is none like the LORD our God.',
      '8:11': 'The frogs shall depart from you and your houses, and remain only in the river.',
      '8:12': 'Moses and Aaron go out; Moses cries to the LORD because of the frogs.',
      '8:13': 'The LORD does as Moses asks: the frogs die out of the houses, the courts and the fields.',
      '8:14': 'They gather them in heaps, and the land stinks.',
      '8:15': 'When Pharaoh sees there is respite, he hardens his heart and does not listen.',
      '8:16': 'An open field under a white sun. Say to Aaron: stretch out your rod and strike the dust, that it may become lice.',
      '8:17': 'He strikes the dust, and it becomes lice on man and beast; all the dust of the land becomes lice.',
      '8:18': 'The magicians try with their enchantments to bring forth lice, but they cannot.',
      '8:19': 'The magicians look up: this is the finger of God. But Pharaoh’s heart is hardened.',
      '8:20': 'The boundary of Goshen. Rise early, stand before Pharaoh as he comes to the water: let my people go.',
      '8:21': 'Else I will send swarms of flies on you, your servants, your people and your houses.',
      '8:22': 'In that day I will set apart the land of Goshen, where my people dwell: no swarms shall be there.',
      '8:23': 'I will put a division between my people and your people; tomorrow shall this sign be.',
      '8:24': 'The LORD does so: grievous swarms come into Pharaoh’s house and all Egypt; the land is corrupted. Goshen is clear.',
      '8:25': 'Pharaoh calls Moses and Aaron: go, sacrifice to your God in the land.',
      '8:26': 'It is not right: our sacrifices are an abomination to the Egyptians; they would stone us.',
      '8:27': 'We will go three days into the wilderness and sacrifice as he commands us.',
      '8:28': 'I will let you go; only you shall not go very far away. Entreat for me.',
      '8:29': 'I will entreat the LORD; only let not Pharaoh deal deceitfully any more.',
      '8:30': 'Moses goes out and entreats the LORD.',
      '8:31': 'The LORD removes the swarms from Pharaoh, his servants and his people; not one remains.',
      '8:32': 'Pharaoh hardens his heart this time also, and will not let the people go.',
    },

    setup(k) {
      const dustL = k.layer(480, 270);
      D.paintRange(dustL, { ridge: (x) => 130 + Math.sin(x / 70) * 5, cols: [0xd8c8a8, 0xc8b490, 0xb8a078, 0xa48c68], foot: 0xe8dcc0, grain: 30, seed: 871 });
      D.paintLand(dustL, { top: 0, line: 150, seed: 872, cols: [0xe8d4a8, 0xdcc290, 0xccac78, 0xb89464, 0xa07c50], marks: [['clod', 10, [0xf0dcb4, 0xc0a07c, 0x8a7050]]] });
      const lineL = k.layer(480, 270);
      D.paintRange(lineL, { ridge: (x) => 130 + Math.sin(x / 70) * 5, cols: [0xc8c0a8, 0xb4ac94, 0xa09880, 0x8c846c], foot: 0xe0d8c0, grain: 30, seed: 873 });
      // Egypt left of the boundary stone, dull; Goshen to the right, green
      D.paintLand(lineL, { top: 0, line: 150, seed: 874, cols: (x) => (x < LINE ? [0xccbc98, 0xbca884, 0xac9470, 0x98805c] : [0xb8cc88, 0x98b46c, 0x7c9c58, 0x648848]), marks: [['grass', 20, [0xb8d080, 0x84a85a, 0x4e703a], (x) => x > LINE]] });
      for (let i = 0; i < 4; i++) { D.paintHouse(lineL, 20 + i * 54, 200 - (i % 2) * 6, { w: 40, h: 30, side: 6, cols: [0xe8dcc0, 0xd4c4a4, 0xb4a084, 0x8a7864], door: 14, doorH: 14 }); D.paintHouse(lineL, 290 + i * 46, 196 - (i % 2) * 6, { w: 34, h: 26, side: 5, cols: [0xd8c4a8, 0xc4ac90, 0xa48c74, 0x7c6a58], door: 12, doorH: 12 }); }
      lineL.rect(LINE - 3, 200, 7, 30, (x) => (x < LINE ? 0xf0e8d8 : 0x9a8e80));
      return { houseL: paintHouse(k), hMem: {}, dustL, dMem: {}, lineL, lMem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyName(n), where === 'house' ? 30 : 150, 3);
      f.haze = 0.09; f.wash = 0.65;
      ({ house, dust, line })[where](f, s, A, t, v, n);
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'house' && A.stink) D.haze(f, t, 150, 260, 0xb8b090, 0.3, 0.03);
      // the dust rising and crawling (8:16-19)
      if (A.where === 'dust' && A.lice > 0.01) for (let i = 0; i < 400 * A.lice; i++) { const x = (h2(i, 1) * 480 + Math.sin(t * 3 + i) * 3) | 0, y = (150 + h2(i, 2) * 120 + Math.cos(t * 2.5 + i * 1.3) * 3) | 0; f.blend(x, y, 0x3a2e28, 0.7); }
      // the swarms over Egypt, none over Goshen (8:21-31)
      if (A.where === 'line' && A.flies > 0.01) for (let i = 0; i < 900 * A.flies; i++) { const x = (h2(i, 3) * (LINE - 6) + Math.sin(t * 4 + i) * 6) | 0, y = (60 + h2(i, 4) * 200 + Math.cos(t * 5 + i * 0.7) * 6) | 0; f.blend(x, y, 0x141010, 0.85); }
    },
  });
})(globalThis.Diorama);
