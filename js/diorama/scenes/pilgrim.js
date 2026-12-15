// Genesis 47. Joseph presents five of his brothers to Pharaoh in his pavilion by the river: shepherds,
// let them dwell in Goshen. Then he brings in his father, and the old shepherd blesses the king: the
// days of my pilgrimage are a hundred and thirty years, few and evil. Israel settles in the land of
// Rameses. The famine grows sore; at the scribe's table by the granary gate the people bring their
// silver, then their cattle, then their land and themselves for bread, and Joseph gives them seed: a
// fifth to Pharaoh. Seventeen years on, Jacob lies dying in Goshen and makes Joseph swear, his hand
// under his thigh, to bury him with his fathers; and Israel bows himself on the head of his bed.
// Its own: a pilgrim before a king. An open pavilion of painted columns over the bright river, an old man
// with a shepherd's staff lifting his hand over Pharaoh; a ledger table where a nation sells itself
// for bread; a dying man leaning on his staff.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 10 ? 'pavilion' : n <= 26 ? 'ledger' : 'bed');

  const SKIES = {
    river: { cols: [0x6a9cd8, 0x98bce0, 0xdce6e4, 0xf4f0e0, 0xfcfaf0], amb: [1.1, 1.06, 0.98] },
    famine: { cols: [0xa8a8a0, 0xc8bca4, 0xe4cca0, 0xf0d098, 0xf8dca8], amb: [1.12, 1.0, 0.84] },
    green: { cols: [0x7aa4d4, 0xaac4dc, 0xe0e6d4, 0xf0f0dc, 0xfaf8ec], amb: [1.06, 1.06, 0.98] },
    evening: { cols: [0x404c8e, 0x806c9a, 0xd8887a, 0xf0a46c, 0xfcc484], amb: [0.9, 0.78, 0.7] },
  };
  const skyName = (n) => (n <= 10 ? 'river' : n <= 12 ? 'green' : n <= 26 ? 'famine' : 'evening');

  // ================================================================ the pavilion (47:1-10)
  const FLOOR = 236;
  function paintPavilion(k) {
    const L = k.layer(480, 270);
    // the river beyond, and the far bank with palms
    for (let x = 0; x < 480; x++) for (let y = 150; y < 200; y++) L.put(x, y, y < 156 ? 0x8aa060 : (x + y * 3) % 17 === 0 ? 0xa8d0e0 : y % 3 ? 0x4a8aa8 : 0x5a94b0);
    D.paintLand(L, { top: 0, line: 200, seed: 761, cols: [0xe8dcc0, 0xdcccac, 0xccb894, 0xb8a07c], marks: [['stone', 4, [0xf8f0e0, 0xc8b8a0, 0x8a7a66]]], over: (x, y) => ((Math.floor(x / 20) + Math.floor((y - 200) / 8)) % 2 ? 0xe4d6bc : null) });
    // the pavilion: a canopy on four painted columns
    for (const cx of [40, 150, 330, 440]) for (let y = 30; y < FLOOR + 4; y++) { const w = y < 40 ? 7 : 5; for (let d = -w; d <= w; d++) L.put(cx + d, y, y < 40 ? (d < 0 ? 0x3a8a5a : 0x5aaa6a) : (y - 40) % 22 < 2 ? 0xc84a3a : d < -2 ? 0xc8c0b0 : 0xf0e8dc); }
    for (let x = 20; x < 460; x++) for (let y = 18; y < 32; y++) L.put(x, y, y < 22 ? 0x2a4a8a : (x >> 2) % 2 ? 0xd8b048 : 0xc84a3a);
    return L;
  }
  function pavilion(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 300, 70, { r: 11, halo: 70 });
    f.layer(A.pav, 1);
    const P = f.at(1);
    P.rect(70, FLOOR - 30, 30, 30, (x, y) => (y < FLOOR - 26 ? 0xf0cc80 : x > 96 ? 0x9c6c38 : 0xcc9850));
    const at = { pharaoh: { person: 'pharaoh', x: 90, dir: 1, scale: 4, y: FLOOR + 6, pose: 'sit', hand: n === 3 || n === 8 ? [8, -14] : n === 5 ? [9, -12] : n === 6 ? [6, -22] : null, look: n === 7 || n === 10 ? 'down' : 'ahead' } };
    at.joseph = { person: 'joseph', x: 180, dir: n <= 1 || n === 7 ? 1 : -1, scale: 3, y: FLOOR + 6, hand: n === 1 ? [8, -14] : n === 2 || n === 7 ? [9, -12] : null };
    if (n >= 2 && n <= 6) ['son', 'jabal', 'jubal', 'cainan', 'son2'].forEach((who, i) => { at[`b${i}`] = { person: who, x: 250 + i * 30, dir: -1, scale: 3, y: FLOOR + (i % 2) * 8, pose: n === 2 ? 'kneel' : 'stand', look: n === 2 ? 'down' : 'ahead', hand: (n === 3 || n === 4) && i === 0 ? [8, -14] : null, hold: i % 2 ? 'staff' : undefined }; });
    if (n >= 7) at.jacob = { person: 'jacob', old: true, x: n === 10 ? 400 : 250, dir: n === 10 ? 1 : -1, scale: 4, y: FLOOR + 10, hold: 'staff', hand: n === 7 || n === 10 ? [8, -22] : n === 9 ? [6, -14] : null, look: n === 9 ? 'down' : 'ahead' };
    D.drawCast(f, s, A.pavMem, at, { pharaoh: 90, joseph: 180, jacob: 470, b0: 470, b1: 470, b2: 470, b3: 470, b4: 470 }, { walk: () => ({ pace: 40, max: 4 }), wind: 0.4 });
    A.bless = s.track('bless', n === 7 || n === 10 ? 1 : 0, 2);
    if (A.bless > 0.01) f.light(170, 170, 140, A.bless * 0.5, 1);
    A.where = 'pavilion';
  }

  // ================================================================ the scribe's table (47:11-26)
  function paintLedger(k) {
    const L = k.layer(480, 270);
    D.paintRange(L, { ridge: (x) => 120 + Math.sin(x / 70) * 5, cols: [0xd8c8a8, 0xc8b490, 0xb8a078, 0xa48c68], foot: 0xe8dcc0, grain: 30, seed: 771 });
    D.paintLand(L, { top: 0, line: 140, seed: 772, cols: [0xe0d0a0, 0xd0bc88, 0xc0a874, 0xa88e5c, 0x8e7448], marks: [['crack', 8, [0xe8d4b0, 0xb89a78, 0x7c6450]]] });
    // the granary gate behind the table
    for (let x = 300; x < 480; x++) for (let y = 70; y < 200; y++) L.put(x, y, y < 74 ? 0xfffaee : (x + y) % 19 === 0 ? 0xe0d4bc : 0xf4ecdc);
    for (let i = 0; i < 3; i++) { const cx = 330 + i * 56; for (let dy = 0; dy < 26; dy++) { const w = 18 * Math.sqrt(1 - (dy / 26) ** 2); for (let dx = -w; dx <= w; dx++) L.put(cx + Math.round(dx), 72 - dy, dx > w * 0.4 ? 0xd8cab0 : 0xfaf4e8); } }
    L.rect(370, 130, 30, 70, (x) => (x < 373 ? 0xc84a3a : 0x2a1e20));
    return L;
  }
  function ledger(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 120, n >= 13 ? 18 : 40, { r: n >= 13 ? 14 : 11, halo: 90 });
    f.layer(A.led, 1);
    const P = f.at(1);
    const green = n <= 12;
    // the table with the scribe's palette and scrolls
    P.rect(300, 218, 60, 6, (x, y) => (y === 218 ? 0xa07850 : 0x6a4a34)); P.rect(304, 224, 4, 20, 0x4a3226); P.rect(352, 224, 4, 20, 0x4a3226);
    for (let i = 0; i < 3; i++) P.rect(310 + i * 12, 213, 8, 4, 0xf0e4c8);
    // what is brought for bread, year by year: silver (47:14), beasts (47:16-17), land and people (47:19-23)
    const silver = s.track('silver', n >= 14 && n <= 15 ? 1 : n > 15 ? 0.6 : 0, 2);
    if (silver > 0.01) for (let i = 0; i < Math.round(silver * 30); i++) P.glow(318 + (i % 10) * 3, 212 - (i / 10 | 0) * 2, [0.92, 0.94, 1], 1);
    if (n >= 16 && n <= 18) { const kinds = ['ox', 'donkey', 'sheep', 'ox', 'sheep', 'donkey']; for (let i = 0; i < 6; i++) { const x = 60 + i * 34, y = 226 + (i % 2) * 8; D.creature(D.scaled(P, x, y, 2), kinds[i], x, y, { dir: 1, frame: n === 17 ? t * 3 + i : 0, pose: n === 18 ? 'graze' : undefined }); } }
    // boundary stones of the land sold (47:20), and the seed handed out (47:23-24)
    if (n >= 20 && n <= 22) for (let i = 0; i < 6; i++) { const x = 30 + i * 46; P.rect(x, 168 - (i % 2) * 6, 5, 10, 0xd8c8b0); P.put(x + 1, 166 - (i % 2) * 6, 0xc84a3a); }
    if (n >= 23 && n <= 24) for (let i = 0; i < 6; i++) { const x = 120 + i * 30, S = D.scaled(P.as('seed'), x, 246, 2); for (let dy = -6; dy <= 0; dy++) for (let dx = -3; dx <= 3; dx++) S.put(x + dx, 246 + dy, (dx + dy) % 3 ? 0xc8b088 : 0xa8906c); }
    // the people coming to the table
    const at = { joseph: { person: 'joseph', x: 380, dir: -1, scale: 3, y: 240, hand: n === 16 || n === 23 || n === 26 ? [8, -14] : n === 20 || n === 21 ? [6, -20] : null } };
    if (n >= 13) { const count = n <= 15 ? 4 : n <= 18 ? 3 : 7; for (let i = 0; i < count; i++) at[`p${i}`] = { person: i % 2 ? 'egyptwoman' : 'egyptian', x: 70 + i * 32 + (i % 2) * 6, dir: 1, scale: 3, y: 240 + (i % 3) * 6, pose: n === 19 || n === 25 ? 'kneel' : 'stand', look: n === 19 || n === 25 ? 'down' : 'ahead', hand: (n === 15 || n === 18 || n === 19) && i === 0 ? [7, -16] : null, hold: n === 14 && i % 2 ? 'sack' : undefined }; }
    if (green) { at.joseph.x = n === 12 ? 250 : 380; at.joseph.hold = n === 12 ? 'sack' : undefined; at.jacob = { person: 'jacob', old: true, x: 200, dir: 1, scale: 3, y: 244, hold: 'staff', smile: n === 12 }; ['son', 'jubal', 'cainan'].forEach((who, i) => { at[`b${i}`] = { person: who, x: 100 + i * 30, dir: 1, scale: 3, y: 238 + (i % 2) * 8, hold: 'staff' }; }); }
    D.drawCast(f, s, A.ledMem, at, Object.fromEntries(Object.keys(at).map((k) => [k, at[k].x])), { walk: () => ({ pace: 40, max: 4 }), wind: 0.4 });
    A.where = 'ledger'; A.green = green;
  }

  // ================================================================ Jacob's bed (47:27-31)
  function paintBed(k) {
    const L = k.layer(480, 270);
    const HAIR = [0x3a2c2c, 0x523e38, 0x624c42, 0x9a7454];
    for (let x = 0; x < 480; x++) for (let y = 0; y < 270; y++) {
      const roof = 50 + Math.sin(x / 120) * 6;
      let c = y < roof ? (Math.floor((roof - y) / 12) % 3 === 2 ? HAIR[3] : HAIR[1]) : y < 236 ? ((Math.floor(x / 44) % 2) ? HAIR[1] : HAIR[2]) : (x + y) % 7 === 0 ? 0x4a3830 : 0x5a4436;
      if (x > 360 && x < 450 && y > 110 && y < 236) continue; // the door, onto green Goshen at evening
      L.put(x, y, c);
    }
    // the bed
    L.rect(120, 206, 150, 10, (x, y) => (y === 206 ? 0xf0e4cc : 0xe0d4bc)); L.rect(120, 216, 150, 6, PAL.wood[2]);
    for (const x of [122, 266]) L.rect(x, 220, 4, 18, PAL.wood[3]);
    L.rect(110, 176, 12, 46, PAL.wood[2]); // the bed's head
    return L;
  }
  function bed(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 410, 160, { r: 10, halo: 50 });
    f.layer(A.bedL, 1);
    const P = f.at(1);
    f.ambient = f.ambient.map((c) => c * 0.8);
    f.light(405, 200, 160, 0.55, 1);
    D.fire(P.as('lamp'), t, 300, 196, 1, 6, 1); P.ellipse(298, 198, 5, 2, PAL.terra[2]); f.light(300, 190, 90, 0.5, 1);
    const at = {};
    // Israel in Goshen, many (47:27); seventeen years (47:28)
    if (n <= 28) at.jacob = { person: 'jacob', old: true, x: 200, dir: 1, scale: 3, y: 212, pose: 'sit', look: 'ahead', hand: n === 27 ? [8, -14] : null };
    else at.jacob = { person: 'jacob', old: true, x: 150, dir: 1, scale: 3, y: 212, pose: n === 31 ? 'sit' : 'sit', look: n === 31 ? 'down' : 'ahead', hand: n === 29 || n === 30 ? [8, -12] : n === 31 ? [4, -10] : null, hold: n === 31 ? 'staff' : undefined };
    if (n >= 29) at.joseph = { person: 'joseph', x: 230, dir: -1, scale: 3, y: 244, pose: n === 31 ? 'kneel' : 'kneel', hand: n === 31 ? [8, -6] : n === 30 ? [6, -14] : null, look: 'up' };
    if (n === 27) ['son', 'jubal'].forEach((who, i) => { at[`b${i}`] = { person: who, x: 330 + i * 30, dir: -1, scale: 3, y: 244 }; });
    D.drawCast(f, s, A.bedMem, at, { jacob: 200, joseph: 300, b0: 330, b1: 360 }, { walk: () => ({ pace: 40, max: 3 }), wind: 0 });
    // the flocks in green Goshen through the door (47:27)
    for (let i = 0; i < 4; i++) D.creature(P, 'sheep', 378 + i * 16, 226 + (i % 2) * 4, { dir: -1, pose: 'graze' });
    A.where = 'bed';
  }

  D.scene({
    id: 'pilgrim',
    textArea: 'top',
    verses: {
      '47:1': 'Pharaoh’s pavilion by the river. Joseph tells him: my father and brothers have come from Canaan with their flocks and herds, and are in Goshen.',
      '47:2': 'He brings five of his brothers and presents them to Pharaoh; they bow.',
      '47:3': 'Pharaoh asks: what is your occupation? Your servants are shepherds, as our fathers were.',
      '47:4': 'We have come to sojourn, for there is no pasture in Canaan; let your servants dwell in Goshen.',
      '47:5': 'Pharaoh says to Joseph: your father and your brothers have come to you;',
      '47:6': 'the land of Egypt is before you: settle them in the best of it, in Goshen; and if any are able, make them rulers over my cattle.',
      '47:7': 'Joseph brings in Jacob his father and sets him before Pharaoh, and the old shepherd lifts his hand and blesses Pharaoh.',
      '47:8': 'Pharaoh asks Jacob: how old are you?',
      '47:9': 'The days of the years of my pilgrimage are a hundred and thirty years; few and evil have they been, and not as many as my fathers’.',
      '47:10': 'Jacob blesses Pharaoh again, and goes out from before him.',
      '47:11': 'Joseph settles his father and brothers in the best of the land, the land of Rameses, as Pharaoh commanded.',
      '47:12': 'He nourishes his father and brothers and all his father’s house with bread, as children are fed.',
      '47:13': 'There is no bread in all the land; the famine is very sore, and Egypt and Canaan faint.',
      '47:14': 'Joseph gathers up all the silver of Egypt and Canaan for the grain they buy, and brings it into Pharaoh’s house.',
      '47:15': 'When the silver is spent the Egyptians come: give us bread; why should we die before you?',
      '47:16': 'Joseph: give your cattle, and I will give you bread for them.',
      '47:17': 'They bring their cattle, horses, flocks, herds and asses, and he feeds them with bread that year.',
      '47:18': 'The second year they come: our silver is spent and the cattle are yours; nothing is left but our bodies and our land.',
      '47:19': 'They kneel: buy us and our land for bread, and we will be Pharaoh’s servants; give us seed, that we may live.',
      '47:20': 'Joseph buys all the land of Egypt for Pharaoh; the fields are marked as his.',
      '47:21': 'He moves the people into the cities, from one end of Egypt to the other.',
      '47:22': 'Only the priests’ land he does not buy, for Pharaoh feeds them.',
      '47:23': 'Here is seed for you: sow the land.',
      '47:24': 'At harvest give a fifth to Pharaoh; four parts are yours, for seed and for food.',
      '47:25': 'They kneel: you have saved our lives; we will be Pharaoh’s servants.',
      '47:26': 'Joseph makes it a law over Egypt to this day: Pharaoh has the fifth; only the priests’ land is not his.',
      '47:27': 'Evening in Goshen. Israel dwells there, and they grow and multiply greatly.',
      '47:28': 'Jacob lives seventeen years in Egypt; he is a hundred and forty-seven.',
      '47:29': 'The time draws near that Israel must die. He calls Joseph: put your hand under my thigh; deal kindly and truly with me: do not bury me in Egypt.',
      '47:30': 'I will lie with my fathers; carry me out of Egypt and bury me in their burying place. I will do as you say.',
      '47:31': 'Swear to me. He swears. And Israel bows himself on the head of the bed, leaning on his staff.',
    },

    setup(k) {
      return { pav: paintPavilion(k), pavMem: {}, led: paintLedger(k), ledMem: {}, bedL: paintBed(k), bedMem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyName(n), where === 'pavilion' ? 150 : where === 'ledger' ? 140 : 120, 3);
      f.haze = 0.09; f.wash = 0.65;
      if (where === 'pavilion') pavilion(f, s, A, t, v, n); else if (where === 'ledger') ledger(f, s, A, t, v, n); else bed(f, s, A, t, v, n);
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'ledger' && !A.green) D.haze(f, t, 130, 190, 0xfff0c8, 0.45, 0.06);
    },
  });
})(globalThis.Diorama);
