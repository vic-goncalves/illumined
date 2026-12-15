// Genesis 42. Famine in Canaan: Jacob sends his ten sons down to Egypt to buy grain, but keeps Benjamin.
// In the granary court Joseph sits high above the buyers; his brothers bow down to him with their faces
// to the earth, and the dream of the sheaves is fulfilled. He knows them; they do not know him. He
// speaks roughly through an interpreter: you are spies. Three days in ward; then he keeps Simeon bound
// and sends the rest home with grain, and they say in their own tongue, we are guilty concerning our
// brother. He turns away and weeps. At the lodging place one opens his sack and finds his silver; at
// home every man's silver is in his sack, and Jacob says: Joseph is not, Simeon is not, and you would
// take Benjamin.
// Its own: the height of a seat. We sit beside Joseph, large in the foreground, and look down on ten
// men lying on their faces below him; then a dry tent in Canaan, and a lamp over an opened sack.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 4 || n >= 29 ? 'canaan' : n <= 24 ? 'court' : 'inn');

  const SKIES = {
    drought: { cols: [0x9ab0c4, 0xc4c8c0, 0xe8dcbc, 0xf4e2b4, 0xfae8c0], amb: [1.12, 1.04, 0.9] },
    court: { cols: [0x6a9cd8, 0x98bce0, 0xdce6e4, 0xf4f0e0, 0xfcfaf0], amb: [1.1, 1.06, 0.98] },
    ward: { cols: [0x1a1e3a, 0x262a4a, 0x343652, 0x403e58, 0x4a465e], amb: [0.52, 0.5, 0.62] },
    night: { cols: [0x070a1e, 0x0e1434, 0x182048, 0x222c56, 0x2c3660], amb: [0.46, 0.46, 0.62] },
    evening: { cols: [0x404c8e, 0x806c9a, 0xd8887a, 0xf0a46c, 0xfcc484], amb: [0.96, 0.8, 0.7] },
  };
  const skyName = (n) => (n <= 4 ? 'drought' : n <= 16 ? 'court' : n === 17 ? 'ward' : n <= 24 ? 'court' : n <= 28 ? 'night' : 'evening');
  const TEN = ['son', 'jabal', 'jubal', 'cainan', 'son2', 'enos', 'mahalaleel', 'jared', 'shem', 'japheth'];

  // ================================================================ Canaan in the famine (42:1-4, 29-38)
  function paintCanaan(k) {
    const far = k.layer(560, 60);
    D.paintRange(far, { ridge: D.ridge(641, 22, 16, 80, 0.4), cols: [0xd0bca0, 0xb8a088, 0xa08874, 0x8a7462], foot: 0xe0ccb0, grain: 26, seed: 641 });
    const land = k.layer(560, 130);
    D.paintLand(land, { top: 140, line: 150, seed: 642, cols: [0xe0c8a0, 0xd0b488, 0xbc9c70, 0xa4845c, 0x8a6c4a], marks: [['crack', 10, [0xe8d4b0, 0xb89a78, 0x7c6450]], ['stone', 6, [0xf0e4cc, 0xc0aa8c, 0x806c58]]] });
    const tent = D.paintTent(k, { w: 130, h: 64, poles: 3, cols: [0x5a4a48, 0x423634, 0x2c2426], stripe: 0x8a6a9a, open: [0.3, 0.7] });
    return { far, land, tent };
  }
  function canaan(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, n >= 29 ? 440 : 360, n >= 29 ? 120 : 24, { r: n >= 29 ? 11 : 14, halo: 90 });
    const C = A.can;
    f.layer(C.far, 0.3, { x: -40, y: 100 });
    f.layer(C.land, 1, { x: -40, y: 140 });
    D.place(f, C.tent, 100, 214);
    const P = f.at(1);
    // the brothers' asses, laden with sacks on the way home (42:29-35)
    const home = n >= 29;
    if (n === 3 || home) for (let i = 0; i < 4; i++) D.creature(D.scaled(P, 300 + i * 40, 216 + (i % 2) * 8, 2), 'donkey', 300 + i * 40, 216 + (i % 2) * 8, { dir: n === 3 ? 1 : -1, frame: n === 3 ? t * 4 + i : 0, pose: home ? 'graze' : undefined });
    if (home) for (let i = 0; i < 4; i++) { const x = 300 + i * 40, y = 216 + (i % 2) * 8, S = D.scaled(P.as('sacks'), x, y, 2); for (let dy = -10; dy <= -6; dy++) for (let dx = -3; dx <= 3; dx++) S.put(x + dx, y + dy, (dx + dy) % 3 ? 0xc8b088 : 0xa8906c); }
    // every man's silver in his sack (42:35)
    if (n >= 35) { const G = P.as('silver'); for (let i = 0; i < 9; i++) G.glow(250 + i * 18, 254 + (i % 2) * 4, [0.92, 0.94, 1], 1); }
    const at = { jacob: { person: 'jacob', old: true, x: 160, dir: 1, scale: 3, y: 238, pose: n >= 36 ? 'sit' : 'stand', hand: n === 1 || n === 2 ? [8, -14] : n === 36 ? [3, -20] : n === 38 ? [8, -10] : null, look: n === 36 || n === 38 ? 'down' : 'ahead' } };
    if (n <= 4 || n >= 29) at.benjamin = { person: 'son2', x: 120, dir: 1, scale: 3, y: 230, cloth: [0xe8c070, 0xc89a48, 0x9a7034] };
    const sons = n <= 2 || n >= 29 ? TEN.slice(0, n >= 29 ? 9 : 10) : n === 3 ? TEN : [];
    sons.forEach((who, i) => { at[`s${i}`] = { person: who, x: (n === 3 ? 200 : 230) + i * 22 + (i % 2) * 6, dir: n === 3 ? 1 : -1, scale: 3, y: 238 + (i % 3) * 8, look: n === 1 ? 'down' : n === 35 ? 'down' : 'ahead', hand: (n >= 29 && n <= 34 && i === 0) || (n === 37 && i === 0) ? [8, -14] : null, hold: n === 3 ? 'staff' : undefined }; });
    if (n === 37) at.s0.pose = 'kneel';
    D.drawCast(f, s, A.canMem, at, Object.fromEntries(Object.keys(at).map((k) => [k, at[k].x])), { walk: () => ({ pace: 40, max: 4 }), wind: 0.7 });
    A.where = 'canaan';
  }

  // ================================================================ the granary court (42:5-24)
  const SEAT = [400, 186], FLOOR = 250;
  function paintCourt(k) {
    const L = k.layer(480, 270);
    // the court: white walls with granary domes over them, the crowd of buyers' sacks along the wall
    for (let x = 0; x < 480; x++) for (let y = 70; y < FLOOR; y++) L.put(x, y, y < 74 ? 0xfffaee : (x + y) % 19 === 0 ? 0xe0d4bc : y > FLOOR - 40 ? 0xe8dcc4 : 0xf4ecdc);
    for (let i = 0; i < 7; i++) { const cx = 40 + i * 66; for (let dy = 0; dy < 34; dy++) { const w = 22 * Math.sqrt(1 - (dy / 34) ** 2); for (let dx = -w; dx <= w; dx++) L.put(cx + Math.round(dx), 72 - dy, dx > w * 0.4 ? 0xd8cab0 : 0xfaf4e8); } }
    D.paintLand(L, { top: 0, line: FLOOR, seed: 651, cols: [0xd8c8a8, 0xccb894, 0xbca480, 0xa88e6c], marks: [['stone', 6, [0xf0e4cc, 0xc0aa8c, 0x806c58]]] });
    // the governor's dais: a high block of white stone with a painted front
    for (let y = SEAT[1]; y < FLOOR + 10; y++) for (let x = SEAT[0] - 40; x < 480; x++) L.put(x, y, y === SEAT[1] ? 0xfff4e0 : y < SEAT[1] + 4 ? 0xe8d8bc : (Math.floor(x / 10) + Math.floor(y / 10)) % 5 === 0 ? 0x3a6aa0 : x < SEAT[0] - 36 ? 0xb8a488 : 0xd8c8a8);
    for (let i = 0; i < 30; i++) { const x = 20 + h2(i, 1) * 300, y = FLOOR - 4 - h2(i, 2) * 6; L.ellipse(x, y, 5, 4, (i % 2) ? 0xc8b088 : 0xb09874); }
    return L;
  }
  function court(f, s, A, t, v, n, night) {
    f.camera(0);
    if (n === 17) { D.overcast(f); D.moon(f, 120, 30, 0.6, 7); } else D.shine(f, 380, 22, { r: 11, halo: 70 });
    D.drawStars(f, t, A.stars, night);
    f.layer(A.court, 1);
    const P = f.at(1);
    // the ten, bowing with their faces to the ground (42:6), standing to answer, kept three days (42:17)
    const bowed = n === 6 || n === 7 || n === 10 || n === 13;
    const at = {};
    TEN.forEach((who, i) => {
      if (n >= 19 && n <= 24 && i === 1) return; // Simeon kept back (42:24)
      const x = 50 + i * 26 + Math.round((h2(i, 3) - 0.5) * 18), y = FLOOR - 14 + Math.round(h2(i, 4) * 22);
      at[`b${i}`] = { person: who, x: x + (n === 17 ? 0 : 0), dir: 1, scale: 2, y, pose: bowed || n === 17 ? (n === 17 ? 'sit' : 'kneel') : 'stand', look: bowed || n === 20 ? 'down' : n === 21 || n === 22 ? 'ahead' : 'up', hand: (n === 10 || n === 11 || n === 13) && i === 3 ? [8, -14] : n === 22 && i === 0 ? [7, -16] : n === 21 && i === 2 ? [6, -18] : null };
      if (n === 21 || n === 22) at[`b${i}`].dir = i % 2 ? -1 : 1;
    });
    // Simeon bound before their eyes (42:24)
    if (n === 24) at.simeon = { person: 'jabal', x: SEAT[0] - 70, dir: -1, scale: 3, y: FLOOR + 6, look: 'down' };
    // the interpreter at the dais foot (42:23)
    at.interp = { person: 'egyptian', x: SEAT[0] - 56, dir: -1, scale: 3, y: FLOOR + 4, hand: n === 9 || n === 12 || n === 14 || n === 15 ? [8, -14] : null };
    if (n === 17) for (const k of ['interp']) delete at[k];
    if (n === 17) at.guard = { person: 'egyptian', cloth: [0xf0e8d4, 0xb84a3a, 0x7a2e26], x: 330, dir: -1, scale: 3, y: FLOOR + 4, hold: 'staff' };
    D.drawCast(f, s, A.courtMem, at, Object.fromEntries(Object.keys(at).map((k) => [k, at[k].x])), { walk: () => ({ pace: 40, max: 3 }), wind: 0.3 });
    // Joseph on his seat, large beside us: he turns away to weep (42:24)
    if (n !== 17) {
      const turned = n === 24 && v < 5;
      D.person(D.scaled(f.at(1), SEAT[0] + 30, SEAT[1] + 4, 4), SEAT[0] + 30, SEAT[1] + 4, { who: 'joseph', dir: turned ? 1 : -1, pose: 'sit', look: n === 9 ? 'down' : turned ? 'down' : 'ahead', hand: turned ? [2, -22] : n === 15 ? [5, -22] : n === 7 || n === 9 || n === 12 || n === 14 || n === 15 || n === 18 || n === 19 || n === 20 ? [8, -14] : n === 25 ? [8, -12] : null, blink: (t % 4.6) < 0.12 });
    }
    // the dream remembered (42:9): sheaves of light over the bowed men
    A.sheaves = s.track('sheaves', n === 9 ? 1 : 0, 2);
    if (A.sheaves > 0.01) { const G = f.at(1, { reveal: A.sheaves, shadow: false }).as('vision'); for (let i = 0; i < 11; i++) for (let j = 0; j < 10; j++) G.glow(70 + i * 24 + (j > 6 ? (i % 2 ? 1 : -1) : 0), 140 - j, [1, 0.9, 0.6], 1); }
    if (n === 17) f.light(200, FLOOR - 10, 60, 0.4, 1);
    A.where = 'court';
  }

  // ================================================================ the lodging place (42:25-28)
  function paintInn(k) {
    const L = k.layer(480, 270);
    D.paintRange(L, { ridge: (x) => 150 + Math.sin(x / 60) * 8, cols: [0x4a4a68, 0x3c3c58, 0x30304a, 0x26263c], foot: 0x30304a, grain: 30, seed: 661 });
    D.paintLand(L, { top: 0, line: 190, seed: 662, cols: [0x6a5a5a, 0x5a4c4c, 0x4c4040, 0x3e3434], marks: [['stone', 8, [0x8a7c78, 0x5a4e4c, 0x3a3030]]] });
    // a low wall and a doorway of the caravan lodging
    for (let x = 300; x < 480; x++) for (let y = 130; y < 200; y++) L.put(x, y, y < 133 ? 0x8a7a70 : (x + y) % 11 === 0 ? 0x4a3e3a : 0x5e4e46);
    L.rect(360, 150, 22, 50, 0x1a1418);
    return L;
  }
  function inn(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f); D.moon(f, 120, 40, 0.9, 7);
    D.drawStars(f, t, A.stars, 1);
    f.layer(A.inn, 1);
    const P = f.at(1);
    // the sacks filled and laid on the asses (42:25-26)
    for (let i = 0; i < 3; i++) { const x = 120 + i * 56, y = 222 + (i % 2) * 8; D.creature(D.scaled(P, x, y, 2), 'donkey', x, y, { dir: n === 26 ? -1 : 1, pose: n >= 27 ? 'graze' : undefined, frame: n === 26 ? t * 4 + i : 0 }); }
    // the lamp, and the silver at the mouth of the opened sack (42:27-28)
    D.fire(P.as('lamp'), t, 250, 240, 1, 7, 1); P.ellipse(248, 242, 5, 2, PAL.terra[2]); f.light(250, 232, 90, 0.7, 1);
    if (n >= 27) { const S = D.scaled(P.as('sack'), 280, 250, 2); for (let dy = -10; dy <= 0; dy++) for (let dx = -5; dx <= 5; dx++) if (Math.abs(dx) < 6 - (dy < -8 ? 2 : 0)) S.put(280 + dx, 250 + dy, (dx + dy) % 4 ? 0xc8b088 : 0xa8906c); const G = P.as('silver'); for (let i = 0; i < 6; i++) G.glow(274 + i * 2, 228 + (i % 2), [0.92, 0.94, 1], 1); }
    const at = {};
    ['son', 'jubal', 'cainan', 'son2'].forEach((who, i) => { at[`b${i}`] = { person: who, x: n === 25 || n === 26 ? 330 + i * 26 : [300, 200, 330, 360][i], dir: n === 25 || n === 26 ? -1 : -1, scale: 3, y: 246 + (i % 2) * 8, pose: n >= 27 && i === 0 ? 'kneel' : 'stand', hand: n === 27 && i === 0 ? [8, -10] : n === 28 && i === 0 ? [6, -20] : null, look: n === 28 ? 'down' : 'ahead' }; });
    if (n >= 27) at.b1.dir = 1;
    D.drawCast(f, s, A.innMem, at, { b0: 330, b1: 356, b2: 382, b3: 408 }, { walk: () => ({ pace: 40, max: 3 }), wind: 0.3 });
    A.where = 'inn';
  }

  D.scene({
    id: 'brothers',
    textArea: 'top',
    verses: {
      '42:1': 'Famine in Canaan; the ground is cracked. Jacob sees his sons looking at one another: why do you stand there?',
      '42:2': 'I have heard there is grain in Egypt; go down and buy for us, that we may live.',
      '42:3': 'Joseph’s ten brothers go down to Egypt with their asses to buy grain.',
      '42:4': 'Jacob keeps Benjamin, Joseph’s brother, at his side, lest harm come to him.',
      '42:5': 'The granary court in Egypt, crowded with buyers; the sons of Israel come among them.',
      '42:6': 'Joseph is governor, and sells to all; his brothers come and bow down before him with their faces to the earth.',
      '42:7': 'He sees them and knows them, but makes himself strange and speaks roughly: where do you come from? From Canaan, to buy food.',
      '42:8': 'Joseph knows his brothers, but they do not know him.',
      '42:9': 'He remembers his dreams of them, sheaves bowing: you are spies, come to see the land’s nakedness.',
      '42:10': 'No, my lord; your servants have come to buy food.',
      '42:11': 'We are all one man’s sons; we are honest men, not spies.',
      '42:12': 'No: you have come to see the nakedness of the land.',
      '42:13': 'Your servants are twelve brothers, sons of one man in Canaan; the youngest is with our father, and one is not.',
      '42:14': 'It is as I said: you are spies.',
      '42:15': 'By the life of Pharaoh, you shall not leave unless your youngest brother comes here.',
      '42:16': 'Send one to fetch him; the rest stay bound, and your words will be tested.',
      '42:17': 'He puts them all in ward three days; they sit in the dark court under guard.',
      '42:18': 'The third day Joseph says: do this and live, for I fear God.',
      '42:19': 'If you are honest, let one of you stay bound here; the rest carry grain home to your hungry houses.',
      '42:20': 'Bring your youngest brother to me, and you shall not die. They agree.',
      '42:21': 'They say to one another: we are guilty about our brother; we saw his anguish when he begged us, and would not hear.',
      '42:22': 'Reuben: did I not tell you, do not sin against the boy? Now his blood is required.',
      '42:23': 'They do not know Joseph understands them, for he speaks through an interpreter.',
      '42:24': 'He turns away from them and weeps; then turns back, takes Simeon, and binds him before their eyes.',
      '42:25': 'Night at a lodging place on the road. Joseph had their sacks filled with grain, and every man’s silver put back in his sack.',
      '42:26': 'They load their asses with the grain and go.',
      '42:27': 'At the lodging one opens his sack to feed his ass, and sees his silver in its mouth.',
      '42:28': 'My silver is given back! Their hearts fail them: what is this God has done to us?',
      '42:29': 'Evening in Canaan. They come home to Jacob and tell him all that happened.',
      '42:30': 'The man, the lord of the land, spoke roughly to us and took us for spies.',
      '42:31': 'We said: we are honest men, not spies.',
      '42:32': 'We are twelve brothers, sons of our father; one is not, and the youngest is with our father.',
      '42:33': 'The man said: leave one of your brothers with me, take grain for your houses, and go,',
      '42:34': 'and bring your youngest brother to me; then I will know you are honest and give you back your brother.',
      '42:35': 'As they empty their sacks, every man’s bundle of silver is in his sack; they are afraid.',
      '42:36': 'Jacob sinks down: you have bereaved me. Joseph is not, Simeon is not, and you will take Benjamin.',
      '42:37': 'Reuben kneels: kill my two sons if I do not bring him back. Put him in my hands.',
      '42:38': 'My son shall not go down with you; his brother is dead and he alone is left. You would bring my grey hairs down to the grave in sorrow.',
    },

    setup(k) {
      return { can: paintCanaan(k), canMem: {}, court: paintCourt(k), courtMem: {}, inn: paintInn(k), innMem: {}, stars: D.makeStars(200, 480, 140) };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      const { night } = D.daylight(f, s, SKIES, skyName(n), where === 'court' ? 70 : where === 'inn' ? 150 : 140, 3);
      f.haze = 0.09; f.wash = 0.65;
      if (where === 'canaan') canaan(f, s, A, t, v, n); else if (where === 'court') court(f, s, A, t, v, n, night); else inn(f, s, A, t, v, n);
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'canaan') D.haze(f, t, 130, 180, 0xfff0d0, 0.45, 0.06);
    },
  });
})(globalThis.Diorama);
