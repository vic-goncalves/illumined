// Esther 3-4. Everyone at the king's gate bows to Haman except Mordecai, a Jew, and for that Haman gets an order from
// the king to kill every Jew in the empire. Mordecai puts on sackcloth and cries out in the street. Queen Esther, his
// cousin, asks what is wrong; he sends word that she must go to the king. If I perish, she answers, I perish.
// Its own: upright and flat, above and below. A square seen from the top of the gate at sundown, everyone in it on
// the ground and one man standing, with the only long shadow; then a high wall of glazed brick, the queen's lit
// gallery over a dark street, and one servant carrying words between them until it is morning.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  // One number a verse: 1-15 is chapter 3, 16-32 is chapter 4.
  const num = (ref) => { const [c, v] = ref.split(':').map(Number); return c === 3 ? v : 15 + v; };
  const placeOf = (n) => (n <= 6 ? 'square' : n === 7 ? 'lots' : n <= 12 ? 'hall' : n <= 14 ? 'post' : 'wall');
  const SKIES = {
    late: { cols: [0xd8a878, 0xe0b07c, 0xe8b880, 0xf0c48c, 0xf8d098], amb: [0.96, 0.82, 0.7] },
    lamp: { cols: [0x14142c, 0x1c1c38, 0x282444, 0x383050, 0x4c3c58], amb: [0.42, 0.38, 0.48] },
    hall: { cols: [0x6c9cb8, 0x94b8c0, 0xc4d0c0, 0xe8dcb4, 0xf8e8c0], amb: [0.82, 0.76, 0.72] },
    morn: { cols: [0x5078ac, 0x8ca8bc, 0xccc4b4, 0xf0d4a4, 0xfce4b4], amb: [0.94, 0.88, 0.8] },
    noon: { cols: [0x5c94bc, 0x88b4c4, 0xbcd0c4, 0xe4dcb8, 0xf4e8c4], amb: [0.86, 0.82, 0.8] },
    dusk: { cols: [0x343868, 0x645880, 0xa07084, 0xdc9878, 0xf8c484], amb: [0.68, 0.6, 0.7] },
    night: { cols: [0x080e28, 0x0e1838, 0x16244a, 0x22345c, 0x34466c], amb: [0.42, 0.44, 0.66] },
    dawn: { cols: [0x40548c, 0x8484ac, 0xcca4ac, 0xf8c49c, 0xfce4b0], amb: [0.8, 0.74, 0.78] },
  };
  const skyOf = (n) => (n <= 6 ? 'late' : n === 7 ? 'lamp' : n <= 12 ? 'hall' : n <= 14 ? 'morn' : n <= 18 ? 'noon' : n <= 24 ? 'dusk' : n <= 30 ? 'night' : 'dawn');
  const CROWN = [0xf4d070, 0xc89038], HAT = [0xe4dcd8, 0x9088a0], SACK = [0xa09078, 0x74685a, 0x504a44];
  const glaze = (x, y, w, h, a, b, j) => { const r = Math.floor(y / h), o = (r % 2) * (w >> 1); return y % h < 1 || (x + o) % w < 1 ? j : mixc(a, b, h2(r, Math.floor((x + o) / w)) * 0.8 + (bayer(x, y) - 0.5) * 0.1); };

  // ================================================================ the square, from the top of the gate (3:1-6)
  function paintSquare(k) {
    const L = k.layer(540, 270);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 540; x++) { const p = 0.35 + y / 270 * 0.65, u = (x - 270) / p + 4000, r = Math.floor(Math.pow(y / 270, 0.8) * 15), q = Math.floor((u + (r % 2) * 22) / 44); L.put(x, y, (u + (r % 2) * 22) % 44 < 1.5 || Math.abs(Math.pow(y / 270, 0.8) * 15 - r) < 0.06 ? 0xb08c70 : mixc(0xecd0a8, 0xd0b08c, h2(q, r))); }
    for (let y = 0; y < 270; y++) { const p = 0.35 + y / 270 * 0.65, w = 58 * p; for (const sd of [-1, 1]) for (let d = 0; d < 4 * p; d++) L.put(270 + sd * (w + d), y, 0x4c88a8); } // the king's way, edged in blue
    for (let x = 0; x < 540; x++) for (let y = 0; y < 34; y++) L.put(x, y, y > 30 ? 0xa07c68 : x > 228 && x < 312 ? (y < 4 ? 0xe8c068 : 0x5c4450) : y < 8 ? ((x >> 3) % 2 ? 0xe8c068 : 0x3c7ca4) : glaze(x, y, 16, 7, 0x4c8cb0, 0x346c90, 0x285470));
    for (let x = 0; x < 540; x++) for (let y = 252; y < 270; y++) { const cr = x % 40 < 24 ? 252 : 262; if (y >= cr) L.put(x, y, y < cr + 2 ? 0xfce8c0 : glaze(x, y, 20, 9, 0x54708c, 0x3c5470, 0x2c3c54)); } // the parapet we look over
    return L;
  }
  const shade = (P, x, y, len, w, c = 0x9c7460) => { for (let i = 0; i < len; i++) for (let d = 0; d < w; d++) if (bayer(x + i, y + d) < 0.86 - (i / len) * 0.3) P.put(Math.round(x + i), Math.round(y - i * 0.1 + d), c); };
  function square(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f); f.layer(A.square, 1, { x: -30 }); const P = f.at(1), flat = n >= 2, MX = 118, MY = 196; for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) { const y = 74 + r * 37, x = 22 + i * 54 + (r % 2) * 20; if (Math.abs(x - 240) < 40 + r * 7 || x > 462 || Math.hypot(x - MX, y - MY) < 34) continue; if (flat) shade(P, x + 5, y - 4, 22, 5); else shade(P, x + 4, y - 4, 58, 5); }
    shade(P, MX + 6, MY - 6, 250, 12, 0x6c4a44);
    D.drawCrowd(f, s, A.mem, 'servants', 45, (i) => { const r = Math.floor(i / 9), y = 74 + r * 37, x = 22 + (i % 9) * 54 + (r % 2) * 20; if (Math.abs(x - 240) < 40 + r * 7 || x > 462 || Math.hypot(x - MX, y - MY) < 34) return null; if (n >= 3 && n <= 4 && Math.hypot(x - MX, y - MY) < 76) return null; return { who: ['nahor', 'cainan', 'jared', 'lot', 'jabal', 'isaacman'][(i * 5) % 6], turban: i % 2 ? HAT : null, x, y, scale: 2, dir: x < 240 ? 1 : -1, pose: flat ? 'kneel' : 'stand', look: flat ? 'down' : 'ahead', hand: flat ? [8, -3] : null }; }, { dur: 1.2 });
    const c = { mordecai: { x: MX, y: MY, scale: 3, dir: 1, look: 'ahead', hand: n === 4 ? [4, -15] : null }, haman: { turban: [0x2c2830, 0xd8a848], x: 240, y: { 1: 178, 2: 176, 3: 220, 4: 214, 5: 206, 6: 206 }[n], scale: 3, dir: n === 1 ? 1 : -1, look: 'ahead', hand: { 1: [6, -16], 5: [9, -15], 6: [7, -20] }[n] || null } }; if (n === 3) c.haman.y = 236; if (n === 1) c.kingabove = { person: 'ahasuerus', turban: CROWN, x: 278, y: 174, scale: 3, dir: -1, look: 'ahead', hand: [9, -17] };
    if (n === 3 || n === 4) for (let i = 0; i < 2; i++) { const tell = n === 4 && i === 1; c[`ask${i}`] = { person: ['cainan', 'jared'][i], turban: HAT, x: tell ? 206 : [74, 160][i], y: tell ? 210 : [206, 206][i], scale: 3, dir: tell ? 1 : [1, -1][i], look: 'ahead', hand: tell ? [-8, -15] : [7, -15] }; }
    D.drawCast(f, s, A.mem, c, { mordecai: MX, haman: 240, kingabove: 276, ask0: 40, ask1: 196 }, { walk: () => ({ pace: 50, max: 2 }), wind: 0.3 }); f.light(MX + 4, MY - 44, 70, 0.4, 1); const crowd = s.track('kin', n === 6 ? 1 : 0, 1.6); if (crowd > 0.02) { const V = f.at(1, { reveal: crowd, shadow: false }); for (let i = 0; i < 9; i++) { const x = 30 + (i % 5) * 26 + (i > 4 ? 12 : 0), y = i > 4 ? 164 : 146; D.person(V, x, y, { who: D.FOLK[i], figure: 'vision', dir: 1 }); } f.light(84, 140, 80, 0.7 * crowd, 1); }
  }

  // ================================================================ casting Pur (3:7)
  function paintLots(k) {
    const L = k.layer(520, 270); for (let y = 0; y < 270; y++) for (let x = 0; x < 520; x++) L.put(x, y, y < 84 || y > 142 ? mixc(0x74484c, 0x44303c, clamp(vnoise(x / 30, y / 18, 5601) + (bayer(x, y) - 0.5) * 0.1, 0, 1)) : y < 88 || y > 138 ? 0xd8a848 : 0x2c5878);
    for (let i = 0; i < 12; i++) { const x = 42 + i * 38, y = 113; L.ellipse(x, y, 15, 17, i < 3 ? 0x9cb870 : i < 6 ? 0xe0c068 : i < 9 ? 0xc88450 : 0x9cb0c4); if (i < 3) for (let j = 0; j < 5; j++) L.ellipse(x - 6 + j * 3, y - 5 + (j % 2) * 7, 2, 2, 0xf8d8dc); else if (i < 6) for (let j = -2; j <= 2; j++) L.line(x, y + 11, x + j * 4, y - 9, 0x9c7830, 1); else if (i < 9) { L.ellipse(x, y + 2, 6, 7, 0x743c5c); } else for (let j = 0; j < 7; j++) L.rect(x - 8 + (j * 5) % 16, y - 10 + j * 3, 1, 4, 0xf4fcfc); } return L; // the twelve months, painted round the room
  }
  function lots(f, s, A, t, v) {
    f.camera(0); f.layer(A.lots, 1, { x: -20 }); const P = f.at(1), m = Math.min(11, Math.floor(v * 3.2)), mx = 22 + m * 38; f.light(mx, 113, 52, 1.1, 1); for (let a = 0; a < 40; a++) P.glow(Math.round(mx + Math.cos(a / 6.37) * 17), Math.round(113 + Math.sin(a / 6.37) * 19), 0xffe08c, 1);
    D.drawCast(f, s, A.mem, { haman: { turban: [0x2c2830, 0xd8a848], x: 146, y: 262, scale: 4, dir: 1, pose: 'sit', look: 'ahead', smile: m === 11, hand: [7, -13] }, mage0: { person: 'phichol', turban: HAT, x: 318, y: 262, scale: 4, dir: -1, pose: 'sit', look: 'down', hand: [9, -12 - Math.round(Math.abs(Math.sin(t * 3)) * 3)] }, mage1: { person: 'jared', turban: HAT, x: 376, y: 258, scale: 3, dir: -1, look: 'down' } }, { haman: 146, mage0: 318, mage1: 376 }, { wind: 0 });
    P.poly([[176, 232], [292, 232], [306, 248], [162, 248]], 0xc89464); P.rect(162, 248, 144, 6, 0x7c5440); for (let i = 0; i < 4; i++) { const q = (t * 0.8 + i * 0.13) % 1, x = 208 + i * 20, y = 240 - Math.abs(Math.sin(q * Math.PI)) * 14; P.rect(x, Math.round(y) - 7, 8, 8, 0xfcf0d8); P.rect(x + 6, Math.round(y) - 6, 2, 7, 0xb8a490); P.rect(x + 2, Math.round(y) - 5, 2, 2, 0x4c3c40); } P.rect(176, 222, 9, 5, 0xc88860); D.fire(P.as('lamp'), t, 180, 222, 4, 12, 1); f.light(200, 214, 200, 1.1, 1);
  }

  // ================================================================ the hall of columns (3:8-12)
  function paintHall(k) {
    const L = k.layer(540, 270); D.paintRange(L, { ridge: (x) => 128 + vnoise(x / 30, 0, 5610) * 14, cols: [0xc4bcb0, 0xa8a09c, 0x8c8488, 0x746c78], foot: 0xd4ccb8, grain: 24, light: -1, seed: 5611 });
    for (let y = 176; y < 270; y++) for (let x = 0; x < 540; x++) { const p = (y - 172) / 98, u = (x - 270) / (0.5 + p) + 3000, r = Math.floor(Math.sqrt(p) * 6); L.put(x, y, u % 52 < 1.6 || Math.abs(Math.sqrt(p) * 6 - r) < 0.06 ? 0x8c4c44 : mixc(0xc8705c, 0xa45450, h2(Math.floor(u / 52), r))); }
    for (let i = 0; i < 7; i++) { const x = 20 + i * 84; for (let y = 44; y < 196; y++) { const w = y > 184 ? 13 : 8; for (let d = -w; d <= w; d++) { const u = (d / w + 1) / 2; L.put(x + d, y, y > 184 ? (y < 188 ? 0xfcecd0 : 0xc0a48c) : Math.round(d + 20) % 4 === 0 ? 0xb89c88 : mixc(0xfcf4e0, 0xa89084, clamp(u + (bayer(x + d, y) - 0.5) * 0.12, 0, 1))); } } for (const sd of [-1, 1]) { L.ellipse(x + sd * 12, 36, 12, 7, sd < 0 ? 0xf4e4c8 : 0xc8b09c); L.rect(x + sd * 19 - 3, 38, 7, 12, sd < 0 ? 0xf4e4c8 : 0xb89c8c); L.ellipse(x + sd * 21, 29, 5, 5, sd < 0 ? 0xfcf0d8 : 0xc8b09c); L.line(x + sd * 20, 25, x + sd * 26, 20, 0xe8b850, 2); } } // columns with two bulls back to back
    for (let x = 0; x < 540; x++) for (let y = 0; y < 24; y++) L.put(x, y, y < 8 ? 0x6c4438 : y < 12 ? 0xe8b850 : (x % 28 < 14 ? 0x3c7ca4 : 0x8c3c48)); for (let i = 0; i < 3; i++) { L.rect(330 - i * 14, 198 + i * 10, 150 + i * 28, 11, i % 2 ? 0x4c88a8 : 0xf0d8b0); L.rect(330 - i * 14, 198 + i * 10, 150 + i * 28, 2, 0xfcf0d0); } L.rect(394, 116, 52, 84, 0xd09c3c); L.rect(399, 121, 42, 58, 0x34648c); L.rect(388, 174, 64, 8, 0xf0c458); return L;
  }
  function hall(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 150, 76, { r: 11, halo: 90 }); f.layer(A.hall, 1, { x: -20 }); const P = f.at(1), c = { ahasuerus: { turban: CROWN, x: 398, y: 210, scale: 4, dir: -1, pose: 'sit', look: n === 12 ? 'down' : 'ahead', hand: { 9: [5, -8], 10: [10, -12], 11: [9, -17] }[n] || [5, -9] }, haman: { turban: [0x2c2830, 0xd8a848], x: n === 12 ? 236 : n === 10 ? 318 : 288, y: 246, scale: 4, dir: n === 12 ? -1 : 1, look: 'ahead', smile: n === 11, hand: { 8: [9, -16], 9: [6, -20], 10: [9, -20], 11: [4, -14], 12: [9, -15] }[n] } };
    c.guard = { person: 'philistine', turban: HAT, x: 446, y: 246, scale: 3, dir: -1, hold: 'staff' }; if (n === 12) for (let i = 0; i < 4; i++) c[`scribe${i}`] = { person: ['nahor', 'lot', 'cainan', 'isaacman'][i], turban: HAT, x: 176 - i * 42, y: 244 + (i % 2) * 9, scale: 3, dir: 1, pose: 'sit', look: 'down', hand: [7, -8 + Math.round(Math.sin(t * 6 + i))], fade: 0.8 };
    D.drawCast(f, s, A.mem, c, { ahasuerus: 398, haman: 160, guard: 446, scribe0: 176, scribe1: 134, scribe2: 92, scribe3: 50 }, { walk: () => ({ pace: 60, max: 2 }), wind: 0.2 }); if (n === 9) for (let i = 0; i < 3; i++) { P.ellipse(206 + i * 24, 246, 12, 10, (x) => (x < 204 + i * 24 ? 0xc89c68 : 0x8c6848)); P.ellipse(206 + i * 24, 237, 7, 3, 0xf4f8fc); } if (n === 12) for (let i = 0; i < 4; i++) P.rect(186 - i * 42, 226 + (i % 2) * 9, 14, 9, 0xfcf0d4); if (n === 10 || n === 11) { P.rect(355, 176, 5, 5, 0xfff0a0); f.light(357, 178, 50, 0.9, 1); }
  }

  // ================================================================ the riders (3:13-14)
  function paintPost(k) {
    const L = k.layer(620, 270); D.paintRange(L, { ridge: (x) => 104 + Math.sin(x / 60) * 16 + vnoise(x / 26, 0, 5620) * 18, cols: [0xb4a8b8, 0x9890a8, 0x7c7894, 0x686480], foot: 0xd4c4b8, grain: 28, light: -1, seed: 5621 }); D.paintLand(L, { top: 0, line: (x) => 158 + Math.sin(x / 80) * 5, seed: 5622, cols: [0xe0c490, 0xccac7c, 0xb0906c, 0x94785c, 0x7c6450], marks: [['clod', 6, [0xf0dcac, 0xa88c68, 0x6c5848]], ['grass', 4, [0xd8c480, 0x9c8c5c, 0x645c44]]] });
    for (let i = 0; i < 12; i++) { const x = 440 + (i % 6) * 22, y = 176 + Math.floor(i / 6) * 13, h = 15 + h2(i, 9) * 9; L.rect(x, y - h, 22, h + 4, i % 2 ? 0xe4c8a0 : 0xccac88); L.rect(x, y - h, 22, 2, 0xfce8c4); L.rect(x + 8, y - h + 5, 4, 6, 0x5c4c4c); } return L;
  }
  function post(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 90, 76, { r: 13, halo: 140 }); f.layer(A.post, 1, { x: -40 }); const P = f.at(1), H = [[0xd8ccc0, 0xb0a49c, 0x807874], [0x9c7058, 0x745044, 0x503838], [0x5c5058, 0x443c48, 0x302c38]]; if (n === 13) for (let i = 0; i < 4; i++) { const x = [110, 210, 316, 396][i], y = [250, 218, 246, 206][i], k = [4, 3, 4, 2][i]; D.drawHorse(P, x, y, k, 1, H[i % 3], t + i * 0.4, true); const ry = y - 9 * k; D.person(D.scaled(P, x - k, ry, k * 0.8 | 0 || 1), x - k, ry, { who: ['jabal', 'cainan', 'nahor', 'lot'][i], turban: HAT, figure: 'crowd', dir: 1, pose: 'sit', hand: [6, -11] }); for (let j = 0; j < 5; j++) { const u = (t * 1.4 + j / 5 + i * 0.2) % 1; P.ellipse(x - 12 * k - u * 30, y - 2 - u * 9, 3 + u * 7, 2 + u * 4, 0xd8bc94); } }
    else { P.rect(228, 134, 6, 114, 0x7c5844); P.rect(200, 130, 62, 56, 0xfcf0d4); P.rect(200, 130, 62, 2, 0xffffff); for (let i = 0; i < 8; i++) P.rect(206, 137 + i * 5, 34 + (i * 17) % 16, 2, 0x6c5450); P.ellipse(248, 181, 5, 5, 0xb02c34); D.drawCrowd(f, s, A.mem, 'readers', 16, (i) => { const sd = i % 2 ? 1 : -1, q = i >> 1; return { who: D.FOLK[(i * 3) % 16], x: 231 + sd * (46 + q * 26), y: 226 + (q % 3) * 14, scale: 2 + (q % 3 === 2 ? 1 : 0), dir: -sd, look: 'up', hand: i % 4 === 0 ? [4, -19] : i % 4 === 1 ? [7, -17] : null }; }, { dur: 1 }); }
  }

  // ================================================================ the palace wall (3:15-4:17)
  const FL = 178, ST = 262;
  function paintWall(k) {
    const L = k.layer(540, 270), room = (x, y, x0, x1) => x > x0 && x < x1 && y > 84 && y < FL;
    for (let y = 26; y < 270; y++) for (let x = 0; x < 540; x++) { if (y < 38 && x % 26 < 12) continue; if (y > 236) { const p = (y - 236) / 34, u = x / (0.8 + p * 0.5) + (Math.floor(p * 4) % 2) * 13; L.put(x, y, u % 26 < 1.2 || (p * 4) % 1 < 0.09 ? 0x74685c : mixc(0xb8a48c, 0x948474, h2(Math.floor(u / 26), Math.floor(p * 4)))); continue; } if (room(x, y, 40, 186) || room(x, y, 268, 500)) { const w = x < 200 ? [0xc89464, 0x8c5c4c] : [0xd8a08c, 0xa06c70]; L.put(x, y, y > FL - 5 ? 0xe0c098 : mixc(w[0], w[1], clamp(vnoise(x / 22, y / 16, 5630) + (bayer(x, y) - 0.5) * 0.1 + (y < 94 ? 0.4 : 0), 0, 1))); continue; } L.put(x, y, y < 41 ? 0xe8c068 : y > FL && y < FL + 9 ? ((x >> 3) % 2 ? 0xe8c068 : 0xf4ecd8) : glaze(x, y, 18, 8, 0x3c80a8, 0x285c84, 0x1c4464)); }
    for (const [a, b] of [[40, 186], [268, 500]]) for (let x = a; x <= b; x += (b - a) / (b - a > 200 ? 3 : 2)) { L.rect(x - 4, 80, 8, FL - 80, 0xf0dcbc); L.rect(x + 2, 80, 2, FL - 80, 0xa88c80); L.ellipse(x, 82, 9, 5, 0xe8c068); }
    for (let i = 0; i < 6; i++) { const x = [16, 62, 108, 154, 432, 478][i]; L.rect(x + 8, 206, 11, 28, i % 2 ? 0xe8b850 : 0xf0dcbc); L.ellipse(x + 13, 201, 5, 5, 0xb07850); L.rect(x + 9, 195, 9, 4, 0xe8c068); L.rect(x + 23, 192, 2, 42, 0xe8c068); } // the glazed archers
    for (let y = 196; y < 240; y++) for (let x = 226; x < 286; x++) if (((x - 256) / 30) ** 2 + ((y - 222) / 27) ** 2 < 1 || y > 222) L.put(x, y, 0x241c2c); L.rect(222, 190, 68, 5, 0xe8c068); return L; // the small gate
  }
  function wall(f, s, A, t, v, n) {
    f.camera(0); if (n <= 18) D.shine(f, 420, 20, { r: 10, halo: 90 }); else D.overcast(f); const dark = s.track('dark', n >= 25 && n <= 30 ? 1 : n >= 19 && n <= 24 ? 0.4 : 0, 2); if (dark > 0.05) { D.drawStars(f, t, A.stars, dark); } f.layer(A.wall, 1, { x: -20 }); const P = f.at(1); P.rect(430, 128, 4, 44, 0xe0b050); D.fire(P.as('lamp'), t, 432, 128, 3, 8, 1); f.light(410, 126, 130, 0.45 + dark * 0.6, 1); f.light(330, 130, 120, 0.3 + dark * 0.55, 1); f.light(96, 130, 90, n === 15 ? 0.8 : 0.3, 1); f.light(150, 226, 100, 0.55, 1);
    const c = {}; if (n === 15) { c.ahasuerus = { turban: CROWN, x: 58, y: FL, z: 1, scale: 3, dir: 1, pose: 'sit', look: 'ahead', smile: true, hand: [6, -16] }; c.haman = { turban: [0x2c2830, 0xd8a848], x: 120, y: FL, z: 1, scale: 3, dir: -1, pose: 'sit', look: 'ahead', smile: true, hand: [6, -14] }; }
    if (n >= 16) c.mordecai = { cloth: SACK, x: n === 32 && v > 1.6 ? 60 : n === 16 ? 176 : 150, y: ST, scale: 3, dir: n === 32 ? -1 : 1, pose: n === 18 ? 'kneel' : 'stand', look: n === 16 || n === 17 ? 'up' : n === 18 ? 'down' : 'ahead', hand: { 16: [6, -22], 17: [4, -15], 19: [-7, -13], 22: [7, -16], 23: [10, -13], 27: [3, -15], 28: [9, -19], 29: [6, -23] }[n] || null };
    if (n >= 19) c.esther = { person: 'esther', turban: CROWN, x: { 19: 318, 26: 338, 31: 330 }[n] || 326, y: FL, z: 1, scale: 3, dir: n >= 30 || n === 28 || n === 29 ? -1 : n === 32 ? -1 : 1, look: n === 19 || n === 27 ? 'down' : 'ahead', pose: n === 32 ? 'kneel' : 'stand', hand: { 19: [3, -17], 20: [8, -14], 24: [4, -14], 25: [8, -15], 26: [5, -19], 30: [8, -13], 31: [5, -17], 32: [4, -15] }[n] || null };
    if (n >= 19) { const below = [21, 22, 23, 27, 28, 29].includes(n), gone = n === 32; if (!gone) c[below ? 'hatachdown' : 'hatach'] = { person: 'hatach', turban: HAT, x: below ? (n === 23 ? 196 : 206) : 382, y: below ? ST : FL, z: below ? undefined : 1, scale: 3, dir: -1, look: n === 26 ? 'down' : 'ahead', hold: null, hand: n === 19 ? [8, -12] : n === 23 ? [9, -12] : n === 24 ? [9, -14] : null, fade: 0.8 }; for (const q of Object.values(c)) if (q.z === undefined) delete q.z; }
    if (n === 19 || n >= 31) for (let i = 0; i < 2; i++) c[`maid${i}`] = { person: ['joanna', 'milcah'][i], x: 270 + i * 146, y: FL, z: 1, scale: 2, dir: i ? -1 : 1, pose: n === 32 ? 'kneel' : 'stand', look: n === 32 ? 'down' : 'ahead' };
    D.drawCrowd(f, s, A.mem, 'shushan', 14, (i) => { const show = n === 15 || n === 18 || n === 32, x = n === 32 ? 118 + i * 24 : 24 + i * 33; if (!show || (n === 18 && Math.abs(x - 150) < 26)) return null; return { who: D.FOLK[(i * 5) % 16], cloth: n >= 18 ? SACK : D.PEOPLE[D.FOLK[(i * 5) % 16]].cloth, x, y: 252 + (i % 3) * 7, scale: 2, dir: n === 32 ? -1 : i % 2 ? 1 : -1, pose: n === 18 && i % 2 ? 'kneel' : 'stand', look: n === 15 ? (i % 3 ? 'ahead' : 'up') : 'down', hand: n === 15 ? (i % 2 ? [5, -17] : [7, -13]) : n === 18 ? [3, -17] : [4, -12] }; }, { dur: 1.2 });
    D.drawCast(f, s, A.mem, c, { ahasuerus: 58, haman: 120, mordecai: 60, esther: 326, hatach: 382, hatachdown: 256, maid0: 270, maid1: 416 }, { walk: () => ({ pace: 50, max: 2 }), wind: 0.3 });
    if (n === 23) { P.rect(176, 214, 11, 14, 0xfcf0d4); for (let i = 0; i < 3; i++) P.rect(178, 217 + i * 3, 7, 1, 0x7c5c54); f.light(180, 220, 44, 0.7, 1); } if (n === 19 && v > 1.6) P.poly([[352, 142], [366, 140], [370, 160], [350, 160]], (x) => (x % 6 < 2 ? 0xf0dca0 : 0x5c94b8)); if (n === 15) for (const x of [80, 100]) { P.rect(x, 144, 7, 6, 0xf4cc60); P.rect(x + 2, 150, 3, 4, 0xc89038); } if (n >= 28) f.light(320, 136, 80, n === 31 ? 0.9 : 0.4, 1);
  }

  const wear = (who, cloth) => ({ ...D.PEOPLE[who], cloth });
  D.PEOPLE.mordecai = { ...wear('lot', [0x6c94b8, 0x486c94, 0x304c70]), beard: true }; D.PEOPLE.haman = { ...wear('cainan', [0x5c4458, 0x3c2c40, 0x281c30]), beard: true }; D.PEOPLE.ahasuerus = { ...wear('saul', [0x4c8cb8, 0x30648c, 0x1f4464]), beard: true }; D.PEOPLE.esther = wear('joanna', [0xf4d8e0, 0xd09cb0, 0x94647c]); D.PEOPLE.hatach = wear('jared', [0xc8a0d0, 0x9870a4, 0x684c74]);
  D.scene({
    id: 'mordecai',
    textArea: 'top',
    verses: {
      '3:1': 'King Ahasuerus raises Haman above all the other princes.',
      '3:2': 'Everyone at the king’s gate goes down on the ground as he passes. Mordecai stays standing.',
      '3:3': 'Why do you disobey the king? the other servants ask him.',
      '3:4': 'Day after day they ask, and he will not listen. He is a Jew, he tells them, and they tell Haman.',
      '3:5': 'Haman sees it for himself, and is full of rage.',
      '3:6': 'To punish one man seems too little. He means to destroy all of Mordecai’s people.',
      '3:7': 'They cast lots, called Pur, month by month to choose the day, and it falls on the twelfth month.',
      '3:8': 'There is a people scattered through your lands, he tells the king, who keep their own laws and not yours.',
      '3:9': 'Give the order to destroy them, and I will pay ten thousand talents of silver into your treasury.',
      '3:10': 'The king takes the ring off his finger and gives it to Haman.',
      '3:11': 'Keep the silver, he says. Do what you like with them.',
      '3:12': 'The scribes write it down as Haman says it, in every language, and seal it with the king’s ring.',
      '3:13': 'Riders carry it to every province: kill all the Jews, young and old, women and children, in one day.',
      '3:14': 'It is put up in public, so that everyone will be ready.',
      '3:15': 'The king and Haman sit down to drink. In the street below, the city does not know what to think.',
      '4:1': 'Mordecai tears his clothes, puts on sackcloth and ashes, and goes through the city crying aloud.',
      '4:2': 'He comes as far as the king’s gate. Nobody in sackcloth may go in.',
      '4:3': 'In every province the Jews are fasting and weeping, and many lie in sackcloth.',
      '4:4': 'Esther’s maids tell her, and she is deeply troubled. She sends him clothes. He will not take them.',
      '4:5': 'She calls Hatach, who serves her: go and find out what is wrong, and why.',
      '4:6': 'Hatach goes down to him, in the street before the gate.',
      '4:7': 'Mordecai tells him everything, down to the silver Haman promised for their lives.',
      '4:8': 'He gives him a copy of the order to show her. She must go to the king and beg for her people.',
      '4:9': 'Hatach goes back up and tells her.',
      '4:10': 'Night has come. Esther gives him her answer to carry down.',
      '4:11': 'Whoever goes to the king uncalled is put to death, unless he holds out his gold sceptre. He has not called me for thirty days.',
      '4:12': 'Her words are brought to Mordecai.',
      '4:13': 'Do not think, he answers, that you will escape in the king’s house when no other Jew does.',
      '4:14': 'If you keep silent, help will come from somewhere else. And who knows if you were not made queen for a time like this?',
      '4:15': 'She hears it, and turns toward the street, and sends back her reply.',
      '4:16': 'Gather all the Jews and fast for me three days. Then I will go to the king; and if I perish, I perish.',
      '4:17': 'As it gets light Mordecai goes off to do all she has told him, and she and her maids begin their fast.',
    },
    setup(k) { return { mem: {}, square: paintSquare(k), lots: paintLots(k), hall: paintHall(k), post: paintPost(k), wall: paintWall(k), stars: D.makeStars(60, 480, 40) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { square: 30, lots: 80, hall: 150, post: 140, wall: 60 }[where], 2);
      f.haze = 0.07; f.wash = 0.4;
      ({ square, lots, hall, post, wall })[where](f, s, A, t, v, n);
    },
  });
})(globalThis.Diorama);
