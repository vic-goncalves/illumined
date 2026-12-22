// Joshua 3:1-4:24. Israel comes to the Jordan in flood and camps three days beside it. The priests carry the ark
// down to the water, and when their feet touch it the river stops: far upstream it stands in a heap, and below them
// it drains away to the Salt Sea. The ark stays in the middle while the whole nation crosses. Twelve men bring up
// twelve stones out of the riverbed, the river comes back, and at Gilgal the stones are set up for the children.
// Its own: a river seen along its length, not across: green thickets running to a point on both sides, first brim
// full, then an empty bed of wet stones with one gold thing standing still in the middle of it and the water piled
// up, small and shining, at the far end. Then twelve stones in a ring, against a rose sky.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  const num = (ref) => { const [c, v] = ref.split(':').map(Number); return (c - 3) * 17 + v; }; // 3:1 is 1, 4:1 is 18, 4:24 is 41
  const placeOf = (n) => (n <= 13 ? 'bank' : n <= 35 ? 'bed' : 'gilgal');
  const SKIES = {
    early: { cols: [0x5c70a4, 0x9498bc, 0xccb4bc, 0xf4ccb0, 0xfce0b4], amb: [0.86, 0.8, 0.82] },
    spring: { cols: [0x5098cc, 0x80b8d8, 0xb4d4d8, 0xe0e4cc, 0xf4ecc8], amb: [1.04, 1.02, 0.94] },
    even: { cols: [0x4c4880, 0x8c6c98, 0xd0948c, 0xf4bc80, 0xfcd890], amb: [0.88, 0.78, 0.78] },
    wonder: { cols: [0x3c7ca8, 0x68a4bc, 0xa0c8c4, 0xd8e0c0, 0xf8ecbc], amb: [1.02, 1.02, 0.94] },
    late: { cols: [0x487cac, 0x88a8bc, 0xccc4b0, 0xf4d49c, 0xffe4a4], amb: [1.02, 0.94, 0.84] },
    rose: { cols: [0x5c5c98, 0x9c80ac, 0xd89ca4, 0xf8c09c, 0xffe0ac], amb: [0.98, 0.86, 0.84] },
    dusk: { cols: [0x342f64, 0x64507c, 0xa8708c, 0xe89c88, 0xfcc890], amb: [0.8, 0.7, 0.78] },
  };
  const skyOf = (n) => (n === 1 || n === 6 || n === 7 ? 'early' : n === 5 ? 'even' : n <= 14 ? 'spring' : n <= 26 ? 'wonder' : n <= 35 ? 'late' : n <= 39 ? 'rose' : 'dusk');
  const GREEN = [[0xb4c888, 0x84a464, 0x587c50, 0x385440], [0xc8cc90, 0x9ca86c, 0x6c8054, 0x465a44], [0xa0c49c, 0x6c9c78, 0x487460, 0x2c4c48]];
  function bush(L, x, y, r, i) { // a clump of tamarisk or willow, some of them oleander in flower
    const G = GREEN[i % 3];
    for (let j = 0; j < 5; j++) { const cx = x + (h2(i, j) - 0.5) * r * 1.5, cy = y - r * (0.35 + h2(j, i) * 0.75), q = r * (0.45 + h2(i + 7, j) * 0.35); L.ellipse(cx, cy, q * 1.15, q, (px, py) => { const u = (cy - py) / q + (cx - px) / q * 0.35 + (h2(px, py) - 0.5) * 0.7; return i % 4 === 1 && h2(px + 5, py) > 0.9 ? 0xf0a0b0 : u > 0.6 ? G[0] : u > 0.1 ? G[1] : u > -0.45 ? G[2] : G[3]; }); }
  }

  // ================================================================ on the east bank, the river across the frame (3:1-13)
  function paintBank(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 88 + Math.sin(x / 74) * 11 + vnoise(x / 20, 0, 4101) * 12, cols: [0xe4c8a8, 0xc8a490, 0xa88484, 0x886c78], foot: 0xf0dcb8, grain: 24, light: -1, seed: 4102 });
    for (let y = 134; y < 156; y++) for (let x = 0; x < 560; x++) L.put(x, y, mixc(0xdce0a4, 0xa8b878, (y - 134) / 22 + (bayer(x, y) - 0.5) * 0.3)); // the plain of Jericho
    for (let i = 0; i < 9; i++) { L.rect(392 + i * 7, 130 - (i % 3) * 2, 6, 7, i % 2 ? 0xe4c094 : 0xc89c7c); }
    for (let y = 154; y < 214; y++) for (let x = 0; x < 560; x++) { const p = (y - 154) / 60, st = vnoise(x / (22 + p * 26), y / 2.4, 4103); L.put(x, y, st > 0.72 ? 0xd4dcb8 : mixc(0x9cb49c, 0x5c7c70, p + (st - 0.5) * 0.6)); }
    for (let i = 0; i < 80; i++) bush(L, i * 7.2 - 4, 160 + h2(i, 61) * 3, 6 + h2(i, 62) * 6, i);
    for (let i = 0; i < 9; i++) bush(L, 20 + h2(i, 63) * 520, 170 + h2(i, 64) * 12, 7 + h2(i, 65) * 4, i + 90); // standing in the flood
    D.paintLand(L, { top: 0, line: (x) => 208 + Math.sin(x / 46) * 5, seed: 4104, cols: [0xc0c488, 0xacb074, 0x949a60, 0x7c824e, 0x666c42], marks: [['grass', 20, [0xd8dc9c, 0x98a864, 0x5c7044]]] });
    return L;
  }
  function bank(f, s, A, t, v, n) {
    f.camera(s.track('bcam', n <= 5 ? -20 : n <= 8 ? 0 : n === 13 ? 30 : 12, 4));
    D.shine(f, n === 1 || n === 6 || n === 7 ? 400 : n === 5 ? 90 : 130, n === 1 || n === 5 || n === 6 || n === 7 ? 66 : 28, { r: 12, halo: 110 });
    f.layer(A.bank, 1, { x: -40 }); const P = f.at(1);
    for (let i = 0; i < 40; i++) { const y = 166 + h2(i, 66) * 40, x = (h2(i, 67) * 560 + t * (10 + (y - 160) * 0.5)) % 560 - 40, w = 5 + (y - 160) * 0.35; P.rect(x, y, w, 1, i % 3 ? 0xc4d4bc : 0xf0f0d4); } // the current, running strongly
    const arkOn = n >= 3 && n !== 5, ax = n <= 4 ? 400 : n === 6 ? 330 : n >= 11 ? 318 : 330, ak = s.track('arkin', arkOn ? 1 : 0, 1.5), x = Math.round(s.track('arkx', ax, 3));
    if (ak > 0.5) D.drawArk(f, t, x, n === 4 ? 226 : 236, 1, n === 4 ? 1 : 2, n !== 6 && n !== 4);
    if (n === 11) f.light(x, 200, 110, 0.7, 1);
    const jx = n <= 5 ? 150 : n <= 8 ? 214 : 196, c = {};
    c.joshua = { x: jx, y: 252, scale: 4, dir: n === 5 || (n >= 9 && n <= 12) ? -1 : 1, hold: n === 1 ? 'staff' : null, look: n === 7 ? 'up' : 'ahead', hand: { 2: null, 5: [8, -18], 6: [9, -14], 8: [9, -16], 9: [6, -12], 10: [7, -21], 11: [-1, -13], 12: [9, -12], 13: [10, -16] }[n] || null };
    if (n === 11) c.joshua.dir = 1, c.joshua.hand = [9, -15]; if (n === 13) c.joshua.dir = 1;
    if (n >= 2 && n <= 4) for (const i of [0, 1]) c[`officer${i}`] = { person: ['phichol', 'jared'][i], x: 236 + i * 56, y: 246 + i * 8, scale: 3, dir: n === 2 ? (i ? 1 : -1) : -1, hold: 'staff', hand: null, look: 'ahead' };
    if (n === 7) f.light(jx, 190, 100, 0.8, 1);
    const wash = n === 5; D.drawCrowd(f, s, A.mem, 'host', 16, (i) => {
      const chosen = n === 12 && i < 12, near = i % 2;
      if (chosen) return { who: D.FOLK[(i * 2) % 16 === 1 ? 0 : [0, 2, 4, 6, 8, 10, 12, 14, 2, 6, 10, 4][i]], x: 20 + (i % 6) * 25, y: 224 + (i > 5 ? 16 : 0), scale: 2, dir: 1, look: 'ahead' };
      if (n === 12) return { who: D.FOLK[i], x: 390 + (i - 12) * 22, y: 226 + near * 8, scale: 2, dir: -1 };
      const xs = n === 1 ? 14 + i * 27 : n === 4 ? 8 + (i % 8) * 19 + (i > 7 ? 9 : 0) : wash ? 220 + i * 15 : 6 + (i % 8) * (n >= 9 ? 19 : 17) + (i > 7 ? 9 : 0) + Math.floor(h2(i, 60) * 6);
      return { who: D.FOLK[(i * 3) % 16], x: xs, y: n === 1 ? 222 + near * 7 : wash ? 218 + near * 14 : 222 + Math.floor(i / 8) * 13, scale: 2, dir: wash && near ? -1 : 1, pose: n === 1 ? 'walk' : wash && i % 3 === 0 ? 'kneel' : 'stand', look: wash && i % 3 === 0 ? 'down' : n === 7 || n === 10 ? 'ahead' : 'ahead', hold: n === 1 && i % 4 === 0 ? 'sack' : null, hand: wash && i % 3 === 1 ? [4, -18] : n === 10 && i % 4 === 1 ? [6, -18] : null };
    }, { dur: 2.6 });
    D.drawCast(f, s, A.mem, c, { joshua: 60, officer0: 180, officer1: 200 }, { walk: () => ({ pace: 60, max: 2.4 }), fade: 1, wind: 0.4 });
    const show = s.track('show', n === 13 ? 1 : 0, 2); if (show > 0.02) { for (let i = 0; i < 50 * show; i++) if ((t + h2(i, 68) * 2) % 2 < 1.1) P.glow(250 + h2(i, 69) * 190, 176 + h2(i, 70) * 32, 0xfffce0, 0.9); f.light(350, 190, 130, 0.7 * show, 1); }
  }

  // ================================================================ the bed of the Jordan, looking upstream (3:14-4:18)
  const VX = 290, VY = 130, half = (y) => 11 + (y - VY) * 1.52, STRIPS = 9, SH = 16;
  function paintBed(k) {
    const L = k.layer(580, 270), green = k.layer(580, 270), strips = [];
    D.paintRange(L, { ridge: (x) => 82 + Math.min(44, 6400 / (Math.abs(x - VX) + 120)) + vnoise(x / 20, 0, 4110) * 10, cols: [0xd8c4ac, 0xb8a498, 0x988a8c, 0x787480], foot: 0xe8dcc0, grain: 24, light: -1, seed: 4111 });
    D.paintLand(L, { top: 0, line: VY, seed: 4112, cols: [0xc4ac90, 0xb0967e, 0x98806e, 0x806a60, 0x685652], marks: [['stone', 15, [0xe4dccc, 0xa49a94, 0x5c545c]], ['crack', 3, [0xd0b89c, 0x7c685c, 0x54484c]]] });
    for (let y = VY + 4; y < 270; y++) for (let x = 0; x < 580; x++) { const p = (y - VY) / 140, w = vnoise(x / (10 + p * 40), y / (2 + p * 8), 4117); if (w > 0.72) L.put(x, y, w < 0.735 ? 0x584c50 : (vnoise(x / 14, y / 2, 4118) > 0.62) ? 0xc4dcd4 : 0x6c9498); } // pools left behind
    for (let y = VY; y < 270; y++) for (let x = 0; x < 580; x++) { const e = Math.abs(x - VX) - half(y) + (vnoise(x / 9, y / 5, 4113) - 0.5) * 9; if (e > 0) L.put(x, y, e < 3 + (y - VY) * 0.07 ? 0x70584c : mixc(0xb0b474, 0x6c7c4c, clamp((y - VY) / 140 + (vnoise(x / 7, y / 3, 4114) - 0.5) * 0.7, 0, 1))); }
    for (let i = 0; i < 130; i++) { const p = i / 130, y = VY + 3 + p ** 1.6 * 74, side = i % 2 ? 1 : -1, out = h2(i, 73) * (24 + p * 190); bush(green, VX + side * (half(y) + 5 + p * 16 + out), y - out * 0.02, 4 + p * 20 + h2(i, 74) * 5, i); }
    for (let q = 0; q < STRIPS; q++) { const W = k.layer(620, SH + 3); for (let yy = 0; yy < SH + 3; yy++) for (let x = 0; x < 620; x++) { const y = VY + q * SH + yy, w = half(y) + 3 + (y - VY) * 0.12, d = Math.abs(x - 20 - VX) - w + vnoise(x / 8, y / 4, 4115) * 5; if (d > 0) continue; const p = (y - VY) / 140, st = vnoise(x / (8 + p * 34), y / (1 + p * 3), 4116); W.put(x, yy, d > -2 ? 0xe4ecd4 : st > 0.7 ? 0xc8dcc8 : mixc(0x94b4a4, 0x4c7470, p + (st - 0.5) * 0.7)); } strips.push(W); }
    return { L, green, strips };
  }
  const feet = (x) => Math.round(238 - 17 * clamp((92 - x) / 70, 0, 1) - 17 * clamp((x - 408) / 60, 0, 1)); // up over the banks
  function bed(f, s, A, t, v, n) {
    const B = A.bed, stopped = n > 16 || (n === 16 && v > 0.4), P = f.at(1);
    f.camera(0); D.shine(f, n >= 27 ? 60 : 390, n >= 27 ? 50 : 26, { r: 12, halo: 100 }); f.layer(B.L, 1, { x: -40 });
    // it drains away toward us, downstream; and when it returns it comes from the far end (4:18)
    const dry = s.track('dry', stopped ? 1 : 0, 3.4), back = s.track('back', n === 35 && v > 1.8 ? 1 : 0, 2.4), heap = s.track('heap', stopped && !(n === 35 && v > 1.4) ? 1 : 0, 2.6);
    for (let q = 0; q < STRIPS; q++) { const r = Math.max(clamp(q + 1 - dry * (STRIPS + 0.5), 0, 1), clamp(back * (STRIPS + 0.5) - q, 0, 1)); if (r > 0.02) f.layer(B.strips[q], 1, { x: -60 + Math.round(Math.sin(t * 1.3 + q) * (1 + q * 0.4)), y: VY + q * SH + (Math.floor(t * 3 + q) % 2), reveal: r }); }
    if (heap > 0.02) { const H = P.as('heap'), top = 134 - 46 * heap; for (let y = Math.floor(top); y < 136; y++) for (let x = 216; x < 285; x++) { const e = Math.abs(x - 250) / 34, y0 = top + e * e * 14 + Math.sin(x * 0.5 + t * 2) * 1.6; if (y < y0) continue; H.put(x, y, y < y0 + 2 ? 0xe4f8ec : (((x * 3 + Math.floor(y * 0.6 - t * 7)) % 13) + 13) % 13 < 3 ? 0xa8e0d4 : mixc(0x4c9ca0, 0x083c50, clamp((y - y0) / 34 + (vnoise(x / 4, y / 9 - t * 0.6, 4119) - 0.5) * 0.5, 0, 1))); } }
    f.layer(B.green, 1, { x: -40 });
    // the ark: over the east bank, down to the brim, then still in the middle until everyone is across
    const arkX = Math.round(s.track('bx', n === 14 ? 424 : n === 15 ? 380 : n === 35 && v > 0.2 ? 84 : 250, n === 35 ? 2.6 : n === 16 ? 2.4 : 3)), ay = arkX > 330 ? 222 - (arkX - 330) * 0.06 : arkX < 200 ? 206 + (200 - arkX) * 0.05 : 206;
    // stones: twelve left standing where the priests stood (4:9)
    const set = s.track('set', n >= 26 ? 1 : 0, n === 26 ? 3 : 1); for (let i = 0; i < 12; i++) { const r = clamp(set * 12 - i, 0, 1) * (1 - back); if (r > 0.02) { const x = 206 + (i % 6) * 17 + (i > 5 ? 8 : 0), y = 213 - (i > 5 ? 8 : 0); f.at(1, { reveal: r }).ellipse(x, y - 4, 8, 6, (px, py) => (py < y - 6 ? 0xf0e8d8 : px < x ? 0xb8b0a8 : 0x7c747c)); } }
    D.drawArk(f, t, arkX, Math.round(ay), -1, 2, !(n === 14 || n === 15 || n === 16 || n === 35) || v > 3.2);
    if (n === 18 || n === 19 || n === 20 || n === 32) f.light(arkX, 180, 80, 0.45, 1);
    // the nation going over, east to west: seen while it crosses (3:17-4:13)
    const cross = s.track('cross', n === 17 || n === 27 ? 1 : 0, 1.2), arms = s.track('arms', n === 29 || n === 30 ? 1 : 0, 1.2), fast = n === 27 ? 44 : 24;
    const file = (k, spear) => { if (k < 0.02) return; for (let i = 0; i < 19; i++) { const x = Math.round(496 - ((i * 28 + t * fast) % 532)), y = feet(x) + (i % 3) * 7; D.person(D.scaled(f.at(1, { reveal: k }), x, y, 2), x, y, { who: spear ? D.FOLK[(i * 2) % 16] : D.FOLK[(i * 5) % 16], figure: 'crowd', dir: -1, pose: 'walk', frame: t * (fast / 6) + i, hold: spear ? 'staff' : i % 4 === 1 ? 'sack' : null }); } };
    file(cross, false); file(arms, true);
    if (n === 30) for (let i = 0; i < 40; i++) { const x = 330 - ((i * 7 + t * 8) % 170), y = 168 + (i % 3) * 3; P.as('host').rect(x, y - 6, 2, 6, [0x7c5c54, 0xb89474, 0x5c6c7c][i % 3]); P.rect(x, y - 8, 2, 2, 0x4c3430); }
    // those already over, on the west bank; at first everyone waits on the east
    const over = n >= 28; D.drawCrowd(f, s, A.mem, 'watch', 12, (i) => (n <= 16 ? { who: D.FOLK[i], x: 440 + (i % 4) * 14 + Math.floor(i / 4) * 5, y: 218 + Math.floor(i / 4) * 15, scale: 2, dir: -1, look: 'ahead', hand: n === 16 && i % 4 === 0 ? [8, -19] : null } : over || n === 18 ? { who: D.FOLK[(i * 3) % 16], x: 8 + (i % 6) * 17 + (i > 5 ? 8 : 0) + Math.floor(h2(i, 60) * 5), y: 220 + Math.floor(i / 6) * 15 + (i % 3), scale: 2, dir: 1, look: 'ahead', hand: n === 31 && i % 3 === 0 ? [7, -18] : n === 35 && i % 4 === 1 ? [6, -20] : null } : null), { dur: 2, fade: 1 });
    // Joshua, and the twelve
    const c = {}, men = ['shem', 'lot', 'nahor', 'jabal', 'japheth', 'son', 'cainan', 'amram', 'jared', 'son2', 'ham', 'terah'];
    if (n >= 18) c.joshua = { x: n === 25 ? 340 : n === 26 ? 196 : n >= 28 ? 150 : 128, y: n === 26 ? 228 : 254, scale: n === 26 ? 3 : 4, dir: n === 25 ? -1 : 1, look: n <= 20 || n === 32 || n === 33 ? 'up' : 'ahead', pose: n === 26 && v < 3 ? 'work' : 'stand', hold: n === 28 || n === 29 || n === 30 ? 'staff' : null, hand: { 21: [9, -15], 22: [10, -14], 23: [6, -19], 24: [8, -13], 34: [9, -19], 35: [9, -13] }[n] || null };
    const twelve = n >= 21 && n <= 25; if (twelve) for (let i = 0; i < 12; i++) { const x = n === 21 ? 180 + (i % 6) * 38 + (i > 5 ? 18 : 0) : n === 22 || n === 23 || n === 24 ? 176 + (i % 6) * 33 + (i > 5 ? 14 : 0) : (v < 0.4 ? 176 + (i % 6) * 33 : 24 + i * 23); c[`man${i}`] = { person: men[i], x, y: n === 25 ? feet(x) + (i % 2) * 10 : 224 + (i > 5 ? 18 : 0), scale: 2, dir: n === 25 || n === 21 || n === 24 ? -1 : i % 2 ? 1 : -1, pose: n === 22 ? 'work' : 'stand', look: n === 22 ? 'down' : 'ahead', hand: n >= 23 ? [1, -21] : null }; }
    const start = { joshua: 128 }; for (let i = 0; i < 12; i++) start[`man${i}`] = 180 + i * 18;
    const at = D.drawCast(f, s, A.mem, c, start, { walk: () => ({ pace: 60, max: 3 }), fade: 1, wind: 0.4 });
    if (n >= 23 && n <= 25) for (let i = 0; i < 12; i++) { const m = at[`man${i}`]; if (m) { const x = Math.round(m.x), y = m.y - 53; P.as('stones').ellipse(x, y, 10, 6, (px, py) => (py < y - 2 ? 0xf0e8d8 : px < x + 2 ? 0xb8b0a8 : 0x7c747c)); } }
    if (n === 31) f.light(150, 200, 120, 0.9, 1); if (n >= 18 && n <= 20) f.light(128, 200, 80, 0.5, 1);
    A.back = back; A.heap = heap;
  }

  // ================================================================ Gilgal (4:19-24)
  const RING = Array.from({ length: 12 }, (_, i) => { const a = Math.PI * (0.02 + (i / 11) * 0.96), y = 222 - Math.sin(a) * 34; return { x: 262 - Math.cos(a) * 196, y, h: 40 + h2(i, 81) * 16 - Math.sin(a) * 9, w: 12 + h2(i, 82) * 5, i }; });
  function paintGilgal(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 104 - Math.exp(-(((x - 130) / 80) ** 2)) * 22 + vnoise(x / 22, 0, 4120) * 12, cols: [0xd4a8a4, 0xb08898, 0x8c6c8c, 0x6c5678], foot: 0xe8c4ac, grain: 24, light: -1, seed: 4121 });
    D.paintLand(L, { top: 0, line: 154, seed: 4122, cols: [0xd4c494, 0xc0ac80, 0xa8946c, 0x8c7a5c, 0x72644e], marks: [['grass', 16, [0xe4dca4, 0xa89c6c, 0x685c48]], ['stone', 3, [0xe8dccc, 0xa89c90, 0x645c5c]]] });
    for (let i = 0; i < 15; i++) { const x = 66 + i * 8, h = 9 + (i % 3) * 2; L.rect(x, 154 - h, 8, h, i % 2 ? 0xd8a890 : 0xb48880); } for (let i = 0; i < 10; i++) bush(L, 54 + i * 15, 157, 5, i * 3 + 2); // Jericho, and its palms
    const stones = RING.map(({ w, h, i }) => { const T = k.layer(Math.ceil(w * 2 + 8), Math.ceil(h + 4)); for (let y = 0; y < h; y++) { const u = y / h, hw = w * Math.min(1, Math.sqrt(u * 5)) * (0.78 + u * 0.22) + (vnoise(y / 7, i, 4123) - 0.5) * 4; for (let d = -hw; d < hw; d++) { const m = d / hw * 0.75 + (vnoise((d + 40) / 9, y / 14, 4124 + i) - 0.5) * 0.3 + u * 0.2 + (bayer(Math.round(d) + 60, y) - 0.5) * 0.16; T.put(w + 4 + d, T.h - h + y, u < 0.05 ? 0xfcecd8 : m < -0.3 ? 0xe8d0bc : m < 0.1 ? 0xc4aca4 : m < 0.45 ? 0x94848c : 0x685c70); } } return T; });
    return { L, stones };
  }
  function gilgal(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 96, n >= 40 ? 118 : 96, { r: 16, halo: 140 }); f.layer(A.gilgal.L, 1, { x: -40 });
    const up = s.track('up', n >= 37 ? 1 : 0, n === 37 ? 3.2 : 1);
    for (const i of [5, 6, 4, 7, 3, 8, 2, 9, 1, 10, 0, 11]) { const g = RING[i], r = clamp(up * 12 - i, 0, 1); if (r > 0.02) D.place(f, A.gilgal.stones[i], g.x, g.y, { reveal: r }); }
    if (n === 36) for (let i = 0; i < 12; i++) f.at(1).as('stones').ellipse(252 + (i % 6) * 25 + (i > 5 ? 12 : 0), 212 + (i > 5 ? 11 : 0), 10, 7, (px, py) => { const cx = 252 + (i % 6) * 25 + (i > 5 ? 12 : 0), cy = 212 + (i > 5 ? 11 : 0); return py < cy - 3 ? 0xf4e4d4 : px < cx + 2 ? 0xb8a0a4 : 0x74647c; });
    // what the father is telling: water standing up on either side, once at the sea and once here (4:23)
    const told = s.track('told', n === 40 ? 1 : 0, 1.6); if (told > 0.02) { const V = f.at(1, { reveal: told * 0.8, shadow: false }).as('vision'); for (const side of [-1, 1]) for (let x = 0; x < 62; x++) { const top = 104 + x * 0.35 + Math.sin(x * 0.3 + t * 2) * 2; for (let y = Math.floor(top); y < 186; y++) V.put(262 + side * (26 + x), y, y < top + 2 ? 0xf8fff4 : (y + x * 2 + Math.floor(t * 5)) % 11 < 2 ? 0xb8e8e4 : mixc(0x7cc4cc, 0x3c7c98, (y - top) / 80)); } for (let i = 0; i < 7; i++) { const x = 243 + (i * 13) % 40, y = 164 + i * 3; D.person(V, x, y, { who: D.FOLK[i], figure: 'vision', dir: -1, pose: 'walk', frame: t * 3 + i }); } f.light(262, 150, 120, 0.7 * told, 1); }
    D.drawCrowd(f, s, A.mem, 'gil', 12, (i) => ({ who: D.FOLK[(i * 3 + 1) % 16], x: n === 36 ? 60 + i * 34 : i < 6 ? 20 + i * 21 : 356 + (i - 6) * 21, y: n === 36 ? 196 + (i % 2) * 6 : 240 + (i % 2) * 10, scale: 2, dir: n === 36 ? -1 : i < 6 ? 1 : -1, pose: n === 41 ? 'kneel' : 'stand', look: n === 37 || n === 41 ? 'up' : 'ahead', hold: n === 36 && i % 3 === 0 ? 'sack' : null }), { dur: 2.8 });
    const c = { joshua: { x: 196, y: 254, scale: 4, dir: 1, look: n === 41 ? 'up' : 'ahead', hand: { 37: [9, -14], 38: [8, -12], 39: [9, -17], 40: [7, -21], 41: [6, -23] }[n] || null } };
    if (n >= 38) { c.child = { person: 'son2', x: 290, y: 250, scale: 2, dir: n === 38 && v < 2.4 ? 1 : -1, look: n === 38 && v < 2.4 ? 'up' : 'ahead', hand: n === 38 ? [8, -19] : null }; c.father = { person: 'shem', x: 324, y: 254, scale: 3, dir: -1, smile: n === 39, look: n === 38 ? 'down' : 'ahead', hand: n === 39 ? [8, -15] : null }; }
    D.drawCast(f, s, A.mem, c, { joshua: 196, child: 350, father: 372 }, { walk: () => ({ pace: 50, max: 2 }), fade: 1, wind: 0.4 });
    A.back = 0; A.heap = 0;
  }

  D.scene({
    id: 'jordan',
    textArea: 'top',
    verses: {
      '3:1': 'At dawn Joshua brings all Israel down to the Jordan, and they camp beside it.',
      '3:2': 'After three days the officers go through the camp.',
      '3:3': 'When you see the ark of the covenant carried by the priests, follow it.',
      '3:4': 'The ark goes far ahead, with a wide space left behind it: you have not passed this way before.',
      '3:5': 'Evening by the river, and the people wash: tomorrow the LORD will do wonders among you.',
      '3:6': 'In the morning the priests lift the ark and carry it out before the people.',
      '3:7': 'Light falls on Joshua: today I will begin to make you great; as I was with Moses, I will be with you.',
      '3:8': 'He turns to the priests: when you come to the edge of the water, stand still in the Jordan.',
      '3:9': 'Come here, he says to the people, and hear the words of the LORD your God.',
      '3:10': 'His hand goes up: by this you will know that the living God is among you.',
      '3:11': 'He points to the ark, bright against the river: it passes over before you.',
      '3:12': 'Twelve men step out, one from every tribe.',
      '3:13': 'Joshua points at the flood: when the priests’ feet rest in it, these waters will be cut off.',
      '3:14': 'The river runs brim full between its thickets, and the ark comes down the bank before the people.',
      '3:15': 'At harvest time the Jordan overflows its banks. The priests’ feet dip into the edge of the water.',
      '3:16': 'The river stops. Far upstream it rises in a shining heap, and below it the water drains away.',
      '3:17': 'The priests stand firm on dry ground in the middle, holding the ark, and all Israel walks across.',
      '4:1': 'When all the people are over, the LORD speaks to Joshua.',
      '4:2': 'Take twelve men, he says, a man from every tribe.',
      '4:3': 'The light rests on the place where the priests’ feet stand: take twelve stones from there.',
      '4:4': 'Joshua calls the twelve men together.',
      '4:5': 'They go into the middle of the Jordan and stoop, each for a stone.',
      '4:6': 'Each man has a stone on his shoulder: a sign, for when your children ask what it means.',
      '4:7': 'Tell them that the waters of the Jordan were cut off before the ark of the LORD.',
      '4:8': 'In a line the twelve men carry the stones up out of the river to the camp.',
      '4:9': 'Joshua sets up twelve more stones in the riverbed, where the priests’ feet stood.',
      '4:10': 'The priests still stand there, and the people hurry over behind them.',
      '4:11': 'Everyone is across now, and they look back at the ark.',
      '4:12': 'The men of Reuben, Gad and Manasseh go over armed, as they promised Moses.',
      '4:13': 'Forty thousand of them, a line that goes on and on toward the plains of Jericho.',
      '4:14': 'That day the LORD makes Joshua great, and the people look to him as they did to Moses.',
      '4:15': 'The LORD speaks to Joshua again, and light gathers on the ark.',
      '4:16': 'He looks up and listens: command the priests to come up out of the Jordan.',
      '4:17': 'Joshua calls to the priests: come up.',
      '4:18': 'They carry the ark up the bank, and behind them the river comes back, brim full as before.',
      '4:19': 'On the tenth day of the first month they camp at Gilgal, with Jericho in the distance.',
      '4:20': 'One after another Joshua sets the twelve stones upright.',
      '4:21': 'A child points up at them: what do these stones mean?',
      '4:22': 'And his father tells him: Israel crossed this Jordan on dry land.',
      '4:23': 'He sees it as they speak: the waters standing back, here as at the Red Sea, until everyone was over.',
      '4:24': 'They kneel among the stones at dusk, so that all the earth may know the hand of the LORD is mighty.',
    },
    setup(k) { return { mem: {}, bank: paintBank(k), bed: paintBed(k), gilgal: paintGilgal(k) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { bank: 120, bed: 110, gilgal: 140 }[where], 2.5);
      f.haze = 0.09; f.wash = 0.45;
      ({ bank, bed, gilgal })[where](f, s, A, t, v, n);
      A.where = where;
    },
    post(f, s, A) {
      const t = s.now;
      if (A.heap > 0.02 || A.back > 0.02) D.haze(f, t, 122, 150, 0xe4f4ec, 0.2 * Math.max(A.heap, A.back), 0.6);
      if (A.where === 'gilgal') D.particles(t, 0.3, 5, (i, age, u) => { const a = Math.sin(u * Math.PI) * 0.4; f.add((h2(i, 83) * 500 + age * 10) % 480, 140 + h2(i, 84) * 100 + Math.sin(age + i) * 6, a, a * 0.75, a * 0.5); });
    },
  });
})(globalThis.Diorama);
