// Acts 10. A Roman house, dark red, round one square of sky and one pool. An aqueduct striding along a beach. A white housetop over the sea at noon, and
// a sheet as wide as a street let down from heaven with every kind of creature in it. A lane of steps to a blue gate. And the shore of a lake, where
// everything Peter tells about Jesus is seen, hour by hour.
// Its own: the sheet that comes down three times, and light falling through a hole in the roof.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, acts: K } = D;
  const pick = K.pick, two = K.two;
  const STEEL = [0xd8dce4, 0x8c94a8], WHITE = [0xffffff, 0xfcf0cc, 0xe0c48c];
  D.PEOPLE.actsCornelius = { ...D.PEOPLE.haran, hair: [0x8c8084, 0x5c545c], cloth: [0xf8f0e4, 0xd84c48, 0x94303c] };
  D.PEOPLE.actsSoldier = { ...D.PEOPLE.lot, cloth: [0xd85c50, 0xa03840, 0x682430] };
  D.PEOPLE.actsServantA = { ...D.PEOPLE.jabal, cloth: [0x8cb4c4, 0x5c8498, 0x3c5c74] };
  D.PEOPLE.actsServantB = { ...D.PEOPLE.jubal, cloth: [0xc8a878, 0x947450, 0x645040] };
  D.PEOPLE.actsWife = { ...D.PEOPLE.rebekah, cloth: [0xf0c878, 0xc09050, 0x846038] };
  const SKIES = {
    house: { cols: [0x4c9cd4, 0x84c0e0, 0xbce0e8, 0xe8f4e8, 0xfcfcf0], amb: [0.62, 0.52, 0.6] },
    glow: { cols: [0xf4d890, 0xfce4a8, 0xffecc0, 0xfff4d8, 0xffffff], amb: [0.76, 0.62, 0.62] },
    arches: { cols: [0x3c74b8, 0x7cacd0, 0xccd0c8, 0xfcdca4, 0xfff0b8], amb: [1, 0.92, 0.84] },
    roof: { cols: [0x2c7cc4, 0x5ca8dc, 0x9cd0e8, 0xd8f0ec, 0xf8fcf0], amb: [1.06, 1.04, 1] },
    lane: { cols: [0x3c8cc8, 0x78b8dc, 0xbce0e4, 0xf0f0d8, 0xfffce8], amb: [0.96, 0.94, 0.96] },
    dawn: { cols: [0x3c5c9c, 0x8c88b0, 0xe8a49c, 0xfcc888, 0xfff0ac], amb: [0.92, 0.82, 0.82] },
    day: { cols: [0x4898d0, 0x84c0dc, 0xc0e0dc, 0xf0f0d0, 0xfcf8dc], amb: [1.04, 1.02, 0.94] },
    black: { cols: [0x0c0c18, 0x1c1a28, 0x34303c, 0x504850, 0x786460], amb: [0.4, 0.38, 0.5] },
    ember: { cols: [0x202c60, 0x5c4c80, 0xb87080, 0xf8a874, 0xffe094], amb: [0.78, 0.66, 0.74] },
    judge: { cols: [0xe8b868, 0xf8d088, 0xfce0a4, 0xfff0c4, 0xfffce4], amb: [0.94, 0.86, 0.76] },
    seers: { cols: [0x080e30, 0x142458, 0x2c4c88, 0x5478a8, 0x88a4bc], amb: [0.5, 0.56, 0.86] },
  };
  const place = (n) => (n <= 1007 ? 'house' : n === 1008 || n === 1023 || n === 1024 ? 'arches' : n <= 1016 || n === 1019 || n === 1020 ? 'roof' : n <= 1022 ? 'lane' : n >= 1037 && n <= 1043 ? 'shore' : 'house');
  const sky = (n) => ({ house: n >= 1003 && n <= 1006 || n === 1030 || n === 1031 || n >= 1044 && n <= 1046 ? 'glow' : 'house', arches: 'arches', roof: 'roof', lane: 'lane',
    shore: n === 1037 ? 'dawn' : n === 1038 ? 'day' : n === 1039 ? 'black' : n === 1040 ? 'dawn' : n === 1041 ? 'ember' : n === 1042 ? 'judge' : 'seers' })[place(n)];

  // ---- the house: a hole in the roof, and the pool under it
  function paintHouse(k) {
    const L = k.layer(480, 270), R = [0xffb088, 0xe07058, 0xb0443c, 0x7c2c38, 0x501f34, 0x32182c, 0x1e1224], W = [0xfff4dc, 0xe8ccb0, 0xc09c90, 0x8c6c78, 0x5c465c, 0x382c44], G = 0xf4c060;
    const lit = (x, y) => Math.hypot((x - 240) / 210, (y - 150) / 150);
    for (let y = 0; y < 206; y++) for (let x = 0; x < 480; x++) { const px = D.mod(x - 14, 90), edge = px < 4 || px > 85, band = y > 164; let c = R, tone = 0.9 + lit(x, y) * 2.6; if (band) { c = [0x74505c, 0x4c3444, 0x34243a, 0x20182c]; tone = 0.4 + lit(x, y) * 1.6 + (y < 168 ? -1 : 0); } if (edge && !band) { c = [0x4c3444, 0x34243a, 0x20182c]; tone = lit(x, y) * 1.4; } L.put(x, y, (px === 5 || px === 84) && y > 66 && y < 160 ? (lit(x, y) < 0.9 ? G : 0x946440) : pick(c, tone + (vnoise(x / 30, y / 20, 1001) - 0.5) * 0.5, x, y)); }
    // small painted birds and garlands in the panels
    for (let q = 0; q < 6; q++) { const cx = 59 + q * 90 - 90; for (let i = -28; i <= 28; i += 2) L.ellipse(cx + i, 80 + (1 - (i / 28) ** 2) * 9, 2, 2, i % 4 ? 0x6c9c5c : 0xf4c060); L.ellipse(cx, 124, 6, 4, 0xf0dcc0); L.ellipse(cx + 6, 120, 3, 3, 0xf0dcc0); L.rect(cx - 11, 124, 6, 2, 0xc09c90); }
    // a doorway through to a garden, at the back
    for (let y = 92; y < 206; y++) for (let x = 212; x < 269; x++) { const e = x < 217 || x > 263 || y < 98; if (e) L.put(x, y, pick(W, 0.6 + lit(x, y), x, y)); else L.mask[y * L.w + x] = 0; }
    // the ceiling, coffered, with its square of open sky: near edge wider than the far one
    const HY = 118; for (let y = 0; y < 62; y++) for (let x = 0; x < 480; x++) { const z = 118 / (HY - y), u = (x - 240) * z; if (Math.abs(u) > 290) continue; const open = Math.abs(u) < 108 && z > 1.13 && z < 1.72; if (open) { L.mask[y * L.w + x] = 0; continue; } const rim = Math.abs(u) < 118 && z > 1.09 && z < 1.8; const cu = D.mod(u, 34), cz = D.mod(z * 12, 2); L.put(x, y, rim ? pick([0xffd890, 0xd8944e, 0x945c40], 0.7, x, y) : pick([0xc07c58, 0x885044, 0x5c3438, 0x3c2430, 0x261828], 2 + (cu < 5 || cz < 0.34 ? -0.9 : 1) + Math.abs(u) / 260, x, y)); }
    // floor of black and white, and the pool with a marble lip
    for (let y = 204; y < 270; y++) for (let x = 0; x < 480; x++) { const z = 86 / (y - HY), u = (x - 240) * z, q = (Math.floor(u / 17) + Math.floor(z * 17)) % 2, pool = Math.abs(u) < 66 && z > 0.735 && z < 0.87, lip = Math.abs(u) < 73 && z > 0.705 && z < 0.9; if (pool) L.put(x, y, pick([0xccf4f4, 0x78c8d8, 0x3c8cb0, 0x245c88], 1 + (vnoise(x / 18, y / 2.4, 1002) - 0.5) * 2 + (z > 0.83 ? 1 : 0), x, y)); else if (lip) L.put(x, y, pick(W, 0.2 + (z < 0.718 ? 1.3 : 0), x, y)); else L.put(x, y, pick(q ? W : [0x7c6070, 0x54405a, 0x382c44, 0x241c30], 0.5 + lit(x, y) * 1.7, x, y)); }
    // four columns at the corners of it
    for (const [x, w, foot, top] of [[122, 20, 222, 44], [358, 20, 222, 44], [54, 30, 262, 10], [426, 30, 262, 10]]) K.column(L, { x, w, top, foot, cols: [0xfff4dc, 0xf0c8a8, 0xc88878, 0x945060, 0x603450, 0x3c2440], light: x < 240 ? 1 : -1, dark: 0.3 });
    const back = k.layer(80, 120); for (let y = 0; y < 120; y++) for (let x = 0; x < 80; x++) if (y > 62) back.put(x, y, pick([0xb4d878, 0x7cac58, 0x4c7c4c], (y - 62) / 26 + vnoise(x / 8, y / 4, 1003), x, y)); for (const cx of [14, 40, 66]) for (let y = 10; y < 78; y++) { const w = Math.sin((y - 6) / 72 * 3) * 8; for (let d = -w; d <= w; d++) back.put(cx + d, y, pick([0x8cb868, 0x588c50, 0x386448], 1 + d / 7 + vnoise(d, y / 3, 2) * 0.6, d, y)); }
    return { L, back };
  }
  function house(f, s, A, t, v, n) {
    const H = A.house, P = f.at(1), cast = {}, late = n >= 1025, spirit = s.track('spirit', n >= 1044 && n <= 1046 ? 1 : n >= 1047 ? 0.35 : 0, 2), ang = [1003, 1004, 1005, 1006, 1030, 1031].includes(n);
    f.camera(0); f.sunAt = [240, 0, 1]; f.layer(H.back, 0, { x: 200, y: 90 }); f.layer(H.L, 1); f.water(140, 216, 340, 236, 216, 1);
    f.light(240, 214, 130, 0.5 + (ang ? 0.35 : 0) + spirit * 0.5, 1); A.shaftH = s.track('shaftH', ang ? 1 : 0.55 + spirit * 0.5, 2);
    for (let i = 0; i < 9; i++) if (Math.sin(t * 1.7 + i * 2.3) > 0.2) P.rect(178 + i * 13, 220 + (i * 5) % 13, 5, 1, 0xf0fcfc);
    const C = (o) => two({ person: 'actsCornelius', ...o });
    if (n === 1001) { cast.co = C({ x: 172, y: 240, dir: 1 }); for (const [i, x] of [[0, 312], [1, 340]]) cast[`sol${i}`] = two({ person: 'actsSoldier', turban: STEEL, x: K.go(v, 420, x), y: 244 + i * 6, dir: -1, hold: 'staff' }); }
    if (n === 1002) { cast.co = C({ x: 172, y: 242, dir: v < 3 ? -1 : 1, hand: v < 3 ? [9, -14] : [5, -16], look: v > 3 ? 'up' : 'ahead' }); cast.beg = two({ person: 'naomi', x: 136, y: 248, dir: 1, hand: v > 0.8 ? [8, -14] : null }); cast.beg2 = two({ person: 'samuel', x: 104, y: 252, dir: 1 }); cast.wi = two({ person: 'actsWife', x: 316, y: 244, dir: -1, pose: 'kneel', look: 'down' }); cast.ch = { person: 'joseph', x: 344, y: 246, dir: -1, pose: 'kneel', look: 'down' }; }
    if (n >= 1003 && n <= 1006) { cast.co = C({ x: 164, y: 246, dir: 1, pose: n === 1003 && v < 2.4 ? 'kneel' : n === 1004 && v > 1.6 ? 'kneel' : 'stand', look: n === 1003 && v < 1.2 ? 'down' : 'ahead', hand: n === 1004 && v < 1.6 ? [4, -21] : null }); cast.an = two({ person: 'angel', cloth: WHITE, x: 288, y: 240, dir: -1, hand: n === 1004 && v > 2 ? [6, -22] : n === 1005 && v > 0.8 ? [-9, -16] : n === 1006 ? [9, -13] : null, fade: 1.6 }); f.light(288, 206, 110, 0.9, 1); }
    if (n === 1007) { cast.co = C({ x: 190, y: 246, dir: 1, hand: v > 2 ? [8, -15] : null }); [['actsServantA', 268], ['actsServantB', 300], ['actsSoldier', 336]].forEach(([w, x], i) => { cast[`sv${i}`] = two({ person: w, turban: i === 2 ? STEEL : undefined, x: K.go(v, x + 90, x), y: 246 + (i % 2) * 6, dir: -1 }); }); }
    if (late) {
      const G = [['actsWife', 298, 0], ['actsSoldier', 332, 1], ['joseph', 366, 0], ['jacob', 396, 1], ['zilpah', 316, 3], ['isaac', 350, 3]], J = [['cainan', 84], ['eliezer', 56], ['jubal', 112]];
      const lit = (i) => clamp((v - 0.6 - i * 0.5) / 0.8, 0, 1);
      if (n !== 1048 && n !== 1047 || true) G.forEach(([w, x, d], i) => { const on = n === 1044 ? lit(i) : n >= 1045 && n <= 1046 ? 1 : 0; if (n >= 1047 && i < 2) return; cast[`gu${i}`] = two({ person: w, turban: w === 'actsSoldier' ? STEEL : undefined, x: n === 1025 ? x + 14 : x, y: 240 + d * 5, dir: -1, look: on > 0.5 ? 'up' : 'ahead', pose: n === 1033 || n >= 1034 && n <= 1043 ? (i % 2 ? 'kneel' : 'stand') : on > 0.5 || n < 1044 ? 'stand' : 'stand', hand: n === 1046 && i % 2 === 0 ? [6, -19] : on > 0.5 && i % 2 ? [6, -18] : null }); if (on > 0) { for (let j = 0; j < 7 * on; j++) P.glow(x + Math.round(Math.sin(t * 5 + i + j / 2)), 240 + d * 5 - (n < 1044 ? 62 : 63) - j, j < 3 ? [1, 0.95, 0.7] : [1, 0.68, 0.28], 1.2); if (i % 2 === 0) f.light(x, 200, 50, on * 0.7, 1); } });
      J.forEach(([w, x], i) => { cast[`br${i}`] = two({ person: w, x: n === 1025 ? K.go(v, x - 60, x) : x, y: 244 + (i % 2) * 6, dir: 1, hand: n === 1045 && v > 0.6 + i * 0.4 ? [4, -20] : null, look: n === 1045 ? 'ahead' : 'ahead' }); });
      const px = 160; cast.pe = two({ person: 'peter', x: n === 1025 ? K.go(v, 90, px) : px, y: 246, dir: n === 1028 && v < 2 ? -1 : 1, hand: n === 1026 && v > 0.6 ? [9, -13] : n === 1028 && v > 2 ? [8, -16] : n === 1029 ? [7, -13] : n === 1034 ? [6, -20] : n === 1035 ? [9, -15] : n === 1036 ? [5, -22] : n === 1044 ? [7, -17] : n === 1047 && v > 0.6 ? [9, -13] : n === 1048 ? [8, -17] : null, look: n === 1025 && v > 3 ? 'down' : n === 1034 ? 'up' : 'ahead' });
      const cx = n === 1025 ? (v < 2 ? 268 : 206) : n <= 1027 ? 206 : 256;
      if (n <= 1043) cast.co = C({ x: cx, y: 248, dir: n === 1027 ? 1 : -1, pose: (n === 1025 && v > 3.4) || (n === 1026 && v < 1.6) ? 'kneel' : 'stand', look: n === 1025 && v > 3.4 ? 'down' : n === 1030 ? 'ahead' : 'ahead', hand: n === 1027 ? [9, -15] : n === 1029 ? null : n === 1030 && v > 0.6 ? [9, -18] : n === 1032 ? [-8, -15] : n === 1033 ? [8, -13] : n === 1036 ? [4, -15] : null });
      if (n === 1030 || n === 1031) { const k = clamp((v - (n === 1030 ? 1.4 : 0)) / 1.6, n === 1031 ? 1 : 0, 1); D.person(D.scaled(f.at(1, { reveal: k * 0.75, shadow: false }), 208, 214, 2), 208, 214, { who: 'angel', figure: 'vision', cloth: WHITE, dir: 1, hand: n === 1031 ? [6, -22] : [8, -15] }); f.light(208, 180, 90, k, 1); }
      if (n >= 1044 && n <= 1046) { cast.co = C({ x: 262, y: 249, dir: -1, look: 'up', hand: v > 1.4 || n > 1044 ? [7, -20] : null }); }
      if (n >= 1047) { const W = K.wade(f, () => 228), who = n === 1047 ? 'actsCornelius' : 'actsWife', b = clamp((v - 2) / 2.4, 0, 1), under = Math.sin(b * 3.14); K.cast(W, s, A, { [`cw${n}`]: two({ person: who, x: n === 1047 ? K.go(v, 290, 246) : 246, y: Math.round(238 + under * 15), dir: -1, look: under > 0.3 ? 'down' : b > 0.9 ? 'up' : 'ahead', hand: [4, -14] }), bap: two({ person: 'cainan', x: 210, y: 238, dir: 1, hand: [9, -14 + Math.round(under * 5)] }) }, { set: 'wade' }); delete cast.br0; if (n === 1048) cast.co2 = C({ x: 292, y: 250, dir: -1, smile: true, hand: v > 1 ? [9, -13] : null }); }
    }
    K.cast(f, s, A, cast);
  }

  // ---- the aqueduct
  function paintArches(k) {
    const L = k.layer(900, 200), sand = k.layer(560, 80), C = [0xfff0c8, 0xf4cc98, 0xd0987c, 0x9c6c70, 0x685068];
    // it comes from far off on the left, growing as it comes
    const at = (x) => { const u = x / 900; return { top: lerp(118, 3, u ** 1.5), foot: lerp(146, 196, u ** 1.2) }; };
    let x0 = 6; const bays = []; while (x0 < 900) { const w = 12 + (x0 / 900) ** 1.3 * 118; bays.push([x0, w]); x0 += w; }
    for (const [bx, w] of bays) for (let x = Math.round(bx); x < bx + w && x < 900; x++) { const { top, foot } = at(x), h = foot - top, u = (x - bx) / w; for (let y = Math.max(0, Math.round(top)); y < foot; y++) { const p = (y - top) / h, hw = 0.34, sp = 0.3 + 0.0, dx = Math.abs(u - 0.5), open = p > 0.2 && (p > 0.42 ? dx < hw : (dx / hw) ** 2 + ((0.42 - p) / 0.22) ** 2 < 1); if (open) continue; const side = u > 0.5 + hw - 0.02 ? 0 : u < 0.5 - hw && u > 0.5 - hw - 0.07 ? 1.6 : 0; const cs = Math.max(3, h / 14); L.put(x, y, pick(C, 0.7 + side + (p < 0.04 ? -0.8 : p > 0.1 && p < 0.13 ? 1.2 : 0) + ((y - top) % cs < 1 ? 0.6 : 0) + (h2(Math.floor((x + Math.floor((y - top) / cs) * 5) / (cs * 2)), Math.floor((y - top) / cs)) - 0.5) * 0.8 + (vnoise(x / 9, y / 7, 1011) - 0.5) * 0.6 + p * 0.5, x, y)); } }
    D.paintLand(sand, { top: 190, line: (x) => 194 + Math.sin(x / 70) * 3, bottom: 270, seed: 1012, swell: 1.3, cols: [0xfff4d0, 0xf8dca4, 0xe0b880, 0xb88c68, 0x8c6860], over: (x, y, p) => D.trail(x, y, 240 + Math.sin(x / 80) * 4, 6 + p * 5, [0xfffae4, 0xf0d0a0], 1013), marks: [['ripple', 6, [0xfffae8, 0xe4bc88, 0xb08468]], ['grass', 3, [0xd8e098, 0xa0b068, 0x687c54]], ['stone', 0.8, [0xffffff, 0xd8c4b4, 0x8c7c7c]]] });
    return { L, sand };
  }
  function arches(f, s, A, t, v, n) {
    const R = A.arches, P = f.at(1), cast = {}, north = n !== 1008;
    f.camera(0); D.shine(f, 96, 96, { r: 14, halo: 190 }); D.drawSea(f, t, 138, [0xfffcec, 0xa4e0e4, 0x4ca4c8, 0x2874a8], 0.35); D.flock(P, t, 6, 80, 0xffffff);
    f.layer(R.L, 1, { x: -400, y: 24 }); f.layer(R.sand, 1, { x: -40, y: 190 });
    const crew = n === 1008 ? [['actsServantA', 0], ['actsServantB', 1], ['actsSoldier', 2]] : [['actsServantA', 0], ['peter', 1], ['actsServantB', 2], ['cainan', 3], ['actsSoldier', 4], ['eliezer', 5], ['jubal', 6]];
    crew.forEach(([w, i]) => { const x = n === 1008 ? K.go(v, 330 - i * 38, 176 - i * 38) : n === 1023 ? K.go(v, 60 + i * 34, 150 + i * 36) : K.go(v, 110 + i * 34, 190 + i * 30); cast[`${n === 1008 ? 'go' : 'ret'}${i}`] = two({ person: w, turban: w === 'actsSoldier' ? STEEL : undefined, x, y: 246 + (i % 2) * 6, dir: n === 1008 ? -1 : 1, hold: i === 0 ? 'staff' : undefined }); });
    if (n === 1024) { f.light(440, 120, 80, 0.3, 1); [['actsCornelius', 452], ['actsWife', 428]].forEach(([w, x], i) => { cast[`wt${i}`] = two({ person: w, x, y: 244 + i * 7, dir: -1, hand: i === 0 && v > 1.6 ? [8, -19] : null }); }); crew.forEach(([, i]) => { cast[`ret${i}`].x = K.go(v, 60 + i * 30, 146 + i * 34); }); }
    f.light(200, 220, 90, 0.2, 1); K.cast(f, s, A, cast); D.windGrass(P, t, [0, 480, 200, 266], [0xf4f0b8, 0xb8bc78], { count: 50, seed: 1014 });
  }

  // ---- the housetop
  function paintRoof(k) {
    const L = k.layer(480, 100), town = k.layer(300, 110), C = [0xffffff, 0xf4f4f8, 0xd4dcec, 0xa8b8d8, 0x7c90bc, 0x586ca0];
    D.paintVillage(town, { x0: 6, x1: 290, base: (x) => 104 - 46 * (1 - x / 290) ** 1.4, cols: C.slice(0, 4), rows: 5, seed: 1021, lit: 0 }); for (let y = 70; y < 110; y++) for (let x = 0; x < 290; x++) if (y > 104 - 46 * (1 - x / 290) ** 1.4) town.put(x, y, pick(C, 1 + (h2(Math.floor(x / 13), Math.floor(y / 9)) - 0.4) * 2.4, x, y));
    K.paving(L, { y0: 14, cols: C, rows: 5, wide: 44, seed: 1022, shade: (x, p) => 0.2 + p * 0.5 }); for (let x = 0; x < 480; x++) for (let y = 0; y < 16; y++) L.put(x, y, pick(C, y < 3 ? 0 : 1.2 + (y > 12 ? 1 : 0) + (x % 30 < 1 ? 0.5 : 0), x, y));
    for (const [cx, r, h] of [[44, 13, 26], [70, 10, 20]]) for (let y = 0; y < h; y++) { const w = r * (0.6 + 0.4 * Math.sin(y / h * 3.1)); for (let d = -w; d <= w; d++) L.put(cx + d, 60 - h + y, pick([0xf4b088, 0xc87c58, 0x945048, 0x60343c], 1 + d / r * 1.2, d, y)); }
    return { L, town };
  }
  function sheet(f, P, t, cx, y, k, show) {
    // a great cloth held by its four corners, hollow with the weight in it
    const Q = f.at(1, { reveal: show }), W = Math.round(150 * k), C = [0xffffff, 0xf8fcff, 0xdce8f8, 0xb4c8e8, 0x8ca4d0], back = (x) => y - 30 + Math.abs(x / W) ** 2 * -10 + Math.sin(x / 9 + t) * 0.8, front = (x) => y + 34 * (1 - (x / W) ** 2) ** 0.6 - 6;
    for (const [dx, dy, far] of [[-W, -40, 0], [W, -40, 0], [-W * 0.72, -46, 1], [W * 0.72, -46, 1]]) for (let j = 0; j < 300; j++) { const yy = y + dy - j; if (yy < 0) break; Q.put(cx + dx + dx * j / 900, yy, far ? 0xd0dcf0 : 0xffffff); }
    for (let x = -W; x <= W; x++) { const b = back(x), lift = Math.abs(x / W) ** 4 * 34; for (let yy = b - lift * 0.3; yy < y + 14 * (1 - (x / W) ** 2); yy++) Q.put(cx + x, yy, pick(C, 1.4 + Math.cos(x / 11) * 0.8 + (yy - b) / 26, x, yy)); }
    // the creatures
    const S = (kind, dx, dy, o = {}) => D.creature(D.scaled(Q, cx + dx * k, y + dy, 2), kind, Math.round(cx + dx * k), y + dy, { dir: o.dir || 1, pose: o.pose, frame: Math.floor(t * 1.2 + dx) % 3 ? 0 : 1 });
    D.camel(Q, Math.round(cx - 76 * k), y - 4, { dir: 1, pose: 'stand' }); S('ox', 66, -6, { dir: -1 }); S('deer', -22, -8); S('donkey', 24, -8, { dir: -1 }); S('lion', 104, 0, { dir: -1, pose: 'rest' }); S('goat', -112, 0); S('sheep', -44, 4, { dir: -1 }); S('rabbit', 2, 8); S('goat', 44, 6); S('rabbit', 84, 10, { dir: -1 }); S('lizard', -84, 10); S('lizard', 24, 14, { dir: -1 });
    for (let i = 0; i < 6; i++) D.bird(Q, Math.round(cx + Math.sin(t * 0.7 + i * 1.1) * 110 * k), Math.round(y - 52 - (i % 3) * 11 + Math.cos(t + i) * 4), { frame: t * 3 + i, dir: Math.cos(t * 0.7 + i * 1.1) > 0 ? 1 : -1, color: i % 2 ? 0x6c5c74 : 0xffffff });
    for (let x = -W; x <= W; x++) { const fr = front(x), top = y + 6 - (x / W) ** 2 * 34 + Math.sin(x / 14) * 2; for (let yy = top; yy < Math.max(top + 5, fr); yy++) Q.put(cx + x, yy, yy < top + 2 ? 0xffffff : pick(C, 1 + Math.cos(x / 13 + (yy - top) / 14) * 0.9 + (yy - top) / 22 + Math.abs(x / W) * 0.6, x, yy)); }
    f.light(cx, y - 10, 170, 0.35 * show, 1);
  }
  function roof(f, s, A, t, v, n) {
    const R = A.roof, P = f.at(1), cast = {}; f.camera(0); D.shine(f, 74, 40, { r: 11, halo: 170 }); D.drawSea(f, t, 156, [0xffffff, 0x8ce4ec, 0x30a4d4, 0x1470b0], 0.3);
    for (const [x, y] of [[260, 162], [430, 170]]) { const X = x + Math.round(Math.sin(t * 0.08 + x) * 8); P.poly([[X, y - 16], [X, y], [X + 11, y]], 0xffffff); P.rect(X - 6, y + 1, 19, 2, 0x946450); }
    f.layer(R.town, 1, { x: -60, y: 106 }); D.flock(P, t, 6, 110, 0xffffff); f.layer(R.L, 1, { y: 196 });
    // the opening in the sky, and what comes out of it
    const seen = n >= 1011 && n <= 1016; A.gap = s.track('gap', seen ? 1 : 0, 2);
    let y = null; if (n === 1011) y = lerp(-60, 132, D.ease ? D.ease(clamp((v - 0.8) / 6, 0, 1)) : clamp((v - 0.8) / 6, 0, 1)); else if (n >= 1012 && n <= 1015) y = 132 + Math.sin(t * 0.8) * 2; else if (n === 1016) y = v < 1.6 ? lerp(132, -70, v / 1.6) : v < 3.4 ? lerp(-70, 120, (v - 1.6) / 1.8) : lerp(120, -90, clamp((v - 3.8) / 3, 0, 1));
    if (y !== null && y > -70) sheet(f, P, t, 262, Math.round(y), 0.96, 1);
    const X = 132; cast.rp = two({ person: 'peter', x: n === 1009 ? K.go(v, 60, X) : X, y: 248, dir: 1, pose: n === 1009 && v > 3 ? 'kneel' : n === 1010 ? (v > 3 ? 'sit' : 'kneel') : n === 1013 && v > 1.6 ? 'stand' : n === 1014 || n === 1015 || n === 1020 && v > 1.4 ? 'stand' : n >= 1016 && n <= 1019 ? 'sit' : 'sit', look: n === 1009 || n === 1019 && v < 2 || n === 1016 && v > 5 ? (n === 1009 ? 'down' : 'ahead') : n === 1010 ? (v > 3 ? 'up' : 'down') : seen ? 'up' : 'ahead', hand: n === 1009 && v > 3 ? [6, -15] : n === 1010 && v < 3 ? [4, -10] : n === 1014 && v > 0.5 ? [9, -20] : n === 1015 ? [4, -15] : n === 1012 && v > 1 ? [5, -18] : n === 1019 ? [4, -19] : null });
    if (n === 1020) cast.rp.x = v > 2.6 ? 90 : X;
    if (n === 1010) { cast.cook = { person: 'zilpah', x: 420, y: 224, dir: -1, pose: 'kneel', look: 'down' }; D.fire(P.as('fire'), t, 402, 224, 4, 9, 1); P.ellipse(402, 212, 7, 4, 0x4c3440); f.light(402, 218, 40, 0.5, 1); }
    f.light(X, 220, 60, n === 1019 ? 0.8 : 0.2, 1); A.talk = s.track('talk', n === 1019 || n === 1020 ? 1 : n === 1013 || n === 1015 ? 0.6 : 0, 2); K.cast(f, s, A, cast);
  }

  // ---- the lane to the tanner's gate
  function paintLane(k) {
    const L = k.layer(480, 270), C = [0xffffff, 0xf0f4fc, 0xc8d8f0, 0x98b0d8, 0x6c88bc, 0x4c669c], gap = (y) => [150 + (y > 90 ? 0 : (90 - y) * 0.1), 232];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) { const [a, b] = gap(y), step = y > 150; if (x > a && x < b) { if (step) { const q = Math.pow((y - 150) / 120, 0.75) * 9, r = Math.floor(q); L.put(x, y, pick(C, (q - r > 0.6 ? 2.6 : 0.6) + r * 0.05, x, y)); } continue; } const left = x <= a, base = 214; if (y < base) L.put(x, y, pick(C, (left ? 1.9 + (a - x) / 130 : 0.7 + (x - b) / 300) + (vnoise(x / 40, y / 30, 1031) - 0.5) * 0.5 + (left ? x > a - 3 ? -1.2 : 0 : x < b + 3 ? 0.8 : 0) + (y > 200 ? 0.6 : 0), x, y)); else { const p = (y - base) / 56, u = (x - 240) / (0.6 + p), r = Math.floor(Math.sqrt(p) * 5); L.put(x, y, pick(C, 0.9 + p * 0.5 + (D.mod(u + r * 15, 34) < 1.4 || Math.sqrt(p) * 5 - r < 0.1 ? 0.9 : 0) + (h2(Math.floor((u + r * 15) / 34), r) - 0.5) * 0.6, x, y)); } }
    // the blue gate in the right-hand wall
    for (let y = 118; y < 214; y++) for (let x = 300; x < 372; x++) { const d = K.arch(336, 27, 146, 214, 27)(x, y); if (d < 0) L.put(x, y, pick([0x5cc0e0, 0x2c88c0, 0x1c5c98, 0x183c70], 0.9 + (D.mod(x - 336, 13) < 1 ? 1.3 : 0) + ((y - 150) % 26 < 3 ? -0.7 : 0) + (vnoise(x / 2, y / 11, 3) - 0.5) + (Math.abs(x - 336) < 1 ? 1.5 : 0), x, y)); else if (d < 6) L.put(x, y, pick(C, d > 4.5 ? 2.6 : 0, x, y)); }
    for (const [x, y] of [[266, 84], [406, 92], [60, 70]]) { L.rect(x, y, 17, 25, 0x1c5c98); L.rect(x + 8, y, 1, 25, 0x5cc0e0); L.rect(x - 2, y + 25, 21, 3, 0xffffff); }
    // hides pegged out to dry on the left-hand wall
    for (const [x, y, c] of [[26, 132, 0xc08050], [70, 124, 0x945c40], [110, 134, 0xd8a870]]) L.poly([[x, y], [x + 9, y + 5], [x + 21, y + 3], [x + 30, y - 2], [x + 27, y + 20], [x + 33, y + 44], [x + 21, y + 40], [x + 14, y + 52], [x + 9, y + 41], [x - 3, y + 46], [x + 3, y + 22]], (a, b) => D.mixc(c, 0x3c2030, clamp((vnoise(a / 6, b / 6, 1032) - 0.35) * 0.8, 0, 0.5)));
    return { L, vine: (() => {
      // a creeper that comes up beside the gate and spills along over it
      const V = k.layer(150, 150);
      const path = (u) => (u < 0.45 ? [112 + Math.sin(u * 14) * 3, 146 - u * 240] : [112 - (u - 0.45) * 170, 38 - Math.sin((u - 0.45) * 4) * 14]);
      for (let i = 0; i < 300; i++) { const [x, y] = path(i / 300); V.rect(x, y, 3, 2, 0x7c5848); }
      for (let i = 0; i < 420; i++) { const u = 0.2 + h2(i, 1033) * 0.8, [x, y] = path(u), r = u < 0.4 ? 9 : 17, X = x + (h2(i, 1034) - 0.5) * r * 2, Y = y + (h2(i, 1035) - 0.4) * r * 1.5; V.ellipse(X, Y, 3, 2, i < 150 ? [0x5c8c58, 0x3c6448][i % 2] : [0xff9cc8, 0xf05ca4, 0xc03c84][(i + (Y > y ? 1 : 0)) % 3]); }
      return V;
    })() };
  }
  function lane(f, s, A, t, v, n) {
    const P = f.at(1), cast = {}, open = s.track('blueGate', n === 1021 || n === 1022 ? 1 : 0, 1.4); f.camera(0); D.shine(f, 196, 60, { r: 10, halo: 130 }); D.drawSea(f, t, 126, [0xffffff, 0x8ce4ec, 0x30a4d4, 0x1470b0], 0.3); f.layer(A.lane.L, 1);
    // magenta flowers over the gate
    f.layer(A.lane.vine, 1, { x: 270, y: 68 });
    if (open > 0.02) for (let y = 118; y < 214; y++) for (let x = 309; x < 309 + 54 * open; x++) if (K.arch(336, 27, 146, 214, 27)(x, y) < 0) P.put(x, y, pick([0x54709c, 0x3c5484, 0x283c68], 1 + (y - 140) / 60, x, y));
    [['actsServantA', 258], ['actsServantB', 226], ['actsSoldier', 192]].forEach(([w, x], i) => { cast[`v${i}`] = two({ person: w, turban: i === 2 ? STEEL : undefined, x: n === 1017 ? K.go(v, x - 90, x) : x + (n >= 1021 ? 8 : 0), y: 244 + (i % 2) * 7, dir: 1, look: n === 1018 ? 'up' : 'ahead', hand: n === 1017 && i === 0 && v > 3.6 ? [9, -18] : n === 1018 && i === 0 ? [7, -21] : n === 1022 && (i === 0 && v > 0.6 || i === 2 && v > 3) ? [8, -15] : null, hold: i === 2 ? 'staff' : undefined }); });
    if (n >= 1021) { cast.gp = two({ person: 'peter', x: n === 1021 ? K.go(v, 336, 318) : 318, y: Math.round(s.track('gpY', n === 1021 && v < 1 ? 222 : 242, 1.4)), dir: -1, hand: n === 1021 && v > 2 ? [4, -15] : n === 1022 && v > 4 ? [-7, -14] : null, fade: 0.8 }); f.light(318, 214, 60, 0.3, 1); }
    K.cast(f, s, A, cast);
  }

  // ---- the lake shore
  const BEACH = (x) => 222 - 14 * Math.sin((x + 20) / 150) + Math.sin(x / 26) * 1.5;
  function paintShore(k) {
    const hills = k.layer(560, 110), sand = k.layer(560, 80), knoll = k.layer(220, 110), clouds = k.layer(480, 170);
    D.paintRange(hills, { ridge: (x) => 84 - 40 * Math.exp(-(((x - 150) / 110) ** 2)) - 54 * Math.exp(-(((x - 440) / 100) ** 2)) + Math.sin(x / 19) * 2, cols: [0xccc4d4, 0xa49cbc, 0x807ca4, 0x646890], grain: 24, seed: 1041 });
    D.paintLand(sand, { top: 196, line: (x) => BEACH(x - 40), bottom: 272, seed: 1042, cols: [0xfff0cc, 0xe8cca0, 0xbca07c, 0x88785c, 0x5c6450], marks: [['stone', 8, [0xffffff, 0xd0c0b4, 0x7c7480]], ['grass', 6, [0xe8eca4, 0x9cb06c, 0x5c7450]]] });
    D.paintRange(knoll, { ridge: (x) => 100 - 74 * Math.exp(-(((x - 110) / 62) ** 2)), cols: [0x94907c, 0x6c6c68, 0x4c5058, 0x343a48], grain: 24, seed: 1043 });
    const balls = []; for (let i = 0; i < 230; i++) { const side = i % 2 ? 1 : -1, w = h2(i, 1045), y = h2(i, 1046); balls.push([240 + side * (62 + w * 190 - y * 14), 30 + y * 112 - w * 18, 7 + h2(i, 1044) * 13]); } K.billow(clouds, balls, [0xffffff, 0xfffaec, 0xfff0d0, 0xf8dcb4, 0xe8bc98], 0, -0.8);
    return { hills, sand, knoll, clouds };
  }
  function shore(f, s, A, t, v, n) {
    const S = A.shore, P = f.at(1), cast = {}, X = 240; f.camera(0);
    if (n === 1039) D.overcast(f); else if (n === 1043) { D.drawStars(f, t, A.stars, 1); D.moon(f, 392, 54, 1, 13); } else if (n !== 1042) D.shine(f, n === 1038 ? 110 : 262, n === 1038 ? 50 : n === 1040 ? lerp(166, 128, clamp(v / 6, 0, 1)) : 136, { r: n === 1040 ? 20 : 13, halo: n === 1040 ? 240 : 170 });
    if (n !== 1042) f.layer(S.hills, 0.2, { x: -40, y: 68 }); if (n === 1042) f.layer(S.clouds, 0, { y: 0 });
    const cols = n === 1039 ? [0x9c98a0, 0x54586c, 0x343c54, 0x20283c] : n === 1041 ? [0xffe0a8, 0xe89880, 0x8c6890, 0x4c4c80] : n === 1043 ? [0xdce8fc, 0x6484b8, 0x304c88, 0x1a2c60] : n === 1038 ? [0xffffff, 0x9ce0e4, 0x48a0c4, 0x2870a0] : [0xfff4d0, 0xf0b898, 0x8c84a8, 0x4c6490];
    D.drawSea(f, t, 150, cols, n === 1039 ? 0.6 : 0.2);
    if (n === 1039) { f.layer(S.knoll, 1, { x: 130, y: 100 }); const Q = P.as('cross'); for (let j = 0; j < 58; j++) Q.rect(239, 130 - j, 4, 1, j % 11 === 5 ? 0x5c4840 : 0x30242c); Q.rect(220, 84, 42, 4, 0x30242c); Q.rect(220, 84, 42, 1, 0x74605c); }
    f.layer(S.sand, 1, { x: -40, y: 196 });
    if (n === 1037) { const W = K.wade(f, () => 200), b = clamp((v - 1.6) / 2.6, 0, 1), under = Math.sin(b * 3.14); K.cast(W, s, A, { jb: two({ person: 'baptist', x: 206, y: 214, dir: 1, hand: [9, -14 + Math.round(under * 5)] }), jj: two({ person: 'jesus', x: 240, y: Math.round(214 + under * 15), dir: -1, look: b > 0.9 ? 'up' : 'ahead', hand: [4, -14] }) }, { set: 'wade' }); f.light(238, 180, 90, b * 0.9, 1); K.crowd(f, s, A, 'bank', 16, [[80, 242, 90, 20], [390, 240, 90, 20]], (i) => ({ dir: i % 2 ? -1 : 1 })); } else K.crowd(f, s, A, 'bank', 16, n === 1038 ? [[330, 240, 90, 24], [390, 246, 70, 20]] : null, { dir: -1 });
    if (n === 1038) { const g = clamp((v - 0.3) / 7, 0, 1); cast.js = two({ person: 'jesus', x: K.go(v, 120, 250), y: 246, dir: 1, hand: v > 4.6 ? [9, -14] : null }); [['ruth', 170, 1.6], ['samuel', 210, 2.8], ['lamech2', 284, 5]].forEach(([w, x, at], i) => { cast[`hl${i}`] = two({ person: w, x, y: 252 - (i % 2) * 6, dir: i === 2 ? -1 : 1, pose: v > at ? 'stand' : 'sit', look: 'up', hand: v > at + 0.4 ? [6, -20] : null }); }); f.light(120 + g * 130, 220, 80, 0.5, 1); }
    if (n === 1039) { [['peter', 128, 1], ['john', 100, 1], ['mary', 156, 1]].forEach(([w, x, d], i) => { cast[`wx${i}`] = two({ person: w, x, y: 246 + (i % 2) * 5, dir: d, look: v > 2 ? 'down' : 'up' }); }); f.light(130, 222, 70, 0.8, 1); f.light(240, 100, 70, 0.4, 1); }
    if (n === 1040) { cast.ri = two({ person: 'jesus', cloth: [0xffffff, 0xf8ecd4, 0xdcc498], x: 262, y: 236, dir: -1, hand: v > 3 ? [7, -13] : null, fade: 2 }); f.light(262, 200, 130, clamp(v / 3, 0, 1), 1); }
    if (n === 1041) { cast.ri2 = two({ person: 'jesus', cloth: [0xffffff, 0xf8ecd4, 0xdcc498], x: 258, y: 240, dir: -1, pose: 'sit', held: (Q, x, y) => { Q.ellipse(x, y, 6, 3, 0xe8b070); } }); [['peter', 186], ['john', 154], ['andrew', 306], ['james', 340]].forEach(([w, x], i) => { cast[`bf${i}`] = two({ person: w, x, y: 244 + (i % 2) * 6, dir: x < 258 ? 1 : -1, pose: 'sit', hand: v > 1 + i * 0.6 ? [6, -12] : null, smile: true }); }); D.fire(P.as('fire'), t, 222, 250, 8, 14, 1); f.light(222, 238, 120, 0.9, 1); }
    if (n === 1042) { D.person(D.scaled(f.at(1, { shadow: false }), 240, 150, 2), 240, 150, { who: 'jesus', cloth: [0xffffff, 0xf8ecd4, 0xdcc498], figure: 'jesus', dir: 1, hand: v > 1 ? [8, -16] : null }); f.light(240, 122, 110, 0.35, 1); K.crowd(f, s, A, 'all', 44, [[90, 240, 130, 30], [240, 246, 120, 24], [390, 240, 130, 30]], (i) => ({ dir: i % 3 === 0 ? 1 : i % 3 === 2 ? -1 : i % 2 ? 1 : -1, look: 'up', pose: i % 4 === 0 ? 'kneel' : 'stand' })); } else K.crowd(f, s, A, 'all', 44, null);
    if (n === 1043) ['moses', 'samuel', 'david', 'elijah', 'jonah', 'jared'].forEach((w, i) => { const x = 60 + i * 72; if (v > 0.2 + i * 0.6) { cast[`pr${i}`] = two({ person: w, x, y: 244 + (i % 2) * 6, dir: 1, held: (Q, a, b) => { Q.rect(a - 6, b - 4, 14, 8, 0xfff0d0); Q.rect(a - 8, b - 5, 3, 10, 0xd8a068); Q.rect(a + 7, b - 5, 3, 10, 0xd8a068); }, look: 'ahead', fade: 0.8 }); f.light(x, 216, 40, 0.6, 1); } });
    K.cast(f, s, A, cast);
  }

  K.scene({
    id: 'acts-cornelius',
    verses: {
      '10:1': 'A Roman house at Caesarea, dark red round one square of sky. Cornelius, a centurion, stands by the pool, and two soldiers report.',
      '10:2': 'He puts money in a poor woman’s hand, then turns to pray. His whole house prays with him.',
      '10:3': 'At three in the afternoon the light grows, and an angel stands across the water. Cornelius!',
      '10:4': 'He throws up his hand, and sinks down. God has heard your prayers, says the angel, and seen what you give.',
      '10:5': 'The angel points away to the south. Send to Joppa, for a man called Peter.',
      '10:6': 'He’s staying with a tanner, in a house by the sea.',
      '10:7': 'The angel is gone. Cornelius calls two servants, and a soldier he trusts.',
      '10:8': 'They set off along the shore, under the great arches that bring the water.',
      '10:9': 'Noon at Joppa. Peter comes up on a white roof above the sea, and kneels to pray.',
      '10:10': 'He’s hungry. Someone is cooking at the far end of the roof. He sits, and his eyes go up.',
      '10:11': 'Heaven opens, and a great sheet comes down out of it, held by its four corners.',
      '10:12': 'It’s full of animals: camel, ox and lion, rabbits, lizards, birds.',
      '10:13': 'Get up, Peter, says a voice. Kill and eat. He gets up.',
      '10:14': 'Peter pushes it away with his hand. No, Lord! I’ve never eaten anything unclean.',
      '10:15': 'What God has made clean, don’t you call dirty.',
      '10:16': 'Up it goes, and down again, and up, three times over, and then the sky is empty.',
      '10:17': 'Down in the lane three strangers come up the steps to a blue gate, and knock.',
      '10:18': 'They call up at the window. Is there a Simon Peter here?',
      '10:19': 'He’s still sitting there, puzzling. Three men are looking for you, says the Spirit.',
      '10:20': 'He gets up and goes to the stair. Go with them, and don’t be afraid. I sent them.',
      '10:21': 'The gate opens. I’m the man you want, he says. Why have you come?',
      '10:22': 'They tell him about Cornelius, and the angel who told him to send for Peter.',
      '10:23': 'Next morning they’re all on the shore road together, Peter and the strangers and six friends from Joppa.',
      '10:24': 'Where the arches reach the city, Cornelius is out waiting for them, with his family.',
      '10:25': 'As Peter comes in, the centurion drops to his knees in front of him.',
      '10:26': 'Peter lifts him up. Stand up. I’m only a man myself.',
      '10:27': 'Cornelius shows him the room, and it’s full of people.',
      '10:28': 'You know I’m not supposed to be here, Peter says. But God has shown me not to call anyone unclean.',
      '10:29': 'So I came as soon as you asked. What do you want with me?',
      '10:30': 'Four days ago, says Cornelius, I was praying here; and he points to where the shining man stood.',
      '10:31': 'For a moment they can almost see him there. God has heard you, Cornelius.',
      '10:32': 'He told me to send to Joppa for you.',
      '10:33': 'And you came. Now we’re all here before God, to hear what he has told you. Some of them kneel.',
      '10:34': 'Peter looks up through the open roof. Now I see it. God has no favourites.',
      '10:35': 'He holds out his hand to them all. In every nation he welcomes those who fear him.',
      '10:36': 'His hand goes higher: peace, through Jesus Christ, and he is Lord of everyone.',
      '10:37': 'You’ve heard how it began: a lake at sunrise, and John baptizing.',
      '10:38': 'How Jesus went along the shore doing good, and people got up well behind him as he passed.',
      '10:39': 'We saw it all. And we saw them kill him, on a cross under a black sky.',
      '10:40': 'On the third day the sun came up, and he was standing on the shore.',
      '10:41': 'Not everybody saw him. We did. We sat round a fire and ate with him.',
      '10:42': 'He told us to tell everyone: he is the judge of the living and the dead.',
      '10:43': 'One by one under the moon the prophets stand with their scrolls, and all of them speak of him.',
      '10:44': 'Peter is still talking when light pours through the roof, and a flame stands over one Roman after another.',
      '10:45': 'The men who came with him put their hands to their heads. Even on these people!',
      '10:46': 'Hands go up, and they praise God in languages they never knew.',
      '10:47': 'Who can keep them from the water now? Cornelius goes down into his own pool.',
      '10:48': 'His wife comes after him, and then the rest. Stay with us a few days, they say.',
    },
    skies: SKIES, sky, place,
    places: { house: { horizon: 110, draw: house }, arches: { horizon: 138, draw: arches }, roof: { horizon: 156, draw: roof, wash: 0.3 }, lane: { horizon: 126, draw: lane }, shore: { horizon: 150, draw: shore } },
    setup: (k) => ({ house: paintHouse(k), arches: paintArches(k), roof: paintRoof(k), lane: paintLane(k), shore: paintShore(k) }),
    post(f, s, A, t, v, n, where) {
      if (where === 'house') D.shaft(f, t, 240, 236, A.shaftH * 0.9, { spread: 90, lean: 20, color: 0xfff4d4 });
      if (where === 'roof') { if (A.gap > 0.02) D.shaft(f, t, 262, 200, A.gap * 0.7, { spread: 150, lean: 0, color: 0xfffff0 }); if (A.talk > 0.02) D.shaft(f, t, 132, 248, A.talk * 0.6, { spread: 24, lean: 20, color: 0xfff8d8 }); }
      if (where === 'shore' && n === 1042) D.shaft(f, t, 240, 240, 0.8, { spread: 130, lean: 0, color: 0xfff4c8 });
    },
  });
})(globalThis.Diorama);
