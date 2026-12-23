// John 4. Silver olives before sunrise. Two mountains with one white road between them, and barley up to the feet of both. Then from
// the bottom of Jacob's well, looking up a black shaft at a small round sky. A town gate, dark, with the bright field beyond it.
// A red wall at Cana with six waterpots. A road down to the lake by night. Its own: the well from below, and people coming white through the corn.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const placeOf = (n) => (n <= 4 ? 'olives' : n >= 11 && n <= 14 ? 'shaft' : n === 28 || n === 29 || n === 39 ? 'gate' : n <= 42 ? 'valley' : n <= 50 ? 'wall' : 'night');

  D.PEOPLE.sycharWoman = { ...D.PEOPLE.rachel, cloth: [0xf4a868, 0xd06848, 0x883c40] };
  D.PEOPLE.sycharNoble = { ...D.PEOPLE.haran, cloth: [0xe8b8e0, 0x9c5ca0, 0x5c3468] };
  D.PEOPLE.sycharMan = { ...D.PEOPLE.lot, cloth: [0xffffff, 0xf0e8dc, 0xb8b0b8] };
  D.PEOPLE.sycharWife = { ...D.PEOPLE.ruth, cloth: [0xffffff, 0xece8e4, 0xb0b0bc] };
  D.PEOPLE.sycharElder = { ...D.PEOPLE.noah, cloth: [0xfcf4e4, 0xdcd0c4, 0xa09ca8] };

  const SKIES = {
    early: { cols: [0x4c6c94, 0x8498b0, 0xbcc4bc, 0xe8e4c0, 0xfcf4cc], amb: [0.82, 0.88, 0.94] },
    noon: { cols: [0x2c78b8, 0x5ca4d0, 0x98ccdc, 0xd0e8dc, 0xf8f4dc], amb: [0.98, 0.95, 0.9] },
    under: { cols: [0x3c94c8, 0x5cacd4, 0x8cc8e0, 0xb4dce8, 0xdcf0f0], amb: [0.34, 0.44, 0.6] },
    gate: { cols: [0x74bcd8, 0xa4d4dc, 0xd0e8dc, 0xf0f4d8, 0xfffae0], amb: [0.62, 0.56, 0.66] },
    gold: { cols: [0x6c84b4, 0xb4a8b4, 0xf0c49c, 0xffdc8c, 0xfff0a8], amb: [1.02, 0.88, 0.72] },
    dusk: { cols: [0x283468, 0x5c5488, 0xa8708c, 0xe89c80, 0xffcc90], amb: [0.74, 0.66, 0.78] },
    red: { cols: [0x3c8cb4, 0x68b0c4, 0xa0d0cc, 0xd4e8cc, 0xf4f4d4], amb: [1, 0.96, 0.92] },
    star: { cols: [0x080c28, 0x101a44, 0x1c2f64, 0x34508c, 0x6484a8], amb: [0.44, 0.5, 0.78] },
    morn: { cols: [0x3c5c9c, 0x8890b8, 0xe0b4ac, 0xffd49c, 0xfff0bc], amb: [0.92, 0.84, 0.84] },
  };
  const skyOf = (n) => (n <= 4 ? 'early' : n >= 11 && n <= 14 ? 'under' : n === 28 || n === 29 || n === 39 ? 'gate' : n <= 35 ? 'noon' : n <= 38 ? 'gold' : n <= 42 ? 'dusk' : n <= 50 ? 'red' : n <= 52 ? 'star' : 'morn');

  // ---------------------------------------------------------------- the olives
  function paintOlives(k) {
    const far = k.layer(600, 200), land = k.layer(600, 110), near = k.layer(600, 270), OL = [0xf0f4dc, 0xc0d0b8, 0x90a898, 0x688480, 0x48646c];
    D.paintGrove(far, { trunks: 17, girth: 12, base: (x) => 178 + Math.sin(x / 30) * 3, bark: [0xb4b4a8, 0x8c9494, 0x6c7c84], leaf: [0xdce8d4, 0xb4c8b8, 0x90aca4, 0x749490], canopy: 100, gap: [250, 360], seed: 401 });
    D.paintLand(land, { top: 160, line: (x) => 180 + Math.sin(x / 50) * 4, bottom: 272, seed: 402, cols: (x, y) => (vnoise((x + y * 2) / 30, y / 6, 403) > 0.56 ? [0xfcf0c0, 0xdcd8a0, 0xb0b884, 0x84946c] : [0xa8c0a0, 0x7c9c88, 0x587c74, 0x3c5c60]), marks: [['grass', 12, [0xf4f4cc, 0xa0b890, 0x50746c]], ['stone', 2, [0xfcf8e8, 0xc0bcb0, 0x78808c]]], over: (x, y, p) => D.trail(x, y, 232 + Math.sin(x / 60) * 6, 5 + p * 5, [0xf8ecd0, 0xccc0b0], 404) });
    // three old trees, their trunks split and twisted
    const BK = [0xe8e0cc, 0xb4b0a8, 0x808890, 0x586874, 0x384c5c, 0x243444];
    for (const [cx, foot, w, seed] of [[62, 236, 30, 1], [548, 240, 36, 3]]) {
      for (let y = 40; y < foot; y++) { const u = (foot - y) / (foot - 40), hw = w * (0.6 + 0.55 * (1 - u) ** 3 + 0.42 * u ** 3), mid = cx + Math.sin(u * 4 + seed) * w * 0.4; for (let d = -hw; d <= hw; d++) { const tw = vnoise((d + Math.sin(y / 13 + seed) * 7) / 4, y / 28, 405 + seed), hole = Math.abs(d - Math.sin(y / 20 + seed) * 4) < 5 * clamp(1 - Math.abs(u - 0.3) * 4, 0, 1); near.put(mid + d, y, hole ? 0x243444 : pick(BK, 2.4 + d / hw * 1.4 + (tw - 0.5) * 3, Math.round(mid + d), y)); } }
      D.footGrass(near, (x) => (Math.abs(x - cx) < w * 1.7 ? foot : -99), [0xb8c8a4, 0x7c9c88, 0x4c7070], 407 + seed);
    }
    for (let x = 0; x < 600; x++) for (let y = 0; y < 38 + vnoise(x / 9, 1, 412) * 34; y++) near.put(x, y, pick([OL[3], OL[4], 0x3c5660], (vnoise(x / 5, y / 4, 413) - 0.3) * 4 - y / 60 + 1, x, y));
    for (let i = 0; i < 4600; i++) { const x = h2(i, 408) * 600, edge = 74 + Math.sin(x / 37) * 14 + Math.sin(x / 13) * 5, y = h2(i, 409) ** 0.8 * edge, a = h2(i, 410) * 3.1, low = y / edge, c = OL[clamp(Math.floor(4.4 - low * 2.6 + (h2(i, 411) - 0.5) * 2.4), 0, 4)]; for (let j = -4; j <= 4; j++) { near.put(x + Math.cos(a) * j, y + Math.sin(a) * j * 0.8, c); if (Math.abs(j) < 3) near.put(x + Math.cos(a) * j, y + Math.sin(a) * j * 0.8 + 1, c); } }
    return { far, land, near };
  }
  function olives(f, s, A, t, v, n) {
    const O = A.olives, cast = {}, two = { scale: 2 };
    f.camera(s.track('olCam', n <= 2 ? 0 : 50, 5));
    D.shine(f, 262 - f.camX * 0.1, 146, { r: 12, halo: 200 });
    f.layer(O.far, 0.5, { x: -30, y: 6 }); f.layer(O.land, 1, { x: -40, y: 160 }); 
    const X = [150, 186, 236, 320][n - 1];
    if (n === 1) { cast.ojesus = { ...two, person: 'jesus', x: 206, y: 238, dir: 1, look: v > 2 ? 'down' : 'ahead' }; cast.otell = { ...two, person: 'philip', x: v < 0.3 ? 330 : 262, y: 242, dir: -1, hand: v > 2 ? [8, -16] : null }; }
    else if (n === 2) { cast.ojesus = { ...two, person: 'jesus', x: 170, y: 234, dir: 1 }; [['peter', 262], ['john', 300], ['andrew', 338]].forEach(([w, x], i) => { cast[`od${i}`] = { ...two, person: w, x, y: 240 + (i % 2) * 5, dir: i === 2 ? -1 : 1, held: i < 2 ? (Q, a, b) => { Q.rect(a - 3, b - 4, 7, 7, 0xb87050); Q.rect(a - 3, b - 4, 7, 2, 0xb4e4ec); } : undefined, look: 'down', hand: i < 2 && v > 1 + i ? [8, -15] : [6, -12] }; }); }
    else { const x = n === 3 ? (v < 0.3 ? 170 : 300) : 390; cast.ojesus = { ...two, person: 'jesus', x, y: 236, dir: 1 }; ['peter', 'john', 'andrew'].forEach((w, i) => { cast[`od${i}`] = { ...two, person: w, x: x - 44 - i * 34, y: 240 + (i % 2) * 5, dir: 1, hold: i === 0 ? 'staff' : undefined }; }); }
    D.drawCast(f, s, A.mem, cast, { ojesus: 170, otell: 330, od0: 262, od1: 300, od2: 338 }, { fade: 0.8, walk: () => ({ pace: 36, max: 4.4 }) });
    f.layer(O.near, 1.15, { x: -60 + Math.round(Math.sin(t * 0.6)) });
  }

  // ---------------------------------------------------------------- between the mountains
  const RISE = (x) => 212 - 6 * Math.exp(-(((x - 210) / 120) ** 2)) + Math.sin(x / 31) * 1.5;
  function paintValley(k) {
    const mts = k.layer(600, 150), far = k.layer(600, 90), field = k.layer(560, 80), land = k.layer(560, 80), well = k.layer(92, 52), town = k.layer(200, 50);
    D.paintRange(far, { ridge: D.ridge(421, 40, 14, 90, 0.4), cols: [0xc8dce4, 0xa4c4d4, 0x88acc4, 0x7498b4], grain: 24, seed: 421, foot: 0xe8f0e0 });
    D.paintRange(mts, { ridge: (x) => 140 - 108 * Math.exp(-(Math.abs((x - 96) / 118) ** 2.1)) - 114 * Math.exp(-(Math.abs((x - 500) / 128) ** 2.2)) + (vnoise(x / 13, 1, 422) - 0.5) * 7, cols: [0xf8f0d4, 0xc8ccb4, 0x94a8a4, 0x6c8494], strata: 11, grain: 26, seed: 422, foot: 0xf0e8b8, light: -1 });
    for (let y = 46; y < 142; y += 7) for (let i = 0; i < 70; i++) {
      const x = i * 8.6 + h2(i, y) * 7, yy = y + Math.round(Math.sin(x / 23) * 3), r = 1.6 + (y - 40) / 60 + h2(i, y + 1);
      if (h2(i, y + 2) > 0.3 + (y - 40) / 150 || !mts.mask[(yy - 5) * 600 + Math.round(x)]) continue;
      mts.ellipse(x + 2, yy + 1.4, r + 1.6, 1.2, 0x5c7884); mts.ellipse(x, yy - r * 0.5, r + 0.8, r, (px, py) => pick([0xb8cc7c, 0x7ca064, 0x4c7858, 0x34585a], 0.6 + (px - x) / r * 0.6 + (py - yy + r) / r * 0.8, px, py));
    }
    // the old place of worship, broken, on the top of the mountain
    for (const [dx, h] of [[-15, 9], [-9, 13], [-3, 6], [3, 12], [9, 13], [15, 5]]) for (let y = 0; y < h; y++) for (let d = 0; d < 3; d++) mts.put(96 + dx + d, 33 - y, [0xffffff, 0xe0d8c8, 0x9c9ca8][d]);
    for (let x = 76; x < 118; x++) for (let y = 33; y < 37; y++) mts.put(x, y, y < 35 ? 0xf4ecdc : 0xa8a4ac);
    D.paintVillage(town, { x0: 34, x1: 166, base: (x) => 46 - 8 * Math.sin((x - 34) / 132 * Math.PI), cols: [0xffffff, 0xf0e4cc, 0xc4b4a8, 0x8c8498], rows: 4, seed: 425, lit: 0 });
    // barley, whitened, up to the feet of the mountains, with one road through it
    const BA = [0xfffae0, 0xf8e8ac, 0xe4c878, 0xc09c58, 0x8c7048];
    for (let y = 0; y < 80; y++) for (let x = 0; x < 560; x++) { const p = y / 80, wx = x - 40; if (y < 7 + Math.sin(wx / 47) * 3 + Math.sin(wx / 19) * 1.5 - Math.abs(wx - 245) / 60) continue; const roll = Math.sin(wx / 60 + p * 4) * 0.5, row = vnoise(x / (3 + p * 9), y / (1.2 + p * 2), 426); field.put(x, y, pick(BA, 0.7 + p * 1 + roll + (row - 0.5) * 3, x, y)); const mid = 245 - 60 * p * p + Math.sin(p * 7) * 9, w = 1.4 + p * 7; if (Math.abs(wx - mid) < w) field.put(x, y, pick([0xfffaf0, 0xf0dcc0, 0xd0b49c], 0.4 + (wx - mid + w) / w * 0.7, x, y)); }
    const rows = [0, 1, 2, 3].map((i) => { const L = k.layer(560, 24 + i * 3); D.paintBarley(L, 300 - i * 30, 8 + i * 1.5, 0.5 + i * 0.06, BA.slice(0, 4), 427 + i); return L; });
    const gold = k.layer(560, 60); D.paintBarley(gold, 90, 40, 1.4, [0xfff4c4, 0xf0d484, 0xc89c54, 0x8c6c44], 433);
    D.paintLand(land, { top: 200, line: (x) => RISE(x - 40), bottom: 272, seed: 434, swell: 1.2, cols: (x, y) => (vnoise(x / 40, y / 9, 435) > 0.5 ? [0xfcecc4, 0xe4c89c, 0xbc9c80, 0x8c7470] : [0xe8e49c, 0xbcc478, 0x8ca064, 0x607c58]), marks: [['grass', 7, [0xf8f4b8, 0xb4bc70, 0x688458]], ['stone', 5, [0xffffff, 0xd8ccbc, 0x948c94]]] });
    const ST = [0xffffff, 0xf0e4d4, 0xccbcb4, 0x9c90a0, 0x6c6888];
    for (let y = 0; y < 52; y++) for (let x = 0; x < 92; x++) { const u = (x - 46) / 44; if (y < 16) { const d = Math.hypot(u, (y - 11) / 9); if (d < 1) well.put(x, y, d < 0.62 ? (y < 8 ? 0x8c8498 : 0x1c2c40) : pick(ST, 0.2 + d * 0.9 + (h2(Math.floor((Math.atan2(y - 11, x - 46) + 4) * 3.2), 1) - 0.5) * 1.2 + (u > 0.3 ? 0.6 : 0), x, y)); else if (y > 11 && Math.abs(u) < 1) well.put(x, y, ST[1]); } else if (Math.abs(u) < 1) { const c = Math.floor((y - 4) / 9), xx = x + h2(c, 436) * 20; well.put(x, y, pick(ST, 0.6 + (u + 1) * 1.1 + (h2(Math.floor(xx / 15), c + 437) - 0.5) + ((y - 4) % 9 === 0 || xx % 15 < 1 ? 0.8 : 0) + (y > 46 ? 0.6 : 0), x, y)); } }
    return { mts, far, field, rows, gold, land, well, town };
  }
  const WELL = [176, 244];
  function valley(f, s, A, t, v, n) {
    const G = A.valley, P = f.at(1), two = { scale: 2 }, cast = {}, late = n >= 36;
    f.camera(0);
    if (n < 36) D.shine(f, 246, 30, { r: 10, halo: 130 }); else D.shine(f, 246, n <= 38 ? 112 : 126, { r: 17, halo: 230, cols: [0xfffce4, n <= 38 ? 0xffe08c : 0xffa870] });
    f.layer(G.far, 0.1, { x: -40, y: 86 });
    f.layer(G.mts, 0.3, { x: -50, y: 14 });
    f.layer(G.town, 0.4, { x: 146, y: 104 });
    f.layer(G.field, 1, { x: -40, y: 142 });
    const windy = s.track('spirit', n === 23 || n === 24 ? 1 : 0.25, 1.4), wave = (x, y) => Math.max(0, Math.sin(x / 38 - t * 1.5 + y * 0.06 + vnoise(x / 40, y / 10, 438) * 3)) ** 3 * windy;
    for (let y = 148; y < 214; y += 2) for (let x = (y * 7) % 5; x < 480; x += 5) { const g = wave(x, y); if (g > bayer(x, y) * 0.7 + 0.1 && Math.abs(x - 215) > 14) { P.put(x, y, 0xfffff4); P.put(x + 1, y - 1, 0xffffff); P.put(x + 2, y - 1, 0xfffff4); } }
    // people of the town, coming white through the corn
    const coming = n === 27 ? 0 : n >= 30 && n <= 38 ? (n === 30 ? clamp((v - 0.3) / 9, 0, 1) * 0.4 : [0.42, 0.48, 0.54, 0.6, 0.78, 0.86, 0.9, 0.94][n - 31]) : 0, go = s.track('come', coming, n === 30 ? 1 : 4);
    const front = (row, y) => { f.layer(G.rows[row], 1, { x: -40 + Math.round(Math.sin(t * 0.9 + row) * 1.5), y }); };
    const walkers = [];
    if (n >= 30 && n <= 38) for (let i = 0; i < 58; i++) { // a stream of people, winding down out of the town
      const end = 0.04 + 0.92 * (1 - i / 58), q = Math.min(end, go * 1.7 - i * 0.009 - h2(i, 439) * 0.1); if (q <= 0.02) continue;
      walkers.push([Math.round(248 + Math.sin(q * 6) * 34 * q + q * 44 + (h2(i, 441) - 0.5) * (22 + q * 250)), Math.round(154 + q * 50), i, q < end]);
    }
    const small = (x, y, i, move) => D.person(P, x, y, { who: ['sycharMan', 'sycharWife', 'sycharElder', 'sycharMan'][i % 4], figure: 'crowd', turban: [0xffffff, 0xdcd8e4], dir: x < 200 ? 1 : -1, pose: move && n < 36 ? 'walk' : 'stand', frame: t * 4 + i });
    [0, 1, 2, 3].forEach((r) => { const y0 = [166, 180, 194, 208][r]; walkers.filter(([, y]) => y <= y0 && y > y0 - 14).sort((a, b) => a[1] - b[1]).forEach((w) => small(...w)); front(r, y0 - 13 - r * 2); });
    f.layer(G.land, 1, { x: -40, y: 200 });
    D.windGrass(P, t, [0, 480, 220, 266], [0xfcf8c0, 0xb8bc74], { count: 60, seed: 442, on: (x, y) => y > RISE(x) + 6 });
    if (n >= 36 && n <= 38) { // the reapers, and those who sowed
      [[292, 0], [334, 1], [372, 2], [414, 3], [452, 4]].forEach(([x, i]) => { const sw = Math.sin(t * 2.2 + i); D.person(D.scaled(P, x, 236, 1.5), x, 236, { who: ['abel', 'ruth', 'enos', 'jared', 'naomi'][i], figure: 'crowd', dir: 1, pose: 'work', hand: [8, -7 + sw * 2], look: 'down' }); for (let j = 0; j < 10; j++) P.put(x + 14 + sw * 3 + Math.cos(j / 4) * 6, 224 - sw * 3 + Math.sin(j / 4) * 6, j < 7 ? 0xf0f4fc : 0x6c4c40); });
      if (n >= 37) for (const [x, k2] of [[214, 0], [278, 1]]) { const Q = f.at(1, { reveal: 0.55, shadow: false }), a = clamp(v - 0.4 - k2 * 0.4, 0, 1); if (a > 0) { D.person(D.scaled(Q, x, 208, 1), x, 208, { who: 'sycharElder', figure: 'vision', dir: 1, pose: 'walk', frame: t * 3, hand: [8, -14 + Math.sin(t * 3) * 3], hold: undefined }); for (let j = 0; j < 9; j++) P.glow(x + 9 + j * 2, 194 + ((j * 5 + t * 14) % 14), [1, 0.86, 0.5], 1); } }
    }
    const J = 112;
    for (let y = 0; y < 14; y++) for (let x = 0; x < 42; x++) P.put(92 + x, 234 + y, pick([0xffffff, 0xf0e4d4, 0xccbcb4, 0x9c90a0, 0x6c6888], (y < 2 ? 0 : 1.4) + x / 24 + (x === 20 ? 1 : 0), x, y));
    cast.wjesus = { ...two, person: 'jesus', x: n === 5 && v < 0.3 ? -20 : n === 5 || n >= 35 ? 76 : J, y: Math.round(s.track('wjY', n === 5 || n >= 35 ? 246 : 235, 1.2)), dir: 1, pose: n === 5 || n >= 35 || n === 21 && v > 9 ? 'stand' : 'sit', look: n === 6 ? 'down' : n === 32 || n === 34 ? 'up' : 'ahead', hand: n === 7 && v > 2.4 ? [8, -14] : n === 10 ? [8, -16] : n === 16 && v > 0.6 ? [9, -17] : n === 21 ? [8, -18] : n === 26 && v > 0.8 ? [4, -15] : n === 35 ? [9, -20] : n === 34 ? [5, -16] : n === 38 ? [9, -17] : null };
    if (n >= 40) Object.assign(cast.wjesus, { x: 206, pose: 'stand', hand: n === 41 ? [8, -17] : null });
    if (n === 24) cast.wjesus.look = 'up';
    if (n >= 7 && n <= 27) {
      const away = 252;
      cast.sycharWoman = { ...two, x: n === 7 && v < 0.3 ? 420 : n === 9 ? 262 : n === 25 ? 226 : n >= 26 ? 222 : n === 15 ? 236 : away, y: 248, dir: n === 17 ? 1 : n === 20 && v < 2.4 ? 1 : -1, look: n === 17 || n === 18 ? 'down' : n === 20 || n === 25 ? 'up' : 'ahead',
        hold: n <= 10 ? 'jar' : undefined, hand: n === 9 && v > 1 ? [6, -15] : n === 15 && v > 0.6 ? [8, -15] : n === 19 && v > 1 ? [4, -16] : n === 20 && v > 0.8 ? [9, -21] : n === 25 && v > 1 ? [5, -16] : null, pose: n === 26 && v > 2 ? 'kneel' : 'stand' };
      f.light(cast.sycharWoman.x, 212, 60, 0.25, 1);
    }
    if (n === 20) cast.sycharWoman.dir = -1;
    if (n >= 15 && n <= 42) { const x = 232, y = 262; P.shadow(x, y, 8, 12); for (let j = 0; j < 20; j++) { const w = j < 3 ? 3 : j < 6 ? 3 + (j - 2) * 1.6 : 8 - ((j - 12) / 8) ** 2 * 3.4; for (let d = -w; d <= w; d++) P.put(x + d, y - 19 + j, pick([0xf0b080, 0xc87858, 0x944c44, 0x643440], 0.6 + (d + w) / w, x + d, j)); } }
    // the five, and the one who is not
    if (n === 17 || n === 18) for (let i = 0; i < 6; i++) { const on = n === 18 ? clamp((v - 0.4 - i * 0.5) / 0.8, 0, 1) : 0; if (on <= 0) continue; const x = 296 + i * 30, y = 218 + (i % 2) * 5; D.person(D.scaled(f.at(1, { reveal: on * (i === 5 ? 0.9 : 0.55), shadow: false }), x, y, 2), x, y, { who: ['nahor', 'cainan', 'lamech', 'enos', 'jared', 'abel'][i], figure: 'vision', dir: 1, look: i % 2 ? 'down' : 'ahead' }); }
    if (n === 20) f.light(66, 54, 90, clamp(v - 1, 0, 1) * 0.9, 0.3);
    if (n === 6) f.light(J, 210, 70, 0.3, 1);
    if (n === 26) f.light(J, 200, 130, clamp(v / 2, 0, 1) * 0.8, 1);
    if (n === 27 || (n >= 31 && n <= 38)) {
      [['peter', 26], ['john', n >= 35 ? 48 : 60]].forEach(([w, x], i) => { cast[`dd${i}`] = { ...two, person: w, x: n === 27 && v < 0.3 ? x - 110 : n >= 35 ? x - 4 : x, y: 244 + (i % 2) * 7, dir: 1, look: n === 35 && v > 1 ? 'ahead' : n === 33 && i === 2 ? 'ahead' : 'ahead', held: n >= 27 && n <= 34 && i !== 2 ? (Q, a, b) => { Q.ellipse(a, b - 1, 6, 3, 0xd89858); Q.ellipse(a - 1, b - 2, 4, 1.4, 0xf8d090); } : undefined, hand: n === 31 ? [9, -13] : n === 27 ? [5, -10] : [6, -12] }; if (i === 2) cast[`dd${i}`].hand = n === 33 ? [8, -14] : null; });
      if (n === 33) { cast.dd1.dir = -1; cast.dd1.look = 'down'; cast.dd0.hand = v > 1.4 ? [8, -17] : null; }
      if (n === 38) { cast.dd0.x = v > 1 ? 150 : 26; cast.dd1.x = v > 0.6 ? 214 : 48; cast.dd0.y = 252; cast.dd1.y = 250; }
    }
    if (n >= 40 && n <= 42) {
      [['sycharMan', 60, 238], ['sycharWife', 86, 256], ['sycharElder', 130, 260], ['sycharMan', 24, 254], ['sycharWife', 294, 240], ['sycharElder', 318, 260], ['sycharMan', 346, 236], ['sycharMan', 410, 256], ['sycharWife', 436, 240]].forEach(([w, x, y], i) => { cast[`sam${i}`] = { ...two, person: w, figure: 'crowd', x: n === 40 && v < 0.3 ? x + (x < 200 ? -90 : 90) : x, y, dir: x < 206 ? 1 : -1, look: 'ahead', pose: n === 40 && i % 3 === 0 && v > 2 ? 'kneel' : 'stand', hand: n === 40 && i % 2 && v > 1.6 ? [8, -16] : n === 42 && i % 3 === 1 ? [6, -18] : null }; });
      cast.sycharWoman = { ...two, x: 258, y: 252, dir: n === 42 ? 1 : -1, smile: true, hand: n === 42 ? [4, -15] : null };
      if (n === 42) { cast.sam4.x = 296; cast.sam4.hand = [8, -15]; }
      f.light(206, 206, 120, 0.8, 1); for (let i = 0; i < 9; i++) P.glow(196 + i * 11, 142 + (i * 5) % 9 - 8, [1, 0.8, 0.4], 1.2);
    }
    D.place(f, G.well, WELL[0], WELL[1]);
    D.drawCast(f, s, A.mem, cast, { wjesus: -20, sycharWoman: 420, dd0: -70, dd1: -36, dd2: -96, ...Object.fromEntries([64, 92, 130, 20, 290, 326, 360, 396, 430].map((x, i) => [`sam${i}`, x + (x < 200 ? -90 : 90)])) }, { fade: 0.8, walk: () => ({ pace: 42, max: 4.6 }) });
    f.layer(G.gold, 1.25, { x: -66 + Math.round(Math.sin(t * 0.8) * 2), y: 228 });
    A.late = late;
  }

  // ---------------------------------------------------------------- up out of Jacob's well
  const EYE = [240, 96, 62];
  function paintShaft(k) {
    const L = k.layer(480, 270), ST = [0xdce8e0, 0x94b0b4, 0x5c7c8c, 0x3c566c, 0x283c54, 0x1a2a40, 0x101c30, 0x0a1220];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      // rings of stone, each nearer one larger and lower: the shaft leans away over our heads
      let lo = 0, hi = 9; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2, r = EYE[2] * 1.34 ** m, cy = EYE[1] + m * m * 2.2 + m * 6; if (Math.hypot(x - EYE[0], (y - cy) * 1.04) < r) hi = m; else lo = m; }
      if (hi < 0.02) continue;
      const q = hi * 1.6, ring = Math.floor(q), fr = q - ring, ang = Math.atan2(y - EYE[1] - hi * 8, x - EYE[0]) + ring * 0.5, st = ang * (5.4 + (ring % 3)), cell = Math.floor(st), seam = Math.abs(st - cell - 0.5) > 0.47;
      const wet = vnoise(ang * 6, q * 0.6, 451);
      let tone = 0.5 + q * 0.62 + (h2(cell, ring + 452) - 0.5) * 1.5 + (fr > 0.88 || seam ? 1.1 : fr < 0.16 ? -0.9 : 0) + (vnoise(x / 5, y / 5, 453) - 0.5) * 0.8 + (Math.sin(ang) < 0 ? 0.7 : 0) - (wet > 0.7 ? 0.9 : 0);
      L.put(x, y, vnoise(ang * 7, q * 1.6, 454) > 0.7 && q < 5 ? pick([0xb4d47c, 0x689c5c, 0x3c6c54, 0x244850], tone * 0.8, x, y) : pick(ST, tone, x, y));
    }
    return L;
  }
  function shaft(f, s, A, t, v, n) {
    const P = f.at(1), [ex, ey, er] = EYE, two = 2;
    f.camera(0); D.overcast(f);
    D.drift(f, t, A.cloud, 0, 3, { y: 26 });
    // the two of them at the rim, against the sky
    const inEye = (Q) => { const C = D.shapes({ put: (a, b, c) => { if (Math.hypot(a - ex, b - ey) < er) Q.put(a, b, c); }, glow: (a, b, c, g) => { if (Math.hypot(a - ex, b - ey) < er) Q.glow(a, b, c, g); } }); if (Q.as) C.as = (name) => inEye(Q.as(name)); return C; };
    const E = inEye(f.at(1, { shadow: false }));
    D.person(D.scaled(E, 210, 172, two), 210, 172, { who: 'jesus', dir: 1, look: n === 14 ? 'down' : 'ahead', hand: n === 13 && v > 0.8 ? [8, -15] : n === 14 ? [8, -13] : null, blink: t % 4.3 < 0.12 });
    D.person(D.scaled(E, 270, 174, two), 270, 174, { who: 'sycharWoman', dir: -1, look: n === 11 || n === 13 ? 'down' : 'ahead', hand: n === 11 ? [7, -13] : n === 12 && v > 0.6 ? [7, -17] : null, blink: t % 3.7 < 0.12 });
    f.light(ex, ey + 30, 70, 0.9, 1);
    f.layer(A.shaft, 1);
    f.light(ex, ey, 130, 0.25, 1);
    if (n === 12) { const k = clamp((v - 1) / 1.6, 0, 1); for (let i = 0; i < 5; i++) { const x = 60 + i * 26 + (i > 2 ? 210 : 0), y = 226 + (i % 2) * 6; D.person(D.scaled(f.at(1, { reveal: k * 0.85, shadow: false }), x, y, 2), x, y, { who: ['jacob', 'reuel', 'leah', 'joseph', 'rachel'][i], figure: 'vision', dir: x < 240 ? 1 : -1, look: 'down' }); f.light(x, y - 30, 46, k * 0.7, 1); } }
    // the bucket line and, far down toward us, the water
    const up = s.track('spring', n === 14 ? 1 : 0, n === 14 ? 4.5 : 1.5), wy = Math.round(lerp(236, 150, up)), sway = Math.sin(t * 0.9) * 2;
    if (n === 11 || n === 13) { const len = n === 11 ? clamp(v / 3, 0, 1) : 1 - clamp((v - 1.6) / 2, 0, 1) * 0.4, y1 = Math.round(lerp(150, 214, len)); for (let y = 126; y < y1; y++) P.put(256 - (y - 126) * 0.12 + sway * (y - 126) / 90, y, 0xe8d4a8); const bx = Math.round(256 - (y1 - 126) * 0.12 + sway); for (let j = 0; j < 12; j++) for (let d = -5; d <= 5; d++) P.put(bx + d, y1 + j, pick([0xf0b080, 0xb86c50, 0x74404c], (d + 5) / 5 + (j < 2 ? -0.5 : 0), d, j)); }
    A.wy = wy; A.up = up;
    const mix = (a, b) => D.mixc(a, b, up);
    D.drawSea(f, t, wy, [mix(0x6ca8bc, 0xffffff), mix(0x24425c, 0xf0f8dc), mix(0x162a40, 0x8cd0cc), mix(0x0e1a2c, 0x3c94a8)], 0.1);
    if (up < 0.6) for (let y = Math.max(wy, 239); y < 266; y++) for (let x = 170; x < 312; x++) { const rip = Math.sin(y * 0.9 + Math.sin(x / 17 + t * 1.4) * 1.4 + t * 2.2), e = Math.hypot((x - ex + rip * 2.4) / 60, (y - 252) / 12); if (e < 1) P.glow(x, y, rip > 0.72 ? [0.86, 0.96, 1] : [0.36 + e * 0.1, 0.64 + e * 0.1, 0.84], 0.9); }
    if (up > 0) { f.light(ex, wy, 230, up * 0.9, 1); for (let i = 0; i < 40; i++) { const u = D.mod(h2(i, 455) + t * 0.5, 1), x = ex + (h2(i, 456) - 0.5) * 90 * (0.3 + u), y = wy - Math.sin(u * 3.1) * 42 * up * h2(i, 457); P.glow(x, y, [1, 1, 0.92], 1.1 * up); } }
  }

  // ---------------------------------------------------------------- the gate of the town
  function paintGate(k) {
    const L = k.layer(560, 270), ST = [0xfff0cc, 0xe0bc9c, 0xac8c8c, 0x786880, 0x504c6c, 0x343454, 0x222440];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 560; x++) {
      const sx = x - 40, d = Math.abs(sx - 262), hole = y > 70 && y < 216 && d < 74;
      if (hole) continue;
      if (y >= 214) { const p = (y - 214) / 56, r = Math.floor(Math.sqrt(p) * 5), w = 30 + r * 12, xx = x + h2(r, 461) * 40, lit = Math.abs(sx - 262 + p * 40) < 74 + p * 50; L.put(x, y, pick(ST, (lit ? 0.4 : 3.2) + p + (h2(Math.floor(xx / w), r + 462) - 0.5) + (xx % w < 1.2 || Math.sqrt(p) * 5 - r < 0.08 ? 0.8 : 0), x, y)); continue; }
      if (y > 56 && y <= 70 && d < 96) { L.put(x, y, pick([0xe0a878, 0xa87058, 0x744c4c, 0x4c3444], 0.8 + (y - 56) / 7 + (vnoise(x / 19, y / 2, 463) - 0.5) * 2, x, y)); continue; }
      const c = Math.floor(y / 17), xx = x + h2(c, 464) * 60, w = 38 + (c % 3) * 10;
      let tone = 3.7 + clamp((d - 74) / 200, 0, 1) * 1.6 + (h2(Math.floor(xx / w), c + 465) - 0.5) * 1.1 + (y % 17 === 0 || xx % w < 1.2 ? 0.8 : y % 17 === 1 ? -0.5 : 0) + (vnoise(x / 6, y / 5, 466) - 0.5) * 0.7; if (y > 70 && d < 79) tone = 0.8 + (h2(c, 467) - 0.5); else if (y > 70 && d < 86) tone -= 1; L.put(x, y, pick(ST, tone, x, y));
    }
    // the two leaves of the gate, thrown back
    for (const [x0, dir] of [[188, -1], [336, 1]]) for (let i = 0; i < 26; i++) for (let y = 74 + i * 0.5; y < 214 + i * 0.3; y++) L.put(x0 + 40 + dir * i, y, pick([0xd8a070, 0x9c6c54, 0x6c4848, 0x44303c], 1 + (i % 8 < 1 ? 1.4 : 0) + (Math.floor(y) % 44 < 5 ? -0.8 : 0) + i / 26 + (vnoise(i / 2, y / 12, 468) - 0.5), x0 + i, Math.floor(y)));
    return L;
  }
  function gate(f, s, A, t, v, n) {
    const G = A.valley, cast = {}, two = { scale: 2 };
    f.camera(0);
    D.shine(f, 300, 96, { r: 9, halo: 130 });
    f.layer(G.far, 0.1, { x: -40, y: 78 }); f.layer(G.mts, 0.3, { x: -33, y: 38 }); f.layer(G.field, 1, { x: -40, y: 160 });
    for (let i = 0; i < 3; i++) f.layer(G.rows[i], 1, { x: -40 + Math.round(Math.sin(t + i) * 1.5), y: 172 + i * 13 });
    f.layer(A.gate, 1, { x: -40 });
    f.light(262, 200, 130, 0.5, 1);
    cast.gwoman = { ...two, person: 'sycharWoman', x: n === 28 && v < 0.3 ? 300 : n === 39 ? 262 : 250, y: 240, dir: n === 39 ? (Math.sin(t * 0.7) > 0 ? 1 : -1) : -1, hand: n === 28 ? (v > 2 ? [8, -19] : null) : n === 29 ? (Math.floor(v * 0.9) % 2 ? [8, -20] : [9, -14]) : [5, -16], smile: true };
    if (n === 29 && v > 2.6) cast.gwoman.dir = 1;
    [['sycharMan', 176, 244], ['sycharElder', 142, 238], ['sycharWife', 106, 250], ['sycharMan', 68, 242], ['sycharMan', 346, 246], ['sycharElder', 384, 240], ['sycharWife', 420, 250]].forEach(([w, x, y], i) => { cast[`gm${i}`] = { ...two, person: w, figure: 'crowd', x: n === 28 ? (i < 4 ? x - 10 : x + 14) : n === 29 && v > 3 ? x + (x < 262 ? 14 : -14) : x, y, dir: x < 262 ? 1 : -1, look: 'ahead', hand: n === 39 && i % 2 ? [6, -17] : n === 29 && i % 3 === 0 && v > 1.6 ? [6, -14] : null }; f.light(x, y - 36, 34, 0.35, 1); });
    D.drawCast(f, s, A.mem, cast, { gwoman: 300, ...Object.fromEntries([176, 142, 106, 68, 346, 384, 420].map((x, i) => [`gm${i}`, x])) }, { fade: 0.8, walk: () => ({ pace: 36, max: 3 }) });
  }

  // ---------------------------------------------------------------- the red wall at Cana
  function paintWall(k) {
    const L = k.layer(560, 270), hill = k.layer(600, 90), RD = [0xffd8a8, 0xf0a070, 0xcc6c4c, 0x9c4840, 0x6c343c, 0x48283c];
    D.paintRange(hill, { ridge: (x) => 40 - 26 * Math.exp(-(((x - 470) / 110) ** 2)) + Math.sin(x / 27) * 3, cols: [0xd4e49c, 0xa4c484, 0x7ca478, 0x5c8870], grain: 34, seed: 471 });
    D.paintVillage(hill, { x0: 440, x1: 520, base: (x) => 26 + Math.abs(x - 480) * 0.12, cols: [0xffffff, 0xf0dcc4, 0xc4a49c, 0x847c94], rows: 2, seed: 472, lit: 0 });
    for (let x = 0; x < 560; x++) {
      const sx = x - 40, top = sx < 330 ? 74 + Math.round(vnoise(x / 40, 1, 473) * 4) : sx < 344 ? 68 : 150;
      for (let y = top; y < 210; y++) { // plaster over brick, with the shade of the tree lying on it
        const bare = vnoise(x / 30, y / 15, 474) > 0.8, c = Math.floor(y / 7), xx = x + (c % 2) * 8;
        let tone = 1.3 + (y - 74) / 190 + (vnoise(x / 60, y / 34, 475) - 0.5) * 0.9 + (vnoise(x / 3, y / 3, 483) - 0.5) * 0.5 + (y - top < 3 ? -1.4 : y - top < 6 ? 1 : 0); if (bare) tone += 0.5 + (y % 7 === 0 || xx % 16 < 1 ? 1 : 0);
        const leaf = Math.hypot((sx - 138) / 96, (y - 142) / 44) + (vnoise(sx / 6, y / 5, 476) - 0.5) * 0.7; if (leaf < 0.95) tone += 1.3; L.put(x, y, pick(RD, tone, x, y));
      }
      for (let y = 210; y < 270; y++) { const p = (y - 210) / 60, sh = Math.hypot((sx - 128) / 110, (y - 232) / 15) + (vnoise(sx / 7, y / 3, 478) - 0.5) * 0.6 < 1; L.put(x, y, pick([0xfff0cc, 0xf0cca0, 0xcc9c80, 0x986c68, 0x6c4c5c], 0.7 + p * 0.9 + (sh ? 1.3 : 0) + (vnoise(x / 9, y / 3, 479) - 0.5) * 1.3 + (y < 213 ? 1.2 : 0), x, y)); }
    }
    for (let y = 124; y < 212; y++) for (let x = 224; x < 268; x++) { const a = y < 146 ? Math.hypot((x - 246) / 21, (y - 146) / 21) : Math.abs(x - 246) / 21; if (a < 1) L.put(x + 40, y, pick([0x4c8c94, 0x34687c, 0x244a64], 0.5 + (x % 7 < 1 ? 1.3 : 0) + (y === 160 || y === 190 ? -0.9 : 0), x, y)); else if (a < 1.2) L.put(x + 40, y, RD[y < 146 ? 0 : 1]); }
    const pom = D.paintPlant(k, 'oak', 480, 1.45, [0xd4e078, 0x90b050, 0x5c8848, 0x3c6444, 0x28443c]);
    for (let i = 0; i < 90; i++) { const a = h2(i, 481) * 6.28, r = Math.sqrt(h2(i, 482)), x = pom.w * (0.5 + Math.cos(a) * r * 0.42), y = pom.h * (0.32 + Math.sin(a) * r * 0.26); if (!pom.mask[Math.round(y) * pom.w + Math.round(x)]) continue; const c = i % 3 ? [0xfc8450, 0xe44c3c, 0xa42c3c] : [0xf0a080, 0xc83c48, 0x842840]; pom.ellipse(x, y, 2.6, 2.6, (px, py) => c[px < x - 0.5 && py < y ? 0 : px > x + 1 ? 2 : 1]); pom.put(x, y + 3, c[2]); }
    const pots = k.layer(230, 40); for (let i = 0; i < 6; i++) { const cx = 18 + i * 38, h = 34 + (i % 2) * 3, w = 13; for (let y = 0; y < h; y++) { const u = y / h, hw = w * (u < 0.08 ? 0.86 : u < 0.16 ? 0.7 : 0.62 + 0.4 * Math.sin(clamp((u - 0.1) / 0.8, 0, 1) ** 0.7 * 3.14)); for (let d = -hw; d <= hw; d++) pots.put(cx + d, 40 - h + y, pick([0xffffff, 0xe8dcd4, 0xb8a8b0, 0x847890, 0x5c5474], 0.7 + (d + hw) / hw * 1.4 + (u < 0.08 ? -0.6 : u < 0.16 ? 0.9 : 0), cx + d, y)); } }
    return { L, hill, pom, pots };
  }
  function wall(f, s, A, t, v, n) {
    const W = A.wall, P = f.at(1), two = { scale: 2 }, cast = {};
    f.camera(0);
    D.shine(f, 432, 62, { r: 10, halo: 130 });
    D.drift(f, t, A.cloud, 0.06, 1.6, { x: -70, y: 78 });
    f.layer(W.hill, 0.3, { x: -40, y: 98 });
    f.layer(W.L, 1, { x: -40 });
    D.place(f, W.pots, 392, 224);
    D.place(f, W.pom, 112 + Math.round(Math.sin(t * 0.6)), 228);
    if (n <= 45) {
      const off = n === 43 && v < 0.3;
      cast.kjesus = { ...two, person: 'jesus', x: off ? 500 : n === 43 ? 330 : 296, y: 244, dir: -1, look: n === 44 ? 'down' : 'ahead', hand: n === 45 && v > 2 ? [8, -16] : null };
      if (n !== 44) [['peter', 40], ['john', 78]].forEach(([w, x], i) => { cast[`kd${i}`] = { ...two, person: w, x: (off ? 500 : n === 43 ? 330 : 296) + x, y: 248 - i * 6, dir: -1 }; });
      if (n === 45) [['nahor', 226], ['naomi', 196], ['enos', 166], ['ruth', 60], ['jared', 28]].forEach(([w, x], i) => { cast[`gal${i}`] = { ...two, person: w, figure: 'crowd', x: v < 0.3 ? (i < 3 ? 250 : x - 60) : x, y: 240 + (i * 5) % 12, dir: 1, smile: true, hand: v > 1.4 + i * 0.3 ? [8, -18] : null }; });
    } else {
      const gone = n === 50 && v > 3;
      cast.kjesus = { ...two, person: 'jesus', x: 296, y: 244, dir: -1, look: n === 48 ? 'ahead' : 'ahead', hand: n === 50 && v > 0.6 && v < 3.4 ? [9, -19] : n === 48 ? [5, -13] : null };
      cast.kd0 = { ...two, person: 'peter', x: 338, y: 248, dir: -1 }; cast.kd1 = { ...two, person: 'john', x: 374, y: 242, dir: -1 };
      cast.knoble = { ...two, person: 'sycharNoble', x: n === 46 ? (v < 0.3 ? -20 : 150) : n === 47 && v < 0.3 ? 150 : gone ? 90 : 244, y: 246, dir: gone ? -1 : 1, turban: [0xfce8a0, 0xc89850], pose: (n === 47 && v > 2) || n === 48 || (n === 49) || (n === 50 && v < 1.6) ? 'kneel' : 'stand', look: n === 46 ? 'down' : n === 49 || n === 47 ? 'up' : n === 48 ? 'down' : 'ahead', hand: n === 47 && v > 2.4 ? [8, -14] : n === 49 ? [9, -20 + (Math.sin(t * 5) > 0 ? 1 : 0)] : null };
      if (n === 48) cast.knoble.pose = 'kneel';
      f.light(272, 206, 80, n === 50 ? 0.5 + clamp(v - 0.6, 0, 1) * 0.6 : 0.3, 1);
    }
    D.drawCast(f, s, A.mem, cast, { kjesus: 500, kd0: 540, kd1: 578, gal0: 250, gal1: 250, gal2: 250, gal3: 0, gal4: -32, knoble: -20 }, { fade: 0.8, walk: () => ({ pace: 42, max: 4 }) });
  }

  // ---------------------------------------------------------------- the road down to Capernaum by night
  const DOWN = (x) => 150 + 74 * ease((x - 20) / 330) + Math.sin(x / 27) * 2;
  function paintNight(k) {
    const far = k.layer(600, 90), land = k.layer(560, 200), house = k.layer(190, 160), ST = [0xf4e4d0, 0xb8b4c0, 0x7c84a8, 0x545f8c, 0x384270, 0x242c54];
    D.paintRange(far, { ridge: D.ridge(491, 40, 30, 120, 0.5), cols: [0x94a8cc, 0x647cb0, 0x485e94, 0x34487c], grain: 24, snow: 9, seed: 491, light: 1 });
    D.paintLand(land, { top: 110, line: (x) => DOWN(x - 40), bottom: 312, seed: 492, swell: 1.3, cols: (x, y) => (vnoise(x / 40, y / 12, 493) > 0.64 ? [0xc8c4d0, 0x9094b4, 0x606c94, 0x404c78] : [0x9cb8b0, 0x64909c, 0x44687c, 0x2c4864, 0x1c3050]), marks: [['grass', 12, [0xb8d0c0, 0x5c8c98, 0x243c5c]], ['stone', 2, [0xf0ecf0, 0xa0a4c0, 0x505c84]]], over: (x, y) => D.trail(x, y, DOWN(x - 40) + 16 + Math.sin(x / 40) * 3, 6, [0xf0e4d8, 0xb0a8b8], 494) });
    for (let y = 0; y < 160; y++) for (let x = 0; x < 190; x++) { if (y < 26 && x > 74) continue; const c = Math.floor(y / 11), xx = x + h2(c, 495) * 30, door = x > 22 && x < 54 && y > 92 && (y > 108 || Math.hypot((x - 38) / 16, (y - 108) / 16) < 1); if (door) continue; const fr = x > 18 && x < 58 && y > 87 && (y > 108 || Math.hypot((x - 38) / 20, (y - 108) / 20) < 1); house.put(x, y, fr ? ST[1] : pick(ST, 2.3 + (h2(Math.floor(xx / 23), c + 496) - 0.5) * 1.2 + (y % 11 === 0 || xx % 23 < 1 ? 0.7 : 0) + (y < 4 || (x > 74 && y < 30) ? -1.7 : y < 8 || (x > 74 && y < 34) ? 1 : 0) + x / 200, x, y)); }
    for (let i = 0; i < 300; i++) { const u = h2(i, 484), x = 62 + u * 110 + h2(i, 485) * 10, y = 34 + Math.sin(u * 5) * 9 + h2(i, 486) ** 2 * 44; house.ellipse(x, y, 3, 2.2, i % 9 === 0 ? 0xe8b0d0 : [0x8cb8a8, 0x5c8c90, 0x3c6478][i % 3]); }
    for (let x = 92; x < 114; x++) for (let y = 92; y < 116; y++) house.put(x, y, x < 94 || x > 111 || y < 94 || y > 113 ? ST[1] : 0x242c54);
    return { far, land, house, tree: D.paintPlant(k, 'cypress', 497, 1.5, [0x7ca0a0, 0x4c7080, 0x345068, 0x1c3050]) };
  }
  function night(f, s, A, t, v, n) {
    const N = A.night, P = f.at(1), two = { scale: 2 }, cast = {}, dawn = n >= 53, HX = 388, HY = 232;
    f.camera(0);
    if (!dawn) { D.drawStars(f, t, A.stars, 1); D.moon(f, 150, 70, 0.8, 11); } else D.shine(f, 178, 104, { r: 12, halo: 190 });
    f.layer(N.far, 0.2, { x: -40, y: 74 });
    D.drawSea(f, t, 140, dawn ? [0xfff0c0, 0x9cb4c8, 0x6488b0, 0x44689c] : [0xe0ecf8, 0x4c6ca4, 0x2c4884, 0x1c3068], 0.1);
    f.layer(N.land, 1, { x: -40, y: 110 });
    D.place(f, N.tree, 34, DOWN(34) + 12); D.place(f, N.tree, 62, DOWN(62) + 6);
    const home = s.track('home', n >= 53 ? 1 : 0.35, 2);
    for (let y = HY - 70; y < HY; y++) for (let x = HX - 44; x < HX - 8; x++) P.glow(x, y, [1 * (0.5 + home / 2), 0.78 * (0.5 + home / 2) - (y - HY + 70) / 400, 0.4], 0.95);
    if (n === 53) D.drawCast(f, s, A.mem, v < 1.4 ? {} : { }, {}, {});
    f.layer(N.house, 1, { x: HX - 64, y: HY - 159 }); f.light(HX - 26, HY - 26, 90, 0.4 + home * 0.5, 1);
    if (n === 51 || n === 52) {
      const X = n === 51 ? (v < 0.3 ? 60 : 160) : 186, row = (x) => Math.round(DOWN(x) + 20);
      cast.hnoble = { ...two, person: 'sycharNoble', x: X, dir: 1, turban: [0xfce8a0, 0xc89850], look: n === 52 && v > 2.6 ? 'up' : 'ahead', hand: n === 52 && v < 2 ? [8, -15] : n === 52 && v > 2.6 ? [4, -16] : null };
      [['jubal', 236], ['jabal', 272]].forEach(([w, x], i) => { cast[`hs${i}`] = { ...two, person: w, x: n === 51 && v < 0.3 ? 330 + i * 30 : x, dir: -1, smile: true, hold: undefined, held: i === 0 ? (Q, a, b) => { Q.rect(a - 1, b - 2, 3, 3, 0x5c4048); Q.rect(a - 3, b + 1, 7, 8, 0xe8a850); Q.glow ? Q.glow(a, b + 4, [1, 0.8, 0.4], 1) : 0; Q.rect(a - 3, b + 9, 7, 1, 0x5c4048); } : undefined, hand: i === 0 ? [8, -15] : n === 51 && v > 2.4 ? [7, -21] : null }; });
      f.light((A.mem.hs0 && A.mem.hs0.x) || 236, 186, 84, 1, 1); f.light(X, 180, 50, 0.4, 1);
      D.drawCast(f, s, A.mem, cast, { hnoble: 60, hs0: 330, hs1: 360 }, { fade: 0.8, feet: row, walk: () => ({ pace: 40, max: 3.4 }) });
    }
    if (dawn) {
      const boyAt = n === 53 ? (v < 1.4 ? 366 : 306) : 306;
      cast.inoble = { ...two, person: 'sycharNoble', x: n === 53 && v < 0.3 ? 200 : 276, y: 246, dir: 1, turban: [0xfce8a0, 0xc89850], pose: v > 3 || n === 54 ? 'kneel' : 'stand', hand: v > 2.6 || n === 54 ? [9, -13] : null, smile: true };
      cast.ison = { person: 'samuel', scale: 1.5, x: boyAt, y: 246, dir: -1, smile: true, hand: v > 3 || n === 54 ? [7, -17] : null, z: 1e8 };
      cast.iwife = { ...two, person: 'joanna', x: v > 2 || n === 54 ? 344 : 366, y: 240, dir: -1, smile: true, hand: [4, -15] };
      cast.iserv = { ...two, person: 'jubal', x: n === 54 ? 420 : 398, y: 248, dir: -1, look: n === 54 ? 'up' : 'ahead', smile: true };
      if (n === 54) { cast.iserv2 = { ...two, person: 'naomi', x: 446, y: 242, dir: -1, look: 'up' }; f.light(300, 206, 110, 0.6, 1); }
      f.light(306, 214, 60, 0.6, 1);
      D.drawCast(f, s, A.mem, cast, { inoble: 200, ison: 366, iwife: 366, iserv: 420, iserv2: 446 }, { fade: 0.7, walk: () => ({ pace: 46, max: 2.2 }) });
      D.flock(P, t, 7, 90, 0x5c5c84);
    }
  }

  D.scene({
    id: 'sychar',
    textArea: 'top',
    verses: {
      '4:1': 'Early light in an old olive grove. Philip brings Jesus word that the Pharisees have heard of him.',
      '4:2': 'His disciples have been baptizing; Jesus himself stands apart.',
      '4:3': 'They leave Judaea, walking north among the silver trees.',
      '4:4': 'The road goes on through Samaria, and he takes it.',
      '4:5': 'He comes to Sychar, between its two mountains, at the edge of the barley.',
      '4:6': 'Noon. Tired with the road, he sits down by Jacob’s well.',
      '4:7': 'A woman comes out alone with her waterpot. He holds out his hand: Give me to drink.',
      '4:8': 'There is nobody else; the disciples have gone up the road to the town.',
      '4:9': 'She stops, her hand on her breast. A Jew, asking drink of her?',
      '4:10': 'If thou knewest who it is, he says, thou wouldest have asked of him.',
      '4:11': 'From the bottom of the well: a long black shaft, a little round sky, and her jar coming down on its cord.',
      '4:12': 'Our father Jacob drank of it, and his children: they show like shadows round the water.',
      '4:13': 'The jar goes up again. Whoever drinks this water shall thirst again.',
      '4:14': 'The water wakes, and rises up the shaft, springing and full of light.',
      '4:15': 'She puts down her pot and holds out her hands: Sir, give me this water.',
      '4:16': 'He points toward the town: go, call thy husband.',
      '4:17': 'She turns away. I have no husband.',
      '4:18': 'Five men stand in the corn behind her, one after another, with their backs turned; and a sixth.',
      '4:19': 'She looks round at him again: I perceive that thou art a prophet.',
      '4:20': 'She points to the ruined pillars on the mountain top, where her fathers worshipped.',
      '4:21': 'Neither in this mountain, he says, nor yet at Jerusalem.',
      '4:22': 'She listens, and the corn is still.',
      '4:23': 'A wind gets up, and wave after wave of light goes over the whole valley.',
      '4:24': 'It moves everywhere and stands in no one place. God is a Spirit.',
      '4:25': 'She comes a step nearer. I know that Messias cometh.',
      '4:26': 'I that speak unto thee am he. She goes down on her knees by the well.',
      '4:27': 'The disciples come back with bread, and stand astonished, and ask nothing.',
      '4:28': 'Her pot is left at the well, and she is in the town gate, calling to the men.',
      '4:29': 'Come, see a man! She turns from one side to the other, and they begin to move.',
      '4:30': 'They come out of the town, dressed in white, and down through the standing corn.',
      '4:31': 'The disciples hold out the bread to him: Master, eat.',
      '4:32': 'He looks up past them. I have meat to eat that ye know not of.',
      '4:33': 'They turn to one another: has someone brought him food?',
      '4:34': 'He lays his hand on his breast: my meat is to do his will.',
      '4:35': 'He stands and points. Lift up your eyes: the field is white, and it is people.',
      '4:36': 'The light turns gold, and reapers go to work.',
      '4:37': 'Among them, faint as air, walk those who sowed.',
      '4:38': 'He sends the disciples out into the field where other men have laboured.',
      '4:39': 'In the gate they crowd round the woman, and many believe for what she says.',
      '4:40': 'Evening. The whole town has come to the well, and they beg him to stay.',
      '4:41': 'He speaks to them himself, and many more believe.',
      '4:42': 'They turn to the woman: now we have heard him ourselves.',
      '4:43': 'After two days he comes on into Galilee, to a red wall and a pomegranate tree.',
      '4:44': 'He stands alone a moment. A prophet has no honour in his own country.',
      '4:45': 'But the Galilaeans run out to him with their hands held up.',
      '4:46': 'It is Cana again, with the six waterpots along the wall. A nobleman comes with his head down.',
      '4:47': 'He falls on his knees: come down and heal my son.',
      '4:48': 'Except ye see signs and wonders, ye will not believe. The man bows his head.',
      '4:49': 'He stretches out both hands: Sir, come down ere my child die.',
      '4:50': 'Go thy way; thy son liveth. The man gets up, believes it, and goes.',
      '4:51': 'Night, on the road down to the lake. His servants come up to him with a lantern: thy son liveth!',
      '4:52': 'He asks the hour. Yesterday, at the seventh hour. He looks up.',
      '4:53': 'At sunrise he comes to his own door, and the boy runs out to him.',
      '4:54': 'All his house stand round them in the morning. This is the second sign.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 498, [0xffffff, 0xfcfcf8, 0xe4eef0, 0xc0d8e0], 0.4);
      return { mem: {}, olives: paintOlives(k), valley: paintValley(k), shaft: paintShaft(k), gate: paintGate(k), wall: paintWall(k), night: paintNight(k), cloud, stars: D.makeStars(170, 520, 130) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where + (n >= 53 ? 'dawn' : ''));
      D.daylight(f, s, SKIES, skyOf(n), { olives: 180, valley: 146, shaft: 160, gate: 170, wall: 130, night: 140 }[where], 2.4);
      f.haze = 0.08; f.wash = 0.5;
      ({ olives, valley, shaft, gate, wall, night })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'olives') { D.shaft(f, t, 190, 230, 0.4, { spread: 26, lean: 70, color: 0xfff8d8 }); D.shaft(f, t, 330, 230, 0.4, { spread: 26, lean: -60, color: 0xfff8d8 }); D.haze(f, t, 176, 206, 0xf4f4e0, 0.16, 5); }
      if (A.where === 'gate') D.shaft(f, t, 240, 256, 0.5, { spread: 70, lean: 30, color: 0xfff4d0 });
      if (A.where === 'wall') D.particles(t, 0.5, 5, (i, age, u) => { const x = 40 + h2(i, 499) * 160 + Math.sin(age * 2 + i) * 6, y = 110 + age * 24; if (y < 236) { f.blend(x, y, 0xe44c3c, 0.9); f.blend(x + 1, y, 0xfc8450, 0.9); } });
      if (A.where === 'valley' && n < 36) D.haze(f, t, 138, 160, 0xfffcec, 0.18, 4);
      if (A.where === 'valley' && n >= 36 && n <= 38) D.particles(t, 0.12, 4, (i, age, u) => f.add(h2(i, 500) * 480, 210 - age * 14 - h2(i, 501) * 30, 0.6 * (1 - u), 0.46 * (1 - u), 0.2 * (1 - u)));
    },
  });
})(globalThis.Diorama);
