// John 6:1-21. A green bowl in the hills, looked down into from its rim, filling with people as small as flowers. Then down in the deep
// grass against the light, where bread goes from hand to hand. One man climbing a mountain alone at dusk. Then the lake by night, seen from
// among the rowers over the black stem of the boat, and someone walking on it. Its own: the bowl of five thousand, and the bow.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const placeOf = (n) => (n >= 8 && n <= 13 ? 'grass' : n <= 14 ? 'bowl' : n === 15 ? 'peak' : n <= 20 ? 'bow' : 'land');

  D.PEOPLE.breadLad = { ...D.PEOPLE.samuel, cloth: [0xfce49c, 0xe0a854, 0x986840] };

  const SKIES = {
    day: { cols: [0x3c90d0, 0x70b4dc, 0xa8d4e4, 0xd8ecec, 0xf4f8ec], amb: [1, 1, 0.96] },
    early: { cols: [0x4c74a8, 0x88a0c0, 0xc4c4c8, 0xf0dcc4, 0xfff0cc], amb: [0.88, 0.92, 1] },
    copper: { cols: [0x5c4c6c, 0xa46c68, 0xe09c60, 0xfccc78, 0xfff0a8], amb: [0.8, 0.64, 0.56] },
    warm: { cols: [0x4c4880, 0x946890, 0xdc8c8c, 0xfcc090, 0xffe4a8], amb: [0.92, 0.72, 0.76] },
    dusk: { cols: [0x182048, 0x44386c, 0x8c5478, 0xd87c70, 0xffb878], amb: [0.6, 0.52, 0.7] },
    even: { cols: [0x142044, 0x2c3c6c, 0x5c5c84, 0x9c7c88, 0xd8a084], amb: [0.56, 0.56, 0.74] },
    night: { cols: [0x04081a, 0x081028, 0x10203c, 0x1c3450, 0x2c4c60], amb: [0.32, 0.4, 0.58] },
    dawn: { cols: [0x5c74ac, 0xa49cbc, 0xecbcac, 0xffdc9c, 0xfff4c0], amb: [0.94, 0.86, 0.82] },
  };
  const skyOf = (n) => (n <= 4 ? 'early' : n <= 7 ? 'day' : n <= 13 ? 'copper' : n === 14 ? 'warm' : n === 15 ? 'dusk' : n === 16 ? 'even' : n <= 20 ? 'night' : 'dawn');

  // ---------------------------------------------------------------- the bowl
  const CX = 246, CY = 118, SQ = 2.35;
  const RINGS = Array.from({ length: 11 }, (_, i) => 34 + i * 15 + i * i * 1.5);
  const CLOTHS = [0xe07858, 0xf4d078, 0x7ca8dc, 0xf4f0e4, 0xc87cac, 0xe8a860, 0x8c84c8, 0xf0b8a0, 0x5cb0a8];
  const FOLK = [];
  RINGS.forEach((r, i) => { const count = Math.round(r * 1.02), z = 0.5 + i / 9; for (let j = 0; j < count; j++) { const a = 0.04 + (j + (h2(j, i) - 0.5) * 0.7) / count * 3.06, knot = vnoise(a * 7, i * 0.6 + 3, 701); if (knot < 0.42) continue; const rr = r - 3 - h2(j, i + 31) * (11 + i * 2.2); const x = CX + Math.cos(a) * rr * 1.16, y = CY + Math.sin(a) * rr * SQ / 3.1; if (x < -6 || x > 486 || y > 226) continue; FOLK.push({ x: Math.round(x), y: Math.round(y), z, i, r, c: CLOTHS[Math.floor(h2(j, i + 60) * 9)], h: h2(j, i + 90), a }); } });
  FOLK.sort((a, b) => a.y - b.y);
  function paintBowl(k) {
    const far = k.layer(600, 90), L = k.layer(560, 270), near = k.layer(560, 80), leafy = k.layer(260, 150), GR = [0xe8f094, 0xacd46c, 0x74b456, 0x489450, 0x30744c, 0x22584a];
    D.paintRange(far, { ridge: D.ridge(702, 50, 30, 120, 0.5), cols: [0xd4e0f0, 0xa0bcdc, 0x7ca0c8, 0x6088b4], grain: 24, snow: 12, seed: 702, foot: 0xe4eef4 });
    for (let x = 0; x < 560; x++) {
      const sx = x - 40, side = Math.abs(sx - CX), top = CY - 4 - 70 * ease((side - 118) / 170) + Math.sin(x / 13) * 1.2 + (vnoise(x / 8, 1, 703) - 0.5) * 4 * clamp((side - 110) / 60, 0, 1);
      if (side < 104 && top > CY - 6) { /* the open end, on the water */ }
      for (let y = Math.round(side < 120 ? Math.max(top, CY + (1 - (side / 120) ** 2) * 2) : top); y < 270; y++) {
        const r = Math.hypot((sx - CX) / 1.16, (y - CY) * 3.1 / SQ) + (vnoise(x / 26, y / 11, 712) - 0.5) * 15 * clamp((y - CY) / 40, 0.2, 1); let i = RINGS.findIndex((q) => q > r); if (i < 0) i = 11; const r0 = i ? RINGS[Math.min(i, 11) - 1] : 0, u = (r - r0) / ((RINGS[i] ?? r0 + 50) - r0);
        let tone = 1 + (sx - CX) / 300 + (vnoise(x / 34, y / 13, 704) - 0.5) * 1.3 + (u > 0.84 ? 0.8 : u < 0.2 ? -0.5 : 0) + 0.35 + (y - top < 2 ? -1 : 0); if (h2(x, y) > 0.93) tone += h2(x, y + 1) > 0.5 ? -1.2 : 1.1; L.put(x, y, pick(GR, tone, x, y));
      }
    }
    D.paintLand(near, { top: 190, line: (x) => 224 - 16 * Math.exp(-(((x - 150) / 110) ** 2)) + 10 * clamp((x - 360) / 120, 0, 1) + Math.sin(x / 21) * 1.6, bottom: 272, seed: 705, swell: 1.2, cols: (x, y) => (vnoise(x / 30, y / 9, 706) > 0.66 ? [0xe4dcb8, 0xb4ac90, 0x84847c, 0x5c6464] : [0x9ccc64, 0x5c9c50, 0x387848, 0x245840, 0x184038]), marks: [['grass', 14, [0xd8ec88, 0x6cac50, 0x28603f]], ['stone', 1.6, [0xf8f4e0, 0xb8b4a8, 0x6c7074]]] });
    // a bough across the upper corner, dark, to look out from under
    const LF = [0xc4dc6c, 0x78b050, 0x3c804c, 0x20584a, 0x143c40];
    for (let j = 0; j < 170; j++) for (let d = -4 + j / 50; d < 4 - j / 60; d++) leafy.put(j * 1.3, 26 + Math.sin(j / 24) * 7 + d, d < -1 ? 0x8c7058 : 0x4c3c3c);
    for (let i = 0; i < 900; i++) { const u = h2(i, 707), x = u * 240, y = 12 + Math.sin(x / 31) * 7 + (h2(i, 708) - 0.3) * 62 * (1 - u * 0.72), low = clamp((y + 8) / 66, 0, 1); leafy.ellipse(x, y, 4.4, 2.6, (px, py) => pick(LF, 3.6 - low * 2.4 + (h2(i, 709) - 0.5) * 1.6 + (py - y) * 0.2, px, py)); }
    const basket = k.layer(20, 18); for (let y = 4; y < 18; y++) for (let x = 0; x < 20; x++) { const hw = 9 - (y - 4) * 0.2; if (Math.abs(x - 9.5) > hw) continue; basket.put(x, y, y < 6 ? 0xf4d090 : pick([0xe0ac68, 0xb07c4c, 0x7c5440, 0x543838], 0.5 + (x / 20) * 1.6 + ((Math.floor(x / 2) + Math.floor(y / 2)) % 2 ? 0.8 : 0), x, y)); } for (const [x, y] of [[5, 4], [10, 2], [14, 4], [8, 4]]) basket.ellipse(x, y, 3.4, 2.2, (px, py) => (py < y ? 0xfce0a4 : 0xc88c54));
    return { far, L, near, leafy, basket };
  }
  const LOAF = (Q, x, y) => { Q.ellipse(x, y - 1, 6, 3, 0xd89858); Q.ellipse(x - 1, y - 2, 4, 1.4, 0xf8d090); };
  const TWELVE = ['peter', 'andrew', 'philip', 'james', 'john', 'thomas'];
  function bowl(f, s, A, t, v, n) {
    const B = A.bowl, P = f.at(1), two = { scale: 2 }, cast = {};
    f.camera(0);
    D.shine(f, n === 14 ? 236 : 356, n === 14 ? 62 : 40, { r: n === 14 ? 15 : 9, halo: n === 14 ? 210 : 110 });
    D.drift(f, t, A.cloud, 0.05, 1.3, { x: -70, y: 40 });
    f.layer(B.far, 0.2, { x: -50, y: 28 });
    D.drawSea(f, t, 92, [0xf4fcf4, 0x74bcdc, 0x4c9cc8, 0x3480b0], 0.08);
    f.layer(B.L, 1, { x: -40 });
    // a boat drawn up where they landed
    f.layer(A.skiff.back, 1, { x: 196, y: 90 }); f.layer(A.skiff.front, 1, { x: 196, y: 90 });
    const come = s.track('come', n === 1 ? 0 : n === 2 ? 0.16 : n <= 4 ? 0.3 : 1.1, n === 5 ? 6 : 4), sit = 0;
    const praise = n === 14 ? clamp((v - 0.6) / 2, 0, 1) : 0;
    FOLK.forEach((q, i) => {
      const at = q.i / 11 * 0.6 + q.h * 0.4; if (come < at) return;
      const down = sit > q.h * 0.6 + q.i / 28, w = q.z > 0.75 ? 3 : 2, tall = (down ? 2 : 4) + Math.round(q.z * (down ? 1.4 : 3)), hop = !down && Math.sin(t * 5 + i) > 0.7 ? 1 : 0, y = q.y - hop;
      const [r, g, b] = D.rgb(q.c), dk = [r * 0.68, g * 0.64, b * 0.74];
      for (let j = 0; j < tall; j++) for (let d = 0; d < w + (down ? 1 : 0); d++) P.put(q.x + d, y - j, d === 0 ? q.c : dk);
      P.rect(q.x, y - tall - (q.z > 0.9 ? 2 : 1), 2, q.z > 0.9 ? 2 : 1, 0xc88c64); P.rect(q.x, y - tall - (q.z > 0.9 ? 3 : 2), 2, 1, q.i % 4 === 1 ? 0xf4ecdc : 0x3c2830);
      P.put(q.x - 1, q.y + 1, 0x28603f); P.put(q.x + w, q.y + 1, 0x28603f);
      if (praise > q.h) { P.put(q.x + w, y - tall - 1 - (Math.sin(t * 6 + i) > 0 ? 1 : 0), 0xc88c64); }
    });
    f.layer(B.near, 1, { x: -40, y: 190 });
    D.windGrass(P, t, [0, 480, 218, 266], [0xe0f090, 0x6cac50], { count: 70, seed: 711 });
    const JX = 150;
    if (n === 1) { ['jesus', 'peter', 'andrew', 'philip'].forEach((w, i) => { cast[i ? `up${i}` : 'jesus'] = { ...two, person: w, x: v < 0.3 ? 330 + i * 34 : 190 + i * 32, y: 232 + (i % 2) * 5, dir: -1, hold: i === 1 ? 'staff' : undefined }; }); }
    else {
      const sitN = n <= 4;
      cast.jesus = { ...two, x: JX, y: 232, dir: n === 14 ? 1 : 1, pose: sitN && (n > 2 || v > 2) ? 'sit' : 'stand', look: n === 5 && v < 1.4 ? 'up' : n === 11 && v < 1.6 ? 'up' : n === 3 || n === 14 ? 'down' : 'ahead', hand: n === 5 && v > 1.6 ? [8, -16] : n === 10 && v > 0.4 ? [9, -14] : n === 12 ? [8, -17] : n === 9 && v > 3 ? [8, -13] : null };
      const PL = [[204, 242], [96, 238], [118, 250], [66, 246], [40, 238], [236, 236]], G = { 5: 2, 6: 2, 7: 2, 8: 1, 9: 1 };
      TWELVE.forEach((w, i) => {
        let [x, y] = PL[i]; const key = `up${i}`, e = { ...two, person: w, y, dir: x < JX ? 1 : -1, look: 'ahead' };
        if (sitN) e.pose = n > 2 || v > 2 ? 'sit' : 'stand';
        if ((n === 5 || n === 6 || n === 7) && w === 'philip') { x = 198; e.y = 238; e.hand = n === 7 ? [7, -11 - (Math.sin(t * 2) > 0 ? 5 : 0)] : null; e.dir = n === 7 && v > 2 ? 1 : -1; e.look = n === 6 ? 'down' : 'ahead'; } else if (w === 'philip') { x = 118; }
        if (w === 'peter' && n >= 5 && n <= 9) x = 24;
        if (n === 14) { x = [204, 96, 118, 66, 236, 262][i]; e.dir = 1; e.y = 240 + (i % 2) * 6; }
        cast[key] = { ...e, x, y: Math.round(s.track(`${key}Y`, e.y, 1.6)) };
      });
      if (n === 14) f.light(JX, 200, 70, 0.3, 1);
    }
    f.light(cast.jesus ? cast.jesus.x : JX, 204, 60, 0.3, 1);
    D.drawCast(f, s, A.mem, cast, { jesus: 330, up0: 204, up1: 364, up2: 398, up3: 432, up4: 40, up5: 236, lad: 380 }, { fade: 0.8, walk: () => ({ pace: 42, max: 3.4 }) });
    f.layer(B.leafy, 1.2, { x: -20 + Math.round(Math.sin(t * 0.7)), y: 0 });
  }

  // ---------------------------------------------------------------- down in the deep grass, against the light
  const SEATS = [[176, 1, 24], [194, 1, 19], [216, 1.5, 11]].flatMap(([y, z, count], r) => Array.from({ length: count }, (_, i) => ({ r, z, i, x: Math.round((i + 0.5) / count * 480 + (h2(i, r + 771) - 0.5) * 9), y: y + Math.round((h2(i, r + 774) - 0.5) * 5), q: i / count })))
    .filter((q) => vnoise(q.x / 30, q.r * 3, 777) > 0.34 && (q.r < 2 || q.x < 74 || q.x > 290));
  function paintGrass(k) {
    const far = k.layer(600, 110), G = [[0xf8d880, 0xc8a058, 0x907048, 0x685844], [0xfce488, 0xb8a050, 0x7c7844, 0x545c44], [0xf8ec90, 0xa4a450, 0x607444, 0x3c5444], [0xf0f08c, 0x849c4c, 0x406444, 0x20443c], [0xb0b458, 0x4c7048, 0x204840, 0x102c30]];
    D.paintRange(far, { ridge: (x) => 40 + Math.sin(x / 90 + 2) * 12 - 20 * Math.exp(-(((x - 520) / 90) ** 2)) + Math.sin(x / 23) * 1.5, cols: [0xf8d088, 0xd4a068, 0xac7c60, 0x84645c], grain: 34, seed: 778, foot: 0xfce0a0 });
    const bed = k.layer(600, 110); for (let y = 0; y < 110; y++) for (let x = 0; x < 600; x++) { const g = Math.min(4, Math.floor(y / 24 + bayer(x, y) * 0.9)); bed.put(x, y, pick(G[g], 1.7 + (vnoise(x / (3 + y / 14), y / 7, 797) - 0.5) * 3, x, y)); }
    const rows = [[52, 900, 26], [44, 620, 28], [58, 460, 36], [70, 330, 50], [116, 150, 96]].map(([h, count, tall], r) => {
      const L = k.layer(600, h), c = G[r];
      for (let x = 0; x < 600; x++) for (let y = Math.round(h - tall * (r === 4 ? 0.16 + 0.3 * clamp(Math.abs(x - 300) / 240 - 0.4, 0, 1) : 0.42) + (vnoise(x / 3, 1, 798 + r) - 0.5) * tall * 0.36); y < h; y++) L.put(x, y, pick(c, 1.5 + (y - h + tall * 0.42) / tall * 2.6 + (vnoise(x / 4, y / 9, 779 + r) - 0.5) * 1.6, x, y));
      for (let i = 0; i < count; i++) { // blades, bending from the root, their tips catching the sun behind
        let x = h2(i, 784 + r) * 600; const side = Math.abs(x - 300) / 300; if (r === 4 && side < 0.52) continue; const len = tall * (0.5 + h2(i, 790 + r) * 0.5) * (r === 4 ? 0.4 + side * 0.65 : 1), lean = (h2(i, 796 + r) - 0.45) * (0.5 + r * 0.1), w = r > 2 ? 2 : 1, dark = i % 3;
        for (let j = 0; j < len; j++) { const u = j / len; for (let d = 0; d < (u > 0.8 ? 1 : w); d++) L.put(x + lean * u * u * len + d, h - 1 - j, c[u > 0.86 ? 0 : u > 0.5 ? (dark ? 1 : 2) : dark ? 2 : 3]); }
        if (i % 5 === 0) for (let j = 0; j < 5 + r * 2; j++) L.put(x + lean * len + lean * j * 0.6, h - 1 - len - j, c[j % 2]);
      }
      return L;
    });
    return { far, rows, bed };
  }
  function grass(f, s, A, t, v, n) {
    const G = A.grass, P = f.at(1), two = { scale: 2 }, cast = {}, JX = 152;
    f.camera(0);
    D.shine(f, 262, 118, { r: 17, halo: 230, cols: [0xfffce0, 0xffd884] });
    f.layer(G.far, 0.2, { x: -40, y: 96 });
    const row = (r, y) => f.layer(G.rows[r], 1, { x: -60 + Math.round(Math.sin(t * 0.8 + r * 0.9) * (1 + r * 0.6)), y });
    f.layer(G.bed, 1, { x: -60, y: 160 });
    row(0, 128);
    const folk = (r) => SEATS.filter((q) => q.r === r).forEach((q) => {
      const settle = n < 10 ? 0 : n > 10 ? 1 : clamp((v - 0.8 - q.q * 1.6 - (2 - r) * 0.4) / 0.6, 0, 1), got = n < 11 ? 0 : n > 11 ? 1 : clamp((v - 2.2 - Math.abs(q.x - JX) / 190 - (2 - r) * 0.7) / 0.5, 0, 1), fed = n === 11 ? got : 0;
      const y = q.y + Math.round(settle * 4 * q.z);
      D.person(D.scaled(P, q.x, y, q.z), q.x, y, { who: ['nahor', 'ruth', 'enos', 'naomi', 'jared', 'abel', 'hagar', 'lamech', 'joanna'][(q.i * 2 + r) % 9], figure: 'crowd', dir: q.x < JX + 60 === (h2(q.i, r) > 0.25) ? 1 : -1, pose: settle > 0.5 ? 'sit' : 'stand', look: fed > 0.5 ? 'down' : 'ahead', smile: got > 0.5, hand: fed > 0 ? [6, -13] : null, blink: (t + q.i) % 4 < 0.12 });
      if (fed > 0) { const s1 = q.x < JX + 60 === (h2(q.i, r) > 0.25) ? 1 : -1, hx = q.x + s1 * 7 * q.z, hy = y - (settle > 0.5 ? 9 : 14) * q.z; for (let a = -2; a <= 2; a++) for (let b = -1; b < q.z; b++) P.glow(hx + a, hy + b, [1, 0.86 - b * 0.12, 0.48], 1.2 * fed); f.light(hx, hy, 15 + q.z * 9, fed * 0.7, 1); }
    });
    folk(0); row(1, 158); folk(1); row(2, 168); folk(2);
    cast.gjesus = { ...two, person: 'jesus', x: JX, y: 236, dir: 1, look: n === 11 && v < 1.8 ? 'up' : 'ahead', hand: n === 9 && v > 2.4 ? [8, -13] : n === 10 ? [9, -16] : n === 11 ? (v < 1.8 ? [6, -21] : [9, -14]) : n === 12 ? [8, -17] : null, held: n === 11 ? LOAF : undefined };
    cast.gandrew = { ...two, person: 'andrew', x: n === 8 && v > 1 ? 262 : n === 8 ? 206 : n === 9 ? 246 : n === 12 ? 292 : 250, y: 238, dir: n === 8 && v > 1 ? 1 : n >= 10 ? 1 : -1, hand: n === 8 && v > 2 ? [8, -15] : n === 9 && v > 1 ? [8, -12] : n === 11 && v > 2.4 ? [9, -14] : null, held: n === 11 && v > 2.4 ? LOAF : undefined, look: n === 12 ? 'down' : 'ahead' };
    cast.gphilip = { ...two, person: 'philip', x: n >= 10 ? 58 : 106, y: 240, dir: n >= 10 ? -1 : 1, hand: n === 10 && v > 1 ? [8, -13] : n === 11 && v > 2.8 ? [9, -14] : null, held: n === 11 && v > 2.8 ? LOAF : undefined, look: n === 12 ? 'down' : 'ahead' };
    if (n !== 13) cast.breadLad = { scale: 1.5, x: n === 8 ? (v < 1.8 ? 372 : 304) : 200, y: 238, dir: -1, look: n === 11 && v < 2 ? 'up' : 'ahead', smile: true, held: n < 11 ? (Q, a, b) => { Q.rect(a - 7, b - 1, 14, 7, 0xa8704c); Q.rect(a - 7, b - 1, 14, 1, 0xf4d090); for (let i = 0; i < 4; i++) Q.ellipse(a - 5 + i * 3.4, b - 2, 2.2, 1.8, 0xf0c078); Q.rect(a - 3, b - 5, 8, 2, 0xc8e4f0); } : undefined };
    const gather = (Q, a, b) => { Q.rect(a - 8, b - 4, 17, 11, 0xa8704c); Q.rect(a - 8, b - 4, 17, 2, 0xf4d090); Q.rect(a - 5, b - 7, 11, 3, 0xfce0a4); };
    if (n === 12 || n === 13) { [['peter', 352], ['james', 408]].forEach(([w, x], i) => { cast[`gg${i}`] = { ...two, person: w, x: n === 13 ? x + 20 : x, y: 238, dir: i ? -1 : 1, look: 'down', held: n === 12 ? gather : undefined, hand: n === 12 ? [8, -10] : null }; }); if (n === 12) cast.gandrew.held = gather; if (n === 13) cast.gandrew.x = 322; }
    f.light(JX, 200, 80, n === 11 ? 1 : 0.6, 1); f.light(n === 8 ? 300 : 210, 206, 60, 0.5, 1);
    D.drawCast(f, s, A.mem, cast, { gjesus: JX, gandrew: 206, gphilip: 106, breadLad: 372, gg0: 470, gg1: 500 }, { fade: 0.7, walk: () => ({ pace: 40, max: 3 }) });
    row(3, 196);
    if (n === 13) for (let i = 0; i < 12; i++) { const k2 = clamp((v - 0.3 - i * 0.22) / 0.5, 0, 1); if (k2 > 0) { D.place(f, A.bowl.basket, 116 + i * 25, Math.round(252 + (i % 2) * 5 - (1 - k2) * 12), { reveal: k2 }); f.light(116 + i * 25, 240, 20, k2 * 0.5, 1); } }
    row(4, 160);
  }

  // ---------------------------------------------------------------- up into the mountain, alone
  const PK = (x) => 232 - 176 * Math.exp(-(Math.abs((x - 306) / 118) ** 1.45)) + (vnoise(x / 9, 1, 721) - 0.5) * 9;
  const TRACK = (u) => [lerp(118, 300, u) + Math.sin(u * 15) * (52 * (1 - u) + 6), lerp(226, 66, u)];
  function paintPeak(k) {
    const far = k.layer(600, 100), L = k.layer(480, 270), low = k.layer(560, 60), RK = [0xe89c84, 0x9c6480, 0x5c4474, 0x3c3060, 0x282250, 0x1a183c, 0x10102c];
    D.paintRange(far, { ridge: D.ridge(722, 40, 24, 90, 0.5), cols: [0xb87088, 0x845880, 0x644878, 0x4c3c6c], grain: 24, seed: 722 });
    for (let x = 0; x < 480; x++) for (let y = Math.round(PK(x)); y < 270; y++) { const lit = clamp((306 + (vnoise(y / 17, 1, 729) - 0.5) * 46 + (y - 60) * 0.12 - x) / 13, -1, 1), rib = vnoise((x + (y - 60) * (x < 306 ? 0.5 : -0.5)) / 13, y / 60, 723), fine = vnoise(x / 5, y / 3.4, 724); L.put(x, y, pick(RK, 3.4 - lit * 0.7 - (rib - 0.5) * 3 + (fine - 0.5) * 1.4 + (y - PK(x) < 2 && x < 316 ? -2.4 : 0) + (y - 150) / 160, x, y)); }
    for (let i = 0; i < 1500; i++) { const [x, y] = TRACK(i / 1500), w = 0.8 + (1 - i / 1500) * 1.8; for (let d = -w; d <= w; d++) if (y > PK(x)) { L.put(x, y + d * 0.6, 0xb8849c); L.put(x, y + d * 0.6 + 1, 0x282250); } }
    for (let x = 0; x < 560; x++) for (let y = Math.round(30 + Math.sin(x / 50) * 4 + (vnoise(x / 7, 1, 725) - 0.5) * 3); y < 60; y++) low.put(x, y, pick([0x4c4468, 0x2c2c50, 0x1a1c3c, 0x10122c], (y - 28) / 9 + (vnoise(x / 6, y / 3, 726) - 0.5) * 1.6, x, y));
    return { far, L, low };
  }
  function peak(f, s, A, t, v) {
    const G = A.peak, P = f.at(1), u = clamp(0.36 + v / 22, 0, 0.86), [x, y] = TRACK(u);
    f.camera(0); D.drawStars(f, t, A.stars, 0.6); D.shine(f, 70, 178, { r: 12, halo: 200, cols: [0xffe0a8, 0xff9c6c] });
    f.layer(G.far, 0.2, { x: -40, y: 126 }); f.layer(G.L, 1);
    D.person(P, Math.round(x), Math.round(y) + 2, { who: 'jesus', dir: Math.cos(u * 15) > 0 ? 1 : -1, pose: 'walk', frame: t * 4 }); f.light(x, y - 12, 44, 1, 1);
    f.layer(G.low, 1, { x: -40, y: 210 });
    for (let i = 0; i < 34; i++) { const px = 14 + i * 7 + Math.round(h2(i, 727) * 6), py = 250 + Math.round(h2(i, 728) * 14), up = Math.sin(t * 3 + i * 2) > 0; D.person(P, px, py, { who: ['nahor', 'ruth', 'enos', 'jared', 'naomi', 'abel', 'lamech'][i % 7], figure: 'crowd', dir: 1, look: 'up', hand: i % 2 ? [6, up ? -21 : -18] : null }); if (i % 9 === 4) { P.line(px + 6, py - 20, px + 6, py - 32, 0x4c3440, 1); D.fire(P, t + i, px + 6, py - 32, 2, 7, 1); f.light(px + 6, py - 30, 62, 0.8, 1); } }
  }

  // ---------------------------------------------------------------- over the bow, by night
  function paintBow(k) {
    const L = k.layer(520, 170), WD = [0xc89c84, 0x8c6864, 0x5c4850, 0x3c3444, 0x282638, 0x181a2c, 0x0e1020];
    // the boat runs away from us to its stem: two gunwales closing on one post
    for (let y = 0; y < 170; y++) for (let x = 0; x < 520; x++) {
      const p = clamp((y - 66) / 104, 0, 1), half = 14 + Math.pow(p, 0.72) * 232, d = Math.abs(x - 260), post = d < 6 + y * 0.03 && y > 8 && y < 100;
      if (post) { L.put(x, y, pick(WD, 2 + (x - 254) / 6 + (vnoise(x / 2, y / 11, 731) - 0.5) + (y < 12 ? -1.4 : 0), x, y)); continue; }
      if (y < 66 || d > half) continue;
      const rail = 9 + p * 17; if (d > half - rail) { const u = (half - d) / rail; L.put(x, y, pick(WD, u < 0.12 ? 0.4 : 1.6 + u * 2.4 + (vnoise(x / 9, y / 3, 732) - 0.5) * 1.1, x, y)); continue; }
      const rib = D.mod(p * 9, 1) < 0.16; L.put(x, y, pick(WD, 4.4 + (rib ? -1 : 0) + p * 0.8 + (D.mod((x - 260) / (0.35 + p), 22) < 1.4 ? 0.7 : 0) + (vnoise(x / 12, y / 3, 733) - 0.5), x, y));
    }
    return { L };
  }
  const swell = (x, y, t, k) => (Math.sin(x / 62 + t * 1.05 + y * 0.03) * 9 + Math.sin(x / 27 - t * 1.6 + y * 0.09) * 3.4) * k;
  function bow(f, s, A, t, v, n) {
    const B = A.bow, P = f.at(1), rough = s.track('rough', n <= 17 ? (n === 16 ? 0.1 : 0.25) : n === 20 ? 0.75 : 1, 2.4), pitch = Math.round(Math.sin(t * 1.1) * 6 * rough), roll = Math.sin(t * 0.8) * 4 * rough;
    f.camera(0);
    if (n === 16) { D.shine(f, 120, 128, { r: 9, halo: 130, cols: [0xffe8c0, 0xf0a080] }); D.drawStars(f, t, A.stars, 0.3); } else { D.overcast(f); D.drift(f, t, A.murk, 0.05, 7, { x: -60, y: 10 }); }
    f.layer(A.hills, 0.1, { x: -40, y: 88 - pitch * 0.4, tint: n === 16 ? undefined : [0.5, 0.55, 0.7] });
    const near = n <= 18 ? 0 : s.track('near', n === 19 ? 0.55 : 1, n === 19 ? 6 : 3), here = n >= 19 ? s.track('shown', 1, 2) : 0;
    const C = n === 16 ? [0xf0b8a0, 0x6c6c98, 0x3c4878, 0x283460, 0x1c2850] : [0xb4dce0, 0x4c7c90, 0x24485f, 0x163048, 0x0c1e34];
    // swells in rows, each nearer one higher
    const WALK = [296, Math.round(lerp(136, 172, near))];
    for (let r = 0; r < 9; r++) {
      const y0 = 116 + r * r * 1.5 + r * 7 - pitch * (0.4 + r * 0.08), amp = (0.3 + r * 0.17) * rough + 0.06;
      if (here > 0 && y0 > WALK[1] && !A.drawnWalk) { A.drawnWalk = true; walker(f, s, A, t, n, near, here); }
      for (let x = 0; x < 480; x++) {
        const top = y0 + swell(x + r * 71, r * 20, t, amp), crest = clamp((swell(x + 6 + r * 71, r * 20, t, amp) - swell(x - 6 + r * 71, r * 20, t, amp)) * 0.2 / amp, -1, 1);
        for (let y = Math.round(top), j = 0; y < Math.min(270, top + 40); y++, j++) { const foam = j < 2 && Math.sin(x / 9 + r * 3 + t) + crest > 0.9 - rough * 0.8, tone = foam ? 0 : j < 2 ? 1.2 : 1.8 + j / 11 + crest * 0.8; const lit = here && Math.abs(x - WALK[0] + Math.sin(y * 0.7 + t * 3) * 3) < (5 + (y - WALK[1]) * 0.42) && y > WALK[1] - 2 && bayer(x, y) < here * 0.75; if (lit && Math.sin(y * 1.1 + x * 0.06 + t * 3) > -0.1) P.glow(x, y, [1, 0.93, 0.72], 0.8); else P.put(x, y, pick(C, tone, x, y)); }
      }
    }
    if (here > 0 && !A.drawnWalk) walker(f, s, A, t, n, near, here); A.drawnWalk = false;
    const bx = -20 + Math.round(roll), by = 112 + pitch;
    f.layer(B.L, 1, { x: bx, y: by });
    // rowers on the thwarts with their backs to us, the oars out over the side
    const fear = n === 19, stroke = Math.sin(t * (n === 18 ? 2.6 : 1.8)), rowing = n <= 18;
    [['thomas', 'andrew', 206, 1.0], ['james', 'john', 224, 1.4], ['peter', 'philip', 262, 2]].forEach(([a, b, y, z], i) => {
      const wide = [66, 96, 150][i], y1 = y + pitch;
      [a, b].forEach((w, q) => { const sd = q ? 1 : -1, x = Math.round(240 + roll + sd * wide * 0.52 + (rowing ? stroke * 3 * -sd : 0)), S = z === 2 ? 2 : z > 1.2 ? 1.5 : 1.2; D.person(D.scaled(P, x, Math.round(y1 + 9 * S), S), x, Math.round(y1 + 9 * S), { who: w, figure: 'crowd', dir: fear ? -sd : n === 20 || n === 17 ? -sd : -sd, look: n === 20 && q ? 'up' : 'ahead', hand: rowing ? [6 + stroke * 2, -12] : fear ? [4, -21] : [7, -15], blink: false });
        if (rowing) { const hx = x + sd * 8 * S, hy = y1 - 5 * S, ex = x + sd * (70 + i * 26), ey = y1 + 4 - i * 6 + stroke * 9; for (let u = 0; u <= 1; u += 0.006) P.rect(lerp(hx, ex, u), lerp(hy, ey, u), 1 + i * 0.6, 2, u < 0.1 ? 0xc89c84 : 0x74585c); for (let j = -5; j < 6; j++) P.rect(ex + sd * j, ey + j * 0.4 - 2, 2, 5, 0x8c6864); } });
      for (let x = 0; x < wide * 2; x++) for (let j = 0; j < 5 + i * 3; j++) P.put(240 + roll - wide + x, y1 - 7 * z + j, j < 1 + i ? 0xa07c70 : 0x3c3444);
    });
    if (n !== 16) { P.rect(238 + roll, by + 16, 1, 6, 0x181a2c); P.rect(235 + roll, by + 22, 7, 8, 0xe8a850); P.rect(236 + roll, by + 23, 5, 6, 0xffe0a0); P.glow(238 + roll, by + 25, [1, 0.9, 0.6], 1.2); P.glow(238 + roll, by + 26, [1, 0.8, 0.4], 1.2); }
    f.light(240 + roll, 176 + pitch, 170, n === 16 ? 0.25 : 0.85, 1); f.light(240, 236, 130, 0.45, 1);
    A.rough = rough; A.walk = here ? WALK : null; A.near = near;
  }
  function walker(f, s, A, t, n, near, here) {
    const y = Math.round(lerp(134, 176, near) + Math.sin(t * 1.05) * 2), k = near > 0.8 ? 2 : near > 0.34 ? 1.5 : 1, x = 296, P = f.at(1, { reveal: here, shadow: false });
    D.person(D.scaled(P, x, y, k), x, y, { who: 'jesus', cloth: [0xffffff, 0xfff4dc, 0xd4c8c0], dir: -1, pose: near < 0.97 ? 'walk' : 'stand', frame: t * 2.6, hand: n === 20 ? [8, -16] : null, wind: Math.sin(t * 2) });
    f.light(x, y - 18 * k, 70 + near * 60, 1.1, 1);
  }

  // ---------------------------------------------------------------- at the land whither they went
  function paintLanding(k) {
    const far = k.layer(600, 110), beach = k.layer(560, 100), town = k.layer(260, 60);
    D.paintRange(far, { ridge: (x) => 66 - 40 * Math.exp(-(((x - 120) / 120) ** 2)) - 24 * Math.exp(-(((x - 420) / 100) ** 2)) + Math.sin(x / 19) * 2, cols: [0xf4c8a8, 0xc49ca0, 0x9880a0, 0x746c94], grain: 28, seed: 741, light: 1, foot: 0xf8dcb8 });
    D.paintVillage(town, { x0: 30, x1: 230, base: (x) => 54 - 3 * Math.sin(x / 40), cols: [0xffe8c4, 0xdcac90, 0xa07c84, 0x6c5c78], rows: 3, seed: 742, lit: 0.12 });
    D.paintLand(beach, { top: 170, line: (x) => 204 + 26 * ease((x - 190) / 330) * -1 + Math.sin(x / 30) * 2 + 24 * clamp((170 - x) / 170, 0, 1), bottom: 272, seed: 743, cols: [0xffecc0, 0xf0cc98, 0xcc9c80, 0x946c6c], marks: [['stone', 5, [0xfff4dc, 0xc4a090, 0x84646c]], ['ripple', 3, [0xfff4d0, 0xd8ac88]]] });
    return { far, beach, town };
  }
  function land(f, s, A, t, v) {
    const G = A.land, cast = {}, two = { scale: 2 };
    f.camera(0); D.shine(f, 214, 130, { r: 15, halo: 230 });
    f.layer(G.far, 0.2, { x: -60, y: 74 }); f.layer(G.town, 0.5, { x: 250, y: 118 });
    D.drawSea(f, t, 152, [0xfff8dc, 0xd4b8bc, 0x8ca0c0, 0x6488b4], 0.05);
    f.layer(G.beach, 1, { x: -40, y: 170 });
    const bob = Math.round(Math.sin(t * 0.9)), bx = Math.round(lerp(96, 118, ease(v / 2))), B = A.boat;
    f.layer(B.back, 1, { x: bx, y: 236 - B.h + bob });
    ['peter', 'james', 'john', 'andrew'].forEach((w, i) => { if (i === 0 && v > 2.4) return; const x = bx + 46 + i * 26, y = 236 - B.h + B.deck + 12 + bob; D.person(D.scaled(f.at(1), x, y, 2), x, y, { who: w, dir: 1, look: i === 2 ? 'up' : 'ahead', hand: i === 1 && v > 1.6 ? [8, -19] : null, smile: true, blink: (t + i) % 4 < 0.1 }); });
    f.layer(B.front, 1, { x: bx, y: 236 - B.h + bob });
    cast.ljesus = { ...two, person: 'jesus', x: v < 1.6 ? 300 : 344, y: 236, dir: v > 3.4 ? -1 : 1 };
    if (v > 2.4) cast.lpeter = { ...two, person: 'peter', x: 300, y: 242, dir: 1, look: 'ahead' };
    f.light(cast.ljesus.x, 206, 70, 0.4, 1);
    D.drawCast(f, s, A.mem, cast, { ljesus: 300, lpeter: 276 }, { fade: 0.8 });
    D.flock(f.at(1), t, 7, 84, 0x7c6c90);
  }

  D.scene({
    id: 'bread-of-life',
    textArea: 'top',
    verses: {
      '6:1': 'Across the sea of Galilee lies a green bowl in the hills. Jesus climbs to its rim from the boat.',
      '6:2': 'After him the first people come up from the water, for they have seen him heal the sick.',
      '6:3': 'He sits down on the rim with his disciples.',
      '6:4': 'It is spring, near the passover, and the grass is deep.',
      '6:5': 'He lifts up his eyes: people are pouring in until the whole bowl is full. He turns to Philip: whence shall we buy bread?',
      '6:6': 'Philip looks at the ground. Jesus already knows what he will do.',
      '6:7': 'Philip counts it over on his fingers. Two hundred pennyworth is not enough.',
      '6:8': 'Down in the deep grass, against the low sun, Andrew looks about him and beckons to someone.',
      '6:9': 'He brings a boy with a basket: five barley loaves and two small fishes.',
      '6:10': 'Make the men sit down. There was much grass in the place, and they sink into it, row behind row.',
      '6:11': 'He gives thanks, and the bread goes from hand to hand through the grass, and lights each face it comes to.',
      '6:12': 'When they are filled the disciples go stooping through the grass with baskets, so that nothing is lost.',
      '6:13': 'Twelve full baskets stand in a row.',
      '6:14': 'All the bowl is on its feet, waving. This is of a truth that prophet!',
      '6:15': 'At dusk they would make him a king. He goes up into the mountain, himself alone.',
      '6:16': 'Evening. The disciples push out in the ship; we look along it, over their shoulders.',
      '6:17': 'It grows dark, and Jesus has not come to them.',
      '6:18': 'A great wind blows. The stem climbs and falls, and they pull hard at the oars.',
      '6:19': 'Far out on the black water there is a light, and it is a man, walking toward them. They are afraid.',
      '6:20': 'He is close before the bow, and holds out his hand. It is I; be not afraid.',
      '6:21': 'And at once they are at the land, in the first sun, on a still shore.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 751, [0xffffff, 0xf8fcfc, 0xdceaf4, 0xb4d0e8], 0.45);
      const murk = k.layer(900, 90); D.paintCloud(murk, 'bars', 752, [0x3c5468, 0x2c4056, 0x1c2e44, 0x142438], 0.7);
      const hills = k.layer(600, 60); D.paintRange(hills, { ridge: D.ridge(753, 32, 14, 110, 0.4), cols: [0x9c7c98, 0x6c5c84, 0x4c4870, 0x3c3c64], grain: 26, seed: 753 });
      return { mem: {}, bowl: paintBowl(k), peak: paintPeak(k), bow: paintBow(k), land: paintLanding(k), cloud, murk, hills, boat: D.paintBoat(k, 170, false), skiff: D.paintBoat(k, 44, false), grass: paintGrass(k), stars: D.makeStars(150, 520, 120) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { bowl: 96, grass: 140, peak: 200, bow: 118, land: 152 }[where], 3);
      f.haze = 0.08; f.wash = 0.45;
      ({ bowl, grass, peak, bow, land })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'bow' && n > 16) {
        for (let i = 0; i < 90 * A.rough; i++) { const x = D.mod(h2(i, 761) * 560 - t * 210, 540) - 30, y = D.mod(h2(i, 762) * 300 + t * 120, 290) - 10; for (let j = 0; j < 9; j++) f.blend(x + j, y - j * 0.55, 0xa4c4d0, 0.26); }
        if (A.walk) { const [x, y] = A.walk, k = 0.5 + A.near * 0.5; D.shaft(f, t, x, y, 0.3 * k, { spread: 40, lean: 0, color: 0xfff4d8 }); }
      }
      if (A.where === 'bowl' && n <= 4) D.haze(f, t, 84, 124, 0xf4f4f0, 0.4, 5);
      if (A.where === 'grass') { D.haze(f, t, 130, 190, 0xffe0a0, 0.16, 4); D.particles(t, 0.1, 5, (i, age, u) => f.add(h2(i, 763) * 480 + Math.sin(age + i) * 8, 230 - age * 14 - h2(i, 764) * 60, 0.7 * Math.sin(u * 3.1), 0.54 * Math.sin(u * 3.1), 0.24 * Math.sin(u * 3.1))); }
    },
  });
})(globalThis.Diorama);
