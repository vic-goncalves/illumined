// Luke 15. The Pharisees grumble that Jesus eats with sinners, so he tells three stories: a shepherd who goes after
// one lost sheep, a woman who sweeps the house for one lost coin, and a father whose younger son takes his share,
// wastes it far away, and comes home hungry. The father runs to meet him. The elder brother will not come in.
// Its own: distance, and who crosses it. One straight pale road through striped fields to a single point on the
// horizon, watched from the father's door. The same arcade twice, hung with purple at night and bare in a white
// drought. A room seen from the floor beside the coin. At the end a dark field, and a lit door someone stands outside.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  const placeOf = (n) => (n <= 3 || n === 7 || n === 10 ? 'table' : n <= 6 ? 'ravine' : n <= 9 ? 'room' : n <= 12 ? 'farm' : n <= 14 ? 'far' : n <= 19 ? 'pen' : n <= 24 ? 'farm' : 'door');
  const SKIES = {
    table: { cols: [0x5c94b8, 0x90b8c4, 0xc4d4c4, 0xece0b4, 0xf8e8bc], amb: [0.96, 0.93, 0.86] },
    ravine: { cols: [0x24305c, 0x4c4c7c, 0x8c6484, 0xd08478, 0xf4b880], amb: [0.7, 0.64, 0.76] },
    room: { cols: [0x0c1430, 0x101c3c, 0x18284c, 0x20345c, 0x2c446c], amb: [0.4, 0.36, 0.46] },
    farm: { cols: [0x4c8cbc, 0x80b0c8, 0xb8d0c8, 0xe8e0b8, 0xfcecc0], amb: [1.02, 0.98, 0.9] },
    gold: { cols: [0x6884a8, 0xa4a8a8, 0xdcc098, 0xf8d088, 0xfce0a0], amb: [0.98, 0.88, 0.74] },
    feast: { cols: [0x100c30, 0x1c1444, 0x301c54, 0x4c2c60, 0x6c4068], amb: [0.5, 0.42, 0.56] },
    famine: { cols: [0xc8c0a0, 0xdcd0ac, 0xecdcb4, 0xf4e4bc, 0xf8ecc8], amb: [1.04, 0.98, 0.86] },
    pen: { cols: [0x747c84, 0x90948c, 0xa8a494, 0xbcb098, 0xccbc9c], amb: [0.78, 0.76, 0.74] },
    door: { cols: [0x10183c, 0x1c2850, 0x343c68, 0x5c5078, 0x8c6878], amb: [0.46, 0.46, 0.66] },
  };
  const skyOf = (n) => { const w = placeOf(n); return w === 'farm' ? (n >= 20 ? 'gold' : 'farm') : w === 'far' ? (n === 13 ? 'feast' : 'famine') : w; };
  const HAT = [0xe8e0d0, 0xa89c90];
  const brick = (x, y, w, h, a, b, joint) => { const row = Math.floor(y / h), off = (row % 2) * (w >> 1); return y % h < 1 || (x + off) % w < 1 ? joint : mixc(a, b, h2(row, Math.floor((x + off) / w)) * 0.6 + (bayer(x, y) - 0.5) * 0.12); };

  // ================================================================ at table with sinners (15:1-3, 7, 10)
  function paintTable(k) {
    const L = k.layer(560, 270), V = k.layer(560, 110);
    for (let y = 70; y < 200; y++) for (let x = 0; x < 560; x++) { if (x > 372 && x < 470 && (y > 116 || ((x - 421) / 49) ** 2 + ((y - 116) / 34) ** 2 < 1)) continue; L.put(x, y, y < 73 ? 0xf8ecd4 : brick(x, y, 30, 12, 0xdcc4a4, 0xb89880, 0xa08470)); }
    D.paintLand(L, { top: 0, line: 196, seed: 4801, cols: [0xd8c4a0, 0xc8b08c, 0xb49a7c, 0x9c846c, 0x84705f], marks: [['stone', 5, [0xf0e0c4, 0xb09c84, 0x7c6c60]]] });
    for (const x of [40, 210, 350]) { L.rect(x, 60, 7, 146, 0x7c5c44); L.rect(x, 60, 2, 146, 0xb08860); } // the trellis, and its vine
    for (let i = 0; i < 1500; i++) { const x = h2(i, 1) * 560, y = h2(i, 2) ** 1.6 * (66 + Math.sin(x / 26) * 16), c = [0x7ca060, 0x5c8450, 0x446844, 0x9cb870][i % 4]; V.ellipse(x, y, 5, 3, c); } for (let i = 0; i < 16; i++) { const x = 14 + i * 35 + h2(i, 3) * 14, y = 48 + h2(i, 4) * 18; for (let j = 0; j < 9; j++) V.ellipse(x + (j % 3) * 4 - (j > 5 ? -2 : 0), y + Math.floor(j / 3) * 4, 2, 2, j % 2 ? 0x745088 : 0x9870a4); }
    return { L, V };
  }
  function table(f, s, A, t, v, n) {
    f.camera(s.track('tcam', n === 2 ? 26 : 0, 3)); D.shine(f, 90, 60, { r: 12, halo: 90 }); f.layer(A.table.L, 1, { x: -40 }); const P = f.at(1), c = {};
    c.jesus = { x: 214, y: 238, scale: 4, dir: n === 3 || n === 2 ? 1 : -1, pose: 'sit', z: 1, smile: n !== 2, look: 'ahead', hand: { 1: [8, -11], 2: [6, -8], 3: [9, -14], 7: [8, -19], 10: [6, -21] }[n] };
    const W = ['lot', 'milcah', 'nahor', 'zilpah', 'jabal']; for (let i = 0; i < 5; i++) c[`sin${i}`] = { person: W[i], x: [146, 96, 272, 52, 318][i], y: [240, 236, 240, 250, 250][i], scale: 3, dir: i === 2 || i === 4 ? -1 : 1, pose: 'sit', look: 'ahead', smile: n === 7 || n === 10, hand: n === 1 && i % 2 ? [7, -10] : n === 10 && i % 2 === 0 ? [6, -15] : [5, -7] };
    for (let i = 0; i < 3; i++) c[`phar${i}`] = { person: ['isaacman', 'jared', 'cainan'][i], turban: HAT, x: [368, 406, 440][i], y: [226, 232, 224][i], z: 2, scale: 3, dir: n === 2 && i === 1 ? 1 : -1, look: 'ahead', hand: n === 2 ? [[9, -16], [4, -18], [6, -13]][i] : null };
    D.drawCast(f, s, A.mem, c, { jesus: 214, sin0: 146, sin1: 96, sin2: 272, sin3: 52, sin4: 318, phar0: 420, phar1: 440, phar2: 460 }, { walk: () => ({ pace: 50, max: 2 }), wind: 0.3 });
    P.rect(116, 240, 188, 7, 0xb88458); P.rect(116, 240, 188, 2, 0xe8b880); P.rect(124, 247, 6, 15, 0x7c5440); P.rect(290, 247, 6, 15, 0x7c5440); for (const x of [140, 184, 244]) { P.ellipse(x, 237, 11, 5, 0xd8a060); P.ellipse(x - 2, 235, 7, 2, 0xf4cc8c); } P.rect(214, 229, 7, 11, 0xb86c4c); P.rect(270, 232, 5, 8, 0xc87c58);
    f.light(214, 190, 110, n === 7 || n === 10 ? 0.85 : 0.35, 1); f.layer(A.table.V, 1.1, { x: -40, y: -14 + Math.round(Math.sin(t * 0.6)) });
  }

  // ================================================================ the lost sheep (15:4-6)
  function paintRavine(k) {
    const L = k.layer(560, 270), N = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 92 + Math.abs(x - 270) * -0.1 + vnoise(x / 30, 0, 4810) * 18, cols: [0xc09ca0, 0xa07f90, 0x7c647c, 0x5c4c68], foot: 0xcca49c, grain: 22, strata: 9, light: -1, seed: 4811 });
    D.paintRange(N, { ridge: (x) => (x < 210 ? 150 + x * 0.1 : x < 262 ? 171 + (x - 210) * 1.35 : x < 330 ? 241 : 241 - (x - 330) * 0.5) + vnoise(x / 12, 0, 4812) * 6, cols: [0xe8c4a0, 0xc89c84, 0x987470, 0x6c5460], foot: 0xb08c80, grain: 14, strata: 8, light: -1, seed: 4813 });
    return { L, N };
  }
  const carried = (P, x, y) => { P = P.as('sheep'); P.ellipse(x, y, 25, 10, (px, py) => ((px * 3 + py * 5) % 11 < 2 ? 0xdcd0c4 : py < y ? 0xfff8ec : 0xc8bcb8)); P.ellipse(x + 26, y - 1, 7, 6, 0x5c4c50); P.rect(x + 28, y - 3, 2, 2, 0xf8f0e0); for (const d of [-13, -7, 9, 14]) P.line(x + d, y + 6, x + d * 0.6, y + 21, 0x6c585c, 2); };
  function ravine(f, s, A, t, v, n) {
    f.camera(s.track('rcam', n === 4 ? 24 : 0, 3)); D.shine(f, 380, 88, { r: 14, halo: 130 }); f.layer(A.ravine.L, 0.6, { x: -30 }); f.layer(A.ravine.N, 1, { x: -40 }); const P = f.at(1);
    for (let i = 0; i < 26; i++) { const x = 8 + (i * 47) % 150, y = 158 + (i * 11) % 27; D.creature(P, 'sheep', x, y, { dir: i % 3 ? 1 : -1, pose: i % 4 ? 'graze' : undefined }); }
    if (n === 4) { for (let i = 0; i < 26; i++) P.line(336 + h2(i, 5) * 60, 238, 330 + h2(i, 6) * 74, 208 + h2(i, 7) * 18, i % 2 ? 0x5c5450 : 0x847464, 1); D.creature(D.scaled(P, 366, 238, 3), 'sheep', 366, 238, { dir: -1 }); f.light(366, 218, 60, 0.35, 1); }
    const sx = n === 4 ? 288 : n === 5 ? 250 : 214, c = { shepherd: { person: 'jabal', x: sx, y: 256, scale: 4, dir: n === 5 ? -1 : n === 6 ? -1 : 1, hold: n === 4 ? 'staff' : null, smile: n > 4, look: 'ahead', hand: n === 4 ? null : [7, -19] } };
    if (n === 6) for (let i = 0; i < 4; i++) c[`friend${i}`] = { person: ['nahor', 'milcah', 'lot', 'zilpah'][i], x: [140, 104, 66, 32][i], y: [256, 250, 258, 252][i], scale: 3, dir: 1, smile: true, look: 'ahead', hand: i % 2 ? [6, -20] : [8, -16] };
    D.drawCast(f, s, A.mem, c, { shepherd: 230, friend0: 60, friend1: 40, friend2: 24, friend3: 20 }, { walk: () => ({ pace: 50, max: 2 }), wind: 0.4 });
    const up = s.track('carry', n >= 5 ? 1 : 0, 0.8); if (up > 0.02) carried(f.at(1, { reveal: up, shadow: false }), Math.round(s.track('shx', sx, 1)) - 2, 178); f.light(sx, 200, 120, 0.5, 1);
  }

  // ================================================================ the lost coin, from the floor (15:8-9)
  function paintRoom(k) {
    const L = k.layer(540, 270);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 540; x++) { if (y < 150) { if (x > 92 && x < 124 && y > 56 && y < 88) continue; L.put(x, y, y < 14 ? ((x % 46) < 13 ? 0x5c4038 : 0x342830) : mixc(0xb48c70, 0x84645c, clamp(vnoise(x / 24, y / 14, 4820) + (bayer(x, y) - 0.5) * 0.14, 0, 1))); } else { const p = (y - 150) / 120, row = Math.floor(Math.pow(p, 0.55) * 7), u = (x - 270) / (0.32 + p) + row * 31, j = Math.abs(Math.pow(p, 0.55) * 7 - row) < 0.07 + 0.03 / (p + 0.2) || ((u % 74) + 74) % 74 < 2.4; L.put(x, y, j ? 0x3c2c30 : mixc(0xbc9070, 0x7c5c50, clamp(h2(row, Math.floor(u / 74)) * 0.6 + (vnoise(x / 7, y / 3, 4821) - 0.5) * 0.3 + 0.1, 0, 1))); } }
    L.rect(330, 72, 128, 5, 0x7c5844); for (let i = 0; i < 5; i++) { L.ellipse(346 + i * 24, 62, 8, 10, (px) => (px < 344 + i * 24 ? 0xd08c64 : 0x8c5848)); L.rect(342 + i * 24, 49, 8, 4, 0xb87454); }
    L.rect(366, 112, 100, 48, 0x7c5440); L.rect(366, 112, 100, 4, 0xb08460); L.rect(366, 134, 100, 2, 0x4c3430); L.rect(372, 160, 8, 8, 0x4c3430); L.rect(452, 160, 8, 8, 0x4c3430);
    return L;
  }
  function room(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 1); f.layer(A.room, 1, { x: -30 }); const P = f.at(1), found = n === 9, cx = 352, cy = 244;
    const wx = found ? 296 : v < 2.6 ? 150 : 206, c = { woman: { person: 'naomi', x: wx, y: found ? 238 : 226, scale: 4, dir: 1, pose: found ? 'kneel' : 'stand', look: found ? 'ahead' : 'down', smile: found, hand: found ? [9, -16] : [7, -11] } };
    if (found) for (let i = 0; i < 3; i++) c[`n${i}`] = { person: ['milcah', 'zilpah', 'joanna'][i], x: [64, 104, 146][i], y: [226, 236, 228][i], scale: 3, dir: 1, smile: true, look: 'ahead', hand: i % 2 ? [6, -20] : [7, -14] };
    D.drawCast(f, s, A.mem, c, { woman: 150, n0: 20, n1: 30, n2: 40 }, { walk: () => ({ pace: 40, max: 2 }), wind: 0 });
    if (!found) { const b = Math.round(Math.sin(t * 3) * 6); P.line(wx + 28, 182, wx + 44 + b, 226, 0xb08458, 3); for (let i = -4; i <= 4; i++) P.line(wx + 44 + b, 224, wx + 44 + b + i * 2, 240, i % 2 ? 0xe0b870 : 0xb08848, 2); }
    P.rect(250, 142, 14, 5, 0xc88860); D.fire(P.as('lamp'), t, 257, 141, 3, 11, 1); P.rect(246, 147, 22, 4, 0x7c5844); P.rect(254, 151, 5, 26, 0x5c4038); P.rect(246, 176, 22, 4, 0x5c4038); f.light(257, 138, 220, 1.15, 1); f.light(cx, cy, 70, found ? 0.9 : 0.5, 1);
    if (found) { P.ellipse(wx + 38, 172, 5, 5, 0xf0f4f8); const g = 4 + Math.round(Math.sin(t * 2) * 2); for (let i = -g; i <= g; i++) { P.glow(wx + 38 + i, 172, 0xffffff, 1); P.glow(wx + 38, 172 + i, 0xffffff, 1); } } else { const C = P.as('coin'); C.ellipse(cx, cy, 13, 6, 0x8c94a0); C.ellipse(cx, cy - 2, 13, 6, 0xd8dce4); C.ellipse(cx, cy - 2, 9, 4, 0xb0b8c4); C.rect(cx - 2, cy - 5, 4, 5, 0xeef2f8); if (Math.sin(t * 1.4) > 0.3) for (let i = -4; i <= 4; i++) { P.glow(cx - 8 + i, cy - 5, 0xffffff, 1); P.glow(cx - 8, cy - 5 + i, 0xffffff, 1); } }
  }

  // ================================================================ the father's house and the long road (15:11-12, 20-24)
  const HZ = 118, VX = 372, roadX = (y) => VX - ((y - HZ) / 152) * 96;
  function paintFarm(k) {
    const L = k.layer(560, 270), H = k.layer(230, 270);
    D.paintRange(L, { ridge: (x) => 108 + vnoise(x / 40, 0, 4830) * 9, cols: [0xacc0c4, 0x94acb4, 0x8098a4, 0x708894], foot: 0xd0d4c0, grain: 30, light: -1, seed: 4831 });
    const F = [[0xecd07c, 0xc8a050], [0x94ac64, 0x6c8850], [0xc89c74, 0x9c7458], [0xf0dc94, 0xd0b060], [0x7c9c5c, 0x587848]];
    for (let y = HZ; y < 270; y++) for (let x = 0; x < 560; x++) { const p = (y - HZ + 1) / 152, u = (x - 40 - VX) / p + 96, a = Math.abs(u); if (a < 27) { L.put(x, y, a > 23 ? 0xb89c78 : a > 9 && a < 12 ? 0xdcc4a0 : h2(x, y) > 0.95 ? 0xc8b08c : 0xf4e4c4); continue; } const b = Math.floor((u + 6000) / 190) + 600, z = 1 / p, [c1, c2] = F[(b * 3 + Math.floor(Math.log2(z + 0.3) * 1.3 + 9)) % 5], furrow = ((((u % 19) + 19) % 19) / 19); L.put(x, y, a < 34 ? 0x84885c : mixc(c1, c2, clamp((p > 0.07 ? (furrow < 0.4 ? 0.8 : 0.15) : 0.4) + (h2(x, y) - 0.5) * 0.35, 0, 1))); }
    for (let i = 0; i < 9; i++) for (const d of [-1, 1]) { const p = 0.02 + (i / 9) ** 2 * 0.5, y = HZ + p * 152, x = 40 + VX - 96 * p + d * 46 * p, h = 6 + p * 62; if (d < 0 && p > 0.12) continue; L.poly([[x, y - h], [x + 1 + h * 0.13, y - 2], [x - h * 0.13, y - 2]], (px) => (px < x ? 0x5c8058 : 0x385444)); } // cypresses along it
    for (let y = 0; y < 232; y++) for (let x = 0; x < 168; x++) { if (y < 26 || (x > 84 && x < 134 && y > 118)) continue; H.put(x, y, y < 30 ? 0xfcf0d8 : x > 160 ? 0xa88c78 : brick(x, y, 28, 13, 0xf0dcbc, 0xd0b08c, 0xb89878)); } H.rect(84, 118, 50, 114, 0x5c4440); H.rect(80, 112, 58, 7, 0x8c6448); H.rect(80, 112, 58, 2, 0xc89868); H.rect(30, 78, 22, 26, 0x5c4840); H.rect(28, 104, 26, 4, 0xf4e4c8);
    H.rect(0, 230, 190, 8, 0xe8d0a8); H.rect(0, 238, 200, 32, 0xc8ac88); for (let i = 0; i < 260; i++) H.ellipse(130 + h2(i, 8) * 62, 26 + h2(i, 9) * 56 * (1 - h2(i, 8) * 0.5), 4, 3, [0x88a868, 0x648850, 0x4c6c48][i % 3]);
    return { L, H };
  }
  function farm(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, n >= 20 ? 410 : 270, n >= 20 ? 78 : 40, { r: 13, halo: 130 }); f.layer(A.farm.L, 1, { x: -40 }); f.layer(A.farm.H, 1, { x: -20 }); const P = f.at(1), c = {}, met = n > 20 || (n === 20 && v > 1.8), robed = n >= 23;
    const seen = s.track('speck', n === 20 && !met ? 1 : 0, 0.7); if (seen > 0.02) { const y = 146, Q = f.at(1, { reveal: seen }); D.person(Q, Math.round(roadX(y)), y, { who: 'ragson', dir: -1, pose: 'walk', frame: t * 3 }); f.light(roadX(y), 134, 40, 0.6, 1); }
    c.father = { person: 'oldfather', x: n === 20 ? (met ? 262 : 178) : n < 20 ? 196 : 250, y: 252, scale: 4, dir: n === 22 ? -1 : 1, look: 'ahead', smile: n >= 20, hand: n === 11 ? [6, -14] : n === 12 ? [10, -13] : n === 20 ? (met ? [8, -16] : [6, -22]) : n === 21 ? [9, -13] : n === 22 ? [9, -19] : n === 23 ? [9, -15] : [8, -20] };
    if (n < 20) { c.young = { person: 'son2', x: n === 11 ? 262 : 252, y: 256, scale: 4, dir: -1, look: 'ahead', hand: n === 12 ? [8, -11] : null }; c.elder = { person: 'elderson', x: 330, y: 250, scale: 4, dir: -1, hold: 'staff', look: n === 12 ? 'down' : 'ahead' }; }
    else { if (met) c[robed ? 'robed' : 'ragged'] = { person: robed ? 'robedson' : 'ragson', x: n === 20 ? 288 : 300, y: 256, scale: 4, dir: -1, pose: n === 21 ? 'kneel' : 'stand', look: n === 21 ? 'down' : 'ahead', smile: n >= 22, hand: n === 20 ? [6, -14] : n === 21 ? [6, -10] : n === 22 ? [7, -13] : null, fade: 0.7 };
      if (n >= 22) for (let i = 0; i < 3; i++) c[`serv${i}`] = { person: ['lot', 'zilpah', 'nahor'][i], x: [350, 60, 400][i] + (i === 1 ? 110 : 0), y: [252, 250, 248][i], scale: 3, dir: i === 1 ? 1 : -1, smile: true, look: 'ahead', hand: n === 22 ? [8, -15] : n === 24 ? [6, -20] : [6, -12] }; }
    D.drawCast(f, s, A.mem, c, { father: 178, ragged: 330, robed: 300, serv0: 420, serv1: 120, serv2: 450, young: 262, elder: 330 }, { walk: () => ({ pace: n === 20 ? 90 : 50, max: 1.8 }), wind: 0.4 });
    if (n === 12) { for (let i = 0; i < 2; i++) { P.ellipse(224 + i * 9, 206 - i, 7, 7, 0xb88450); P.rect(222 + i * 9, 197 - i, 4, 3, 0xe8c080); } f.light(228, 204, 40, 0.6, 1); }
    const robe = s.track('robe', n === 22 ? 1 : 0, 0.8); if (robe > 0.02) { const Q = f.at(1, { reveal: robe, shadow: false }); Q.poly([[318, 196], [340, 194], [344, 238], [314, 238]], (px) => (px % 6 < 2 ? 0xe8b84c : 0xb84450)); Q.rect(316, 234, 28, 3, 0xf4d070); }
    if (n === 23) D.creature(D.scaled(P, 432, 262, 5), 'calf', 432, 262, { dir: -1 }); if (n === 24) { f.light(90, 170, 90, 0.9, 1); f.light(280, 200, 150, 0.5, 1); }
  }

  // ================================================================ the far country, twice (15:13-14)
  function paintFar(k) {
    const L = k.layer(540, 270), C = k.layer(540, 160);
    D.paintRange(L, { ridge: (x) => 138 + vnoise(x / 30, 0, 4840) * 12, cols: [0xc0b098, 0xa89884, 0x908070, 0x7c6c64], foot: 0xd4c4a4, grain: 24, light: -1, seed: 4841 });
    D.paintLand(L, { top: 0, line: 162, seed: 4842, cols: [0xdcc89c, 0xccb488, 0xb89c78, 0xa08668, 0x88705c], marks: [['crack', 9, [0xecdcb4, 0x9c8464, 0x705c4c]]] });
    for (let y = 26; y < 226; y++) for (let x = 0; x < 540; x++) { const u = ((x - 30) % 120 + 120) % 120, in1 = u > 20 && (y > 112 || ((u - 70) / 50) ** 2 + ((y - 112) / 58) ** 2 < 1); if (in1) continue; L.put(x, y, u <= 20 && y > 112 ? (y < 122 || y > 216 ? 0xf0e0cc : mixc(0xf4e4d0, 0x9c8488, clamp(u / 20 + (bayer(x, y) - 0.5) * 0.2, 0, 1))) : y < 30 ? 0xfcf0dc : brick(x, y, 32, 14, 0xe4ccb4, 0xc4a494, 0xa88c80)); }
    for (let y = 222; y < 270; y++) for (let x = 0; x < 540; x++) { const p = (y - 218) / 52, u = Math.floor(((x - 270) / (0.6 + p)) / 26 + 100), r = Math.floor(Math.sqrt(p) * 5); L.put(x, y, (u + r) % 2 ? 0xd8c0ac : 0x9c7878); }
    for (let i = 0; i < 5; i++) { const x0 = i * 120 - 30; for (let x = 0; x < 120; x++) { const h = 40 + Math.sin((x / 120) * Math.PI) * 34; for (let y = 0; y < h; y++) C.put(x0 + x + 20, y, y > h - 4 ? 0xf0c860 : Math.sin(x * 0.42 + y * 0.03) > 0.2 ? 0xa44c94 : 0x6c2c70); } }
    return { L, C };
  }
  function far(f, s, A, t, v, n) {
    const feast = s.track('feast', n === 13 ? 1 : 0, 2), P = f.at(1), c = {}; f.camera(0); if (n === 14) D.shine(f, 250, 100, { r: 12, halo: 190 }); else D.overcast(f); D.drawStars(f, t, A.stars, feast); f.layer(A.far.L, 1, { x: -30 });
    c.waster = { person: n === 13 ? 'son2' : 'ragson', x: 240, y: 252, scale: 4, dir: 1, pose: 'sit', look: n === 13 ? 'ahead' : 'down', smile: n === 13, hand: n === 13 ? [8, -18] : [3, -8] };
    if (n === 13) for (let i = 0; i < 6; i++) c[`guest${i}`] = { person: ['zillah', 'jabal', 'tamar', 'nahor', 'adah', 'cainan'][i], x: [176, 130, 310, 356, 78, 408][i], y: [248, 256, 250, 256, 246, 250][i], scale: 3, dir: i === 2 || i === 3 || i === 5 ? -1 : 1, pose: i > 3 ? 'stand' : 'sit', smile: true, look: 'ahead', hand: i % 2 ? [7, -17] : [6, -13], fade: 1 };
    D.drawCast(f, s, A.mem, c, { waster: 240, guest0: 176, guest1: 130, guest2: 310, guest3: 356, guest4: 78, guest5: 408 }, { wind: 0.3 });
    if (feast > 0.02) { const Q = f.at(1, { reveal: feast }); f.layer(A.far.C, 1, { x: -30, y: 24, reveal: feast }); Q.rect(262, 236, 46, 5, 0xc89060); Q.rect(266, 241, 4, 14, 0x7c5040); Q.rect(300, 241, 4, 14, 0x7c5040); Q.ellipse(284, 232, 13, 5, 0xe8c058); Q.ellipse(280, 227, 4, 4, 0x8c3c60); Q.ellipse(288, 227, 4, 4, 0xc85c4c); for (const x of [100, 220, 340]) { D.fire(Q.as('lamp'), t, x, 128, 3, 8, feast); Q.rect(x - 5, 128, 11, 3, 0xe0b050); f.light(x, 140, 110, 0.75 * feast, 1); } f.light(240, 216, 170, 0.55 * feast, 1); for (let i = 0; i < 12; i++) Q.ellipse(200 + i * 15, 258 + (i % 3) * 3, 2, 1, 0xfce088); }
  }

  // ================================================================ among the pigs (15:15-19)
  function paintPen(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 128 + Math.sin(x / 90) * 8 + vnoise(x / 26, 0, 4850) * 8, cols: [0xa8a08c, 0x908878, 0x787068, 0x64605c], foot: 0xb4a890, grain: 26, light: -1, seed: 4851 });
    D.paintLand(L, { top: 0, line: (x) => 158 + Math.sin(x / 70) * 5, seed: 4852, cols: [0xa08868, 0x8c7458, 0x78614c, 0x645042, 0x54443c], marks: [['clod', 8, [0xb89c78, 0x705a48, 0x4c3c38]]] });
    for (let i = 0; i < 7; i++) { const x = 40 + h2(i, 11) * 480, y = 196 + h2(i, 12) * 62; L.ellipse(x, y, 34 + y * 0.08, 5, 0x4c4448); L.ellipse(x - 4, y - 1, 24, 2, 0x8c8c90); } for (let i = 0; i < 29; i++) { const x = i * 20; L.rect(x, 160 + (i % 3), 5, 32, 0x5c4840); L.rect(x, 160 + (i % 3), 1, 32, 0x9c8068); } L.line(0, 170, 560, 173, 0x7c6450, 3); L.line(0, 183, 560, 181, 0x6c5648, 3);
    return L;
  }
  const pig = (P, x, y, k, d, bob) => { P = P.as('pig'); const e = (dx, dy, rx, ry, c) => P.ellipse(x + d * dx * k, y + dy * k, rx * k, ry * k, c); for (const l of [-5, -3, 3, 5]) P.rect(Math.round(x + d * l * k), y - 4 * k, k + 1, 4 * k, 0x8c5c54); e(0, -7, 8, 5, (px, py) => ((px * 7 + py * 3) % 23 < 2 ? 0x9c6c60 : py < y - 8 * k ? 0xf0b8a4 : py < y - 4.5 * k ? 0xd49484 : 0xa46c64)); e(8, -6 + bob, 4, 3.4, 0xe0a494); e(11.5, -5 + bob, 1.6, 1.8, 0xc47c74); P.poly([[x + d * 6 * k, y + (-8 + bob) * k], [x + d * 9 * k, y + (-8 + bob) * k], [x + d * 8.5 * k, y + (-12 + bob) * k]], 0xb87870); P.rect(Math.round(x + d * 9 * k), Math.round(y + (-7 + bob) * k), 2, 2, 0x3c2828); P.line(x - d * 8 * k, y - 8 * k, x - d * 10 * k, y - 10 * k, 0xc88878, 2); };
  function pen(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f); f.layer(A.pen, 1, { x: -40 }); D.place(f, A.carob, 356, 206); const P = f.at(1), rise = n >= 18;
    for (let i = 0; i < 6; i++) pig(P, [60, 118, 300, 352, 420, 200][i], [214, 238, 226, 252, 232, 206][i], [2, 3, 2, 3, 3, 2][i], [1, 1, -1, -1, -1, 1][i], Math.max(0, Math.sin(t * 1.3 + i * 1.9)) * 3);
    for (let i = 0; i < 16; i++) { const x = 150 + h2(i, 14) * 240, y = 246 + h2(i, 15) * 18; P.line(x, y, x + 7, y + 2, 0x4c2c24, 2); } // carob pods
    const c = { swineherd: { person: 'ragson', x: n === 19 ? 250 : 236, y: 254, scale: 4, dir: n >= 17 ? -1 : 1, pose: rise ? 'stand' : n === 15 ? 'stand' : 'sit', hold: n === 15 ? 'staff' : null, look: n === 16 ? 'down' : n === 18 ? 'up' : 'ahead', hand: n === 16 ? [5, -14] : n === 17 ? [4, -17] : n === 18 ? [4, -14] : n === 19 ? [8, -13] : null } };
    if (n === 15) c.citizen = { person: 'philistine', turban: HAT, x: 150, y: 250, scale: 4, dir: 1, hand: [10, -14] }; D.drawCast(f, s, A.mem, c, { swineherd: 200, citizen: 150 }, { walk: () => ({ pace: 40, max: 2 }), wind: 0.4 });
    if (n === 16) P.line(256, 196, 264, 200, 0x4c2c24, 3); f.light(240, 200, 110, 0.45 + s.track('hope', n >= 17 ? 0.35 : 0, 2), 1);
    const home = s.track('home', n === 17 || n === 18 ? 1 : 0, 1.8); if (home > 0.02) { const V = f.at(1, { reveal: home, shadow: false }); V.ellipse(92, 154, 82, 42, (px, py) => (((px - 92) / 82) ** 2 + ((py - 154) / 42) ** 2 > 0.55 + bayer(px, py) * 0.45 ? null : 0xf8dc9c)); if (n === 17) for (let i = 0; i < 3; i++) { const x = 52 + i * 36; D.person(D.scaled(V, x, 186, 2), x, 186, { who: ['lot', 'nahor', 'jabal'][i], figure: 'vision', dir: i === 2 ? -1 : 1, hand: [6, -13] }); V.ellipse(x + (i === 2 ? -13 : 13), 159, 6, 4, 0xb87440); } else D.person(D.scaled(V, 92, 190, 3), 92, 190, { who: 'oldfather', figure: 'vision', dir: 1, hand: [7, -14] }); f.light(92, 154, 90, 0.8 * home, 1); }
  }

  // ================================================================ outside the lit door (15:25-32)
  function paintDoor(k) {
    const L = k.layer(540, 270);
    D.paintLand(L, { top: 0, line: (x) => 172 + (x < 280 ? Math.sin(x / 50) * 4 : 0), seed: 4860, cols: [0x94906c, 0x807c60, 0x6c6854, 0x58564c, 0x484844], marks: [['grass', 7, [0xb0ac7c, 0x747458, 0x484a44]], ['clod', 3, [0xa09478, 0x686050, 0x443f40]]] });
    for (let y = 44; y < 214; y++) for (let x = 268; x < 540; x++) { const arch = x > 326 && x < 446 && (y > 124 || ((x - 386) / 60) ** 2 + ((y - 124) / 42) ** 2 < 1); if (arch) { L.put(x, y, y > 206 ? 0xd8a468 : mixc(0xffdc8c, 0xe09c54, clamp((Math.abs(x - 386) / 60) * 0.5 + (vnoise(x / 14, y / 10, 4861) - 0.5) * 0.3 + (y < 130 ? 0.3 : 0), 0, 1))); continue; } L.put(x, y, y < 48 ? 0xe8d4c4 : brick(x, y, 30, 13, 0xc8ac98, 0xa48880, 0x84706c)); } L.rect(478, 92, 26, 28, 0xffd484);
    return L;
  }
  function door(f, s, A, t, v, n) {
    f.camera(0); D.moon(f, 70, 84, 0.3, 9); D.drawStars(f, t, A.stars, 0.9); f.layer(A.door, 1, { x: -30 }); const P = f.at(1); f.light(356, 170, 150, 0.7, 1); f.light(330, 236, 120, 0.6, 1);
    for (let i = 0; i < 6; i++) { const x = 312 + i * 18, b = Math.round(Math.abs(Math.sin(t * 3 + i * 1.1)) * 3); D.person(D.scaled(P, x, 210 - b, 2), x, 210 - b, { who: ['robedson', 'zilpah', 'nahor', 'milcah', 'lot', 'joanna'][i], figure: 'crowd', dir: i % 2 ? -1 : 1, hand: Math.sin(t * 3 + i) > 0 ? [6, -20] : [7, -16] }); }
    const ex = { 25: 90, 26: 130, 27: 130, 28: 104 }[n] || 132, c = { elder: { person: 'elderson', x: ex, y: 252, scale: 4, dir: n === 28 || n === 29 ? -1 : 1, hold: n === 25 ? 'staff' : null, look: n === 28 || n === 31 ? 'down' : 'ahead', hand: { 26: [8, -14], 29: [8, -10], 30: [11, -15] }[n] || null } };
    if (n === 26 || n === 27) c.lad = { person: 'son', x: 188, y: 250, scale: 3, dir: n === 27 ? -1 : 1, smile: true, look: 'ahead', hand: n === 27 ? [-8, -17] : null }; if (n >= 28) c.father = { person: 'oldfather', x: n === 28 ? 172 : n >= 31 ? 180 : 196, y: 254, scale: 4, dir: -1, look: 'ahead', hand: { 28: [9, -14], 29: [4, -10], 30: [3, -13], 31: [10, -17], 32: [-9, -17] }[n] };
    D.drawCast(f, s, A.mem, c, { elder: 60, lad: 260, father: 300 }, { walk: () => ({ pace: 50, max: 2.2 }), wind: 0.4 }); f.light(160, 210, 120, 0.65, 1);
  }

  const wear = (who, cloth) => ({ ...D.PEOPLE[who], cloth });
  D.PEOPLE.oldfather = { ...wear('lot', [0xf4e8cc, 0xd0b890, 0x947c64]), beard: true, hair: [0xe8e4dc, 0xb4b0b0] }; D.PEOPLE.ragson = wear('son2', [0xa89880, 0x7c6c5c, 0x584c48]); D.PEOPLE.robedson = wear('son2', [0xd85c5c, 0xb03c4c, 0xe8b84c]); D.PEOPLE.elderson = { ...wear('japheth', [0x80a474, 0x5c7c5c, 0x405848]), beard: true };
  D.scene({
    id: 'prodigal',
    textArea: 'top',
    verses: {
      '15:1': 'Under a vine, tax collectors and sinners sit close round a table to hear Jesus.',
      '15:2': 'The Pharisees and scribes stand off by the gate and mutter: this man eats with sinners.',
      '15:3': 'Jesus turns to them, and tells them a story.',
      '15:4': 'A shepherd leaves ninety-nine sheep on the hill and climbs down after the one caught in the thorns.',
      '15:5': 'He lifts it on to his shoulders, glad.',
      '15:6': 'His friends and neighbours come to meet him: be happy with me, I have found my lost sheep.',
      '15:7': 'There is joy like that in heaven, Jesus says, over one sinner who turns back.',
      '15:8': 'A woman has lost one of her ten silver coins. She lights a lamp and sweeps the whole floor.',
      '15:9': 'She holds it up, and calls her friends in to be glad with her.',
      '15:10': 'So the angels of God are glad, he says, over one sinner who turns back.',
      '15:11': 'A man had two sons.',
      '15:12': 'Give me my share now, says the younger, and his father puts it into his hands.',
      '15:13': 'He takes everything to a far country, and wastes it on feasting.',
      '15:14': 'When it is all gone the land dries up in famine, and he sits in the same place with nothing.',
      '15:15': 'He hires himself to a man there, who sends him out to feed pigs.',
      '15:16': 'He is so hungry that he looks at the pods the pigs are eating, and nobody gives him anything.',
      '15:17': 'He comes to himself: my father’s servants have bread to spare, and I am starving here.',
      '15:18': 'He gets to his feet. I will go to my father, and tell him I have sinned.',
      '15:19': 'I am not fit to be called your son, he will say; make me one of your servants.',
      '15:20': 'Far down the road his father sees him, and runs, and throws his arms round him.',
      '15:21': 'Father, I have sinned, he says on his knees; I am not fit to be called your son.',
      '15:22': 'But his father calls to the servants: bring the best robe, a ring, and shoes for his feet.',
      '15:23': 'He stands in the robe, and they bring the fatted calf for a feast.',
      '15:24': 'My son was dead and is alive again; he was lost and is found.',
      '15:25': 'The elder son comes in from the field at dusk, and hears music and dancing.',
      '15:26': 'He calls a servant over, and asks what it means.',
      '15:27': 'Your brother has come, says the boy, pointing to the door, and your father has him back safe.',
      '15:28': 'He turns away angry and will not go in, so his father comes out to him.',
      '15:29': 'All these years I have worked for you, he says, and you never gave me even a kid.',
      '15:30': 'He flings out a hand: but this son of yours wastes everything, and you kill the calf for him.',
      '15:31': 'Son, his father says, reaching out to him, you are always with me, and all I have is yours.',
      '15:32': 'He points back to the light: we had to be glad. Your brother was lost, and is found.',
    },
    setup(k) { return { mem: {}, table: paintTable(k), ravine: paintRavine(k), room: paintRoom(k), farm: paintFarm(k), far: paintFar(k), pen: paintPen(k), door: paintDoor(k), stars: D.makeStars(210, 520, 150), carob: D.paintPlant(k, 'oak', 4870, 1.5, [0x8c9c70, 0x68805c, 0x4c644c, 0x3c5040]) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { table: 130, ravine: 130, room: 90, farm: HZ, far: 150, pen: 140, door: 172 }[where], 1.6);
      f.haze = 0.08; f.wash = 0.4;
      ({ table, ravine, room, farm, far, pen, door })[where](f, s, A, t, v, n);
      A.where = where; A.n = n;
    },
    post(f, s, A) { if (A.where === 'far' && A.n === 14) D.haze(f, s.now, 150, 200, 0xf4e4bc, 0.5, 2); },
  });
})(globalThis.Diorama);
