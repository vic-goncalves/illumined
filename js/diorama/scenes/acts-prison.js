// Acts 5:1-6:7. A dark storeroom with one door full of daylight, and twice something is carried out through it. A white street at evening with the
// sick lying along it, and one man's shadow coming, longer than the street is wide. A prison at midnight whose door opens by itself. The temple
// court from high up at sunrise. The council from its back row. A road where four hundred men follow a man, and then nobody. Striped awnings over tables.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, acts: K } = D;
  const pick = K.pick, two = K.two;
  const TWELVE = ['peter', 'andrew', 'james', 'john', 'philip', 'bartholomew', 'thomas', 'matthew', 'jamesless', 'thaddaeus', 'zealot', 'actsMatthias'];
  D.PEOPLE.actsAnanias = { ...D.PEOPLE.haran, cloth: [0x9c6cb4, 0x6c4488, 0x44285c] };
  D.PEOPLE.actsSapphira = { ...D.PEOPLE.rebekah, cloth: [0xb884c8, 0x845898, 0x543868] };
  D.PEOPLE.actsGamaliel = { ...D.PEOPLE.noah, cloth: [0xf4ecdc, 0xc8b8ac, 0x887880] };
  D.PEOPLE.actsStephen = { ...D.PEOPLE.japheth, cloth: [0xf8f0e0, 0xd4dce4, 0x98a8c0] };
  D.PEOPLE.actsPhilip = { ...D.PEOPLE.shem, cloth: [0x58b0a4, 0x34807c, 0x20545c] };
  const ease = (s, key, y, sec = 2) => Math.round(s.track(`${key}Row`, y, sec));
  const HAT = [0xfcf4e4, 0xc8bcb4], STEEL = [0xc8d0dc, 0x7c88a0];
  const SKIES = {
    room: { cols: [0xe8dcb8, 0xf4e8c4, 0xfcf0d0, 0xfff8e0, 0xfffcec], amb: [0.74, 0.66, 0.72] },
    grave: { cols: [0xc8b898, 0xd4c4a4, 0xe0d0b0, 0xe8dcc0, 0xf0e4cc], amb: [0.5, 0.46, 0.58] },
    low: { cols: [0x5078a8, 0xa49cac, 0xecb48c, 0xfcd088, 0xfff0a8], amb: [0.98, 0.84, 0.8] },
    night: { cols: [0x050820, 0x0c163c, 0x182a58, 0x284470, 0x3c5880], amb: [0.36, 0.42, 0.74] },
    morn: { cols: [0x4c80b8, 0x90b0c8, 0xe0ccb8, 0xfce0a8, 0xfff0bc], amb: [0.98, 0.92, 0.88] },
    sunrise: { cols: [0x3c5c98, 0x9088ac, 0xe8a898, 0xfcc880, 0xffeca4], amb: [0.92, 0.8, 0.82] },
    court: { cols: [0x1c1010, 0x281818, 0x34201c, 0x402820, 0x4c3024], amb: [0.62, 0.5, 0.56] },
    dust: { cols: [0x6c7c9c, 0xa8a4a8, 0xdcc4a4, 0xf4d8a0, 0xfcecc0], amb: [0.96, 0.86, 0.78] },
    dead: { cols: [0x241c2c, 0x443040, 0x745058, 0xac7868, 0xdca880], amb: [0.6, 0.5, 0.56] },
    fair: { cols: [0x4494cc, 0x80bcdc, 0xbce0e0, 0xecf0d8, 0xfcf8e0], amb: [1.02, 0.97, 0.92] },
  };
  // verses here run over two chapters: 5:1 is 501, 6:1 is 601
  const DOOR = new Set([517, 518, 519, 520, 522, 523]), TOP = new Set([521, 525, 526, 542]), WASTE = new Set([536, 537]);
  const place = (n) => (n >= 601 ? 'tables' : n <= 511 ? 'store' : n <= 516 ? 'street' : DOOR.has(n) ? 'prison' : TOP.has(n) ? 'court' : WASTE.has(n) ? 'waste' : 'back');
  const sky = (n) => ({ tables: 'fair', store: [505, 506, 510, 511].includes(n) ? 'grave' : 'room', street: 'low', prison: n >= 522 ? 'morn' : 'night', court: n === 542 ? 'fair' : 'sunrise', waste: 'dust', back: 'court' })[place(n)];

  // ---- the storeroom
  const DX = 356;
  function paintStore(k) {
    const L = k.layer(480, 270), C = [0xffe4b4, 0xe8b484, 0xb87c60, 0x845050, 0x583848, 0x38263c, 0x20182c], out = k.layer(120, 170);
    K.masonry(L, { y1: 206, cols: C, course: 15, wide: 34, seed: 511, hole: K.arch(DX, 40, 92, 206), shade: (x, y) => 1.4 + Math.abs(x - DX) / 105 + Math.max(0, 80 - y) / 60 });
    for (let y = 206; y < 270; y++) for (let x = 0; x < 480; x++) {
      const p = (y - 206) / 64, u = (x - DX) / (0.6 + p) + 900, lx = DX - p * 210, lit = Math.abs(x - lx) < 38 + p * 62;
      L.put(x, y, pick(C, (lit ? 0.4 : 3.1 + Math.abs(x - DX) / 260) + (u % 40 < 1.4 || Math.sqrt(p) * 5 % 1 < 0.09 ? 0.7 : 0) + (h2(Math.floor(u / 40), Math.floor(Math.sqrt(p) * 5)) - 0.5) * 0.7, x, y));
    }
    // great jars and sacks along the wall
    for (const [x, w, h, z] of [[24, 24, 66, 0], [66, 22, 58, 1], [104, 25, 70, 2], [440, 24, 64, 3], [148, 18, 46, 4]]) for (let y = 0; y < h; y++) { const u = y / h, r = u < 0.1 ? w * 0.42 : u < 0.18 ? w * 0.34 : w * (0.5 + 0.5 * Math.sin((u - 0.1) * 3.3) ** 0.8) * (u > 0.85 ? 1 - (u - 0.85) * 2.4 : 1); for (let d = -r; d <= r; d++) L.put(x + d, 214 - h + y, pick([0xf4b080, 0xc87c58, 0x945048, 0x603640, 0x3c2438, 0x241a2c], 1.8 + (x < DX ? -d : d) / r * 1.5 + (Math.abs(u - 0.3) < 0.02 || Math.abs(u - 0.36) < 0.015 ? 1 : 0) + (u < 0.04 ? -1 : 0), d, y)); }
    D.paintRange(out, { ridge: (x) => 96 + Math.sin(x / 15) * 5, cols: [0xe8d0a0, 0xd0b088, 0xb09478, 0x907c70], grain: 22, seed: 512 });
    for (let y = 124; y < 170; y++) for (let x = 0; x < 120; x++) out.put(x, y, pick([0xfcecc4, 0xecd0a0, 0xd0b088], (y - 124) / 30 + (vnoise(x / 12, y / 4, 513) - 0.5), x, y));
    return { L, out };
  }
  const wrapped = (P, x, y) => { P.as('shroud').poly([[x - 30, y - 3], [x - 24, y - 7], [x + 20, y - 8], [x + 30, y - 4], [x + 26, y + 3], [x - 26, y + 4]], 0xece0cc); P.poly([[x - 26, y + 1], [x + 26, y], [x + 26, y + 3], [x - 26, y + 4]], 0xb4a4a4); for (let i = -20; i < 24; i += 9) P.line(x + i, y - 7, x + i + 2, y + 3, 0xc4b4ac, 1); };
  function store(f, s, A, t, v, n) {
    const P = f.at(1), cast = {}, S = A.store;
    f.camera(0); f.layer(S.out, 0, { x: DX - 60, y: 50 }); f.layer(S.L, 1);
    const day = [505, 506, 510, 511].includes(n) ? 0.6 : 1;
    f.light(DX - 30, 214, 130, 0.65 * day, 1);
    // money on the floor at Peter's feet
    const purse = n >= 502 || (n === 502 && v > 5);
    if (purse && (n > 502 || v > 5)) for (let i = 0; i < 16; i++) { const x = 226 + h2(i, 514) * 22, y = 252 - h2(i, 515) * 5; P.glow(x, y, [1, 0.84, 0.44], 0.95); P.glow(x + 1, y, [0.9, 0.66, 0.3], 0.95); }
    cast.speter = two({ person: 'peter', x: 192, y: 246, dir: 1, look: n === 504 || n === 505 || n === 510 ? 'down' : 'ahead', hand: n === 503 && v > 0.8 ? [8, -16] : n === 508 && v < 3 ? [9, -10] : n === 509 && v > 1 ? [9, -17] : n === 504 ? [7, -13] : null });
    cast.sjohn = two({ person: 'john', x: 156, y: 251, dir: 1, look: n === 505 || n === 511 ? 'down' : 'ahead' });
    K.crowd(f, s, A, 'witness', 5, [[34, 246, 4, 2], [66, 238, 4, 2], [92, 252, 4, 2], [118, 240, 4, 2], [12, 254, 4, 2]], (i) => ({ scale: 2, dir: (n === 505 || n === 510 || n === 511) && v > 0.8 && i % 3 === 0 ? -1 : 1, look: n === 511 ? 'down' : 'ahead', hand: (n === 505 || n === 510 || n === 511) && i % 3 && v > 0.5 ? [4, -17] : null }));
    if (n === 501) { cast.anan = two({ person: 'actsAnanias', x: 338, y: 236, dir: 1, hand: v > 1 ? [6, -13] : null }); cast.saph = two({ person: 'actsSapphira', x: 368, y: 238, dir: -1, look: 'down' }); f.light(352, 214, 60, 0.4, 1); }
    if (n === 502) { cast.anan = two({ person: 'actsAnanias', x: K.go(v, 338, 258, 1.2), y: 249, dir: 1 * -1, look: v > 4 ? 'down' : 'ahead', pose: v > 4.4 ? 'kneel' : 'stand', held: v < 5 ? (Q, x, y) => { Q.ellipse(x, y, 5, 5, 0xa85c44); Q.rect(x - 1, y - 7, 3, 2, 0xe8b070); } : undefined, hand: v < 5 ? [7, -12] : null }); cast.saph = two({ person: 'actsSapphira', x: 376, y: 236, dir: -1 }); }
    if (n === 503 || n === 504) cast.anan = two({ person: 'actsAnanias', x: 262, y: 249, dir: -1, look: n === 504 || v > 2 ? 'down' : 'ahead' });
    if (n === 505) cast.anan = two({ person: 'actsAnanias', x: 262, y: 251, dir: -1, pose: v < 1 ? 'stand' : v < 1.7 ? 'kneel' : 'lie', look: 'down' });
    const carry = (key, v0) => { const go = v > v0, x = Math.round(s.track(`${key}X`, go ? DX : 270, go ? 5 : 0.1)), y = 250 - Math.round((x - 270) / 86 * 30), gone = s.track(`${key}Gone`, go && v > v0 + 4.6 ? 0 : 1, 1); if (gone > 0.05) { const Q = f.at(1, { reveal: gone }); ['ishmael', 'cainan'].forEach((who, i) => D.person(D.scaled(Q.as('bearer'), x + (i ? 32 : -32), y + 2, 2), x + (i ? 32 : -32), y + 2, { who, dir: 1, pose: go ? 'walk' : 'stand', frame: t * 4 + i * 2, hand: [i ? -6 : 7, -13], look: 'down' })); wrapped(Q, x, y - 25); } };
    if (n === 506) carry('car1', 1.4);
    if (n >= 507 && n <= 509) cast.saph2 = two({ person: 'actsSapphira', x: n === 507 ? K.go(v, 356, 262) : 262, y: n === 507 && v < 1.5 ? 249 : 249, dir: n === 509 && v > 2.4 ? 1 : -1, hand: n === 508 && v > 2.4 ? [7, -14] : null });
    if (n === 509) { const k = clamp((v - 1.6) / 2, 0, 1); for (const [i, x] of [[0, 344], [1, 372]]) D.person(D.scaled(f.at(1, { reveal: k }).as('bearer'), x, 214, 2), x, 214, { who: i ? 'cainan' : 'ishmael', dir: -1, look: 'ahead' }); }
    if (n === 510) { if (v < 3) cast.saph2 = two({ person: 'actsSapphira', x: 262, y: 251, dir: -1, pose: v < 1 ? 'stand' : v < 1.6 ? 'kneel' : 'lie', look: 'down', fade: 0.6 }); else carry('car2', 4); }
    if (n === 510 && v < 1.2) s.track('car2X', 270, 0.1);
    f.light(196, 214, 70, 0.45, 1); K.cast(f, s, A, cast);
  }

  // ---- the street of the sick
  function paintStreet(k) {
    const L = k.layer(700, 270), C = [0xfffaf0, 0xf8e4c4, 0xe8c0a0, 0xc09490, 0x8c7088, 0x5c5478], far = k.layer(560, 70);
    const top = (x) => 104 + (x < 130 ? -34 : x < 300 ? 10 : x < 420 ? -22 : x < 560 ? 22 : -8);
    K.masonry(L, { y1: 206, cols: C, course: 13, wide: 34, seed: 521, solid: (x, y) => y >= top(x), hole: K.any(K.arch(74, 16, 172, 206), K.arch(366, 17, 170, 206), K.arch(620, 16, 172, 206), K.box(206, 134, 220, 156), K.box(470, 146, 484, 168)), shade: (x, y) => 0.3 + (y < top(x) + 4 ? -0.6 : 0) + ([130, 300, 420, 560].some((e) => x > e && x < e + 12) ? 1.8 : 0) });
    for (const cx of [74, 366, 620]) for (let y = 152; y < 206; y++) for (let x = cx - 18; x < cx + 18; x++) if (K.arch(cx, 17, 171, 206)(x, y) < 0) L.put(x, y, pick([0x7ca4b4, 0x4c7490, 0x34506c], 1 + (x % 7 === 0 ? 1 : 0), x, y));
    for (const [x0, y0] of [[206, 134], [470, 146]]) L.rect(x0, y0, 14, 22, 0x4c4460);
    K.paving(L, { y0: 206, cols: C, rows: 6, wide: 38, seed: 522, shade: (x, p) => 0.7 + p * 0.3 });
    D.paintVillage(far, { x0: 10, x1: 550, base: (x) => 66 - 16 * Math.sin(x / 180), cols: [0xf0ccb0, 0xc89c98, 0x987890, 0x6c6084], rows: 4, seed: 523, lit: 0.1 });
    return { L, far, fig: D.paintPlant(k, 'broom', 524, 0.9, [0xf098a8, 0xb0b470, 0x748c58, 0x4c6848]) };
  }
  const BEDS = [[150, 226, 0], [212, 246, 1], [262, 224, 2], [318, 248, 3], [366, 228, 4], [92, 248, 5]];
  function street(f, s, A, t, v, n) {
    const S = A.street, P = f.at(1), cast = {};
    f.camera(80); f.sunAt = [476, 90, 1];
    D.shine(f, 446, 92, { r: 13, halo: 170 });
    f.layer(S.far, 0.3, { x: -10, y: 60 }); f.layer(S.L, 1);
    const X0 = 80;
    // Peter comes up the street from the sun; his shadow goes before him
    const px = n === 512 ? 420 : n === 513 ? 400 : n === 514 ? 380 : n === 515 ? (v < 0.3 ? 420 : 236) : 230, at = s.track('sx', px, n === 515 ? 8 : 3), len = n === 515 ? 170 : 120;
    for (let q = 0; q < len; q++) for (let w = -6; w <= 6; w++) { const u = q / len, head = u > 0.86, W = head ? 3.4 : u > 0.16 ? 5.6 : 3; if (Math.abs(w) < W * (1 + u * 0.5) && bayer(Math.round(q), w + 8) > u * 0.35) P.put(X0 + at - 6 - q, 243 + w * 0.8 + q * 0.03 - (u > 0.4 ? 0 : 0), 0x745c7c); }
    BEDS.forEach(([x, y, i]) => {
      const X = X0 + x, healed = n >= 516 ? v > 0.6 + i * 0.5 : n === 515 ? at - x < 46 : false, who = ['jared', 'ruth', 'lamech2', 'rachel', 'samuel', 'cainan'][i];
      if (n < 514) return;
      P.rect(X - 21, y - 3, 42, 4, 0xa8745c); P.rect(X - 21, y - 5, 42, 2, [0xd86c5c, 0x5c94b0, 0xe8b45c][i % 3]); P.rect(X - 19, y + 1, 2, 5, 0x6c4848); P.rect(X + 17, y + 1, 2, 5, 0x6c4848);
      cast[`sick${i}`] = { person: who, x: X + (healed ? 26 : 0), y: y - 3, dir: healed ? 1 : i % 2 ? 1 : -1, pose: healed ? 'stand' : 'lie', hand: healed ? [6, -19] : null, smile: healed, look: healed ? 'up' : 'ahead', fade: 0.8 };
      if (healed) f.light(X + 20, y - 8, 30, 0.4, 1);
    });
    cast.stpeter = two({ person: 'peter', x: X0 + at, y: 246, dir: -1, pose: n === 515 && v < 8 ? 'walk' : 'stand', hand: n === 516 ? [7, -16] : null });
    cast.stjohn = two({ person: 'john', x: X0 + at + 32, y: 251, dir: -1, pose: n === 515 && v < 8 ? 'walk' : 'stand' });
    if (n <= 513) K.crowd(f, s, A, 'street', 30, n === 512 ? [[X0 + 330, 224, 90, 20], [X0 + 250, 240, 60, 22], [X0 + 150, 228, 60, 16]] : [[X0 + 200, 224, 80, 14], [X0 + 110, 236, 90, 24], [X0 + 60, 226, 60, 14]], (i) => ({ dir: 1, look: 'ahead', hand: n === 512 && i % 4 === 0 ? [6, -18] : n === 513 && i % 3 === 0 ? [4, -14] : null }));
    else K.crowd(f, s, A, 'street', 30, n === 516 ? [[X0 + 60, 214, 100, 8], [X0 + 300, 214, 130, 8], [X0 + 430, 236, 60, 20], [X0 + 190, 214, 70, 8]] : [[X0 + 140, 214, 200, 8], [X0 + 330, 214, 100, 8]], (i) => (n === 514 && v < i * 0.12 ? null : { dir: i % 2 ? 1 : -1, look: i % 3 ? 'down' : 'ahead', hand: n === 516 && v > 1 + i * 0.1 ? [6, -19] : null }));
    D.place(f, S.fig, X0 + 186, 214); K.cast(f, s, A, cast);
    f.light(X0 + at, 222, 60, 0.35, 1);
  }

  // ---- the prison
  function paintPrison(k) {
    const L = k.layer(480, 270), C = [0xe4d8d0, 0xb4a4ac, 0x847c98, 0x5c5c80, 0x3f4468, 0x282e50, 0x181c38];
    const top = (x) => (x > 306 ? 34 : x < 120 ? 96 : 66);
    K.masonry(L, { y1: 214, cols: C, course: 19, wide: 46, seed: 531, solid: (x, y) => x > 60 && y >= top(x), hole: K.any(K.arch(236, 34, 156, 214), K.box(150, 104, 168, 124), K.box(210, 90, 228, 110), K.box(262, 90, 280, 110), K.box(352, 74, 370, 96), K.box(412, 74, 430, 96)), shade: (x, y) => 1.2 + (y < top(x) + 3 ? -0.8 : 0) + (x > 306 && x < 322 ? -0.7 : 0) + (x > 296 && x < 307 ? 1.4 : 0) + (x < 70 ? -0.6 : 0) });
    for (let x = 60; x < 480; x += 18) L.rect(x, top(x) - 7, 10, 7, C[2]);
    K.paving(L, { y0: 214, cols: C, rows: 5, wide: 36, seed: 532, shade: (x, p) => 1.2 + p * 0.5 });
    const bars = k.layer(480, 130); for (const [x0, y0, h] of [[150, 104, 20], [210, 90, 20], [262, 90, 20], [352, 74, 22], [412, 74, 22]]) for (let q = 2; q < 18; q += 5) bars.rect(x0 + q, y0, 2, h + 1, 0x282840);
    return { L, bars, far: (() => { const h = k.layer(140, 100); D.paintVillage(h, { x0: 6, x1: 134, base: () => 96, cols: [0xb4a4ac, 0x847c98, 0x5c5c80, 0x3f4468], rows: 4, seed: 533, lit: 0.3 }); return h; })() };
  }
  function prison(f, s, A, t, v, n) {
    const S = A.prison, P = f.at(1), night = n <= 520, cast = {}, X = 236;
    f.camera(0);
    if (night) { D.drawStars(f, t, A.stars, 1); D.moon(f, 40, 58, 0.5, 9); } else D.shine(f, 34, 96, { r: 12, halo: 150 });
    f.layer(S.far, 0.3, { x: -10, y: 124 });
    const glory = s.track('glory', n === 519 || n === 520 ? 1 : 0, 2.2), open = s.track('jail', n === 519 || n === 520 ? 1 : n === 523 && v > 1.6 ? 1 : 0, 2.4), inside = (x, y) => K.arch(X, 34, 156, 214)(x, y) < 0;
    // cells: dark, or full of light; then the door leaves, folding back
    for (const [x0, y0, h] of [[150, 104, 20], [210, 90, 20], [262, 90, 20], [352, 74, 22], [412, 74, 22]]) for (let y = 0; y < h + 1; y++) for (let x = 0; x < 19; x++) if (glory > 0.03) P.glow(x0 + x, y0 + y, [1, 0.92, 0.66], 0.25 + glory * 0.9); else P.put(x0 + x, y0 + y, night ? 0x141630 : 0x30304c);
    f.layer(S.bars, 1);
    const w = Math.max(5, Math.round(34 * (1 - open * 0.85)));
    for (let y = 120; y < 215; y++) for (let x = X - 34; x <= X + 34; x++) { if (!inside(x, y)) continue; const e = Math.min(x - (X - 34), X + 34 - x); if (e < w) { const u = e / w; P.put(x, y, pick([0x98785c, 0x6c5450, 0x443a48, 0x282840], 1.2 + (Math.floor(u * 4) !== Math.floor((e + 1) / w * 4) ? 1.4 : 0) + ((y - 128) % 26 < 3 ? -1.1 : 0) + (glory > 0.3 && u > 0.8 ? -1.6 : 0), x, y)); } else if (glory > 0.03) P.glow(x, y, [1, 0.95, 0.76], 0.3 + glory * 0.85); else P.put(x, y, 0x181a34); }
    f.layer(S.L, 1);
    if (glory > 0.03) f.light(X, 196, 170, glory * 1.2, 1);
    // two torches by the door
    for (const x of [186, 286]) { P.rect(x - 1, 168, 3, 14, 0x5c4440); D.fire(P, t + x, x, 168, 3, 11, night ? 1 : 0.3); f.light(x, 162, 76, night ? 0.85 : 0.2, 1); }
    A.glory = glory;
    if (n === 517) { cast.jpriest = two({ person: 'actsCaiaphas', turban: [0xf8dc88, 0xc89040], x: K.go(v, 20, 110), y: 246, dir: 1, hand: v > 3 ? [8, -18] : null }); [['actsPriest', 0], ['actsPriest', 1], ['actsCaptain', 2]].forEach(([w2, i]) => { cast[`jp${i}`] = two({ person: w2, turban: w2 === 'actsPriest' ? HAT : STEEL, x: K.go(v, -10, 78 - i * 26), y: 244 + i * 5, dir: 1 }); }); f.light(100, 220, 80, 0.7, 1); }
    if (n === 518) { const go = v > 5; TWELVE.forEach((w2, i) => { const x = lerp(-10 - i * 17, X, clamp((v - i * 0.12) / 6, 0, 1)); const u = clamp((x - 180) / 56, 0, 1), y = Math.round(lerp(240 + (i % 2) * 6, 216, u)); if (u < 1) D.person(P.as(w2), Math.round(x), y, { who: w2, figure: 'crowd', dir: 1, pose: 'walk', frame: t * 4 + i, look: 'down' }); }); }
    if (n === 518 || n === 522 || n === 523) for (const [i, x] of [[0, 170], [1, 304]]) cast[`guard${i}`] = two({ person: 'actsCaptain', turban: STEEL, x, y: 232, dir: i ? -1 : 1, hold: 'staff', look: n === 523 && v > 2.4 && i ? 'down' : 'ahead' });
    if (n === 519 || n === 520) {
      cast.jangel = two({ person: 'angel', cloth: [0xffffff, 0xfcf0cc, 0xe0c48c], x: n === 519 ? 236 : 262, y: 234, dir: n === 519 ? 1 : 1, hand: n === 520 ? [8, -19] : n === 519 && v > 1.6 ? [7, -15] : null, fade: 1.4 });
      TWELVE.forEach((w2, i) => { const x = 300 + (i % 6) * 21 + (i > 5 ? 9 : 0); cast[`j_${w2}`] = { person: w2, x: n === 519 ? (v < 1.6 + i * 0.2 ? 240 : x) : x + (v > 2 ? 14 : 0), y: 240 + (i > 5 ? 12 : 0), dir: n === 520 && v > 2 ? 1 : -1, fade: 0.8 }; if (n === 519 && v < 1.6 + i * 0.2) delete cast[`j_${w2}`]; });
    }
    if (n === 522) { cast.off = two({ person: 'actsCaptain', turban: STEEL, x: K.go(v, 60, 210), y: 246, dir: 1, hand: v > 4 ? [8, -16] : null }); }
    if (n === 523) { cast.off = two({ person: 'actsCaptain', turban: STEEL, x: 210, y: 246, dir: v > 4 ? -1 : 1, hand: v > 2.6 ? [8, -12] : null, look: v > 4 ? 'down' : 'ahead' }); }
    K.cast(f, s, A, cast);
  }

  // ---- the temple court from high up
  function paintCourt(k) {
    const L = k.layer(560, 270), C = [0xfff8e0, 0xf8dcb0, 0xe4b890, 0xb88c84, 0x84687c, 0x5c4c6c], far = k.layer(560, 80), wall = k.layer(560, 80);
    D.paintRange(far, { ridge: (x) => 30 + Math.sin(x / 70) * 9 + Math.sin(x / 21) * 2, cols: [0xc8b0b0, 0x988ca4, 0x747094, 0x585880], grain: 28, seed: 541, light: 1 });
    // the long porch along the far side of it
    for (let y = 20; y < 80; y++) for (let x = 0; x < 560; x++) { const c = x % 14; wall.put(x, y, y < 24 ? C[0] : y < 32 ? pick(C, 1.6, x, y) : c < 5 ? pick(C, 0.4 + c * 0.4, x, y) : pick(C, 3.6 + (y - 32) / 40, x, y)); }
    // the wide floor, falling away: squares that shrink with distance
    for (let y = 150; y < 270; y++) for (let x = 0; x < 560; x++) { const p = (y - 146) / 124, z = 1 / p, u = (x - 280) * z / 40, w = z * 2.6, q = (Math.floor(u) + Math.floor(w)) % 2; L.put(x, y, pick(C, 0.6 + (q ? 0.55 : 0) + (D.mod(u, 1) < 0.05 || D.mod(w, 1) < 0.08 ? 0.6 : 0) + p * 0.7 + (h2(Math.floor(u), Math.floor(w)) - 0.5) * 0.4, x, y)); }
    const near = k.layer(560, 60); for (let y = 0; y < 60; y++) for (let x = 0; x < 560; x++) { const m = D.mod(x, 62), up = m < 36; if (y < (up ? 16 : 34)) continue; near.put(x, y, pick([0xa07c84, 0x6c5470, 0x483c5c, 0x2c2844], 0.8 + (y - (up ? 16 : 34) < 3 ? -0.8 : 1) + (m > 32 && up ? 0.8 : 0) + (y % 14 === 0 ? 0.6 : 0), x, y)); }
    const house = k.layer(190, 180); K.jerusalem(house, 96, 166, 1.35, C, { gold: [0xfffff4, 0xffecc0, 0xecc090, 0xb48c80] });
    return { L, far, wall, near, house };
  }
  function court(f, s, A, t, v, n) {
    const S = A.court, P = f.at(1), cast = {}, X = 200;
    f.camera(s.track('courtCam', n === 542 ? 20 : 0, 6));
    D.shine(f, n === 542 ? 90 : 62, n === 542 ? 56 : 116, { r: 14, halo: 190 });
    f.layer(S.far, 0.2, { x: -30, y: 78 }); f.layer(S.wall, 0.8, { x: -30, y: 76 }); f.layer(S.L, 1, { x: -30 });
    f.layer(S.house, 1, { x: 270, y: 10 });
    // long early shadows
    const shade = (x, y, l) => { for (let q = 0; q < l; q++) for (let w = 0; w < 4; w++) if (bayer(Math.round(x + q), y + w) > q / l * 0.5) P.put(x + 3 + q, y - 1 + w * 0.6 + q * 0.12, 0xa07c80); };
    const ring = n === 521 ? clamp(v / 5, 0, 1) : 1;
    K.crowd(f, s, A, 'lesson', 50, [[X - 60, 206, 40, 26], [X + 62, 206, 40, 26], [X, 190, 90, 8], [X - 40, 226, 60, 10], [X + 44, 226, 60, 10]], (i) => (i / 50 > ring ? null : { dir: [1, -1, i % 2 ? 1 : -1, 1, -1][i % 5], look: 'ahead', hand: n === 526 && i % 4 === 0 && v > 2 ? [8, -20] : null }));
    ['peter', 'john', 'james', 'andrew', 'thomas'].forEach((w, i) => { const x = X + [0, 16, -16, 26, -26][i], y = 208 + [0, 3, 3, -3, -3][i], led = n === 526 && v > 3.4; if (n === 542 && i > 1) return; shade(x, y, 26); cast[`te_${w}`] = { person: w, x: led ? x + 84 : x, y: ease(s, `te${i}`, led ? y + 14 : y), dir: i % 2 ? 1 : -1, hand: led ? null : i === 0 ? [7, -17] : i === 1 ? [6, -14] : null }; });
    if (n === 525) { cast.teller = { person: 'cainan', x: K.go(v, X + 110, 420), y: 236, dir: v > 0.3 ? 1 : -1 }; }
    if (n === 526) [0, 1, 2, 3].forEach((i) => { cast[`tcap${i}`] = { person: 'actsCaptain', turban: STEEL, x: K.go(v, 470 + i * 12, X + 96 + i * 17), y: 218 + (i % 2) * 8, dir: -1, hand: i === 0 && v > 3 ? [7, -10] : null }; });
    if (n === 542) { [[330, 'james'], [396, 'andrew'], [90, 'philip'], [440, 'thomas']].forEach(([x, w], j) => { cast[`td_${w}`] = { person: w, x, y: 226 + (j % 2) * 8, dir: 1, hand: [7, -15] }; for (let q = 0; q < 4; q++) cast[`tdl${j}${q}`] = { person: D.FOLK[(j * 5 + q * 3) % D.FOLK.length], x: x + 14 + q * 9, y: 224 + (j % 2) * 8 + (q % 2) * 7, dir: -1 }; }); }
    f.light(X, 200, 80, 0.4, 1); K.cast(f, s, A, cast);
    f.layer(S.near, 1.1, { x: -30, y: 218 + 8 });
  }

  // ---- the council from its back row
  function paintBack(k) {
    const L = k.layer(480, 270), C = [0xffd8a0, 0xe8a474, 0xb46c58, 0x7c4850, 0x503246, 0x34243c, 0x1e182c];
    K.masonry(L, { y1: 196, cols: C, course: 20, wide: 50, seed: 551, hole: K.arch(384, 30, 128, 196), shade: (x, y) => 2.2 + Math.abs(x - 240) / 170 + Math.max(0, 70 - y) / 50 });
    for (let y = 96; y < 196; y++) for (let x = 352; x < 416; x++) if (K.arch(384, 30, 128, 196)(x, y) < 0) L.put(x, y, pick([0x8c5c48, 0x5c3c3c, 0x3c2834, 0x241c2c], 1.3 + ((x - 354) % 15 < 1 ? 1.2 : 0) + (y % 30 < 3 ? -0.8 : 0), x, y));
    for (const x of [30, 158, 298, 456]) K.column(L, { x, w: 26, top: 24, foot: 198, cols: C, light: x < 240 ? 1 : -1, dark: 1.2 });
    for (let y = 12; y < 26; y++) for (let x = 0; x < 480; x++) L.put(x, y, pick(C, 3 + (y > 22 ? 1.4 : y < 15 ? -0.8 : 0) + (x % 16 < 8 ? 0.5 : 0), x, y));
    for (let y = 196; y < 270; y++) for (let x = 0; x < 480; x++) { const p = (y - 196) / 74, u = (x - 240) / (0.6 + p), r = Math.floor(Math.sqrt(p) * 6), q = Math.floor(u / 38 + r * 0.5); L.put(x, y, pick(C, 0.7 + Math.hypot((x - 236) / 170, (y - 222) / 50) * 2 + (q % 2 ? 0.9 : 0) + (D.mod(u / 38 + r * 0.5, 1) < 0.03 || Math.sqrt(p) * 6 - r < 0.06 ? 0.6 : 0), x, y)); }
    const seat = k.layer(480, 50); for (let y = 10; y < 50; y++) for (let x = 0; x < 480; x++) seat.put(x, y, pick([0x9c5c50, 0x5c3844, 0x38253a, 0x20182c], y < 13 ? 0 : 1 + (y - 13) / 14 + (x % 60 < 2 ? 0.8 : 0), x, y));
    return { L, seat };
  }
  function back(f, s, A, t, v, n) {
    const S = A.back, P = f.at(1), cast = {}, near = {}, out = n >= 534 && n <= 539, fury = n === 533;
    f.camera(0); f.layer(S.L, 1);
    for (const x of [94, 228]) { P.line(x, 0, x, 92, 0x34243c, 1); P.rect(x - 8, 96, 17, 3, 0xd8944e); P.rect(x - 5, 99, 11, 2, 0x784430); D.fire(P, t + x, x, 95, 6, 14, 1); f.light(x, 100, 120, 0.85, 1); }
    TWELVE.forEach((w, i) => {
      const q = i === 4 ? 8 : i === 8 ? 4 : i, x = 96 + q * 21 + (q > 5 ? 12 : 0), y = 218 + (i % 3) * 6, leave = n === 541, hurt = n === 540;
      if (!out && n !== 524) cast[`b_${w}`] = { person: w, x: n === 527 && v < 0.3 ? 384 : leave && v > 0.6 + i * 0.1 ? x + 150 : x, y, dir: leave ? 1 : -1 * (i > 5 ? 1 : -1), look: hurt ? 'down' : leave ? 'up' : 'ahead', pose: hurt && v > 1.4 && i % 3 === 0 ? 'kneel' : 'stand', smile: leave, hand: leave ? [6, -19] : hurt && i % 2 ? [3, -14] : n === 532 && i % 2 === 0 ? [5, -18] : n === 529 && i > 0 && v > 2 ? [4, -15] : null };
    });
    const pet = cast.b_peter; if (pet) { pet.x = n === 541 && v > 0.6 ? 330 : n === 527 && v < 0.3 ? 384 : 240; pet.y = 238; pet.dir = n === 541 ? 1 : -1; if (n >= 529 && n <= 532) pet.hand = n === 529 ? [8, -17] : n === 530 ? [8, -20] : n === 531 ? [5, -22] : [6, -15]; if (n === 531) pet.look = 'up'; }
    if (n === 540) for (const [i, x] of [[0, 120], [1, 268], [2, 340]]) cast[`bg${i}`] = { person: 'actsCaptain', turban: STEEL, x, y: 232, dir: i ? -1 : 1, hold: 'staff' };
    if (n === 527) for (const [i, x] of [[0, 78], [1, 362]]) cast[`bg${i}`] = { person: 'actsCaptain', turban: STEEL, x: K.go(v, 384, x), y: 234, dir: i ? -1 : 1, hold: 'staff' };
    if (n === 524) for (const [i, x] of [[0, 200], [1, 224], [2, 262]]) cast[`bw${i}`] = { person: i === 2 ? 'actsCaptain' : 'actsPriest', turban: i === 2 ? STEEL : HAT, x: K.go(v, 384, x), y: 226 + i * 4, dir: i === 2 ? -1 : 1, look: 'down', hand: v > 2 && i < 2 ? [4, -15] : null };
    if (!out) f.light(176, 208, 70, 0.6, 1);
    f.light(236, 214, 130, 0.45 + (n === 531 ? 0.4 : 0), 1); A.up = s.track('upB', n === 531 || n === 532 || n === 541 ? 1 : 0, 2);
    K.cast(f, s, A, cast);
    // the back row, near and dark, at the bottom of the frame
    const ROW = [[34, 'actsPriest'], [82, 'lamech2'], [128, 'noah'], [318, 'mahalaleel'], [366, 'actsPriest'], [414, 'jared'], [452, 'enoch']];
    ROW.forEach(([x, w], i) => { near[`n${i}`] = two({ person: w, figure: 'crowd', turban: HAT, x, y: fury && v > 0.4 + i * 0.12 ? 262 : 272, pose: 'stand', dir: x < 240 ? 1 : -1, hand: fury && v > 0.6 ? [8, -21 + Math.round(Math.sin(t * 5 + i) * 2)] : (n === 524 || n === 538) && i % 2 ? [4, -17] : null }); near[`n${i}`].y = Math.round(s.track(`nr${i}`, near[`n${i}`].y, 0.8)); });
    near.ncai = two({ person: 'actsCaiaphas', turban: [0xf8dc88, 0xc89040], x: 184, y: 268, dir: 1, hand: n === 527 || n === 528 || n === 540 ? [9, -17] : n === 524 ? [3, -18] : null, look: n === 524 ? 'down' : 'ahead' });
    if (out) near.ngam = two({ person: 'actsGamaliel', old: true, turban: HAT, x: n === 534 ? K.go(v, 286, 240) : 240, y: ease(s, 'gam', 246), dir: n === 535 || n === 538 ? (v < 2.4 ? 1 : -1) : n === 534 && v > 2 ? -1 : 1, hand: n === 535 ? [8, -14] : n === 538 ? [8, -11] : n === 539 ? [6, -22] : n === 534 && v > 2.4 ? [8, -17] : null, look: n === 539 ? 'up' : 'ahead' }), f.light(240, 214, 90, 0.8, 1);
    else near.ngam = two({ person: 'actsGamaliel', old: true, turban: HAT, x: 286, y: ease(s, 'gam', 270), dir: -1, look: n === 540 ? 'down' : 'ahead' });
    f.layer(S.seat, 1, { y: 244 }); K.cast(f, s, A, near, { set: 'near' });
    if (fury) f.light(100, 230, 130, 0.9 * clamp(v, 0, 1), 1);
  }

  // ---- the road through the waste
  function paintWaste(k) {
    const land = k.layer(900, 130), far = k.layer(640, 120), mid = k.layer(760, 110), C = [0xf8e0b0, 0xe0b888, 0xb88c70, 0x8c6c68, 0x64505c];
    D.paintRange(far, { ridge: D.ridge(561, 56, 40, 90, 0.6), cols: [0xe0ccc0, 0xb8a4ac, 0x948aa0, 0x747490], foot: 0xf0dcc0, grain: 22, seed: 561 });
    D.paintRange(mid, { ridge: D.ridge(562, 40, 30, 130, 0.4), cols: [0xf0cc9c, 0xc89c80, 0x9c7870, 0x745c68], foot: 0xf4dcb0, strata: 9, grain: 24, seed: 562 });
    D.paintLand(land, { top: 140, line: (x) => 178 + Math.sin(x / 90) * 10 + Math.sin(x / 31) * 2, bottom: 272, seed: 563, swell: 1.5, cols: C, over: (x, y, p) => D.trail(x, y, 214 + Math.sin(x / 70) * 9, 7 + p * 6, [0xfff0c8, 0xe8c898], 564), marks: [['stone', 5, [0xfff4d8, 0xc8a488, 0x745c60]], ['crack', 4, [0xe8c090, 0xa07c68, 0x64505c]], ['grass', 2, [0xd8cc88, 0xa09c64, 0x6c6c50]]] });
    return { land, far, mid, thorn: D.paintPlant(k, 'acacia', 565, 1.1, [0xc8c47c, 0x9ca05c, 0x74804c, 0x505f44, 0x384a3c]) };
  }
  function waste(f, s, A, t, v, n) {
    const W = A.waste, P = f.at(1), two2 = n === 537;
    f.camera(two2 ? 340 : 60);
    const fall = s.track('fall', v > 3.6 ? 1 : 0, 2.4);
    D.shine(f, two2 ? 110 : 370, 84, { r: 12, halo: 150 });
    f.layer(W.far, 0.15, { x: -40, y: 84 }); f.layer(W.mid, 0.4, { x: -40, y: 116 }); f.layer(W.land, 1, { x: -20, y: 140 });
    D.place(f, W.thorn, 440, 214); D.place(f, W.thorn, 160, 200);
    const base = two2 ? 340 : 60, run = Math.min(v, 3.6) * 12;
    for (let i = 0; i < 70; i++) {
      const x0 = base + 60 + (i % 24) * 11 + h2(i, 566) * 8 + run, y0 = 206 + Math.floor(i / 24) * 11 + h2(i, 567) * 6, a = (h2(i, 568) - 0.5) * 2, fl = clamp((v - 3.6 - h2(i, 569)) / 3, 0, 1), x = x0 + a * 340 * fl, y = y0 + (h2(i, 570) - 0.5) * 40 * fl;
      if (fl >= 1) continue;
      D.person(f.at(1, { reveal: 1 - Math.max(0, fl - 0.6) * 2.5 }), Math.round(x), Math.round(y), { who: D.FOLK[(i * 3) % D.FOLK.length], figure: 'crowd', dir: fl > 0 ? Math.sign(a) || 1 : 1, pose: 'walk', frame: t * (fl ? 8 : 4) + i });
    }
    const lx = Math.round(base + 340 + run), dead = v > 3.6;
    const leader = two2 ? { ...{}, who: 'gideon' } : { who: 'esau' };
    D.person(D.scaled(P.as('leader'), lx, 226, 2), lx, 226, { ...leader, dir: dead ? 1 : 1, pose: dead ? 'lie' : 'walk', frame: t * 4, hand: dead ? null : [7, -22] });
    if (!dead && two2) { P.rect(lx + 14, 172, 2, 34, 0x74503c); P.poly([[lx + 14, 172], [lx - 10 + Math.sin(t * 5) * 2, 176], [lx - 8, 190], [lx + 14, 186]], 0xb83c3c); }
    if (dead && two2) { P.line(lx + 26, 224, lx + 56, 228, 0x74503c, 2); P.poly([[lx + 40, 226], [lx + 58, 222], [lx + 62, 232], [lx + 44, 234]], 0x8c3038); }
    f.light(lx, 206, 70, 0.4, 1); A.fall = fall;
  }

  // ---- tables under awnings
  function paintTables(k) {
    const L = k.layer(480, 270), C = [0xfffaf0, 0xf4e4cc, 0xdcc0b0, 0xb09c9c, 0x807c94, 0x585c80], awn = k.layer(560, 110), out = k.layer(480, 120);
    D.paintRange(out, { ridge: (x) => 40 + Math.sin(x / 60) * 9 + Math.sin(x / 19) * 2, cols: [0xc0d4b0, 0x98b494, 0x749484, 0x587878], grain: 26, seed: 571 });
    D.paintVillage(out, { x0: 150, x1: 350, base: (x) => 64 - 8 * Math.sin((x - 150) / 64), cols: C.slice(0, 4), rows: 3, seed: 572, lit: 0 });
    for (let y = 82; y < 120; y++) for (let x = 0; x < 480; x++) out.put(x, y, pick([0xb0c490, 0x8ca878, 0x6c8c6c], (y - 82) / 16 + vnoise(x / 14, y / 4, 3), x, y));
    // a low wall with green over it, then the floor
    K.masonry(L, { y0: 176, y1: 206, cols: C, course: 10, wide: 26, seed: 573, shade: (x, y) => 0.6 + (y - 176) / 30 });
    K.paving(L, { y0: 206, cols: C, rows: 6, wide: 36, seed: 574, shade: (x, p) => { const st = D.mod(x + p * 60, 52) < 26 ? 1.1 : 0.2; return st + 0.4; } });
    // four sheets of striped cloth sagging between poles, seen from below
    for (let q = 0; q < 4; q++) for (let x = 0; x < 140; x++) { const u = x / 140, sag = Math.sin(u * Math.PI) * 24, y1 = 40 + sag + (q % 2) * 6; for (let y = 0; y < y1; y++) { const st = Math.floor((x + (y1 - y) * (u - 0.5) * 0.5) / 14) % 2, d = y1 - y; awn.put(q * 140 + x, y, d < 2 ? 0xfff0d0 : d < 8 ? (st ? 0xe87058 : 0xfce8c4) : pick(st ? [0xb05850, 0x88444c, 0x643848, 0x482c44] : [0xc88c74, 0xa06c6c, 0x785464, 0x543c58], 0.6 + d / 20, x, y)); } }
    return { L, awn, out, jar: null };
  }
  function tables(f, s, A, t, v, n) {
    const S = A.tables, P = f.at(1), cast = {}, SEVEN = ['actsStephen', 'actsPhilip', 'jabal', 'jubal', 'cainan', 'eliezer', 'shem'];
    f.camera(0); f.sunAt = [100, 30, 1]; D.shine(f, 70, 92, { r: 10, halo: 130 });
    f.layer(S.out, 0, { y: 92 }); f.layer(S.L, 1);
    for (const x of [30, 170, 310, 450]) { P.rect(x - 2, 44, 5, 164, 0xa07050); P.rect(x - 2, 44, 1, 164, 0xe0b080); P.rect(x + 2, 44, 1, 164, 0x64443c); }
    const long = (x0, x1, y, rich) => { P.rect(x0, y - 15, x1 - x0, 6, 0xfcf4e4); P.rect(x0, y - 9, x1 - x0, 3, 0xccbcb8); for (const q of [x0 + 5, x1 - 9]) P.rect(q, y - 6, 4, 10, 0x74503c); for (let i = 0; i < rich; i++) { const bx = x0 + 12 + i * ((x1 - x0 - 20) / rich); P.ellipse(bx, y - 17, 5, 2, 0xe8b070); P.rect(bx - 2, y - 19, 4, 1, 0xfce0a8); } };
    const fed = n >= 606;
    // far table: full; near table on the right: the widows, with nothing before them
    const sit = (key, list, x0, step, y) => list.forEach((w, i) => { cast[`${key}${i}`] = { person: w, x: x0 + i * step, y, dir: i % 2 ? -1 : 1, pose: 'sit', look: key === 'w' && !fed ? 'down' : 'ahead', hand: key === 'h' || fed ? (Math.sin(t * 0.9 + i * 2) > 0 ? [6, -11] : null) : n === 601 && i % 2 ? [6, -13] : null, z: i }; });
    sit('h', ['ruth', 'cainan', 'rachel', 'jacob', 'naomi', 'isaac'], 62, 24, 218);
    sit('w', ['naomi', 'hannah', 'sarai', 'jochebed', 'hagar'], 326, 27, 222);
    for (let i = 0; i < 5; i++) if (cast[`w${i}`]) { cast[`w${i}`].cloth = [[0x74789c, 0x50527c, 0x34365c], [0x8c6c84, 0x60485f, 0x3e3044]][i % 2]; cast[`w${i}`].old = i % 2 === 0; }
    K.cast(f, s, A, Object.fromEntries(Object.entries(cast)), { set: 'sat' });
    long(48, 222, 232, 7); long(312, 448, 236, fed ? Math.round(clamp(v, 0, 5)) : 0);
    const front = {};
    if (n === 601) { front.gr = two({ person: 'nahor', x: 288, y: 254, dir: -1, hand: v > 0.8 ? [8, -16] : null }); front.he = two({ person: 'james', x: 250, y: 256, dir: 1, hand: v > 2.4 ? [6, -13] : null }); f.light(380, 214, 70, 0.4, 1); }
    if (n >= 602 && n <= 604) { [['peter', 236], ['john', 206], ['james', 268], ['andrew', 176]].forEach(([w, x], i) => { front[`t_${w}`] = two({ person: w, x: n === 602 ? K.go(v, x - 60, x) : x, y: 254 + (i % 2) * 4, dir: i === 2 ? -1 : 1, pose: n === 604 && v > 1.2 ? 'kneel' : 'stand', look: n === 604 ? 'down' : 'ahead', hand: i === 0 && n !== 604 ? (n === 602 ? [8, -15] : [9, -17]) : n === 604 ? [5, -14] : null }); }); K.crowd(f, s, A, 'all', 18, [[24, 216, 36, 12], [268, 214, 70, 8], [462, 218, 20, 10]], (i) => ({ dir: i % 3 ? -1 : 1 })); f.light(236, 222, 80, 0.4, 1); }
    else if (n >= 605) K.crowd(f, s, A, 'all', 18, [[24, 216, 36, 12], [268, 214, 70, 8], [462, 218, 20, 10]], (i) => ({ dir: i % 2 ? -1 : 1, hand: n === 605 && i % 3 === 0 ? [7, -18] : null }));
    else K.crowd(f, s, A, 'all', 18, null);
    if (n >= 605) SEVEN.forEach((w, i) => { const x = 118 + i * 38; if (n === 605 && v < 0.3 + i * 0.5) return; const serve = n === 607; front[`sv${i}`] = two({ person: w, x: serve ? [150, 420, 330, 262, 380, 206, 104][i] : x, y: serve ? 254 + (i % 2) * 5 : 256, dir: serve ? (i % 2 ? 1 : -1) : i < 4 ? 1 : -1, pose: n === 606 ? 'kneel' : 'stand', look: n === 606 ? 'down' : 'ahead', held: serve && i > 0 ? (Q, X, Y, d) => { Q.ellipse(X + d * 3, Y, 6, 3, 0xe8b070); Q.rect(X + d * 3 - 3, Y - 2, 6, 1, 0xfce0a8); } : undefined }); if (n === 605) f.light(x, 230, 34, 0.5 * clamp(v - i * 0.5, 0, 1), 1); });
    if (n === 606) ['peter', 'john', 'james', 'andrew'].forEach((w, i) => { front[`t_${w}`] = two({ person: w, x: 137 + i * 76, y: 251, dir: i % 2 ? -1 : 1, look: 'down', hand: [9, -16] }); });
    if (n === 607) [0, 1, 2].forEach((i) => { front[`pr${i}`] = two({ person: 'actsPriest', turban: HAT, x: K.go(v, 490, 438 - i * 30), y: 262, dir: -1, look: 'down' }); });
    if (n >= 605) f.light(236, 222, 130, 0.35, 1);
    K.cast(f, s, A, front, { set: 'front' }); A.bless = s.track('bless', n === 606 ? 1 : 0, 2);
    f.layer(S.awn, 1, { x: -40, y: Math.round(Math.sin(t * 0.8) * 1.5) - 3 });
  }

  K.scene({
    id: 'acts-prison',
    verses: {
      '5:1': 'A dark storeroom with one bright door. Ananias and Sapphira stand in it, whispering about the price of their land.',
      '5:2': 'He comes in and lays a purse at the apostles’ feet, as if it were everything. She watches from the door.',
      '5:3': 'Peter points at the money. Ananias, why did you lie to the Holy Spirit?',
      '5:4': 'It was yours, all of it. You haven’t lied to men. You’ve lied to God. Ananias looks at the floor.',
      '5:5': 'He falls down, and does not get up. People put their hands to their mouths.',
      '5:6': 'The young men wrap him, and carry him out through the bright door.',
      '5:7': 'Three hours later his wife comes in. She doesn’t know.',
      '5:8': 'Peter points to the same coins. Was this the price? Yes, she says, that was the price.',
      '5:9': 'He points past her. The men who buried your husband are standing in the doorway.',
      '5:10': 'She falls where he fell, and they carry her out too.',
      '5:11': 'The room is empty where they stood, and everyone in it is afraid.',
      '5:12': 'A white street in low sun, full of people crowding round the apostles.',
      '5:13': 'They draw back from them in awe, and leave the road clear.',
      '5:14': 'More come, and more, and they carry their sick out on beds.',
      '5:15': 'Peter walks up the street with the sun behind him, and his long shadow falls on them one by one.',
      '5:16': 'From all the towns around they come, and every one of them gets up well.',
      '5:17': 'Night, outside the prison. The high priest comes with his men, burning with jealousy.',
      '5:18': 'The twelve go in at the great door, and it shuts on them.',
      '5:19': 'Light fills every barred window. The door swings back, and an angel leads them out.',
      '5:20': 'He points toward the temple: go and stand there, and tell them all about this life.',
      '5:21': 'Sunrise over the temple court, from high on the wall. People gather in a ring round the twelve.',
      '5:22': 'The officers walk up to the prison, where the guards are still at the door.',
      '5:23': 'They open it. There is nobody inside.',
      '5:24': 'The chief priests hear it with their hands at their chins. Where will this end?',
      '5:25': 'Down in the court a man runs off with the news: they’re standing there, teaching.',
      '5:26': 'The captain comes for them, politely. He’s afraid of the stones in the people’s hands.',
      '5:27': 'They stand in a row on the council’s floor. We look down on them from the back seats.',
      '5:28': 'The high priest jabs his finger. We told you not to say that name!',
      '5:29': 'We must obey God, Peter answers, and not men.',
      '5:30': 'He points back at them. You hung Jesus on a tree. God raised him.',
      '5:31': 'His hand goes up into the light: he is a Prince and a Saviour, who forgives.',
      '5:32': 'We saw it, they say, and so did the Holy Spirit.',
      '5:33': 'The old men jump up shaking their fists. They want them dead.',
      '5:34': 'One man walks down into the light: Gamaliel, whom everyone respects. Take them outside a while.',
      '5:35': 'He turns from one side to the other. Be careful what you do with these men.',
      '5:36': 'Remember Theudas. Four hundred men marched behind him. He was killed, and they scattered like dust.',
      '5:37': 'Then Judas of Galilee with his red flag. He died too, and his men ran.',
      '5:38': 'So let these alone. If it’s only men’s work, it will fall down by itself.',
      '5:39': 'He looks up. But if it’s God’s, you can’t stop it. You’d be fighting God.',
      '5:40': 'They are beaten, and told again never to speak that name.',
      '5:41': 'They walk out with their heads up, glad to be shamed for him.',
      '5:42': 'And every day in the great court, in one ring after another, they go on teaching.',
      '6:1': 'Tables under striped awnings. One is heaped with bread. At the other sit widows with nothing.',
      '6:2': 'The twelve call everyone together: we can’t leave God’s word to wait on tables.',
      '6:3': 'Choose seven good men, Peter says, full of the Spirit, and we’ll give them the work.',
      '6:4': 'The twelve kneel down. We will keep to prayer and to the word.',
      '6:5': 'One after another the seven step forward: Stephen first, then Philip, and the rest.',
      '6:6': 'They kneel, and the apostles lay their hands on them.',
      '6:7': 'There is bread on every table now, and even priests come in under the awning.',
    },
    skies: SKIES, sky, place,
    places: { store: { horizon: 200, draw: store }, street: { horizon: 150, draw: street }, prison: { horizon: 200, draw: prison }, court: { horizon: 140, draw: court }, back: { horizon: 200, draw: back }, waste: { horizon: 160, draw: waste }, tables: { horizon: 150, draw: tables } },
    setup: (k) => ({ store: paintStore(k), street: paintStreet(k), prison: paintPrison(k), court: paintCourt(k), back: paintBack(k), waste: paintWaste(k), tables: paintTables(k) }),
    post(f, s, A, t, v, n, where) {
      if (where === 'store') D.shaft(f, t, 236, 256, 0.55, { spread: 54, lean: -150, color: 0xfff0c8 });
      if (where === 'prison' && A.glory > 0.03) D.shaft(f, t, 236, 230, A.glory * 0.7, { spread: 60, lean: 0, color: 0xfff4c8 });
      if (where === 'back') D.shaft(f, t, 240, 240, 0.25 + A.up * 0.6, { spread: 44, lean: 30, color: 0xffe0a8 });
      if (where === 'waste') { D.haze(f, t, 196, 232, 0xf8e0b8, 0.2 + A.fall * 0.3, 14); }
      if (where === 'tables' && A.bless > 0.02) D.shaft(f, t, 240, 250, A.bless * 0.7, { spread: 120, lean: -20, color: 0xfff8dc });
    },
  });
})(globalThis.Diorama);
