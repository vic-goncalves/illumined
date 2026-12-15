// Genesis 50. Joseph falls on his father's face and weeps; the physicians embalm Israel forty days, and
// Egypt mourns him seventy. Pharaoh lets Joseph go up to bury him, and a very great company goes with
// him, chariots and horsemen, the elders of Egypt and all Jacob's house. At the threshing floor of Atad
// they mourn seven days, so that the Canaanites name the place the mourning of the Egyptians. His sons
// carry him into Canaan and lay him in the cave of Machpelah. Back in Egypt the brothers fear Joseph
// will repay them now, and fall down before him: we are your servants. Fear not: you meant evil against
// me, but God meant it for good. Joseph sees Ephraim's children to the third generation. God will surely
// visit you and bring you up out of this land: carry up my bones from here. He dies, a hundred and ten
// years old, and is put in a coffin in Egypt.
// Its own: a circle and a coffin. A round threshing floor seen from above with the mourners in a ring
// round the bier; and at the end a painted coffin in a quiet room, with a light standing in the east.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 6 ? 'bier' : n <= 11 ? 'atad' : n <= 13 ? 'cave' : 'house');

  const SKIES = {
    bier: { cols: [0x6a7aa0, 0x9aa0b4, 0xd8d0c4, 0xe8dccc, 0xf0e4d4], amb: [0.92, 0.9, 0.9] },
    atad: { cols: [0x8aa0c0, 0xb4bcc4, 0xe0d8c4, 0xeee0c0, 0xf6e8cc], amb: [1.04, 1.0, 0.92] },
    cave: { cols: [0x5a6aa6, 0x9c90b2, 0xeab4a4, 0xf8cca6, 0xffe2c0], amb: [0.96, 0.88, 0.84] },
    day: { cols: [0x6a9cd8, 0x98bce0, 0xdce6e4, 0xf4f0e0, 0xfcfaf0], amb: [1.04, 1.0, 0.94] },
    evening: { cols: [0x404c8e, 0x806c9a, 0xd8887a, 0xf0a46c, 0xfcc484], amb: [0.86, 0.74, 0.68] },
  };
  const skyName = (n) => (n <= 6 ? 'bier' : n <= 11 ? 'atad' : n <= 13 ? 'cave' : n <= 21 ? 'day' : 'evening');
  const ELEVEN = ['son', 'jabal', 'jubal', 'cainan', 'son2', 'enos', 'mahalaleel', 'jared', 'shem', 'japheth', 'ham'];

  // the bier with the wrapped body of Israel
  function bier(P, x, y, carried) {
    const B = D.scaled(P.as('bier'), x, y, 2);
    for (let dx = -16; dx <= 16; dx++) { B.put(x + dx, y - 6, PAL.wood[1]); B.put(x + dx, y - 5, PAL.wood[2]); }
    if (!carried) for (const dx of [-14, 14]) for (let dy = -4; dy <= 0; dy++) B.put(x + dx, y + dy, PAL.wood[3]);
    for (let dx = -14; dx <= 12; dx++) for (let dy = -9; dy <= -7; dy++) B.put(x + dx, y + dy, (dx + dy) % 3 ? 0xf0e8d8 : 0xd8ccb4);
    for (let dx = 12; dx <= 15; dx++) for (let dy = -10; dy <= -7; dy++) B.put(x + dx, y + dy, 0xd8a840);
  }

  // ================================================================ the bier in Egypt (50:1-6)
  function bierPlace(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    f.layer(A.room, 1);
    const P = f.at(1);
    bier(P, 220, 236, false);
    for (const x of [160, 290]) { D.fire(P.as('lamps'), t + x, x, 210, 1, 7, 1); P.rect(x - 1, 212, 3, 28, PAL.wood[2]); f.light(x, 204, 90, 0.5, 1); }
    // the forty days of embalming and the seventy of mourning, counted in small lamps (50:3)
    if (n >= 3) for (let i = 0; i < 70; i++) P.glow(40 + (i % 35) * 11, 64 + (i / 35 | 0) * 8, i < 40 ? [1, 0.86, 0.5] : [0.8, 0.8, 0.9], 1);
    const at = {};
    at.joseph = { person: 'joseph', x: n === 1 ? 250 : n >= 4 ? 400 : 300, dir: -1, scale: 3, y: 246, pose: n === 1 ? 'kneel' : 'stand', look: n <= 3 ? 'down' : 'ahead', hand: n === 1 ? [7, -6] : n === 2 ? [8, -14] : n === 4 ? [8, -14] : n === 5 ? [3, -20] : null };
    if (n === 2 || n === 3) { at.ph1 = { person: 'egyptian', x: 190, dir: 1, scale: 3, y: 244, pose: 'work' }; at.ph2 = { person: 'egyptian', x: 160, dir: 1, scale: 3, y: 250, pose: 'work' }; }
    if (n === 3) for (let i = 0; i < 4; i++) at[`m${i}`] = { person: i % 2 ? 'egyptwoman' : 'egyptian', x: 60 + i * 26, dir: 1, scale: 3, y: 240 + (i % 2) * 8, look: 'down', hand: [2, -20] };
    if (n >= 4) at.courtier = { person: 'egyptian', cloth: [0xf8f4ea, 0xe0d8c4, 0xd8a840], x: 450, dir: -1, scale: 3, y: 240, hand: n === 6 ? [8, -14] : null };
    D.drawCast(f, s, A.bMem, at, { joseph: 300, ph1: 190, ph2: 160, m0: 60, m1: 86, m2: 112, m3: 138, courtier: 470 }, { walk: () => ({ pace: 40, max: 3 }), wind: 0 });
    A.where = 'bier';
  }

  // ================================================================ the threshing floor of Atad (50:7-11)
  const FLOOR_C = [240, 190];
  function atad(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 380, 24, { r: 11, halo: 70 });
    f.layer(A.atadL, 1);
    const P = f.at(1);
    // the procession winding up the road (50:7-9)
    if (n <= 9) {
      const u = clamp(v / 8, 0, 1);
      for (let i = 0; i < 18; i++) {
        const x = Math.round(-120 + i * 22 + u * 200), y = Math.round(262 - clamp(x, 0, 480) * 0.14), k = u;
        if (n === 9 && i % 4 === 0 && x > 40 && x < 430) A.chariot(P, x, y, t, 1);
        else D.person(D.scaled(P, x, y, 2), x, y, { who: i % 3 ? 'egyptian' : ELEVEN[i % 11], figure: 'crowd', dir: 1, pose: k < 1 ? 'walk' : 'stand', frame: t * 3 + i });
      }
      if (n >= 7) { const bx = Math.round(-120 + 9 * 22 + u * 200); bier(P, bx, Math.round(262 - clamp(bx, 0, 480) * 0.14) - 10, true); }
    } else {
      // the mourners in a ring round the bier, on the round floor (50:10-11)
      bier(P, FLOOR_C[0] + 8, FLOOR_C[1] + 6, false);
      for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, x = Math.round(FLOOR_C[0] + Math.cos(a) * 110), y = Math.round(FLOOR_C[1] + Math.sin(a) * 34 + 12); D.person(D.scaled(P, x, y, 2), x, y, { who: i % 2 ? 'egyptian' : ELEVEN[i % 11], figure: 'crowd', dir: Math.cos(a) > 0 ? -1 : 1, pose: n === 10 && i % 3 === 0 ? 'kneel' : 'stand', look: 'down', hand: i % 4 === 0 ? [2, -20] : null }); }
      // the Canaanites watching from the ridge (50:11)
      if (n === 11) for (let i = 0; i < 6; i++) D.person(P, 380 + i * 12, 106, { who: 'cainan', figure: 'crowd', dir: -1, hand: i === 2 ? [7, -14] : null });
      f.light(FLOOR_C[0], FLOOR_C[1] - 10, 120, 0.4, 1);
    }
    A.where = 'atad';
  }

  // ================================================================ the cave of Machpelah (50:12-13)
  function cave(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 80, 140, { r: 12, halo: 80 });
    f.layer(A.caveL, 1);
    const P = f.at(1);
    const u = n === 13 ? clamp(v / 8, 0, 1) : 0;
    const bx = Math.round(120 + u * 130);
    bier(f.at(1, { reveal: 1 - clamp((u - 0.8) * 5, 0, 1) }), bx, 226, true);
    ['son', 'jabal', 'cainan', 'son2'].forEach((who, i) => D.person(D.scaled(P, bx - 30 + i * 20, 240, 2), bx - 30 + i * 20, 240, { who, figure: 'sons', dir: 1, pose: u > 0 && u < 1 ? 'walk' : 'stand', frame: t * 3 + i, look: 'down' }));
    D.person(D.scaled(P, 90, 246, 3), 90, 246, { who: 'joseph', dir: 1, look: 'down', hand: n === 12 ? [8, -14] : null });
    A.where = 'cave';
  }

  // ================================================================ Joseph's house (50:14-26)
  function house(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    f.layer(A.room, 1);
    const P = f.at(1);
    const at = {};
    if (n <= 21) {
      at.joseph = { person: 'joseph', x: 360, dir: -1, scale: 4, y: 246, pose: n === 19 || n === 21 ? 'stand' : 'sit', hand: n === 19 ? [8, -14] : n === 20 ? [5, -22] : n === 21 ? [9, -10] : null, look: n === 17 ? 'down' : 'ahead' };
      if (n === 17) at.joseph.hand = [2, -22];
      if (n >= 15) ELEVEN.forEach((who, i) => { at[`b${i}`] = { person: who, x: 70 + i * 22 + (i % 2) * 6, dir: 1, scale: 3, y: 238 + (i % 3) * 6, pose: n === 18 ? 'kneel' : 'stand', look: n === 18 ? 'down' : n === 21 ? 'up' : 'ahead', hand: n === 15 && i === 2 ? [6, -18] : (n === 16 || n === 17) && i === 0 ? [8, -14] : null, smile: n === 21 }; });
      if (n === 14) ['son', 'jubal', 'cainan'].forEach((who, i) => { at[`b${i}`] = { person: who, x: 120 + i * 26, dir: 1, scale: 3, y: 240 + (i % 2) * 8, hold: 'staff' }; });
    } else {
      at.joseph = { person: 'joseph', old: true, x: 300, dir: -1, scale: 4, y: 246, pose: n === 26 ? 'lie' : 'sit', hand: n === 24 || n === 25 ? [6, -22] : n === 23 ? [8, -10] : null, look: n === 24 ? 'up' : 'down', blink: n === 26 };
      if (n === 26) at.joseph.y = 236;
      // great-grandchildren on his knees (50:23)
      if (n === 23) for (let i = 0; i < 4; i++) D.child(P, 232 + i * 16, 250 + (i % 2) * 4, { cloth: [0xf4f0e4, 0xe8c070, 0xa8c890, 0x9ab0c8][i], dir: 1, t, seed: i });
      ['son', 'jubal', 'cainan'].forEach((who, i) => { if (n !== 26 || true) at[`b${i}`] = { person: who, old: true, x: 100 + i * 30, dir: 1, scale: 3, y: 240 + (i % 2) * 8, look: n >= 24 ? 'ahead' : 'down', hand: n === 25 && i === 0 ? [5, -22] : null }; });
    }
    D.drawCast(f, s, A.hMem, at, Object.assign({ joseph: 360 }, ...ELEVEN.map((_, i) => ({ [`b${i}`]: 70 + i * 22 }))), { walk: () => ({ pace: 40, max: 3 }), wind: 0 });
    // the coffin (50:26), and a light standing in the east: God will surely visit you (50:24-25)
    if (n === 26) { const C = f.at(1, { reveal: s.p('50:26', 3) }).as('coffin'); C.rect(380, 214, 70, 22, (x, y) => (y < 217 ? 0xd8a840 : (x + y) % 6 === 0 ? 0x2a4a8a : 0xb88a3a)); C.ellipse(440, 220, 8, 8, 0xd8a840); }
    A.promise = s.track('promise', n >= 24 ? 1 : 0, 3);
    if (A.promise > 0.01) f.light(470, 120, 160, A.promise * 0.6, 1);
    A.where = 'house';
  }

  D.scene({
    id: 'joseph-end',
    textArea: 'top',
    verses: {
      '50:1': 'Joseph falls on his father’s face, weeps over him and kisses him.',
      '50:2': 'He commands his servants the physicians to embalm his father, and they embalm Israel.',
      '50:3': 'Forty days are fulfilled for the embalming, and the Egyptians mourn him seventy days.',
      '50:4': 'When the days of mourning are past, Joseph speaks to Pharaoh’s house: if I have found favour,',
      '50:5': 'my father made me swear: bury me in my grave in Canaan. Let me go up and bury him, and I will come back.',
      '50:6': 'Pharaoh says: go up and bury your father, as he made you swear.',
      '50:7': 'Joseph goes up to bury his father, and with him all Pharaoh’s servants, the elders of his house and of all Egypt,',
      '50:8': 'and all Joseph’s house, his brothers and his father’s house; only the little ones and the flocks stay in Goshen.',
      '50:9': 'Chariots and horsemen go up with him: a very great company.',
      '50:10': 'At the threshing floor of Atad beyond the Jordan they mourn with a great and very sore lamentation, seven days.',
      '50:11': 'The Canaanites see the mourning from the ridge: this is a grievous mourning for the Egyptians. They call it Abel-mizraim.',
      '50:12': 'Dawn in Canaan. His sons do for him as he commanded them.',
      '50:13': 'They carry him into the cave of the field of Machpelah before Mamre, which Abraham bought, and bury him there.',
      '50:14': 'Joseph returns to Egypt with his brothers and all who went up with him.',
      '50:15': 'His brothers see their father is dead: perhaps Joseph will hate us now and repay all the evil we did him.',
      '50:16': 'They send to Joseph: your father commanded before he died,',
      '50:17': 'say to Joseph: forgive the trespass of your brothers. Joseph weeps when they speak to him.',
      '50:18': 'His brothers come and fall down before his face: we are your servants.',
      '50:19': 'Joseph: fear not; am I in the place of God?',
      '50:20': 'You meant evil against me, but God meant it for good, to save many people alive, as it is this day.',
      '50:21': 'So fear not: I will nourish you and your little ones. He comforts them and speaks kindly to them.',
      '50:22': 'Evening. Joseph dwells in Egypt with his father’s house, and lives a hundred and ten years.',
      '50:23': 'He sees Ephraim’s children of the third generation; Machir’s children are brought up on his knees.',
      '50:24': 'Joseph says to his brothers: I die; but God will surely visit you and bring you out of this land, to the land he swore to Abraham, Isaac and Jacob.',
      '50:25': 'He makes the children of Israel swear: God will surely visit you, and you shall carry up my bones from here.',
      '50:26': 'Joseph dies, a hundred and ten years old; they embalm him, and he is put in a coffin in Egypt. The light in the east remains.',
    },

    setup(k) {
      const room = k.layer(480, 270);
      for (let x = 0; x < 480; x++) for (let y = 0; y < 270; y++) room.put(x, y, y < 14 ? ((x >> 3) % 2 ? 0x2a4a8a : 0xd8b048) : y < 236 ? ((x + y) % 23 === 0 ? 0xe0d2b8 : y > 180 && y < 186 ? 0x3a6aa0 : 0xeee4d0) : (Math.floor(x / 20) + Math.floor(y / 10)) % 2 ? 0xb8a488 : 0xc8b498);
      for (let y = 60; y < 150; y++) for (let x = 440; x < 470; x++) room.put(x, y, y < 63 || x < 443 || x > 466 ? 0x8a6a54 : 0x1a1418); // a window to the east
      const atadL = k.layer(480, 270);
      D.paintRange(atadL, { ridge: (x) => 100 + Math.sin(x / 60) * 8, cols: [0xc8b898, 0xb0a080, 0x988a6c, 0x807458], foot: 0xd8ccb0, grain: 26, seed: 781 });
      D.paintLand(atadL, { top: 0, line: 110, seed: 782, cols: [0xd8c8a0, 0xc8b488, 0xb8a070, 0xa48c60, 0x8a7450], marks: [['stone', 6, [0xf0e8d4, 0xc0b49c, 0x847864]]],
        over: (x, y) => { const r = ((x - FLOOR_C[0]) / 130) ** 2 + ((y - FLOOR_C[1] - 6) / 42) ** 2; return r < 1 ? (r > 0.9 ? 0xb8a07c : (x * 3 + y * 7) % 9 === 0 ? 0xe8d098 : 0xdcc490) : null; } });
      const caveL = k.layer(480, 270);
      D.paintRange(caveL, { ridge: (x) => 60 + Math.max(0, x - 200) * 0.2 + Math.sin(x / 40) * 6, cols: [0xe8dcc6, 0xc8b8a0, 0xa09080, 0x7a6c66], foot: 0xd0c4b0, strata: 9, grain: 22, seed: 783, light: -1 });
      for (let y = 150; y < 246; y++) for (let x = 270; x < 340; x++) { const r = ((x - 305) / 34) ** 2 + ((y - 246) / 96) ** 2; if (r < 1) caveL.put(x, y, r > 0.85 ? 0x6a5e56 : 0x1a1418); }
      D.paintLand(caveL, { top: 0, line: 240, seed: 784, cols: [0xc8c49c, 0xb4b088, 0x9c9a70, 0x84845c], marks: [['grass', 16, [0xc8c890, 0x949860, 0x5c6040]]] });
      return { room, atadL, caveL, bMem: {}, hMem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyName(n), where === 'atad' ? 100 : where === 'cave' ? 60 : 20, 3);
      f.haze = 0.09; f.wash = 0.65;
      A.chariot = A.chariot || ((P, x, y, tt, dir) => { const H = D.scaled(P.as('chariot'), x, y, 2); for (let h = 0; h < 2; h++) { const hx = x + dir * (10 + h * 3); for (let dx = 0; dx < 10; dx++) for (let dy = 0; dy < 4; dy++) H.put(hx + dir * dx, y - 8 + dy - h, h ? 0x6a4430 : 0x8a5a3a); for (let j = 0; j < 4; j++) { H.put(hx + dir, y - 4 + j - h, 0x4a3020); H.put(hx + dir * 8, y - 4 + j - h, 0x4a3020); } for (let j = 0; j < 5; j++) H.put(hx + dir * (10 + (j >> 1)), y - 9 - j - h, h ? 0x6a4430 : 0x8a5a3a); } for (let dx = -6; dx <= 4; dx++) for (let dy = -8; dy <= -2; dy++) if (dy === -8 || dx === -6 || dy === -2) H.put(x + dir * dx, y + dy, 0xd8a840); for (let a = 0; a < 12; a++) H.put(x - dir * 2 + Math.round(Math.cos(a / 12 * 6.28) * 4), y - 1 + Math.round(Math.sin(a / 12 * 6.28) * 4), 0x7a5030); });
      ({ bier: bierPlace, atad, cave, house })[where](f, s, A, t, v, n);
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'house' && A.promise > 0.01) D.shaft(f, t, 455, 236, A.promise * 0.6, { spread: 30, lean: -10, color: 0xfff0d0 });
      if (A.where === 'atad') D.haze(f, t, 100, 140, 0xfff0dc, 0.3, 0.03);
    },
  });
})(globalThis.Diorama);
