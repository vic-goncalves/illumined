// Matthew 12:1-21. Down on a path inside the corn, with the ears standing over everyone like the pillars of a hall. The holy place where
// David ate the bread. A cool stone synagogue with one round window, and its beam moving across the floor to a man who hides his hand.
// A sheep in a pit on a green evening hill. Then still water at dusk, with one bent reed in front of everything.
// Its own: the corn as tall as a temple, and the last picture, a reed not broken and a wick not put out.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const placeOf = (n) => (n <= 2 || n === 7 || n === 8 ? 'corn' : n <= 6 ? 'holy' : n === 11 || n === 12 ? 'pit' : n <= 14 ? 'house' : 'water');
  const WHITE = [0xfcf4e0, 0xd0c0a8];
  D.PEOPLE.sabPharA = { ...D.PEOPLE.nahor, cloth: [0x6470a8, 0x444c84, 0x2c305c] };
  D.PEOPLE.sabPharB = { ...D.PEOPLE.terah, cloth: [0x8c4c70, 0x643454, 0x40203c] };
  D.PEOPLE.sabPriest = { ...D.PEOPLE.eleazar, cloth: [0xfcf8ec, 0xe4dcc8, 0xb4aa98] };
  D.PEOPLE.sabHand = { ...D.PEOPLE.jabal, cloth: [0xf0b060, 0xc48040, 0x885434] };
  D.PEOPLE.sabHerd = { ...D.PEOPLE.lot, cloth: [0xf4e4c0, 0xccb08c, 0x94785c] };

  const SKIES = {
    corn: { cols: [0x2c70b4, 0x64a4cc, 0xb0d4d0, 0xf4e8b0, 0xffecac], amb: [1.04, 0.98, 0.84] },
    lord: { cols: [0x7c8cac, 0xccb898, 0xfcd880, 0xffe894, 0xfff4bc], amb: [1.1, 0.98, 0.76] },
    holy: { cols: [0x2c1c28, 0x402430, 0x583038, 0x704040, 0x885048], amb: [0.7, 0.58, 0.5] },
    greater: { cols: [0x2c1c28, 0x402430, 0x583038, 0x704040, 0x885048], amb: [1, 0.86, 0.72] },
    stone: { cols: [0x5ca0cc, 0x94c8dc, 0xd0ece8, 0xf4f8e4, 0xffffff], amb: [0.66, 0.74, 0.88] },
    plot: { cols: [0x0c1430, 0x142044, 0x20305c, 0x304470, 0x405880], amb: [0.36, 0.42, 0.62] },
    field: { cols: [0x4c80b0, 0x8cb4c4, 0xd8d8b0, 0xfcdc88, 0xffeca8], amb: [1, 0.94, 0.8] },
    crowds: { cols: [0x3c4c84, 0x7c749c, 0xcc9498, 0xf8bc88, 0xffe0a0], amb: [0.9, 0.8, 0.82] },
    chosen: { cols: [0x5c6890, 0xa8a0a4, 0xf0cc98, 0xffe49c, 0xfff4c4], amb: [1, 0.92, 0.8] },
    quiet: { cols: [0x14204c, 0x2c3c70, 0x5c6494, 0x9c8ca4, 0xd4b0a8], amb: [0.62, 0.66, 0.88] },
    isles: { cols: [0x405c94, 0x8c94b4, 0xe4b8a8, 0xfcd894, 0xfff0b8], amb: [0.94, 0.86, 0.82] },
  };
  const skyOf = (n) => (n <= 2 ? 'corn' : n <= 5 ? 'holy' : n === 6 ? 'greater' : n <= 8 ? (n === 7 ? 'corn' : 'lord') : n <= 10 || n === 13 ? 'stone' : n <= 12 ? 'field' : n === 14 ? 'plot' : n <= 17 ? 'crowds' : n === 18 ? 'chosen' : n <= 20 ? 'quiet' : 'isles');

  // ---------------------------------------------------------------- inside the corn
  function paintCorn(k) {
    const wall = [0, 1, 2].map(() => k.layer(640, 230)), path = k.layer(560, 80);
    const G = [[0xfff0b0, 0xecc068, 0xc08c44, 0x94683c], [0xffdc78, 0xd09838, 0x94602c, 0x603e28], [0xd89c44, 0x8c5c2c, 0x5c3c28, 0x3a2824]];
    const stalk = (L, x0, foot, tall, size, C, i) => {
      const lean = (h2(i, 801) - 0.5) * 26 * size, at = (u) => [x0 + lean * u * u, foot - tall * u], w = Math.max(1, Math.round(size * 1.3));
      for (let j = 0; j < tall; j++) { const [x, y] = at(j / tall); for (let d = 0; d < w; d++) L.put(x + d, y, (j + i * 13) % 34 < 2 ? C[3] : d === 0 ? C[1] : C[2]); }
      for (let b = 0; b < 2; b++) { const at0 = 0.25 + h2(i, 803 + b) * 0.45, dir = (i + b) % 2 ? 1 : -1, len = (20 + h2(i, 805) * 16) * size; const [bx, by] = at(at0); for (let j = 0; j < len; j++) for (let d = 0; d < Math.max(1, (1 - j / len) * 2.4 * size); d++) L.put(bx + dir * j * 0.85, by - Math.sin((j / len) * 2.5) * 13 * size + d, C[d ? 2 : 1]); }
      const [tx, ty] = at(1), dir = lean >= 0 ? 1 : -1, ear = 24 * size;      // a bearded ear, nodding
      for (let j = 0; j < ear; j++) { const u = j / ear, x = tx + dir * (u * ear * 0.55), y = ty - ear * 0.4 * Math.sin(u * 2.6) + u * u * ear * 0.36, half = size * 3 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.12));
        for (let d = -half; d <= half; d++) L.put(x + d * 0.6, y + d * 0.8, (Math.floor(j / 2) + (d > 0 ? 1 : 0)) % 3 === 0 ? C[2] : d < -half * 0.2 ? C[0] : C[1]);
        if (j % 4 === 0) for (let b = 0; b < 12 * size; b++) L.put(x + dir * b * 0.9, y - b * 0.7, C[0]); }
    };
    const open = [70, 104, 168];                                        // half the width of the way through, at each depth
    [[330, 128, 0.6, 196], [170, 196, 1.05, 216], [64, 226, 1.8, 229]].forEach(([count, tall, size, foot], z) => {
      for (let i = 0; i < count; i++) {
        const u = h2(i, 811 + z), away = 1 - Math.abs(u - 0.5) * 2, x = u * 640, gap = Math.abs(x - 320);
        const low = z === 0 ? 1 : clamp((gap - open[z] * 0.5) / open[z], 0.16, 1); if (z && gap < open[z] * 0.72) continue;
        stalk(wall[z], x, foot, tall * (0.8 + h2(i, 814) * 0.24) * (0.5 + 0.5 * low) * (z === 0 ? 0.72 + (1 - away) * 0.3 : 1), size, G[z], i + z * 1000);
      }
    });
    D.paintLand(path, { top: 190, line: () => 192, bottom: 270, seed: 815, cols: (x, y) => { const d = Math.abs(x - 280) / (44 + (y - 190) * 1.9) + (vnoise(x / 9, y / 4, 816) - 0.5) * 0.5; return d < 1 ? [0xfce0a4, 0xe0b478, 0xb8885c, 0x8c644c] : [0xb08440, 0x805a30, 0x5c4028, 0x3c2c24]; }, marks: [['grass', 9, [0xf4d480, 0xb88c48, 0x74522f]], ['grass', 5, [0xffe48c, 0xc89440, 0x6c4828]]] });
    return { wall, path };
  }
  function corn(f, s, A, t, v, n) {
    const C = A.corn, P = f.at(1), two = { scale: 2 }, cast = {}, lord = s.track('lord', n === 8 ? 1 : 0, 2.6);
    f.camera(0);
    D.shine(f, 240, 96 - lord * 8, { r: 12 + Math.round(lord * 6), halo: 170 });
    D.drift(f, t, A.cloud, 0.1, 1.5, { x: -80, y: 46, reveal: 0.9 });
    const sway = (z) => Math.round(Math.sin(t * 1.05 - z * 0.8) * (1 + z * 0.9) + Math.sin(t * 0.37 + z) * 1.5);
    f.layer(C.wall[0], 1, { x: -80 + sway(0), y: 4 });
    f.layer(C.path, 1, { x: -40, y: 190 });
    f.layer(C.wall[1], 1, { x: -80 + sway(1), y: 14 });
    const J = 240;
    cast.jesus = { ...two, x: n === 1 && v < 0.3 ? 200 : J, y: 240, dir: n === 2 || n === 7 ? 1 : 1, hand: n === 7 && v > 0.8 ? [8, -16] : n === 8 ? [6, -14] : null, look: 'ahead' };
    const pluck = (Q, x, y, d) => { for (let i = 0; i < 9; i++) Q.rect(x + d * i * 0.7, y - i, 2, 1, 0xf4d480); Q.ellipse(x + d * 8, y - 11, 3, 5, 0xffe48c); };
    [['peter', 176, 244, -1], ['john', 142, 252, -1], ['andrew', 206, 230, -1], ['james', 292, 232, 1]].forEach(([w, x, y, d], i) => {
      const eat = n === 1 ? Math.floor((v + i * 0.9) / 1.7) % 2 : 0, wary = n === 2;
      cast[w] = { ...two, x: n === 1 && v < 0.3 ? x - 44 : x, y, dir: wary || n >= 7 ? 1 : d, hand: n === 1 && v > 1.4 ? (eat ? [3, -19] : [8, -19]) : null, look: n === 1 && !eat ? 'up' : 'ahead' };
      if (n === 1 && v > 2) cast[w].held = pluck;
    });
    if (n === 2 || n === 7) { cast.sabPharA = { ...two, x: n === 7 && v > 2.6 ? 352 : 334, y: 246, dir: -1, turban: WHITE, hand: n === 2 && v > 1.4 ? [9, -17] : null, look: n === 7 ? 'down' : 'ahead' }; cast.sabPharB = { ...two, x: 368, y: 252, dir: -1, turban: WHITE, hand: n === 2 && v > 2.6 ? [6, -15] : null, look: n === 7 ? 'down' : 'ahead' }; }
    f.light(J, 210, 110 + lord * 60, 0.3 + lord * 0.7, 1);
    D.drawCast(f, s, A.mem, cast, { jesus: 200, peter: 130, john: 100, andrew: 160, james: 250, sabPharA: 420, sabPharB: 450 }, { fade: 0.8, walk: () => ({ pace: 26, max: 4 }) });
    f.layer(C.wall[2], 1, { x: -80 + sway(2), y: 44 });
    A.lord = lord;
  }

  // ---------------------------------------------------------------- the holy place
  function holy(f, s, A, t, v, n) {
    const H = A.holy, P = f.at(1), two = { scale: 2 }, cast = {};
    f.camera(0);
    const day = s.track('greater', n === 6 ? 1 : 0, 2.6);
    f.layer(H.room, 1);
    D.place(f, H.incense, 258, 222); D.place(f, H.table, 404, 226); D.place(f, H.lampstand, 82, 230);
    D.drawLamps(P, t, 82, 230);
    f.light(82, 160, 170, 0.85 + 0.05 * Math.sin(t * 5), 1); f.light(388, 196, 90, 0.55, 1); f.light(300, 226, 120, 0.7, 1);
    const loaf = (Q, x, y) => { Q.ellipse(x, y - 1, 6, 3, 0xd89450); Q.ellipse(x - 1, y - 2, 4, 1.4, 0xffd890); };
    if (n === 3) { cast.david = { ...two, x: v < 0.3 ? 178 : 262, y: 250, dir: 1, look: v > 2.6 ? 'down' : 'ahead', hand: v > 2.6 ? [3, -13] : null }; [['jonathan', 40], ['joshua', 76], ['gideon', 110]].forEach(([w, d], i) => { cast[w] = { ...two, x: (v < 0.3 ? 170 : 250) - d, y: 244 + (i % 2) * 10, dir: 1, look: 'down' }; }); cast.sabPriest = { ...two, x: 356, y: 246, dir: -1, turban: WHITE }; }
    if (n === 4) { cast.david = { ...two, x: 306, y: 250, dir: v > 4 ? -1 : 1, hand: v > 1.6 ? (v > 5 ? [3, -19] : [8, -14]) : null }; if (v > 1.6) cast.david.held = loaf; cast.sabPriest = { ...two, x: 344, y: 246, dir: -1, turban: WHITE, hand: [8, -14] }; if (v < 1.6) cast.sabPriest.held = loaf; [['jonathan', 40], ['joshua', 76], ['gideon', 110]].forEach(([w, d], i) => { cast[w] = { ...two, x: 270 - d, y: 244 + (i % 2) * 10, dir: 1, hand: v > 4.4 + i * 0.5 ? [7, -13] : null }; }); }
    if (n === 5) { cast.sabPriest = { ...two, x: 366, y: 244, dir: 1, turban: WHITE, hand: [8, -15], held: loaf }; cast.priest2 = { ...two, person: 'sabPriest', x: v < 0.3 ? 170 : 128, y: 250, dir: -1, turban: WHITE, hand: [7, -20 - (Math.sin(t * 2) > 0 ? 1 : 0)] }; cast.priest3 = { ...two, person: 'sabPriest', x: 226, y: 248, dir: 1, turban: WHITE, hand: [8, -14] }; }
    if (n === 6) { cast.jesus6 = { ...two, person: 'jesus', x: 240, y: 252, dir: 1, fade: 2.4 }; f.light(240, 214, 210, day * 1.1, 1); }
    D.drawCast(f, s, A.mem, cast, { david: 178, jonathan: 130, joshua: 100, gideon: 70, sabPriest: 356, priest2: 170, priest3: 226, jesus6: 240 }, { fade: 0.8, walk: () => ({ pace: 34, max: 3.4 }) });
    A.day = day;
  }

  // ---------------------------------------------------------------- the synagogue
  const EYE = [306, 74, 34];
  function paintHouse(k) {
    const L = k.layer(480, 270), ST = [0xf4f4ec, 0xc0ccd8, 0x8ca0bc, 0x607498, 0x405074, 0x2a3454];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const eye = Math.hypot(x - EYE[0], y - EYE[1]);
      if (eye < EYE[2] && !(Math.abs(x - EYE[0]) < 1.6 || Math.abs(y - EYE[1]) < 1.6 || (eye > 15 && eye < 18))) continue;
      if (y < 208) {
        const c = Math.floor(y / 17), wide = 38 + (c % 3) * 8, xx = x + h2(c, 821) * 60;
        let tone = 1.9 + clamp((eye - 40) / 180, 0, 1) * 2.4 + (h2(Math.floor(xx / wide), c + 822) - 0.5) * 0.7 + (y % 17 === 0 || xx % wide < 1 ? 0.7 : y % 17 === 1 ? -0.3 : 0);
        if (eye < EYE[2] + 9) { const a = Math.atan2(y - EYE[1], x - EYE[0]); tone = eye < EYE[2] + 2 ? 0 : 1.2 + (D.mod(a * 2.6, 1) < 0.08 ? 1.6 : 0) + (eye - EYE[2]) / 14; }
        L.put(x, y, pick(ST, tone, x, y));
      } else { const p = (y - 208) / 62, r = Math.floor(Math.sqrt(p) * 5), wide = 44 + r * 14, u = (x - 200) / (1 + p * 0.4), q = u + (r % 2) * wide / 2; L.put(x, y, pick(ST, 2.8 + p * 0.8 + (h2(Math.floor(q / wide), r + 823) - 0.5) * 0.9 + (D.mod(q, wide) < 1.2 || Math.sqrt(p) * 5 - r < 0.07 ? 0.9 : 0), x, y)); }
    }
    // three tiers of stone bench along the wall
    for (let b = 0; b < 3; b++) for (let y = 0; y < 11; y++) for (let x = 0; x < 480; x++) if (x > 176 + b * 0) L.put(x, 184 + b * 11 + y, y < 3 ? pick(ST, 0.6 + Math.abs(x - 300) / 180, x, y) : pick(ST, 2.4 + y / 9 + (D.mod(x + b * 31, 62) < 1 ? 1 : 0), x, y));
    // columns, near, dark
    for (const [cx, w, d] of [[150, 26, 0], [22, 44, 1], [462, 40, 1]]) for (let y = 0; y < 216 + d * 30; y++) { const up = 216 + d * 30 - y, bulge = up < 12 ? 7 : up < 17 ? 4 : y < 26 ? 9 - y * 0.2 : 0, h = w / 2 + bulge; for (let q = -h; q <= h; q++) { const u = q / h; L.put(cx + q, y, pick(ST, 2.5 + d * 0.7 - (cx < 306 ? u : -u) * 1.7 + (up === 12 || up === 17 || y === 26 ? 1 : 0) + (vnoise((cx + q) / 5, y / 12, 824) - 0.5) * 0.5, cx + q, y)); } }
    return L;
  }
  function house(f, s, A, t, v, n) {
    const P = f.at(1), two = { scale: 2 }, cast = {}, night = n === 14, HX = 214;
    f.camera(0);
    if (!night) D.shine(f, 322, 58, { r: 9, halo: 90 }); else D.moon(f, 316, 70, 0.4, 9);
    f.layer(A.house, 1);
    const bx = s.track('beam', n === 9 ? 330 : n === 10 ? 270 : 230, 4); A.beam = night ? 0 : 1; A.beamX = bx;
    f.warmColor = [1, 0.94, 0.76];
    if (!night) f.light(bx, 236, 100, 1.25, 1); f.light(306, 78, 90, 0.5, 1);
    if (n === 9 || n === 10 || n === 13) {
      [['nahor', 214, 188, 0], ['enos', 246, 200, 1], ['jared', 292, 189, 0], ['laban', 330, 200, 1], ['bethuel', 372, 188, 0], ['noah', 412, 200, 1], ['cainan', 268, 189, 0], ['seth', 352, 190, 0]].forEach(([w, x, y, o], i) => { const w1 = n === 13 && v > 3.4; D.person(D.scaled(P, x, y, 1.25), x, y, { who: w, figure: 'crowd', dir: x > HX ? -1 : 1, pose: 'sit', old: o === 1, look: w1 && i % 2 ? 'up' : 'ahead', hand: w1 && i % 3 === 0 ? [5, -18] : null, blink: (t + i * 0.8) % 4.4 < 0.12 }); });
      cast.hjesus = { ...two, person: 'jesus', x: n === 9 && v < 0.3 ? 60 : 270, y: 250, dir: -1, hand: n === 13 && v > 0.6 && v < 3.4 ? [9, -16] : n === 10 ? null : null };
      const healed = n === 13 && v > 3;
      cast.sabHand = { ...two, x: 206, y: 246, dir: 1, look: healed ? 'up' : 'down', smile: healed, hand: n === 13 && v > 1.6 ? [9, -17] : [2, -12] };
      if (n === 13) f.light(224, 214, 46, clamp(v - 1.8, 0, 1) * 1.1, 1);
      if (n >= 10) { cast.sabPharA = { ...two, x: 326, y: 250, dir: -1, turban: WHITE, hand: n === 10 && v > 0.8 ? [9, -16] : null }; cast.sabPharB = { ...two, x: 360, y: 246, dir: -1, turban: WHITE, look: n === 13 ? 'down' : 'ahead' }; }
    }
    if (night) {
      [['sabPharA', 222, 250, 1], ['sabPharB', 292, 250, -1], ['nahor', 252, 240, 1], ['jared', 322, 244, -1]].forEach(([w, x, y, d], i) => { cast[`c${i}`] = { ...two, person: w, x: v < 0.3 ? x + 60 : x, y, dir: d, turban: WHITE, look: Math.sin(t * 0.8 + i * 1.7) > 0.4 ? 'down' : 'ahead', hand: i < 3 && Math.sin(t * 0.9 + i * 2.2) > 0.2 ? [6, -15] : null }; });
    }
    D.drawCast(f, s, A.mem, cast, { hjesus: 60, sabHand: 206, sabPharA: 330, sabPharB: 366, c0: 282, c1: 352, c2: 312, c3: 382 }, { fade: 0.8, walk: () => ({ pace: 48, max: 4.4 }), wind: 0 });
    if (night) { P.rect(267, 228, 3, 26, 0x6c4a48); P.rect(262, 226, 13, 3, 0xc87850); P.rect(262, 252, 13, 2, 0x4c3440); D.fire(P, t, 268, 226, 3, 10, 1); f.warmColor = [1, 0.6, 0.3]; f.light(268, 214, 120, 0.95 + 0.06 * Math.sin(t * 7), 1); }
  }

  // ---------------------------------------------------------------- the pit
  const SLOPE = (x) => 150 + 62 * D.smooth(clamp((x - 30) / 440, 0, 1)) + Math.sin(x / 37) * 2;
  const PIT = [262, 222];
  function paintPit(k) {
    const far = k.layer(560, 100), land = k.layer(560, 160);
    D.paintRange(far, { ridge: (x) => D.ridge(831, 60, 34, 90, 0.5)(x) - 30 * Math.exp(-(((x - 430) / 60) ** 2)), cols: [0xe0dcc8, 0xb4c4c0, 0x90acb0, 0x7494a0], foot: 0xf4e8b0, grain: 22, seed: 831 });
    D.paintLand(land, { top: 110, line: (x) => SLOPE(x - 40), bottom: 272, seed: 832, cols: [0xece898, 0xb8cc64, 0x84a84c, 0x5c8444, 0x40643c], marks: [['grass', 15, [0xf4f0a8, 0x94b454, 0x406c3c]], ['stone', 0.5, [0xf8f0dc, 0xb8b0a0, 0x787470]]],
      over: (x, y) => { const sx = x - 40, d = Math.hypot((sx - PIT[0]) / 78, (y - PIT[1]) / 27) + (vnoise(x / 7, y / 5, 833) - 0.5) * 0.12; if (d > 1.1) return null; if (d > 1) return y < PIT[1] ? 0xf4e4a0 : 0x5c4a34; const side = (sx - PIT[0]) / 78, dep = (y - PIT[1]) / 27; return pick([0xd8a06c, 0xa87050, 0x744c44, 0x483440, 0x2a2030], 1.4 - side * 0.9 + (dep + 1) * 1.4 + (vnoise(x / 4, y / 9, 834) - 0.5) * 1.4 + (Math.floor(y + side * 6) % 7 === 0 ? 0.6 : 0), x, y); } });
    return { far, land, tree: D.paintPlant(k, 'oak', 835, 1.25, [0xf4e884, 0xbcc858, 0x84a044, 0x587c3c, 0x3c5c34]) };
  }
  function pit(f, s, A, t, v, n) {
    const Q = A.pit, P = f.at(1), up = n === 12 ? 1 : clamp((v - 2.6) / 3.2, 0, 1), lift = D.smooth(up);
    f.camera(0);
    D.shine(f, 360, 88, { r: 11, halo: 150 });
    f.layer(Q.far, 1, { x: -40, y: 88 }); f.layer(Q.land, 1, { x: -40, y: 110 });
    D.place(f, Q.tree, 76, SLOPE(76) + 10);
    D.windGrass(P, t, [0, 480, 170, 266], [0xf8f4b0, 0x94b454], { count: 80, seed: 836, on: (x, y) => y > SLOPE(x) + 8 && Math.hypot((x - PIT[0]) / 92, (y - PIT[1]) / 34) > 1 });
    D.drawFlock(f, t, 'sheep', 9, [384, 470, 206, 232], { seed: 837, scale: 1 });
    const hx = n === 12 ? 178 : 194, sx = Math.round(lerp(262, 226, lift)), sy = Math.round(lerp(243, 206, lift));
    if (n === 11) {
      D.drawBeast(f, A.sheep, sx, sy, { dir: -1, pose: up > 0 && up < 1 ? D.gait(t * 1.6, true) : 'stand', name: 'sheep in the pit' });
      f.light(sx, sy - 8, 54, 0.75, 1);
      const lean = v > 1.2 && up < 1;
      D.person(D.scaled(P, hx, 212, 2), hx, 212, { who: 'sabHerd', dir: 1, pose: lean ? 'kneel' : 'stand', look: 'down', hand: v > 1.2 ? [Math.round((sx - hx - 8) / 2), Math.round(clamp((sy - 14 - 212) / 2, -14, 2))] : null });
    } else {
      D.drawBeast(f, A.sheep, 176, 246, { dir: -1, pose: 'down', name: 'sheep' }); f.light(200, 206, 90, 0.35, 1);
      D.person(D.scaled(P, 132, 240, 2), 132, 240, { who: 'sabHerd', dir: 1, pose: v > 1 ? 'kneel' : 'stand', look: 'down', smile: true, hand: v > 1.6 ? [11, -7] : null });
    }
  }

  // ---------------------------------------------------------------- the still water
  const SHORE = (x) => 196 + 26 * clamp((x - 210) / 210, 0, 1) ** 1.4 + Math.sin(x / 27) * 1.6;
  function paintWater(k) {
    const far = k.layer(560, 110), land = k.layer(560, 110), near = k.layer(560, 60);
    D.paintRange(far, { ridge: (x) => D.ridge(841, 70, 36, 100, 0.5)(x) - 36 * Math.exp(-(((x - 150) / 70) ** 2)), cols: [0xe4c0b8, 0xb494ac, 0x847498, 0x5c5880], foot: 0xf0c4a4, grain: 24, seed: 841 });
    D.paintLand(land, { top: 170, line: (x) => SHORE(x - 40) - 14, bottom: 270, seed: 842, cols: [0xd8cc88, 0xa0a464, 0x6c8054, 0x486048, 0x30443c], marks: [['grass', 13, [0xe8dc98, 0x84945c, 0x384c3c]]], over: (x, y) => { const sx = x - 40; if (sx > 236 + (y - 196) * -2.6 + Math.sin(y / 5) * 3 && y > SHORE(sx) - 8) return false; return D.trail(x, y, SHORE(sx) - 6, 4, [0xf8dcac, 0xd0a884], 843); } });
    D.paintLand(near, { top: 210, line: (x) => 250 + Math.sin(x / 40) * 4 - 16 * clamp((x - 360) / 150, 0, 1), bottom: 278, seed: 844, cols: [0x74885c, 0x4c644c, 0x30463c, 0x1f3030], marks: [['grass', 26, [0xb0bc78, 0x54704c, 0x20342f]]] });
    return { far, land, near };
  }
  function reed(P, x0, y0, tall, bend, t, k) {                          // bend 0..1: broken over at two thirds of its height
    const C = [0xf4e49c, 0xb8b464, 0x7c8450, 0x485840]; let x = x0, y = y0, a = -1.52 + Math.sin(t * 0.8 + x0) * 0.02;
    const fold = Math.floor(tall * 0.62), pts = [];
    for (let j = 0; j < tall; j++) { if (j > fold) a += (j < fold + 9 ? 0.2 : 0.004) * bend; x += Math.cos(a); y += Math.sin(a); pts.push([x, y]); for (let d = -2; d <= 2; d++) P.put(x - Math.sin(a) * d, y + Math.cos(a) * d, j % 21 < 2 ? C[3] : d < -1 ? C[0] : d > 0 ? C[2] : C[1]); }
    for (const [at, dir] of [[0.24, 1], [0.4, -1], [0.52, 1]]) { const [bx, by] = pts[Math.floor(tall * at)]; for (let j = 0; j < 46; j++) for (let d = 0; d < 3 * (1 - j / 46) + 0.5; d++) P.put(bx + dir * j * 0.82, by - Math.sin(j / 46 * 2.5) * 19 + d + Math.sin(t + j / 20) * 0.6, C[d ? 2 : 1]); }
    for (let i = 0; i < 60; i++) { const [px, py] = pts[tall - 1 - Math.floor(h2(i, 846) * 26)], len = 6 + h2(i, 847) * 7, sa = a + (h2(i, 848) - 0.5) * 1.5; for (let j = 0; j < len; j++) P.put(px + Math.cos(sa) * j, py + Math.sin(sa) * j + j * j * 0.03, [0xfff0c0, 0xd8a878, 0x9c6c5c][i % 3]); }
    return pts[fold];
  }
  function water(f, s, A, t, v, n) {
    const W = A.water, P = f.at(1), cast = {};
    f.camera(0);
    if (n === 19 || n === 20) { D.drawStars(f, t, A.stars, 0.5); D.moon(f, 372, 56, 0.24, 8); } else D.shine(f, n === 21 ? 330 : 352, n === 21 ? 140 : n === 18 ? 104 : 132, { r: 12, halo: 180 });
    const dusk = s.track('duskTint', n === 19 || n === 20 ? [0.62, 0.72, 1] : [1, 1, 1], 2);
    f.layer(W.far, 1, { x: -40, y: 56, tint: dusk });
    D.drawSea(f, t, 160, n === 19 || n === 20 ? [0xe0d0d8, 0x7480ac, 0x445488, 0x283460] : [0xfff0c4, 0xe0b0a0, 0x9c84a4, 0x5c6090], 0.08);
    if (n === 21) [[300, 168, 1], [352, 172, 3], [430, 170, 5], [330, 190, 0], [454, 196, 2]].forEach(([x, y, i]) => { const bx = Math.round(x - v * (3 + i * 0.6)), k = clamp(v * 0.8 - i * 0.35, 0, 1), B = A.boats[i % 2]; f.layer(B.back, 1, { x: bx - B.w / 2, y: y - B.deck, reveal: k }); f.layer(B.front, 1, { x: bx - B.w / 2, y: y - B.deck, reveal: k }); });
    f.layer(W.land, 1, { x: -40, y: 170, tint: dusk });
    const JX = n <= 17 ? 176 : 196, feet = (x) => Math.round(SHORE(x));
    cast.wjesus = { person: 'jesus', scale: n === 18 ? 1 : 1, x: n === 15 && v < 0.3 ? 40 : n === 19 ? (v < 0.3 ? 196 : 120) : JX, dir: n === 19 ? -1 : 1, look: n === 18 ? 'up' : 'ahead', hand: n === 15 && v > 3 ? [7, -15] : n === 16 && v > 0.8 ? [4, -19] : n === 21 ? [7, -17] : null };
    const walker = cast.wjesus; if (n === 20) delete cast.wjesus;
    if (n <= 18) D.drawCrowd(f, s, A.mem, 'many', 44, (i) => {
      const knot = [30, 78, 118, 226, 262][i % 5], x = Math.round(knot + (h2(i, 851) - 0.5) * 44), late = n === 15 && v < 0.3, well = n > 15 || v > 3 + h2(i, 853) * 2;
      return { x: late ? x - 120 : x, y: Math.round(SHORE(x) + 3 - h2(i, 852) * 12), ...D.idle(t, i, x < JX ? 1 : -1), pose: !well && i % 5 === 0 ? 'sit' : 'stand', look: n === 18 ? 'up' : 'ahead', hand: n === 15 && well && i % 4 === 0 ? [6, -20] : null };
    }, { dur: 4, fade: 1.4 });
    if (n === 21) D.drawCrowd(f, s, A.mem, 'gentiles', 16, (i) => (v > 2.4 ? { who: ['egyptian', 'magus1', 'tubalcain', 'hagar'].map((w) => (D.PEOPLE[w] ? w : 'lamech'))[i % 4], x: Math.round(226 + h2(i, 855) * 52), y: Math.round(SHORE(240) + 2 - h2(i, 856) * 10), dir: -1, hand: i % 3 === 0 ? [6, -18] : null } : null), { dur: 3 });
    if (n !== 20) f.light(walker.x, feet(walker.x) - 14, n === 18 ? 90 : 52, n === 18 ? 1 : 0.6, 1);
    if (n === 18) { const u = D.smooth(clamp((v - 0.8) / 3, 0, 1)), dx = Math.round(lerp(280, 197, u)), dy = Math.round(lerp(56, 150, u)), Q = P.as('dove'), wing = u < 1 || Math.sin(t * 3) > 0 ? (Math.floor(t * 8) % 2 ? -1 : 0.7) : 0.2; Q.ellipse(dx, dy, 4, 2.4, 0xffffff); Q.ellipse(dx - 4, dy - 2, 1.8, 1.8, 0xffffff); Q.rect(dx + 4, dy - 1, 4, 2, 0xf0f0f0); for (let i = 0; i < 9; i++) Q.rect(dx - 1 + i * 0.4, dy - 1 + i * wing, 4, 1, 0xfffcf0); f.light(dx, dy, 40, 0.2, 1); A.dove = [dx, dy]; }
    D.drawCast(f, s, A.mem, cast, { wjesus: 40 }, { feet, fade: 1.2, walk: () => ({ pace: 20, max: 6 }) });
    f.layer(W.near, 1, { x: -40, y: 210, tint: dusk });
    // the reed, and beside it a clay lamp on a stone, its flax only smoking
    const bend = s.track('bend', n >= 20 && !(n === 20 && v < 2) ? 0.62 : 1, 3), glow = s.track('flax', n >= 20 && !(n === 20 && v < 3.4) ? 1 : 0.12, 2.4);
    const fold = reed(P.as('bruised reed'), 398, 262, 150, bend, t);
    P.ellipse(330, 258, 20, 8, (x, y) => pick([0xc4b4b0, 0x8c8490, 0x5c5c70, 0x3c4054], (y - 250) / 5 + (x - 310) / 40, x, y));
    const L = P.as('lamp'); L.ellipse(328, 247, 10, 4, (x, y) => (y < 246 ? 0xe89c68 : x > 332 ? 0x744038 : 0xb46848)); L.rect(337, 244, 5, 3, 0xb46848); L.rect(317, 243, 3, 5, 0x8c5040);
    P.glow(341, 243, [1, 0.42, 0.14], 1); if (glow > 0.2) D.fire(P, t, 341, 244, 3, Math.round(11 * glow), glow);
    f.light(341, 238, 30 + glow * 70, 0.25 + glow * 0.85, 1);
    if (n === 20) {
      // his hand comes to the reed and holds it up
      const k = clamp((v - 0.8) / 1.4, 0, 1), hx = Math.round(lerp(490, fold[0] + 5, D.smooth(k))), hy = Math.round(fold[1] + 3), Q = P;
      for (let x = 0; x < 110; x++) for (let y = -9; y <= 9 + x * 0.05; y++) Q.put(hx + 20 + x, hy + 2 + y + x * 0.22, pick([0xfffaf0, 0xe8dccc, 0xb8aca8, 0x88809c], (y + 9) / 6 + Math.sin(x / 8 + y / 7) * 0.6, x, y));
      const SK = [0xf0b088, 0xc88460, 0x945844];
      for (let x = 0; x < 22; x++) for (let y = -5; y <= 5; y++) Q.put(hx + x, hy + y + x * 0.1, pick(SK, (y + 5) / 4.4, x, y));
      for (let q = 0; q < 4; q++) for (let x = 0; x < 12 - q; x++) for (let y = 0; y < 3; y++) Q.put(hx - 9 + x + q, hy - 6 + q * 3 + y, pick(SK, y * 0.8 + 0.1, x, y));
      for (let x = 0; x < 9; x++) for (let y = 0; y < 3; y++) Q.put(hx - 3 + x, hy - 10 + y + x * 0.4, SK[y > 1 ? 1 : 0]);
      f.light(hx + 6, hy, 54, 0.8, 1);
    }
    A.flax = glow;
  }

  D.scene({
    id: 'sabbath',
    textArea: 'top',
    verses: {
      '12:1': 'A path down inside the corn, and the ears standing overhead like pillars. The disciples reach up, pluck, and eat.',
      '12:2': 'Two Pharisees step out of the stalks and point.',
      '12:3': 'Lamplight in the holy place, long ago. David comes in hungry with his men.',
      '12:4': 'The priest puts the shewbread in his hands, and he eats, and gives to the others.',
      '12:5': 'Sabbath in the temple: priests trim the lamps, tend the incense and set out the bread.',
      '12:6': 'Jesus stands where they stood, and the whole room fills with light, brighter than the lamps.',
      '12:7': 'In the corn again he holds out a hand; the Pharisees look at the ground.',
      '12:8': 'The sun swells behind him, and all the corn is gold.',
      '12:9': 'A cool stone synagogue with one round window. He comes in and stands before the benches.',
      '12:10': 'The beam moves to a man who holds one hand close against himself. The Pharisees point at him.',
      '12:11': 'A sheep down in a pit on a green hill. A man gets on his knees, takes hold of it, and it comes up.',
      '12:12': 'He kneels in the evening sun with his hand on its fleece.',
      '12:13': 'Stretch forth thine hand. He holds it out into the light, whole.',
      '12:14': 'Night in the same room, and one small lamp. The Pharisees lean together over it.',
      '12:15': 'Dusk by still water. Jesus walks along the shore and the people come after him, and the sick get up.',
      '12:16': 'He lifts a finger to his lips.',
      '12:17': 'The water lies quiet; in front of everything stands one bent reed, and a lamp that only smokes.',
      '12:18': 'The sky opens in gold. A dove comes down to him.',
      '12:19': 'The people are gone. He walks away along the shore alone, without a sound.',
      '12:20': 'His hand comes to the bruised reed and lifts it, and the smoking wick takes flame.',
      '12:21': 'Sunrise, and sails coming in from the isles.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 861, [0xffffff, 0xfcf4e4, 0xe8e0d8, 0xc8d0d8], 0.4);
      return { mem: {}, corn: paintCorn(k), holy: D.paintHolyPlace(k), house: paintHouse(k), pit: paintPit(k), water: paintWater(k), cloud, boats: [D.paintBoat(k, 40, true), D.paintBoat(k, 30, true)],
        sheep: D.beasts(k, 'sheep', [0xfffcf0, 0xf0e4d0, 0xc8b8a8, 0x988880, 0x4c4048], 2), stars: D.makeStars(130, 520, 130) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { corn: 200, holy: 208, house: 120, pit: 160, water: 160 }[where], 2);
      f.haze = 0.09; f.wash = 0.45;
      ({ corn, holy, house, pit, water })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'corn') { for (const [x, sp] of [[176, 18], [240, 30], [318, 20]]) D.shaft(f, t, x, 244, 0.5 + A.lord * 0.4, { spread: sp, lean: (240 - x) * 0.7, color: 0xfff4b8 }); for (let i = 0; i < 26; i++) { const u = D.mod(h2(i, 871) + t * 0.04, 1); f.add(110 + h2(i, 872) * 260 + Math.sin(t * 0.7 + i) * 9, 240 - u * 160, 0.5 * Math.sin(u * 3.1), 0.42 * Math.sin(u * 3.1), 0.16 * Math.sin(u * 3.1)); } }
      if (A.where === 'house' && A.beam) {
        const bx = A.beamX;                                              // from the round window down to the floor
        for (let y = 96; y < 252; y++) { const u = (y - 80) / 164, cx = lerp(EYE[0], bx, u), half = 26 + u * 14; for (let x = Math.round(cx - half); x <= cx + half; x++) if (Math.min(1, (1 - Math.abs(x - cx) / half) * 2) * 0.5 > bayer(x, y)) f.blend(x, y, 0xfff0c0, 0.3); }
        for (let i = 0; i < 30; i++) { const u = D.mod(h2(i, 873) + t * 0.025, 1), cx = lerp(EYE[0], bx, u); f.add(cx + (h2(i, 874) - 0.5) * 50, 84 + u * 160, 0.4, 0.38, 0.28); }
      }
      if (A.where === 'holy') { D.rise(f, t, 258, 176, 3, 0.8, 14, 0xe0b090); if (A.day > 0.01) D.shaft(f, t, 240, 254, A.day, { spread: 90, lean: 0, color: 0xfff0c0 }); }
      if (A.where === 'water') { if (A.flax < 0.9) D.rise(f, t, 341, 240, 1.4, 0.7 * (1 - A.flax * 0.8), 18, 0xc8bcc8); if (n === 18) D.shaft(f, t, 196, 200, 0.95, { spread: 30, lean: 70, color: 0xfff0c0 }); D.haze(f, t, 158, 186, n === 19 || n === 20 ? 0x8c98c4 : 0xfce0c0, 0.4, 0.05); }
    },
  });
})(globalThis.Diorama);
