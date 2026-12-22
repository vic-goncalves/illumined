// 1 Kings 17. Elijah tells Ahab there will be no rain until he says so, and is sent to hide in a gorge, where ravens
// feed him until the brook dries up. Then God sends him to a widow in Zarephath, who is gathering sticks for a last
// meal. Her flour and oil do not run out. Her son dies, and Elijah carries him upstairs, and brings him down alive.
// Its own: narrow places. A gorge seen from its floor, two walls and a ribbon of sky, green while the water lasts
// and then grey; and the widow's house cut open like a doll's house, the store below and the loft above, so that the
// whole of the grief and its answer goes up one ladder and comes down it again.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  const placeOf = (n) => (n === 1 ? 'ivory' : n <= 9 ? 'gorge' : n <= 14 ? 'gate' : 'house');
  const SKIES = {
    ivory: { cols: [0x5c94bc, 0x8cb8c8, 0xbcd0c8, 0xe0dcbc, 0xf4e8c4], amb: [0.92, 0.88, 0.84] },
    green: { cols: [0x5c98c0, 0x7cb0cc, 0xa0c4d0, 0xc4d8d0, 0xe0e4cc], amb: [0.86, 0.9, 0.88] },
    glow: { cols: [0x5c5c8c, 0x907c98, 0xc89890, 0xecb888, 0xfcd498], amb: [0.8, 0.72, 0.74] },
    dry: { cols: [0xc0b898, 0xccc4a0, 0xdcd0a8, 0xe8dcb4, 0xf0e4c0], amb: [0.92, 0.86, 0.78] },
    coast: { cols: [0x5088b8, 0x80b0cc, 0xb4d0d0, 0xe4dcc0, 0xf8e4bc], amb: [1.0, 0.95, 0.88] },
    day: { cols: [0x70a0bc, 0x98b8c4, 0xc4ccc0, 0xe4d8b8, 0xf4e4c0], amb: [0.84, 0.79, 0.74] },
    night: { cols: [0x0a1030, 0x101a40, 0x182850, 0x243a62, 0x344c72], amb: [0.4, 0.4, 0.58] },
    morn: { cols: [0x5870a4, 0x9898b4, 0xe0b4ac, 0xfcd0a0, 0xffe8b8], amb: [0.88, 0.82, 0.78] },
  };
  const skyOf = (n) => (n === 1 ? 'ivory' : n <= 5 ? 'green' : n === 6 ? 'glow' : n <= 9 ? 'dry' : n <= 14 ? 'coast' : n <= 16 ? 'day' : n <= 21 ? 'night' : 'morn');
  const GOLD = [0xf4d070, 0xc89038];

  // ================================================================ the ivory house (17:1)
  function paintIvory(k) {
    const L = k.layer(540, 270);
    D.paintRange(L, { ridge: (x) => 116 + Math.sin(x / 50) * 9 + vnoise(x / 24, 0, 5101) * 9, cols: [0xa8c088, 0x88a474, 0x6c8864, 0x547058], foot: 0xbcc898, grain: 24, light: -1, seed: 5102 });
    for (let y = 0; y < 270; y++) for (let x = 0; x < 540; x++) { if (y > 204) { const p = (y - 200) / 70, u = Math.floor((x - 270) / (0.7 + p) / 30 + 100), r = Math.floor(Math.sqrt(p) * 5); L.put(x, y, (u + r) % 2 ? 0x486c88 : 0xe0d8c4); continue; } const c = ((x - 30) % 160 + 160) % 160; if (c > 34 && c < 150 && y > 66 && y < 172) continue; const panel = y > 178 || y < 58; L.put(x, y, c <= 34 && y > 58 ? (c < 3 || c > 31 ? 0xb8a88c : mixc(0xfcf4e0, 0xc0b09c, clamp(c / 34 + (bayer(x, y) - 0.5) * 0.2, 0, 1))) : panel && (y % 58 < 3) ? 0xd8a848 : panel && ((x >> 3) + (y >> 3)) % 3 === 0 ? 0xdccbae : 0xf0e6d0); }
    for (let i = 0; i < 4; i++) for (const d of [-1, 1]) L.poly([[47 + i * 160, 74], [47 + i * 160 + d * 20, 58], [47 + i * 160 + d * 6, 58]], 0x487090);
    return L;
  }
  function ivory(f, s, A, t, v) {
    f.camera(0); f.layer(A.ivory, 1, { x: -30 }); const P = f.at(1); for (let i = 0; i < 3; i++) P.rect(326 - i * 8, 226 + i * 8, 90 + i * 16, 9, i % 2 ? 0xd0c0a4 : 0xf4e8d0); P.rect(398, 150, 9, 78, 0xe4b850); P.rect(344, 196, 60, 7, 0xe4b850); P.rect(346, 203, 5, 24, 0xb88438);
    D.drawCast(f, s, A.mem, { elijah: { x: 178, y: 252, scale: 4, dir: 1, look: 'ahead', hand: v > 1 ? [6, -23] : [5, -10] }, ahab: { x: 366, y: 226, z: 8000, scale: 4, dir: -1, pose: 'sit', turban: GOLD, look: 'ahead', hand: [6, -10] }, court: { person: 'jared', x: 436, y: 246, scale: 3, dir: -1, look: 'ahead' } }, { elijah: 60, ahab: 366, court: 436 }, { walk: () => ({ pace: 80, max: 1.6 }), wind: 0.4 }); f.light(190, 180, 130, 0.45, 1);
  }

  // ================================================================ the gorge of Cherith (17:2-9)
  const mid = (y) => 250 + Math.sin((y - 120) / 34) * 22;
  function paintGorge(k) {
    const L = k.layer(560, 270), W = k.layer(560, 270), G = k.layer(560, 270);
    const lw = (y) => 168 - (y / 270) * 34 + (vnoise(y / 13, 1, 5110) - 0.5) * 34 + (y % 46 < 6 ? 6 : 0), rw = (y) => 322 + (y / 270) * 40 + (vnoise(y / 15, 7, 5111) - 0.5) * 36 - (y % 38 < 5 ? 6 : 0);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 560; x++) { const xx = x - 40, l = lw(y), r = rw(y), floor = y > 150 + Math.abs(xx - 250) * 0.24; if (floor) { const p = (y - 150) / 120; L.put(x, y, mixc(0xd8c8a4, 0x94806c, clamp(p * 0.3 + Math.abs(xx - 250) / 360 + (vnoise(x / 15, y / 5, 5112) - 0.4) * 0.5, 0, 1))); continue; } if (xx > l && xx < r) { if (y > 118) L.put(x, y, mixc(0xc4b8a0, 0x9c9088, (y - 118) / 40)); else if (y > 84 + Math.abs(xx - 214) * 0.22 + (vnoise(x / 17, 0, 5118) - 0.5) * 26) L.put(x, y, 0xd0c4ac); continue; } const left = xx <= l, d = left ? l - xx : xx - r, bed = (y + vnoise(x / 60, 0, left ? 5113 : 5114) * 26) % 23, face = left ? mixc(0xb89478, 0x54444c, clamp(d / 150 + (vnoise(x / 13, y / 24, 5115) - 0.5) * 0.7, 0, 1)) : mixc(0xecc89c, 0x9c7864, clamp(d / 170 + (vnoise(x / 13, y / 24, 5116) - 0.5) * 0.7, 0, 1)); L.put(x, y, bed < 2 ? (left ? 0x5c484c : 0xa07c64) : bed < 4 && !left ? 0xfce0b4 : face); }
    for (let y = 146; y < 270; y++) { const p = (y - 146) / 124, w = 5 + p * 46; for (let d = -w; d <= w; d++) { const x = 40 + mid(y) + d, e = Math.abs(d) / w; W.put(x, y, e > 0.93 ? 0xe4f0e4 : mixc(0x9cd0d0, 0x3c7c8c, clamp(e * -0.5 + 0.6 + (vnoise(x / (4 + p * 8), y / (1 + p * 1.5), 5117) - 0.5) * 1.3, 0, 1))); } for (let d = -w; d <= w; d++) L.put(40 + mid(y) + d, y, h2(Math.floor((d + 90) / 5), Math.floor(y / 3)) > 0.6 ? 0xc8b8a0 : 0xa89888); }
    for (let i = 0; i < 190; i++) { const y = 150 + h2(i, 1) ** 1.3 * 118, p = (y - 146) / 124, sd = i % 2 ? 1 : -1, x = 40 + mid(y) + sd * (9 + p * 52 + h2(i, 2) * (16 + p * 60)), h = 5 + p * 19; for (let j = -2; j <= 2; j++) G.line(x, y, x + j * h * 0.22, y - h + Math.abs(j) * 2, [0x88b068, 0x5c8850, 0x44704c][(i + j + 2) % 3], p > 0.5 ? 2 : 1); if (i % 13 === 0) G.ellipse(x, y - h, 2, 2, 0xd87c98); }
    for (let i = 0; i < 240; i++) { const left = i % 2, y = 34 + h2(i, 3) * 110, x = 40 + (left ? lw(Math.floor(y)) - h2(i, 4) ** 2 * 50 : rw(Math.floor(y)) + h2(i, 4) ** 2 * 50); G.ellipse(x, y + h2(i, 5) * 12, 4, 3, [0x7ca464, 0x587c50, 0x446848][i % 3]); }
    return { L, W, G };
  }
  function raven(P, x, y, d, t, bread) { P = P.as('raven'); const up = Math.sin(t * 9) * 9; P.poly([[x - 3, y], [x - 17, y - up], [x - 7, y - up * 0.3 + 4]], 0x2c2c3c); P.poly([[x + 3, y], [x + 17, y - up], [x + 7, y - up * 0.3 + 4]], 0x3c3c50); P.ellipse(x, y + 1, 9, 4, (px, py) => (py < y ? 0x5c5c74 : 0x242430)); P.ellipse(x + d * 9, y - 2, 4, 3, 0x34344a); P.rect(x + d * 13 - (d < 0 ? 3 : 0), y - 2, 4, 2, 0x181820); P.poly([[x - d * 7, y], [x - d * 16, y - 2], [x - d * 15, y + 4]], 0x242430); if (bread) P.ellipse(x + d * 16, y + 3, 5, 3, 0xe8b46c); }
  function gorge(f, s, A, t, v, n) {
    f.camera(0); if (n >= 7) D.shine(f, 236, 46, { r: 11, halo: 120 }); else D.overcast(f); const live = s.track('live', n <= 6 ? 1 : 0, 3); f.layer(A.gorge.L, 1, { x: -40 }); if (live > 0.02) f.layer(A.gorge.W, 1, { x: -40, reveal: live }); f.layer(A.gorge.G, 1, { x: -40, reveal: 0.25 + live * 0.75 }); const P = f.at(1);
    if (live > 0.4) for (let i = 0; i < 26; i++) { const u = (t * 0.22 + h2(i, 6)) % 1, y = Math.round(148 + u * u * 120), w = 4 + u * u * 36; P.rect(Math.round(mid(y) + (h2(i, 7) - 0.5) * w * 1.5), y, 2 + Math.round(u * 5), 1, 0xf0fcf4); }
    const sit = n >= 5 && n <= 7; D.drawCast(f, s, A.mem, { elijah: { x: n <= 4 ? 176 : 182, y: 250, scale: 4, dir: 1, pose: sit ? 'sit' : n === 2 ? 'kneel' : 'stand', look: n === 2 || n === 4 || n === 8 ? 'up' : n === 7 ? 'down' : 'ahead', hold: n === 3 || n === 9 ? 'staff' : null, smile: n === 6, hand: { 4: [6, -18], 5: [9, -7], 6: [9, -17], 7: [10, -5], 8: [5, -16] }[n] || null } }, { elijah: 110 }, { walk: () => ({ pace: 40, max: 2 }), wind: 0.4 }); f.light(196, 190, 110, 0.45, 1);
    if (n === 2 || n === 8 || n === 9) f.light(240, 110, 130, 0.5, 1);
    const birds = s.track('birds', n === 4 || n === 6 ? 1 : n === 5 ? 0.6 : 0, 1.4); if (birds > 0.02) { const Q = f.at(1, { reveal: birds, shadow: false }), near = n === 6; for (const [i, bx, by] of [[0, near ? 246 : 270, near ? 176 : 112], [1, near ? 300 : 214, near ? 138 : 96], [2, 330, 108]]) raven(Q, Math.round(bx + Math.sin(t * 0.7 + i * 2) * 7), Math.round(by + Math.sin(t * 1.1 + i) * 4), -1, t + i, near); }
  }

  // ================================================================ the gate of Zarephath (17:10-14)
  function paintGate(k) {
    const L = k.layer(560, 270);
    for (let y = 112; y < 190; y++) for (let x = 0; x < 330; x++) { const p = (y - 112) / 78; L.put(x, y, y < 113 ? 0xe8f0e0 : mixc(0x8cc4c8, 0x3c7898, clamp(0.3 + p * 0.6 + (vnoise(x / (6 + p * 18), y / (1 + p * 2), 5120) - 0.5) * 0.9, 0, 1))); }
    for (const [x, y, q] of [[84, 122, 1], [196, 118, 0.7]]) { L.poly([[x - 17 * q, y], [x + 19 * q, y - 2], [x + 12 * q, y + 6 * q], [x - 12 * q, y + 6 * q]], 0x6c4838); L.poly([[x + 1, y - 26 * q], [x + 15 * q, y - 5], [x + 1, y - 4]], 0xf4e4c8); L.line(x, y, x, y - 28 * q, 0x5c4038, 1); }
    D.paintLand(L, { top: 0, line: (x) => 178 - Math.max(0, x - 150) * 0.03 + vnoise(x / 13, 0, 5121) * 5, seed: 5122, cols: [0xe8d4a8, 0xd8c094, 0xc0a47c, 0xa48a6c, 0x8c7460], marks: [['stone', 4, [0xf8ecd0, 0xb8a48c, 0x7c6c64]], ['grass', 3, [0xd0bc80, 0x9c8c60, 0x6c6450]]] });
    for (let y = 24; y < 208; y++) for (let x = 312; x < 560; x++) { const arch = x > 380 && x < 446 && (y > 104 || ((x - 413) / 33) ** 2 + ((y - 104) / 28) ** 2 < 1); if (y < 38 && x % 26 < 11) continue; L.put(x, y, arch ? (y > 192 ? 0xb89c80 : mixc(0x4c4450, 0x7c6464, clamp((x - 380) / 66, 0, 1))) : x < 318 ? 0x9c8c84 : y % 15 < 1 || (x + Math.floor(y / 15) * 13) % 32 < 1 ? 0xc4b4a0 : mixc(0xf8f0dc, 0xdcccb8, h2(Math.floor((x + Math.floor(y / 15) * 13) / 32), Math.floor(y / 15)) * 0.9)); }
    for (let i = 0; i < 4; i++) { const x0 = 322 + i * 14 + (i > 1 ? 110 : 0), h = 74 + h2(i, 8) * 26; for (let y = 52; y < 52 + h; y++) for (let x = 0; x < 12; x++) L.put(x0 + x, y, Math.sin(x * 0.9 + y * 0.06) > 0 ? [0x9c4c94, 0x74408c][i % 2] : 0x54286c); } // cloth dyed purple, hung to dry
    return L;
  }
  function gate(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 122, 66, { r: 13, halo: 130 }); f.layer(A.gate, 1, { x: -40 }); const P = f.at(1); for (let i = 0; i < 16; i++) { const x = 206 + h2(i, 9) * 130, y = 238 + h2(i, 10) * 24; P.line(x, y, x + 13, y - 4 + h2(i, 11) * 7, 0x7c5c44, 2); }
    D.drawCast(f, s, A.mem, { elijah: { x: 158, y: 250, scale: 4, dir: 1, look: 'ahead', hold: n === 10 && v < 1 ? 'staff' : null, hand: { 10: [8, -15], 11: [9, -18], 13: [10, -12], 14: [6, -22] }[n] || null }, widow: { person: 'widow', x: n === 11 ? 312 : 270, y: 248, scale: 4, dir: n === 11 && v < 1.4 ? 1 : -1, pose: n === 10 && v < 2.4 ? 'work' : 'stand', look: n === 12 ? 'down' : 'ahead', hold: n === 10 ? null : 'wood', smile: n === 14 }, boy: { person: 'widowson', x: 346, y: 236, scale: 2, dir: -1, look: 'ahead' } }, { elijah: 60, widow: 270, boy: 346 }, { walk: () => ({ pace: 60, max: 1.6 }), wind: 0.5 }); if (n >= 13) f.light(214, 190, 120, 0.45, 1);
  }

  // ================================================================ the house, cut open (17:15-24)
  const UP = 164, DN = 262, X0 = 92, X1 = 396;
  function paintHouse(k) {
    const L = k.layer(540, 270), ox = 30;
    for (let i = 0; i < 14; i++) { const x = i * 42 - 10, h = 40 + h2(i, 12) * 50; L.rect(x, 250 - h, 40, h + 20, i % 2 ? 0x8c8488 : 0x7c7880); L.rect(x, 250 - h, 40, 2, 0xb4a8a4); if (h2(i, 13) > 0.5) L.rect(x + 14, 262 - h, 7, 9, 0x4c4854); }
    for (let y = 46; y < 270; y++) for (let x = X0 - 12; x < X1 + 12; x++) { const wall = x < X0 || x >= X1, slab = (y >= UP && y < UP + 10) || y < 58 || y >= DN; if ((y < 50 && !wall) || (x >= X0 + 26 && x < X0 + 56 && y >= 84 && y < 118)) continue; const upper = y < UP; L.put(x + ox, y, wall ? (y % 11 < 1 || (x + Math.floor(y / 11) * 9) % 22 < 1 ? 0x9c7c64 : 0xd8b48c) : slab ? (y === UP || y === 50 || y === DN ? 0xe8c898 : (x % 26 < 13 && y < DN) ? 0x7c5844 : 0xa88464) : mixc(upper ? 0xd4bc9c : 0xc89c78, upper ? 0xa08874 : 0x94705c, clamp(vnoise(x / 26, y / 15, 5130) * 0.8 + (bayer(x, y) - 0.5) * 0.12 + (y < (upper ? 66 : 184) ? 0.3 : 0), 0, 1))); }
    L.rect(X0 + ox + 24, 81, 34, 3, 0x8c6448); L.rect(X0 + ox + 24, 118, 34, 3, 0xe8c898); // the loft's window
    for (const d of [0, 15]) L.line(340 + ox + d, DN, 352 + ox + d, UP - 24, 0x8c6044, 3); for (let i = 0; i < 12; i++) L.line(341 + ox + i, DN - 8 - i * 10, 355 + ox + i, DN - 8 - i * 10, 0xb88458, 2); L.rect(338 + ox, UP, 38, 10, 0x4c3c40);
    L.rect(196 + ox, UP - 18, 96, 6, 0xb08058); L.rect(200 + ox, UP - 12, 5, 12, 0x7c5440); L.rect(284 + ox, UP - 12, 5, 12, 0x7c5440); L.rect(196 + ox, UP - 25, 96, 8, 0xe4d4bc); L.ellipse(208 + ox, UP - 28, 11, 5, 0xf8ecd8); // his bed
    L.ellipse(122 + ox, DN - 6, 24, 7, 0x74544a); L.rect(112 + ox, 178, 50, 4, 0x7c5444); for (let i = 0; i < 3; i++) L.ellipse(120 + ox + i * 16, 173, 5, 6, i % 2 ? 0xb87854 : 0xd89c70);
    return L;
  }
  function house(f, s, A, t, v, n) {
    f.camera(0); const night = s.track('night', n >= 17 && n <= 21 ? 1 : 0, 2); if (n >= 22) D.shine(f, 446, 92, { r: 13, halo: 120 }); else D.overcast(f); if (night > 0.02) { D.drawStars(f, t, A.stars, night); D.moon(f, 440, 60, 0.35, 8); } f.layer(A.house, 1, { x: -30 }); const P = f.at(1), lift = n >= 19;
    D.fire(P.as('fire'), t, 122, DN - 5, 6, 9, 1); f.light(122, DN - 14, 130, 0.9, 1); f.light(240, 214, 130, 0.4, 1); P.rect(178, 94, 9, 4, 0xc88860); D.fire(P.as('lamp'), t, 182, 93, 2, 7, 1); f.light(182, 100, 140, 0.35 + 0.6 * night, 1);
    P.ellipse(300, DN - 14, 14, 15, (x) => (x < 296 ? 0xd89870 : 0xa46c50)); P.rect(289, DN - 31, 22, 4, 0xe8b488); P.ellipse(300, DN - 31, 9, 3, 0xfcf8ec); P.ellipse(324, DN - 7, 6, 8, 0xb87854); P.rect(322, DN - 18, 4, 5, 0xd89870); if (n === 16) { f.light(304, DN - 30, 60, 0.9, 1); for (let i = 0; i < 9; i++) { const u = (t * 0.5 + i / 9) % 1; P.glow(300 + Math.round(Math.sin(i * 4) * 9), Math.round(DN - 34 - u * 18), 0xfff4d0, 1); } }
    const c = {}, meal = n <= 16, boyUp = n >= 19 && n <= 22;
    c.elijah = { x: meal ? 246 : n === 17 ? 272 : n === 18 ? 262 : n >= 23 ? 252 : n === 19 ? 178 : n === 20 ? 172 : 214, y: lift && n <= 22 ? UP + 1 : DN, scale: 3, dir: meal || (n >= 17 && n <= 18) || n >= 23 ? -1 : 1, pose: meal ? 'sit' : n === 20 ? 'kneel' : 'stand', look: n === 20 ? 'up' : n === 21 || n === 19 ? 'down' : 'ahead', smile: meal || n >= 22, hand: { 15: [6, -9], 16: [6, -12], 18: [5, -9], 19: [9, -9], 20: [7, -21], 21: [10, -8], 22: [8, -17], 23: [9, -12] }[n] || null, fade: 0.9 };
    c.widow = { person: 'widow', x: meal ? 176 : n >= 23 ? 196 : 186, y: DN, scale: 3, dir: 1, pose: n >= 23 || n === 18 ? 'stand' : meal && n === 15 ? 'stand' : 'sit', look: n === 17 ? 'down' : n >= 19 && n <= 22 ? 'up' : 'ahead', smile: meal || n >= 23, hold: null, hand: { 15: [8, -13], 16: [7, -9], 17: [7, -7], 18: [10, -15], 20: [3, -13], 23: [9, -14], 24: [3, -16] }[n] || [5, -8] };
    c.boy = { person: 'widowson', x: meal ? 214 : n <= 18 ? 224 : n <= 21 ? 252 : n === 22 ? 254 : 222, y: boyUp ? UP - 24 : n === 17 || n === 18 ? DN - 2 : DN, scale: 2, dir: n >= 22 ? -1 : 1, pose: meal ? 'sit' : n <= 21 ? 'lie' : n === 22 ? 'sit' : 'stand', look: 'ahead', smile: meal || n >= 22, hand: n >= 23 ? [-6, -13] : null, fade: 0.9 };
    D.drawCast(f, s, A.mem, c, { elijah: 272, widow: 176, boy: 214 }, { walk: () => ({ pace: 60, max: 1.4 }), wind: 0 });
    if (meal) { P.ellipse(212, DN + 1, 34, 4, 0xc89c6c); for (let i = 0; i < 4; i++) P.ellipse(194 + i * 12, DN - 1, 6, 3, 0xe8b46c); } if (n >= 20 && n <= 22) f.light(250, UP - 40, 90, n === 20 ? 0.3 : n === 21 ? 0.55 : 1, 1); if (n >= 23) f.light(222, DN - 36, 90, 0.7, 1);
  }

  const wear = (who, cloth) => ({ ...D.PEOPLE[who], cloth });
  D.PEOPLE.widow = wear('naomi', [0x8c7c9c, 0x685c7c, 0x483f5c]); D.PEOPLE.widowson = wear('son', [0xe8c87c, 0xbc9854, 0x84683c]);
  D.scene({
    id: 'cherith',
    textArea: 'top',
    verses: {
      '17:1': 'In the ivory house Elijah raises his hand before king Ahab: no dew and no rain, until I say so.',
      '17:2': 'Then God speaks to him.',
      '17:3': 'Go east, and hide by the brook Cherith.',
      '17:4': 'You will drink from the brook, and I have told the ravens to feed you.',
      '17:5': 'So he goes, and lives down in the gorge beside the water.',
      '17:6': 'Morning and evening the ravens come down to him with bread and meat.',
      '17:7': 'No rain falls. The brook shrinks to nothing, and the green goes out of the gorge.',
      '17:8': 'And God speaks to him again.',
      '17:9': 'Get up and go to Zarephath by the sea. A widow there will feed you.',
      '17:10': 'At the town gate a widow is picking up sticks. Could you bring me a little water? he asks.',
      '17:11': 'As she turns to fetch it he calls after her: and a piece of bread?',
      '17:12': 'I have only a handful of flour and a little oil. I am going to cook it for my son and me, and then we will die.',
      '17:13': 'Do not be afraid, he tells her. Make a small cake for me first, and then one for yourselves.',
      '17:14': 'The flour will not run out, nor the oil, until the day the Lord sends rain.',
      '17:15': 'She does as he said, and the three of them eat together, day after day.',
      '17:16': 'The jar of flour is never empty, and the oil never fails.',
      '17:17': 'Then her son falls ill, and grows worse, until there is no breath left in him.',
      '17:18': 'Is this why you came to me, man of God, she cries, to kill my son?',
      '17:19': 'Give him to me, he says, and carries him up to the loft, and lays him on his own bed.',
      '17:20': 'He kneels and cries out: Lord, have you brought this even on the widow who took me in?',
      '17:21': 'Three times he stretches himself over the child: let his life come back into him.',
      '17:22': 'The Lord hears him, and the child breathes, and sits up.',
      '17:23': 'Elijah brings him down the ladder to his mother: look, your son is alive.',
      '17:24': 'Now I know, she says, that you are a man of God, and that what you speak is true.',
    },
    setup(k) { return { mem: {}, ivory: paintIvory(k), gorge: paintGorge(k), gate: paintGate(k), house: paintHouse(k), stars: D.makeStars(170, 520, 200) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { ivory: 130, gorge: 120, gate: 112, house: 200 }[where], 2);
      f.haze = 0.08; f.wash = 0.4;
      ({ ivory, gorge, gate, house })[where](f, s, A, t, v, n);
      A.where = where; A.n = n;
    },
    post(f, s, A) { if (A.where === 'gorge') D.shaft(f, s.now, 250, 240, A.n >= 7 ? 0.1 : 0.2, { spread: 50, lean: 0.35, color: [1, 0.92, 0.72] }); },
  });
})(globalThis.Diorama);
