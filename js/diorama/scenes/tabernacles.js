// John 7. An autumn vineyard, its red rows running away to a watchtower. The roofs of Jerusalem by night, every one with a lit booth of
// branches on it, and one man passing in the dark street below. The great steps of the temple, filling the frame, at every hour. A river
// that starts at the city and runs down through the desert, greening it. The council in its half ring. Its own: the river.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const placeOf = (n) => (n <= 9 ? 'vines' : n <= 13 || n === 53 ? 'booths' : n === 38 || n === 39 ? 'river' : n === 42 ? 'bethlehem' : n >= 45 ? 'council' : 'stairs');

  D.PEOPLE.taberRuler = { ...D.PEOPLE.haran, cloth: [0x9c80b8, 0x604c84, 0x382c58] };
  D.PEOPLE.taberElder = { ...D.PEOPLE.bethuel, cloth: [0xd89070, 0x984c4c, 0x582c3c] };
  D.PEOPLE.taberPriest = { ...D.PEOPLE.noah, cloth: [0xf8f0e4, 0xd0c4c8, 0x9488a0] };
  D.PEOPLE.taberGuard = { ...D.PEOPLE.lot, cloth: [0x8ca4b4, 0x546c84, 0x344458] };
  const WHITE = [0xffffff, 0xd4ccd8], STEEL = [0xe4e8f0, 0x8c98b0], WHO = ['nahor', 'ruth', 'enos', 'jared', 'naomi', 'abel', 'hagar', 'lamech', 'joanna', 'cainan'];

  const SKIES = {
    autumn: { cols: [0x4c84b8, 0x88b0c8, 0xc8ccc0, 0xf4dca8, 0xffeebc], amb: [1, 0.94, 0.84] },
    night: { cols: [0x080c24, 0x121a40, 0x20305c, 0x3c4c74, 0x6c7088], amb: [0.42, 0.44, 0.66] },
    noon: { cols: [0x2068b0, 0x4490cc, 0x7cb8dc, 0xb4d8e4, 0xe0ecdc], amb: [0.98, 0.94, 0.94] },
    low: { cols: [0x4c5c9c, 0x9084a8, 0xdca498, 0xffc880, 0xffe8a4], amb: [0.92, 0.76, 0.72] },
    dawn: { cols: [0x34508c, 0x7c80ac, 0xd4a4a4, 0xffc894, 0xffecb4], amb: [0.88, 0.78, 0.8] },
    desert: { cols: [0x5c7cac, 0xa0a4b4, 0xe4c0a4, 0xffdca0, 0xfff0c0], amb: [1, 0.9, 0.8] },
    star: { cols: [0x060a20, 0x0c1638, 0x182c58, 0x304874, 0x586c88], amb: [0.44, 0.5, 0.76] },
    hall: { cols: [0x140c18, 0x1c1020, 0x241428, 0x2c1830, 0x341c38], amb: [0.52, 0.42, 0.52] },
  };
  const skyOf = (n) => ({ vines: 'autumn', booths: 'night', river: 'desert', bethlehem: 'star', council: 'hall', stairs: n <= 24 ? 'noon' : n <= 36 ? 'low' : 'dawn' })[placeOf(n)];

  // ---------------------------------------------------------------- the vineyard in autumn
  const VPX = 316, VPY = 122;
  function paintVines(k) {
    const far = k.layer(600, 80), L = k.layer(560, 160), near = k.layer(620, 120), LF = [0xffd078, 0xf08c48, 0xcc4c3c, 0x8c3040, 0x54263c];
    D.paintRange(far, { ridge: D.ridge(901, 38, 20, 110, 0.45), cols: [0xd4dce0, 0xa4b8c8, 0x8098b4, 0x687fa0], grain: 26, seed: 901, foot: 0xf0e4c8 });
    for (let y = 0; y < 160; y++) for (let x = 0; x < 560; x++) { const wy = y + 112, sx = x - 40, top = VPY + Math.sin(sx / 70) * 4 - 5; if (wy < top) continue; const z = 150 / Math.max(3, wy - VPY + 8), wx = (sx - VPX) * z, row = D.mod(wx + 26, 52) - 26; L.put(x, y, pick([0xf4dca0, 0xd8ac70, 0xac7c58, 0x7c5850, 0x503c48], 1.2 + (Math.abs(row) < 13 ? 1.2 : 0) + (vnoise(x / 6, y / 2.4, 902) - 0.5) * 1.3 + (z < 2 ? 0.3 : 0), x, y)); }
    // the vines themselves, far rows first, each bush a round of red leaves on its stake
    const bush = (T, cx, cy, r, seed) => { for (let j = 0; j < r * 1.5; j++) T.put(cx, cy - j, 0x5c4040); for (let i = 0; i < 5 + r * 3; i++) { const a = h2(i, seed) * 6.28, d = Math.sqrt(h2(i, seed + 1)) * r, x = cx + Math.cos(a) * d * 1.25, y = cy - r * 1.35 + Math.sin(a) * d * 0.8, q = Math.max(1, r * 0.3); T.ellipse(x, y, q, q * 0.8, (px, py) => pick(LF, 1.4 + (y - cy + r * 1.35) / r * 1.2 + (x - cx) / r * 0.6 + (h2(i, seed + 2) - 0.5) * 1.8 + (py - y) / q * 0.4, px, py)); } if (r > 9) for (let i = 0; i < 2; i++) { const gx = cx + (h2(i, seed + 3) - 0.5) * r * 1.4, gy = cy - r * 0.7; for (let g = 0; g < 7; g++) T.ellipse(gx + (g % 3 - 1) * 1.8, gy + Math.floor(g / 3) * 2.4, 1.4, 1.4, g % 2 ? 0x8c4c94 : 0x5c2c6c); } };
    for (let i = 26; i >= 0; i--) { const z = 0.94 + i * 0.3 + i * i * 0.012, y = VPY - 8 + 150 / z; const wide = i > 5 ? 9 + i * 2 : 9; for (let c = -wide; c <= wide; c++) { if (c === 0) continue; const x = VPX + (c * 52 - 26 * Math.sign(c) + 26 * Math.sign(c)) / z; if (x < -44 || x > 520 || y > 236) continue; bush(L, x + 40, y - 112, 17 / z + 0.6, c * 40 + i); } }
    for (let i = 0; i < 15; i++) { const x = i * 44 + h2(i, 903) * 12; if (x > 170 && x < 470) continue; bush(near, x, 118, 26 + h2(i, 904) * 8, i * 7 + 2000); }
    const tower = k.layer(40, 62); for (let y = 0; y < 62; y++) for (let x = 0; x < 40; x++) { const hw = 11 + y * 0.08, d = x - 20; if (y < 5 ? Math.abs(d) > 15 || (x % 6 > 3 && y < 3) : Math.abs(d) > hw) continue; const c = Math.floor(y / 6); tower.put(x, y, Math.abs(d) < 3 && y > 44 ? 0x4c3c4c : pick([0xfff0cc, 0xe4c49c, 0xb4908c, 0x7c6878], 0.8 + (d + hw) / hw * 0.8 + (h2(Math.floor((x + c * 4) / 9), c + 905) - 0.5) + (y % 6 === 0 ? 0.6 : 0), x, y)); }
    return { far, L, near, tower };
  }
  function vines(f, s, A, t, v, n) {
    const G = A.vines, cast = {}, two = { scale: 2 }, JX = 258;
    f.camera(0); D.shine(f, 112, 78, { r: 10, halo: 150 }); D.drift(f, t, A.cloud, 0.05, 1.4, { x: -70, y: 60 });
    f.layer(G.far, 0.2, { x: -40, y: 60 });
    f.layer(G.tower, 1, { x: 366, y: 62 }); f.layer(G.L, 1, { x: -40, y: 112 });
    D.flock(f.at(1), t, 9, 82, 0x6c5c70);
    cast.vjesus = { ...two, person: 'jesus', x: n === 1 && v < 0.3 ? 316 : JX, y: 240, dir: n === 9 ? -1 : n === 1 ? -1 : 1, look: n === 5 ? 'down' : 'ahead', hand: n === 6 && v > 0.6 ? [6, -16] : n === 7 && v > 0.6 ? [4, -15] : n === 8 && v > 0.6 ? [9, -17] : n === 1 && v > 2 ? [8, -13] : null };
    [['cainan', 312, 242], ['jared', 342, 236], ['abel', 374, 246], ['enos', 404, 238]].forEach(([w, x, y], i) => { if (n === 1) return; const go = n === 9 || (n === 8 && v > 2.6 + i * 0.3); cast[`b${i}`] = { ...two, person: w, x: go ? 520 + i * 20 : n === 2 && v < 0.3 ? x + 120 : x, y, dir: go ? 1 : n === 5 && i % 2 ? 1 : -1, hold: i % 2 && n !== 4 ? 'staff' : i === 2 ? 'sack' : undefined, hand: n === 3 && i === 0 && v > 0.8 ? [8, -18] : n === 4 && i !== 3 && v > 0.6 + i * 0.5 ? [8, -20] : null }; if (n === 9) delete cast[`b${i}`]; });
    f.light(JX, 204, 70, 0.3, 1);
    D.drawCast(f, s, A.mem, cast, { vjesus: 316, b0: 432, b1: 462, b2: 494, b3: 524 }, { fade: 0.9, walk: () => ({ pace: 36, max: 4.4 }) });
    f.layer(G.near, 1.15, { x: -60 + Math.round(Math.sin(t * 0.7)), y: 160 });
  }

  // ---------------------------------------------------------------- booths on every roof
  const HOUSE = [[118, 44, 14, 0], [150, 62, 20, 1], [196, 92, 30, 2]].flatMap(([base, w, h, r]) => Array.from({ length: Math.ceil(560 / w) + 1 }, (_, i) => ({ r, i, x: Math.round(i * w * 0.98 - 20 - r * 13), w: Math.round(w * (0.88 + h2(i, r + 911) * 0.24)), top: Math.round(base - h * h2(i, r + 914) * 0.7), base: base + 46, booth: h2(i, r + 917) > 0.24 })));
  function paintBooths(k) {
    const L = k.layer(520, 270), ST = [0xc4c0d8, 0x8088b0, 0x54608c, 0x3c466f, 0x2a3156, 0x1c203f, 0x12142c];
    const far = k.layer(520, 110); D.paintRange(far, { ridge: (x) => 66 - 22 * Math.exp(-(((x - 300) / 150) ** 2)) + Math.sin(x / 27) * 2, cols: [0x5c6c98, 0x44547f, 0x34426b, 0x28335a], grain: 30, seed: 912 });
    for (let y = 8; y < 52; y++) for (let x = 268; x < 336; x++) { const u = Math.abs(x - 302), tall = u < 15 ? 8 : u < 30 ? 28 : 40; if (y < tall) continue; far.put(x, y, u < 5 && y > 24 ? 0xf0b868 : pick([0xd0d4e8, 0x949cc0, 0x687298], 0.4 + (x - 268) / 50 + (y - tall < 2 ? -0.5 : 0), x, y)); }
    const lit = [];
    for (let y = 122; y < 214; y++) for (let x = 0; x < 520; x++) L.put(x, y, pick(ST, 4.6 + (vnoise(x / 8, y / 5, 924) - 0.5), x, y));
    HOUSE.forEach((q) => {
      for (let y = q.top; y < q.base; y++) for (let x = 0; x < q.w; x++) { const c = Math.floor((y - q.top) / 7), xx = x + h2(c, q.i) * 20; L.put(q.x + x, y, y - q.top < 2 ? ST[1] : pick(ST, 3 + (x > q.w * 0.75 ? 0.9 : 0) - q.r * 0.1 + (h2(Math.floor(xx / 13), c + q.i) - 0.5) * 0.8 + ((y - q.top) % 7 === 0 ? 0.4 : 0) + (y - q.top) / 60 + (h2(q.i, q.r) - 0.5) * 0.7, x, y)); }
      if (!q.booth) return;
      const bw = Math.round(q.w * 0.56), bh = [9, 14, 24][q.r], bx = q.x + Math.round(q.w * 0.18), z = q.r + 1;
      for (let y = 0; y < bh; y++) for (const px of [0, bw - 1]) for (let d = 0; d < z; d++) L.put(bx + px + d, q.top - y, 0x5c4450);
      for (let i = 0; i < 16 * z; i++) { const x = bx - 2 + h2(i, q.i + 60) * (bw + 4), y = q.top - bh + (h2(i, q.i + 61) - 0.6) * 3 * z; L.ellipse(x, y, 1 + z * 0.8, 1 + z * 0.4, [0x8cac7c, 0x54785c, 0x34544c, 0x243c44][Math.floor(h2(i, q.i + 62) * 4)]); if (i % 5 === 0) for (let j = 0; j < 2 + z * 2; j++) L.put(x + j * 0.3, y + j, 0x54785c); if (i % 9 === 0) L.ellipse(x, y + 2 + z, 1 + z * 0.3, 1 + z * 0.3, i % 2 ? 0xd85c48 : 0xe8a848); }
      lit.push({ x: bx + z, y: q.top - bh + 2 + z, w: bw - z * 2, h: bh - 3 - z, r: q.r, i: q.i, foot: q.top });
    });
    // the street below: a dark wall and its doors
    for (let y = 214; y < 270; y++) for (let x = 0; x < 520; x++) { if (y < 240) { const c = Math.floor(y / 9), xx = x + h2(c, 921) * 30, door = D.mod(x - 40, 118) < 22 && y > 218; L.put(x, y, door ? pick([0x3c2c40, 0x281e34], (y - 218) / 20 + (x % 5 < 1 ? 0.8 : 0), x, y) : pick(ST, 4.2 + (h2(Math.floor(xx / 21), c + 922) - 0.5) * 1 + (y % 9 === 0 || xx % 21 < 1 ? 0.6 : 0), x, y)); } else { const p = (y - 240) / 30, w = 20 + p * 14; L.put(x, y, pick(ST, 3.2 + p * 0.8 + (h2(Math.floor((x + Math.floor(p * 3) * 11) / w), Math.floor(p * 3)) - 0.5) * 1.1 + ((x + Math.floor(p * 3) * 11) % w < 1 ? 0.6 : 0), x, y)); } }
    return { L, far, lit };
  }
  function booths(f, s, A, t, v, n) {
    const G = A.booths, P = f.at(1), cast = {};
    f.camera(0); D.drawStars(f, t, A.stars, 1); D.moon(f, 96, 52, 1, 11);
    f.layer(G.far, 0.3, { x: -20, y: 58 });
    f.layer(G.L, 1, { x: -20 });
    G.lit.forEach((q) => { const out = n === 53 ? clamp((v - 0.8 - h2(q.i, q.r + 923) * 5) / 0.6, 0, 1) : 0, k = 1 - out * 0.93; for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) if (k > 0.2 || bayer(x, y) < 0.1) P.glow(q.x - 20 + x, q.y + y, [1 * k, (0.78 - y / q.h * 0.16) * k, 0.4 * k], 0.95); if (q.r === 2 && k > 0.2) { const w = 2 + q.i % 2; for (let j = 0; j < w; j++) { const x = q.x - 20 + 7 + j * (q.w - 14) / Math.max(1, w - 1), y = q.foot; P.rect(x - 2, y - 11, 5, 11, 0x4c2c3c); P.rect(x - 1, y - 15 + (Math.sin(t * 1.4 + j + q.i) > 0.7 ? 1 : 0), 4, 4, 0x3c2030); } f.light(q.x - 20 + q.w / 2, q.foot - 8, 52, 0.55 * k, 1); } else if (q.r === 1) f.light(q.x - 20 + q.w / 2, q.foot - 4, 24, 0.4 * k, 1); });
    const X = n === 10 ? (v < 0.3 ? 40 : 236) : n === 53 ? -40 : 330;
    if (n === 10) { cast.kjesus = { person: 'jesus', scale: 1.5, x: X, y: 262, dir: 1, cloth: [0x9890a8, 0x605c7c, 0x3c3c5c], look: 'down' }; f.light(X, 236, 44, 0.5, 1); }
    if (n >= 11 && n <= 13) {
      [['taberRuler', 150, 1], ['taberElder', 184, -1], ['nahor', 262, 1], ['ruth', 288, -1], ['jared', 356, 1], ['enos', 382, -1]].forEach(([w, x, d], i) => { const show = n === 11 ? i < 2 : true, hush = n === 13; if (!show) return; cast[`m${i}`] = { person: w, scale: 1.5, turban: i < 2 ? WHITE : undefined, x: n === 11 && v < 0.3 ? x - 110 : x, y: 258 + (i % 3) * 4, dir: n === 11 ? (Math.floor(v * 0.7 + i) % 2 ? 1 : -1) : hush && i > 1 ? -d : d, look: hush && i > 1 ? 'down' : 'ahead', hand: n === 11 && v > 1.4 + i ? [7, -20] : n === 12 && i > 1 && (Math.floor(v * 0.9) + i) % 3 === 0 ? [7, -16] : hush && i > 1 ? [3, -20] : null }; if (!cast[`m${i}`].turban) delete cast[`m${i}`].turban; });
      f.light(n === 11 ? 168 : 270, 234, 70, 0.6, 1); if (n > 11) f.light(370, 234, 60, 0.6, 1), f.light(168, 234, 50, 0.45, 1);
    }
    if (n === 53) { [['nahor', 100, -60], ['ruth', 128, -30], ['taberRuler', 250, 540], ['taberElder', 286, 570], ['enos', 380, 600]].forEach(([w, x, to], i) => { cast[`h${i}`] = { person: w, scale: 1.5, figure: 'crowd', x: v < 0.3 ? x : to, y: 260 + (i % 2) * 5, dir: to > x ? 1 : -1, look: 'down' }; f.light(x, 236, 40, 0.3, 1); }); }
    D.drawCast(f, s, A.mem, cast, { kjesus: 40, m0: 40, m1: 74, m2: 262, m3: 288, m4: 356, m5: 382, h0: 100, h1: 128, h2: 250, h3: 286, h4: 380 }, { fade: 0.9, walk: () => ({ pace: 30, max: 7 }) });
  }

  // ---------------------------------------------------------------- the great steps
  const STEPS = Array.from({ length: 13 }, (_, i) => Math.round(112 + i * 7 + i * i * 0.46)); // the front edge of each tread
  const SEAT = STEPS.slice(1, 11).flatMap((y, r) => Array.from({ length: 13 }, (_, i) => ({ r, i, y: y + 2, x: Math.round(18 + i * 37 + (h2(i, r + 931) - 0.5) * 24) }))).filter((q) => h2(q.i, q.r + 932) > 0.52 && Math.abs(q.x - 240) > 34 + q.r * 5 && q.r < 9);
  function paintStairs(k) {
    const L = k.layer(560, 270), ST = [0xfffaf0, 0xf4e4cc, 0xdcc0ac, 0xb498a0, 0x807494, 0x585478];
    for (let y = 40; y < 270; y++) for (let x = 0; x < 560; x++) {
      const sx = x - 40;
      if (y < STEPS[0]) { // the wall, and three arched gates in it
        if (y < 46) { L.put(x, y, x % 16 < 10 || y > 43 ? pick(ST, 0.6 + (x % 16) / 14, x, y) : 0); if (!(x % 16 < 10 || y > 43)) L.mask[y * 560 + x] = 0; continue; }
        const g = [150, 240, 330].map((c) => { const u = (sx - c) / 17; return y < 82 ? Math.hypot(u, (y - 82) / 17) : Math.abs(u); }), m = Math.min(...g), c = Math.floor((y - 46) / 11), xx = x + h2(c, 933) * 40, w = 36 + (c % 3) * 12;
        if (m < 1) { L.put(x, y, pick([0xa87860, 0x6c4850, 0x44304a, 0x2c2440], 0.6 + (y - 66) / 40 + (Math.abs(m) % 0.33 < 0.07 ? 0.9 : 0), x, y)); continue; }
        if (m < 1.24) { L.put(x, y, pick(ST, 0.3 + (Math.floor(y / 7) % 2) * 0.5, x, y)); continue; }
        L.put(x, y, pick(ST, 2 + (h2(Math.floor(xx / w), c + 934) - 0.5) * 0.9 + ((y - 46) % 11 < 1 || xx % w < 1 ? 0.8 : (y - 46) % 11 === 1 ? -0.5 : 0) + (sx - 240) / 700, x, y)); continue;
      }
      let i = STEPS.findIndex((q) => q > y); if (i < 0) i = 13; const top = STEPS[i - 1], next = STEPS[i] ?? 278, fr = (y - top) / (next - top), w = 40 + i * 9, xx = x + h2(i, 935) * 60, tread = fr > 0.5;
      const broad = i % 4 === 0 ? 0.25 : 0; L.put(x, y, pick(ST, (y - top < 1 ? 0 : tread ? 0.7 : 2.3) + broad + Math.abs(sx - 240) / 420 + (h2(Math.floor(xx / w), i + 936) - 0.5) * 0.6 + (xx % w < 1.2 ? 0.6 : 0) + (vnoise(x / 9, y / 3, 937) - 0.5) * 0.5, x, y));
    }
    return { L, near: null };
  }
  const branch = (P, x, y, dir, z, sway) => { for (let j = 0; j < 15 * z; j++) { const u = j / (15 * z), px = x + dir * (j * 0.25 + sway * u * u * 5), py = y - j; P.put(px, py, 0x5c8c4c); if (j > 3 && j % 2) { for (let d = 1; d < 3 * z * Math.sin(u * 3) + 1; d++) { P.put(px + d, py + d * 0.7, 0x8cc468); P.put(px - d, py + d * 0.7, 0x4c7c4c); } } } };
  function stairs(f, s, A, t, v, n) {
    const G = A.stairs, P = f.at(1), two = { scale: 2 }, cast = {}, dawn = n >= 37, X = 240, Y = 226;
    f.camera(0);
    if (n <= 24) D.shine(f, 380, 24, { r: 8, halo: 80 }); else if (dawn) D.shine(f, 88, 30, { r: 12, halo: 150 }); else D.shine(f, 418, 30, { r: 11, halo: 130 });
    f.layer(G.L, 1, { x: -40 });
    const stir = n === 20 || n === 25 || n === 35 || n === 36 || n === 40 || n === 41 || n === 43, wave = n === 37 ? 1 : 0;
    SEAT.forEach((q) => { const z = q.r > 6 ? 1.5 : 1, side = q.x < X ? 1 : -1, id = q.i + q.r * 13, up = n === 37 || (n === 43 && q.x > X) || (n === 31 && id % 3 === 0 && v > 0.6), talk = stir && Math.sin(v * 2 + id * 1.7) > 0.45, T = D.idle(t, id, side);
      const dir = n === 43 ? (q.x < X ? 1 : id % 2 ? 1 : -1) : stir && id % 2 ? -side : side; D.person(D.scaled(P, q.x, q.y, z), q.x, q.y, { who: WHO[(q.i * 3 + q.r) % 10], figure: 'crowd', pose: up ? 'stand' : 'sit', ...T, dir, look: n === 33 || n === 24 ? 'down' : 'ahead', hand: talk ? [6, -15] : n === 31 && up ? [5, -15] : up && n === 37 ? [6, -18] : null });
      if (id % 3 === 0 || wave) branch(P, q.x + dir * 7 * z, q.y - (up ? 16 : 9) * z, dir, z, Math.sin(t * (wave ? 4 : 1) + id)); });
    // he stands in the middle of the stair, and they stand up to him from below
    const H = { 14: [7, -14], 16: [6, -22], 17: [8, -15], 18: [4, -14], 19: [9, -17], 21: [7, -20], 22: [8, -13], 23: [8, -17], 24: [8, -14], 28: [8, -22], 29: [4, -15], 33: [6, -14], 34: [9, -18], 37: [9, -22] };
    cast.sjesus = { ...two, person: 'jesus', x: X, y: n === 14 && v < 0.3 ? Y : Y, dir: [15, 19, 23, 27, 33].includes(n) ? -1 : 1, look: n === 16 || n === 29 ? 'up' : 'ahead', hand: v > 0.6 && H[n] ? H[n] : null };
    if (n >= 40) { if (n === 44) cast.sjesus.look = 'ahead'; }
    const R = [['taberRuler', 128, 246], ['taberElder', 96, 254], ['taberRuler', 160, 256]], show = n === 15 || (n >= 18 && n <= 24) || n === 32 || (n >= 35 && n <= 36);
    if (show) R.forEach(([w, x, y], i) => { cast[`r${i}`] = { ...two, person: w, turban: WHITE, x: n === 32 ? x - 40 + i * 12 : x, y, dir: (n === 15 || n >= 32) && i === 0 ? -1 : n === 15 || n >= 32 ? (i === 1 ? 1 : -1) : 1, look: n === 21 ? 'down' : 'ahead', hand: (n === 15 && i === 1 && v > 0.8) || (n === 20 && i === 0 && v > 0.6) || (n === 35 && i !== 1 && v > 0.6 + i * 0.5) || (n === 36 && i === 1 && v > 0.6) ? [7, -17] : null }; });
    if (n === 25 || n === 26 || n === 27 || n === 31 || n === 40 || n === 41) [['jared', 336, 250], ['ruth', 368, 256], ['enos', 400, 246]].forEach(([w, x, y], i) => { cast[`c${i}`] = { ...two, person: w, x, y, dir: i === 1 ? (n === 26 || n === 31 ? -1 : 1) : -1, hand: (n === 25 && i === 0) || (n === 27 && i === 2) || (n === 40 && i === 0) || (n === 41 && i === 2) || (n === 31 && i === 1) ? (v > 0.7 ? [9, -17] : null) : n === 27 && i === 0 ? [4, -14] : null, look: n === 26 && i === 0 ? 'down' : 'ahead' }; });
    if (n === 32 || n === 30 || n === 44 || n === 33 || n === 34) [['taberGuard', 354, 250], ['taberGuard', 388, 244], ['taberGuard', 420, 254]].forEach(([w, x, y], i) => { const near = n === 30 || n === 44 ? 62 : 0; cast[`g${i}`] = { ...two, person: w, turban: STEEL, x: n === 32 && v < 0.3 ? x + 120 : x - (v > 0.5 || n !== 30 ? near : 0), y, dir: -1, hold: i % 2 ? 'staff' : undefined, look: (n === 30 || n === 44) && v > 2.4 ? 'down' : 'ahead', hand: (n === 30 || n === 44) && i !== 1 ? (v < 2.4 ? [9, -16] : [4, -9]) : null }; });
    if (n === 19 || n === 22) { const k2 = clamp((v - 0.8) / 1.6, 0, 1), Q = f.at(1, { reveal: k2 * 0.8, shadow: false }); D.person(D.scaled(Q, 330, 214, 2), 330, 214, { who: 'moses', figure: 'vision', dir: -1, look: 'ahead', hand: [7, -13] }); for (let y = 0; y < 15; y++) for (let x = 0; x < 13; x++) if (x !== 6) Q.put(310 + x, 176 + y, y % 3 === 1 && x % 6 > 1 ? 0x7c7088 : 0xf0e8e0); f.light(326, 176, 60, k2 * 0.7, 1); }
    if (n === 23) { cast.whole = { ...two, person: 'cainan', x: 330, y: 246, dir: -1, held: (Q, x, y) => { for (let i = -13; i <= 13; i++) for (let j = 0; j < 6; j++) Q.put(x + i, y + j - 4, Math.abs(i) > 11 ? 0x8c5c48 : j === 0 ? 0xfcecc8 : (i + 40) % 7 < 2 ? 0xc86450 : 0xe4c8a4); }, hand: [0, -27], smile: true }; }
    if (dawn && n === 37) { const pour = v > 0.8; { cast.pour = { ...two, person: 'taberPriest', turban: WHITE, x: 326, y: 172, dir: 1, held: (Q, a, b) => { Q.rect(a - 3, b - 6, 7, 9, 0xe8b040); Q.rect(a - 3, b - 6, 2, 9, 0xfff0a8); Q.rect(a - 2, b - 8, 5, 2, 0xa87028); }, hand: [8, -19] }; } if (pour) for (let y = 138; y < 172; y++) for (let d = 0; d < 3; d++) P.glow(345 + d + Math.sin(y * 0.4 - t * 12), y, (y + Math.floor(-t * 30)) % 6 < 2 ? [1, 1, 1] : [0.66, 0.88, 1], 1); f.light(330, 150, 60, 0.5, 1); }
    f.light(X, Y - 36, 80, n === 37 ? 0.7 : 0.35, 1);
    D.drawCast(f, s, A.mem, cast, { sjesus: X, r0: 128, r1: 96, r2: 160, c0: 336, c1: 368, c2: 400, g0: 474, g1: 508, g2: 540, whole: 420, pour: 326 }, { fade: 0.8, walk: () => ({ pace: 40, max: 3.4 }) });
    A.beam = n === 16 || n === 28 || n === 29 ? 1 : 0;
  }

  // ---------------------------------------------------------------- rivers of living water
  const RUN = (u) => { const y = 92 + Math.pow(u, 1.35) * 184; return [262 + Math.sin(u * 9.4) * (8 + u * 92) - u * 20, y, 1 + u * u * 34]; };
  const GROVE = Array.from({ length: 42 }, (_, i) => { const u = 0.1 + (i / 42) * 0.86, sd = i % 2 ? 1 : -1, [x, y, w] = RUN(u); return { u, x: Math.round(x + sd * (w + 7 + u * 26 + h2(i, 941) * 46 * u)), y: Math.round(y + h2(i, 942) * 5), k: i % 3, z: u < 0.36 ? 0 : u < 0.68 ? 1 : 2 }; }).filter((q) => q.x > -20 && q.x < 500 && q.y < 262).sort((a, b) => a.y - b.y);
  function paintRiver(k) {
    const dry = k.layer(480, 200), bands = [], SA = [0xffecc0, 0xf4c890, 0xd8986c, 0xa86c5c, 0x744a54, 0x503648], GR = [0xf0f0a0, 0xb8dc74, 0x78b458, 0x488c50, 0x2c6448, 0x1f4a44];
    const tone = (x, y) => { const p = y / 200, w = vnoise(x / (18 + p * 60), y / (7 + p * 14), 943), r = vnoise(x / (7 + p * 16), y / (3 + p * 6), 944); return 1.5 + (0.5 - w) * 4.4 + (r - 0.5) * 1.8 + p * 0.4; };
    for (let y = 0; y < 200; y++) for (let x = 0; x < 480; x++) if (y + 70 > 86 + Math.sin(x / 41) * 6 - 12 * Math.exp(-(((x - 262) / 70) ** 2))) dry.put(x, y, pick(SA, tone(x, y), x, y));
    for (let b = 0; b < 12; b++) bands.push(k.layer(480, 200));
    for (let i = 0; i < 1400; i++) { const u = i / 1400, [rx, ry, w] = RUN(u), b = Math.min(11, Math.floor(u * 12)), reach = w + 12 + u * 74, y = Math.round(ry - 70); for (let yy = y; yy < Math.min(200, y + 2); yy++) for (let x = Math.round(rx - reach); x <= rx + reach; x++) { const d = Math.abs(x - rx), edge = w + (reach - w) * (0.35 + vnoise(x / 13, yy / 5, 945) * 0.75); if (d > edge || x < 0 || x > 479) continue; bands[b].put(x, yy, pick(GR, tone(x, yy) * 0.7 + 0.6 + (d - w < 3 ? 0.9 : 0) + (h2(x, yy) - 0.5) * 1.3, x, yy)); } }
    const city = k.layer(90, 40); D.paintVillage(city, { x0: 6, x1: 84, base: (x) => 36 - 7 * Math.sin(x / 90 * 3.14), cols: [0xfffce8, 0xf8dca8, 0xd0a488, 0x94747c], rows: 3, seed: 946, lit: 0 }); for (let y = 0; y < 22; y++) for (let x = 40; x < 54; x++) city.put(x, y + 4, y < 2 ? 0xf4c858 : pick([0xffffff, 0xf0e0cc, 0xbcacb0], (x - 40) / 7, x, y));
    const trees = [0.16, 0.34, 0.62].map((z, i) => [D.paintPlant(k, 'oak', 947 + i, z, [0xe4f08c, 0xa8cc64, 0x689c50, 0x3c704c, 0x265444]), D.paintPlant(k, 'date', 950 + i, z * 1.5, [0xd8e07c, 0x8cb058, 0x4c8450, 0x2c5c48]), D.paintPlant(k, 'oak', 953 + i, z * 0.8, [0xf4e88c, 0xc4d068, 0x80a850, 0x4c7c4c, 0x305c48])]);
    return { dry, bands, city, trees };
  }
  function river(f, s, A, t, v, n) {
    const G = A.river, P = f.at(1), go = s.track('run', n === 38 ? (v > 0.5 ? 1.05 : 0) : 1.05, n === 38 ? 7 : 1);
    f.camera(0); D.shine(f, 262, 54, { r: 11, halo: 200 }); D.flock(P, t, 7, 66, 0x7c7090);
    f.layer(G.dry, 1, { y: 70 });
    G.bands.forEach((L, b) => { const k = clamp((go - b / 12 - 0.03) * 5, 0, 1); if (k > 0) f.layer(L, 1, { y: 70, reveal: k, seed: b + 3 }); });
    f.layer(G.city, 1, { x: 217, y: 50 });
    const end = 700 * Math.min(1, go); for (let i = 0; i < end; i++) { const u = i / 700, [x, y, w] = RUN(u), y0 = Math.round(y), y1 = Math.round(RUN((i + 1) / 700)[1]); for (let yy = y0; yy <= y1; yy++) for (let d = -w; d <= w; d++) { const e = Math.abs(d) / w, glint = Math.sin(d * 0.35 + yy * 0.9 - t * 4) + Math.sin(yy * 1.7 - t * 6 + d * 0.1); if (e > 0.92 && w > 3) P.put(x + d, yy, 0xffffff); else if (glint > 1.35) P.glow(x + d, yy, [1, 1, 0.94], 1); else P.put(x + d, yy, e < 0.4 ? 0x5cb8dc : 0x3c94c4); } }
    f.light(262, 92, 60, 0.7, 1);
    GROVE.forEach((q) => { const k = clamp((go - q.u) * 7, 0, 1); if (k > 0) D.place(f, G.trees[q.z][q.k], q.x, q.y, { grow: k, flat: true }); });
    if (n === 39) { const cast = {}; [['ruth', 96, 236, 1], ['jared', 128, 246, 1], ['abel', 404, 240, -1]].forEach(([w, x, y, d], i) => { D.person(D.scaled(P, x, y, 1.5), x, y, { who: w, dir: d, pose: v > 1 + i * 0.6 ? 'kneel' : 'stand', look: i === 2 ? 'up' : 'down', hand: [7, v > 1 + i * 0.6 ? -4 : -13], blink: (t + i) % 4 < 0.1 }); f.light(x, y - 20, 40, 0.5 * clamp(v - 1, 0, 1), 1); }); }
    A.front = go < 1 ? RUN(Math.min(1, go)) : null;
  }

  // ---------------------------------------------------------------- the town where David was
  function paintBeth(k) {
    const L = k.layer(560, 190), town = k.layer(560, 80), NG = [0x9cb4c0, 0x5c809c, 0x3c5c80, 0x283f66, 0x1a2a4c, 0x101c38];
    for (let x = 0; x < 560; x++) for (let y = Math.round(58 - 34 * Math.exp(-(((x - 290) / 120) ** 2)) + Math.sin(x / 23) * 2); y < 190; y++) { const ter = D.mod(y + Math.sin(x / 40) * 5 + Math.abs(x - 290) * 0.12, 17); L.put(x, y, pick(NG, (ter < 2 ? 0.8 : ter < 7 ? 3.4 : 2.4) + y / 160 + (vnoise(x / 6, y / 3, 961) - 0.5) * 1.6, x, y)); }
    D.paintVillage(town, { x0: 214, x1: 366, base: (x) => 74 + Math.abs(x - 290) * 0.1 - 6, cols: [0xe0e8f8, 0x94a8cc, 0x5c70a0, 0x3c4c7c], rows: 4, seed: 962, lit: 0.5 });
    return { L, town, tree: D.paintPlant(k, 'oak', 963, 1.2, [0x84a0a4, 0x507484, 0x345468, 0x203a54, 0x142840]) };
  }
  function bethlehem(f, s, A, t, v) {
    const G = A.beth, P = f.at(1); f.camera(0); D.drawStars(f, t, A.stars, 1.1);
    f.layer(G.town, 1, { x: -40, y: 62 }); f.layer(G.L, 1, { x: -40, y: 96 });
    [[224, 122], [238, 116], [252, 124], [266, 112], [280, 120], [214, 128]].forEach(([x, y], i) => { P.glow(x, y, [1, 0.8, 0.44], 1.1 + 0.2 * Math.sin(t * 2 + i)); P.glow(x, y + 1, [1, 0.7, 0.36], 1); f.light(x, y, 20, 0.4, 1); });
    D.place(f, G.tree, 76, 226);
    D.drawFlock(f, t, 'sheep', 11, [150, 330, 214, 248], { seed: 6, scale: 1 });
    const k = clamp((v - 0.5) / 1.6, 0, 1); D.person(D.scaled(f.at(1, { reveal: k }), 366, 236, 2), 366, 236, { who: 'david', dir: -1, hold: 'staff', look: v > 2.4 ? 'up' : 'ahead', blink: t % 4 < 0.1 }); f.light(366, 200, 70, 0.8 * k, 1);
  }

  // ---------------------------------------------------------------- the council, in its half ring
  const RING = [[146, 44, 118, 13, 1], [196, 62, 132, 15, 1.5]].flatMap(([rx, ry, cy, count, z], r) => Array.from({ length: count }, (_, i) => { const a = Math.PI * (0.03 + 0.94 * i / (count - 1)); return { r, i, z, x: Math.round(240 - Math.cos(a) * rx), y: Math.round(cy + 84 - Math.sin(a) * ry) }; }));
  const NICO = RING.findIndex((q) => q.r === 1 && q.i === 11), CHIEF = RING.findIndex((q) => q.r === 0 && q.i === 6);
  function paintCouncil(k) {
    const L = k.layer(480, 270), ST = [0xf8d0a0, 0xc88c78, 0x8c5868, 0x5f3e58, 0x412c48, 0x2b1f38, 0x1b1528];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const dx = x - 240;
      const e2 = Math.hypot(dx / 222, (y - 222) / 78), e1 = Math.hypot(dx / 172, (y - 208) / 58), e0 = Math.hypot(dx / 126, (y - 210) / 40);
      if (y > 126 && (e2 < 1 || y > 222)) {
        const floor = y > 222 ? true : e0 < 1 || (y > 208 && Math.abs(dx) < 126); const lip = !floor && (Math.abs(e2 - 0.99) < 0.012 || Math.abs(e1 - 1) < 0.02 || Math.abs(e0 - 1) < 0.03);
        if (floor || y > 222) { const rr = Math.hypot(dx / 60, (y - 236) / 20), ang = Math.atan2(y - 236, dx / 3); const mosaic = rr < 3 && (Math.floor(rr * 2.4) + (Math.floor(ang * 5) % 2)) % 2; L.put(x, y, pick(ST, 1.4 + (mosaic ? 1 : 0) + Math.abs(dx) / 200 + (h2(x >> 1, y >> 1) - 0.5) * 0.5, x, y)); } else L.put(x, y, pick(ST, lip ? 0.4 : (e1 < 1 ? 2.4 : 3) + Math.abs(dx) / 260 + (vnoise(x / 11, y / 3, 971) - 0.5) * 0.8, x, y)); continue;
      }
      const pil = D.mod(x + 20, 80), c = Math.floor(y / 14), isP = pil < 20; L.put(x, y, pick(ST, isP ? 2.6 + Math.abs(pil - 7) / 5 + (y > 120 ? -0.4 : 0) + (100 - y) / 70 : 4.2 + (h2(Math.floor((x + (c % 2) * 18) / 36), c + 972) - 0.5) * 0.9 + (y % 14 < 1 ? 0.6 : 0) + (90 - y) / 90, x, y));
    }
    return L;
  }
  function council(f, s, A, t, v, n) {
    const P = f.at(1), two = { scale: 2 }, cast = {};
    f.camera(0); D.overcast(f); f.layer(A.council, 1);
    // one wheel of lamps, hung over the middle
    const LXX = [-46, -28, 0, 28, 46]; P.line(240, 0, 240, 62, 0x5c4048, 2); for (let x = -50; x <= 50; x++) { const y = 76 + Math.sqrt(1 - (x / 51) ** 2) * 7, y2 = 76 - Math.sqrt(1 - (x / 51) ** 2) * 7; P.rect(240 + x, y, 1, 3, 0xd8944c); P.rect(240 + x, y2, 1, 2, 0x8c5840); if (x === -50 || x === 50) P.line(240, 62, 240 + x, 76, 0x5c4048, 1); }
    LXX.forEach((x, i) => D.fire(P, t + i * 2, 240 + x, Math.round(76 + Math.sqrt(1 - (x / 51) ** 2) * 7), 2, 8, 1)); f.light(240, 88, 230, 0.8 + 0.03 * Math.sin(t * 7), 1); f.light(240, 226, 130, 0.45, 1);
    const rage = n === 47 || n === 49 || n === 52;
    RING.forEach((q, i) => {
      const nic = i === NICO, chief = i === CHIEF, side = q.x < 240 ? 1 : -1, up = (nic && n >= 50 && !(n === 50 && v < 0.8)) || (chief && (n === 47 || n === 45) && v > 0.5) || (rage && !nic && (i * 7) % 5 === 0 && v > 0.5 + (i % 4) * 0.25);
      const toNic = n >= 50 && !nic, dir = toNic ? (q.x < RING[NICO].x ? 1 : -1) : side; D.person(D.scaled(P, q.x, q.y, q.z), q.x, q.y, { who: nic ? 'nicodemus' : ['taberRuler', 'taberElder', 'taberPriest'][(q.i * 2 + q.r) % 3], figure: nic ? 'nicodemus' : 'crowd', turban: chief ? [0xf4d070, 0xc89038] : WHITE, pose: up ? 'stand' : 'sit', dir: n === 48 && i % 3 === 0 ? -dir : dir, look: nic && n < 50 ? 'down' : 'ahead', old: (i * 5) % 3 === 0 && !nic, hand: nic ? (n === 51 && v > 0.6 ? [8, -18] : null) : up ? [8, -19] : chief && n < 50 ? [7, -13] : n === 52 && i % 3 === 1 && v > 0.6 ? [8, -14] : null, blink: (t + i * 0.7) % 4.4 < 0.12 });
    });
    if (n <= 49) [[214, 252, 1], [252, 258, 1], [288, 250, -1]].forEach(([x, y, d], i) => { cast[`o${i}`] = { ...two, person: 'taberGuard', turban: STEEL, x: n === 45 && v < 0.3 ? x + 260 : x, y, dir: n === 45 ? -1 : d, hold: i === 1 ? 'staff' : undefined, look: n === 47 || n === 49 ? 'down' : n === 46 ? 'up' : 'ahead', hand: n === 46 && i === 0 && v > 0.7 ? [6, -17] : n === 46 && i === 2 && v > 1.6 ? [4, -14] : n === 45 && i === 0 && v > 3.4 ? [8, -10] : null }; });
    if (n >= 50) { const q = RING[NICO]; f.warmColor = [1, 0.86, 0.62]; f.light(q.x, q.y - 30, 64, 1.1, 1); }
    D.drawCast(f, s, A.mem, cast, { o0: 474, o1: 512, o2: 548 }, { fade: 0.8, walk: () => ({ pace: 60, max: 3 }) });
  }

  D.scene({
    id: 'tabernacles',
    textArea: 'top',
    verses: {
      '7:1': 'Autumn in Galilee. Jesus walks among the red vines, for in Judaea they mean to kill him.',
      '7:2': 'It is nearly the feast of tabernacles. His brothers come up between the rows, dressed for the road.',
      '7:3': 'They point him southward. Go into Judaea, and let them see what you do.',
      '7:4': 'Shew thyself to the world, they say, with their hands flung wide.',
      '7:5': 'He looks at the ground. Not even his brothers believe in him.',
      '7:6': 'My time is not yet come, he tells them.',
      '7:7': 'He lays a hand on his breast. It is me the world hates.',
      '7:8': 'He points them down the road. Go ye up; I go not up yet. They leave.',
      '7:9': 'He stays behind alone among the vines.',
      '7:10': 'Jerusalem by night, with a lit booth of branches on every roof. He has come after all, and passes in the dark street, unseen.',
      '7:11': 'The rulers are out looking for him. Where is he?',
      '7:12': 'By the doors people whisper together. A good man. No, a deceiver.',
      '7:13': 'They look over their shoulders, and put their hands to their mouths.',
      '7:14': 'Halfway through the feast he stands on the great steps of the temple, and teaches.',
      '7:15': 'The rulers turn to each other: how does this man know letters?',
      '7:16': 'He points up. My doctrine is not mine, but his that sent me.',
      '7:17': 'He opens his hand to them: do his will, and you shall know.',
      '7:18': 'He seeks no glory of his own.',
      '7:19': 'He points to Moses, who gave them the law. Why go ye about to kill me?',
      '7:20': 'The steps are in an uproar. Thou hast a devil!',
      '7:21': 'I have done one work, he says, one finger raised, and ye all marvel.',
      '7:22': 'Moses stands there still, with his tables.',
      '7:23': 'The man who was healed comes with his mat on his head. Are ye angry at me for this?',
      '7:24': 'Judge righteous judgment. They look down at the stones.',
      '7:25': 'Late sun on the steps. Is not this he whom they seek to kill?',
      '7:26': 'He speaks boldly, and nobody stops him. They look from him to one another.',
      '7:27': 'But we know where this man comes from, says one.',
      '7:28': 'He cries out over all of them with his hand high: he that sent me is true.',
      '7:29': 'But I know him, he says, with light on his face.',
      '7:30': 'Men reach out to take him, and their hands drop. His hour was not yet come.',
      '7:31': 'Here and there on the steps someone stands up. Many believe.',
      '7:32': 'The priests send officers, who come up the stair with staves.',
      '7:33': 'He speaks to them quietly: yet a little while am I with you.',
      '7:34': 'He points far away. Where I am, thither ye cannot come.',
      '7:35': 'Whither will he go? Over the sea, to the Gentiles?',
      '7:36': 'They turn his saying over, and can make nothing of it.',
      '7:37': 'Sunrise on the last day. Every branch is waving, a priest pours water from a golden jar, and Jesus cries: if any man thirst, let him come unto me.',
      '7:38': 'Out of the city a river starts, and runs down through the whole desert, and everything it passes turns green.',
      '7:39': 'People kneel on its banks and drink. This he spoke of the Spirit.',
      '7:40': 'On the steps one points at him: this is the Prophet.',
      '7:41': 'This is the Christ! But another says, out of Galilee?',
      '7:42': 'Bethlehem lies under its stars, the town where David was, with his sheep.',
      '7:43': 'The steps divide: one half sitting still, the other on its feet.',
      '7:44': 'The officers come close enough to take him, and do not.',
      '7:45': 'The council sits in its half ring under one wheel of lamps. The officers come in with empty hands.',
      '7:46': 'One of them looks up. Never man spake like this man.',
      '7:47': 'The high priest is on his feet: are ye also deceived?',
      '7:48': 'They look along their own rows. Have any of the rulers believed?',
      '7:49': 'Cursed, they shout, all these people.',
      '7:50': 'One of them stands up in his place. It is Nicodemus, who came by night.',
      '7:51': 'Doth our law judge any man before it hear him?',
      '7:52': 'All round the ring they point at him: art thou also of Galilee?',
      '7:53': 'Every man goes home, and on the roofs the booths go dark, one after another.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 981, [0xffffff, 0xfcf4e8, 0xe4dcdc, 0xc0c4d4], 0.4);
      return { mem: {}, vines: paintVines(k), booths: paintBooths(k), stairs: paintStairs(k), river: paintRiver(k), beth: paintBeth(k), council: paintCouncil(k), cloud, stars: D.makeStars(170, 520, 110) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where + (where === 'stairs' && n >= 37 ? 'dawn' : ''));
      D.daylight(f, s, SKIES, skyOf(n), { vines: 122, booths: 110, stairs: 60, river: 88, bethlehem: 120, council: 130 }[where], 3);
      f.haze = 0.08; f.wash = 0.5;
      ({ vines, booths, stairs, river, bethlehem, council })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'vines') for (let i = 0; i < 22; i++) { const u = D.mod(h2(i, 991) + t * 0.05, 1), x = D.mod(h2(i, 992) * 520 + u * 90 + Math.sin(t + i) * 8, 500) - 10, y = 120 + u * 140; f.blend(x, y, i % 2 ? 0xf08c48 : 0xcc4c3c, 0.95); f.blend(x + 1, y, i % 2 ? 0xffd078 : 0xf08c48, 0.95); }
      if (A.where === 'stairs' && A.beam) D.shaft(f, t, 240, 230, 0.7, { spread: 40, lean: 50, color: 0xfff0c8 });
      if (A.where === 'river' && A.front) { const [x, y, w] = A.front; for (let i = 0; i < 9; i++) f.puff(x + (h2(i, Math.floor(t * 6)) - 0.5) * w * 2.4, y - 2, 3 + w * 0.16, 0.6, 0xffffff); }
    },
  });
})(globalThis.Diorama);
