// 2 Kings 2. Elijah's last day. Three times he tells Elisha to stay behind, and three times Elisha will not. They
// cross the Jordan on dry ground, and as they walk and talk a chariot of fire comes between them and Elijah goes up in
// a whirlwind. Elisha picks up the fallen mantle, and the river opens for him too. He heals the spring at Jericho.
// Its own: one long walk in profile, down the whole spine of the hills from morning to evening, past a town on a
// height and a town among palms; and then a turning column of dust and fire, as wide as a third of the frame, lit
// from inside, on a bare plain. After it the same river, and one man where there were two.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  const placeOf = (n) => (n <= 6 ? 'walk' : n === 7 || n === 8 || (n >= 13 && n <= 15) ? 'river' : n <= 12 ? 'plain' : n <= 22 ? 'spring' : 'wood');
  const SKIES = {
    dawn: { cols: [0x5068a0, 0x8c94b8, 0xd0b0b8, 0xf8c8a4, 0xfce4b8], amb: [0.86, 0.8, 0.8] },
    day: { cols: [0x5090bc, 0x84b4c8, 0xb8d0cc, 0xe4dcc0, 0xf4e8c8], amb: [1.0, 0.96, 0.9] },
    late: { cols: [0x5c7ca4, 0x98a4ac, 0xd4b89c, 0xf0c48c, 0xf8d8a0], amb: [0.94, 0.84, 0.74] },
    storm: { cols: [0x24243c, 0x3c3448, 0x684c50, 0xa87450, 0xe0a868], amb: [0.62, 0.52, 0.54] },
    after: { cols: [0x343c64, 0x605c80, 0xa07c88, 0xdc9c80, 0xf4c490], amb: [0.76, 0.68, 0.74] },
    morn: { cols: [0x5c98c0, 0x90c0cc, 0xc4d8cc, 0xe8e4c4, 0xf8eccc], amb: [1.0, 0.98, 0.92] },
    dusk: { cols: [0x384068, 0x646084, 0x9c7c88, 0xd89c80, 0xf0c090], amb: [0.76, 0.68, 0.72] },
  };
  const skyOf = (n) => (n <= 1 ? 'dawn' : n <= 5 ? 'day' : n <= 10 ? 'late' : n === 11 ? 'storm' : n <= 15 ? 'after' : n <= 22 ? 'morn' : 'dusk');
  const town = (L, x0, y0, w, rows, cols, seed) => { for (let r = 0; r < rows; r++) for (let i = 0; i < w - r * 2; i++) { const x = x0 + r * 15 + i * 16, h = 11 + h2(i, seed + r) * 8, y = y0 - (r) * 10; L.rect(x, y - h, 16, h + 10, h2(r, seed + i) > 0.5 ? cols[0] : cols[1]); L.rect(x, y - h, 16, 1, cols[2]); if (h2(i + 3, seed + r) > 0.5) L.rect(x + 6, y - h + 5, 3, 4, cols[3]); } };

  // ================================================================ the long walk down (2:1-6)
  const crest = (x) => 186 + x * 0.052 + Math.sin(x / 90) * 5;
  function paintWalk(k) {
    const F = k.layer(900, 270), L = k.layer(1400, 270);
    D.paintRange(F, { ridge: (x) => 122 + x * 0.03 + Math.sin(x / 80) * 14 + vnoise(x / 30, 0, 5201) * 14, cols: [0xb8bcc8, 0x9ca0b4, 0x8488a0, 0x70748e], foot: 0xccc8c4, grain: 30, light: -1, seed: 5202 });
    town(L, 470, 162, 11, 3, [0xe0ccac, 0xc8b094, 0xf8ecd0, 0x5c5058], 5); L.poly([[440, 214], [480, 160], [650, 160], [710, 224]], (x, y) => ((y + (vnoise(x / 20, 0, 5203) * 8 | 0)) % 11 < 2 ? 0x8c8068 : 0xb8a884));
    town(L, 960, 236, 13, 2, [0xd8b48c, 0xc09c78, 0xf4d8b0, 0x5c484c], 9); for (let i = 0; i < 22; i++) { const x = 910 + h2(i, 1) * 320, y = 240 + h2(i, 2) * 6, h = 44 + h2(i, 3) * 26; L.line(x, y, x + 3, y - h, 0x7c6048, 3); for (let j = 0; j < 9; j++) { const a = -Math.PI * (j / 8), r = 15; for (let q = 0; q < r; q++) L.put(x + 3 + Math.cos(a) * q, y - h + Math.sin(a) * q * 0.7 + q * q * 0.045, [0x7ca45c, 0x587c4c][j % 2]); } }
    D.paintRange(L, { ridge: (x) => crest(x - 40) + vnoise(x / 11, 0, 5204) * 3, cols: [0xe4d0a0, 0xc4ac80, 0x9c8868, 0x7c6c5c], foot: 0x8c7c64, grain: 16, strata: 13, light: -1, seed: 5205 });
    for (let i = 0; i < 120; i++) { const x = h2(i, 4) * 1400, y = crest(x - 40) + 6 + h2(i, 5) * 60; if (i % 3) for (let j = -2; j <= 2; j++) L.line(x, y, x + j * 3, y - 8 + Math.abs(j) * 2, 0x9c9860, 1); else L.ellipse(x, y, 5, 3, (px, py) => (py < y ? 0xf4e8cc : 0xa89880)); }
    return { F, L };
  }
  const STOP = [0, 0, 330, 380, 700, 750, 860];
  function walk(f, s, A, t, v, n) {
    const cam = s.track('wcam', STOP[n], 3); f.camera(cam); D.shine(f, s.track('wsun', [0, 70, 180, 200, 330, 350, 410][n], 4), s.track('wsy', [0, 96, 50, 46, 50, 56, 84][n], 4), { r: 13, halo: 130 }); f.layer(A.walk.F, 0.35, { x: -40 }); f.layer(A.walk.L, 1, { x: -40 });
    const b = STOP[n], X = (sx) => b + sx, talk = n === 3 || n === 5, c = {}, go = n % 2 === 0 || n === 1, at = (sx) => ({ x: X(sx), y: Math.round(crest(X(sx))) + 24 });
    c.elijah = { ...at(talk ? 330 : 236), scale: 4, dir: go && n > 1 && v < 3.4 ? -1 : 1, hold: 'staff', look: 'ahead', hand: null }; c.elisha = { ...at(talk ? 214 : 158), scale: 4, dir: talk ? -1 : 1, look: 'ahead', hand: n === 1 ? null : talk ? (v > 2.4 ? [6, -20] : [5, -12]) : [3, -17] };
    if (talk) for (let i = 0; i < 4; i++) c[`p${n}${i}`] = { person: ['nahor', 'lot', 'cainan', 'isaacman'][(i + n) % 4], ...at(150 - i * 34), scale: 3, dir: 1, look: 'ahead', hand: i === 0 ? [9, -13] : i === 2 ? [5, -17] : null };
    const st = { elijah: 180, elisha: 110 }; for (const q of [3, 5]) for (let i = 0; i < 4; i++) st[`p${q}${i}`] = STOP[q] + 90 - i * 30; D.drawCast(f, s, A.mem, c, st, { walk: () => ({ pace: 110, max: 3 }), wind: 0.4 });
  }

  // ================================================================ the Jordan (2:7-8, 13-15)
  const GX = 246, NEAR = 224, FAR = 150, gapW = (y) => 20 + (y - FAR) * 0.5;
  function paintRiver(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 88 + Math.sin(x / 60) * 7 + vnoise(x / 28, 0, 5210) * 14, cols: [0xd4b4a4, 0xb49494, 0x907888, 0x746478], foot: 0xe0c8ac, grain: 24, strata: 10, light: -1, seed: 5211 });
    for (let y = 130; y < 270; y++) for (let x = 0; x < 560; x++) if (y < FAR) L.put(x, y, mixc(0xd8c49c, 0xb8a480, clamp((y - 130) / 20 + (bayer(x, y) - 0.5) * 0.3, 0, 1))); else if (y < NEAR) { const st = h2(Math.floor(x / 7), Math.floor(y / 4)); L.put(x, y, st > 0.75 ? 0xc8bca8 : st > 0.5 ? 0x948878 : 0xac9c84); }
    D.paintLand(L, { top: 0, line: (x) => NEAR + Math.sin(x / 40) * 3 + vnoise(x / 9, 0, 5212) * 5, seed: 5213, cols: [0xccb888, 0xb8a278, 0xa08c68, 0x88765c, 0x746452], marks: [['grass', 9, [0xb0b468, 0x7c8c50, 0x545c40]], ['stone', 3, [0xf0e4c8, 0xb0a088, 0x70665c]]] });
    for (let i = 0; i < 90; i++) { const x = h2(i, 6) * 560, h = 10 + h2(i, 7) * 13; if (Math.abs(x - 40 - GX) < 40) continue; for (let j = -2; j <= 2; j++) L.line(x, FAR + 1, x + j * 3, FAR - h + Math.abs(j) * 3, [0x84a05c, 0x5c7c48, 0x6c8c50][(i + j + 2) % 3], 1); }
    return L;
  }
  function river(f, s, A, t, v, n) {
    f.camera(0); if (n <= 8) D.shine(f, 400, 66, { r: 13, halo: 130 }); else D.overcast(f); f.layer(A.river, 1, { x: -40 }); const P = f.at(1), split = (n === 8 && v > 1) || (n === 14 && v > 1.2) ? 1 : 0, open = s.track('open', split, 1.4);
    // the water, drawn back from the gap and heaped at its edges
    for (const sd of [-1, 1]) for (let y = FAR; y < NEAR + 4; y++) { const g = gapW(y) * open, x0 = sd < 0 ? 0 : Math.round(GX + g), x1 = sd < 0 ? Math.round(GX - g) : 480, row = clamp(y - FAR, 0, 79), sh = Math.round(Math.sin(t * 0.9 + y * 0.35) * 2 + t * (2 + row * 0.05)); for (let x = x0; x < x1; x++) { const e = open > 0.05 ? (sd < 0 ? x1 - x : x - x0) : 99; P.put(x, y - (e < 26 ? Math.round((26 - e) * 0.42 * open) : 0), e < 3 ? 0xf4fcf4 : A.wpx[row * 560 + ((x + sh) % 480) + 40]); } }
    if (open > 0.05) for (const sd of [-1, 1]) for (let i = 0; i < 30; i++) { const y = FAR + h2(i, 8) * (NEAR - FAR), x = GX + sd * gapW(y) * open + sd * h2(i, 9) * 6; P.rect(Math.round(x), Math.round(y - 11 * open - Math.abs(Math.sin(t * 3 + i)) * 7), 2, 2, 0xf4fcfc); }
    const c = {}, two = n <= 8, cross = open > 0.5 && v > 2.4;
    if (two) { c.elijah = { x: cross ? 260 : 268, y: cross ? 184 : 246, scale: cross ? 3 : 4, dir: 1, look: 'ahead', hand: n === 8 && !cross ? [10, -8] : [3, -13], fade: 0.7 }; c.elisha = { x: cross ? 232 : 204, y: cross ? 206 : 250, scale: cross ? 3 : 4, dir: 1, look: 'ahead', fade: 0.7 }; }
    else { const y = n === 13 ? 152 : n === 14 ? (cross ? 192 : 152) : 246; c.elishab = { person: 'elisha', x: n === 15 ? 262 : GX, y, scale: n === 15 ? 4 : cross ? 3 : 2, dir: n === 15 ? 1 : -1, look: n === 13 ? 'down' : 'ahead', hand: n === 14 && !cross ? [8, -8] : n === 13 ? [4, -10] : [3, -12], fade: 0.7 }; }
    D.drawCast(f, s, A.mem, c, { elijah: 268, elisha: 204, elishab: GX }, { walk: () => ({ pace: 60, max: 1.6 }), wind: 0.4 });
    const m = c.elijah || c.elishab, mk = m.scale; { const mx = m.x + m.dir * 9 * mk * 0.6, my = m.y - 12 * mk; if ((n === 8 && !cross) || (n === 14 && !cross)) P.line(mx, my, mx + m.dir * 7 * mk, my + 9 * mk, 0x9c7048, mk); else if (n >= 13) { P.rect(m.x - 3 * mk, m.y - 18 * mk, 6 * mk, 3 * mk, 0x7c5438); P.rect(m.x - 3 * mk, m.y - 18 * mk, 6 * mk, 2, 0xc49868); P.rect(m.x - 3 * mk, m.y - 16 * mk, 2 * mk, 10 * mk, 0x5c3c2c); } }
    D.drawCrowd(f, s, A.mem, 'fifty', 18, (i) => { const r = i % 3, q = Math.floor(i / 3), bow = n === 15; return { who: ['nahor', 'lot', 'cainan', 'isaacman', 'jabal', 'jared'][(i * 5) % 6], x: 322 + q * [25, 26, 27][r] + r * 9, y: [234, 246, 262][r] + (q % 2) * 2, scale: r === 2 ? 3 : 2, dir: -1, pose: bow && v > 1 ? 'kneel' : 'stand', look: bow ? 'down' : 'ahead', hand: bow ? [7, -5] : i % 5 === 0 ? [4, -20] : null }; }, { dur: 1.6 }); if (n >= 13) f.light(m.x, m.y - 14 * mk, 70 + mk * 12, 0.55, 1);
  }

  // ================================================================ the whirlwind (2:9-12)
  function paintPlain(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 150 + Math.sin(x / 100) * 5 + vnoise(x / 40, 0, 5220) * 7, cols: [0xb89c94, 0x9c8488, 0x7c6c7c, 0x645a70], foot: 0xccb098, grain: 30, light: -1, seed: 5221 });
    D.paintLand(L, { top: 0, line: (x) => 170 + Math.sin(x / 70) * 3, seed: 5222, cols: [0xdcc090, 0xc8a87c, 0xb0906c, 0x94785c, 0x7c6450], marks: [['clod', 6, [0xecd4a8, 0xa88c6c, 0x6c5848]], ['crack', 2, [0xe4c898, 0x9c8060, 0x6c5848]]] });
    return L;
  }
  const FIRE = [0xfff4c4, 0xffb848, 0xe86c2c], WX = 246;
  function plain(f, s, A, t, v, n) {
    f.camera(0); if (n <= 10) D.shine(f, 410, 96, { r: 14, halo: 130 }); else D.overcast(f); f.layer(A.plain, 1, { x: -40 }); const P = f.at(1), spin = s.track('spin', n === 11 ? 1 : n === 12 ? (v < 2.4 ? 0.75 : 0) : 0, 1.8), up = n === 12 || (n === 11 && v > 3), lift = s.track('lift', up ? 1 : 0, 5);
    if (spin > 0.03) { for (let y = 0; y < 238; y += 1) { const p = 1 - y / 238, w = 20 + Math.pow(p, 1.25) * 128, cx = WX + Math.sin(y / 38 + t * 1.6) * (5 + p * 9); for (let d = -w; d < w; d += 2) { const e = d / w, a = Math.asin(e), q = vnoise(a * 2.4 + t * 5 + y / 26 + 200, y / 9 - a * 1.1 + 40, 5223), edge = 1 - Math.abs(e) ** 3, x = Math.round(cx + d); if (q * edge * (0.1 + spin * 1.2) < 0.24 + bayer(x >> 1, y) * 0.26) continue; const hot = q * 0.8 + (1 - Math.abs(e)) * 0.35 + (y > 150 ? (y - 150) / 300 : 0), c = hot > 0.92 ? 0xfff0c0 : hot > 0.78 ? 0xffc868 : hot > 0.62 ? 0xe08c48 : hot > 0.46 ? 0xa86444 : 0x745050; if (hot > 0.78) { P.glow(x, y, c, 1); P.glow(x + 1, y, c, 1); } else { P.put(x, y, c); P.put(x + 1, y, c); } } } f.light(WX, 150, 260, 0.85 * spin, 1); f.light(WX, 228, 170, 0.7 * spin, 1); }
    const car = s.track('car', n === 11 && v > 0.8 ? 1 : 0, 0.8); if (car > 0.02 || (n === 12 && spin > 0.2)) { const Q = f.at(1, { reveal: n === 12 ? spin : car, shadow: false }), y = Math.round(236 - lift * (n === 12 ? 190 : 96)), x = WX - 18; for (const [dx, dy] of [[72, -7], [60, 0]]) { D.drawHorse(Q, x + dx, y + dy, 3, 1, FIRE, t + dx, true); for (let i = 0; i < 26; i++) { const u = (t * 1.8 + h2(i, dx)) % 1; Q.glow(Math.round(x + dx + 12 - h2(i, 11) * 50 - u * 18), Math.round(y + dy - 42 + h2(i, 12) * 24 - u * 16), u < 0.4 ? 0xfff0a8 : 0xff9038, 1); } }
      Q.line(x + 12, y - 24, x + 48, y - 32, 0xffd880, 3); const E = Q.as('elijah'); if (n === 12 || v > 2.4) D.person(D.scaled(E, x - 4, y - 14, 3), x - 4, y - 14, { who: 'elijah', dir: 1, hand: [7, -20], look: 'up' }); const Z = Q.as('chariot'); Z.poly([[x - 26, y - 44], [x + 16, y - 50], [x + 20, y - 12], [x - 26, y - 12]], (px, py) => (py < y - 44 ? 0xfffce0 : (px + py + Math.floor(t * 20)) % 11 < 4 ? 0xffe078 : 0xf08838)); Z.ellipse(x - 4, y - 10, 15, 15, (px, py) => { const q = Math.hypot(px - x + 4, py - y + 10), a = Math.atan2(py - y + 10, px - x + 4) + t * 9; return q > 11 ? 0xfff0a0 : Math.abs(Math.sin(a * 3)) < 0.35 ? 0xffc050 : null; }); D.fire(Z, t, x - 4, y + 4, 14, 14, 1); }
    const c = {}; if (n <= 10 || (n === 11 && v < 2.2)) c.elijah = { x: n === 11 ? 262 : 286, y: 246, scale: 4, dir: n === 11 ? 1 : -1, look: 'ahead', hand: n === 9 ? [8, -14] : n === 10 ? [6, -22] : null, fade: 0.6 };
    c.elisha = { x: n === 11 ? 92 : n === 12 ? 108 : 194, y: 250, scale: 4, dir: 1, pose: n === 12 && v > 2.6 ? 'kneel' : 'stand', look: n >= 11 ? 'up' : 'ahead', hand: n === 9 ? [6, -16] : n === 11 ? [6, -20] : n === 12 ? (v > 2.6 ? [3, -13] : [8, -22]) : null };
    D.drawCast(f, s, A.mem, c, { elijah: 286, elisha: 194 }, { walk: () => ({ pace: 120, max: 1.4 }), wind: 0.4 }); if (n === 12) { f.light(112, 200, 110, 0.55, 1); const u = clamp((v - 1) / 3, 0, 1), my = Math.round(40 + u * 204), mx = Math.round(206 + Math.sin(u * 9) * 16 * (1 - u)); P.as('mantle').poly(u >= 1 ? [[mx - 20, my], [mx - 9, my - 7], [mx + 14, my - 5], [mx + 21, my + 1]] : [[mx - 13, my - 9], [mx + 12, my - 14], [mx + 16, my + 5], [mx - 7, my + 12]], (x, y) => ((x + y) % 7 < 2 ? 0xc89868 : 0x94683f)); }
    A.spin = spin;
  }

  // ================================================================ the spring of Jericho (2:16-22)
  function paintSpring(k) {
    const L = k.layer(560, 270), G = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 92 - Math.max(0, 260 - x) * 0.16 + vnoise(x / 26, 0, 5230) * 14, cols: [0xe8c8a0, 0xc8a084, 0x9c7c70, 0x7c6464], foot: 0xdcc0a0, grain: 22, strata: 12, light: 1, seed: 5231 }); town(L, 300, 168, 14, 2, [0xdcb890, 0xc4a07c, 0xf8dcb4, 0x5c484c], 14);
    D.paintLand(L, { top: 0, line: 172, seed: 5232, cols: [0xd8bc94, 0xc4a680, 0xac8e6c, 0x92785e, 0x7c6652], marks: [['crack', 7, [0xe8d0a8, 0xa4886c, 0x745f50]]] });
    for (let q = 0; q < 3; q++) L.ellipse(266, 226, 104 - q * 9, 25 - q * 4, (x, y) => [y < 226 ? 0xf4e4c8 : 0xd8c4a8, 0xb8a48c, 0x94846f][q]);
    for (let i = 0; i < 260; i++) { const x = h2(i, 13) * 560, y = 180 + h2(i, 14) * 86; if (((x - 266) / 112) ** 2 + ((y - 226) / 30) ** 2 < 1) continue; const h = 5 + (y - 170) * 0.12; for (let j = -2; j <= 2; j++) G.line(x, y, x + j * h * 0.35, y - h + Math.abs(j), [0x98bc6c, 0x6c9854, 0x4c7c48][(i + j + 2) % 3], 1); if (i % 5 === 0) G.ellipse(x, y - h, 2, 2, [0xf0d070, 0xe08898, 0xf8f0e0][i % 3]); }
    return { L, G };
  }
  function spring(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 420, 56, { r: 12, halo: 130 }); f.layer(A.spring.L, 1, { x: -40 }); const good = s.track('good', n === 22 || (n === 21 && v > 2.4) ? 1 : 0, 3); f.layer(A.spring.G, 1, { x: -40, reveal: good }); D.place(f, A.palm1, 60, 196); D.place(f, A.palm2, 438, 206); const P = f.at(1);
    P.ellipse(226, 226, 76, 12, (x, y) => { const w = vnoise(x / 11 + t * 0.5, y / 2.4, 5233); return mixc(w > 0.62 ? 0x9c9464 : 0x6c6848, w > 0.6 ? 0xe4f8f4 : 0x4ca0b4, clamp(good * 1.7 - Math.hypot((x - 226) / 76, (y - 226) / 12) * 0.7 * (1 - good), 0, 1)); });
    const c = { elisha: { x: n >= 21 ? 156 : 136, y: 250, scale: 4, dir: 1, look: n === 17 || n === 21 ? 'down' : 'ahead', smile: n === 22, hold: null, hand: { 16: [8, -16], 17: [5, -13], 18: [8, -19], 20: [9, -15], 21: [11, -12], 22: [7, -18] }[n] || null } }; for (let i = 0; i < 4; i++) { const away = n === 17 && v > 1.4; c[`m${i}`] = { person: ['cainan', 'nahor', 'jabal', 'lot'][i], x: n <= 18 ? (away ? 400 + i * 15 : 250 + i * 34) : [322, 356, 388, 418][i], y: n <= 18 ? (away ? 204 + i * 3 : 252 + (i % 2) * 4) : [246, 240, 250, 236][i], scale: away ? 2 : 3, dir: away ? 1 : -1, look: n === 18 ? 'down' : 'ahead', smile: n === 22, hold: n === 20 && i === 0 ? 'jar' : null, hand: n === 16 && i < 2 ? [8, -14] : n === 19 && i < 3 ? [[9, -10], [6, -16], [8, -12]][i] : n === 22 && i % 2 ? [6, -20] : null }; }
    D.drawCast(f, s, A.mem, c, { elisha: 136, m0: 250, m1: 284, m2: 318, m3: 352 }, { walk: () => ({ pace: 80, max: 2 }), wind: 0.4 }); if (n === 21 && v < 4) for (let i = 0; i < 26; i++) { const u = (t * 0.9 + h2(i, 15)) % 1; P.rect(Math.round(196 + u * 26 + h2(i, 16) * 8), Math.round(200 + u * u * 24), 2, 2, 0xffffff); } if (good > 0.05) f.light(226, 222, 110, 0.55 * good, 1);
  }

  // ================================================================ the road up through the wood (2:23-25)
  function paintWood(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 116 - x * 0.05 + vnoise(x / 26, 0, 5240) * 12, cols: [0xb09c98, 0x948488, 0x7c7080, 0x665f74], foot: 0xbca89c, grain: 24, light: 1, seed: 5241 }); town(L, 380, 96, 9, 3, [0xd0b09c, 0xb49488, 0xf0d0b0, 0xf8c878], 21);
    for (let y = 100; y < 270; y++) for (let x = 0; x < 560; x++) { const top = 176 - x * 0.12 + vnoise(x / 20, 0, 5242) * 5; if (y < top) continue; const rx = 480 - (y - 118) * 1.75 + Math.sin(y / 22) * 14, w = 5 + (y - 110) * 0.33, d = Math.abs(x - rx); L.put(x, y, d < w ? (h2(x >> 1, y) > 0.95 ? 0xb09880 : mixc(0xe8d0ac, 0xccb090, clamp(d / w, 0, 1))) : d < w + 3 ? 0x847460 : mixc(0xb0a070, 0x74705c, clamp((y - top) / 90 + (vnoise(x / 13, y / 5, 5243) - 0.5) * 0.7, 0, 1))); }
    return L;
  }
  function bear(P, x, y, k, d, t) { P = P.as('bear'); const e = (dx, dy, rx, ry, c) => P.ellipse(x + d * dx * k, y + dy * k, rx * k, ry * k, c), g = Math.sin(t * 7); for (const [l, q] of [[-7, 1], [-4, -1], [5, -1], [8, 1]]) P.line(x + d * l * k, y - 6 * k, x + d * (l + g * q * 2) * k, y, 0x4c342c, k * 2 + 2); e(0, -10, 11, 6, (px, py) => (py < y - 12 * k ? 0xa87c54 : py < y - 8 * k ? 0x845c40 : 0x5c4034)); e(6, -13, 5, 4.4, 0x94684a); e(12, -11, 4.6, 4, 0x94684a); e(16, -10, 2.4, 2, 0xc09c74); e(18, -10.5, 0.8, 0.8, 0x241c20); e(10, -15, 1.5, 1.6, 0x6c4836); P.rect(Math.round(x + d * 13 * k), Math.round(y - 12.4 * k), 2, 2, 0x181418); }
  function wood(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, n === 25 ? 90 : 130, 80, { r: 13, halo: 130 }); f.layer(A.wood, 1, { x: -40 }); D.place(f, A.oak1, 60, 196); D.place(f, A.oak2, 150, 180); D.place(f, A.oak3, 432, 226); const P = f.at(1), run = n === 24 && v > 2.4;
    const bears = s.track('bears', n === 24 && v > 1.6 ? 1 : 0, 0.8); if (bears > 0.02) { const Q = f.at(1, { reveal: bears }); bear(Q, 122, 216, 3, 1, t); bear(Q, 74, 238, 4, 1, t + 1); }
    D.drawCrowd(f, s, A.mem, 'youths', 15, (i) => (n === 25 ? null : { who: ['son', 'son2', 'jabal', 'cainan', 'nahor'][i % 5], x: run ? 238 + (i % 5) * 17 + Math.floor(i / 5) * 8 : 166 + (i % 5) * 23 + Math.floor(i / 5) * 9, y: 206 + Math.floor(i / 5) * 21, scale: 2, dir: run ? 1 : 1, pose: run ? 'walk' : 'stand', look: run ? 'down' : 'ahead', hand: run ? [6, -16] : i % 2 ? [9, -16] : [7, -20] }), { dur: 1.2 });
    D.drawCast(f, s, A.mem, { elisha: { x: n === 25 ? 226 : 346, y: n === 25 ? 250 : 246, scale: 4, dir: n === 24 ? -1 : n === 25 ? -1 : 1, hold: n === 25 ? 'staff' : null, look: n === 25 ? 'down' : 'ahead', hand: n === 24 ? [9, -18] : null } }, { elisha: 300 }, { walk: () => ({ pace: 60, max: 2.2 }), wind: 0.4 }); f.light(n === 25 ? 226 : 346, 200, 110, 0.4, 1);
  }

  D.scene({
    id: 'whirlwind',
    textArea: 'top',
    verses: {
      '2:1': 'On the day the Lord is going to take Elijah up to heaven, he and Elisha set out from Gilgal.',
      '2:2': 'Stay here, Elijah says; I am sent on to Bethel. I will not leave you, says Elisha, and they go on together.',
      '2:3': 'Prophets come out from Bethel: do you know your master will be taken today? I know, he says. Be quiet.',
      '2:4': 'Stay here; I am sent to Jericho. I will not leave you. And they go on, down toward the palms.',
      '2:5': 'The prophets at Jericho ask him the same. I know. Be quiet.',
      '2:6': 'Stay here; I am sent to the Jordan. I will not leave you. So the two of them walk on.',
      '2:7': 'Fifty of the prophets stand at a distance to watch, and the two stop at the river’s edge.',
      '2:8': 'Elijah rolls up his mantle and strikes the water. It parts, and they cross on dry ground.',
      '2:9': 'What can I do for you before I go? asks Elijah. Let me have a double share of your spirit.',
      '2:10': 'That is hard, he says. If you see me being taken, it will be yours.',
      '2:11': 'As they walk and talk a chariot and horses of fire come between them, and Elijah goes up in a whirlwind.',
      '2:12': 'My father, my father! Elisha cries, until he cannot see him any more. He tears his clothes, and the mantle falls.',
      '2:13': 'He picks it up, and goes back, and stands on the far bank of the Jordan alone.',
      '2:14': 'Where is the Lord, the God of Elijah? He strikes the water, and it opens, and he comes across.',
      '2:15': 'The spirit of Elijah rests on him, the prophets say, and they bow to the ground.',
      '2:16': 'Let fifty strong men go and look for your master, they beg him at Jericho.',
      '2:17': 'They press him until he gives in. For three days they search, and do not find him.',
      '2:18': 'They come back to him. Did I not tell you not to go?',
      '2:19': 'The men of the town show him their spring: this is a good place, but the water is bad and nothing grows.',
      '2:20': 'Bring me a new bowl, he says, with salt in it.',
      '2:21': 'He throws the salt into the spring: the Lord says, I have healed this water.',
      '2:22': 'And the water runs clear, and the ground round it turns green, and it is good to this day.',
      '2:23': 'On the road up to Bethel a crowd of boys comes after him, jeering: go on up, baldhead!',
      '2:24': 'He turns and curses them in the name of the Lord, and two bears come out of the wood and maul forty-two of them.',
      '2:25': 'He goes on alone to mount Carmel, and from there back to Samaria.',
    },
    setup(k) {
      const wpx = new Int32Array(560 * 80);
      for (let y = 0; y < 80; y++) for (let x = 0; x < 560; x++) { const p = y / 80, c = mixc(0xa4ccc4, 0x3c6c78, clamp(0.2 + p * 0.5 + (vnoise(x / (9 + p * 20), y / (1 + p * 2.2), 5214) - 0.5) * 1.1, 0, 1)); wpx[y * 560 + x] = (Math.round(c[0] * 255) << 16) | (Math.round(c[1] * 255) << 8) | Math.round(c[2] * 255); }
      return { mem: {}, walk: paintWalk(k), river: paintRiver(k), wpx, plain: paintPlain(k), spring: paintSpring(k), wood: paintWood(k), palm1: D.paintPlant(k, 'date', 5250, 1.3), palm2: D.paintPlant(k, 'date', 5251, 1.1), oak1: D.paintPlant(k, 'oak', 5252, 1.3, [0x74885c, 0x54704c, 0x3c5440, 0x2c4038]), oak2: D.paintPlant(k, 'oak', 5253, 1.0, [0x7c9064, 0x5c7850, 0x445c44, 0x34483c]), oak3: D.paintPlant(k, 'oak', 5254, 1.1, [0x74885c, 0x54704c, 0x3c5440, 0x2c4038]) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { walk: 140, river: 110, plain: 156, spring: 110, wood: 110 }[where], n === 11 ? 1.2 : 2.4);
      f.haze = 0.08; f.wash = 0.4; A.spin = 0;
      ({ walk, river, plain, spring, wood })[where](f, s, A, t, v, n);
    },
    post(f, s, A) { if (A.spin > 0.05) D.particles(s.now, 0.03, 2.4, (i, age, u) => { const a = Math.sin(u * Math.PI) * A.spin, r = 30 + u * 130, g = i * 2.4 + age * 4; f.add(WX + Math.cos(g) * r, 236 - u * 210 + Math.sin(g) * 9, a, a * 0.62, a * 0.24); }); },
  });
})(globalThis.Diorama);
