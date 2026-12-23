// Acts 8. A dark room, and its door flung open on torches. Green hills at night with one grave, and at dawn with people on every path. Samaria, a street
// of white columns climbing to a temple, with a conjurer's coloured fire. An olive grove at evening. The desert road to Gaza, and a chariot under a
// canopy going along it. A pool of water where there should be none. The sea road north.
// Its own: the chariot, and a camera that travels with it.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, acts: K } = D;
  const pick = K.pick, two = K.two;
  const STEEL = [0xc8d0dc, 0x7c88a0], GOLDEN = [0xf8dc88, 0xc89040];
  D.PEOPLE.actsSimon = { ...D.PEOPLE.nahor, hair: [0x241c2c, 0x14101c], cloth: [0x7c58c4, 0x503894, 0x302060] };
  D.PEOPLE.actsEunuch = { ...D.PEOPLE.haran, skin: D.PEOPLE.lamech2.skin, hair: [0x2c2024, 0x1a1218], cloth: [0xf8c04c, 0xd08030, 0x8c4c28] };
  const SKIES = {
    raid: { cols: [0x140c1c, 0x2c1424, 0x541c24, 0x8c3428, 0xd86c38], amb: [0.36, 0.34, 0.56] },
    grave: { cols: [0x060c24, 0x0e1c48, 0x1c3468, 0x305084, 0x507098], amb: [0.42, 0.5, 0.8] },
    dawn: { cols: [0x3c68a8, 0x88a4c4, 0xe0c4b8, 0xfcdca4, 0xfff0b8], amb: [0.94, 0.88, 0.86] },
    white: { cols: [0x3888cc, 0x70b0dc, 0xb0d8e4, 0xe4f0e0, 0xfcf8e0], amb: [1.04, 1.02, 0.98] },
    magic: { cols: [0x080618, 0x180c38, 0x301860, 0x502c84, 0x7c4c98], amb: [0.46, 0.4, 0.72] },
    grove: { cols: [0x6c7cac, 0xb8a4ac, 0xf0c090, 0xfcd888, 0xffeca8], amb: [0.9, 0.82, 0.74] },
    bitter: { cols: [0x343c64, 0x5c5478, 0x946c7c, 0xc88c78, 0xe8b484], amb: [0.66, 0.62, 0.76] },
    desert: { cols: [0x3c84b8, 0x84b4c8, 0xd4d8c0, 0xfce4b0, 0xfff0bc], amb: [1.04, 0.96, 0.84] },
    heat: { cols: [0x5c90b0, 0xacc0b8, 0xecd8a8, 0xfce0a0, 0xffeeb4], amb: [1.04, 0.92, 0.78] },
    oasis: { cols: [0x3c98cc, 0x7cc4d8, 0xc0e4d4, 0xf4f0c8, 0xfff8d4], amb: [1.04, 1.02, 0.92] },
    coast: { cols: [0x3c70b0, 0x7ca8cc, 0xd8ccc0, 0xfcd89c, 0xffecb0], amb: [1, 0.92, 0.86] },
  };
  const place = (n) => (n === 803 ? 'raid' : n <= 804 || n === 825 ? 'hills' : n <= 814 ? 'samaria' : n <= 824 ? 'grove' : n <= 835 ? 'road' : n <= 839 ? 'oasis' : 'coast');
  const sky = (n) => ({ raid: 'raid', hills: n === 802 ? 'grave' : 'dawn', samaria: n >= 809 && n <= 811 ? 'magic' : 'white', grove: n >= 818 && n <= 824 ? 'bitter' : 'grove', road: n >= 832 && n <= 834 ? 'heat' : 'desert', oasis: 'oasis', coast: 'coast' })[place(n)];

  // ---- the raid, from inside the room
  const BX = 246;
  function paintRaid(k) {
    const L = k.layer(480, 270), C = [0xe8a888, 0xb07470, 0x744c60, 0x4c3454, 0x302444, 0x1e1a34, 0x121226], out = k.layer(120, 140);
    K.masonry(L, { y1: 212, cols: C, course: 12, wide: 28, seed: 801, hole: K.box(BX - 32, 88, BX + 32, 212), rimLight: 2.4, shade: (x, y) => 3.2 + Math.abs(x - BX) / 160 });
    for (let y = 212; y < 270; y++) for (let x = 0; x < 480; x++) { const p = (y - 212) / 58, lit = Math.abs(x - BX) < 34 + p * 60, u = (x - BX) / (0.6 + p) + 900; L.put(x, y, pick(C, (lit ? 1.1 + p : 4) + (u % 34 < 1.4 ? 0.7 : 0) + (vnoise(x / 13, y / 3, 802) - 0.5), x, y)); }
    for (let x = 0; x < 480; x += 58) for (let y = 40; y < 52; y++) for (let i = 0; i < 9; i++) L.put(x + i, y, pick(C, 3.6 + i / 5, x, y));
    // a loom and a shelf, dark, that the eye finds later
    for (const x of [66, 126]) L.rect(x, 128, 4, 88, 0x1e1a34); L.rect(60, 128, 76, 4, 0x302444); for (let x = 74; x < 126; x += 4) L.rect(x, 132, 1, 62, 0x4c3454); for (let y = 134; y < 166; y++) for (let x = 73; x < 126; x++) L.put(x, y, pick([0x744c60, 0x4c3454, 0x302444], (y % 10 < 5 ? 0.6 : 1.5), x, y));
    L.rect(356, 140, 70, 4, 0x302444); for (const [x, h] of [[366, 15], [384, 19], [404, 13]]) L.ellipse(x, 140 - h / 2, 6, h / 2, 0x4c3454);
    D.paintVillage(out, { x0: 0, x1: 120, base: () => 118, cols: [0xe88c64, 0xb05850, 0x743c4c, 0x442c44], rows: 4, seed: 803, lit: 0.2 }); for (let y = 116; y < 140; y++) for (let x = 0; x < 120; x++) out.put(x, y, 0x94484c);
    return { L, out };
  }
  function raid(f, s, A, t, v) {
    const R = A.raid, P = f.at(1), cast = {}, burst = clamp((v - 1.2) / 0.5, 0, 1), inn = v > 2.2;
    f.camera(0); f.layer(R.out, 0, { x: BX - 60, y: 76 });
    for (const x of [BX - 18, BX + 20]) { P.rect(x, 150, 2, 40, 0x4c2c34); D.fire(P, t + x, x, 150, 4, 13, burst); }
    f.layer(R.L, 1);
    // the door: shut, then hanging back on its hinge
    const w = Math.round(65 * (1 - burst * 0.82)); for (let y = 88; y < 212; y++) for (let x = 0; x < w; x++) P.put(BX - 32 + x, y, pick([0x9c6450, 0x64404c, 0x3c2c44, 0x241e38], 1.8 + ((x / w * 5) % 1 < 0.1 ? 1 : 0) + ((y - 96) % 44 < 4 ? -0.9 : 0), x, y));
    f.warmColor = [1, 0.62, 0.34]; f.light(BX, 206, 170, burst * 1.2, 1); f.warmColor = [1, 0.8, 0.52]; f.light(350, 226, 80, 0.55, 1); if (burst < 1) K.lamp(f, P, t, 330, 244, 1, 80 * (1 - burst) + 20);
    if (inn) { cast.rsaul = two({ person: 'actsSaul', x: BX, y: 236, dir: 1, hand: v > 3 ? [9, -18] : null, fade: 0.5 }); }
    if (v > 2.8) cast.rg = two({ person: 'actsCaptain', turban: STEEL, x: v > 3.4 ? 318 : 260, y: 244, dir: 1, hand: [9, -15], fade: 0.6 });
    cast.fam1 = two({ person: 'cainan', x: v > 5 ? 340 : 352, y: 246, dir: -1, look: 'down', pose: v < 1.6 ? 'sit' : 'stand' }); cast.fam2 = two({ person: 'ruth', x: 390, y: 250, dir: -1, hand: v > 1.4 ? [4, -17] : null, pose: v < 1.6 ? 'sit' : 'stand' }); cast.fam3 = two({ person: 'samuel', x: 152, y: 252, dir: 1, pose: v < 1.6 ? 'sit' : 'kneel', look: 'ahead' });
    K.cast(f, s, A, cast);
  }

  // ---- the hills
  function paintHills(k) {
    const H = [[0.15, 120, 34, 100, 811, [0xb4c4d4, 0x8ca0c0, 0x6c84ac, 0x546c94], 96], [0.35, 120, 40, 130, 812, [0xa8c49c, 0x7ca084, 0x587c74, 0x406064], 122], [0.6, 130, 46, 150, 813, [0xb0cc7c, 0x80a45c, 0x587c50, 0x3c5c48], 150]].map(([dep, h, hi, len, seed, cols, y]) => { const L = k.layer(640, h); D.paintRange(L, { ridge: (x) => 60 - Math.sin(x / len * 2.2 + seed) * hi * 0.45 - Math.sin(x / len * 5 + seed) * 6, cols, grain: 34, seed, light: 1 }); return { L, dep, y }; });
    // paths on the nearest hill, and a village on each
    const near = H[2].L; for (const [x0, bend, dir] of [[150, 30, 1], [330, 40, -1], [500, 24, 1]]) for (let i = 0; i < 420; i++) { const u = i / 420, x = x0 + Math.sin(u * 7) * bend * (0.4 + u) + dir * u * 60, y = 40 + u * 88, w = 0.8 + u * 2.6; for (let d = -w; d <= w; d++) if (near.mask[Math.round(y) * near.w + Math.round(x + d)]) near.put(x + d, y, d < 0 ? 0xf8e8b8 : 0xd0b488); }
    const vil = k.layer(640, 60); for (const [x0, x1, b] of [[110, 180, 44], [300, 366, 52], [470, 540, 40]]) D.paintVillage(vil, { x0, x1, base: () => b, cols: [0xfff0cc, 0xe0c09c, 0xb09488, 0x807480], rows: 3, seed: x0, lit: 0.2 });
    const land = k.layer(560, 90); D.paintLand(land, { top: 180, line: (x) => 206 + Math.sin(x / 80) * 9, bottom: 270, seed: 814, swell: 1.4, cols: [0xc8d880, 0x98b45c, 0x688c4c, 0x466a42, 0x304e3a], over: (x, y, p) => D.trail(x, y, 236 + Math.sin(x / 60) * 6, 5 + p * 4, [0xf4e0b4, 0xccb08c], 815), marks: [['grass', 13, [0xe8f0a0, 0x94b058, 0x446440]], ['grass', 1.6, [0xf8e8f0, 0xe098b0, 0x5c7848]], ['stone', 0.7, [0xfff4e4, 0xc4b4a8, 0x746c74]]] });
    const crag = k.layer(150, 90); for (let y = 0; y < 90; y++) for (let x = 0; x < 150; x++) { const top = 12 + Math.abs(x - 75) ** 2 / 110 + Math.sin(x / 6) * 2, hole = K.arch(75, 13, 56, 88)(x, y); if (y > top) crag.put(x, y, hole < 0 ? 0x14142c : pick([0xe8dcd0, 0xb0a4a8, 0x7c7488, 0x504c68, 0x343450], 1.2 + (y - top) / 60 + (vnoise(x / 8, y / 14, 816) - 0.5) * 2.2 + (hole < 3 ? -1.2 : 0), x, y)); }
    return { H, vil, land, crag, cyp: D.paintPlant(k, 'cypress', 817, 1.3), oak: D.paintPlant(k, 'oak', 818, 1.1) };
  }
  function hills(f, s, A, t, v, n) {
    const G = A.hills, P = f.at(1), cast = {}, night = n === 802;
    f.camera(n === 825 ? 40 : 0); if (night) { D.drawStars(f, t, A.stars, 1); D.moon(f, 96, 54, 0.6, 10); } else D.shine(f, n === 825 ? 380 : 96, n === 825 ? 64 : 92, { r: 13, halo: 180 });
    G.H.forEach(({ L, dep, y }, i) => { f.layer(L, dep, { x: -50, y }); if (i === 2) f.layer(G.vil, dep, { x: -50, y: 156 }); });
    if (!night) D.flock(P, t, 6, 90, 0x6c7084);
    // people on every path, going out
    if (!night) for (let i = 0; i < 40; i++) { const q = i % 3, u = D.mod(h2(i, 821) + v * 0.018, 1), [x0, bend, dir] = [[150, 30, 1], [330, 40, -1], [500, 24, 1]][q], uu = 1 - u, x = x0 - 50 + Math.sin(uu * 7) * bend * (0.4 + uu) + dir * uu * 60, y = 190 + uu * 70; if (y > 226) continue; const Q = f.at(0.6); Q.rect(x - 1, y - 6 * (0.5 + uu), 2 + uu, 5 * (0.5 + uu) + 1, [0xa84c48, 0x3c6c90, 0xd8a850, 0xe8dcc8][i % 4]); Q.rect(x - 1, y - 6 * (0.5 + uu) - 2, 2 + uu, 2, 0x4c342c); }
    f.layer(G.land, 1, { x: -40, y: 180 });
    if (night) D.place(f, G.crag, 340, 226); D.place(f, G.cyp, 424, 222); D.place(f, G.cyp, 446, 226); D.place(f, G.oak, 40, 226);
    if (n === 801) { cast.hsaul = two({ person: 'actsSaul', x: 120, y: 246, dir: 1, hand: v > 1 ? [7, -10] : null }); K.crowd(f, s, A, 'flee', 24, [[300, 240, 110, 20], [390, 244, 80, 24], [240, 236, 60, 12]], (i) => ({ dir: 1, look: i % 3 ? 'ahead' : 'down', hold: i % 3 === 0 ? 'sack' : i % 7 === 1 ? 'baby' : undefined })); f.light(120, 216, 60, 0.4, 1); }
    else if (n === 804) K.crowd(f, s, A, 'flee', 24, [[90, 236, 60, 16], [250, 242, 60, 16], [400, 238, 60, 16]], (i) => (i > 17 ? null : { dir: i % 2 ? 1 : -1, look: 'ahead' })); else K.crowd(f, s, A, 'flee', 24, null);
    if (n === 804) [['cainan', 100], ['rachel', 236], ['eliezer', 392]].forEach(([w, x], i) => { cast[`tell${i}`] = two({ person: w, x, y: 250, dir: i % 2 ? -1 : 1, hand: v > 0.8 + i * 0.7 ? [8, -17] : null }); });
    if (night) {
      const go = clamp((v - 0.3) / 5, 0, 1), x = Math.round(lerp(150, 296, go)); for (const [i, d] of [[0, -34], [1, 34]]) D.person(D.scaled(P.as('bearer'), x + d, 244, 2), x + d, 244, { who: i ? 'eliezer' : 'jared', dir: 1, pose: go < 1 ? 'walk' : 'stand', frame: t * 3 + i, look: 'down', hand: [i ? -6 : 7, -13] });
      const by = 219; P.as('shroud').poly([[x - 32, by - 3], [x - 26, by - 7], [x + 22, by - 8], [x + 32, by - 4], [x + 28, by + 3], [x - 28, by + 4]], 0xf4ecdc); P.poly([[x - 28, by + 1], [x + 28, by], [x + 28, by + 3], [x - 28, by + 4]], 0xb0a8b0);
      [['rachel', 92], ['cainan', 62], ['ruth', 34], ['actsPhilip', 122]].forEach(([w, q], i) => { cast[`mourn${i}`] = two({ person: w, x: K.go(v, q - 30, q + 60), y: 250 + (i % 2) * 5, dir: 1, look: 'down', hand: i % 2 ? [4, -16] : null }); });
      for (const q of [x - 62, x + 62]) { P.rect(q, 200, 2, 30, 0x5c4040); D.fire(P, t + q, q + 1, 200, 3, 10, 1); f.light(q, 198, 84, 0.9, 1); }
    }
    if (n === 825) { cast.hp = two({ person: 'peter', x: K.go(v, 200, 290), y: 248, dir: 1, hand: v > 4 ? [8, -16] : null }); cast.hj = two({ person: 'john', x: K.go(v, 168, 256), y: 252, dir: 1 }); K.crowd(f, s, A, 'vill', 14, [[390, 240, 70, 22], [420, 252, 60, 12]], { dir: -1 }); } else K.crowd(f, s, A, 'vill', 14, null);
    K.cast(f, s, A, cast); D.windGrass(P, t, [0, 520, 214, 266], [0xf0f4a8, 0x9cb85c], { count: 80, seed: 819 });
  }

  // ---- Samaria: a street of columns climbing to a temple
  function paintSamaria(k) {
    const L = k.layer(560, 270), C = [0xffffff, 0xf4f0e8, 0xd4d4dc, 0xa4acc8, 0x7480ac, 0x4c5888], far = k.layer(560, 110), hill = k.layer(560, 150);
    D.paintRange(far, { ridge: D.ridge(831, 50, 26, 130, 0.4), cols: [0xbcd4d4, 0x94b8c0, 0x7498ac, 0x587c98], grain: 28, seed: 831 });
    D.paintRange(hill, { ridge: (x) => 116 - 70 * Math.exp(-(Math.abs((x - 280) / 150) ** 2.4)) + Math.sin(x / 20) * 2, cols: [0xb8d484, 0x88b064, 0x5c8858, 0x40684c], grain: 36, seed: 832 });
    D.paintVillage(hill, { x0: 120, x1: 440, base: (x) => 142 - 56 * Math.exp(-(Math.abs((x - 280) / 150) ** 2.4)), cols: C.slice(0, 4), rows: 4, seed: 833, lit: 0 });
    // the temple on its high base, eight columns and a gable
    const base = 58; for (let r = 0; r < 5; r++) hill.rect(226 - r * 5, base + r * 4, 108 + r * 10, 4, r % 2 ? C[2] : C[1]);
    hill.rect(236, 16, 88, 42, C[4]); for (let i = 0; i < 8; i++) for (let y = 16; y < base; y++) for (let d = 0; d < 6; d++) hill.put(233 + i * 12.4 + d, y, C[d < 2 ? 0 : d < 4 ? 1 : 3]);
    hill.rect(228, 11, 104, 5, C[1]); for (let x = 228; x < 332; x++) { const h = 11 - (1 - Math.abs(x - 280) / 52) * 11; for (let y = Math.max(0, Math.round(h)); y < 11; y++) hill.put(x, y, y < h + 2 ? C[0] : C[2]); }
    // the street: paving, and two ranks of columns shrinking away uphill
    for (let y = 176; y < 270; y++) for (let x = 0; x < 560; x++) { const p = (y - 170) / 100, u = (x - 280) / p, road = Math.abs(u) < 230, q = 1 / p, c = Math.floor(u / 46 + (Math.floor(q * 3) % 2) * 0.5); L.put(x, y, pick(C, (road ? 0.6 : 1.6) + (h2(c, Math.floor(q * 3)) - 0.5) * 0.6 + (D.mod(q * 3, 1) < 0.06 * Math.min(q, 4) || D.mod(u / 46 + (Math.floor(q * 3) % 2) * 0.5, 1) < 0.03 ? 0.8 : 0) + (road && Math.abs(u) > 222 ? 1 : 0) + p * 0.3, x, y)); }
    for (const z of [3.6, 2.8, 2.2, 1.75, 1.4, 1.12]) for (const d of [-1, 1]) { const x = 280 + d * 262 / z, foot = 170 + 84 / z; K.column(L, { x: Math.round(x), w: 26 / z, top: Math.round(foot - 176 / z), foot: Math.round(foot), cols: C, light: 1, dark: 0.1 }); }
    // and the beam that lies along the top of each rank
    for (const d of [-1, 1]) for (let q = 0; q < 700; q++) { const z = 1.12 + (3.6 - 1.12) * q / 700, x = 280 + d * 262 / z, top = 170 + 84 / z - 176 / z; for (let j = -11 / z; j <= 0; j++) L.put(x, top + j, pick(C, (d < 0 ? 0.8 : 2) + (j > -2 ? 1 : j < -10 / z ? -0.8 : 0), x, top + j)); }
    return { L, far, hill };
  }
  function samaria(f, s, A, t, v, n) {
    const S = A.samaria, P = f.at(1), cast = {}, night = n >= 809 && n <= 811, X = 240;
    f.camera(0); f.sunAt = [90, 40, 1]; if (night) { D.drawStars(f, t, A.stars, 0.9); } else D.shine(f, 92, 52, { r: 11, halo: 160 });
    f.layer(S.far, 0.2, { x: -40, y: 84 }); f.layer(S.hill, 0.4, { x: -40, y: 52 }); f.layer(S.L, 1, { x: -40 });
    const rows = [[150, 226, 70, 18], [334, 226, 70, 18], [120, 250, 60, 14], [370, 250, 60, 14], [240, 206, 110, 8]];
    if (!night) {
      const glad = n === 808, dip = n === 812 || n === 813;
      if (dip) { // a round stone pool in the middle of the street
        P.ellipse(X, 240, 62, 15, 0xd4d4dc); P.ellipse(X, 238, 62, 14, 0xffffff); P.ellipse(X, 238, 55, 11, 0x3c98bc); P.ellipse(X - 8, 236, 40, 6, 0x70c4d8); for (let i = 0; i < 10; i++) if (Math.sin(t * 2 + i * 2) > 0.2) P.rect(X - 44 + i * 9, 234 + (i % 3) * 3, 5, 1, 0xe4fcfc); }
      cast.ph = two({ person: 'actsPhilip', x: n === 805 ? K.go(v, 300, X) : dip ? X - 14 : X, y: dip ? 240 : 238, dir: n === 807 ? 1 : dip ? 1 : n === 805 ? -1 : 1, hand: n === 805 && v > 4 ? [8, -18] : n === 806 ? [7, -19] : n === 807 && v > 0.8 ? [9, -14] : n === 812 ? [8, -13] : n === 808 ? [6, -21] : null, smile: glad });
      K.crowd(f, s, A, 'sam', 46, rows, (i) => (n === 805 && i / 46 > v / 5 ? null : { dir: i % 5 === 0 || i % 5 === 2 ? 1 : i % 5 === 4 ? (i % 2 ? 1 : -1) : -1, look: 'ahead', smile: glad, hand: glad && i % 2 ? [6, -18 - Math.round(Math.sin(v * 3 + i) * 3)] : n === 806 && i % 4 === 0 ? [4, -15] : n === 814 && i % 3 === 0 ? [7, -17] : null }));
      if (n === 806 || n === 807) { cast.sick = two({ person: 'lamech2', x: n === 807 && v > 2 ? 286 : 276, y: 244, dir: -1, pose: n === 807 && v > 1.6 ? 'stand' : 'lie', hand: n === 807 && v > 2.6 ? [6, -20] : null, look: 'up' }); }
      if (n === 807) { f.light(272, 220, 80, clamp(v - 0.8, 0, 1) * 0.8, 1); for (let i = 0; i < 5; i++) { const u = clamp((v - 1 - i * 0.3) / 3, 0, 1); if (u > 0 && u < 1) for (let q = 0; q < 14; q++) { const x = 180 - u * 150 - q * 3, y = 208 - u * 60 - i * 6 + Math.sin(q / 2 + t * 5) * 3; if (bayer(Math.round(x), Math.round(y)) > u * 0.8) P.ellipse(x, y, 3 - q * 0.18, 2, 0x3c3054); } } }
      if (dip) { const W = K.wade(f, () => 234), beat = clamp((v - 1.4) / 2.6, 0, 1), under = Math.sin(beat * 3.14); const w = n === 813 ? 'actsSimon' : 'ruth'; K.cast(W, s, A, { ph2: { ...cast.ph, x: X - 18, y: 246 }, [`dip${n}`]: two({ person: w, x: X + 14, y: Math.round(246 + under * 16), dir: -1, look: under > 0.3 ? 'down' : 'ahead', hand: [4, -14] }) }, { set: 'pool' }); delete cast.ph; if (n === 812) [['cainan', 326], ['rachel', 352], ['samuel', 160], ['naomi', 132]].forEach(([q, x], i) => { cast[`wait${i}`] = two({ person: q, x, y: 250 + (i % 2) * 4, dir: x < X ? 1 : -1 }); }); }
      if (n === 814) { cast.ph.x = 214; cast.sp = two({ person: 'peter', x: K.go(v, 440, 288), y: 242, dir: -1, hand: v > 4 ? [8, -14] : null }); cast.sj = two({ person: 'john', x: K.go(v, 474, 322), y: 247, dir: -1 }); f.light(290, 214, 60, 0.4, 1); }
      f.light(X, 214, 80, 0.35, 1);
    } else {
      const great = n === 811 ? 1.25 : 1;
      // coloured fire out of two bowls, and one man between them
      const FIRE = [[0.3, 1, 0.7], [0.8, 0.4, 1]]; [[172, 0], [308, 1]].forEach(([x, q]) => { P.rect(x - 8, 226, 17, 4, 0xd8944e); P.rect(x - 2, 230, 5, 14, 0x784430); for (let dx = -8; dx <= 8; dx++) { const tall = 72 * great * (0.3 + vnoise(dx / 4 + 9, t * 3 + q * 7, 835) * 0.9) * (1 - (dx / 9) ** 2); for (let j = 0; j < tall; j++) { const u = j / tall, c = FIRE[(q + (n === 810 ? 1 : 0)) % 2]; P.glow(x + dx + Math.round(Math.sin(t * 5 + j / 6) * 2), 226 - j, u < 0.3 ? [1, 1, 0.94] : c.map((k2) => k2 * (1.1 - u * 0.5)), 1.1); } } });
      f.warmColor = [0.62, 0.84, 1]; f.light(172, 206, 130, 1, 1); f.warmColor = [0.8, 0.6, 1]; f.light(308, 206, 130, 1, 1);
      cast.simon = two({ person: 'actsSimon', turban: GOLDEN, x: X, y: 244, dir: n === 811 ? -1 : 1, hand: n === 809 ? (v > 1 ? [7, -22] : null) : n === 810 ? [6, -23] : [9, -17], look: n === 810 ? 'up' : 'ahead' });
      K.crowd(f, s, A, 'sam', 46, rows, (i) => ({ dir: i % 5 === 0 || i % 5 === 2 ? 1 : i % 5 === 4 ? (i % 2 ? 1 : -1) : -1, look: 'ahead', pose: n === 810 && v > 0.6 && i % 2 ? 'kneel' : 'stand', hand: n === 809 && i % 3 === 0 ? [4, -17] : n === 811 && i % 3 === 0 ? [7, -17] : null }));
      if (n === 810) for (let i = 0; i < 30; i++) { const a = t * 0.8 + i * 0.21, r = 36 + (i % 3) * 7; P.glow(X + Math.cos(a) * r, 196 + Math.sin(a) * r * 0.4, i % 2 ? [0.4, 1, 0.8] : [0.9, 0.5, 1], 1.1); }
    }
    K.cast(f, s, A, cast);
  }

  // ---- the olive grove
  function paintGroveL(k) {
    const far = k.layer(560, 200), mid = k.layer(560, 220), land = k.layer(560, 100), LEAF = [0xe0e4a8, 0xb4c088, 0x889c70, 0x647c5c, 0x4c6450], BK = [0xd8b088, 0xa07c68, 0x6c5450];
    D.paintGrove(far, { trunks: 17, girth: 9, base: (x) => 182 + Math.sin(x / 30) * 3, bark: [0xe8c898, 0xbc9c80, 0x94786c], leaf: LEAF.slice(0, 4), canopy: 104, gap: [220, 340], seed: 841 });
    D.paintGrove(mid, { trunks: 8, girth: 24, base: (x) => 193 + Math.sin(x / 26) * 3, bark: BK, leaf: [0xb0bc80, 0x849868, 0x5c7450, 0x405840], canopy: 76, gap: [190, 390], seed: 842 });
    D.footGrass(mid, (x) => 193 + Math.sin(x / 26) * 3, [0xd8d88c, 0x98a45c, 0x5c7048], 843);
    D.paintLand(land, { top: 172, line: (x) => 184 + Math.sin(x / 48) * 3, bottom: 270, seed: 844, cols: (x, y) => { const d = Math.hypot((x - 280) / 160, (y - 224) / 36) + (vnoise(x / 14, y / 4, 845) - 0.5) * 0.8; return d < 1 ? [0xfcf0a8, 0xdcd080, 0xacac60, 0x7c884c] : [0xa8a868, 0x7c8850, 0x566a44, 0x3c5040]; }, marks: [['grass', 14, [0xf4f0a8, 0xa4ac60, 0x54683f]], ['stone', 0.8, [0xfff0d4, 0xc8ac94, 0x746464]]] });
    return { far, mid, land };
  }
  function grove(f, s, A, t, v, n) {
    const G = A.grove, P = f.at(1), cast = {}, X = 236, sour = n >= 818;
    f.camera(0); D.shine(f, 268, 144, { r: 14, halo: 190 });
    f.layer(G.far, 1, { x: -40, y: 0 }); f.layer(G.mid, 1, { x: -40, y: 0 }); f.layer(G.land, 1, { x: -40, y: 172 });
    f.light(262, 180, 150, sour ? 0.35 : 0.6, 1);
    const kn = [['cainan', 176], ['rachel', 292], ['samuel', 330], ['naomi', 138], ['jacob', 372]], turn = n === 817 ? Math.floor(clamp(v / 1.6, 0, 4)) : 9;
    if (n <= 817 || n === 818) kn.forEach(([w, x], i) => { const lit = n > 817 || (n === 817 && v > 0.8 + i * 1.1); cast[`kn${i}`] = two({ person: w, x, y: 246 + (i % 2) * 6, dir: x < X ? 1 : -1, pose: lit && n === 817 && v > 6 ? 'stand' : 'kneel', look: lit ? 'up' : 'down', hand: lit ? [6, -19] : null }); if (lit) { f.light(x, 222, 34, 0.7, 1); for (let j = 0; j < 5; j++) P.glow(x + Math.round(Math.sin(t * 5 + i) * 0.8), 246 + (i % 2) * 6 - (n === 817 && v > 6 ? 60 : 50) - j, j < 2 ? [1, 0.95, 0.7] : [1, 0.7, 0.3], 1.1); } });
    cast.gp = two({ person: 'peter', x: n === 817 ? 206 : n === 819 ? 214 : X - 14, y: 242, dir: n === 817 ? (v < 1.6 ? -1 : 1) : 1, look: n === 815 ? 'up' : n === 824 ? 'down' : 'ahead', hand: n === 815 ? [6, -20] : n === 816 ? null : n === 817 ? [9, -15] : n === 820 && v > 0.8 ? [9, -17] : n === 821 && v > 0.6 ? [7, -13] : n === 822 ? [6, -21] : n === 823 && v > 0.6 ? [9, -13] : null });
    cast.gj = two({ person: 'john', x: n === 817 ? 260 : n >= 818 ? 196 : X + 22, y: 247, dir: n === 817 ? 1 : n >= 818 ? 1 : -1, look: n === 815 ? 'up' : 'ahead', hand: n === 815 ? [6, -20] : n === 817 ? [9, -15] : null });
    if (sour) { const away = n === 821 || n === 823, low = n === 824 || (n === 822 && v > 2); cast.gs = two({ person: 'actsSimon', turban: GOLDEN, x: n === 818 ? K.go(v, 420, 278) : away ? 304 : 284, y: 248, dir: -1, pose: low ? 'kneel' : 'stand', look: n === 820 || n >= 821 ? 'down' : 'ahead', held: n === 818 && v > 2 || n === 819 || (n === 820 && v < 1.4) ? (Q, x, y) => { Q.ellipse(x, y, 6, 5, 0xa85c44); Q.rect(x - 1, y - 7, 3, 2, 0xe8b070); Q.glow(x, y - 4, [1, 0.9, 0.5], 1); Q.glow(x + 2, y - 4, [1, 0.8, 0.4], 1); } : undefined, hand: n === 819 ? [9, -16] : n === 824 ? [6, -16] : null }); f.light(286, 222, 50, 0.4, 1);
      if (n >= 820) for (let i = 0; i < 14; i++) { const u = n > 820 ? 1 : clamp((v - 1.4) / 0.7, 0, 1), x = 274 + (h2(i, 846) - 0.5) * 40 * u, y = lerp(224, 249 + h2(i, 847) * 7, u * u); if (u > 0) { P.glow(x, y, [1, 0.84, 0.4], 1); P.glow(x + 1, y, [0.9, 0.66, 0.28], 1); } } }
    K.cast(f, s, A, cast); A.pray = s.track('pray8', n === 815 || n === 817 ? 1 : 0.35, 2);
    D.windGrass(P, t, [0, 480, 200, 266], [0xf8f4b0, 0xb4b868], { count: 80, seed: 848 });
  }

  // ---- the road to Gaza
  const GAZA = (x) => 196 + Math.sin(x / 120) * 6 + Math.sin(x / 41) * 2;
  function paintRoad(k) {
    const dunes = k.layer(1100, 100), mid = k.layer(1500, 110), land = k.layer(2100, 100);
    D.paintRange(dunes, { ridge: (x) => 50 - Math.abs(Math.sin(x / 90)) * 24 - Math.abs(Math.sin(x / 37 + 1)) * 7, cols: [0xfce8c0, 0xecc898, 0xd4a07c, 0xb08070], grain: 60, seed: 851, light: -1 });
    D.paintRange(mid, { ridge: (x) => 60 - Math.abs(Math.sin(x / 130 + 2)) ** 1.6 * 32 - Math.sin(x / 47) * 4, cols: [0xfce0a4, 0xf0bc7c, 0xd09064, 0xa46c58], grain: 90, seed: 852, light: -1 });
    D.paintLand(land, { top: 170, line: (x) => GAZA(x - 30), bottom: 270, seed: 853, swell: 1.7, cols: [0xfff0c0, 0xf8d494, 0xe0ac70, 0xb88058, 0x8c5c50], over: (x, y, p) => D.trail(x, y, 238 + Math.sin(x / 100) * 3, 11 + p * 4, [0xfff4d0, 0xecc898], 854), marks: [['ripple', 7, [0xfff8d8, 0xe0ac74, 0xa87454]], ['stone', 1.6, [0xfffaf0, 0xd8ac88, 0x8c6458]], ['grass', 1.4, [0xd8d088, 0xa8a05c, 0x74704c]]] });
    return { dunes, mid, land, broom: D.paintPlant(k, 'broom', 855, 1.2, [0xf8f0d8, 0xc4c480, 0x949858, 0x646c48]), aca: D.paintPlant(k, 'acacia', 856, 1.2) };
  }
  // a travelling chariot: a high-sided car on two spoked wheels, with a canopy on poles
  function chariot(f, P, x, y, turn, seats) {
    const C = P.as('chariot'), BOD = [0xf4c070, 0xc8804c, 0x8c4c40, 0x582f38], RED = [0xe86050, 0xb03c44, 0x702838];
    const wheel = (cx, r, far) => { for (let q = -r; q <= r; q++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, q); if (d > r + 0.4) continue; const a = Math.atan2(q, i) - turn; if (d > r - 3) C.put(cx + i, y - r + q, far ? 0x582f38 : d > r - 1.2 ? 0x4c3038 : q < 0 ? 0xf0b868 : 0xa8643c); else if (d < 3.4) C.put(cx + i, y - r + q, 0xf8d480); else if (Math.abs(D.mod(a, Math.PI / 4) - Math.PI / 8) < 1.5 / d) C.put(cx + i, y - r + q, far ? 0x582f38 : 0xd89450); } };
    wheel(x - 1, 16, true);
    for (const px of [x - 31, x + 25]) { C.rect(px, y - 92, 2, 60, 0xf0c068); C.rect(px + 1, y - 92, 1, 60, 0x94583c); }
    seats();
    // the side of the car, curved up at the front, painted red with gold bosses
    for (let i = -34; i <= 32; i++) { const u = (i + 34) / 66, top = y - 38 - (u > 0.76 ? (u - 0.76) * 44 : 0), bot = y - 19 - (u > 0.86 ? (u - 0.86) * 40 : 0); for (let q = Math.round(top); q <= bot; q++) { const e = q < top + 2 || q > bot - 2; C.put(x + i, q, e ? BOD[q < top + 2 ? 0 : 2] : Math.hypot(D.mod(i + 34, 17) - 8, q - (top + bot) / 2) < 3 ? 0xf8d480 : pick(RED, 0.4 + (q - top) / 14 + (u > 0.8 ? 0.5 : 0), x + i, q)); } }
    wheel(x + 4, 17, false); C.line(x + 32, y - 26, x + 76, y - 32, 0x94583c, 2); C.line(x + 32, y - 27, x + 76, y - 33, 0xe0a060, 1);
    for (let i = -40; i <= 36; i++) { const u = (i + 40) / 76, h = Math.sin(u * Math.PI) * 9; for (let q = 0; q < 6 + h; q++) C.put(x + i, y - 90 - h + q, pick(Math.floor((i + 40) / 9) % 2 ? [0xfff0d0, 0xe0c4a8, 0xb09088] : [0x3ca0a0, 0x2c7080, 0x24485c], q < 2 ? 0 : 0.7 + q / 9, x + i, q)); if (i % 3 === 0) C.rect(x + i, y - 84, 1, 3 + (i % 2), 0xf8d480); }
    f.light(x, y - 50, 50, 0.3, 1);
  }
  const HORSE = [0xf0e4d8, 0xc0a8a4, 0x806c78], HORSE2 = [0xa86c4c, 0x744440, 0x482c34];
  function road(f, s, A, t, v, n) {
    const R = A.road, P = f.at(1), cast = {}, i0 = clamp(n - 827, 0, 8), rolling = n >= 828 && n !== 834;
    const cam = s.track('gaza', n <= 826 ? 0 : 130 + i0 * 150, n <= 827 ? 3 : 7), CX = cam + 246;
    f.camera(cam); A.cam = cam;
    D.shine(f, n >= 832 ? 330 : 110, 54, { r: 14, halo: 200 });
    f.layer(R.dunes, 0.15, { x: -30, y: 114 }); f.layer(R.mid, 0.4, { x: -30, y: 122 }); f.layer(R.land, 1, { x: -30, y: 170 });
    for (const x of [330, 700, 1190, 1610]) D.place(f, R.aca, x, Math.round(GAZA(x) + 8)); for (const x of [90, 480, 860, 1020, 1400, 1760]) D.place(f, R.broom, x, Math.round(GAZA(x) + 14));
    if (n === 826) { cast.ang = two({ person: 'angel', cloth: [0xffffff, 0xfcf0cc, 0xe0c48c], x: 176, y: 242, dir: 1, hand: v > 1 ? [9, -17] : null, fade: 1.4 }); cast.phr = two({ person: 'actsPhilip', x: 236, y: 246, dir: v > 1.6 ? 1 : -1 }); f.light(180, 210, 100, 0.9 * clamp(v / 2, 0, 1), 1); }
    if (n >= 827) {
      const x = Math.round(CX + (n === 827 ? lerp(260, 40, clamp(v / 3.4, 0, 1)) * 1 : 0)), moving = s.track('roll', rolling ? 1 : n === 827 && v < 3.4 ? 1 : 0, 1), turn = cam / 17 + (n === 827 ? -Math.min(v, 3.4) * 3.6 : 0);
      const y = 240, dir = 1, seated = n >= 831 && (n > 831 || v > 3.2);
      D.drawHorse(P, x + 96, y - 3, 1.5, dir, HORSE2, t, moving > 0.5); D.drawHorse(P, x + 90, y + 1, 1.5, dir, HORSE, t + 0.4, moving > 0.5);
      chariot(f, P, x, y, turn, () => {
        const rd = n === 827 ? false : n <= 830 || n === 832 || n === 833, scroll = (Q, a, b) => { Q.rect(a - 7, b - 5, 16, 10, 0xfff4d8); Q.rect(a - 9, b - 6, 3, 12, 0xd8a068); Q.rect(a + 8, b - 6, 3, 12, 0xd8a068); for (let i = 0; i < 3; i++) Q.rect(a - 5, b - 3 + i * 3, 11, 1, 0x745c50); };
        const E = { who: 'actsEunuch', turban: [0xfff4e0, 0xd0b8a8], dir: seated && n !== 832 && n !== 833 ? -1 : 1, pose: 'sit', look: rd ? 'down' : 'ahead', hand: n === 831 && v > 1 ? [-7, -13] : n === 834 && v > 0.6 ? [8, -13] : rd ? [8, -10] : null, blink: D.mod(t, 4.3) < 0.12 };
        D.person(D.scaled(P.as('actsEunuch'), x + 6, y - 30, 2), x + 6, y - 30, E); if (rd) scroll(P, x + 22, y - 50);
        if (seated) D.person(D.scaled(P.as('actsPhilip'), x - 20, y - 30, 2), x - 20, y - 30, { who: 'actsPhilip', dir: 1, pose: 'sit', look: 'ahead', hand: n === 835 && v > 0.6 ? [7, -16] : n === 834 ? null : null });
      });
      // the driver, before them, on foot at the horses' heads
      if (n === 829 || n === 830 || (n === 831 && !seated)) { const run = n === 830 && v < 4; cast.phr2 = two({ person: 'actsPhilip', x: Math.round(n === 829 ? x - 130 + clamp(v - 2, 0, 3) * 12 : n === 830 ? x - 94 + clamp(v / 4, 0, 1) * 50 : x - 44), y: 247, dir: 1, pose: n === 831 ? 'stand' : 'walk', look: n === 831 ? 'up' : 'ahead', hand: n === 830 && v > 4 ? [7, -17] : null }); A.dustX = run ? cast.phr2.x : 0; const p = cast.phr2; D.person(D.scaled(P.as('actsPhilip'), p.x, p.y, 2), p.x, p.y, { who: 'actsPhilip', ...p, frame: t * (run ? 9 : 4) }); delete cast.phr2; if (n === 829) f.light(p.x, 214, 80, clamp(v - 0.5, 0, 1) * 0.9, 1); }
      if (n === 832 || n === 833) { // what the scroll says, beside the road
        const lx = cam + 420; if (n === 832) { cast.shear = two({ person: 'cainan', x: lx + 8, y: 236, dir: -1, pose: 'kneel', look: 'down', hand: [8, -8] }); D.drawFlock(f, t, A.sheep, 6, [lx - 6, lx + 80, 208, 222], { seed: 857, scale: 1 }); D.drawBeast(f, A.lamb, lx - 24, 238, { dir: 1, pose: 'down', name: 'lamb' }); } else { D.drawBeast(f, A.lamb, lx - 24, 236, { dir: -1, pose: 'down', name: 'lamb' }); }
        f.light(lx - 20, 220, 50, n === 833 ? 0.9 : 0.5, 1); }
    }
    A.word = s.track('word', n === 829 || n === 835 ? 1 : 0, 2); K.cast(f, s, A, cast);
  }

  // ---- the water
  function paintOasis(k) {
    const dune = k.layer(560, 130), land = k.layer(560, 130), CX = 300, W = [0xe4fcf0, 0x7cdcd4, 0x38acb8, 0x1c7c9c, 0x145478];
    D.paintRange(dune, { ridge: (x) => 66 - 44 * Math.exp(-(((x - 420) / 120) ** 2)) - 24 * Math.exp(-(((x - 110) / 100) ** 2)) + Math.sin(x / 25) * 1.5, cols: [0xfff0c4, 0xf8cc88, 0xdc9c68, 0xb07458], grain: 110, seed: 861, light: -1 });
    D.paintLand(land, { top: 140, line: (x) => 178 + Math.sin(x / 60) * 4, bottom: 270, seed: 862, cols: (x, y) => { const d = Math.hypot((x - CX) / 210, (y - 224) / 52); return d < 1 ? [0xc4dc78, 0x8cb454, 0x5c8c4c, 0x3c6844] : [0xfff0c0, 0xf4cc8c, 0xd8a068, 0xac7454]; }, over: (x, y) => { const d = Math.hypot((x - CX) / 142, (y - 222) / 28) + (vnoise(x / 20, y / 6, 863) - 0.5) * 0.16; return d < 0.95 ? pick(W, 0.6 + (y - 196) / 24 + (vnoise(x / 24, y / 2.6, 864) - 0.5) * 1.6, x, y) : d < 1.02 ? 0xfff4cc : undefined; }, marks: [['grass', 10, [0xf0f49c, 0xa0bc5c, 0x4c7444]]] });
    return { dune, land, p1: D.paintPlant(k, 'date', 865, 1.7), p2: D.paintPlant(k, 'date', 866, 1.35), pap: D.paintPlant(k, 'papyrus', 867, 0.8) };
  }
  function oasis(f, s, A, t, v, n) {
    const O = A.oasis, P = f.at(1), cast = {}, X = 250;
    f.camera(0); D.shine(f, 210, 52, { r: 12, halo: 180 });
    f.layer(O.dune, 0.3, { x: -40, y: 96 }); f.layer(O.land, 1, { x: -40, y: 140 });
    D.place(f, O.p1, 392, 200); D.place(f, O.p2, 430, 208); D.place(f, O.p2, 350, 194);
    f.water(110, 196, 410, 252, 194, 1);
    for (let i = 0; i < 26; i++) { const x = 160 + h2(i, 868) * 200, y = 204 + h2(i, 869) * 36; if (Math.sin(t * 1.8 + i * 2) > 0.3) { P.glow(x, y, [1, 1, 0.96], 1.1); P.glow(x + 1, y, [1, 1, 0.96], 1.1); P.glow(x + 2, y, [0.8, 1, 1], 1); } }
    const cx = 67; D.drawHorse(P, cx + 70, 235, 1.3, 1, HORSE, t, false); chariot(f, P, cx - 20, 240, 0, () => { if (n === 836 && v < 3) return; });
    const E = { person: 'actsEunuch', turban: [0xfff4e0, 0xd0b8a8] };
    if (n === 836 || n === 837) { cast.oe = two({ ...E, x: n === 836 ? K.go(v, 120, 176) : 176, y: 249, dir: 1, hand: n === 836 && v > 1.6 ? [9, -15] : n === 837 && v > 2 ? [5, -16] : null, look: n === 837 && v > 2 ? 'up' : 'ahead' }); cast.op = two({ person: 'actsPhilip', x: n === 836 ? K.go(v, 90, 208) : 208, y: 251, dir: n === 837 ? -1 : 1, hand: n === 837 && v < 2.4 ? [7, -14] : null }); f.light(150, 220, 60, 0.35, 1); }
    if (n === 838) { const W = K.wade(f, () => 222), b = clamp((v - 4) / 2.4, 0, 1), under = Math.sin(b * 3.14); K.cast(W, s, A, { we: two({ ...E, x: K.go(v, 170, X + 16), y: Math.round(234 + under * 17), dir: -1, look: under > 0.3 ? 'down' : 'ahead', hand: v > 3 ? [4, -14] : null }), wp: two({ person: 'actsPhilip', x: K.go(v, 140, X - 18), y: 234, dir: 1, hand: v > 3 ? [9, -14 + Math.round(under * 5)] : null }) }, { set: 'wade', walk: () => ({ pace: 30, max: 4 }) }); }
    if (n === 839) { const gone = clamp((v - 0.8) / 1.4, 0, 1); cast.oe2 = two({ ...E, x: 196, y: 248, dir: v > 3.4 ? -1 : 1, smile: true, look: v < 3.4 ? 'up' : 'ahead', hand: v > 3 ? [6, -21] : null }); if (gone < 1) D.person(D.scaled(f.at(1, { reveal: 1 - gone }).as('actsPhilip'), 236, 248, 2), 236, Math.round(248 - gone * 30), { who: 'actsPhilip', dir: 1, look: 'up', wind: 1 }); A.gone = gone; f.light(236, 210, 90, 1 - Math.abs(gone - 0.5), 1); }
    f.light(X, 214, 80, n === 838 ? 0.7 : 0.2, 1); A.dipL = s.track('dipL', n === 838 ? 1 : 0, 2.4);
    K.cast(f, s, A, cast); D.place(f, O.pap, 432, 250); D.place(f, O.pap, 460, 256);
  }

  // ---- the coast
  function paintCoast(k) {
    const land = k.layer(560, 170), LINE = (x) => 34 + (1 - clamp(x / 420, 0, 1)) ** 1.5 * 96;
    D.paintLand(land, { top: 100, line: (x) => 100 + 130 - LINE(x) + 20, bottom: 270, seed: 871, swell: 1.4, cols: [0xe4e490, 0xb4c068, 0x7c9850, 0x547444, 0x3c5840], over: (x, y, p) => D.trail(x, y, 232 + Math.sin(x / 60) * 8 - x * 0.02, 5 + p * 4, [0xfff0c4, 0xe0c090], 872), marks: [['grass', 12, [0xf8f4a8, 0xacb860, 0x587440]], ['grass', 2, [0xffd0c0, 0xe87c6c, 0x6c7848]]] });
    const towns = k.layer(560, 150), C = [0xffffff, 0xf4e4cc, 0xd0b8b0, 0x9c90a4]; for (const [x0, x1, b, r] of [[30, 88, 60, 2], [186, 250, 104, 2]]) D.paintVillage(towns, { x0, x1, base: () => b, cols: C, rows: r, seed: x0 + 3, lit: 0 });
    const ports = k.layer(560, 60); for (const [x0, x1, r] of [[322, 384, 2], [452, 548, 3]]) D.paintVillage(ports, { x0, x1, base: () => 58, cols: C, rows: r, seed: x0 + 3, lit: 0 });
    const cape = k.layer(560, 80); D.paintRange(cape, { ridge: (x) => 66 - clamp((x - 200) / 360, 0, 1) ** 1.4 * 44 + Math.sin(x / 17) * 2, cols: [0xc8d0d8, 0xa0acc8, 0x808cb0, 0x687498], grain: 24, seed: 873 });
    return { land, towns, cape, ports };
  }
  function coast(f, s, A, t, v) {
    const C = A.coast, P = f.at(1);
    f.camera(0); D.shine(f, 92, 92, { r: 15, halo: 200 });
    f.layer(C.cape, 0.2, { x: -40, y: 64 }); f.layer(C.ports, 0.2, { x: -40, y: 78 }); D.drawSea(f, t, 134, [0xfff8dc, 0xa8dce0, 0x509cc0, 0x2c6ca0], 0.3); D.flock(P, t, 6, 90, 0xffffff);
    f.layer(C.land, 1, { x: -40, y: 100 }); f.layer(C.towns, 1, { x: -40, y: 88 });
    [[20, 140], [178, 184], [313, 128], [460, 126]].forEach(([x, y], i) => f.light(x, y, 44, clamp(v - 1.4 - i * 1.3, 0, 1) * 0.9, 1));
    K.cast(f, s, A, { cph: two({ person: 'actsPhilip', x: K.go(v, 110, 262), y: 246, dir: 1, hand: v > 5 ? [8, -17] : null }) }); f.light(250, 216, 60, 0.35, 1);
    D.windGrass(P, t, [0, 480, 226, 266], [0xfcf8b0, 0xb4bc64], { count: 80, seed: 874 });
  }

  K.scene({
    id: 'acts-philip',
    verses: {
      '8:1': 'Dawn over the hills round Jerusalem. Saul watches them go: families with bundles, on every path out of the city.',
      '8:2': 'The night before, by torchlight, good men had carried Stephen to his grave, weeping.',
      '8:3': 'Inside a dark house a family sits round its lamp. The door bursts open, and Saul stands there against the torches.',
      '8:4': 'But wherever they’re driven, in village after village, they tell the good news.',
      '8:5': 'Philip comes down a street of white columns in Samaria, and people gather round him.',
      '8:6': 'They hang on every word. A man who can’t move lies at his feet.',
      '8:7': 'Dark things flee shrieking into the air, and the man gets up.',
      '8:8': 'The whole street is glad.',
      '8:9': 'Till then the city had belonged to Simon, who stands at night between green fire and violet.',
      '8:10': 'Sparks circle his head and people go down on their knees. This man is the great power of God!',
      '8:11': 'His fires leap higher. He had held them like this for years.',
      '8:12': 'Now it’s day, and there is a pool in the street, and men and women wait to be baptized.',
      '8:13': 'Even Simon goes down into the water.',
      '8:14': 'Word reaches Jerusalem, and Peter and John come up the street.',
      '8:15': 'In an olive grove at evening the two of them lift their hands and pray for these people.',
      '8:16': 'They kneel in a half circle under the trees, and wait.',
      '8:17': 'Hands are laid on them, one after another, and on each a small flame wakes.',
      '8:18': 'Simon has been watching. He walks up with a purse.',
      '8:19': 'He holds it out. Sell me that power too.',
      '8:20': 'Peter flings out his hand, and the coins spill on the grass. Keep your money, and die with it!',
      '8:21': 'Simon steps back. You have no part in this. Your heart is crooked.',
      '8:22': 'Peter points up. Turn round, and ask God to forgive you. Simon’s knees give way.',
      '8:23': 'I can see it in you, bitter as gall, and tied like a prisoner.',
      '8:24': 'Pray for me, says Simon, on his knees, so that none of it happens.',
      '8:25': 'The apostles go home by the hill paths, telling it in every village.',
      '8:26': 'An angel stands on the desert road and points south: go that way, Philip.',
      '8:27': 'A chariot comes over the sand, with horses and a canopy, and in it a great man of Ethiopia.',
      '8:28': 'As it rolls along he is reading aloud from a scroll.',
      '8:29': 'Philip follows on foot, and light comes round him. Go up to that chariot.',
      '8:30': 'He runs till he is beside the wheel. Do you understand what you’re reading?',
      '8:31': 'How can I, unless someone explains it? The man holds out his hand, and Philip climbs up.',
      '8:32': 'They read it together: like a lamb with its shearer, he did not open his mouth. A lamb lies still by the road.',
      '8:33': 'Then the lamb is alone in the light. His life is taken from the earth.',
      '8:34': 'The chariot stops. Who does the prophet mean, himself or somebody else?',
      '8:35': 'They roll on, and Philip begins right there, and tells him about Jesus.',
      '8:36': 'Palms, and among them water! Look, he says, why shouldn’t I be baptized?',
      '8:37': 'With his hand on his heart he looks up: I believe that Jesus Christ is the Son of God.',
      '8:38': 'They wade in together, and he goes under, and comes up shining.',
      '8:39': 'Philip fades into the light and is gone. The man lifts his hand and laughs for joy.',
      '8:40': 'Philip walks north along the sea, and town after town lights up, all the way to Caesarea.',
    },
    skies: SKIES, sky, place,
    places: { raid: { horizon: 200, draw: raid }, hills: { horizon: 170, draw: hills }, samaria: { horizon: 150, draw: samaria }, grove: { horizon: 180, draw: grove }, road: { horizon: 170, draw: road }, oasis: { horizon: 160, draw: oasis }, coast: { horizon: 134, draw: coast } },
    setup: (k) => ({ raid: paintRaid(k), hills: paintHills(k), samaria: paintSamaria(k), grove: paintGroveL(k), road: paintRoad(k), oasis: paintOasis(k), coast: paintCoast(k), sheep: D.beasts(k, 'sheep', [0xfffaf0, 0xf0dcc4, 0xc8aca0, 0x94808c, 0x5c5060], 1), lamb: D.beasts(k, 'sheep', [0xffffff, 0xfcf0e0, 0xdcc8bc, 0xa8949c, 0x6c6070], 1) }),
    post(f, s, A, t, v, n, where) {
      if (where === 'grove') { D.shaft(f, t, 250, 250, A.pray * 0.9, { spread: 90, lean: 40, color: 0xfff0b0 }); }
      if (where === 'road') { if (n === 829) D.shaft(f, t, 130, 246, A.word * 0.8, { spread: 26, lean: 20, color: 0xfff4d0 }); D.haze(f, t, 168, 190, 0xfff0c8, 0.2, 9); if (n >= 827 && n !== 834) for (let i = 0; i < 10; i++) { const u = D.mod(t * 0.8 + h2(i, 881), 1); f.puff(236 - u * 60 + h2(i, 882) * 12, 242 - u * 9, 2 + u * 5, 0.5 * (1 - u), 0xf8e0b0); } }
      if (where === 'oasis') { if (A.dipL > 0.02) D.shaft(f, t, 254, 236, A.dipL * 0.8, { spread: 30, lean: 20, color: 0xfffce0 }); if (n === 839) D.shaft(f, t, 236, 248, 1 - A.gone * 0.5, { spread: 18, lean: 0, color: 0xffffff }); }
      if (where === 'hills' && n !== 802) D.haze(f, t, 150, 196, 0xfff0d0, 0.18, 6);
    },
  });
})(globalThis.Diorama);
