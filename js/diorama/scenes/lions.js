// Daniel 6. Darius sets Daniel over his princes, and they can find nothing against him but his God; so they have the
// king sign a law that nobody may pray to anyone but him for thirty days. Daniel prays at his open window as he
// always has. The king, who cannot undo his own law, has him put in the den of lions, and lies awake all night. In
// the morning Daniel answers him from the den: God sent his angel, and shut the lions' mouths.
// Its own: a pit in section, a lid of stone on a narrow shaft and a round dark chamber of rock below it, with one
// man sitting among lions, and the king small on the ground overhead. The rest is glazed brick, deep lapis blue with
// gold lions walking along it, so that the beasts are on the palace wall from the first verse.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  const placeOf = (n) => (n === 10 || n === 11 ? 'chamber' : n === 16 || n === 17 || (n >= 19 && n <= 24) ? 'den' : 'court');
  const SKIES = {
    court: { cols: [0x24346c, 0x24346c, 0x24346c, 0x24346c, 0x24346c], amb: [0.86, 0.84, 0.9] },
    sunset: { cols: [0x4c4888, 0x94689c, 0xdc8c84, 0xfcbc78, 0xffdc94], amb: [0.78, 0.66, 0.7] },
    low: { cols: [0x302c5c, 0x302c5c, 0x302c5c, 0x302c5c, 0x302c5c], amb: [0.7, 0.58, 0.64] },
    dusk: { cols: [0x28285c, 0x54447c, 0x985c80, 0xdc887c, 0xf8bc84], amb: [0.6, 0.5, 0.64] },
    night: { cols: [0x0a0e28, 0x0a0e28, 0x0e1434, 0x141c40, 0x1c264c], amb: [0.34, 0.36, 0.58] },
    dawn: { cols: [0x3c4c80, 0x8478a0, 0xd49c9c, 0xfcc490, 0xffe4a4], amb: [0.8, 0.72, 0.74] },
    day: { cols: [0x5490c8, 0x88b4d4, 0xbcd4d8, 0xe8e4cc, 0xf8ecc8], amb: [1.0, 0.95, 0.88] },
  };
  const skyOf = (n) => (n === 10 || n === 11 ? 'sunset' : n >= 13 && n <= 15 ? 'low' : n === 16 || n === 17 ? 'dusk' : n === 18 ? 'night' : n >= 19 && n <= 22 ? 'dawn' : n >= 23 && n <= 24 ? 'day' : 'court');
  const PRINCES = ['philistine', 'phichol', 'jared', 'nahor', 'cainan', 'jabal'], HAT = [0xe4dcd8, 0x9088a0];

  // ================================================================ the king's hall: glazed brick (6:1-9, 12-15, 18, 25-28)
  function paintCourt(k) {
    const L = k.layer(620, 270), BLUE = [0x3c68b8, 0x2c509c, 0x203c80, 0x182c64];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 620; x++) {
      if (y >= 208) { const p = (y - 208) / 62, tile = (Math.floor((x - 310) / (14 + p * 14)) + Math.floor(Math.sqrt(p) * 6)) & 1; L.put(x, y, y < 211 ? 0xe8c878 : mixc(tile ? 0xc8a888 : 0x8c6c64, 0x5c4450, p * 0.5 + (bayer(x, y) - 0.5) * 0.08)); continue; }
      const row = Math.floor(y / 6), off = (row % 2) * 7, j = y % 6 < 1 || (x + off) % 14 < 1; let c = j ? BLUE[3] : BLUE[h2(row, Math.floor((x + off) / 14)) > 0.7 ? 0 : h2(row, Math.floor((x + off) / 14)) > 0.25 ? 1 : 2];
      if ((y > 92 && y < 98) || (y > 158 && y < 164)) c = (x + (y > 120 ? 6 : 0)) % 12 < 6 ? 0xf0c860 : 0xf4ecd8; // bands of petals
      if (y > 168) { const u = (x % 40) - 20, d = Math.hypot(u, (y - 188) * 1.1); if (d < 13) c = d < 4 ? 0xf0c860 : Math.floor(Math.atan2(y - 188, u) * 2.55 + 8) % 2 ? 0xf4ecd8 : 0xd8a848; } // rosettes
      if (y < 14) c = y > 10 ? 0xe8c060 : x % 46 < 14 ? 0x8c5840 : 0x4c3034;
      L.put(x, y, c);
    }
    for (const [i, x] of [58, 176, 294, 412, 530].entries()) { const T = D.scaled(L, x, 154, 3); D.shapes(T); D.creature(T, 'lion', x, 154, { dir: 1, frame: i % 2, pose: 'walk' }); } // the lions on the wall
    for (const x of [116, 472]) { L.rect(x, 14, 22, 196, (px) => mixc(0xf0d8a8, 0x9c7458, (px - x) / 22)); L.rect(x - 5, 200, 32, 10, 0xd8b480); L.rect(x - 7, 14, 36, 9, 0xe8c060); for (let y = 30; y < 196; y += 9) L.rect(x, y, 22, 1, 0xb89068); }
    // the throne on its steps
    for (let i = 0; i < 3; i++) { L.rect(424 - i * 12, 200 + i * 9, 104 + i * 24, 10, i % 2 ? 0xc8a078 : 0xe4c49c); L.rect(424 - i * 12, 200 + i * 9, 104 + i * 24, 1, 0xfff0d0); }
    L.rect(476, 104, 40, 98, 0xa83c44); L.rect(472, 100, 48, 6, 0xf0c050); L.rect(472, 100, 5, 102, 0xf0c050); L.rect(515, 100, 5, 102, 0xb8802c); L.rect(456, 176, 62, 8, 0xf0c050); L.rect(458, 184, 6, 18, 0xb8802c);
    return L;
  }
  const kingAs = (o) => ({ person: 'darius', scale: 4, turban: [0xf4d070, 0xc89038], ...o });
  function court(f, s, A, t, v, n) {
    const nightly = n === 18; f.camera(s.track('ccam', n <= 5 ? 56 : n >= 25 ? 60 : 90, 3)); D.overcast(f); f.layer(A.court, 1, { x: -20 });
    const P = f.at(1), lampK = s.track('lampk', nightly ? 0.35 : 1, 2); for (const x of [40, 236, 398]) { P.rect(x, 168, 4, 46, 0xa87838); P.ellipse(x + 2, 167, 9, 4, 0xe0b050); if (nightly && x !== 398) continue; D.fire(P.as('fire'), t + x, x + 2, 165, 6, 15 * lampK, 1); f.light(x + 2, 154, 130 * lampK + 20, 0.6, 1); }
    const c = {}, kx = 474, sits = !(n === 14 || n === 18 || n >= 25 && n <= 27) ; // the king
    c.king = kingAs({ x: n === 14 ? 380 : nightly ? 400 : n >= 25 && n <= 27 ? 408 : kx, y: sits ? 208 : n === 14 || nightly ? 248 : 226, z: 2, dir: n === 14 && v % 5 > 2.5 ? 1 : -1, pose: sits ? 'sit' : nightly ? 'sit' : 'stand', look: n === 14 || nightly ? 'down' : 'ahead', smile: n === 2 || n === 3 || n === 28, hand: { 2: [8, -12], 3: [9, -16], 8: [7, -10], 9: [10, -9], 12: [5, -12], 14: [2, -20], 15: [3, -16], 18: [2, -17], 25: [9, -12], 26: [7, -22], 27: [9, -18], 28: [8, -13] }[n] || null });
    if (n <= 5 || n === 28) c.daniel = { x: n === 1 ? 112 : n === 2 ? 300 : n === 3 ? 366 : n === 28 ? 352 : 190, y: 246, scale: 4, dir: n === 4 || n === 5 ? -1 : 1, pose: 'stand', hold: n === 4 || n === 5 ? null : null, smile: n === 28, hand: n === 2 ? [6, -13] : n === 4 ? [8, -9] : n === 28 ? [4, -14] : null };
    if (n === 4 || n === 5) { P.poly([[116, 208], [176, 208], [182, 214], [110, 214]], 0xc89868); P.rect(114, 214, 4, 32, 0x7c5040); P.rect(174, 214, 4, 32, 0x7c5040); for (let i = 0; i < 4; i++) { P.rect(122 + i * 13, 201 + (i % 2) * 2, 10, 6, i % 2 ? 0xe4d4b0 : 0xc8a47c); } } // his tablets, all in order
    if (!nightly) D.drawCrowd(f, s, A.mem, 'princes', 9, (i) => { const x = n === 1 ? 160 + i * 30 : n <= 3 ? 84 + i * 21 : n <= 5 ? 236 + (i % 5) * 32 + (i > 4 ? 14 : 0) : n >= 25 ? 110 + i * 27 : n === 14 ? 118 + i * 20 : 150 + (i % 5) * 42 + (i > 4 ? 20 : 0); return { who: PRINCES[i % 6], x, y: 224 + (i % 2) * 10 + (n > 3 && n < 25 && i > 4 ? 16 : 0), scale: 3, dir: n === 4 || n === 5 ? (i % 2 ? 1 : -1) : 1, turban: HAT, pose: n === 6 || n >= 26 && n <= 27 ? 'kneel' : 'stand', look: n === 6 || (n >= 26 && n <= 27) ? 'down' : 'ahead', hand: n === 4 && i % 3 === 0 ? [7, -14] : n === 5 && i % 2 ? [5, -19] : n === 7 && i % 2 === 0 ? [8, -16] : n === 12 && i % 3 === 1 ? [9, -13] : n === 13 && i % 2 ? [-8, -15] : n === 15 && i % 3 !== 1 ? [8, -18] : null }; }, { dur: 2.4 });
    const doc = s.track('decree', n === 8 || n === 9 || n === 12 || n === 15 || (n >= 25 && n <= 27) ? 1 : 0, 1); if (doc > 0.02) { const Q = f.at(1, { reveal: doc }).as('decree'), x = n >= 25 ? 352 : 428, y = n >= 25 ? 126 : 124; Q.rect(x, y, 24, 30, 0xf0dcb4); Q.rect(x, y, 24, 2, 0xfff4d8); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (!(n === 8 && i > 2)) Q.rect(x + 3 + j * 4, y + 5 + i * 4, 2, 2, 0x8c6048); if (n === 9 || n === 12 || n === 15 || n > 25) Q.ellipse(x + 17, y + 27, 4, 4, 0xc03840); f.light(x + 12, y + 14, 46, 0.6, 1); }
    D.drawCast(f, s, A.mem, c, { king: kx, daniel: 112 }, { walk: () => ({ pace: 60, max: 2.6 }), fade: 1, wind: 0 }); f.light(440, 180, 100, nightly ? 0.55 : 0.7, 1);
    if (nightly) { P.rect(356, 226, 34, 4, 0xc89868); P.ellipse(366, 224, 9, 3, 0xe0b050); P.ellipse(382, 222, 4, 5, 0xb87848); for (let y = 24; y < 268; y++) { const a = 214 + (y - 24) * 0.55; for (let d = 0; d < 46; d++) if (bayer(a + d, y) < 0.2) P.glow(a + d, y, 0x5c7cc0, 0.7); } } // a tray untouched; moonlight
  }

  // ================================================================ his upper room, open toward Jerusalem (6:10-11)
  function paintChamber(k) {
    const L = k.layer(520, 270), out = k.layer(400, 200);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 520; x++) { if (y > 44 && y < 178 && ((x > 176 && x < 262) || (x > 282 && x < 368)) && !(y < 62 && Math.hypot(((x - 176) % 106) - 43, (y - 62) * 2) > 43)) continue; L.put(x, y, y > 214 ? mixc(0xb8846c, 0x6c4448, (y - 214) / 56 + ((x + Math.floor((y - 214) / 14) * 20) % 40 < 1 ? 0.4 : 0)) : y < 12 ? 0x5c3c38 : mixc(0xe0b088, 0xa0705c, clamp(vnoise(x / 30, y / 20, 4501) * 0.7 + (y > 180 ? 0.2 : 0) + (bayer(x, y) - 0.5) * 0.12, 0, 1))); }
    for (const x of [176, 282]) { L.rect(x - 5, 176, 96, 7, 0xf0c89c); L.rect(x - 5, 183, 96, 3, 0x8c5c4c); for (const [d, w] of [[-22, 20], [88, 20]]) for (let y = 52; y < 176; y++) for (let i = 0; i < w; i++) if ((x === 176) === (d < 0)) L.put(x + d + i, y, (y % 8 < 5) ? 0xa86c48 : 0x6c4034); } // shutters thrown open
    for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) { const x = i * 27 + r * 9, y = 130 + r * 20, h = 16 + h2(i, r) * 16; out.rect(x, y - h, 24, h + 30, [0xb87c78, 0xa86c6c, 0x945c64, 0x7c4c5c][r]); out.rect(x, y - h, 24, 2, 0xe8a888); if (h2(r, i) > 0.5) out.rect(x + 8, y - h + 7, 4, 5, 0xfcc878); } for (let i = 0; i < 6; i++) { out.rect(196 + i * 6, 96 - i * 11, 74 - i * 12, 12, i % 2 ? 0x8c5468 : 0xa86470); } // Babylon's roofs, and its great stepped tower
    return { L, out };
  }
  function chamber(f, s, A, t, v, n) {
    f.camera(s.track('hcam', n === 11 ? 12 : 0, 3)); D.shine(f, 222, 92, { r: 13, halo: 130 }); f.layer(A.chamber.out, 0.8, { x: 60, y: 28 }); f.layer(A.chamber.L, 1, { x: -20 });
    f.light(220, 120, 190, 0.8, 1); f.light(326, 120, 160, 0.6, 1); const P = f.at(1);
    P.poly([[150, 246], [278, 246], [290, 258], [138, 258]], (x, y) => ((x + y) % 16 < 8 ? 0x8c3c48 : 0xb06050));
    D.drawCast(f, s, A.mem, { daniel: { x: 222, y: 252, scale: 4, dir: -1, pose: 'kneel', look: 'up', hand: Math.floor(v / 2.4) % 3 === 2 && n === 10 ? [6, -11] : [7, -20] }, ...(n === 11 ? { spy1: { person: 'philistine', turban: HAT, x: 420, y: 252, scale: 4, dir: -1, hand: [9, -15] }, spy2: { person: 'phichol', turban: HAT, x: 380, y: 262, scale: 4, dir: -1, look: 'ahead' }, spy3: { person: 'jared', turban: HAT, x: 452, y: 262, scale: 4, dir: -1 } } : {}) }, { daniel: 222, spy1: 500, spy2: 490, spy3: 520 }, { walk: () => ({ pace: 70, max: 2 }), wind: 0.4 });
    A.room = 1;
  }

  // ================================================================ the den, in section (6:16-17, 19-24)
  const GY = 128, CX = 240, FL = 248, inPit = (x, y) => (y < 158 ? Math.abs(x - CX) < 26 + vnoise(3, y / 5, 4510) * 5 && y >= GY - 2 : Math.hypot((x - CX) / 186, (y - 226) / 72) + vnoise(x / 17, y / 13, 4511) * 0.13 < 1 && y < FL + vnoise(x / 20, 0, 4512) * 5);
  function paintDen(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 112 + vnoise(x / 30, 0, 4513) * 6, cols: [0xb8a88c, 0x9c8c78, 0x807468, 0x645c5c], foot: 0xc8b898, grain: 20, light: -1, seed: 4514 });
    for (let i = 0; i < 15; i++) { const x = i * 40 - 6, h = 17 + (i % 3 === 0 ? 12 : 0); L.rect(x, GY - h - 4, 41, h, 0x8c7c98); L.rect(x, GY - h - 4, 41, 2, 0xc8b0b8); for (let j = 0; j < 5; j++) L.rect(x + j * 9, GY - h - 8, 5, 4, 0x8c7c98); } // the palace wall behind
    for (let y = GY - 6; y < 270; y++) for (let x = 0; x < 560; x++) { const wx = x - 40; if (inPit(wx, y)) { const r = Math.hypot((wx - CX) / 186, (y - 200) / 80); L.put(x, y, mixc(0x74604c, 0x241c28, clamp(0.25 + r * 0.55 + (vnoise(x / 12, y / 9, 4515) - 0.5) * 0.3 + (bayer(x, y) - 0.5) * 0.1, 0, 1))); continue; } const near = inPit(wx, y + 4) || inPit(wx + 4, y) || inPit(wx - 4, y) || inPit(wx, y - 4); L.put(x, y, y < GY - 1 ? 0xe4cca0 : near ? 0xc8a47c : mixc(0xb0886c, 0x64484c, clamp((y - GY) / 160 + (vnoise(x / 40, y / 5, 4517) - 0.5) * 0.5, 0, 1))); }
    for (let i = 0; i < 34; i++) { const x = 100 + h2(i, 61) * 360, y = FL - 3 + h2(i, 62) * 5; if (inPit(x - 40, y - 3)) { L.rect(x, y, 6, 2, 0xd8c8b0); L.rect(x - 1, y - 1, 2, 3, 0xe8dcc8); } } // bones
    return L;
  }
  function beast(f, t, i, x, y, dir, pose, k) { D.creature(D.scaled(f.at(1), x, y, 3), 'lion', x, y, { dir, pose, frame: pose === 'walk' ? t * 3 + i : t * 0.5 }); if (k > 0.05 && Math.sin(t * 0.6 + i * 2) > -0.92) { const P = f.at(1); P.glow(x + dir * 24, y - 27, 0xf8d050, k); P.glow(x + dir * 24, y - 26, 0xf8d050, k); } }
  function den(f, s, A, t, v, n) {
    f.camera(0); if (n >= 19 && n <= 22) D.shine(f, 392, 92, { r: 13, halo: 120 }); else if (n >= 23) D.shine(f, 370, 40, { r: 12, halo: 90 }); else D.overcast(f);
    f.layer(A.den, 1, { x: -40 }); const P = f.at(1);
    const lid = s.track('lid', n === 17 ? 1 : n === 19 || (n === 20 && v < 0.6) ? 1 : 0, n === 17 ? 2.2 : 1.2), lx = Math.round(CX + 74 * (1 - lid)); P.ellipse(lx, GY - 5, 38, 7, 0x8c8088); P.ellipse(lx, GY - 7, 38, 6, 0xc4b8b8); if (n === 17 && v > 2.4 || n === 19) { for (const d of [-9, 5]) P.as('seal').ellipse(lx + d, GY - 8, 4, 3, 0xd03840); f.light(lx, GY - 10, 40, 0.6, 1); }
    // daylight down the shaft while it is open; the angel's light when it is shut (6:22)
    const day = (1 - lid) * (n >= 23 ? 1 : n >= 19 ? 0.7 : 0.45); f.light(CX, 170, 110 * day + 10, 0.9 * day, 1); f.light(CX, 226, 150, 0.6, 1);
    const ang = s.track('angel', n >= 20 && n <= 22 ? (n === 22 ? 1 : 0.35) : 0, 2); if (ang > 0.02) { const V = f.at(1, { reveal: Math.min(1, ang), shadow: false }); for (let y = 160; y < FL; y++) for (let x = 146; x < 210; x++) { const d = Math.hypot((x - 178) / 32, (y - 208) / 46); if (d < 1 && (1 - d) * 0.9 * ang > bayer(x, y)) V.glow(x, y, 0xffe8b0, 0.8); } D.person(D.scaled(V, 178, FL - 2, 3), 178, FL - 2, { who: 'angel', figure: 'vision', cloth: [0xffffff, 0xfff4d8, 0xe8d0a0], dir: 1, hand: [8, -18] }); f.light(178, 206, 170 * ang, 1.1 * ang, 1); }
    const Dn = n !== 24 && n !== 16 || (n === 16 && v > 2.6), fear = n === 24, c = {};
    const quiet = n >= 19 && n <= 23, L = [[96, 1], [140, 1], [318, -1], [368, -1], [404, -1]];
    for (let i = 0; i < 5; i++) { const [bx, d] = L[i], prowl = !quiet && !fear, x = Math.round(s.track(`lion${i}`, fear ? CX + [-70, -34, 44, 84, 118][i] : quiet ? bx + (i === 2 ? -16 : 0) : bx, 2.2)); beast(f, t, i, x, FL - (i % 2) * 4, d, prowl || fear ? 'walk' : 'rest', 0.8); }
    if (n >= 16 && n <= 23 && !(n === 23 && v > 2.4)) { const drop = n === 16 ? clamp((v - 1.6) / 1.4, 0, 1) : 1, y = n === 23 ? FL - clamp((v - 0.6) / 1.8, 0, 1) * 104 : n === 16 ? GY - 2 + drop * (FL - GY) : FL; if (n !== 16 || v > 1.6) { D.person(D.scaled(P, CX, Math.round(y), 3), CX, Math.round(y), { who: 'daniel', dir: n >= 19 ? 1 : -1, pose: n === 17 || n === 19 ? 'sit' : 'stand', look: n >= 20 && n <= 22 ? 'up' : 'ahead', smile: n >= 21, hand: n === 21 ? [7, -20] : n === 22 ? [-7, -13] : n === 23 ? [3, -24] : null, blink: ((t + 1) % 4.6) < 0.12 }); f.light(CX, 214, 80, 0.75, 1); } if ((n === 16 && v > 1.4) || n === 23) P.line(CX + 3, GY - 4, CX + 3, Math.round(y) - 66, 0xe0c494, 1); }
    // above ground
    const up = (x, o) => ({ x, y: GY - 1, scale: 2, ...o });
    c.dking = { ...kingAs({}), ...up(n === 19 ? 300 : n === 20 || n === 21 || n === 22 ? 288 : n === 17 ? 324 : 330, { dir: -1, pose: n >= 20 && n <= 22 ? 'kneel' : 'stand', look: n >= 20 && n <= 22 || n === 17 ? 'down' : 'ahead', smile: n === 23, hand: { 16: [6, -14], 17: [9, -7], 19: [8, -14], 20: [10, -9], 21: [4, -16], 22: [5, -20], 23: [9, -20], 24: [9, -13] }[n] || null }) };
    if (n === 16 && v < 1.6) c.udaniel = { person: 'daniel', ...up(196, { dir: 1 }) }; if (n === 23 && v > 2.4) c.udaniel = { person: 'daniel', ...up(262, { dir: 1, smile: true, hand: [8, -14] }) };
    if (n === 16 || n === 17 || n === 23 || n === 24) for (const i of [0, 1]) c[`guard${i}`] = { person: ['phichol', 'cainan'][i], turban: [0xb8a890, 0x7c6c60], ...up(n === 17 ? 184 - i * 26 : 176 - i * 30, { dir: 1, hold: 'staff' }) };
    if (n === 24) for (const i of [0, 1, 2]) if (v < 2 + i * 0.3) c[`acc${i}`] = { person: PRINCES[i], turban: HAT, ...up(208 + i * 5 - i * 24 + 20, { dir: 1, look: 'down', fade: 0.4 }) };
    D.drawCast(f, s, A.mem, c, { dking: n === 19 ? 460 : 330, udaniel: 262, guard0: 100, guard1: 70, acc0: 190, acc1: 170, acc2: 150 }, { walk: () => ({ pace: n === 19 ? 110 : 50, max: 2 }), fade: 0.6, wind: 0.4 });
    A.lid = lid; A.day = day; A.ang = ang;
  }

  D.PEOPLE.darius = { ...D.PEOPLE.saul, cloth: [0xb85070, 0x8c3450, 0x5c2038] };
  D.PEOPLE.daniel = { ...D.PEOPLE.boaz, cloth: [0xf4ecd8, 0xd0bc98, 0x90785c] };
  D.scene({
    id: 'lions',
    textArea: 'top',
    verses: {
      '6:1': 'Darius the king sets a hundred and twenty princes over his kingdom, in a hall of blue brick with gold lions.',
      '6:2': 'Over them are three presidents, and Daniel is the first.',
      '6:3': 'Daniel stands nearest the throne; the king means to set him over the whole realm.',
      '6:4': 'The others look for a fault in his work, and find everything in order.',
      '6:5': 'They put their heads together: we will find nothing against him, unless it is about the law of his God.',
      '6:6': 'They crowd in before the throne and bow: King Darius, live for ever.',
      '6:7': 'Make a law, they say: for thirty days whoever prays to anyone but you goes to the lions.',
      '6:8': 'The writing is held up to him: sign it, and it can never be changed.',
      '6:9': 'And the king puts his seal to it.',
      '6:10': 'Daniel knows it is signed. At his open window he kneels toward Jerusalem and prays, as he always has.',
      '6:11': 'The men gather in his doorway, and find him praying.',
      '6:12': 'Did you not sign a law? they ask the king. It is true, he says, and cannot be changed.',
      '6:13': 'They point away to the city: that Daniel takes no notice of you, and prays three times a day.',
      '6:14': 'The king walks up and down, angry with himself, looking until sunset for a way to save him.',
      '6:15': 'They come back to him: no law the king has made may be changed.',
      '6:16': 'Daniel is let down among the lions. Your God, says the king, whom you always serve, he will save you.',
      '6:17': 'A stone is laid over the mouth of the den, and the king seals it with his own ring.',
      '6:18': 'That night the king sits in the dark with his food untouched and no music, and cannot sleep.',
      '6:19': 'At first light he hurries to the den.',
      '6:20': 'He kneels at the edge and calls down in a breaking voice: Daniel, has your God been able to save you?',
      '6:21': 'And Daniel looks up out of the dark: O king, live for ever.',
      '6:22': 'My God sent his angel and shut the lions’ mouths. They lie round him and have not hurt him.',
      '6:23': 'The king is overjoyed, and Daniel is drawn up out of the den without a scratch.',
      '6:24': 'The men who accused him are brought to the den, they and their families, and the lions do not spare them.',
      '6:25': 'Darius writes to every people and language on earth: peace to you.',
      '6:26': 'His hand goes up: let everyone in my kingdom fear the God of Daniel, for he is the living God.',
      '6:27': 'He saves and he rescues; he saved Daniel from the lions.',
      '6:28': 'And Daniel prospers under Darius, and under Cyrus the Persian.',
    },
    setup(k) { return { mem: {}, court: paintCourt(k), chamber: paintChamber(k), den: paintDen(k) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { court: 200, chamber: 150, den: 120 }[where], 2);
      f.haze = 0.09; f.wash = 0.4; A.ang = A.day = A.room = 0; A.lid = 1;
      ({ court, chamber, den })[where](f, s, A, t, v, n);
      A.where = where;
    },
    post(f, s, A) {
      const t = s.now;
      if (A.where === 'den' && A.day > 0.05) D.shaft(f, t, CX, FL, 0.6 * A.day, { spread: 24, lean: 0, color: 0xffe4b8 });
      if (A.ang > 0.05) D.particles(t, 0.14, 4, (i, age, u) => { const a = Math.sin(u * Math.PI) * 0.8 * A.ang; f.add(178 + (h2(i, 71) - 0.5) * 120, 246 - age * 16 - h2(i, 72) * 20, a, a * 0.92, a * 0.7); });
      if (A.room) for (const x of [250, 350]) D.shaft(f, t, x, 256, 0.35, { spread: 20, lean: -26, color: 0xffcc98 });
    },
  });
})(globalThis.Diorama);
