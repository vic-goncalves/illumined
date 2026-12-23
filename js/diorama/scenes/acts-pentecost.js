// Acts 2. A vaulted hall, dark but for the dawn at its far end, until the wind comes down it and a flame stands over every head. A stair in the
// morning sun, and people of every nation at its foot. A black sun and a red moon over a burning world. A hill by night with three empty
// crosses on it and a grave full of light. A pool where three thousand come down to the water. A stairway street at dusk with every door open.
// Its own: the wind, and light that passes from person to person.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, acts: K } = D;
  const pick = K.pick;
  const ELEVEN = ['peter', 'andrew', 'james', 'john', 'philip', 'bartholomew', 'thomas', 'matthew', 'jamesless', 'thaddaeus', 'zealot', 'actsMatthias'];
  const SKIES = {
    before: { cols: [0x283c78, 0x6074a0, 0xb498a4, 0xf4bc90, 0xffe4b0], amb: [0.62, 0.62, 0.92] },
    fire: { cols: [0xf4b068, 0xfcc878, 0xffdc94, 0xffeab4, 0xfff4d0], amb: [0.86, 0.68, 0.72] },
    morning: { cols: [0x4888c4, 0x80b0d0, 0xbcd4d4, 0xf4e8c4, 0xfff0c4], amb: [1.02, 0.96, 0.88] },
    pour: { cols: [0x5c90bc, 0xa0bcc4, 0xe4dcb8, 0xffecb0, 0xfff8d4], amb: [1.05, 0.96, 0.84] },
    vision: { cols: [0x1c1840, 0x40306c, 0x8c5488, 0xe0948c, 0xffd49c], amb: [0.7, 0.62, 0.86] },
    blood: { cols: [0x18060c, 0x3c0c18, 0x781c20, 0xb83c28, 0xec7838], amb: [0.6, 0.36, 0.4] },
    eclipse: { cols: [0x04040c, 0x0c0814, 0x1c0c1c, 0x401420, 0x74201f], amb: [0.36, 0.26, 0.36] },
    call: { cols: [0x18305c, 0x40648c, 0x90a4a8, 0xf0d0a0, 0xffecbc], amb: [0.72, 0.68, 0.76] },
    spring: { cols: [0x5494c8, 0x8cbcd4, 0xc4dcd4, 0xf0ecc8, 0xfcf4d0], amb: [1.02, 1, 0.92] },
    dark: { cols: [0x141824, 0x242834, 0x383a44, 0x4c4a50, 0x645c5c], amb: [0.5, 0.5, 0.6] },
    night: { cols: [0x060c28, 0x10204c, 0x203c70, 0x3c5c8c, 0x6480a0], amb: [0.44, 0.52, 0.82] },
    risen: { cols: [0x284880, 0x7488a8, 0xd0a8a0, 0xfcc888, 0xffe8a8], amb: [0.88, 0.8, 0.8] },
    pool: { cols: [0x3c94cc, 0x74bcdc, 0xacdce0, 0xdcf0e0, 0xf4f8e4], amb: [1.05, 1.04, 0.98] },
    dusk: { cols: [0x24306c, 0x5c4c84, 0xb06c80, 0xf09c70, 0xffd08c], amb: [0.76, 0.66, 0.84] },
    lamps: { cols: [0x101844, 0x283468, 0x584c80, 0x9c6884, 0xe09c84], amb: [0.6, 0.56, 0.84] },
    joy: { cols: [0x3c5c9c, 0x8c80ac, 0xe0a4a0, 0xfcc888, 0xffe8b0], amb: [0.94, 0.84, 0.84] },
  };
  const place = (n) => (n <= 204 ? 'hall' : n <= 216 || (n >= 233 && n <= 240 && n !== 239) ? 'stair' : n <= 221 || n === 239 ? 'omen' : n <= 232 ? 'hill' : n === 241 || n === 247 ? 'pool' : 'street');
  const sky = (n) => ({ hall: n === 201 ? 'before' : 'fire', stair: n >= 233 && n <= 236 ? 'pour' : 'morning', omen: n <= 218 ? 'vision' : n === 219 ? 'blood' : n === 220 ? 'eclipse' : 'call',
    hill: n === 222 ? 'spring' : n === 223 ? 'dark' : n <= 230 ? 'night' : 'risen', pool: n === 247 ? 'joy' : 'pool', street: n <= 243 ? 'dusk' : n <= 245 ? 'lamps' : 'joy' })[place(n)];

  // ---- the hall: three arches, one inside another
  function paintHall(k) {
    const C = [0xffd8a0, 0xd89c84, 0x9c6878, 0x64486c, 0x3c3058, 0x241e40, 0x16142c], far = k.layer(480, 270), mid = k.layer(480, 270), near = k.layer(480, 270);
    K.paving(far, { y0: 194, cols: C, rows: 9, wide: 30, shade: (x, p) => Math.abs(x - 240) / (40 + p * 150) * 1.6 + p * 0.8 - 0.4 });
    K.masonry(far, { y1: 196, cols: C, course: 10, wide: 22, hole: K.arch(240, 44, 126, 195), shade: (x, y) => 1.5 + Math.hypot(x - 240, y - 150) / 90 });
    K.masonry(mid, { y1: 214, cols: C, course: 14, wide: 30, seed: 4, hole: K.arch(240, 104, 118, 214, 84), shade: (x, y) => 2 + Math.hypot(x - 240, y - 150) / 120, rim: 5, rimLight: 2 });
    K.masonry(near, { y1: 244, cols: C, course: 20, wide: 44, seed: 7, hole: K.arch(240, 178, 126, 244, 108), shade: (x, y) => 3.4 + Math.hypot(x - 240, y - 150) / 200, rim: 6, rimLight: 1.8 });
    // the piers the two nearer arches stand on, as deep as they are wide
    for (const [L, half, foot, deep] of [[mid, 104, 214, 14], [near, 178, 244, 20]]) for (const d of [-1, 1]) for (let y = 116; y < foot; y++) for (let q = 0; q < deep * (1 - 0.3 * Math.max(0, 126 - y) / 10); q++) L.put(240 + d * (half - q), y, pick(C, 1.2 + q / deep * 1.6 + (y % 14 === 0 ? 0.7 : 0) + (half > 150 ? 0.9 : 0), q, y));
    return { far, mid, near };
  }
  const SITS = [];
  for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, r = Math.floor(i / 2) % 5; SITS.push([240 + side * Math.min(162, 30 + r * 12 + h2(i, 811) * (40 + r * 17)), 204 + r * 11 + Math.round(h2(i, 812) * 4)]); }
  function drapes(f, t, blow) {
    // long red cloths hung in the arches, lifted by the wind
    const P = f.at(1);
    for (const [x0, w, top, len, dir, K2] of [[144, 24, 98, 92, 1, 0], [312, 24, 98, 92, -1, 1]]) for (let i = 0; i < w; i++) for (let j = 0; j < len; j++) {
      const u = j / len, away = (blow * 74 + 3) * u ** 1.5 * (dir), wave = Math.sin(j / 9 - t * (3 + blow * 8) + i / 5 + K2) * (1 + blow * 6) * u;
      const fold = Math.sin(i / 2.2 + u * 3 + Math.sin(t * 2 + j / 14) * blow);
      const x = x0 + i - away * 0.9 + wave, y = top + j - blow * 42 * u ** 2 + Math.abs(wave) * 0.3;
      P.put(x, y, fold > 0.4 ? 0xf08868 : fold > -0.4 ? 0xb84c54 : 0x74304c);
      P.put(x + dir * 0.6, y + 1, fold > 0.4 ? 0xe07860 : fold > -0.4 ? 0xac4450 : 0x6c2c48);
    }
  }
  function hall(f, s, A, t, v, n) {
    const H = A.hall, P = f.at(1), blow = s.track('blow', n === 201 ? 0 : n === 202 ? 1 : n === 203 ? 0.5 : 0.3, 1.4), lit = (i) => (n === 203 ? clamp((v - 0.5 - (i % 13) * 0.16) / 0.5, 0, 1) : n >= 204 ? 1 : 0);
    A.blow = blow;
    f.camera(0);
    D.shine(f, 240, 168, { r: n === 201 ? 9 : 16, halo: 120 });
    f.layer(H.far, 1); f.light(240, 176, 130, n === 201 ? 0.7 : 1, 1);
    f.layer(H.mid, 1); drapes(f, t, blow);
    const flames = [], put = (x, y, i) => flames.push([x, y, i]);
    D.drawCrowd(f, s, A.mem, 'waiting', SITS.length, (i) => {
      const [x, y] = SITS[i], up = n === 204 && v > 0.4 + (i % 9) * 0.2 && i % 3 !== 2;
      put(Math.round(x), y - (up ? 31 : i % 4 === 3 ? 25 : 21), i);
      return { x: Math.round(x), y, dir: x < 240 ? 1 : -1, pose: up ? 'stand' : i % 4 === 3 ? 'kneel' : 'sit', look: n === 201 ? (i % 3 ? 'down' : 'ahead') : n === 202 ? 'up' : n === 203 ? (i % 2 ? 'up' : 'ahead') : 'ahead',
        hand: up ? [6 + Math.round(Math.sin(t * 2 + i) * 2), -17 + Math.round(Math.cos(t * 1.6 + i) * 2)] : n === 202 && i % 5 === 0 ? [5, -14] : null };
    }, { wind: 0.4 + blow * 2 });
    const cast = {};
    ELEVEN.forEach((who, i) => {
      const a = (i / 12) * Math.PI * 2, x = Math.round(240 + Math.cos(a) * 66), y = Math.round(233 + Math.sin(a) * 18);
      cast[`h_${who}`] = { person: who, x, y, dir: x < 240 ? 1 : -1, pose: n <= 203 ? (i % 3 ? 'sit' : 'kneel') : 'stand', look: n === 202 ? 'up' : 'ahead', hand: n === 204 ? [7, -15 - (i % 3) * 2] : null };
      put(x, y - (n <= 203 ? (i % 3 ? 21 : 25) : 31), 50 + i);
    });
    K.cast(f, s, A, cast, { wind: 0.5 + blow * 2 });
    for (const [x, y, i] of flames) {
      const l = lit(i); if (l <= 0.02) continue;
      // a tongue of fire, cloven in two
      const lean = Math.sin(t * 5 + i) * 1.2 + blow * 1.6 * (x < 240 ? -1 : 1), tall = 7 * l;
      for (let j = 0; j < tall; j++) { const w = j < 2 ? 1 : 0, split = j > 4 ? 1 : 0; for (const d of split ? [-split, split] : [-w, 0, w]) P.glow(Math.round(x + d + lean * j / 7), y - j, j < 2 ? [1, 0.96, 0.7] : j < 5 ? [1, 0.76, 0.3] : [1, 0.46, 0.16], 1.25); }
      if (i % 6 === 0) f.light(x, y, 38, 0.85 * l, 1);
    }
    f.light(240, 222, 130, n >= 203 ? 0.4 + lit(12) * 0.3 : 0.16, 1);
    f.layer(H.near, 1);
  }

  // ---- the stair, looking up from the street
  const LAND = 178;
  const footOn = (x) => (x < 318 ? LAND : x > 414 ? 232 : Math.round(LAND + Math.floor((x - 318) / 8) * 4.5));
  function paintStair(k) {
    const C = [0xfff0cc, 0xf4cc9c, 0xd49c84, 0xa47474, 0x74546c, 0x483a5c], L = k.layer(480, 270), city = k.layer(150, 140);
    K.paving(L, { y0: 226, cols: C, rows: 4, wide: 40, shade: (x, p) => 0.6 + p * 0.6 + clamp((130 - x) / 110, 0, 1) });
    K.masonry(L, { x1: 330, y1: LAND, cols: C, course: 15, wide: 36, seed: 12, hole: K.any(K.arch(196, 26, 126, LAND, 24), K.box(80, 62, 96, 92), K.box(280, 62, 296, 92)), shade: (x, y) => 0.7 + (330 - x) / 190 + (y < 60 ? (60 - y) / 60 : 0) });
    for (let y = 100; y < LAND; y++) for (let x = 168; x < 224; x++) if (K.arch(196, 26, 126, LAND, 24)(x, y) < 0) L.put(x, y, pick([0xc87c54, 0x84484c, 0x482c44, 0x281c34], 1.4 + (178 - y) / 40, x, y));
    for (const x0 of [80, 280]) for (let y = 62; y < 92; y++) for (let x = x0; x < x0 + 17; x++) L.put(x, y, (x - x0) % 5 === 2 || y % 11 === 7 ? 0xa47474 : 0x3c2c4c);
    // the parapet under them, and the flight coming down to the right
    K.masonry(L, { y0: LAND, y1: 232, x1: 420, cols: C, course: 13, wide: 34, seed: 15, solid: (x, y) => y >= footOn(x), shade: (x, y) => 1.3 + (y - LAND) / 80 + (x < 318 ? 0.3 : 0) });
    for (let x = 0; x < 414; x++) for (let j = 0; j < 3; j++) L.put(x, footOn(x) + j, C[j ? 1 : 0]);
    for (let x = 0; x < 318; x++) for (let j = 0; j < 5; j++) L.put(x, LAND + 6 + j, pick(C, 0.4 + j * 0.5, x, j));
    D.paintRange(city, { ridge: (x) => 70 + Math.sin(x / 18) * 5 - x * 0.1, cols: [0xd8c0b8, 0xb49cac, 0x9084a0, 0x706c90], grain: 26, seed: 814 });
    K.jerusalem(city, 80, 118, 0.62, [0xfff0d0, 0xe8c4a4, 0xb8908c, 0x846c84]);
    for (let y = 114; y < 140; y++) for (let x = 0; x < 150; x++) city.put(x, y, pick([0xb4b47c, 0x8c9468, 0x68785c], (y - 114) / 12 + vnoise(x / 9, y / 3, 5), x, y));
    // an awning's worth of vine along the top of the wall
    return { L, city, palm: D.paintPlant(k, 'date', 815, 1.5), pot: D.paintPlant(k, 'broom', 816, 0.6, [0xf0a0a0, 0xa8b070, 0x708858, 0x486048]) };
  }
  const CLOTHS = [[0xe86c4c, 0xb03c3c], [0x3c90b4, 0x285c88], [0xf0c050, 0xb88034], [0x8c5cac, 0x5c3c80], [0x58a47c, 0x34705c], [0xf4e4d0, 0xb8a49c], [0xc83c5c, 0x842444], [0x283c70, 0x181f48]];
  const TURBANS = [[0xf8f0e0, 0xc8b8b0], null, [0xf0c050, 0xb88034], null, [0xd8543c, 0x903038], null];
  function stair(f, s, A, t, v, n) {
    const S = A.stair, P = f.at(1), pour = s.track('pour', n >= 233 && n <= 236 ? 1 : 0, 2.4);
    A.pour = pour;
    f.camera(0);
    D.shine(f, 430, 66, { r: 11, halo: 150 });
    f.layer(S.city, 0.3, { x: 330, y: 104 });
    D.flock(P, t, 5, 70, 0x806c78);
    f.layer(S.L, 1);
    D.place(f, S.palm, 452, 236); D.place(f, S.pot, 48, 236); 
    const cast = {}, up = n >= 214;
    ELEVEN.forEach((who, i) => {
      const x = [196, 232, 158, 262, 150, 270, 136, 284, 104, 304, 92, 66][i];
      cast[`s_${who}`] = { person: who, x: n === 205 && v < 0.3 ? 196 : i === 0 && up ? 226 : i === 1 && up ? 200 : x, feet: footOn, y: LAND, dir: x < 200 ? 1 : i % 3 ? 1 : -1,
        hand: n <= 212 ? [6 + Math.round(Math.sin(t * 2 + i) * 2), -16] : null, look: n === 233 || n === 234 ? 'up' : 'ahead', pose: n === 234 && i && v > 0.4 + i * 0.15 ? 'kneel' : 'stand' };
    });
    const pet = cast.s_peter;
    if (up) Object.assign(pet, { x: n === 215 ? 250 : n === 216 ? 214 : n === 235 ? 240 : 226, dir: 1, hand: n === 214 && v > 1 ? [8, -20] : n === 215 ? (v > 1 ? [6, -22] : null) : n === 216 ? [5, -14] : n === 233 ? [4, -21] : n === 235 ? [7, -8] : n === 236 ? [9, -15] : n === 238 ? [8, -14] : n === 240 ? [8, -18 + Math.round(Math.sin(t * 2) * 2)] : [6, -16] });
    // the nations. groups are lit in turn as they are named
    const group = n === 209 ? 0 : n === 210 ? 1 : n === 211 ? 2 : -1, G = [[110, 246, 90, 26], [236, 250, 84, 24], [350, 248, 80, 26]];
    const near = n === 205 ? 0 : 1;
    K.crowd(f, s, A, 'nations', 48, G, (i) => {
      const g = i % 3, c = CLOTHS[(i * 5 + g) % 8], tur = TURBANS[(i * 3 + g) % 6], mock = n === 213 && g === 2 && i % 2;
      if (n === 205 && i % 4) return null;
      return { cloth: [c[0], D.mixc ? c[0] : c[0], c[1]], ...(tur ? { turban: tur } : {}), dir: n === 212 || n === 207 ? (i % 2 ? 1 : -1) : g === 2 ? -1 : 1, look: n === 212 ? (i % 3 ? 'ahead' : 'down') : n === 237 ? 'down' : n >= 206 ? 'up' : 'ahead',
        hand: (group === g && v > 0.8 && i % 2) || (mock && v > 0.8) || (n === 208 && i % 4 === 1) ? [7, -17] : n === 237 && v > 0.6 ? [4, -14] : (n === 212 && i % 3 === 0) ? [4, -18] : null, pose: n === 238 && v > 1.4 && i % 2 ? 'kneel' : 'stand', smile: mock };
    }, { fade: 1.2 });
    K.cast(f, s, A, cast);
    if (group >= 0) f.light(G[group][0], 238, 74, 1 * clamp(v / 0.8, 0, 1), 1);
    f.light(pet.x, LAND - 18, 60 + pour * 60, up ? 0.6 + pour * 0.5 : 0.25, 1);
    if (n === 207) f.light(196, 160, 110, 0.6, 1);
    if (n === 236) f.light(236, 240, 130, 0.5 * clamp(v, 0, 1), 1);
    if (n === 240 && v > 1) K.crowd(f, s, A, 'leaving', 0, null);
  }

  // ---- the last days
  const RIDGE = (x) => 214 - 16 * Math.exp(-(((x - 240) / 120) ** 2)) + Math.sin(x / 19) * 2;
  function paintOmen(k) {
    const far = k.layer(560, 120), mid = k.layer(560, 90), hill = k.layer(560, 90), smoke = k.layer(260, 200), balls = [];
    D.paintRange(far, { ridge: D.ridge(821, 60, 46, 100, 0.6), cols: [0xb89cb0, 0x84709c, 0x5c5084, 0x40386c], grain: 24, seed: 821 });
    D.paintRange(mid, { ridge: D.ridge(822, 40, 24, 130, 0.5), cols: [0x84688c, 0x5c4874, 0x40345c, 0x2c2444], grain: 28, seed: 822 });
    D.paintLand(hill, { top: 180, line: (x) => RIDGE(x - 40), bottom: 272, seed: 823, cols: [0x74704c, 0x4c543c, 0x343f34, 0x202a28], marks: [['grass', 13, [0xb4a868, 0x5c6444, 0x28302c]]] });
    for (let i = 0; i < 60; i++) { const u = i / 60; balls.push([90 + u * 40 + (h2(i, 824) - 0.5) * (110 - u * 80), 10 + u * 180, 10 + (1 - u) * 26 * (0.6 + h2(i, 825) * 0.6)]); }
    K.billow(smoke, balls, [0xe08458, 0xa4484c, 0x64304c, 0x3c2440, 0x201830], 0.5, 0.8);
    return { far, mid, hill, smoke };
  }
  function omen(f, s, A, t, v, n) {
    const O = A.omen, P = f.at(1), vis = n <= 218 || n === 239;
    f.camera(0);
    if (n === 219) { D.drawStars(f, t, A.stars, 0.3); D.overcast(f); }
    if (n === 220) {
      // the sun gone black, the moon blood
      const k = clamp(v / 3, 0, 1);
      D.drawStars(f, t, A.stars, 0.4 + k * 0.4);
      f.sunAt = [150, 96, 0.4];
      for (let y = 20; y < 180; y++) for (let x = 60; x < 250; x++) {
        const d = Math.hypot(x - 152, y - 100), a = Math.atan2(y - 100, x - 152);
        if (d < 34) f.blendSky(x, y, Math.hypot(x - 152 + (1 - k) * 60, y - 100) < 34 ? 0x020106 : 0xffd070, 1);
        else { const c = (1 - (d - 34) / 46) * (0.7 + 0.4 * vnoise(a * 5 + 20, t * 0.15, 6)); if (c > bayer(x, y)) f.blendSky(x, y, d < 38 ? 0xfff0c0 : d < 50 ? 0xf08838 : 0x9c2c24, d < 38 ? 0.95 : 0.5); }
      }
      for (let y = -20; y <= 20; y++) for (let x = -20; x <= 20; x++) if (Math.hypot(x, y) < 20) f.blendSky(358 + x, 84 + y, pick([0xe0503c, 0xac2430, 0x74142c, 0x480c20], 0.6 + (x + y) / 22 + vnoise(x / 6, y / 6, 3) * 1.3, x, y), 0.4 + k * 0.6);
    }
    if (vis) { D.drawStars(f, t, A.stars, 0.7); }
    if (n === 221 || n === 239) D.shine(f, 300, 140, { r: 15, halo: 190 });
    f.layer(O.far, 0.2, { x: -40, y: 108 });
    const burn = s.track('burn', n === 219 ? 1 : 0, 1.6);
    if (burn > 0.02) for (const [x, y, z] of [[0, 0, 1], [232, 14, 1]]) f.layer(O.smoke, 0.2, { x: x + Math.round(Math.sin(t * 0.4 + x) * 3), y: y - 4, reveal: burn, seed: 9 });
    if (burn > 0.02) for (let i = 0; i < 9; i++) { const x = 70 + i * 44 + h2(i, 826) * 20; D.fire(f.at(0.2), t + i, x, 194, 9, 24 + h2(i, 827) * 22, burn); if (i % 2) f.light(x, 180, 90, burn, 0.2); }
    f.layer(O.mid, 0.4, { x: -40, y: 150 });
    if (n === 239) for (let i = 0; i < 50; i++) { const k = clamp(v * 1.1 - 0.8 - i * 0.06, 0, 1), x = h2(i, 828) * 480, y = 176 + h2(i, 829) * 24; if (k) { const Q = f.at(0.4); Q.glow(x, y, [1, 0.86, 0.5], 1.3 * k); Q.glow(x + 1, y, [1, 0.72, 0.32], 1.1 * k); if (i % 5 === 0) f.light(x, y, 26, 0.7, 0.4); } }
    f.layer(O.hill, 1, { x: -40, y: 180 });
    D.windGrass(P, t, [0, 480, 218, 266], [0xe4c888, 0x6c7050], { count: 70, seed: 830, on: (x, y) => y > RIDGE(x) + 8 });
    const cast = {}, on = (x, d = 8) => Math.round(RIDGE(x) + d), glad = n === 217 ? 1 : n === 218 ? 2 : 0;
    const F = [['oson', 'japheth', 176, 0.8], ['odaughter', 'daughter', 200, 1.4], ['oyoung', 'ishmael', 250, 2.2], ['oold', 'jared', 300, 3.2]], B = [['oservant', 'eliezer', 160, 0.8], ['omaid', 'zilpah', 184, 1.4], ['omaid2', 'bilhah', 280, 2], ['oserv2', 'cainan', 308, 2.6]];
    if (glad) for (const [key, who, x, at] of glad === 1 ? F : B) { const l = clamp((v - at) / 0.8, 0, 1); cast[key] = { person: who, x, y: on(x), dir: x < 240 ? 1 : -1, look: l > 0.5 ? 'up' : 'ahead', pose: key === 'oold' ? 'sit' : 'stand', hand: l > 0.6 && key !== 'oold' ? [6, -18] : null }; f.light(x, on(x) - 14, 40, l * 1.1, 1); }
    A.falls = glad ? (glad === 1 ? F : B).map(([, , x, at]) => [x, clamp((v - at + 0.8) / 1, 0, 1)]) : [];
    if (n === 219 || n === 220) { [214, 236, 262].forEach((x, i) => { cast[`o_f${i}`] = { person: ['lamech2', 'rachel', 'samuel'][i], x: n === 220 ? x : x, y: on(x), dir: i === 2 ? -1 : 1, look: 'up', pose: n === 220 && v > 2 ? 'kneel' : 'stand' }; }); f.light(238, on(238) - 14, 50, n === 220 ? 0.8 : 0.5, 1); }
    if (n === 221) { cast.caller = { person: 'cainan', x: 240, y: on(240), dir: 1, pose: v > 1 ? 'kneel' : 'stand', look: 'up', hand: v > 1.4 ? [7, -17] : null }; f.light(240, on(240) - 12, 80, clamp(v / 2.4, 0, 1), 1); }
    if (n === 239) { [['ofa', 'cainan', 220, 1], ['omo', 'rachel', 236, 1], ['oson2', 'samuel', 254, 1]].forEach(([key, person, x, dir]) => { cast[key] = { person, x, y: on(x), dir, hand: key === 'ofa' && v > 1 ? [8, -17] : null }; }); f.light(238, on(238) - 12, 50, 0.8, 1); }
    K.cast(f, s, A, cast);
  }

  // ---- the hill of the crosses, and the garden under it
  const SLOPE = (x) => 214 - 74 * Math.exp(-(Math.abs((x - 112) / 104) ** 2.4)) + Math.sin(x / 21) * 2;
  const TX = 356, TY = 226;
  function paintHill(k) {
    const far = k.layer(560, 110), hill = k.layer(560, 150), crag = k.layer(210, 130), stone = k.layer(58, 58), R = [0xf0e0c8, 0xc4b4ac, 0x948894, 0x6c6480, 0x48465f, 0x2c2c44];
    D.paintRange(far, { ridge: D.ridge(841, 54, 26, 120, 0.4), cols: [0xb4bccc, 0x8c98b4, 0x6c7ca0, 0x54648c], grain: 30, seed: 841, light: 1 });
    D.paintLand(hill, { top: 122, line: (x) => SLOPE(x - 40), bottom: 272, seed: 842, swell: 1.3, cols: (x, y) => (vnoise(x / 40, y / 10, 843) > 0.7 ? [0xd8d0bc, 0xaca89c, 0x807f80, 0x5c5c68] : [0xb8c47c, 0x889c5c, 0x5c7848, 0x3c583c]), marks: [['grass', 12, [0xdce4a0, 0x88a058, 0x3c5c3c]], ['stone', 0.8, [0xf4ecdc, 0xb4aca8, 0x6c6878]], ['grass', 1.6, [0xf8f0f0, 0xe0a0b0, 0x5c7048]]] });
    // the rock with the grave in it
    const top = (x) => 22 + Math.abs(x - 110) ** 1.9 / 130 + Math.sin(x / 9) * 3 + (x > 60 && x < 160 ? 0 : 4);
    for (let y = 0; y < 130; y++) for (let x = 0; x < 210; x++) { if (y < top(x)) continue; const hole = Math.hypot((x - 105) / 19, (y - 100) / 26); if (hole < 1 && y < 122) continue; let tone = 1.3 + (y - top(x)) / 60 + (vnoise(x / 11, y / 22, 844) - 0.5) * 2.4 + (Math.floor(y + Math.sin(x / 14) * 4) % 17 === 0 ? 0.9 : 0) - (y - top(x) < 3 ? 1.2 : 0); if (hole < 1.22 && y < 122) tone = 0.4 + (hole - 1) * 6; crag.put(x, y, pick(R, tone, x, y)); }
    for (let y = 0; y < 58; y++) for (let x = 0; x < 58; x++) { const d = Math.hypot(x - 29, y - 29); if (d < 27.5) stone.put(x, y, pick(R, 0.8 + (x + y - 40) / 26 + (d > 24.5 ? 0.8 : 0) + (vnoise(x / 5, y / 5, 845) - 0.5) * 1.3, x, y)); }
    return { far, hill, crag, stone, tree: D.paintPlant(k, 'oak', 846, 0.7, [0xc4ccac, 0xa0ac8c, 0x7c8c70, 0x607058, 0x485444]) };
  }
  function hill(f, s, A, t, v, n) {
    const H = A.hill, P = f.at(1), cast = {};
    const open = s.track('open', n === 224 ? (v > 1 ? 1 : 0) : n === 231 || n === 232 ? 1 : 0, 3), glory = open * (n === 224 ? 1 : 0.8);
    f.camera(0);
    if (n === 222) D.shine(f, 300, 60, { r: 10, halo: 140 }); else if (n === 223) D.overcast(f); else if (n <= 230) { D.drawStars(f, t, A.stars, 1); D.moon(f, 250, 66, 0.3, 9); } else D.shine(f, 262, n === 231 ? 160 : 140, { r: 14, halo: 190 });
    f.layer(H.far, 0.2, { x: -40, y: 108 });
    f.layer(H.hill, 1, { x: -40, y: 122 });
    const crossed = s.track('crosses', n === 222 ? 0 : 1, 1.4);
    if (crossed > 0.02) { const Q = f.at(1, { reveal: crossed }).as('crosses'), lean = [-0.04, 0, 0.05]; [[74, 34], [112, 46], [150, 34]].forEach(([x, tall], i) => { const y = Math.round(SLOPE(x)) + 4; for (let j = 0; j < tall; j++) Q.rect(x - 1 + j * lean[i], y - j, 3, 1, j % 9 === 4 ? 0x5c4440 : 0x38282c); Q.rect(x - 11 + tall * 0.8 * lean[i], y - Math.round(tall * 0.82), 23, 3, 0x38282c); Q.rect(x - 11 + tall * 0.8 * lean[i], y - Math.round(tall * 0.82), 23, 1, 0x745850); }); }
    f.layer(H.crag, 1, { x: TX - 105, y: TY - 122 });
    // what is inside the grave
    const X = (x, y) => Math.hypot((x - TX) / 19, (y - TY + 22) / 26) < 1;
    for (let y = TY - 48; y < TY; y++) for (let x = TX - 19; x <= TX + 19; x++) if (X(x, y)) { if (glory > 0.03) P.glow(x, y, [1, 0.94 - (TY - y) / 300, 0.72], 0.3 + glory); else P.put(x, y, 0x1c1a2c); }
    f.layer(H.stone, 1, { x: TX - 29 - Math.round(open * 46), y: TY - 51 + Math.round(open * 3) });
    D.place(f, H.tree, 446, 236);
    if (glory > 0.03) f.light(TX, TY - 18, 150, glory * 1.1, 1);
    A.glory = glory;
    D.windGrass(P, t, [0, 480, 220, 266], [0xe4eca8, 0x90a860], { count: 90, seed: 847, on: (x, y) => y > SLOPE(x) + 14 });
    const y = 244;
    if (n === 222) {
      cast.hjesus = { person: 'jesus', x: K.go(v, 150, 226), y, dir: 1, hand: v > 3.2 ? [8, -16] : null };
      cast.hblind = { person: 'lamech2', x: v > 5 ? 254 : 244, y: y + 2, dir: -1, pose: v > 4.2 ? 'stand' : 'sit', hand: v > 4.2 ? [5, -20] : null };
      ['peter', 'john', 'andrew'].forEach((w, i) => { cast[`h2_${w}`] = { person: w, x: K.go(v, 120 - i * 16, 196 - i * 17), y: y + (i % 2) * 6, dir: 1 }; });
      f.light(230, 228, 60, 0.4, 1);
    }
    if (n === 223) { [[0, 'mary'], [1, 'john'], [2, 'magdalene']].forEach(([i, w]) => { const x = K.go(v, 176 + i * 15, 214 + i * 16); cast[`hw_${w}`] = { person: w, x, y: y + (i % 2) * 5, dir: 1, look: 'down' }; }); f.light(230, 232, 60, 0.6, 1); f.light(112, 130, 60, 0.4, 1); }
    if (n >= 225 && n <= 230) {
      const by = 250, up = n === 225 || n === 228 || n === 230;
      cast.hdavid = K.two({ person: 'david', x: 236, y: by, dir: 1, pose: n === 230 && v > 1.4 ? 'kneel' : n === 229 ? 'stand' : 'sit', look: up ? 'up' : n === 227 || n === 229 ? 'down' : 'ahead', turban: [0xf4d070, 0xc89038], hand: n === 229 ? null : [7, -9 + Math.round(Math.sin(t * 5) * 1.5)], fade: 1.4 });
      if (n === 229) { delete cast.hdavid; cast.hmourn = { person: 'solomon' in D.PEOPLE ? 'solomon' : 'samuel', x: 318, y: 244, dir: 1, look: 'down' }; f.light(330, 226, 54, 0.8, 1); }
      const harp = n !== 229 && !(n === 230 && v > 1.4);
      A.harp = harp;
      f.light(n === 225 ? 262 : 240, 214, 80 + (n === 228 ? 60 : 0), n === 227 ? 0.6 : 1, 1);
    }
    if (n >= 231) { ELEVEN.forEach((w, i) => { const x = 216 + (i % 6) * 17 + (i > 5 ? 8 : 0) - (n === 231 ? 0 : 0); if (n === 232) cast[`hx_${w}`] = { person: w, x: K.go(v, x - 90, x), y: 238 + (i > 5 ? 12 : 0), dir: 1, hand: v > 4 + i * 0.1 ? [7, -16] : null }; }); }
    K.cast(f, s, A, cast);
    if (n >= 225 && n <= 230 && A.harp) { const hx = 254, hy = 222; const Q = f.at(1).as('harp'); for (let j = 0; j < 24; j++) { Q.rect(hx - 6 + Math.round(Math.sin(j / 24 * 3.1) * -3), hy - 12 + j, 3, 1, 0xd89c54); Q.rect(hx + 10 - Math.round(j * 0.34), hy - 12 + j, 2, 1, 0xb07840); } Q.rect(hx - 5, hy - 14, 17, 3, 0xf0c078); for (let i = 0; i < 4; i++) Q.line(hx - 2 + i * 3, hy - 11, hx - 2 + i * 2, hy + 9, Math.sin(t * 9 + i * 2) > 0.5 ? 0xffffff : 0xe8dcb8, 1); }
  }

  // ---- the pool
  const EDGE = [178, 196, 214];
  function paintPool(k) {
    const L = k.layer(560, 270), C = [0xffffff, 0xf4ecdc, 0xd4ccc8, 0xa8a8b8, 0x7c84a4, 0x586490], W = [0xc8f4ec, 0x70d0d4, 0x349cb8, 0x20709c, 0x184c80];
    // a long colonnade behind it, open to the sky
    for (let y = 92; y < 104; y++) for (let x = 0; x < 560; x++) L.put(x, y, pick(C, y < 95 ? 0 : y < 98 ? 1.4 : 0.8 + (x % 40 < 1 ? 1 : 0), x, y));
    for (let y = 104; y < 170; y++) for (let x = 0; x < 560; x++) L.put(x, y, pick([0xa8b4c8, 0x7c8cb0, 0x586c98, 0x40527c], 0.8 + (y - 104) / 40 + (y % 11 === 0 ? 0.6 : 0) + (h2(Math.floor((x + (Math.floor(y / 11) % 2) * 11) / 22), Math.floor(y / 11)) - 0.5) * 0.7, x, y));
    for (let i = 0; i < 12; i++) K.column(L, { x: 20 + i * 48, w: 13, top: 104, foot: 170, cols: C, light: -1 });
    // three broad steps down to the water, all round
    for (let y = 168; y < 270; y++) for (let x = 0; x < 560; x++) {
      const p = (y - 168) / 102, u = Math.abs(x - 280) / (0.8 + p * 0.5), e = Math.max(u / 222, 1 - (y - 168) / 30 * 1);
      const wob = 0, step = y < 173 ? 0 : y < 178 ? 1 : y < 184 ? 2 : 3;
      const side = u > 226 ? 0 : u > 214 ? 1 : u > 202 ? 2 : 3, lvl = Math.min(step, side);
      if (lvl === 3) L.put(x, y, pick(W, 0.6 + p * 2.6 + (vnoise(x / 26, y / 3, 851) - 0.5) * 1.8 - (y < 188 ? 0.8 : 0), x, y));
      else L.put(x, y, pick(C, 0.3 + lvl * 0.4 + ((y === 173 || y === 178 || y === 183) ? 1.6 : 0) + (x % 46 < 1 ? 0.8 : 0) + (h2(Math.floor(x / 46), lvl) - 0.5) * 0.5, x, y));
    }
    return { L, tree: D.paintPlant(k, 'cypress', 852, 1.5), hills: (() => { const h = k.layer(560, 80); D.paintRange(h, { ridge: D.ridge(853, 40, 18, 110, 0.4), cols: [0xc4d4c8, 0x9cb8b0, 0x7c9ca0, 0x648890], grain: 28, seed: 853 }); return h; })() };
  }
  function pool(f, s, A, t, v, n) {
    const O = A.pool, P = f.at(1), join = n === 247;
    f.camera(s.track('poolCam', n === 241 ? clamp(v / 9, 0, 1) * 24 : 12, 1));
    D.shine(f, 120, 44, { r: 11, halo: 160 });
    f.layer(O.hills, 0.2, { x: -40, y: 44 });
    for (const x of [90, 126, 400, 440]) D.place(f, O.tree, x, 120);
    f.layer(O.L, 1, { x: -40 });
    f.water(0, 184, 520, 270, 184, 1);
    for (let i = 0; i < 60; i++) { const x = 50 + h2(i, 854) * 400, y = 188 + h2(i, 855) * 76; if (Math.sin(t * 1.6 + i * 2.1) > 0.35) { P.glow(x, y, [0.94, 1, 1], 1.1); P.glow(x + 1, y, [0.94, 1, 1], 1.1); P.glow(x + 2, y, [0.8, 0.96, 1], 1); } }
    // the people coming along the colonnade to the steps
    const cloth = (i) => (i % 3 ? {} : { cloth: [0xfcf4e4, 0xe0d4c8, 0xacA4b0] });
    D.drawCrowd(f, s, A.mem, 'coming', 44, (i) => { const x = [40, 118, 176, 262, 306, 372, 452][i % 7] + (h2(i, 856) - 0.5) * 46; return { x: Math.round(x), y: 172 + (i % 3) * 3, dir: x < 256 ? 1 : -1, ...cloth(i), look: i % 4 ? 'ahead' : 'down' }; });
    // the twelve in the water, each with someone going under and coming up
    const face = (x) => 0, rows = [204, 222, 244];
    const spots = [[110, 0], [190, 0], [276, 0], [360, 0], [136, 1], [230, 1], [330, 1], [420, 1], [84, 2], [180, 2], [286, 2], [396, 2]];
    [0, 1, 2].forEach((r) => {
      const W = K.wade(f, () => rows[r] - 11), cast = {};
      spots.forEach(([x, q], i) => {
        if (q !== r) return;
        const beat = D.mod(t * 0.32 + i * 0.29, 1), under = beat > 0.45 && beat < 0.7 ? Math.sin((beat - 0.45) / 0.25 * Math.PI) : 0;
        cast[`p_${ELEVEN[i]}`] = { person: ELEVEN[i], x, y: rows[r], dir: 1, hand: beat > 0.36 && beat < 0.74 ? [8, -14 + Math.round(under * 6)] : [7, -19] };
        cast[`q_${i}`] = { person: D.FOLK[(i * 5 + 3) % D.FOLK.length], cloth: [0xfcf4e4, 0xe0d4c8, 0xaca4b0], x: x + 12, y: Math.round(rows[r] + under * 13), dir: -1, look: under ? 'down' : beat > 0.7 ? 'up' : 'ahead', hand: [4, -14] };
      });
      K.cast(W, s, A, cast, { set: `pool${r}` });
      spots.forEach(([x, q]) => { if (q !== r) return; for (let g = 0; g < 2; g++) { const R = 12 + D.mod(t * 6 + g * 10 + x, 22); for (let a = 0; a < 6.28; a += 1.5 / R) if (bayer(Math.round(a * 40), g) > R / 40) P.put(x + 6 + Math.cos(a) * R, rows[r] - 10 + Math.sin(a) * R * 0.2, 0xe4fcf4); } });
    });
    f.light(240, 200, 170, join ? 0.6 : 0.25, 1);
    A.join = join;
  }

  // ---- the stairway street, going up to the temple
  function paintStreet(k) {
    const L = k.layer(480, 270), top = k.layer(200, 130), C = [0xffd8a4, 0xe0a484, 0xb07878, 0x805a70, 0x584464, 0x3a3054, 0x252040], half = (y) => 34 + Math.max(0, y - 152) * 1.36;
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const d = Math.abs(x - 240), side = x < 240 ? 0 : 1;
      if (y > 152 && d < half(y)) { const q = Math.pow((y - 152) / 118, 0.7) * 9, r = Math.floor(q), rise = q - r > 0.62; L.put(x, y, pick(C, (rise ? 3 : 1) + d / half(y) * 0.8 + (h2(Math.floor((x + r * 31) / (20 + r * 4)), r) - 0.5) * 0.8 + ((x + r * 31) % (20 + r * 4) < 1 ? 0.7 : 0), x, y)); continue; }
      // houses stepping down toward us: each a slab with a lit edge
      const b = [40, 72, 116, 176].findIndex((w) => d < w), i = b < 0 ? 4 : b, inner = [34, 40, 72, 116, 176][i], roof = [96, 78, 50, 26, -10][i] + (side ? 8 : 0) - (i % 2 ? 0 : 6);
      if (d < 36 || y < roof) continue;
      const w = [6, 32, 44, 60, 64][i], c = Math.floor((y - roof) / (6 + i * 3)), bx = (d - inner + (c % 2) * 9);
      let tone = 2.2 + (d - inner) / w * 1.6 + (h2(Math.floor(bx / (12 + i * 5)), c + i * 9 + side * 40) - 0.5) * 0.9 + ((y - roof) % (6 + i * 3) === 0 || bx % (12 + i * 5) < 1 ? 0.7 : 0) - (y < roof + 3 ? 2 : 0) - (d - inner < 2 ? 1.6 : 0) + (y < 60 ? (60 - y) / 40 : 0);
      L.put(x, y, pick(C, tone, x, y));
    }
    K.jerusalem(top, 100, 96, 0.8, [0xfff0c8, 0xf0c498, 0xc4908c, 0x8c6c88], { lit: 0.3, gold: [0xfffff0, 0xffecc0, 0xe4b890, 0xac8078] });
    for (let y = 94; y < 130; y++) for (let x = 0; x < 200; x++) top.put(x, y, 0x805a70);
    return { L, top };
  }
  const DOORS = [[94, 202, 11, 34, 0], [386, 202, 11, 34, 1], [150, 180, 7, 24, 2], [330, 180, 7, 24, 3], [22, 238, 19, 52, 4], [458, 238, 19, 52, 5]];
  const WINS = [[62, 92, 5, 9], [418, 96, 5, 9], [110, 96, 4, 8], [372, 104, 4, 8], [158, 112, 3, 6], [324, 120, 3, 6], [18, 60, 6, 12], [462, 66, 6, 12]];
  function street(f, s, A, t, v, n) {
    const S = A.street, P = f.at(1), cast = {};
    f.camera(0);
    if (n <= 245) D.drawStars(f, t, A.stars, 0.5); else D.shine(f, 214, 96, { r: 12, halo: 150 });
    f.layer(S.top, 0.2, { x: 140, y: 58 });
    f.layer(S.L, 1);
    DOORS.forEach(([x, y, w, h, i]) => { for (let q = 0; q < h; q++) for (let d = -w; d <= w; d++) if (q < h - w || Math.hypot(d, q - h + w) < w) P.glow(x + d, y - q, [1, 0.8 - q / h * 0.2, 0.44 - q / h * 0.14], 1); f.light(x + (x < 240 ? w : -w), y - 8, 40 + w * 3, 0.95 + Math.sin(t * 5 + i) * 0.04, 1); });
    WINS.forEach(([x, y, w, h], i) => { const on = clamp(s.track('wins', n <= 243 ? 3 : 8, 3) - i, 0, 1); for (let q = 0; q < h; q++) for (let d = -w; d <= w; d++) if (on > 0) P.glow(x + d, y - q, d === 0 || q === Math.floor(h / 2) ? [0.6, 0.36, 0.26] : [1, 0.78, 0.4], on); });
    const loaf = (Q, x, y, d) => { Q.ellipse(x + d * 2, y, 4, 2, 0xe8b070); Q.rect(x + d * 2 - 2, y - 1, 4, 1, 0xfce0a8); };
    const cloth = (Q, x, y, d) => { Q.rect(x - 3 + d * 2, y - 3, 8, 6, 0xc84c5c); Q.rect(x - 3 + d * 2, y - 3, 8, 2, 0xf08c84); };
    const one = (key, person, x, y, o) => { cast[key] = { person, x, y, dir: 1, ...o }; };
    if (n === 242) { one('tpeter', 'peter', 240, 214, { hand: v > 1 ? [7, -17] : null }); [[-34, 6], [-22, 18], [-48, 20], [30, 8], [18, 22], [44, 20], [-6, 30], [58, 32], [-62, 34]].forEach(([dx, dy], i) => one(`tl${i}`, D.FOLK[(i * 3) % D.FOLK.length], 240 + dx, 214 + dy, { dir: dx < 0 ? 1 : -1, pose: 'sit', look: i % 3 ? 'up' : 'ahead', held: i === 1 && v > 2 ? loaf : undefined })); f.light(240, 206, 90, 0.9, 1); }
    if (n === 243) { one('wpeter', 'peter', 226, 226, { hand: v > 1 ? [8, -15] : null }); one('tlame', 'lamech2', 246, 228, { dir: -1, pose: v > 2 ? 'stand' : 'sit', look: 'up', hand: v > 2.6 ? [6, -20] : null }); [[-40, 8], [-52, 14], [46, 6], [58, 14], [72, 22], [-70, 22]].forEach(([dx, dy], i) => one(`wl${i}`, D.FOLK[(i * 3) % D.FOLK.length], 240 + dx, 218 + dy, { dir: dx < 0 ? 1 : -1, pose: v > 3 && i % 2 ? 'kneel' : 'stand', hand: v > 2.4 ? [4, -15] : null })); f.light(238, 212, 80, 1, 1); }
    if (n === 244 || n === 245) {
      // a cloth spread on the steps, and everything laid on it
      P.poly([[204, 236], [276, 236], [286, 250], [194, 250]], 0xf0e0d0); P.rect(194, 250, 92, 2, 0xa88c94);
      [[208, 0xc87850], [220, 0xe8b454], [234, 0x5c84ac], [248, 0xb84c58], [262, 0xe8b070]].forEach(([x, c], i) => { if (n === 245 && v > 1.4 + i) return; P.ellipse(x, 242 + (i % 2) * 3, 5, 3, c); P.rect(x - 2, 240 + (i % 2) * 3, 4, 1, 0xfff0d0); });
      [[-54, 4, 'jared'], [-70, 14, 'rachel'], [52, 2, 'cainan'], [68, 14, 'jacob'], [-30, -12, 'andrew'], [30, -12, 'philip'], [84, 28, 'ruth'], [-90, 26, 'naomi']].forEach(([dx, dy, who], i) => { const give = n === 245 && v > 1.4 + i * 0.4, x = 240 + dx; one(`g${i}`, who, n === 245 && i > 5 ? (v < 3 ? x : 240 + (dx < 0 ? -138 : 138)) : x, 238 + dy * 0.7, { dir: dx < 0 ? 1 : -1, hand: n === 244 ? (v > 1 + i * 0.3 ? [8, -9] : null) : null, held: give && i > 3 ? (i % 2 ? loaf : cloth) : n === 244 && v < 1 + i * 0.3 ? cloth : undefined }); });
      f.light(240, 236, 90, 0.9, 1);
    }
    if (n === 246) {
      [['peter', 214, 184], ['john', 226, 188], ['ruth', 246, 186], ['jared', 260, 190]].forEach(([w, x, y], i) => one(`up${i}`, w, x, Math.round(s.track(`upY${i}`, v < 0.3 ? y + 40 : y, 5)), { dir: i % 2 ? -1 : 1, look: 'up' }));
      [[112, 212, 1], [130, 220, -1], [366, 214, -1], [350, 222, 1], [54, 246, 1], [74, 250, -1], [424, 246, -1], [404, 252, 1]].forEach(([x, y, d], i) => one(`bb${i}`, D.FOLK[(i * 7 + 2) % D.FOLK.length], x, y, { dir: d, smile: true, held: i % 2 ? undefined : loaf, hand: i % 2 ? [6, -15 - Math.round(Math.sin(t * 2 + i) * 2)] : null }));
    }
    K.cast(f, s, A, cast);
  }

  K.scene({
    id: 'acts-pentecost',
    verses: {
      '2:1': 'A long vaulted hall before sunrise. They are all sitting there together, waiting.',
      '2:2': 'A roar comes out of the sky. Wind bursts through the far arch, and the curtains stream like flags.',
      '2:3': 'Fire comes in with it, and divides, and a small flame settles over every head.',
      '2:4': 'They stand up speaking, each of them in a language he never learned.',
      '2:5': 'Outside it is morning. Travellers of every nation are in the street.',
      '2:6': 'The noise brings them running, until the foot of the stair is packed with people looking up.',
      '2:7': 'They turn to one another. Aren’t all these men from Galilee?',
      '2:8': 'Hands go up here and there. That is my own language, the one I was born to.',
      '2:9': 'Light falls on those from the east and north: Parthia, Media, Elam, Mesopotamia.',
      '2:10': 'Then on those from Egypt, Libya and Rome.',
      '2:11': 'Then on Cretans and Arabs. Every one of them hears of the great things God has done.',
      '2:12': 'They look at each other, troubled. What does it mean?',
      '2:13': 'On the right some of them laugh: they’re drunk.',
      '2:14': 'Peter steps to the edge of the landing with the eleven behind him, and lifts his hand and his voice.',
      '2:15': 'He points at the sun, still low over the roofs. It is only nine in the morning.',
      '2:16': 'He lays his hand on his heart. This is what Joel the prophet saw.',
      '2:17': 'On a dark hill light pours down on a son and a daughter, a young man, and an old man dreaming.',
      '2:18': 'It pours on servants and on serving women, one after another.',
      '2:19': 'The horizon burns, and pillars of smoke lean over the world.',
      '2:20': 'The sun goes black and the moon turns to blood.',
      '2:21': 'One man kneels on the ridge and calls on the Lord, and the day breaks.',
      '2:22': 'Jesus of Nazareth walks through a spring field, and a man who sat in the dust stands up.',
      '2:23': 'Under a dead sky three crosses stand on the hill. His mother and his friends go away.',
      '2:24': 'In the night the stone rolls aside, and light pours out of the grave.',
      '2:25': 'Long before, David sits under the stars with his harp and looks up at someone beside him.',
      '2:26': 'He plays, and his face is glad.',
      '2:27': 'He bows over the strings before the shut grave. You will not leave me there.',
      '2:28': 'The light grows round him. You have shown me the path of life.',
      '2:29': 'David is gone. One mourner stands at a tomb that is still closed.',
      '2:30': 'The king kneels: God has promised him that a son of his will sit on the throne.',
      '2:31': 'Dawn, and the grave stands wide open with nobody in it.',
      '2:32': 'The twelve come and stand before it. We have all seen him.',
      '2:33': 'On the landing Peter lifts his hand to the sky, and light pours down over all of them.',
      '2:34': 'One after another they kneel, looking up into it. Sit here at my right hand.',
      '2:35': 'Peter points to the stones under his feet, a footstool.',
      '2:36': 'He holds out his hand to the whole crowd: this Jesus, whom you crucified, is Lord.',
      '2:37': 'It goes to their hearts. They bow their heads. Brothers, what shall we do?',
      '2:38': 'Turn back, Peter says, and be baptized; and here and there people kneel.',
      '2:39': 'A family on a hill at daybreak, and lights as far as anyone can see. The promise is for them all.',
      '2:40': 'He goes on speaking, on and on, pleading with them.',
      '2:41': 'A wide bright pool. The twelve stand in the water, and three thousand people come down to them.',
      '2:42': 'Evening on a street of stairs under the temple. They sit round the apostles and break bread.',
      '2:43': 'A man who was sitting in the road gets up, and everyone who sees it is awed.',
      '2:44': 'They spread a cloth on the steps, and each lays down what he has.',
      '2:45': 'They carry it off again to whoever is in need.',
      '2:46': 'They climb to the temple together, and at every lit door they share bread and are glad.',
      '2:47': 'Every day more come down to the water, singing.',
    },
    skies: SKIES, sky, place,
    places: { hall: { horizon: 190, draw: hall }, stair: { horizon: 170, draw: stair }, omen: { horizon: 200, draw: omen }, hill: { horizon: 170, draw: hill }, pool: { horizon: 110, draw: pool }, street: { horizon: 130, draw: street } },
    setup: (k) => ({ hall: paintHall(k), stair: paintStair(k), omen: paintOmen(k), hill: paintHill(k), pool: paintPool(k), street: paintStreet(k) }),
    post(f, s, A, t, v, n, where) {
      if (where === 'hall') {
        if (A.blow > 0.02) for (let i = 0; i < 90; i++) { const u = D.mod(h2(i, 861) + t * (0.7 + h2(i, 862) * 0.7), 1), a = h2(i, 863) * 6.28, r = u * u * 300, x = 240 + Math.cos(a) * r, y = 160 + Math.sin(a) * r * 0.6; if (h2(i, 864) < A.blow) for (let j = 0; j < 4 + u * 16; j++) f.add(x + Math.cos(a) * j, y + Math.sin(a) * j * 0.6, 0.34 * u, 0.3 * u, 0.24 * u); }
        D.shaft(f, t, 240, 236, 0.5 + A.blow * 0.5, { spread: 60, lean: 0, color: 0xffe0a8 });
      }
      if (where === 'stair' && A.pour > 0.02) D.shaft(f, t, 200, 190, A.pour, { spread: 110, lean: 40, color: 0xfff0b8 });
      if (where === 'omen') for (const [x, k] of A.falls) if (k > 0) D.shaft(f, t, x, 218, k * 0.9, { spread: 13, lean: 0, color: 0xfff0c0 });
      if (where === 'hill') { if (A.glory > 0.05) D.shaft(f, t, 330, 250, A.glory * 0.5, { spread: 40, lean: -30, color: 0xffecb8 }); if (n >= 225 && n <= 230) D.shaft(f, t, n === 225 ? 272 : 240, 250, n === 228 ? 0.9 : 0.45, { spread: 26, lean: 40, color: 0xe0e8ff }); if (n === 223) D.haze(f, t, 190, 240, 0x6c6874, 0.3, 6); }
      if (where === 'pool') D.shaft(f, t, 240, 240, 0.4, { spread: 90, lean: 80, color: 0xfffce4 });
    },
  });
})(globalThis.Diorama);
