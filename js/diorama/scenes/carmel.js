// 1 Kings 18. In the third year without rain Elijah shows himself to king Ahab, and has all Israel meet him on mount
// Carmel. Two altars, two bulls, and no fire lit under either: the god who answers by fire is God. Baal's prophets cry
// out all day to nobody. Elijah drenches his altar, prays two sentences, and the fire falls. Then he waits for rain.
// Its own: the sea from a high headland, flat and pale behind everything for the length of a day, and one straight
// column of fire from the top of the frame to the ground. Before it, a riverbed gone to cracked plates and a cave full
// of hidden men; after it, a cloud the size of a hand, and then a black plain in slanting rain.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  const placeOf = (n) => (n === 4 || n === 13 ? 'cave' : n <= 19 ? 'brook' : n <= 41 ? 'carmel' : n <= 44 ? 'peak' : 'plain');
  const SKIES = {
    dawn: { cols: [0x6c7890, 0x9c9ca0, 0xc8b49c, 0xe8c898, 0xf4d8a4], amb: [0.88, 0.82, 0.78] },
    dust: { cols: [0x9ca49c, 0xb8b8a0, 0xd4c8a0, 0xe8d8a8, 0xf0e4b8], amb: [1.02, 0.96, 0.84] },
    cave: { cols: [0xd8ccac, 0xd8ccac, 0xe4d8b4, 0xf0e4c0, 0xf4ecd0], amb: [0.44, 0.42, 0.5] },
    morn: { cols: [0x74a0bc, 0xa0bcc4, 0xc8d0c4, 0xe4dcbc, 0xf4e8c4], amb: [0.98, 0.95, 0.88] },
    noon: { cols: [0x88b0c0, 0xb0c8c4, 0xd4d8c0, 0xece4bc, 0xf8f0cc], amb: [1.08, 1.03, 0.92] },
    even: { cols: [0x54648c, 0x8c8494, 0xcc9c88, 0xf0b878, 0xfcd490], amb: [0.88, 0.76, 0.7] },
    fire: { cols: [0x2c2c48, 0x54404c, 0x8c5848, 0xc87c48, 0xf0ac60], amb: [0.62, 0.5, 0.52] },
    set: { cols: [0x34406c, 0x6c5c80, 0xb07884, 0xe89c78, 0xfcc888], amb: [0.76, 0.66, 0.72] },
    storm: { cols: [0x14181f, 0x1f262f, 0x2c353e, 0x3c464c, 0x545c5c], amb: [0.46, 0.5, 0.58] },
  };
  const skyOf = (n) => { const w = placeOf(n); return w === 'cave' ? 'cave' : w === 'brook' ? (n <= 2 ? 'dawn' : n >= 16 ? 'even' : 'dust') : w === 'peak' ? 'set' : w === 'plain' ? 'storm' : n <= 25 ? 'morn' : n <= 28 ? 'noon' : n === 38 || n === 39 ? 'fire' : 'even'; };

  // ================================================================ the dead riverbed (18:1-19)
  const bed = (y) => 270 + Math.sin((y - 118) / 30) * (18 + (y - 118) * 0.55);
  function paintBrook(k) {
    const L = k.layer(620, 270);
    D.paintRange(L, { ridge: (x) => 104 + Math.sin(x / 70) * 10 + vnoise(x / 30, 0, 5001) * 12, cols: [0xd4c49c, 0xbcaa88, 0x9c8c78, 0x80746c], foot: 0xdccca4, grain: 26, light: -1, seed: 5002 });
    for (let y = 118; y < 270; y++) for (let x = 0; x < 620; x++) { const p = (y - 118) / 152, d = Math.abs(x - 40 - bed(y)), w = 9 + p * 118; if (d < w) { const u = (x - 40 - bed(y)) / (0.2 + p), q = Math.pow(p, 0.6) * 15, r = Math.floor(q + vnoise(u / 40, p * 9, 5003) * 1.1), cu = u + vnoise(p * 16, u / 34, 5004) * 26 + r * 17, crack = Math.abs(((cu % 40) + 40) % 40) < 3.2 || q + vnoise(u / 40, p * 9, 5003) * 1.1 - r < 0.13; L.put(x, y, crack ? 0x84705c : mixc(0xf4e8c8, 0xd8c4a0, h2(r, Math.floor(cu / 40)) * 0.9)); } else if (d < w + 3 + p * 10) L.put(x, y, x - 40 < bed(y) ? 0x9c8468 : 0xc8b088); else L.put(x, y, mixc(0xccb084, 0xa88c68, clamp((vnoise(x / 26, y / 7, 5005) - 0.2) * 1.1 + (bayer(x, y) - 0.5) * 0.15, 0, 1))); }
    for (let i = 0; i < 46; i++) { const y = 128 + h2(i, 1) ** 1.4 * 134, p = (y - 118) / 152, sd = i % 2 ? 1 : -1, x = 40 + bed(y) + sd * (24 + p * 140 + h2(i, 2) * 150), h = 6 + p * 26; for (let j = -3; j <= 3; j++) L.line(x, y, x + j * h * 0.24, y - h + Math.abs(j) * h * 0.13, j % 2 ? 0xc8b078 : 0x8c7858, 1); } // dead grass
    const tree = (x, y, h, c) => { L.line(x, y, x + 3, y - h * 0.5, c, 6); for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.12 + i * 0.095), r = h * (0.4 + h2(i, x) * 0.3), sx = x + 3, sy = y - h * (0.36 + (i % 3) * 0.07), ex = sx + Math.cos(a) * r, ey = sy + Math.sin(a) * r; L.line(sx, sy, ex, ey, c, 2); L.line((sx + ex) / 2, (sy + ey) / 2, (sx + ex) / 2 + Math.cos(a - 0.6) * r * 0.4, (sy + ey) / 2 + Math.sin(a - 0.6) * r * 0.4, c, 1); } }; tree(92, 196, 92, 0x6c5c54); tree(520, 180, 74, 0x7c6c60);
    return L;
  }
  function horse(P, x, y, k, d, c, t, run) {
    P = P.as('horse'); const e = (dx, dy, rx, ry, q) => P.ellipse(x + d * dx * k, y + dy * k, rx * k, ry * k, q), g = run ? Math.sin(t * 9) : 0;
    for (const [lx, ph] of [[-7, 1], [-5, -1], [5, 1], [7, -1]]) P.line(x + d * lx * k, y - 9 * k, x + d * (lx + g * ph * 4) * k, y - (run && g * ph > 0.3 ? 2 : 0), ph > 0 ? c[1] : c[2], k + 1);
    e(0, -12, 9, 4.6, (px, py) => (py < y - 13 * k ? c[0] : py < y - 10 * k ? c[1] : c[2])); P.poly([[x + d * 5 * k, y - 15 * k], [x + d * 11 * k, y - 25 * k], [x + d * 15 * k, y - 23 * k], [x + d * 9.5 * k, y - 10 * k]], c[1]); P.poly([[x + d * 11 * k, y - 26 * k], [x + d * 14 * k, y - 26 * k], [x + d * 20 * k, y - 20 * k], [x + d * 18 * k, y - 18 * k], [x + d * 12 * k, y - 21 * k]], c[0]);
    P.line(x + d * 11 * k, y - 26 * k, x + d * 5 * k, y - 16 * k, 0x2c2428, k); P.line(x + d * 11.5 * k, y - 26 * k, x + d * 11 * k, y - 28 * k, c[0], 2); P.line(x - d * 8 * k, y - 14 * k, x - d * (run ? 15 : 11) * k, y - (run ? 13 : 5) * k, 0x2c2428, k); P.rect(Math.round(x + d * 14 * k), Math.round(y - 24 * k), 2, 2, 0x181418);
  }
  function brook(f, s, A, t, v, n) {
    f.camera(s.track('bcam', n <= 2 ? 60 : n <= 6 ? 0 : 40, 3)); if (n <= 2) D.shine(f, 90, 96, { r: 14, halo: 140 }); else D.shine(f, s.track('bsun', n >= 16 ? 400 : 330, 3), s.track('bsuny', n >= 16 ? 84 : 44, 3), { r: 13, halo: 210 }); f.layer(A.brook, 1, { x: -40 }); const P = f.at(1), c = {}, el = { person: 'elijah', scale: 4, hold: 'staff', look: 'ahead' };
    if (n <= 2) c.elijah = { ...el, x: n === 1 ? 268 : 330, y: 246, dir: 1, pose: n === 1 ? 'kneel' : 'stand', look: n === 1 ? 'up' : 'ahead', hold: n === 1 ? null : 'staff', hand: n === 1 ? [6, -17] : null };
    if (n >= 3 && n <= 6) { const apart = n === 6; c.ahab = { person: 'ahab', x: apart ? 392 : 290, y: 244, scale: 4, dir: apart ? 1 : -1, turban: [0xf4d070, 0xc89038], look: 'ahead', hand: { 3: [7, -14], 5: [10, -17] }[n] || null }; c.obadiah = { person: 'obadiah', x: apart ? 88 : 206, y: 250, scale: 4, dir: apart ? -1 : 1, look: n === 3 ? 'down' : 'ahead', hand: n === 3 ? [4, -14] : null }; horse(P, 412, 216, 2, -1, [0xb88460, 0x906048, 0x644438], t, false); if (n === 5) f.light(400, 196, 70, 0.4, 1); }
    if (n >= 7 && n <= 15) { c.elijah = { ...el, x: n === 7 && v < 1 ? 330 : 306, y: 246, dir: -1, hand: null, hold: n === 8 || n === 15 ? null : 'staff' }; if (n === 8) c.elijah.hand = [10, -15]; if (n === 15) c.elijah.hand = [5, -23]; c.obadiah = { person: 'obadiah', x: 212, y: 252, scale: 4, dir: n === 10 ? -1 : 1, pose: n === 7 || n === 9 ? 'kneel' : 'stand', look: n === 7 || n === 14 ? 'down' : 'ahead', hand: { 7: [8, -8], 9: [8, -14], 10: [11, -18], 11: [9, -12], 12: [6, -21], 14: [3, -18] }[n] || null }; }
    if (n >= 16) { c.elijah = { ...el, x: 312, y: 246, dir: -1, hold: n >= 18 ? null : 'staff', hand: n === 18 ? [11, -15] : n === 19 ? [-9, -20] : null }; c.ahab = { person: 'ahab', x: n === 16 ? 150 : 204, y: 250, scale: 4, dir: 1, turban: [0xf4d070, 0xc89038], look: n === 18 ? 'down' : 'ahead', hand: n === 17 ? [11, -16] : null }; c.obadiah = { person: 'obadiah', x: n === 16 ? 96 : 110, y: 236, scale: 3, dir: 1, look: 'ahead' }; }
    D.drawCast(f, s, A.mem, c, { elijah: 350, ahab: 90, obadiah: 60 }, { walk: () => ({ pace: 60, max: 2.2 }), wind: 0.4 }); if (n === 1 || n === 12 || n === 15) f.light(290, 180, 110, 0.5, 1);
  }

  // ================================================================ the hidden prophets (18:4, 13)
  function paintCave(k) {
    const L = k.layer(540, 270);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 540; x++) { const hole = ((x - 268) / 44) ** 2 + ((y - 112) / 52) ** 2 < 1 + (vnoise(x / 8, y / 8, 5010) - 0.5) * 0.3 && y < 144; if (hole) continue; const g = y > 144 + Math.abs(x - 268) * 0.06; L.put(x, y, g ? mixc(0xb0987c, 0x64544c, clamp(Math.abs(x - 268) / 270 * 0.7 + (vnoise(x / 14, y / 4, 5011) - 0.4) * 0.6, 0, 1)) : mixc(0xa08874, 0x3c3438, clamp((Math.hypot((x - 268) / 1.5, y - 120) - 50) / 120 + (vnoise(x / 26, y / 11, 5012) - 0.5) * 0.5, 0, 1))); }
    for (let i = 0; i < 26; i++) { const x = h2(i, 3) * 540, h = 10 + h2(i, 4) * 34; L.poly([[x - 7, 0], [x + 7, 0], [x, h]], (px) => (px < x ? 0x5c4c4c : 0x342c34)); }
    return L;
  }
  function cave(f, s, A, t, v, n) {
    f.camera(0); f.layer(A.cave, 1, { x: -30 }); const P = f.at(1); f.light(238, 130, 170, 0.95, 1); D.drawCrowd(f, s, A.mem, 'hidden', 34, (i) => { const r = i % 4, q = Math.floor(i / 4), sd = q % 2 ? 1 : -1, x = 238 + sd * ([44, 62, 84, 112][r] + Math.floor(q / 2) * [19, 26, 34, 42][r]); return x < 14 || x > 466 ? null : { who: ['nahor', 'lot', 'jabal', 'cainan', 'isaacman', 'jared'][(i * 5) % 6], x, y: [160, 184, 214, 250][r], scale: [1, 2, 2, 3][r], dir: -sd, pose: 'sit', look: 'ahead', hand: i % 3 === 0 ? [6, -8] : null }; }, { dur: 1 });
    D.drawCast(f, s, A.mem, { obad: { person: 'obadiah', x: 226, y: 226, scale: 4, dir: n === 13 ? -1 : 1, look: 'ahead', hold: 'jar' } }, { obad: 238 }, { wind: 0 }); for (let i = 0; i < 7; i++) P.ellipse(258 + (i % 4) * 11, 232 - Math.floor(i / 4) * 6, 7, 4, i % 2 ? 0xe0ac6c : 0xc88c50); P.rect(248, 236, 56, 4, 0x8c6444); f.light(260, 210, 90, 0.7, 1);
  }

  // ================================================================ the headland (18:20-41)
  const BX = 566, EX = 236, AY = 226; // Baal's altar, and the Lord's
  function paintCarmel(k) {
    const sea = k.layer(700, 170), L = k.layer(820, 270);
    for (let y = 0; y < 170; y++) for (let x = 0; x < 700; x++) { const p = y / 110; sea.put(x, y, y < 1 ? 0xe8ecdc : mixc(0xb8ccc8, 0x5c8494, clamp(p * 1.5 + (vnoise(x / (10 + p * 26), y / (1 + p * 2), 5020) - 0.5) * 0.7, 0, 1))); }
    D.paintLand(L, { top: 0, line: (x) => 156 + Math.sin(x / 90) * 6 + (x > 690 ? (x - 690) * 0.9 : 0) + vnoise(x / 9, 0, 5021) * 4, seed: 5022, cols: [0xd4c498, 0xc0ac84, 0xa89272, 0x8c7a64, 0x746658], marks: [['stone', 7, [0xf4ead0, 0xb4a48c, 0x746a64]], ['grass', 4, [0xd8c480, 0xa08c5c, 0x645844]]] });
    for (let i = 0; i < 7; i++) { const x = 30 + i * 92 + h2(i, 5) * 30, y = 160 + Math.sin(x / 90) * 6, r = 10 + h2(i, 6) * 9; for (let j = 0; j < 46; j++) L.ellipse(x + (h2(i, j) - 0.5) * r * 2.6, y - h2(j, i) * r, 4, 3, [0x7c8458, 0x606c4c, 0x4c5844][j % 3]); }
    return { sea, L };
  }
  const stoneBlock = (P, x, y, w, h, i) => { P.rect(x, y, w, h, [0xd8ccb8, 0xc4b4a0, 0xb0a090][i % 3]); P.rect(x, y, w, 2, 0xf8f0dc); P.rect(x + w - 2, y + 1, 2, h - 1, 0x887c78); };
  function lordAltar(f, s, A, t, v, n, P) {
    const done = n > 38 || (n === 38 && v > 3), dug = n >= 32, wet = n >= 35 && !done, x = EX, y = AY;
    if (dug) P.ellipse(x, y + 4, 62, 15, (px, py) => { const q = ((px - x) / 62) ** 2 + ((py - y - 4) / 15) ** 2; return q < 0.62 ? null : wet ? (Math.sin(px * 0.7 + t * 2 + py) > 0.5 ? 0xe8f4f0 : 0x74a4b0) : 0x54443c; });
    if (done) { P.ellipse(x, y, 40, 9, (px, py) => (h2(px, py) > 0.3 ? 0x342828 : 0x74584c)); for (let i = 0; i < 8; i++) { const u = (t * 0.15 + i / 8) % 1; P.ellipse(x + Math.sin(u * 5 + i) * 8, y - 8 - u * 90, 3 + u * 9, 3 + u * 6, 0x8c8080); } return; }
    if (n < 30 || (n === 30 && v < 1.4)) { for (let i = 0; i < 12; i++) stoneBlock(P, x - 52 + ((i * 41) % 100), y - 8 + ((i * 7) % 14), 13, 8, i); return; }
    const rows = n === 30 ? 1 : n === 31 ? 2 : 3; for (let r = 0; r < rows; r++) for (let i = 0; i < 4; i++) stoneBlock(P, x - 34 + r * 2 + i * (17 - r), y - 10 - r * 12, 16 - r, 12, i + r * 2);
    if (n >= 33) { for (let i = 0; i < 9; i++) P.rect(x - 32 + (i % 3) * 5, y - 40 - (i % 3) * 4, 54, 4, [0x8c6044, 0x6c4838, 0xa4744c][i % 3]); P.ellipse(x - 2, y - 54, 24, 7, (px, py) => (py < y - 56 ? 0xa86c50 : 0x7c4438)); }
    const pour = (n === 33 && v > 2) || n === 34 || (n === 35 && v < 2); if (pour) for (let i = 0; i < 44; i++) { const u = (t * 1.3 + h2(i, 7)) % 1; P.rect(x - 30 + h2(i, 8) * 60, y - 62 + u * 62, 1, 4, i % 3 ? 0x9cccd8 : 0xf0fcfc); }
  }
  function carmel(f, s, A, t, v, n) {
    const west = n >= 25 && n <= 29; f.camera(s.track('ccam', west ? 318 : n >= 30 ? 0 : n === 20 ? 90 : 40, 3)); D.shine(f, s.track('sunx', n <= 25 ? 90 : n <= 28 ? 250 : 390, 5), s.track('suny', n <= 25 ? 60 : n <= 28 ? 26 : n <= 37 ? 78 : 92, 5), { r: 12, halo: 130 });
    f.layer(A.carmel.sea, 0.2, { x: -40, y: 104 }); f.layer(A.carmel.L, 1, { x: -40 }); const P = f.at(1), fell = n === 39 || n === 38, burn = s.track('burn', n === 38 && v > 0.7 && v < 7 ? 1 : 0, 0.5);
    D.drawCrowd(f, s, A.mem, 'israel', 46, (i) => { const r = i % 2, x = 10 + Math.floor(i / 2) * 17 + r * 8; return { who: D.FOLK[(i * 7) % 16], x, y: r ? 188 + (i % 3) * 3 : 172 + (i % 3) * 2, scale: r ? 2 : 1, dir: west ? 1 : x < EX ? 1 : -1, pose: n === 39 ? 'kneel' : 'stand', look: n === 39 || n === 21 ? 'down' : n === 38 ? 'up' : 'ahead', hand: n === 24 && i % 3 === 0 ? [6, -20] : n === 38 && i % 2 ? [6, -17] : n === 39 ? [7, -4] : null }; }, { dur: 1.6 });
    // Baal's altar and his prophets
    if (n >= 20 && n < 40) { const y = 222; for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) stoneBlock(P, BX - 48 + r * 8 + i * 16, y - 10 - r * 12, 16, 12, i + r); P.rect(BX + 58, y - 88, 9, 90, 0x7c5444); P.ellipse(BX + 62, y - 92, 13, 9, 0xb8543c); P.ellipse(BX + 62, y - 94, 7, 5, 0xe8a850); if (n >= 26) { for (let i = 0; i < 6; i++) P.rect(BX - 28 + (i % 2) * 5, y - 38 - (i % 3) * 4, 52, 4, i % 2 ? 0x8c6044 : 0x6c4838); P.ellipse(BX, y - 50, 24, 7, (px, py) => (py < y - 52 ? 0xa86c50 : 0x7c4438)); } }
    const baal = (i, x, y, sc, o) => D.person(D.scaled(P, x, y, sc), x, y, { who: ['cainan', 'jabal', 'philistine', 'nahor'][i % 4], cloth: i % 3 ? [0xc84c48, 0x983440, 0x642838] : [0xe09048, 0xac6434, 0x744030], figure: 'crowd', ...o });
    if (n < 40) for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, x = Math.round(BX + Math.cos(a) * (96 + (i % 2) * 12)), y = Math.round(224 + Math.sin(a) * 30), wild = n === 26 || n === 27, hurt = n === 28, tired = n === 29 || n >= 30; baal(i, x, y - (wild || hurt ? Math.round(Math.abs(Math.sin(t * 4 + i * 1.3)) * (hurt ? 3 : 7)) : 0), y > 224 ? 3 : 2, { dir: x < BX ? 1 : -1, pose: tired && i % 3 ? 'sit' : hurt && i % 3 === 0 ? 'kneel' : 'stand', look: tired ? 'down' : 'up', hand: wild ? (Math.sin(t * 3 + i) > 0 ? [6, -21] : [8, -16]) : hurt ? [7, -14] : null, hold: hurt && i % 2 ? 'knife' : null }); }
    lordAltar(f, s, A, t, v, n, P);
    if (burn > 0.02) { for (let y = 0; y < AY + 4; y++) { const w = (17 + (y / AY) ** 5 * 34) * burn * (0.86 + vnoise(y / 13 - t * 7, t, 5031) * 0.3), sway = (vnoise(y / 30 - t * 4, 3, 5032) - 0.5) * 9; for (let d = -Math.ceil(w); d <= w; d += 2) { const q = 1 - Math.abs(d) / w + (vnoise((d + 60) / 5, y / 15 - t * 9, 5033) - 0.5) * 0.7; if (q < 0.05) continue; const c = q > 0.62 ? 0xfffce8 : q > 0.38 ? 0xffe47c : q > 0.2 ? 0xffa43c : 0xe05c28, x = Math.round(EX + d + sway); P.glow(x, y, c, 1); P.glow(x + 1, y, c, 1); } } f.light(EX, 190, 260, 1 * burn, 1); f.light(EX, 60, 180, 0.6 * burn, 1); }
    const c = {}, E = { person: 'elijah', scale: 4, look: 'ahead' };
    c.elijah = west ? { ...E, x: 392, y: 252, dir: 1, hold: n === 27 ? null : 'staff', smile: n === 27, hand: n === 25 ? [10, -14] : n === 27 ? [7, -21] : null } : n < 25 ? { ...E, x: 262, y: 250, dir: n === 22 ? 1 : -1, hold: n === 20 ? 'staff' : null, hand: { 21: [8, -20], 22: [2, -14], 23: [10, -13], 24: [6, -23] }[n] || null } : { ...E, x: { 31: 176, 32: 168, 38: 128, 39: 128, 40: 176, 41: 176 }[n] || 154, y: 250, dir: 1, pose: n === 31 || n === 32 ? 'work' : 'stand', look: n === 36 || n === 37 ? 'up' : 'ahead', hand: { 30: [9, -18], 33: [10, -16], 34: [8, -20], 36: [6, -20], 37: [8, -23], 38: [4, -21], 40: [11, -16], 41: [6, -22] }[n] || null };
    if (n >= 33 && n <= 35) for (let i = 0; i < 4; i++) c[`water${i}`] = { person: ['lot', 'son', 'nahor', 'jabal'][i], x: [308, 340, 372, 404][i], y: [240, 252, 238, 250][i], scale: 3, dir: -1, hold: 'jar', look: 'ahead' };
    if (n <= 24 || n === 40 || n === 41) c.ahab = { person: 'ahab', x: n === 20 ? 330 : n === 40 ? 86 : n === 41 ? 262 : 356, y: 246, scale: 4, dir: n === 40 ? 1 : -1, turban: [0xf4d070, 0xc89038], look: n === 41 ? 'ahead' : 'ahead' };
    D.drawCast(f, s, A.mem, c, { elijah: 240, water0: 440, water1: 460, water2: 480, water3: 500, ahab: n >= 40 ? 60 : 380 }, { walk: () => ({ pace: 80, max: 2.4 }), wind: 0.4, fade: 0.8 });
    if (n === 40) for (let i = 0; i < 9; i++) { const x = 286 + i * 21, y = 232 + (i % 2) * 14; baal(i, x, y, 3, { dir: 1, pose: 'walk', frame: t * 2 + i, look: 'down', ...(i % 4 === 3 ? { who: 'lot', cloth: [0xb8b09c, 0x8c8478, 0x605c58] } : {}) }); }
    if (n === 36 || n === 37) f.light(170, 190, 110, 0.6, 1); A.burn = burn;
  }

  // ================================================================ the top, looking down on the sea (18:42-44)
  function paintPeak(k) {
    const sea = k.layer(560, 200), L = k.layer(560, 270);
    for (let y = 0; y < 200; y++) for (let x = 0; x < 560; x++) { const p = y / 200, g = Math.exp(-(((x - 390) / (16 + p * 70)) ** 2)); sea.put(x, y, y < 1 ? 0xfce0b0 : vnoise(x / (5 + p * 16), y / (0.8 + p * 2.4), 5041) + g * 0.4 > 0.86 ? 0xfcd8a0 : mixc(0xa890a4, 0x3c4c74, clamp(p * 1.7 + (vnoise(x / (12 + p * 30), y / (1.4 + p * 3), 5040) - 0.5) * 0.4, 0, 1))); }
    D.paintRange(L, { ridge: (x) => 262 - clamp((330 - x) / 330, 0, 1) ** 0.7 * 112 + (vnoise(x / 13, 0, 5042) - 0.5) * 13, cols: [0xe8c4a0, 0xb89080, 0x7c6470, 0x544c64], foot: 0x786478, grain: 15, strata: 11, light: 1, seed: 5043 });
    return { sea, L };
  }
  const peakY = (x) => 262 - clamp((290 - x) / 330, 0, 1) ** 0.7 * 112 + 8;
  function peak(f, s, A, t, v, n) {
    f.camera(0); const P0 = f.at(0); D.shine(f, 350, 84, { r: 15, halo: 150 }); f.layer(A.peak.sea, 0, { x: -40, y: 92 });
    const hand = s.track('hand', n === 44 ? 1 : 0, 2.6); if (hand > 0.02) { const V = f.at(0, { reveal: hand, shadow: false }).as('cloud'); for (const [dx, dy, r] of [[0, 0, 8], [-8, 2, 6], [8, 2, 6], [-7, -7, 3], [-2, -10, 3], [3, -10, 3], [8, -7, 3], [14, -1, 3]]) V.ellipse(196 + dx, 84 + dy, r, r * 0.8, (x, y) => (y < 80 ? 0xf8d8c0 : 0x6c5c80)); }
    f.layer(A.peak.L, 1, { x: -40 }); const looking = n >= 43, back = n === 43 && v % 8 > 5.4;
    D.drawCast(f, s, A.mem, { elijah: { person: 'elijah', x: 64, y: Math.round(peakY(64)) + 14, scale: 4, dir: 1, pose: 'kneel', look: n === 44 ? 'ahead' : 'down', hand: n === 44 ? [8, -14] : [6, -5] }, lad: { person: 'son', x: n === 42 ? 128 : 178, y: Math.round(peakY(n === 42 ? 128 : 178)) + 8, scale: 3, dir: back || n === 42 ? -1 : 1, look: 'ahead', hand: n === 44 ? [10, -17] : looking ? [5, -20] : null } }, { elijah: 64, lad: 128 }, { walk: () => ({ pace: 40, max: 2 }), wind: 0.4 }); f.light(80, 130, 100, 0.5, 1);
  }

  // ================================================================ the run to Jezreel (18:45-46)
  function paintPlain(k) {
    const L = k.layer(620, 270), C = k.layer(620, 130);
    D.paintRange(L, { ridge: (x) => 146 - Math.max(0, 200 - x) * 0.32 + vnoise(x / 26, 0, 5050) * 9, cols: [0x5c6870, 0x4c5660, 0x3c4650, 0x303842], foot: 0x6c7470, grain: 24, light: -1, seed: 5051 });
    D.paintLand(L, { top: 0, line: 164, seed: 5052, cols: [0x8c846c, 0x786f5e, 0x645e52, 0x544f48, 0x444240], marks: [['clod', 5, [0xa0947c, 0x5c564c, 0x3c3a3a]]] });
    for (let i = 0; i < 26; i++) { const x = h2(i, 9) * 620, y = 180 + h2(i, 10) * 84; L.ellipse(x, y, 16 + (y - 170) * 0.36, 2 + (y - 170) * 0.03, (px, py) => (py < y ? 0xa0acac : 0x5c6870)); } for (let i = 0; i < 5; i++) L.rect(520 + i * 13, 150 - h2(i, 11) * 10, 12, 18, i % 2 ? 0x7c7870 : 0x68665f);
    for (let y = 0; y < 130; y++) for (let x = 0; x < 620; x++) { const m = vnoise(x / 60, y / 22, 5053) * 0.7 + vnoise(x / 20, y / 9, 5054) * 0.3; if (m + (1 - y / 112) * 0.62 - Math.max(0, y - 84) * 0.016 > 0.56 + bayer(x, y) * 0.1) C.put(x, y, mixc(0x4c545c, 0x181c24, clamp(m * 1.5 - 0.2, 0, 1))); }
    return { L, C };
  }
  function plain(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f); f.layer(A.plain.C, 0, { x: -70 + Math.sin(t * 0.05) * 20 }); f.layer(A.plain.L, 1, { x: -60 }); const P = f.at(1), x = 170, y = 242, bob = Math.round(Math.sin(t * 9)) ;
    horse(P, x + 92, y - 6, 3, 1, [0x9c7058, 0x745044, 0x503838], t + 0.3, true); horse(P, x + 84, y, 3, 1, [0xd8ccc0, 0xb0a49c, 0x807874], t, true); P.line(x + 14, y - 26, x + 74, y - 36, 0x8c6448, 3);
    D.drawCast(f, s, A.mem, { ahab: { person: 'ahab', x: x - 2, y: y - 14, scale: 3, dir: 1, turban: [0xf4d070, 0xc89038], look: 'ahead', hand: [9, -12] } }, { ahab: x - 2 }, { wind: 0.4 }); P.poly([[x - 24, y - 42 + bob], [x + 18, y - 50 + bob], [x + 22, y - 12], [x - 24, y - 12]], (px, py) => (py < y - 44 ? 0xf0cc70 : (px + py) % 12 < 2 ? 0xe0b458 : 0x8c3c48)); P.ellipse(x - 2, y - 10, 15, 15, (px, py) => { const q = Math.hypot(px - x + 2, py - y + 10), a = Math.atan2(py - y + 10, px - x + 2) + t * 8; return q > 11.5 ? 0x5c4038 : q < 3 ? 0xd8a860 : Math.abs(Math.sin(a * 3)) < 0.3 ? 0xb08458 : null; });
    if (n === 46) { const ex = Math.round(s.track('run', 356, 0.5)), Q = P.as('elijah'); D.person(D.scaled(Q, ex, 250, 4), ex, 250, { who: 'elijah', dir: 1, pose: 'walk', frame: t * 7, hand: [7, -13] }); f.light(ex, 200, 110, 0.75, 1); } f.light(x + 40, 206, 150, 0.5, 1);
    const fl = Math.sin(t * 0.9) > 0.985 ? 1 : 0; if (fl) f.light(330, 50, 240, 0.7, 1); A.rain = 1;
  }

  const wear = (who, cloth) => ({ ...D.PEOPLE[who], cloth });
  D.PEOPLE.elijah = { ...wear('jabal', [0xb08c64, 0x846448, 0x584434]), beard: true, hair: [0x74645c, 0x4c403c] }; D.PEOPLE.ahab = { ...wear('saul', [0x8c4c94, 0x64346c, 0x442448]), beard: true }; D.PEOPLE.obadiah = { ...wear('lot', [0x6ca0b0, 0x487888, 0x345460]), beard: true };
  D.scene({
    id: 'carmel',
    textArea: 'top',
    verses: {
      '18:1': 'By a riverbed with no water in it, in the third year, God tells Elijah: go to Ahab, and I will send rain.',
      '18:2': 'Elijah sets out through a land that is starving.',
      '18:3': 'King Ahab calls Obadiah, who runs his house, and who fears the Lord.',
      '18:4': 'When Jezebel was killing the prophets he had hidden a hundred of them in caves, and brought them bread and water.',
      '18:5': 'Ahab points up the valley: find any grass at all, to keep the horses alive.',
      '18:6': 'They divide the land between them, and go off opposite ways.',
      '18:7': 'On his road Obadiah meets Elijah, and goes down on his face: is it you, my lord?',
      '18:8': 'It is, he says. Go and tell your master that Elijah is here.',
      '18:9': 'What have I done, Obadiah begs on his knees, that you want Ahab to kill me?',
      '18:10': 'He waves toward the hills: there is no kingdom where he has not sent to look for you.',
      '18:11': 'And now you say: go and tell him Elijah is here.',
      '18:12': 'The Spirit will carry you off somewhere, and he will not find you, and I will die for it.',
      '18:13': 'Has nobody told you how I hid the prophets of the Lord, and fed them?',
      '18:14': 'He hangs his head: and you say, go and tell him.',
      '18:15': 'Elijah lifts his hand: as the Lord lives, I will stand in front of him today.',
      '18:16': 'Obadiah brings the news, and Ahab comes down the riverbed to meet him.',
      '18:17': 'Ahab points at him: is that you, the troubler of Israel?',
      '18:18': 'I have not troubled Israel, says Elijah. You have, by leaving the Lord for the Baals.',
      '18:19': 'He flings a hand toward the coast: gather everyone to mount Carmel, and the prophets of Baal with them.',
      '18:20': 'All Israel comes up to the headland over the sea.',
      '18:21': 'How long will you limp between two sides? he asks them. They look at the ground and say nothing.',
      '18:22': 'I am the only prophet of the Lord left, he says, and Baal has four hundred and fifty.',
      '18:23': 'Bring two bulls. Let each side lay one on the wood, and light no fire.',
      '18:24': 'You call on your god, and I will call on the Lord, and the one who answers by fire is God. The people shout yes.',
      '18:25': 'Elijah gives the prophets of Baal the first turn.',
      '18:26': 'From morning to noon they leap round their altar crying: Baal, hear us! Nobody answers.',
      '18:27': 'At noon Elijah mocks them: shout louder, perhaps he is asleep, or on a journey.',
      '18:28': 'They cry out louder, and cut themselves with knives.',
      '18:29': 'The afternoon wears on. No voice, no answer. They sink down round the cold altar.',
      '18:30': 'Come close to me, Elijah tells the people, and he begins to mend the broken altar of the Lord.',
      '18:31': 'He takes twelve stones, one for each tribe.',
      '18:32': 'He builds them up into an altar, and digs a trench round it.',
      '18:33': 'He lays the wood and the bull on it, and has four jars of water poured over them.',
      '18:34': 'Again, he says; and then a third time.',
      '18:35': 'The water runs down round the altar, and fills the trench.',
      '18:36': 'At the hour of the evening offering he steps forward: Lord, let it be known today that you are God.',
      '18:37': 'Answer me, so that this people may know you are turning their hearts back.',
      '18:38': 'And the fire falls. It takes the bull, the wood, the stones and the dust, and licks up the water.',
      '18:39': 'All the people go down on their faces: the Lord, he is God!',
      '18:40': 'The prophets of Baal are seized, and led down to the brook Kishon, and put to death there.',
      '18:41': 'Elijah tells Ahab: go, eat and drink. I can hear heavy rain.',
      '18:42': 'He climbs to the top of Carmel, and bends to the ground with his face between his knees.',
      '18:43': 'Look toward the sea, he tells his servant. There is nothing. Seven times he sends him to look.',
      '18:44': 'The seventh time a little cloud is coming up out of the sea, as small as a man’s hand.',
      '18:45': 'The sky goes black with cloud and wind, and the rain comes down. Ahab drives for Jezreel.',
      '18:46': 'And with the hand of the Lord on him Elijah runs ahead of the chariot, all the way.',
    },
    setup(k) { return { mem: {}, brook: paintBrook(k), cave: paintCave(k), carmel: paintCarmel(k), peak: paintPeak(k), plain: paintPlain(k) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { brook: 118, cave: 130, carmel: 104, peak: 92, plain: 150 }[where], n === 38 ? 0.8 : 2);
      f.haze = 0.08; f.wash = 0.4; A.burn = 0; A.rain = 0;
      ({ brook, cave, carmel, peak, plain })[where](f, s, A, t, v, n);
      A.where = where;
    },
    post(f, s, A) {
      const t = s.now;
      if (A.where === 'brook') D.haze(f, t, 108, 140, 0xf0e0b8, 0.5, 2);
      if (A.rain) for (let i = 0; i < 210; i++) { const u = (t * (1.7 + h2(i, 21) * 0.7) + h2(i, 22)) % 1, x = h2(i, 23) * 560 - u * 60, y = u * 290 - 12; for (let j = 0; j < 9; j++) f.add(Math.round(x - j * 0.25), Math.round(y + j), 0.2, 0.24, 0.28); }
      if (A.burn > 0.05) D.particles(t, 0.03, 2, (i, age, u) => { const a = (1 - u) * A.burn; f.add(EX + (h2(i, 31) - 0.5) * 90 * (0.4 + u) , AY - age * (30 + h2(i, 32) * 60), a, a * 0.6, a * 0.2); });
    },
  });
})(globalThis.Diorama);
