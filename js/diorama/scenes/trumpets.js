// Revelation 8-9. Silence, and one great rope of incense going up from a golden altar. Then seven trumpets: a green valley a third of
// it burning; a mountain of fire coming down on the ships; a star falling into the rivers; the sun and the moon with a third part
// put out; the pit, and a smoke as big as the sky, and what comes out of it; and an army past counting over the Euphrates.
// Its own: that smoke, and the locust shown as tall as a house. People are shown afterwards, never being hurt.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, mixc, smooth } = D, R = (D.REV = D.REV || {});       // D.REV: painters shared by this book
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const WHITE = [0xffffff, 0xf4e8d4, 0xc4b4ac];

  const SKIES = {
    hush: { cols: [0x0c1840, 0x183064, 0x2c5488, 0x5c88a8, 0xb4c8b8], amb: [0.66, 0.72, 0.9] },
    cast: { cols: [0x180c2c, 0x401c44, 0x803c50, 0xd07c54, 0xffc878], amb: [0.76, 0.62, 0.7] },
    green: { cols: [0x386c94, 0x7098a8, 0xa8b8ac, 0xd4ccac, 0xf0dcb0], amb: [0.92, 0.9, 0.88] },
    sea: { cols: [0x14182c, 0x34283c, 0x74403c, 0xc46c3c, 0xfcac50], amb: [0.62, 0.52, 0.58] },
    rivers: { cols: [0x101838, 0x28305c, 0x504c78, 0x8c7088, 0xd0a090], amb: [0.66, 0.64, 0.8] },
    split: { cols: [0x0c1030, 0x18204c, 0x2c3868, 0x4c5884, 0x8088a0], amb: [0.62, 0.62, 0.78] },
    pit: { cols: [0x2c2838, 0x584844, 0x94704c, 0xd09c54, 0xf4cc78], amb: [0.78, 0.68, 0.62] },
    pitDark: { cols: [0x0c0a14, 0x1c161c, 0x342824, 0x5c4430, 0x946c40], amb: [0.52, 0.46, 0.5] },
    beast: { cols: [0x1c1018, 0x3c201c, 0x744020, 0xb87430, 0xecb454], amb: [0.88, 0.76, 0.7] },
    river: { cols: [0x0c1430, 0x20284c, 0x4c3c5c, 0x985868, 0xe89870], amb: [0.62, 0.54, 0.68] },
    charge: { cols: [0x18081c, 0x44142c, 0x8c2830, 0xdc5c30, 0xffb048], amb: [0.88, 0.66, 0.62] },
    after: { cols: [0x18181c, 0x302c2c, 0x504840, 0x7c6c54, 0xb09c70], amb: [0.62, 0.58, 0.6] },
  };
  const key = (c, n) => (c - 8) * 100 + n;
  const placeOf = (q) => (q <= 6 ? 'silence' : q === 7 ? 'green' : q <= 9 ? 'sea' : q <= 11 ? 'rivers' : q <= 13 ? 'lights' : q <= 106 || q === 111 || q === 112 ? 'pit' : q <= 110 ? 'locust' : q <= 116 ? 'euphrates' : q <= 119 ? 'charge' : 'idols');
  const skyOf = (q) => (q <= 4 ? 'hush' : q <= 6 ? 'cast' : q === 7 ? 'green' : q <= 9 ? 'sea' : q <= 11 ? 'rivers' : q <= 13 ? 'split' : q === 101 ? 'pit' : q <= 106 || q === 111 || q === 112 ? 'pitDark' : q <= 110 ? 'beast' : q <= 116 ? 'river' : q <= 119 ? 'charge' : 'after');

  // a long straight trumpet of gold from (x, y), pointing along angle a
  R.trumpet = function (L, x, y, a, len, w) {
    const dx = Math.cos(a), dy = Math.sin(a), put = L.glow ? (i, j, c) => L.glow(i, j, c, 0.96) : null;
    for (let q = 0; q < len; q += 0.6) { const u = q / len, r = w * (u < 0.03 ? 1.6 : 0.55 + u * 0.35 + Math.max(0, u - 0.8) ** 1.5 * 34); for (let j = -r; j <= r; j += 0.7) put(x + dx * q - dy * j, y + dy * q + dx * j, D.rgb(pick([0xfff4b8, 0xfcd468, 0xd89838, 0x9c6028], (j / r + 1) * 1.5 + (u > 0.97 ? -1 : 0), q, j))); }
  };
  const ARMS = [[[0.07, -0.78, 0.05], [0.2, -0.72, 0.046], [0.26, -0.88, 0.032]], [[-0.07, -0.78, 0.05], [0.08, -0.66, 0.05], [0.2, -0.86, 0.032]]];
  const REST = [[[0.08, -0.78, 0.05], [0.13, -0.62, 0.05], [0.08, -0.5, 0.034]], [[-0.08, -0.78, 0.05], [-0.13, -0.62, 0.05], [-0.06, -0.5, 0.034]]];
  function herald(k, h, blowing, warm, raise) {
    const L = R.angel(k, h, { arms: blowing ? ARMS : REST, raise: raise ?? (blowing ? -0.95 : 0.8), feathers: warm ? [0xffffff, 0xfff0c8, 0xf0c890, 0xb88868, 0x7c5c60] : [0xffffff, 0xe8f0fc, 0xb8c8e8, 0x8090c0, 0x545c90] }), W = L.w, B = k.layer(W + Math.round(h * 0.7), L.h + 30);
    for (let p = 0; p < L.w * L.h; p++) if (L.mask[p]) { const q = (Math.floor(p / W) + 30) * B.w + (p % W); B.mask[q] = 1; for (let i = 0; i < 3; i++) { B.alb[q * 3 + i] = L.alb[p * 3 + i]; B.emis[q * 3 + i] = L.emis[p * 3 + i]; } }
    if (blowing) R.trumpet(B, W / 2 + h * 0.08, B.h - 3 - h * 0.9, -0.3, h * 0.82, h * 0.022); else R.trumpet(B, W / 2 + h * 0.02, B.h - 3 - h * 0.62, 1.35, h * 0.5, h * 0.018);
    return { L: B, cx: W / 2 };
  }
  R.herald = herald;
  const drawHerald = (f, H, x, foot, o) => f.layer(H.L, 1, { x: Math.round(x - H.cx), y: Math.round(foot - H.L.h), ...o });
  // the angel of this verse, high at the side, sounding; `left` seconds until it has gone again
  function sound(f, s, A, v, t, x, foot) { const k = clamp(v / 0.6, 0, 1); drawHerald(f, A.blow, x, foot + Math.sin(t * 1.3) * 2, { reveal: k }); f.light(x + 40, foot - 60, 80, 0.5 * k, 1); }

  // ---------------------------------------------------------------- silence in heaven
  function paintSilence(k) {
    const floor = k.layer(480, 90), altar = k.layer(84, 66), G = [0xfff4b8, 0xfcd070, 0xd49440, 0x98602c, 0x643c2c];
    for (let y = 0; y < 90; y++) for (let x = 0; x < 480; x++) { const step = y < 40 ? Math.floor(y / 10) : 9, d = Math.abs(x - 150) / 250; floor.put(x, y, pick([0xf4fcff, 0xbcd8e8, 0x7ca4c8, 0x4c74a4, 0x305484, 0x1c3860], (step < 9 ? (y % 10 < 2 ? 0.5 : 1.5 + step * 0.35 + (y % 10) * 0.05) : 1.4 + (y - 40) / 20) + d * 1.4 + (vnoise(x / 30, y / 2, 401) - 0.5) * 0.6, x, y)); }
    for (let y = 0; y < 66; y++) for (let x = 0; x < 84; x++) { const d = Math.abs(x - 41.5), lip = y >= 12 && y < 18, base = y > 58, horn = y < 12 && d > 32 && d < 40 && y > (40 - d) * 1.2; if (!(horn || (lip && d < 41) || (base && d < 40) || (y >= 18 && y <= 58 && d < 34))) continue; const panel = !lip && !base && !horn && d < 26 && y > 24 && y < 53; altar.put(x, y, pick(G, (lip || horn ? 0.4 : panel ? 2.2 : 1.1) + (x - 20) / 60 + (y === 18 || y === 59 ? 1.2 : 0) + (panel && Math.abs(Math.hypot(d, (y - 38) * 1.1) - 11) < 1.3 ? -1.6 : 0), x, y)); }
    return { floor, altar, rest: herald(k, 84, false), up: herald(k, 84, true, false, 0.8), priest: R.angel(k, 92, { arms: [[[0.08, -0.78, 0.05], [0.22, -0.68, 0.05], [0.36, -0.74, 0.034]], [[-0.08, -0.78, 0.05], [-0.14, -0.62, 0.05], [-0.06, -0.5, 0.034]]], feathers: [0xffffff, 0xfff0c8, 0xf4cc88, 0xb88858, 0x80584c] }) };
  }
  function silence(f, s, A, t, v, q) {
    const S = A.silence, P = f.at(1), X = 150, FOOT = 208;
    f.camera(0); D.overcast(f); D.drawStars(f, q === 1 ? 0 : t, A.stars, 0.8);
    f.layer(S.floor, 1, { y: 180 }); f.water(0, 222, 480, 270, 222, 1);
    const seven = s.track('seven', q >= 2 ? 1 : 0.0, 2), given = q > 2 ? 1 : q === 2 ? 0 : 0;
    // the seven who stand before God, back along the steps
    for (let i = 6; i >= 0; i--) {
      const x = 226 + i * 38, y = 236 - Math.abs(i - 6) * 3, k = q === 2 ? clamp((v - i * 0.28) / 0.8, 0, 1) : seven, up = q === 6 && v > 0.8 + i * 0.3; if (k <= 0.02) continue;
      drawHerald(f, up ? S.up : S.rest, x, y, { reveal: q === 1 ? 0 : k }); f.light(x, y - 50, 44, 0.22 * k, 1);
    }
    D.place(f, S.altar, X, FOOT, { flat: true });
    const burn = q === 5 && v > 1.4 ? 0.5 : 1; if (q >= 3) { D.fire(P, t, X, FOOT - 54, 24, 13 * burn, 1); f.light(X, FOOT - 60, 130, 0.9 * burn, 1); } else f.light(X, FOOT - 40, 80, 0.4, 1);
    const come = s.track('priest', q >= 3 && q <= 5 ? 1 : 0, 1.6);
    if (come > 0.02) {
      const hx = 78 + 33, hy = FOOT + 4 - 68, L = S.priest; f.layer(L, 1, { x: 78 - L.w / 2, y: FOOT + 6 - L.h, reveal: come });
      // the golden censer, on its chains; and in 8:5 what is in it goes down to the earth
      const swing = q === 5 ? clamp((v - 0.6) / 0.5, 0, 1) : 0, a = Math.sin(t * 1.5) * 0.24 + swing * 0.9, cx = hx + Math.sin(a) * 20, cy = hy + Math.cos(a) * 20;
      if (come > 0.7) { for (const e of [-3, 0, 3]) P.line(hx, hy, cx + e, cy, 0xf4c868, 1); P.ellipse(cx, cy + 3, 5, 4, (x, y) => pick([0xfff0a8, 0xf0b850, 0xa8682c], (y - cy) / 3 + 0.4, x, y)); P.glow(cx, cy, [1, 0.6, 0.24], 1.2); P.glow(cx - 1, cy, [1, 0.8, 0.4], 1.2); P.glow(cx + 1, cy, [1, 0.8, 0.4], 1.2); }
      A.censer = [cx, cy];
    }
    if (q === 5) for (let i = 0; i < 9; i++) { const u = clamp((v - 1.1 - i * 0.12) / 1.5, 0, 1); if (u > 0 && u < 1) { const x = lerp(120, 250 + i * 26, u), y = lerp(150, 300, u * u) - Math.sin(u * 3.14) * 26; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (a * a + b * b < 10) P.glow(x + a, y + b, a * a + b * b < 4 ? [1, 0.96, 0.7] : [1, 0.6, 0.2], 1.2); f.light(x, y, 50, 0.8, 1); } }
    D.person(P, 28, 258, { who: 'patmosJohn', dir: 1, look: 'up', blink: t % 4 < 0.1, pose: q === 1 ? 'kneel' : 'stand' }); f.light(28, 246, 36, 0.6, 1);
    A.incense = q === 4 ? 1.5 : q === 3 ? clamp(v / 3, 0, 1) : q >= 5 ? 0.5 : 0;
  }

  // ---------------------------------------------------------------- the first trumpet: trees and grass
  const VALE = (x) => 176 + Math.sin(x / 74 + 0.6) * 14 + Math.sin(x / 31) * 3;
  function paintGreen(k) {
    const far = k.layer(600, 120), live = k.layer(600, 150), dead = k.layer(600, 150);
    D.paintRange(far, { ridge: (x) => D.ridge(411, 70, 30, 90, 0.5)(x) - 40 * Math.exp(-(Math.abs((x - 380) / 80) ** 1.4)), cols: [0xc4d0c8, 0x90a8a8, 0x6c8890, 0x54707c], foot: 0xd8d8c0, grain: 24, snow: 6, seed: 411 });
    const land = (L, cols, marks) => D.paintLand(L, { top: 130, line: (x) => VALE(x - 40), bottom: 280, seed: 412, swell: 1.4, cols, marks });
    land(live, [0xc8dc80, 0x94bc5c, 0x649448, 0x44703c, 0x305434], [['grass', 14, [0xe4f0a0, 0x7cac50, 0x34603a]]]);
    land(dead, [0x7c6450, 0x54443f, 0x3c3034, 0x2a222a, 0x1c181f], [['grass', 7, [0xa46844, 0x443438, 0x1c181f]], ['stone', 1.5, [0x9c8878, 0x5c5050, 0x2a222a]]]);
    const C = [0xe0ec94, 0xa4cc60, 0x6ca048, 0x44743c, 0x2c5034], B = [0x8c5440, 0x5c3834, 0x40282c, 0x2c1e24, 0x1c141a];
    return { far, live, dead, oak: D.paintPlant(k, 'oak', 413, 1.1, C), burnt: D.paintPlant(k, 'oak', 413, 1.1, B), small: D.paintPlant(k, 'oak', 414, 0.6, C), smallB: D.paintPlant(k, 'oak', 414, 0.6, B), cyp: D.paintPlant(k, 'cypress', 415, 1.1, C), cypB: D.paintPlant(k, 'cypress', 415, 1.1, B) };
  }
  const TREES = [[60, 26, 'small'], [30, 62, 'oak'], [120, 40, 'cyp'], [140, 46, 'cyp'], [170, 22, 'small'], [214, 60, 'oak'], [262, 24, 'small'], [300, 34, 'cyp'], [336, 26, 'small'], [404, 50, 'oak'], [450, 24, 'small'], [100, 78, 'small'], [470, 74, 'cyp']];
  function green(f, s, A, t, v) {
    const G = A.green, P = f.at(1), burn = clamp((v - 1.4) / 3, 0, 1), edge = lerp(-60, 176, burn);
    f.camera(0); D.overcast(f);
    f.layer(G.far, 0.3, { x: -40, y: 66 }); f.layer(G.live, 1, { x: -40, y: 130 });
    // the burnt third, spreading from the left with fire along its edge
    const L = G.dead; for (let y = 0; y < 140; y++) { const e = Math.min(479, edge + Math.sin(y / 9) * 9 + vnoise(y / 5, 2, 416) * 14); for (let x = 0; x < e; x++) { const p = y * 600 + x + 40; if (L.mask[p]) P.put(x, y + 130, [L.alb[p * 3], L.alb[p * 3 + 1], L.alb[p * 3 + 2]]); } }
    [...TREES].sort((a, b) => a[1] - b[1]).forEach(([x, d, kind]) => { const y = Math.round(VALE(x) + d), hot = clamp((edge - x + 30) / 60, 0, 1); D.place(f, G[kind], x, y, { reveal: 1 - hot }); if (hot > 0) { D.place(f, G[kind === 'oak' ? 'burnt' : `${kind}B`], x, y, { reveal: hot }); const h = kind === 'oak' ? 112 : kind === 'cyp' ? 60 : 62; D.fire(P, t + x, x, y - h * (kind === 'cyp' ? 0.3 : 0.8), kind === 'cyp' ? 6 : h * 0.28, h * (kind === 'cyp' ? 0.9 : 0.4), Math.sin(Math.min(1, hot) * 2.4)); for (const e of [-0.3, 0.05, 0.32]) D.fire(P, t + x + e * 9, x + e * h, y - h * (0.62 - Math.abs(e) * 0.4), 4, 11, hot * (hot < 1 ? 1 : 0.7)); f.light(x, y - h / 2, h * 1.6, 0.8 * hot, 1); } });
    for (let x = 0; x < Math.min(480, edge); x += 9) if (edge - x < 60) D.fire(P, t + x, x, VALE(x) + 18 + h2(x, 417) * 60, 5, 10, 1);
    sound(f, s, A, v, t, 402, 146); A.edge = edge;
  }

  // ---------------------------------------------------------------- the second trumpet: a great mountain burning with fire
  const SEA = 178;
  function paintSea(k) {
    const M = k.layer(210, 170), C = [0xffc468, 0xc86c40, 0x7c4040, 0x4c2c38, 0x30202e, 0x1c1420];
    const ridge = R.through([[0, 120], [16, 92], [44, 70], [70, 34], [96, 10], [112, 22], [138, 52], [168, 74], [196, 108], [210, 126]], 3, 421), under = R.through([[0, 122], [30, 142], [76, 160], [120, 164], [170, 146], [210, 128]], 4, 422);
    for (let x = 0; x < 210; x++) for (let y = Math.floor(ridge(x)); y <= under(x); y++) { const plate = vnoise(x / 40, y / 34, 423) * 2 + vnoise(x / 9, y / 9, 420) * 0.25 + (x * 0.6 - y * 0.5) / 60, crack = Math.abs(D.mod(plate, 1) - 0.5) < 0.012 + (y / 170) * 0.05; if (crack) M.glow(x, y, y > 90 ? [1, 0.82, 0.4] : [1, 0.5, 0.2], 1); else M.put(x, y, pick(C, 3.6 - (y / 170) * 2.2 + (D.mod(plate, 1) - 0.5) * 1.6 + (vnoise(x / 4, y / 4, 424) - 0.5), x, y)); }
    const ship = (broken) => { const L = k.layer(70, 62), W = [0xc89468, 0x8c5c48, 0x5c3c3c, 0x3c2830]; for (let x = 4; x < 66; x++) { const u = (x - 35) / 31, top = 42 - Math.abs(u) ** 3 * 9, bot = 58 - u * u * 12; if (broken && Math.abs(x - 34 + Math.sin(top) * 2) < 5) continue; for (let y = top; y < bot; y++) L.put(x, y, pick(W, 0.6 + (y - top) / 5 + (Math.floor(y) % 4 === 0 ? 0.8 : 0), x, y)); } for (let y = broken ? 26 : 5; y < 44; y++) L.rect(34, y, 2, 1, 0x5c3c3c); if (!broken) for (let y = 9; y < 34; y++) for (let x = 0; x < 34; x += 0.5) { const b = Math.sin((y - 9) / 25 * 3.14) * 5; L.put(19 + x + b * (x / 34), y, pick([0xfff0d0, 0xe0c0a0, 0xa88880], 0.4 + x / 24 + (y % 8 === 0 ? 0.5 : 0), 0, y)); } else { L.line(35, 27, 54, 38, 0x5c3c3c, 2); for (let i = 0; i < 60; i++) L.put(40 + h2(i, 1) * 14, 32 + h2(i, 2) * 10, 0xa88880); } return L; };
    return { M, ship: ship(false), wreck: ship(true) };
  }
  function sea(f, s, A, t, v, q) {
    const W = A.sea, P = f.at(1), u = q === 8 ? clamp((v - 0.6) / 3.2, 0, 1) : 1, x = lerp(330, 152, u), y = lerp(20, SEA + 118, u ** 1.8), hit = q === 8 ? clamp((v - 2.8) / 2.2, 0, 1) : 1, red = s.track('red', hit, 1.6);
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 0.4);
    if (u < 1 || y < SEA + 110) { f.light(x, y, 280, 1.1, 1); f.layer(W.M, 1, { x: Math.round(x - 105), y: Math.round(y - 110) }); }
    D.drawSea(f, t, SEA, [0xffc880, 0x885c5c, 0x503c50, 0x2c2438], 0.3 + hit * (1 - hit) * 2);
    // the third part of the sea becomes blood
    if (red > 0) for (let yy = SEA + 1; yy < 270; yy++) { const p = (yy - SEA) / 92, e = 60 + red * (120 + p * 36) + Math.sin(yy / 7) * 12, row = h2(yy, 7) * 6.3; for (let xx = 0; xx < e; xx++) { if (xx > e - 30 && (e - xx) / 30 < bayer(xx, yy)) continue; const w = Math.sin(xx * 0.09 + t * 1.2 * (h2(yy, 8) > 0.5 ? 1 : -1) + row) * Math.sin(xx * 0.023 - t * 0.5 + row * 0.7); P.put(xx, yy, w > 0.5 ? 0xf08868 : p < 0.2 ? 0x9c2c3c : p < 0.55 ? 0x6c1c30 : 0x441424); } }
    const splash = hit * (1 - hit) * 4;
    if (splash > 0.02) for (let i = -60; i <= 60; i++) { const h = splash * (44 - Math.abs(Math.abs(i) - 26) * 0.9) * (0.7 + h2(i, 425) * 0.6); for (let j = 0; j < h; j++) if (h2(i, j) > 0.24) P.put(152 + i * (1 + splash * 0.3), SEA + 14 - j, j > h - 5 ? 0xfff0d8 : j % 3 ? 0xd89078 : 0xa45c5c); }
    [[60, 214, 0.9], [196, 204, 0.4], [286, 226, 0], [390, 206, 0], [436, 240, 0], [118, 246, 0.7]].forEach(([sx, sy, late], i) => { const third = i === 0 || i === 5, b = third && q === 9 ? clamp((v - 0.6 - late) / 1.4, 0, 1) : 0, rock = Math.sin(t * 1.4 + i) * 2 + splash * 5 * Math.sin(t * 9 + i); f.layer(W.ship, 1, { x: sx - 35, y: Math.round(sy - 56 + rock), clipBottom: sy, reveal: 1 - b }); if (b > 0) f.layer(W.wreck, 1, { x: sx - 35, y: Math.round(sy - 56 + rock + b * 16), clipBottom: sy, reveal: b }); });
    if (q === 9) for (let i = 0; i < 26; i++) { const xx = Math.round(14 + h2(i, 426) * 150), yy = Math.round(194 + h2(i, 427) * 70), k = clamp(v * 1.4 - h2(i, 428) * 3, 0, 1); if (k > 0) { P.rect(xx - 4, yy - 2 + Math.round(Math.sin(t + i)), 8, 2, 0xf4c8b0); P.rect(xx + 4, yy - 3 + Math.round(Math.sin(t + i)), 2, 4, 0xc88c84); } }
    if (q === 8) sound(f, s, A, v, t, 64, 158);
    A.trail = u < 1 ? [x, y] : null; A.steam = q === 9 ? 0.8 : hit;
  }

  // ---------------------------------------------------------------- the third trumpet: the star Wormwood, and the rivers
  function paintRivers(k) {
    const far = k.layer(560, 120), make = (W) => {
      const L = k.layer(520, 190), C = [0xe0b8a8, 0xac8494, 0x785c78, 0x544260, 0x382e48, 0x241e34];
      // three shelves of rock, and the rivers dropping from one to the next
      const SH = [[0, 44, 118, 6], [66, 96, 186, 9], [128, 156, 280, 13]];
      for (let y = 0; y < 190; y++) for (let x = 0; x < 520; x++) {
        let n = -1; const edge = (i) => SH[i][0] + 12 + Math.sin(x / (30 + i * 12) + i * 2) * 5 + vnoise(x / 14, i, 431) * 6; for (let i = 0; i < 3; i++) if (y >= edge(i)) n = i; if (n < 0) continue;
        const d = y - edge(n), lipAt = 26 + n * 5, falls = d > lipAt, mids = n === 0 ? [150, 330] : n === 1 ? [130, 270, 400] : [90, 300]; let w = 9; for (const m of mids) w = Math.min(w, Math.abs(x - m - Math.sin(y / 12 + m) * (falls ? 1 : 9)) / (9 + n * 7 + (falls ? 0 : d * 0.14)));
        if (w < 1) L.put(x, y, falls ? pick(W, 0.2 + (Math.sin(x * 1.5 + Math.sin(y / 9)) + 1) * 0.7 + w * 0.6, x, y) : pick(W, 1.3 + w * 0.8 + (vnoise(x / 9, y / 2, 432) - 0.5) * 2, x, y));
        else if (w < 1.16) L.put(x, y, C[0]);
        else L.put(x, y, falls ? pick(C, 1.6 + (d - lipAt) / 24 + D.mod(x + Math.sin(y / 15) * 2 + h2(Math.floor(x / 9), n) * 3, 9) / 9 * 1.8 + (h2(Math.floor(x / 9), n + 5) - 0.5) * 1.1 + (vnoise(x / 3, y / 9, 433) - 0.5) * 0.5, x, y) : pick([0xb8b488, 0x84906c, 0x5c6c58, 0x40504c], 0.6 + d / 16 + (vnoise(x / 7, y / 3, 434) - 0.5) * 1.6, x, y));
      }
      return L;
    };
    D.paintRange(far, { ridge: D.ridge(435, 60, 46, 70, 0.6), cols: [0xc8a8b0, 0x907c98, 0x686084, 0x4c4870], foot: 0xc8a0a0, grain: 20, snow: 7, seed: 435 });
    return { far, clean: make([0xffffff, 0xb8e4ec, 0x74b8d0, 0x4488b0, 0x2c608c]), bitter: make([0xd8d888, 0x98a050, 0x647038, 0x40502f, 0x28361f]) };
  }
  function rivers(f, s, A, t, v, q) {
    const W = A.rivers, P = f.at(1), u = q === 10 ? clamp((v - 0.8) / 2.6, 0, 1) : 1, bad = s.track('bitter', q === 11 ? 1 : 0, 3.4), x = lerp(410, 270, u), y = lerp(-20, 178, u * u), cast = {};
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 0.8);
    f.layer(W.far, 0.3, { x: -40, y: 46 }); f.layer(W.clean, 1, { x: -20, y: 88 }); if (bad > 0) f.layer(W.bitter, 1, { x: -20, y: 88, reveal: bad });
    f.water(0, 226, 480, 270, 226, 1);
    const glowK = q === 11 ? 0.5 - bad * 0.3 : 1; for (let a = -20; a <= 20; a++) { const g = (1 - Math.abs(a) / 21) ** 1.5 * 1.6 * glowK; if (g > 0.3) { P.glow(x + a, y, [1, 0.96, 0.7], g); P.glow(x, y + a, [1, 0.96, 0.7], g); } } for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) if (a * a + b * b < 38) P.glow(x + a, y + b, a * a + b * b < 16 ? [1, 1, 0.92] : [1, 0.84, 0.44], 1.2 * glowK);
    f.light(x, y, 190, 1.1 * glowK, 1);
    const drink = [['drA', 'cainan', 180, 250, 1], ['drB', 'ruth', 214, 256, -1], ['drC', 'jared', 376, 252, -1], ['drD', 'boaz', 410, 258, -1]];
    drink.forEach(([key2, person, px, py, dir], i) => { cast[key2] = { person, x: q === 11 && v > 3 ? px + (i < 2 ? -26 : 30) : px, y: py, scale: 1.5, dir: q === 11 && v > 3 ? -dir : dir, look: q === 10 ? 'up' : 'down', pose: q === 11 && v < 2 ? 'kneel' : 'stand', hand: q === 11 && v > 1 && v < 2.6 ? [4, -18] : q === 11 && v >= 2.6 ? [8, -6] : null }; });
    D.drawCast(f, s, A.mem, cast, { drA: 180, drB: 214, drC: 376, drD: 410 }); f.light(200, 240, 60, 0.4, 1); f.light(392, 240, 60, 0.4, 1);
    if (q === 10) sound(f, s, A, v, t, 60, 150); A.tail = u < 1 ? [x, y, u] : null; A.spray = 1;
  }

  // ---------------------------------------------------------------- the fourth trumpet: a third part of the lights
  function paintLights(k) {
    const land = k.layer(560, 80), far = k.layer(560, 60), town = k.layer(150, 40);
    D.paintRange(far, { ridge: D.ridge(441, 40, 16, 90, 0.4), cols: [0x8c94b0, 0x64708c, 0x4c5874, 0x3c4660], grain: 26, seed: 441 });
    D.paintLand(land, { top: 210, line: (x) => 230 + Math.sin(x / 90) * 7, bottom: 290, seed: 442, cols: [0x8c9880, 0x64745c, 0x46564c, 0x303e40], marks: [['grass', 12, [0xb4bc94, 0x5c6c58, 0x2c3a3c]]] });
    D.paintVillage(town, { x0: 6, x1: 142, base: (x) => 38 - Math.sin(x / 48) * 6, cols: [0xd0c8bc, 0x948c98, 0x64607c, 0x444060], rows: 2, seed: 443, lit: 0.5 });
    return { land, far, town };
  }
  function lights(f, s, A, t, v, q) {
    const W = A.lights, P = f.at(1), smite = s.track('smite', q === 12 && v < 1.4 ? 0 : 1, 2.4);
    f.camera(0);
    D.drawStars(f, t, A.stars, 1);
    // day on the left and night on the right, in one sky; and then a third of it goes
    for (let y = 0; y < 232; y++) for (let x = 0; x < 300; x++) { const a = clamp((262 - x) / 150, 0, 1) * (1 - smite * 0.5); if (a > 0.02) f.blendSky(x, y, y < 120 ? [0.3 + y / 400, 0.56 + y / 600, 0.8] : [0.6 + (y - 120) / 260, 0.76, 0.82 - (y - 120) / 700], a > bayer(x, y) * 0.35 ? Math.min(1, a * 1.1) : 0); }
    const S = f.at(0, { sky: true }), body = (cx, cy, r, C) => { for (let y = -r - 5; y <= r + 5; y++) for (let x = -r - 5; x <= r + 5; x++) { const d = Math.hypot(x, y); if (d > r) { if (d < r + 5 && (r + 5 - d) / 7 > bayer(cx + x, cy + y)) S.put(cx + x, cy + y, C[1]); continue; } const cut = x > r - 0.68 * r * smite + Math.sin(y / 5) * 1.5; S.put(cx + x, cy + y, cut ? C[3] : C.moon ? pick([C[0], C[1], C[2]], 0.4 + vnoise(x / 6 + 9, y / 6 + 9, 444) * 2, x + 60, y + 60) : d < r - 3 ? C[0] : C[1]); } };
    body(110, 96, 34, [0xfffce0, 0xffe48c, 0xf8c458, 0x2c3050]); body(368, 90, 28, Object.assign([0xf4f0e4, 0xd4d0d0, 0xb0acbc, 0x14183c], { moon: 1 }));
    f.light(110, 150, 230, 0.7 * (1 - smite * 0.5), 1);
    f.layer(W.far, 0.4, { x: -40, y: 180 }); f.layer(W.land, 1, { x: -40, y: 210 }); D.place(f, W.town, 330, 240, { flat: true });
    D.drawCrowd(f, s, A.mem, 'lookers', 12, (i) => ({ x: 130 + i * 11 + (i % 3) * 9 + (i > 6 ? 60 : 0), y: 246 + (i * 5) % 16, dir: i % 2 ? 1 : -1, look: 'up', hand: q === 13 && v > 1 + (i % 4) * 0.5 ? [4, -21] : null }));
    if (q === 12) sound(f, s, A, v, t, 220, 176);
    else { const u = clamp(v / 9, 0, 1), x = lerp(-60, 420, u), y = 150 + Math.sin(u * 5) * 10, L = W.fly || A.fly; f.layer(L, 1, { x: Math.round(x - L.w / 2), y: Math.round(y - L.h * 0.7 + Math.sin(t * 3) * 3) }); f.light(x, y - 20, 90, 0.8, 1); A.woe = [x, y - 30]; }
  }

  // ---------------------------------------------------------------- the bottomless pit
  const PX = 256, PY = 206;
  function paintPit(k) {
    const land = k.layer(560, 130), far = k.layer(560, 70), smoke = k.layer(300, 480), rounds = [];
    D.paintRange(far, { ridge: D.ridge(451, 44, 18, 110, 0.4), cols: [0xc49868, 0x94704f, 0x6c5448, 0x504040], foot: 0xd4a868, grain: 26, seed: 451 });
    D.paintLand(land, { top: 150, line: (x) => 172 + Math.sin(x / 100) * 5, bottom: 280, seed: 452, cols: (x, y) => (y > 232 + Math.sin(x / 40) * 7 ? [0xb4c070, 0x84985c, 0x5c744c, 0x40563f] : [0xd0a878, 0xa88460, 0x806450, 0x5c4a44]), marks: [['crack', 5, [0xb8906c, 0x6c5448, 0x40343a]], ['stone', 2, [0xe8c8a0, 0x8c7058, 0x504040]]],
      over: (x, y) => { const u = (x - 40 - PX) / 92, w = (y - PY) / 22, d = Math.hypot(u, w) + (vnoise(x / 7, y / 4, 453) - 0.5) * 0.16; if (d > 1.12) return null; if (d > 1) return w < 0 ? 0xe8c090 : 0x504040; return pick([0x6c4c3c, 0x3c2828, 0x1c141a, 0x0a080e, 0x040408], (w + 1) * 2.6 + (Math.abs(u) - 0.5), x, y); } });
    for (let i = 0; i < 210; i++) { const y = h2(i, 454) * 480, r = 24 + h2(i, 455) * 30, x = 150 + (h2(i, 456) - 0.5) * 170; for (const o of [-480, 0, 480]) rounds.push([x, y + o, r, 0.4 + h2(i, 457) * 1.2]); }
    rounds.sort((a, b) => b[3] - a[3]); R.billows(smoke, rounds, 40, 700, [0xe08c4c, 0x9c5838, 0x603c34, 0x3c2c30, 0x262028, 0x16131c], { base: 2.6 });
    const king = R.angel(k, 130, { cols: [0x5c4058, 0x3c2840, 0x281c30, 0x1a1422, 0x100c18], feathers: [0x54384c, 0x3c2838, 0x281c2a, 0x1a121e, 0x0e0a14], hair: [0x1c141c, 0x100c14, 0x08060c], raise: -1.1 }), cx = king.w / 2, hy = king.h - 3 - 130 * 0.93;
    king.ellipse(cx, hy, 7, 9, 0x140c12); for (const e of [-3, 3]) for (let a = 0; a < 2; a++) king.glow(cx + e + a - 1, hy - 1, [1, 0.5, 0.16], 1.3); for (let c = -9; c <= 9; c++) for (let j = 0; j < (c % 6 === 0 || Math.abs(c) === 9 ? 9 : 4); j++) king.glow(cx + c, hy - 9 - j, [0.86, 0.5, 0.2], 0.9);
    return { land, far, smoke, king };
  }
  // a swarm: count small winged things between two boxes, over time
  function swarm(P, t, count, cx, cy, wide, high, size) { for (let i = 0; i < count; i++) { const a = h2(i, 461) * 6.28 + t * (0.4 + h2(i, 462) * 0.7) * (i % 2 ? 1 : -1), r = Math.sqrt(h2(i, 463)), x = Math.round(cx + Math.cos(a) * r * wide), y = Math.round(cy + Math.sin(a * 1.3) * r * high), k = size * (0.6 + h2(i, 464) * 0.8), d = i % 2 ? 1 : -1, up = Math.floor(t * 14 + i) % 2; P.rect(x - 2 * k, y, 4 * k, Math.max(1, k), 0x4c3428); P.rect(x + d * 2 * k, y - k, Math.max(1, k), Math.max(1, k), 0xe8b050); P.rect(x - k, y - (up ? 2 : -1) * k, 2 * k, Math.max(1, k), 0xd8a870); P.put(x - d * 3 * k, y - k, 0x7c3c2c); } }
  function pit(f, s, A, t, v, q) {
    const W = A.pit, P = f.at(1), open = s.track('pitOpen', q === 101 ? 0.12 : 1, 3), cast = {}, X = PX;
    f.camera(0); if (q === 101) D.shine(f, 96, 96, { r: 14, halo: 150 }); else D.overcast(f);
    if (q >= 102) { const S = f.at(0, { sky: true }), k = 1 - open * 0.75; for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) if (Math.hypot(x, y) < 14) S.put(96 + x, 96 + y, mixc(0x5c3420, 0xfff0b0, k)); }
    f.layer(W.far, 0.4, { x: -40, y: 124 }); f.layer(W.land, 1, { x: -40, y: 150 });
    // the smoke, turning over on itself as it climbs, wider the higher it goes
    if (open > 0.15) { const L = W.smoke, off = Math.floor(t * 34) % 480, top = Math.round(lerp(PY, -4, clamp((open - 0.15) * 1.4, 0, 1))); for (let y = Math.max(0, top); y < PY + 8; y++) { const up = (PY - y) / PY, half = 62 + Math.max(0, up) ** 1.5 * 150 + Math.sin(y / 17 + t * 0.8) * 5, sy = (y + off) % 480; for (let x = Math.max(0, Math.floor(X - half)); x < Math.min(480, X + half); x++) { const e = Math.abs(x - X) / half, u = (x - X) / half, sx = Math.floor(150 + u * 128); if (y > PY && Math.hypot(u, (y - PY) / 12) > 1) continue; if ((1 - e) * 5 < bayer(x, y) + vnoise(x / 9, (y + off) / 9, 465) * 0.8) continue; const p = sy * 300 + sx; if (!L.mask[p]) continue; const lit = y > PY - 60 ? 1 + (y - PY + 60) / 90 : 1; P.put(x, y, [L.alb[p * 3] * lit, L.alb[p * 3 + 1] * lit, L.alb[p * 3 + 2] * lit]); } } f.light(X, PY - 6, 130, 0.9 * open, 1); }
    if (q === 101) { const u = clamp((v - 0.4) / 2, 0, 1), x = Math.round(lerp(430, 330, u)), y = Math.round(lerp(-10, 214, u * u)), stand = u >= 1; if (!stand) { for (let i = 0; i < 24; i++) for (let j = -2 + i * 0.07; j <= 2 - i * 0.07; j++) P.glow(x + i * 1.2 + j, y - i * 2.4, [1, 0.9 - i * 0.02, 0.6 - i * 0.02], 1.2); f.light(x, y, 120, 1, 1); } else { R.wings(P, x, y, 1.5, -1, 0.7, t, [0xfff4d0, 0xe8c48c, 0xa87860, 0x6c4c50]); D.person(D.scaled(P, x, y, 1.5), x, y, { who: 'angel', dir: -1, cloth: [0xfff4d0, 0xd8b484, 0x94705c], hand: [8, -17] }); const kx = x - 13, ky = y - 27; P.rect(kx - 12, ky, 13, 2, 0xf4c458); P.rect(kx - 12, ky + 2, 2, 4, 0xf4c458); P.rect(kx - 8, ky + 2, 2, 3, 0xf4c458); P.ellipse(kx + 2, ky, 3, 3, (a, b) => (Math.hypot(a - kx - 2, b - ky) > 1.3 ? 0xffe08c : null)); f.light(x, y - 20, 70, 0.8, 1); } if (v < 3) sound(f, s, A, v, t, 60, 160); }
    if (q >= 103 && q <= 106) swarm(P, t, q === 103 ? Math.round(clamp(v / 3, 0, 1) * 170) : 170, q === 103 ? X : 240, q === 103 ? 130 : 176, q === 103 ? 130 : 250, q === 103 ? 74 : 44, 1.3);
    if (q === 102) D.drawCrowd(f, s, A.mem, 'afraid', 10, (i) => ({ x: [40, 62, 84, 106, 60, 420, 438, 400, 456, 380][i], y: 240 + (i * 7) % 22, dir: i < 5 ? 1 : -1, look: 'up' }));
    if (q === 104) for (let i = 0; i < 5; i++) { const x = 60 + i * 24, y = 252 + (i % 2) * 8; D.person(D.scaled(P, x, y, 1.5), x, y, { who: ['noah', 'ruth', 'cainan', 'jochebed', 'son'][i], cloth: WHITE, dir: 1, look: 'up', figure: 'crowd' }); P.glow(x + 5, y - 38, [1, 0.94, 0.6], 1.3); P.glow(x + 6, y - 38, [1, 0.94, 0.6], 1.3); f.light(x + 4, y - 36, 26, 0.7, 1); }
    if (q >= 104 && q <= 106) D.drawCrowd(f, s, A.mem, 'stung', 12, (i) => { const away = q === 106 && v > 1; return { scale: 1.5, x: 282 + (i % 6) * 34 + Math.round(h2(i, 466) * 10) + (away ? 26 : 0), y: 240 + (i % 3) * 11, dir: i % 2 && !away ? -1 : 1, look: 'down', pose: q === 105 ? 'kneel' : q === 106 && i % 3 === 0 ? 'sit' : 'stand', hand: q === 105 ? [3, -16] : away ? [8, -14] : [4, -22] }; });
    if (q === 111 || q === 112) { const k = q === 111 ? smooth(clamp((v - 0.3) / 2.8, 0, 1)) : 1 - 0.75 * clamp(v / 3, 0, 1), L = W.king; f.layer(L, 1, { x: X - L.w / 2, y: Math.round(PY + 4 - L.h * k), clipBottom: PY + 4 }); f.light(X, PY - 20, 120, 0.6, 1); swarm(P, t, 90, X, 130, 200, 90, 1.2); }
    if (q === 112) { for (let i = 0; i < 3; i++) { const k = clamp((v - 0.8 - i * 0.7) / 0.6, 0, 1), x = 80 + i * 28; for (let y = 0; y < 26 * k; y++) for (let a = -2; a <= 2; a++) P.glow(x + a, 256 - y, i === 0 ? [0.5, 0.26, 0.18] : [1, 0.6 - y / 90, 0.24], i === 0 ? 0.9 : 1.1); } }
    A.pitQ = q;
  }

  // ---------------------------------------------------------------- the shapes of the locusts
  function paintLocust(k) {
    const frames = [];
    for (let n = 0; n < 4; n++) {
      const L = k.layer(340, 262), u = 1.55, X = (x) => 24 + x * u, Y = (y) => 258 - y * u, S = (l) => l.map(([x, y, r]) => [X(x), Y(y), r * u]);
      const SHELL = [0xf4b860, 0xbc7840, 0x7c4c34, 0x4c302c, 0x2c1c22], IRON = [0xf0f4fc, 0xb0bccc, 0x74849c, 0x485468, 0x2c3444], SKIN = [0xf8cca0, 0xd09870, 0x986450], flap = [0, 0.16, 0.3, 0.16][n];
      const leg = (l, d) => { R.limb(L, S(l), SHELL, d); };
      leg([[82, 48, 6], [58, 92, 5], [50, 44, 2.4], [34, 3, 1.8]], 1.6); leg([[104, 44, 4.6], [112, 24, 3], [104, 3, 2]], 1.6); leg([[122, 48, 4.6], [146, 34, 3], [150, 4, 2]], 1.4);
      // four long wings, thin enough to see the sky's colour in them
      const W = [0xffe4a8, 0xe0ac6c, 0xb07c54, 0x7c5648, 0x54403f]; R.fan(L, X(112), Y(78), Math.PI + 0.62 + flap, Math.PI + 0.1 + flap * 0.6, 132 * u * 0.62, 9, W, [], 0.8); R.fan(L, X(116), Y(80), Math.PI + 1.0 + flap * 1.4, Math.PI + 0.34 + flap, 140 * u * 0.62, 10, W, [], 0);
      const T = [[70, 48, 11], [50, 46, 9.6], [32, 52, 8.8], [18, 66, 8], [12, 84, 7.2], [18, 101, 6.6], [32, 112, 6]]; for (let i = T.length - 2; i >= 0; i--) { const a = T[i], b = T[i + 1]; R.limb(L, S([b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + 0.8], a]), SHELL, 0.1); R.limb(L, S([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2] + 0.7], [(a[0] * 1.2 + b[0] * 0.8) / 2, (a[1] * 1.2 + b[1] * 0.8) / 2, a[2] + 0.7]]), SHELL, 0.7); }
      R.limb(L, S([[42, 111, 7], [48, 106, 4], [54, 94, 1]]), [0xffd070, 0xc85838, 0x802c2c, 0x481c24], 0);
      R.limb(L, S([[72, 49, 12], [92, 53, 14.5]]), SHELL, 0); for (let i = 0; i < 5; i++) for (let a = -12; a < 12; a += 0.5) L.put(X(70 + i * 6 + Math.abs(a) * 0.14), Y(51 + a), 0x7c4c34);
      // the breastplate, plate over plate of iron
      for (let i = 0; i < 5; i++) R.limb(L, S([[104 + i * 5, 57 + i * 2.2, 17 - i * 0.9], [105 + i * 5, 57.5 + i * 2.2, 17 - i * 0.9]]), IRON, i * 0.1); for (let i = 0; i < 9; i++) L.ellipse(X(121 + (i % 3) * 5), Y(56 + Math.floor(i / 3) * 7 + (i % 3) * 2), 2, 2, 0xf0f4fc);
      leg([[86, 46, 7.4], [62, 86, 5.6], [54, 42, 2.8], [42, 2, 2]], 0); leg([[108, 42, 5], [100, 22, 3.4], [110, 2, 2.2]], 0); leg([[126, 46, 5], [142, 28, 3.4], [138, 2, 2.2]], 0);
      // a man's face, a woman's hair, a lion's teeth, a crown as it were of gold
      R.limb(L, S([[124, 68, 9], [134, 84, 6]]), SKIN, 0.6);
      R.limb(L, S([[136, 98, 12.5]].concat([[136.4, 98.4, 12.5]])), SKIN, 0.1); R.limb(L, S([[142, 92, 8.4], [146, 86, 6]]), SKIN, 0.1); R.limb(L, S([[147, 98, 3], [150.5, 94, 2.2]]), SKIN, -0.2);
      for (let i = 0; i < 8; i++) { const tx = 142 + i * 1.15; for (let j = 0; j < (i % 4 === 1 ? 3.6 : 2) * u; j++) L.put(X(tx), Y(89.4) + j, 0xfffcec), L.put(X(tx) + 1, Y(89.4) + j * 0.8, 0xd8ccb8); } L.rect(X(140.4), Y(90.4), 12 * u, 1.4, 0x6c2c30); 
      L.rect(X(141), Y(101.5), 6 * u, 3 * u, 0x5c3430); for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) L.glow(X(142) + a + 1, Y(100.6) + b, a === 2 ? [0.3, 0.06, 0.04] : [1, 0.76, 0.24], 1.1); L.rect(X(140), Y(103.4), 7 * u, 2, 0x3c2428);
      const HAIR = [0x8c5c40, 0x5c3a34, 0x3c262c, 0x241820]; for (let i = 0; i < 15; i++) { let a = X(140 - i * 1.1), b = Y(108 - i * 1.3); const len = (46 + i * 2.2) * u; for (let q = 0; q < len; q++) { const w = q / len; a -= 0.42 + Math.sin(w * 5 + i * 0.3 + n * 1.57) * 0.3; b += 0.86; for (let j = -1.6 * u; j < 1.6 * u; j++) if (w < 0.92 || j % 2) L.put(a + j * (1 - w * 0.6), b, pick(HAIR, 0.5 + (i % 3) * 0.7 + w, a, b)); } }
      for (let c = -12; c <= 12; c += 0.5) for (let j = 0; j < (Math.abs(D.mod(c + 12, 6) - 3) > 2.2 ? 11 : 6) * u * 0.8; j++) L.glow(X(137 + c), Y(109 + Math.abs(c) * -0.1) - j, j < 2.4 ? [0.72, 0.42, 0.16] : c < 2 ? [1, 0.88, 0.46] : [0.92, 0.66, 0.28], 0.95);
      frames.push(L);
    }
    const land = k.layer(480, 60); D.paintLand(land, { top: 214, line: (x) => 230 + Math.sin(x / 50) * 4, bottom: 272, seed: 471, cols: [0xa87c50, 0x745440, 0x4c3a38, 0x322832], marks: [['crack', 5, [0xc89868, 0x4c3a38, 0x241c26]], ['stone', 4, [0xe0b888, 0x745440, 0x322832]]] });
    return { frames, land };
  }
  function locust(f, s, A, t, v, q) {
    const W = A.locust, P = f.at(1), whirr = q === 109 ? 16 : 5, L = W.frames[Math.floor(t * whirr) % 4], step = Math.sin(t * 1.1) * 3;
    f.camera(0); D.shine(f, 396, 196, { r: 26, halo: 220, cols: [0xffe898, 0xff9c40] });
    swarm(P, t, 90, 240, 110, 270, 80, 1.6);
    f.layer(W.land, 1, { y: 212 });
    f.layer(L, 1, { x: Math.round(64 + step), y: -14 + Math.round(Math.abs(step) * 0.3) });
    // the light goes where the verse looks
    const at = s.track('eye', { 107: [300, 70], 108: [280, 110], 109: [236, 150], 110: [104, 70] }[q], 1.4); f.light(at[0], at[1], 74, 0.95, 1);
    if (q === 110) { const k = Math.max(0, Math.sin(t * 2.2)) ** 6; for (let i = 0; i < 10; i++) P.glow(108 + 24 + step + i * 0.4, 87 + i * 2, [1, 0.6 + k * 0.3, 0.2], k * 1.3); }
    D.person(P, 440, 254, { who: 'patmosJohn', dir: -1, look: 'up', hand: q === 107 && v > 2 ? [4, -19] : null, blink: t % 4 < 0.1 }); f.light(440, 242, 40, 0.8, 1);
  }

  // ---------------------------------------------------------------- the great river Euphrates
  function paintEuphrates(k) {
    const far = k.layer(560, 70), bank = k.layer(560, 60), near = k.layer(560, 60), host = k.layer(900, 60);
    D.paintRange(far, { ridge: D.ridge(481, 40, 22, 90, 0.4), cols: [0xb07878, 0x7c546c, 0x5c405c, 0x442f4c], foot: 0xc88878, grain: 26, seed: 481 });
    D.paintLand(bank, { top: 150, line: (x) => 158 + Math.sin(x / 60) * 3, bottom: 192, seed: 482, cols: [0xb88470, 0x845c60, 0x5c4250, 0x40303f], marks: [['stone', 3, [0xe0a888, 0x845c60, 0x40303f]]], over: (x, y) => (y > 180 + Math.sin(x / 30) * 2 ? false : null) });
    D.paintLand(near, { top: 226, line: (x) => 246 + Math.sin(x / 44) * 7 + 10 * Math.exp(-(((x - 300) / 100) ** 2)), bottom: 286, seed: 483, cols: [0x6c4c5c, 0x4c3848, 0x342838, 0x221c2a], marks: [['grass', 12, [0xa07468, 0x4c3848, 0x221c2a]]] });
    // rank behind rank of horsemen, too many to be more than spears and heads
    for (let r = 0; r < 9; r++) for (let x = 0; x < 900; x += 3 + r * 0.5) { const y = 8 + r * 5.4, z = 0.5 + r * 0.13, c = [0xe05c34, 0x3c5ca8, 0xd8b440][Math.floor(h2(x, r) * 3)]; for (let j = 0; j < 7 * z; j++) host.put(x, y + j, j < 2 * z ? 0x2c1c28 : c); if (h2(x, r + 9) > 0.6) for (let j = 0; j < 9 * z; j++) host.put(x + 1, y - j, j > 7 * z ? 0xf4e0c0 : 0x4c3038); for (let j = 0; j < 4 * z; j++) for (let i = -2 * z; i < 3 * z; i++) host.put(x + i, y + 5 * z + j, h2(x + 3, r) > 0.5 ? 0x5c3034 : 0x3c2430); }
    const dark = { cols: [0xb8a8c0, 0x84749c, 0x5c4c78, 0x403458, 0x2c2440], feathers: [0xa898b8, 0x786890, 0x544870, 0x3c3254, 0x28223c], hair: [0x5c4c5c, 0x3c3044, 0x28202e] };
    return { far, bank, near, host, bound: R.angel(k, 88, { ...dark, raise: 0.55, arms: [[[0.08, -0.78, 0.05], [0.12, -0.6, 0.05], [0.0, -0.5, 0.034]], [[-0.08, -0.78, 0.05], [-0.12, -0.6, 0.05], [0.0, -0.5, 0.034]]] }), loose: R.angel(k, 88, { ...dark, raise: -1.1, arms: [[[0.08, -0.78, 0.05], [0.26, -0.8, 0.05], [0.4, -0.96, 0.034]], [[-0.08, -0.78, 0.05], [-0.26, -0.8, 0.05], [-0.4, -0.96, 0.034]]] }), altar: R.half(k, A_ALTAR) };
  }
  let A_ALTAR = null;
  function euphrates(f, s, A, t, v, q) {
    const W = A.euphrates, P = f.at(1), army = s.track('army', q === 116 ? 1 : 0, 3.2);
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 0.6);
    f.layer(W.far, 0.4, { x: -40, y: 112 });
    if (army > 0.01) { const x = -D.mod(t * 9, 300); f.layer(W.host, 1, { x: Math.round(x - 60), y: Math.round(150 - 50 * army), reveal: 1 }); f.light(240, 140, 260, 0.6 * army, 1); }
    D.drawSea(f, t, 178, [0xffc0a0, 0x9c6478, 0x644868, 0x3c3054], 0.15); f.layer(W.bank, 1, { x: -40, y: 150 });
    // the altar before God: its voice is light, falling from between its four horns
    const call = s.track('call', q === 113 ? 1 : q === 114 ? 0.9 : 0, 1.6); f.layer(W.altar, 1, { x: 240 - 21, y: 52, reveal: clamp(call * 1.4, 0, 1) }); f.light(240, 64, 110, call, 1); A.voice = q === 113 || q === 114 ? call : 0;
    [[74, 236], [180, 226], [300, 226], [406, 236]].forEach(([x, y], i) => {
      const free = q >= 115 ? clamp((v + (q > 115 ? 9 : 0) - 0.8 - i * 0.4) / 0.5, 0, 1) : 0, L = W.bound, M = W.loose, lift = free * (q === 116 ? 14 : 8);
      if (free < 1) f.layer(L, 1, { x: x - L.w / 2, y: y - L.h, reveal: 1 - free }); if (free > 0) f.layer(M, 1, { x: x - M.w / 2, y: Math.round(y - M.h - lift + Math.sin(t * 1.4 + i) * 2), reveal: free });
      if (free < 0.9) for (let c = 0; c < 3; c++) for (let j = 0; j < 17; j++) { const cx = x - 20 + j * 2.5, cy = y - 62 + c * 17 + Math.sin(j / 16 * 3.14) * 5; P.rect(cx, cy, 2, j % 2 ? 2 : 1, j % 2 ? 0xd8dce8 : 0x7c84a0); } else if (q === 115 && v < 4) for (let j = 0; j < 12; j++) { const g = clamp(v - 1.2 - i * 0.4, 0, 2); P.rect(x + (h2(j, i) - 0.5) * 40 * (1 + g), y - 40 + g * g * 26, 2, 2, 0xb0b8cc); }
      f.light(x, y - 50, 60, 0.4, 1);
    });
    f.layer(W.near, 1, { x: -40, y: 226 }); if (q === 113) sound(f, s, A, v, t, 66, 150);
    D.person(P, 262, 246, { who: 'patmosJohn', dir: -1, look: 'up', hand: q === 116 && v > 1 ? [4, -20] : null }); f.light(262, 234, 40, 0.8, 1);
  }

  // ---------------------------------------------------------------- the horses in the vision
  function charge(f, s, A, t, v, q) {
    const P = f.at(1), k = q === 117 ? smooth(clamp(v / 2.6, 0, 1)) : 1;
    f.camera(0); D.shine(f, 420, 176, { r: 34, halo: 230, cols: [0xffe08c, 0xff7038] });
    f.layer(A.chargeCloud, 0, { x: Math.round(-D.mod(t * 40, 420)), y: 24 });
    f.layer(A.euphrates.host, 1, { x: Math.round(-D.mod(t * 60, 300)), y: 150 });
    for (let y = 196; y < 270; y++) for (let x = 0; x < 480; x++) { const w = (y - 196) / 74, m = vnoise((x + t * (90 + w * 260)) / (14 + w * 22), y / 2, 491); P.put(x, y, pick([0xf0a058, 0xa85c3c, 0x6c3834, 0x44242c, 0x28181f], 1.1 + w * 2 + (m - 0.5) * 2.2, x, y)); }
    [[2, 384, 208, 0.33], [1, 232, 230, 0.66], [0, 82, 258, 0]].forEach(([i, x, y, ph]) => { const X = Math.round(x - (1 - k) * 420 + Math.sin(t * 1.2 + i) * 6), F = A.lions[i]; R.gallop(f, F, t * 1.9 + ph, X, y); const mx = X + 60, my = y - 80 + Math.sin((t * 1.9 + ph) * 6.28) * 2; f.light(mx + 20, my, 70, 0.9, 1);
      const long = (q === 118 ? 74 : 46) * k; for (let j = 0; j < long; j++) { const w = 1.5 + j * 0.15, sway = Math.sin(j / 7 - t * 12 + i) * (j / 16); for (let a = -w; a <= w; a++) if (h2(Math.floor(j / 2 - t * 40), Math.floor(a) + 20) > 0.2 + (j / long) * 0.55) P.glow(mx + j, my + a + sway, j < long * 0.4 ? [1, 0.94, 0.6] : a < 0 ? [1, 0.6, 0.2] : [0.94, 0.4, 0.14], 1.1); }
      if (q === 119) { const tx = X - 40, ty = y - 66; for (let j = 0; j < 30; j++) { const u = j / 30, x2 = tx - u * 40, y2 = ty - Math.sin(u * 5 + t * 5 + i) * 9 * u; for (let a = -3 * (1 - u * 0.4); a <= 3 * (1 - u * 0.4); a++) P.put(x2, y2 + a, a < 0 ? 0xb8c070 : 0x5c7444); } const hx = tx - 43, hy = ty - Math.sin(5 + t * 5 + i) * 9; P.ellipse(hx, hy, 6, 4, (a, b) => (b < hy ? 0xc8d080 : 0x6c8448)); P.glow(hx - 2, hy - 1, [1, 0.4, 0.2], 1.3); P.rect(hx - 10, hy + 1, 5, 1, 0xe04838); } });
    A.dust = k;
  }

  // ---------------------------------------------------------------- the rest of the men repented not
  function paintIdols(k) {
    const back = k.layer(560, 200), land = k.layer(560, 90), S = [0xb8a890, 0x8c7c70, 0x645858, 0x443e48, 0x2c2834];
    // a broken colonnade, burnt
    for (let i = 0; i < 11; i++) { const x0 = 20 + i * 50, h = [96, 130, 60, 142, 142, 142, 142, 84, 120, 46, 100][i], w = 15; for (let y = 200 - h; y < 200; y++) for (let x = -w / 2; x < w / 2; x++) { if (y < 200 - h + 8 + (h2(Math.floor(x / 3), i) * 12) && h !== 142) continue; back.put(x0 + x, y, pick(S, 1.2 + (x / w + 0.5) * 2 + Math.cos(x * 1.3) * 0.4 + (y % 24 === 0 ? 0.8 : 0), x + 40, y)); } }
    for (let x = 160; x < 334; x++) for (let y = 44; y < 60; y++) back.put(x, y, pick(S, 0.8 + (y - 44) / 5 + (x % 30 === 0 ? 0.8 : 0) + (vnoise(x / 5, y / 4, 501) - 0.5), x, y));
    D.paintLand(land, { top: 190, line: 202, bottom: 280, seed: 502, cols: [0x9c8c74, 0x6c6058, 0x4c4448, 0x322e38], marks: [['stone', 7, [0xc8b89c, 0x6c6058, 0x322e38]], ['crack', 3, [0x8c7c68, 0x4c4448, 0x2a2630]]] });
    const idol = (C, seed) => { const L = k.layer(46, 104); for (let y = 82; y < 104; y++) for (let x = 2; x < 44; x++) L.put(x, y, pick(S, 0.8 + (y - 82) / 9 + x / 40 + (y === 86 ? 1 : 0), x, y)); R.limb(L, [[23, 78, 9], [23, 50, 11], [23, 36, 9]], C, 0.2); R.limb(L, [[23, 20, 8.5], [23, 24, 8]], C, 0); R.limb(L, [[14, 40, 4], [10, 58, 3.6], [22, 62, 3]], C, 0.1); R.limb(L, [[32, 40, 4], [37, 58, 3.6], [24, 63, 3]], C, 0.5); if (seed % 2) { L.poly([[15, 14], [18, 12], [12, 2]], C[1]); L.poly([[28, 12], [31, 14], [35, 2]], C[2]); } else for (let x = 14; x < 33; x++) for (let j = 0; j < (x % 6 < 2 ? 8 : 4); j++) L.put(x, 13 - j, C[x < 22 ? 0 : 1]); L.rect(18, 19, 3, 2, C[3]); L.rect(25, 19, 3, 2, C[3]); L.rect(20, 26, 6, 1, C[3]); for (let y = 66; y < 80; y += 4) L.rect(14, y, 18, 1, C[2]); return L; };
    return { back, land, idols: [idol([0xfff0a0, 0xf0bc50, 0xb47830, 0x6c4424], 1), idol([0xffffff, 0xc8d0dc, 0x8894ac, 0x4c5870], 2), idol([0xf8c080, 0xc87c40, 0x844c30, 0x4c2c28], 3), idol([0xd8ccbc, 0xa49890, 0x706870, 0x443f4c], 4), idol([0xc89464, 0x906044, 0x5c4038, 0x38282c], 5)] };
  }
  function idols(f, s, A, t, v, q) {
    const W = A.idols, P = f.at(1);
    f.camera(0); D.overcast(f); f.layer(W.back, 0.8, { x: -50, y: 8 }); f.layer(W.land, 1, { x: -40, y: 190 });
    W.idols.forEach((L, i) => { const x = 72 + i * 84, y = 224 - Math.abs(i - 2) * 3; D.place(f, L, x, y); P.rect(x - 7, y + 4, 14, 3, 0x7c5c48); D.fire(P, t + i, x, y + 4, 4, 9, 1); f.light(x, y - 30, 56, 0.75, 1); });
    D.drawCrowd(f, s, A.mem, 'bowers', 17, (i) => { const g = i % 5, x = 72 + g * 84 + (Math.floor(i / 5) - 1) * 22; if (q === 121 && i % 4 === 1) return { scale: 1.5, x: x + 34, y: 256, dir: 1, look: 'down', hold: 'sack' }; return { scale: 1.5, x, y: 246 + (i * 7) % 16, dir: i % 2 ? 1 : -1, pose: q === 120 && v > 1 ? 'kneel' : 'stand', look: q === 120 ? 'up' : 'down', hand: q === 120 ? [6, -16] : i % 3 === 0 ? [8, -12] : null }; });
  }

  D.scene({
    id: 'trumpets',
    textArea: 'top',
    quiet: ['8:1'],
    verses: {
      '8:1': 'The seventh seal. Heaven is silent: the stars stand still, and John kneels by an altar where nothing burns.',
      '8:2': 'Seven angels come and stand on the steps, and each of them holds a trumpet.',
      '8:3': 'Another comes to the golden altar with a censer, and the fire on it wakes.',
      '8:4': 'The smoke of the incense goes up from his hand, up and up, with all the prayers.',
      '8:5': 'He fills the censer with fire and throws it down upon the earth.',
      '8:6': 'One by one the seven lift their trumpets.',
      '8:7': 'The first sounds. Fire and hail come down on a green valley, and a third of its trees burn.',
      '8:8': 'The second. A mountain all on fire falls into the sea, and a third of the sea goes red.',
      '8:9': 'Among the wreckage the ships settle and go down.',
      '8:10': 'The third. A great star falls, burning like a lamp, into the rivers.',
      '8:11': 'Its name is Wormwood. The water turns, from fall to fall; those who drink it put it from them.',
      '8:12': 'The fourth. Sun and moon stand in one sky, and a third of each goes dark.',
      '8:13': 'An angel flies through the middle of heaven, crying woe three times.',
      '9:1': 'The fifth. A star falls to the ground and stands up, and it has a key.',
      '9:2': 'The pit opens. Smoke comes out of it as from a furnace, until there is no sky.',
      '9:3': 'And out of the smoke, locusts.',
      '9:4': 'They leave the grass alone, and those with the seal on their foreheads; they go to the others.',
      '9:5': 'Men sink down on their knees with the pain of it.',
      '9:6': 'They go looking for death, and it goes away from them.',
      '9:7': 'One of the locusts, seen near: like a horse armed for battle, with a gold crown and a man’s face.',
      '9:8': 'It has a woman’s long hair, and the teeth of a lion.',
      '9:9': 'It wears iron plate over plate. Its wings beat with the noise of chariots.',
      '9:10': 'Over its back hangs a scorpion’s tail, with a sting in it.',
      '9:11': 'They have a king. He rises out of the pit in the smoke, crowned: Abaddon.',
      '9:12': 'He sinks back. One woe is past, and two are still to come.',
      '9:13': 'The sixth. From between the horns of the golden altar a voice falls on the great river.',
      '9:14': 'Four angels stand there in chains, at the Euphrates.',
      '9:15': 'The chains fly apart, one after another, and their wings go up.',
      '9:16': 'Over the far bank the horsemen come, rank behind rank, more than can be counted.',
      '9:17': 'The horses have the heads of lions. Their riders are plated in fire, blue and brimstone.',
      '9:18': 'Fire and smoke pour out of their mouths.',
      '9:19': 'Their tails are snakes, and the snakes have heads.',
      '9:20': 'When it has gone by, those who are left kneel again to gold and silver, brass, stone and wood.',
      '9:21': 'No one looks up. A thief goes off between the fires with a sack on his back.',
    },
    setup(k) {
      const lion = (cols, mane, cloth) => R.steed(k, 8, { h: 96, head: 'lion', cols, mane, rider: { cloth, item: R.ITEM.none, hair: [0x5c4038, 0x38282c, 0x1c1418], face: [0xd8a884, 0xa87058, 0x6c4440] } });
      const cloud = k.layer(960, 130), silent = paintSilence(k); A_ALTAR = silent.altar;
      for (let i = 0; i < 70; i++) { const x = h2(i, 511) * 420, y = 14 + h2(i, 512) * 100, len = 60 + h2(i, 513) * 150, th = 2 + h2(i, 514) * 7; for (let a = 0; a < len; a++) { const w = th * Math.sin(3.14 * a / len) ** 0.6; for (let j = -w; j <= w; j++) for (const o of [0, 420, 840]) cloud.put(D.mod(x + a, 420) + o, y + j, pick([0xf08850, 0xb04838, 0x702c34, 0x401c2c], 1.2 + j / w, x + a, y + j)); } }
      return { mem: {}, silence: silent, green: paintGreen(k), sea: paintSea(k), rivers: paintRivers(k), lights: paintLights(k), pit: paintPit(k), locust: paintLocust(k), euphrates: paintEuphrates(k), idols: paintIdols(k),
        lions: [lion([0xffb060, 0xe06838, 0xa03830, 0x5c2028], [0xffd878, 0xd87838, 0x8c3c28], [0xff8848, 0xc83c2c, 0x7c1c28]), lion([0xf0d8a8, 0xc09868, 0x84604c, 0x4c3838], [0xe8b870, 0xa06c40, 0x5c3c30], [0x7ca8f0, 0x3c60b8, 0x24386c]), lion([0xfff0b0, 0xe0bc70, 0xa07c4c, 0x5c483c], [0xfff0a0, 0xc89c50, 0x7c5c38], [0xfff080, 0xd8b438, 0x8c6c28])],
        blow: herald(k, 74, true, true), fly: R.angel(k, 74, { raise: -0.6, arms: [[[0.08, -0.78, 0.05], [0.24, -0.76, 0.05], [0.4, -0.84, 0.034]], [[-0.08, -0.78, 0.05], [-0.13, -0.62, 0.05], [-0.06, -0.5, 0.034]]] }), chargeCloud: cloud, stars: D.makeStars(170, 520, 170) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, [c, n] = s.cur.split(':').map(Number), q = key(c, n), where = placeOf(q);
      A.where = where; A.q = q; A.trail = A.tail = A.woe = null; A.incense = 0;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(q), { silence: 182, green: 170, sea: SEA, rivers: 130, lights: 226, pit: 172, locust: 226, euphrates: 156, charge: 196, idols: 200 }[where], 2);
      f.haze = 0.08; f.wash = 0.5; f.warmColor = [1, 0.8, 0.52];
      ({ silence, green, sea, rivers, lights, pit, locust, euphrates, charge, idols })[where](f, s, A, t, v, q);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, q = A.q, w = A.where;
      if (w === 'silence') { if (A.incense > 0) D.rise(f, t, 150, 146, 7 + A.incense * 7, Math.min(1.3, A.incense), 46, 0xf8e8c8); if (q === 4) D.shaft(f, t, 190, 150, clamp(v / 2.4, 0, 1), { spread: 60, lean: 30, color: 0xfff4d0 }); if (q === 5 && v > 1.6 && v < 4.6 && D.mod(v * 3.1, 1) < 0.16) for (let y = 0; y < 180; y++) for (let x = 0; x < 480; x++) if (f.isSky(x, y)) f.add(x, y, 0.3, 0.26, 0.36); }
      if (w === 'green') { for (let i = 0; i < 150; i++) { const u = D.mod(h2(i, 521) + t * (0.9 + h2(i, 522) * 0.4), 1), x = h2(i, 523) * 520 - u * 40 - 20, y = u * 250; if (x > 0 && x < A.edge + 90) { if (i % 3) { f.blend(x, y, 0xf0f8fc, 0.95); f.blend(x + 1, y, 0xc4d8e4, 0.95); f.blend(x, y + 1, 0xc4d8e4, 0.9); } else for (let j = 0; j < 9; j++) f.add(x + j * 0.2, y - j, 1 - j / 9, 0.6 - j / 15, 0.2); } } D.rise(f, t, 70, 150, 18, clamp((v - 2) / 3, 0, 1) * 1.1, 80, 0x6c5850); }
      if (w === 'sea') { if (A.trail) { const [x, y] = A.trail; for (let i = 0; i < 900; i++) { const u = h2(i, 524) ** 1.4, a = (h2(i, 525) - 0.5) * (170 - u * 90), g = Math.floor(t * 24 + i) % 9 / 9; const X = x + a * 0.7 + u * 150 + g * 10, Y = y - 60 - u * 130 + Math.abs(a) * 0.4 - g * 12; const e = 1 - u; f.add(X, Y, e, e * (0.7 - u * 0.4), e * 0.24); f.add(X + 1, Y, e, e * (0.6 - u * 0.4), e * 0.2); } } if (A.steam > 0) { D.rise(f, t, 140, SEA + 12, 24, A.steam, 60, 0xb08078); } }
      if (w === 'rivers') { if (A.tail) { const [x, y] = A.tail; for (let i = 0; i < 150; i++) { const e = 1 - i / 150; for (let j = -3 * e; j <= 3 * e; j++) f.add(x + i * 0.62 + j, y - i * 1.1 + j * 0.5, e, e * 0.8, e * 0.4); } } for (let i = 0; i < 20; i++) { const at = [[130, 134], [310, 134], [110, 200], [250, 200], [380, 200]][i % 5], u = D.mod(h2(i, 526) + t * 0.6, 1); f.puff(at[0] + (h2(i, 527) - 0.5) * 26, at[1] - u * 9, 3 + u * 4, 0.5 * (1 - u), 0xf0ece8); } }
      if (w === 'lights' && A.woe) for (let r = 0; r < 3; r++) { const u = clamp((v - 1 - r * 1.3) / 1.8, 0, 1); if (u > 0 && u < 1) for (let a = 0; a < 260; a++) { const th = a / 260 * 6.283, x = A.woe[0] + Math.cos(th) * u * 150, y = A.woe[1] + Math.sin(th) * u * 90; f.add(x, y, 0.8 * (1 - u), 0.7 * (1 - u), 0.5 * (1 - u)); f.add(x + 1, y, 0.5 * (1 - u), 0.4 * (1 - u), 0.3 * (1 - u)); } }
      if (w === 'pit') { for (let i = 0; i < 60; i++) { const u = D.mod(h2(i, 528) + t * 0.3, 1); if (q > 101) f.add(PX + (h2(i, 529) - 0.5) * 120 + Math.sin(t * 2 + i) * 6, PY - u * 150, 1 - u, 0.5 * (1 - u), 0.12 * (1 - u)); } D.haze(f, t, 150, 200, 0x6c5040, q > 101 ? 0.3 : 0.1, 8); }
      if (w === 'locust') for (let i = 0; i < 40; i++) f.add(D.mod(h2(i, 530) * 480 - t * 20, 480), 120 + h2(i, 531) * 130, 0.4, 0.26, 0.1);
      if (w === 'euphrates' && A.voice) D.shaft(f, t, 240, 210, A.voice, { spread: 190, lean: 0, color: 0xffe8b0 });
      if (w === 'charge') { for (let i = 0; i < 26; i++) { const u = D.mod(h2(i, 532) + t * 1.1, 1), x = [96, 214, 330][i % 3] - 40 - u * 80, y = [254, 224, 204][i % 3] - u * 12; f.puff(x, y, 4 + u * 11, 0.6 * (1 - u) * A.dust, 0xb87c5c); } if (q === 118) for (let i = 0; i < 3; i++) D.rise(f, t + i * 3, [210, 320, 430][i], [186, 156, 136][i], 9, 0.9, -40, i === 2 ? 0xd8c060 : 0x7c6460); }
      if (w === 'idols') for (let i = 0; i < 5; i++) D.rise(f, t + i, 72 + i * 84, 214, 3, 0.5, 30, 0x8c7c70);
    },
  });
})(globalThis.Diorama);
