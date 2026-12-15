// Genesis 35. Under the oak at Shechem Jacob's household gives up its strange gods and earrings, and
// he buries them; they go up to Bethel with the terror of God on the cities round them. There, seen
// from the foot of the hill, he builds an altar on the summit; Rebekah's nurse Deborah is buried under
// the oak below it; God appears again, names him Israel, and he sets up a pillar and pours oil on it.
// On the road to Ephrath Rachel dies in hard labour, naming her son Ben-oni; Jacob calls him Benjamin
// and sets a pillar on her grave by the road. Beyond the tower of Edar the twelve sons are counted. At
// Mamre, under the oak, Isaac dies old and full of days, and Esau and Jacob bury him together.
// Its own: grief and stones by the way. A great oak whose crown roofs the frame, a hill climbed by the
// eye to an altar, a single pillar close at the roadside in a winter dusk, and a shepherds' tower.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 5 || n >= 27 ? 'oak' : n <= 15 ? 'bethel' : n <= 20 ? 'road' : 'edar');

  const SKIES = {
    day: { cols: [0x6c9cd0, 0x9cbcd8, 0xdce0d4, 0xf0ecd8, 0xf8f4e4], amb: [1.08, 1.04, 0.96] },
    storm: { cols: [0x4a5068, 0x6a6a7c, 0x8a8488, 0xa29a94, 0xb4aca0], amb: [0.86, 0.84, 0.84] },
    glory: { cols: [0x6a8ac4, 0xa8b4d0, 0xf0e4c8, 0xfcecc4, 0xfff6dc], amb: [1.14, 1.08, 0.96] },
    winter: { cols: [0x5c6c94, 0x8a92aa, 0xc4bcbc, 0xd8ccc0, 0xe4d8c8], amb: [0.92, 0.9, 0.92] },
    dusk: { cols: [0x242a54, 0x46406a, 0x86607a, 0xb47a74, 0xcc9478], amb: [0.74, 0.66, 0.72] },
    evening: { cols: [0x404c8e, 0x806c9a, 0xd8887a, 0xf0a46c, 0xfcc484], amb: [0.96, 0.8, 0.7] },
    pastoral: { cols: [0x76a4d4, 0xa4c2dc, 0xe0e2d4, 0xf4ecd4, 0xfcf2e0], amb: [1.08, 1.04, 0.96] },
  };
  const skyName = (n) => (n <= 4 ? 'day' : n === 5 ? 'storm' : n <= 8 ? 'day' : n <= 15 ? 'glory' : n <= 17 ? 'winter' : n <= 20 ? 'dusk' : n <= 26 ? 'pastoral' : 'evening');

  // ================================================================ under the oak (35:1-5, 35:27-29)
  const OAK_FEET = 240;
  function paintOak(k) {
    const far = k.layer(560, 50);
    D.paintRange(far, { ridge: D.ridge(481, 22, 14, 90, 0.4), cols: [0xa8b49c, 0x8c9a84, 0x74846e, 0x5e6e5c], foot: 0xc8d0bc, grain: 26, seed: 481 });
    const land = k.layer(560, 120);
    D.paintLand(land, { top: 150, line: (x) => 160 + Math.sin(x / 60) * 3, seed: 482, cols: [0xc8c49c, 0xb4b088, 0x9c9a70, 0x84845c, 0x6c6c4c], marks: [['grass', 22, [0xc8c890, 0x949860, 0x5c6040]], ['stone', 4, [0xf0e8d4, 0xc0b49c, 0x847864]]] });
    // the great oak: its trunk to the left, its crown roofing the top of the frame
    const oak = k.layer(560, 240);
    for (let y = 60; y < 240; y++) { const w = 16 + Math.max(0, y - 200) * 0.6 + Math.max(0, 110 - y) * 0.3; for (let x = -w; x <= w; x++) oak.put(130 + Math.round(x + Math.sin(y / 30) * 4), y, x < -w * 0.5 ? 0x3a2a24 : x > w * 0.5 ? 0x6a5040 : (Math.floor(y / 5) + x) % 7 === 0 ? 0x4a3830 : 0x5a4434); }
    for (const [x0, y0, x1, y1] of [[130, 100, 40, 40], [130, 90, 300, 20], [140, 120, 260, 70], [126, 110, 10, 80]]) oak.line(x0, y0, x1, y1, 0x4a3830, 5);
    for (let i = 0; i < 900; i++) {
      const x = h2(i, 1) * 560, y = h2(i, 2) ** 1.8 * 110, r = 3 + h2(i, 3) * 5;
      if (Math.abs(x - 160) > 360 - y * 1.5) continue;
      oak.ellipse(x, y, r * 1.3, r, (xx, yy) => (yy < y - r * 0.3 ? 0x8aa060 : xx > x + r * 0.4 ? 0x2e4430 : (xx + yy) % 5 === 0 ? 0x3e5838 : 0x5a7848));
    }
    const tent = D.paintTent(k, { w: 120, h: 56, poles: 3, cols: [0x5a4a48, 0x423634, 0x2c2426], stripe: 0x9ab8d8, open: [0.3, 0.7] });
    return { far, land, oak, tent };
  }
  const OAK_START = { jacob: 300, rachel: 380, leah: 410, s1: 440, s2: 460, esau: 520, isaac: 360 };
  function oakCast(n, v) {
    const at = {};
    if (n <= 5) {
      at.jacob = { person: 'jacob', x: n === 4 ? 166 : n === 5 ? 470 : 230, dir: n === 5 ? 1 : 1, scale: 3, y: OAK_FEET + 6, hand: n === 1 ? null : n === 2 ? [8, -16] : n === 3 ? [6, -24] : n === 4 ? [8, -4] : null, pose: n === 4 ? 'work' : 'stand', look: n === 1 || n === 3 ? 'up' : 'ahead', hold: n === 5 ? 'staff' : undefined };
      at.rachel = { person: 'rachel', x: n === 5 ? 420 : n === 4 ? 230 : 330, dir: -1, scale: 3, y: OAK_FEET + 2, hand: n === 4 ? [8, -14] : null, look: n === 4 ? 'down' : 'ahead' };
      at.leah = { person: 'leah', x: n === 5 ? 390 : n === 4 ? 260 : 366, dir: -1, scale: 3, y: OAK_FEET + 12, hand: n === 4 ? [8, -12] : null };
      at.s1 = { person: 'son', x: n === 5 ? 360 : 400, dir: -1, scale: 3, y: OAK_FEET - 4, hand: n === 4 ? [7, -12] : null };
      at.s2 = { person: 'jubal', x: n === 5 ? 330 : 430, dir: -1, scale: 3, y: OAK_FEET + 8 };
      if (n === 5) for (const k of ['rachel', 'leah', 's1', 's2']) at[k].dir = 1;
    } else {
      // Isaac at the end (35:27-29), and his sons burying him
      if (n === 27 || n === 28) at.isaac = { person: 'isaacman', old: true, x: 330, dir: -1, scale: 3, y: OAK_FEET + 2, pose: 'sit', blink: true, hand: n === 27 ? [8, -12] : null };
      if (n === 29 && v < 4) at.isaac = { person: 'isaacman', old: true, x: 330, dir: -1, scale: 3, y: OAK_FEET + 2, pose: 'lie' };
      at.jacob = { person: 'jacob', x: n === 27 ? 240 : n === 29 ? 280 : 280, dir: 1, scale: 3, y: OAK_FEET + 8, old: true, pose: n === 28 ? 'kneel' : 'stand', look: n === 29 ? 'down' : 'ahead', hand: n === 27 ? [8, -14] : null };
      if (n === 29) at.esau = { person: 'esau', x: 390, dir: -1, scale: 3, y: OAK_FEET + 4, old: true, look: 'down' };
    }
    return at;
  }
  function oakPlace(f, s, A, t, v, n) {
    f.camera(0);
    if (n !== 5) D.shine(f, n >= 27 ? 440 : 380, n >= 27 ? 100 : 30, { r: 11, halo: 70 }); else D.overcast(f);
    const O = A.oak;
    f.layer(O.far, 0.3, { x: -40, y: 116 });
    f.layer(O.land, 1, { x: -40, y: 150 });
    if (n >= 27) D.place(f, O.tent, 400, 220);
    const P = f.at(1);
    // the strange gods and the earrings, put into the ground under the oak (35:4)
    if (n === 4) { const G = P.as('idols'), u = clamp(v / 6, 0, 1); P.ellipse(150, OAK_FEET + 2, 16, 4, 0x5a4434); if (u < 0.9) for (let i = 0; i < 4; i++) { G.rect(140 + i * 6, OAK_FEET - 6 + Math.round(u * 8), 4, 8, 0xc8a050); G.glow(142 + i * 6, OAK_FEET - 3 + Math.round(u * 8), [1, 0.84, 0.4], 0.9); } }
    // the sons of Isaac, burying him: the grave's mound under the oak (35:29)
    if (n === 29 && v > 4) { P.ellipse(330, OAK_FEET + 2, 26, 6, 0x6a5040); P.ellipse(330, OAK_FEET, 22, 4, 0x8a6a50); }
    D.drawCast(f, s, A.oakMem, oakCast(n, v), OAK_START, { walk: () => (n === 5 ? { pace: 40, max: 6 } : { pace: 40, max: 4 }), wind: 0.6 });
    f.layer(O.oak, 1, { x: -40, y: 0 });
    // the terror of God on the cities round about (35:5)
    A.terror = s.track('terror', n === 5 ? 1 : 0, 3);
  }

  // ================================================================ Bethel, from below (35:6-15)
  const SUMMIT = [310, 96];
  const slope = (x) => 230 - 134 * Math.exp(-(((x - SUMMIT[0]) / 150) ** 2)) + Math.sin(x / 17) * 2;
  function paintBethel(k) {
    const L = k.layer(560, 270);
    D.paintLand(L, { top: 0, line: (x) => slope(x - 40), seed: 491, swell: 0.4, cols: [0xd8ccbc, 0xc8b8a4, 0xb0a08c, 0x988874, 0x7c6e5e], marks: [['stone', 30, [0xf6eee2, 0xc8bca8, 0x847866]], ['grass', 8, [0xb8b480, 0x8a8c58, 0x5c6040]]] });
    // terraces of pale limestone up the hill
    for (let i = 0; i < 9; i++) { const y = 120 + i * 14; for (let x = 40; x < 560; x++) if (y > slope(x - 40) + 4 && h2(x >> 3, i) > 0.3) { L.put(x, y, 0xf0e6d6); L.put(x, y + 1, 0x9a8c7a); } }
    const oak = D.paintPlant(k, 'oak', 492, 1.9, [0x9aac70, 0x6e8a50, 0x4e6a40, 0x364e32, 0x24382a]);
    return { L, oak };
  }
  function bethel(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 360, 40, { r: 12, halo: 90 });
    f.layer(A.bet.L, 1, { x: -40, y: 0 });
    const P = f.at(1);
    // the altar on the summit (35:7), and the pillar with oil on it (35:14)
    const altar = s.track('betAltar', n >= 7 ? 1 : 0, 2.5), pillar = s.track('betPillar', n >= 14 ? 1 : 0, 2.5);
    if (altar > 0.01) { const Q = f.at(1, { reveal: altar }).as('altar'); for (let i = 0; i < 10; i++) { const row = Math.floor(i / 4), x = SUMMIT[0] - 30 + (i % 4) * 8 + row * 4, y = SUMMIT[1] + 4 - row * 6; Q.ellipse(x, y, 5, 4, (xx, yy) => (yy < y - 1 ? PAL.stone[1] : PAL.stone[2])); } D.fire(Q, t, SUMMIT[0] - 18, SUMMIT[1] - 12, 7, 16, altar); f.light(SUMMIT[0] - 18, SUMMIT[1] - 16, 110, altar * 0.6, 1); }
    if (pillar > 0.01) { const Q = f.at(1, { reveal: pillar }).as('pillar'); Q.rect(SUMMIT[0] + 24, SUMMIT[1] - 30, 10, 34, (x) => (x < SUMMIT[0] + 27 ? 0xfff4e4 : x > SUMMIT[0] + 31 ? 0x6a6068 : 0xc8bcac)); for (let i = 0; i < 4; i++) Q.glow(SUMMIT[0] + 25 + i * 2, SUMMIT[1] - 31, [1, 0.9, 0.6], 0.9); }
    // Deborah's grave under the oak below (35:8): the oak of weeping
    D.place(f, A.bet.oak, 80, 262);
    if (n >= 8) { P.ellipse(110, 258, 22, 5, 0x6a5440); P.ellipse(110, 256, 18, 3, 0x8a7258); }
    // God appears and goes up from him (35:9-13)
    A.glory = s.track('betGlory', n >= 9 && n <= 12 ? 1 : n === 13 ? 0.4 : 0, 3);
    if (A.glory > 0.01) f.light(SUMMIT[0], 40, 220, A.glory * 0.7, 1);
    const ja = { person: 'jacob', x: n <= 6 ? 420 : n === 8 ? 140 : SUMMIT[0] + 6, dir: n === 8 ? -1 : -1, scale: 2, y: n <= 6 ? Math.round(slope(420)) + 4 : n === 8 ? 262 : SUMMIT[1] + 6, pose: n === 8 || (n >= 9 && n <= 12) ? 'kneel' : 'stand', look: n >= 9 && n <= 13 ? 'up' : n === 8 ? 'down' : 'ahead', hand: n === 10 || n === 15 ? [6, -22] : n === 12 ? [9, -8] : n === 14 ? [8, -12] : n === 7 ? [7, -10] : null, old: true };
    if (n === 12) Object.assign(ja, { pose: 'stand', look: 'ahead' });
    const at = { jacob: ja };
    if (n === 8) at.weeper = { person: 'rachel', x: 168, dir: -1, scale: 2, y: 266, look: 'down', hand: [2, -20] };
    if (n === 6) { at.rachel = { person: 'rachel', x: 446, dir: -1, scale: 2, y: Math.round(slope(446)) + 6 }; at.s1 = { person: 'son', x: 410, dir: -1, scale: 2, y: Math.round(slope(410)) + 10 }; }
    D.drawCast(f, s, A.betMem, at, { jacob: 420, weeper: 168, rachel: 470, s1: 500 }, { walk: () => ({ pace: 40, max: 3 }), wind: 0.5 });
  }

  // ================================================================ the road to Ephrath (35:16-20)
  const ROAD_Y = 214, PILLAR = 360;
  function paintRoad(k) {
    const far = k.layer(560, 50);
    D.paintRange(far, { ridge: D.ridge(501, 20, 12, 80, 0.4), cols: [0xb8b0b8, 0xa098a8, 0x888298, 0x746e88], foot: 0xccc4c4, grain: 26, seed: 501 });
    const land = k.layer(560, 120);
    D.paintLand(land, { top: 150, line: 170, seed: 502, cols: [0xc4bcac, 0xb0a894, 0x988e7a, 0x807662, 0x6a604e], marks: [['stone', 14, [0xe8e0d0, 0xb4aa98, 0x7a7064]], ['grass', 6, [0xa8a07c, 0x7c7458, 0x544e40]]],
      over: (x, y) => D.trail(x, y, ROAD_Y + (x - 280) * 0.0, 6 + (y - 170) / 10, [0xd8ccb8, 0xc8b8a0], 503) });
    const tent = D.paintTent(k, { w: 70, h: 36, poles: 3, cols: [0x4a3c3c, 0x342a2c, 0x221c20], stripe: 0xd88a9a, open: [0.35, 0.65] });
    return { far, land, tent };
  }
  function roadPlace(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    D.drawStars(f, t, A.stars, n >= 19 ? 0.4 : 0);
    const R = A.rd;
    f.layer(R.far, 0.3, { x: -40, y: 128 });
    f.layer(R.land, 1, { x: -40, y: 150 });
    const P = f.at(1);
    // the tent pitched by the road for her labour (35:16-18), struck after
    const tent = s.track('rdTent', n >= 16 && n <= 18 ? 1 : 0, 2);
    if (tent > 0.01) D.place(f, R.tent, 200, ROAD_Y - 6, { reveal: tent });
    if (n >= 16 && n <= 18) f.light(200, ROAD_Y - 20, 60, 0.4, 1);
    // her grave by the road, and the pillar on it (35:19-20)
    if (n >= 19) { P.ellipse(PILLAR, 250, 30, 7, 0x6a5e50); P.ellipse(PILLAR, 247, 26, 5, 0x8a7c68); }
    const pillar = s.track('rdPillar', n >= 20 ? 1 : 0, 3);
    if (pillar > 0.01) { const Q = f.at(1, { reveal: pillar }).as('pillar'); Q.rect(PILLAR - 8, 196, 16, 52, 0x3a3238); Q.rect(PILLAR - 7, 197, 14, 50, (x, y) => (x < PILLAR - 3 ? 0xe8e0d4 : x > PILLAR + 3 ? 0x7a7070 : (x + y) % 9 === 0 ? 0x9a9088 : 0xbcb2a6)); }
    const at = {};
    if (n <= 18) {
      at.rachel = { person: 'rachel', x: 230, dir: -1, scale: 3, y: ROAD_Y + 26, pose: n === 16 ? 'sit' : 'lie', look: 'up' };
      at.midwife = { person: 'daughter2', old: true, x: 270, dir: -1, scale: 3, y: ROAD_Y + 20, pose: 'kneel', hand: n === 17 ? [7, -12] : n === 18 ? [6, -16] : [8, -6] };
    }
    at.jacob = { person: 'jacob', old: true, x: n <= 18 ? 320 : n === 19 ? 300 : PILLAR - 40, dir: -1, scale: 3, y: ROAD_Y + 32, pose: n === 19 ? 'kneel' : 'stand', look: 'down', hand: n === 18 ? [8, -16] : n === 20 ? [9, -10] : null, hold: n >= 18 ? 'baby' : undefined };
    if (n === 20) at.jacob.dir = 1;
    D.drawCast(f, s, A.rdMem, at, { rachel: 230, midwife: 270, jacob: 320 }, { walk: () => ({ pace: 30, max: 4 }), wind: 0.8 });
    A.cold = 1;
  }

  // ================================================================ beyond the tower of Edar (35:21-26)
  const TOWER = 380;
  function paintEdar(k) {
    const far = k.layer(560, 50);
    D.paintRange(far, { ridge: D.ridge(511, 20, 10, 100, 0.3), cols: [0xc0c8b0, 0xa8b098, 0x909884, 0x7a8270], foot: 0xd8dcc8, grain: 30, seed: 511 });
    const land = k.layer(560, 120);
    D.paintLand(land, { top: 150, line: 160, seed: 512, cols: [0xc8cc9c, 0xb0b884, 0x98a06c, 0x7e8858, 0x667048], marks: [['grass', 24, [0xc8d090, 0x949c60, 0x5c6440]], ['stone', 4, [0xf0e8d4, 0xc0b49c, 0x847864]]] });
    // the shepherds' tower: rough stone, tapering, a lookout at the top
    const tower = k.layer(60, 110);
    for (let y = 0; y < 110; y++) { const w = 14 + y * 0.1; for (let x = -w; x <= w; x++) tower.put(30 + Math.round(x), y, y < 4 ? 0xe8e0d0 : (Math.floor(y / 6) % 2 ? (x + 3) % 8 === 0 : (x + 7) % 8 === 0) || y % 6 === 0 ? 0x7a7064 : x > w * 0.4 ? 0x8a8074 : 0xbcb2a2); }
    tower.rect(26, 20, 6, 10, 0x2a2224);
    const tent = D.paintTent(k, { w: 120, h: 56, poles: 3, cols: [0x5a4a48, 0x423634, 0x2c2426], stripe: 0x6a9ab8, open: [0.3, 0.7] });
    return { far, land, tower, tent };
  }
  // the twelve, by their mothers (35:23-26)
  const SONS = [['leah', 23, ['son', 'son2', 'jubal', 'cainan', 'jabal', 'enos']], ['rachel', 24, ['son', 'joseph']], ['bilhah', 25, ['son2', 'jubal']], ['zilpah', 26, ['jabal', 'son']]];
  function edar(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 120, 30, { r: 11, halo: 70 });
    const E = A.edar;
    f.layer(E.far, 0.3, { x: -40, y: 120 });
    f.layer(E.land, 1, { x: -40, y: 150 });
    D.place(f, E.tower, TOWER, 196);
    D.place(f, E.tent, 130, 210);
    const P = f.at(1);
    for (let i = 0; i < 10; i++) D.creature(P, 'sheep', 260 + (i % 5) * 26, 186 + (i >> 1) % 3 * 6, { dir: i % 2 ? 1 : -1, pose: 'graze' });
    const at = { jacob: { person: 'jacob', old: true, x: 90, dir: 1, scale: 2, y: 226, look: n === 22 ? 'down' : 'ahead', hand: n >= 23 ? [8, -14] : null } };
    if (n === 22) at.jacob.dir = -1;
    let gx = 170;
    SONS.forEach(([mother, from, looks], g) => {
      if (n < from) return;
      looks.forEach((who, i) => { at[`s${g}_${i}`] = { person: who === 'joseph' ? 'son2' : who, x: gx + i * 16 + (i % 2) * 4, dir: -1, scale: 2, y: 228 + (i % 3) * 8 - (g % 2) * 4, smile: n === from, cloth: who === 'joseph' ? [0xe8c070, 0xc89a48, 0x9a7034] : undefined }; });
      gx += looks.length * 16 + 22;
    });
    const start = {}; for (const k of Object.keys(at)) start[k] = at[k].x;
    A.edarStart = Object.assign(A.edarStart || {}, start);
    D.drawCast(f, s, A.edarMem, at, A.edarStart, { walk: () => ({ pace: 40, max: 3 }), wind: 0.6 });
  }

  D.scene({
    id: 'rachel-tomb',
    textArea: 'top',
    verses: {
      '35:1': 'Under the great oak at Shechem. God says to Jacob: arise, go up to Bethel and make an altar there.',
      '35:2': 'Jacob says to his household: put away the strange gods among you; be clean, change your garments.',
      '35:3': 'Let us go up to Bethel, to the God who answered me in the day of my distress.',
      '35:4': 'They give him all their strange gods and the rings from their ears, and he buries them under the oak.',
      '35:5': 'They set out under a heavy sky; the terror of God is on the cities round them, and no one pursues.',
      '35:6': 'Jacob comes to Luz, Bethel, with all his people; the hill rises above them.',
      '35:7': 'He builds an altar on its summit and calls the place El-beth-el; its fire burns against the sky.',
      '35:8': 'Deborah, Rebekah’s nurse, dies and is buried below Bethel under the oak: the oak of weeping.',
      '35:9': 'God appears to Jacob again on the hill, and blesses him.',
      '35:10': 'Your name is Jacob; no longer: Israel shall be your name.',
      '35:11': 'I am God Almighty: be fruitful and multiply; nations and kings shall come from you.',
      '35:12': 'The land I gave Abraham and Isaac I give to you, and to your seed after you.',
      '35:13': 'God goes up from him in the place where he spoke with him; the light lifts.',
      '35:14': 'Jacob sets up a pillar of stone there, and pours a drink offering and oil on it.',
      '35:15': 'He names the place where God spoke with him Bethel.',
      '35:16': 'A grey winter road, a little way from Ephrath. They pitch a tent; Rachel is in hard labour.',
      '35:17': 'The midwife bends over her: fear not, you will have this son too.',
      '35:18': 'As her soul is departing she names him Ben-oni, son of my sorrow; his father takes him up and calls him Benjamin.',
      '35:19': 'Dusk. Rachel dies, and is buried on the way to Ephrath, which is Bethlehem.',
      '35:20': 'Jacob sets a pillar on her grave, beside the road: the pillar of Rachel’s grave to this day.',
      '35:21': 'Israel journeys on and pitches his tent beyond the shepherds’ tower of Edar.',
      '35:22': 'Reuben lies with Bilhah, his father’s concubine, and Israel hears of it; he turns away. Jacob has twelve sons.',
      '35:23': 'The sons of Leah: Reuben the firstborn, Simeon, Levi, Judah, Issachar and Zebulun.',
      '35:24': 'The sons of Rachel: Joseph and Benjamin.',
      '35:25': 'The sons of Bilhah, Rachel’s maid: Dan and Naphtali.',
      '35:26': 'The sons of Zilpah, Leah’s maid: Gad and Asher. These are the sons of Jacob.',
      '35:27': 'Evening at Mamre, under its oak. Jacob comes home to Isaac his father at Hebron.',
      '35:28': 'Isaac is a hundred and eighty years old; Jacob kneels by him.',
      '35:29': 'Isaac dies, old and full of days; Esau and Jacob bury him together.',
    },

    setup(k) {
      return { oak: paintOak(k), oakMem: {}, bet: paintBethel(k), betMem: {}, rd: paintRoad(k), rdMem: {}, edar: paintEdar(k), edarMem: {}, stars: D.makeStars(160, 600, 100) };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyName(n), { oak: 150, bethel: 120, road: 150, edar: 150 }[where], 3);
      f.haze = 0.09; f.wash = 0.65;
      ({ oak: oakPlace, bethel, road: roadPlace, edar })[where](f, s, A, t, v, n);
      A.n = n; A.where = where;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'oak' && A.terror > 0.01) D.haze(f, t, 110, 170, 0x3a3a4a, A.terror * 0.6, 0.03);
      if (A.where === 'bethel' && A.glory > 0.01) D.shaft(f, t, SUMMIT[0], SUMMIT[1] + 6, A.glory * 0.8, { spread: 60, lean: 0, color: 0xfff6dc });
      if (A.where === 'road') D.particles(t, 0.05, 6, (i, age, k) => f.blend((h2(i, 1) * 520 + age * 20) % 500, 40 + age * 38, 0xf0f0f4, 0.6 * (1 - k)));
    },
  });
})(globalThis.Diorama);
