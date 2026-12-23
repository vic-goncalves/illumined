// Revelation 14-16. A mountain white with people, and a Lamb at the top of it; angels crossing the sky over a country seen from the
// air; one on a white cloud, with a sickle, over ripe corn, and a winepress under a red sun; a sea of glass with fire in it before a
// temple full of smoke; and seven golden vials poured out on one coast, on a throne in the dark, on a river that dries, and on the air.
// Its own: the tilted cup with its long bright stream, and what each place looks like after.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, mixc, smooth } = D, R = (D.REV = D.REV || {});       // D.REV: painters shared by this book
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const WHITE = [0xffffff, 0xf4e8d4, 0xc4b4ac], CROWN = [0xfff0a0, 0xe0a040];

  const SKIES = {
    sion: { cols: [0x4470b4, 0x88a8cc, 0xdcc4bc, 0xfcdca8, 0xfff4cc], amb: [0.98, 0.92, 0.88] },
    air: { cols: [0x3c78b8, 0x74a8cc, 0xb4d0d4, 0xe4e8d4, 0xfcf4dc], amb: [0.96, 0.96, 0.96] },
    doom: { cols: [0x241c38, 0x4c3448, 0x8c5450, 0xcc845c, 0xf4bc7c], amb: [0.76, 0.66, 0.7] },
    rest: { cols: [0x0c1838, 0x1c3460, 0x3c5c84, 0x7c8ca0, 0xd8bca4], amb: [0.6, 0.64, 0.84] },
    corn: { cols: [0x5c90c4, 0x9cc0d4, 0xdce0cc, 0xfcecb4, 0xfff4c8], amb: [1.02, 0.95, 0.84] },
    press: { cols: [0x1c1030, 0x501c38, 0x9c3038, 0xe46838, 0xfcb458], amb: [0.76, 0.56, 0.58] },
    glass: { cols: [0x100c30, 0x2c1c4c, 0x642c54, 0xb0504c, 0xf49c58], amb: [0.76, 0.66, 0.78] },
    coast: { cols: [0x3c5c80, 0x7490a0, 0xb0b8ac, 0xdcd0ac, 0xf4e4b8], amb: [0.88, 0.86, 0.86] },
    coastRed: { cols: [0x2c2c44, 0x5c4450, 0x9c645c, 0xd49470, 0xf4c890], amb: [0.8, 0.7, 0.72] },
    scorch: { cols: [0xc86c30, 0xec9c40, 0xfcc85c, 0xffe484, 0xfff4b0], amb: [1.12, 0.9, 0.66] },
    seat: { cols: [0x040408, 0x08080e, 0x0c0c14, 0x12101a, 0x181420], amb: [0.26, 0.24, 0.34] },
    dry: { cols: [0x4c6498, 0x9c94a8, 0xe4b8a0, 0xfcd89c, 0xfff0b8], amb: [0.98, 0.88, 0.8] },
    hordes: { cols: [0x342c48, 0x6c4854, 0xac6c58, 0xe4a064, 0xfcd088], amb: [0.8, 0.68, 0.68] },
    quake: { cols: [0x0c0c18, 0x1c1c2c, 0x343044, 0x584858, 0x8c6c64], amb: [0.58, 0.54, 0.66] },
  };
  const placeOf = (c, n) => (c === 14 ? (n <= 5 ? 'sion' : n <= 13 ? 'air' : n <= 18 ? 'corn' : 'press') : c === 15 ? 'glass' : n <= 9 ? 'coast' : n <= 11 ? 'seat' : n <= 16 ? 'dry' : 'quake');
  const skyOf = (c, n) => (c === 14 ? (n <= 5 ? 'sion' : n <= 7 ? 'air' : n <= 11 ? 'doom' : n <= 13 ? 'rest' : n <= 18 ? 'corn' : 'press') : c === 15 ? 'glass' : n <= 2 ? 'coast' : n <= 7 ? 'coastRed' : n <= 9 ? 'scorch' : n <= 11 ? 'seat' : n === 12 ? 'dry' : n <= 16 ? 'hordes' : 'quake');

  // a sickle, its handle at (x, y), turned by a, as light on steel
  R.sickle = (P, x, y, a, size) => { const c = Math.cos(a), s = Math.sin(a), put = (u, w, col, g) => P.glow(x + (u * c - w * s) * size, y + (u * s + w * c) * size, col, g); for (let q = 0; q < 14; q += 0.4) for (let w = -1.2; w <= 1.2; w += 0.4) put(q, w, w < 0 ? [0.74, 0.5, 0.3] : [0.46, 0.3, 0.22], 0.95); for (let q = 0; q <= 1; q += 0.006 / Math.max(1, size)) { const g = 3.0 - q * 4.0, r = 17, T = 4.4 * Math.sin(3.14 * Math.min(1, q * 0.8 + 0.12)) * (1 - q * 0.6); for (let w = 0; w < T; w += 0.4 / size) put(31 + Math.cos(g) * (r - w), Math.sin(g) * (r - w) * 0.96, w < 1 ? [1, 1, 1] : w < 2.6 ? [0.84, 0.9, 1] : [0.56, 0.64, 0.8], 1.05); } };
  // a great golden cup, its lip at row y - 7k, its foot at y + 9k
  R.goblet = (P, x, y, k) => { for (let b = -7; b <= 9; b += 0.5 / k) { const w = b < -6 ? 8.6 : b < 1 ? 8 * Math.sqrt(Math.max(0.05, 1 - ((b + 6) / 7.4) ** 2)) : b < 6.4 ? 1.2 + Math.max(0, 1 - Math.abs(b - 3.4)) * 1.2 : 2 + (b - 6.4) * 2; for (let a = -w; a <= w; a += 0.5 / k) P.glow(x + a * k, y + b * k, D.rgb(pick([0xfff8c8, 0xfcd870, 0xdc9c40, 0x9c642c], (a / w + 1) * 1.5 + (b < -6 ? -0.8 : 0) + (Math.abs(b + 3) < 0.6 ? 0.7 : 0), Math.round(a * k), Math.round(b * k))), 0.98); } };
  const FROG = ['..............kk..', '....gggg.....geegg', '..ggllllgg..ggeegg', '.ggllllllggggllllg', 'ggglllllllggllllkk', 'gdgglllllllllllgg.', 'gddgggllllllllgg..', 'dgddggggggggggdg..', '.ggddddggdddddgg..', 'dggggdd..dggd.ddg.', '.ddddddd..dddd.ddd'];
  // a vial tipped over at (x, y), and what comes out of it, falling to row `to`
  const pour = (f, P, t, x, y, to, k, col, spread) => {
    if (k <= 0) return; const C = col || [[1, 0.9, 0.5], [0.96, 0.5, 0.24], [0.66, 0.16, 0.16]], end = lerp(y, to, clamp(k * 1.3, 0, 1));
    for (let q = y; q < end; q++) { const u = (q - y) / Math.max(1, to - y), w = 1.6 + u * (spread || 7) + Math.sin(q / 6 - t * 12) * 0.8, c = x - 4 - Math.sqrt(u) * 9; for (let a = -w; a <= w; a++) if (u < 0.75 || h2(Math.round(a), Math.floor(q - t * 90)) > (u - 0.75) * 2.4) P.glow(c + a, q, C[Math.abs(a) < w * 0.35 ? 0 : Math.abs(a) < w * 0.75 ? 1 : 2], 1); }
    f.light(x - 10, lerp(y, end, 0.8), 80, k * 0.7, 1);
  };
  const vialAt = (P, x, y, tip) => { const c = Math.cos(tip), s = Math.sin(tip); for (let b = -7; b <= 6; b++) for (let a = -6; a <= 6; a++) { const w = b < -4 ? 6 : b < 2 ? 5.4 - (b + 4) * 0.5 : b < 4 ? 1.2 : 4; if (Math.abs(a) <= w) P.glow(x + a * c - b * s, y + a * s + b * c, D.rgb(pick([0xfff8c0, 0xfcd468, 0xd8963c, 0x94602c], (a + w) / w * 1.4 + (b === -7 ? -0.6 : 0), a, b)), 0.98); } };

  // ---------------------------------------------------------------- mount Sion
  const PEAK = (x) => 98 + Math.abs(x - 240) ** 1.16 * 0.36 + Math.sin(x / 19) * 2.4 + Math.sin(x / 7) * 1;
  function paintSion(k) {
    const far = k.layer(560, 110), mount = k.layer(560, 190), near = k.layer(560, 70);
    D.paintRange(far, { ridge: D.ridge(901, 62, 34, 90, 0.5), cols: [0xe8c8c4, 0xbca4b4, 0x9488a4, 0x787498], foot: 0xf4dcc4, grain: 24, light: 1, seed: 901 });
    D.paintRange(mount, { ridge: (x) => PEAK(x - 40) - 80, cols: [0xd8dc94, 0x9cb46c, 0x6c8c5c, 0x4c6c54], foot: 0xc4d088, grain: 26, light: 1, seed: 902 });
    // the hundred and forty-four thousand: the top of the mountain is white with them
    for (let y = 104, r = 0; y < 206; r++) { const p = (y - 100) / 110, z = 0.3 + p * 0.55, step = 7.4 * z; for (let x = h2(r, 903) * step; x < 480; x += step) { const i = Math.floor(x / step), cx = x + (h2(i, r) - 0.5) * step * 0.6; if (PEAK(cx) > y - 3 || Math.abs(cx - 240) > 30 + p * 170 + Math.sin(r * 1.7) * 14 || h2(i, r + 50) < p * p * 0.7) continue; const H = 14 * z; for (let j = 0; j < H; j++) { const head = j < H * 0.26, w = Math.max(0.5, (head ? 1.5 : 1.8 + j / H * 1.6) * z); for (let q = -w; q <= w; q++) mount.put(cx + 40 + q, y - 80 - H + j, head ? (h2(i, r + 9) > 0.5 ? 0x7c5448 : 0x9c7058) : pick([0xffffff, 0xf8ece0, 0xd8ccd4, 0xa8a0b8], (q / w + 0.5) * 1.1 + j / H * 0.8 + h2(i, r) * 0.7, cx + q, y + j)); } mount.glow(cx + 40, y - 80 - H + 0.6, [1, 0.92, 0.6], 1.1); } y += 9.4 * z; }
    D.paintLand(near, { top: 208, line: (x) => 226 + Math.sin(x / 70 + 1) * 6, bottom: 280, seed: 904, cols: [0xd4dc88, 0x98b464, 0x68884c, 0x486c48], marks: [['grass', 13, [0xf0f0a8, 0x90ac5c, 0x48684a]], ['stone', 1.2, [0xfff4dc, 0xb8a898, 0x74706c]]] });
    return { far, mount, near, olive: D.paintPlant(k, 'oak', 905, 0.8, [0xe8f0c0, 0xb8c894, 0x849c70, 0x5c7858, 0x40584a]) };
  }
  function sion(f, s, A, t, v, n) {
    const S = A.sion, P = f.at(1), lx = Math.round(s.track('lambWalk', n >= 4 ? 306 : 240, 5));
    f.camera(0); D.shine(f, 372, 92, { r: 13, halo: 200 }); D.drift(f, t, A.cloud, 0.08, 1.2, { x: -70, y: 40 });
    f.layer(S.far, 0.3, { x: -40, y: 86 }); f.layer(S.mount, 1, { x: -40, y: 80 });
    R.lamb(P, lx, Math.round(PEAK(lx)) + 2, 1.4, n >= 4 ? 1 : -1, t); f.light(lx, PEAK(lx) - 16, 90, n === 1 ? clamp(v / 2, 0, 1) * 0.5 : 0.5, 1);
    if (n >= 4) for (let i = 0; i < 9; i++) { const x = Math.round(lx - 26 - i * 13), y = Math.round(PEAK(x)) + 4; D.person(P, x, y, { who: D.FOLK[(i * 3) % 16], cloth: WHITE, figure: 'crowd', dir: 1, pose: v < 5 && n === 4 ? 'walk' : 'stand', frame: v * 4 + i, look: 'up' }); }
    f.layer(S.near, 1, { x: -40, y: 208 }); D.place(f, S.olive, 40, 240); D.place(f, S.olive, 446, 236);
    [[96, 238], [124, 246], [152, 240], [182, 250], [214, 243], [252, 250], [284, 242], [316, 249], [348, 241], [386, 248]].forEach(([x, y], i) => { const o = { who: D.FOLK[(i * 5 + 1) % 16], cloth: WHITE, figure: 'crowd', dir: x < 240 ? 1 : -1, look: n === 5 ? 'up' : 'ahead', hand: [7, -13], held: n === 5 ? undefined : (Q, a, b) => R.harp(Q, a, b, x < 240 ? 1 : -1), smile: true }; if (n === 5) o.hand = v > 0.6 + i * 0.12 ? [3, -15] : null; const Q = D.scaled(P, x, y, 1.5); D.person(Q, x, y, o); if (o.held) D.drawHeld(Q, x, y, o); P.glow(x + (x < 240 ? 3 : -3), y - 38, [1, 0.94, 0.6], 1.3); });
    A.ring = n === 2 || n === 3 ? 1 : 0; A.lx = lx;
  }

  // ---------------------------------------------------------------- the midst of heaven, and the country under it
  function paintAir(k) {
    const land = k.layer(480, 160), far = k.layer(560, 60), hill = k.layer(560, 90), city = k.layer(150, 110), fallen = k.layer(150, 40);
    D.paintRange(far, { ridge: D.ridge(911, 40, 26, 60, 0.5), cols: [0xd0e0e8, 0xa0bccc, 0x7c9cb8, 0x64849f], foot: 0xdce4d8, grain: 18, snow: 6, seed: 911 });
    // fields, rivers and a sea, laid out flat a long way down
    for (let y = 0; y < 160; y++) for (let x = 0; x < 480; x++) { const d = y + 14, u = (x - 240) / d * 26, w = 2600 / d, sea = u < -44 + Math.sin(w / 9) * 9 + w * 0.05 + Math.sin(w / 3) * 2, riv = Math.abs(u - Math.sin(w / 11) * 15 - 4 - w * 0.06) < 1.5 + 30 / w, riv2 = w > 52 && Math.abs(u - 40 + (w - 52) * 0.5 + Math.sin(w / 7) * 5) < 1.4; if (sea) { land.put(x, y, pick([0xc4e8ec, 0x74b8cc, 0x4c90b4, 0x346c98], 1 + (vnoise(u / 3, w / 2, 912) - 0.5) * 2 + d / 100, x, y)); continue; } if (riv || riv2) { land.put(x, y, 0xa4d8e4); continue; }
      const cu = Math.floor((u + Math.sin(w / 13) * 4) / 11), cw = Math.floor((w + u * 0.2) / 7), kind = h2(cu, cw), T = kind > 0.72 ? [0xfce8a4, 0xe4c478, 0xc09c5c] : kind > 0.5 ? [0xd4dc8c, 0xacbc68, 0x849854] : kind > 0.3 ? [0xa8c878, 0x7ca45c, 0x5c8450] : [0x7c9c64, 0x587c50, 0x406048]; land.put(x, y, pick(T, 0.5 + (vnoise(u, w, 913) - 0.5) * 1.8 + (D.mod(u, 2.4) < 0.7 && kind > 0.5 ? 0.6 : 0), x, y)); }
    for (let i = 0; i < 70; i++) { const y = 8 + h2(i, 914) * 140, x = h2(i, 915) * 480; if ((x - 240) / (y + 14) * 26 > -28) { const z = (y + 20) / 90; land.ellipse(x, y, 3 * z, 1.8 * z, (a, b) => (b < y ? 0x8cb060 : 0x3c6040)); } }
    D.paintZiggurat(city, 76, 84, { w: 78, h: 62, cols: [0xf4dcb0, 0xd4a884, 0x9c7470, 0x6c5064] }); D.paintTown(city, { rise: () => 6, rows: 2, seed: 916, cols: [0xf4dcb8, 0xd0a88c, 0x9c7878, 0x6c5468], lit: 0 });
    for (let i = 0; i < 190; i++) { const x = 6 + h2(i, 917) * 138, y = 40 - h2(i, 918) * (18 - Math.abs(x - 75) * 0.18); fallen.poly([[x, y], [x + 7, y - 2], [x + 9, y + 4], [x + 1, y + 5]], [0xbc9484, 0x8c6868, 0x5c4454, 0x3c3044][i % 4]); }
    D.paintLand(hill, { top: 180, line: (x) => 262 - 52 * Math.exp(-(((x - 170) / 150) ** 2)) + Math.sin(x / 30) * 2, bottom: 280, seed: 919, cols: [0xacc888, 0x789c68, 0x4c7454, 0x345448], marks: [['grass', 14, [0xdce8a4, 0x789c5c, 0x34543f]], ['grass', 2, [0xffffff, 0xd8dcf0, 0x8c94b8]]] });
    return { land, far, hill, city, fallen, fly: [0, 1, 2].map((i) => R.angel(k, 92, { raise: -0.5, feathers: [[0xffffff, 0xfff0c8, 0xf0cc90, 0xb88c68, 0x7c5c5c], [0xffffff, 0xe4ecfc, 0xb4c4e4, 0x7c90c0, 0x505c90], [0xffe8d0, 0xf4b48c, 0xcc7460, 0x8c4450, 0x5c2c40]][i], arms: [[[0.08, -0.78, 0.05], [0.25, -0.76, 0.05], [0.42, -0.84, 0.034]], [[-0.08, -0.78, 0.05], [-0.14, -0.62, 0.05], [0.02, -0.52, 0.034]]] })) };
  }
  function air(f, s, A, t, v, n) {
    const W = A.air, P = f.at(1), fall = s.track('babel', n >= 8 && !(n === 8 && v < 1.2) ? 1 : 0, 2.4), rest = s.track('restHill', n >= 12 ? 1 : 0, 2.6);
    f.camera(0); if (n <= 7) D.shine(f, 90, 58, { r: 11, halo: 160 }); else D.overcast(f); if (n >= 12) D.drawStars(f, t, A.stars, 0.9);
    f.layer(W.far, 0.2, { x: -40, y: 74 }); f.layer(W.land, 1, { y: 116 }); D.drift(f, t, A.cloud, 0.1, 5, { x: -70, y: 100 });
    if (fall < 1) f.layer(W.city, 1, { x: 326, y: 92 + Math.round(fall * 60 + (fall > 0 ? Math.sin(v * 38) * (1 - fall) * 2 : 0)), clipBottom: 178 }); if (fall > 0) f.layer(W.fallen, 1, { x: 326, y: 138, reveal: fall }); if (fall > 0.3) { D.fire(P, t, 392, 172, 24, 15, fall); f.light(392, 160, 100, fall, 1); } A.ruin = fall;
    if (n <= 11) {
      const i = n <= 7 ? 0 : n === 8 ? 1 : 2, first = n === 6 || n === 8 || n === 9, x = first ? lerp(-70, 210, smooth(clamp(v / 3.4, 0, 1))) : 210, y = 176 + Math.sin(t * 1.5) * 4, L = W.fly[i]; f.layer(L, 1, { x: Math.round(x - L.w / 2), y: Math.round(y - L.h) }); f.light(x, y - 60, 110, 0.35, 1);
      if (n === 6 || n === 7) R.book(P, Math.round(x + 42), Math.round(y - 84), 0, 0.6, 0.8);
      if (n === 9 || n === 10) { R.goblet(P, x + 40, y - 88, 1.5); if (n === 10) pour(f, P, t, x + 46, y - 92, 236, clamp((v - 0.5) / 1.4, 0, 1), null, 14); }
    }
    A.made = n === 7 ? v : -1;
    if (rest > 0) {
      f.layer(W.hill, 1, { x: -40, y: Math.round(180 + (1 - rest) * 90) });
      const g = (x) => Math.round(262 - 52 * Math.exp(-(((x - 130) / 150) ** 2)) + (1 - rest) * 90) + 6;
      [[40, 'noah'], [82, 'ruth'], [124, 'cainan'], [170, 'jochebed'], [214, 'boaz'], [256, 'naomi']].forEach(([x, who], i) => { const lie = n === 13 && v > 1.4 + i * 0.35; D.person(D.scaled(P, x, g(x), 1.5), x, g(x), { who, cloth: WHITE, dir: 1, look: 'up', pose: lie ? 'lie' : n === 13 && v > 0.8 + i * 0.35 ? 'kneel' : 'stand', blink: lie, hand: n === 12 && v > 0.8 && i % 2 ? [4, -15] : null }); f.light(x, g(x) - 14, 34, n === 13 ? 0.5 + clamp((v - 2 - i * 0.35) / 1.5, 0, 1) * 0.8 : 0.5, 1); });
      if (n === 12 || n === 13) { D.person(P, 336, 262, { who: 'patmosJohn', dir: -1, look: n === 13 && v > 1 ? 'down' : 'up', hand: n === 13 && v > 1 ? [7, -8] : null }); f.light(336, 250, 40, 0.7, 1); }
      A.follow = n === 13 ? 1 : 0;
    } else A.follow = 0;
  }

  // ---------------------------------------------------------------- the harvest of the earth
  const ROWS = [[164, 0.5], [173, 0.62], [184, 0.76], [198, 0.92], [215, 1.12], [236, 1.36], [262, 1.66]];
  function paintCorn(k) {
    const GOLD = [0xfff0a8, 0xf0c864, 0xc8943c, 0x8c602c], far = k.layer(560, 80), rows = ROWS.map(([, z], i) => { const L = k.layer(560, Math.round(34 * z)); D.paintBarley(L, Math.round(560 / (2.6 * z)), Math.round(26 * z), z, GOLD, 921 + i); return L; }), land = k.layer(560, 140), cloud = k.layer(210, 80), Q = [];
    D.paintRange(far, { ridge: (x) => 48 + Math.sin(x / 70) * 9 + Math.sin(x / 23) * 2, cols: [0xe0d8a0, 0xb8b884, 0x909c7c, 0x74887c], foot: 0xf0e0a8, grain: 34, seed: 922 });
    D.paintLand(land, { top: 140, line: 150, bottom: 280, seed: 923, cols: [0xf4dc98, 0xdcb870, 0xb48c54, 0x886444, 0x604640], marks: [['grass', 12, [0xfff0b0, 0xc89c54, 0x74543c]]] });
    for (let i = 0; i < 70; i++) { const u = h2(i, 924) * 2 - 1; Q.push([105 + u * 78, 44 + h2(i, 925) * 14 - (1 - u * u) * 8, 9 + h2(i, 926) * 11 * (1.2 - Math.abs(u)), 0.2]); } Q.sort((a, b) => a[1] - b[1]); R.billows(cloud, Q, 60, -60, [0xffffff, 0xfcf8f0, 0xe4e4ec, 0xb8c4dc], { base: 1.6 });
    const son = k.layer(110, 100); R.robed(son, 55, 97, 90, { cols: [0xffffff, 0xfdf4e0, 0xe8d8cc, 0xb8a8b8, 0x8480a4], hair: [0xffffff, 0xfcf4ec, 0xd8d0dc], girdle: true, sleeve: 1.1, arms: [[[7, -70, 5], [16, -56, 4.6], [12, -44, 3.2]], [[-7, -70, 5], [-20, -64, 4.6], [-33, -58, 3.2]]] }); for (let c = -6; c <= 6; c++) for (let j = 0; j < (c % 6 === 0 ? 8 : 4); j++) son.glow(55 + c, 97 - 90 * 0.93 - 7 - j, [1, 0.86, 0.44], 1);
    return { far, rows, land, cloud, son, second: R.angel(k, 78, { raise: -0.8 }), third: R.angel(k, 78, { raise: -0.8, cols: [0xfff0d0, 0xfcc88c, 0xe88c58, 0xac5444, 0x6c3440], feathers: [0xffe8b0, 0xfcb468, 0xd87440, 0x984434, 0x5c2c34] }) };
  }
  function corn(f, s, A, t, v, n) {
    const C = A.corn, P = f.at(1), X = 330, Y = 128, cut = s.track('cut', n >= 16 ? 1 : 0, 0.2), sweep = n === 16 ? clamp((v - 1) / 2.6, 0, 1) : n > 16 ? 1 : 0;
    f.camera(0); D.shine(f, 78, 62, { r: 13, halo: 190 }); f.layer(C.far, 0.4, { x: -40, y: 104 }); f.layer(C.land, 1, { x: -40, y: 140 });
    f.layer(C.cloud, 1, { x: X - 105, y: Math.round(Y - 40 + Math.sin(t * 0.6) * 2) }); f.layer(C.son, 1, { x: X - 55, y: Math.round(Y - 82 + Math.sin(t * 0.6) * 2) }); f.light(X, Y - 40, 110, 0.08, 1);
    const swing = n === 16 ? smooth(clamp((v - 0.6) / 0.8, 0, 1)) : 0; if (sweep < 1 && n === 16 && v > 0.9) { const sx = lerp(470, 20, sweep); R.sickle(P, sx + 60, 176 + Math.sin(v * 5) * 8, 3.3 + Math.sin(v * 5) * 0.25, 2.6); f.light(sx, 186, 110, 0.8, 1); } else R.sickle(P, X - 33, Y - 40 + Math.sin(t * 0.6) * 2, -1.9 - swing, 0.8);
    ROWS.forEach(([y], i) => { const L = C.rows[i], x = Math.round(-40 + Math.sin(t * 1.1 + i * 0.8) * 1.5), edge = lerp(520, -60, sweep) + i * 9; if (sweep > 0 && i > 2) f.layer(L, 1, { x, y: y - L.h, grow: 0.22 }); if (sweep < 1) { if (sweep === 0) f.layer(L, 1, { x, y: y - L.h }); else { const w = Math.round(edge) - x; for (let b = 0; b < L.h; b++) for (let a = Math.max(0, -x); a < Math.min(L.w, w); a++) { const p = b * L.w + a; if (L.mask[p]) P.put(x + a, y - L.h + b, [L.alb[p * 3], L.alb[p * 3 + 1], L.alb[p * 3 + 2]]); } } } });
    if (n >= 17) for (let i = 0; i < 26; i++) { const x = 20 + (i * 61) % 450, y = 190 + (i * 23) % 72, z = 0.5 + (y - 190) / 80; for (let j = 0; j < 17 * z; j++) { const w = (3 + Math.abs(j - 7 * z) * 0.4) * z; P.rect(x - w, y - j, w * 2, 1, Math.abs(j - 7 * z) < 1 ? 0x8c602c : j % 2 ? 0xf0c864 : 0xd8a850); } }
    if (n === 15 || n === 17) { const L = C.second, k = clamp(v / 1.4, 0, 1), y = 210 + Math.sin(t * 1.3) * 3; f.layer(L, 1, { x: Math.round(lerp(60, 116, smooth(k)) - L.w / 2), y: Math.round(y - L.h), reveal: k }); if (n === 17) R.sickle(P, 134, y - 38, -0.7, 1.2); f.light(116, y - 50, 90, 0.4, 1); }
    if (n === 18) { let L = C.second; f.layer(L, 1, { x: 116 - (L.w >> 1), y: 210 - L.h }); R.sickle(P, 134, 172, v > 2 ? 0.1 : -0.7, 1.2); L = C.third; const k = clamp(v / 1, 0, 1); f.layer(L, 1, { x: 222 - (L.w >> 1), y: Math.round(226 - L.h + Math.sin(t * 1.4) * 3), reveal: k }); D.fire(P, t, 207, 158, 7, 16, k); f.light(212, 160, 110, 0.9 * k, 1); }
  }
  function paintPress(k) {
    const hill = k.layer(560, 150), vat = k.layer(220, 90), S = [0xf4c8a0, 0xc48c78, 0x8c5c60, 0x5c3c4c, 0x38283c];
    D.paintLand(hill, { top: 130, line: (x) => 150 + 40 * smooth(clamp((x - 200) / 260, 0, 1)) - 10 * Math.sin(x / 60), bottom: 290, seed: 931, cols: [0xc87050, 0x944c44, 0x643440, 0x442638, 0x2c1a2c], marks: [['clod', 6, [0xe09068, 0x7c4040, 0x2c1a2c]]] });
    // vines, in lines that run up over the slope
    for (let i = 0; i < 3600; i++) { const r = Math.floor(h2(i, 932) * 9), p = h2(i, 933), y = 24 + p * 120, x = 40 + (r - 1) * (22 + p * 44) + Math.sin(p * 4) * 10 + (h2(i, 934) - 0.5) * (7 + p * 14), z = 0.5 + p; if (x > 330) continue; hill.ellipse(x, y - h2(i, 935) * 12 * z, 2.2 * z, 1.7 * z, i % 9 === 0 ? 0x6c3078 : i % 9 === 4 ? 0x9c4c98 : [0xb09c50, 0x74743c, 0x4c5434, 0x34382c][i % 4]); }
    for (let y = 0; y < 90; y++) for (let x = 0; x < 220; x++) { const u = (x - 110) / 106, rim = Math.hypot(u, (y - 22) / 19); if (rim < 0.86) vat.put(x, y, pick([0xd04050, 0x9c2038, 0x641428, 0x3c0c1c], 0.4 + (22 - y) / 9 + rim * 1.4, x, y)); else if (rim < 1) vat.put(x, y, pick(S, y < 22 ? 1.6 : 0.2, x, y)); else if (y > 22 && Math.abs(u) < 1 - (y - 22) * 0.0012) { const a = Math.asin(clamp(u, -1, 1)) * 5, c = Math.floor((y - Math.sqrt(1 - u * u) * 19) / 13), sp = Math.abs(x - 74) < 8 && y > 52 && y < 66; vat.put(x, y, sp ? 0x3c0c1c : pick(S, 1 + (u + 0.5) * 1.2 + (h2(Math.floor(a + c * 0.5), c) - 0.5) * 0.9 + (D.mod(a + c * 0.5, 1) < 0.07 || D.mod(y - Math.sqrt(1 - u * u) * 19, 13) < 1 ? 0.9 : 0), x, y)); } }
    return { hill, vat };
  }
  function press(f, s, A, t, v, n) {
    const W = A.press, P = f.at(1), run = s.track('runs', n === 20 ? (v < 0.6 ? 0 : 1) : 0, 4), VX = 330, VY = 150;
    f.camera(0); D.shine(f, 150, 134, { r: 26, halo: 230, cols: [0xffd070, 0xff6430] }); f.layer(W.hill, 1, { x: -40, y: 130 });
    // what comes out of it goes down across the whole country, to the edge of it
    const flow = (y) => { const p = (y - 150) / 120; return 190 - 90 * Math.sin(p * 2.6) + Math.sin(y / 13) * 8; };
    if (run > 0) { for (let y = 270; y > lerp(270, 148, run); y--) { const p = (y - 148) / 122, w = 2 + p * p * 74, c = flow(y); for (let x = c - w; x <= c + w; x++) P.put(x, y, Math.sin(x / 9 + h2(y, 7) * 6.3 + t * 2 * (h2(y, 8) > 0.5 ? 1 : -1)) > 0.86 ? 0xf49068 : pick([0xd83c40, 0xa82038, 0x6c142c], Math.abs(x - c) / w * 1.6 + 0.3, x, y)); } if (run > 0.7) { const H = f.at(1, { reveal: clamp((run - 0.7) * 5, 0, 1) }); D.drawHorse(H, 92, 262, 1.5, 1, [0xf4e8dc, 0xc0a49c, 0x7c6870], t, false); for (let y = 240; y < 266; y++) for (let x = 62; x < 126; x++) H.put(x, y, Math.sin(x / 9 + h2(y, 7) * 6.3 + t * 2 * (h2(y, 8) > 0.5 ? 1 : -1)) > 0.86 ? 0xf49068 : pick([0xd83c40, 0xa82038, 0x6c142c], 1, x, y)); } }
    f.layer(W.vat, 1, { x: VX - 110, y: VY + 20 });
    if (run > 0) for (let y = 0; y < 60; y++) { const w = 5 + y * 0.1; if (y / 60 < run * 4) for (let a = -w; a <= w; a++) P.put(VX - 36 + a - y * 0.12, VY + 80 + y, Math.sin(a * 1.4 + y / 5 - t * 11) > 0.3 ? 0xf47868 : 0xa82038); }
    const L = A.corn.second, y = 168 + Math.sin(t * 1.2) * 3; if (n === 19) { const k = clamp((v - 0.4) / 2.6, 0, 1), sx = lerp(20, 250, k); R.sickle(P, sx - 40, 214 + Math.sin(v * 5) * 9, -0.1 + Math.sin(v * 5) * 0.3, 2.1); f.light(sx, 210, 90, 0.7, 1); for (let i = 0; i < 40; i++) { const u = clamp((v - 1 - h2(i, 936) * 2.2) / 1.1, 0, 1); if (u > 0 && u < 1) { const x0 = 20 + h2(i, 937) * 220, x = lerp(x0, VX + (h2(i, 938) - 0.5) * 120, u), yy = lerp(220, VY + 38, u) - Math.sin(u * 3.14) * 80; for (let g = 0; g < 7; g++) P.ellipse(x + (g % 3) * 3 - 3, yy + Math.floor(g / 3) * 3, 2, 2, g % 2 ? 0x9c4c98 : 0x5c2868); } } }
    f.layer(L, 1, { x: 434 - (L.w >> 1), y: Math.round(y - L.h) }); if (n === 20) for (let i = 0; i < 6; i++) { const x = VX - 70 + i * 28; for (let q = 0; q < 3; q++) P.ellipse(x, VY + 40 + Math.round(Math.abs(Math.sin(t * 2 + i)) * 2), 9, 2, 0xf06058); } f.light(VX, VY + 40, 130, 0.5, 1);
  }

  // ---------------------------------------------------------------- a sea of glass mingled with fire
  function paintGlass(k) {
    const floor = k.layer(480, 100), C = [0xfff8d8, 0xfcc870, 0xf08440, 0xb84840, 0x74305c, 0x40245c, 0x201840];
    for (let y = 0; y < 100; y++) for (let x = 0; x < 480; x++) { const z = 60 / (y + 5), u = (x - 240) / (y + 16), fire = vnoise(u * 5 + 40, z * 2.4, 941) * 0.6 + vnoise(u * 13 + 40, z * 6, 942) * 0.4; floor.put(x, y, pick(C, 5.8 - fire * 6.6 + Math.abs(x - 240) / 300, x, y)); }
    return { floor, temple: R.openTemple(k), seven: R.angel(k, 66, { raise: 0.7, arms: [[[0.08, -0.78, 0.05], [0.14, -0.62, 0.05], [0.05, -0.54, 0.034]], [[-0.08, -0.78, 0.05], [-0.14, -0.62, 0.05], [-0.02, -0.52, 0.034]]] }), beast: R.living(k, 'lion', 128) };
  }
  function glass(f, s, A, t, v, n) {
    const G = A.glass, P = f.at(1), open = s.track('tOpen', n >= 5 && !(n === 5 && v < 0.8) ? 1 : 0, 2.6), here = s.track('tHere', n >= 5 ? 1 : 0, 2.4), X0 = 130, Y0 = -2;
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 0.7);
    if (here > 0) { const K = G.temple; if (open > 0) { for (let y = 0; y < 128; y++) for (let x = -42; x < 42; x++) { const d = Math.hypot(x / 46, (y - 74) / 76); if (here > bayer(x + 50, y)) P.glow(240 + x, Y0 + 62 + y, d < 0.42 ? [1, 0.98, 0.86] : d < 0.7 ? [1, 0.9, 0.6] : d < 0.94 ? [0.96, 0.72, 0.38] : [0.7, 0.42, 0.26], 0.98); } } const w = Math.round(42 * (1 - open * 0.8)); for (const side of [0, 1]) for (let x = 0; x < w; x++) { const sx = Math.min(41, Math.floor(x / w * 42)), px = side ? 281 - x : 198 + x; for (let y = 0; y < 128; y++) { const p = (y * 42 + sx) * 3; if (here > bayer(px, y)) P.put(px, Y0 + 62 + y, [K.leaf.alb[p], K.leaf.alb[p + 1], K.leaf.alb[p + 2]]); } } f.layer(K.L, 1, { x: X0, y: Y0, reveal: here }); f.light(240, 130, 170, open * 0.7, 1); }
    f.layer(G.floor, 1, { y: 178 }); f.water(0, 186, 480, 270, 190, 1);
    for (let i = 0; i < 46; i++) { const x = h2(i, 943) * 480, y = 188 + h2(i, 944) * 78, k = Math.sin(t * 2.4 + i * 2.1); if (k > 0.2) for (let j = 0; j < 7 * k; j++) P.glow(x + Math.sin(t * 5 + i + j / 2), y - j, j < 3 ? [1, 0.9, 0.5] : [1, 0.5, 0.2], k); } f.light(240, 230, 260, 0.4, 1);
    // the seven: first in heaven, small and far; then out of the temple and down
    for (let i = 0; i < 7; i++) { const L = G.seven, d = i - 3; if (n < 5) { const k = n === 1 ? clamp((v - 0.5 - i * 0.25) / 0.7, 0, 1) : 0.0 + (n > 1 ? 1 : 0); f.layer(L, 1, { x: Math.round(240 + d * 62 - L.w / 2), y: Math.round(156 - (9 - d * d) * 3 - L.h + Math.sin(t * 1.2 + i) * 2), reveal: k }); continue; } if (n === 5) continue; const u = n === 6 ? smooth(clamp((v - 0.3 - (3 - Math.abs(d)) * 0 - Math.abs(d) * 0.4) / 2.2, 0, 1)) : 1, x = 240 + d * 58 * u, y = lerp(186, 226 + Math.abs(d) * 4, u); f.layer(L, 1, { x: Math.round(x - L.w / 2), y: Math.round(y - L.h), reveal: clamp(u * 4, 0, 1) }); const got = n === 7 ? clamp((v - 1 - i * 0.4) / 0.4, 0, 1) : n > 7 ? 1 : 0; if (got > 0) { vialAt(P, x + 1, y - 37, 0); f.light(x, y - 38, 34, 0.7 * got, 1); } f.light(x, y - 34, 40, 0.25, 1); }
    // they that had the victory, with harps
    if (n <= 5) D.drawCrowd(f, s, A.mem, 'victors', 20, (i) => { if (n === 1) return null; const side = i % 2 ? 1 : -1, j = i >> 1; return { scale: 1.5, x: Math.round(240 + side * (40 + j * 20 + h2(i, 945) * 8)), y: 218 + (j % 3) * 17 + Math.round(h2(i, 946) * 6), cloth: WHITE, dir: -side, look: n === 4 ? 'up' : 'ahead', pose: n === 4 && v > 1 + h2(i, 947) ? 'kneel' : 'stand', smile: true, hand: n === 5 ? null : [7, -14], held: n === 5 ? undefined : (Q, a, b) => R.harp(Q, a, b, -side) }; });
    if (n === 7) { const k = clamp(v / 1, 0, 1); R.drawLiving(f, t, G.beast, 420 - (1 - k) * 60, 176, 1, { reveal: k }); f.light(420, 110, 90, 0.5 * k, 1); }
    A.smoke = n === 8 ? clamp(v / 3, 0, 1) : 0; A.song = n === 3 ? 1 : 0;
  }

  // ---------------------------------------------------------------- the vials upon the earth, the sea, the rivers and the sun
  const CSEA = 152, RIVER = (y) => 300 - (y - 160) * 0.5 + Math.sin(y / 17) * 14, BEACH = (y) => 186 - (y - 152) * 0.72 + Math.sin(y / 11) * 6;
  function paintCoast(k) {
    const far = k.layer(560, 100), land = k.layer(560, 140), town = k.layer(120, 60);
    D.paintRange(far, { ridge: (x) => D.ridge(951, 76, 34, 80, 0.5)(x) - 36 * Math.exp(-(((x - 420) / 80) ** 2)) + 40 * clamp((200 - x) / 60, 0, 1), cols: [0xd8c8b4, 0xa89c9c, 0x7c7888, 0x605f78], foot: 0xe0d0b0, grain: 20, light: -1, seed: 951 });
    D.paintLand(land, { top: 130, line: (x) => 160 - 12 * smooth(clamp((x - 260) / 200, 0, 1)), bottom: 280, seed: 952, cols: (x, y) => (x - 40 < BEACH(y) + 16 ? [0xfcecc0, 0xe0c498, 0xb8987c] : [0xd8d090, 0xacac68, 0x7c8854, 0x586848]), marks: [['grass', 11, [0xf0e8a8, 0x98a05c, 0x505c40]], ['stone', 1.4, [0xfff0d4, 0xb8a088, 0x706460]]], over: (x, y, p) => { const sx = x - 40; if (sx < BEACH(y)) return false; const d = Math.abs(sx - RIVER(y)) / (3 + p * 17); return d < 1 ? false : d < 1.2 ? 0xf0dcac : null; } });
    D.paintVillage(town, { x0: 6, x1: 114, base: (x) => 56 - Math.sin(x / 38) * 6, cols: [0xfcecc8, 0xdcbc98, 0xac8c80, 0x7c6870], rows: 3, seed: 953, lit: 0 });
    return { far, land, town, palm: D.paintPlant(k, 'date', 954, 0.8), pourer: R.angel(k, 84, { raise: -0.75, arms: [[[0.08, -0.78, 0.05], [0.14, -0.62, 0.05], [0.04, -0.52, 0.034]], [[-0.08, -0.78, 0.05], [-0.26, -0.8, 0.05], [-0.42, -0.74, 0.034]]] }) };
  }
  function drawPourer(f, P, A, t, v, x, foot, to, tip, opt) { const L = A.coast.pourer, k = clamp(v / 0.9, 0, 1), y = foot + Math.sin(t * 1.3) * 2; f.layer(L, 1, { x: Math.round(x - L.w / 2), y: Math.round(y - L.h), reveal: k }); if (k > 0.8) { vialAt(P, x - 40, y - 66, -1.7 * tip); pour(f, P, t, x - 46, y - 62, to, clamp((v - 1.2) / 1.2, 0, 1), null, opt); } f.light(x, y - 50, 80, 0.4 * k, 1); }
  function coast(f, s, A, t, v, n) {
    const W = A.coast, P = f.at(1), red = s.track('seaRed', n >= 3 ? 1 : 0, 2.6), blood = s.track('rivRed', n >= 4 ? 1 : 0, 2.6), hot = s.track('hotSun', n >= 8 ? 1 : 0, 3), cast = {};
    f.camera(0); D.shine(f, 214, 66, { r: Math.round(12 + hot * 24), halo: 160 + hot * 200 }); f.layer(W.far, 0.4, { x: -40, y: 66 });
    const mix = (a, b) => [0, 1, 2, 3].map((i) => mixc(a[i], b[i], red)), sea = mix([0xf4f8e4, 0x6ca4ac, 0x40788c, 0x285470], [0xf0a080, 0x9c2c3c, 0x6c1c30, 0x441424]); D.drawSea(f, t, CSEA, sea, 0.2);
    for (let y = 156; y < 270; y++) { const p = (y - 130) / 150, w = 4 + p * 18, c = RIVER(y); for (let x = Math.round(c - w); x <= c + w; x++) P.put(x, y, Math.sin(x / 6 + h2(y, 7) * 6.3 + t * 2) > 0.88 ? mixc(0xffffff, 0xf8a088, blood) : mixc(0x74b8c4, 0x9c2438, blood)); }
    f.layer(W.land, 1, { x: -40, y: 130 }); D.place(f, W.town, 400, 190, { flat: true }); D.place(f, W.palm, 226, 214); D.place(f, W.palm, 252, 206);
    if (n === 1) for (let i = 0; i < 7; i++) { const L = A.glass.seven, u = smooth(clamp((v - 0.4 - i * 0.24) / 2, 0, 1)), x = lerp(240, 30 + i * 70, u), y = lerp(40, 126 - Math.abs(i - 3) * 8, u); f.layer(L, 1, { x: Math.round(x - L.w / 2), y: Math.round(y - L.h + 30), reveal: clamp(u * 3, 0, 1) }); }
    if (n === 2) drawPourer(f, P, A, t, v, 428, 142, 226, 1, 20); if (n === 3) drawPourer(f, P, A, t, v, 116, 140, 214, 1, 12); if (n === 4) drawPourer(f, P, A, t, v, 348, 134, 196, 1, 8); if (n === 8) { drawPourer(f, P, A, t, v, 316, 126, 0, 0.8, 9); const k = clamp((v - 1.2) / 0.8, 0, 1); for (let q = 0; q < 34 * k; q++) { const w = 1.6 + q * 0.12; for (let a = -w; a <= w; a++) P.glow(268 - q, 62 + a + Math.sin(q / 5 - t * 10), Math.abs(a) < w * 0.4 ? [1, 0.94, 0.6] : [1, 0.5, 0.2], 1.1); } }
    if (n === 5 || n === 6) { const x = 268, L = A.corn.second; f.layer(L, 1, { x: x - (L.w >> 1), y: Math.round(206 - L.h + Math.sin(t) * 2), reveal: n === 5 ? clamp(v / 1, 0, 1) : 1 }); f.light(x, 160, 100, 0.4, 1); if (n === 6) R.goblet(P, 302, 152, 1.6); }
    if (n === 7) { const k = clamp(v / 1.2, 0, 1), L = A.silver; f.layer(L, 1, { x: 78, y: 60, reveal: k }); f.layer(A.corn.cloud, 1, { x: 15, y: 92, reveal: k }); D.fire(P, t, 120, 74, 22, 15, k); f.light(120, 80, 120, k, 1); }
    const down = n === 2 && v > 2.4 || n === 9; D.drawCrowd(f, s, A.mem, 'marked', 13, (i) => { const x = [300, 322, 346, 366, 392, 418, 444, 330, 356, 384, 408, 432, 456][i], y = 224 + (i % 4) * 11; return { scale: 1.5, x: n === 1 ? x + 6 : x, y, dir: n >= 8 ? (i % 2 ? 1 : -1) : i % 2 ? 1 : -1, look: down ? 'down' : n === 5 || n === 8 ? 'up' : 'ahead', pose: down && i % 3 !== 1 ? 'kneel' : 'stand', hand: n === 9 ? (i % 3 === 1 ? [6, -23] : [4, -22]) : n === 8 && v > 2 ? [5, -23] : n === 2 && v > 2.4 ? [3, -15] : n === 4 && v > 2.6 && i < 3 ? [8, -8] : null }; }); 
    if (n === 3 && v > 2.6) for (let i = 0; i < 20; i++) { const x = 10 + h2(i, 955) * 110, y = 170 + h2(i, 956) * 80; if (x < BEACH(y) - 14 && v > 2.6 + h2(i, 957)) { P.rect(x - 3, y + Math.sin(t + i), 7, 2, 0xf4c8b8); P.rect(x + 4, y - 1 + Math.sin(t + i), 2, 4, 0xc88880); } }
    A.hot = hot; D.drawCast(f, s, A.mem, cast, {});
  }

  // ---------------------------------------------------------------- the seat of the beast, and darkness
  function paintSeat(k) { const L = k.layer(480, 270), S = [0x9c94b0, 0x645c7c, 0x403a58, 0x2a2540, 0x1a172c, 0x100e1e];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) { const d = Math.abs(x - 300); if (y > 214) { const p = (y - 214) / 56; L.put(x, y, pick(S, 2.4 + Math.abs(x - 300) / 200 + (D.mod((x - 300) / (1 + p) + 600, 44) < 1 || (y - 214) % 14 < 1 ? 0.7 : 0), x, y)); continue; } const w = 150 - Math.floor((214 - y) / 17) * 15, back = y < 96 && y > 26 && d < 34 - (y < 40 ? (40 - y) * 0.9 : 0), step = y >= 96 && d < w; if (step) L.put(x, y, pick(S, (214 - y) % 17 > 14 ? 0.6 : 2.2 + d / 100 + (h2(Math.floor((x + Math.floor(y / 17) * 13) / 30), Math.floor(y / 17)) - 0.5) * 0.6, x, y)); else if (back) L.put(x, y, pick(S, d > 26 || y < 34 ? 0.8 : 3, x, y)); else if (y > 78 && y < 98 && d < 44 && d > 30) L.put(x, y, pick(S, 1, x, y)); }
    return L; }
  function seat(f, s, A, t, v, n) {
    const P = f.at(1), dark = s.track('blackout', n === 10 && v < 2.4 ? 0 : 1, 1.8); f.camera(0); D.overcast(f); f.layer(A.seat, 1);
    for (const x of [176, 424]) { P.rect(x - 7, 196, 15, 4, 0xb87c50); P.rect(x - 1, 200, 3, 16, 0x5c4048); if (dark < 0.9) { D.fire(P, t + x, x, 196, 6, 19, 1 - dark); f.light(x, 184, 130, 1 - dark, 1); } } f.light(300, 70, 130, 0.8 * (1 - dark), 1);
    if (n === 10) drawPourer(f, P, A, t, v, 366, 124, 96, 1, 13); 
    D.drawCrowd(f, s, A.mem, 'groping', 18, (i) => { const x = 30 + (i * 53) % 420, y = 226 + (i * 17) % 36; return { scale: 1.5, x: Math.round(x + (n === 11 ? Math.sin(i * 2.3) * 16 : 0)), y, dir: i % 2 ? 1 : -1, look: dark > 0.5 ? (i % 3 ? 'down' : 'up') : 'ahead', pose: v > 3 && i % 4 === 0 ? 'kneel' : 'stand', blink: dark > 0.5 && i % 2 === 0, hand: dark < 0.5 && n === 10 ? null : n === 11 && i % 3 === 0 && v > 1 ? [5, -24] : i % 3 === 1 ? [10, -14] : [3, -22] }; });
    f.warmColor = [0.6, 0.66, 1]; f.light(150, 236, 130, 0.5 * dark, 1); f.light(330, 240, 130, 0.42 * dark, 1); A.night = dark;
  }

  // ---------------------------------------------------------------- the water of the great river dried up
  function paintDry(k) {
    const far = k.layer(560, 90), bed = k.layer(560, 130), near = k.layer(560, 60);
    D.paintRange(far, { ridge: (x) => 70 - 34 * Math.exp(-(((x - 150) / 64) ** 2)) - 20 * Math.exp(-(((x - 460) / 120) ** 2)) + Math.sin(x / 13) * 1.5, cols: [0xe0a890, 0xac7c84, 0x7c5c78, 0x5c4868], foot: 0xf0c49c, grain: 26, light: 1, seed: 961 });
    D.paintLand(bed, { top: 150, line: 156, bottom: 290, seed: 962, cols: (x, y) => { const e = y < 170 + Math.sin(x / 40) * 4; return e ? [0xccb070, 0xa48c5c, 0x7c6c50, 0x5c5048] : [0xf8dcb0, 0xdcb08c, 0xb0846c, 0x805c58, 0x5c444c]; }, marks: [['crack', 16, [0xfff0cc, 0x8c645c, 0x503c44]], ['ripple', 3, [0xffeccc, 0xc4987c, 0x7c5c58]]] });
    D.paintLand(near, { top: 226, line: (x) => 250 - 14 * Math.exp(-(((x - 60) / 90) ** 2)) + Math.sin(x / 26) * 3, bottom: 290, seed: 963, cols: [0x98885c, 0x6c6450, 0x4c4848, 0x343240], marks: [['grass', 16, [0xdcc880, 0x7c7450, 0x343240]]] });
    return { far, bed, near, frog: null };
  }
  function dry(f, s, A, t, v, n) {
    const W = A.dry, P = f.at(1), gone = s.track('dried', n === 12 ? (v < 1.6 ? 0 : 1) : 1, 2.6), cast = {};
    f.camera(0); D.shine(f, 356, 118, { r: 24, halo: 220 }); f.layer(W.far, 0.4, { x: -40, y: 86 }); f.layer(W.bed, 1, { x: -40, y: 150 });
    if (gone < 1) for (let y = 172; y < 252; y++) { const c = 212, half = 42 * (1 - gone); if (Math.abs(y - c) < half + Math.sin(y) * 2) for (let x = 0; x < 480; x++) if (Math.abs(y - c + Math.sin(x / 23) * 4) < half) P.put(x, y, Math.sin(x / 8 + y * 1.4 + t * 2) > 0.72 ? 0xfff4d0 : y < c ? 0x74a0b0 : 0x4c7894); }
    // the kings of the east, out of the sunrise
    const come = n === 12 ? clamp((v - 2.6) / 5, 0, 1) : 1, far2 = n >= 14 ? s.track('gather', n === 16 ? 1 : 0.55, 5) : 0;
    if (come > 0 && n !== 15 && n !== 13) for (let i = 13; i >= 0; i--) { const u = come * 1.1 - i * 0.055 + (n > 12 ? 0.25 : 0); if (u <= 0) continue; const x = lerp(352, 150 + (i % 2) * 24, Math.min(1.2, u)), y = lerp(162, 236, Math.min(1.2, u) ** 1.5), z = 0.5 + Math.min(1.2, u); D.drawHorse(P, Math.round(x), Math.round(y), z * 0.62, -1, i % 3 === 0 ? [0xf4e4d0, 0xb89c8c, 0x74606c] : [0x9c6c54, 0x6c4644, 0x402c38], t + i, n === 12); D.person(D.scaled(P, x + 1, y - 9 * z, z * 0.8), Math.round(x + 1), Math.round(y - 9 * z), { who: ['pharaoh', 'melchizedek', 'abimelech', 'eliezer'][i % 4], dir: -1, pose: 'sit', turban: i % 4 < 2 ? CROWN : [0xe8e0d4, 0xac9c94], figure: 'crowd', hold: i % 2 ? 'staff' : undefined }); }
    if (n >= 14 && n !== 15) for (let r = 0; r < 7; r++) for (let q = 0; q < 70; q++) { const side = q % 2 ? 1 : -1, x = 240 + side * (260 - far2 * (150 + h2(q, r) * 90) + h2(q, r + 9) * 60), y = 164 + r * 6, z = 0.6 + r * 0.1; if (x < 0 || x > 480) continue; P.rect(x, y, 2 * z, 5 * z, [0x9c4444, 0x4c5484, 0xb08c4c][(q + r) % 3]); P.rect(x, y - 2, 2 * z, 2, 0x3c2830); if (q % 3 === 0) { P.rect(x + 2, y - 8, 1, 10, 0x4c3438); P.put(x + 2, y - 9, 0xfff0d0); } }
    if (n === 12) drawPourer(f, P, A, t, v, 116, 142, 206, 1, 14);
    f.layer(W.near, 1, { x: -40, y: 226 });
    if (n === 13 || n === 14) { // three unclean spirits, like frogs
      if (n === 13) { [[A.dragonHead, 40, 126], [A.beastHead, 196, 112], [A.prophet, 372, 124]].forEach(([L, x, y], i) => { const k = clamp((v - i * 0.7) / 0.8, 0, 1); f.layer(L, 1, { x, y, reveal: k }); }); f.light(240, 150, 240, 0.3, 1); }
      for (let i = 0; i < 3; i++) { const k = n === 13 ? clamp((v - 1.2 - i * 0.7) / 0.8, 0, 1) : 1, hop = n === 14 ? v * 0.7 + i * 0.3 : 0, arc = Math.abs(Math.sin(hop * 3.14)), x = Math.round(n === 13 ? [118, 262, 340][i] + k * (i === 2 ? -10 : 12) : [118, 262, 340][i] + (i - 1) * hop * 46 + (i === 0 ? -hop * 8 : 0) - (i === 2 ? hop * 24 : 0)), y = Math.round(lerp([150, 140, 156][i], 246, k * k) - arc * 26); if (k <= 0) continue; const F = [0xe0ec88, 0xa4b84c, 0x64783c, 0x34402c], T = D.scaled(f.at(1, { reveal: k }).as('spirit'), x, y, 2); FROG.forEach((row, j) => { for (let q = 0; q < row.length; q++) { const h = row[q]; if (h === '.') continue; if (h === 'e') T.glow(x + q - 9, y - 10 + j, [1, 0.4, 0.16], 1.25); else T.put(x + q - 9, y - 10 + j, h === 'l' ? F[(q + j) % 5 === 0 ? 0 : 1] : h === 'g' ? F[1] : h === 'd' ? F[2] : F[3]); } }); f.light(x, y - 8, 40, 0.5 * k, 1); }
    }
    if (n === 15) { cast.watch = { person: 'noah', scale: 2, x: 250, y: 252, dir: 1, look: v > 1.4 ? 'ahead' : 'down', cloth: WHITE, hand: [4, -14] }; cast.sleeps = { person: 'cainan', scale: 2, x: 330, y: 256, dir: -1, pose: 'lie', blink: true }; P.rect(276, 238, 5, 12, 0x8c6850); R.flame(P, t, 278, 238, 1); f.light(270, 226, 110, 1, 1); }
    D.drawCast(f, s, A.mem, cast, { watch: 250, sleeps: 330 }); A.dust = n >= 12 && n !== 15 && n !== 13 ? come : 0;
  }

  // ---------------------------------------------------------------- it is done
  function paintQuake(k) {
    const C = [0xe8c8b0, 0xb09090, 0x786878, 0x504864, 0x34304c, 0x201e36], part = [0, 1, 2].map((q) => { const L = k.layer(200, 200), base = 170; for (let i = 0; i < 9; i++) { const w = 26 + h2(i, 971 + q) * 22, h = 50 + h2(i, 974 + q) * (q === 1 ? 100 : 64), x0 = 8 + i * 17 + h2(i, 977 + q) * 6; for (let y = base - h; y < base; y++) for (let x = x0; x < Math.min(196, x0 + w); x++) { const win = D.mod(x - x0 - 5, 11) < 4 && D.mod(y - base + h - 9, 17) < 7 && y > base - h + 7; if (win && h2(Math.floor((x - x0 - 5) / 11) + i, Math.floor((y - base + h) / 17) + q) > 0.5) L.glow(x, y, [1, 0.66, 0.32], 0.85); else L.put(x, y, win ? 0x201e36 : pick(C, 0.8 + (i % 3) * 0.6 + (x - x0) / w * 1.1 + (y < base - h + 3 ? -1 : 0) + ((y - base + h) % 9 === 0 ? 0.5 : 0), x, y)); } if (i % 4 === 2) for (let j = 0; j < 14; j++) L.rect(x0 + w / 2 - 7 + j / 2, base - h - j, 14 - j, 1, C[2]); } if (q === 1) D.paintZiggurat(L, 100, base, { w: 120, h: 120, cols: [0xf0d0b0, 0xbc9490, 0x7c6478, 0x4c4460] });
      for (let y = base; y < 200; y++) for (let x = 2 + (y - base) * 0.6; x < 198 - (y - base) * 0.6; x++) L.put(x, y, pick(C, 2.2 + (y - base) / 12 + (vnoise(x / 5, y / 5, 980 + q) - 0.5) * 1.6, x, y)); return L; });
    const isles = k.layer(560, 60); D.paintRange(isles, { ridge: (x) => 58 - 40 * Math.exp(-(((x - 90) / 20) ** 2)) - 26 * Math.exp(-(((x - 470) / 26) ** 2)) - 44 * Math.exp(-(((x - 520) / 18) ** 2)) + vnoise(x / 6, 1, 981) * 4, cols: [0x9c8c9c, 0x685e78, 0x46405c, 0x2c2a42], grain: 14, seed: 982 });
    return { part, isles };
  }
  function quake(f, s, A, t, v, n) {
    const W = A.quake, P = f.at(1), split = s.track('split', n >= 19 && !(n === 19 && v < 0.8) ? 1 : 0, 3), flee = s.track('flee', n >= 20 ? 1 : 0, 5), sh = (n === 18 || n === 19 || n === 20) && v < 5 ? Math.round(Math.sin(v * 37) * 1.8) : 0;
    f.camera(sh, 0); D.overcast(f); f.layer(A.stormCloud, 0, { x: Math.round(-D.mod(t * 14, 420)), y: -14 });
    D.drawSea(f, t, 168, [0xd8c8b8, 0x5c5870, 0x3c3c58, 0x24243c], 0.8); if (flee < 1) f.layer(W.isles, 1, { x: -40, y: Math.round(114 + flee * 60), clipBottom: 172 });
    [[0, -20, 24, -0.0], [2, 300, 28, 0], [1, 140, 40, 0]].forEach(([i, x, y]) => { const dx = [-26, 0, 28][i] * split, dy = [18, 34, 12][i] * split; f.layer(W.part[i], 1, { x: Math.round(x + dx), y: Math.round(y + 38 + dy), clipBottom: 270 }); });
    if (split > 0.2) for (const x of [152, 322]) for (let y = 170; y < 270; y++) { const w = split * (1.4 + (y - 170) * 0.05), c = x + Math.sin(y / 9) * 4; for (let a = -w; a <= w; a++) P.glow(c + a, y, Math.abs(a) < w * 0.4 ? [1, 0.7, 0.3] : [0.7, 0.24, 0.14], 0.95); if (y === 170) f.light(x, 220, 90, 1.2 * split, 1); }
    if (n === 17) { drawPourer(f, P, A, t, v, 250, 128, 146, 1, 15); } if (n === 19 && v > 2.4) { const L = f.at(1, { reveal: clamp((v - 2.4) / 1, 0, 1) }); R.goblet(L, 240, 62, 3); f.light(240, 60, 90, 0.9, 1); }
    D.drawCrowd(f, s, A.mem, 'under', 12, (i) => ({ x: 40 + (i * 71) % 400, y: 246 + (i * 7) % 18, dir: i % 2 ? 1 : -1, look: n === 21 ? 'down' : 'up', pose: n >= 18 && i % 3 === 0 ? 'kneel' : 'stand', hand: n === 21 ? (i % 3 === 1 ? [6, -21] : [2, -23]) : null })); f.light(240, 240, 250, 0.35, 1); A.split = split;
  }

  D.scene({
    id: 'vials',
    textArea: 'top',
    verses: {
      '14:1': 'The Lamb stands on mount Sion at sunrise, and the mountain under him is white with people.',
      '14:2': 'A sound comes from heaven like many waters, and it is harps.',
      '14:3': 'They sing a song that no one else can learn.',
      '14:4': 'The Lamb goes along the ridge, and they go after him.',
      '14:5': 'They stand before God with their hands on their hearts, and there is nothing false in them.',
      '14:6': 'An angel flies through the middle of heaven, over all the countries of the earth, with good news in his hand.',
      '14:7': 'Worship him who made heaven, and earth, and the sea, and the springs; and each of them lights up.',
      '14:8': 'A second angel. Below him a great tower shakes and goes down: Babylon is fallen.',
      '14:9': 'A third comes after, with a cup.',
      '14:10': 'He turns it over, and what is in it is fire.',
      '14:11': 'The smoke of it goes up and does not stop.',
      '14:12': 'On a hill in the dusk a few stand patiently, and keep faith.',
      '14:13': 'Blessed are the dead. One after another they lie down to rest, and lights come after them. John writes.',
      '14:14': 'A white cloud over ripe corn, and on it one like the Son of man, crowned, with a sickle.',
      '14:15': 'An angel comes out and calls to him: the harvest is ready.',
      '14:16': 'The sickle goes across the earth in one sweep, and the field is cut.',
      '14:17': 'The sheaves stand bound. Another angel comes, and he has a sickle too.',
      '14:18': 'One comes from the altar with fire in his hand, and tells him to gather the grapes.',
      '14:19': 'He cuts the vine of the earth, and the clusters fly into a great winepress.',
      '14:20': 'It is trodden outside the city, and a red river runs out of it as deep as a horse’s bridle.',
      '15:1': 'A sky like embers, and seven angels standing in it.',
      '15:2': 'A sea of glass with fire in it, and on it those who overcame the beast, with harps.',
      '15:3': 'They sing the song of Moses, and the song of the Lamb.',
      '15:4': 'Who would not fear you? They kneel on the glass.',
      '15:5': 'The temple appears, and its doors open.',
      '15:6': 'The seven come out of it in white linen, with gold round their breasts.',
      '15:7': 'One of the living creatures gives them seven golden vials.',
      '15:8': 'The temple fills with smoke, so that no one can go in.',
      '16:1': 'Go, says a great voice, and pour them out; and the seven go out over the earth.',
      '16:2': 'The first is poured on the land, and those who have the mark bend over with sores.',
      '16:3': 'The second is poured on the sea. It turns to blood, and everything in it dies.',
      '16:4': 'The third is poured on the river, and the river is blood.',
      '16:5': 'The angel of the waters stands over it and says: you are right to judge.',
      '16:6': 'They shed blood, and blood is given them to drink.',
      '16:7': 'A voice answers out of the altar: yes, Lord.',
      '16:8': 'The fourth is poured on the sun, and the sun grows until it burns them.',
      '16:9': 'They crouch in the heat, and curse, and do not change.',
      '16:10': 'The fifth is poured on the throne of the beast. Its fires go out, and everything is dark.',
      '16:11': 'They feel about in the dark with their hands. Some shake a fist at heaven.',
      '16:12': 'The sixth is poured on the Euphrates. The river dries, and the kings of the east come down out of the sunrise.',
      '16:13': 'From three mouths, the dragon’s, the beast’s and the prophet’s, come three things like frogs.',
      '16:14': 'They go off to the kings of the whole world, and armies start to move.',
      '16:15': 'I come like a thief. One man keeps awake by his lamp, with his clothes about him.',
      '16:16': 'From both sides they gather to one plain under a hill: Armageddon.',
      '16:17': 'The seventh is poured into the air over the great city. It is done.',
      '16:18': 'Lightning, and thunder, and the ground heaving as it never has.',
      '16:19': 'The city breaks in three, and fire shows in the cracks. A cup is held over it.',
      '16:20': 'The islands go down and are gone.',
      '16:21': 'Hailstones as heavy as a man fall out of the sky.',
    },
    setup(k) {
      const cloud = k.layer(900, 60), storm = k.layer(960, 130); D.paintCloud(cloud, 'cumulus', 991, [0xffffff, 0xfcf4ec, 0xe8dce0, 0xc4c4d8], 0.35);
      const Q = []; for (let i = 0; i < 90; i++) for (const o of [-420, 0, 420, 840]) Q.push([h2(i, 992) * 420 + o, 10 + h2(i, 993) * 80, 18 + h2(i, 994) * 24, h2(i, 995) * 1.2]); Q.sort((a, b) => b[1] - a[1]); R.billows(storm, Q, 480, 400, [0xa88c88, 0x6c6070, 0x484458, 0x302e44, 0x201e32], { base: 2.4 });
      const silver = k.layer(84, 66), G = [0xfff4b8, 0xfcd070, 0xd49440, 0x98602c]; for (let y = 12; y < 66; y++) for (let x = 0; x < 84; x++) { const d = Math.abs(x - 41.5); if (y < 18 ? d < 41 : y > 58 ? d < 40 : d < 34) silver.put(x, y, pick(G, (y < 18 ? 0.4 : 1.4) + x / 60 + (y === 18 ? 1 : 0), x, y)); } for (const x of [2, 74]) silver.poly([[x, 12], [x + 8, 12], [x + (x < 40 ? 1 : 7), 0]], G[0]);
      const RED = [0xffa070, 0xe85040, 0xb02c38, 0x74203c, 0x441a34], FUR = [0xf8d088, 0xd09850, 0x98683c, 0x644434, 0x3c2c2c], head = (C, kind) => { const L = k.layer(110, 90); R.limb(L, [[6, 88, 17], [26, 60, 14], [40, 42, 12]], C, 0.4, 1); R.beastHead(L, 46, 40, 1, 2.2, C, { kind, horns: 2, crown: kind === 'dragon', gape: 1, mane: [0xb87840, 0x7c4c34, 0x4c302c, 0x2c1e24] }); return L; };
      const prophet = k.layer(80, 110); R.robed(prophet, 44, 108, 100, { cols: [0x9c7c9c, 0x6c4c74, 0x483454, 0x302440, 0x1e182c], hair: [0x3c2c3c, 0x281e2c, 0x181420], sleeve: 1.1, arms: [[[8, -78, 6], [16, -60, 5], [8, -48, 3.6]], [[-8, -78, 6], [-22, -70, 5], [-32, -84, 3.6]]] }); prophet.ellipse(44, 15, 5, 6.4, 0xb89080); prophet.rect(40, 13, 3, 2, 0x201824); prophet.rect(45, 13, 3, 2, 0x201824); prophet.ellipse(44, 19, 2, 2, 0x3c1420);
      return { mem: {}, sion: paintSion(k), air: paintAir(k), corn: paintCorn(k), press: paintPress(k), glass: paintGlass(k), coast: paintCoast(k), seat: paintSeat(k), dry: paintDry(k), quake: paintQuake(k), cloud, stormCloud: storm, silver, dragonHead: head(RED, 'dragon'), beastHead: head(FUR, 'lion'), prophet, stars: D.makeStars(170, 520, 170) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, [c, n] = s.cur.split(':').map(Number), where = placeOf(c, n);
      A.where = where; A.c = c; A.n = n; A.made = -1;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(c, n), { sion: 170, air: 124, corn: 150, press: 160, glass: 182, coast: CSEA, seat: 214, dry: 156, quake: 168 }[where], 2);
      f.haze = 0.08; f.wash = 0.5; f.warmColor = [1, 0.82, 0.54];
      ({ sion, air, corn, press, glass, coast, seat, dry, quake })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, w = A.where, n = A.n;
      const bolt = (x, y, a, len, seed, g) => { for (let i = 0; i < len; i++) { const b = a + (h2(i >> 1, seed) - 0.5) * 2; x += Math.cos(b) * 2.4; y += Math.sin(b) * 2.4; for (let e = 0; e < 2; e++) { f.add(x + e, y, g, g, g); f.add(x + e, y + 1, g * 0.7, g * 0.7, g); } } };
      if (w === 'sion' && A.ring) for (let r = 0; r < 4; r++) { const u = D.mod(t * 0.22 + r / 4, 1); for (let a = 0; a < 300; a++) { const g = a / 300 * 6.283, x = A.lx + Math.cos(g) * u * 260, y = 84 + Math.sin(g) * u * 150; f.add(x, y, 0.34 * (1 - u), 0.28 * (1 - u), 0.14 * (1 - u)); f.add(x + 1, y, 0.3 * (1 - u), 0.24 * (1 - u), 0.12 * (1 - u)); } }
      if (w === 'sion' && n === 3) for (let i = 0; i < 60; i++) { const u = D.mod(h2(i, 996) + t * 0.15, 1); f.add(100 + h2(i, 997) * 280, 240 - u * 180, 1 - u, 0.84 * (1 - u), 0.4 * (1 - u)); }
      if (w === 'air') { if (A.ruin > 0.2) D.rise(f, t, 392, 166, n === 11 ? 17 : 10, A.ruin * (n === 11 ? 1.3 : 0.8) * (n >= 12 ? 0.5 : 1), -60, 0x7c5c5c); if (A.made >= 0) { const at = (a, x, y, r) => { const k = clamp((A.made - a) / 0.6, 0, 1) * clamp((a + 2.4 - A.made) / 0.8, 0.3, 1); if (k > 0) for (let q = -r; q <= r; q++) for (let p = -r * 2; p <= r * 2; p++) if ((1 - Math.hypot(p / 2, q) / r) * k > bayer(Math.round(x + p), Math.round(y + q))) f.add(x + p, y + q, 0.24, 0.22, 0.13); }; at(0.5, 240, 40, 60); at(1.5, 330, 206, 46); at(2.5, 50, 190, 46); at(3.5, 250, 160, 30); } if (A.follow) for (let i = 0; i < 40; i++) { const u = D.mod(h2(i, 998) + t * 0.1, 1); f.add(20 + h2(i, 999) * 260, 250 - u * 80, 0.9 * (1 - u), 0.8 * (1 - u), 0.5 * (1 - u)); } }
      if (w === 'corn' && n === 16) for (let i = 0; i < 60; i++) { const u = D.mod(h2(i, 1001) + v * 0.7, 1); f.add(lerp(470, 20, clamp((v - 1) / 2.6, 0, 1)) + u * 90, 180 + h2(i, 1002) * 70 - Math.sin(u * 3.14) * 30, 1 - u, 0.8 * (1 - u), 0.36 * (1 - u)); }
      if (w === 'glass') { if (A.song) for (let i = 0; i < 70; i++) { const u = D.mod(h2(i, 1003) + t * 0.15, 1); f.add(h2(i, 1004) * 480, 250 - u * 190, 1 - u, 0.7 * (1 - u), 0.3 * (1 - u)); } if (A.smoke > 0) { for (let i = 0; i < 90; i++) { const u = D.mod(h2(i, 1005) + t * 0.09, 1), g = h2(i, 1006) - 0.5; f.puff(240 + g * (70 + u * 280), 180 - u * 170, 13 + u * 22, A.smoke * 0.95 * Math.sin(u * 3.14), i % 3 ? 0xf0dcc8 : 0xc8a8b0); } } }
      if (w === 'coast') { if (A.hot > 0.05) { D.haze(f, t, 150, 262, 0xffe090, 0.3 * A.hot, 12); for (let y = 0; y < 270; y++) for (let x = y & 1; x < 480; x += 2) { const dx = x - 214, dy = y - 66, d = (dx * dx + dy * dy) / 110000; if (A.hot * 0.6 * (1 - d) > bayer(x, y)) f.add(x, y, 0.16, 0.09, 0.02); } } if (n === 7) D.rise(f, t, 120, 60, 5, 0.8, 30, 0xf0d8c0); }
      if (w === 'dry' && A.dust > 0) for (let i = 0; i < 26; i++) { const u = D.mod(h2(i, 1007) + t * 0.3, 1); f.puff(180 + h2(i, 1008) * 180, 200 + h2(i, 1009) * 30 - u * 18, 5 + u * 11, 0.4 * (1 - u) * A.dust, 0xf0c89c); }
      if (w === 'dry' && n === 15) { D.haze(f, t, 160, 230, 0xe8b88c, 0.24, 9); for (let i = 0; i < 16; i++) { const u = D.mod(h2(i, 1010) + t * 0.4, 1); f.add(278 + Math.sin(t * 2 + i) * 5 * u, 226 - u * 34, 1 - u, 0.6 * (1 - u), 0.2 * (1 - u)); } }
      if (w === 'quake') { if (n === 18 || n === 17 || n === 20) for (let i = 0; i < 6; i++) { const at = D.mod(v * 0.7 + i * 0.29, 1.74); if (at < 0.24 && v > 1) bolt([60, 180, 300, 420, 120, 370][i], 0, 1.5, 34 + (i % 3) * 14, 1011 + i + Math.floor(v), 1 - at * 2); } if (A.split > 0.05) for (let i = 0; i < 30; i++) { const u = D.mod(h2(i, 1021) + t * 0.12, 1); f.puff([152, 322][i % 2] + (h2(i, 1022) - 0.5) * 90, 220 - u * 90, 8 + u * 15, 0.45 * (1 - u) * A.split, 0x8c7880); } if (n === 21) for (let i = 0; i < 46; i++) { const u = D.mod(h2(i, 1023) + v * 1.1, 1), x = h2(i, 1024) * 500 - u * 30, y = u * 262, r = 3 + (i % 3); f.puff(x, y, r, 1, 0xf4f8ff); f.puff(x + 1, y + 1, r - 1, 1, 0xc4d0e4); for (let q = 0; q < 12; q++) f.blend(x + q * 0.4, y - r - q * 2, 0xd8e4f4, 0.5 * (1 - q / 12)); } }
    },
  });
})(globalThis.Diorama);
