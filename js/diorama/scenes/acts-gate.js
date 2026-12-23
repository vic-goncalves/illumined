// Acts 3. Two bronze doors as high as a house, burning in the afternoon sun, and a man sitting on the steps under them. A long porch of columns
// with bars of evening light across its floor. A dry hill with one dead tree on it, until the rain comes.
// Its own: the great doors that open, the leap, and rain that turns a whole hill green.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, acts: K } = D;
  const pick = K.pick;
  D.PEOPLE.actsLame = { ...D.PEOPLE.lamech2, cloth: [0xd8b078, 0xa87c54, 0x74543c] };
  const SKIES = {
    ninth: { cols: [0x3c78b8, 0x74a8cc, 0xb4d0d0, 0xf0e4c0, 0xfff0c0], amb: [0.94, 0.88, 0.86] },
    gold: { cols: [0x4c80b4, 0x98b4c0, 0xe4d4b0, 0xfce0a0, 0xfff0b8], amb: [1, 0.9, 0.8] },
    late: { cols: [0x3c4c84, 0x9c7c94, 0xe8a47c, 0xfcc878, 0xffe8a4], amb: [0.88, 0.76, 0.78] },
    ember: { cols: [0x2c2858, 0x74486c, 0xc46c5c, 0xf4a05c, 0xffd080], amb: [0.76, 0.6, 0.68] },
    stars: { cols: [0x070c2c, 0x101c4c, 0x203468, 0x385080, 0x5c7098], amb: [0.46, 0.52, 0.8] },
    drought: { cols: [0x9c7448, 0xc89858, 0xe8bc74, 0xf8d898, 0xfcecc0], amb: [1, 0.86, 0.72] },
    rain: { cols: [0x3c5064, 0x5c7884, 0x8ca4a4, 0xbccabc, 0xe4ecd0], amb: [0.8, 0.9, 0.9] },
    fresh: { cols: [0x4c9cd0, 0x84c4dc, 0xc0e4dc, 0xf4f4cc, 0xfffcd4], amb: [1.04, 1.04, 0.94] },
    storm: { cols: [0x0c0c18, 0x1c1c2c, 0x342c3c, 0x5c3c44, 0x945844], amb: [0.5, 0.44, 0.52] },
  };
  const place = (n) => (n <= 310 ? 'gate' : [313, 318, 319, 320, 321, 322, 323, 324, 325].includes(n) ? 'hill' : 'porch');
  const sky = (n) => (n <= 302 ? 'ninth' : n <= 310 ? 'gold' : n === 313 || n === 325 ? 'stars' : n === 318 ? 'drought' : n === 319 ? 'rain' : n <= 321 ? 'fresh' : n === 322 ? 'late' : n === 323 ? 'storm' : n === 324 ? 'late' : n <= 312 ? 'late' : 'ember');

  // ---- the gate
  const G = { x0: 166, x1: 314, top: 34, foot: 178 };
  function paintGate(k) {
    const S = [0xfff4d8, 0xf0d4b0, 0xd0a898, 0xa88490, 0x7c6484, 0x54486c], L = k.layer(480, 270), leaf = k.layer(74, 144), court = k.layer(170, 150);
    K.masonry(L, { y1: 213, cols: S, course: 17, wide: 42, seed: 901, hole: K.box(G.x0, G.top, G.x1, 181), rim: 0, shade: (x, y) => 0.9 + clamp((240 - x) / 190, -0.4, 1.2) + (y < 40 ? (40 - y) / 44 : 0) });
    // the frame round it: two broad pilasters and a deep lintel with a gold vine on it
    for (const [x0, x1] of [[G.x0 - 26, G.x0], [G.x1, G.x1 + 26]]) for (let y = 10; y < 180; y++) for (let x = x0; x < x1; x++) { const u = (x - x0) / 26; L.put(x, y, pick(S, 0.2 + u * 1.5 + Math.cos(u * 25) * 0.4 + (y < 40 ? -0.2 : 0) + (y % 34 === 0 ? 0.7 : 0), x, y)); }
    for (let y = 6; y < G.top; y++) for (let x = G.x0 - 34; x < G.x1 + 34; x++) { const vine = Math.abs(y - 20 - Math.sin(x / 7) * 5) < 1.4 || Math.hypot(D.mod(x, 22) - 11, y - 20 - Math.sin((x - D.mod(x, 22) + 11) / 7) * -4) < 3.4; L.put(x, y, vine ? (y < 19 ? 0xffe494 : 0xe0a04c) : pick(S, y < 9 ? 0 : y > G.top - 4 ? 2.4 : 0.9 + (y - 9) / 20, x, y)); }
    // curved steps
    for (let r = 0; r < 10; r++) { const w = 100 + r * 9; for (let x = 240 - w; x < 240 + w; x++) { const y = 178 + r * 6 + Math.round((1 - ((x - 240) / w) ** 2) * 5) - 3; for (let q = 0; q < 7; q++) L.put(x, y + q, pick(S, (q < 2 ? 0.2 : 2.3 + q * 0.12) + Math.abs(x - 240) / w * 0.8 + ((x + r * 17) % 38 === 0 && q > 1 ? 0.6 : 0), x, y)); } }
    const floor = k.layer(480, 60);
    K.paving(floor, { y0: 0, cols: S, rows: 5, wide: 36, seed: 903, shade: (x, p) => 0.7 + Math.abs(x - 240) / 260 + p * 0.5 });
    // one leaf of the door: bronze, in panels, each with a palm or a rosette on it
    const B = [0xfff0b0, 0xfcc868, 0xe09848, 0xb06c3c, 0x7c4838, 0x4c2c30];
    for (let y = 0; y < 144; y++) for (let x = 0; x < 74; x++) {
      const px = (x - 5) % 34, py = (y - 5) % 35, c = Math.floor((x - 5) / 34), r = Math.floor((y - 5) / 35), edge = x < 5 || y < 5 || px < 3 || py < 3 || x > 70 || y > 142;
      let tone = 1.7 + x / 74 * 0.6 + y / 144 * 0.9 + (vnoise(x / 9, y / 9, 904) - 0.5) * 0.7;
      if (edge) { tone -= 0.9; if (px === 2 || py === 2) tone += 1.8; if ((x % 12 === 2) && (y % 12 === 2)) tone = 0; }
      else {
        const dx = px - 18, dy = py - 18, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        if ((c + r) % 2) { if (d < 11) tone += Math.cos(a * 8) * 1.1 - 0.7 + (d < 3 ? -1 : 0); else if (d < 12.5) tone -= 1.2; }
        else { if (Math.abs(dx) < 1.3 && dy > -4) tone -= 1.5; for (let q = -3; q <= 3; q++) { const fx = q * 3.6, fy = -8 + Math.abs(q) * 1.2 + (dx / (fx || 1)) ** 2 * (Math.abs(q) * 1.2); if (q && Math.sign(dx) === Math.sign(q) && Math.abs(dx) <= Math.abs(fx) && Math.abs(dy - fy) < 1.2) tone -= 1.4; } if (!Math.round(dx) && dy <= -4 && dy > -13) tone -= 1.4; }
        if (py > 32 || px > 32) tone -= 0.8;
      }
      leaf.put(x, y, pick(B, tone, x, y));
    }
    // what stands behind them: an inner court, and the house of God shining
    for (let y = 100; y < 150; y++) for (let x = 0; x < 170; x++) court.put(x, y, pick(S, 0.2 + (y - 100) / 40 + ((y - 100) % 8 === 0 ? 0.5 : 0), x, y));
    K.jerusalem(court, 85, 134, 1.2, [0xfffbe8, 0xf8e4bc, 0xe0b89c, 0xb48c88]);
    return { L, floor, leaf, court };
  }
  function doors(f, H, open) {
    const P = f.at(1), w = Math.max(9, Math.round(74 * (1 - open * 0.86)));
    for (let y = 0; y < 144; y++) for (let x = 0; x < w; x++) {
      const src = Math.floor(x / w * 74), skew = Math.round((x / w) * open * 9), at = (y * 74 + src) * 1;
      const c = H.px[at]; if (c === undefined) continue;
      P.put(G.x0 + x, G.top + y + skew * (y < 72 ? 1 : -1) * Math.abs(y - 72) / 72, c); P.put(G.x1 - 1 - x, G.top + y + skew * (y < 72 ? 1 : -1) * Math.abs(y - 72) / 72, c);
    }
  }
  function gate(f, s, A, t, v, n) {
    const H = A.gate, P = f.at(1), open = s.track('gateOpen', n === 301 || n === 302 ? 0.12 : n < 308 ? 0.3 : 1, 3), cast = {}, L = 208;
    f.camera(0); f.sunAt = [420, 40, 1];
    f.layer(H.court, 1, { x: 155, y: 34 });
    f.light(240, 130, 100, open * 0.8, 1);
    f.layer(H.floor, 1, { y: 210 }); f.layer(H.L, 1); doors(f, H, open);
    A.open = open;
    if (n <= 307) f.light(240, 100, 130, 0.3, 1);
    for (let i = 0; i < 6; i++) { const a = t * 0.5 + i * 1.05; D.bird(P, Math.round(240 + Math.cos(a) * (120 + i * 12)), Math.round(66 + Math.sin(a * 1.3) * 22 + i * 5), { frame: t * 3 + i, dir: Math.sin(a) > 0 ? -1 : 1, color: 0xfffaf0 }); }
    const sit = 222, mat = n >= 303 || v > 3.4;
    if (n >= 302 && mat) { P.ellipse(L, sit + 4, 26, 5, 0x9c5c4c); P.ellipse(L, sit + 3, 24, 4, 0xd08860); for (let i = -20; i < 22; i += 6) P.rect(L + i, sit + 1, 2, 4, 0xf0c090); }
    if (n >= 303) { P.ellipse(L + 24, sit + 9, 6, 3, 0x6c4438); P.ellipse(L + 24, sit + 7, 5, 2, 0xb87c54); if (n >= 309) P.glow(L + 24, sit + 7, [0.9, 0.8, 0.6], 0.8); }
    const two = K.two;
    if (n <= 307) {
      const near = n >= 303;
      cast.gpeter = two({ person: 'peter', x: n === 301 ? K.go(v, 330, 292) : n === 302 ? 292 : n === 303 ? K.go(v, 292, 266) : 250, y: Math.round(s.track('gpY', n === 301 || n === 302 ? 246 : 236, 1.6)), dir: -1, look: near && n > 303 ? 'down' : 'ahead', hand: n === 306 && v > 0.8 ? [10, -12] : n === 307 ? [9, -13] : n === 304 && v > 0.6 ? [8, -15] : null });
      cast.gjohn = two({ person: 'john', x: n === 301 ? K.go(v, 366, 324) : n === 302 ? 324 : n === 303 ? K.go(v, 324, 298) : 284, y: 242, dir: -1, look: n > 303 ? 'down' : 'ahead', hand: n === 306 && v > 1.6 ? [8, -12] : null });
    }
    if (n === 302) {
      const x = v < 0.3 ? 60 : L, drop = clamp((v - 5) / 1.2, 0, 1);
      cast.b1 = two({ person: 'cainan', x: x - 30, y: sit + 8, dir: 1, hand: [8, -10] }); cast.b2 = two({ person: 'eliezer', x: x + 30, y: sit + 8, dir: v < 4.6 ? 1 : -1, hand: [8, -10], backward: false });
      cast.glame = two({ person: 'actsLame', x, y: Math.round(sit + 2 - 16 * (1 - drop)), dir: 1, pose: 'sit', look: 'down' });
    } else if (n >= 303 && n <= 306) cast.glame = two({ person: 'actsLame', x: L, y: sit + 2, dir: 1, pose: 'sit', look: n === 304 || n >= 305 ? 'up' : 'ahead', hand: n === 303 || n === 305 ? [9, -10 - (v > 1 ? 2 : 0)] : null });
    else if (n === 307) cast.glame = two({ person: 'actsLame', x: v > 2.4 ? L + 8 : L, y: sit + (v > 2.4 ? 6 : 2), dir: 1, pose: v < 1 ? 'sit' : v < 2.4 ? 'kneel' : 'stand', look: v > 3 ? 'down' : 'up', hand: [9, -14] });
    else if (n === 308) {
      // up the steps and in at the door, leaping
      const u = clamp((v - 0.4) / 6, 0, 1), x = Math.round(lerp(L + 8, 240, u)), y = Math.round(lerp(sit + 6, 180, u)), hop = Math.abs(Math.sin(v * 3.4)) * 15;
      const who = [['gjohn2', 'john', 284, 242, 0.7], ['gpeter2', 'peter', 250, 236, 0.4]];
      for (const [key, person, x0, y0, lag] of who) { const q = clamp((v - lag - 1) / 6, 0, 1); cast[key] = { person, scale: 2, x: Math.round(lerp(x0, key === 'gpeter2' ? 266 : 292, q)), y: Math.round(lerp(y0, 184, q)), dir: -1, look: 'ahead', pose: q > 0 && q < 1 ? 'walk' : 'stand' }; }
      D.person(D.scaled(P, x, Math.round(y - hop), 2), x, Math.round(y - hop), { who: 'actsLame', dir: v % 3 < 1.5 ? 1 : -1, pose: hop > 5 ? 'walk' : 'stand', frame: t * 6, hand: [7, -23], look: 'up', smile: true });
      f.light(x, y - 24, 70, 0.6, 1);
    }
    if (n >= 309) {
      const hop = Math.abs(Math.sin(t * 3)) * 8;
      D.person(D.scaled(P, 240, Math.round(182 - hop), 2), 240, Math.round(182 - hop), { who: 'actsLame', dir: Math.sin(v * 0.8) >= 0 ? 1 : -1, frame: t * 5, pose: hop > 4 ? 'walk' : 'stand', hand: [7, -23], look: 'up', smile: true });
      K.crowd(f, s, A, 'saw', 26, [[110, 234, 80, 24], [360, 234, 90, 26], [170, 246, 60, 12], [310, 248, 60, 12]], (i) => ({ dir: i % 4 === 1 || i % 4 === 3 ? -1 : 1, look: n === 310 && i % 3 === 0 ? 'down' : 'up', hand: n === 309 ? (i % 3 === 0 && v > 0.6 ? [7, -18] : null) : i % 4 === 2 && v > 0.8 ? [8, -9] : i % 3 === 1 ? [4, -18] : null }));
      f.light(240, 150, 90, 0.4, 1); if (n === 310) f.light(L, 228, 50, clamp(v, 0, 1), 1);
    }
    if (n >= 303 && n <= 307) f.light(L + 16, 206, 80, 0.25 + (n >= 306 ? 0.35 : 0), 1);
    A.heal = s.track('heal', n === 306 || n === 307 ? 1 : 0, 2);
    K.cast(f, s, A, cast);
  }

  // ---- Solomon's porch: columns running away to a bright end, the court open on the right
  const Z = Array.from({ length: 9 }, (_, i) => 1 + i * 0.62), HY = 150;
  function paintPorch(k) {
    const L = k.layer(480, 270), S = [0xffecbc, 0xf4c890, 0xd4987c, 0xa07078, 0x6c5070, 0x44385c, 0x2a2444, 0x1a1830];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const dx = x - 240, zf = y > HY ? 104 / (y - HY) : y < HY ? 176 / (HY - y) : 99, zw = 212 / Math.max(1, Math.abs(dx));
      const far = Math.min(zf, zw) > 6.2;
      if (far) continue;                                             // the bright end of it
      if (zf < zw && y > HY) {                                       // floor, with bars of light from the right
        const u = dx * zf, bar = D.mod(zf - 1 - (212 - u) / 520, 0.62) / 0.62, lit = bar > 0.24 && bar < 0.86, q = D.mod(zf * 6, 1) < 0.06 * Math.min(zf, 3) || D.mod(u / 38 + Math.floor(zf * 6) * 0.5, 1) < 0.035 * zf;
        L.put(x, y, pick(S, (lit ? 0.3 : 3.7) + (212 - u) / 424 * (lit ? 1.5 : 0.8) + (q ? 0.7 : 0) + (h2(Math.floor(u / 38 + Math.floor(zf * 6) * 0.5), Math.floor(zf * 6)) - 0.5) * 0.7, x, y));
      } else if (zf < zw) {                                          // ceiling of cedar beams
        const u = dx * zf, b = D.mod(zf - 1, 0.31) / 0.31; L.put(x, y, pick([0xd89864, 0xa86850, 0x744648, 0x4c3044, 0x30213a, 0x1e182e], 2.4 + (b < 0.3 ? -0.8 : 0.9) + (D.mod(u / 53, 1) < 0.12 ? -0.6 : 0) - (u + 212) / 424 * 0.8 + (zf < 1.3 ? 0.8 : 0) - (zf > 3 ? 0.5 : 0), x, y));
      } else if (dx < 0) {                                           // the wall on the left, courses running in
        const h = (y - HY) * zw, c = Math.floor((h + 400) / 24), bar = D.mod(zw - 1 - 0.8, 0.62) / 0.62, lit = bar > 0.3 && bar < 0.8 && h > -30 && h < 104; L.put(x, y, pick(S, (lit ? 1.6 : 4.2) - (zw > 2 ? 0.6 : 0) + (D.mod(h + 400, 24) < 1.4 * zw || D.mod(zw * 5 + c * 0.5, 1) < 0.05 ? 0.7 : 0) + (h2(Math.floor(zw * 5 + c * 0.5), c) - 0.5) * 0.7, x, y));
      }
    }
    for (let i = Z.length - 1; i >= 0; i--) for (const d of [-1, 1]) { const z = Z[i], x = 240 + d * 200 / z; if (i === 0 && false) continue; K.column(L, { x: Math.round(x), w: 40 / z, top: HY - 170 / z, foot: HY + 108 / z, cols: S, light: 1, dark: d < 0 ? 1.2 : 1.9 - (i > 3 ? 0.8 : 0) }); }
    const out = k.layer(240, 200);
    K.jerusalem(out, 116, 176, 1.1, [0xffe4b0, 0xf0bc8c, 0xc48c80, 0x8c6878], { gold: [0xfffbe4, 0xffe0a8, 0xe8ac7c, 0xb47c74] });
    for (let y = 176; y < 200; y++) for (let x = 0; x < 240; x++) out.put(x, y, pick([0xffe4b0, 0xf0bc8c, 0xc48c80], (y - 176) / 14, x, y));
    const end = k.layer(90, 40);
    D.paintRange(end, { ridge: (x) => 9 + Math.sin(x / 13) * 3 - x * 0.04, cols: [0xe4b090, 0xb88480, 0x8c6478, 0x6c5070], grain: 14, seed: 911 });
    return { L, out, end };
  }
  const RINGS = [[150, 206, 70, 18], [320, 206, 70, 18], [120, 232, 70, 22], [356, 232, 70, 22], [240, 196, 90, 10]];
  function porch(f, s, A, t, v, n) {
    const P = f.at(1), cast = {}, X = 240;
    f.camera(0); f.sunAt = [470, 60, 1];
    D.shine(f, 452, 118, { r: 13, halo: 150 });
    f.layer(A.porch.out, 0.2, { x: 268, y: 2 });
    f.layer(A.porch.end, 0, { x: 196, y: 128 });
    f.layer(A.porch.L, 1);
    f.light(240, 150, 70, 0.7, 1);
    const run = n === 311 ? v : 9;
    K.crowd(f, s, A, 'porchers', 44, RINGS, (i) => { if (i / 44 * 3 > run + 0.4) return null; const g = i % 5; return { dir: g === 0 || g === 2 ? 1 : g === 4 ? (i % 2 ? 1 : -1) : -1, look: n === 317 && i % 2 ? 'down' : 'ahead', pose: n === 326 && v > 1 && i % 3 === 0 ? 'kneel' : 'stand',
      hand: n === 311 && i % 4 === 0 ? [7, -17] : n === 314 && i % 3 === 0 && v > 0.8 ? [4, -20] : n === 315 && i % 5 === 1 ? [4, -14] : n === 326 && i % 3 === 0 && v > 1.4 ? [5, -14] : null }; });
    const two = K.two;
    cast.ppeter = two({ person: 'peter', x: n === 311 ? 214 : n === 316 ? 232 : X - 16, y: 240, dir: n === 312 ? (v % 4 < 2 ? 1 : -1) : n === 314 || n === 317 ? -1 : 1, hand: n === 311 ? null : n === 312 ? [8, -13] : n === 314 ? [9, -16] : n === 315 ? [6, -22] : n === 316 ? [9, -17] : n === 317 ? [6, -13] : [8, -18], look: n === 315 ? 'up' : 'ahead' });
    cast.pjohn = two({ person: 'john', x: n === 311 ? 266 : 286, y: 246, dir: -1, look: n === 315 ? 'up' : 'ahead', hand: n === 315 && v > 1 ? [6, -20] : null });
    cast.plame = two({ person: 'actsLame', x: n === 311 ? 240 : n === 316 ? (v > 0.4 ? 266 : 252) : 256, y: 238, dir: n === 316 ? (v > 1.6 ? 1 : -1) : -1, hand: n === 311 || n === 312 ? [8, -14] : n === 316 && v > 1.6 ? [7, -21] : null, smile: true, look: 'ahead' });
    K.cast(f, s, A, cast);
    f.light(n === 316 ? 264 : X, 212, 84, 0.5 + (n === 316 || n === 315 ? 0.4 : 0), 1);
    A.name = s.track('name', n === 315 || n === 316 || n === 326 ? 1 : 0, 2);
  }

  // ---- the hill
  const LINE = (x) => 206 - 30 * Math.exp(-(((x - 330) / 150) ** 2)) + 16 * Math.exp(-(((x - 60) / 90) ** 2)) + Math.sin(x / 27) * 2;
  function paintHill(k) {
    const range = (cols, foot) => { const L = k.layer(560, 150); D.paintRange(L, { ridge: D.ridge(921, 50, 34, 110, 0.5), cols, foot, grain: 24, seed: 921, light: -1 }); return L; };
    const land = (cols, marks) => { const L = k.layer(560, 120); D.paintLand(L, { top: 150, line: (x) => LINE(x - 40), bottom: 272, seed: 922, swell: 1.4, cols, marks }); return L; };
    return {
      farDry: range([0xe8c090, 0xc89470, 0xa47064, 0x80585c], 0xf8dca8), farWet: range([0xb0d0c0, 0x7cacac, 0x588c98, 0x40708a], 0xd8ecc8),
      dry: land([0xf0cc90, 0xd8a870, 0xb48058, 0x8c5c4c, 0x684444], [['crack', 9, [0xf8dca8, 0x9c6850, 0x5c3c40]], ['stone', 2, [0xfff0d0, 0xc89c7c, 0x74505c]]]),
      wet: land([0xc4dc78, 0x90bc58, 0x60944c, 0x3c7044, 0x28503c], [['grass', 15, [0xe8f498, 0x8cc458, 0x34683c]], ['grass', 2.4, [0xfff0f0, 0xf0a0b0, 0x5c8048]], ['grass', 1.6, [0xfff0a0, 0xf0c040, 0x5c8048]]]),
      bare: K.bare(k, 923, 150, 9, [0xc89878, 0x5c3c44]), leaf: D.paintPlant(k, 'oak', 924, 1.55, [0xe4f08c, 0xa8d05c, 0x6ca44c, 0x44804c, 0x2c5c44]),
      cloud: (() => { const L = k.layer(900, 90); D.paintCloud(L, 'cumulus', 925, [0x9cacb0, 0x788c98, 0x5c7080, 0x445668], 0.95); return L; })(),
    };
  }
  function hill(f, s, A, t, v, n) {
    const H = A.hill, P = f.at(1), green = s.track('green', n === 318 || n === 323 ? 0 : n === 319 ? clamp((v - 1.6) / 5, 0, 1) : 1, n === 319 ? 0.4 : 2), cast = {}, TX = 344, on = (x, d = 6) => Math.round(LINE(x) + d);
    f.camera(0); A.rain = s.track('rain', n === 319 ? 1 : 0, 1.4);
    if (n === 313 || n === 325) D.drawStars(f, t, A.stars, 1); else if (n === 319 || n === 323) D.overcast(f); else D.shine(f, n === 322 || n === 324 ? 90 : 120, n === 322 || n === 324 ? 132 : 58, { r: 12, halo: 150 });
    if (n === 325) for (let i = 0; i < 160; i++) { const x = h2(i, 926) * 480, y = h2(i, 927) * 150, k = clamp(v - 0.4 - h2(i, 928) * 3, 0, 1); if (k > bayer(i, 3)) f.blendSky(x, y, 0xfff8e0, 0.9 * (0.7 + 0.3 * Math.sin(t * 3 + i))); }
    if (n === 319) D.drift(f, t, H.cloud, 0.1, 6, { y: 0 });
    f.layer(H.farDry, 0.2, { x: -40, y: 96 }); f.layer(H.farWet, 0.2, { x: -40, y: 96, reveal: green, seed: 3 });
    f.layer(H.dry, 1, { x: -40, y: 150 }); f.layer(H.wet, 1, { x: -40, y: 150, reveal: green, seed: 5 });
    if (green < 0.98) f.layer(H.bare, 1, { x: TX - Math.round(H.bare.w / 2), y: on(TX, 4) - H.bare.h, reveal: clamp((1 - green) * 3, 0, 1), seed: 8 });
    if (green > 0.3) { const g = clamp((green - 0.3) / 0.6, 0, 1); f.layer(H.leaf, 1, { x: TX - Math.round(H.leaf.w / 2), y: on(TX, 5) - H.leaf.h, reveal: g, seed: 8 }); }
    if (green > 0.7) D.windGrass(P, t, [0, 480, 210, 266], [0xf0f8a8, 0xa4cc64], { count: 110, seed: 929, on: (x, y) => y > LINE(x) + 8 });
    const two = K.two;
    if (n === 313) { [['abraham', 'abram', 206, 0], ['isaac', 'isaac', 244, 4], ['jacob', 'jacob', 282, 2]].forEach(([key, person, x, d], i) => { cast[`f_${key}`] = two({ person, old: i < 2, x, y: 238 + d, dir: i === 2 ? -1 : 1, pose: 'sit', look: v > 1 + i * 0.6 ? 'up' : 'ahead' }); }); D.fire(P.as('fire'), t, 262, 246, 6, 14, 1); f.light(262, 236, 120, 1, 1); }
    if (n === 318) { cast.isaiah = two({ person: 'jared', x: 226, y: 232, dir: 1, look: v > 2 ? 'up' : 'down', held: (Q, x, y, d) => { Q.rect(x - 8, y - 2, 18, 5, 0xfff0d0); Q.rect(x - 9, y - 3, 3, 7, 0xd8a870); Q.rect(x + 9, y - 3, 3, 7, 0xd8a870); } }); f.light(226, 206, 70, 0.4, 1); }
    if (n === 319) cast.wet = { person: 'actsLame', x: 226, y: on(226, 14), dir: 1, look: 'up', hand: v > 1.4 ? [7, -18] : null };
    if (n === 320 || n === 321) { [['ra', 'ruth', 214, 14], ['rb', 'cainan', 230, 18], ['rc', 'samuel', 246, 12]].forEach(([key, person, x, d], i) => { cast[key] = { person, x, y: on(x, d), dir: 1, look: n === 321 || v > 1 ? 'up' : 'ahead', pose: n === 321 && v > 1 + i * 0.5 ? 'kneel' : 'stand' }; }); f.light(230, on(230) - 10, 60, 0.4, 1); }
    if (n === 322) { cast.moses = two({ person: 'moses', x: 268, y: 226, dir: -1, hold: 'staff', hand: v > 1.4 ? [9, -17] : null }); K.crowd(f, s, A, 'tribes', 30, [[60, 236, 90, 30], [140, 240, 80, 30], [190, 250, 60, 16]], { dir: 1, look: 'up' }); f.light(268, 200, 70, 0.5, 1); }
    if (n === 323) { cast.deaf = { person: 'cain', x: K.go(v, 150, 40), y: on(150, 16), dir: -1, look: 'down' }; K.crowd(f, s, A, 'tribes', 30, [[250, 240, 60, 20], [300, 236, 60, 24], [220, 250, 50, 14]], { dir: -1, look: 'ahead' }); f.light(270, 226, 70, 0.8, 1); }
    if (n === 324) ['samuel', 'nathan', 'elijah', 'elisha', 'jonah', 'jared', 'enoch'].forEach((who, i) => { const x = 270 - i * 33, person = D.PEOPLE[who] ? who : 'jared'; const on2 = v > i * 0.5; if (on2) { cast[`pr_${i}`] = { person, x, y: on(x, 9 + (i % 3) * 5), dir: 1, hold: i % 2 ? undefined : 'staff', hand: i % 2 ? [8, -16] : null }; f.light(x, on(x) - 10, 26, 0.5, 1); } });
    if (n === 325) { cast.abram2 = two({ person: 'abram', old: true, x: 236, y: 230, dir: -1, look: 'up', hand: v > 1.4 ? [6, -20] : null }); f.light(236, 204, 70, 0.9, 1); }
    K.cast(f, s, A, cast);
  }

  K.scene({
    id: 'acts-gate',
    verses: {
      '3:1': 'Three in the afternoon. Peter and John climb to the temple, to a gate whose bronze doors burn in the sun.',
      '3:2': 'Two friends carry in a man who has never walked, and set him down on the steps, as they do every day.',
      '3:3': 'He sees the two of them going by, and holds out his hand for money.',
      '3:4': 'They stop. Peter looks straight at him: look at us.',
      '3:5': 'He looks up and waits for a coin.',
      '3:6': 'Peter opens his empty hand. No silver, no gold; but get up, in the name of Jesus Christ, and walk.',
      '3:7': 'He takes him by the right hand and lifts, and the man’s feet hold him.',
      '3:8': 'The great doors swing wide, and he goes up the steps and in, walking and leaping.',
      '3:9': 'Everyone in the court turns and points at him.',
      '3:10': 'An empty mat and a bowl lie on the steps. Isn’t this the man who sat there?',
      '3:11': 'In Solomon’s porch he holds on to Peter and John, and people come running between the columns.',
      '3:12': 'Peter turns to one side and the other. Why stare at us, as if we had done it?',
      '3:13': 'Abraham, Isaac and Jacob sit at a fire under the stars. Their God has done this, for Jesus.',
      '3:14': 'Peter points at the crowd: you refused him, and asked for a murderer.',
      '3:15': 'You killed the giver of life, and God raised him. John’s hand goes up too: we saw.',
      '3:16': 'The man steps out into the light and stands there, well and whole, for everyone to see.',
      '3:17': 'Peter’s voice drops. Brothers, I know you didn’t understand. Heads go down.',
      '3:18': 'On a dry hill beside a dead tree a prophet reads from his scroll: the Christ must suffer.',
      '3:19': 'Turn back, and he will wash it all away. Rain comes, and the hill turns green.',
      '3:20': 'The sun breaks out. Three people under the new leaves look up.',
      '3:21': 'They kneel in the grass and wait, till the day when everything is made new.',
      '3:22': 'Moses stands before the tribes: God will raise you up a prophet like me. Listen to him.',
      '3:23': 'One man will not listen, and walks away by himself into the dark, over dead ground.',
      '3:24': 'Samuel, and all the prophets after him, come up the hill one behind another.',
      '3:25': 'Abraham looks up, and the sky fills with stars. In your child all the families of the earth will be blessed.',
      '3:26': 'God sent him first to you. In the red light between the columns, people go down on their knees.',
    },
    skies: SKIES, sky, place,
    places: { gate: { horizon: 180, draw: gate }, porch: { horizon: 170, draw: porch }, hill: { horizon: 160, draw: hill } },
    setup(k) {
      const g = paintGate(k); g.px = [];
      const L = g.leaf; for (let y = 0; y < 144; y++) for (let x = 0; x < 74; x++) g.px[y * 74 + x] = [0, 1, 2].map((c) => L.alb[(y * L.w + x) * 3 + c]);
      return { gate: g, porch: paintPorch(k), hill: paintHill(k) };
    },
    post(f, s, A, t, v, n, where) {
      if (where === 'gate') { D.shaft(f, t, 300, 236, 0.35, { spread: 80, lean: 90, color: 0xffe8b0 }); if (A.heal > 0.02) D.shaft(f, t, 212, 230, A.heal * 0.8, { spread: 26, lean: 20, color: 0xfff4cc }); }
      if (where === 'porch') { for (let i = 0; i < 4; i++) D.shaft(f, t, 330 - i * 62, 262 - i * 26, 0.34, { spread: 18, lean: 120, color: 0xffd494 }); if (A.name > 0.02) D.shaft(f, t, n === 316 ? 266 : 240, 244, A.name * 0.5, { spread: 34, lean: 50, color: 0xffecc0 }); }
      if (where === 'hill' && (n === 318 || n === 323)) for (let i = 0; i < 60; i++) { const x = D.mod(h2(i, 934) * 520 + t * (40 + h2(i, 935) * 50), 520) - 20, y = 196 + h2(i, 936) * 70 + Math.sin(t * 2 + i) * 3; for (let j = 0; j < 8; j++) f.blend(x + j, y, n === 318 ? 0xffe8c0 : 0xa08078, 0.5 * (1 - j / 8)); }
      if (where === 'hill' && A.rain > 0.02) for (let i = 0; i < 220 * A.rain; i++) { const x = D.mod(h2(i, 931) * 540 - t * 40, 520) - 20, y = D.mod(h2(i, 932) * 290 + t * (230 + h2(i, 933) * 60), 290) - 10; for (let j = 0; j < 7; j++) f.blend(x - j * 0.2, y + j, 0xe4f4f4, 0.34); }
    },
  });
})(globalThis.Diorama);
