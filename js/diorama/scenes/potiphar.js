// Genesis 39. Potiphar, captain of Pharaoh's guard, buys Joseph; the LORD is with him, everything
// prospers in his hand, and he is set over the whole house and garden. His master's wife wants him; day
// after day he refuses. One day, when no one is about, she catches him by his cloak, and he leaves it in
// her hand and flees out into the garden. She cries out, shows the cloak to the servants and to her
// husband, and Joseph is put in the round-house where the king's prisoners are bound. Even there the
// LORD is with him: the keeper of the prison gives everything into his hand.
// Its own: an Egyptian garden as the tomb painters drew it, a long pool of lotus close in front with
// sycamores and date palms round it and the white columned house beyond; then the round prison, lit
// only from one high slot, where the light finds him.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 18 ? 'garden' : 'prison');

  const SKIES = {
    morning: { cols: [0x8ab0d8, 0xb4cce0, 0xe8e8dc, 0xf8f0dc, 0xfff8e8], amb: [1.06, 1.04, 0.98] },
    noon: { cols: [0x6a9cd8, 0x98bce0, 0xdce6e4, 0xf4f0e0, 0xfcfaf0], amb: [1.16, 1.12, 1.02] },
    still: { cols: [0x5a88c8, 0x8eb0d4, 0xe4dccc, 0xf8e8c8, 0xfff2d8], amb: [1.14, 1.06, 0.92] },
    evening: { cols: [0x404c8e, 0x806c9a, 0xd8887a, 0xf0a46c, 0xfcc484], amb: [0.96, 0.8, 0.7] },
    cell: { cols: [0x1a1820, 0x24202a, 0x2e2832, 0x38303a, 0x403842], amb: [0.5, 0.48, 0.52] },
  };
  const skyName = (n) => (n <= 6 ? 'morning' : n <= 10 ? 'noon' : n <= 15 ? 'still' : n <= 18 ? 'evening' : 'cell');

  // ================================================================ Potiphar's garden (39:1-18)
  const POOL = [40, 300, 226, 264], PORCH = 150;
  function paintGarden(k) {
    const L = k.layer(520, 270);
    // the house: white walls, a portico of lotus-bud columns painted green and red, a cornice
    for (let x = 0; x < 520; x++) for (let y = 70; y < PORCH + 40; y++) {
      const n = vnoise(x / 30, y / 20, 581) * 0.6 + bayer(x, y) * 0.4;
      let c = n > 0.75 ? 0xe8e0d0 : 0xf6f0e4;
      if (y < 78) c = y < 72 ? 0x3a6aa0 : (x >> 2) % 2 ? 0xc84a3a : 0xe8c060; // the painted cornice
      L.put(x, y, c);
    }
    for (let i = 0; i < 6; i++) {
      const cx = 20 + i * 96;
      for (let y = 82; y < PORCH + 40; y++) { const w = y < 92 ? 7 - (92 - y) * 0.3 : 5; for (let d = -w; d <= w; d++) L.put(cx + Math.round(d), y, y < 92 ? (d < 0 ? 0x3a8a5a : 0x5aaa6a) : (y - 92) % 18 < 2 ? 0xc84a3a : d < -2 ? 0xc8c0b0 : 0xf0e8dc); }
      L.rect(cx - 8, 80, 16, 3, 0x3a6aa0);
    }
    for (let x = 0; x < 520; x++) for (let y = 86; y < PORCH + 38; y++) if ((x - 20) % 96 > 8 && (x - 20) % 96 < 88) { const band = y > 140 ? 0x8a7a68 : y > 100 && y < 108 ? ((x >> 3) % 2 ? 0xa86a4a : 0x5a7a5a) : (x + y) % 17 === 0 ? 0xa89880 : 0xb8a88e; L.put(x, y, band); } // the painted wall in the portico's shade
    // the garden: paths and beds, the pool's stone kerb
    D.paintLand(L, { top: 0, line: PORCH + 40, seed: 582, cols: [0xd8c8a0, 0xc8b488, 0xb8a070, 0xa48c60, 0x8a7450], marks: [['grass', 30, [0x8ab060, 0x5e8a44, 0x3e6a34], (x, y) => (x + y) % 40 > 8], ['stone', 4, [0xf0e8d4, 0xc0b49c, 0x847864]]] });
    for (let x = POOL[0] - 6; x < POOL[1] + 6; x++) for (let y = POOL[2] - 4; y < POOL[3] + 4; y++) if (x < POOL[0] || x >= POOL[1] || y < POOL[2] || y >= POOL[3]) L.put(x, y, y < POOL[2] - 2 || x < POOL[0] - 3 || x > POOL[1] + 2 ? 0xe8dcc4 : 0xa8987c);
    const trees = [0, 1, 2].map((i) => D.paintPlant(k, i === 1 ? 'date' : 'oak', 583 + i, i === 1 ? 1.3 : 1.1, i === 1 ? undefined : [0x8ab060, 0x5e8a44, 0x466e38, 0x2e5030, 0x1e3a26]));
    return { L, trees };
  }
  // the pool: blue water in a stone rim, lotus on it, fish under it, a duck
  function drawPool(f, P, t) {
    for (let x = POOL[0]; x < POOL[1]; x++) for (let y = POOL[2]; y < POOL[3]; y++) P.put(x, y, (x + y * 3 + Math.floor(t * 3)) % 19 === 0 ? 0x9ad0e0 : (Math.floor(x / 6) + Math.floor(y / 3)) % 2 ? 0x3a7aa0 : 0x3a74a0);
    for (let i = 0; i < 9; i++) { const x = POOL[0] + 14 + i * 24, y = POOL[2] + 6 + (i % 3) * 9; P.ellipse(x, y, 5, 2, 0x4a8a4a); if (i % 2) { P.put(x, y - 3, 0xf0f0f8); P.put(x - 1, y - 2, 0xf0f0f8); P.put(x + 1, y - 2, 0xe0e0f0); P.put(x, y - 2, 0x8ab8e0); } }
    for (let i = 0; i < 3; i++) { const x = POOL[0] + Math.round(D.mod(t * (6 + i * 2) + i * 70, POOL[1] - POOL[0])), y = POOL[2] + 12 + i * 7; P.put(x, y, 0xd8783a); P.put(x + 1, y, 0xd8783a); P.put(x - 1, y, 0xb85a2a); }
    f.water(POOL[0], POOL[2], POOL[1], POOL[3], POOL[2] - 1, 1);
  }
  const GARDEN_START = { joseph: 470, potiphar: 380, wife: 240, s1: 60, s2: 80 };
  function gardenCast(n, v) {
    const at = {};
    const add = (key, person, x, y, o) => (at[key] = Object.assign({ person, x, y, dir: 1, scale: 3 }, o));
    const jo = { cloth: [0xf0ead8, 0xd8ccb0, 0xa89a80] };
    // Joseph: bought and brought in (39:1), prospering (39:2-6), refusing (39:7-10), fleeing (39:12)
    if (n === 1) add('joseph', 'son2', 440, 214, Object.assign({ dir: -1, look: 'down' }, jo));
    else if (n <= 6) add('joseph', 'son2', n <= 3 ? 300 : 260, n <= 3 ? 212 : 210, Object.assign({ dir: n === 4 ? 1 : -1, hand: n === 2 || n === 5 ? [8, -14] : n === 6 ? [6, -16] : null, smile: n >= 4 }, jo));
    else if (n <= 11) add('joseph', 'son2', n === 11 ? 220 : 280, PORCH + 36, Object.assign({ dir: n >= 8 ? 1 : -1, hand: n === 8 ? [8, -10] : n === 9 ? [5, -24] : null, look: n === 10 ? 'down' : n === 9 ? 'up' : 'ahead' }, jo));
    else if (n === 12) add('joseph', 'son2', v < 1.2 ? 240 : 500, v < 1.2 ? PORCH + 36 : 266, Object.assign({ dir: 1 }, jo));
    // the wife of Potiphar
    if (n >= 7) add('wife', 'egyptwoman', n === 12 ? 210 : n >= 13 && n <= 15 ? 200 : n >= 16 ? 330 : 236, PORCH + 34, { dir: n >= 16 ? 1 : 1, hand: n === 7 ? [8, -16] : n === 10 ? [8, -12] : n === 12 ? [10, -14] : n === 14 || n === 17 ? [8, -16] : n === 16 ? [7, -10] : null, look: n === 15 ? 'up' : 'ahead' });
    if (n === 11) delete at.wife.hand;
    // Potiphar: buying him (39:1), setting him over the house (39:4-6), and coming home (39:16-18)
    if (n === 1 || (n >= 4 && n <= 6)) add('potiphar', 'egyptian', n === 1 ? 400 : 190, n === 1 ? 210 : 208, { cloth: [0xf8f4ea, 0xe0d8c4, 0xd8a840], dir: n === 1 ? -1 : 1, hand: n === 4 ? [8, -14] : n === 5 ? [6, -20] : null });
    if (n >= 16) add('potiphar', 'egyptian', 400, PORCH + 40, { cloth: [0xf8f4ea, 0xe0d8c4, 0xd8a840], dir: -1, hand: n === 18 ? null : null, look: n === 18 ? 'down' : 'ahead' });
    // the household servants (39:11, 39:14)
    if (n === 1 || (n >= 2 && n <= 6) || n === 14 || n === 15) { add('s1', 'egyptian', 80, PORCH + 44, { dir: 1, pose: n <= 6 ? 'work' : 'stand', look: n === 14 ? 'ahead' : 'down' }); add('s2', 'egyptwoman', 110, PORCH + 36, { dir: 1, pose: n <= 6 ? 'work' : 'stand' }); }
    return at;
  }
  function garden(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, n >= 16 ? 440 : 380, n >= 16 ? 120 : 24, { r: 11, halo: 70 });
    const G = A.gar;
    f.layer(G.L, 1, { x: -20, y: 0 });
    D.place(f, G.trees[0], 30, PORCH + 62); D.place(f, G.trees[1], 470, PORCH + 60); D.place(f, G.trees[2], 400, PORCH + 52);
    const P = f.at(1);
    drawPool(f, P, t);
    // the blessing on everything in his hand (39:5): fruit thick on the trees, the granary full
    const bless = s.track('blessed', n >= 3 && n <= 6 ? 1 : 0, 3);
    if (bless > 0.01) for (let i = 0; i < 12; i++) P.glow(28 + (i % 4) * 8, PORCH + 4 + (i >> 2) * 7, [1, 0.6, 0.3], bless);
    const at = D.drawCast(f, s, A.garMem, gardenCast(n, v), GARDEN_START, { walk: (k) => (k === 'joseph' && n === 12 ? { pace: 160, max: 2 } : { pace: 40, max: 4 }), wind: 0.4 });
    // the cloak left in her hand (39:12), shown to the servants (39:13-15), laid by her (39:16), shown to her husband (39:17-18)
    if (n >= 12 && at.wife) {
      const x = Math.round(at.wife.x) + (n === 16 ? -24 : 18), y = at.wife.y - (n === 16 ? 6 : 30), C = D.scaled(P.as('cloak'), x, y, 2);
      for (let dy = 0; dy < 10; dy++) for (let dx = 0; dx < 6 - (dy > 6 ? 1 : 0); dx++) C.put(x + dx, y + dy, (dx + dy) % 5 === 0 ? 0xc8b890 : 0xe8dcc0);
    }
    // his anger (39:19) begins as the light goes
    A.n = n;
  }

  // ================================================================ the round-house (39:19-23)
  const CELL_FLOOR = 238, SLOT = [300, 30];
  function paintPrison(k) {
    const L = k.layer(480, 270);
    // a round tower seen from inside: curved courses of mud brick rising out of sight, a slot high up
    for (let x = 0; x < 480; x++) for (let y = 0; y < 270; y++) {
      const u = (x - 240) / 260, ring = y + u * u * 70;
      let c = (Math.floor(ring / 8) + Math.floor((x + (Math.floor(ring / 8) % 2) * 9) / 18)) % 9 === 0 ? 0x3a2e2a : D.mod(ring, 8) < 1 ? 0x2e2420 : vnoise(x / 20, y / 14, 591) > 0.55 ? 0x5a4a40 : 0x4a3c34;
      if (y >= CELL_FLOOR) c = (x + y) % 7 === 0 ? 0x3a2e28 : 0x4a3c32;
      if (Math.abs(x - SLOT[0]) < 5 && y > SLOT[1] && y < SLOT[1] + 30) continue; // the slot, open to the sky
      L.put(x, y, c);
    }
    // straw, a water jar, chains on the wall
    for (let i = 0; i < 60; i++) L.line(60 + h2(i, 1) * 360, CELL_FLOOR + 6 + h2(i, 2) * 26, 66 + h2(i, 1) * 360, CELL_FLOOR + 4 + h2(i, 2) * 26, 0x8a7a50, 1);
    L.ellipse(420, CELL_FLOOR + 4, 8, 12, 0x8e4c34); L.ellipse(418, CELL_FLOOR - 6, 4, 2, 0x5e3226);
    for (const cx of [100, 380]) for (let i = 0; i < 12; i++) L.put(cx + Math.round(Math.sin(i * 0.8) * 2), 150 + i * 3, 0x7a7070);
    return L;
  }
  function prison(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    f.layer(A.cell, 1);
    const P = f.at(1);
    // the light from the slot falling on him, and his lamp once the keeper trusts him (39:21-23)
    const favour = s.track('favour', n >= 21 ? 1 : 0, 3);
    f.light(SLOT[0] - 40, CELL_FLOOR - 30, 90, 0.5 + favour * 0.3, 1);
    const at = {};
    at.joseph = { person: 'son2', cloth: [0xd8ccb0, 0xb8aa8c, 0x8a7c64], x: n <= 20 ? 250 : n === 23 ? 320 : 230, dir: n >= 22 ? 1 : -1, scale: 3, y: CELL_FLOOR + 14, pose: n <= 20 ? 'sit' : 'stand', look: n === 21 ? 'up' : n <= 20 ? 'down' : 'ahead', hold: n >= 22 ? 'fire' : undefined, hand: n === 23 ? [8, -12] : null };
    if (n === 19 || n === 20) at.guard = { person: 'egyptian', cloth: [0xf0e8d4, 0xb84a3a, 0x7a2e26], x: n === 19 ? 330 : 380, dir: -1, scale: 3, y: CELL_FLOOR + 8, hold: 'staff' };
    if (n >= 21) at.keeper = { person: 'egyptian', old: true, x: n === 21 ? 380 : 360, dir: -1, scale: 3, y: CELL_FLOOR + 6, hand: n === 22 ? [8, -14] : null, smile: n === 23 };
    if (n >= 22) { at.p1 = { person: 'cainan', x: 120, dir: 1, scale: 3, y: CELL_FLOOR + 16, pose: 'sit', look: 'up' }; at.p2 = { person: 'jabal', x: 160, dir: 1, scale: 3, y: CELL_FLOOR + 6, pose: 'sit', look: 'ahead' }; }
    D.drawCast(f, s, A.cellMem, at, { joseph: 250, guard: 330, keeper: 420, p1: 120, p2: 160 }, { walk: () => ({ pace: 40, max: 4 }), wind: 0 });
    // his chains (39:20)
    if (n <= 20) { const C = P.as('chains'); for (let i = 0; i < 10; i++) C.put(244 - i * 3, CELL_FLOOR + 6 + Math.round(Math.sin(i) * 1), 0x9a9090); }
    // the keys of the prison, given into his hand (39:22)
    if (n >= 22) { const K = P.as('keys'); K.ellipse(268, CELL_FLOOR - 20, 3, 3, 0xb8a070); K.line(268, CELL_FLOOR - 18, 268, CELL_FLOOR - 10, 0xb8a070, 1); }
    A.n = n;
  }

  D.scene({
    id: 'potiphar',
    textArea: 'top',
    verses: {
      '39:1': 'Egypt. Potiphar, Pharaoh’s officer, captain of the guard, buys Joseph from the Ishmaelites and brings him into his garden.',
      '39:2': 'The LORD is with Joseph, and he prospers, in the house of his Egyptian master.',
      '39:3': 'His master sees that the LORD is with him and makes all he does prosper; fruit hangs thick in the garden.',
      '39:4': 'Joseph finds favour; Potiphar makes him overseer of his house and puts all he has into his hand.',
      '39:5': 'From that time the LORD blesses the Egyptian’s house for Joseph’s sake, in the house and in the field.',
      '39:6': 'Potiphar leaves all to Joseph and knows nothing but the bread he eats. Joseph is well built and handsome.',
      '39:7': 'His master’s wife casts her eyes on Joseph under the portico: lie with me.',
      '39:8': 'He refuses: my master has kept nothing from me but you, because you are his wife.',
      '39:9': 'How then can I do this great wickedness, and sin against God?',
      '39:10': 'She speaks to him day after day, and he will not listen to her, or be with her.',
      '39:11': 'One day he goes into the house to do his work, and none of the household is there.',
      '39:12': 'She catches him by his cloak: lie with me. He leaves the cloak in her hand and flees out into the garden.',
      '39:13': 'She sees the cloak left in her hand, and that he has fled.',
      '39:14': 'She calls the servants: see, he brought in a Hebrew to mock us; he came in to me, and I cried out.',
      '39:15': 'When he heard me cry out, he left his cloak with me and fled.',
      '39:16': 'Evening. She lays the cloak by her until his master comes home.',
      '39:17': 'She tells him: the Hebrew servant you brought us came in to mock me,',
      '39:18': 'and when I cried out, he left his cloak with me and fled.',
      '39:19': 'His master’s anger burns. The round-house, where the king’s prisoners are bound; a guard brings Joseph in.',
      '39:20': 'Joseph is put in the prison, in chains, in the dark.',
      '39:21': 'But the LORD is with Joseph and shows him mercy: the light from the high slot falls on him, and the keeper looks on him with favour.',
      '39:22': 'The keeper puts all the prisoners into Joseph’s hand; he carries the lamp and the keys.',
      '39:23': 'The keeper looks to nothing under his hand, because the LORD is with him and makes it prosper.',
    },

    setup(k) {
      return { gar: paintGarden(k), garMem: {}, cell: paintPrison(k), cellMem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyName(n), where === 'garden' ? 70 : 60, 3);
      f.haze = 0.08; f.wash = 0.65;
      if (where === 'garden') garden(f, s, A, t, v, n); else prison(f, s, A, t, v, n);
      A.where = where;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'prison') D.shaft(f, t, SLOT[0] - 40, CELL_FLOOR, 0.7, { spread: 26, lean: 40, color: 0xfff0d0 });
      else for (let i = 0; i < 24; i++) { const x = D.mod(h2(i, 1) * 500 + t * 3, 500) - 10, y = 100 + h2(i, 3) * 120 + Math.sin(t * 0.7 + i) * 6; if (Math.sin(t * 1.3 + i * 1.9) > 0.3) f.add(x, y, 0.3, 0.28, 0.16); }
    },
  });
})(globalThis.Diorama);
