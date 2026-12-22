// Luke 2:1-20. Caesar orders everyone to be registered in his own town, so Joseph and Mary go up from Nazareth to
// Bethlehem, and there her son is born and laid in a manger, because there is no room in the inn. Shepherds out in
// the fields at night are told of it by an angel, and then by a whole host. They hurry to see, and tell everyone.
// Its own: two lights in one night. A low cave used as a stable, seen from the back of it past the dark shapes of
// the animals, with one clay lamp; and a bare hill where the whole sky opens in rings of light and wings. Winter
// blue and straw gold; the road up to Bethlehem winds the height of the frame.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  const placeOf = (n) => (n <= 3 ? 'gate' : n <= 5 ? 'road' : n <= 7 || (n >= 16 && n <= 19) ? 'stable' : 'field');
  const SKIES = {
    day: { cols: [0x6c98b8, 0x9cb8c4, 0xc8d0c8, 0xe8dcc0, 0xf4e4c0], amb: [1.0, 0.97, 0.92] },
    dusk: { cols: [0x2c3868, 0x585c8c, 0x9c7c98, 0xe0a088, 0xf8cc90], amb: [0.76, 0.68, 0.76] },
    night: { cols: [0x080e2c, 0x0c183c, 0x142550, 0x203664, 0x304a78], amb: [0.36, 0.4, 0.64] },
    glory: { cols: [0x343866, 0x4c4874, 0x6c5c80, 0x947888, 0xbc948c], amb: [0.6, 0.56, 0.66] },
    cave: { cols: [0x0c1838, 0x0c1838, 0x142448, 0x1c3058, 0x284068], amb: [0.52, 0.46, 0.54] },
    morn: { cols: [0x40548c, 0x8484ac, 0xd4a8ac, 0xfccc9c, 0xffe8b4], amb: [0.88, 0.82, 0.82] },
  };
  const skyOf = (n) => (n <= 3 ? 'day' : n <= 5 ? 'dusk' : placeOf(n) === 'stable' ? 'cave' : n >= 9 && n <= 14 ? 'glory' : n === 20 ? 'morn' : 'night');
  const houses = (L, x0, y0, cols, rows, seed, lit) => { for (let r = 0; r < rows; r++) for (let i = 0; i < 5 + r * 2; i++) { const x = x0 + i * 19 + (rows - r) * 18, y = y0 - (rows - 1 - r) * 11, w = 16 + Math.floor(h2(i, seed + r) * 7), h = 12 + Math.floor(h2(r, seed + i) * 8); L.rect(x, y - h, w, h + 3, cols[0]); L.rect(x, y - h, w, 1, cols[1]); L.rect(x + w - 5, y - h + 1, 5, h + 2, cols[2]); if (h2(i, seed + r * 3) > 0.45) L.rect(x + 4, y - h + 5, 3, 4, lit); } };

  // ================================================================ the registrar in the gate (2:1-3)
  function paintGate(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 118 + Math.sin(x / 60) * 10 + vnoise(x / 22, 0, 4701) * 9, cols: [0xc0ccb0, 0xa4b498, 0x889c84, 0x708474], foot: 0xdcdcc0, grain: 24, light: -1, seed: 4702 });
    D.paintLand(L, { top: 0, line: 178, seed: 4703, cols: [0xdcccac, 0xccba98, 0xb8a484, 0xa08c72, 0x887462], marks: [['stone', 6, [0xf0e4cc, 0xb0a08c, 0x786c64]], ['crack', 2, [0xe4d4b4, 0xa89478, 0x807060]]] });
    for (let y = 30; y < 206; y++) for (let x = 0; x < 560; x++) { if (x > 196 && x < 372 && (y > 124 || ((x - 284) / 88) ** 2 + ((y - 124) / 62) ** 2 < 1)) continue; const row = Math.floor(y / 13), off = (row % 2) * 17, j = y % 13 < 1 || (x + off) % 34 < 1, ring = x > 184 && x < 384 && (y > 124 || ((x - 284) / 100) ** 2 + ((y - 124) / 74) ** 2 < 1); L.put(x, y, y < 33 ? 0xf4e8d0 : ring ? (j ? 0xa08c78 : 0xe8d8bc) : j ? 0x948070 : mixc(0xd8c4a4, 0xa89078, h2(row, Math.floor((x + off) / 34)) * 0.7 + (bayer(x, y) - 0.5) * 0.12)); }
    return L;
  }
  function gate(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 240, 80, { r: 11, halo: 90 }); f.layer(A.gate, 1, { x: -40 }); const P = f.at(1);
    P.rect(284, 208, 74, 6, 0xb88860); P.rect(284, 208, 74, 1, 0xe8c090); P.rect(289, 214, 5, 32, 0x7c5844); P.rect(348, 214, 5, 32, 0x7c5844); P.rect(302, 203, 26, 5, 0xf4e8cc); P.rect(332, 199, 4, 9, 0x4c4048);
    const c = { clerk: { person: 'isaacman', x: 336, y: 240, z: 1, scale: 3, dir: -1, pose: 'sit', look: 'down', hand: [8, -9 + Math.round(Math.sin(t * 5) * 0.6)] }, soldier: { person: 'phichol', cloth: [0xc85850, 0x983838, 0x602428], turban: [0xc8ccd0, 0x788088], x: 392, y: 250, scale: 4, dir: -1, hold: n === 1 ? null : 'staff', hand: n === 1 ? [8, -18] : null } };
    D.drawCast(f, s, A.mem, c, { clerk: 336, soldier: 392 }, { wind: 0.3 });
    if (n === 1) { P.rect(350, 172, 14, 24, 0xf4e8cc); P.rect(348, 170, 18, 3, 0xb88860); P.rect(348, 196, 18, 3, 0xb88860); for (let i = 0; i < 5; i++) P.rect(353, 176 + i * 4, 8, 1, 0x7c6050); }
    D.drawCrowd(f, s, A.mem, 'taxed', 14, (i) => ({ who: D.FOLK[(i * 3) % 16], x: n === 3 ? 20 + i * 18 : 266 - i * 21 + (i > 9 ? 90 : 0), y: n === 3 ? 214 + (i % 3) * 15 : i > 9 ? 204 : 246 + (i % 2) * 5, scale: n === 3 ? 2 + (i % 3 === 2 ? 1 : 0) : i > 9 ? 2 : 3, dir: n === 3 && i % 2 ? -1 : 1, pose: n === 3 ? 'walk' : 'stand', hold: i % 3 === 0 ? 'sack' : i % 5 === 1 ? 'staff' : null, hand: n === 2 && i === 0 ? [8, -12] : null }), { dur: 2.6 });
  }

  // ================================================================ the road up to Bethlehem (2:4-5)
  const way = (y) => 250 + Math.sin((y - 92) / 26) * (34 + (y - 92) * 0.5);
  function paintRoad(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 128 - Math.exp(-(((x - 300) / 110) ** 2)) * 34 + vnoise(x / 24, 0, 4710) * 8, cols: [0x9c98a8, 0x807c94, 0x68667e, 0x54526a], foot: 0xb4a8ac, grain: 26, light: -1, seed: 4711 });
    houses(L, 214, 106, [0xd8b498, 0xfcdcb0, 0x94748c], 3, 5, 0xffd078);
    for (let y = 104; y < 270; y++) for (let x = 0; x < 560; x++) { const p = (y - 104) / 166, top = 110 + Math.abs(x - 300) * 0.13 + vnoise(x / 60, 0, 4712) * 4; if (y < top) continue; const terr = (y - top + vnoise(x / 90, 0, 4713) * 5) % (10 + p * 18), d = Math.abs(x - 40 - way(y)) + (vnoise(x / 7, y / 4, 4714) - 0.5) * 5, w = 2.5 + p * 21; L.put(x, y, d < w ? (h2(x, y) > 0.93 ? 0xb89c94 : 0xe0c8b4) : d < w + 2 ? 0x74646c : terr < 1.5 + p * 2.4 ? ((x + Math.floor(y)) % (5 + Math.floor(p * 8)) < 1 ? 0x685c68 : 0xb8a8a0) : mixc(0x8c8c78, 0x5c6060, clamp(terr / 26 + (vnoise(x / 8, y / 3, 4715) - 0.5) * 0.6, 0, 1))); }
    return L;
  }
  function road(f, s, A, t, v, n) {
    f.camera(0); const P = f.at(1); D.drawStars(f, t, A.stars, 0.25); D.shine(f, 96, 104, { r: 13, halo: 130 }); f.layer(A.road, 1, { x: -40 }); D.place(f, A.olive, 74, 206); D.place(f, A.olive, 420, 226);
    f.light(260, 92, 90, 0.55, 1);
    for (let i = 0; i < 9; i++) { const u = ((i / 9 + t * 0.008) % 1), y = Math.round(206 - u * 92), sc = y > 168 ? 1 : 0; if (sc) D.person(P, Math.round(way(y)), y, { who: D.FOLK[i], figure: 'crowd', dir: Math.cos((y - 92) / 26) > 0 ? -1 : 1, pose: 'walk', frame: t * 3 + i, hold: i % 2 ? 'sack' : null }); else P.rect(Math.round(way(y)), y - 7, 3, 7, [0x5c5070, 0x74586c, 0x4c5c74][i % 3]); }
    const x = n === 4 ? 176 : 238, S = D.scaled(P, x + 6, 252, 5), move = v < 3; D.creature(S, 'donkey', x + 6, 252, { dir: 1, frame: move ? t * 3 : 0 });
    D.drawCast(f, s, A.mem, { josephn: { x: x + 66, y: 256, scale: 4, dir: n === 5 && v > 3 ? -1 : 1, hold: 'staff' }, mary: { person: 'marymother', x: x - 6, y: 222, z: 9000, scale: 3, dir: 1, pose: 'sit', hand: [4, -7], look: n === 5 ? 'down' : 'ahead', smile: n === 5 } }, { josephn: x + 20, mary: x - 50 }, { walk: () => ({ pace: 26, max: 3 }), wind: 0.4 }); f.light(x + 20, 210, 110, 0.55, 1);
  }

  // ================================================================ the stable in the rock (2:6-7, 16-19)
  function paintStable(k) {
    const L = k.layer(540, 270), near = k.layer(540, 270);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 540; x++) { const mouth = ((x - 420) / 58) ** 2 + ((y - 196) / 96) ** 2 < 1 + (vnoise(x / 9, y / 9, 4720) - 0.5) * 0.24 && y < 212; if (mouth) continue; const roof = 34 + Math.abs(x - 250) * 0.16 + vnoise(x / 26, 0, 4721) * 20; if (y > 210 + vnoise(x / 30, 0, 4722) * 5) { L.put(x, y, mixc(0xc8a46c, 0x745848, clamp((y - 210) / 70 + (vnoise(x / 12, y / 4, 4723) - 0.5) * 0.6, 0, 1))); continue; } const m = vnoise(x / 30, y / 13, 4724) * 0.7 + vnoise(x / 9, y / 5, 4725) * 0.2; L.put(x, y, y < roof ? mixc(0x4c3c40, 0x2c242e, clamp(m, 0, 1)) : mixc(0xc09878, 0x745a54, clamp(m + (bayer(x, y) - 0.5) * 0.12, 0, 1))); }
    for (let i = 0; i < 420; i++) { const x = h2(i, 31) * 540, y = 216 + h2(i, 32) * 52, a = (h2(i, 33) - 0.5) * 16; L.line(x, y, x + a, y + (h2(i, 34) - 0.5) * 5, i % 3 ? 0xe8c878 : 0xa87c48, 1); } // straw
    L.line(118, 52, 118, 214, 0x6c4c3c, 5); L.line(92, 84, 150, 78, 0x7c5844, 4); for (let i = 0; i < 9; i++) L.line(96 + i * 6, 84, 94 + i * 6 + h2(i, 35) * 6, 102 + h2(i, 36) * 12, 0xc8a45c, 2);
    // the back of the cave, where we stand: rock closing in on both sides
    for (let y = 0; y < 270; y++) for (let x = 0; x < 540; x++) { const e = Math.min(x - 14, 526 - x) - 14 - Math.abs(y - 150) * 0.12 - vnoise(y / 16, x > 270 ? 5 : 1, 4726) * 24; if (e < 0) near.put(x, y, e > -2 ? 0x5c4444 : 0x1c1822); }
    return { L, near };
  }
  function manger(P, x, y) { P.poly([[x - 28, y - 20], [x + 28, y - 20], [x + 20, y], [x - 20, y]], (px, py) => (py < y - 17 ? 0xf0dcc0 : px < x ? 0xc8b098 : 0x947c70)); for (let i = 0; i < 26; i++) P.line(x - 26 + i * 2, y - 20, x - 28 + i * 2.2 + (h2(i, 37) - 0.5) * 9, y - 25 - h2(i, 38) * 4, i % 3 ? 0xf0d080 : 0xc89c50, 1); }
  function babe(P, x, y) { P = P.as('child'); P.ellipse(x, y, 13, 6, (px, py) => ((px + py) % 6 < 1 ? 0xd8c8b0 : py < y ? 0xfffaf0 : 0xe8dcc8)); P.ellipse(x - 12, y - 2, 5, 5, 0xe0a884); P.rect(x - 15, y - 7, 6, 2, 0x5c4034); }
  function stable(f, s, A, t, v, n) {
    f.camera(Math.round(s.track('stcam', n <= 7 ? 0 : 12, 3))); D.overcast(f); D.drawStars(f, t, A.stars, 1); f.layer(A.stable.L, 1, { x: -20 }); const P = f.at(1), born = n >= 7, mx = 224, my = 240;
    D.fire(P.as('lamp'), t, 124, 150, 2, 9, 1); P.ellipse(124, 152, 8, 3, 0xc88860); f.light(126, 146, 230, 1.15, 1); f.light(230, 206, 130, born ? 0.6 : 0.55, 1);
    for (const [kind, x, y, k, d] of [['ox', 62, 220, 4, 1], ['donkey', 326, 216, 4, -1]]) D.creature(D.scaled(P, x, y, k), kind, x, y, { dir: d, frame: 0 });
    f.light(330, 190, 60, 0.7, 1);
    if (n >= 7) { manger(P, mx, my); const lay = n > 7 || v > 1.4; if (lay) babe(f.at(1, { reveal: n > 7 ? 1 : clamp((v - 1.4) * 1.5, 0, 1) }), mx, my - 25); f.light(mx, my - 40, 90, 0.25, 1); }
    const c = { mary: { person: 'marymother', x: n === 6 ? 200 : 174, y: 250, scale: 4, dir: 1, pose: n === 6 ? 'sit' : 'kneel', look: n === 19 || n === 7 ? 'down' : 'ahead', smile: born, blink: n === 19 && v > 2, hand: { 6: [4, -8], 7: [10, -9], 19: [3, -13] }[n] || null }, josephn: { x: n === 6 ? 262 : 280, y: 250, scale: 4, dir: -1, pose: n === 6 ? 'kneel' : 'stand', look: n === 6 || n === 7 ? 'down' : 'ahead', hand: n === 6 ? [9, -12] : n === 7 ? [6, -13] : null, smile: born } };
    if (n >= 16 && n <= 18) for (let i = 0; i < 3; i++) c[`shep${i}`] = { person: ['jabal', 'son', 'lot'][i], x: [326, 366, 400][i], y: [254, 248, 258][i], scale: i === 1 ? 3 : 4, dir: n === 18 && i === 2 ? 1 : -1, pose: n === 16 && i < 2 && v > 1.6 ? 'kneel' : 'stand', hold: i === 2 && n < 18 ? 'staff' : null, smile: n >= 17, look: 'ahead', hand: n === 17 ? [[8, -20], [6, -14], null][i] : n === 18 && i === 2 ? [8, -15] : null };
    if (n === 18) for (const i of [0, 1]) c[`town${i}`] = { person: ['milcah', 'joanna'][i], x: 428 + i * 20, y: 240 + i * 12, scale: 3, dir: -1, hand: [3, -18] };
    D.drawCast(f, s, A.mem, c, { mary: 200, josephn: 262, shep0: 420, shep1: 440, shep2: 460, town0: 470, town1: 480 }, { walk: () => ({ pace: 60, max: 2 }), fade: 0.8, wind: 0 });
    if (n >= 16 && n <= 18) f.light(380, 206, 90, 0.7, 1);
    for (const [x, d] of [[64, 1], [140, -1]]) if (n >= 6) D.creature(D.scaled(P, x, 268, 3), 'sheep', x, 268, { dir: d, pose: 'rest' });
    f.layer(A.stable.near, 1.1, { x: -20 });
  }

  // ================================================================ the shepherds' fields (2:8-15, 20)
  function paintField(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 154 - Math.exp(-(((x - 440) / 80) ** 2)) * 26 + vnoise(x / 24, 0, 4730) * 8, cols: [0x8c94ac, 0x707894, 0x585f7c, 0x454b68], foot: 0x9ca0b0, grain: 24, light: -1, seed: 4731 });
    houses(L, 372, 146, [0x9c90a0, 0xc8b8b8, 0x6c6480], 2, 9, 0xffc868);
    D.paintLand(L, { top: 0, line: (x) => 190 - Math.exp(-(((x - 200) / 150) ** 2)) * 12 + Math.sin(x / 40) * 2, seed: 4732, cols: [0xb0b494, 0x989e80, 0x80866e, 0x6a705f, 0x565b52], marks: [['grass', 14, [0xccd0a8, 0x8c9474, 0x50584c]], ['stone', 4, [0xe0dcd0, 0xa09c98, 0x605e64]]] });
    return L;
  }
  function field(f, s, A, t, v, n) {
    f.camera(s.track('fcam', n === 15 ? 24 : 0, 4)); const glory = s.track('glory', n === 9 ? 0.5 : n >= 10 && n <= 12 ? 0.6 : n === 13 || n === 14 ? 1 : 0, 1.6), host = s.track('host', n === 13 || n === 14 ? 1 : 0, 1.8), P = f.at(1);
    if (n === 20) D.shine(f, 96, 132, { r: 14, halo: 140 }); else D.overcast(f); D.drawStars(f, t, A.stars, n === 20 ? 0.1 : 1 - glory * 0.8);
    // the host: ring outside ring of them, going up into the light (2:13-14)
    if (glory > 0.02) f.layer(A.rays, 0, { x: 0, y: 0, reveal: glory });
    if (host > 0.02) for (let q = 0; q < 3; q++) { const m = [9, 15, 21][q], R = [48, 88, 128][q], V = f.at(0, { reveal: clamp(host * 3 - q, 0, 1), shadow: false }); for (let i = 0; i < m; i++) { const a = Math.PI * (0.04 + (i + 0.5) / m * 0.92), x = Math.round(240 - Math.cos(a) * R * 1.75), y = Math.round(44 + Math.sin(a) * R * 0.72 + Math.sin(t * 1.2 + i + q) * 2), w = 5 + q * 2, up = Math.sin(t * 2 + i) > 0 ? 1 : 0; if (x < 12 || x > 468) continue; for (const d of [-1, 1]) V.poly([[x + d * 2, y - 13 - q], [x + d * (w + 5), y - 19 - q * 2 - up * 2], [x + d * (w + 1), y - 5]], q === 0 ? 0xfffcec : 0xf4e4c4); D.person(V, x, y, { who: i % 2 ? 'angel2' : 'angel', figure: 'vision', cloth: [0xffffff, 0xfff0d0, 0xe0c08c], dir: x < 240 ? 1 : -1, hand: [5, -20] }); } }
    f.layer(A.field, 1, { x: -40 });
    const g = 1 - s.track('nofire', n === 20 ? 1 : 0, 1); if (g > 0.05) { D.fire(P.as('fire'), t, 152, 238, 8, 15 * g, g); f.light(152, 226, 130, 0.95 * g, 1); }
    f.light(240, 60, 330, 0.45 * glory, 1); f.light(240, 224, 210, 0.4 * glory, 1);
    for (let i = 0; i < 17; i++) { const x = 214 + (i * 67) % 250, y = 198 + (i * 13) % 34; D.creature(D.scaled(P, x, y, 2), 'sheep', x, y, { dir: i % 2 ? 1 : -1, pose: n === 8 && i % 3 ? 'rest' : (t * 0.2 + i * 0.4) % 2 < 1 && n < 9 ? 'graze' : undefined }); }
    const ang = s.track('ang', n >= 9 && n <= 14 ? 1 : 0, 1.2); if (ang > 0.02) { const x = 312, y = 206, V = f.at(1, { reveal: ang, shadow: false }), up = Math.round(Math.sin(t * 1.3) * 2); for (const d of [-1, 1]) for (let j = 0; j < 9; j++) V.line(x + d * 8, y - 66 + j * 2, x + d * (22 + (9 - j) * 2.6), y - 94 + j * 9 - up, j % 2 ? 0xfff8e4 : 0xe8d0a0, 3); D.person(D.scaled(V, x, y, 4), x, y, { who: 'angel', figure: 'vision', cloth: [0xffffff, 0xfff4d8, 0xe8cc98], dir: -1, hand: { 10: [8, -17], 11: [9, -14], 12: [7, -20], 14: [6, -23] }[n] || [5, -14] }); f.light(x, y - 50, 170, 1 * ang, 1); }
    const sign = s.track('sign', n === 11 || n === 12 ? 1 : 0, 1.4); if (sign > 0.02) { f.light(410, 140, 80, 1.1 * sign, 1); if (n === 12) { const V = f.at(1, { reveal: sign, shadow: false }); manger(V, 408, 186); babe(V, 408, 161); } }
    const c = {}, fear = n === 9, W = ['jabal', 'son', 'lot', 'cainan']; for (let i = 0; i < 4; i++) { const go = n === 15 && v > 1.6; c[`s${i}`] = { person: W[i], x: (n === 20 ? [180, 218, 262, 300] : [86, 124, 188, 222])[i] + (go ? 96 : 0), y: [250, 256, 252, 258][i], scale: i === 1 ? 3 : 4, dir: n === 20 ? -1 : i < 2 || n >= 9 ? 1 : -1, pose: n === 8 ? (i === 3 ? 'stand' : 'sit') : fear ? 'kneel' : n >= 10 && n <= 14 && i % 2 === 0 ? 'kneel' : 'stand', hold: (n === 8 && i === 3) || (n >= 15 && i === 0) ? 'staff' : null, look: fear ? 'down' : n >= 10 && n <= 14 ? 'up' : 'ahead', smile: n >= 11, hand: fear ? [6, -17] : n === 15 && i % 2 ? [9, -16] : n === 20 && i ? [6, -22] : n === 14 && i % 2 ? [6, -18] : null }; }
    D.drawCast(f, s, A.mem, c, { s0: 86, s1: 124, s2: 188, s3: 222 }, { walk: () => ({ pace: 50, max: 2 }), wind: 0.4 });
    A.glory = glory;
  }

  D.PEOPLE.josephn = { ...D.PEOPLE.lot, cloth: [0xc8a070, 0x98704c, 0x644834], beard: true };
  D.scene({
    id: 'nativity',
    textArea: 'top',
    verses: {
      '2:1': 'A soldier reads out Caesar’s order in the town gate: the whole world is to be registered.',
      '2:2': 'A clerk writes down the first names, while Cyrenius is governor of Syria.',
      '2:3': 'And everyone sets out, each to his own town.',
      '2:4': 'Joseph comes up from Nazareth at dusk, along the winding road to Bethlehem, the city of David.',
      '2:5': 'Mary, his promised wife, rides beside him, and her child is soon to be born.',
      '2:6': 'By a lamp in a stable in the rock her time comes.',
      '2:7': 'She wraps her firstborn son and lays him in a manger, because there is no room for them in the inn.',
      '2:8': 'Out in the fields that night shepherds sit by their fire, watching the flock.',
      '2:9': 'An angel stands before them, and the glory of the Lord shines all round. They fall down in terror.',
      '2:10': 'Do not be afraid, he says: I bring you good news of great joy, for all people.',
      '2:11': 'Light rests on Bethlehem: today in the city of David a Saviour is born for you, Christ the Lord.',
      '2:12': 'This is the sign: you will find a baby wrapped in cloths, lying in a manger.',
      '2:13': 'And suddenly the sky is full of angels, ring beyond ring, praising God.',
      '2:14': 'Glory to God in the highest, and on earth peace.',
      '2:15': 'The dark comes back, and the shepherds are on their feet: let us go to Bethlehem and see.',
      '2:16': 'They come in a hurry, and find Mary and Joseph, and the baby lying in the manger.',
      '2:17': 'They tell all that was said to them about this child.',
      '2:18': 'Others come to the door to listen, and wonder at it.',
      '2:19': 'When they have gone, Mary, her hand on her heart, keeps all these things and thinks about them.',
      '2:20': 'At sunrise the shepherds go back to their sheep, praising God for everything they have heard and seen.',
    },
    setup(k) {
      const rays = k.layer(480, 190); // the opened sky, painted once: beams going out from above the frame
      for (let y = 0; y < 190; y++) for (let x = 0; x < 480; x++) { const r = Math.hypot((x - 240) / 1.7, y + 26), beam = 0.5 + 0.5 * Math.sin(Math.atan2(y + 26, (x - 240) / 1.7) * 22), a = 1.12 - r / 185 - beam * 0.3; if (a > bayer(x, y) * 0.95 + 0.05) rays.put(x, y, mixc(0xc89080, 0xffecc0, clamp(a * 1.15, 0, 1))); }
      return { rays, mem: {}, gate: paintGate(k), road: paintRoad(k), stable: paintStable(k), field: paintField(k), stars: D.makeStars(230, 520, 160), olive: D.paintPlant(k, 'oak', 4740, 0.8, [0xa8b098, 0x7c8874, 0x5c685c, 0x444e4a]) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { gate: 150, road: 120, stable: 190, field: 160 }[where], n === 9 ? 1.2 : 2);
      f.haze = 0.09; f.wash = 0.4; A.glory = 0;
      ({ gate, road, stable, field })[where](f, s, A, t, v, n);
    },
    post(f, s, A) { if (A.glory > 0.05) D.particles(s.now, 0.08, 4, (i, age, u) => { const a = Math.sin(u * Math.PI) * 0.7 * A.glory; f.add(h2(i, 51) * 480, 60 + h2(i, 52) * 90 + age * 20, a, a * 0.88, a * 0.6); }); },
  });
})(globalThis.Diorama);
