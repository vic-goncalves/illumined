// John 6:22-71. Sails on a pink sea, seen past fishing nets hung up to dry. A synagogue of black basalt under one great half-round
// window. The camp in the desert at first light, white with manna. One loaf and one cup on a table, close to. A road winding down out of
// the night hills with a lamp in every hand, and later the same road with everyone going away. Its own: that road, twice.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const CAMP = new Set([31, 32, 33, 49, 58]), TABLE = new Set([27, 35, 48, 50, 51, 53, 54, 55, 56]), ROAD = new Set([37, 39, 40, 44, 45]);
  const placeOf = (n) => (n <= 24 ? 'sails' : CAMP.has(n) ? 'camp' : TABLE.has(n) ? 'table' : ROAD.has(n) || n >= 60 ? 'road' : 'hall');

  D.PEOPLE.livingElder = { ...D.PEOPLE.haran, cloth: [0xb8a0d0, 0x746098, 0x443c68] };
  D.PEOPLE.livingScribe = { ...D.PEOPLE.bethuel, cloth: [0xd08c68, 0x94584c, 0x58343c] };
  const WHITE = [0xffffff, 0xd4ccd8], WHO = ['nahor', 'ruth', 'enos', 'jared', 'naomi', 'abel', 'hagar', 'lamech', 'joanna', 'cainan'];

  const SKIES = {
    pink: { cols: [0x5470a8, 0x9c90b8, 0xe4acb4, 0xffd0b0, 0xfff0cc], amb: [0.94, 0.84, 0.86] },
    hall: { cols: [0x2c78b0, 0x64a8cc, 0xa8d4d8, 0xe8f0d0, 0xfffce0], amb: [0.92, 0.9, 0.98] },
    hallEve: { cols: [0x5c3868, 0xa85870, 0xf08c60, 0xffc870, 0xffeca8], amb: [0.94, 0.72, 0.74] },
    frost: { cols: [0x1c2c5c, 0x40588c, 0x8094b0, 0xccc4c0, 0xfce8c8], amb: [0.66, 0.72, 0.92] },
    sun: { cols: [0x4c74ac, 0x94a8c0, 0xe4ccb4, 0xffe4ac, 0xfff8d4], amb: [1, 0.94, 0.88] },
    ash: { cols: [0x24202c, 0x443840, 0x6c5450, 0x947060, 0xb48c70], amb: [0.56, 0.5, 0.52] },
    window: { cols: [0x060c24, 0x0c1a40, 0x18305c, 0x2c4c78, 0x4c7090], amb: [0.34, 0.3, 0.38] },
    lamps: { cols: [0x04081c, 0x0a1430, 0x142650, 0x284470, 0x486c8c], amb: [0.36, 0.42, 0.68] },
    lastday: { cols: [0x385890, 0x8c94b4, 0xf0c0a0, 0xffe090, 0xfffcc8], amb: [0.94, 0.84, 0.76] },
    leaving: { cols: [0x2c2c50, 0x544868, 0x846878, 0xb48c84, 0xd8b498], amb: [0.62, 0.56, 0.68] },
    late: { cols: [0x0c1030, 0x1c2048, 0x343460, 0x5c5078, 0x907888], amb: [0.42, 0.42, 0.62] },
  };
  const skyOf = (n) => ({ sails: 'pink', hall: n >= 57 ? 'hallEve' : 'hall', camp: n === 33 ? 'sun' : n === 49 ? 'ash' : 'frost', table: 'window', road: n === 40 ? 'lastday' : n < 60 ? 'lamps' : n >= 67 ? 'late' : 'leaving' })[placeOf(n)];

  // ---------------------------------------------------------------- past the nets
  function paintSails(k) {
    const far = k.layer(600, 90), shore = k.layer(560, 80), net = k.layer(560, 250);
    D.paintRange(far, { ridge: D.ridge(801, 46, 22, 130, 0.45), cols: [0xf0c4c0, 0xc49cb4, 0x9880a8, 0x786c98], grain: 26, seed: 801, foot: 0xf8d8c8, light: 1 });
    D.paintLand(shore, { top: 190, line: (x) => 228 + Math.sin(x / 40) * 4 - 14 * clamp((x - 380) / 160, 0, 1), bottom: 272, seed: 802, cols: [0xfce4c4, 0xe0b8a0, 0xb48c88, 0x7c6474], marks: [['stone', 8, [0xfff4e4, 0xb89c9c, 0x6c5c70]], ['ripple', 3, [0xfff0d8, 0xc8a098]]] });
    // two posts and a spar, and the nets let down from it
    const WD = [0xd89c80, 0x946068, 0x5c4054, 0x382c44, 0x241f38];
    const post = (cx, w, y0) => { for (let y = y0; y < 250; y++) for (let d = -w; d <= w; d++) net.put(cx + Math.sin(y / 30) * 1.5 + d, y, pick(WD, 1.6 + d / w * 1.4 + (vnoise(d / 2, y / 14, 803) - 0.5) * 1.6, cx + d, y)); };
    for (let x = 0; x < 560; x++) for (let j = 0; j < 7; j++) net.put(x, 22 + Math.round(Math.sin(x / 90) * 4) + j, pick(WD, 1 + j / 2.4 + (vnoise(x / 19, j / 2, 804) - 0.5), x, j));
    const mesh = (x0, x1, drop) => { for (let x = x0; x < x1; x++) { const u = (x - x0) / (x1 - x0), low = 28 + drop(u); for (let y = 28; y < low; y++) { const sag = (y - 28) / 90, a = D.mod(x + sag * 14 * Math.sin(u * 9) + y * 0.9, 9), b = D.mod(x + sag * 14 * Math.sin(u * 9) - y * 0.9 + 900, 9); if (a < 1 || b < 1 || y > low - 3) net.put(x, y, y > low - 3 ? 0x7c5060 : pick([0xb88084, 0x7c5868, 0x4c3c54], 0.6 + sag, x, y)); } if (x % 13 === 0) net.ellipse(x, low, 2.4, 2, 0xc88868); } };
    mesh(40, 172, (u) => 150 * (1 - u) ** 1.6 + 34 + Math.sin(u * 12) * 5); mesh(330, 540, (u) => 24 + 128 * u ** 1.7 + Math.sin(u * 14) * 5);
    post(62, 7, 6); post(508, 8, 10);
    return { far, shore, net, boats: [D.paintBoat(k, 62, true), D.paintBoat(k, 44, true), D.paintBoat(k, 30, true)] };
  }
  function sails(f, s, A, t, v, n) {
    const G = A.sails, P = f.at(1), cast = {}, two = { scale: 2 };
    f.camera(0); D.shine(f, 262, 104, { r: 13, halo: 200 });
    f.layer(G.far, 0.2, { x: -40, y: 70 });
    D.drawSea(f, t, 138, [0xfff4dc, 0xe0b4bc, 0xa898bc, 0x7484b0], 0.08);
    D.flock(P, t, 7, 90, 0x8c7494);
    const go = n === 24 ? v * 5 : 0;
    const FLEET = [[90, 150, 2, 0], [150, 158, 2, 0.4], [214, 152, 2, 0.9], [330, 156, 2, 0.6], [386, 168, 1, 0.2], [268, 176, 1, 0.5], [180, 188, 0, 0.1], [352, 202, 0, 0.8]];
    FLEET.forEach(([x, y, z, q], i) => { const show = n === 22 ? 0 : n === 23 ? clamp((v - 0.3 - q) / 1.4, 0, 1) : 1; if (show <= 0) return; const B = G.boats[z], bx = Math.round(x - (1 - ease(show)) * 40 + (n === 24 ? go * (1 + (2 - z) * 0.5) : 0)), by = Math.round(y + Math.sin(t * 0.9 + i) * 1.2), o = { x: bx - B.w / 2, y: by - B.h, reveal: show }; f.layer(B.back, 1, o); if (n === 24 && z < 2) for (let j = 0; j < 4 + (1 - z) * 2; j++) { const px = Math.round(bx - B.w * 0.26 + j * B.w * 0.12), py = by - B.h + B.deck - 1; P.rect(px, py - 7, 3, 9, [0xe07858, 0x7ca8dc, 0xf4f0e4, 0xc87cac, 0xe8a860][j % 5]); P.rect(px, py - 11, 3, 4, 0xb87c5c); P.rect(px, py - 12, 3, 2, 0x3c2830); } f.layer(B.front, 1, o); });
    f.layer(G.shore, 1, { x: -40, y: 190 });
    [['nahor', 206, 246], ['ruth', 176, 250], ['enos', 238, 242], ['jared', 292, 248], ['naomi', 320, 244]].forEach(([w, x, y], i) => { const off = n === 24 && v > 0.6 + i * 0.3; if (off && i % 2 === 0) { cast[`w${i}`] = { ...two, person: w, x: x + 60, y, dir: 1, pose: 'stand' }; return; } cast[`w${i}`] = { ...two, person: w, x: n === 22 && v < 0.3 ? x - 46 : x, y, dir: i < 3 ? 1 : -1, hand: n === 22 && i === 2 && v > 1.8 ? [9, -19] : n === 23 && i === 3 && v > 1 ? [9, -20] : n === 24 ? [7, -18] : null, look: n === 22 && i === 1 ? 'down' : 'ahead' }; });
    D.drawCast(f, s, A.mem, cast, { w0: 160, w1: 130, w2: 192, w3: 246, w4: 274 }, { fade: 0.8, walk: () => ({ pace: 34, max: 4 }) });
    f.layer(G.net, 1.12, { x: -44 + Math.round(Math.sin(t * 0.6)), y: 0 });
  }

  // ---------------------------------------------------------------- the synagogue at Capernaum
  const HX = 240, HY = 122, HR = 82;
  function paintHall(k) {
    const L = k.layer(560, 270), out = k.layer(560, 60), BS = [0xe8dcc0, 0x9ca4a4, 0x64727c, 0x44525f, 0x303b4b, 0x222a3a, 0x171c2b, 0x0e1220];
    D.paintRange(out, { ridge: (x) => 26 + Math.sin(x / 33) * 4 - 10 * Math.exp(-(((x - 320) / 40) ** 2)), cols: [0xc4dcb4, 0x8cb4a0, 0x6c9898, 0x588090], grain: 28, seed: 811 });
    for (let y = 0; y < 270; y++) for (let x = 0; x < 560; x++) {
      const sx = x - 40, dx = sx - HX, d = Math.hypot(dx, y - HY), a = Math.atan2(HY - y, dx);
      if (d < HR && y < HY) { // the window: a half wheel, its bars of black stone
        const spoke = Math.abs(D.mod(a / Math.PI * 7 + 0.5, 1) - 0.5) * d / 7 * Math.PI; if (spoke > 2.2 && Math.abs(d - 46) > 2 && d > 13) continue;
        L.put(x, y, pick(BS, 4.4 + (d < 13 ? 0 : 0.5), x, y)); continue;
      }
      if (y >= 214) { const p = (y - 214) / 56, r = Math.floor(Math.sqrt(p) * 5), w = 36 + r * 14, xx = (sx - HX) / (0.8 + p * 0.5) + 900 + r * 17, pool = Math.hypot(dx / (112 + p * 50), (p - 0.45) / 0.72); L.put(x, y, pick(BS, 1.1 + clamp(pool, 0, 1.5) * 2.9 + (h2(Math.floor(xx / w), r + 812) - 0.5) * 0.9 + (D.mod(xx, w) < 1.2 || Math.sqrt(p) * 5 - r < 0.08 ? 0.7 : 0), x, y)); continue; }
      if (y >= 160) { const i = Math.floor((y - 160) / 18), fr = (y - 160) % 18; L.put(x, y, pick(BS, (fr < 3 ? 1.5 : 4 + fr / 20) + i * 0.1 + Math.abs(dx) / 210 + (h2(Math.floor((x + i * 23) / 47), i + 813) - 0.5) * 0.7 + ((x + i * 23) % 47 < 1 ? 0.7 : 0), x, y)); continue; }
      const c = Math.floor(y / 15), xx = x + h2(c, 814) * 50, w = 34 + (c % 3) * 9;
      let tone = 4 + Math.abs(dx) / 160 + (h2(Math.floor(xx / w), c + 815) - 0.5) * 1.2 + (y % 15 === 0 || xx % w < 1.2 ? 0.8 : y % 15 === 1 ? -0.5 : 0) + (vnoise(x / 5, y / 4, 816) - 0.5) * 0.8;
      if (y < HY && d < HR + 13) tone = 0.8 + (Math.floor((a + 1) * 6) % 2) * 0.7 + (d > HR + 10 ? 1.4 : 0); else if (y >= HY && y < HY + 7 && Math.abs(dx) < HR + 18) tone = y < HY + 2 ? 0.2 : 1.8;
      L.put(x, y, pick(BS, tone, x, y));
    }
    for (const [cx, w] of [[34, 24], [446, 24]]) for (let y = 0; y < 262; y++) { const b = 262 - y, hw = w * (b < 12 ? 1.4 : b < 20 ? 1.16 : y < 26 ? 1.5 - y / 60 : 1); for (let d = -hw; d <= hw; d++) { const u = d / hw, s2 = cx < 240 ? u : -u; L.put(cx + 40 + d, y, pick(BS, 5.4 - Math.max(0, s2) ** 2.4 * 3.4 + (b === 12 || b === 20 ? 0.9 : 0) + (vnoise(d / 4, y / 9, 817) - 0.5) * 0.7, x3(cx, d), y)); } }
    return { L, out };
  }
  const x3 = (a, b) => Math.round(a + b);
  const TIER = [[164, 0], [182, 1], [200, 2]].flatMap(([y, r]) => Array.from({ length: 15 }, (_, i) => ({ x: 74 + i * 24 + (r % 2) * 11, y: y + 3, r, i }))).filter((q) => q.x < 426 && Math.abs(q.x - 240) > 40 - q.r * 6 && h2(q.i, q.r + 818) > 0.2);
  function hall(f, s, A, t, v, n) {
    const G = A.hall, P = f.at(1), two = { scale: 2 }, cast = {}, X = 240;
    f.camera(0); D.shine(f, 262, n >= 57 ? 104 : 76, { r: 9, halo: 130 });
    f.layer(G.out, 0.2, { x: -40, y: 94 });
    D.flock(f.at(0, { sky: true }), t, 6, 82, 0x4c6c88);
    f.layer(G.L, 1, { x: -40 });
    const mutter = n === 41 || n === 42 || n === 52 || n === 28 || n === 30;
    TIER.forEach((q) => { const T = D.idle(mutter ? t * 1.8 : t, q.i + q.r * 16, q.x < X ? 1 : -1), away = n === 36 && (q.i + q.r) % 3 === 0 && v > 0.8; D.person(P, q.x, q.y, { who: WHO[(q.i * 3 + q.r) % 10], figure: 'crowd', pose: n === 52 && (q.i + q.r) % 3 === 0 && v > 0.7 ? 'stand' : 'sit', ...T, ...(mutter ? { dir: (q.i + q.r) % 2 ? 1 : -1, hand: Math.sin(v * 2.2 + q.i * 2) > 0.5 ? [6, -15] : null } : { dir: away ? (q.x < X ? -1 : 1) : q.x < X ? 1 : -1 }), look: n === 38 || n === 29 ? 'up' : away ? 'down' : 'ahead' }); });
    const H = { 26: [8, -14], 29: [6, -22], 34: null, 36: [5, -10], 38: [5, -22], 43: [8, -17], 46: [4, -15], 47: [8, -15], 57: [4, -15], 59: [8, -17] };
    cast.mjesus = { ...two, person: 'jesus', x: X, y: 246, dir: n === 36 || n === 43 || n === 52 ? -1 : 1, look: n === 38 ? 'up' : 'ahead', hand: v > 0.6 && H[n] ? H[n] : null };
    if (n >= 25 && n <= 34) [['nahor', 330, 244], ['ruth', 358, 252], ['enos', 386, 242]].forEach(([w, x, y], i) => { cast[`q${i}`] = { ...two, person: w, x: n === 25 && v < 0.3 ? x + 130 : x - (n === 34 ? 30 : 0), y, dir: -1, hand: (n === 25 && i === 0 && v > 2.4) || (n === 28 && v > 0.5 + i * 0.4) || (n === 30 && i !== 1 && v > 0.8) || n === 34 ? [8, n === 34 ? -16 : -14] : null, look: n === 26 ? 'down' : 'ahead' }; });
    if (n >= 36) [['livingElder', 336, 246], ['livingScribe', 368, 252], ['livingElder', 120, 248], ['livingScribe', 152, 254]].forEach(([w, x, y], i) => { const pair = (i % 2 ? -1 : 1), out = x < X ? 1 : -1; cast[`e${i}`] = { ...two, person: w, turban: WHITE, x, y, dir: n === 41 || n === 42 || n === 52 ? pair : out, hand: n === 42 && i === 0 && v > 0.8 ? [9, -17] : n === 52 && v > 0.6 + i * 0.4 ? [7, -20] : n === 41 && v > 0.6 && i % 2 === 0 ? [5, -17] : null, look: n === 43 || n === 57 ? 'down' : 'ahead' }; });
    f.light(X, 206, 90, 0.55, 1); f.light(100, 180, 90, 0.35, 1); f.light(380, 180, 90, 0.35, 1);
    if (n === 38 || n === 46) f.light(X, 200, 120, clamp(v / 2, 0, 1) * 0.6, 1);
    D.drawCast(f, s, A.mem, cast, { mjesus: X, q0: 460, q1: 488, q2: 516, e0: 336, e1: 368, e2: 120, e3: 152 }, { fade: 0.8, walk: () => ({ pace: 40, max: 3.4 }) });
    A.beam = n === 38 || n === 29 ? 1 : 0.55;
  }

  // ---------------------------------------------------------------- the camp, white with manna
  const FLAT = (x) => 178 + Math.sin(x / 70) * 5;
  function paintCamp(k) {
    const far = k.layer(600, 140), land = k.layer(560, 110), white = k.layer(560, 110);
    D.paintRange(far, { ridge: (x) => D.ridge(821, 92, 46, 74, 0.7)(x) - 46 * Math.exp(-(((x - 420) / 80) ** 2)), cols: [0xe0a89c, 0xa87c8c, 0x786080, 0x544c74], grain: 18, seed: 821, light: 1, foot: 0xe8c8b8 });
    D.paintLand(land, { top: 160, line: (x) => FLAT(x - 40), bottom: 272, seed: 822, cols: [0xf0d4b0, 0xcca890, 0x9c7c7c, 0x6c5868], marks: [['stone', 6, [0xfce8cc, 0xa88c88, 0x5c4c60]], ['grass', 1, [0xc4b480, 0x88805c, 0x54544c]]] });
    for (let y = 0; y < 110; y++) for (let x = 0; x < 560; x++) { const wy = y + 160, p = clamp((wy - 180) / 90, 0, 1); if (wy < FLAT(x - 40) + 1) continue; const drift = vnoise(x / (12 + p * 26), wy / (3 + p * 7), 823) * 0.7 + vnoise(x / 5, wy / 3, 824) * 0.3, g = (h2(x >> (p > 0.5 ? 1 : 0), wy >> (p > 0.5 ? 1 : 0)) - 0.5) * 0.34; if (drift + g > 0.44) white.put(x, y, pick([0xffffff, 0xeceff8, 0xb8c4e0], 0.3 + (0.62 - drift - g) * 6, x, y)); }
    const tent = [[84, 34], [62, 26], [44, 18]].map(([w, h]) => D.paintTent(k, { w, h, poles: 3, cols: [0xc89880, 0x84606c, 0x4c3c54], stripe: 0x5c4458 }));
    return { far, land, white, tent };
  }
  function camp(f, s, A, t, v, n) {
    const G = A.camp, P = f.at(1), up = s.track('campSun', n === 33 ? 1 : 0, 4);
    f.camera(0);
    if (n === 33) D.shine(f, 176, Math.round(172 - up * 40), { r: 13, halo: 220 }); else { D.overcast(f); if (n !== 49) D.drawStars(f, t, A.stars, 0.7); }
    f.layer(G.far, 0.2, { x: -40, y: 56 }); f.layer(G.land, 1, { x: -40, y: 160 });
    const lies = s.track('manna', n === 31 ? (v > 0.6 ? 1 : 0) : n === 49 ? 0 : 1, n === 31 ? 4 : 1.4);
    if (lies > 0.01) f.layer(G.white, 1, { x: -40, y: 160, reveal: lies, seed: 9 });
    [[40, 190, 2], [92, 188, 2], [160, 192, 2], [232, 189, 2], [306, 192, 2], [372, 190, 2], [436, 192, 2], [16, 212, 1], [96, 208, 1], [402, 210, 1], [470, 214, 1], [36, 246, 0], [446, 248, 0]].forEach(([x, y, z]) => D.place(f, G.tent[z], x, y));
    const cast = {};
    if (n === 49) { // years after: the camp is empty, stones heaped on the dead
      for (let i = 0; i < 11; i++) { const x = 150 + (i % 6) * 38 + (i > 5 ? 20 : 0), y = 222 + (i > 5 ? 24 : 0); for (let j = 0; j < 16; j++) P.ellipse(x + (h2(j, i) - 0.5) * 24 * (1 - j / 20), y - j * 0.5, 3, 2, [0xe0c4b0, 0xa88c88, 0x6c5868][j % 3]); P.shadow(x, y, 12, 5); }
    } else [['ruth', 176, 226, 1], ['enos', 214, 238, 1], ['naomi', 268, 222, -1], ['jared', 308, 244, -1], ['abel', 350, 230, 1]].forEach(([w, x, y, d], i) => { const at = n === 31 ? v > 1.8 + i * 0.4 : true, bow = n !== 32 && (i % 2 === 0) && at; cast[`c${i}`] = at ? { scale: 1.5, person: w, x, y, dir: d, pose: bow && n !== 58 ? 'kneel' : 'stand', look: n === 32 || n === 33 ? 'up' : 'down', hand: n === 32 && i % 2 ? [7, -18] : bow ? [7, -4] : [6, -12], held: !bow && n === 31 ? (Q, a, b) => { Q.rect(a - 4, b - 3, 9, 7, 0xa8704c); Q.rect(a - 4, b - 4, 9, 2, 0xffffff); } : undefined } : undefined; if (!at) delete cast[`c${i}`]; });
    if (n === 32) { cast.cmoses = { scale: 2, person: 'moses', x: 104, y: 250, dir: 1, hold: 'staff', look: 'up' }; f.light(104, 214, 60, 0.5, 1); }
    if (n === 49) D.flock(P, t, 6, 74, 0x3c3038);
    f.light(246, 220, 150, n === 33 ? 0.5 : n === 49 ? 0.12 : 0.28, 1);
    D.drawCast(f, s, A.mem, cast, { c0: 150, c1: 188, c2: 294, c3: 334, c4: 376, cmoses: 104 }, { fade: 0.9 });
    A.flakes = n === 31 || n === 32 || n === 58 ? 1 : 0;
  }

  // ---------------------------------------------------------------- the loaf and the cup
  const LX = 196, LY = 206;
  function paintTable(k) {
    const room = k.layer(480, 270), board = k.layer(480, 90), whole = k.layer(200, 90), left = k.layer(120, 90), right = k.layer(120, 90), cup = k.layer(80, 100);
    const PL = [0xe0a884, 0xa07468, 0x6c5058, 0x483a4a, 0x302a3c, 0x20202f, 0x161724];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) { const u = (x - 380) / 46, hole = y > 40 && y < 158 && (y < 86 ? Math.hypot(u, (y - 86) / 46) < 1 : Math.abs(u) < 1); if (hole && Math.abs(x - 380) > 1.6 && Math.abs(y - 104) > 1.6) continue; const rim = y < 86 ? Math.hypot(u, (y - 86) / 46) : Math.abs(u); room.put(x, y, hole ? 0x20202f : y > 40 - 9 && y < 166 && rim < 1.17 ? pick(PL, 1.4 + (y > 158 ? -0.6 : 0) + (x > 380 ? 0.7 : 0), x, y) : pick(PL, 3.6 + Math.hypot((x - 210) / 170, (y - 170) / 150) * 1.5 + (vnoise(x / 34, y / 22, 831) - 0.5) * 1.3 + (vnoise(x / 4, y / 4, 832) - 0.5) * 0.5, x, y)); }
    const WD = [0xf4c090, 0xc08460, 0x8c5c50, 0x5c4044, 0x3c2c3a];
    for (let y = 0; y < 90; y++) for (let x = 0; x < 480; x++) { const pl = Math.floor(y / (13 + y * 0.12)); board.put(x, y, y > 64 ? pick(WD, 2.4 + (y - 64) / 14 + (vnoise(x / 40, y / 2, 833) - 0.5), x, y) : pick(WD, 0.8 + y / 50 + (vnoise(x / 46 + pl * 7, y / 1.6, 834) - 0.5) * 1.8 + (h2(pl, 835) - 0.5) * 0.6 + (Math.abs(y - [13, 29, 47][pl] || 9) < 1 ? 1 : 0) + (y < 1 ? -1 : 0), x, y)); }
    // a round barley loaf: a domed crust, scored, dusted with flour
    const CR = [0xfff0c8, 0xf4c888, 0xd8985c, 0xac6c44, 0x7c4c3c, 0x503438], CB = [0xfffae4, 0xfcecc4, 0xecd09c, 0xd0a874];
    const crust = (x, y) => { const u = (x - 100) / 92, top = 82 - 66 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.3), 0.62), bot = 82 + 5 * Math.sqrt(Math.max(0, 1 - u * u)); if (Math.abs(u) > 1 || y < top || y > bot) return null; const q = (y - top) / 66, sc = [-0.52, -0.17, 0.18, 0.53].some((c) => { const e = u - c - (q - 0.3) * (c * 0.5); return Math.abs(e) < 0.012 + 0.016 * Math.sin(q * 5) && q < 0.62; }), fl = vnoise(x / 7, y / 5, 836) * 0.6 + vnoise(x / 2.4, y / 2, 837) * 0.4; return sc ? pick(CB, 0.8 + q * 2, x, y) : fl > 0.66 && q < 0.4 ? 0xf0dcb4 : pick(CR, 1.5 + q * 2.7 + (u + 0.5) * 0.7 + (fl - 0.5) * 1.8, x, y); };
    const tear = (y, sd) => 100 + (vnoise(y / 5, sd, 838) - 0.5) * 9;
    for (let y = 0; y < 90; y++) for (let x = 0; x < 200; x++) { const c = crust(x, y); if (c === null) continue; whole.put(x, y, c); if (x < tear(y, 1)) left.put(x, y, c); else right.put(x - 90, y, c); }
    // the torn faces, pale inside
    for (let y = 18; y < 86; y++) { const w = 13 * Math.sin(clamp((y - 16) / 70, 0, 1) * Math.PI) ** 0.6; for (let d = 0; d < w; d++) { const hole = vnoise(d / 2, y / 2.4, 839) > 0.74; left.put(tear(y, 1) - 5 + d, y, hole ? CB[3] : pick(CB, 0.4 + d / 9 + (vnoise(d / 4, y / 4, 840) - 0.5), d, y)); right.put(tear(y, 1) - 85 - d, y, hole ? CB[3] : pick(CB, 1 + d / 9 + (vnoise(d / 4, y / 4, 841) - 0.5), d, y)); } }
    const CL = [0xffd4a8, 0xe09c70, 0xb46c54, 0x804a48, 0x54343f, 0x382838];
    for (let y = 4; y < 98; y++) { const u = (y - 4) / 94, hw = u < 0.5 ? 27 - (u / 0.5) ** 3 * 14 : u < 0.62 ? 6 + (0.5 - Math.abs(u - 0.56) * 8) * 0 : u < 0.86 ? 5.4 : 8 + (u - 0.86) / 0.14 * 15; for (let d = -hw; d <= hw; d++) cup.put(40 + d, y, pick(CL, 1.4 - d / hw * 0 + (d + hw) / hw * 1.1 - (Math.abs(d + hw * 0.5) < 2 ? 0.8 : 0) + (Math.abs(u - 0.2) < 0.02 || Math.abs(u - 0.6) < 0.02 ? 1.1 : 0) + (vnoise(d / 8, y / 3, 842) - 0.5) * 0.8, Math.round(40 + d), y)); }
    cup.ellipse(40, 6, 27, 4.6, 0xffd4a8); cup.ellipse(40, 6, 24.5, 3.4, 0x382838);
    return { room, board, whole, left, right, cup };
  }
  function table(f, s, A, t, v, n) {
    const G = A.table, P = f.at(1);
    f.camera(s.track('tcam', n >= 53 ? 0 : 0, 3));
    D.overcast(f); D.drawStars(f, t, A.stars, 1);
    f.layer(G.room, 1); f.layer(G.board, 1, { y: 194 });
    const br = s.track('broken', n >= 50 ? 1 : 0, 2.2), gone = n === 27 ? clamp((v - 1.4) / 3, 0, 1) : 0, k = s.track('loafLight', n === 27 ? 0.15 : n === 35 || n === 51 ? 1 : n === 48 ? 0.7 : 0.8, 2.6), wine = s.track('cupLight', n >= 53 ? (n === 55 || n === 56 ? 1 : 0.7) : 0, 2.4);
    f.warmColor = [1, 0.82, 0.54];
    f.light(LX, 150, 210, 0.22 + k * 0.5, 1); f.light(LX, 236, 130, 0.12 + k * 0.3, 1);
    P.shadow(LX, 238, 84, 14);
    if (n >= 53) { P.shadow(338, 246, 26, 18); f.layer(G.cup, 1, { x: 298, y: 150 }); for (let a = -24; a <= 24; a++) for (let b = -3; b <= 3; b++) if ((a / 24) ** 2 + (b / 3.2) ** 2 < 1) { const g = Math.sin(a * 0.4 + b + t * 2) > 0.6 ? 1.25 : 0.9; P.glow(338 + a, 156 + b, [0.86 * g * (0.4 + wine * 0.6), 0.2 * g * (0.4 + wine), 0.24 * g], 0.95); } f.light(338, 150, 110, wine * 0.7, 1); }
    const Y = 156;
    if (br < 0.02) f.layer(G.whole, 1, { x: LX - 100, y: Y, reveal: 1 - gone * 0.62, seed: 5 });
    else {
      const g = Math.round(ease(br) * 20); // light stands in the breaking of it
      for (let y = Y + 14; y < Y + 86; y++) for (let x = -g; x <= g; x++) if (bayer(LX + x, y) < br * (1.1 - Math.abs(x) / (g + 4) * 0.5)) P.glow(LX + x, y, [1, 0.95 - Math.abs(x) * 0.008, 0.72], 1);
      f.layer(G.left, 1, { x: LX - 100 - g, y: Y }); f.layer(G.right, 1, { x: LX - 10 + g, y: Y }); f.light(LX, 196, 90, br * 0.8, 1);
    }
    if (n === 27) for (let i = 0; i < 26; i++) { const q = clamp(gone * 1.5 - h2(i, 843) * 0.6, 0, 1); if (q > 0) P.ellipse(LX - 70 + h2(i, 844) * 140, 240 - h2(i, 845) * 6, 2 + q, 1, i % 2 ? 0x7c6c5c : 0x544c50); }
    A.loaf = k; A.steam = n === 35 || n === 48 || n === 50 || n === 51 ? 1 : 0.2; A.join = s.track('join', n === 56 ? 1 : 0, 2.4);
    if (A.join > 0.02) for (let i = 0; i < 70; i++) { const u = D.mod(h2(i, 846) + t * 0.22, 1), lift = 20 + h2(i, 847) * 46, x = LX + 8 + u * 134, y = 178 - Math.sin(u * 3.14) * lift - u * 22 + (h2(i, 848) - 0.5) * 12 * (1 - u); P.glow(x, y, [1, 0.88 - u * 0.5, 0.62 - u * 0.3], 1.2 * A.join); if (i % 3 === 0) P.glow(x + 1, y, [1, 0.8 - u * 0.5, 0.5 - u * 0.2], 1.1 * A.join); }
  }

  // ---------------------------------------------------------------- the road
  const WAY = (u) => { const y = 108 + Math.pow(u, 1.5) * 150; return [262 + Math.sin(u * 8.2 + 0.4) * (16 + u * 128) * (1 - u * 0.24) - u * 30, y]; };
  function paintRoad(k) {
    const far = k.layer(600, 90), L = k.layer(560, 190), G = [0xc4ccb0, 0x84a094, 0x587c80, 0x3c5c6c, 0x284458, 0x1a3046];
    D.paintRange(far, { ridge: D.ridge(851, 44, 26, 86, 0.5), cols: [0x9cacc0, 0x6c84a4, 0x506890, 0x3c5078], grain: 24, seed: 851 });
    const folds = [[0, 150, 30], [22, 210, 40], [58, 280, 60], [104, 340, 80]];
    for (let x = 0; x < 560; x++) for (let y = 18 + Math.round(Math.sin(x / 47) * 6 + Math.sin(x / 19) * 2); y < 190; y++) { let sh = 0; folds.forEach(([y0, len], i) => { const e = y0 + 24 + Math.sin(x / len * 6 + i * 2) * (8 + i * 5); if (y > e) sh = (y - e) / (26 + i * 12); }); L.put(x, y, pick(G, 1 + clamp(sh, 0, 1.4) * 2 + y / 150 + (vnoise(x / (4 + y / 24), y / (2 + y / 40), 852) - 0.5) * 1.6 - (sh > 0 && sh < 0.06 ? 0.9 : 0), x, y)); }
    for (let i = 0; i < 5200; i++) { const u = i / 5200, [x, y] = WAY(u), w = 1.4 + u * u * 15; for (let d = -w; d <= w; d += 0.7) { const yy = y - 80 + d * 0.32; L.put(x + 40 + d, yy, pick([0xf8ecd0, 0xd0c4b8, 0x98949c], 0.7 + (d + w) / w * 0.7 + (vnoise((x + d) / 4, yy / 2, 853) - 0.5) * 1.2, Math.round(x + d), Math.round(yy))); } }
    return { far, L, tree: D.paintPlant(k, 'cypress', 854, 1.8, [0x8ca49c, 0x587478, 0x38525f, 0x1c3246]) };
  }
  function road(f, s, A, t, v, n) {
    const G = A.road, P = f.at(1), away = n >= 60, two = { scale: 2 }, cast = {}, JX = away ? 116 : 386;
    f.camera(0);
    const sun = s.track('lastday', n === 40 ? 1 : 0, 6);
    if (n === 40) D.shine(f, 270, Math.round(124 - sun * 56), { r: 16 + Math.round(sun * 8), halo: 240 }); else { D.overcast(f); if (!away || n >= 67) D.drawStars(f, t, A.stars, away ? 0.5 : 1); if (away && n < 67) D.shine(f, 420, 98, { r: 8, halo: 120, cols: [0xf8d8b8, 0xd89c88] }); }
    f.layer(G.far, 0.2, { x: -40, y: 44 }); f.layer(G.L, 1, { x: -40, y: 80 });
    D.place(f, G.tree, 440, 178); D.place(f, G.tree, 464, 190);
    const N = 54, much = n === 37 ? clamp((v + 0.4) / 5, 0.25, 1) : away ? (n < 66 ? 0.5 : n === 66 ? 1 : 0) : 1, flow = s.track('flow', much, n === 67 ? 4 : 1.2), fade = away ? 0 : 1;
    // everyone on it, small and far to near and large; each with a lamp, coming; or without one, going
    const walkers = Array.from({ length: N }, (_, i) => { let u = D.mod(i / N * 0.9 + (away ? -1 : 1) * t * 0.0075, 0.9) + 0.02; return { i, u }; }).sort((a, b) => a.u - b.u);
    walkers.forEach(({ i, u }) => {
      if ((away ? 0.92 - u : u) > (n === 37 ? flow * 0.95 : 1)) return; if (away && h2(i, 855) > flow) return;
      if (away && n < 66 && u > 0.62) return;
      const [x0, y0] = WAY(u), side = (h2(i, 856) - 0.5) * (2 + u * u * 26), x = Math.round(x0 + side), y = Math.round(y0 + side * 0.3), [x1] = WAY(u + 0.01), dir = (x1 > x0) === !away ? 1 : -1, edge = clamp(Math.min(u - 0.01, 0.93 - u) * 24, 0, 1);
      if (u < 0.44) { const h = 3 + Math.round(u * 14); P.rect(x, y - h, u > 0.25 ? 3 : 2, h, away ? 0x6c6078 : [0xc88468, 0x7c98c0, 0xd8ccc0, 0xb88858][i % 4]); P.rect(x, y - h - 2, 2, 2, 0x8c6458); }
      else D.person(D.scaled(f.at(1, { reveal: edge }), x, y, u > 0.76 ? 1.5 : 1), x, y, { who: WHO[i % 10], figure: 'crowd', dir, pose: 'walk', frame: t * 3 + i, look: away ? 'down' : 'ahead', hand: away ? null : [7, -14] });
      if (!away) { const z = u < 0.44 ? 0.5 : u > 0.76 ? 1.5 : 1, lx = x + (u < 0.44 ? 2 : dir * 8 * z), ly = y - (u < 0.44 ? 4 + u * 10 : 13 * z), g = (0.85 + 0.15 * Math.sin(t * 5 + i * 3)) * edge; for (let a = 0; a < 1 + u * 2.4; a++) for (let b = 0; b < 1 + u * 3; b++) P.glow(lx + a, ly - b, [1, 0.84 - b * 0.06, 0.42], 1.15 * g); if (i % 2 || u > 0.6) f.light(lx, ly, 10 + u * 34, (0.16 + u * 0.4) * edge * (1 - sun * 0.7), 1); }
    });
    cast.rjesus = { ...two, person: 'jesus', x: JX, y: away ? 246 : 252, dir: !away || n === 70 ? -1 : 1, look: n === 62 || n === 44 ? 'up' : 'ahead', hand: n === 37 ? [9, -15] : n === 39 ? [8, -12] : n === 40 ? [6, -21] : n === 45 ? [8, -16] : n === 61 ? [6, -13] : n === 62 && v > 0.8 ? [6, -23] : n === 63 ? [8, -17] : n === 67 && v > 0.8 ? [7, -13] : n === 70 && v > 1 ? [8, -13] : null };
    f.light(JX, 208, 76, away ? 0.42 : 0.6, 1);
    if (away) {
      const T = [['peter', 158, 248], ['john', 182, 238], ['andrew', 204, 258], ['james', 78, 254], ['philip', 62, 238], ['matthew', 32, 258], ['thomas', 230, 242], ['bartholomew', 14, 240], ['jamesless', 246, 262], ['thaddaeus', 262, 238], ['zealot', 288, 254], ['judas', 336, 246]];
      T.forEach(([w, x, y], i) => { const grumble = n === 60 || n === 61; cast[`t${i}`] = { ...two, person: w, x: w === 'peter' && n >= 68 ? 148 : x, y, dir: x < JX ? 1 : -1, look: n === 66 && i % 3 === 0 ? 'down' : n === 62 ? 'up' : 'ahead', hand: w === 'peter' && (n === 68 || n === 69) && v > 0.6 ? (n === 68 ? [8, -16] : [4, -15]) : n === 69 && v > 1.2 && i % 2 ? [4, -14] : null, pose: w === 'peter' && n === 69 && v > 1 ? 'kneel' : w === 'matthew' || w === 'jamesless' ? 'sit' : 'stand', z: y * 1000 + x };
        if (n === 66 && i > 2 && i % 2) cast[`t${i}`].dir = 1;
        if (w === 'judas') { cast[`t${i}`].dir = n === 64 || n === 71 ? 1 : -1; cast[`t${i}`].look = n >= 70 || n === 64 ? 'down' : 'ahead'; cast[`t${i}`].x = n === 71 ? 368 : x; } });
      if (n <= 66) [['nahor', 384], ['jared', 412], ['enos', 442], ['lamech', 466]].forEach(([w, x], i) => { cast[`g${i}`] = { ...two, person: w, x: n === 66 && v > 0.6 + i * 0.4 ? x + 110 : x, y: 240 + (i % 2) * 9, dir: n === 60 || n === 61 ? (i % 2 ? -1 : 1) : -1, hand: n === 60 && v > 0.6 && i % 2 ? [7, -18] : n === 61 && i === 2 ? [6, -14] : null, look: n === 65 ? 'down' : 'ahead' }; });
      f.light(200, 214, 90, 0.2 + (n >= 68 ? 0.3 : 0), 1); f.light(420, 214, 70, n <= 66 ? 0.25 : 0, 1);
      if (n === 71) f.light(368, 214, 40, 0.25, 1);
    }
    D.drawCast(f, s, A.mem, cast, { rjesus: JX, ...Object.fromEntries([158, 184, 206, 82, 58, 36, 230, 14, 252, 276, 298, 336].map((x, i) => [`t${i}`, x])), g0: 384, g1: 412, g2: 442, g3: 466 }, { fade: 0.9, walk: () => ({ pace: 30, max: 4 }) });
    A.up = n === 62 ? clamp((v - 0.8) / 2.4, 0, 1) : 0; A.wind = n === 63 ? 1 : 0;
  }

  D.scene({
    id: 'living-bread',
    textArea: 'top',
    verses: {
      '6:22': 'The next day, past the drying nets, the sea lies empty. The people look for the one boat, and it is gone.',
      '6:23': 'Other boats come in from Tiberias, sail after sail.',
      '6:24': 'They crowd aboard, and the whole fleet stands away for Capernaum, seeking Jesus.',
      '6:25': 'They find him in the synagogue of black stone. Rabbi, when camest thou hither?',
      '6:26': 'He answers them: ye seek me because ye did eat, and were filled. They look at the floor.',
      '6:27': 'A loaf on a table, going to dust. Labour not for the meat which perisheth.',
      '6:28': 'What shall we do? They hold out their hands.',
      '6:29': 'He points up into the light: believe on him whom he has sent.',
      '6:30': 'They want a sign, and the benches buzz with it.',
      '6:31': 'Before sunrise in the desert, long ago, something white comes down over the camp, and they gather it.',
      '6:32': 'Moses himself stands looking up. It was not he who gave it.',
      '6:33': 'The sun rises on it: the bread of God comes down from heaven, and gives life to the world.',
      '6:34': 'They come close to him: Lord, evermore give us this bread.',
      '6:35': 'One whole loaf, in its own light. I am the bread of life.',
      '6:36': 'He looks round the benches. They have seen him, and here and there a face turns away.',
      '6:37': 'By night, out of the far hills, people come to him with lamps along a winding road; he will not cast one out.',
      '6:38': 'He looks up into the great window. He came down from heaven to do his Father’s will.',
      '6:39': 'He stands at the end of the road and counts them in. Not one of the lights is to be lost.',
      '6:40': 'The sun comes up over the head of the road, on all of them: the last day.',
      '6:41': 'In the synagogue they begin to murmur, head to head.',
      '6:42': 'An elder points at him. Is not this the son of Joseph?',
      '6:43': 'He lifts his hand. Murmur not among yourselves.',
      '6:44': 'On the dark road they are still coming, drawn one after another.',
      '6:45': 'He holds out his hand to them: every man that has heard comes.',
      '6:46': 'He lays a hand on his breast. He alone has seen the Father.',
      '6:47': 'He says it to all of them: he that believes has everlasting life.',
      '6:48': 'The loaf, and quiet, and stars in the window.',
      '6:49': 'The old camp under a sky of ash. The manna is gone, and there are only heaps of stones over the dead.',
      '6:50': 'The loaf is broken, and light stands in the breaking of it.',
      '6:51': 'It shines through the room. The bread that I will give is my flesh, for the life of the world.',
      '6:52': 'They are on their feet, quarrelling, their hands in the air.',
      '6:53': 'Beside the broken bread there is a cup.',
      '6:54': 'It is full to the brim, and dark red, and it begins to shine.',
      '6:55': 'Bread and cup, meat indeed and drink indeed.',
      '6:56': 'The light of the one goes over into the other.',
      '6:57': 'Evening burns in the round window. As he lives by the Father, he says, so they shall live by him.',
      '6:58': 'Bread comes down again over the sleeping tents, but this is bread to live for ever by.',
      '6:59': 'So he taught them in Capernaum, in the last of the sun.',
      '6:60': 'Outside, on the same road, his disciples stop and complain. This is an hard saying.',
      '6:61': 'He turns to them: doth this offend you?',
      '6:62': 'He points up, and light goes up from him into the sky.',
      '6:63': 'A wind runs over the hill. The words are spirit, and they are life.',
      '6:64': 'He knows who does not believe. One of the twelve has turned his face away.',
      '6:65': 'He says it again, quietly, and they will not look at him.',
      '6:66': 'They go. The road fills with backs, up and away into the hills, and no lamps.',
      '6:67': 'The road is empty. He looks at the twelve: will ye also go away?',
      '6:68': 'Peter comes to him. Lord, to whom shall we go?',
      '6:69': 'He kneels: thou art the Christ, the Son of the living God.',
      '6:70': 'I have chosen you twelve, he says, and one of you is a devil.',
      '6:71': 'At the edge of the light stands Judas, apart, looking at the ground.',
    },
    setup(k) {
      return { mem: {}, sails: paintSails(k), hall: paintHall(k), camp: paintCamp(k), table: paintTable(k), road: paintRoad(k), stars: D.makeStars(170, 520, 120) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where + (where === 'road' && n >= 60 ? 'away' : where === 'camp' && n === 49 ? 'dead' : ''));
      D.daylight(f, s, SKIES, skyOf(n), { sails: 138, hall: 124, camp: 170, table: 160, road: 110 }[where], n === 40 || n === 33 ? 5 : 2.4);
      f.haze = 0.09; f.wash = 0.5;
      ({ sails, hall, camp, table, road })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'hall') { // the sun comes through the window in spokes
        const c = n >= 57 ? [0.34, 0.19, 0.08] : [0.24, 0.22, 0.15]; for (let y = 118; y < 256; y++) for (let x = 100; x < 400; x++) { const p = (y - 118) / 138, u = (x - 240 + p * 16) / (HR + p * 62); if (Math.abs(u) >= 1) continue; const bar = Math.abs(D.mod(u * 3.4 + 0.5, 1) - 0.5) < 0.09 ? 0.2 : 1, a = A.beam * bar * (1 - Math.abs(u) ** 3) * (0.8 - p * 0.5); if (a > bayer(x, y)) f.add(x, y, c[0], c[1], c[2]); }
        D.particles(t, 0.12, 6, (i, age, u) => f.add(160 + h2(i, 861) * 160, 130 + h2(i, 862) * 100 + age * 3, 0.5 * Math.sin(u * 3.1), 0.42 * Math.sin(u * 3.1), 0.26 * Math.sin(u * 3.1)));
      }
      if (A.where === 'camp' && A.flakes) for (let i = 0; i < 130; i++) { const u = D.mod(h2(i, 863) + t * (0.05 + h2(i, 864) * 0.04), 1), x = h2(i, 865) * 500 - 10 + Math.sin(t * 0.8 + i) * 7, y = u * (190 + h2(i, 866) * 70); f.blend(x, y, 0xffffff, 0.95); if (i % 3 === 0) f.blend(x + 1, y, 0xdce8ff, 0.9); }
      if (A.where === 'camp' && n === 49) for (let i = 0; i < 40; i++) { const u = D.mod(h2(i, 870) + t * 0.12, 1), x = u * 560 - 40, y = 190 + h2(i, 871) * 70; for (let j = 0; j < 20; j++) f.blend(x - j, y + Math.sin((x - j) / 22) * 2, 0xc4a48c, 0.4 * (1 - j / 20)); }
      if (A.where === 'camp' && n === 33) D.shaft(f, t, 190, 250, 0.5, { spread: 60, lean: -30, color: 0xfff0c8 });
      if (A.where === 'table') { D.particles(t, 0.35, 4, (i, age, u) => f.puff(LX + (h2(i, 867) - 0.5) * 90 + Math.sin(age * 1.4 + i) * 7, 170 - age * 15, 3 + u * 7, A.steam * 0.34 * Math.sin(u * 3.1), 0xffe8c8)); if (A.loaf > 0.6) D.haze(f, t, 110, 200, 0xffdca0, 0.1 * A.loaf, 4); }
      if (A.where === 'road') {
        if (A.up > 0) D.shaft(f, t, 116, 250, A.up, { spread: 34, lean: 0, color: 0xfff0d0 });
        if (A.wind) for (let i = 0; i < 40; i++) { const u = D.mod(h2(i, 868) + t * 0.32, 1), x = u * 560 - 40, y = 120 + h2(i, 869) * 140 + Math.sin(u * 9 + i) * 8; for (let j = 0; j < 22; j++) f.blend(x - j, y + Math.sin((u * 560 - j) / 24) * 2, 0xe8e0d8, 0.42 * (1 - j / 22)); }
        if (n >= 60) D.haze(f, t, 98, 150, 0xc4a8a4, 0.18, 4); else D.haze(f, t, 100, 134, 0x7c98c0, 0.16, 4);
      }
    },
  });
})(globalThis.Diorama);
