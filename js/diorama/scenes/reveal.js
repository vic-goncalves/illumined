// Genesis 45. Joseph can no longer restrain himself: everyone out! Alone with his brothers he weeps so
// loud that the Egyptians outside hear it. I am Joseph; is my father alive? They cannot answer, afraid.
// Come near: I am your brother whom you sold; do not grieve, God sent me before you to preserve life.
// Hurry to my father; you shall dwell in Goshen near me. He falls on Benjamin's neck and weeps, and
// kisses all his brothers. Pharaoh is glad and sends wagons for the little ones; Joseph gives each a
// change of clothes, Benjamin silver and five changes, and his father twenty asses of good things. At
// home they tell Jacob, Joseph is alive and rules Egypt, and his heart goes numb; then he sees the
// wagons and his spirit revives: it is enough; I will go and see him before I die.
// Its own: a door closing. A small painted chamber emptied of everyone but twelve brothers, the
// household listening at the shut door; and a line of Egypt's wagons coming over a hill in Canaan.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 15 ? 'chamber' : n <= 24 ? 'yard' : 'canaan');

  const SKIES = {
    chamber: { cols: [0x6a9cd8, 0x98bce0, 0xdce6e4, 0xf4f0e0, 0xfcfaf0], amb: [1.02, 0.98, 0.92] },
    day: { cols: [0x6a9cd8, 0x98bce0, 0xdce6e4, 0xf4f0e0, 0xfcfaf0], amb: [1.1, 1.06, 0.98] },
    evening: { cols: [0x404c8e, 0x806c9a, 0xd8887a, 0xf0a46c, 0xfcc484], amb: [0.96, 0.8, 0.7] },
  };
  const skyName = (n) => (n <= 15 ? 'chamber' : n <= 24 ? 'day' : 'evening');
  const ELEVEN = ['son', 'jabal', 'jubal', 'cainan', 'son2', 'enos', 'mahalaleel', 'jared', 'shem', 'japheth'];
  const BENJ = { person: 'son2', cloth: [0xe8c070, 0xc89a48, 0x9a7034] };

  // ================================================================ the chamber (45:1-15)
  const FLOOR = 238, DOOR = [40, 96];
  function paintChamber(k) {
    const L = k.layer(480, 270);
    for (let x = 0; x < 480; x++) for (let y = 0; y < FLOOR; y++) {
      let c = y < 14 ? ((x >> 3) % 2 ? 0x2a4a8a : 0xd8b048) : (x + y) % 23 === 0 ? 0xe0d2b8 : 0xeee4d0;
      // a painted dado: lotus and papyrus along the lower wall
      if (y > 170 && y < 200) c = Math.abs(Math.sin(x / 8)) < 0.3 && y > 200 - Math.abs(Math.sin(x / 16)) * 30 ? 0x5a8a5a : y === 171 || y === 199 ? 0x3a6aa0 : 0xd8c8a8;
      if (x >= DOOR[0] && x <= DOOR[1] && y > 100) continue; // the doorway, its leaf shut later
      L.put(x, y, c);
    }
    D.paintLand(L, { top: 0, line: FLOOR, seed: 721, cols: [0xd8c8a8, 0xccb894, 0xbca480, 0xa88e6c] });
    return L;
  }
  function chamber(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    f.layer(A.ch, 1);
    const P = f.at(1);
    // the court beyond the door: the Egyptians who go out, and listen (45:1-2)
    P.rect(DOOR[0], 100, DOOR[1] - DOOR[0], FLOOR - 100, 0xf8eedc);
    if (n >= 1 && n <= 2) for (let i = 0; i < 3; i++) D.person(D.scaled(P, DOOR[0] + 12 + i * 16, FLOOR - 4, 2), DOOR[0] + 12 + i * 16, FLOOR - 4, { who: i % 2 ? 'egyptwoman' : 'egyptian', figure: 'crowd', dir: -1, look: n === 2 ? 'ahead' : 'down', hand: n === 2 && i === 1 ? [2, -20] : null });
    // the door leaf swinging shut behind them (45:1)
    const shut = s.track('shut', n >= 1 ? (n === 1 ? clamp((s.vt - 2) / 3, 0, 1) : 1) : 0, 0.01);
    const w = Math.round((DOOR[1] - DOOR[0]) * shut);
    if (w > 0) P.rect(DOOR[0], 100, w, FLOOR - 100, (x, y) => (x === DOOR[0] + w - 1 ? 0x4a3020 : (x + y) % 9 === 0 ? 0x6a4a34 : 0x8a6244));
    // Joseph and the brothers
    const at = {};
    const near = n >= 4;
    const jx = n === 14 ? 300 : n === 15 ? 260 : 360;
    const JH = { 2: [2, -22], 3: [7, -18], 4: [9, -14], 5: [8, -10], 6: [7, -16], 7: [5, -24], 8: [3, -24], 9: [-6, -16], 10: [10, -8], 11: [2, -15], 12: [9, -18], 13: [-6, -14], 14: [8, -16], 15: [7, -14] };
    at.joseph = { person: 'joseph', x: jx + (n === 9 || n === 13 ? -10 : 0), dir: n === 9 || n === 13 ? -1 : -1, scale: 4, y: FLOOR + 14, hand: JH[n] || null, look: n === 2 || n === 7 || n === 8 ? 'up' : n === 11 ? 'down' : 'ahead' };
    ELEVEN.forEach((who, i) => {
      const x = (near ? 150 : 110) + i * 16 + (i % 2) * 4 + (n === 15 && i < 3 ? 60 : 0), y = FLOOR + 6 + (i % 3) * 6;
      at[`b${i}`] = { person: who, x, dir: 1, scale: 3, y, look: n === 3 ? 'ahead' : n === 4 || (n >= 6 && n % 2 === i % 2) ? 'up' : 'down', pose: n === 3 ? 'stand' : 'stand', hand: n === 3 && i % 3 === 0 ? [2, -20] : n === 15 && i % 2 ? [7, -14] : null };
      if (n === 3) at[`b${i}`].x -= 20; // they draw back in fear
    });
    at.benjamin = Object.assign({ x: n === 14 ? 286 : near ? 330 : 300, dir: 1, scale: 3, y: FLOOR + 12, look: n === 14 ? 'ahead' : n === 3 ? 'ahead' : 'down', hand: n === 14 ? [8, -18] : null }, BENJ);
    // the years told on the wall (45:6, 11): two gone, five to come
    if (n === 6 || n === 11) for (let i = 0; i < 7; i++) P.glow(170 + i * 22, 60, i < 2 && n === 6 ? [0.6, 0.5, 0.45] : [1, 0.86, 0.5], 1);
    // Goshen, green, painted in light as he names it (45:10)
    if (n === 10) { const G = f.at(1, { shadow: false }).as('vision'); for (let x = 140; x < 340; x++) for (let y = 80; y < 92; y++) if ((x + y) % 3 === 0) G.glow(x, y + Math.round(Math.sin(x / 20) * 3), [0.6, 0.9, 0.5], 1); }
    D.drawCast(f, s, A.chMem, at, Object.assign({ joseph: 360, benjamin: 300 }, ...ELEVEN.map((_, i) => ({ [`b${i}`]: 110 + i * 16 }))), { walk: () => ({ pace: 40, max: 3 }), wind: 0 });
    // the warmth of it (45:14-15)
    A.warm = s.track('warm', n >= 14 ? 1 : n >= 4 ? 0.4 : 0, 2.5);
    if (A.warm > 0.01) f.light(300, 180, 160, A.warm * 0.5, 1);
    A.where = 'chamber';
  }

  // ================================================================ Pharaoh's yard: the wagons (45:16-24)
  function paintYard(k) {
    const L = k.layer(560, 270);
    for (let x = 0; x < 560; x++) for (let y = 60; y < 200; y++) L.put(x, y, y < 64 ? 0xfffaee : (x + y) % 19 === 0 ? 0xe0d4bc : 0xf4ecdc);
    for (let i = 0; i < 6; i++) { const cx = 60 + i * 90; for (let y = 64; y < 200; y++) { for (let d = -6; d <= 6; d++) L.put(cx + d, y, y < 74 ? (d < 0 ? 0x3a8a5a : 0x5aaa6a) : (y - 74) % 24 < 2 ? 0xc84a3a : d < -2 ? 0xc8c0b0 : 0xf0e8dc); } }
    D.paintLand(L, { top: 0, line: 200, seed: 731, cols: [0xd8c8a0, 0xc8b488, 0xb8a070, 0xa48c60], marks: [['stone', 6, [0xf0e8d4, 0xc0b49c, 0x847864]]] });
    return L;
  }
  // a two-wheeled ox wagon, loaded
  function wagon(P, x, y, t, load) {
    const W = D.scaled(P.as('wagons'), x, y, 2);
    D.creature(D.scaled(P, x + 30, y, 2), 'ox', x + 30, y, { dir: 1, frame: t * 3 });
    for (let dx = -10; dx <= 6; dx++) for (let dy = -10; dy <= -6; dy++) W.put(x + dx, y + dy, dy === -10 ? 0xc49a6a : 0x8a6440);
    W.line(x + 6, y - 7, x + 13, y - 6, 0x6a4a30, 1);
    for (let a = 0; a < 16; a++) W.put(x - 2 + Math.round(Math.cos(a / 16 * 6.28) * 4), y - 4 + Math.round(Math.sin(a / 16 * 6.28) * 4), 0x5a3a24);
    W.put(x - 2, y - 4, 0x5a3a24); W.line(x - 6, y - 4, x + 2, y - 4, 0x5a3a24, 1); W.line(x - 2, y - 8, x - 2, y, 0x5a3a24, 1);
    if (load) for (let dx = -9; dx <= 5; dx += 3) for (let dy = -14; dy <= -11; dy++) W.put(x + dx, y + dy, (dx + dy) % 2 ? 0xd8c088 : 0xb85a3a);
  }
  function yard(f, s, A, t, v, n) {
    f.camera(s.track('yardCam', n >= 24 ? 80 : 0, 4));
    D.shine(f, 380, 24, { r: 11, halo: 70 });
    f.layer(A.yd, 1, { x: -40, y: 0 });
    const P = f.at(1);
    const wagons = s.track('wagonsIn', n >= 19 ? 1 : 0, 2);
    if (wagons > 0.01) for (let i = 0; i < 3; i++) wagon(f.at(1, { reveal: wagons }), 80 + i * 110 + (n === 24 ? Math.round(clamp(v / 8, 0, 1) * 160) : 0), 236 + (i % 2) * 6, t, n >= 21);
    // the asses laden with the good things of Egypt for Jacob (45:23)
    if (n >= 23) for (let i = 0; i < 5; i++) { const x = 380 + i * 22 + (n === 24 ? Math.round(clamp(v / 8, 0, 1) * 160) : 0); D.creature(D.scaled(P, x, 258, 2), 'donkey', x, 258, { dir: 1, frame: n === 24 ? t * 4 + i : 0 }); }
    // the changes of raiment, and Benjamin's silver (45:22)
    if (n === 22) { const G = P.as('gifts'); for (let i = 0; i < 5; i++) G.rect(250 + i * 12, 226, 10, 6, (x, y) => ((x + y) % 3 ? 0xf4f0e4 : 0xd8c8a8)); for (let i = 0; i < 9; i++) G.glow(254 + (i % 3) * 3, 220 - (i / 3 | 0) * 2, [0.92, 0.94, 1], 1); }
    const at = {
      pharaoh: { person: 'pharaoh', x: 440, dir: -1, scale: 3, y: 222, hand: n === 17 ? [8, -16] : n === 18 ? [6, -22] : n === 19 ? [9, -10] : n === 20 ? [7, -18] : null, smile: n === 16 || n === 20 },
      joseph: { person: 'joseph', x: 390, dir: -1, scale: 3, y: 226, look: n === 18 || n === 20 ? 'down' : 'ahead', hand: n === 21 || n === 22 || n === 24 ? [8, -14] : null },
    };
    if (n < 16 || n > 20) delete at.pharaoh;
    D.drawCast(f, s, A.ydMem, at, { pharaoh: 440, joseph: 400 }, { wind: 0.3 });
    A.where = 'yard';
  }

  // ================================================================ home in Canaan (45:25-28)
  function paintHome(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 120 + Math.sin(x / 50) * 8 + Math.max(0, x - 300) * 0.12, cols: [0xd0bca0, 0xb8a088, 0xa08874, 0x8a7462], foot: 0xe0ccb0, grain: 26, seed: 741 });
    D.paintLand(L, { top: 0, line: (x) => 150 + Math.max(0, 340 - x) * 0.1, seed: 742, cols: [0xe0c8a0, 0xd0b488, 0xbc9c70, 0xa4845c, 0x8a6c4a], marks: [['stone', 6, [0xf0e4cc, 0xc0aa8c, 0x806c58]], ['grass', 6, [0xd0c088, 0xa09058, 0x6c6040]]] });
    return L;
  }
  function home(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 420, 120, { r: 12, halo: 90 });
    f.layer(A.home, 1, { x: -40, y: 0 });
    D.place(f, A.tent, 110, 214);
    const P = f.at(1);
    // the wagons coming over the hill (45:27)
    const come = s.track('come', n >= 27 ? 1 : n >= 25 ? 0.3 : 0, 5);
    for (let i = 0; i < 3; i++) { const x = Math.round(560 - come * 200 + i * 70), y = 196 + i * 4; if (x < 560) wagon(P, x, y, t, true); }
    const at = {
      jacob: { person: 'jacob', old: true, x: 160, dir: 1, scale: 3, y: 240, pose: n === 26 ? 'sit' : 'stand', look: n === 26 ? 'down' : n === 27 ? 'ahead' : 'ahead', hand: n === 28 ? [5, -22] : n === 27 ? [8, -14] : null, smile: n === 28 },
    };
    ['son', 'jabal', 'jubal', 'cainan'].forEach((who, i) => { at[`b${i}`] = { person: who, x: 230 + i * 26, dir: -1, scale: 3, y: 236 + (i % 2) * 10, hand: (n === 25 || n === 26) && i === 1 ? [8, -16] : n === 27 && i === 0 ? [9, -12] : null, smile: n === 28 }; });
    at.benjamin = Object.assign({ x: 210, dir: -1, scale: 3, y: 248, smile: n === 28 }, BENJ);
    D.drawCast(f, s, A.homeMem, at, Object.fromEntries(Object.keys(at).map((k) => [k, at[k].x])), { wind: 0.6 });
    A.revive = s.track('revive', n === 28 ? 1 : 0, 2.5);
    if (A.revive > 0.01) f.light(160, 200, 100, A.revive * 0.5, 1);
    A.where = 'home';
  }

  D.scene({
    id: 'reveal',
    textArea: 'top',
    verses: {
      '45:1': 'Joseph can no longer restrain himself before all who stand by: everyone out! The door shuts; no one is with him but his brothers.',
      '45:2': 'He weeps aloud; the Egyptians outside hear it, and the house of Pharaoh hears.',
      '45:3': 'I am Joseph. Is my father yet alive? His brothers cannot answer him; they draw back, troubled at his presence.',
      '45:4': 'Come near to me, I pray you. They come near. I am Joseph your brother, whom you sold into Egypt.',
      '45:5': 'Now do not grieve or be angry with yourselves that you sold me here; God sent me before you to preserve life.',
      '45:6': 'Two years the famine has been in the land, and five more years there will be neither ploughing nor harvest.',
      '45:7': 'God sent me before you to preserve you a remnant on earth, and to save your lives by a great deliverance.',
      '45:8': 'So it was not you who sent me here, but God; he has made me a father to Pharaoh and ruler over all Egypt.',
      '45:9': 'Hurry up to my father and tell him: God has made me lord of all Egypt; come down to me, do not tarry.',
      '45:10': 'You shall dwell in the land of Goshen and be near me, you and your children and your children’s children, your flocks and herds.',
      '45:11': 'There I will nourish you, for five years of famine are still to come, lest you come to poverty.',
      '45:12': 'Your eyes see, and my brother Benjamin’s eyes, that it is my mouth that speaks to you.',
      '45:13': 'Tell my father of all my glory in Egypt and all you have seen; hurry, and bring him down here.',
      '45:14': 'He falls on his brother Benjamin’s neck and weeps, and Benjamin weeps on his neck.',
      '45:15': 'He kisses all his brothers and weeps over them; and after that his brothers talk with him.',
      '45:16': 'Pharaoh’s court. The news is heard in Pharaoh’s house: Joseph’s brothers have come; it pleases Pharaoh and his servants.',
      '45:17': 'Pharaoh says to Joseph: tell your brothers, load your beasts and go to Canaan;',
      '45:18': 'bring your father and your households to me, and I will give you the good of the land of Egypt.',
      '45:19': 'Take wagons from Egypt for your little ones and your wives, and bring your father, and come.',
      '45:20': 'Do not regret your goods, for the good of all Egypt is yours.',
      '45:21': 'The sons of Israel do so; Joseph gives them wagons, as Pharaoh commanded, and provision for the way.',
      '45:22': 'To each he gives a change of clothes; to Benjamin three hundred pieces of silver and five changes.',
      '45:23': 'To his father he sends ten asses laden with the good things of Egypt, and ten she asses with grain, bread and food.',
      '45:24': 'He sends his brothers away: see that you do not quarrel on the way. The wagons roll out.',
      '45:25': 'Evening in Canaan. They come up out of Egypt to Jacob their father.',
      '45:26': 'Joseph is still alive, and he is governor over all Egypt! Jacob’s heart goes numb; he does not believe them.',
      '45:27': 'They tell him all Joseph’s words; and when he sees the wagons Joseph sent coming over the hill, his spirit revives.',
      '45:28': 'Israel says: it is enough; Joseph my son is yet alive. I will go and see him before I die.',
    },

    setup(k) {
      const tent = D.paintTent(k, { w: 130, h: 64, poles: 3, cols: [0x5a4a48, 0x423634, 0x2c2426], stripe: 0x8a6a9a, open: [0.3, 0.7] });
      return { ch: paintChamber(k), chMem: {}, yd: paintYard(k), ydMem: {}, home: paintHome(k), homeMem: {}, tent };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyName(n), where === 'chamber' ? 20 : where === 'yard' ? 60 : 140, 3);
      f.haze = 0.09; f.wash = 0.65;
      if (where === 'chamber') chamber(f, s, A, t, v, n); else if (where === 'yard') yard(f, s, A, t, v, n); else home(f, s, A, t, v, n);
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'home') D.haze(f, t, 120, 170, 0xffe0c0, 0.4, 0.03);
    },
  });
})(globalThis.Diorama);
