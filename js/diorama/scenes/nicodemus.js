// John 3. A rooftop by night: two men, one small lamp, and cypresses like black flames bending in the wind. The serpent lifted up on
// its pole in a red desert. The whole round world lying dark under the stars, and one light let down into it. Black steps under a
// blazing door. The falls at Aenon, where there was much water. Its own: the curve of the earth, kindling from one point.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, mixc } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const placeOf = (n) => (n <= 13 ? 'roof' : n <= 15 ? 'pole' : n <= 17 ? 'world' : n <= 21 ? 'steps' : 'falls');

  D.PEOPLE.nicodemus = { ...D.PEOPLE.haran, cloth: [0x84a894, 0x4c7870, 0x2c4c50] };
  D.PEOPLE.nicMother = { ...D.PEOPLE.rebekah, cloth: [0xf4c890, 0xd08c60, 0x8c5448] };

  const SKIES = {
    night: { cols: [0x081420, 0x0e2834, 0x1c4450, 0x3c6c70, 0x7c9c8c], amb: [0.5, 0.62, 0.74] },
    clear: { cols: [0x060e20, 0x0c2038, 0x1c3c58, 0x3c6478, 0x7ca098], amb: [0.52, 0.62, 0.8] },
    red: { cols: [0x3c1828, 0x7c2c34, 0xc05038, 0xf08c48, 0xffc870], amb: [0.84, 0.62, 0.58] },
    space: { cols: [0x02040c, 0x040814, 0x060c1e, 0x0a142c, 0x101c3c], amb: [0.2, 0.25, 0.42] },
    under: { cols: [0x04060c, 0x06080e, 0x080a12, 0x0a0c16, 0x0c0e1a], amb: [0.42, 0.4, 0.5] },
    day: { cols: [0x4898b0, 0x84c4c8, 0xbce0d4, 0xe4f0dc, 0xf8f8e4], amb: [0.96, 1, 0.98] },
    eve: { cols: [0x4c5488, 0x8c749c, 0xd09c9c, 0xf4c494, 0xffe0a8], amb: [0.84, 0.78, 0.84] },
    late: { cols: [0x0c1838, 0x1c3058, 0x34507c, 0x647c98, 0x9ca8a8], amb: [0.5, 0.56, 0.76] },
    dawn: { cols: [0x3c6494, 0x8c9cb4, 0xecc4a4, 0xffdc94, 0xfff0b0], amb: [0.98, 0.9, 0.8] },
  };
  const skyOf = (n) => (n <= 11 ? 'night' : n <= 13 ? 'clear' : n <= 15 ? 'red' : n <= 17 ? 'space' : n <= 21 ? 'under' : n <= 26 ? 'day' : n <= 28 ? 'eve' : n === 29 ? 'late' : 'dawn');

  // ---------------------------------------------------------------- the roof
  const ROOF = 198;
  function paintRoof(k) {
    const town = k.layer(560, 100), floor = k.layer(560, 100), house = k.layer(150, 200), over = k.layer(120, 190);
    const TC = [0x7ca4a0, 0x54807f, 0x38605f, 0x264650, 0x183440];
    D.paintTown(town, { rise: (x) => 18 + 44 * Math.exp(-(((x - 210) / 130) ** 2)), rows: 4, seed: 301, cols: TC.slice(0, 4), haze: 0.3, hazeCol: 0x3c6c70, lit: 0.12, x0: 0, x1: 560 });
    const ST = [0xe8dcb8, 0xb0b8a4, 0x788c88, 0x506870, 0x344c5a, 0x223644];
    for (let y = 0; y < 100; y++) for (let x = 0; x < 560; x++) {
      if (y < 26) { const c = Math.floor(y / 9), xx = x + (c % 2) * 14; floor.put(x, y, y < 3 ? pick(ST, 0.8 + (x % 28 < 1 ? 1 : 0), x, y) : pick(ST, 2.4 + (h2(Math.floor(xx / 28), c + 302) - 0.5) + (y % 9 === 0 || xx % 28 < 1 ? 0.7 : 0) + y / 40, x, y)); }
      else { const p = (y - 26) / 74, plank = vnoise(x / 30, y / 7, 303); floor.put(x, y, pick(ST, 2 + p * 1.4 + (plank - 0.5) * 1.5, x, y)); }
    }
    const masonry = (L, x0, x1, y0, y1, seed, lit) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = Math.floor((y - y0) / 11), xx = x + h2(c, seed) * 30; L.put(x, y, y - y0 < 4 ? pick(ST, 1.2, x, y) : pick(ST, 3 + (h2(Math.floor(xx / 24), c + seed) - 0.5) * 1.2 + ((y - y0) % 11 === 0 || xx % 24 < 1 ? 0.7 : 0) + Math.abs((lit ? x1 - x : x - x0)) / 130, x, y)); } };
    masonry(house, 0, 118, 26, 188, 305, true);
    for (let y = 92; y < 188; y++) for (let x = 58; x < 92; x++) if (y > 108 || Math.hypot((x - 75) / 17, (y - 109) / 17) < 1) house.put(x, y, pick([0x223644, 0x162430, 0x0e1822], 0.4 + (y - 92) / 60, x, y));
    masonry(over, 0, 120, 0, 190, 306, false);
    for (let y = 18; y < 58; y++) for (let x = 24; x < 60; x++) { const a = y < 34 ? Math.hypot((x - 42) / 18, (y - 35) / 17) : 0; if (a < 1) over.mask[y * over.w + x] = 0; else over.put(x, y, 0xb0b8a4); }
    for (let x = 18; x < 66; x++) for (let y = 58; y < 63; y++) over.put(x, y, ST[y < 60 ? 0 : 2]);
    return { town, floor, house, over };
  }
  // a cypress as a dark flame: every row leans further than the one below it
  function cypress(P, x, foot, tall, half, bend, seed, cols) {
    for (let j = 0; j < tall; j++) {
      const u = j / tall, w = half * Math.sin(Math.min(1, (1 - u) * 1.12 + 0.02) ** 0.72 * Math.PI * 0.62) * (0.86 + 0.14 * Math.sin(j / 7 + seed)), cx = x + bend * u * u * 74 + Math.sin(u * 5 + seed) * bend * 3;
      for (let d = -w; d <= w; d++) { const lick = Math.sin((d * 0.9 + j * 0.55 + seed) * 0.7) + Math.sin(j * 0.23 - d * 0.5) * 0.7; if (Math.abs(d) > w - 2 && lick < -0.2) continue; P.put(cx + d, foot - j, cols[clamp(Math.floor(2.2 + d / w * 1.1 - lick * 0.6), 0, cols.length - 1)]); }
    }
  }
  const CY = [0x5c8c80, 0x34645f, 0x1e464a, 0x123038, 0x0a1f28];
  function roof(f, s, A, t, v, n) {
    const R = A.roof, P = f.at(1), two = { scale: 2 }, cast = {};
    f.camera(0);
    const wind = s.track('wind', n === 8 ? 1 : n === 7 ? 0.45 : 0.22, n === 8 ? 1.6 : 3), gust = wind * (0.8 + 0.2 * Math.sin(t * 1.7) + 0.12 * Math.sin(t * 4.3));
    A.gust = gust;
    D.drawStars(f, t, A.stars, n >= 12 ? 1 : 0.4);
    D.moon(f, 306, 66, 0.62, 10);
    if (n < 12) D.drift(f, t, A.wisps, 0.1, 9, { y: 28 });
    f.layer(R.town, 0.4, { x: -40, y: 106 });
    cypress(P, 196, 214, 128, 11, gust * 0.9, 1, CY.slice(1)); cypress(P, 338, 214, 116, 10, gust * 0.9, 4, CY.slice(1));
    cypress(P, 156, 220, 176, 15, gust, 2, CY); cypress(P, 370, 220, 158, 14, gust, 6, CY);
    // the window over the way, with its lamp
    const birth = s.track('birth', n === 3 || n === 4 || n === 6 ? 1 : 0, 1.6), WX = 414;
    if (birth > 0.02) { for (let y = 92; y < 136; y++) for (let x = 402; x < 444; x++) P.glow(x, y, [1 * birth, (0.76 - (y - 92) / 200) * birth, 0.42 * birth], 0.95); D.person(f.at(1, { reveal: birth }), WX + (n === 4 ? 4 : 0), 146, { who: 'nicMother', hold: 'baby', dir: Math.sin(t * 0.8) > 0 ? 1 : -1, look: 'down' }); }
    else P.rect(400, 92, 46, 46, 0x16283a);
    f.layer(R.over, 1, { x: 378, y: 76 }); f.light(424, 118, 60, birth * 0.7, 1);
    f.layer(R.floor, 1, { x: -40, y: 178 });
    f.layer(R.house, 1, { x: -46, y: 36 });
    // a cloth on a line, from the house to the far wall
    for (let i = 0; i < 46; i++) { const u = i / 45, x = 72 + i - gust * 0, sag = 122 + Math.sin(u * 3.14) * 3; for (let j = 0; j < 40; j++) { const q = j / 40, fl = Math.sin(u * 7 - t * (2 + wind * 6) + q * 2) * gust * 7 * q; P.put(x + q * q * gust * 26, sag + j * (1 - gust * 0.24) + fl, pick(j % 13 < 3 && j > 3 ? [0xd8846c, 0xa8544c, 0x703c48, 0x482c3c] : [0xfcecd0, 0xd0c0b0, 0x94949c, 0x5c6880], 1 + Math.sin(u * 9 - t * (2 + wind * 6) + q) * 0.9 + q * 0.7, i, j)); } }
    P.line(72, 122, 160, 118, 0x223644, 1);
    // the lamp between them, on a stone
    const LX = 246, LY = 226, lean = gust * 7;
    P.rect(LX - 15, LY, 30, 15, 0x506870); P.rect(LX - 15, LY, 30, 2, 0xe8dcb8); P.rect(LX + 8, LY + 2, 7, 13, 0x344c5a); P.shadow(LX, LY + 15, 14, 8);
    P.rect(LX - 6, LY - 4, 13, 4, 0xc87c50); P.rect(LX - 5, LY - 5, 9, 1, 0xf0b07c); P.rect(LX + 7, LY - 5, 3, 2, 0x8c5040);
    for (let j = 0; j < 11 - wind * 3; j++) { const w = 2.4 * (1 - j / 12) * (0.8 + 0.2 * Math.sin(t * 11 + j)); for (let d = -w; d <= w; d++) P.glow(LX + 8 + d + lean * (j / 10) ** 1.2 + Math.sin(t * 9 + j) * 0.4, LY - 6 - j, j < 4 ? [1, 0.96, 0.74] : [1, 0.7, 0.3], 1.2); }
    const flick = 0.94 + 0.05 * Math.sin(t * 8) * Math.sin(t * 2.7) - wind * 0.22 * Math.abs(Math.sin(t * 5));
    f.light(LX + 8, LY - 12, 150, 1.05 * flick, 1); f.light(LX, LY - 6, 60, 0.6 * flick, 1);
    // a basin of rain water
    const BX = 366, BY = 240; P.shadow(BX, BY + 6, 26, 8);
    for (let y = -4; y < 13; y++) for (let x = -30; x <= 30; x++) { const e = Math.hypot(x / 30, y < 0 ? y / 4 : 0), w = 30 - Math.max(0, y) * 0.7; if (Math.abs(x) > w || e > 1) continue; P.put(BX + x, BY + y, y < 0 ? 0xb0b8a4 : pick([0xb0b8a4, 0x788c88, 0x506870, 0x344c5a], 0.4 + (x + 30) / 22 + y / 12, x + 40, y + 8)); }
    const stir = s.track('stir', n === 5 ? 1 : 0.15 + (n === 8 ? 0.6 : 0), 1.2);
    for (let y = -3; y < 1; y++) for (let x = -25; x <= 25; x++) if (Math.hypot(x / 25, y / 3.4) < 1) { const ring = Math.sin(Math.hypot(x, y * 6) * 0.9 - t * 5); P.glow(BX + x, BY + y, ring > 1 - stir * 0.9 ? [0.8, 0.95, 0.9] : [0.16, 0.34, 0.4], 0.95); }
    if (n === 5) f.light(BX, BY - 8, 60, clamp(v - 0.6, 0, 1) * 0.8, 1);
    const come = n === 1;
    cast.rjesus = { ...two, person: 'jesus', x: 208, y: 244, dir: 1, pose: 'sit', look: n === 12 || n === 13 ? 'up' : n === 1 ? 'down' : 'ahead', hand: n === 3 && v > 1 ? [8, -15] : n === 5 && v > 0.8 ? [9, -13] : n === 6 ? (v > 2.4 ? [8, -20] : [6, -10]) : n === 8 ? [8, -19] : n === 10 ? [8, -14] : n === 11 ? [5, -13] : n === 12 && v > 1 ? [6, -23] : null };
    cast.nicodemus = { ...two, x: come ? (v < 0.3 ? 40 : 128) : 292, y: 246, dir: come ? 1 : -1, turban: [0xfcf4e0, 0xb8c0b4], pose: come || (n === 2 && v < 2.2) || n === 9 ? 'stand' : 'sit', look: n === 4 ? 'down' : n === 7 || n === 8 || n === 12 || n === 13 ? 'up' : n === 10 ? 'down' : 'ahead', hand: n === 2 && v > 0.6 ? [6, -15] : n === 4 ? [7, -11] : n === 9 && v > 0.8 ? [8, -14] : null, old: false };
    D.drawCast(f, s, A.mem, cast, { rjesus: 208, nicodemus: 40 }, { fade: 0.6, walk: () => ({ pace: 38, max: 3.6 }) });
    if (come) f.light(110, 214, 50, 0.4, 1);
    if (n === 13) f.light(208, 200, 80, clamp(v / 2, 0, 1) * 0.9, 1);
    A.down = n === 13 ? clamp(v / 2.2, 0, 1) : 0;
  }

  // ---------------------------------------------------------------- the serpent in the wilderness
  const SAND = (x) => 204 - 10 * Math.exp(-(((x - 236) / 90) ** 2)) + Math.sin(x / 33) * 2.5;
  function paintPole(k) {
    const far = k.layer(600, 130), mesa = k.layer(600, 170), land = k.layer(560, 100), RK = [0xfcc488, 0xe08858, 0xac5448, 0x783848, 0x4c283c];
    D.paintRange(far, { ridge: (x) => 70 - (vnoise(x / 60, 1, 311) > 0.52 ? 30 : 0) - vnoise(x / 24, 2, 312) * 14, cols: [0xf0a468, 0xd07c5c, 0xac5c58, 0x8c4854], strata: 7, grain: 16, seed: 311, foot: 0xf8b878 });
    // two great walls of rock, one on each side
    for (let x = 0; x < 600; x++) {
      const sx = x - 60, left = sx < 240, d = left ? 146 - sx : sx - 344;
      if (d < -30) continue;
      const step = Math.floor((d + vnoise(x / 9, 3, 313) * 16) / 26), top = clamp(146 - (step + 1) * 32 + vnoise(x / 7, 1, 314) * 7, 8, 150);
      for (let y = Math.round(top); y < 170; y++) { const flute = Math.sin(x / 5.5 + Math.sin(y / 30) * 1.4 + step) * 0.7 + (vnoise(x / 4, y / 26, 315) - 0.5) * 1.6; mesa.put(x, y, pick(RK, 1.7 + flute + (left ? 0.5 : -0.2) + (y % 17 < 2 ? 0.7 : 0) + (y - top < 3 ? -1.6 : 0) + (y - 60) / 160, x, y)); }
    }
    D.paintLand(land, { top: 170, line: (x) => SAND(x - 40), bottom: 272, seed: 316, swell: 1.3, cols: [0xf8c078, 0xdc8c58, 0xb06450, 0x804850, 0x543448], marks: [['stone', 5, [0xffdc98, 0xb87058, 0x643c48]], ['grass', 1.4, [0xe8b870, 0xa07850, 0x5c4048]], ['ripple', 4, [0xfcd08c, 0xc07850]]] });
    return { far, mesa, land };
  }
  function pole(f, s, A, t, v, n) {
    const G = A.pole, P = f.at(1), X = 236, F = Math.round(SAND(236)) + 12;
    f.camera(0);
    D.shine(f, X + 4, 150, { r: 19, halo: 210, cols: [0xfff0b8, 0xffb05c] });
    f.layer(G.far, 0.2, { x: -60, y: 74 }); f.layer(G.mesa, 0.6, { x: -60, y: 42 });
    for (let i = 0; i < 9; i++) { const x = 170 + i * 15 + (i % 3) * 4, y = 204 + (i % 2) * 2; if (Math.abs(x - X) < 12) continue; for (let j = 0; j < 9; j++) P.rect(x - j * 0.8, y - 9 + j, j * 1.6 + 1, 1, j < 3 ? 0xf4c088 : 0x7c4048); }
    f.layer(G.land, 1, { x: -40, y: 170 });
    // the pole goes up; its shadow falls toward us, and it is a cross
    const up = n === 14 ? ease((v - 0.6) / 2.2) : 1, H = Math.round(128 * up), top = F - H;
    for (let j = 0; j < 58 * up; j++) { const w = 3 + j * 0.06, y = F + j, x = X - j * 0.12; for (let d = -w; d <= w; d++) if (bayer(Math.round(x + d), y) < 0.93) P.put(x + d, y, 0x3c2034); if (j > 34 && j < 42) for (let d = -34; d <= 34; d++) if (bayer(Math.round(x + d), y) < 0.93) P.put(x + d, y, 0x3c2034); }
    if (up > 0.02) {
      const Q = P.as('serpent');
      P.rect(X - 2, top, 5, H, 0x6c4038); P.rect(X - 2, top, 1, H, 0xe89c60); P.rect(X + 2, top, 1, H, 0x3c2430); P.rect(X - 22, top + 13, 45, 4, 0x6c4038); P.rect(X - 22, top + 13, 45, 1, 0xf0a868);
      for (let i = 0; i < 190; i++) { const u = i / 190, a = u * 15.5, front = Math.cos(a) > -0.15, x = X + Math.sin(a) * (11 - u * 3), y = top + 58 - u * 60, w = 1.4 + Math.sin(u * 3.14) * 1.8; if (y > F) continue; if (front) for (let d = -w; d <= w; d++) Q.glow(x, y + d, d < -0.5 ? [1, 0.86, 0.5] : d < w - 1 ? [0.92, 0.56, 0.26] : [0.6, 0.3, 0.2], 1); }
      Q.ellipse(X + 5, top - 5, 6, 3.4, 0xffcc70); Q.rect(X + 9, top - 5, 4, 2, 0xe08c48); Q.put(X + 7, top - 6, 0x40202c); if (Math.sin(t * 3) > 0) Q.rect(X + 13, top - 4, 4, 1, 0xc83c3c);
      f.light(X, top + 24, 130, up * (0.5 + 0.06 * Math.sin(t * 2)), 1);
    }
    const cast = { pmoses: { person: 'moses', scale: 2, x: X - 24, y: F + 8, dir: 1, hand: [7, -17], look: 'up' } };
    const BIT = [[112, 236, 'nahor', 1], [148, 252, 'ruth', 1], [80, 250, 'jared', 1], [312, 238, 'cainan', -1], [346, 252, 'hagar', -1], [386, 240, 'abel', -1], [288, 256, 'enos', -1]];
    BIT.forEach(([x, y, who, d], i) => { const well = n === 15 ? v - 0.5 - i * 0.45 : -1; cast[`bit${i}`] = { person: who, scale: 2, x, y, dir: d, pose: well < 0 ? 'lie' : well < 0.9 ? 'sit' : 'stand', look: well > 0 ? 'up' : 'ahead', hand: well > 1.6 && i % 2 ? [7, -20] : null }; if (well > 0) f.light(x, y - 20, 30, clamp(well, 0, 1) * 0.5, 1); });
    if (n === 14) for (let i = 0; i < 6; i++) { const x = [130, 176, 96, 330, 364, 300][i] + Math.sin(t * 0.5 + i) * 6, y = [240, 262, 262, 262, 238, 246][i]; for (let j = 0; j < 15; j++) P.put(x + j, y + Math.sin(j * 0.8 + t * 4) * 1.6, j > 12 ? 0xf0a060 : 0x402430), P.put(x + j, y + 1 + Math.sin(j * 0.8 + t * 4) * 1.6, 0x2c1828); }
    D.drawCast(f, s, A.mem, cast, { pmoses: X - 24, ...Object.fromEntries(BIT.map((b, i) => [`bit${i}`, b[0]])) }, { fade: 0.7 });
  }

  // ---------------------------------------------------------------- the world
  const CX = 246, CY0 = 566, RAD = 480, HERE = [262, 178];
  function paintWorld(k) {
    const L = k.layer(480, 270), lamps = [];
    for (let y = 60; y < 270; y++) for (let x = 0; x < 480; x++) {
      const dx = (x - CX) / RAD, dy = (y - CY0) / RAD, r = Math.hypot(dx, dy); if (r >= 1) continue;
      const z = Math.sqrt(1 - r * r), U = dx / (0.42 + z) * 5.2, W = -dy / (0.36 + z) * 5.2;
      const fb = (a, b) => vnoise(a, b, 321) * 0.52 + vnoise(a * 2.1, b * 2.1, 322) * 0.27 + vnoise(a * 4.6, b * 4.6, 323) * 0.14 + vnoise(a * 10, b * 10, 324) * 0.07;
      const height = (a, b) => fb(a * 1.5 + 7, b * 1.5) + 0.22 * Math.tanh((a - 0.02 + Math.sin(b * 2.2) * 0.14) * 4) - 0.02;
      const h = height(U, W), hx = height(U + 0.03, W) - h, hy = height(U, W + 0.03) - h, slope = (hx - hy) * 26, rim = clamp((r - 0.95) / 0.05, 0, 1);
      let c;
      if (h < 0.5) c = pick([0x74c4c8, 0x3c8cb0, 0x2c6c9c, 0x20508c, 0x183c74], (0.5 - h) * 22 + (h > 0.485 ? -0.3 : 0.4) + rim * -1.4, x, y);
      else { const wet = vnoise(U * 2.4, W * 2.4, 326), tone = clamp(1.6 + slope * 1.5, 0, 4); c = h > 0.85 ? pick([0xffffff, 0xf0f0f4, 0xb8bcd0, 0x8488a8], tone, x, y) : h < 0.512 ? 0xf0dca8 : pick(wet > 0.5 ? [0xd4e08c, 0x9cbc64, 0x6c9850, 0x4c7848, 0x34583c] : [0xfce0a4, 0xe4b878, 0xc09060, 0x946c54, 0x6c5048], tone, x, y); if (h > 0.52 && h2(x, y) > 0.985 && h < 0.72 && y > 96) lamps.push([x, y, h2(x, y + 9)]); }
      const q = vnoise(U * 1.7 + W, W * 5, 327) * 0.6 + vnoise(U * 5, W * 13, 328) * 0.3 + vnoise(U * 14, W * 30, 329) * 0.14;
      if (q > 0.63 + bayer(x, y) * 0.04 && Math.hypot(x - HERE[0], y - HERE[1]) > 34) c = pick([0xf4f8fc, 0xd0dcec, 0xa0b4d0], (0.78 - q) * 16, x, y);
      if (rim > 0) c = mixc(c, 0x9cd4f0, rim * 0.75);
      L.put(x, y, c);
    }
    return { L, lamps };
  }
  function world(f, s, A, t, v, n) {
    const G = A.world, P = f.at(1), [hx, hy] = HERE;
    f.camera(0); D.overcast(f);
    D.drawStars(f, t, A.stars, 1);
    const come = n === 16 ? ease((v - 0.5) / 2.6) : 1, spread = s.track('spread', n === 17 ? 1 : 0, 7), lit = n === 16 ? ease((v - 2.8) / 2) : 1;
    // air along the edge of the world
    for (let x = 0; x < 480; x++) { const e = CY0 - Math.sqrt(RAD * RAD - (x - CX) ** 2); for (let q = 0; q < 26; q++) { const a = (1 - q / 26) ** 2 * (0.4 + 0.5 * spread); if (a > 0.02) f.blendSky(x, Math.round(e) - q, 0x6cb4e8, a); } }
    f.layer(G.L, 1);
    G.lamps.forEach(([x, y, q]) => { const near = clamp(1 - Math.hypot(x - hx, (y - hy) * 1.6) / (40 + spread * 330), 0, 1); if (near < 0.5) P.glow(x, y, [1, 0.74, 0.4], 0.5 + 0.4 * Math.sin(t * 1.6 + q * 40)); });
    f.warmColor = [1, 0.9, 0.7];
    f.light(hx, hy, 60 + lit * 40 + spread * 150, lit * 0.9, 1); f.light(hx, hy + 10, 120 + spread * 420, lit * 0.35 + spread * 0.4, 1);
    // one light let down
    const y1 = lerp(0, hy, come); A.line = [hx, y1, come, lit];
    for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) if (Math.abs(q) + Math.abs(p) < 3) P.glow(hx + q, y1 + p, [1, 0.98, 0.86], 1.6);
    A.spread = spread;
  }

  // ---------------------------------------------------------------- the steps under the bright door
  const DOORX = 240;
  function paintSteps(k) {
    const L = k.layer(480, 270), ST = [0xfff0c8, 0xf0c898, 0xb88c80, 0x745c70, 0x443c58, 0x2a2840, 0x1a1a2e, 0x10101e];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const d = Math.abs(x - DOORX), a = y < 74 ? Math.hypot(d / 27, (y - 74) / 27) : d / 27, stairs = y >= 132 && d < 40 + (y - 132) * 1.05;
      if (y < 132 && a < 1) continue;
      if (y < 132 && a < 1.32) { L.put(x, y, pick(ST, 1 + (a - 1) * 3 + (Math.floor(y / 10) % 2) * 0.4, x, y)); continue; }
      if (stairs) { // each step wider and deeper than the one above
        const q = Math.sqrt((y - 132) / 138) * 8, i = Math.floor(q), fr = q - i, edge = (d) / (40 + (y - 132) * 1.05);
        let tone = 0.8 + i * 0.34 + (fr < 0.38 ? 0 : 1.5) + Math.max(0, d - 24 - (y - 132) * 0.34) / 26 + (h2(Math.floor((x + i * 17) / (26 + i * 5)), i) - 0.5) * 0.5 + (fr < 0.06 ? -0.7 : 0); if (edge > 0.96) tone += 1; L.put(x, y, pick(ST, tone, x, y)); continue;
      }
      const c = Math.floor(y / 14), xx = x + h2(c, 331) * 40, far = Math.hypot(d - 20, (y - 100) * 0.8), floor = y > 236;
      L.put(x, y, pick(ST, 2.6 + far / 48 + (h2(Math.floor(xx / 32), c + 332) - 0.5) * 1.2 + (floor ? 0.3 : (y % 14 === 0 || xx % 32 < 1 ? 0.8 : 0)) + (vnoise(x / 7, y / 5, 333) - 0.5) * 0.8, x, y));
    }
    return L;
  }
  function steps(f, s, A, t, v, n) {
    const P = f.at(1), cast = {}, two = { scale: 2 };
    f.camera(0); D.overcast(f);
    const k = s.track('door', n === 18 ? 0.8 : 1, 2);
    for (let y = 40; y < 134; y++) for (let x = DOORX - 30; x < DOORX + 31; x++) f.blendSky(x, y, y > 112 ? 0xffe8b0 : 0xfffbe8, 1);
    f.layer(A.steps, 1);
    f.light(DOORX, 128, 190, 0.8 * k, 1); f.light(DOORX, 180, 110, 0.4 * k, 1);
    cast.free = { ...two, person: 'samuel', x: n === 18 ? 226 : 240, y: Math.round(s.track('freeY', n === 21 ? (v < 1 ? 222 : 158) : 222, n === 21 ? 4 : 1)), dir: n === 21 ? 1 : n === 18 ? 1 : -1, look: 'up', hand: n === 21 && v > 4 ? [6, -18] : null };
    if (n === 19 || n === 20) delete cast.free;
    const shy = [[150, 244, 'cain', -1], [104, 250, 'lamech', -1], [334, 246, 'nahor', 1], [376, 240, 'jared', 1]];
    shy.forEach(([x, y, who, d], i) => { const come = n >= 19, back = n >= 20; cast[`shy${i}`] = { ...two, person: who, x: n === 19 && v < 0.3 ? x - d * 34 : back ? x + d * (n === 21 ? 26 : 20) : x, y, dir: n === 19 && v < 1.6 ? -d : d, look: 'down', hand: come && (v > 1.6 || back) ? [4, -23] : null, backward: false }; if (n === 18 && i !== 2) delete cast[`shy${i}`]; if (n === 18 && i === 2) Object.assign(cast[`shy${i}`], { x: 316, look: 'down', hand: null }); });
    if (n === 21) f.light(DOORX, cast.free.y - 30, 60, 0.6, 1);
    // their shadows run away from the light, down toward us
    const Q = f.at(1); Object.entries(cast).forEach(([key, c]) => { const at = A.mem[`${key}X`] ?? c.x; for (let j = 0; j < 34; j++) for (let d = -6; d <= 6; d++) { const x = c.x + d + (c.x - DOORX) * j * 0.012, y = c.y + j; if (y < 270 && bayer(Math.round(x), y) < 0.62) Q.put(x, y, 0x1a1a2e); } });
    f.light(130, 226, 60, 0.3, 1); f.light(350, 226, 60, 0.3, 1);
    D.drawCast(f, s, A.mem, cast, { free: 226, shy0: 184, shy1: 138, shy2: 300, shy3: 342 }, { fade: 0.8, walk: () => ({ pace: 26, max: 3 }) });
    A.k = k;
  }

  // ---------------------------------------------------------------- much water
  const LIP = (x) => 64 + vnoise(x / 17, 3, 354) * 20 + 26 * clamp((168 - x) / 26, 0, 1) ** 2 + 34 * clamp((x - 256) / 32, 0, 1) ** 2, POOL = 188;
  const LEDGE = (x) => 138 + vnoise(x / 24, 5, 355) * 18 + 20 * clamp((124 - x) / 28, 0, 1) ** 2 + 24 * clamp((x - 300) / 34, 0, 1) ** 2;
  function paintFalls(k) {
    const cliff = k.layer(560, 230), near = k.layer(560, 270), far = k.layer(560, 100), RK = [0xf0ecc8, 0xb8c0a0, 0x7c9484, 0x4c6c68, 0x305054, 0x1e383e], GR = [0xe4f08c, 0xa8d060, 0x68a850, 0x3c7c4c, 0x245848, 0x163c3c];
    D.paintRange(far, { ridge: (x) => 44 - 22 * Math.exp(-(((x - 460) / 80) ** 2)) + Math.sin(x / 23) * 2, cols: [0xc4dcc0, 0x94bca8, 0x70a098, 0x588888], grain: 24, seed: 341 });
    for (let x = 0; x < 560; x++) {
      const sx = x - 40, top = sx < 142 ? 34 + (sx + 40) * 0.12 + vnoise(sx / 14, 1, 342) * 14 : sx < 288 ? Math.min(LIP(sx), 74) - 3 : lerp(66, 142, ease((sx - 288) / 130)) + vnoise(sx / 12, 1, 343) * 10;
      for (let y = Math.round(top); y < 200; y++) {
        const flute = (vnoise(sx / 6, y / 34, 344) - 0.5) * 2.4 + (vnoise(sx / 20, y / 8, 345) - 0.5) * 1.4, wet = (sx > 128 && sx < 302) ? 0.7 : 0;
        const moss = vnoise(sx / 15, y / 10, 346) + (y - top < 12 ? 0.4 : 0) - (y - top) / 260;
        cliff.put(x, y, moss > 0.62 ? pick(GR, 0.6 + (y - top) / 40 + (vnoise(sx / 3, y / 2.4, 347) - 0.5) * 2.4 + (sx > 288 ? 0.6 : 0), x, y) : pick(RK, 1.6 + flute + wet + (y - top) / 90, x, y));
      }
    }
    // hanging ferns on the ledges
    const fern = (L, x, y, r, n, cols, droop) => { for (let i = 0; i < n; i++) { const a = -2.9 + (i / (n - 1)) * 2.66, len = r * (0.7 + h2(i, x) * 0.4); for (let j = 0; j < len; j++) { const u = j / len, px = x + Math.cos(a) * j, py = y + Math.sin(a) * j + u * u * droop * r, w = Math.sin(u * 3) * 3.2 * (r / 20); L.put(px, py, cols[1]); if (j % 2 === 0) for (let d = 1; d <= w; d++) { L.put(px + d * 0.5, py + d, cols[u > 0.5 ? 0 : 2]); L.put(px - d * 0.5, py - d * 0.7, cols[1]); } } } };
    for (let i = 0; i < 34; i++) { const x = h2(i, 348) * 540, sx = x - 40; if ((sx > 110 && sx < 320) || sx > 410) continue; fern(cliff, x, 66 + h2(i, 349) * 104 + (sx > 288 ? 56 * clamp((sx - 288) / 100, 0, 1) + 10 : 0), 10 + h2(i, 350) * 6, 7, GR.slice(1 + (i % 3)), 0.8); }
    const NG = [0x7cac54, 0x3c7848, 0x1e5444, 0x123c3c, 0x0c2c32];
    // the near bank: dark, with great ferns at both sides
    for (let x = 0; x < 560; x++) { const sx = x - 40, top = 236 - 22 * clamp((118 - sx) / 118, 0, 1) ** 1.3 - 26 * clamp((sx - 330) / 150, 0, 1) ** 1.2 + Math.sin(sx / 17) * 1.6; for (let y = Math.round(top); y < 270; y++) near.put(x, y, pick([0xb4d86c, 0x68a04c, 0x3c7848, 0x1e5444, 0x123c3c], (y - top) / 8 + (vnoise(sx / 5, y / 3, 351) - 0.5) * 1.8, x, y)); }
    for (const [x, y, r] of [[52, 226, 46], [28, 250, 60], [98, 262, 36], [500, 224, 44], [530, 250, 62], [462, 262, 38]]) fern(near, x, y, r, 13, NG, 0.7);
    return { cliff, near, far, tree: D.paintPlant(k, 'oak', 352, 0.9, [0xe8f08c, 0xb0cc5c, 0x78a450, 0x4c7c4c, 0x305848]) };
  }
  // falling water, for x0..x1 from row y0 to y1
  function fall(P, t, x0, x1, y0, y1, speed, seed, k) {
    const C = [0xffffff, 0xe4f8f4, 0xb4e0e0, 0x7cbcc4, 0x4c98a8];
    for (let x = x0; x < x1; x++) {
      const thin = vnoise(x / 9, seed, 353), edge = Math.min(x - x0, x1 - x) / 9, a = y0(x), end = y1(x), sp = speed * (0.8 + h2(x, seed) * 0.4), gap = thin + Math.min(edge, 1) * 0.3 + k * 0.3;
      if (gap < 0.52) continue;
      for (let y = Math.round(a); y < end; y++) { const q = Math.floor((y - t * sp + h2(x, seed + 1) * 90) / 9), m = h2(x >> 1, q); P.put(x, y, C[y - a < 3 ? 0 : clamp(Math.floor(m * 3.6 + (thin < 0.4 ? 1 : 0) - (y > end - 8 ? 1.4 : 0)), 0, 4)]); }
    }
  }
  function wade(f, x, y, wy, o) { // someone standing in the water, hidden below its face
    const P = f.at(1), clip = (Q) => { const C = D.shapes({ put: (a, b, c) => { if (b <= wy) Q.put(a, b, c); }, glow: (a, b, c, g) => { if (b <= wy) Q.glow(a, b, c, g); } }); if (Q.as) C.as = (name) => clip(Q.as(name)); return C; };
    D.person(D.scaled(clip(P), x, y, 2), x, y, o);
    for (let i = -12; i <= 12; i++) P.put(x + i, wy + (Math.abs(i) > 8 ? 0 : 1), 0xeaffff);
  }
  function falls(f, s, A, t, v, n) {
    const G = A.falls, P = f.at(1), two = { scale: 2 }, cast = {};
    f.camera(0);
    const rise = s.track('rise', n < 30 ? 0 : n === 30 ? 1 : 1.25, n === 30 ? 6 : 3), star = n === 29 ? 1 : n === 30 ? 1 - clamp(v / 4, 0, 1) : 0;
    if (n >= 27 && n < 30) { if (n === 29) D.drawStars(f, t, A.stars, 1); D.overcast(f); }
    if (n <= 26) D.shine(f, 420, 70, { r: 9, halo: 120 });
    if (n >= 30) D.shine(f, 350, Math.round(146 - rise * 50), { r: 10 + Math.round(rise * 9), halo: 120 + Math.round(rise * 90), cols: [0xfffce0, 0xffd880] });
    if (star > 0) for (let q = -3; q <= 3; q++) { f.blendSky(398 + q, 70, 0xffffff, star * (1 - Math.abs(q) / 4)); f.blendSky(398, 70 + q, 0xffffff, star * (1 - Math.abs(q) / 4)); }
    f.layer(G.far, 0.3, { x: -40, y: 106 });
    f.layer(G.cliff, 1, { x: -40 });
    D.place(f, G.tree, 446, 158);
    const full = s.track('full', n === 34 ? 1 : 0.2, 2);
    fall(P, t, 142, 288, LIP, (x) => LEDGE(x) + 2, 88, 1, full);
    for (let x = 98; x < 332; x++) { const y = LEDGE(x); for (let j = 0; j < 4; j++) P.put(x, y + j, j < 1 ? 0xffffff : j < 3 ? 0x8cc8cc : 0x5ca4ac); }
    fall(P, t, 96, 334, (x) => LEDGE(x) + 3, () => POOL + 1, 70, 5, full);
    D.drawSea(f, t, POOL, n === 29 ? [0x7c9cb0, 0x3c6480, 0x24486c, 0x183454] : n >= 30 ? [0xfff0b4, 0x8cc8b4, 0x4c9c9c, 0x2c7480] : [0xf0fff4, 0x84d0c4, 0x44a4a4, 0x2c7c88], 0.15);
    A.mist = 1;
    // Jesus and his own, at the farther pool, beyond the low bank at the right
    if (n === 22 || n === 26 || n === 28) {
      const go = [[374, 'jesus', 1], [390, 'ruth', -1], [354, 'peter', 1], [342, 'andrew', 1], [408, 'enos', -1], [422, 'naomi', -1], [436, 'abel', -1]], many = n === 26 ? 7 : n === 28 ? 1 : 5;
      go.slice(0, many).forEach(([x, who, d], i) => D.person(P, n === 26 && i > 3 ? Math.round(x + (1 - clamp(v / 4, 0, 1)) * 30) : x, 182 + (i % 3), { who, dir: d, hand: i === 0 ? [7, -15] : null, look: i === 1 ? 'down' : 'ahead', blink: (t + i) % 4 < 0.1 }));
      f.light(374, 166, 70, n === 22 ? 0.9 : 1.1, 1);
    }
    const jx = n >= 30 ? Math.round(s.track('back', n === 30 && v > 1.5 ? 150 : n > 30 ? 150 : 206, 3)) : 206;
    if (n >= 23) wade(f, jx, 236, 216, { who: 'baptist', dir: n === 24 ? -1 : n >= 25 && n <= 28 ? -1 : 1, look: n === 27 || n === 31 || n === 34 ? 'up' : n === 30 ? 'ahead' : 'ahead', smile: n >= 29, hand: n === 23 ? [8, -13 + (Math.sin(v * 2) > 0 ? 2 : 0)] : n === 27 ? [5, -22] : n === 28 ? [8, -18] : n === 29 ? [4, -21] : n === 31 ? [6, -22] : n === 35 ? [8, -14] : null, blink: t % 4.4 < 0.12, wind: Math.sin(t) });
    f.light(jx, 200, 70, n === 29 ? 0.6 : n === 30 ? 0.5 * (1 - clamp(v / 5, 0, 1)) + 0.1 : 0.35, 1);
    if (n === 23) { wade(f, 238, 238, 216 + 0, { who: 'joanna', dir: -1, look: 'down', hand: [4, -15] }); wade(f, 278, 234, 216, { who: 'philip', dir: -1, blink: t % 4 < 0.1 }); }
    if (n === 24) { wade(f, 300, 236, 216, { who: 'enos', dir: -1, look: 'down' }); f.light(jx, 196, 60, 0.4, 1); }
    f.layer(G.near, 1, { x: -40 });
    // on the near bank
    if (n >= 25 && n <= 29) {
      const asking = n === 25;
      cast.fd1 = { ...two, person: 'nahor', x: asking ? 128 : 132, y: 252, dir: 1, hand: asking && Math.sin(t * 2) > 0 ? [8, -15] : n === 26 && v > 0.8 ? [9, -20] : null, look: n === 29 ? 'up' : 'ahead' };
      cast.fd2 = { ...two, person: 'jubal', x: asking ? 98 : 102, y: 246, dir: 1, look: n === 27 ? 'down' : 'ahead' };
      if (asking) cast.fjew = { ...two, person: 'nicodemus', cloth: [0x9c88b8, 0x645488, 0x40345c], turban: [0xffffff, 0xccc8d0], x: v < 0.3 ? 240 : 170, y: 252, dir: -1, hand: Math.sin(t * 2) < 0 ? [8, -16] : null };
    }
    if (n >= 31) {
      cast.fd1 = { ...two, person: 'nahor', x: 108, y: 250, dir: 1, look: n === 31 ? 'up' : 'ahead' };
      if (n >= 32) cast.fson = { ...two, person: 'jesus', x: n === 32 && v < 0.3 ? 430 : 316, y: 250, dir: -1, look: n === 35 ? 'up' : 'ahead', hand: n === 32 || n === 34 ? [8, -16] : n === 35 && v > 0.8 ? [8, -14] : n === 36 ? [9, -13] : null };
      if (n >= 33) cast.fseal = { ...two, person: 'andrew', x: n === 33 && v < 0.3 ? 200 : 274, y: 254, dir: 1, look: n === 33 && v > 2 ? 'down' : 'ahead', hand: n === 33 && v > 2 ? [6, -13] : n === 36 ? [8, -13] : null, held: n === 33 ? (Q, x, y) => { Q.rect(x - 1, y - 6, 9, 12, 0xfcf0cc); Q.rect(x - 1, y - 6, 9, 1, 0xb48c64); if (v > 2.8) { Q.ellipse(x + 3, y + 2, 2, 2, 0xc83c3c); } } : undefined };
      if (n === 32 || n === 36) { cast.fno = { ...two, person: 'cain', x: n === 32 ? 372 : 398, y: 246, dir: n === 32 && v < 2 ? -1 : 1, look: 'down' }; }
      if (n === 35) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + t * 0.5, g = clamp(v - 1, 0, 1); P.glow(300 + Math.cos(a) * 9 * g, 220 + Math.sin(a) * 5 * g, [1, 0.9, 0.6], 1.3 * g); }
      if (n >= 32) f.light(312, 208, 90, n >= 34 ? 0.8 : 0.55, 1);
      if (n === 36) f.light(284, 214, 60, 0.7, 1);
    }
    if (n === 29) for (let i = 0; i < 9; i++) { // the bridegroom goes by with torches, along the top of the bank
      const x = Math.round(486 - v * 16 - i * -12 - (i === 0 ? 14 : 0)), y = Math.round(lerp(84, 152, ease((x - 288) / 130)) + 4); if (x > 476 || x < 296) continue;
      D.person(P, x, y, { who: ['canaGroom', 'canaBride', 'philip', 'ruth', 'andrew', 'joanna', 'enos', 'naomi', 'jared'][i], figure: 'crowd', dir: -1, pose: 'walk', frame: t * 5 + i, turban: i < 2 ? [0xf4d070, 0xc89038] : undefined }); if (i % 2 === 0) { P.line(x - 5, y - 14, x - 6, y - 27, 0x5c4038, 1); D.fire(P, t + i, x - 6, y - 27, 2, 7, 1); f.light(x - 6, y - 28, 46, 0.9, 1); } }
    D.drawCast(f, s, A.mem, cast, { fd1: 90, fd2: 60, fjew: 240, fson: 430, fseal: 200, fno: 372 }, { fade: 0.8, walk: () => ({ pace: 42, max: 3.4 }) });
    A.shade = n === 36 ? clamp((v - 1) / 2, 0, 1) : 0;
  }

  D.scene({
    id: 'nicodemus',
    textArea: 'top',
    verses: {
      '3:1': 'A rooftop by night, with one small lamp. A ruler of the Jews comes out from the stair.',
      '3:2': 'Nicodemus greets him, hand on breast: Rabbi, thou art come from God. He sits down across the lamp.',
      '3:3': 'Over the way a window lights: a mother with a newborn child. Except a man be born again.',
      '3:4': 'Nicodemus looks down at his own hands. How can a man be born when he is old?',
      '3:5': 'Jesus holds his hand toward the basin of water, and the wind runs over it in rings.',
      '3:6': 'He points to the child in the window, and then up into the moving air.',
      '3:7': 'Nicodemus lifts his face, and the cypresses begin to stir.',
      '3:8': 'The wind comes. The great trees bend over, the cloth flies out, the flame lies flat; nobody sees where it goes.',
      '3:9': 'Nicodemus gets to his feet: how can these things be?',
      '3:10': 'Jesus asks him quietly, a master of Israel, and he sits again and looks down.',
      '3:11': 'Jesus lays his hand on his breast: we speak what we have seen.',
      '3:12': 'He points up. The clouds have blown away, and the whole sky is stars.',
      '3:13': 'Light comes down out of heaven and rests on him.',
      '3:14': 'A red desert, with people lying bitten among the stones. Moses lifts up the serpent, and the shadow of the pole is a cross.',
      '3:15': 'One after another they look up at it, and get to their feet.',
      '3:16': 'The whole round world lies dark beneath the stars, and one light is let down into it.',
      '3:17': 'From that one place day spreads over land and sea.',
      '3:18': 'Black steps under a blazing door. One man stands in the light without fear; another has turned his back.',
      '3:19': 'Men come to the edge of the light, and turn from it to the dark.',
      '3:20': 'They shrink back against the walls with their arms across their eyes.',
      '3:21': 'One goes up the steps, into the light.',
      '3:22': 'A green valley full of falling water. At the far pool Jesus stays with his disciples, and people are baptized.',
      '3:23': 'In the near pool, under the falls, John is baptizing too.',
      '3:24': 'He turns to the next who come. He is still a free man.',
      '3:25': 'On the bank John’s disciples and a Jew fall to arguing.',
      '3:26': 'They call to John and point: over there, all men are going to him.',
      '3:27': 'Evening. John lifts a hand to the sky: a man has only what is given him from heaven.',
      '3:28': 'He points across to the one he was sent before.',
      '3:29': 'By night a bridegroom goes by with torches and singing, and his friend stands in the water and listens, and is glad.',
      '3:30': 'The sun comes up and grows; the morning star goes out; and John steps back into the shade.',
      '3:31': 'He looks up to where the water comes down from above, over all.',
      '3:32': 'Jesus comes along the bank and speaks, and a man turns his back.',
      '3:33': 'Another hears him, and sets his seal to it.',
      '3:34': 'The falls come down in flood: the Spirit is not given by measure.',
      '3:35': 'Jesus looks up with open hands, and light gathers in them.',
      '3:36': 'The one who believed stands beside him in the sun; the other goes away under a shadow.',
    },
    setup(k) {
      const wisps = k.layer(900, 90); D.paintCloud(wisps, 'cirrus', 361, [0x9cc0b8, 0x6c9898, 0x4c7880, 0x345c6c], 0.6);
      return { mem: {}, roof: paintRoof(k), pole: paintPole(k), world: paintWorld(k), steps: paintSteps(k), falls: paintFalls(k), wisps, stars: D.makeStars(230, 520, 190) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { roof: 176, pole: 176, world: 110, steps: 140, falls: 150 }[where], n === 30 ? 4 : 2);
      f.haze = where === 'world' ? 0.02 : 0.09; f.wash = where === 'world' ? 0.15 : where === 'roof' ? 0.75 : 0.5;
      ({ roof, pole, world, steps, falls })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = A.n;
      if (A.where === 'roof') {
        if (A.down > 0) D.shaft(f, t, 208, 236, A.down, { spread: 34, lean: 20, color: 0xfff0c8 });
        const g = A.gust; if (g > 0.3) for (let i = 0; i < 46 * g; i++) { const u = D.mod(h2(i, 371) + t * (0.24 + h2(i, 372) * 0.3), 1), x = u * 540 - 30, y = 60 + h2(i, 373) * 170 + Math.sin(u * 14 + i) * 12; f.blend(x, y, i % 3 ? 0x8cb49c : 0x4c7c70, 0.9); f.blend(x + 1, y, 0x4c7c70, 0.9); if (i % 5 === 0) for (let j = 0; j < 26; j++) f.blend(x - j, y - 6 + Math.sin((u * 540 - j) / 20) * 2, 0xb4d0c4, 0.2 * (1 - j / 26)); }
      }
      if (A.where === 'world') { const [x, y, come, lit] = A.line; for (let q = 0; q < y; q++) { const w = 1 + (1 - q / y) * 1.5; for (let d = -9; d <= 9; d++) { const a = (Math.abs(d) < w ? 0.8 : 0.34 * (1 - Math.abs(d) / 10)) * (0.4 + 0.6 * q / y); if (a > bayer(x + d, q)) f.add(x + d, q, a, a * 0.9, a * 0.66); } } if (lit > 0) for (let q = -22; q <= 22; q++) { const a = lit * (1 - Math.abs(q) / 23) ** 2; f.add(x + q, y, a, a * 0.9, a * 0.6); f.add(x, y + q * 0.6, a, a * 0.9, a * 0.6); } }
      if (A.where === 'steps') { for (let y = 60; y < 250; y++) { const w = 26 + (y - 60) * 0.5; for (let x = -w; x <= w; x++) if ((1 - Math.abs(x) / w) * 0.5 * (1 - (y - 60) / 230) > bayer(Math.round(240 + x), y)) f.add(240 + x, y, 0.16, 0.13, 0.09); } D.particles(t, 0.16, 5, (i, age, u) => f.add(180 + h2(i, 374) * 120, 80 + h2(i, 375) * 130 + age * 5, 0.6 * Math.sin(u * 3.1), 0.5 * Math.sin(u * 3.1), 0.32 * Math.sin(u * 3.1))); }
      if (A.where === 'falls') { for (let i = 0; i < 26; i++) { const u = D.mod(h2(i, 376) + t * 0.16, 1); f.puff(104 + h2(i, 377) * 226, POOL + 4 - u * 16, 4 + u * 9, 0.42 * (1 - u), 0xf0fcfc); if (i < 12) f.puff(148 + h2(i, 378) * 136, 148 - u * 10, 3 + u * 6, 0.36 * (1 - u), 0xf0fcfc); } if (n >= 30) D.shaft(f, t, 300, 210, 0.4, { spread: 50, lean: -120, color: 0xffeab0 }); if (A.shade > 0) for (let y = 60; y < 270; y++) for (let x = 362; x < 480; x++) { const a = A.shade * 0.62 * clamp(1.25 - Math.hypot((x - 420) / 62, (y - 222) / 62), 0, 1); if (a > 0.02) f.blend(x, y, 0x10202c, a); } }
      if (A.where === 'pole') D.haze(f, t, 176, 214, 0xf8b878, 0.16, 5);
    },
  });
})(globalThis.Diorama);
