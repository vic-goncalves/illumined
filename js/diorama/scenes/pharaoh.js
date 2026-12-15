// Genesis 41. Pharaoh dreams by the river: seven fat cows come up out of the Nile and graze, seven lean
// ones come up after and eat them; seven full ears on one stalk, seven thin ones scorched by the east
// wind that swallow them. No one can interpret. The butler remembers Joseph, who is brought up from the
// dungeon, shaved and changed, and stands at the foot of the dais: not I; God will give Pharaoh an
// answer. Seven years of plenty, seven of famine; store a fifth. Pharaoh sets him over all Egypt, puts
// his ring on his hand and a gold chain on his neck, and has him ride in the second chariot. Through
// the years of plenty the round granaries fill past counting; two sons are born; the famine comes, and
// all the earth comes to Egypt to buy from Joseph.
// Its own: a dais and a field of granaries. Joseph small at the foot of steep painted steps with Pharaoh
// high above him; then a plain of white domed granaries that fill, and the crowds that come to them.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => ((n <= 7 || (n >= 17 && n <= 24)) ? 'river' : n === 43 || n >= 46 ? 'granaries' : 'hall');

  const SKIES = {
    dream: { cols: [0x3a5a6a, 0x6a8a7a, 0xb8b88a, 0xe0cc90, 0xf0d8a0], amb: [0.94, 0.94, 0.84] },
    retell: { cols: [0x5a6a8a, 0x8a94a4, 0xc8c4b4, 0xe0d4bc, 0xece0c8], amb: [0.9, 0.9, 0.9] },
    morning: { cols: [0x8ab0d8, 0xb4cce0, 0xe8e8dc, 0xf8f0dc, 0xfff8e8], amb: [1.06, 1.04, 0.98] },
    plenty: { cols: [0x6a9cd8, 0x98bce0, 0xdce6e4, 0xf4f0e0, 0xfcfaf0], amb: [1.14, 1.1, 1.0] },
    famine: { cols: [0xa8a8a0, 0xc8bca4, 0xe4cca0, 0xf0d098, 0xf8dca8], amb: [1.12, 1.0, 0.84] },
  };
  const skyName = (n) => (n <= 7 ? 'dream' : n <= 16 ? 'morning' : n <= 24 ? 'retell' : n <= 52 ? (n >= 46 ? 'plenty' : 'morning') : 'famine');

  // ================================================================ the dream by the river (41:1-7, 17-24)
  const BANK = 186;
  function paintRiver(k) {
    const L = k.layer(520, 270);
    D.paintRange(L, { ridge: (x) => 140 + Math.sin(x / 70) * 6, cols: [0xc8b888, 0xb0a078, 0x988a68, 0x807458], foot: 0xd8cca0, grain: 30, seed: 621 });
    for (let x = 0; x < 520; x++) for (let y = BANK - 6; y < 270; y++) {
      const water = y > 226 + Math.sin(x / 40) * 3;
      L.put(x, y, water ? ((x + y * 4) % 21 === 0 ? 0x9ab8b0 : y % 3 ? 0x4a7a78 : 0x426e6c) : y < BANK ? 0x6a8a50 : (x * 3 + y * 7) % 13 === 0 ? 0x5a7a40 : 0x7a9a58);
    }
    // papyrus along the water's edge
    for (let i = 0; i < 26; i++) { const x = h2(i, 1) * 520, h = 20 + h2(i, 2) * 18; for (let j = 0; j < h; j++) L.put(x, 228 - j, 0x4a6a3a); for (let a = -4; a <= 4; a++) L.put(x + a, 228 - h - Math.abs(a) * 0.4, 0x7a9a4a); }
    return L;
  }
  // a cow, fat or lean, drawn twice size: the shared ox, thinned and darkened for the lean ones
  function cow(P, x, y, lean, dir, frame, pose) {
    const C = D.scaled(lean ? D.shapes({ put: (px, py, c) => P.put(px, py, mixc(c, 0x4a3a34, 0.5)), glow() {} }) : P, x, y, 3);
    D.creature(C, 'ox', x, y, { dir, frame, pose });
    if (lean) { const S = D.scaled(P, x, y, 3); for (let i = -5; i <= 5; i += 2) S.put(x + i, y - 6, 0x2a2020); } // the ribs showing
  }
  // seven ears on one stalk, full or thin and scorched
  function stalk(P, x, y, thin, k) {
    const S = D.scaled(P.as('ears'), x, y, 3);
    for (let j = 0; j < 40; j++) S.put(x + Math.round(Math.sin(j / 10) * 1), y - j, thin ? 0x9a8a50 : 0x6a8a3a);
    for (let i = 0; i < 7; i++) {
      const ey = y - 16 - i * 4, side = i % 2 ? 1 : -1;
      for (let j = 0; j < (thin ? 4 : 6); j++) for (let w = 0; w < (thin ? 1 : 2); w++) S.put(x + side * (2 + j) + w * side, ey - j, thin ? (k > 0.5 ? 0x6a5a3a : 0xa8985a) : j > 3 ? 0xf0d880 : 0xd8b050);
    }
  }
  function river(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 380, 40, { r: 11, halo: 70 });
    f.layer(A.river, 1, { x: -20, y: 0 });
    const P = f.at(1, { shadow: true });
    const retell = n >= 17;
    const m = retell ? n - 16 : n; // the same beats, told again: 17 is 1 ... 24 is 8
    // the cows (41:2-4, 18-21)
    const fat = s.track('fat', (m >= 2 && m <= 3) || (retell && m === 2) ? 1 : 0, 2.5), lean = s.track('lean', m >= 3 && m <= 5 ? 1 : 0, 2.5);
    const rise = (k) => Math.round((1 - k) * 30);
    for (let i = 0; i < 7; i++) { if (fat < 0.01) break; const x = 40 + i * 56, y = 216 + (i % 2) * 10 + rise(fat); cow(f.at(1, { reveal: fat }).as('cows'), x, y, false, i % 2 ? 1 : -1, 0, m === 2 ? 'graze' : undefined); }
    for (let i = 0; i < 7; i++) { if (lean < 0.01) break; const x = 70 + i * 56, y = 226 + (i % 2) * 6 + rise(lean); cow(f.at(1, { reveal: lean }).as('cows'), x, y, true, -1, t * 2 + i, undefined); }
    // the ears (41:5-7, 22-24)
    const ears = s.track('ears', m >= 5 && m <= 8 && !(m === 5 && !retell && false) ? 1 : 0, 2), thin = s.track('thin', m >= 6 && m <= 8 ? 1 : 0, 2);
    if (ears > 0.01 && m >= 5) { stalk(f.at(1, { reveal: ears }), 160, 222, false, 0); if (thin > 0.01 && m < 7) stalk(f.at(1, { reveal: thin }), 300, 222, true, 0); if (m >= 7) stalk(f.at(1), 230, 222, true, 1); }
    // Pharaoh on the bank, asleep and dreaming; or telling it (41:17-24), with Joseph listening
    const at = { pharaoh: { person: 'pharaoh', x: 440, dir: -1, scale: 3, y: BANK + 12, pose: !retell && (m === 4 || m === 7) ? 'kneel' : 'stand', look: m === 4 || m === 7 ? 'up' : 'ahead', hand: retell ? [8, -14] : null } };
    D.drawCast(f, s, A.riverMem, at, { pharaoh: 440 }, { wind: 0.4 });
    A.where = 'river'; A.retell = retell;
  }

  // ================================================================ the audience hall (41:8-16, 25-42, 44-45)
  const STEP = 14, STEPS = 6, DAIS_X = 300;
  function paintHall(k) {
    const L = k.layer(480, 270);
    // the back wall: painted marsh, birds in papyrus, under a frieze
    for (let x = 0; x < 480; x++) for (let y = 0; y < 270; y++) {
      let c = y < 18 ? ((x >> 3) % 2 ? 0x2a4a8a : 0xd8b048) : y < 22 ? 0xc84a3a : (x + y) % 23 === 0 ? 0xd8ccb4 : 0xe8dcc4;
      if (y > 120 && y < 170 && Math.abs(Math.sin(x / 9)) < 0.3 && y > 170 - Math.abs(Math.sin(x / 17)) * 50) c = 0x5a8a5a; // papyrus painted on the wall
      if (y >= 170 && y < 176) c = 0x3a6aa0;
      L.put(x, y, c);
    }
    for (let i = 0; i < 8; i++) { const x = 30 + i * 60, y = 110 + (i % 3) * 8; L.put(x, y, 0x3a3a4a); L.put(x - 1, y - 1, 0x3a3a4a); L.put(x + 1, y - 1, 0x3a3a4a); }
    // the dais: steps rising from the floor to the throne, painted with bound captives' bows
    for (let i = 0; i < STEPS; i++) {
      const top = 250 - (i + 1) * STEP, x0 = DAIS_X - 160 + i * 18, x1 = 480;
      for (let y = top; y < top + STEP; y++) for (let x = x0; x < x1; x++) L.put(x, y, y === top ? 0xfff4e0 : y < top + 3 ? 0xe8d8bc : (x + i * 7) % 26 < 2 ? 0x8a5a3a : 0xc8b494);
    }
    for (let y = 250; y < 270; y++) for (let x = 0; x < 480; x++) L.put(x, y, (Math.floor(x / 20) + Math.floor(y / 10)) % 2 ? 0xb8a488 : 0xc8b498);
    // the canopy over the throne
    for (const cx of [360, 460]) for (let y = 30; y < 250 - STEPS * STEP; y++) { const w = 4; for (let d = -w; d <= w; d++) L.put(cx + d, y, d < -1 ? 0x3a8a5a : 0x5aaa6a); }
    for (let x = 350; x < 470; x++) for (let y = 24; y < 34; y++) L.put(x, y, (x >> 2) % 2 ? 0xd8b048 : 0x2a4a8a);
    return L;
  }
  const throneY = 250 - STEPS * STEP;
  const HALL_START = { pharaoh: 410, joseph: 60, butler: 200, mage1: 100, mage2: 140, asenath: 470 };
  function hallCast(n, v) {
    const at = {};
    const add = (key, person, x, y, o) => (at[key] = Object.assign({ person, x, y, dir: 1, scale: 3 }, o));
    add('pharaoh', 'pharaoh', 410, throneY + 2, { dir: -1, pose: n >= 39 && n <= 42 ? 'stand' : 'sit', hand: n === 15 || n === 38 ? [8, -14] : n === 40 ? [6, -22] : n === 39 || n === 41 ? [9, -16] : n === 42 ? [10, -10] : n === 44 ? [6, -22] : null, look: n === 8 ? 'down' : 'ahead' });
    if (n === 42) at.pharaoh.x = 330;
    if (n === 8) { add('mage1', 'egyptian', 140, 252, { cloth: [0xf8f4ea, 0x3a3a3a, 0x222222], look: 'down', hand: [6, -12] }); add('mage2', 'egyptian', 180, 250 - STEP, { cloth: [0xf8f4ea, 0x3a3a3a, 0x222222], look: 'down' }); }
    if (n >= 9 && n <= 13) add('butler', 'egyptian', 240, 250 - STEP * 2, { cloth: [0xf4ecd8, 0x6a8ab8, 0x3a4a7a], hand: n === 9 || n === 12 ? [8, -14] : n === 11 ? [6, -20] : n === 13 ? [6, -18] : null, look: n === 9 || n === 10 ? 'down' : 'ahead' });
    // Joseph: brought up out of the dungeon (41:14), at the dais foot, then raised up (41:41-42)
    if (n >= 14) {
      const shaved = n >= 14;
      const jx = n === 14 ? (v < 3 ? 20 : 120) : n >= 41 ? 300 : 170;
      add('joseph', n >= 42 ? 'joseph' : 'son2', jx, n >= 41 ? 250 - STEP * 3 : 252, { cloth: n >= 42 ? undefined : [0xf4f0e4, 0xdcd4c0, 0xaca28a], hand: n === 16 ? [5, -22] : n >= 25 && n <= 36 ? (n % 2 ? [8, -14] : [7, -18]) : null, look: n === 16 ? 'up' : 'ahead', pose: n === 42 ? 'kneel' : 'stand' });
    }
    if (n === 45) add('asenath', 'egyptwoman', 250, 250 - STEP * 3, { dir: -1, look: 'down', smile: true });
    return at;
  }
  function hall(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    f.layer(A.hall, 1);
    const P = f.at(1);
    // the throne
    P.rect(392, throneY - 30, 30, 30, (x, y) => (y < throneY - 26 ? 0xf0cc80 : x > 416 ? 0x9c6c38 : 0xcc9850));
    // the seven years and seven years, counted out in light on the wall as Joseph speaks (41:26-31)
    const years = s.track('years', n >= 26 && n <= 32 ? 1 : 0, 2);
    if (years > 0.01) for (let i = 0; i < 14; i++) { const plenty = i < 7, on = n >= (plenty ? 26 : 27); if (!on) continue; const G = f.at(1, { reveal: years }).as('years'); G.glow(80 + i * 22, 60, plenty ? [1, 0.86, 0.4] : [0.6, 0.5, 0.45], 1); G.glow(81 + i * 22, 60, plenty ? [1, 0.86, 0.4] : [0.6, 0.5, 0.45], 1); }
    const at = D.drawCast(f, s, A.hallMem, hallCast(n, v), HALL_START, { walk: (k) => (k === 'joseph' && n === 14 ? { pace: 60, max: 3 } : { pace: 40, max: 4 }), wind: 0 });
    // the ring and the gold chain (41:42)
    if (n >= 42 && at.joseph) { const G = P.as('gold'), x = Math.round(at.joseph.x), y = at.joseph.y; for (let i = -3; i <= 3; i++) G.glow(x + i * 2, y - 56 - Math.abs(i), [1, 0.84, 0.4], 1); G.glow(x + 18, y - 30, [1, 0.84, 0.4], 1); }
    f.light(410, throneY - 30, 120, 0.4, 1);
    A.where = 'hall';
  }

  // ================================================================ the granaries (41:43, 46-57)
  const PLAIN = 190;
  function paintGranaries(k) {
    const L = k.layer(600, 270);
    D.paintRange(L, { ridge: (x) => 120 + Math.sin(x / 70) * 5, cols: [0xd8c8a8, 0xc8b490, 0xb8a078, 0xa48c68], foot: 0xe8dcc0, grain: 30, seed: 631 });
    D.paintLand(L, { top: 0, line: 140, seed: 632, cols: [0xd8c890, 0xc8b47c, 0xb8a06a, 0xa48c58, 0x8a7448], marks: [['clod', 10, [0xe0d0a0, 0xb09a70, 0x7c6a4c]]] });
    return L;
  }
  const SILOS = [...Array(10)].map((_, i) => [40 + i * 56 + (i % 2) * 10, 170 + (i % 2) * 14]);
  // a domed granary: white mud plaster, a hatch at the top, filling to the level k
  function silo(P, x, y, k) {
    for (let dy = 0; dy < 44; dy++) { const w = dy < 22 ? 18 * Math.sqrt(1 - ((22 - dy) / 22) ** 2) : 18; for (let dx = -w; dx <= w; dx++) P.put(x + Math.round(dx), y - 44 + dy, dx > w * 0.4 ? 0xc8b8a0 : dy === 0 ? 0xffffff : 0xf0e8d8); }
    P.rect(x - 3, y - 46, 6, 3, 0x6a5440);
    // the grain level seen through the hatch at the side
    P.rect(x - 6, y - 22, 12, 14, 0x3a2e28);
    const h = Math.round(14 * k); if (h > 0) P.rect(x - 6, y - 8 - h, 12, h, (xx, yy) => ((xx + yy) % 3 ? 0xe8c060 : 0xd8a840));
  }
  function horseChariot(P, x, y, t) {
    // a pair of horses and the chariot, Joseph standing in it
    const H = D.scaled(P.as('chariot'), x, y, 2);
    for (let h = 0; h < 2; h++) { const hx = x + 10 + h * 3, gait = Math.floor(t * 6) % 2; for (let dx = 0; dx < 10; dx++) for (let dy = 0; dy < 4; dy++) H.put(hx + dx, y - 8 + dy - h, h ? 0x6a4430 : 0x8a5a3a); for (let j = 0; j < 4; j++) { H.put(hx + 1 + (gait ? j % 2 : 0), y - 4 + j - h, 0x4a3020); H.put(hx + 8 - (gait ? 0 : j % 2), y - 4 + j - h, 0x4a3020); } for (let j = 0; j < 5; j++) H.put(hx + 10 + (j >> 1), y - 9 - j - h, h ? 0x6a4430 : 0x8a5a3a); H.put(hx + 13, y - 13 - h, 0x2a1a14); }
    for (let dx = -6; dx <= 4; dx++) for (let dy = -8; dy <= -2; dy++) if (dy === -8 || dx === -6 || dy === -2) H.put(x + dx, y + dy, 0xd8a840);
    for (let a = 0; a < 12; a++) H.put(x - 2 + Math.round(Math.cos(a / 12 * 6.28) * 4), y - 1 + Math.round(Math.sin(a / 12 * 6.28) * 4), 0x7a5030);
    H.line(x + 4, y - 4, x + 12, y - 6, 0x7a5030, 1);
  }
  function granaries(f, s, A, t, v, n) {
    f.camera(s.track('granCam', n === 43 ? 0 : n >= 55 ? 80 : 40, 4));
    D.shine(f, 380, n >= 53 ? 18 : 26, { r: n >= 53 ? 14 : 11, halo: n >= 53 ? 100 : 70 });
    f.layer(A.gran, 1, { x: -20, y: 0 });
    const P = f.at(1);
    // grain standing in the fields in the years of plenty (41:47), bare in the famine
    const crop = s.track('crop', n >= 46 && n <= 52 ? 1 : 0, 3);
    if (crop > 0.01) for (let x = -20; x < 600; x += 3) { const h = Math.round((10 + h2(x, 9) * 8) * crop); for (let j = 0; j < h; j++) P.put(x, 266 - j, j > h - 3 ? 0xf0d478 : 0xc8a850); }
    // the granaries, filling through the seven years (41:48-49)
    const fill = s.track('fill', n >= 48 ? (n >= 49 ? 1 : 0.5) : n >= 46 ? 0.1 : 0, 4), drain = s.track('drain', n >= 56 ? 0.4 : 0, 4);
    for (const [x, y] of SILOS) silo(P, x, y, fill - drain);
    // grain carried in by the bearers (41:48), and sold out of the open stores (41:56-57)
    if (n === 48 || n === 49) for (let i = 0; i < 5; i++) { const x = 60 + ((i * 97 + Math.floor(t * 20)) % 480); D.person(D.scaled(P, x, 236, 2), x, 236, { who: 'egyptian', figure: 'crowd', dir: 1, pose: 'walk', frame: t * 3 + i, hold: 'sack' }); }
    // the chariot, and Bow the knee! (41:43)
    if (n === 43) { const x = Math.round(40 + clamp(v / 8, 0, 1) * 280); horseChariot(P, x, 248, t); D.person(D.scaled(P, x - 2, 242, 2), x - 2, 242, { who: 'joseph', dir: 1 }); for (let i = 0; i < 6; i++) { const px = 120 + i * 50; D.person(D.scaled(P, px, 264, 2), px, 264, { who: i % 2 ? 'egyptian' : 'egyptwoman', figure: 'crowd', dir: -1, pose: x > px - 40 ? 'kneel' : 'stand', look: 'down' }); } }
    // Joseph overseeing, his sons born (41:50-52)
    if (n >= 46 && n <= 52) { D.person(D.scaled(P, 300, 252, 3), 300, 252, { who: 'joseph', dir: -1, hand: n === 46 || n === 48 ? [8, -14] : n === 51 ? [6, -22] : null, smile: n >= 51 }); if (n >= 50) { D.person(D.scaled(P, 340, 252, 3), 340, 252, { who: 'egyptwoman', figure: 'asenath', dir: -1, hold: 'baby' }); } if (n >= 52) D.child(P, 270, 256, { cloth: 0xf4f0e4, dir: 1, t, seed: 1, figure: 'manasseh' }); }
    // the famine: the crowds from all countries coming to buy (41:54-57)
    if (n >= 55) for (let i = 0; i < (n >= 57 ? 14 : 8); i++) { const x = 30 + i * 34 + (i % 2) * 10, y = 240 + (i % 3) * 8; D.person(D.scaled(P, x, y, 2), x, y, { who: ['son2', 'jabal', 'egyptian', 'cainan', 'egyptwoman', 'jubal'][i % 6], figure: 'crowd', dir: 1, hand: i % 3 === 0 ? [6, -16] : null, hold: i % 2 ? 'sack' : undefined }); }
    if (n >= 55) D.person(D.scaled(P, 470, 236, 3), 470, 236, { who: 'joseph', dir: -1, hand: [8, -12] });
    A.where = 'granaries'; A.famine = n >= 53;
  }

  D.scene({
    id: 'pharaoh',
    textArea: 'top',
    verses: {
      '41:1': 'Two full years pass. Pharaoh dreams: he stands by the river.',
      '41:2': 'Out of the river come up seven cows, sleek and fat, and graze among the reeds.',
      '41:3': 'Seven other cows come up after them, ugly and thin, and stand beside them on the bank.',
      '41:4': 'The thin cows eat up the seven fat ones. Pharaoh wakes.',
      '41:5': 'He sleeps and dreams again: seven ears of grain come up on one stalk, full and good.',
      '41:6': 'Seven thin ears, scorched by the east wind, spring up after them.',
      '41:7': 'The thin ears swallow the seven full ones. Pharaoh wakes: it was a dream.',
      '41:8': 'Morning in the hall. His spirit is troubled; he calls the magicians and wise men of Egypt, and none can interpret.',
      '41:9': 'The chief butler steps forward: I remember my faults today.',
      '41:10': 'Pharaoh was angry with his servants and put me and the chief baker in ward,',
      '41:11': 'and we dreamed in one night, each his own dream.',
      '41:12': 'A young Hebrew was there with us, a servant of the captain of the guard; he interpreted our dreams.',
      '41:13': 'And as he interpreted, so it was: I was restored, and he was hanged.',
      '41:14': 'Pharaoh sends for Joseph; they bring him hastily from the dungeon, shaved and in fresh clothes, to the foot of the dais.',
      '41:15': 'Pharaoh leans down: I have heard that you can interpret a dream.',
      '41:16': 'Joseph lifts his eyes: it is not in me; God will give Pharaoh an answer of peace.',
      '41:17': 'Pharaoh tells it: I stood on the bank of the river,',
      '41:18': 'and seven cows came up out of the river, fat and sleek, and grazed in the reeds,',
      '41:19': 'and seven others after them, poor and thin, such as I never saw in all Egypt.',
      '41:20': 'The thin cows ate up the first seven fat cows;',
      '41:21': 'and when they had eaten them, no one could tell, for they were as thin as before. Then I woke.',
      '41:22': 'And I saw seven ears on one stalk, full and good;',
      '41:23': 'and seven ears withered, thin and scorched by the east wind sprang up after them;',
      '41:24': 'and the thin ears swallowed the good ones. None of the magicians could tell me.',
      '41:25': 'Joseph: the dream of Pharaoh is one; God has shown Pharaoh what he is about to do.',
      '41:26': 'The seven good cows and the seven good ears are seven years: seven lights kindle on the wall.',
      '41:27': 'The seven thin cows and the seven empty ears are seven years of famine: seven dim ones after them.',
      '41:28': 'This is what I said: God shows Pharaoh what he is about to do.',
      '41:29': 'Seven years of great plenty are coming throughout Egypt;',
      '41:30': 'after them seven years of famine, and all the plenty will be forgotten.',
      '41:31': 'The plenty will not be known for the famine that follows; it will be very grievous.',
      '41:32': 'The dream was doubled because the thing is fixed by God, and God will soon do it.',
      '41:33': 'Now let Pharaoh find a man discreet and wise, and set him over the land of Egypt.',
      '41:34': 'Let him appoint overseers and take up a fifth of the land’s harvest in the good years.',
      '41:35': 'Let them gather the food of the good years, and store grain under Pharaoh’s hand in the cities.',
      '41:36': 'That food will be a store against the seven years of famine, so the land does not perish.',
      '41:37': 'The thing is good in the eyes of Pharaoh and all his servants.',
      '41:38': 'Pharaoh: can we find such a man as this, in whom is the Spirit of God?',
      '41:39': 'He rises: since God has shown you all this, there is none so discreet and wise as you.',
      '41:40': 'You shall be over my house, and all my people shall be ruled by your word; only in the throne will I be greater.',
      '41:41': 'Joseph is brought up the steps: see, I have set you over all the land of Egypt.',
      '41:42': 'Pharaoh takes his ring from his hand and puts it on Joseph’s, clothes him in fine linen, and puts a gold chain round his neck.',
      '41:43': 'He makes him ride in his second chariot along the granary road, and they cry before him: bow the knee!',
      '41:44': 'I am Pharaoh; without you no man shall lift hand or foot in all Egypt.',
      '41:45': 'Pharaoh names him Zaphnath-paaneah, and gives him Asenath, daughter of Potipherah priest of On, to wife.',
      '41:46': 'Joseph is thirty when he stands before Pharaoh; he goes out through all the land.',
      '41:47': 'In the seven years of plenty the earth brings forth by handfuls.',
      '41:48': 'He gathers the food of the seven years into the cities: bearers carry grain into the granaries.',
      '41:49': 'He gathers grain like the sand of the sea, so much that he stops counting.',
      '41:50': 'Before the famine Asenath bears him two sons.',
      '41:51': 'He names the firstborn Manasseh: God has made me forget all my toil and my father’s house.',
      '41:52': 'The second Ephraim: God has made me fruitful in the land of my affliction.',
      '41:53': 'The seven years of plenty end; the fields lie bare under a white sun.',
      '41:54': 'The seven years of famine begin, as Joseph said; there is famine in every land, but in Egypt there is bread.',
      '41:55': 'The famished people cry to Pharaoh for bread: go to Joseph, and do what he tells you.',
      '41:56': 'The famine is over the face of the earth; Joseph opens the storehouses and sells to the Egyptians.',
      '41:57': 'And all countries come to Egypt to Joseph to buy grain, for the famine is sore in every land.',
    },

    setup(k) {
      return { river: paintRiver(k), riverMem: {}, hall: paintHall(k), hallMem: {}, gran: paintGranaries(k) };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyName(n), where === 'river' ? 150 : where === 'hall' ? 20 : 140, 3);
      f.haze = 0.09; f.wash = 0.65;
      if (where === 'river') river(f, s, A, t, v, n); else if (where === 'hall') hall(f, s, A, t, v, n); else granaries(f, s, A, t, v, n);
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'river') D.haze(f, t, 150, 230, A.retell ? 0xe0e0e8 : 0xe8f0c8, 0.5, 0.03);
      if (A.where === 'granaries' && A.famine) D.haze(f, t, 130, 200, 0xfff0c8, 0.5, 0.06);
    },
  });
})(globalThis.Diorama);
