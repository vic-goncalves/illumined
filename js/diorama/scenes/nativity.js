// Luke 2:1-20. Every road in the world, seen from a rock at dusk, filling with travellers' lamps. An old olive at night, and Bethlehem
// through it. A stable like the inside of a ship, rafters and straw, with one light in the manger. The shepherds' field under the whole
// sky, which fills from edge to edge with rings of angels. A town piled up its hill, its windows lighting one after another.
// Its own: the sky does everything. The ground is a strip along the bottom of the frame.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const { pick, fill, stone, lamp } = D.luke;
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n <= 3 ? 'world' : n <= 5 ? 'grove' : n <= 7 || n === 16 || n === 19 ? 'stable' : n <= 15 || n === 20 ? 'field' : 'town');
  const GOLD = { ...D.PEOPLE.angel, cloth: [0xffffff, 0xfcf0cc, 0xe0c48c] };
  D.PEOPLE.nativityAngel = GOLD;
  D.PEOPLE.nativityHerald = { ...D.PEOPLE.lot, cloth: [0xe86c54, 0xb43c3c, 0x742834] };
  D.PEOPLE.nativityGovernor = { ...D.PEOPLE.haran, cloth: [0xfcf4e8, 0xdcccc8, 0xa07890] };
  D.PEOPLE.nativityClerk = { ...D.PEOPLE.jacob, cloth: [0xb8b888, 0x888c64, 0x5c6048] };
  const SHEP = { nativityShepA: [0xd8a868, 0xa87848, 0x74503c], nativityShepB: [0xa8b078, 0x747c50, 0x4c5840], nativityShepC: [0xc87c5c, 0x985444, 0x643838], nativityShepD: [0x8ca0b0, 0x5c7488, 0x40505f] };
  Object.entries(SHEP).forEach(([key, cloth], i) => { D.PEOPLE[key] = { ...D.PEOPLE[['noah', 'jabal', 'shem', 'abel'][i]], cloth }; });
  const STEEL = [0xe4e8f0, 0x8c98b0];

  const SKIES = {
    ember: { cols: [0x1c1c44, 0x44305c, 0x844864, 0xd4705c, 0xfcb468], amb: [0.86, 0.68, 0.74] },
    ember2: { cols: [0x101438, 0x28245c, 0x54386c, 0x945070, 0xd87c64], amb: [0.56, 0.48, 0.66] },
    blue: { cols: [0x0c1840, 0x183060, 0x305484, 0x5c80a0, 0x9cb0b4], amb: [0.44, 0.5, 0.74] },
    night: { cols: [0x040820, 0x081434, 0x10244c, 0x1c3c64, 0x38607c], amb: [0.36, 0.42, 0.68] },
    near: { cols: [0x0c1034, 0x1c2050, 0x3c3868, 0x74607c, 0xc09c8c], amb: [0.56, 0.52, 0.66] },
    stable: { cols: [0x060c28, 0x0c1c44, 0x1c3460, 0x345478, 0x5c7c90], amb: [0.42, 0.36, 0.42] },
    glory: { cols: [0x141848, 0x343474, 0x74609c, 0xc89ca4, 0xfce0a8], amb: [0.86, 0.78, 0.76] },
    dawn: { cols: [0x243c78, 0x5c6c9c, 0xb08ca0, 0xf0ac8c, 0xffdc98], amb: [0.76, 0.68, 0.74] },
    morning: { cols: [0x3c74b0, 0x7ca4c4, 0xd0c8b8, 0xfcdca0, 0xfff0b8], amb: [1, 0.92, 0.82] },
  };
  const skyOf = (n) => (n <= 2 ? 'ember' : n === 3 ? 'ember2' : n <= 5 ? 'blue' : n <= 7 || n === 16 || n === 19 ? 'stable' : n === 8 || n === 15 ? 'night' : n <= 12 ? 'near' : n <= 14 ? 'glory' : n === 20 ? 'morning' : n === 17 ? 'blue' : 'dawn');

  // ---------------------------------------------------------------- the roads of the world
  // each road: points from the foot of the frame to the skyline, [x, y]
  const ROADS = [
    [[214, 272], [262, 236], [236, 206], [280, 184], [262, 168], [286, 156], [282, 146]],
    [[500, 232], [430, 222], [390, 200], [420, 182], [384, 168], [396, 156], [372, 146]],
    [[262, 236], [330, 216], [390, 200]],
    [[-10, 196], [80, 192], [150, 178], [176, 164], [150, 154], [176, 146]],
    [[236, 206], [180, 196], [150, 178]],
    [[500, 176], [452, 170], [420, 182]],
  ];
  const along = (R, u) => { const p = clamp(u, 0, 0.9999) * (R.length - 1), i = Math.floor(p), k = p - i, g = (q) => R[clamp(q, 0, R.length - 1)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    return [0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * k + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * k * k + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * k ** 3)); };
  function paintWorld(k) {
    const far = k.layer(560, 90), plain = k.layer(480, 140), rock = k.layer(260, 100);
    D.paintRange(far, { ridge: (x) => D.ridge(2011, 44, 26, 90, 0.5)(x) + 24 * Math.exp(-(((x - 350) / 70) ** 2)), cols: [0xe8a48c, 0xac7484, 0x745478, 0x543f68], foot: 0xf0b894, grain: 26, seed: 2011, light: 1 });
    D.paintLand(plain, { top: 140, line: (x) => 146 + Math.sin(x / 50) * 1.5, bottom: 280, seed: 2012, cols: (x, y) => {
      const p = (y - 146) / 124, c = vnoise(x / (20 + p * 70), y / (5 + p * 18), 2013); // fields, big near and small far
      return c > 0.62 ? [0xd8a874, 0xac8068, 0x7c5c60, 0x544458] : c > 0.4 ? [0xa89c74, 0x7c7864, 0x58585c, 0x404054] : [0x808c78, 0x5c6c68, 0x44525c, 0x343f50]; }, marks: [['grass', 8, [0xd0b080, 0x7c7060, 0x3c3c4c]]] });
    for (const R of ROADS) for (let i = 0; i < 1400; i++) { const [x, y] = along(R, i / 1400), p = (y - 146) / 124, w = 0.4 + p * 5; for (let d = -w; d <= w; d++) plain.put(x + d * 1.6, y - 140, d < -w + 1 ? 0xf8d0a0 : 0xc8a088); }
    for (const [x, y] of [[282, 150], [372, 150], [420, 184], [262, 170]]) D.paintVillage(plain, { x0: x - 18 - (y - 146) * 0.3, x1: x + 18 + (y - 146) * 0.3, base: () => y - 140 + 3, cols: [0xfcd4a4, 0xc89080, 0x88606c, 0x5c4460], rows: 2, seed: 2020 + x, lit: 0.4 });
    fill(rock, 0, 0, 260, 100, (x, y) => { const top = 32 + 5 * Math.sin(x / 26) + clamp((x - 176) / 50, 0, 1.4) ** 2 * 60 + (vnoise(x / 6, 1, 2014) - 0.5) * 4; if (y < top) return null; const d = y - top; return pick([0xf0a884, 0xa87078, 0x70506c, 0x4c3a58, 0x342a46], (d < 2 ? 0 : 1.5 + d / 40) + (vnoise(x / 18, (y + x * 0.4) / 5, 2015) - 0.5) * 1.8, x, y); });
    return { far, plain, rock };
  }
  function world(f, s, A, t, v, n) {
    const W = A.world, P = f.at(1), two = { scale: 2 };
    f.camera(0); D.shine(f, 300, 128, { r: 14, halo: 200, cols: [0xffe0a0, 0xffa860] });
    if (n === 3) D.drawStars(f, t, A.stars, 0.6);
    f.layer(W.far, 0.1, { x: -40, y: 76 }); f.layer(W.plain, 1, { y: 140 });
    D.flock(P, t, 5, 100, 0x4c3454);
    const go = s.track('go', n === 3 ? 1 : n === 2 ? 0.12 : 0, 5);
    ROADS.forEach((R, r) => { const many = r === 0 || r === 1 ? 46 : 26; for (let i = 0; i < many; i++) {
      if (h2(i, r + 2030) > go) continue;
      const u = D.mod(h2(i, r + 2040) + (r % 2 ? -1 : 1) * t * 0.012, 1), [x, y] = along(R, u), p = (y - 146) / 124, z = 1 + p * 9, sx = x + (h2(i, r) - 0.5) * p * 10;
      if (z > 4.5) { const w = Math.round(z * 0.32), step = Math.floor(t * 4 + i) % 2; P.rect(sx - w / 2, y - z, w + 1, z * 0.7, [0x8c5c54, 0x5c6c84, 0x7c7050, 0x6c4c6c][i % 4]); P.rect(sx - w / 2, y - z - w, w + 1, w, 0x5c3c3c); P.rect(sx - w / 2 + step, y - z * 0.3, 1, z * 0.3, 0x3c2c3c); } else P.rect(sx, y - z, 1, z, 0x5c4454);
      if (i % 2 === 0) { P.glow(sx + 1 + p * 2, y - z * 0.6, [1, 0.84, 0.44], 1.4); if (p > 0.25) P.glow(sx + 2 + p * 2, y - z * 0.6, [1, 0.7, 0.3], 1.2); if (i % 8 === 0) f.light(sx, y - 2, 12 + p * 34, 0.6, 1); }
    } });
    f.layer(W.rock, 1, { x: -6, y: 186 });
    const cast = { nativityHerald: { ...two, turban: STEEL, x: 118, y: 226, dir: 1, hand: n === 1 ? (v > 1 ? [9, -18] : [6, -13]) : [6, -13], held: (Q, x, y) => { const l = n === 1 ? 4 + clamp(v - 1, 0, 1.4) * 10 : 4; Q.rect(x - 1, y - 3, 7, 3, 0xfff0cc); Q.rect(x, y, 5, l, 0xf0d8a4); for (let i = 2; i < l - 1; i += 3) Q.rect(x + 1, y + i, 3, 1, 0x84584c); } } };
    if (n >= 2) { cast.nativityGovernor = { ...two, x: 74, y: 222, dir: 1, hand: n === 2 && v > 1.4 ? [8, -18] : null }; cast.nativityClerk = { ...two, x: 40, y: 228, dir: 1, pose: 'sit', look: 'down', hand: [6 + Math.floor(t * 3) % 2, -10] }; P.rect(52, 206, 14, 3, 0xf0d8a4); }
    const sx = 146; for (let y = 160; y < 226; y++) { P.rect(sx, y, 2, 1, y % 14 < 2 ? 0xf4d070 : 0x74484c); } P.rect(sx - 7, 164, 16, 14, 0xb03c38); P.rect(sx - 7, 176, 16, 2, 0xf4d070);
    P.poly([[sx - 10, 154], [sx - 2, 160], [sx + 1, 152], [sx + 4, 160], [sx + 12, 154], [sx + 5, 164], [sx - 3, 164]], 0xf4d070);
    D.drawCast(f, s, A.mem, cast, { nativityHerald: 118, nativityGovernor: 40, nativityClerk: 26 }, { fade: 0.8 });
    f.light(108, 200, 70, 0.6, 1);
  }

  // ---------------------------------------------------------------- the old olive, and Bethlehem through it
  function paintGroveB(k) {
    const far = k.layer(560, 90), hill = k.layer(560, 120), land = k.layer(560, 100), olive = k.layer(560, 270);
    D.paintRange(far, { ridge: D.ridge(2101, 40, 22, 120, 0.4), cols: [0xa8b8cc, 0x7c94b4, 0x5c789c, 0x466084], grain: 30, seed: 2101, light: 1 });
    D.luke.terraces(hill, { line: (x) => 72 - 50 * Math.exp(-(((x - 210) / 110) ** 2)) + Math.sin(x / 31) * 1.6, gap: 9, grow: 1.12, seed: 2102, cols: [0xacc0b4, 0x7c9c9c, 0x5c7c88, 0x446074], wall: [0xd4dcdc, 0x94a8b4, 0x6c8094], light: (x) => clamp((210 - x) / 160, -0.6, 0.8) });
    D.paintVillage(hill, { x0: 150, x1: 274, base: (x) => 78 - 50 * Math.exp(-(((x - 210) / 110) ** 2)), cols: [0xf0ece0, 0xb4bccc, 0x8090ac, 0x586888], rows: 4, seed: 2103, lit: 0.7 });
    D.paintLand(land, { top: 180, line: (x) => 196 + Math.sin(x / 46) * 3, bottom: 280, seed: 2104, cols: [0xa8bca0, 0x7c9888, 0x587870, 0x405a5c, 0x2c4048], marks: [['grass', 12, [0xc4d4b0, 0x6c8c78, 0x2c4448]], ['stone', 2, [0xe4e4e4, 0x94a0ac, 0x586478]]], over: (x, y) => D.trail(x, y, 226 + Math.sin(x / 60) * 5, 8, [0xe0dccc, 0xacacac], 2105) });
    const BARK = [0xb8b4b8, 0x847c8c, 0x5c5468, 0x3f3a50, 0x2a283c, 0x1c1c2e];
    // the trunk: two stems wrung round each other, hollow at the foot, boughs going out of the frame
    const limb = (pts, w0, w1, seed) => { for (let i = 0; i <= 1500; i++) { const u = i / 1500, [x, y] = along(pts, u), w = lerp(w0, w1, u), [nx, ny] = along(pts, u + 0.004), len = Math.hypot(nx - x, ny - y) || 1, px = -(ny - y) / len, py = (nx - x) / len; for (let d = -w; d <= w; d += 0.6) { const q = d / w, groove = Math.sin(q * 5 + u * 9 + seed) * 0.8 + Math.sin(q * 13 + u * 16) * 0.35; olive.put(x + px * d, y + py * d, pick(BARK, 2.4 - q * (px < 0 ? -1.5 : 1.5) + groove + (vnoise((x + px * d) / 3, y / 9, seed) - 0.5) * 1.2, x + px * d, y)); } } };
    limb([[474, 268], [460, 210], [482, 160], [440, 110], [350, 60], [250, 34], [130, 40]], 34, 6, 1); limb([[512, 268], [504, 200], [462, 150], [476, 90], [520, 20]], 30, 14, 2); limb([[452, 128], [410, 70], [380, 20], [330, -10]], 15, 6, 3); limb([[300, 46], [230, 14], [160, 2]], 6, 3, 4);
    for (let x = 430; x < 560; x++) for (let q = 0; q < 14; q++) { const y = 262 - q * (1 - Math.abs(x - 492) / 66) * 1.3; if (Math.abs(x - 492) < 62 - q * 2) olive.put(x, y, pick(BARK, 2.6 + (vnoise(x / 4, q / 6, 5) - 0.5) * 2, x, y)); }
    const LEAF = [0xc4d0c4, 0x8ca49c, 0x5c787c, 0x3c5464, 0x28384c, 0x1a2438];
    for (let i = 0; i < 9500; i++) { // narrow leaves, in sprays that hang from the boughs
      const c = Math.floor(h2(i, 2110) * 46), cx = 70 + h2(c, 2111) * 500, cy = 6 + h2(c, 2112) * 40 + clamp((cx - 330) / 200, 0, 1) * 34, a = h2(i, 2113) * 6.3, r = Math.sqrt(h2(i, 2114)) * (22 + h2(c, 2115) * 24);
      const x = cx + Math.cos(a) * r * 1.3, y = cy + Math.sin(a) * r * 0.66, dir = h2(i, 2116) * 2 - 1, len = 3 + h2(i, 2117) * 4, tone = clamp(2.6 + (y - cy) / 13 + (h2(i, 2118) - 0.5) * 2 - (h2(i, 2119) > 0.9 ? 2 : 0), 0, 5);
      for (let j = 0; j < len; j++) olive.put(x + dir * j, y + j * 0.6, LEAF[Math.floor(tone)]);
    }
    return { far, hill, land, olive };
  }
  function grove(f, s, A, t, v, n) {
    const G = A.grove, P = f.at(1);
    f.camera(s.track('grovecam', n === 4 ? 0 : 26, 5)); D.overcast(f);
    D.drawStars(f, t, A.stars, 0.8);
    f.layer(G.far, 0.1, { x: -40, y: 112 }); f.layer(G.hill, 0.4, { x: -40, y: 122 });
    for (const [x, y] of [[176, 172], [150, 160], [206, 160]]) f.light(x, y, 34, 0.35, 0.4);
    { const Q = f.at(0.4); for (let i = 0; i < 26; i++) { const x = 116 + h2(i, 2121) * 112, y = 172 - 46 * Math.exp(-(((x - 172) / 60) ** 2)) + h2(i, 2122) * 14; if (Math.sin(t * 0.8 + i * 3) > -0.9) Q.glow(x, y, [1, 0.82, 0.44], 1.3); } }
    f.layer(G.land, 1, { x: -40, y: 180 });
    const go = n === 4 ? lerp(16, 150, clamp(v / 7, 0, 1)) : lerp(150, 292, clamp(v / 9, 0, 1)), x = Math.round(s.track('ride', go, 0.4)), y = 236, moving = v < (n === 4 ? 7 : 9), fr = moving ? t * 5 : 0;
    DONKEY(P, x, y, 1.7, 1, t, moving);
    P.rect(x - 10, y - 29, 18, 4, 0xc85c4c); P.rect(x - 10, y - 26, 18, 7, 0x983c40); P.rect(x - 10, y - 20, 18, 1, 0xf0c078);
    D.person(D.scaled(P, x - 3, y - 28, 2), x - 3, y - 28 + (fr && Math.floor(fr) % 2 ? 1 : 0), { who: 'mary', dir: 1, pose: 'sit', hand: [3, -9], look: n === 5 && v > 3 ? 'ahead' : 'down', blink: t % 4 < 0.1 });
    D.person(D.scaled(P, x + 54, y + 2, 2), x + 54, y + 2, { who: 'nazjoseph', dir: 1, pose: moving ? 'walk' : 'stand', frame: t * 5, hand: [6, -13], look: n === 5 && v > 5 && v < 7 ? 'ahead' : 'ahead' });
    P.line(x + 30, y - 30, x + 56, y - 24, 0xc8a884, 1);
    LAMPLIGHT(P, x + 67, y - 24, t); f.light(x + 67, y - 22, 92, 0.95 + 0.05 * Math.sin(t * 7), 1);
    f.layer(G.olive, 1.1, { x: -40 + Math.round(Math.sin(t * 0.5)) });
  }
  // an ass: a small horse in grey with a pale nose and long ears
  const DONKEY = (P, x, y, k, dir, t, go) => {
    D.drawHorse(P, x, y, k, dir, [0xb8b0b0, 0x8c8488, 0x5c5664], t, go);
  };
  const LAMPLIGHT = (Q, x, y, t) => { Q.rect(x - 2, y - 5, 5, 1, 0x5c4038); Q.rect(x - 2, y + 4, 5, 1, 0x5c4038); for (let j = -4; j < 4; j++) for (let i = -1; i < 2; i++) Q.glow(x + i, y + j, [1, 0.8 - Math.abs(j) * 0.05, 0.4], 1.2 + 0.1 * Math.sin(t * 8)); };

  // ---------------------------------------------------------------- the stable
  const MANGER = [246, 236];
  function paintStable(k) {
    const L = k.layer(480, 270), front = k.layer(480, 270), hills = k.layer(200, 80), WOOD = [0xf0bc80, 0xc08854, 0x8c5c40, 0x603f34, 0x40292a, 0x281a20], WALL = [0xd8a878, 0xa87858, 0x7c5648, 0x543c3c, 0x382a32, 0x241c28];
    const open = (x, y) => x > 366 && x < 462 && y > 104 && y < 206;
    fill(L, 0, 0, 480, 270, (x, y) => {
      if (y >= 206) { // straw, trodden into the floor
        const p = (y - 206) / 64, s1 = vnoise(x / (3 + p * 4), y / 1.6, 2201), lit = Math.hypot((x - 246) / 190, (y - 236) / 60);
        return pick([0xffe49c, 0xecbc68, 0xc08c4c, 0x8c6040, 0x583c34, 0x34262c], 1 + lit * 1.5 + (s1 - 0.5) * 2.6 + (vnoise(x / 40, y / 9, 2202) - 0.5), x, y);
      }
      if (open(x, y)) return null;
      return pick(WALL, 1.5 + Math.hypot((x - 246) / 200, (y - 214) / 130) * 1.6 + stone(x, y, 14, 25, 2203) * 1.1 + (x > 356 && x < 368 && y > 100 ? -0.6 : 0), x, y);
    });
    const timber = (Q, x0, y0, x1, y1, w, seed) => { const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len; for (let i = 0; i < len; i += 0.5) for (let d = -w; d <= w; d += 0.5) { const bend = Math.sin(i / 40 + seed) * 2, x = x0 + ux * i - uy * (d + bend), y = y0 + uy * i + ux * (d + bend); Q.put(x, y, pick(WOOD, 2.2 - (Math.abs(ux) > Math.abs(uy) ? -d : d) / w * 1.4 + (vnoise(i / 14, d / 1.2 + seed * 9, 2204) - 0.5) * 1.8, x, y)); } };
    // the roof: thatch above, then rafters like the ribs of a ship
    fill(L, 0, 0, 480, 96, (x, y) => { const edge = 84 + 6 * Math.sin(x / 60) + (h2(x, 2205) - 0.5) * 9 - 26 * Math.exp(-(((x - 246) / 130) ** 2)); if (y > edge) return null; const q = vnoise((x - (246 - x) * y * 0.004) / 1.7, y / 12, 2206); return pick([0xc89058, 0x8c6040, 0x5c4034, 0x3c2a2c, 0x241a22, 0x180f1a], 3.7 - y / 60 + (q - 0.5) * 2 + (D.mod(y + x * 0.05, 22) < 2 ? 0.8 : 0), x, y); });
    for (let i = 0; i < 9; i++) { const x = 6 + i * 58; timber(L, 246 + (x - 246) * 0.3, -6, x, 92, 4.5, i); }
    timber(L, -10, 92, 490, 88, 7, 4);
    for (const x of [92, 352]) timber(L, x, 94, x, 214, 7, x);
    timber(L, 92, 130, 128, 94, 4, 1); timber(L, 352, 130, 316, 94, 4, 2); timber(L, 352, 130, 388, 94, 4, 3);
    // hay in a heap at the left
    for (let i = 0; i < 2600; i++) { const u = h2(i, 2207), x = u * 104 - 8, top = 214 - 62 * Math.sqrt(clamp(1 - (x / 96) ** 2, 0, 1)), y = top + h2(i, 2208) * (224 - top), a = h2(i, 2209) * 3.1, l = 3 + h2(i, 2210) * 5, c = pick([0xffe49c, 0xe8b860, 0xb8844c, 0x805a3c, 0x503830], 1.6 + (y - top) / 26 - (x / 90) * 1.1 + (h2(i, 2211) - 0.5) * 2, i, 0); for (let j = 0; j < l; j++) L.put(x + Math.cos(a) * j, y + Math.sin(a) * j * 0.6, c); }
    // the manger: a feeding trough of rough boards on crossed legs
    const [mx, my] = MANGER;
    timber(front, mx - 20, my - 1, mx - 11, my - 20, 2, 1); timber(front, mx + 20, my - 1, mx + 11, my - 20, 2, 2); timber(front, mx - 13, my - 1, mx - 21, my - 18, 1.6, 3); timber(front, mx + 13, my - 1, mx + 21, my - 18, 1.6, 4);
    fill(front, mx - 27, my - 22, mx + 28, my - 6, (x, y) => { const w = 27 - (y - my + 22) * 0.55; if (Math.abs(x - mx) > w) return null; return pick(WOOD, (D.mod(y - my + 22, 5) < 1 ? 2.6 : 0.8) + Math.abs(x - mx) / 30 + (vnoise(x / 12, y / 1.5, 2212) - 0.5) * 1.6, x, y); });
    for (let i = 0; i < 200; i++) { const x = mx - 26 + h2(i, 2213) * 52, y = my - 22 - h2(i, 2214) * 5 * (1 - ((x - mx) / 30) ** 2) + h2(i, 2215) * 4; front.rect(x, y, 2 + h2(i, 2216) * 3, 1, [0xffeca8, 0xf0c068, 0xb8844c][i % 3]); }
    D.paintRange(hills, { ridge: (x) => 28 + Math.sin(x / 30) * 8, cols: [0x7c94b4, 0x586f94, 0x40557c, 0x2f4164], grain: 30, seed: 2220 });
    D.paintVillage(hills, { x0: 84, x1: 150, base: (x) => 34 + Math.sin(x / 30) * 8, cols: [0xb4bccc, 0x7484a0, 0x506080, 0x384868], rows: 2, seed: 2221, lit: 0.5 });
    return { L, front, hills };
  }
  const BABE = (Q, x, y) => { Q.rect(x - 9, y - 4, 15, 6, 0xfffaf0); Q.rect(x - 8, y + 1, 14, 1, 0xd8c8b8); for (let i = 0; i < 4; i++) Q.line(x - 7 + i * 4, y - 4, x - 5 + i * 4, y + 1, 0xd8c8b8, 1); Q.ellipse(x + 8, y - 2, 3, 3, 0xf0b48c); Q.rect(x + 9, y - 3, 1, 1, 0x4c2c2c); Q.rect(x + 6, y - 5, 5, 1, 0xfffaf0); };
  function stable(f, s, A, t, v, n) {
    const S = A.stable, P = f.at(1), two = { scale: 2 }, [mx, my] = MANGER, cast = {}, born = n > 6;
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 1);
    f.layer(S.hills, 0.1, { x: 330, y: 160 }); f.layer(S.L, 1);
    D.drawBeast(f, A.ox, 138, 228, { dir: 1, pose: 'down', name: 'ox' });
    DONKEY(P, 330, 226, 1.6, -1, t, false);
    const born7 = n === 7 ? clamp((v - 0.5) / 2, 0, 1) : born ? 1 : 0, breath = 0.95 + 0.05 * Math.sin(t * 1.4);
    lamp(f, P, t, 104, 172, n === 6 ? 1 : 0.6, 130);
    P.rect(98, 172, 14, 3, 0x8c5c40);
    const inArms = (n === 7 && v < 2.8) || n === 19;
    f.warmColor = [1, 0.84, 0.54];
    f.light(inArms ? mx - 36 : mx, my - 24, 230, born7 * 1.05 * breath, 1); f.light(inArms ? mx - 36 : mx, my - 24, 60, born7 * 0.6, 1);
    cast.nmother = { ...two, person: 'mary', x: n === 6 ? 210 : n === 19 ? 206 : 204, y: 240, dir: 1, pose: n === 7 && v > 2.4 && v < 4.6 ? 'stand' : 'sit', look: n === 6 ? 'up' : 'down', smile: born, hold: inArms ? 'baby' : undefined, hand: n === 6 ? [3, -9] : inArms ? undefined : n === 7 ? [8, -12] : [6, -9] };
    if (cast.nmother.hand === undefined) delete cast.nmother.hand;
    cast.nfather = { ...two, person: 'nazjoseph', x: n === 6 ? 172 : n === 16 ? 290 : 288, y: 242, dir: n === 6 ? 1 : -1, look: 'down', pose: n === 7 || n === 19 ? 'kneel' : 'stand', hand: n === 6 ? [7, -15] : n === 7 ? [6, -13] : n === 19 ? [4, -9] : null };
    if (n === 6) { cast.nfather.x = 176; }
    f.layer(S.front, 1); if (born && !inArms) BABE(P.as('jesuschild'), mx - 2, my - 24);
    const starts = { nmother: 210, nfather: 176 };
    if (n === 6) f.light(186, 214, 70, 0.8, 1); if (n === 16) f.light(384, 214, 90, 0.75, 1);
    if (n === 16) [['nativityShepA', 336, 246, 372], ['nativityShepB', 366, 250, 400], ['nativityShepC', 392, 244, 420], ['nativityShepD', 418, 252, 440]].forEach(([key, x, y, from], i) => { cast[key] = { ...two, x: v < 0.3 ? from : x, y, dir: -1, pose: v > 2.4 + i * 0.5 && i !== 1 ? 'kneel' : 'stand', look: 'down', hold: i === 1 ? 'staff' : undefined, hand: i === 0 ? [6, -13] : null }; starts[key] = from; });
    else ['nativityShepA', 'nativityShepB', 'nativityShepC', 'nativityShepD'].forEach((key, i) => { starts[key] = 372 + i * 20; });
    D.drawCast(f, s, A.mem, cast, starts, { fade: 0.8, walk: () => ({ pace: 32, max: 3 }), wind: 0.2 });
    A.child = born7;
  }

  // ---------------------------------------------------------------- the field, under the whole sky
  const GROUND = (x) => Math.round(230 - 7 * Math.sin((x - 40) / 95) - 3 * Math.sin(x / 31)), KNOLL = 246;
  function paintField(k) {
    const way = k.layer(520, 230), far = k.layer(560, 80), land = k.layer(560, 70), town = k.layer(120, 60);
    // the river of stars, leaning over the whole frame
    for (let y = 0; y < 230; y++) for (let x = 0; x < 520; x++) {
      const c = 60 + y * 1.35 + Math.sin(y / 40) * 16, a = 0.8 * x + 0.6 * y, b = 0.8 * y - 0.6 * x, d = (x - c) / (66 + y * 0.12), body = Math.exp(-d * d * 1.5);
      const cloud = vnoise(a / 44, b / 13, 2301) * 0.55 + vnoise(a / 17, b / 7, 2302) * 0.32 + vnoise(a / 6, b / 3, 2307) * 0.22, rift = Math.exp(-(((x - c - 6 + Math.sin(y / 23) * 9) / 11) ** 2)) * (0.2 + vnoise(a / 15, b / 5, 2303) * 0.8);
      const m = body * (0.2 + cloud * 0.95) - rift * 0.7 * body; if (m < 0.08) continue;
      if (h2(x, y) > 1 - m * 0.075) { way.glow(x, y, h2(y, x) > 0.7 ? [1, 0.86, 0.72] : [0.86, 0.92, 1], 0.5 + h2(x + 9, y) * 0.8); continue; }
      const tone = m + (bayer(x, y) - 0.5) * 0.22; if (tone > 0.72) way.glow(x, y, [0.62, 0.56, 0.7], 1); else if (tone > 0.56) way.glow(x, y, [0.42, 0.4, 0.62], 1); else if (tone > 0.4) way.glow(x, y, [0.26, 0.29, 0.52], 1); else if (tone > 0.26) way.glow(x, y, [0.14, 0.19, 0.4], 1);
    }
    D.paintRange(far, { ridge: (x) => 34 - 18 * Math.exp(-(((x - 440) / 60) ** 2)) + D.ridge(2304, 0, 10, 70, 0.4)(x), cols: [0x90a4bc, 0x64809f, 0x486386, 0x344a6c], grain: 28, seed: 2304 });
    D.paintLand(land, { top: 200, line: (x) => GROUND(x - 40), bottom: 272, seed: 2305, cols: [0xb8c890, 0x849c6c, 0x5c7858, 0x40584a, 0x2c3f3c], marks: [['grass', 14, [0xd4dc9c, 0x7c9864, 0x34503f]], ['stone', 1.6, [0xf0ece4, 0xa8a8ac, 0x64687c]]] });
    D.paintVillage(town, { x0: 14, x1: 98, base: (x) => 48 - 6 * Math.sin((x - 14) / 27), cols: [0xe8e4dc, 0xa8acbc, 0x74809c, 0x4c5a7c], rows: 3, seed: 2306, lit: 0.5 });
    // the host near to: a robe, a face, lifted hands and two high wings, in tones of light alone
    const sing = (warm, dir, up) => {
      const L = k.layer(44, 42), c = warm ? [1, 0.88, 0.62] : [1, 0.94, 0.84];
      for (const side of [-1, 1]) for (let i = 0; i < 17; i++) { const u = i / 17, top = 17 - (up ? 13 : 5) * Math.sin(u * 2.3) + u * u * (up ? 2 : 10), deep = 15 * (1 - u) ** 0.7 + 2; for (let q = 0; q < deep; q++) { const l = 1 - (q / deep) ** 2 * 0.22 - ((i + (q > 5 ? 1 : 0)) % 4 === 0 ? 0.1 : 0); L.glow(22 + side * (3 + i), top + q, [c[0] * l, c[1] * l * 0.96, c[2] * l], 1); } }
      const Q = D.luke.gilt(L, c, 1.12);
      D.person(Q, 22, 38, { who: 'nativityAngel', dir, look: 'up', hand: [6, -20] });
      for (let y = 28; y < 41; y++) { const w = 3 + (y - 28) * 0.28; for (let x = -w; x <= w; x++) L.glow(22 + x, y, [c[0], c[1] * (0.96 - Math.abs(x) * 0.05), c[2] * (0.94 - (x * dir < 0 ? 0.2 : 0))], (Math.round(x) % 3 === 0 ? 0.84 : 1)); }
      return L;
    };
    const host = [1, 0].map((warm) => ({ 1: [sing(warm, 1, 0), sing(warm, 1, 1)], '-1': [sing(warm, -1, 0), sing(warm, -1, 1)] }));
    return { way, far, land, town, host };
  }
  // one of the host: wings, a robe of light, a bright head; z is its size
  function seraph(P, x, y, z, k, flap, warm) {
    const c = (a) => [lerp(0.78, 1, warm) * a, lerp(0.8, 0.9, warm) * a, lerp(1, 0.66, warm) * a], w = z * (flap ? 2.6 : 2.1), h = flap ? -1.5 * z : 0.6 * z;
    for (let i = 0; i <= w; i += 0.7) { const u = i / w, yy = y - z * 1.7 + h * Math.sin(u * 1.7) + u * u * z, d = 1 + (1 - u) * z * 0.7; for (let j = 0; j < d; j++) { P.glow(x + 1 + i, yy + j, c(0.98 - u * 0.3), k); P.glow(x - 1 - i, yy + j, c(0.98 - u * 0.3), k); } }
    for (let j = 0; j < z * 3.6; j++) { const wide = 0.5 + (j / z) * 0.36; for (let i = -wide; i <= wide; i += 1) P.glow(x + i, y - z * 1.9 + j, c(1), k); }
    P.glow(x, y - z * 2.3, [1, 0.94, 0.78], k * 1.2); if (z > 2.4) { P.glow(x + 1, y - z * 2.3, [1, 0.94, 0.78], k * 1.2); P.glow(x, y - z * 2.3 - 1, [1, 0.94, 0.78], k * 1.2); P.glow(x + 1, y - z * 2.3 - 1, [1, 0.94, 0.78], k * 1.2); }
  }
  function field(f, s, A, t, v, n) {
    const F = A.field, P = f.at(1), day = n === 20, G = 296;
    f.camera(0); f.warmColor = [1, 0.86, 0.56];
    const near = s.track('gloria', n >= 9 && n <= 14 ? 1 : 0, 2.2), host = s.track('host', n === 13 || n === 14 ? 1 : 0, n === 15 ? 4 : 3.4), stars = s.track('fieldStars', day || (n >= 9 && n <= 14) ? 0 : 1, 1.6);
    if (day) { D.shine(f, 116, Math.round(s.track('fieldSun', v < 0.3 ? 214 : 176, 7)), { r: 24, halo: 260, cols: [0xfff8d0, 0xffd070] }); D.drift(f, t, A.bars, 0.06, 1.2, { x: -60, y: 84 }); } else D.overcast(f);
    if (stars > 0.02) { f.layer(F.way, 0, { x: -20, reveal: clamp(stars, 0, 1), y: 0 }); D.drawStars(f, t, A.many, stars * 0.9); }
    if (n >= 9 && n <= 12) D.drawStars(f, t, A.many, 0.6);
    // rings on rings of them, from the skyline up over the reader's head
    if (host > 0.02) {
      const S = f.at(0, { shadow: false }), cx = 240, cy = 214;
      for (let r = 0; r < 5; r++) {
        const big = r > 1, R = [44, 74, 112, 152, 196, 242][r], m = [7, 11, 11, 15, 19, 21][r], on = clamp(host * 8 - r, 0, 1); if (on <= 0) continue;
        for (let i = 0; i < m; i++) {
          const a = Math.PI * (1.06 + (i / (m - 1)) * 0.88) + Math.sin(t * 0.4 + r) * 0.02, lift = (1 - on) * 40 + Math.sin(t * 1.5 + i * 1.3 + r) * 1.6, x = Math.round(cx + Math.cos(a) * R * 1.24), y = Math.round(cy + Math.sin(a) * R - lift), up = Math.floor(t * 2.2 + h2(i, r) * 7) % 2;
          if (x < -20 || x > 500 || y < -14 || h2(i, r + 2311) > on) continue;
          if (!big) { seraph(S, x, y, 1.7 + r * 0.7, 1.25, up, 1 - r * 0.2); continue; }
          const L = F.host[r > 3 ? 1 : 0][x < cx ? 1 : -1][up]; f.layer(L, 0, { x: x - 22, y: y - 34, tint: r === 4 ? [0.72, 0.72, 0.84] : undefined });
        }
      }
      f.light(240, 190, 330, host * 0.8, 1);
    }
    A.host = host;
    f.layer(F.far, 0.1, { x: -40, y: 176 }); f.layer(F.town, 0.1, { x: 352, y: 158 });
    if (n === 11 || n === 15) f.light(406, 200, 60, 1, 0.1);
    if (n === 11) { const k = clamp(v - 1, 0, 1); for (let y = 0; y < 196; y++) { if (h2(y, 7) > 0.6 * k) continue; P.glow(404 + (h2(y, 8) - 0.5) * 3, y, [1, 0.94, 0.76], 0.5 + k * 0.7 * (y / 196)); } P.ellipse(404, 194, 2, 2, (x, y) => { P.glow(x, y, [1, 0.96, 0.8], 1.4 * k); return undefined; }); }
    f.layer(F.land, 1, { x: -40, y: 200 });
    D.drawFlock(f, t, 'sheep', 15, [n === 20 ? 180 : 26, n === 20 ? 420 : 176, 240, 260], { seed: 2320, scale: 1 });
    if (!day) { const fk = near > 0.5 ? 0.6 : 1; D.fire(P.as('fire'), t, 236, KNOLL + 2, 8, 15, fk); f.light(236, KNOLL - 6, 96, (1 - near * 0.5) * (0.95 + 0.05 * Math.sin(t * 8)), 1); }
    if (near > 0.02) { f.light(G, 206, 210, near * (n === 9 ? 1.35 : 1.05) * (1 - host * 0.75), 1); }
    A.near = near;
    const cast = {}, run = n === 15 && v > 3.4;
    const K = [['nativityShepA', 206, 250, 'sit', 1], ['nativityShepB', 180, 246, 'stand', 1], ['nativityShepC', 262, 256, 'sit', -1], ['nativityShepD', 154, 256, 'sit', 1]];
    K.forEach(([who, x, y, pose, dir], i) => {
      const e = cast[`f${who}`] = { person: who, scale: 1.4, x, y, pose, dir, hold: i === 1 ? 'staff' : undefined, look: i === 3 ? 'up' : 'ahead', hand: i === 0 && n === 8 ? [7, -11] : null };
      if (n >= 9 && n <= 14) { e.x = [196, 168, 218, 142][i]; e.dir = 1; }
      if (n === 9) { e.pose = v > 0.6 + i * 0.25 ? 'kneel' : pose; e.look = 'down'; e.hand = v > 1 ? [4, -17] : null; }
      if (n === 10) { e.pose = i % 2 ? 'stand' : 'kneel'; e.look = 'ahead'; }
      if (n === 11 || n === 12) { e.pose = 'stand'; if (n === 11 && v > 1.6) e.look = 'up'; }
      if (n === 13 || n === 14) { e.pose = n === 14 && i % 2 ? 'kneel' : 'stand'; e.look = 'up'; e.hand = n === 14 && i % 2 === 0 ? [7, -20] : null; }
      if (n === 15) { e.pose = 'stand'; e.x = run ? 420 + i * 14 : [196, 168, 214, 142][i]; e.dir = i === 2 && v < 3 ? -1 : 1; e.look = v < 1.2 ? 'up' : 'ahead'; e.hand = i === 0 && v > 1.4 ? [9, -17] : null; }
      if (day) { e.x = v < 0.3 ? 420 - i * 22 : 236 - i * 26; e.pose = 'stand'; e.dir = -1; e.look = i % 2 ? 'up' : 'ahead'; e.hand = v > 5 && i !== 1 ? [7, -20 - (Math.sin(t * 2 + i) > 0 ? 1 : 0)] : null; e.smile = true; }
    });
    if (day) f.light(200, 236, 130, 0.35, 1);
    if (n >= 9 && n <= 14) cast.nativityAngel = { scale: 2, x: G, y: 240, dir: n === 11 && v > 1.2 ? 1 : -1, figure: 'angel', fade: 1.4, hand: n === 10 ? [8, -17] : n === 11 ? [8, -21] : n === 12 ? [6, -12] : n >= 13 ? [5, -23] : null, look: n >= 13 ? 'up' : 'ahead' };
    D.drawCast(f, s, A.mem, cast, { fnativityShepA: 206, fnativityShepB: 180, fnativityShepC: 262, fnativityShepD: 154, nativityAngel: G }, { fade: 0.9, wind: 0.6, walk: () => ({ pace: 46, max: day ? 6 : 5 }) });
    if (n === 12) { const k = clamp(v - 1, 0, 1); f.light(272, 222, 40, k, 1); if (k > 0.2) BABE(f.at(1, { reveal: k, shadow: false }), 262, 226); }
    D.windGrass(P, t, [0, 480, 240, 268], day ? [0xf4eca0, 0x94ac5c] : [0x94b0a0, 0x48685c], { count: 80, seed: 2330 });
  }

  // ---------------------------------------------------------------- Bethlehem, piled up its hill
  const HOUSES = [ // left, right, roof row, foot row: from the back to the front
    [196, 270, 46, 120], [120, 200, 66, 140], [262, 350, 62, 140], [40, 128, 92, 170], [340, 430, 84, 170], [176, 262, 92, 170], [418, 500, 116, 200], [-20, 60, 128, 226], [254, 344, 118, 200], [104, 190, 128, 210], [336, 420, 140, 226], [186, 262, 146, 226], [52, 116, 164, 226], [414, 500, 170, 232],
  ];
  const WINDOWS = [[222, 66], [246, 82], [146, 88], [174, 84], [292, 82], [324, 88], [66, 114], [100, 118], [370, 106], [402, 112], [206, 114], [240, 112], [446, 138], [24, 152], [284, 142], [318, 140], [134, 150], [164, 152], [366, 164], [210, 168]];
  function paintTownB(k) {
    const L = k.layer(560, 270), C = [0xffe8d0, 0xf0c0ac, 0xc49098, 0x94708c, 0x6c5478, 0x4c3f64];
    HOUSES.forEach(([x0, x1, y0, y1], i) => {
      const own = (h2(i, 2401) - 0.5) * 0.5, turn = x0 + (x1 - x0) * (0.62 + h2(i, 2402) * 0.16);
      fill(L, x0 + 40, y0, x1 + 40, Math.min(y1 + 40, 270), (x, y) => { const sx = x - 40, d = y - y0, side = sx > turn; if (d < 2) return C[0]; return pick(C, (side ? 2.5 : 1.1) + own + (d < 5 ? 1.2 : 0) + stone(x, y, 9, 20, 2403 + i) * 0.7 + clamp((d - 30) / 90, 0, 1) * 0.6 + (sx === x0 || (sx > x1 - 2) ? 0.8 : 0), x, y); });
      if (i % 3 === 1) for (let q = 0; q < 6; q++) L.rect(x0 + 48 + q * 7, y0 + 7, 2, 2, C[4]); // the ends of roof beams
      if (i % 4 === 2) { L.ellipse(x0 + 40 + (x1 - x0) * 0.35, y0, 13, 9, (x, y) => (y > y0 ? null : pick(C, 0.4 + (x - x0 - 40) / 26, x, y))); }
    });
    // a flight of steps climbing through the middle of the town
    fill(L, 262 + 40, 196, 340 + 40, 236, (x, y) => { const st = Math.floor((y - 196) / 5), half = 14 + st * 3; if (Math.abs(x - 340) > half) return null; return D.mod(y - 196, 5) < 1.5 ? C[0] : pick(C, 1.8 + D.mod(y - 196, 5) * 0.25 + (x > 340 + half - 5 ? 0.9 : 0), x, y); });
    fill(L, 0, 226, 560, 270, (x, y) => { const p = (y - 226) / 44, r = Math.floor(Math.sqrt(p) * 5), w = 22 + r * 9, xx = x + h2(r, 2404) * 40; return pick(C, 2 + (h2(Math.floor(xx / w), r + 2405) - 0.5) * 1.1 + (D.mod(xx, w) < 1.2 || Math.sqrt(p) * 5 - r < 0.1 ? 1 : 0) - Math.exp(-(((x - 300) / 110) ** 2)) * 0.8, x, y); });
    // vines and capers hanging down the walls
    for (const [vx, vy, wide, long] of [[232, 94, 22, 40], [352, 88, 26, 50], [66, 94, 30, 30], [470, 118, 30, 60], [128, 130, 24, 44], [300, 120, 20, 34]]) for (let i = 0; i < 260; i++) { const u = h2(i, vx), x = vx + 40 + (u - 0.5) * wide * 2, y = vy + Math.pow(h2(i, vy + 1), 1.4) * long * (1 - Math.abs(u - 0.5) * 1.2); L.ellipse(x, y, 2.4, 1.8, [0xb0bc84, 0x7c9470, 0x54706c, 0x3f5460][Math.floor(h2(i, 9) * 3 + (y - vy) / long)] || 0x3f5460); }
    for (const [x, y] of WINDOWS) { fill(L, x + 34, y - 3, x + 47, y + 13, (px, py) => { const a = py < y + 2 ? Math.hypot((px - x - 40) / 6, (py - y - 2) / 5) : Math.abs(px - x - 40) / 6; return a < 0.8 && py < y + 11 ? 0x443858 : a < 1.2 || py >= y + 11 ? C[1] : null; }); }
    for (const [x, y] of [[80, 226], [378, 226], [224, 226]]) fill(L, x + 28, y - 34, x + 53, y, (px, py) => { const a = py < y - 22 ? Math.hypot((px - x - 40) / 11, (py - y + 22) / 11) : Math.abs(px - x - 40) / 11; return a < 0.86 ? 0x443858 : a < 1.1 ? C[1] : null; });
    return { L, palm: D.paintPlant(k, 'date', 2406, 1.1, [0xc8c088, 0x8c9870, 0x5c7460, 0x3f5454]) };
  }
  function town(f, s, A, t, v, n) {
    const T = A.town, P = f.at(1), two = { scale: 1.6 }, cast = {};
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 0.5); D.moon(f, 428, 44, 0.3, 9);
    f.layer(T.L, 1, { x: -40 });
    WINDOWS.forEach(([x, y], i) => {
      const at = 0.6 + h2(i, 2410) * 6, on = s.track(`win${i}`, n === 18 || (n === 17 && v > at) ? 1 : 0, 0.6); if (on < 0.05) return;
      for (let py = y - 1; py < y + 11; py++) for (let px = x - 4; px <= x + 4; px++) { const a = py < y + 2 ? Math.hypot((px - x) / 6, (py - y - 2) / 5) : Math.abs(px - x) / 6; if (a < 0.8 && on > bayer(px, py)) P.glow(px, py, [1, 0.78 - (py - y) * 0.012, 0.44], 1); }
      f.light(x, y + 6, 26, on * 0.6, 1);
      if (i % 2 === 0 && (n === 18 || v > at + 0.8)) { const C = D.shapes({ put(a, b, c) { if (b < y + 11 && b > y - 3) P.put(a, b, c); }, glow() {}, shadow() {}, as: () => C }); D.person(C, x, y + 27, { who: D.FOLK[i % D.FOLK.length], figure: 'crowd', dir: x < 300 ? 1 : -1, look: 'down', hand: n === 18 && Math.sin(t * 1.3 + i) > 0.3 ? [4, -21] : null }); }
    });
    for (const [i, x] of [[0, 80], [1, 378], [2, 224]]) { const on = s.track(`bdoor${i}`, n === 18 || v > 1.4 + i * 1.3 ? 1 : 0, 0.8); for (let y = 194; y < 226; y++) for (let a = -9; a <= 9; a++) if ((y > 204 || Math.hypot(a / 11, (y - 204) / 11) < 0.86) && on > bayer(a + 60, y)) P.glow(x + a, y, [1, 0.72 - (y - 190) / 260, 0.38], 0.95); f.light(x, 222, 60, on * 0.8, 1); }
    D.place(f, T.palm, 452, 236);
    [['nativityShepA', 300, 222, 1, 130], ['nativityShepB', 168, 246, -1, 100], ['nativityShepC', 326, 246, 1, 76], ['nativityShepD', 274, 252, -1, 52]].forEach(([who, x, y, dir, from], i) => { cast[`t${who}`] = { ...two, person: who, x: n === 17 && v < 0.3 ? from : x, y, dir, hand: Math.sin(t * 1.8 + i * 2) > 0 ? [8, -20] : [7, -14], hold: undefined, smile: true }; });
    const out = [[108, 236, 1], [122, 248, 1], [138, 240, 1], [198, 240, -1], [212, 254, -1], [352, 236, -1], [368, 250, -1], [386, 242, -1], [404, 256, -1], [94, 254, 1]];
    D.drawCrowd(f, s, A.mem, 'wakened', 10, (i) => (n === 18 || v > 2 + i * 0.35 ? { x: out[i][0], y: out[i][1], scale: 1.6, dir: out[i][2], hand: n === 18 && (i + Math.floor(t / 1.6)) % 3 === 0 ? [4, -20] : null, look: n === 18 && i % 3 === 1 ? 'up' : 'ahead' } : null), { fade: 0.9 });
    D.drawCast(f, s, A.mem, cast, { tnativityShepA: 130, tnativityShepB: 100, tnativityShepC: 76, tnativityShepD: 52 }, { fade: 0.6, walk: () => ({ pace: 40, max: 4 }) });
    f.light(300, 224, 90, 0.5, 1);
  }

  D.scene({
    id: 'nativity',
    textArea: 'top',
    verses: {
      '2:1': 'Dusk, on a rock above the roads of the world. A Roman herald unrolls a decree.',
      '2:2': 'The governor of Syria lifts his hand, and a clerk writes down names.',
      '2:3': 'Down on the plain every road fills with people walking home, their lamps lit.',
      '2:4': 'Blue night. Joseph leads a donkey under an old olive tree, with Bethlehem on its hill beyond.',
      '2:5': 'Mary rides with a hand on her belly, on towards the lights.',
      '2:6': 'In a stable, under the rafters, she sits down in the straw and looks up at Joseph. Her time has come.',
      '2:7': 'She holds her son, and then lays him in the manger; and the whole stable is lit from there.',
      '2:8': 'Under a river of stars, shepherds sit up by a fire with their flock.',
      '2:9': 'Someone stands before them in a blaze of light, and they fall on their knees and hide their faces.',
      '2:10': 'The angel holds out a hand to them, and they look up.',
      '2:11': 'He turns and points to the town on the hill, where one thread of light comes down.',
      '2:12': 'He shows them with his hands how small: a child, wrapped tight, in the light at his feet.',
      '2:13': 'All at once the sky is full, ring above ring, wing against wing.',
      '2:14': 'The whole sky sings; the shepherds lift their hands into the light.',
      '2:15': 'The rings go up and fade among the stars. One shepherd points to the town, and they run.',
      '2:16': 'They come in out of the night, and go down on their knees at the manger.',
      '2:17': 'Through the streets before dawn they tell it at every door, and window after window lights up.',
      '2:18': 'People lean out and come down into the street to hear, and wonder.',
      '2:19': 'The stable is quiet again. Mary holds him close, and thinks.',
      '2:20': 'Sunrise over the field. The shepherds come back to their flock with their hands up, singing.',
    },
    setup(k) {
      const bars = k.layer(900, 90); D.paintCloud(bars, 'bars', 2520, [0xfff4d0, 0xfcd4a8, 0xe8a890, 0xb88c9c], 0.5);
      return { mem: {}, bars, world: paintWorld(k), grove: paintGroveB(k), stable: paintStable(k), field: paintField(k), town: paintTownB(k), stars: D.makeStars(170, 520, 160), many: D.makeStars(420, 520, 230),
        ox: D.beasts(k, 'cow', [0xf0c49c, 0xc48c64, 0x945c48, 0x643c38, 0x40282c], 2) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { world: 150, grove: 170, stable: 196, field: 216, town: 130 }[where], 2.4);
      f.haze = where === 'stable' ? 0.12 : 0.09; f.wash = 0.5;
      ({ world, grove, stable, field, town })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'stable') {
        if (A.child > 0.05) for (let i = 0; i < 34; i++) { const u = D.mod(h2(i, 2501) + t * 0.03, 1), a = Math.sin(u * 3.1) * 0.5 * A.child; f.add(150 + h2(i, 2502) * 200 + Math.sin(t * 0.5 + i) * 8, 226 - u * 120, a, a * 0.8, a * 0.4); }
      }
      if (A.where === 'field') {
        if (A.near > 0.05) D.shaft(f, t, 296, 244, A.near * (n === 9 ? 0.95 : n >= 13 ? 0.15 : 0.6), { spread: 60, lean: 26, color: 0xfff0c0 });
        if (n === 8 || n === 15) D.rise(f, t, 236, 226, 3, 0.7, 22, 0x8c94ac);
      }
      if (A.where === 'world') D.haze(f, t, 150, 180, 0xf0a488, 0.16, 3);
    },
  });
})(globalThis.Diorama);
