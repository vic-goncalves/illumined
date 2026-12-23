// John 9. The dyers' lane, with long wet cloths hung over it: first as it is to a man who was born blind, without a colour in it and
// nearly dark; then the pool of Siloam, where colour comes out from his face like a ring; then the lane again, all of it. A room behind a
// wooden lattice, its light in stars on the floor. Its own: the same lane drained and in full colour, and the colour going out at the end.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const placeOf = (n) => (n <= 6 ? 'lane' : n === 7 ? 'pool' : n <= 12 || n >= 35 ? 'lane' : 'room');

  D.PEOPLE.bornMan = { ...D.PEOPLE.jubal, cloth: [0xd8c8a4, 0xa48c70, 0x685850] };
  D.PEOPLE.bornFather = { ...D.PEOPLE.noah, cloth: [0xb8a088, 0x806854, 0x504440] };
  D.PEOPLE.bornMother = { ...D.PEOPLE.naomi, cloth: [0xa89cb4, 0x70647c, 0x463e54] };
  D.PEOPLE.bornElder = { ...D.PEOPLE.haran, cloth: [0x7c98c8, 0x465c98, 0x2a3864] };
  D.PEOPLE.bornScribe = { ...D.PEOPLE.bethuel, cloth: [0xdc9464, 0xa05844, 0x603438] };
  D.PEOPLE.bornRuler = { ...D.PEOPLE.terah, cloth: [0xbc88b4, 0x7c4c80, 0x482e54] };
  const WHITE = [0xffffff, 0xd4ccd8];

  const SKIES = {
    blind: { cols: [0x14161c, 0x181a20, 0x1c1e24, 0x202228, 0x24262c], amb: [0.4, 0.43, 0.5] },
    lane: { cols: [0x3c9cd8, 0x78c0e0, 0xb4e0e8, 0xe4f4e4, 0xfcfce8], amb: [1.04, 1, 0.94] },
    pool: { cols: [0x1c80d4, 0x4ca8e4, 0x84ccf0, 0xbce8f0, 0xecf8e8], amb: [1.08, 1.06, 1] },
    room: { cols: [0x64b4dc, 0x94d0e4, 0xc4e8e4, 0xf0f8dc, 0xfffce0], amb: [0.95, 0.92, 0.96] },
    roomLate: { cols: [0x9c5c84, 0xdc7c6c, 0xfcac64, 0xffd880, 0xfff0b0], amb: [0.94, 0.72, 0.72] },
    ash: { cols: [0x686870, 0x80808a, 0x9898a0, 0xacacb4, 0xc0c0c6], amb: [0.86, 0.86, 0.92] },
    evening: { cols: [0x4c4c94, 0x9c6ca0, 0xe89c98, 0xffcc90, 0xffeab0], amb: [0.98, 0.82, 0.84] },
  };
  const skyOf = (n) => (n <= 6 ? 'blind' : n === 7 ? 'pool' : n <= 12 ? 'lane' : n >= 35 ? 'evening' : n >= 28 ? 'roomLate' : 'room');

  // The frame with the colour gone out of it: the same drawing, every tone of it grey.
  const greyed = (c) => { const [r, g, b] = D.rgb(c), l = r * 0.34 + g * 0.5 + b * 0.16; return [l * 0.86 + r * 0.05, l * 0.9 + g * 0.05, l * 1.04 + b * 0.05]; };
  const copies = new Map();
  function greyLayer(L) { if (!copies.has(L)) { const C = Object.assign(Object.create(Object.getPrototypeOf(L)), L); C.alb = L.alb.slice(); for (let p = 0; p < L.mask.length; p++) if (L.mask[p]) { const q = greyed([L.alb[p * 3], L.alb[p * 3 + 1], L.alb[p * 3 + 2]]); C.alb[p * 3] = q[0]; C.alb[p * 3 + 1] = q[1]; C.alb[p * 3 + 2] = q[2]; } copies.set(L, C); } return copies.get(L); }
  function greyPainter(P) {
    const fix = (c) => (typeof c === 'function' ? (x, y) => greyed(c(x, y)) : greyed(c));
    const G = D.shapes({ put: (x, y, c) => { c = typeof c === 'function' ? c(Math.round(x), Math.round(y)) : c; P.put(x, y, fix(c)); }, glow: (x, y, c, k) => P.glow(x, y, fix(c), k) });
    if (P.as) G.as = (name) => greyPainter(P.as(name)); if (P.shadow) G.shadow = P.shadow.bind(P);
    return G;
  }
  function drained(f) { const g = Object.create(f); g.at = (d, o) => greyPainter(f.at(d, o)); g.layer = (L, d, o) => f.layer(greyLayer(L), d, o); g.light = f.light; return g; }

  // ---------------------------------------------------------------- the dyers' lane
  const DYE = [[0xffb8a4, 0xec5c50, 0xb82c40, 0x7c1c38], [0xfff0a4, 0xfcc43c, 0xdc8c24, 0x9c5c24], [0xa8f4e0, 0x34c0b0, 0x14848c, 0x145468], [0xf4b8f0, 0xc05cc4, 0x803494, 0x4c2468], [0xb4d4ff, 0x4c84ec, 0x2c50b4, 0x24347c], [0xffd0a0, 0xfc8838, 0xd05428, 0x8c3428], [0xdcf8a0, 0x8ccc48, 0x4c943c, 0x2c603c], [0xffc4dc, 0xf46ca0, 0xbc3874, 0x742458]];
  const HANG = [[-26, 34, 132], [36, 40, 104], [92, 38, 146], [150, 42, 92], [212, 40, 126], [272, 42, 88], [334, 40, 138], [394, 42, 108], [452, 40, 150]];
  function paintLane(k) {
    const L = k.layer(560, 270), ST = [0xfff4dc, 0xf4dcbc, 0xdcb89c, 0xb89088, 0x8c6c78, 0x604c64];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 560; x++) {
      const sx = x - 40; if (y < 26 + Math.sin(x / 90) * 3) continue;
      if (y < 198) {
        const door = [[70, 34], [322, 34]].some(([c, w]) => { const u = (sx - c) / (w / 2); return y > 118 && (y < 136 ? Math.hypot(u, (y - 136) / 18) < 1 : Math.abs(u) < 1); }), win = [[176, 74], [430, 86]].some(([c, y0]) => Math.abs(sx - c) < 11 && y > y0 && y < y0 + 28);
        if (door) { L.put(x, y, pick([0x4c98ac, 0x2c6c8c, 0x204c70, 0x18345c], 0.8 + (sx % 6 < 1 ? 1.2 : 0) + (y % 34 < 3 ? -0.8 : 0) + (y - 130) / 80, x, y)); continue; } if (win) { L.put(x, y, x % 5 === 0 || y % 7 === 0 ? 0x8c6458 : 0x3c2c4c); continue; }
        const c = Math.floor(y / 13), xx = x + h2(c, 1101) * 40, bare = vnoise(x / 34, y / 20, 1102) > 0.6; L.put(x, y, pick(ST, 1.6 + (vnoise(x / 40, y / 30, 1103) - 0.5) * 1.2 + (bare ? 0.5 + (y % 13 < 1 || xx % 27 < 1 ? 0.9 : 0) + (h2(Math.floor(xx / 27), c) - 0.5) * 0.8 : 0) + (y > 188 ? 0.6 : 0) + (vnoise(x / 4, y / 4, 1104) - 0.5) * 0.4, x, y));
      } else { const p = (y - 198) / 72, r = Math.floor(Math.sqrt(p) * 6), w = 24 + r * 10, xx = x + h2(r, 1105) * 50; L.put(x, y, pick(ST, 0.8 + p * 0.7 + (h2(Math.floor(xx / w), r + 1106) - 0.5) * 1.1 + (xx % w < 1.3 || Math.sqrt(p) * 6 - r < 0.08 ? 1.2 : 0), x, y)); }
    }
    // vats of dye along the wall, brim full
    for (const [cx, i] of [[210, 2], [246, 0], [388, 3], [420, 1], [456, 4], [20, 5]]) { const X = cx + 40; for (let y = 0; y < 26; y++) { const hw = 15 - Math.abs(y - 11) * 0.14; for (let d = -hw; d <= hw; d++) L.put(X + d, 182 + y, pick([0xd8a084, 0xa86c60, 0x744858, 0x4c3448], 0.6 + (d + hw) / hw + (y % 9 === 0 ? 0.6 : 0), X + d, y)); } L.ellipse(X, 182, 15, 4, 0xe8b898); L.ellipse(X, 182, 12.6, 2.8, (x, y) => DYE[i][x < X - 3 ? 0 : 1]); for (let j = 0; j < 9; j++) L.put(X - 9 + h2(j, cx) * 18, 186 + h2(j, cx + 1) * 12, DYE[i][1]); }
    for (let i = 0; i < 420; i++) { const x = 480 + (h2(i, 1107) - 0.3) * 90, y = 30 + h2(i, 1108) ** 1.4 * 100; L.ellipse(x, y, 3, 2.4, h2(i, 1109) > 0.45 ? [0xffa8e0, 0xec54b4, 0xb82c8c][i % 3] : [0x9cd05c, 0x4c9448][i % 2]); }
    return { L };
  }
  // the cloths: long, wet, and moving; and the colour each one lets down on the stones
  function cloths(P, t, bright) {
    for (let x = -4; x < 484; x++) { P.put(x, 17 + Math.sin(x / 60) * 2, 0x6c4c48); P.put(x, 18 + Math.sin(x / 60) * 2, 0x442c3c); }
    HANG.forEach(([x0, w, h], i) => {
      const c = DYE[(i * 3 + 1) % 8], a = t * 0.8 + i * 1.3;
      for (let j = 0; j < h; j++) { const q = j / h, dx = Math.sin(a + q * 1.7) * q * q * 7, sq = 1 - (0.5 + 0.5 * Math.sin(a * 0.7 + q)) * 0.08 * q; for (let d = 0; d < w; d++) { const u = d / w, fold = Math.sin(u * 13 + i + Math.sin(a + q * 3) * 0.6) * 0.8 + Math.sin(u * 5 - q * 2) * 0.4; const tone = 1.35 - fold * 0.8 + (j < 5 ? 0.8 : 0) + (q > 0.96 ? 0.8 : 0) - (bright ? 0.25 : 0); const band = j > h - 16 && j < h - 11; P.put(x0 + Math.round(dx) + d * sq, 18 + j + Math.round(Math.sin(u * 3.14) * 3), band ? 0xfff4dc : pick(c, tone, d + i * 50, j)); } }
      if (Math.floor(t * 1.4 + i * 0.37) % 3 === 0) { const f0 = D.mod(t * 1.4 + i * 0.37, 1); P.put(x0 + w * 0.6, 20 + h + f0 * (180 - h), c[1]); P.put(x0 + w * 0.6, 21 + h + f0 * (180 - h), c[1]); }
    });
  }
  function patches(P, t) { HANG.forEach(([x0, w], i) => { const c = DYE[(i * 3 + 1) % 8], dx = Math.sin(t * 0.8 + i * 1.3 + 1.7) * 5; for (let j = 0; j < 44; j++) { const sh = j * 0.7 - 12; for (let d = 0; d < w * (0.8 + j / 90); d++) { const x = Math.round(x0 + dx * 1.4 + sh + d), y = 212 + j; if (bayer(x, y) < 0.34 * Math.sin((j + 2) / 47 * 3.14) * (0.5 + 0.5 * Math.sin(Math.min(1, d / 8) * 1.57))) P.put(x, y, c[0]); } } }); }
  const bowl = (P, x, y) => { P.ellipse(x, y, 7, 3, 0xb07858); P.ellipse(x, y - 1, 5.4, 1.8, 0x5c3c40); };
  function eyes(c) { return { ...c, blink: true }; }
  function lane(f0, s, A, t, v, n) {
    const blind = n <= 6, f = blind || (n === 41 && v > 0.8) ? drained(f0) : f0, P = f.at(1), Q = f0.at(1), two = { scale: 2 }, cast = {}, own = {};
    f0.camera(0); if (!blind) D.shine(f0, 336, n >= 35 ? 74 : 40, { r: 9, halo: 100 }); else D.overcast(f0);
    f.layer(A.lane.L, 1, { x: -40 }); cloths(P, t, n >= 7); if (!blind) patches(P, t);
    A.near = null;
    if (blind) {
      // he sits by the wall; what is near enough to touch is all there is
      bowl(P, 188, 246); P.rect(134, 244, 44, 3, 0x8c7c74);
      const J = n === 1 && v < 0.3 ? 420 : n >= 6 ? 186 : 232;
      cast.bornMan = eyes({ ...two, x: 156, y: 244, dir: 1, pose: 'sit', look: n === 5 || n === 6 ? 'up' : 'down', hand: n === 1 ? [8, -8] : null });
      own.jesus = { ...two, x: J, y: 240, dir: n === 2 || n === 3 ? (v > 0.6 || n === 3 ? 1 : -1) : -1, pose: n === 6 && v < 3 ? 'kneel' : 'stand', look: n === 1 || n === 6 ? 'down' : n === 4 ? 'up' : 'ahead', hand: n === 3 && v > 0.8 ? [8, -14] : n === 4 && v > 0.6 ? [6, -21] : n === 6 ? (v < 3 ? [7, -2] : [10, -14]) : null };
      if (n > 1 || v > 1) [['peter', 296, 244], ['john', 326, 238], ['andrew', 356, 248]].forEach(([w, x, y], i) => { cast[`d${i}`] = { ...two, person: w, x: n === 1 ? x + 100 : x, y, dir: -1, hand: n === 2 && i < 2 && v > 0.8 + i * 0.6 ? [9, -16] : null }; });
      A.near = [n >= 6 ? 170 : 190, 214, n === 5 ? 150 : n === 2 || n === 3 ? 118 : 90]; f0.light(own.jesus.x, 206, n === 5 ? 170 : 90, n === 5 ? 0.9 : 0.5, 1);
      if (n === 6 && v > 1.4 && v < 3.4) { Q.ellipse(176, 246, 4, 2, 0x8c6850); }
    } else if (n <= 12) {
      cast.bornMan = { ...two, x: n === 8 && v < 0.3 ? -20 : 236, y: 244, dir: n === 8 ? (v < 3 ? 1 : -1) : n === 12 ? (Math.floor(v * 0.8) % 2 ? 1 : -1) : n === 10 ? 1 : -1, look: n === 8 ? 'up' : n === 12 ? 'ahead' : 'ahead', smile: true, hand: n === 8 && v > 2.6 ? [8, -21] : n === 9 && v > 1.4 ? [4, -15] : n === 11 ? (v < 2 ? [5, -22] : [8, -14]) : n === 12 && v > 0.8 ? [8, -13] : null };
      [['ruth', 140, 246, 1], ['nahor', 172, 238, 1], ['enos', 300, 246, -1], ['naomi', 332, 238, -1], ['jared', 364, 250, -1]].forEach(([w, x, y, d], i) => { cast[`h${i}`] = { ...two, person: w, x, y, dir: n === 9 && (i === 1 || i === 2) && v < 1.4 ? -d : d, hand: n === 8 && i % 2 && v > 1 ? [9, -17] : n === 9 && i === 0 && v > 0.6 ? [8, -14] : n === 10 && i > 1 && v > 0.6 + (i - 2) * 0.4 ? [7, -17] : n === 12 && i === 2 && v > 0.6 ? [8, -14] : null }; });
      f.light(236, 208, 70, 0.3, 1);
    } else {
      // evening. He is put out into the lane, and found there
      const drain = n === 41 && v > 0.8; A.drain = drain;
      const man = { ...two, x: n === 35 && v < 0.3 ? 90 : 208, y: 246, dir: n === 35 && v < 2 ? -1 : 1, look: n === 35 && v < 3 ? 'down' : n >= 38 ? 'up' : 'ahead', pose: n >= 38 && (n > 38 || v > 0.8) ? 'kneel' : 'stand', hand: n === 36 && v > 0.6 ? [8, -15] : n === 38 && v > 1.4 ? [7, -13] : null, smile: n >= 37 };
      const J = { ...two, x: n === 35 && v < 0.3 ? 380 : 254, y: 242, dir: n >= 39 && n !== 40 ? 1 : n === 40 ? 1 : -1, hand: n === 37 && v > 0.6 ? [4, -15] : n === 39 && v > 0.6 ? [8, -17] : n === 41 && v > 0.6 ? [8, -14] : n === 38 && v > 2.4 ? [8, -10] : null };
      own.bornMan = man; own.jesus = J; if (n === 38) own.jesus.dir = -1;
      if (n >= 39) [['bornElder', 340, 244], ['bornScribe', 374, 250], ['bornRuler', 408, 240]].forEach(([w, x, y], i) => { cast[`g${i}`] = { ...two, person: w, turban: WHITE, x: n === 39 && v < 0.3 ? x + 130 : x, y, dir: -1, hand: n === 40 && i < 2 && v > 0.6 + i * 0.5 ? [5, -16] : n === 41 && v > 1.6 + i * 0.4 ? [8, -13] : null, look: n === 41 && i === 1 ? 'up' : 'ahead', blink: n === 41 && v > 1.4 }; if (!cast[`g${i}`].blink) delete cast[`g${i}`].blink; });
      f0.light(232, 206, 90, drain ? 0.7 : 0.4, 1);
    }
    const starts = { bornMan: n >= 35 ? 90 : n > 6 ? -20 : 156, jesus: n >= 35 ? 380 : 420, d0: 440, d1: 470, d2: 500, h0: 140, h1: 172, h2: 300, h3: 332, h4: 364, g0: 470, g1: 504, g2: 538 };
    const pickOf = (o) => Object.fromEntries(Object.keys(o).map((q) => [q, starts[q]]));
    const mem = n <= 6 ? A.memA : n <= 12 ? A.memB : A.memC;
    D.drawCast(f, s, mem, cast, { ...pickOf(cast), ...(n > 38 ? { g0: 470, g1: 504, g2: 538 } : {}) }, { fade: 0.6, walk: () => ({ pace: 44, max: 3.4 }) });
    D.drawCast(f0, s, mem, own, pickOf(own), { fade: 0.6, walk: () => ({ pace: 44, max: 3.4 }) });
    if (n === 6 && v > 4) { const y = 244 - 34; Q.rect(159, y, 5, 2, 0x8c6850); }
  }

  // ---------------------------------------------------------------- Siloam
  function paintPool(k) {
    const far = k.layer(600, 90), hill = k.layer(600, 100), land = k.layer(560, 110), ST = [0xffffff, 0xf8ecd4, 0xe4ccb0, 0xc0a098, 0x8c7888];
    D.paintRange(far, { ridge: D.ridge(1121, 40, 26, 90, 0.5), cols: [0xc4dcf4, 0x8cb4e4, 0x6494d0, 0x4c78b8], grain: 24, snow: 9, seed: 1121, foot: 0xdcecf4 });
    D.paintLand(hill, { top: 0, line: (x) => 34 - 26 * Math.exp(-(((x - 170) / 120) ** 2)) - 20 * Math.exp(-(((x - 480) / 90) ** 2)) + Math.sin(x / 30) * 2, bottom: 100, seed: 1122, cols: [0xe4f490, 0xa0d85c, 0x5cb04c, 0x348448, 0x20604c], marks: [['grass', 12, [0xecf8a0, 0x8ccc54, 0x348448]], ['grass', 22, [0xffa088, 0xf03c38, 0xac1c34]]] });
    for (let y = 0; y < 110; y++) for (let x = 0; x < 560; x++) { const sx = x - 40; if (y < 22) { L1(land, x, y, ST, 0.7 + (h2(Math.floor((x + 9) / 31), 1123) - 0.5) * 0.6 + ((x + 9) % 31 < 1 ? 0.7 : 0) + y / 40); continue; } const i = Math.floor((y - 22) / 6); if (i > 2) continue; L1(land, x, y, ST, ((y - 22) % 6 < 2 ? 0.3 : 1.8) + i * 0.3 + ((x + i * 17) % 37 < 1 ? 0.6 : 0)); }
    return { far, hill, land, tree: [D.paintPlant(k, 'oak', 1124, 1.15, [0xf0f88c, 0xacdc50, 0x64b044, 0x388048, 0x20584c]), D.paintPlant(k, 'cypress', 1125, 1.5, [0x8ccc64, 0x449450, 0x24684c, 0x184c48])] };
  }
  const L1 = (L, x, y, c, tone) => L.put(x, y, pick(c, tone, x, y));
  function pool(f, s, A, t, v) {
    const G = A.pool, P = f.at(1), X = 224, FACE = [234, 158];
    f.camera(0); D.shine(f, 392, 48, { r: 10, halo: 130 }); D.drift(f, t, A.cloud, 0.05, 2, { x: -80, y: 34 });
    f.layer(G.far, 0.1, { x: -40, y: 62 }); f.layer(G.hill, 0.3, { x: -40, y: 92 });
    D.place(f, G.tree[1], 60, 176); D.place(f, G.tree[1], 88, 172); D.place(f, G.tree[0], 414, 180);
    f.layer(G.land, 1, { x: -40, y: 162 });
    D.drawSea(f, t, 202, [0xffffff, 0x54d0f0, 0x2ca0dc, 0x1c6cb8], 0.06);
    D.flock(P, t, 7, 66, 0x2c4c84);
    const wash = v < 3, up = v > 4.4; // he comes feeling his way, stoops, washes; then he lifts his face
    const at = v < 2 ? lerp(120, X, ease(v / 1.8)) : X, x = Math.round(at);
    D.person(D.scaled(P, x, 196, 2), x, 196, { who: 'bornMan', dir: 1, pose: v < 1.8 ? 'walk' : v < 6 ? 'kneel' : 'stand', frame: t * 4, blink: v < 3.2, look: v < 3.2 ? 'down' : up ? 'up' : 'ahead', hand: v < 1.8 ? [9, -13] : wash ? [6, -13 + Math.round(Math.sin(t * 9) * 2)] : v < 4.4 ? [9, -9] : [7, -20], smile: up });
    if (v > 1.9 && v < 3.4) for (let i = 0; i < 16; i++) { const u = D.mod(h2(i, 1126) + t * 1.4, 1); P.glow(X + 14 + (h2(i, 1127) - 0.5) * 18, 172 + u * 32, [0.9, 1, 1], 1); }
    f.light(X, 166, 80, 0.25, 1);
    A.iris = [FACE[0], FACE[1], v < 3.1 ? 26 : 26 + ease((v - 3.1) / 2.6) * 620];
  }

  // ---------------------------------------------------------------- the room with the lattice
  const LAT = [262, 34, 176, 112];
  function star(x, y) { // an eight-pointed lattice: true where the light comes through
    const u = D.mod(x, 22) - 11, w = D.mod(y, 22) - 11, a = Math.abs(u), b = Math.abs(w); return (Math.max(a, b) < 6.4 || a + b < 8.8) && !(a < 0.8 || b < 0.8) || Math.abs(a + b - 20) < 2.4 && Math.min(a, b) > 8;
  }
  function paintRoom(k) {
    const L = k.layer(480, 270), PL = [0xd8f0dc, 0x84bcb8, 0x4c8894, 0x346474, 0x264858, 0x1a3044, 0x121f30], [lx, ly, lw, lh] = LAT;
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const u = x - lx, w = y - ly, inside = u >= 0 && w >= 0 && u < lw && w < lh;
      if (inside) { if (star(u, w)) continue; L.put(x, y, pick([0xb8845c, 0x7c5044, 0x4c3038, 0x30202c], 1.6 + (u % 2 ? 0.3 : 0), x, y)); continue; }
      if (u > -8 && w > -8 && u < lw + 8 && w < lh + 9) { L.put(x, y, pick([0xe8b888, 0xb07c5c, 0x74504c, 0x48343c], 0.8 + (w > lh ? -0.4 : 0) + (u > lw || w < 0 ? 0.8 : 0), x, y)); continue; }
      if (y > 206) { const p = (y - 206) / 64, wx = (x - 210) / (0.62 + p * 0.6), b = Math.floor(p * 5); const rug = Math.abs(wx) < 150 && p > 0.18 && p < 0.9; if (rug) { const ed = Math.min(150 - Math.abs(wx), (p - 0.18) * 160, (0.9 - p) * 160), dia = Math.abs(D.mod(wx, 40) - 20) + Math.abs(D.mod(p * 130, 40) - 20); L.put(x, y, ed < 5 ? pick([0xfcd488, 0xcc9048], ed / 4, x, y) : ed < 9 ? 0x2c3c6c : pick(dia < 9 ? [0xfcd488, 0xd89050] : dia < 14 ? [0x3c6ca0, 0x2c4878] : [0xd0544c, 0x9c3040, 0x6c2438], 0.7 + (vnoise(x / 3, y / 2, 1131) - 0.5) * 1.6 + p, x, y)); } else L.put(x, y, pick(PL, 2.6 + p + (vnoise(x / 12, y / 4, 1132) - 0.5) + (p * 5 - b < 0.1 ? 0.8 : 0), x, y)); continue; }
      const tile = y > 158, d = Math.hypot((x - 350) / 190, (y - 90) / 130); L.put(x, y, tile ? pick(PL, (y < 161 || y > 203 ? 0.6 : 2 + ((Math.floor(x / 11) + Math.floor(y / 11)) % 2) * 1.3) + d * 0.6, x, y) : pick(PL, 2.7 + clamp(d, 0, 2) * 1.1 + (vnoise(x / 30, y / 20, 1133) - 0.5) + (y < 16 ? 1.4 : 0) + (y === 16 ? -2 : 0), x, y));
    }
    return L;
  }
  function room(f, s, A, t, v, n) {
    const P = f.at(1), two = { scale: 2 }, cast = {}, late = n >= 28, X = 236;
    f.camera(0); D.shine(f, late ? 300 : 392, late ? 112 : 62, { r: 12, halo: 150 }); D.flock(f.at(0, { sky: true }), t, 5, 82, 0x4c6c94);
    f.layer(A.room, 1);
    // the light comes in as stars, and lies slantwise on the floor
    const tint = late ? [1, 0.6, 0.3] : [1, 0.95, 0.76], glowK = s.track('star', n === 25 || n === 30 || n === 33 ? 1 : 0.7, 2); A.starK = glowK;
    f.warmColor = late ? [1, 0.7, 0.44] : [1, 0.92, 0.74]; f.light(230, 226, 150, 0.45, 1); f.light(350, 90, 190, 0.3, 1);
    const BOARD = [['bornElder', 60, 238], ['bornScribe', 92, 246], ['bornRuler', 28, 248], ['bornElder', 124, 252]], angry = n === 28 || n === 34, split = n === 16;
    BOARD.forEach(([w, x, y], i) => { const up = (angry && v > 0.5 + i * 0.25) || (n === 24 && i === 3) || (split && i < 2); cast[`j${i}`] = { ...two, person: w, turban: WHITE, x: n === 34 && v > 2 && i % 3 === 0 ? x + 74 : x, y: y - 2, dir: split && i % 2 ? -1 : 1, pose: up ? 'stand' : 'sit', look: n === 18 && i === 1 ? 'down' : 'ahead', hand: n === 34 ? (v > 0.6 ? [9, -19] : null) : angry && v > 0.6 ? [8, -20] : (n === 15 && i === 1) || (n === 17 && i === 3) || (n === 19 && i === 0) || (n === 26 && i === 1) || (n === 29 && i === 0) || (n === 24 && i === 3) ? (v > 0.6 ? [8, -16] : null) : split && v > 0.7 ? [7, -17] : null }; });
    const H = { 15: v < 2 ? [5, -22] : [8, -13], 17: [8, -17], 25: [5, -22], 27: [8, -15], 30: [8, -14], 31: [6, -21], 32: [8, -18], 33: [4, -15] };
    if (n !== 18 || v < 0.5) cast.bornMan = { ...two, x: n === 13 && v < 0.3 ? 480 : n === 34 && v > 3 ? 500 : n >= 19 && n <= 23 ? 316 : X, y: 244, dir: n === 14 || (n === 34 && v > 3) ? 1 : -1, look: n === 14 || n === 25 || n === 31 ? 'up' : n === 34 ? 'ahead' : 'ahead', smile: [14, 25, 30, 32].includes(n), hand: v > 0.6 && H[n] ? H[n] : null };
    if (n === 14) f.light(X, 200, 60, 0.4, 1);
    if (n === 18) cast.bornMan = { ...two, x: 316, y: 244, dir: -1, look: 'ahead' };
    if (n >= 18 && n <= 23) { [['bornFather', 218, 246], ['bornMother', 250, 252]].forEach(([w, x, y], i) => { cast[w] = { ...two, x: n === 18 && v < 0.3 ? x + 280 : x, y, dir: (n === 20 && v > 0.7) || (n === 23 && i === 0) || (n === 21 && i === 0 && v > 1.6) ? 1 : -1, look: n === 22 ? 'down' : n === 21 && i ? 'down' : 'ahead', hand: n === 20 && i === 0 && v > 0.8 ? [9, -14] : n === 21 && i === 0 && v > 0.6 ? [7, -14] : n === 22 && i ? [3, -19] : n === 23 && i === 0 && v > 0.6 ? [9, -16] : n === 23 && i ? [4, -14] : null }; }); f.light(234, 206, 60, 0.3, 1); }
    if (n === 13 && v < 3.6) { cast.lead = { ...two, person: 'nahor', x: v < 0.3 ? 510 : 270, y: 238, dir: -1, hand: [8, -14] }; }
    f.light(cast.bornMan ? cast.bornMan.x : X, 206, 64, 0.45 + (n === 25 || n === 33 ? 0.4 : 0), 1); f.light(76, 208, 80, 0.4, 1);
    D.drawCast(f, s, A.memR, cast, { j0: 60, j1: 92, j2: 28, j3: 124, bornMan: 480, bornFather: 498, bornMother: 530, lead: 510 }, { fade: 0.7, walk: () => ({ pace: 48, max: 4 }) });
    A.tint = tint;
  }

  D.scene({
    id: 'born-blind',
    textArea: 'top',
    verses: {
      '9:1': 'A lane with no colour in it, and almost no light: the world of a man blind from his birth. Someone stops in front of him.',
      '9:2': 'The disciples point at him. Who did sin, this man, or his parents?',
      '9:3': 'Neither, says Jesus. It is so that the works of God may be seen in him.',
      '9:4': 'He looks up. I must work while it is day.',
      '9:5': 'I am the light of the world; and round him the dark gives back a little.',
      '9:6': 'He spits on the ground, makes clay, and puts it on the blind man’s eyes.',
      '9:7': 'The man feels his way to the pool of Siloam, stoops, and washes; and from his face outward the whole world comes, in every colour.',
      '9:8': 'The same lane, and it was a street of dyers all the time. He walks in looking up. Is not this he that sat and begged?',
      '9:9': 'He is like him, says one. The man lays a hand on his breast: I am he.',
      '9:10': 'How were thine eyes opened? They crowd in on him.',
      '9:11': 'He touches his eyes, and tells them: clay, and water, and I received sight.',
      '9:12': 'Where is he? The man looks up the lane and down it. I know not.',
      '9:13': 'They bring him to the Pharisees, in a room behind a wooden lattice.',
      '9:14': 'It is the sabbath. He is looking at the light, which falls through in stars.',
      '9:15': 'They ask him how. He shows them: clay on my eyes, and I washed, and do see.',
      '9:16': 'Two of them get up and turn on the other two. They cannot agree.',
      '9:17': 'What sayest thou of him? He is a prophet.',
      '9:18': 'They will not believe he was ever blind, and send for his father and mother.',
      '9:19': 'Is this your son?',
      '9:20': 'The father turns and points to him. This is our son, and he was born blind.',
      '9:21': 'But how he sees now, we know not. Ask him.',
      '9:22': 'They look at the floor, and the mother puts a hand to her mouth. They are afraid.',
      '9:23': 'He is of age, says his father again, and pushes the question over to him.',
      '9:24': 'They call him back. An elder stands: we know that this man is a sinner.',
      '9:25': 'The stars of light are bright on him. One thing I know: I was blind, and now I see.',
      '9:26': 'What did he to thee? they ask again.',
      '9:27': 'I have told you already. Will ye also be his disciples?',
      '9:28': 'They are all on their feet, shouting at him. The light in the lattice has turned red.',
      '9:29': 'As for this fellow, we know not from whence he is.',
      '9:30': 'Why, herein is a marvellous thing, he says, and opens his hands.',
      '9:31': 'He points up. If any man does God’s will, him he hears.',
      '9:32': 'Since the world began, nobody ever heard of such a thing.',
      '9:33': 'If this man were not of God, he could do nothing.',
      '9:34': 'Dost thou teach us? They drive him to the door, and he goes out.',
      '9:35': 'Evening in the dyers’ lane. Jesus has heard, and comes and finds him.',
      '9:36': 'Who is he, Lord, that I might believe on him?',
      '9:37': 'Thou hast both seen him, and it is he that talketh with thee.',
      '9:38': 'Lord, I believe. He goes down on his knees.',
      '9:39': 'Pharisees have come up the lane. I am come, he says, that they which see not might see.',
      '9:40': 'Are we blind also?',
      '9:41': 'Ye say, We see. And the colour goes out of their whole world, out of every cloth; only he and the man still have theirs.',
    },
    setup(k) {
      copies.clear();
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 1141, [0xffffff, 0xffffff, 0xdcecfc, 0xa8d0f4], 0.45);
      return { memA: {}, memB: {}, memC: {}, memR: {}, lane: paintLane(k), pool: paintPool(k), room: paintRoom(k), cloud };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n; A.iris = null; A.near = null;
      f.place(where + (where === 'lane' ? (n <= 6 ? 'blind' : n <= 12 ? 'day' : n === 41 && v > 0.8 ? 'drained' : 'eve') : ''));
      D.daylight(f, s, SKIES, n === 41 && v > 0.8 ? 'ash' : skyOf(n), { lane: 60, pool: 150, room: 130 }[where], n <= 7 ? 0.5 : 2);
      f.haze = 0.07; f.wash = 0.4;
      ({ lane, pool, room })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.near) { const [cx, cy, r] = A.near, wob = Math.sin(t * 0.9) * 4; for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) { const d = Math.hypot(x - cx, (y - cy) * 1.15) / (r + wob), a = clamp((d - 0.55) / 1.1, 0, 0.94) + (bayer(x, y) - 0.5) * 0.05; if (a > 0.02) f.blend(x, y, 0x08090d, Math.min(0.95, a)); } }
      if (A.iris) { const [cx, cy, r] = A.iris; if (r < 600) for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) { const d = Math.hypot(x - cx, y - cy), a = clamp((d - r) / (24 + r * 0.16), 0, 0.96); if (a > 0) f.blend(x, y, 0x08090d, Math.max(0, Math.min(0.97, a + (bayer(x, y) - 0.5) * 0.08))); if (r > 30) { const g = 0.3 * Math.exp(-(((d - r * 0.96) / (9 + r * 0.07)) ** 2)) * (1 - r / 646) + (bayer(x, y) - 0.5) * 0.02; if (g > 0.012) f.add(x, y, g, g * 0.94, g * 0.66); } } }
      if (A.where === 'room') { const c = A.tint, k = A.starK; for (let y = 176; y < 268; y++) for (let x = 120; x < 420; x++) { const p = (y - 176) / 92, w = p * LAT[3], u = (x - LAT[0] + 128 - p * 34) * (1.04 - p * 0.12); if (u < 0 || u > LAT[2] || y < 206) continue; if (star(u, w)) f.add(x, y, 0.5 * c[0] * k, 0.46 * c[1] * k, 0.36 * c[2] * k); } D.shaft(f, t, 262, 258, 0.28 * k, { spread: 70, lean: 90, color: n >= 28 ? 0xffa868 : 0xfff4d0 }); D.particles(t, 0.14, 6, (i, age, u) => f.add(170 + h2(i, 1142) * 200, 90 + h2(i, 1143) * 130 + age * 3, 0.45 * Math.sin(u * 3.1), 0.38 * Math.sin(u * 3.1), 0.24 * Math.sin(u * 3.1))); }
    },
  });
})(globalThis.Diorama);
