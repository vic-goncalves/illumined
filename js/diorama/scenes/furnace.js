// Daniel 3. Nebuchadnezzar sets up an image of gold on the plain of Dura, and when the music plays everyone is to
// fall down and worship it, or be thrown into a furnace. Shadrach, Meshach and Abed-nego stay on their feet. Our
// God is able to save us, they tell him; but if not, we still will not. They are bound and thrown in, and the king
// sees four men walking loose in the fire.
// Its own: gold, then fire. An image so tall that its head goes up behind the words, over a plain of people with
// their faces to the ground and three left standing; then a brick kiln that fills the frame like a hill, and the
// whole story seen through its mouth. White noon at the start, blue-green dusk round the orange at the end.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  const placeOf = (n) => (n <= 12 ? 'plain' : n <= 18 ? 'feet' : 'kiln');
  const SKIES = {
    noon: { cols: [0x88b0b8, 0xb0c8bc, 0xdcd8b4, 0xf4e4b0, 0xfcecc0], amb: [1.1, 1.04, 0.9] },
    late: { cols: [0x607c9c, 0x98a09c, 0xd4b894, 0xf0c888, 0xf8d898], amb: [1.0, 0.88, 0.74] },
    dusk: { cols: [0x102430, 0x1c3c48, 0x34585c, 0x64786c, 0x988c74], amb: [0.5, 0.54, 0.58] },
    heat: { cols: [0x10181c, 0x202c30, 0x40403c, 0x74543c, 0xa87048], amb: [0.5, 0.42, 0.4] },
    morn: { cols: [0x4c80a0, 0x84aab0, 0xc0ccb4, 0xf0dca8, 0xfce8b8], amb: [0.96, 0.9, 0.82] },
  };
  const skyOf = (n) => (n <= 12 ? 'noon' : n <= 18 ? 'late' : n <= 20 ? 'dusk' : n <= 25 ? 'heat' : n <= 27 ? 'dusk' : 'morn');
  const THREE = ['shadrach', 'meshach', 'abednego'], MEN = ['philistine', 'phichol', 'jared', 'nahor', 'cainan', 'jabal'], HAT = [0xe4dcd8, 0x9088a0];
  const G = [0xfff4c0, 0xf4cc60, 0xd49c38, 0x9c6424, 0x684018];
  const gold = (u, x, y) => { const m = u + (bayer(x, y) - 0.5) * 0.14; return m < 0.14 ? G[1] : m < 0.3 ? G[0] : m < 0.56 ? G[1] : m < 0.78 ? G[2] : G[3]; };

  // ================================================================ the image on the plain of Dura (3:1-12)
  function paintPlain(k) {
    const L = k.layer(560, 270), I = k.layer(110, 236);
    for (let i = 0; i < 26; i++) { const x = i * 23 - 8, h = 8 + h2(i, 1) * 9 + (i > 3 && i < 7 ? 8 : 0); L.rect(x, 158 - h, 23, h, i % 2 ? 0xd8c4a0 : 0xccb494); L.rect(x, 158 - h, 23, 1, 0xf0e0c0); } for (let i = 0; i < 5; i++) L.rect(88 + i * 6, 134 - i * 8, 62 - i * 12, 9, i % 2 ? 0xc8ac90 : 0xd8bc9c); // Babylon, far off
    for (let i = 0; i < 24; i++) { const x = 220 + h2(i, 2) * 330; L.rect(x, 146, 1, 12, 0x9c8464); for (let j = -3; j <= 3; j++) L.line(x, 146, x + j * 2, 144 + Math.abs(j), 0x94a070, 1); }
    D.paintLand(L, { top: 0, line: 157, seed: 4601, cols: [0xf0dcac, 0xe8d09c, 0xdcc08a, 0xccac78, 0xb89868], marks: [['crack', 5, [0xf8e8c0, 0xc8a878, 0x9c8060]], ['stone', 2, [0xfff4dc, 0xd0b894, 0x9c886c]]] });
    // the image: robe, folded arms, square beard, a tall cap; sixty cubits on a stepped base
    const cx = 55, w = (y) => (y < 14 ? 6 + y * 0.35 : y < 30 ? 10 : y < 42 ? 11 - (y - 30) * 0.1 : y < 50 ? 8 + (y - 42) * 2 : y < 104 ? 24 - (y - 50) * 0.08 : 19 + (y - 104) * 0.075);
    for (let y = 0; y < 206; y++) for (let d = -w(y); d <= w(y); d++) { const u = (d / w(y) + 1) / 2; let c = gold(u, Math.round(cx + d), y); if (y > 108 && Math.abs(Math.sin(d * 0.75)) < 0.2) c = G[3]; if (y > 100 && y < 106) c = (Math.round(d) + 40) % 6 < 3 ? 0xb84438 : G[1]; if (y > 188 && y < 194) c = G[3]; I.put(cx + d, y, c); }
    for (let y = 14; y < 17; y++) for (let d = -10; d <= 10; d++) I.put(cx + d, y, G[3]); for (const d of [-5, 4]) I.rect(cx + d, 22, 3, 2, G[4]); I.rect(cx - 1, 24, 2, 5, G[0]); for (let y = 31; y < 54; y++) for (let d = -8; d <= 8; d++) if (y < 50 - Math.abs(d) * 0.4) I.put(cx + d, y, (y + (Math.abs(Math.round(d)) % 3)) % 4 < 2 ? G[2] : G[3]); // beard
    for (const s of [-1, 1]) { I.line(cx + s * 23, 54, cx + s * 21, 84, G[2], 7); I.line(cx + s * 21, 84, cx - s * 4, 80, s < 0 ? G[1] : G[2], 6); } I.rect(cx - 6, 76, 12, 9, G[1]);
    for (let i = 0; i < 3; i++) { I.rect(cx - 32 - i * 9, 204 + i * 10, 64 + i * 18, 11, i % 2 ? 0xc89c74 : 0xe0b88c); I.rect(cx - 32 - i * 9, 204 + i * 10, 64 + i * 18, 1, 0xfcecc8); }
    return { L, I };
  }
  const IMG = 356;
  function plain(f, s, A, t, v, n) {
    f.camera(s.track('pcam', n <= 1 ? 14 : 0, 4)); D.shine(f, 118, 26, { r: 14, halo: 140, veil: 0.2 }); f.layer(A.plain.L, 1, { x: -40 });
    const P = f.at(1); f.at(1).shadow(IMG, 230, 60, 200); f.layer(A.plain.I, 1, { x: IMG - 55, y: -3 }); f.light(IMG, 90, 110, 0.55, 1);
    const g = Math.round((Math.sin(t * 0.8) - 0.4) * 11); for (let i = -g; i <= g; i++) { P.glow(IMG - 7 + i, 60, 0xffffe8, 1); P.glow(IMG - 7, 60 + i, 0xffffe8, 1); }
    const down = n >= 7 && n <= 8, music = n === 5 || n === 7 || n === 10;
    D.drawCrowd(f, s, A.mem, 'nations', 46, (i) => { if (n === 1) return i < 6 ? { x: 250 + i * 13, y: 228 + (i % 2) * 5, scale: 1, who: MEN[i], pose: 'work', dir: 1 } : null; const r = i % 3, c = Math.floor(i / 3), x = [8, 2, -4][r] + c * [16, 19, 22][r]; if (r > 0 && x > 296) return null; if (r === 2 && c > 4 && c < 11) return null; if (r === 1 && x > 112 && x < 236) return null; return { who: i % 4 ? D.FOLK[(i * 5) % 16] : MEN[i % 6], turban: i % 4 ? null : HAT, x, y: [192, 211, 238][r] + (c % 2) * 3, scale: [1, 2, 2][r], dir: x < IMG ? 1 : -1, pose: n === 2 ? 'walk' : down ? 'kneel' : 'stand', look: down ? 'down' : n === 3 || n === 7 ? 'up' : 'ahead', hand: down ? [7, -3] : null }; }, { dur: n === 7 ? 1.2 : 2.6 });
    const c = {}; // the three, on their feet in the middle of it
    if (n >= 2) THREE.forEach((w, i) => { c[w] = { x: 140 + i * 30, y: 252, scale: 3, dir: 1, look: 'ahead' }; });
    c.king = { person: 'nebuchadnezzar', x: n === 1 ? 262 : 436, y: 246, scale: 3, dir: n === 1 ? 1 : -1, z: 9000, turban: [0xf4d070, 0xc89038], look: n === 1 ? 'up' : 'ahead', hand: n === 1 ? [8, -19] : n === 9 || n === 12 ? [4, -14] : null };
    if (n === 4 || n === 5 || n === 6) c.herald = { person: 'jared', turban: HAT, x: 290, y: 244, scale: 3, dir: -1, hand: n === 4 ? [8, -21] : n === 5 ? [9, -16] : [-9, -17] };
    if (n >= 8) for (const i of [0, 1]) c[`chald${i}`] = { person: ['phichol', 'cainan'][i], turban: HAT, x: 372 + i * 26 - (n === 8 ? 70 : 0), y: 248 + i * 6, scale: 3, dir: n === 12 && i === 0 ? -1 : 1, look: n === 9 ? 'down' : 'ahead', hand: { 9: [6, -8], 10: [7, -16], 11: i ? [8, -20] : [6, -13], 12: i ? [7, -14] : [10, -15] }[n] || null };
    D.drawCast(f, s, A.mem, c, { shadrach: 40, meshach: 20, abednego: 0, king: 436, herald: 330, chald0: 240, chald1: 220 }, { walk: () => ({ pace: 60, max: 2.6 }), fade: 1, wind: 0.4 });
    if (down || n === 12) f.light(170, 214, 80, 0.6, 1);
    const band = s.track('band', n >= 4 ? 1 : 0, 1.4); if (band > 0.02) { const Q = f.at(1, { reveal: band }); for (let i = 0; i < 4; i++) { const x = 22 + i * 21, y = 256; D.person(D.scaled(Q, x, y, 2), x, y, { who: MEN[(i + 2) % 6], figure: 'crowd', dir: 1, hand: i % 2 ? [6, -15] : [5, -10 + (music ? Math.round(Math.sin(t * 6 + i)) : 0)] }); if (i % 2) Q.line(x + 10, y - 33, x + 27, y - 40, 0xf4cc60, 3); else { Q.line(x + 7, y - 14, x + 9, y - 38, 0xa06c40, 2); Q.line(x + 9, y - 38, x + 20, y - 28, 0xa06c40, 2); Q.line(x + 7, y - 14, x + 20, y - 28, 0xa06c40, 2); Q.line(x + 11, y - 34, x + 11, y - 18, 0xfff0d0, 1); Q.line(x + 15, y - 31, x + 15, y - 22, 0xfff0d0, 1); } } }
    // the threat, as the herald tells it: fire in a kiln's mouth, small, at the edge of the plain (3:6, 3:11)
    const threat = s.track('threat', n === 6 || n === 11 ? 1 : 0, 1.4); { const x = 60, y = 172; P.ellipse(x, y - 8, 24, 19, (px, py) => ((py + (px >> 2)) % 5 < 1 ? 0x8c6448 : px < x ? 0xc89870 : 0xa07454)); P.rect(x - 26, y - 1, 52, 6, 0xe0c498); P.ellipse(x, y - 4, 8, 7, 0x40241c); D.fire(P.as('kilnfire'), t, x, y, 5, 5 + threat * 8, 1); f.light(x, y - 6, 26 + 60 * threat, 0.5 + threat * 0.7, 1); for (let i = 0; i < 9; i++) { const u = (t * 0.12 + i / 9) % 1; P.ellipse(x + u * 26 + Math.sin(u * 6 + i) * 3, y - 28 - u * 60, 3 + u * 6, 2 + u * 4, 0x8c8478); } }
  }

  // ================================================================ before the king, at the feet of the image (3:13-18)
  function paintFeet(k) {
    const L = k.layer(540, 270);
    for (let i = 0; i < 26; i++) { const x = i * 23 - 8, h = 7 + h2(i, 4) * 9; L.rect(x, 166 - h, 23, h, i % 2 ? 0xc0a08c : 0xb49484); }
    D.paintLand(L, { top: 0, line: 164, seed: 4610, cols: [0xe4c494, 0xd8b484, 0xc8a274, 0xb48c64, 0x9c7858], marks: [['crack', 4, [0xf0d8ac, 0xb89068, 0x886850]], ['stone', 2, [0xf4e0c0, 0xc0a484, 0x8c7460]]] });
    for (let y = 0; y < 196; y++) { const half = 78 + y * 0.09; for (let d = -half; d < half; d++) { const fold = Math.sin(d * 0.24), u = (d / half + 1) / 2; let c = gold(clamp(u * 0.9 + (fold < -0.55 ? 0.26 : 0), 0, 1), Math.round(270 + d), y); if (fold > 0.86) c = u < 0.6 ? G[0] : G[1]; if (y > 132 && y < 148) c = (Math.round(d) + 200) % 14 < 7 ? (y % 6 < 2 ? G[0] : 0xb84438) : G[3]; if (y > 176) c = Math.abs(Math.abs(d) - 34) < 26 && y > 176 + Math.abs(Math.abs(d) - 34) * 0.3 ? gold(clamp((Math.abs(d) % 34) / 34, 0, 1), Math.round(d) + 300, y) : G[4]; L.put(270 + d, y, c); } } // the hem of the image, and its feet
    for (let i = 0; i < 3; i++) { L.rect(162 - i * 16, 196 + i * 10, 216 + i * 32, 11, i % 2 ? 0xc0926c : 0xdcb48c); L.rect(162 - i * 16, 196 + i * 10, 216 + i * 32, 1, 0xfcecc8); }
    return L;
  }
  function feet(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 60, 60, { r: 14, halo: 140 }); f.layer(A.feet, 1, { x: -30 }); f.light(240, 110, 170, 0.5, 1);
    const P = f.at(1); const c = { king: { person: 'nebuchadnezzar', x: n === 13 ? 330 : 346, y: 254, scale: 4, dir: -1, turban: [0xf4d070, 0xc89038], look: 'ahead', hand: { 13: [9, -20], 14: [-8, -20], 15: [9, -13], 18: [3, -18] }[n] || null } };
    THREE.forEach((w, i) => { c[w] = { x: 128 + i * 42, y: 252 + (i % 2) * 7, scale: 4, dir: 1, look: 'ahead', hand: (n === 16 && i === 0) || (n === 18 && i === 1) ? [7, -14] : n === 17 && i === 1 ? [5, -23] : null }; });
    for (const i of [0, 1]) c[`guard${i}`] = { person: ['cainan', 'philistine'][i], turban: [0xb8a890, 0x7c6c60], x: 40 + i * 38, y: 240 + i * 4, z: 1, scale: 3, dir: 1, hold: 'staff' }; for (const i of [0, 1]) c[`court${i}`] = { person: ['jared', 'phichol'][i], turban: HAT, x: 404 + i * 34, y: 244 + i * 6, z: 2, scale: 3, dir: -1 };
    D.drawCast(f, s, A.mem, c, { king: 346, shadrach: 50, meshach: 80, abednego: 110, guard0: 10, guard1: 30, court0: 404, court1: 438 }, { walk: () => ({ pace: 60, max: 2.4 }), wind: 0.4 });
    const pipe = s.track('pipe', n === 15 ? 1 : 0, 1.2); if (pipe > 0.02) { const Q = f.at(1, { reveal: pipe }); for (const [x, y] of [[424, 178], [456, 184]]) { Q.line(x, y, x + 20, y - 11, 0xf4cc60, 3); Q.ellipse(x + 21, y - 12, 4, 5, 0xfff0a8); } }
    if (n === 17) f.light(170, 170, 110, 0.9, 1);
  }

  // ================================================================ the furnace (3:19-30)
  const KX = 252, MW = 74, MT = 118, MB = 226, inMouth = (x, y) => y < MB && Math.abs(x - KX) < MW && (y > MT + 46 || ((x - KX) / MW) ** 2 + ((y - MT - 46) / 46) ** 2 < 1);
  function paintKiln(k) {
    const land = k.layer(560, 270), L = k.layer(560, 270);
    D.paintLand(land, { top: 0, line: 190, seed: 4620, cols: [0xb49478, 0xa4846c, 0x90725f, 0x7c6054, 0x684f4a], marks: [['stone', 4, [0xd0b494, 0x94785f, 0x5c4640]], ['crack', 3, [0xc4a484, 0x7c6050, 0x543f3c]]] });
    for (let y = 26; y < 232; y++) { const half = y < 40 ? 40 + (y - 26) : 214 * Math.sqrt(Math.max(0, 1 - ((232 - y) / 214) ** 2.3)); for (let d = -half; d < half; d++) { const x = Math.round(KX + d); if (inMouth(x, y)) continue; const row = Math.floor(y / 7), off = (row % 2) * 8, j = y % 7 < 1 || (x + 400 + off) % 16 < 1, ring = !inMouth(x, y) && (inMouth(x + (x < KX ? 11 : -11), y) || inMouth(x, y + 11)); const u = (d / half + 1) / 2, near = clamp(1 - (Math.hypot(d, y - 176) - 80) / 110, 0, 1); L.put(x + 40, y, ring ? (Math.floor((Math.atan2(y - MT - 46, d) * 9) + (y > MT + 46 ? y / 7 : 0)) % 2 ? 0x7c4434 : 0x5c342c) : mixc(j ? 0x70503f : mixc(0xd0a078, 0x8c6048, clamp(u * 0.7 + h2(row, Math.floor((x + 400 + off) / 16)) * 0.35, 0, 1)), 0x33201e, near * 0.35)); } } // brick, sooted round the mouth
    L.rect(KX + 40 - MW - 20, MB, MW * 2 + 40, 10, 0x7c5848); L.rect(KX + 40 - MW - 20, MB, MW * 2 + 40, 2, 0xc89470);
    return { land, L };
  }
  function kiln(f, s, A, t, v, n) {
    const heat = s.track('heat', n === 19 ? (v < 1.4 ? 0.35 : 0.8) : n <= 20 ? 0.85 : n <= 25 ? 1 : n <= 27 ? 0.6 : 0.16, 2.2), P = f.at(1); f.camera(0); if (n >= 28) D.shine(f, 420, 50, { r: 13, halo: 110 }); else D.overcast(f);
    f.layer(A.kiln.land, 1, { x: -40 });
    // the fire, seen through the mouth
    for (let y = MT; y < MB; y++) { const up = (MB - y) / (MB - MT); for (let x = KX - MW; x <= KX + MW; x += 2) { if (!inMouth(x, y) && !inMouth(x + 1, y)) continue; const q = vnoise(x / 11 + Math.sin(y / 17 + t * 2) * 0.5, (y + t * 74) / 17, 4621) * 0.9 + vnoise(x / 5, (y + t * 110) / 8, 4622) * 0.35 + heat * 0.78 - up * (1.15 - heat * 0.35) - 0.35 + (n >= 23 && n <= 25 ? -0.1 : 0), c = q > 0.72 ? 0xfff8d0 : q > 0.5 ? 0xffe070 : q > 0.28 ? 0xffac38 : q > 0.08 ? 0xf06c24 : q > -0.12 ? 0xa83420 : 0x3c1818; if (q > 0.08) { P.glow(x, y, c, 1); P.glow(x + 1, y, c, 1); } else { P.put(x, y, c); P.put(x + 1, y, c); } } }
    // inside: three bound, fallen; then four, loose and walking (3:23-25)
    const within = n >= 23 && n <= 25 || (n === 22 && v > 2.2) || (n === 26 && v < 1.4); if (within) { const four = s.track('four', n >= 25 ? 1 : 0, 1.6), loose = n >= 25 || (n === 24 && v > 2); for (let i = 0; i < 3; i++) { const x = Math.round(KX - 36 + i * 30 + s.track(`stroll${i}`, loose ? Math.sin(v * 0.6) * (i % 2 ? -9 : 9) : 0, 0.6)), y = MB - 1 - (i % 2) * 5, dir = (Math.cos(v * 0.6) > 0) === (i % 2 === 0) ? 1 : -1, Q = P.as(THREE[i]), dark = [0x7c2c1c, 0x5c2018, 0x401814]; D.person(D.scaled(P, x, y, 2), x, y, { who: THREE[i], dir: loose ? dir : 1, cloth: dark, pose: loose ? 'walk' : 'kneel', frame: t * 2.4 + i, look: loose ? 'ahead' : 'down', hand: loose && i === 1 ? [5, -21] : null }); }
      if (four > 0.02) { const x = Math.round(KX + 50 + Math.sin(t * 0.5) * 5), y = MB - 2, V = f.at(1, { reveal: four, shadow: false }); D.person(D.scaled(V, x, y, 3), x, y, { who: 'angel', figure: 'vision', cloth: [0xffffff, 0xfff8e0, 0xf0d8a8], dir: -1, hand: [8, -16] }); for (let yy = y - 84; yy < y; yy++) for (let xx = x - 24; xx < x + 24; xx++) { const d = Math.hypot((xx - x) / 24, (yy - y + 42) / 44); if (d < 1 && d > 0.55 && inMouth(xx, yy) && (1 - d) * four > bayer(xx, yy) * 0.7) V.glow(xx, yy, 0xffffff, 1); } f.light(x, 180, 90, 0.8 * four, 1); } }
    f.layer(A.kiln.L, 1, { x: -40 });
    const fl = 0.92 + Math.sin(t * 9) * 0.04 + Math.sin(t * 5.3) * 0.04; f.light(KX, 196, 120 + heat * 170, (0.4 + heat * 0.9) * fl, 1); f.light(KX, 246, 90 + heat * 120, (0.3 + heat * 0.6) * fl, 1);
    if (heat > 0.5) { D.fire(P.as('fire'), t, KX, 28, 22, 22 * heat, 1); f.light(KX, 20, 110, 0.7 * heat, 1); }
    const c = {}, bound = n >= 20 && n <= 22, out = n >= 27 || (n === 26 && v > 1.4);
    c.king = { person: 'nebuchadnezzar', x: n === 19 ? 392 : n <= 23 ? 420 : n === 24 ? 392 : n <= 26 ? 366 : n === 30 ? 350 : 372, y: 252, scale: 4, dir: -1, turban: [0xf4d070, 0xc89038], pose: n >= 20 && n <= 23 ? 'sit' : 'stand', look: 'ahead', smile: n >= 28, hand: { 19: [9, -19], 20: [9, -14], 24: [3, -19], 25: [11, -17], 26: [8, -19], 28: [6, -23], 29: [9, -15], 30: [9, -12] }[n] || null };
    if (n >= 20 && n <= 23) { P.rect(396, 220, 52, 6, 0xd0a048); P.rect(440, 176, 8, 50, 0xb07c34); P.rect(400, 226, 5, 28, 0xb07c34); P.rect(440, 226, 5, 28, 0x8c5c28); }
    const near = n === 22 ? clamp(v / 1.6, 0, 1) : 0;
    if (n === 19 || bound) THREE.forEach((w, i) => { if (n === 22 && v > 1.8) return; c[w] = { x: n === 22 ? KX - 34 + i * 26 : n === 21 ? 128 + i * 32 : 74 + i * 34, y: n === 22 ? 242 - (i % 2) * 3 : 250 + (i % 2) * 5, scale: n === 22 ? 2 : 3, dir: 1, look: 'ahead', fade: 0.5 }; });
    if (out) THREE.forEach((w, i) => { c[w] = { x: n === 30 ? 196 + i * 40 : 190 + i * 40, y: 254 + (i % 2) * 6, scale: 4, dir: 1, look: 'ahead', smile: true, hand: n === 28 && i === 1 ? [5, -21] : null, fade: 0.8 }; });
    if (n >= 19 && n <= 22) for (const i of [0, 1]) c[`strong${i}`] = { person: ['cainan', 'philistine'][i], turban: [0xb8a890, 0x7c6c60], x: n === 22 ? 158 + i * 172 : n === 21 ? 96 + i * 132 : 42 + i * 136, y: 256, scale: 3, dir: i ? -1 : 1, pose: n === 22 && v > 2.4 ? 'lie' : n === 19 ? 'work' : 'stand', hand: n === 20 || n === 21 ? [8, -13] : null };
    D.drawCast(f, s, A.mem, c, { king: 420, shadrach: 74, meshach: 108, abednego: 142, strong0: 42, strong1: 178 }, { walk: () => ({ pace: 70, max: 1.8 }), fade: 0.8, wind: 0.5 });
    if (n === 20 || n === 21) THREE.forEach((w, i) => { const x = (n === 21 ? 128 : 74) + i * (n === 21 ? 32 : 34), y = 250 + (i % 2) * 5; if (v > 1.4) for (const d of [30, 36, 42]) P.as('cords').rect(x - 10, y - d, 20, 2, 0xf0dcb0); });
    D.drawCrowd(f, s, A.mem, 'officers', 8, (i) => (n >= 24 ? { who: MEN[i % 6], turban: HAT, x: n >= 27 ? (i < 4 ? 28 + i * 34 : 408 + (i - 4) * 19) : 404 + (i % 4) * 19 + (i > 3 ? 8 : 0), y: 236 + (i % 2) * 9 + (i > 3 && n < 27 ? 10 : 0), scale: n >= 27 ? 3 : 2, dir: n >= 27 && i < 4 ? 1 : -1, look: n === 29 ? 'down' : 'ahead', hand: n === 27 && i % 2 ? [8, -14] : n === 25 && i % 3 === 0 ? [4, -19] : null } : null), { dur: 2.2 });
    A.heat = heat;
  }

  const wear = (who, cloth) => ({ ...D.PEOPLE[who], cloth });
  D.PEOPLE.shadrach = wear('lot', [0x7cb4d0, 0x4c88b0, 0x345c80]); D.PEOPLE.meshach = wear('japheth', [0xf0e4c4, 0xccb48c, 0x90785c]); D.PEOPLE.abednego = wear('son2', [0x90c090, 0x5c9468, 0x3c684c]); D.PEOPLE.nebuchadnezzar = wear('saul', [0x9c5cac, 0x6c3c84, 0x48285c]);
  D.scene({
    id: 'furnace',
    textArea: 'top',
    verses: {
      '3:1': 'On the plain of Dura Nebuchadnezzar looks up at the image of gold he has made, sixty cubits high.',
      '3:2': 'He sends for all the rulers of his provinces, and they come in from every side.',
      '3:3': 'They stand before the image, row behind row.',
      '3:4': 'A herald lifts his hand and shouts: peoples, nations and languages, hear the command.',
      '3:5': 'When you hear the horn, the flute and the harp, fall down and worship the image of gold.',
      '3:6': 'He points to a furnace smoking at the edge of the plain: whoever does not will be thrown into it.',
      '3:7': 'The music plays, and the whole plain goes down on its face. Three men are left standing.',
      '3:8': 'Some of the Chaldeans see them, and come up to the king.',
      '3:9': 'They bow to him: O king, live for ever.',
      '3:10': 'You made a law, they say, that everyone who hears the music must fall down and worship.',
      '3:11': 'And whoever does not is to be thrown into the furnace.',
      '3:12': 'They point at Shadrach, Meshach and Abed-nego: these men take no notice of you, O king.',
      '3:13': 'At the great gold feet of the image the king rages, and the three are brought to him.',
      '3:14': 'He points up at it: is it true that you do not worship what I have set up?',
      '3:15': 'One more chance, when the music sounds; and if not, what god can save you from my hands?',
      '3:16': 'They stand quietly before him: we have no need to answer you in this.',
      '3:17': 'Our God whom we serve is able to save us from the furnace.',
      '3:18': 'But if not, O king, we still will not serve your gods.',
      '3:19': 'His face changes. Heat the furnace seven times hotter, he orders, and the flames climb.',
      '3:20': 'The strongest men of his army tie the three with cords.',
      '3:21': 'Bound in their coats and their hats, they are led to the mouth of the fire.',
      '3:22': 'They are thrown in, and the heat strikes down the men who threw them.',
      '3:23': 'Shadrach, Meshach and Abed-nego fall down bound in the middle of the fire.',
      '3:24': 'The king starts up from his seat: did we not throw in three men, bound?',
      '3:25': 'I see four, loose, walking in the fire and not hurt; and the fourth is like the Son of God.',
      '3:26': 'He comes as near as he can: servants of the most high God, come out! And they walk out of the fire.',
      '3:27': 'Everyone crowds round to look: not a hair is singed, and there is no smell of fire on them.',
      '3:28': 'The king lifts his hand: blessed be their God, who sent his angel and saved those who trusted him.',
      '3:29': 'Nobody in any nation may speak against him, for no other god can save like this.',
      '3:30': 'And he raises the three to honour in the province of Babylon.',
    },
    setup(k) { return { mem: {}, plain: paintPlain(k), feet: paintFeet(k), kiln: paintKiln(k) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { plain: 158, feet: 166, kiln: 190 }[where], 2);
      f.haze = 0.09; f.wash = 0.4; A.heat = 0;
      ({ plain, feet, kiln })[where](f, s, A, t, v, n);
      A.where = where;
    },
    post(f, s, A) {
      const t = s.now;
      if (A.where === 'plain') D.haze(f, t, 150, 184, 0xf8e8c0, 0.4, 0.8);
      if (A.heat > 0.3) D.particles(t, 0.05, 2.6, (i, age, u) => { const a = (1 - u) * A.heat, top = i % 3 === 0; f.add((top ? KX : KX + (h2(i, 81) - 0.5) * 130) + Math.sin(age * 3 + i) * 7 + age * (h2(i, 82) - 0.5) * 40, (top ? 26 : 210) - age * (26 + h2(i, 83) * 34), a, a * 0.55, a * 0.15); });
    },
  });
})(globalThis.Diorama);
