// Genesis 37. In the vale of Hebron Israel loves Joseph best, the son of his old age, and makes him a
// coat of many colours; his brothers hate him for it. Joseph dreams: a field of sheaves where his stands
// up and theirs bow down to it; then the sun, the moon and eleven stars bowing to him. Sent to find his
// brothers, he wanders the fields of Shechem and finds them at Dothan. They see him coming, strip him of
// the coat and throw him into an empty pit, sit down to eat, and sell him for twenty pieces of silver to
// a caravan of Ishmaelites going down to Egypt with spices. Reuben finds the pit empty. The coat, dipped
// in a goat's blood, is brought to Jacob at dusk, and he will not be comforted.
// Its own: the coat and the pit. One bright garment of bands of colour among plain ones, a dream field
// of gold sheaves bowing, and the dark round mouth of a cistern close in front of us on the Dothan road.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 4 || (n >= 10 && n <= 14) || (n >= 31 && n <= 35) ? 'vale' : n <= 9 ? 'dream' : 'dothan');

  const SKIES = {
    day: { cols: [0x6c9cd0, 0x9cbcd8, 0xdce0d4, 0xf0ecd8, 0xf8f4e4], amb: [1.08, 1.04, 0.96] },
    dreamgold: { cols: [0xc89a60, 0xe8b870, 0xf8d490, 0xfce4a8, 0xfff0c8], amb: [1.14, 1.02, 0.84] },
    dreamnight: { cols: [0x140c38, 0x2a1a56, 0x4a2a6a, 0x7a4070, 0xa05a6a], amb: [0.66, 0.56, 0.72] },
    evening: { cols: [0x404c8e, 0x806c9a, 0xd8887a, 0xf0a46c, 0xfcc484], amb: [0.96, 0.8, 0.7] },
    noon: { cols: [0x6694cc, 0x98b8d4, 0xe4e0cc, 0xf6ead0, 0xfcf2e0], amb: [1.12, 1.06, 0.96] },
    dusk: { cols: [0x1e2452, 0x3a3060, 0x6a3a58, 0x9a4a4a, 0xb85e46], amb: [0.72, 0.58, 0.6] },
  };
  const skyName = (n) => (n <= 4 ? 'day' : n <= 8 ? 'dreamgold' : n === 9 ? 'dreamnight' : n <= 11 ? 'evening' : n <= 14 ? 'day' : n <= 30 ? 'noon' : n <= 35 ? 'dusk' : 'evening');
  const COAT = [0xb8483a, 0xd8a048, 0xe8d8b0, 0x5a8a50, 0x3a5a90, 0xc87850];
  // the coat of many colours, over a person drawn at `scale` around (x, y): bands of colour down it
  function coat(P, x, y, dir, scale, pose, bloody) {
    const S = D.scaled(P.as('coat'), x, y, scale), drop = pose === 'kneel' ? 6 : 0;
    for (let dy = -18 + drop; dy <= -4; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (pose === 'kneel' && dy > -4) continue;
      let c = COAT[Math.floor((dy + 18) / 2.3) % COAT.length];
      if (dx === -3) c = mixc(c, 0x000000, 0.3); else if (dx === 3) c = mixc(c, 0xffffff, 0.25);
      if (bloody && h2(dx + 9, dy + 30) > 0.55) c = 0x6a1418;
      S.put(x + dir * dx, y + dy, c);
    }
  }

  // ================================================================ the vale of Hebron (37:1-4, 10-14, 31-35)
  const AWNING = [110, 330], FEET = 232;
  function paintVale(k) {
    const far = k.layer(560, 60);
    D.paintRange(far, { ridge: D.ridge(541, 22, 18, 80, 0.4), cols: [0xb8c0a4, 0x9caa8c, 0x849476, 0x6e7e62], foot: 0xd0d4bc, strata: 6, grain: 24, seed: 541 });
    const land = k.layer(560, 130);
    D.paintLand(land, { top: 140, line: (x) => 150 + Math.sin(x / 60) * 4, seed: 542, cols: [0xd0c8a0, 0xbcb488, 0xa4a070, 0x8c8a5c, 0x74744c], marks: [['grass', 18, [0xd0cc90, 0x9c9a60, 0x5c5c40]], ['stone', 6, [0xf0e8d4, 0xc0b49c, 0x847864]]] });
    // the awning Jacob sits under: woven cloth on poles, its shade on the ground
    const awn = k.layer(260, 90);
    for (let x = 0; x < 260; x++) { const sag = Math.sin(x / 260 * Math.PI) * 6; for (let y = 0; y < 12 + sag; y++) awn.put(x, y, y > 9 + sag ? 0x2e2228 : (Math.floor(x / 10) + Math.floor(y / 4)) % 2 ? 0x8a3a30 : 0xe0c08c); }
    for (const px of [4, 128, 254]) for (let y = 8; y < 90; y++) awn.put(px, y, PAL.wood[2]);
    const olives = [0, 1, 2].map((i) => D.paintPlant(k, 'oak', 543 + i, 0.8 + i * 0.15, [0xc8ccb0, 0x9ca88c, 0x748468, 0x56644e, 0x3c4838]));
    return { far, land, awn, olives };
  }
  const VALE_START = { jacob: 200, joseph: 260, b1: 380, b2: 410, b3: 440, b4: 470, rachel: 140 };
  function valeCast(n, v) {
    const at = {};
    const old = true;
    at.jacob = { person: 'jacob', old, x: 200, dir: 1, scale: 3, y: FEET + 6, pose: n >= 31 ? (n === 34 || n === 35 ? 'sit' : 'stand') : 'sit', look: n === 11 ? 'down' : n >= 33 ? 'down' : 'ahead', hand: n === 3 ? [9, -16] : n === 10 ? [8, -14] : n === 13 || n === 14 ? [8, -14] : n === 33 ? [6, -20] : null };
    if (n <= 4 || (n >= 10 && n <= 14)) at.joseph = { person: 'son2', x: n === 14 ? 330 : n === 2 ? 240 : 270, dir: n === 14 ? 1 : -1, hand: n === 2 ? [8, -14] : null, scale: 3, y: FEET + 10, smile: n === 3, look: n === 10 ? 'down' : 'ahead', hold: n === 14 ? 'staff' : undefined };
    // the brothers, apart, looking at the coat (37:2-4, 37:10-11)
    if (n <= 4 || n === 10 || n === 11) ['son', 'jubal', 'cainan', 'jabal'].forEach((who, i) => { at[`b${i + 1}`] = { person: who, x: 380 + i * 26 + (i % 2) * 6, dir: -1, scale: 3, y: FEET + (i % 2) * 10, look: n === 4 || n === 11 ? 'ahead' : 'down', hand: n === 4 && i === 1 ? [7, -16] : null, hold: i === 0 ? 'staff' : undefined }; });
    if (n === 12) ['son', 'jubal', 'cainan', 'jabal'].forEach((who, i) => { at[`b${i + 1}`] = { person: who, x: 520 + i * 20, dir: 1, scale: 3, y: FEET + (i % 2) * 10, hold: 'staff' }; });
    // the coat brought back (37:32-33), his sons and daughters coming to comfort him (37:35)
    if (n >= 32) { at.b1 = { person: 'son', x: 290, dir: -1, scale: 3, y: FEET + 8, hand: n === 32 ? [8, -12] : null, look: 'down' }; at.b2 = { person: 'jubal', x: 330, dir: -1, scale: 3, y: FEET, look: 'down' }; }
    if (n === 35) { at.b3 = { person: 'daughter', x: 150, dir: 1, scale: 3, y: FEET + 2, hand: [8, -12] }; at.b4 = { person: 'cainan', x: 370, dir: -1, scale: 3, y: FEET + 12, look: 'down' }; }
    return at;
  }
  function vale(f, s, A, t, v, n, night) {
    f.camera(0);
    if (n >= 31) D.overcast(f); else D.shine(f, n >= 10 && n <= 11 ? 440 : 380, n >= 10 && n <= 11 ? 120 : 30, { r: 11, halo: 70 });
    D.drawStars(f, t, A.stars, night);
    const V = A.vale;
    f.layer(V.far, 0.3, { x: -40, y: 96 });
    f.layer(V.land, 1, { x: -40, y: 140 });
    D.place(f, V.olives[0], 40, 160); D.place(f, V.olives[1], 470, 170); D.place(f, V.olives[2], 300, 150);
    D.place(f, V.awn, (AWNING[0] + AWNING[1]) / 2, FEET + 2, { flat: true });
    const P = f.at(1);
    const at = D.drawCast(f, s, A.valeMem, valeCast(n, v), VALE_START, { walk: () => ({ pace: 50, max: 4 }), wind: 0.6 });
    // the coat on Joseph (37:3 on), and in Jacob's hands as he makes it (37:3) and when it comes back torn and bloody (37:32-35)
    if (at.joseph && n !== 3) coat(P, Math.round(at.joseph.x), at.joseph.y, n === 14 ? 1 : -1, 3, 'stand', false);
    if (n === 3 && at.joseph) coat(P, Math.round(at.joseph.x), at.joseph.y, -1, 3, 'stand', false);
    if (n >= 32 && at.jacob) {
      const x = Math.round(at.jacob.x) + 24, y = at.jacob.y - 30;
      const C = D.scaled(P.as('coat'), x, y, 3);
      for (let dy = 0; dy < 8; dy++) for (let dx = 0; dx < 6; dx++) C.put(x + dx, y + dy, h2(dx, dy + 3) > 0.6 ? 0x6a1418 : COAT[(dy >> 1) % COAT.length]);
    }
    // sackcloth and torn clothes (37:34)
    if (n >= 34 && at.jacob) { const S = D.scaled(P.as('jacob'), Math.round(at.jacob.x), at.jacob.y, 3); for (let dy = -12; dy <= -6; dy++) for (let dx = -3; dx <= 3; dx++) S.put(Math.round(at.jacob.x) + dx, at.jacob.y + dy + 3, (dx + dy) % 3 ? 0x6a5a48 : 0x544636); }
    A.grief = n >= 33 ? 1 : 0;
  }

  // ================================================================ the dreams (37:5-9)
  function dream(f, s, A, t, v, n, night) {
    f.camera(0);
    D.overcast(f);
    D.drawStars(f, t, A.stars, n === 9 ? 1 : 0);
    const P = f.at(1);
    // the field of sheaves: stubble running to a low horizon of light
    for (let y = 170; y < 270; y++) for (let x = 0; x < 480; x++) P.put(x, y, (x * 3 + y * 7) % 11 === 0 ? 0x7a5a34 : y < 172 ? 0xd8b070 : (x + y) % 5 === 0 ? 0x8a6a3c : 0xa07c48);
    const stand = s.track('sheafUp', n >= 7 ? 1 : 0, 2), bow = s.track('bow', n >= 7 ? 1 : 0, 3);
    // eleven sheaves round one, which rises and stands; then they bow to it (37:7)
    const sheaf = (x, y, lean, k, glow) => { const S = D.scaled(P.as(glow ? 'sheaf' : 'sheaves'), x, y, 3); for (let j = 0; j < 14; j++) { const off = Math.round(lean * j * 0.3); for (let i = -2 - (j > 9 ? 1 : 0); i <= 2 + (j > 9 ? 1 : 0); i++) { const c = j === 6 ? 0x5a3a1c : i < -1 ? 0xb88838 : (i + j) % 3 === 0 ? 0xd8a848 : glow ? 0xfff0a0 : 0xf4d070; if (glow) S.glow(x + i + off, y - j, D.rgb(c), 1); else S.put(x + i + off, y - j, c); } } };
    if (n <= 8) {
      for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2, x = 240 + Math.round(Math.cos(a) * 130), y = 236 + Math.round(Math.sin(a) * 26); sheaf(x, y, Math.sign(240 - x) * bow * 0.8, 1, false); }
      sheaf(240, 238 - Math.round(stand * 8), 0, 1, stand > 0.5);
      if (stand > 0.5) f.light(240, 200, 90, stand * 0.6, 1);
      // Joseph telling it, and his brothers (37:5-6, 37:8)
      const at = { joseph: { person: 'son2', x: 100, dir: 1, scale: 2, y: 262, hand: n === 6 || n === 7 ? [7, -16] : null, smile: n === 7 } };
      if (n === 8 || n === 5) at.b1 = { person: 'jubal', x: 400, dir: -1, scale: 2, y: 262, hand: n === 8 ? [8, -16] : null };
      D.drawCast(f, s, A.dreamMem, at, { joseph: 100, b1: 400 }, { wind: 0.4 });
      if (A.dreamMem.josephSeen) coat(P, Math.round(A.dreamMem.joseph ?? 100), 262, 1, 2, 'stand', false);
    } else {
      // the sun, the moon and eleven stars bowing (37:9)
      const lower = s.track('lowered', n === 9 ? 1 : 0, 4);
      const G = f.at(1, { shadow: false }).as('vision');
      for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) if (dx * dx + dy * dy <= 81) G.glow(140 + dx, 90 + lower * 40 + dy, [1, 0.86, 0.4], 1);
      for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) if (dx * dx + dy * dy <= 49 && (dx - 3) ** 2 + dy * dy > 30) G.glow(340 + dx, 90 + lower * 40 + dy, [0.9, 0.92, 1], 1);
      for (let i = 0; i < 11; i++) { const x = 60 + i * 36, y = 60 + Math.round(Math.sin(i / 10 * Math.PI) * -10) + Math.round(lower * (60 + (i % 3) * 6)); for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) G.glow(x + dx, y + dy, [1, 0.96, 0.8], 1); }
      sheaf(240, 236, 0, 1, true);
      f.light(240, 200, 120, 0.6, 1);
    }
  }

  // ================================================================ Dothan (37:15-30, 36)
  const PIT = [250, 236], ROAD = 168;
  function paintDothan(k) {
    const far = k.layer(700, 60);
    D.paintRange(far, { ridge: D.ridge(551, 26, 18, 90, 0.4), cols: [0xc0c4a8, 0xa4ac90, 0x8c967a, 0x768266], foot: 0xd8dcc4, grain: 26, seed: 551 });
    const land = k.layer(700, 140);
    D.paintLand(land, { top: 130, line: (x) => 138 + Math.sin(x / 70) * 5, seed: 552, swell: 0.7, cols: [0xd0c89c, 0xbcb484, 0xa4a06c, 0x8c8a58, 0x747448],
      marks: [['grass', 20, [0xd0cc90, 0x9c9a60, 0x5c5c40]], ['stone', 8, [0xf0e8d4, 0xc0b49c, 0x847864]]],
      over: (x, y) => D.trail(x, y, ROAD + Math.sin(x / 90) * 4, 4, [0xe8dcbc, 0xd8c8a8], 553) });
    // the cistern: a round mouth cut in the rock, its lip worn smooth
    const pit = k.layer(160, 60);
    for (let y = 0; y < 60; y++) for (let x = 0; x < 160; x++) {
      const r = ((x - 80) / 72) ** 2 + ((y - 30) / 26) ** 2, inner = ((x - 80) / 52) ** 2 + ((y - 30) / 17) ** 2;
      if (r > 1) continue;
      pit.put(x, y, inner < 1 ? (y < 30 - 17 * Math.sqrt(Math.max(0, 1 - ((x - 80) / 52) ** 2)) + 6 ? 0x4a3a34 : 0x140e10) : y < 30 ? (r > 0.85 ? 0xb8a890 : 0xe0d4bc) : r > 0.85 ? 0x7a6c5c : 0xc8b8a0);
    }
    return { far, land, pit };
  }
  const DOT_START = { joseph: 40, man: 120, reuben: 330, judah: 360, b1: 390, b2: 420, b3: 450 };
  function dothanCast(n, v) {
    const at = {};
    const bros = ['reuben', 'judah', 'b1', 'b2', 'b3'], looks = ['son', 'jabal', 'jubal', 'cainan', 'son2'];
    // Joseph wandering and asking (37:15-17), coming over the field (37:18-22), stripped and thrown down (37:23-24)
    if (n >= 15 && n <= 17) at.joseph = { person: 'son2', x: n === 17 ? 200 : 110, dir: 1, scale: 3, y: 228, hand: n === 16 ? [7, -14] : null, look: n === 15 ? 'down' : 'ahead', hold: 'staff' };
    if (n === 15 || n === 16 || n === 17) at.man = { person: 'jabal', x: 170, dir: -1, scale: 3, y: 222, hand: n === 17 ? [9, -16] : null, old: true };
    if (n === 17) delete at.man;
    if (n >= 18 && n <= 22) at.joseph = { person: 'son2', x: 60 + (n - 18) * 20, dir: 1, scale: 2, y: ROAD + 2, hold: 'staff' };
    if (n === 23) at.joseph = { person: 'son2', x: PIT[0] - 50, dir: 1, scale: 3, y: 230, look: 'down' };
    // the brothers
    if (n >= 18) bros.forEach((key, i) => {
      if (n >= 29 && key !== 'reuben' && n !== 30) return;
      const sit = n === 25;
      at[key] = { person: looks[i], x: n === 23 ? PIT[0] - 20 + i * 26 : n === 24 ? PIT[0] + 60 + i * 22 : n >= 25 && n <= 28 ? 330 + i * 22 : n >= 29 ? PIT[0] + 40 + i * 22 : 320 + i * 26, dir: -1, scale: 3, y: 226 + (i % 2) * 10, pose: sit ? 'sit' : 'stand', hand: null, look: 'ahead' };
    });
    if (n === 19 && at.b1) at.b1.hand = [8, -14];
    if (n === 20 && at.b2) at.b2.hand = [6, -20];
    if ((n === 21 || n === 22) && at.reuben) at.reuben.hand = [8, -12];
    if (n === 23 && at.b1) at.b1.hand = [8, -12];
    if (n === 25) for (const k of bros) if (at[k]) at[k].look = 'up';
    if (n === 26 || n === 27) { at.judah.hand = n === 26 ? [8, -14] : [6, -20]; at.judah.pose = 'stand'; }
    if (n === 29) Object.assign(at.reuben, { x: PIT[0] + 30, look: 'down', hand: [3, -20] });
    if (n === 30) Object.assign(at.reuben, { x: 320, hand: [6, -20], look: 'ahead' });
    return at;
  }
  function dothan(f, s, A, t, v, n) {
    f.camera(s.track('dotCam', n <= 17 ? 0 : n <= 22 ? 0 : n === 36 ? 200 : 40, 4));
    D.shine(f, n === 36 ? 440 : 380, n === 36 ? 110 : 26, { r: 11, halo: 70 });
    const T = A.dot;
    f.layer(T.far, 0.3, { x: -40, y: 92 });
    f.layer(T.land, 1, { x: -40, y: 130 });
    const P = f.at(1);
    // the brothers' flocks grazing on the far side (37:17)
    for (let i = 0; i < 12; i++) D.creature(P, 'sheep', 340 + (i * 29) % 220, 150 + (i * 7) % 16, { dir: i % 2 ? 1 : -1, pose: 'graze' });
    // the caravan of Ishmaelites from Gilead with spices, balm and myrrh, going down to Egypt (37:25-28, 36)
    const cara = n >= 25 && n <= 28 ? (n === 25 ? 0.4 + clamp(v / 8, 0, 1) * 0.2 : n <= 27 ? 0.6 : 0.62) : n === 36 ? 1.4 : -1;
    const cpos = s.track('caravan', cara, 4);
    if (cara >= 0 || cpos > 0.05) for (let i = 0; i < 4; i++) { const x = Math.round(700 - cpos * 500 + i * 40), y = ROAD + 2; if (x < -40 || x > 760) continue; D.camel(P, x, y, { pose: n === 28 ? 'stand' : 'walk', dir: -1, frame: t * 3 + i, load: i + 3, t }); if (i === 0) D.person(D.scaled(P, x + 26, y, 2), x + 26, y, { who: 'jubal', figure: 'crowd', cloth: [0xe8e0c8, 0x4a6a9a, 0x2a3a5a], dir: -1, pose: 'walk', frame: t * 3, hold: 'staff' }); }
    // Joseph sold (37:28): lifted out, the silver counted, led away with the camels
    if (n === 28) { const G = P.as('silver'); for (let i = 0; i < 6; i++) G.glow(PIT[0] + 104 + (i % 3) * 3, 220 - (i >> 1) * 2, [0.92, 0.94, 1], 1); D.person(D.scaled(P, PIT[0] + 150, ROAD + 6, 2), PIT[0] + 150, ROAD + 6, { who: 'son2', figure: 'joseph', dir: -1, look: 'down' }); }
    if (n === 36) { const x = Math.round(700 - cpos * 500 + 70); if (x > -20) D.person(D.scaled(P, x, ROAD + 6, 2), x, ROAD + 6, { who: 'son2', figure: 'crowd', dir: -1, pose: 'walk', frame: t * 3, look: 'down' }); }
    // the pit, close in front of us
    D.place(f, T.pit, PIT[0], PIT[1] + 30, { flat: true });
    // Joseph at the bottom of it, his face turned up (37:24-27)
    if (n >= 24 && n <= 27) { const J = D.scaled(P.as('joseph'), PIT[0] - 2, PIT[1] + 8, 2), x = PIT[0] - 2, y = PIT[1] + 8; for (let dy = -4; dy <= 0; dy++) for (let dx = -2; dx <= 2; dx++) J.put(x + dx, y + dy, dy === -4 ? 0x3a2a24 : 0xb47a58); J.put(x - 3, y - 6, 0xb47a58); J.put(x + 3, y - 6, 0xb47a58); f.light(PIT[0], PIT[1] + 4, 30, 0.5, 1); }
    const at = D.drawCast(f, s, A.dotMem, dothanCast(n, v), DOT_START, { walk: (k) => (k === 'joseph' && n === 23 ? { pace: 60, max: 2 } : { pace: 50, max: 4 }), wind: 0.6 });
    // the coat: on Joseph until stripped (37:23), then in a brother's hands, then dipped in blood (37:31)
    if (at.joseph && n <= 22) coat(P, Math.round(at.joseph.x), at.joseph.y, 1, n >= 18 ? 2 : 3, 'stand', false);
    if (n >= 23 && n <= 30 && at.b1) { const x = Math.round(at.b1.x) - 22, y = at.b1.y - 30, C = D.scaled(P.as('coat'), x, y, 3); for (let dy = 0; dy < 8; dy++) for (let dx = 0; dx < 5; dx++) C.put(x + dx, y + dy, COAT[(dy >> 1) % COAT.length]); }
    if (n === 23 && at.joseph) { const S = D.scaled(P.as('joseph'), Math.round(at.joseph.x), at.joseph.y, 3); for (let dy = -18; dy <= -5; dy++) for (let dx = -3; dx <= 3; dx++) S.put(Math.round(at.joseph.x) + dx, at.joseph.y + dy, dx === -3 ? 0xb0a080 : 0xe8dcc0); }
  }

  D.scene({
    id: 'joseph',
    textArea: 'top',
    verses: {
      '37:1': 'Jacob dwells in Canaan, in the vale of Hebron, where his father was a stranger; he sits in the shade of his awning.',
      '37:2': 'Joseph, seventeen, feeds the flock with his brothers, and brings their father an evil report of them.',
      '37:3': 'Israel loves Joseph more than all his sons, the son of his old age, and makes him a coat of many colours.',
      '37:4': 'His brothers see it; they hate him, and cannot speak a kind word to him.',
      '37:5': 'Joseph dreams a dream and tells his brothers, and they hate him the more.',
      '37:6': 'Hear this dream I have dreamed:',
      '37:7': 'we were binding sheaves in the field; my sheaf rose and stood upright, and your sheaves stood round and bowed to it.',
      '37:8': 'Shall you reign over us? They hate him yet more for his dreams and his words.',
      '37:9': 'He dreams another: the sun, the moon and eleven stars bow down to me.',
      '37:10': 'He tells it to his father too, who rebukes him: shall I and your mother and your brothers bow to you?',
      '37:11': 'His brothers envy him; but his father keeps the saying in mind.',
      '37:12': 'His brothers go off to feed their father’s flock at Shechem.',
      '37:13': 'Israel calls Joseph: go to your brothers at Shechem. Here I am.',
      '37:14': 'Go and see if it is well with them and the flock, and bring me word. Joseph sets out with his staff.',
      '37:15': 'Noon in the fields. A man finds him wandering: what are you looking for?',
      '37:16': 'I am looking for my brothers; where are they feeding the flock?',
      '37:17': 'They have gone; I heard them say, let us go to Dothan. He points the way, and Joseph follows them there.',
      '37:18': 'They see him far off on the road, and before he comes near they plot to kill him.',
      '37:19': 'Here comes this dreamer.',
      '37:20': 'Come, let us kill him and throw him into a pit, and say a wild beast ate him; we shall see what becomes of his dreams.',
      '37:21': 'Reuben hears it and holds them back: let us not take his life.',
      '37:22': 'Shed no blood; throw him into this pit in the wilderness, but lay no hand on him. He means to bring him back.',
      '37:23': 'Joseph comes to them; they strip him of his coat, the coat of many colours.',
      '37:24': 'They throw him into the pit. It is empty; there is no water in it.',
      '37:25': 'They sit down to eat bread, and look up: a caravan of Ishmaelites from Gilead, camels laden with spice, balm and myrrh, going down to Egypt.',
      '37:26': 'Judah says: what profit is it to kill our brother and hide his blood?',
      '37:27': 'Let us sell him to the Ishmaelites; he is our brother, our flesh. They agree.',
      '37:28': 'They draw Joseph up out of the pit and sell him for twenty pieces of silver; he is taken away with the camels toward Egypt.',
      '37:29': 'Reuben comes back to the pit, and Joseph is not in it; he tears his clothes.',
      '37:30': 'He goes back to his brothers: the boy is gone; and I, where shall I go?',
      '37:31': 'Dusk in the vale. They kill a kid of the goats, and dip the coat in its blood.',
      '37:32': 'They bring the coat of many colours to their father: we found this. Is it your son’s coat?',
      '37:33': 'He knows it: my son’s coat; a wild beast has devoured him; Joseph is torn to pieces.',
      '37:34': 'Jacob tears his clothes, puts sackcloth on his loins, and mourns his son many days.',
      '37:35': 'All his sons and daughters rise to comfort him; he will not be comforted: I will go down to the grave mourning for my son.',
      '37:36': 'Far off, the Midianites go on down to Egypt, and sell Joseph to Potiphar, captain of Pharaoh’s guard.',
    },

    setup(k) {
      return { vale: paintVale(k), valeMem: {}, dreamMem: {}, dot: paintDothan(k), dotMem: {}, stars: D.makeStars(220, 600, 160) };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      const { night } = D.daylight(f, s, SKIES, skyName(n), where === 'vale' ? 140 : where === 'dream' ? 170 : 130, 3);
      f.haze = 0.09; f.wash = 0.65;
      if (where === 'vale') vale(f, s, A, t, v, n, night); else if (where === 'dream') dream(f, s, A, t, v, n, night); else dothan(f, s, A, t, v, n);
      A.where = where; A.n = n;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'dream') D.particles(t, 0.05, 5, (i, age, k) => f.add(h2(i, 1) * 480, 260 - age * 30, 0.5 * (1 - k), 0.4 * (1 - k), 0.15 * (1 - k)));
      if (A.where === 'dothan') D.haze(f, t, 130, 160, 0xfff4dc, 0.3, 0.03);
    },
  });
})(globalThis.Diorama);
