// Luke 7:36-8:21. A dining room painted all round as a garden, where the painted people move when he tells a story, and a scent goes out
// from a woman at his feet until the whole room is gold with it. A great ploughed field in curving furrows, seen from the rise above, where
// four kinds of ground do what they do. A black room, a lamp under a jar, and then the lamp on its stand.
// Its own: the wall that acts the parable, and the scent you can see.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const { pick, fill, stone } = D.luke;
  const abs = (ref) => { const [c, v] = ref.split(':').map(Number); return c * 100 + v; };
  const placeOf = (n) => (n <= 750 ? 'garden' : n <= 815 ? 'field' : 'lamp');
  const own = (key, from, cloth) => { D.PEOPLE[key] = { ...D.PEOPLE[from], cloth }; };
  own('muchWoman', 'magdalene', [0xf08c9c, 0xc05870, 0x843c54]); own('muchSimon', 'haran', [0x8c84d0, 0x5c549c, 0x3c386c]); own('muchGuestA', 'nahor', [0xe8b468, 0xb08044, 0x74543c]); own('muchGuestB', 'eli', [0x94b4a8, 0x648880, 0x445c5c]);
  own('muchSower', 'boaz', [0xf0e0c0, 0xc8ac84, 0x8c7460]); own('muchSusanna', 'rebekah', [0x9cd0b8, 0x64a08c, 0x446c64]); own('muchJames', 'gideon', [0xb0a078, 0x7c7054, 0x54503f]); own('muchJoses', 'jabal', [0x84909c, 0x5c6878, 0x404a58]);
  const WHITE = [0xffffff, 0xd8d0c4];

  const SKIES = {
    lamps: { cols: [0x281c2c, 0x2c2030, 0x302434, 0x342838, 0x382c3c], amb: [0.8, 0.76, 0.76] },
    forgiven: { cols: [0x281c2c, 0x2c2030, 0x302434, 0x342838, 0x382c3c], amb: [1, 0.88, 0.68] },
    early: { cols: [0x5078ac, 0x90a4c0, 0xd8bcb4, 0xfcd4a4, 0xfff0bc], amb: [1, 0.9, 0.82] },
    spring: { cols: [0x4c94cc, 0x84bcdc, 0xbcdce0, 0xe8ecd4, 0xfff8dc], amb: [1.06, 1.02, 0.92] },
    heat: { cols: [0x5c84a0, 0x98acac, 0xd4c8a4, 0xf4dc9c, 0xfff0b0], amb: [1.08, 0.96, 0.78] },
    harvest: { cols: [0x4c5c9c, 0xa088a4, 0xf0ac84, 0xffd070, 0xfff0a0], amb: [1.04, 0.86, 0.66] },
    black: { cols: [0x080a18, 0x0c1024, 0x101830, 0x18243f, 0x243450], amb: [0.2, 0.2, 0.32] },
    room: { cols: [0x0c1434, 0x142250, 0x20386c, 0x34548c, 0x5478a4], amb: [0.42, 0.36, 0.46] },
  };
  const skyOf = (n, v) => (n <= 746 ? 'lamps' : n <= 750 ? 'forgiven' : n <= 804 ? 'early' : n === 805 || n === 811 || n === 812 ? 'spring' : n === 806 || n === 813 ? 'heat' : n === 807 || n === 814 ? 'spring' : n === 808 || n === 815 ? 'harvest' : n <= 810 ? 'early' : n === 816 && v < 2.6 ? 'black' : 'room');

  // ---------------------------------------------------------------- the room painted as a garden
  function paintGarden(k) {
    const L = k.layer(480, 270), AIR = [0xbcf0e8, 0x84d4d4, 0x58b0bc, 0x4090a4], LEAF = [0xd4e88c, 0x94c464, 0x5c9c54, 0x3c7450, 0x285448];
    fill(L, 0, 0, 480, 270, (x, y) => {
      if (y < 30) return y > 26 ? 0xd8a860 : pick([0x74483c, 0x543438, 0x3c2830, 0x2a1e28], 1 + (D.mod(x, 40) < 5 || y < 5 ? -0.9 : 1) + (30 - y) / 30, x, y);
      if (y < 40) return pick([0xf4d8a0, 0xd09c5c, 0x9c6844], (D.mod(x, 12) < 6) === (y < 35) ? 0.4 : 1.6, x, y);
      if (y < 186) return pick(AIR, 0.4 + (y - 40) / 120 + (vnoise(x / 34, y / 22, 9001) - 0.5) * 1.1 + (vnoise(x / 3, y / 3, 9002) - 0.5) * 0.4, x, y);
      if (y < 204) return pick([0xe07858, 0xac4844, 0x74303c], (y < 189 ? -0.4 : 1) + (D.mod(x, 60) < 2 ? 1 : 0) + (y > 200 ? 1 : 0), x, y);
      const p = (y - 204) / 66, u = (x - 240) / (1 + p * 0.8), w = u / 17 + (y - 204) / (6 + p * 9), q = u / 17 - (y - 204) / (6 + p * 9); // a floor of small tiles, set in lozenges
      return pick((Math.floor(w) + Math.floor(q)) % 2 ? [0xf8ecd8, 0xd8c0b0, 0xac9490, 0x84707c] : [0x74686c, 0x544858, 0x3c3448, 0x2c2838], 0.8 + p * 0.8 + Math.abs(x - 270) / 260 + (h2(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.6, x, y);
    });
    // painted trees, flat and careful, with oranges and birds, behind a painted fence
    const tree = (cx, foot, h, r, fruit, seed) => { for (let y = foot - h; y < foot; y++) L.rect(cx - 2 + Math.sin(y / 14 + seed) * 1.6, y, 4, 1, y % 5 ? 0x94705c : 0x74544c); for (let i = 0; i < 1500; i++) { const a = h2(i, seed) * 6.283, q = Math.sqrt(h2(i, seed + 1)) * r, x = cx + Math.cos(a) * q, y = foot - h - r * 0.45 + Math.sin(a) * q * 0.86, dir = h2(i, seed + 2) > 0.5 ? 1 : -1; for (let j = 0; j < 4; j++) L.put(x + j * dir, y + j * 0.5, pick(LEAF, clamp(1.2 + (y - foot + h) / r + (h2(i, seed + 3) - 0.5) * 2, 0, 4), x, y)); } if (fruit) for (let i = 0; i < 15; i++) { const a = h2(i, seed + 4) * 6.283, q = Math.sqrt(h2(i, seed + 5)) * r * 0.86; L.ellipse(cx + Math.cos(a) * q, foot - h - r * 0.45 + Math.sin(a) * q * 0.8, 2.6, 2.6, (x, y) => (x + y < cx + Math.cos(a) * q + foot - h - r * 0.45 + Math.sin(a) * q * 0.8 ? fruit[0] : fruit[1])); } };
    tree(106, 180, 74, 26, null, 9012); tree(384, 180, 78, 27, null, 9015); tree(38, 182, 50, 40, [0xffd070, 0xf08c3c], 9011); tree(166, 182, 46, 36, [0xff9478, 0xd84848], 9013); tree(326, 182, 48, 37, [0xffd070, 0xf08c3c], 9014); tree(448, 182, 50, 40, [0xff9478, 0xd84848], 9016);
    for (let i = 0; i < 260; i++) { const x = h2(i, 9021) * 480, y = 172 + h2(i, 9022) * 12; L.line(x, 184, x + (h2(i, 9023) - 0.5) * 6, y - 6, LEAF[1 + (i % 3)], 1); if (i % 3 === 0) L.ellipse(x, y - 7, 1.8, 1.8, [0xfcf4f0, 0xf0a0b0, 0xf4d070][i % 9 / 3 | 0]); }
    for (let x = 0; x < 480; x++) { const m = D.mod(x, 18); for (const y of [162, 184]) L.rect(x, y, 1, 2, 0xe8d4a8); const a = 164 + m * 1.12, b = 184 - m * 1.12; L.put(x, a, 0xd0b48c); L.put(x, b, 0xd0b48c); }
    for (const [x, y, d] of [[72, 74, 1], [250, 72, -1], [214, 100, 1], [416, 84, -1], [286, 104, -1]]) { L.ellipse(x, y, 5, 3, 0x5878a8); L.ellipse(x + d * 5, y - 3, 2.4, 2.4, 0x5878a8); L.rect(x - d * 9 - (d < 0 ? 0 : 2), y, 5, 2, 0x3c5480); L.ellipse(x, y + 1, 3, 1.6, 0xf4d8b0); L.put(x + d * 8, y - 3, 0xe08844); }
    // the couch: a long bed with red covers and bolsters
    const couch = k.layer(300, 40); fill(couch, 0, 0, 300, 40, (x, y) => { if (y < 12) return pick([0xf49080, 0xcc5450, 0x943c48, 0x642c3c], (y < 2 ? 0 : 0.9) + Math.sin(x / 9) * 0.4 + y / 14, x, y); if (y < 30) return D.mod(x, 24) < 2 ? 0x642c3c : pick([0xd86058, 0xa43c48, 0x702c3c], 0.8 + Math.sin(x / 5) * 0.7 + (y > 26 ? -0.9 : 0), x, y); return (x > 8 && x < 16) || (x > 284 && x < 292) ? pick([0xf4d090, 0xc08c50, 0x845c40], (x % 8) / 3, x, y) : null; });
    return { L, couch };
  }
  const fresco = (Q) => { const S = D.shapes({ put(x, y, c) { if (y < 186 && y > 42) Q.put(x, y, D.mixc(typeof c === 'function' ? 0xb09080 : c, 0xa8ccc4, 0.06 + (vnoise(x / 4, y / 4, 9031) > 0.7 ? 0.14 : 0))); }, glow() {}, shadow() {}, as: () => S }); return S; };
  function garden(f, s, A, t, v, n) {
    const G = A.garden, P = f.at(1), two = { scale: 2 }, cast = {}, JX = 316, WX = 366;
    f.camera(0); D.overcast(f); f.layer(G.L, 1);
    // the story told, by people painted on the wall
    const told = (key, on, list) => { const k = s.track(key, on ? 1 : 0, 1); if (k > 0.02) { const Q = fresco(f.at(1, { reveal: k, shadow: false }).as('vision')); for (const [x, o] of list) { D.person(D.scaled(Q, x, 182, 2), x, 182, { who: 'peter', dir: 1, ...o }); if (o.held) D.drawHeld(Q, x, 182, { dir: 1, ...o, scale: 2 }); } } };
    const TAB = (z) => (Q, x, y) => { Q.rect(x - 4, y - 5, 9, z, 0xf4e4c0); for (let i = 2; i < z - 1; i += 3) Q.rect(x - 3, y - 5 + i, 6, 1, 0x74504c); };
    told('owe', n === 741, [[246, { who: 'haran', turban: [0xf4d070, 0xc89038], held: TAB(6) }], [284, { who: 'shem', dir: -1, look: 'down', held: TAB(22) }], [212, { who: 'jabal', dir: 1, look: 'down', held: TAB(6) }]]);
    told('free', n === 742 || n === 743, [[246, { who: 'haran', turban: [0xf4d070, 0xc89038], hand: [9, -14] }], [284, { who: 'shem', dir: -1, pose: 'kneel', look: 'up', hand: [7, -18] }], [212, { who: 'jabal', dir: 1, look: 'ahead', hand: [6, -13], smile: true }]]);
    if (n === 742 && v > 1.4) { const Q = fresco(P); for (let i = 0; i < 12; i++) { const u = clamp((v - 1.4 - h2(i, 9041) * 0.4) / 2, 0, 1); if (u < 1) Q.rect(248 + (h2(i, 9042) - 0.5) * 50, 140 + u * 40, 4, 3, 0xf4e4c0); } }
    for (const [x, y] of [[28, 176], [246, 40], [454, 176]]) if (y > 60) { P.rect(x - 2, y, 5, 62, 0xa87848); P.rect(x - 9, y - 3, 19, 4, 0xe0b068); P.rect(x - 9, y + 60, 19, 4, 0x845c40); D.fire(P, t + x, x, y - 3, 3, 9, 1); f.light(x, y - 10, 150, 0.85 + 0.05 * Math.sin(t * 6 + x), 1); }
    const for1 = s.track('scentful', n < 738 ? 0 : n === 738 ? 0.5 : n < 746 ? 0.55 : 1, 5); A.scent = for1; f.light(WX - 20, 214, 120, 0.35 + for1 * 0.5, 1);
    // guests on the couch, with the table in front of them
    const G4 = [['muchSimon', 158, { old: false, turban: WHITE }], ['muchGuestA', 198, {}], ['muchGuestB', 240, { old: true }]];
    G4.forEach(([who, x, o], i) => { const S = who === 'muchSimon'; D.person(D.scaled(P, x, 217, 2), x, 217, { who, ...o, dir: 1, pose: 'sit', look: n === 739 ? 'ahead' : S && n === 744 ? 'down' : 'ahead', hand: S ? (n === 739 ? [5, -19] : n === 740 ? [8, -14] : n === 743 ? [6, -19] : n >= 745 ? [4, -9] : [7, -12]) : n === 749 ? [6, -18 + (i % 2) * 3] : n === 736 ? [7, -13] : [6, -10], blink: (t + i) % 4 < 0.12 }); });
    const enter = n === 736 && v < 1.6; if (!enter) D.person(D.scaled(P, JX, 217, 2), JX, 217, { who: 'jesus', dir: n >= 740 && n <= 743 ? -1 : n === 736 || n === 737 ? -1 : 1, pose: 'sit', look: n === 738 || n === 748 ? 'down' : 'ahead', smile: n >= 747, hand: n === 740 ? [8, -16] : n >= 741 && n <= 743 ? [8, -14 - (Math.sin(v * 1.6) > 0 ? 2 : 0)] : n === 744 ? [9, -13] : n === 748 ? [9, -14] : n === 750 ? [9, -18] : [6, -9], blink: (t + 2) % 4 < 0.12 }); else cast.gcome = { ...two, person: 'jesus', x: 340, y: 236, dir: -1 };
    f.layer(G.couch, 1, { x: 92, y: 214 });
    P.rect(140, 226, 130, 4, 0xe8b878); P.rect(140, 230, 130, 3, 0x9c6848); for (const x of [148, 256]) P.rect(x, 233, 5, 16, 0x7c5040); [[160, 0xb87c50], [186, 0xd8d0c8], [214, 0xb87c50], [244, 0xd8d0c8]].forEach(([x, c], i) => { P.ellipse(x, 224, 9, 2.4, c); if (i % 2) for (let q = 0; q < 5; q++) P.ellipse(x - 5 + q * 2.6, 221 - (q % 2), 2, 2, q % 2 ? 0x7c3c5c : 0x9cac58); else P.ellipse(x, 221, 6, 2.6, 0xf0c078); });
    // she
    const at = n <= 737 ? (n === 737 && v > 0.3 ? 396 : 470) : WX, down = n >= 738 && n <= 747 || (n === 748 && v < 2);
    const JAR = (Q, x, y) => { Q.ellipse(x, y - 3, 4, 5, (a, b) => (a < x ? 0xfffaf0 : 0xd8c8c0)); Q.rect(x - 1, y - 11, 3, 4, 0xf4e8dc); Q.rect(x - 2, y - 12, 5, 1, 0xc8b0a8); };
    if (n >= 737) cast.muchWoman = { ...two, x: n === 750 && v > 1.4 ? 440 : at, y: 238, dir: n === 750 && v > 1.4 ? 1 : -1, pose: down ? 'kneel' : 'stand', look: down && !(n === 747 && v > 1.6) && n !== 744 ? 'down' : n === 748 ? 'up' : 'ahead', smile: n >= 748, ...(n === 737 ? { held: JAR } : n >= 738 && n <= 747 ? { hand: n === 746 ? [9, -5] : [9, -3 - (Math.sin(t * 1.6) > 0 ? 1 : 0)] } : { hand: n === 750 ? [3, -14] : [5, -15] }) };
    if (n >= 738 && n <= 747) { for (let i = 0; i < 26; i++) P.rect(WX - 24 - i * 0.35 + Math.sin(i / 3) * 1.4, 211 + i, 5 - i / 9, 2, 0x4c2c30); JAR(P, 388, 246); if (n === 738) for (let q = 0; q < 3; q++) { const u = D.mod(t * 0.7 + q / 3, 1); P.glow(WX - 8 - q * 2, 214 + u * 18, [0.8, 0.92, 1], 1.2 * (1 - u)); } }
    if (n === 745) { cast.gkiss = undefined; delete cast.gkiss; }
    D.drawCast(f, s, A.mem, cast, { gcome: 440, muchWoman: 470 }, { fade: 0.6, walk: () => ({ pace: 30, max: 3.4 }), wind: 0.2 });
    if (n >= 747) f.light(WX, 206, 90, 0.8, 1);
  }

  // ---------------------------------------------------------------- the field
  const HOR = 122, plotOf = (x, y) => { // which ground is this: the path, the rock, the thorns, or the good
    const p = (y - HOR) / 148, path = 60 + (y - HOR) * 0.55 + 14 * Math.sin(y / 30), w = 5 + p * 16; if (Math.abs(x - path) < w) return 0;
    if (x > path && x < path + 40 + p * 92 + 8 * Math.sin(y / 9)) return 1; if (x < path) return y < 180 ? 3 : 2; return x > 400 + 30 * Math.sin(y / 24) - p * 10 ? 2 : 3; };
  function paintField(k) {
    const far = k.layer(560, 80), L = k.layer(480, 160), E = [0xf0bc90, 0xcc8a68, 0x9c6050, 0x704444, 0x4c3038], K = [0xf4ece0, 0xccc0bc, 0x98909c, 0x6c667c];
    D.paintRange(far, { ridge: (x) => 40 + 14 * Math.sin(x / 66 + 2) + 4 * Math.sin(x / 21), cols: [0xc0d0bc, 0x94b0a8, 0x749498, 0x5c7c8c], foot: 0xe8e4c8, grain: 28, seed: 9101 });
    fill(L, 0, 0, 480, 160, (x, y0) => {
      const y = y0 + HOR - 4, top = HOR + 3 * Math.sin(x / 70); if (y < top) return null; const p = (y - HOR) / 148, g = plotOf(x, y);
      if (g === 0) return pick([0xfff0d0, 0xf0d0a4, 0xd0a884, 0xa88070], 0.7 + (vnoise(x / 7, y / 3, 9102) - 0.5) * 1.2, x, y);
      const cx = 520, cy = 60, r = Math.hypot((x - cx) * 0.62, (y - cy) * 1.7), furrow = Math.sin(r / (2.2 + p * 4.6) ); // furrows that bend round the hill
      if (g === 1 && vnoise(x / 13, y / 5, 9103) > 0.4) return pick(K, 0.7 + (vnoise(x / 6, y / 3, 9104) - 0.5) * 2 + (y % 7 < 1 ? 0.6 : 0), x, y);
      return pick(E, 1.7 - furrow * 1.15 + p * 0.5 + (vnoise(x / 11, y / 5, 9105) - 0.5) * 0.9, x, y);
    });
    // where each plant will stand
    const spots = [[], [], [], []]; for (let i = 0; i < 2600; i++) { const p = Math.pow(h2(i, 9111), 0.7), y = HOR + 10 + p * 138, x = h2(i, 9112) * 480, g = plotOf(x, y); if (g > 0) spots[g].push([Math.round(x), Math.round(y), 0.35 + ((y - HOR) / 148) * 1.1, h2(i, 9113)]); } spots.forEach((q) => q.sort((a, b) => a[1] - b[1]));
    return { far, L, spots, oak: D.paintPlant(k, 'oak', 9114, 1.1, [0xe4eca0, 0xa8c468, 0x74984c, 0x4c743f, 0x345838]) };
  }
  const GREEN = [0xd8f088, 0x9ccc5c, 0x64a048, 0x40743c], GOLDS = [0xfff4a4, 0xfcd460, 0xd89c3c, 0x94643c], DRY = [0xe8d0a0, 0xbc9468, 0x8c6850];
  function blade(P, x, y, z, k, ripe, sway) { // a shoot, a leaf, an ear
    const h = (4 + 20 * k) * z, c = ripe > 0.5 ? GOLDS : GREEN, w = z > 1 ? 2 : 1; for (let j = 0; j < h; j++) P.rect(x + sway * (j / h) ** 2 * 3, y - j, w, 1, c[j < h * 0.4 ? 3 : j < h * 0.8 ? 2 : 1]);
    if (k > 0.3) P.line(x, y - h * 0.4, x + 3 * z, y - h * 0.62, c[2], 1); if (k > 0.7) for (let j = 0; j < 7 * z; j++) P.rect(x + sway * 3 - z * 0.9 + (j % 2), y - h - j, Math.max(2, z * 2), 1, c[j % 3 === 0 ? 2 : j % 2]);
  }
  function field(f, s, A, t, v, n) {
    const F = A.field, P = f.at(1), cast = {}, two = { scale: 1.8 };
    f.camera(0); D.shine(f, n >= 813 || n === 808 || n === 806 ? 300 : 372, n === 808 || n === 815 ? 96 : 60, { r: n === 806 || n === 813 ? 16 : 11, halo: n === 808 || n === 815 ? 240 : 150 }); if (n !== 806 && n !== 813) D.drift(f, t, A.cloud, 0.06, 1.6, { x: -70, y: 50 });
    f.layer(F.far, 0.05, { x: -40, y: 58 }); D.place(f, F.oak, 446, 130); f.layer(F.L, 1, { y: HOR - 4 });
    const grow = (key, g) => s.track(key, g, 3), sw = Math.sin(t * 1.2);
    // how high each ground's crop stands in this verse
    const rock = grow('gr1', n === 806 ? (v < 2.4 ? 0.5 : 0.42) : n === 813 ? (v < 2.2 ? 0.55 : 0.4) : n === 805 || n === 811 ? 0 : n > 813 ? 0.35 : n > 806 ? 0.35 : 0), dead = s.track('wither', (n === 806 && v > 2.4) || (n === 813 && v > 2.4) || (n > 806 && n < 811) || n > 813 ? 1 : 0, 2), th = grow('gr2', n === 807 || n === 814 ? 1 : (n >= 808 && n <= 810) || n === 815 ? 0.8 : n === 806 || n === 813 ? 0.4 : 0), good = grow('gr3', n === 808 || n === 815 ? 1 : n === 806 || n === 813 ? 0.25 : n === 807 || n === 814 ? 0.55 : n === 809 || n === 810 ? 0.9 : 0), ripe = s.track('ripe', n === 808 || n === 815 || n === 809 || n === 810 ? 1 : 0, 3);
    const rowOf = (g, k, from, to, every) => F.spots[g].forEach(([x, y, z, h], i) => { if (y < from || y >= to || i % every) return; const kk = clamp(k * 1.3 - h * 0.3, 0, 1); if (kk <= 0.03) return; if (g === 1 && dead > h) { P.line(x, y, x + 3 * z, y - 3 * z, DRY[1], 1); P.put(x + 4 * z, y - 2 * z, DRY[0]); return; } blade(P, x, y, z, kk, g === 3 ? ripe : 0, sw + Math.sin(t * 1.6 + x / 30) * 0.7); });
    const thorns = (from, to) => { if (th > 0.03) F.spots[2].forEach(([x, y, z, h], i) => { if (y < from || y >= to || i % 2) return; const H = 26 * z * clamp(th * 1.4 - h * 0.4, 0, 1); let a = -1.57, px = x, py = y; for (let j = 0; j < H; j++) { a += (h2(j, i) - 0.5) * 0.5; px += Math.cos(a) * 0.8; py += Math.sin(a); P.rect(px, py, 1, 1, [0x9c8c94, 0x64506c, 0x443850][j % 3]); if (j % 5 === 2) { P.put(px + 1, py - 1, 0xb8a8b0); P.put(px - 1, py, 0x9c8c94); } } if (i % 5 === 0 && th > 0.7) P.ellipse(px, py - 1, 1.6 * z, 1.6 * z, 0xb45c9c); }); };
    const SY = 226; for (const [from, to] of [[0, SY]]) { rowOf(1, rock, from, to, 2); rowOf(3, good, from, to, 1); rowOf(2, good * 0.6, from, to, 3); thorns(from, to); }
    // the sower, striding across it, seed flying from his hand
    const sow = n === 805 || n === 811;
    if (sow) { const x = Math.round(lerp(90, 330, clamp(v / 10, 0, 1))), th1 = D.mod(v * 0.9, 1), y = 232; D.person(D.scaled(P, x, y, 1.8), x, y, { who: 'muchSower', dir: 1, pose: v < 10 ? 'walk' : 'stand', frame: t * 3.4, hand: [4 + th1 * 6, -12 - Math.sin(th1 * 3) * 6], hold: undefined }); P.ellipse(x - 6, y - 24, 8, 7, (a) => (a < x - 8 ? 0xf4e0b8 : 0xb89470)); for (let i = 0; i < 46; i++) { const u = D.mod(v * 0.9 + h2(i, 9121) * 0.3, 1), a = (h2(i, 9122) - 0.3) * 1.6, sx = x + 14 + Math.cos(a) * u * (34 + h2(i, 9123) * 34), syy = y - 26 - Math.sin(u * 3.14) * 16 + u * (20 + a * 12); P.rect(sx, syy, 2, 1, 0xffecb0); if (i % 3 === 0) P.glow(sx, syy, [1, 0.94, 0.6], 1.2); } f.light(x, 204, 80, 0.5, 1); if (n === 811) f.light(x + 30, 220, 90, 0.8, 1); }
    if (n === 805 || n === 812) for (let i = 0; i < 9; i++) { const land = clamp((v - (n === 805 ? 3 : 0.8) - i * 0.25) / 1.4, 0, 1), y1 = 150 + i * 13, x1 = 60 + (y1 - HOR) * 0.55 + 14 * Math.sin(y1 / 30) + (h2(i, 9131) - 0.5) * 18, x = lerp(x1 + 150, x1, land), y = lerp(y1 - 110, y1, land), z = 1 + (y1 - 140) / 80; if (land <= 0) continue; if (land < 1) D.bird(P, Math.round(x), Math.round(y), { frame: t * 8 + i, dir: -1, color: 0x2c2434 }); else { const pk = Math.sin(t * 5 + i) > 0.3 ? 1 : 0; P.ellipse(x, y - 2 * z, 3.4 * z, 1.8 * z, 0x2c2434); P.ellipse(x - 3 * z, y - (pk ? 1 : 4) * z, 1.4 * z, 1.4 * z, 0x2c2434); P.rect(x + 3 * z, y - 2 * z, 3 * z, 1, 0x443a50); P.rect(x - 5.4 * z, y - (pk ? 0 : 4) * z, 2, 1, 0xe0a040); } }
    if (n === 812) { const k = clamp((v - 1) / 1.6, 0, 1), S = f.at(1, { reveal: k * 0.6, shadow: false }); for (let y = 140; y < 262; y++) for (let x = 60; x < 190; x++) if (plotOf(x, y) === 0 && bayer(x, y) < 0.4) S.put(x, y, 0x5c4458); }
    if (n === 806 || n === 813) f.light(300, 60, 240, 0.4, 1);
    if (n === 814) [[430, 206, 0xf4d070], [444, 232, 0xc85c98], [420, 246, 0xf4d070]].forEach(([x, y, c], i) => { const g = clamp((v - i * 0.6) / 1, 0, 1); P.ellipse(x, y - 4 * g, 4 * g, 3 * g, c); if (g > 0.9) P.glow(x - 1, y - 6, [1, 1, 0.9], 1.2 * Math.max(0, Math.sin(t * 3 + i))); });
    if (n <= 804 || n === 809 || n === 810) {
      const walk = n <= 803, J = n === 801 ? (v < 0.3 ? 40 : 250) : n === 802 ? 290 : n === 803 ? 284 : 250;
      cast.fj = { ...two, person: 'jesus', x: J, y: 236, dir: n === 804 ? 1 : n >= 809 ? -1 : 1, hand: n === 804 ? [9, -16] : n === 810 ? [8, -14] : null }; f.light(J, 206, 70, 0.5, 1);
      ['peter', 'andrew', 'james', 'john', 'philip', 'matthew'].forEach((who, i) => { cast[`w${who}`] = { ...two, person: who, x: n >= 809 ? 214 - (i % 3) * 26 : (n === 801 && v < 0.3 ? -6 : J - 30) - i * 20, y: 230 + (i * 7) % 20, dir: 1, hand: n === 809 && i === 0 ? [8, -15] : n === 809 && i === 3 && v > 1.4 ? [5, -17] : null }; if (n >= 809 && i > 4) delete cast[`w${who}`]; });
      if (n === 802 || n === 803) [['magdalene', 132], ['joanna', 104], ['muchSusanna', 76], ['marymother', 50]].forEach(([who, x], i) => { if (n === 802 && i > 0) return; cast[`wm${who}`] = { ...two, person: who, x: (n === 803 ? 420 - i * 28 : 420), y: 246 - (i % 2) * 7, dir: -1, smile: true, hold: undefined, ...(n === 803 && i !== 0 ? { held: i === 1 ? (Q, a, b) => { Q.ellipse(a, b, 5, 5, 0xc89460); Q.rect(a - 1, b - 7, 3, 3, 0x845c40); } : (Q, a, b) => { Q.ellipse(a, b - 1, 8, 3, 0xb07c4c); for (let q = 0; q < 3; q++) Q.ellipse(a - 4 + q * 4, b - 4, 2.6, 2, 0xf4c880); } } : { hand: [4, -14] }) }; });
      if (n === 802) f.light(420, 214, 70, 0.7, 1); if (n === 803) f.light(380, 216, 90, 0.6, 1);
      if (n === 804) D.drawCrowd(f, s, A.mem, 'comers', 22, (i) => ({ x: v < 0.3 ? 460 : 282 + (i % 11) * 17 + (i > 10 ? 8 : 0), y: 222 + Math.floor(i / 11) * 16 + (i % 3) * 4, scale: 1.7, dir: -1, look: 'ahead' }), { dur: 3 });
    }
    if (n === 808 && v > 3) { cast.fcry = { ...two, person: 'jesus', x: 150, y: 246, dir: 1, hand: [8, -21] }; f.light(150, 216, 90, 0.8, 1); }
    if (n === 815) { cast.reap = { ...two, person: 'muchSower', x: 236, y: 236, dir: 1, smile: true, look: 'ahead', hand: [6, -16] }; f.light(236, 206, 120, 0.7, 1); }
    D.drawCast(f, s, A.mem, cast, { fj: 40, wpeter: -6, wandrew: -26, wjames: -46, wjohn: -66, wphilip: -86, wmatthew: -106, wmmagdalene: 474, wmjoanna: 474, wmmuchSusanna: 474, wmmarymother: 474, fcry: 150, reap: 236 }, { fade: 0.8, walk: () => ({ pace: 34, max: 6 }) });
    rowOf(1, rock, SY, 300, 2); rowOf(3, good, SY + 12, 300, 1); thorns(SY, 300);
  }

  // ---------------------------------------------------------------- the lamp
  const LX = 236;
  function paintLampRoom(k) {
    const L = k.layer(480, 270), C = [0xffe8bc, 0xf0c48c, 0xc89468, 0x986858, 0x6c4a4c, 0x48343f];
    fill(L, 0, 0, 480, 270, (x, y) => {
      if (x > 372 && x < 456 && y > 84 && y < 178) return x === 414 || (x > 412 && x < 416) ? 0x6c4a4c : null; if (x > 364 && x < 464 && y > 76 && y < 186) return pick(C, 1.6 + (y > 178 ? -1 : 0), x, y);
      if (y > 208) return pick(C, 1.6 + Math.abs(x - LX) / 130 + (vnoise(x / 22, y / 5, 9201) - 0.5) * 1.1, x, y);
      if (y < 40) return pick([0x986858, 0x6c4a4c, 0x48343f, 0x342834], 1 + (D.mod(x + 20, 64) < 14 ? -0.8 : 0.8) + (vnoise(x / 4, y / 9, 9202) - 0.5), x, y);
      return pick(C, 1.2 + Math.hypot((x - LX) / 200, (y - 160) / 130) * 1.8 + (vnoise(x / 26, y / 20, 9203) - 0.5) * 1.1 + (y > 200 ? 0.8 : 0), x, y);
    });
    // what was in the room all the time: a loom, a shelf of jars, a chest, a hanging garlic rope
    for (const [x, tall] of [[30, 26], [54, 20], [78, 30], [104, 22]]) D.paintJar(L, x, 116, tall); fill(L, 14, 116, 126, 122, (x, y) => pick([0xd8a470, 0x9c6c4c, 0x6c4840], (y - 116) / 2, x, y));
    fill(L, 24, 176, 92, 214, (x, y) => pick([0xc89060, 0x94644a, 0x64443f, 0x44303a], 0.6 + (y < 186 ? (y === 185 ? 2 : 0) : 0.9) + (D.mod(x, 17) < 1.4 ? 1.2 : 0) + (vnoise(x / 9, y / 2, 9204) - 0.5) * 1.2, x, y));
    for (const x of [286, 346]) L.rect(x, 104, 5, 108, 0x7c5444); L.rect(284, 104, 70, 5, 0x9c6c4c); for (let x = 292; x < 346; x += 2) L.rect(x, 109, 1, 92, 0xe8d4b8); fill(L, 292, 109, 346, 152, (x, y) => pick([[0xf09080, 0xc05450], [0xf4d070, 0xc89040], [0x84a4d8, 0x5470ac]][Math.floor(y / 9) % 3], (x % 4 < 2 ? 0.3 : 1.2) + (Math.abs(D.mod(x, 18) - 9) < Math.abs(D.mod(y, 9) - 4) ? 0.9 : 0), x, y));
    for (let i = 0; i < 8; i++) L.ellipse(160 + (i % 2) * 5, 48 + i * 7, 4, 4, (x, y) => (x < 162 ? 0xfcf0e0 : 0xd0b8b4));
    return { L };
  }
  function lampRoom(f, s, A, t, v, n) {
    const R = A.lampRoom, P = f.at(1), two = { scale: 2 }, cast = {}, first = n === 816, open = !first || v > 2.6, k = s.track('uncovered', open ? 1 : 0, 0.8), fl = 0.95 + 0.05 * Math.sin(t * 7) * Math.sin(t * 2.3);
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 1); f.layer(A.flaxHill, 0.05, { x: 300, y: 128 });
    // his mother and brothers, out in the dark at the window
    if (n >= 819) { const S = f.at(1), W = D.shapes({ put(x, y, c) { if (x > 372 && x < 456 && y > 84 && y < 178 && !(x > 412 && x < 416)) S.put(x, y, c); }, glow() {}, shadow() {}, as: (nm) => { const N = S.as(nm); const X = D.shapes({ put(x, y, c) { if (x > 372 && x < 456 && y > 84 && y < 178 && !(x > 412 && x < 416)) N.put(x, y, c); }, glow() {}, shadow() {}, as: () => X }); return X; } }); [['muchJoses', 446], ['muchJames', 424], ['mary', 394]].forEach(([who, x], i) => D.person(D.scaled(W, x, 200, 2), x, 200, { who, dir: -1, hand: n === 819 && i === 2 && v > 1.4 ? [9, -19] : null, look: 'ahead', blink: (t + i) % 4 < 0.1 })); f.light(400, 146, 50, 0.7, 1); }
    f.layer(R.L, 1); f.warmColor = [1, 0.8, 0.5]; f.light(LX, 164, 300, k * 1.05 * fl, 1); f.light(LX, 160, 60, k * 0.6, 1);
    // the stand, the lamp, and the jar that was over it
    const ly = 166; P.rect(LX - 2, ly + 2, 5, 60, 0x8c5c48); P.rect(LX - 2, ly + 2, 2, 60, 0xd89c68); P.rect(LX - 12, ly, 25, 3, 0xe0a870); P.rect(LX - 10, ly + 61, 21, 4, 0x7c5044);
    P.ellipse(LX, ly - 3, 9, 4, (x, y) => (y < ly - 4 ? 0xf0b888 : 0xb87450)); P.rect(LX + 8, ly - 6, 5, 3, 0xd08c60); D.fire(P, t, LX + 11, ly - 6, 3, 12, 0.4 + k * 0.6);
    if (first) { const up = clamp((v - 2.6) / 1.2, 0, 1), jx = LX + 2 + up * 74, jy = ly + 1 - Math.sin(up * 3.14) * 40 + up * 62, C = D.shapes({ put: (x, y, c) => P.put(x, y, c), glow() {}, as: () => C }); for (let y = 0; y < 34; y++) { const w = 13 + Math.sin(y / 34 * 2.6) * 6; for (let x = -w; x <= w; x++) C.put(jx + x, jy - y, pick([0xc88c68, 0x945c50, 0x64424a, 0x3c2c3c], 1 + x / w * -1.2 + (y > 30 ? -0.6 : 0), Math.round(jx + x), Math.round(jy - y))); } if (up < 0.1) { for (let x = -12; x < 13; x++) P.glow(jx + x, jy + 1, [1, 0.72, 0.36], 1); f.light(LX, ly + 6, 34, 0.8, 1); } cast.lwoman = { ...two, person: 'joanna', x: LX + 46, y: 236, dir: -1, hand: v < 2.6 ? [8, -20] : v < 3.8 ? [8, -22] : [5, -13], look: v > 3.8 ? 'up' : 'ahead' }; }
    if (n === 817) { cast.lfind = { ...two, person: 'joanna', x: v < 1 ? LX + 46 : 100, y: 236, dir: -1, look: 'down', hand: v > 4 ? [8, -8] : null }; if (v > 4.4) { P.glow(76, 222, [1, 0.9, 0.5], 1.4); P.rect(74, 221, 5, 3, 0xf4d070); f.light(76, 218, 50, 0.7, 1); } }
    if (n >= 818) {
      cast.ljesus2 = { ...two, person: 'jesus', x: 190, y: 238, dir: n === 820 ? 1 : n === 821 ? (v < 2 ? 1 : -1) : -1, hand: n === 818 ? [5, -21] : n === 821 ? [9, -13] : null, look: 'ahead' };
      const spots = [[70, 246], [100, 238], [128, 250], [150, 262], [40, 252], [224, 262], [262, 252], [286, 240], [312, 254], [340, 244], [196, 266], [90, 264]];
      D.drawCrowd(f, s, A.mem, 'inroom', 12, (i) => ({ x: spots[i][0], y: spots[i][1], scale: 2, pose: 'sit', dir: spots[i][0] < 190 ? 1 : -1, look: n === 821 && v > 1 + (i % 5) * 0.3 ? 'up' : 'ahead', smile: n === 821, hand: n === 818 && i % 3 === 0 ? [5, -19] : null }), {});
      if (n === 820) cast.lteller = { ...two, person: 'nahor', x: 336, y: 226, dir: v < 2.4 ? -1 : 1, hand: v < 2.4 ? [7, -14] : [9, -20] }; if (n === 821) f.light(180, 226, 200, 0.45, 1);
    }
    D.drawCast(f, s, A.mem, cast, { lwoman: LX + 46, lfind: LX + 46, ljesus2: 190, lteller: 336 }, { fade: 0.8, walk: () => ({ pace: 46, max: 3 }) });
  }

  D.scene({
    id: 'muchloved',
    textArea: 'top',
    verses: {
      '7:36': 'A rich man’s dining room, its walls painted as a garden. Jesus comes in and takes his place on the couch.',
      '7:37': 'A woman stands at the edge of the lamplight, holding a small white jar.',
      '7:38': 'She kneels at his feet, and weeps, and wipes them with her hair; and a gold scent begins to rise.',
      '7:39': 'Simon puts a hand to his mouth, and thinks what he thinks.',
      '7:40': 'Jesus turns to him: he has something to say.',
      '7:41': 'On the painted wall two men appear before a lender, one with a long bill and one with a short.',
      '7:42': 'The lender tears up both. One falls on his knees; one only smiles.',
      '7:43': 'Simon supposes it was the one who was let off more.',
      '7:44': 'Jesus turns to the woman, and holds out his hand toward her: do you see her?',
      '7:45': 'She has not stopped.',
      '7:46': 'She pours out the last of the jar, and the scent goes all over the room.',
      '7:47': 'She lifts her face. The whole room is gold.',
      '7:48': 'He reaches out to her, and she gets up.',
      '7:49': 'The guests lean together over the table and whisper.',
      '7:50': 'He sends her home in peace, and she goes out with a hand to her heart.',
      '8:1': 'Early, by a wide ploughed field that bends round a hill, Jesus and the twelve go by on their way.',
      '8:2': 'A woman comes to join them: Mary Magdalene.',
      '8:3': 'And Joanna, and Susanna, and others, with bread and a purse for the road.',
      '8:4': 'People stream in from every town, and he points to the field.',
      '8:5': 'A sower strides across it, seed flying from his hand; and black birds come down on the path.',
      '8:6': 'Green comes up quickly on the rock, and withers in the heat.',
      '8:7': 'Thorns climb up through the corn and close over it.',
      '8:8': 'And on the good ground the corn stands up, thick and gold, as far as you can see. He cries out: listen!',
      '8:9': 'The disciples come close to ask him what it means.',
      '8:10': 'He opens his hands to them.',
      '8:11': 'The sower goes over the field again, and now the seed is light.',
      '8:12': 'The birds take it from the path, and a shadow lies there where it was.',
      '8:13': 'It springs up on the rock, bright, and has no root, and dies.',
      '8:14': 'Among the thorns money glints, and flowers open, and the corn is choked.',
      '8:15': 'The good ground turns to gold again, and a man stands in it up to his waist.',
      '8:16': 'A black room with a line of light under a jar. A woman lifts the jar off, and there is a lamp on its stand, and a whole room.',
      '8:17': 'By the light of it she finds a lost coin on the floor.',
      '8:18': 'He sits people down round the lamp, and touches his ear: be careful how you listen.',
      '8:19': 'Outside the window, in the dark, stand his mother and his brothers.',
      '8:20': 'Someone comes to tell him, and points.',
      '8:21': 'He holds out his hand over everyone sitting there in the light.',
    },
    setup(k) {
      const cloud = k.layer(900, 60), hill = k.layer(200, 60); D.paintCloud(cloud, 'cumulus', 9301, [0xffffff, 0xfcf0ec, 0xe4dce4, 0xc4c4d4], 0.4); D.paintRange(hill, { ridge: (x) => 26 + 9 * Math.sin(x / 34), cols: [0x7c94bc, 0x58709c, 0x3c5480, 0x2c4068], grain: 26, seed: 9302 });
      return { mem: {}, cloud, flaxHill: hill, garden: paintGarden(k), field: paintField(k), lampRoom: paintLampRoom(k), stars: D.makeStars(170, 520, 180) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = abs(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n, v), { garden: 200, field: HOR, lamp: 150 }[where], n === 816 ? 0.9 : 2.4);
      f.haze = where === 'lamp' ? 0.13 : 0.09; f.wash = 0.45;
      ({ garden, field, lamp: lampRoom })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now;
      if (A.where === 'garden' && A.scent > 0.02) { // the scent: slow gold ribbons that spread from her across the room
        for (let r = 0; r < 7; r++) for (let i = 0; i < 230; i++) { const u = i / 230, reach = A.scent * 1.05; if (u > reach) break; const x = 356 - u * 380 * (0.6 + r * 0.07), y = 222 - r * 13 - u * 40 + Math.sin(u * 9 - t * 0.7 + r) * (7 + u * 16), a = (1 - u / reach) * 0.55 * A.scent + 0.12; if (a * 1.5 > bayer(Math.round(x), Math.round(y))) { f.blend(x, y, 0xfff0b0, 0.8); f.blend(x, y + 1, 0xffe088, 0.7); f.blend(x, y + 2, 0xffd070, 0.45); f.blend(x, y - 1, 0xffd070, 0.35); } }
        for (let i = 0; i < 60 * A.scent; i++) { const u = D.mod(h2(i, 9311) + t * 0.03, 1); f.add(360 - u * 330 * (0.3 + h2(i, 9312) * 0.8), 226 - h2(i, 9313) * 130 * u + Math.sin(t + i) * 4, 0.4 * Math.sin(u * 3.1), 0.32 * Math.sin(u * 3.1), 0.12 * Math.sin(u * 3.1)); }
      }
      if (A.where === 'lamp') for (let i = 0; i < 24; i++) { const u = D.mod(h2(i, 9321) + t * 0.03, 1); f.add(LX + (h2(i, 9322) - 0.5) * 200, 200 - u * 140, 0.16, 0.12, 0.06); }
    },
  });
})(globalThis.Diorama);
