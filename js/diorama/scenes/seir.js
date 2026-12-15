// Genesis 36. The generations of Esau, who is Edom. His wives and sons by the tents in Canaan; then,
// their herds too many for one land, Esau takes all he has away from Jacob to Mount Seir. There the
// red mountain itself keeps the record: a fire kindles on its ledges for each son and chief as he is
// named; the cave-doors of the Horites who were there before glow in the cliff; Anah finds the hot
// springs in the wilderness as he feeds his father's asses. Then the kings of Edom, one after another,
// each standing in turn on the rock before his city, and last the chiefs by their places, all alight.
// Its own: a red mountain that fills the frame and keeps count, fire by fire, of a nation.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 7 ? 'parting' : 'seir');

  const SKIES = {
    day: { cols: [0x6c9cd0, 0x9cbcd8, 0xdce0d4, 0xf0ecd8, 0xf8f4e4], amb: [1.08, 1.04, 0.96] },
    late: { cols: [0x56709e, 0x8c8ca8, 0xd8b098, 0xecc494, 0xf6d8ac], amb: [1.02, 0.92, 0.84] },
    sunset: { cols: [0x3a4482, 0x7a5a84, 0xcc7068, 0xec8c54, 0xf8a860], amb: [0.96, 0.78, 0.68] },
    dusk: { cols: [0x1e2452, 0x3a3060, 0x6a3a58, 0x9a4a4a, 0xb85e46], amb: [0.74, 0.6, 0.62] },
    night: { cols: [0x070a1e, 0x0e1434, 0x182048, 0x222c56, 0x2c3660], amb: [0.48, 0.46, 0.62] },
  };
  const skyName = (n) => (n <= 7 ? 'day' : n <= 19 ? 'late' : n <= 30 ? 'sunset' : n <= 39 ? 'dusk' : 'night');

  // ================================================================ parting from Jacob (36:1-7)
  function paintParting(k) {
    const far = k.layer(600, 50);
    D.paintRange(far, { ridge: D.ridge(521, 20, 14, 90, 0.4), cols: [0xd0b8b0, 0xb89ca0, 0xa08494, 0x8a7088], foot: 0xe0ccc0, grain: 26, seed: 521 });
    const land = k.layer(600, 120);
    D.paintLand(land, { top: 150, line: 162, seed: 522, cols: [0xd8c4a0, 0xc8ac84, 0xb4946c, 0x9c7c58, 0x846648], marks: [['grass', 14, [0xd8c890, 0xa89860, 0x6c6440]], ['stone', 6, [0xf0e4cc, 0xc0aa8c, 0x806c58]]] });
    const tents = [0, 1].map((i) => D.paintTent(k, { w: 100, h: 50, poles: 3, cols: i ? [0x8a5a44, 0x6a4434, 0x4a3026] : [0x5a4a48, 0x423634, 0x2c2426], stripe: i ? 0xe8b070 : 0x6a9ab8, open: [0.3, 0.7] }));
    return { far, land, tents };
  }
  function parting(f, s, A, t, v, n) {
    f.camera(s.track('partCam', n <= 5 ? 0 : 80, 4));
    D.shine(f, 380, 30, { r: 11, halo: 70 });
    const R = A.part;
    f.layer(R.far, 0.3, { x: -40, y: 120 });
    f.layer(R.land, 1, { x: -40, y: 150 });
    D.place(f, R.tents[0], 90, 210); D.place(f, R.tents[1], 330, 206);
    const P = f.at(1);
    // the herds of the two brothers, too many for one land (36:6-7)
    const herds = s.track('herds', n >= 6 ? 1 : 0, 2);
    if (herds > 0.01) for (let i = 0; i < 26; i++) D.creature(f.at(1, { reveal: herds }), i % 4 ? 'sheep' : 'ox', 140 + (i * 37) % 360, 190 + (i * 11) % 30, { dir: i < 13 ? -1 : 1, pose: 'graze' });
    // Esau's caravan going away south-east toward Seir (36:6)
    if (n === 6 || n === 7) { const u = n === 7 ? 1 : clamp(v / 8, 0, 1); for (let i = 0; i < 4; i++) { const x = Math.round(300 + u * 80 + i * 34); const top = D.camel(P, x, 214, { pose: u < 1 ? 'walk' : 'stand', dir: 1, frame: t * 3 + i, load: i + 1, t }); if (i < 2) D.person(D.scaled(f.at(1), x + 2, top, 2), x + 2, top, { who: i ? 'daughter' : 'esau', figure: i ? 'crowd' : 'esau', pose: 'sit', dir: 1 }); } }
    const at = {};
    if (n <= 5) {
      at.esau = { person: 'esau', x: 360, dir: -1, scale: 3, y: 240, hand: n === 1 ? [8, -14] : null };
      at.adah = { person: 'naamah', cloth: [0xd8a030, 0xa86c2a, 0x7a4a24], x: n >= 2 ? 300 : 520, dir: 1, scale: 3, y: 232 };
      at.aholibamah = { person: 'daughter2', cloth: [0x40a8a0, 0x2c7e7a, 0x1e5a58], x: n >= 2 ? 410 : 540, dir: -1, scale: 3, y: 246 };
      at.bashemath = { person: 'daughter', cloth: [0xc8b0e0, 0xa08cbc, 0x786896], x: n >= 3 ? 440 : 560, dir: -1, scale: 3, y: 230 };
    }
    if (n >= 4 && n <= 5) {
      // their sons: Eliphaz and Reuel (36:4), Jeush, Jaalam and Korah (36:5)
      const sons = n === 4 ? 2 : 5;
      for (let i = 0; i < sons; i++) D.child(P, 270 + i * 26 + (i % 2) * 8, 250 + (i % 2) * 6, { cloth: [0xd8a088, 0xb8a0c8, 0xc8b870, 0xa8c890, 0xe0c0a0][i], dir: i % 2 ? 1 : -1, t, seed: i, figure: 'sons' });
    }
    if (n >= 6) at.jacob = { person: 'jacob', old: true, x: 130, dir: 1, scale: 3, y: 240, hand: n === 7 ? [8, -14] : null };
    D.drawCast(f, s, A.partMem, at, { esau: 360, adah: 520, aholibamah: 540, bashemath: 560, jacob: 130 }, { walk: () => ({ pace: 50, max: 3 }), wind: 0.6 });
  }

  // ================================================================ Mount Seir (36:8-43)
  // the red massif: sandstone in great rounded domes, ledges running across its face
  const crest = (x) => 70 + 22 * Math.sin(x / 70) + 14 * Math.sin(x / 31 + 1) + vnoise(x / 20, 1, 531) * 12;
  const LEDGES = [112, 142, 172, 200];
  function paintSeir(k) {
    const L = k.layer(520, 240);
    const RED = [0xf0a080, 0xd8805e, 0xb86448, 0x904a3a, 0x6a3430];
    for (let x = 0; x < 520; x++) for (let y = Math.floor(crest(x)); y < 240; y++) {
      // bands of colour in the sandstone, swirling; domes lit on their left
      const band = Math.sin(y / 7 + vnoise(x / 40, y / 30, 532) * 6), dome = Math.sin(x / 26 + vnoise(x / 60, y / 50, 533) * 3);
      let c = RED[clamp(Math.floor(1.6 - dome * 0.9 + band * 0.5 + (y - crest(x)) / 140 + bayer(x, y) * 0.6), 0, 4)];
      if (band > 0.92) c = mixc(c, 0xf4d0b0, 0.4);
      if (y - crest(x) < 2) c = 0xffc8a0;
      if (LEDGES.some((ly) => Math.abs(y - ly - Math.sin(x / 40) * 3) < 0.6)) c = mixc(c, 0x5a2c28, 0.55); else if (LEDGES.some((ly) => y - ly - Math.sin(x / 40) * 3 > -2 && y - ly - Math.sin(x / 40) * 3 < -0.6)) c = mixc(c, 0xffd0a8, 0.35);
      L.put(x, y, c);
    }
    const plain = k.layer(520, 60);
    D.paintLand(plain, { top: 210, line: 214, seed: 534, cols: [0xe0b898, 0xd0a07c, 0xb88664, 0xa06e50, 0x845a42], marks: [['stone', 10, [0xf8dcc4, 0xc89878, 0x8a5c48]], ['grass', 4, [0xc8b080, 0x98845c, 0x6a5a40]]] });
    return { L, plain };
  }
  // where each named household's fire is: on the ledges, by the order they are named
  const SPOTS = [...Array(48)].map((_, i) => [30 + ((i * 97) % 440) + Math.floor(h2(i, 1) * 20), LEDGES[i % 4] + Math.round(Math.sin(((30 + ((i * 97) % 440)) / 40)) * 3) - 2]);
  // how many fires are lit by each verse: Esau's line (36:9-19), then the dukes by their places (36:40-43)
  const ESAU_COUNT = { 8: 1, 9: 1, 10: 3, 11: 8, 12: 9, 13: 13, 14: 16, 15: 16, 16: 16, 17: 16, 18: 16, 19: 16 };
  // the Horites in their caves (36:20-30)
  const CAVES = [...Array(24)].map((_, i) => [40 + ((i * 131) % 430), LEDGES[(i + 1) % 4] + 12]);
  const HORITE_COUNT = { 20: 4, 21: 7, 22: 9, 23: 14, 24: 15, 25: 16, 26: 20, 27: 22, 28: 24, 29: 24, 30: 24 };
  // the ones named in each verse flare up: Esau's line by fire index, the Horites by cave index
  const NAMED_FIRES = { 10: [1, 2], 11: [3, 4, 5, 6, 7], 12: [8], 13: [9, 10, 11, 12], 14: [13, 14, 15], 15: [3, 4, 5, 7], 16: [15, 6, 8], 17: [9, 10, 11, 12], 18: [13, 14, 15], 19: [0, 1, 2], 40: [16, 17, 18], 41: [19, 20, 21], 42: [22, 23, 24], 43: [25, 26] };
  const NAMED_CAVES = { 20: [0, 1, 2, 3], 21: [4, 5, 6], 22: [7, 8], 23: [9, 10, 11, 12, 13], 24: [13, 14], 25: [15], 26: [16, 17, 18, 19], 27: [19, 20, 21], 28: [22, 23], 29: [0, 1, 2, 3], 30: [4, 5, 6] };
  const KINGS = [[0xa04a7a, 0x7e3460], [0x4a6ab0, 0x34508a], [0xb88a3a, 0x8a6428], [0x6a9a5a, 0x4e7a44], [0x9a6a4a, 0x7a4e36], [0x5a8aa8, 0x3e6a88], [0xc8a050, 0x9a7834], [0x8a5aa8, 0x6a4488]];
  function seir(f, s, A, t, v, n, night) {
    f.camera(0);
    if (n <= 30) D.shine(f, 440, n <= 19 ? 120 : 190, { r: 12, halo: 80 }); else D.overcast(f);
    D.drawStars(f, t, A.stars, night);
    const S = A.seir;
    f.layer(S.L, 1, { x: -20, y: 0 });
    f.layer(S.plain, 1, { x: -20, y: 210 });
    const P = f.at(1, { shadow: false });
    const fire = (x, y, k, seed) => { if (k <= 0.01) return; const fl = 0.85 + 0.15 * Math.sin(t * 6 + seed); P.glow(x, y, [1, 0.8, 0.4], k * fl); P.glow(x, y - 1, [1, 0.92, 0.6], k * fl); P.glow(x + 1, y, [1, 0.64, 0.3], k * fl * 0.8); f.light(x, y, 18, k * 0.5, 1); };
    // Esau's line (36:8-19), and in the end the dukes by their places (36:40-43)
    const esau = n >= 40 ? 48 : ESAU_COUNT[n] || (n > 19 ? 16 : 0);
    const shown = s.track('esauFires', esau, 2.5);
    for (let i = 0; i < 48; i++) fire(SPOTS[i][0], SPOTS[i][1], clamp(shown - i, 0, 1), i);
    const flare = s.p(s.cur, 1.5);
    for (const i of NAMED_FIRES[n] || []) { const [x, y] = SPOTS[i]; for (let a = 0; a < 8; a++) P.glow(x + Math.round(Math.cos(a * 0.785) * 4), y + Math.round(Math.sin(a * 0.785) * 3), [1, 0.9, 0.6], flare); f.light(x, y, 30, flare * 0.6, 1); }
    // the dukes (36:15-19): a ring of light round each chief's fire
    const dukes = s.track('dukes', n >= 15 ? 1 : 0, 2);
    if (dukes > 0.01) for (let i = 0; i < 13; i++) { const [x, y] = SPOTS[i + 1]; P.glow(x - 3, y, [1, 0.7, 0.4], dukes * 0.7); P.glow(x + 4, y, [1, 0.7, 0.4], dukes * 0.7); }
    // the Horites' cave doors (36:20-30)
    const hor = s.track('horites', HORITE_COUNT[n] || (n > 30 ? 24 : 0), 2.5);
    for (let i = 0; i < 24; i++) {
      const [x, y] = CAVES[i], k = clamp(hor - i, 0, 1);
      const big = h2(i, 7) > 0.5 ? 1 : 0;
      P.rect(x - 3 - big, y - 6 - big, 7 + big * 2, 7 + big, 0x2a1418); P.rect(x - 2 - big, y - 8 - big, 5 + big * 2, 2, 0x2a1418);
      if (k > 0.01) { P.rect(x - 2, y - 6, 5, 6, mixc(0x2a1418, 0xffb060, k * 0.8)); f.light(x, y - 4, 16, k * 0.4, 1); }
      if ((NAMED_CAVES[n] || []).includes(i)) { const fl = s.p(s.cur, 1.5); P.rect(x - 4, y - 9, 9, 2, mixc(0x2a1418, 0xffd8a0, fl)); f.light(x, y - 4, 34, fl * 0.7, 1); }
    }
    // Anah and the hot springs in the wilderness, his father's asses (36:24)
    A.spring = s.track('spring', n === 24 ? 1 : 0, 2);
    if (A.spring > 0.01) {
      const Q = f.at(1, { reveal: A.spring });
      Q.ellipse(150, 236, 22, 5, 0x6aa8b0); Q.ellipse(150, 235, 16, 3, 0x9ad0d4);
      for (let i = 0; i < 3; i++) D.creature(Q, 'donkey', 104 + i * 20, 240 + (i % 2) * 4, { dir: 1, pose: 'graze' });
      D.person(D.scaled(Q, 190, 246, 2), 190, 246, { who: 'son2', figure: 'anah', dir: -1, hand: [7, -12], hold: 'staff' });
    }
    // the kings of Edom, each in turn on the rock before his city (36:31-39)
    const king = n >= 32 && n <= 39 ? n - 32 : -1;
    A.crown = s.track('crown', king >= 0 ? 1 : n === 31 ? 0.5 : 0, 1.5);
    if (king >= 0) {
      const cx = 300, cy = LEDGES[2] + 2;
      // his city's gate in the rock behind him
      P.rect(cx + 12, cy - 30, 18, 30, 0x3a1c1c); P.rect(cx + 10, cy - 33, 22, 4, 0xe8a070);
      const fade = s.p(s.cur, 1.5);
      D.person(D.scaled(f.at(1, { reveal: fade }), cx, cy, 2), cx, cy, { who: 'son2', figure: 'king', cloth: [KINGS[king][0], KINGS[king][1], 0x3a2020], dir: -1, hand: [6, -14] });
      const C = f.at(1, { reveal: fade }).as('king');
      for (let i = -3; i <= 3; i++) C.glow(cx + i * 2 - 1, cy - 58 - (i % 2 ? 2 : 0), [1, 0.84, 0.4], 1);
      f.light(cx, cy - 30, 60, 0.6, 1);
      // the kings before him, as small stones of memory along the ledge
      for (let i = 0; i < king; i++) P.rect(cx - 40 - i * 12, cy - 6, 6, 6, 0xd8a080);
    }
    // Esau himself coming to dwell there (36:8)
    if (n === 8) { const top = D.camel(f.at(1), 260, 238, { pose: 'stand', dir: 1, load: 2, t }); D.person(D.scaled(f.at(1), 262, top, 2), 262, top, { who: 'esau', pose: 'sit', dir: 1 }); }
    A.n = n;
  }

  D.scene({
    id: 'seir',
    textArea: 'top',
    verses: {
      '36:1': 'These are the generations of Esau, who is Edom. He stands among his tents in Canaan.',
      '36:2': 'He took wives of the daughters of Canaan: Adah the Hittite, and Aholibamah, daughter of Anah the Hivite,',
      '36:3': 'and Bashemath, Ishmael’s daughter, sister of Nebajoth.',
      '36:4': 'Adah bore Esau Eliphaz; Bashemath bore Reuel.',
      '36:5': 'Aholibamah bore Jeush, Jaalam and Korah: Esau’s sons, born in Canaan.',
      '36:6': 'Esau takes his wives, sons, daughters, cattle and goods, and goes away from his brother Jacob.',
      '36:7': 'Their riches were too great to dwell together; the land could not bear them for their cattle.',
      '36:8': 'So Esau dwells in Mount Seir, the red mountain. Esau is Edom.',
      '36:9': 'These are the generations of Esau, father of the Edomites in Mount Seir: a fire for each.',
      '36:10': 'Eliphaz, son of Adah; Reuel, son of Bashemath.',
      '36:11': 'The sons of Eliphaz: Teman, Omar, Zepho, Gatam and Kenaz.',
      '36:12': 'And Timna bore Eliphaz Amalek. These are the sons of Adah.',
      '36:13': 'The sons of Reuel: Nahath, Zerah, Shammah and Mizzah.',
      '36:14': 'The sons of Aholibamah: Jeush, Jaalam and Korah.',
      '36:15': 'These are the chiefs of the sons of Esau: chief Teman, chief Omar, chief Zepho, chief Kenaz;',
      '36:16': 'chief Korah, chief Gatam, chief Amalek: the chiefs of Eliphaz in Edom.',
      '36:17': 'The chiefs of Reuel: Nahath, Zerah, Shammah, Mizzah.',
      '36:18': 'The chiefs of Aholibamah: Jeush, Jaalam, Korah.',
      '36:19': 'These are the sons of Esau, who is Edom, and these their chiefs.',
      '36:20': 'Sunset. These are the sons of Seir the Horite, who lived in the land before: their cave doors glow in the cliff.',
      '36:21': 'Dishon, Ezer and Dishan: the chiefs of the Horites in Edom.',
      '36:22': 'The children of Lotan: Hori and Hemam; and Lotan’s sister, Timna.',
      '36:23': 'The children of Shobal: Alvan, Manahath, Ebal, Shepho and Onam.',
      '36:24': 'The children of Zibeon: Ajah and Anah, who found the hot springs in the wilderness as he fed his father’s asses.',
      '36:25': 'The children of Anah: Dishon, and Aholibamah his daughter.',
      '36:26': 'The children of Dishon: Hemdan, Eshban, Ithran and Cheran.',
      '36:27': 'The children of Ezer: Bilhan, Zaavan and Akan.',
      '36:28': 'The children of Dishan: Uz and Aran.',
      '36:29': 'These are the chiefs of the Horites: Lotan, Shobal, Zibeon, Anah,',
      '36:30': 'Dishon, Ezer, Dishan: the chiefs of the Horites in the land of Seir.',
      '36:31': 'Dusk. These are the kings who reigned in Edom before any king reigned over Israel.',
      '36:32': 'Bela son of Beor reigns in Edom; his city is Dinhabah.',
      '36:33': 'Bela dies, and Jobab son of Zerah of Bozrah reigns in his place.',
      '36:34': 'Jobab dies, and Husham of the land of the Temanites reigns.',
      '36:35': 'Husham dies, and Hadad son of Bedad, who struck Midian in the field of Moab, reigns; his city is Avith.',
      '36:36': 'Hadad dies, and Samlah of Masrekah reigns.',
      '36:37': 'Samlah dies, and Saul of Rehoboth by the river reigns.',
      '36:38': 'Saul dies, and Baal-hanan son of Achbor reigns.',
      '36:39': 'Baal-hanan dies, and Hadar reigns; his city is Pau, his wife Mehetabel.',
      '36:40': 'Night. These are the chiefs of Esau by their families and their places: Timnah, Alvah, Jetheth,',
      '36:41': 'Aholibamah, Elah, Pinon,',
      '36:42': 'Kenaz, Teman, Mibzar,',
      '36:43': 'Magdiel and Iram: the chiefs of Edom in the land they possess. The whole red mountain is alight.',
    },

    setup(k) {
      return { part: paintParting(k), partMem: {}, seir: paintSeir(k), stars: D.makeStars(200, 600, 80) };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      const { night } = D.daylight(f, s, SKIES, skyName(n), where === 'parting' ? 150 : 80, 3);
      f.haze = 0.09; f.wash = 0.65;
      if (where === 'parting') parting(f, s, A, t, v, n); else seir(f, s, A, t, v, n, night);
      A.where = where;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'seir' && A.spring > 0.01) D.particles(t, 0.2, 4, (i, age, k) => f.puff(150 + Math.sin(i + age) * 8, 232 - age * 10, 2 + k * 6, A.spring * 0.5 * (1 - k), 0xf0f0f0));
    },
  });
})(globalThis.Diorama);
