// Genesis 33. Morning in the valley below the hills: Esau comes over the far ridge with four hundred
// men. Jacob sets his household in ranks, the maids and their children first, then Leah, then Rachel
// and Joseph last, and goes on ahead, bowing to the ground seven times. Esau runs, falls on his neck
// and kisses him, and they weep. Each rank comes near and bows. Esau will not take the gift until
// pressed, then goes home to Seir; Jacob builds booths for his cattle at Succoth. At last he pitches his
// tent before Shechem, buys the field from Hamor's sons for a hundred pieces of silver, and builds an altar.
// Its own: two hosts and the open ground between them, crossed bow by bow; then a city's white plastered
// rampart filling the sky behind a bought field.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 17 ? 'valley' : 'shechem');

  const SKIES = {
    morning: { cols: [0x7aa4d4, 0xaac4dc, 0xe8e2d0, 0xf8ead0, 0xfff4e2], amb: [1.04, 1.0, 0.94] },
    day: { cols: [0x6a9ad0, 0x9abcd8, 0xd8e0d4, 0xeeecd8, 0xf8f4e4], amb: [1.1, 1.06, 0.98] },
    golden: { cols: [0x5a7cb6, 0x9a9cb8, 0xe6c0a0, 0xf6d09c, 0xfce0b4], amb: [1.06, 0.96, 0.84] },
    evening: { cols: [0x404c8e, 0x806c9a, 0xd8887a, 0xf0a46c, 0xfcc484], amb: [0.96, 0.8, 0.7] },
  };
  const skyName = (n) => (n <= 7 ? 'morning' : n <= 16 ? 'day' : n === 17 ? 'golden' : n <= 19 ? 'day' : 'evening');

  // ================================================================ the meeting (33:1-17)
  const RIDGE_Y = 132;
  const ridge = (x) => RIDGE_Y - 22 * Math.exp(-(((x - 500) / 160) ** 2)) + Math.sin(x / 30) * 3;
  function paintValley(k) {
    const far = k.layer(800, 60);
    D.paintRange(far, { ridge: D.ridge(451, 20, 16, 90, 0.4), cols: [0xc8bcb4, 0xb0a4a4, 0x988c94, 0x847884], foot: 0xdcd0c4, grain: 26, seed: 451 });
    const land = k.layer(800, 170);
    D.paintLand(land, { top: 100, line: (x) => ridge(x - 40), seed: 452, swell: 0.8, cols: [0xccc4a0, 0xb8b088, 0xa09c70, 0x88865c, 0x70704c], marks: [['grass', 22, [0xd0cc90, 0x9c9a60, 0x5c5c40]], ['stone', 5, [0xf0e8d4, 0xc0b49c, 0x847864]]] });
    const booth = k.layer(70, 40);
    for (let x = 0; x < 70; x++) { if (x % 16 < 2) for (let y = 8; y < 40; y++) booth.put(x, y, PAL.wood[2]); for (let y = 0; y < 10; y++) if ((x + y * 3) % 5 < 3) booth.put(x, y + Math.round(Math.sin(x / 9) * 2), y < 4 ? 0x8aa05a : 0x5e7a42); }
    return { far, land, booth };
  }
  // where the ranks stand (33:1-2): maids in front, Leah behind, Rachel and Joseph last
  const RANKS = { maids: 300, leah: 220, rachel: 140 };
  const VAL_START = { jacob: 330, esau: 760, bilhah: RANKS.maids, zilpah: RANKS.maids + 26, leah: RANKS.leah, rachel: RANKS.rachel };
  function valleyCast(n, v) {
    const at = {};
    // Jacob goes ahead, bowing seven times (33:3)
    const ja = { person: 'jacob', x: 360, dir: 1, scale: 3, y: 246 };
    if (n === 3) { const bow = Math.min(6, Math.floor(v / 1.4)); Object.assign(ja, { x: 380 + bow * 22, pose: v % 1.4 > 0.7 ? 'kneel' : 'stand', look: 'down' }); }
    if (n === 4) Object.assign(ja, { x: 520, hand: [8, -18], look: 'ahead' });
    if (n >= 5 && n <= 15) Object.assign(ja, { x: 470, dir: n >= 5 && n <= 7 ? -1 : 1, hand: n === 5 ? [8, -14] : n === 10 || n === 11 ? [8, -12] : n === 13 || n === 14 ? [6, -14] : null });
    if (n === 16) Object.assign(ja, { x: 470, dir: 1, hand: [6, -20] });
    if (n === 17) Object.assign(ja, { x: 300, dir: 1, pose: 'work' });
    at.jacob = ja;
    // Esau, running down from his men (33:4) and going home (33:16)
    if (n >= 4 && n <= 16) {
      const es = { person: 'esau', x: n === 4 ? 556 : 540, dir: -1, scale: 3, y: 248 };
      if (n === 4) es.hand = [9, -16];
      if (n === 5) Object.assign(es, { hand: [7, -14], look: 'ahead' });
      if (n === 8 || n === 9) es.hand = n === 9 ? [8, -10] : [6, -16];
      if (n === 11) es.smile = true;
      if (n === 12 || n === 15) es.hand = [8, -14];
      if (n === 16) Object.assign(es, { x: 720, dir: 1, hand: null });
      at.esau = es;
    }
    // the ranks, coming near and bowing in turn (33:6-7)
    const near = (rank) => (n === 6 && rank === 'maids') || (n === 7 && rank !== 'maids') ? 1 : 0;
    const rx = (rank) => RANKS[rank] + (n >= 6 && (rank === 'maids' || n >= 7) ? 120 : 0);
    const bowing = (rank) => near(rank) && v > 3;
    at.bilhah = { person: 'bilhah', x: rx('maids'), dir: 1, scale: 3, y: 236, pose: bowing('maids') ? 'kneel' : 'stand', look: bowing('maids') ? 'down' : 'ahead' };
    at.zilpah = { person: 'zilpah', x: rx('maids') + 26, dir: 1, scale: 3, y: 254, pose: bowing('maids') ? 'kneel' : 'stand', look: bowing('maids') ? 'down' : 'ahead' };
    at.leah = { person: 'leah', x: rx('leah'), dir: 1, scale: 3, y: 240, pose: bowing('leah') ? 'kneel' : 'stand', look: bowing('leah') ? 'down' : 'ahead' };
    at.rachel = { person: 'rachel', x: rx('rachel'), dir: 1, scale: 3, y: 250, pose: bowing('rachel') ? 'kneel' : 'stand', look: bowing('rachel') ? 'down' : 'ahead' };
    if (n === 1) for (const key of ['bilhah', 'zilpah', 'leah', 'rachel']) at[key].x -= 40;
    if (n === 17) { at.rachel.x = 160; at.leah.x = 200; at.bilhah.x = 120; at.zilpah.x = 90; }
    return at;
  }
  function valley(f, s, A, t, v, n) {
    f.camera(s.track('valCam', n <= 2 ? 0 : n === 3 ? 120 : n <= 5 ? 200 : n <= 7 ? 110 : n <= 16 ? 200 : 0, 4));
    D.shine(f, n <= 7 ? 80 : 300, n <= 7 ? 90 : 24, { r: 11, halo: 70 });
    const V = A.val;
    f.layer(V.far, 0.3, { x: -40, y: 70 });
    f.layer(V.land, 1, { x: -40, y: 100 });
    const P = f.at(1);
    // Esau's four hundred along the far ridge, going back over it at the end (33:16)
    const men = s.track('men', n <= 16 ? 1 : 0, n === 16 ? 6 : 2), back = s.track('back', n >= 16 ? 1 : 0, 6);
    if (men > 0.01) for (let i = 0; i < 46; i++) {
      const row = i % 3, x = 372 + Math.floor(i / 3) * 18 + row * 6 + Math.floor(h2(i, 1) * 10), y = Math.round(ridge(x) + 2 + row * 4 + Math.floor(h2(i, 2) * 3) - back * 4);
      D.person(f.at(1, { reveal: men * (1 - back * h2(i, 3)) }), x, y, { who: i % 3 ? 'son2' : 'esau', figure: 'crowd', dir: back > 0.5 ? 1 : -1, hold: i % 4 ? 'staff' : undefined });
    }
    // the children in their ranks with their mothers
    const kids = [['maids', 4], ['leah', 7], ['rachel', 1]];
    const CL = [0xd8a088, 0x9ab0c8, 0xc8b870, 0xa8c890, 0xe0c0a0, 0xb8a0c8, 0xe8a8b8, 0xf0e4c8, 0x88b0a8, 0xd0c098, 0xa0b8d8, 0xc89878];
    kids.forEach(([rank, count], r) => { for (let i = 0; i < count; i++) { const base = RANKS[rank] + (n >= 6 && (rank === 'maids' || n >= 7) ? 120 : 0) - (n === 1 ? 40 : 0); const x = base - 22 - (i % 3) * 14 - (i >> 2) * 6, y = 252 + (i % 2) * 8 + (i >> 2) * 4; if (n !== 17) D.child(P, x, y, { figure: 'crowd', cloth: CL[(i + r * 4) % CL.length], dir: 1, t, seed: i + r * 7 }); } });
    // the embrace (33:4): the two drawn as one, then the tears
    A.weep = s.track('weep', n === 4 ? 1 : 0, 2);
    if (A.weep > 0.01) f.light(538, 200, 80, A.weep * 0.5, 1);
    // booths for the cattle at Succoth (33:17)
    const booths = s.track('booths', n === 17 ? 1 : 0, 3);
    if (booths > 0.01) for (const x of [380, 470]) D.place(f, V.booth, x, 230, { grow: booths });
    D.drawCast(f, s, A.valMem, valleyCast(n, v), VAL_START, { walk: (k) => (k === 'esau' && n === 4 ? { pace: 120, max: 2 } : { pace: 40, max: 4 }), wind: 0.6 });
  }

  // ================================================================ before Shechem (33:18-20)
  const GLACIS = (x) => 92 + Math.sin(x / 90) * 4;
  function paintShechem(k) {
    const L = k.layer(560, 270);
    // the two mountains beyond, Ebal and Gerizim, showing past the city's shoulders
    D.paintRange(L, { ridge: (x) => 80 - 44 * Math.exp(-(((x - 40) / 90) ** 2)) - 36 * Math.exp(-(((x - 540) / 80) ** 2)), cols: [0x9aa88c, 0x7c8c74, 0x64745e, 0x4e5c4c], foot: 0xb8c0a8, grain: 24, seed: 461 });
    // the glacis: a steep plastered rampart, white, with the wall and its towers on top
    for (let x = 0; x < 560; x++) {
      const top = GLACIS(x - 40);
      for (let y = Math.floor(top); y < 200; y++) {
        const wall = y < top + 22, n = vnoise(x / 20, y / 10, 462) * 0.7 + bayer(x, y) * 0.4;
        L.put(x, y, wall ? ((y - top) % 5 === 4 ? 0x9a7a62 : (x + Math.floor((y - top) / 5) * 4) % 10 === 0 ? 0xa08068 : 0xc0a080) : y - top < 24 ? 0x806a58 : [0xf4ecdc, 0xe4d8c4, 0xcabca4][clamp(Math.floor(n + (y - top) / 160), 0, 2)]);
      }
      if ((x - 40) % 70 < 14) for (let y = Math.floor(top) - 10; y < top; y++) L.put(x, y, (x - 40) % 70 < 2 ? 0x8a6a56 : 0xc4a484);
    }
    // the gate, dark in the rampart
    L.rect(270, 140, 34, 60, (x, y) => (x < 274 ? 0x8a6a56 : 0x2a1e20));
    D.paintLand(L, { top: 0, line: 196, seed: 463, cols: [0xc8c098, 0xb4ac80, 0x9c966a, 0x847e58, 0x6c6648], marks: [['grass', 20, [0xc8c88c, 0x949860, 0x5c6040]], ['stone', 4, [0xf0e8d4, 0xc0b49c, 0x847864]]] });
    const tent = D.paintTent(k, { w: 110, h: 54, poles: 3, cols: [0x5a4a48, 0x423634, 0x2c2426], stripe: 0x6a9ab8, open: [0.3, 0.7] });
    return { L, tent };
  }
  const SH_START = { jacob: 120, hamor: 330, son: 350, rachel: 60 };
  function shechemCast(n, v) {
    const at = { jacob: { person: 'jacob', x: 170, dir: 1, scale: 3, y: 246 } };
    const ja = at.jacob;
    if (n === 18) ja.look = 'ahead';
    if (n === 19) { Object.assign(ja, { x: 220, hand: [8, -12] }); at.hamor = { person: 'abimelech', cloth: [0x8a6a9a, 0x6a4e7a, 0x4a3658], old: true, x: 320, dir: -1, scale: 3, y: 244, hand: [7, -12] }; at.son = { person: 'son2', x: 350, dir: -1, scale: 3, y: 236 }; }
    if (n === 20) Object.assign(ja, { x: 330, pose: 'kneel', look: 'up', hand: [6, -20] });
    at.rachel = { person: 'rachel', x: 70, dir: 1, scale: 3, y: 240 };
    return at;
  }
  function shechem(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, n === 20 ? 440 : 400, n === 20 ? 70 : 24, { r: 11, halo: 70 });
    f.layer(A.she.L, 1, { x: -40, y: 0 });
    D.place(f, A.she.tent, 90, 220);
    const P = f.at(1);
    // the silver weighed out (33:19): a balance and a heap of pieces
    if (n === 19) { const S = P.as('silver'); S.line(266, 200, 266, 222, PAL.wood[2], 1); S.line(254, 202, 278, 202, PAL.wood[2], 1); for (const x of [254, 278]) { S.line(x, 202, x, 210, PAL.stone[2], 1); S.ellipse(x, 211, 4, 1, PAL.stone[2]); } for (let i = 0; i < 6; i++) S.glow(252 + (i % 3) * 2, 209 - (i >> 1), [0.9, 0.92, 0.98], 0.9); }
    // the altar, El-elohe-Israel (33:20)
    const altar = s.track('altarShe', n === 20 ? 1 : 0, 2.5);
    if (altar > 0.01) {
      const Q = f.at(1, { reveal: altar }).as('altar');
      for (let i = 0; i < 14; i++) { const row = Math.floor(i / 5), x = 376 + (i % 5) * 9 - row * 0 + (row % 2) * 4, y = 248 - row * 7; Q.ellipse(x, y, 5, 4, (xx, yy) => (yy < y - 1 ? PAL.stone[1] : PAL.stone[2])); }
      D.fire(Q, t, 394, 228, 8, 16, altar); f.light(394, 220, 110, altar * 0.6, 1);
    }
    D.drawCast(f, s, A.sheMem, shechemCast(n, v), SH_START, { walk: () => ({ pace: 40, max: 4 }), wind: 0.5 });
  }

  D.scene({
    id: 'esau',
    textArea: 'top',
    verses: {
      '33:1': 'Morning. Jacob looks up: Esau is coming over the far ridge with four hundred men. He divides the children among Leah, Rachel and the maids.',
      '33:2': 'He sets the maids and their children foremost, Leah and hers behind, Rachel and Joseph last.',
      '33:3': 'He goes on ahead of them, bowing to the ground seven times as he comes near his brother.',
      '33:4': 'Esau runs to meet him, embraces him, falls on his neck and kisses him, and they weep.',
      '33:5': 'Esau looks past him at the women and children: who are these? The children God has graciously given your servant.',
      '33:6': 'The maids come near with their children, and bow down.',
      '33:7': 'Then Leah and her children come near and bow, and last Joseph and Rachel.',
      '33:8': 'What do you mean by all these droves I met? To find favour in the sight of my lord.',
      '33:9': 'Esau waves it away: I have enough, my brother; keep what is yours.',
      '33:10': 'No, I pray you; take my present, for seeing your face is like seeing the face of God, and you have received me.',
      '33:11': 'Take my blessing, for God has dealt graciously with me and I have enough. He urges him, and Esau takes it.',
      '33:12': 'Let us be on our way; I will go before you.',
      '33:13': 'Jacob answers: my lord knows the children are tender, and the flocks and herds are giving suck.',
      '33:14': 'Let my lord go on before; I will lead on slowly, at the pace of the cattle and the children.',
      '33:15': 'Let me leave some of my men with you. What need? Let me only find favour with my lord.',
      '33:16': 'That day Esau goes back over the ridge on his way to Seir, and his men with him.',
      '33:17': 'Golden evening. Jacob journeys to Succoth, builds a house, and makes booths of branches for his cattle.',
      '33:18': 'He comes in peace to the city of Shechem in Canaan, and pitches his tent before its white rampart.',
      '33:19': 'He buys the piece of field where his tent stands from the sons of Hamor, for a hundred pieces of silver, weighed out.',
      '33:20': 'Evening. He builds an altar there and kneels: El-elohe-Israel, God, the God of Israel.',
    },

    setup(k) {
      return { val: paintValley(k), valMem: {}, she: paintShechem(k), sheMem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyName(n), where === 'valley' ? 100 : 120, 3);
      f.haze = 0.09; f.wash = 0.65;
      if (where === 'valley') valley(f, s, A, t, v, n); else shechem(f, s, A, t, v, n);
      A.n = n; A.where = where;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'valley') {
        D.haze(f, t, 110, 150, 0xfff0dc, 0.35, 0.02);
        if (A.n === 16) D.particles(t, 0.2, 3, (i, age, k) => f.puff(f.sx(400 + (i % 12) * 22, 1), 120 - age * 6, 2 + k * 6, 0.4 * (1 - k), 0xe0d4b8));
      } else D.haze(f, t, 180, 210, 0xfff0dc, 0.3, 0.02);
    },
  });
})(globalThis.Diorama);
