// Genesis 43. The famine is sore and the grain is gone. Judah stands surety for Benjamin, and at last
// Jacob lets him go: take a present of the best of the land, balm and honey, spices and myrrh, nuts and
// almonds, and double silver; God Almighty give you mercy before the man. In Egypt Joseph sees
// Benjamin with them and has them brought to his house for the noon meal. Afraid of the silver, they
// speak to the steward at the door: peace, your God gave you treasure. Simeon is brought out to them.
// Joseph comes, asks after their father, sees his mother's son, and hurries out to weep; then he washes
// his face and says: set on bread. He eats apart, the Egyptians apart, the brothers apart, seated by age
// to their amazement, and Benjamin's portion is five times theirs. They drink and are merry with him.
// Its own: dappled noon under a vine. The meal is laid in Joseph's courtyard beneath a trellis of
// grapevine whose leaves throw coins of light over three separate tables.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 14 ? 'camp' : 'arbor');

  const SKIES = {
    dry: { cols: [0x9ab0c4, 0xc4c8c0, 0xe8dcbc, 0xf4e2b4, 0xfae8c0], amb: [1.1, 1.02, 0.9] },
    evening: { cols: [0x404c8e, 0x806c9a, 0xd8887a, 0xf0a46c, 0xfcc484], amb: [0.96, 0.8, 0.7] },
    noon: { cols: [0x6a9cd8, 0x98bce0, 0xdce6e4, 0xf4f0e0, 0xfcfaf0], amb: [1.12, 1.08, 1.0] },
  };
  const skyName = (n) => (n <= 10 ? 'dry' : n <= 14 ? 'evening' : 'noon');
  const ELEVEN = ['son', 'jabal', 'jubal', 'cainan', 'son2', 'enos', 'mahalaleel', 'jared', 'shem', 'japheth'];

  // ================================================================ the camp in Canaan (43:1-14)
  function paintCamp(k) {
    const far = k.layer(560, 60);
    D.paintRange(far, { ridge: D.ridge(671, 22, 16, 80, 0.4), cols: [0xd0bca0, 0xb8a088, 0xa08874, 0x8a7462], foot: 0xe0ccb0, grain: 26, seed: 671 });
    const land = k.layer(560, 130);
    D.paintLand(land, { top: 140, line: 154, seed: 672, cols: [0xe0c8a0, 0xd0b488, 0xbc9c70, 0xa4845c, 0x8a6c4a], marks: [['crack', 10, [0xe8d4b0, 0xb89a78, 0x7c6450]], ['stone', 6, [0xf0e4cc, 0xc0aa8c, 0x806c58]]] });
    const oak = D.paintPlant(k, 'oak', 673, 2.2, [0xa8a878, 0x8a8a58, 0x6a6c44, 0x4e5236, 0x343a28]);
    return { far, land, oak };
  }
  // the present laid out on a mat (43:11): jars of honey and balm, bags of nuts and almonds, silver
  function present(P, k, t) {
    const G = P.as('present');
    G.rect(200, 250, 120, 8, (x, y) => ((x + y) % 4 ? 0xc8a868 : 0xa8884c));
    for (let i = 0; i < 5; i++) { const x = 212 + i * 22; G.ellipse(x, 244, 6, 9, i % 2 ? PAL.terra[2] : 0xc8a050); G.rect(x - 2, 234, 4, 3, PAL.terra[3]); }
    if (k > 0.5) for (let i = 0; i < 8; i++) G.glow(300 + (i % 4) * 3, 246 - (i >> 2) * 2, [0.92, 0.94, 1], 1);
  }
  function camp(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, n >= 11 ? 440 : 360, n >= 11 ? 120 : 24, { r: 12, halo: 90 });
    const C = A.camp;
    f.layer(C.far, 0.3, { x: -40, y: 100 });
    f.layer(C.land, 1, { x: -40, y: 140 });
    D.place(f, C.oak, 120, 220);
    const P = f.at(1);
    // the last grain gone: empty sacks (43:2)
    for (let i = 0; i < 3; i++) P.ellipse(420 + i * 14, 236, 7, 3, 0xb8a080);
    if (n >= 11) present(P, s.track('silver', n >= 12 ? 1 : 0, 1.5), t);
    const at = {
      jacob: { person: 'jacob', old: true, x: 150, dir: 1, scale: 3, y: 244, pose: n <= 10 ? 'sit' : 'stand', hand: n === 2 || n === 6 || n === 11 || n === 12 || n === 13 ? [8, -14] : n === 14 ? [5, -22] : null, look: n === 14 ? 'up' : n === 10 ? 'down' : 'ahead' },
      benjamin: { person: 'son2', cloth: [0xe8c070, 0xc89a48, 0x9a7034], x: n >= 13 ? 330 : 112, dir: n >= 13 ? 1 : 1, scale: 3, y: 236, look: n === 13 ? 'ahead' : 'down' },
      judah: { person: 'jabal', x: n >= 13 ? 300 : 250, dir: n >= 13 ? 1 : -1, scale: 3, y: 250, pose: n === 9 ? 'kneel' : 'stand', hand: n === 3 || n === 5 || n === 8 ? [8, -14] : n === 9 ? [3, -16] : n === 4 || n === 10 ? [7, -18] : null },
    };
    ['son', 'jubal', 'cainan', 'son2'].forEach((who, i) => { at[`b${i}`] = { person: who, x: (n >= 14 ? 370 : 300) + i * 26, dir: n >= 14 ? 1 : -1, scale: 3, y: 240 + (i % 2) * 10, hand: n === 7 && i === 0 ? [8, -14] : null, hold: n >= 14 ? 'staff' : undefined }; });
    D.drawCast(f, s, A.campMem, at, Object.fromEntries(Object.keys(at).map((k) => [k, at[k].x])), { walk: () => ({ pace: 40, max: 4 }), wind: 0.6 });
    A.where = 'camp';
  }

  // ================================================================ the arbor in Joseph's house (43:15-34)
  const FLOOR = 238, DOOR = 60;
  function paintArbor(k) {
    const L = k.layer(480, 270);
    // the courtyard walls: white, a doorway on the left to the street, a door to Joseph's chamber
    for (let x = 0; x < 480; x++) for (let y = 40; y < FLOOR; y++) L.put(x, y, (x + y) % 23 === 0 ? 0xe4d8c0 : y > FLOOR - 30 ? 0xe8dcc6 : 0xf4ecdc);
    L.rect(DOOR - 18, 130, 36, FLOOR - 130, (x) => (x < DOOR - 15 ? 0xc84a3a : 0x2a1e20));
    L.rect(420, 140, 28, FLOOR - 140, (x) => (x < 423 ? 0x8a6a54 : 0x3a2a24));
    D.paintLand(L, { top: 0, line: FLOOR, seed: 681, cols: [0xd8c8a8, 0xccb894, 0xbca480, 0xa88e6c], marks: [['stone', 6, [0xf0e4cc, 0xc0aa8c, 0x806c58]]] });
    // the trellis: poles and beams, and the vine over it
    const vine = k.layer(480, 80);
    for (let x = 0; x < 480; x++) for (let y = 0; y < 80; y++) {
      const leaf = vnoise(x / 9, y / 6, 682), edge = 50 + vnoise(x / 14, 3, 684) * 26;
      if (y > edge) continue;
      vine.put(x, y, leaf > 0.78 && y > 10 ? 0x6a9250 : leaf > 0.5 ? 0x4e7a44 : leaf > 0.3 ? 0x3e6a38 : 0x2e5430);
    }
    for (let i = 0; i < 24; i++) { const x = 10 + h2(i, 1) * 460, y = 40 + h2(i, 2) * 24; for (let a = 0; a < 5; a++) for (let c = 0; c < 3 - (a >> 1); c++) vine.put(x + c, y + a, a % 2 ? 0x6a3a6a : 0x8a4a8a); }
    return { L, vine };
  }
  // three tables: Joseph's alone, the Egyptians', the brothers' (43:32)
  const TABLES = [[410, 3], [320, 2], [140, 11]];
  function arbor(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 300, -30, { r: 1, halo: 1 });
    f.layer(A.arbor.L, 1);
    const P = f.at(1);
    const meal = s.track('meal', n >= 31 ? 1 : 0, 2);
    if (meal > 0.01) {
      const M = f.at(1, { reveal: meal }).as('meal');
      for (const [x, seats] of TABLES) { const w = seats * 20 + 10; M.rect(x - w / 2, FLOOR + 12, w, 6, (xx, yy) => (yy === FLOOR + 12 ? 0xa07850 : yy > FLOOR + 15 ? 0x4a3226 : 0x6a4a34)); for (let i = 0; i < seats; i++) M.ellipse(x - w / 2 + 10 + i * 20, FLOOR + 11, 4, 1.8, [PAL.honey[2], PAL.terra[3], 0xc8a050][i % 3]); }
      // Benjamin's portion, five times the rest (43:34)
      if (n === 34) for (let i = 0; i < 5; i++) M.ellipse(236 + i * 5, FLOOR + 10 - (i % 2), 4, 1.8, PAL.honey[3]);
    }
    // the present laid out for Joseph (43:25-26)
    if (n >= 25 && n <= 28) present(P, 1, t);
    const at = {};
    // the brothers: at the door, afraid (43:15-23), bowing (43:26, 28), seated by age (43:33-34)
    const seated = n >= 33;
    ELEVEN.forEach((who, i) => {
      if (n < 23 && i === 1) return; // Simeon is brought out to them (43:23)
      const k = `b${i}`;
      const x = seated ? 40 + i * 20 : n <= 18 ? DOOR + 40 + i * 24 : n <= 23 ? DOOR + 50 + i * 24 : 100 + i * 22, y = seated ? FLOOR + 10 : FLOOR + 4 + (i % 3) * 8;
      at[k] = { person: who, x: x + (i === 1 && n === 23 ? 30 : 0), dir: 1, scale: 3, y, pose: seated ? 'sit' : n === 26 || n === 28 ? 'kneel' : 'stand', look: n === 26 || n === 28 ? 'down' : n === 33 ? 'ahead' : 'ahead', hand: (n === 20 || n === 21) && i === 0 ? [8, -14] : n === 33 && i % 3 === 0 ? [3, -20] : n === 34 && i % 2 ? [6, -14] : null, smile: n === 34 };
    });
    at.benjamin = { person: 'son2', cloth: [0xe8c070, 0xc89a48, 0x9a7034], x: seated ? 40 + 10 * 20 + 6 : n <= 23 ? DOOR + 50 + 10 * 24 : 100 + 10 * 22 + 8, dir: 1, scale: 3, y: seated ? FLOOR + 10 : FLOOR + 8, pose: seated ? 'sit' : n === 26 || n === 28 ? 'kneel' : 'stand', look: n === 29 ? 'up' : 'ahead', smile: n === 34 };
    // the steward (43:16-24)
    if (n >= 16 && n <= 25) at.steward = { person: 'egyptian', x: n <= 17 ? 400 : DOOR + 330, dir: -1, scale: 3, y: FLOOR + 10, hand: n === 23 ? [8, -14] : n === 24 ? [6, -12] : n === 17 ? [7, -16] : null };
    // Joseph: seeing Benjamin (43:16), coming home at noon (43:26-29), hurrying out to weep (43:30), washed and back (43:31-34)
    if (n === 16 || n >= 26) {
      const x = n === 30 ? 430 : n >= 32 ? 420 : n === 16 ? 440 : 380;
      at.joseph = { person: 'joseph', x, dir: n === 30 ? 1 : -1, scale: 4, y: FLOOR + 12, pose: n >= 32 ? 'sit' : 'stand', hand: n === 27 || n === 29 ? [8, -14] : n === 31 ? [7, -16] : n === 30 ? [2, -22] : null, look: n === 30 ? 'down' : 'ahead' };
    }
    if (n >= 32) { at.eg1 = { person: 'egyptian', x: 310, dir: -1, scale: 3, y: FLOOR + 10, pose: 'sit' }; at.eg2 = { person: 'egyptwoman', x: 340, dir: -1, scale: 3, y: FLOOR + 10, pose: 'sit', look: n === 33 ? 'ahead' : 'down' }; }
    D.drawCast(f, s, A.arbMem, at, Object.assign({ steward: 380, joseph: 440, eg1: 290, eg2: 312 }, ...ELEVEN.map((_, i) => ({ [`b${i}`]: DOOR + 30 + i * 18 })), { benjamin: DOOR + 230 }), { walk: (k) => (k === 'joseph' && n === 30 ? { pace: 90, max: 2 } : { pace: 40, max: 4 }), wind: 0.2 });
    // water for their feet (43:24)
    if (n === 24) { P.ellipse(DOOR + 120, FLOOR + 14, 12, 3, PAL.terra[2]); P.ellipse(DOOR + 120, FLOOR + 13, 9, 2, 0x5a8a90); }
    f.layer(A.arbor.vine, 1, { y: 0 });
    A.where = 'arbor';
  }

  D.scene({
    id: 'benjamin',
    textArea: 'top',
    verses: {
      '43:1': 'The famine is sore in the land. Jacob sits under the old terebinth by the empty sacks.',
      '43:2': 'When the grain from Egypt is eaten, he says: go again, buy us a little food.',
      '43:3': 'Judah answers: the man solemnly warned us, you shall not see my face unless your brother is with you.',
      '43:4': 'If you send our brother with us, we will go down and buy you food;',
      '43:5': 'but if you will not send him, we will not go.',
      '43:6': 'Israel: why did you treat me so ill, telling the man you had another brother?',
      '43:7': 'They answer: the man asked us closely about our kindred: is your father alive, have you another brother?',
      '43:8': 'Judah: send the lad with me, and we will go, that we may live and not die, we and you and our little ones.',
      '43:9': 'He kneels: I will be surety for him; of my hand require him. If I do not bring him back, let me bear the blame forever.',
      '43:10': 'If we had not lingered, we would have been there and back twice by now.',
      '43:11': 'Evening. Israel: if it must be so, take the best of the land: balm, honey, spices, myrrh, nuts and almonds.',
      '43:12': 'Take double silver, and the silver that came back in your sacks; perhaps it was an oversight.',
      '43:13': 'Take your brother also; arise, go again to the man.',
      '43:14': 'He lifts his hands: God Almighty give you mercy before the man, that he may send back your brother and Benjamin. If I am bereaved, I am bereaved.',
      '43:15': 'Noon in Egypt: they stand with the present and double silver and Benjamin before Joseph’s house.',
      '43:16': 'Joseph sees Benjamin with them and tells his steward: bring these men home, kill and make ready; they will dine with me at noon.',
      '43:17': 'The steward brings them into Joseph’s courtyard, under the vine.',
      '43:18': 'They are afraid: it is because of the silver in our sacks; he will seize us for slaves, and our asses.',
      '43:19': 'They come near the steward at the door of the house and speak with him.',
      '43:20': 'Sir, we came down the first time to buy food,',
      '43:21': 'and at the lodging we opened our sacks and found every man’s silver in its mouth; we have brought it back.',
      '43:22': 'And other silver to buy food; we do not know who put our silver in our sacks.',
      '43:23': 'Peace be to you, fear not: your God and your father’s God gave you treasure. I had your silver. He brings Simeon out to them.',
      '43:24': 'He gives them water, and they wash their feet; he gives their asses fodder.',
      '43:25': 'They make ready the present for Joseph’s coming at noon, for they hear they will eat bread there.',
      '43:26': 'Joseph comes home; they bring him the present and bow to the ground.',
      '43:27': 'He asks after their welfare: is your father well, the old man you spoke of? Is he yet alive?',
      '43:28': 'Your servant our father is well, he is alive. They bow down again.',
      '43:29': 'He lifts his eyes and sees Benjamin, his mother’s son: is this your youngest? God be gracious to you, my son.',
      '43:30': 'His heart yearns for his brother; he hurries out to his chamber and weeps there.',
      '43:31': 'He washes his face, comes out, restrains himself, and says: set on bread.',
      '43:32': 'They serve him by himself, the brothers by themselves, the Egyptians by themselves; it is an abomination to Egyptians to eat with Hebrews.',
      '43:33': 'The brothers are seated before him by age, eldest to youngest, and look at one another in amazement.',
      '43:34': 'He sends them portions from his table, and Benjamin’s is five times as much; they drink and are merry with him.',
    },

    setup(k) {
      return { camp: paintCamp(k), campMem: {}, arbor: paintArbor(k), arbMem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyName(n), where === 'camp' ? 140 : 40, 3);
      f.haze = 0.09; f.wash = 0.65;
      if (where === 'camp') camp(f, s, A, t, v, n); else arbor(f, s, A, t, v, n);
    },

    post(f, s, A) {
      const t = s.now;
      // coins of sunlight through the vine leaves, shifting in the air
      if (A.where === 'arbor') for (let i = 0; i < 70; i++) { const x = h2(i, 1) * 480 + Math.sin(t * 0.4 + i) * 2, y = 120 + h2(i, 2) * 150; if (vnoise(x / 30 + t * 0.05, y / 30, 683) > 0.55) { f.add(x, y, 0.4, 0.36, 0.2); f.add(x + 1, y, 0.3, 0.28, 0.16); } }
      if (A.where === 'camp') D.haze(f, t, 130, 180, 0xfff0d0, 0.4, 0.06);
    },
  });
})(globalThis.Diorama);
