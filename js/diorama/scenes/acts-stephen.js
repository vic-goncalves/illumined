// Acts 6:8-7:34. One great stone arch over a street. A dark blue hall where the only light comes from a man's face. Then the story he tells: a road
// from a tower under the moon to an oak in Canaan; the Nile before two pyramids, in every season; a painted hall; a field of bricks; a burning bush.
// Its own: a long road walked by night, and one river that sees plenty, famine, caravans and a basket.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, acts: K } = D;
  const pick = K.pick, two = K.two, ease = (s, key, y, sec = 2) => Math.round(s.track(`${key}Row`, y, sec));
  const HAT = [0xfcf4e4, 0xc8bcb4], STEEL = [0xc8d0dc, 0x7c88a0], CROWN = [0xf4d070, 0xc89038];
  D.PEOPLE.actsRival = { ...D.PEOPLE.haran, cloth: [0xd0684c, 0x984040, 0x602c3c] };
  D.PEOPLE.actsLiar = { ...D.PEOPLE.nahor, cloth: [0xb0a468, 0x7c7448, 0x504a38] };
  const SKIES = {
    street: { cols: [0x3c80bc, 0x78b0d0, 0xb8d8d8, 0xf0e8c8, 0xfff4d0], amb: [0.96, 0.92, 0.88] },
    tense: { cols: [0x6c5c80, 0xa88490, 0xdca890, 0xf8cc98, 0xffe4b4], amb: [0.84, 0.74, 0.76] },
    trial: { cols: [0x060a1c, 0x0a1028, 0x101834, 0x162040, 0x1c284c], amb: [0.4, 0.46, 0.72] },
    ur: { cols: [0x080c2c, 0x14205c, 0x2c4080, 0x546ca0, 0x8c98b4], amb: [0.5, 0.56, 0.86] },
    haran: { cols: [0x28346c, 0x6c5c88, 0xb8808c, 0xf0b080, 0xffd898], amb: [0.8, 0.7, 0.78] },
    canaan: { cols: [0x4890c8, 0x80bcd8, 0xc0dcd4, 0xf0ecc8, 0xfcf8d8], amb: [1.02, 1, 0.92] },
    dusk: { cols: [0x342c60, 0x7c5078, 0xcc7c70, 0xf8b070, 0xffd88c], amb: [0.8, 0.66, 0.7] },
    nile: { cols: [0x2c84c0, 0x64b0d4, 0xa8d4d8, 0xf0e8c4, 0xfff0c0], amb: [1.02, 0.98, 0.9] },
    famine: { cols: [0xa86c40, 0xd09458, 0xecbc78, 0xf8dca0, 0xfcecc4], amb: [1, 0.82, 0.68] },
    gold: { cols: [0x5c5c98, 0xb0809c, 0xf0a478, 0xfcc868, 0xffe898], amb: [0.94, 0.8, 0.72] },
    reeds: { cols: [0x060c28, 0x102048, 0x1c3868, 0x305484, 0x50749c], amb: [0.42, 0.5, 0.8] },
    hall: { cols: [0x3c2030, 0x4c2c38, 0x5c3840, 0x6c4448, 0x7c5050], amb: [0.9, 0.8, 0.78] },
    hard: { cols: [0xc89868, 0xe0b880, 0xf0d09c, 0xf8e0b4, 0xfcf0d0], amb: [1, 0.9, 0.78] },
    horeb: { cols: [0x141438, 0x3c2454, 0x8c4060, 0xdc7450, 0xffb868], amb: [0.62, 0.5, 0.66] },
  };
  const NILE = new Set([711, 712, 714, 717, 719, 720, 721]), PAL = new Set([710, 713, 718, 722]);
  const place = (n) => (n <= 612 ? 'bridge' : n <= 701 ? 'trial' : n <= 709 || n === 715 || n === 716 ? 'road' : NILE.has(n) ? 'nile' : PAL.has(n) ? 'palace' : n <= 728 ? 'works' : 'horeb');
  const sky = (n) => ({ bridge: n >= 611 ? 'tense' : 'street', trial: 'trial', road: n <= 703 ? 'ur' : n === 704 ? 'haran' : n === 707 || n === 706 ? 'dusk' : n >= 715 ? 'dusk' : 'canaan',
    nile: n === 711 ? 'famine' : n === 714 ? 'gold' : n === 719 || n === 720 ? 'reeds' : 'nile', palace: 'hall', works: n >= 726 ? 'gold' : 'hard', horeb: 'horeb' })[place(n)];

  // ---- the arch over the street
  function paintBridge(k) {
    const L = k.layer(560, 270), C = [0xfff0cc, 0xf0d0a4, 0xcca488, 0xa07c78, 0x745c70, 0x4c4060], far = k.layer(300, 120);
    // one span, thick as a house, with a road on top of it
    K.masonry(L, { y1: 216, cols: C, course: 18, wide: 46, seed: 601, solid: (x, y) => y > 30, hole: K.arch(300, 172, 214, 216, 150), rim: 0, shade: (x, y) => 0.9 + clamp((300 - x) / 260, -0.4, 1) + (y > 170 ? 0.3 : 0) });
    for (let a = 0; a <= 1; a += 0.0012) { const th = Math.PI * a, vo = Math.floor(a * 23); for (let r = 0; r < 26; r++) { const x = 300 - Math.cos(th) * (172 + r), y = 214 - Math.sin(th) * (150 + r); L.put(x, y, pick(C, (r < 3 ? -0.2 : 0.7 + r / 30) + (h2(vo, 602) - 0.5) * 0.7 + (Math.abs(a * 23 - vo) < 0.05 ? 1.2 : 0) + (r > 23 ? 1 : 0), x, y)); } for (let r = -13; r < 0; r++) L.put(300 - Math.cos(th) * (172 + r), 214 - Math.sin(th) * (150 + r), pick(C, 3.1 + (h2(vo, 5) - 0.5) - r * 0.06, r, vo)); }
    for (let x = 0; x < 560; x++) { for (let y = 24; y < 31; y++) L.put(x, y, C[y < 26 ? 0 : 2]); if (x % 24 < 15) for (let y = 14; y < 24; y++) L.put(x, y, pick(C, 0.7 + (y < 16 ? -0.6 : 0), x, y)); }
    K.paving(L, { y0: 214, cols: C, rows: 5, wide: 36, seed: 603, shade: (x, p) => 0.5 + (x < 200 - p * 60 ? 1.6 : 0) + p * 0.3 });
    D.paintRange(far, { ridge: (x) => 30 + Math.sin(x / 34) * 6, cols: [0xd4d4c4, 0xacb4ac, 0x88949c, 0x6c7890], grain: 24, seed: 604 });
    D.paintVillage(far, { x0: 20, x1: 280, base: (x) => 90 - 22 * Math.sin(x / 95), cols: [0xf8e0bc, 0xdcb898, 0xb08c88, 0x847080], rows: 5, seed: 605, lit: 0 });
    for (let y = 84; y < 120; y++) for (let x = 0; x < 300; x++) if (y > 90 - 22 * Math.sin(x / 95) || y > 92) far.put(x, y, pick([0xb8bc84, 0x94986c, 0x707858], (y - 80) / 24 + vnoise(x / 9, y / 4, 4), x, y));
    return { L, far, cyp: D.paintPlant(k, 'cypress', 606, 1.2) };
  }
  function bridge(f, s, A, t, v, n) {
    const B = A.bridge, P = f.at(1), cast = {}, X = 250;
    f.camera(20); D.shine(f, 330, 100, { r: 12, halo: 150 });
    f.layer(B.far, 0.3, { x: 104, y: 108 }); D.flock(P, t, 5, 118, 0x6c6474);
    D.place(f, B.cyp, 190, 216); D.place(f, B.cyp, 420, 216); f.layer(B.L, 1);
    cast.steph = two({ person: 'actsStephen', x: n === 612 && v > 3 ? 330 : X, y: 244, dir: n <= 608 || n === 612 ? 1 : n === 609 ? (v < 2.6 ? 1 : -1) : 1, hand: n === 608 && v > 1 ? [9, -14] : n === 610 ? [7, -17] : n === 609 && v > 1 ? [6, -13] : null });
    if (n === 608) { cast.cured = two({ person: 'lamech2', x: v > 4 ? 292 : 280, y: 246, dir: v > 5 ? 1 : -1, pose: v > 2.6 ? 'stand' : 'sit', hand: v > 3.4 ? [6, -20] : null, look: 'up' }); f.light(272, 220, 70, clamp(v - 0.8, 0, 1) * 0.8, 1); }
    if (n === 609 || n === 610) [['actsRival', 306], ['mahalaleel', 196], ['nahor', 338], ['jared', 162]].forEach(([w, x], i) => { cast[`arg${i}`] = two({ person: w, turban: i % 2 ? HAT : undefined, x: n === 610 && v > 2 ? x + (x > X ? 18 : -18) : K.go(v, x + (x > X ? 60 : -60), x, n === 609 ? 0.3 : 0), y: 246 + (i % 2) * 4, dir: x > X ? -1 : 1, look: n === 610 && v > 1.4 ? 'down' : 'ahead', hand: n === 609 && v > 1 + i * 0.6 ? [8, -17] : n === 610 && v > 1 ? [4, -17] : null }); });
    if (n === 611) { cast.steph.x = 352; cast.steph.dir = 1; [['actsRival', 176, 1], ['actsLiar', 206, -1], ['nahor', 146, 1]].forEach(([w, x, d], i) => { cast[`plot${i}`] = two({ person: w, x, y: 246 + i * 3, dir: d, look: i === 1 ? 'down' : 'ahead', held: i === 0 && v > 1.4 ? (Q, a, b) => { Q.ellipse(a, b, 4, 4, 0xa85c44); Q.rect(a - 1, b - 6, 3, 2, 0xe8b070); } : undefined, hand: i === 1 && v > 2.4 ? [8, -12] : null }); }); }
    if (n === 612) [[-34, 'actsCaptain'], [34, 'actsCaptain'], [-64, 'actsRival']].forEach(([dx, w], i) => { cast[`grab${i}`] = two({ person: w, turban: i < 2 ? STEEL : undefined, x: (v < 0.3 ? X + dx * 5 : v > 3 ? 330 + dx : X + dx), y: 248 + i * 3, dir: dx > 0 && v < 3 ? -1 : 1, hand: v > 2 ? [8, -15] : null }); });
    K.crowd(f, s, A, 'folk', 26, [[110, 226, 70, 10], [400, 226, 70, 10], [210, 224, 60, 6], [450, 240, 60, 14]], (i) => ({ dir: i % 4 === 0 || i % 4 === 2 ? 1 : -1, look: 'ahead', hand: n === 612 && v > 1 && i % 2 ? [8, -19] : n === 608 && v > 3 && i % 3 === 0 ? [6, -18] : null }));
    K.cast(f, s, A, cast); f.light(n === 611 ? 180 : X, 220, 70, 0.3, 1);
  }

  // ---- the trial: shared with the next scene
  const SIDES = [[30, 212], [60, 218], [92, 230], [124, 238], [450, 212], [420, 218], [388, 230], [356, 238]];
  K.paintTrial = (k) => {
    const L = k.layer(480, 270), C = [0xd8e8fc, 0x9cb4e0, 0x6480bc, 0x405890, 0x2a3c6c, 0x1a284c, 0x101a34, 0x0a1024];
    const lit = (x, y) => Math.hypot((x - 240) / 150, (y - 190) / 110);
    K.masonry(L, { y1: 204, cols: C, course: 22, wide: 60, seed: 611, hole: K.arch(240, 44, 96, 204), shade: (x, y) => 2 + lit(x, y) * 1.9 });
    // a deep niche behind him, ribbed like a shell
    for (let y = 50; y < 204; y++) for (let x = 194; x < 287; x++) if (K.arch(240, 44, 96, 204)(x, y) < 0) { const a = Math.atan2(y - 100, x - 240); L.put(x, y, pick(C, 2.7 + (y < 100 ? Math.sin(a * 22) * 0.7 : Math.sin((x - 196) / 44 * Math.PI) * -0.5) + Math.abs(x - 240) / 44 + (y > 98 && y < 102 ? -1 : 0), x, y)); }
    for (const x of [168, 312]) K.column(L, { x, w: 26, top: 20, foot: 206, cols: C, light: x < 240 ? 1 : -1, dark: 1.8 });
    for (const x of [80, 400]) K.column(L, { x, w: 34, top: 8, foot: 212, cols: C, light: x < 240 ? 1 : -1, dark: 3 });
    for (let y = 204; y < 270; y++) for (let x = 0; x < 480; x++) { const p = (y - 204) / 66, r = Math.hypot((x - 240) / 250, (y - 240) / 62), q = Math.floor(r * 7), a = Math.floor((Math.atan2(y - 240, (x - 240) / 4) + 7) * 5 + (q % 2) * 0.5); L.put(x, y, pick(C, 1.1 + r * 3.4 + ((q + a) % 2 ? 0.7 : 0) + p * 0.3, x, y)); }
    // benches climbing to left and right into the dark
    for (const [d, x0] of [[1, 0], [-1, 479]]) for (const [w, y0] of [[142, 240], [108, 230], [76, 220], [46, 212]]) for (let i = 0; i < w; i++) for (let y = y0; y < y0 + 34; y++) L.put(x0 + d * i, y, pick(C, (y < y0 + 2 ? 2.2 : 4.6) + (w - i < 3 ? -1.2 : 0) + (142 - i) / 120, x0 + d * i, y));
    for (let r = 0; r < 2; r++) for (let y = 246 - r * 5; y < 251; y++) for (let x = 196 + r * 9; x < 285 - r * 9; x++) L.put(x, y, pick(C, y === 246 - r * 5 ? 0 : 1.8 + Math.abs(x - 240) / 60, x, y));
    return L;
  };
  // o: { fury: v => 0..1, stand, cast, bow }: Stephen himself is in o.cast
  K.trial = (f, s, A, t, v, n, o) => {
    const P = f.at(1), cast = {}, glow = s.track('face', o.face === undefined ? 0.6 : o.face, 2.4);
    f.camera(0); f.layer(A.trial, 1); f.wash = 0.3;
    for (const x of [124, 356]) { P.rect(x - 1, 138, 3, 66, 0x2a3c6c); P.rect(x - 6, 134, 13, 4, 0x9cb4e0); D.fire(P, t + x, x, 134, 4, 9, 0.8); f.light(x, 126, 70, 0.5, 1); }
    SIDES.forEach(([x, y], i) => { const up = o.fury && v > 0.5 + i * 0.12; cast[`tr${i}`] = two({ person: ['actsPriest', 'lamech2', 'noah', 'mahalaleel', 'jared', 'actsPriest', 'enoch', 'nahor'][i], figure: 'crowd', turban: HAT, x, y: y + 8, pose: o.fury ? (up ? 'stand' : 'sit') : 'sit', dir: x < 240 ? 1 : -1, look: 'ahead', hand: up ? [8, -20] : o.stare ? [4, -13] : o.ears ? [3, -23] : null }); });
    K.cast(f, s, A, cast, { set: 'bench' });
    K.cast(f, s, A, o.cast, { set: 'floor' });
    f.warmColor = [1, 0.9, 0.66]; f.light(240, 204, 60 + glow * 130, 0.35 + glow * 1.1, 1);
    A.face = glow;
  };
  function trial(f, s, A, t, v, n) {
    const cast = { stand: two({ person: 'actsStephen', x: 240, y: 243, dir: 1, look: n === 615 ? 'up' : 'ahead' }) };
    if (n === 613) cast.liar = two({ person: 'actsLiar', x: K.go(v, 330, 292), y: 256, dir: -1, hand: v > 2 ? [9, -17] : null });
    if (n === 614) { cast.liar = two({ person: 'actsLiar', x: 292, y: 256, dir: -1 }); cast.liar2 = two({ person: 'actsRival', x: K.go(v, 150, 190), y: 256, dir: 1, hand: v > 2 ? [9, -19] : null }); }
    if (n === 701) cast.hp = two({ person: 'actsCaiaphas', turban: CROWN, x: K.go(v, 140, 176), y: 254, dir: 1, hand: v > 2 ? [8, -15] : null });
    K.trial(f, s, A, t, v, n, { cast, face: n === 615 ? 1 : n === 701 ? 0.75 : 0.25, stare: n === 615 && v > 1 });
  }

  // ---- the road from Ur to Canaan: 0 to 1500
  const ROAD = (x) => 204 + Math.sin(x / 130) * 7 - 14 * clamp((x - 1050) / 200, 0, 1) + Math.sin(x / 37) * 1.4;
  function paintRoad(k) {
    const land = k.layer(1560, 110), ur = k.layer(420, 190), haran = k.layer(300, 90), hills = k.layer(900, 110);
    const seg = (x) => (x < 480 ? 0 : x < 940 ? 1 : 2);
    D.paintLand(land, { top: 164, line: (x) => ROAD(x - 30), bottom: 272, seed: 621, swell: 1.3,
      cols: (x, y) => [[0xc8c890, 0x94a070, 0x64785c, 0x445848, 0x2c3c3c], [0xf0d0a0, 0xd4a87c, 0xac8064, 0x805c58, 0x58434c], [0xc4d47c, 0x94b05c, 0x64884c, 0x446844, 0x2e4c3c]][seg(x + (vnoise(y / 5, x / 60, 6) - 0.5) * 120)],
      over: (x, y, p) => D.trail(x, y, 232 + Math.sin(x / 90) * 7, 5 + p * 5, [0xf4e0b4, 0xd0ac84], 622), marks: [['grass', 9, [0xe4e4a0, 0x98a864, 0x485c40]], ['stone', 1.4, [0xf8ecd8, 0xc0a898, 0x74646c]]] });
    D.paintZiggurat(ur, 210, 186, { w: 250, h: 150, cols: [0xd8c0a8, 0xa88c8c, 0x746478, 0x4c4464, 0x302c4c] });
    D.paintTown(ur, { rise: (x) => 10 + 10 * Math.sin(x / 60) ** 2, rows: 2, seed: 623, cols: [0xc8ac9c, 0x94788c, 0x645478, 0x403c60], haze: 0.1, hazeCol: 0x2c4080, lit: 0.5, x0: 0, x1: 420 });
    // Haran's beehive houses
    for (const [x, w, h] of [[60, 30, 56], [104, 34, 64], [152, 28, 50], [196, 36, 70], [246, 30, 54]]) for (let y = 0; y < h; y++) { const r = w * Math.sqrt(1 - (1 - y / h) ** 1.7) * 0.72; for (let d = -r; d <= r; d++) haran.put(x + d, 88 - h + y, Math.abs(d) < 5 && y > h - 17 ? 0x4c343c : pick([0xffdcac, 0xe4ac84, 0xb47c6c, 0x7c5458, 0x503c4c], 1.2 - d / r * -1.3 + (y % 6 === 0 ? 0.6 : 0) + (vnoise(d / 5, y / 4, 624) - 0.5), d + 90, y)); }
    D.paintRange(hills, { ridge: D.ridge(625, 60, 30, 120, 0.5), cols: [0xb8c0d0, 0x9098b8, 0x707ca4, 0x545f8a], grain: 26, seed: 625 });
    return { land, ur, haran, hills, palm: D.paintPlant(k, 'date', 626, 1.2), oak: D.paintPlant(k, 'oak', 627, 1.5, [0xc4d868, 0x90b050, 0x608444, 0x40643e, 0x2a4838]), tent: D.paintTent(k, { w: 90, h: 38, poles: 3, cols: [0x8c6858, 0x5c4448, 0x3a2c38], stripe: 0xc08c68 }),
      grave: (() => { const G = k.layer(90, 60); for (let y = 0; y < 60; y++) for (let x = 0; x < 90; x++) { const top = 10 + Math.abs(x - 45) ** 2 / 60 + Math.sin(x / 5) * 1.5, hole = K.arch(45, 11, 34, 58)(x, y); if (y > top) G.put(x, y, hole < 0 ? 0x2c2434 : pick([0xf0dcc0, 0xc4a898, 0x8c7880, 0x5c5068], 1 + x / 60 + (vnoise(x / 7, y / 9, 628) - 0.5) * 2, x, y)); } return G; })() };
  }
  function road(f, s, A, t, v, n) {
    const R = A.road, P = f.at(1), cast = {}, on = (x, d = 22) => Math.round(ROAD(x) + d);
    const cam = s.track('roadCam', n <= 702 ? 40 : n === 703 ? 120 : n === 704 ? 560 : n === 706 || n === 707 ? 620 : 1040, n === 704 || n === 705 ? 8 : 3);
    f.camera(cam);
    if (n <= 703) { D.drawStars(f, t, A.stars, 1); D.moon(f, 96, 56, 0.85, 11); } else D.shine(f, n >= 715 || n === 706 || n === 707 ? 96 : 380, n === 704 || n >= 706 && n !== 708 && n !== 709 ? 128 : 58, { r: 13, halo: 160 });
    f.layer(R.hills, 0.25, { x: -30, y: 112 }); f.layer(R.ur, 0.85, { x: 60, y: 24 }); f.layer(R.haran, 0.9, { x: 560, y: 124 });
    f.layer(R.land, 1, { x: -30, y: 164 });
    for (const x of [64, 100, 470]) D.place(f, R.palm, x, on(x, 8));
    D.place(f, R.oak, 1390, on(1390, 10)); if (n === 708 || n === 705) D.place(f, R.tent, 1290, on(1290, 12)); if (n >= 715) D.place(f, R.grave, 1255, on(1255, 12));
    D.windGrass(P, t, [cam, cam + 480, 226, 266], [0xf0f0b0, 0xa8b468], { count: 60, seed: 629 });
    const AB = { person: 'abram', scale: 2 };
    if (n === 702) { cast.abr = { ...AB, x: 300, y: 246, dir: -1, look: 'up', pose: v > 3 ? 'kneel' : 'stand', hand: v > 1.4 && v < 3 ? [5, -20] : null }; f.light(300, 214, 110, clamp(v / 2, 0, 1) * 1.1, 1); }
    if (n === 703) { cast.abr = { ...AB, x: 300, y: 246, dir: 1, hand: v < 2.6 ? [5, -14] : null, look: v > 2.6 ? 'ahead' : 'up' }; f.light(300 + clamp(v - 1.6, 0, 3) * 60, 226, 110, 0.9, 1); }
    if (n === 704) { cast.abr2 = { ...AB, x: K.go(v, 640, 830), y: 246, dir: 1, hold: 'staff' }; cast.sar2 = two({ person: 'sarai', x: K.go(v, 606, 792), y: 249, dir: 1 }); const x = lerp(560, 740, clamp(v / 6, 0, 1)); D.camel(P, Math.round(x), 247, { dir: 1, pose: 'walk', frame: v < 6 ? t * 4 : 0 }); f.light(820, 220, 70, 0.4, 1); }
    if (n === 705) { cast.abr3 = { ...AB, x: K.go(v, 1080, 1200), y: 246, dir: 1, look: v > 4 ? 'down' : 'ahead', hold: 'staff' }; cast.sar3 = two({ person: 'sarai', x: K.go(v, 1050, 1164), y: 250, dir: 1 }); }
    if (n === 706 || n === 707) {
      // four hundred years, going by along the skyline
      for (let i = 0; i < 34; i++) { const x = 640 + D.mod(i * 14.6 + (n === 706 ? 0 : t * 11), 520), y = on(x, 6 + (i % 3) * 8), free = n === 707; D.person(P, Math.round(x), y, { who: D.FOLK[(i * 3) % D.FOLK.length], figure: 'crowd', dir: 1, pose: free ? 'walk' : i % 3 === 1 ? 'work' : 'stand', frame: t * (free ? 4 : 1.5) + i, look: free ? 'up' : 'down', hold: free ? undefined : i % 3 === 0 ? 'jar' : undefined }); }
      if (n === 706) [700, 860, 1010].forEach((x, i) => { cast[`tm${i}`] = two({ person: 'taskmaster', x, y: 250, dir: i % 2 ? -1 : 1, hold: 'staff' }); });
      f.light(860, 214, 150, n === 707 ? 0.9 : 0.3, 1);
    }
    if (n === 708) { cast.abr4 = { ...AB, old: true, x: 1244, y: 247, dir: 1, look: 'down', hand: v > 2 ? [6, -13] : null }; cast.sar4 = two({ person: 'sarai', x: 1280, y: 247, dir: -1, hold: 'baby', smile: true, look: 'down' }); ['samuel', 'jacob', 'joseph'].forEach((w, i) => { if (v > 2 + i) cast[`gen${i}`] = two({ person: w, x: 1326 + i * 34, y: 250, dir: -1, fade: 1.2 }); }); f.light(1262, 220, 70, 0.4, 1); }
    if (n === 709) {
      const x = v < 0.3 ? 1290 : 1450; cast.jos = two({ person: 'joseph', x, y: 248, dir: 1, look: 'down', hand: [4, -11] });
      const cx = Math.round(lerp(1335, 1495, clamp(v / 5, 0, 1))); D.camel(P, cx, 247, { dir: 1, pose: 'walk', frame: v < 5 ? t * 4 : 0 });
      ['esau', 'cain', 'jubal', 'jabal'].forEach((w, i) => { cast[`br${i}`] = two({ person: w, x: 1096 + i * 34, y: 246 + (i % 2) * 5, dir: i === 3 ? -1 : 1, look: i % 2 ? 'down' : 'ahead', held: i === 3 && v > 1.4 ? (Q, a, b) => { Q.ellipse(a, b, 4, 4, 0xa85c44); Q.glow(a, b - 4, [1, 0.9, 0.5], 1); } : undefined }); });
      f.light(x, 218, 60, 0.6, 1);
    }
    if (n === 715) { cast.jacd = two({ person: 'jacob', old: true, x: 1300, y: 250, dir: -1, pose: 'lie' }); cast.jos2 = two({ person: 'joseph', turban: CROWN, x: 1256, y: 249, dir: 1, pose: 'kneel', look: 'down', hand: [7, -10] }); ['jubal', 'jabal', 'esau'].forEach((w, i) => { cast[`mo${i}`] = two({ person: w, x: 1172 - i * 32, y: 248 + (i % 2) * 4, dir: 1, look: 'down' }); }); f.light(1280, 226, 80, 0.6, 1); }
    if (n === 716) { const x = lerp(1120, 1222, clamp(v / 6, 0, 1)); ['jubal', 'jabal'].forEach((w, i) => { cast[`be${i}`] = two({ person: w, x: Math.round((v < 0.3 ? 1090 : 1192) + i * 62), y: 246, dir: 1, look: 'down', hand: [i ? -6 : 7, -13], backward: true }); }); const at = A.mem.be0Shroud || 0; const bx = Math.round(lerp(1121, 1223, clamp((v - 0.3) / 3.2, 0, 1))), by = 221; P.as('shroud').poly([[bx - 30, by - 3], [bx - 24, by - 7], [bx + 20, by - 8], [bx + 30, by - 4], [bx + 26, by + 3], [bx - 26, by + 4]], 0xece0cc); P.poly([[bx - 26, by + 1], [bx + 26, by], [bx + 26, by + 3], [bx - 26, by + 4]], 0xb4a4a4); cast.jos2 = two({ person: 'joseph', turban: CROWN, x: 1140, y: 252, dir: 1, look: 'down' }); f.light(1230, 220, 80, 0.5, 1); }
    A.call = s.track('call', n === 702 ? 1 : 0, 2);
    K.cast(f, s, A, cast);
  }

  // ---- the river
  const BANK = (x) => 226 + Math.sin(x / 60) * 4 - 8 * clamp((x - 380) / 80, 0, 1);
  function paintNile(k) {
    const far = k.layer(560, 170), near = k.layer(560, 60), reeds = k.layer(560, 90), S = [0xfff0c0, 0xf4d090, 0xd8a470, 0xac7860, 0x7c5458, 0x543c50];
    const pyr = (cx, base, half, high) => { for (let y = base - high; y < base; y++) { const p = (y - base + high) / high, edge = cx + half * p * 0.28; for (let x = Math.round(cx - half * p); x < cx + half * p; x++) far.put(x, y, pick(S, (x < edge ? 0.6 : 3) + (y % 4 === 0 ? 0.5 : 0) + (vnoise(x / 8, y / 3, 631) - 0.5) * 0.7 + (p < 0.1 ? -0.6 : 0), x, y)); } };
    pyr(390, 140, 150, 122); pyr(180, 140, 92, 74);
    for (let y = 136; y < 170; y++) for (let x = 0; x < 560; x++) { const top = 139 + Math.sin(x / 50) * 2; if (y > top && y < 156) far.put(x, y, pick(y > 150 ? [0x8c7c54, 0x6c6448] : [0xc4c478, 0x94a05c, 0x64804c], (y - top) / 7 + vnoise(x / 11, y / 3, 632) * 0.8, x, y)); }
    for (let i = 0; i < 22; i++) { const x = h2(i, 633) * 560, h = 12 + h2(i, 634) * 9; far.rect(x, 144 - h, 1, h, 0x5c4c44); for (let q = 0; q < 7; q++) { const a = Math.PI * (0.05 + q / 6.6); for (let j = 0; j < 6; j++) far.put(x + Math.cos(a) * j * 1.2, 144 - h - Math.sin(a) * 4 * (j / 6) + (j * j) / 14, 0x5c7848); } }
    D.paintLand(near, { top: 212, line: (x) => BANK(x - 40), bottom: 270, seed: 635, cols: [0xb8c068, 0x8c9c4c, 0x5c7440, 0x3c5438, 0x283c30], marks: [['grass', 13, [0xe4e890, 0x8ca850, 0x3c5838]]] });
    for (let i = 0; i < 90; i++) { const side = i % 2, x = side ? 440 + h2(i, 636) * 120 : h2(i, 636) * 130, h = 46 + h2(i, 637) * 36, lean = (h2(i, 638) - 0.5) * 14, c = [0x6c8848, 0x4c6c40, 0x34503a][i % 3]; for (let j = 0; j < h; j++) reeds.put(x + lean * (j / h) ** 2, 89 - j, c); for (let q = 0; q < 11; q++) { const a = Math.PI * (q / 10); for (let j = 0; j < 9; j++) reeds.put(x + lean + Math.cos(a) * j, 89 - h - Math.sin(a) * j * 0.8 + j * j / 22, q % 2 ? 0xa4b460 : 0x74904c); } }
    return { far, near, reeds, boat: D.paintBoat(k, 92, true) };
  }
  function nile(f, s, A, t, v, n) {
    const N = A.nile, P = f.at(1), cast = {}, dry = n === 711, night = n === 719 || n === 720;
    f.camera(0); f.sunAt = [90, 60, 1];
    if (night) { D.drawStars(f, t, A.stars, 1); D.moon(f, 108, 52, 0.4, 10); } else D.shine(f, 84, n === 714 ? 96 : 50, { r: 13, halo: 170 });
    f.layer(N.far, 0.3, { x: -40, y: 24 });
    D.drawSea(f, t, 176, dry ? [0xf8dcb0, 0xc49c70, 0xa47858, 0x845c50] : night ? [0xc8dcf4, 0x5c80b0, 0x2c4c84, 0x1a3060] : n === 714 ? [0xffe8b0, 0xf0a878, 0x9c6c88, 0x584878] : [0xf0fcf4, 0x84ccd0, 0x3c94ac, 0x20688c], 0.12);
    if (n === 712 || n === 717 || n === 721) { const x = Math.round(330 - D.mod(t * 4, 60) * 0 + Math.sin(t * 0.2) * 10), y = 206 - N.boat.h; f.layer(N.boat.back, 1, { x: x - 46, y }); f.layer(N.boat.front, 1, { x: x - 46, y }); }
    f.layer(N.near, 1, { x: -40, y: 212, tint: dry ? [1.3, 0.86, 0.6] : [1, 1, 1] });
    if (dry) {
      // cracked mud where the water was
      for (let i = 0; i < 70; i++) { const x = h2(i, 641) * 480, y = 188 + h2(i, 642) * 34; for (let j = 0; j < 12; j++) P.put(x + j, y + Math.round(vnoise(j / 3, i, 3) * 4 - 2), 0x74504c); }
      [['ruth', 190, 0], ['cainan', 222, 1], ['samuel', 250, 0]].forEach(([w, x, d], i) => { cast[`hun${i}`] = two({ person: w, x, y: 246 + d * 4, dir: i === 1 ? -1 : 1, pose: i === 0 || v > 2.4 ? 'sit' : 'stand', look: 'down', hold: i === 1 && v < 2.4 ? 'jar' : undefined }); });
      for (let i = 0; i < 6; i++) { const x = 330 + i * 9, y = 240 - (i % 3) * 3; P.rect(x, y, 7, 1, 0xf4e8d0); P.rect(x + 1, y - 1, 1, 3, 0xd8c4ac); }
    }
    if (n === 712) { for (let i = 0; i < 5; i++) { const x = Math.round(lerp(-60, 210, clamp(v / 7, 0, 1)) + i * 46 - 20), y = 246 + (i % 2) * 4; if (i % 2) D.creature(D.scaled(P, x, y, 3), 'donkey', x, y, { dir: 1, frame: v < 7 ? t * 4 : 0 }); else cast[`corn${i}`] = two({ person: ['esau', '', 'jubal', '', 'jabal'][i], x: (v < 0.3 ? -80 : 190) + i * 46, y, dir: 1, hold: 'sack' }); } }
    if (n === 714) { for (let i = 0; i < 40; i++) { const x = lerp(-300, 190, clamp(v / 9, 0, 1)) + (i % 20) * 17, y = 234 + Math.floor(i / 20) * 12 + h2(i, 643) * 4; if (x > -20 && x < 500) D.person(P, Math.round(x), Math.round(y), { who: D.FOLK[(i * 7) % D.FOLK.length], figure: 'crowd', dir: 1, pose: v < 9 ? 'walk' : 'stand', frame: t * 4 + i }); } cast.jac = two({ person: 'jacob', old: true, x: K.go(v, 40, 330), y: 250, dir: 1, hold: 'staff' }); cast.jos = two({ person: 'joseph', turban: CROWN, x: 396, y: 246, dir: -1, hand: v > 1 ? [8, -16] : null }); f.light(396, 220, 60, 0.5, 1); }
    if (n === 717) K.crowd(f, s, A, 'many', 70, [[150, 240, 130, 26], [260, 242, 120, 26], [350, 240, 110, 28]], (i) => (i / 70 > 0.15 + v / 5 ? null : { dir: i % 2 ? 1 : -1 })); else K.crowd(f, s, A, 'many', 70, null);
    if (n === 719) { [['taskmaster', 316, -1], ['taskmaster', 352, -1]].forEach(([w, x, d], i) => { cast[`tk${i}`] = two({ person: w, x: K.go(v, x + 70, x), y: 246 + i * 5, dir: d, hold: 'staff', hand: i ? null : [8, -16] }); }); [['jochebed', 226], ['rachel', 192], ['ruth', 158]].forEach(([w, x], i) => { cast[`mum${i}`] = two({ person: w, x, y: 247 + (i % 2) * 5, dir: -1, hold: 'baby', look: 'down', pose: v > 2.4 && i ? 'kneel' : 'stand' }); }); f.light(192, 222, 80, 0.8, 1); f.light(330, 222, 50, 0.5, 1); }
    if (n === 720) { cast.joch = two({ person: 'jochebed', x: 226, y: 248, dir: 1, hold: 'baby', pose: 'sit', smile: true, look: 'down' }); cast.amr = two({ person: 'amram', x: 264, y: 248, dir: -1, pose: 'sit', look: 'down' }); K.lamp(f, P, t, 244, 246, 1, 110); }
    if (n === 721) {
      const u = clamp((v - 0.5) / 3.4, 0, 1), x = Math.round(lerp(150, 262, u)), y = 219 + Math.round(Math.sin(t * 1.6)), up = v > 4.6;
      if (!up) { const Q = P.as('basket'); Q.ellipse(x, y, 11, 5, 0x9c7048); Q.ellipse(x, y - 2, 9, 3, 0x5c3c38); Q.ellipse(x + 2, y - 2, 4, 2, 0xf4dcc0); for (let i = -10; i < 11; i += 3) Q.rect(x + i, y + 1, 1, 3, 0x6c4838); f.light(x, y, 40, 0.7, 1); }
      cast.prin = two({ person: 'princess', x: 288, y: 244, dir: -1, pose: up ? 'stand' : v > 2.6 ? 'kneel' : 'stand', look: 'down', hold: up ? 'baby' : undefined, smile: up, hand: up ? undefined : v > 2.6 ? [9, -8] : null }); cast.mir = two({ person: 'miriam', x: 122, y: 248, dir: 1, look: 'ahead' }); cast.maidn = two({ person: 'zilpah', x: 326, y: 248, dir: -1 });
    }
    K.cast(f, s, A, cast);
    f.layer(N.reeds, 1.06, { x: -40 + Math.round(Math.sin(t * 0.6)), y: 186, tint: dry ? [1.5, 0.9, 0.6] : [1, 1, 1] });
  }

  // ---- the painted hall
  function paintPalace(k) {
    const L = k.layer(480, 270), W = [0xffe8b4, 0xf4c480, 0xd49860, 0xa46c50, 0x704844, 0x482f3c], INK = [0x2c6c9c, 0xc04c3c, 0x3c8c74];
    for (let y = 0; y < 208; y++) for (let x = 0; x < 480; x++) { const d = Math.hypot((x - 330) / 260, (y - 140) / 160); L.put(x, y, pick(W, 0.8 + d * 2.6 + (vnoise(x / 14, y / 11, 651) - 0.5) * 0.5, x, y)); }
    // rows of painted reeds and birds, soft, on the wall between the columns
    for (let y = 108; y < 196; y++) for (let x = 0; x < 480; x++) { const c = D.mod(x, 22), dark = Math.hypot((x - 330) / 260, (y - 140) / 160); if (y < 112 || (y > 190 && y < 194)) L.put(x, y, dark < 0.6 ? 0x3c80a4 : 0x2c4c74); else if (y > 130 && y < 188) { const stem = Math.abs(c - 11) < 1, head = Math.hypot(c - 11, (y - 134) * 0.8) < 6 && y > 128; if (stem || head) L.put(x, y, dark < 0.6 ? (head ? 0xcc6048 : 0x4c9080) : head ? 0x7c3c44 : 0x3c5c60); } }
    // lotus columns: bulging, banded in blue and red
    for (const [cx, w, dk] of [[46, 40, 1.6], [150, 34, 0.8], [254, 34, 0.2], [452, 42, 0.6]]) for (let y = 0; y < 212; y++) { const cap = y < 58 ? Math.sin(clamp((y - 6) / 52, 0, 1) * Math.PI) * 12 + (y < 14 ? 6 : 0) : 0, h = w / 2 * (1 - (y > 190 ? (y - 190) / 90 : 0)) + cap; for (let d = -h; d <= h; d++) { const u = d / h, band = (y > 60 && y < 66) || (y > 72 && y < 78) || (y > 196 && y < 201), flute = Math.cos(u * 14) * 0.5; const tone = 1.3 + dk + (cx < 330 ? -u : u) * 1.6 + flute; L.put(cx + d, y, band ? pick([0x4ca0c4, 0x2c6c9c, 0x1f4470], 0.6 + dk * 0.6 + Math.abs(u), d, y) : y < 58 && Math.sin(u * 9 + y / 60) > 0.55 ? pick([0xe07858, 0xac4844, 0x6c2c38], 0.4 + dk * 0.6 + Math.abs(u), d, y) : pick(W, tone, cx + d, y)); } }
    for (let y = 206; y < 270; y++) for (let x = 0; x < 480; x++) { const p = (y - 206) / 64, u = (x - 300) / (0.6 + p), c = Math.floor(u / 44), r = Math.floor(Math.sqrt(p) * 5); L.put(x, y, pick((c + r) % 2 ? W : [0xa8d0c8, 0x6ca4ac, 0x447c94, 0x30587c, 0x243f60], 0.9 + Math.hypot((x - 320) / 220, p - 0.4) * 1.6, x, y)); }
    // the throne on its steps
    for (const [x0, y0, w] of [[322, 226, 100], [334, 216, 78], [346, 206, 56]]) for (let y = y0; y < y0 + 12; y++) for (let x = x0; x < x0 + w; x++) L.put(x, y, pick(W, y < y0 + 2 ? 0 : 1.6 + (x - x0) / w, x, y));
    for (let y = 130; y < 206; y++) for (let x = 392; x < 401; x++) L.put(x, y, pick([0xfff0a0, 0xf4b850, 0xb87438, 0x74442c], (x - 392) / 3, x, y));
    L.rect(352, 184, 44, 6, 0xf4b850); L.rect(352, 190, 44, 3, 0xb87438); L.rect(354, 193, 5, 13, 0xb87438); L.rect(384, 193, 5, 13, 0xb87438); L.ellipse(396, 128, 9, 9, 0xf8c860); L.ellipse(396, 128, 6, 6, 0xd06048);
    return L;
  }
  function palace(f, s, A, t, v, n) {
    const P = f.at(1), cast = {};
    f.camera(0); f.layer(A.palace, 1);
    for (const x of [98, 202]) { P.rect(x - 1, 172, 3, 44, 0xa46c50); P.rect(x - 8, 168, 17, 4, 0xf4b850); D.fire(P, t + x, x, 168, 5, 14, 1); f.light(x, 156, 100, 0.8, 1); }
    D.person(D.scaled(P.as('pharaoh'), 370, 198, 2), 370, 198, { who: 'pharaoh', dir: -1, pose: 'sit', hand: (n === 710 || n === 718) && v > 1 ? [9, -13] : null, ...(n === 718 || n === 722 ? { cloth: [0xc04c3c, 0x8c3038, 0x581f30] } : {}) });
    f.light(362, 176, 80, 0.6, 1);
    if (n === 710) { cast.pjos = two({ person: 'joseph', x: K.go(v, 200, 284), y: 246, dir: 1, turban: v > 4 ? CROWN : undefined, hand: null, pose: v > 2.6 && v < 4.6 ? 'kneel' : 'stand' }); cast.pg = two({ person: 'egyptian', x: 236, y: 250, dir: 1 }); f.light(284, 220, 60, 0.6, 1); }
    if (n === 713) { cast.pjos = two({ person: 'joseph', turban: CROWN, x: v > 2.4 ? 240 : 290, y: 248, dir: -1, hand: v > 1 ? [9, -15] : null }); ['jubal', 'jabal', 'esau', 'jacob'].forEach((w, i) => { cast[`pb${i}`] = two({ person: i === 3 ? 'samuel' : w, x: 60 + i * 42, y: 246 + (i % 2) * 6, dir: 1, pose: v < 2.4 ? 'kneel' : 'stand', look: v < 2.4 ? 'down' : 'ahead', hand: v > 3.4 && i === 3 ? [8, -15] : v > 2.8 && i < 3 ? [4, -17] : null }); }); }
    if (n === 718) { [[80, 1], [130, 1], [220, 1], [270, 1]].forEach(([x], i) => { cast[`pc${i}`] = two({ person: i % 2 ? 'cainan' : 'jared', x, y: 248 + (i % 2) * 5, dir: 1, pose: v > 1.2 ? 'kneel' : 'stand', look: 'down' }); }); cast.pg = two({ person: 'taskmaster', x: 306, y: 250, dir: -1, hold: 'staff' }); }
    if (n === 722) { cast.pmos = two({ person: 'moses', cloth: [0xfcf8ec, 0xe4dcc8, 0xb4aa98], turban: [0x3c80a4, 0x2c4c74], x: 236, y: 248, dir: v < 3 ? -1 : 1, held: v < 3 ? (Q, x, y) => { Q.rect(x - 7, y - 3, 15, 8, 0xf8e8c0); for (let i = 0; i < 3; i++) Q.rect(x - 5, y - 1 + i * 2, 11, 1, 0x745c50); } : undefined, hand: v >= 3 ? [8, -18] : null }); cast.tutor = two({ person: 'egyptian', old: true, x: 200, y: 250, dir: 1, hand: v < 3 ? [8, -13] : null }); cast.pg = two({ person: 'egyptian', x: 160, y: 252, dir: 1 }); f.light(236, 220, 60, 0.6, 1); }
    K.cast(f, s, A, cast);
  }

  // ---- the brickfield
  function paintWorks(k) {
    const L = k.layer(560, 130), wall = k.layer(560, 190), C = [0xfff0c4, 0xf0c890, 0xcc9468, 0x9c6450, 0x6c4448, 0x44303c];
    // a storehouse going up: stepped courses climbing to the right, a ramp of earth against it
    const top = (x) => 150 - Math.floor(clamp((x - 180) / 34, 0, 9)) * 9;
    for (let y = 10; y < 190; y++) for (let x = 180; x < 560; x++) { if (y < top(x)) continue; const c = Math.floor(y / 7), b = Math.floor((x + (c % 2) * 8) / 16); wall.put(x, y, pick(C, 1.2 + (h2(b, c) - 0.5) * 0.9 + (y % 7 === 0 || (x + (c % 2) * 8) % 16 === 0 ? 0.8 : 0) + (y < top(x) + 3 ? -1 : 0) + (y - 60) / 200, x, y)); }
    D.paintLand(L, { top: 140, line: (x) => 188 + Math.sin(x / 50) * 3, bottom: 270, seed: 661, cols: [0xfce4b0, 0xe4bc84, 0xc09064, 0x906450, 0x643f44], marks: [['clod', 8, [0xffecc0, 0xb8845c, 0x6c4844]], ['stone', 2, [0xfff4d8, 0xd0a47c, 0x7c544c]]] });
    // bricks drying in rows
    for (let r = 0; r < 5; r++) for (let i = 0; i < 16; i++) { const y = 74 + r * 9, x = 40 + i * (15 + r) - r * 12; if (x > 240) continue; L.rect(x, y, 10 + r, 3, 0xe8b880); L.rect(x, y + 3, 10 + r, 2, 0x94604c); }
    return { L, wall };
  }
  function works(f, s, A, t, v, n) {
    const P = f.at(1), cast = {}, ev = n >= 726, X = 236;
    f.camera(0); D.shine(f, 92, ev ? 108 : 48, { r: 14, halo: 180 });
    f.layer(A.nile.far, 0.2, { x: -190, y: 44, tint: [1, 0.96, 0.92] });
    f.layer(A.works.wall, 1, { x: -40, y: 10 }); f.layer(A.works.L, 1, { x: -40, y: 140 });
    // carriers going up the courses, always
    for (let i = 0; i < 12; i++) { const u = D.mod(t * 0.022 + i / 12, 1), x = 170 + u * 290, step = Math.floor(clamp((x + 40 - 180) / 34, 0, 9)), y = x < 144 ? 196 : 160 - step * 9; D.person(P, Math.round(x), Math.round(y), { who: D.FOLK[(i * 5) % D.FOLK.length], figure: 'crowd', dir: 1, pose: 'walk', frame: t * 3 + i, hold: 'jar', look: 'down' }); }
    const M = { person: 'moses', scale: 2 };
    if (n === 723) { cast.wm = { ...M, x: K.go(v, 60, 170), y: 246, dir: 1, look: v > 4 ? 'down' : 'ahead', hand: v > 4.4 ? [4, -15] : null }; }
    if (n >= 723 && n <= 725) { cast.slave = two({ person: 'abel', x: 262, y: 248, dir: n === 725 ? -1 : 1, pose: n === 725 ? 'stand' : n === 724 && v > 4 ? 'stand' : 'kneel', look: n === 725 ? 'ahead' : 'down' }); }
    if (n === 723 || (n === 724 && v < 2.6)) cast.over = two({ person: 'egyptian', x: 300, y: 246, dir: -1, hold: 'staff', hand: n === 723 || v > 0.8 ? [8, -20] : null });
    if (n === 724) { cast.wm = { ...M, x: v < 0.3 ? 170 : 270, y: 252, dir: 1, hand: v > 1.8 && v < 3 ? [9, -20] : null, look: v > 3.4 ? 'down' : 'ahead' }; cast.slave.x = 226; if (v >= 2.6) cast.over = two({ person: 'egyptian', x: 312, y: 250, dir: -1, pose: 'lie' }); }
    if (n === 725) { cast.wm = { ...M, x: 210, y: 252, dir: 1, hand: v > 0.8 ? [8, -14] : null }; [['cainan', 304], ['jubal', 336]].forEach(([w, x], i) => { cast[`dw${i}`] = two({ person: w, x, y: 249 + i * 4, dir: v > 2 ? 1 : -1, look: v > 2 ? 'down' : 'ahead' }); }); }
    if (ev) { cast.f1 = two({ person: 'jabal', x: n === 726 && v < 1.6 ? 216 : 200, y: 248, dir: 1, hand: n === 726 && v < 1.6 ? [9, -18] : null }); cast.f2 = two({ person: 'cain', x: n === 726 && v < 1.6 ? 240 : 266, y: 248, dir: -1, hand: n === 726 && v < 1.6 ? [9, -18] : n === 727 && v > 0.8 ? [9, -13] : n === 728 ? [9, -18] : null }); cast.wm = { ...M, x: n === 726 ? K.go(v, 160, 232) : n === 727 && v < 1 ? 232 : 206 - (n === 728 && v > 2 ? 26 : 0), y: 254, dir: n === 728 && v > 2 ? -1 : 1, hand: n === 726 && v > 1.6 ? [8, -14] : null, look: n === 728 ? 'down' : 'ahead' }; cast.f1.x = n === 726 ? cast.f1.x : 150; f.light(240, 224, 70, 0.4, 1); }
    K.cast(f, s, A, cast);
  }

  // ---- the bush
  const ROCK = (x) => 214 - 20 * Math.exp(-(((x - 300) / 70) ** 2)) + Math.sin(x / 24) * 3 - 30 * clamp((x - 400) / 80, 0, 1);
  function paintHoreb(k) {
    const mt = k.layer(560, 190), land = k.layer(560, 110), R = [0xf09468, 0xc05c54, 0x843c54, 0x54284c, 0x34203f];
    D.paintRange(mt, { ridge: (x) => 150 - 128 * Math.exp(-(Math.abs((x - 220) / 120) ** 1.5)) - 60 * Math.exp(-(((x - 420) / 80) ** 2)) + (vnoise(x / 11, 1, 671) - 0.5) * 16, cols: R, grain: 20, seed: 671, light: 1 });
    D.paintLand(land, { top: 166, line: (x) => ROCK(x - 40), bottom: 272, seed: 672, swell: 1.4, cols: [0xd88860, 0xa45c54, 0x74404c, 0x4c2c40, 0x302034], marks: [['stone', 6, [0xf0b088, 0xa86c60, 0x54344a]], ['crack', 6, [0xc87c5c, 0x643c48, 0x34203a]], ['grass', 1.5, [0xb0a468, 0x746c50, 0x44404c]]] });
    return { mt, land, bush: D.paintPlant(k, 'broom', 673, 1.5, [0xe8d080, 0xa8a050, 0x74783f, 0x4c5838]) };
  }
  function horeb(f, s, A, t, v, n) {
    const H = A.horeb, P = f.at(1), cast = {}, BX = 306, by = Math.round(ROCK(BX) + 12), burn = s.track('bush', n === 729 ? 0 : 1, 3);
    f.camera(0); D.drawStars(f, t, A.stars, 0.35);
    f.layer(H.mt, 0.3, { x: -40, y: 40 }); f.layer(H.land, 1, { x: -40, y: 166 });
    D.place(f, H.bush, BX, by);
    if (burn > 0.03) { for (let i = 0; i < 11; i++) D.fire(P.as('fire'), t + i * 1.7, BX - 24 + i * 5, by - 8 - Math.round(Math.sin(i / 10 * 3.14) * 12), 4, (16 + h2(i, 674) * 20) * burn, burn); f.light(BX, by - 26, 190, 1.25 * burn, 1); }
    A.burn = burn;
    D.drawFlock(f, t, A.sheep, 9, [40, 190, 226, 258], { seed: 675, scale: 1 });
    const near = n >= 731 ? 226 : 168;
    if (n === 729) { cast.hm = two({ person: 'moses', x: K.go(v, 60, 230), y: 248, dir: 1, hold: 'staff' }); if (v > 2) { cast.zip = two({ person: 'zipporah', x: 330, y: 246, dir: -1, hold: 'baby', smile: true, fade: 1.6 }); cast.gers = two({ person: 'samuel', x: 362, y: 250, dir: -1, scale: 1, fade: 1.6 }); } f.light(300, 224, 100, 0.6, 1); }
    else cast.hm = two({ person: 'moses', x: near, y: 248, dir: 1, hold: n === 730 ? 'staff' : undefined, pose: n === 732 && v > 1 ? 'kneel' : n === 733 && v > 0.8 ? 'kneel' : 'stand', look: n === 732 ? 'down' : n === 733 ? 'down' : 'ahead', hand: n === 730 && v > 2.4 ? [4, -17] : n === 731 && v > 2 ? [7, -13] : n === 732 && v > 1.4 ? [5, -22] : n === 733 ? [6, -5] : n === 734 && v > 3 ? [6, -16] : null });
    if (n >= 733 && (n > 733 || v > 2.4)) for (const x of [252, 262]) { P.rect(x, 250, 8, 2, 0xc48c58); P.rect(x + 1, 248, 2, 2, 0x8c5c40); }
    K.cast(f, s, A, cast);
  }

  K.scene({
    id: 'acts-stephen',
    verses: {
      '6:8': 'Under a great stone arch in Jerusalem, Stephen reaches out his hand, and a man who sat in the street stands up.',
      '6:9': 'Men from Cyrene, Alexandria and Asia push in round him to argue.',
      '6:10': 'He answers quietly. They step back with nothing left to say.',
      '6:11': 'In the shadow of the arch a purse changes hands. Say that you heard him curse Moses, and God.',
      '6:12': 'The crowd turns ugly. Guards seize him and drag him off to the council.',
      '6:13': 'A dark hall. A paid witness points at him: he never stops speaking against this holy place.',
      '6:14': 'Another says it too: he told us that Jesus will tear this temple down.',
      '6:15': 'Everyone on the benches stares. His face is shining like the face of an angel.',
      '7:1': 'The high priest comes out into that light. Is all this true?',
      '7:2': 'Listen, he says. Long ago in Mesopotamia, under a tower and a moon, the God of glory came to Abraham.',
      '7:3': 'Leave your country, God said, and the road shines out in front of him.',
      '7:4': 'He walks with Sarah and the camel past the beehive houses of Haran, at sundown.',
      '7:5': 'In the green land not one foot of ground is his, only a promise.',
      '7:6': 'His children’s children go by bent under loads, four hundred years of them.',
      '7:7': 'Then they walk free, with their heads up, into the light.',
      '7:8': 'By the tent under the oak Sarah holds Isaac. Jacob comes after him, and Jacob’s sons.',
      '7:9': 'Those sons, sick with envy, sell their brother Joseph, and the camel takes him away.',
      '7:10': 'But God was with him. Pharaoh lifts him up from his knees, a ruler over all Egypt.',
      '7:11': 'Then the river fails. The banks crack, and people sit down with nothing to eat.',
      '7:12': 'Jacob hears that there is corn in Egypt, and sends his sons with sacks and donkeys.',
      '7:13': 'The second time, Joseph steps down to them. I am your brother.',
      '7:14': 'Old Jacob comes, and all his family with him, seventy-five of them, along the golden river.',
      '7:15': 'Jacob lies down for the last time, with Joseph beside him.',
      '7:16': 'They carry him back to Shechem, to the grave Abraham paid for.',
      '7:17': 'The promise comes near, and by the river the people grow, and grow.',
      '7:18': 'A new king sits in the painted hall, and he never knew Joseph.',
      '7:19': 'His men come by night. Mothers must put their babies out to die.',
      '7:20': 'Moses is born, a beautiful child, and for three months they hide him by one small lamp.',
      '7:21': 'A basket floats through the reeds, and Pharaoh’s daughter takes him in her arms.',
      '7:22': 'He grows up in the painted hall and learns everything Egypt knows.',
      '7:23': 'At forty he goes out to see his own people, and finds an Egyptian beating one of them.',
      '7:24': 'He steps in, and strikes, and the Egyptian lies still.',
      '7:25': 'He thought they’d see that God had sent him. They turn away.',
      '7:26': 'Next day two of his own are fighting. He comes between them: you’re brothers.',
      '7:27': 'One shoves him off. Who made you our judge?',
      '7:28': 'Will you kill me too, as you killed that Egyptian? Moses backs away.',
      '7:29': 'He runs to Midian, under a red mountain, and has a wife there, and two sons.',
      '7:30': 'Forty years on, in the wilderness of Sinai, a bush bursts into flame.',
      '7:31': 'It burns and doesn’t burn up. He goes closer, and hears a voice.',
      '7:32': 'I am the God of your fathers. Moses hides his face.',
      '7:33': 'Take off your shoes. You’re standing on holy ground.',
      '7:34': 'I have seen how my people suffer. I’ve come down to free them. Come, I’m sending you.',
    },
    skies: SKIES, sky, place,
    places: { bridge: { horizon: 200, draw: bridge }, trial: { horizon: 200, draw: trial }, road: { horizon: 180, draw: road }, nile: { horizon: 170, draw: nile }, palace: { horizon: 200, draw: palace }, works: { horizon: 180, draw: works }, horeb: { horizon: 180, draw: horeb } },
    setup: (k) => ({ bridge: paintBridge(k), trial: K.paintTrial(k), road: paintRoad(k), nile: paintNile(k), palace: paintPalace(k), works: paintWorks(k), horeb: paintHoreb(k), sheep: D.beasts(k, 'sheep', [0xfff4e4, 0xe0ccc0, 0xb09ca0, 0x786878, 0x483f54], 1) }),
    post(f, s, A, t, v, n, where) {
      if (where === 'trial') D.shaft(f, t, 240, 240, 0.25 + A.face * 0.6, { spread: 34, lean: 0, color: 0xfff0c0 });
      if (where === 'road' && A.call > 0.02) D.shaft(f, t, f.sx(300, 1), 244, A.call, { spread: 34, lean: 40, color: 0xfff4cc });
      if (where === 'works') D.haze(f, t, 186, 226, 0xf8dcac, 0.18, 9);
      if (where === 'horeb' && A.burn > 0.1) for (let i = 0; i < 26; i++) { const u = D.mod(t * 0.22 + h2(i, 681), 1); f.add(306 + (h2(i, 682) - 0.5) * 60 + Math.sin(t + i) * 6, 200 - u * 120, 0.9 * (1 - u), 0.5 * (1 - u), 0.16 * (1 - u)); }
    },
  });
})(globalThis.Diorama);
