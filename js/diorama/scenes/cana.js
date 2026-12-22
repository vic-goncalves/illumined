// John 2. At a wedding in Cana the wine runs out. Mary tells the servants to do whatever Jesus says; he has six
// stone jars filled with water, and what they draw out is the best wine of the night. Then at Passover, in the
// temple court, he finds cattle dealers and money changers, and drives them out with a whip of cords.
// Its own: six stone jars close in front of us, as tall as people, with the feast small and lamplit behind them, and
// the one red thing in a blue night welling up in their mouths. Then the opposite: noon, white marble, a colonnade
// running straight away to the sanctuary, and everything in it tipped over and rolling toward the reader.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  const placeOf = (n) => (n <= 11 ? 'cana' : n === 12 ? 'lake' : n === 13 ? 'city' : n === 22 ? 'tomb' : 'temple');
  const SKIES = {
    dusk: { cols: [0x1c2858, 0x3c4078, 0x74588c, 0xb87488, 0xe8a07c], amb: [0.62, 0.56, 0.72] },
    night: { cols: [0x0a1034, 0x101a44, 0x1a2856, 0x283a68, 0x3c4c78], amb: [0.44, 0.44, 0.66] },
    lake: { cols: [0x6ca4c8, 0x94c0d0, 0xc0d8d4, 0xe8e4cc, 0xf8ecd0], amb: [0.98, 0.96, 0.92] },
    noon: { cols: [0x4888c0, 0x74accc, 0xa8ccd4, 0xd8e0d0, 0xf0ecd4], amb: [1.02, 1.0, 0.96] },
    eve: { cols: [0x5c6ca0, 0x9890ac, 0xd4a8a0, 0xf4c490, 0xfcdca4], amb: [0.88, 0.78, 0.74] },
    dawn: { cols: [0x40508c, 0x7c7ca8, 0xc49cac, 0xf4bc9c, 0xffe0ac], amb: [0.8, 0.74, 0.78] },
  };
  const skyOf = (n) => (n <= 5 ? 'dusk' : n <= 11 ? 'night' : n === 12 ? 'lake' : n === 22 ? 'dawn' : n >= 23 ? 'eve' : 'noon');
  const HAT = [0xe8e0d0, 0xa89c90];
  const block = (x, y, w, h, a, b, j) => { const r = Math.floor(y / h), o = (r % 2) * (w >> 1); return y % h < 1 || (x + o) % w < 1 ? j : mixc(a, b, h2(r, Math.floor((x + o) / w)) * 0.7 + (bayer(x, y) - 0.5) * 0.1); };

  // ================================================================ the wedding (2:1-11)
  function paintCana(k) {
    const L = k.layer(700, 270);
    for (let y = 62; y < 180; y++) for (let x = 0; x < 700; x++) { const top = x < 300 ? 78 : x < 520 ? 62 : 92; if (y < top) continue; if (x > 380 && x < 430 && y > 104) { L.put(x, y, mixc(0xffdc94, 0xe0a05c, (y - 104) / 76)); continue; } L.put(x, y, y < top + 2 ? 0xf8e4cc : block(x, y, 26, 11, 0xd0b4a0, 0xac9088, 0x8c7470)); }
    for (const x of [90, 210, 580]) { L.rect(x, 108, 20, 26, 0x5c4450); L.rect(x + 3, 111, 14, 20, 0xf0b868); L.rect(x + 9, 111, 2, 20, 0x5c4450); }
    for (let y = 178; y < 270; y++) for (let x = 0; x < 700; x++) { const p = (y - 176) / 94, r = Math.floor(Math.sqrt(p) * 7), u = (x - 350) / (0.5 + p) + 3000 + r * 17, j = u % 46 < 2 || Math.abs(Math.sqrt(p) * 7 - r) < 0.09; L.put(x, y, j ? 0x74605c : mixc(0xc4a890, 0x9c8478, h2(Math.floor(u / 46), r))); }
    for (let i = 0; i < 420; i++) { const x = h2(i, 1) * 330, y = 74 + Math.sin(x / 40) * 6 + h2(i, 2) ** 2 * 34; L.ellipse(x, y, 5, 3, [0x7ca060, 0x587c50, 0x3c5c44][i % 3]); } for (let i = 0; i < 14; i++) L.ellipse(20 + i * 22, 98 + h2(i, 3) * 12, 4, 4, 0xd86c54);
    return L;
  }
  const rope = (x, i) => 62 + i * 15 + Math.sin(((x % 116) / 116) * Math.PI) * 15;
  const jarW = (i) => 27 + (i % 3) * 2, jarTop = (i) => 268 - (i % 2) * 3 - 74 - (i % 2) * 7;
  function paintJar(P, x, i) {
    const w = jarW(i), h = 74 + (i % 2) * 7, y = jarTop(i) + h; for (let yy = 0; yy < h; yy++) { const p = yy / h, r = w * (p < 0.1 ? 0.94 : p < 0.16 ? 0.84 : 0.82 + Math.sin((p - 0.1) * 2.9) * 0.2 - (p > 0.88 ? (p - 0.88) * 1.4 : 0)); for (let d = -Math.round(r); d <= r; d++) { const u = (d / r + 1) / 2, m = u + (bayer(x + d, yy) - 0.5) * 0.12 + (vnoise((x + d) / 5, yy / 4, 5301) - 0.5) * 0.16; P.put(x + d, y - h + yy, (yy > 20 && yy < 23) || (yy > 27 && yy < 29) || yy === h - 12 ? 0x9c8c88 : m < 0.22 ? 0xd8ccbc : m < 0.4 ? 0xf0e6d4 : m < 0.66 ? 0xccbcac : m < 0.84 ? 0xa4948c : 0x7c6c70); } }
    P.ellipse(x, y - h, w * 0.96, 8, 0xe4d8c4); P.ellipse(x, y - h + 1, w * 0.8, 6, 0x4c4048);
  }
  function drawFill(P, x, i, fill, wine, t) {
    const w = jarW(i), top = jarTop(i); if (fill > 0.05) P.ellipse(x, top + 1 + (1 - fill) * 4, w * 0.76 * (0.5 + fill * 0.5), 5 * fill, (px, py) => { const q = Math.sin(px * 0.35 + t * 1.6 + py) > 0.55; return wine > bayer(px, py) ? (q ? 0xf06c74 : 0xb02848) : q ? 0xd8f0f4 : 0x5c9cb8; });
    return top;
  }
  const c0 = (n) => (n <= 5 ? 300 : n === 9 || n === 10 ? 230 : 262);
  const JX = [352, 406, 460, 514, 568, 622];
  function cana(f, s, A, t, v, n) {
    f.camera(s.track('ccam', n <= 2 ? 0 : n <= 5 ? 40 : n <= 8 ? 190 : n === 9 ? 130 : n === 10 ? 60 : 110, 3)); D.overcast(f); D.drawStars(f, t, A.stars, n <= 5 ? 0.4 : 1); f.layer(A.cana, 1, { x: -20 }); const P = f.at(1), B = f.at(1);
    for (let i = 0; i < 2; i++) for (let x = 0; x < 660; x++) { const y = Math.round(rope(x + i * 50, i)); P.put(x, y, 0x5c4c54); if ((x + i * 50) % 29 === 14) { P.rect(x - 2, y + 1, 5, 4, 0xc88050); P.glow(x, y, 0xfff0b0, 1); P.glow(x, y - 1, 0xffd070, 1); P.glow(x + 1, y, 0xffd070, 1); P.glow(x - 1, y, 0xffd070, 1); } } for (let i = 0; i < 4; i++) f.light(80 + i * 170, 90, 110, 0.6, 1); if (n >= 6 && n <= 8) f.light(500, 200, 190, 0.7, 1); f.light(c0(n), 196, 130, n > 5 ? 0.95 : 0.6, 1);
    // the couple under their canopy, and the table
    P.poly([[96, 122], [214, 122], [226, 138], [84, 138]], (x, y) => (x % 16 < 8 ? 0xc85c64 : 0xf0dcc0)); P.rect(90, 136, 3, 72, 0x8c6448); P.rect(218, 136, 3, 72, 0x8c6448); f.light(154, 180, 100, 0.75, 1);
    const c = {}, dn = n >= 8, G = ['nahor', 'milcah', 'cainan', 'zilpah', 'lot', 'joanna', 'jared']; c.groom = { figure: n === 10 ? undefined : 'crowd', person: 'groom', x: 170, y: 214, scale: 3, dir: n === 9 || n === 10 ? 1 : -1, pose: 'sit', smile: true, look: 'ahead', hand: n === 10 ? [5, -15] : [6, -10] }; c.bride = { figure: 'crowd', person: 'bride', x: 132, y: 214, scale: 3, dir: 1, pose: 'sit', smile: true, look: 'ahead', hand: [6, -9] };
    for (let i = 0; i < 7; i++) c[`g${i}`] = { figure: 'crowd', person: G[i], x: [40, 74, 262, 296, 20, 330, 368][i], y: [222, 206, 206, 216, 240, 202, 210][i], scale: i === 4 ? 3 : 2, dir: i < 2 || i === 4 ? 1 : -1, pose: i === 6 || i === 1 ? 'stand' : 'sit', smile: n !== 3, look: 'ahead', hand: (i + n) % 3 === 0 ? [6, -18] : [6, -10] };
    c.jesus = { x: n === 1 ? 300 : n <= 5 ? 316 : n <= 8 ? 282 : 300, y: 252, scale: 4, dir: n <= 5 ? -1 : n >= 9 && n < 11 ? -1 : 1, look: 'ahead', smile: n >= 9, hand: { 2: [6, -20], 4: [4, -14], 7: [10, -13], 8: [8, -20], 11: [5, -15] }[n] || null }; if (n === 1) delete c.jesus;
    c.mary = { person: 'marymother', x: n <= 2 ? 226 : n <= 4 ? 264 : n === 5 ? 352 : 236, y: 250, scale: 4, dir: 1, look: 'ahead', smile: n < 3 || n >= 9, hand: { 1: [6, -14], 3: [8, -15], 5: [9, -13] }[n] || null }; if (n === 2 || n === 1 || n === 11) for (let i = 0; i < 3; i++) if (n !== 1) c[`d${i}`] = { person: ['peter', 'disciple', 'jabal'][i], x: n === 2 ? 358 + i * 34 : 190 - i * 36 + 20, y: 244 + (i % 2) * 6, scale: 3, dir: n === 2 ? -1 : 1, look: 'ahead', smile: true, hand: n === 11 && i !== 1 ? [6, -17] : null };
    if (n >= 5 && n <= 8) for (let i = 0; i < 3; i++) c[`s${i}`] = { person: ['son', 'lot', 'son2'][i], x: n === 5 ? 412 + i * 36 : JX[i * 2] + (n === 7 ? 32 : 28), y: n === 5 ? 246 : 226, z: 2, scale: 3, dir: -1, look: n >= 7 ? 'down' : 'ahead', hold: n >= 7 ? 'jar' : null };
    if (n >= 8 && n <= 10) c.ruler = { person: 'isaacman', turban: HAT, x: n === 10 ? 226 : 212, y: 250, z: 8000, scale: 4, dir: n === 8 ? 1 : -1, look: 'ahead', smile: n >= 9, hand: n === 9 ? [4, -18] : n === 10 ? [8, -20] : null }; if (n === 9 || n === 10) { delete c.mary; c.jesus.x = 330; }
    D.drawCast(f, s, A.mem, c, { groom: 170, bride: 132, g0: 40, g1: 74, g2: 262, g3: 296, g4: 20, g5: 330, g6: 368, jesus: 400, mary: 226, d0: 440, d1: 470, d2: 500, s0: 470, s1: 510, s2: 550, ruler: 60 }, { walk: () => ({ pace: 70, max: 2.2 }), fade: 0.8, wind: 0.2 });
    P.rect(104, 206, 104, 5, 0xc89468); P.rect(104, 206, 104, 2, 0xf4d0a0); for (let i = 0; i < 6; i++) P.ellipse(114 + i * 17, 203, 5, 3, [0xe0a860, 0xc85c54, 0x8c4c78][i % 3]); if (n === 9 || n === 10) { const cx = n === 9 ? 194 : 192, cy = n === 9 ? 178 : 168; P.rect(cx - 5, cy - 4, 9, 8, 0xe8c070); P.glow(cx - 1, cy - 5, 0xe84860, 1); P.glow(cx - 2, cy - 5, 0xe84860, 1); }
    const fill = s.track('fill', n >= 7 ? 1 : 0, 3), wine = s.track('wine', n >= 8 ? 1.05 : 0, 2.2), J = n >= 6 && n <= 8 ? B.as('jars') : B; f.layer(A.jars, 1, { x: 0 }); JX.forEach((x, i) => { const top = drawFill(J, x, i, clamp(fill * 1.6 - i * 0.1, 0, 1), wine, t); if (n === 7 && i % 2 === 0 && v < 4.5) for (let j = 0; j < 16; j++) { const u = (t * 1.5 + h2(j, i)) % 1; J.rect(x + 7 + h2(j, 4) * 4, Math.round(top - 34 + u * 34), 2, 4, j % 3 ? 0x9cd0e0 : 0xf0fcfc); } if (wine > 0.3) f.light(x, top - 6, 44, 0.45 * wine, 1); });
  }

  // ================================================================ Capernaum; the city; the garden (2:12, 13, 22)
  function paintLake(k) {
    const L = k.layer(560, 270); D.paintRange(L, { ridge: (x) => 104 + Math.sin(x / 80) * 8 + vnoise(x / 34, 0, 5310) * 10, cols: [0xc0b8c8, 0xa09cb8, 0x8480a4, 0x706c94], foot: 0xd4ccd0, grain: 28, light: -1, seed: 5311 });
    for (let y = 130; y < 220; y++) for (let x = 0; x < 560; x++) { const p = (y - 130) / 90; L.put(x, y, mixc(0xb0d8dc, 0x3c88a4, clamp(0.1 + p * 0.7 + (vnoise(x / (7 + p * 20), y / (1 + p * 2), 5312) - 0.5) * 0.9, 0, 1))); }
    D.paintLand(L, { top: 0, line: (x) => 206 + Math.sin(x / 60) * 6 + vnoise(x / 10, 0, 5313) * 4, seed: 5314, cols: [0x9c948c, 0x84807c, 0x6c6a6c, 0x58585e, 0x484a52], marks: [['stone', 12, [0xc0b8b0, 0x7c787c, 0x44464e]]] }); for (let i = 0; i < 9; i++) { const x = 392 + (i % 5) * 32, y = 200 - Math.floor(i / 5) * 24, h = 26; L.rect(x, y - h, 32, h + 12, i % 2 ? 0x6c6870 : 0x7c7880); L.rect(x, y - h, 32, 2, 0xb8b0ac); L.rect(x + 12, y - h + 9, 7, 9, 0x34343c); } return L;
  }
  function lake(f, s, A, t, v) {
    f.camera(0); D.shine(f, 130, 60, { r: 12, halo: 120 }); f.layer(A.lake, 1, { x: -40 }); const P = f.at(1), b = Math.round(Math.sin(t) * 2); for (const [x, y] of [[70, 186], [280, 162]]) { P.poly([[x - 32, y - 6 + b], [x + 34, y - 9 + b], [x + 23, y + 5 + b], [x - 22, y + 5 + b]], (px, py) => (py < y - 3 + b ? 0xc89468 : 0x7c5444)); P.line(x, y + b, x, y - 44 + b, 0x6c4c3c, 2); P.poly([[x + 2, y - 43 + b], [x + 25, y - 13 + b], [x + 2, y - 11 + b]], 0xf4e6cc); }
    const W = ['jesus', 'marymother', 'peter', 'disciple', 'nahor', 'jabal'], c = {}, st = {}; W.forEach((w, i) => { c[w] = { x: 312 - i * 44, y: 250 + (i % 2) * 7, scale: i < 2 ? 4 : 3, dir: 1, look: 'ahead', hold: i === 4 ? 'sack' : null }; st[w] = 210 - i * 44; }); D.drawCast(f, s, A.mem, c, st, { walk: () => ({ pace: 40, max: 3 }), wind: 0.4 });
  }
  function paintCity(k) {
    const L = k.layer(560, 270); D.paintRange(L, { ridge: (x) => 124 + Math.sin(x / 90) * 6 + vnoise(x / 30, 0, 5320) * 8, cols: [0xb0b4b8, 0x949ca8, 0x7c8498, 0x687088], foot: 0xc8c8c0, grain: 28, light: -1, seed: 5321 });
    for (let r = 0; r < 5; r++) for (let i = 0; i < 26; i++) { const x = 20 + i * 21 + (r % 2) * 10, y = 160 + r * 9 - Math.sin((i / 26) * Math.PI) * 16, h = 13 + h2(i, r + 5) * 9; L.rect(x, y - h, 21, h + 12, h2(r, i) > 0.5 ? 0xe8d8bc : 0xd0bca0); L.rect(x, y - h, 21, 1, 0xfcf4e0); L.rect(x + 16, y - h + 1, 5, h, 0xb09c8c); if (h2(i, r) > 0.5) L.rect(x + 6, y - h + 5, 3, 5, 0x746468); }
    L.rect(210, 128, 190, 40, 0xe4d4b8); L.rect(210, 128, 190, 2, 0xfffaec); for (let i = 0; i < 19; i++) L.rect(214 + i * 10, 134, 4, 26, 0xc0ac94); L.rect(276, 78, 60, 52, 0xfcf6e8); L.rect(320, 78, 16, 52, 0xd8ccc0); L.rect(274, 74, 64, 6, 0xf0c050); L.rect(298, 98, 14, 32, 0xc89038); // the temple
    for (let x = 0; x < 560; x++) { const y0 = 196 + Math.sin(x / 50) * 2; for (let y = y0; y < y0 + 14; y++) L.put(x, y, y < y0 + 1 ? 0xfcf0d8 : block(x, y | 0, 18, 7, 0xdcc8a8, 0xbca48c, 0x9c8878)); if (x % 12 < 7) L.rect(x, y0 - 4, 1, 5, 0xe0ccac); }
    D.paintLand(L, { top: 0, line: (x) => 214 + Math.sin(x / 70) * 5, seed: 5322, cols: [0xa8a878, 0x909468, 0x787c5c, 0x646850, 0x545848], marks: [['grass', 10, [0xc0c088, 0x848c5c, 0x545c44]], ['stone', 5, [0xf0e8d0, 0xb0a894, 0x706c64]]] }); return L;
  }
  function city(f, s, A, t, v) {
    f.camera(0); D.shine(f, 90, 50, { r: 12, halo: 120 }); f.layer(A.city, 1, { x: -40 }); D.place(f, A.olive, 40, 236); D.place(f, A.olive, 446, 228); D.drawCrowd(f, s, A.mem, 'pilgrims', 16, (i) => ({ who: D.FOLK[(i * 3) % 16], x: 232 + (i % 8) * 25, y: 220 + Math.floor(i / 8) * 8, scale: 1, dir: 1, pose: 'walk' }), { dur: 2 });
    const W = ['jesus', 'peter', 'disciple', 'jabal'], c = {}, st = {}; W.forEach((w, i) => { c[w] = { x: 214 - i * 40, y: 254 + (i % 2) * 5, scale: i ? 3 : 4, dir: 1, look: 'ahead', hold: i === 3 ? 'staff' : null }; st[w] = 120 - i * 34; }); D.drawCast(f, s, A.mem, c, st, { walk: () => ({ pace: 40, max: 3 }), wind: 0.4 });
  }
  function paintTomb(k) {
    const L = k.layer(560, 270); D.paintRange(L, { ridge: (x) => (x < 180 ? 150 : 150 - (x - 180) * 0.52) + vnoise(x / 16, 0, 5330) * 16, cols: [0xf4d8b4, 0xd4b094, 0xa48480, 0x7c6874], foot: 0xb89888, grain: 22, strata: 14, light: -1, seed: 5331 });
    D.paintLand(L, { top: 0, line: (x) => 206 + Math.sin(x / 50) * 3, seed: 5332, cols: [0xa8a878, 0x90946c, 0x787c60, 0x646854, 0x54584c], marks: [['grass', 14, [0xc4c88c, 0x84905c, 0x545c44]]] }); L.poly([[318, 214], [320, 150], [334, 136], [362, 136], [376, 150], [378, 214]], (x, y) => mixc(0x3c3440, 0x685458, clamp((y - 136) / 90, 0, 1))); L.ellipse(424, 178, 40, 40, (x, y) => (Math.hypot(x - 424, y - 178) > 36 ? 0x8c7874 : x < 418 ? 0xe4ccb4 : 0xb49c8c)); return L;
  }
  function tomb(f, s, A, t, v) {
    f.camera(0); D.shine(f, 84, 122, { r: 15, halo: 170 }); f.layer(A.tomb, 1, { x: -40 }); f.light(308, 190, 90, 0.9, 1); D.place(f, A.olive, 40, 222); const W = ['peter', 'disciple', 'jabal', 'lot'], c = {}, st = {}; W.forEach((w, i) => { c[w] = { x: 206 - i * 42, y: 250 + (i % 2) * 6, scale: 4 - (i > 1 ? 1 : 0), dir: i === 1 ? -1 : 1, look: 'ahead', smile: true, hand: [[9, -14], [6, -20], null, [5, -17]][i] }; st[w] = 206 - i * 42; }); D.drawCast(f, s, A.mem, c, st, { wind: 0.4 });
  }

  // ================================================================ the temple court (2:14-21, 23-25)
  const VX = 240, VY = 122;
  function paintTemple(k) {
    const L = k.layer(480, 270);
    for (let y = VY; y < 270; y++) for (let x = 0; x < 480; x++) { const z = 60 / (y - VY + 3), u = Math.floor((x - VX) * z / 26 + 200), r = Math.floor(z * 9), a = ((x - VX) * z / 26 + 200) % 1; L.put(x, y, z < 4 && (a < 0.03 || (z * 9) % 1 < 0.05) ? 0xb8a898 : mixc(0xfcf4e4, (u + r) % 2 ? 0xdccab4 : 0xc8b8b0, clamp(0.7 - z * 0.1, 0.1, 1))); }
    L.rect(212, 78, 56, 50, 0xfcf8ec); L.rect(254, 78, 14, 50, 0xd8d0c8); L.rect(209, 73, 62, 6, 0xf4c858); L.rect(231, 94, 17, 34, 0xc88c38); L.rect(233, 96, 13, 32, 0xf0c050); for (let i = 0; i < 5; i++) L.rect(204 - i * 4, 126 + i * 2, 72 + i * 8, 2, i % 2 ? 0xd8ccb8 : 0xfcf4e4); L.rect(150, 112, 62, 16, 0xe8dcc8); L.rect(268, 112, 62, 16, 0xe8dcc8);
    for (let q = 6; q >= 0; q--) for (const sd of [-1, 1]) { const z = 0.42 + q * 0.42, x = VX + sd * (118 / z), w = 13 / z, base = VY + 52 / z, top = VY - 86 / z; if (x + w < 0 || x - w > 480) continue; for (let y = Math.max(0, Math.floor(top)); y < Math.min(270, base); y++) { const cap = y < top + 9 / z, ft = y > base - 6 / z, ww = w * (cap ? 1.35 - (y - top) * z / 26 : ft ? 1.22 : 1); for (let d = -Math.round(ww); d <= ww; d++) { const e = (d / ww + 1) / 2, m = (sd < 0 ? 1 - e : e) * 0.9 + (bayer(Math.round(x + d), y) - 0.5) * 0.14, fog = clamp(q * 0.09, 0, 0.6); L.put(Math.round(x + d), y, mixc(cap && (y - Math.floor(top)) % 4 === 0 ? 0xe8b850 : m < 0.25 ? 0xfffaf0 : m < 0.5 ? 0xf0e4d4 : m < 0.75 ? 0xd0c0b8 : 0xa8989c, 0xe8e4d4, fog)); } } }
    for (let y = 0; y < VY; y++) for (let x = 0; x < 480; x++) { const a = Math.abs(x - VX), lim = (VY - y) * (118 / 92); if (a > lim && y < VY - a * 0.32 && y < 62) { const z = 86 / (VY - y); L.put(x, y, (z * 6) % 1 < 0.14 || ((a * z) / 22) % 1 < 0.12 ? 0xc89850 : 0x8c5c48); } } // the cedar roof over each row
    return L;
  }
  const tableOf = (P, x, y, tip, coins) => { if (tip < 0.5) { P.rect(x - 26, y - 24, 52, 5, 0xc08c5c); P.rect(x - 26, y - 24, 52, 2, 0xecc088); P.rect(x - 22, y - 19, 4, 19, 0x7c5440); P.rect(x + 18, y - 19, 4, 19, 0x7c5440); for (let i = 0; i < coins; i++) P.rect(x - 20 + i * 8, y - 28 - (i % 3) * 2, 6, 4 + (i % 3) * 2, i % 2 ? 0xf0c858 : 0xd8dce0); } else { P.poly([[x - 26, y], [x - 20, y - 34], [x - 14, y - 35], [x - 19, y]], 0xd09c68); P.line(x - 16, y - 28, x + 8, y - 32, 0x7c5440, 4); P.line(x - 19, y - 4, x + 6, y - 8, 0x7c5440, 4); } };
  function temple(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f); f.layer(A.temple, 1, { x: 0 }); const P = f.at(1), wreck = n > 15 || (n === 15 && v > 1.4), clear = n >= 17, tip = wreck ? 1 : 0, c = {}, T = [[352, 208, 3], [408, 240, 6], [90, 214, 4]];
    if (n < 23) for (const [x, y, q] of T) tableOf(P, x, y, tip, q); if (wreck && n < 23) for (let i = 0; i < 70; i++) { const u = n === 15 ? clamp((v - 1.4) * 0.8 - h2(i, 6) * 0.5, 0, 1) : 1, [tx, ty] = T[i % 3], x = tx + (h2(i, 7) - 0.5) * 110 * u, y = ty - 26 * (1 - u) + h2(i, 8) * 46 * u - Math.sin(u * Math.PI) * 14; if (x > 4 && x < 476) P.ellipse(Math.round(x), Math.round(y), 2, 1.4, i % 3 ? 0xf4cc58 : 0xf0f4f4); }
    if (n <= 16) { const gone = s.track('gone', wreck ? 1 : 0, 4); if (gone < 0.97) { const Q = f.at(1, { reveal: clamp(2.2 - gone * 2.2, 0, 1) }); for (const [kind, x, y, k, d] of [['ox', 62, 246, 4, 1], ['ox', 128, 232, 3, -1], ['sheep', 160, 258, 3, 1], ['sheep', 108, 264, 3, -1], ['sheep', 194, 214, 2, 1], ['ox', 168, 204, 2, 1]]) { const xx = Math.round(x - gone * 130), dd = wreck ? -1 : d; D.creature(D.scaled(Q, xx, y, k), kind, xx, y, { dir: dd, frame: wreck ? t * 5 : 0 }); } } }
    if (n >= 14 && n <= 16) { const x = 300, y = 212; for (let i = 0; i < 3; i++) { P.rect(x - 20 + i * 15, y - 18, 13, 16, 0xa4784c); for (let j = 0; j < 4; j++) P.rect(x - 19 + i * 15 + j * 3, y - 17, 1, 14, 0xe0b880); P.ellipse(x - 14 + i * 15, y - 8, 4, 3, 0xf8f4ec); } }
    c.jesus = { x: n === 14 ? 236 : n >= 23 ? 238 : 232, y: 248, scale: 4, dir: n === 15 || n === 16 || (n >= 18 && n <= 21) ? 1 : n === 24 ? -1 : 1, look: n >= 24 ? 'down' : 'ahead', smile: n === 23, hand: { 15: Math.sin(v * 3) > 0 ? [9, -20] : [10, -14], 16: [11, -15], 19: [8, -20], 21: [3, -14], 23: [7, -14], 25: [3, -12] }[n] || null };
    if (n <= 16) { const MM = ['jared', 'cainan', 'nahor']; for (let i = 0; i < 3; i++) c[`m${i}`] = { person: MM[i], turban: HAT, x: (wreck && n >= 15 ? [404, 446, 24] : [376, 440, 58])[i], y: [206, 238, 212][i], scale: i === 1 ? 3 : 2, dir: wreck ? (i === 2 ? -1 : 1) : -1, pose: wreck ? 'stand' : 'sit', look: 'ahead', hand: wreck ? [6, -20] : [6, -10], z: 3 }; c.dove = { person: 'jabal', x: 306, y: 238, scale: 3, dir: -1, look: n === 16 ? 'down' : 'ahead', hold: n === 16 ? 'sack' : null }; }
    if (n >= 17 && n <= 21) for (let i = 0; i < 3; i++) c[`q${i}`] = { person: ['isaacman', 'jared', 'cainan'][i], turban: HAT, x: n === 17 ? 440 : [322, 362, 402][i], y: [250, 242, 252][i], scale: n === 17 ? 3 : 4, dir: -1, look: 'ahead', hand: n === 18 ? [[9, -14], [5, -18], null][i] : n === 20 ? [[-8, -21], [8, -20], [6, -14]][i] : null, fade: 0.8 }; if (n === 17) { delete c.q0; delete c.q1; delete c.q2; }
    if (n >= 17 && n <= 21) for (let i = 0; i < 3; i++) c[`d${i}`] = { person: ['peter', 'disciple', 'jabal'][i], x: 148 - i * 42, y: 246 + (i % 2) * 6, scale: 3, dir: n === 17 && i === 0 ? -1 : 1, look: 'ahead', hand: n === 17 ? [[6, -14], [4, -17], null][i] : null };
    if (n >= 23) D.drawCrowd(f, s, A.mem, 'believers', 22, (i) => { const sd = i % 2 ? 1 : -1, q = Math.floor(i / 2), far = n >= 24 ? 24 : 0; return { who: D.FOLK[(i * 5) % 16], x: VX + sd * (62 + far + (q % 4) * 37 + (q >> 2) * 9), y: [206, 226, 250][q >> 2], scale: 2 + (q >> 2 === 2 ? 1 : 0), dir: -sd, look: 'ahead', hand: n === 23 && i % 3 === 0 ? [6, -20] : null }; }, { dur: 1.6 });
    D.drawCast(f, s, A.mem, c, { jesus: 236, m0: 376, m1: 440, m2: 58, dove: 306, q0: 400, q1: 430, q2: 450, d0: 60, d1: 40, d2: 24 }, { walk: () => ({ pace: 70, max: 2 }), wind: 0.4, fade: 0.7 });
    if (n === 15) { const up = Math.sin(v * 3) > 0, hx = 232 + (up ? 36 : 40), hy = up ? 168 : 192; for (let i = 0; i < 3; i++) P.line(hx, hy, hx + (up ? -6 : 34) - i * 4, hy + (up ? -28 : 12) + i * 7, 0xe0c490, 2); }
    if (n === 21) f.light(234, 190, 90, 0.9, 1); else f.light(234, 190, 100, 0.35, 1);
  }

  const wear = (who, cloth) => ({ ...D.PEOPLE[who], cloth });
  D.PEOPLE.groom = wear('japheth', [0xf0d890, 0xc8a050, 0x8c6c38]); D.PEOPLE.bride = wear('joanna', [0xfcf4ec, 0xe0ccc8, 0xb49ca0]);
  D.scene({
    id: 'cana',
    textArea: 'top',
    verses: {
      '2:1': 'Lamps are strung over a courtyard in Cana for a wedding, and Mary is among the guests.',
      '2:2': 'Jesus comes in with his disciples, for they are invited too.',
      '2:3': 'The wine runs out. Mary goes to him: they have no wine.',
      '2:4': 'Why ask me? he says. My hour has not come yet.',
      '2:5': 'She turns to the servants: do whatever he tells you.',
      '2:6': 'Six great stone jars are standing there, empty.',
      '2:7': 'Fill them with water, he says, and they fill them to the brim.',
      '2:8': 'Now draw some out, and take it to the man in charge of the feast. In the jars the water has gone red.',
      '2:9': 'He tastes it, not knowing where it came from, and calls to the bridegroom.',
      '2:10': 'He lifts the cup: everyone serves the good wine first, but you have kept the best until now.',
      '2:11': 'It is the first of his signs. His disciples look at him, and believe.',
      '2:12': 'He goes down to Capernaum by the lake, with his mother and brothers and disciples, for a few days.',
      '2:13': 'Passover is near, and Jesus goes up to Jerusalem.',
      '2:14': 'In the temple court he finds oxen, sheep and doves for sale, and money changers at their tables.',
      '2:15': 'He makes a whip of cords and drives them all out, and the tables go over and the coins fly.',
      '2:16': 'Take these away, he tells the dove sellers. Do not turn my Father’s house into a market.',
      '2:17': 'In the emptied court his disciples remember the words: zeal for your house has eaten me up.',
      '2:18': 'What sign can you show us, they demand of him, for doing this?',
      '2:19': 'Destroy this temple, he answers, and in three days I will raise it up.',
      '2:20': 'They throw up their hands: it took forty-six years to build!',
      '2:21': 'But the temple he meant was his body.',
      '2:22': 'After he had risen, his disciples remembered this, and believed what he had said.',
      '2:23': 'All through the feast people crowd round him, and many believe when they see his signs.',
      '2:24': 'But he does not trust himself to them, because he knows them all.',
      '2:25': 'Nobody needs to tell him about people. He knows what is in them.',
    },
    setup(k) {
      const jars = k.layer(720, 270); JX.forEach((x, i) => paintJar(jars, x, i));
      return { mem: {}, jars, cana: paintCana(k), lake: paintLake(k), city: paintCity(k), tomb: paintTomb(k), temple: paintTemple(k), stars: D.makeStars(170, 520, 100), olive: D.paintPlant(k, 'oak', 5340, 0.8, [0xb0b890, 0x849074, 0x606e5c, 0x48544c]) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { cana: 100, lake: 130, city: 130, tomb: 150, temple: 122 }[where], 2);
      f.haze = 0.08; f.wash = 0.4;
      ({ cana, lake, city, tomb, temple })[where](f, s, A, t, v, n);
      A.where = where;
    },
    post(f, s, A) { if (A.where === 'temple') D.shaft(f, s.now, 150, 250, 0.12, { spread: 50, lean: 0.5, color: [1, 0.95, 0.8] }); },
  });
})(globalThis.Diorama);
