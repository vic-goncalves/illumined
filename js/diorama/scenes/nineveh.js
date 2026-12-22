// Jonah 3-4. Sent a second time, Jonah goes to Nineveh and tells it that it has forty days. The whole city, from the
// king down to the cattle, puts on sackcloth, and God spares it. Jonah is furious. He sits on a hill to watch, and is
// glad of a plant that shades him, and angry when it dies; and God asks him which matters more, the plant or the city.
// Its own: scale, and who is small. Two winged bulls of stone as tall as the frame with a man between their feet;
// a king off his throne, on the floor; and then a hilltop looked out from, under leaves as big as shields, with all
// of Nineveh small enough to cover with a hand.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  // One number a verse: 1-10 is chapter 3, 11-21 is chapter 4.
  const num = (ref) => { const [c, v] = ref.split(':').map(Number); return c === 3 ? v : 10 + v; };
  const placeOf = (n) => (n <= 2 ? 'steppe' : n <= 5 ? 'gate' : n <= 9 ? 'hall' : 'hill');
  const SKIES = {
    grey: { cols: [0x6c7c98, 0x98a0ac, 0xc4bcb4, 0xe4d0b0, 0xf0e0bc], amb: [0.88, 0.85, 0.82] },
    day: { cols: [0x4c84b4, 0x7cacc4, 0xb4ccc8, 0xe4dcb8, 0xf4e8c0], amb: [1.02, 0.97, 0.88] },
    hall: { cols: [0x584858, 0x74585c, 0x946c60, 0xb88868, 0xd8a878], amb: [0.6, 0.53, 0.56] },
    gold: { cols: [0x586c98, 0x9894a4, 0xd8b494, 0xf8cc88, 0xfce4a8], amb: [0.94, 0.86, 0.76] },
    dusk: { cols: [0x2c3464, 0x5c5480, 0x9c6c80, 0xdc9474, 0xf8c484], amb: [0.76, 0.66, 0.72] },
    dawn: { cols: [0x40548c, 0x7c84a8, 0xc8a4a8, 0xf8c094, 0xfce0a8], amb: [0.82, 0.77, 0.8] },
    white: { cols: [0xe0c890, 0xe8d49c, 0xf0dca8, 0xf4e4b4, 0xf8ecc4], amb: [1.14, 1.0, 0.8] },
  };
  const skyOf = (n) => (n <= 2 ? 'grey' : n <= 5 ? 'day' : n <= 9 ? 'hall' : n <= 12 ? 'gold' : n <= 15 ? 'dusk' : n === 16 ? 'gold' : n === 17 ? 'dawn' : n <= 20 ? 'white' : 'dusk');
  const SACK = [0xa09078, 0x74685a, 0x504a44], CROWN = [0xf4d070, 0xc89038];

  // ================================================================ the road east (3:1-2)
  function paintSteppe(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 150 - x * 0.02 + vnoise(x / 50, 0, 5401) * 8, cols: [0xc0bca0, 0xa4a48c, 0x8c8c7c, 0x74766c], foot: 0xd0c8a8, grain: 34, light: -1, seed: 5402 });
    D.paintLand(L, { top: 0, line: 158, seed: 5403, cols: [0xccc490, 0xb4b080, 0x9c9c70, 0x848860, 0x6c7254], marks: [['grass', 26, [0xdcd8a0, 0xa8ac74, 0x6c7850]]] });
    for (let y = 158; y < 270; y++) { const p = (y - 158) / 112, c = 460 - p * 250 + Math.sin(p * 5) * 26, w = 2 + p * 24; for (let d = -w; d <= w; d++) L.put(40 + c + d, y, mixc(0xecdcb4, 0xc8b08c, h2(Math.round(d / 2), y) * 0.6)); } L.rect(488, 145, 46, 10, 0xb09c8c); L.rect(504, 134, 13, 14, 0xbca894); return L;
  }
  function steppe(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 420, 104, { r: 13, halo: 170 }); f.layer(A.steppe, 1, { x: -40 }); D.drawCast(f, s, A.mem, { jonah: { x: n === 1 ? 170 : 226, y: 246, scale: 4, dir: 1, pose: n === 1 ? 'sit' : 'stand', look: n === 1 ? 'up' : 'ahead', hold: n === 2 ? 'staff' : null, hand: n === 1 ? [5, -12] : null } }, { jonah: 170 }, { walk: () => ({ pace: 40, max: 2 }), wind: 0.4 }); f.light(200, 170, 130, n === 1 ? 0.6 : 0.35, 1);
  }

  // ================================================================ the gate with the winged bulls (3:3-5)
  function paintGate(k) {
    const L = k.layer(520, 270), ST = [0xf4e4c4, 0xdcc49c, 0xb89c7c, 0x8c7466, 0x64544f];
    for (let y = 0; y < 232; y++) for (let x = 0; x < 520; x++) { const a = Math.abs(x - 260), arch = a < 66 && (y > 96 || (a / 66) ** 2 + ((y - 96) / 66) ** 2 < 1), ring = a < 84 && (y > 96 || (a / 84) ** 2 + ((y - 96) / 84) ** 2 < 1); if (arch) continue; L.put(x, y, ring && y < 100 ? (Math.floor(Math.atan2(y - 96, x - 260) * 9) % 2 ? 0x3c74a8 : 0xecc468) : y < 14 ? (x % 24 < 13 ? 0xd4b88c : 0x5c8cb0) : y < 24 ? ((x + y) % 14 < 7 ? 0xecc468 : 0x345c90) : y % 9 < 1 || (x + (Math.floor(y / 9) % 2) * 9) % 18 < 1 ? 0xa88c70 : mixc(0xd8bc94, 0xbc9c7c, h2(Math.floor((x + (Math.floor(y / 9) % 2) * 9) / 18), Math.floor(y / 9)))); }
    for (const sd of [-1, 1]) { const X = (d) => 260 + sd * d, sh = (d, y, u) => ST[clamp(Math.floor(u * 3.4 + (bayer(Math.round(d), y) - 0.5) * 0.8 + (sd > 0 ? 0.7 : 0)), 0, 4)];
      for (let y = 60; y < 240; y++) for (let d = 70; d < 238; d++) { const u = (d - 70) / 168; let c = null; // body, legs, wing, head, seen in relief
        if (y > 128 && y < 188 && d > 92 && d < 222 && ((d - 157) / 68) ** 2 + ((y - 156) / 34) ** 2 < 1.05) c = sh(d, y, (y - 122) / 66);
        for (const l of [86, 108, 176, 206]) if (y > 160 && y < 234 && Math.abs(d - l - (y > 222 ? -3 : 0)) < (y > 222 ? 13 : y < 186 ? 14 : 9)) c = y > 222 ? ST[3] : sh(d, y, Math.abs(d - l + 5) / 15);
        const wx = (d - 96) / 138, wt = 118 - wx * 62; if (d > 96 && y > wt && y < 158 - wx * 34) { const fe = (d * 0.62 + y * 0.5) % 9; c = fe < 1.6 ? ST[3] : fe < 3 ? ST[0] : (y - wt < 5 ? ST[0] : sh(d, y, u * 0.6 + 0.2)); }
        if (((d - 92) / 21) ** 2 + ((y - 92) / 25) ** 2 < 1) c = sh(d, y, (d - 72) / 46); if (d > 73 && d < 104 && y > 98 && y < 148 - Math.abs(d - 87) * 0.7) c = (y + (d % 5 < 2 ? 2 : 0)) % 6 < 2 ? ST[3] : ST[1]; if (d > 75 && d < 113 && y > 56 && y < 74) c = y < 60 ? ST[0] : d % 7 < 2 ? ST[3] : ST[1];
        if (c !== null) L.put(X(d), y, c); }
      for (const d of [82, 92]) { L.rect(X(d) - 2, 88, 5, 3, 0x4c3c3c); L.rect(X(d) - 3, 85, 7, 1, 0x64544f); } L.line(X(77), 93, X(75), 101, ST[3], 2); }
    for (let y = 230; y < 270; y++) for (let x = 0; x < 520; x++) { const p = (y - 226) / 44, u = (x - 260) / (0.5 + p) + 2000, r = Math.floor(Math.sqrt(p) * 5); L.put(x, y, (u + r * 19) % 40 < 1.6 ? 0x9c8468 : mixc(0xe4cca0, 0xc4a884, h2(Math.floor((u + r * 19) / 40), r))); } return L;
  }
  function paintInside(k) { const L = k.layer(180, 200); for (let y = 0; y < 200; y++) for (let x = 0; x < 180; x++) if (y > 168) L.put(x, y, mixc(0xe4cca0, 0xc4a884, vnoise(x / 9, y / 3, 5410))); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const x = i * 21 - 6, y = 130 + r * 13, h = 16 + h2(i, r + 40) * 18; L.rect(x, y - h, 21, h + 14, h2(r, i + 9) > 0.5 ? 0xd4b48c : 0xc09c78); L.rect(x, y - h, 21, 1, 0xf4dcb0); L.rect(x + 7, y - h + 6, 4, 6, 0x6c5448); } for (let i = 0; i < 5; i++) L.rect(56 + i * 7, 96 - i * 13, 70 - i * 14, 14, i % 2 ? 0x4c80a8 : 0xdcb884); return L; }
  function gate(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 240, 74, { r: 10, halo: 60 }); f.layer(A.inside, 1, { x: 150, y: 36 }); f.layer(A.gate, 1, { x: -20 }); const sack = n === 5 ? clamp((v - 0.6) / 2, 0, 1) : 0;
    D.drawCrowd(f, s, A.mem, 'ninevites', 30, (i) => { const r = i % 3, q = Math.floor(i / 3), x = [178, 26, 14][r] + q * [14, 48, 50][r] + (r ? 0 : 0); if (r && Math.abs(x - 240) < (n === 3 ? 60 : 48)) return null; if (n === 3 && r === 0 && q % 2) return null; const on = sack > h2(i, 41) * 0.9; return x > 470 ? null : { who: D.FOLK[(i * 7) % 16], cloth: on ? SACK : undefined, x, y: [214, 240, 258][r], scale: [1, 2, 3][r], dir: x < 240 ? 1 : -1, pose: n === 5 && on && i % 2 ? 'kneel' : n === 3 && r === 0 ? 'walk' : 'stand', look: n === 5 && on ? 'down' : 'ahead', hand: n === 4 && i % 4 === 1 ? [5, -18] : n === 5 && on ? [4, -14] : null }; }, { dur: 1.6 });
    D.drawCast(f, s, A.mem, { jonah: { x: 240, y: n === 3 ? 252 : 246, scale: 3, dir: n === 4 && v > 2.6 ? -1 : 1, look: n === 3 ? 'up' : 'ahead', hold: n === 3 ? 'staff' : null, hand: n === 4 ? [8, -21] : null } }, { jonah: 120 }, { walk: () => ({ pace: 60, max: 2 }), wind: 0.4 }); f.light(240, 214, 100, 0.55, 1);
  }

  // ================================================================ the king off his throne (3:6-9)
  function paintHall(k) {
    const L = k.layer(520, 270);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 520; x++) { if (y > 196) { const p = (y - 192) / 78, u = (x - 260) / (0.6 + p) + 3000, r = Math.floor(Math.sqrt(p) * 6); L.put(x, y, u % 44 < 1.6 || Math.abs(Math.sqrt(p) * 6 - r) < 0.07 ? 0x4c3c40 : mixc(0x94706a, 0x745458, h2(Math.floor(u / 44), r))); continue; } const st = y > 110; L.put(x, y, y < 12 ? (x % 40 < 14 ? 0x7c4c3c : 0x4c3034) : y < 26 ? ((x + (y > 18 ? 9 : 0)) % 18 < 9 ? 0xd8a848 : 0x345c84) : y < 104 ? mixc(0x8c4844, 0x6c383c, vnoise(x / 24, y / 14, 5420)) : y < 110 ? 0xd8a848 : mixc(0xc4b09c, 0x9c8a80, vnoise(x / 18, y / 12, 5421))); }
    const rel = (x, y, w, h) => { L.rect(x, y, w, h, 0xe0ccb4); L.rect(x + w - 2, y, 2, h, 0x7c6c68); }; for (let i = 0; i < 7; i++) { const x = 24 + i * 72; if (Math.abs(x - 330) < 60) continue; rel(x, 140, 9, 44); rel(x - 5, 126, 12, 13); rel(x + 8, 148, 20, 4); L.ellipse(x + 34, 166, 15, 8, (px, py) => (py < 164 ? 0xe0ccb4 : 0xb8a494)); for (const d of [24, 30, 38, 44]) rel(x + d, 170, 4, 16); rel(x + 46, 150, 8, 13); } // carved men leading beasts
    for (let i = 0; i < 4; i++) L.rect(292 - i * 14, 168 + i * 10, 96 + i * 28, 11, i % 2 ? 0x54809c : 0xe0c494); L.rect(312, 86, 56, 84, 0xc08c3c); L.rect(317, 91, 46, 60, 0x8c3448); L.rect(306, 142, 68, 9, 0xe8b850); L.rect(306, 122, 8, 30, 0xe8b850); L.rect(366, 122, 8, 30, 0xb07c34); L.ellipse(340, 84, 20, 9, 0xf4d070); return L;
  }
  function hall(f, s, A, t, v, n) {
    f.camera(0); f.layer(A.hall, 1, { x: -20 }); const P = f.at(1), down = n > 6 || v > 2.6; for (const x of [44, 450]) { P.rect(x - 2, 176, 5, 44, 0xa07838); P.ellipse(x, 174, 12, 5, 0xd8a848); D.fire(P.as('lamp'), t, x, 172, 7, 13, 1); f.light(x, 164, 170, 0.9, 1); } f.light(300, 190, 150, 0.6, 1);
    P.ellipse(214, 250, 66, 9, (x, y) => (vnoise(x / 4, y / 2, 5422) > 0.5 ? 0xb8b0ac : 0x84807f)); const c = {}; if (!down) c.kingup = { person: 'saul', cloth: [0x7c4c9c, 0x54306c, 0x38204c], turban: CROWN, x: 316, y: v < 1.2 ? 202 : 244, scale: 4, dir: -1, look: 'ahead', hand: v < 1.2 ? null : [5, -15], fade: 0.8 }; else c.king = { person: 'saul', cloth: SACK, x: 214, y: 250, scale: 4, dir: n === 7 ? 1 : -1, pose: n === 8 ? 'kneel' : 'sit', look: n === 9 ? 'up' : n === 6 ? 'down' : 'ahead', hand: { 7: [9, -14], 8: [6, -18], 9: [5, -15] }[n] || [5, -5], fade: 0.8 };
    if (down) { P.poly([[312, 150], [368, 144], [372, 182], [318, 188]], (x, y) => ((x + y) % 13 < 3 ? 0xe0b858 : x % 9 < 4 ? 0x7c4c9c : 0x5c3478)); P.rect(328, 134, 22, 9, 0xf4d070); for (let i = 0; i < 4; i++) P.rect(328 + i * 6, 130, 3, 5, 0xf4d070); } // the robe, left on the throne
    for (let i = 0; i < 3; i++) c[`noble${i}`] = { person: ['jared', 'cainan', 'nahor'][i], cloth: n >= 8 ? SACK : undefined, x: [92, 130, 402][i], y: [244, 236, 246][i], scale: 3, dir: i === 2 ? -1 : n === 7 && i === 0 && v > 1.6 ? -1 : 1, pose: n >= 8 ? 'kneel' : 'stand', look: n >= 8 ? 'down' : 'ahead', hand: n === 7 ? [8, -16] : null, fade: 0.9 }; for (const q of Object.values(c)) if (!q.cloth) delete q.cloth;
    D.drawCast(f, s, A.mem, c, { kingup: 340, king: 214, noble0: 92, noble1: 130, noble2: 402 }, { walk: () => ({ pace: 50, max: 1.4 }), wind: 0 });
    const beasts = s.track('beasts', n === 8 ? 1 : 0, 1.4); if (beasts > 0.02) { const Q = f.at(1, { reveal: beasts }); for (const [kind, x, y, k, d] of [['ox', 330, 256, 4, -1], ['sheep', 290, 262, 3, -1], ['goat', 370, 264, 3, -1]]) { D.creature(D.scaled(Q, x, y, k), kind, x, y, { dir: d }); const w = kind === 'ox' ? 30 : 15; for (let yy = y - k * (kind === 'ox' ? 12 : 9); yy < y - k * 4; yy++) for (let xx = x - w * 0.6; xx < x + w * 0.7; xx++) Q.put(Math.round(xx), Math.round(yy), (Math.round(xx) + Math.round(yy)) % 4 < 1 ? 0x5c5048 : 0x9c8c74); } } if (n === 9) f.light(214, 160, 100, 0.6, 1);
  }

  // ================================================================ the hill east of the city (3:10-4:11)
  function paintHill(k) {
    const L = k.layer(560, 270), N = k.layer(560, 270), B = k.layer(260, 270);
    for (let y = 108; y < 270; y++) for (let x = 0; x < 560; x++) { const p = (y - 108) / 162, fld = h2(Math.floor((x + y * 0.6) / (12 + p * 60)), Math.floor(Math.sqrt(p) * 13)); L.put(x, y, mixc(fld > 0.66 ? 0xd0c088 : fld > 0.33 ? 0xa4ac78 : 0xb8a47c, 0xc4b89c, clamp(0.75 - p * 2.2, 0, 1))); }
    for (let x = 0; x < 560; x++) { const y = 176 - x * 0.09 + Math.sin(x / 60) * 7; for (let d = 0; d < 8; d++) L.put(x, y + d, d < 1 ? 0xd8ecec : 0x6ca0b4); } // the Tigris
    const wall = (x0, x1, y, h) => { for (let x = x0; x < x1; x++) { for (let yy = y - h; yy < y; yy++) L.put(x, yy, yy < y - h + 1 ? 0xfcecc8 : mixc(0xd8bc94, 0xb8987c, (yy - y + h) / h)); if ((x - x0) % 16 < 5) for (let yy = y - h - 4; yy < y; yy++) L.put(x, yy, (x - x0) % 16 < 2 ? 0xf0d8ac : 0xc4a484); } };
    wall(196, 520, 136, 7); for (let r = 0; r < 5; r++) for (let i = 0; i < 38; i++) { const x = 206 + i * 8 + (r % 2) * 4, y = 139 + r * 6, h = 4 + h2(i, r + 60) * 6; L.rect(x, y - h, 8, h + 5, h2(r, i + 60) > 0.5 ? 0xe4c8a0 : 0xccac88); L.rect(x + 6, y - h, 2, h + 4, 0xa08470); if (h2(i, r + 61) > 0.7) L.rect(x + 2, y - h + 2, 1, 2, 0x5c4c4c); } for (let i = 0; i < 6; i++) L.rect(322 + i * 7, 138 - i * 8, 78 - i * 14, 9, [0x4c7ca4, 0xe0bc80][i % 2]); L.rect(414, 118, 50, 22, 0xe4c494); L.rect(414, 116, 50, 2, 0xf4d070); wall(190, 526, 172, 9); L.rect(344, 160, 16, 12, 0x5c8cb0); L.rect(349, 163, 6, 9, 0x4c3c44);
    D.paintRange(N, { ridge: (x) => 214 - 26 * Math.exp(-(((x - 150) / 130) ** 2)) + clamp((x - 330) / 160, 0, 1) * 70 + vnoise(x / 12, 0, 5430) * 5, cols: [0xe8d0a0, 0xc8ac80, 0x9c8468, 0x786658], foot: 0x907a60, grain: 16, strata: 13, light: 1, seed: 5431 });
    for (const [x, h] of [[24, 128], [150, 118], [48, 112], [168, 104]]) B.line(x, 252, x + 4, 252 - h, 0x7c5c44, 5); for (let i = 0; i < 90; i++) { const x = 10 + h2(i, 42) * 176, y = 128 + h2(i, 43) * 12; B.line(x, y, x + 14 - h2(i, 44) * 28, y + 9 + h2(i, 45) * 8, [0xa88c60, 0x847048, 0xc4a874][i % 3], 2); } return { L, N, B };
  }
  const LEAF = Array.from({ length: 34 }, (_, i) => { const u = i / 33; const x = 16 + h2(i, 71) * 200; return { x, y: 128 - Math.sin(((x - 6) / 220) * Math.PI) * 46 * h2(i, 72) + h2(i, 73) * 16, r: 14 + h2(i, 74) * 13, u }; });
  function gourd(P, grow, dead, t) {
    P = P.as('gourd'); const vine = [[28, 250], [22, 214], [34, 180], [24, 146], [44, 118], [84, 104], [130, 112], [176, 102], [206, 116]], green = dead > 0.5 ? 0x8c7048 : 0x5c8848; for (let i = 0; i < vine.length - 1; i++) if (grow > i / 8) P.line(vine[i][0], vine[i][1], vine[i + 1][0], vine[i + 1][1], green, 4);
    for (const l of LEAF) { const g = clamp((grow - l.u * 0.75) * 4, 0, 1); if (g < 0.05) continue; const r = l.r * g * (1 - dead * 0.45), dy = dead * (10 + l.u * 22) + Math.sin(t * 1.1 + l.u * 20) * (1.5 - dead), cx = l.x, cy = l.y + dy, pal = dead > 0.5 ? [0xb89860, 0x94744c, 0x6c543c] : [0x9ccc6c, 0x68a050, 0x447844]; P.ellipse(cx, cy, r, r * (0.72 - dead * 0.3), (x, y) => { const a = Math.atan2(y - cy, x - cx), q = Math.hypot(x - cx, (y - cy) / 0.72) / r; if (q > 0.86 + Math.cos(a * 5) * 0.14) return null; return Math.abs(Math.sin(a * 2.5)) < 0.12 || q < 0.1 ? pal[0] : y < cy - r * 0.15 ? pal[0] : y < cy + r * 0.25 ? pal[1] : pal[2]; }); }
    if (grow > 0.9 && dead < 0.5) for (const [x, y] of [[70, 142], [150, 138]]) { P.ellipse(x, y, 7, 10, (px) => (px < x ? 0xf0d068 : 0xc89c40)); P.rect(x - 1, y - 14, 3, 5, 0x5c8848); }
  }
  function hill(f, s, A, t, v, n) {
    f.camera(0); if (n >= 18 && n <= 20) D.shine(f, 130, 40, { r: 20, halo: 260 }); else if (n === 17) D.overcast(f); else D.shine(f, 420, n === 21 || (n >= 13 && n <= 15) ? 92 : 62, { r: 13, halo: 140 }); if ((n >= 13 && n <= 15) || n === 17 || n === 21) D.drawStars(f, t, A.stars, 0.3); f.layer(A.hill.L, 0.5, { x: -40 }); f.layer(A.hill.N, 1, { x: -40 }); const P = f.at(1), booth = s.track('booth', n >= 15 ? 1 : 0, 1.6), grow = s.track('grow', n >= 16 ? 1.05 : 0, 3.4), dead = s.track('dead', n >= 18 || (n === 17 && v > 2) ? 1 : 0, 2.6);
    if (booth > 0.02) f.layer(A.hill.B, 1, { x: 6, reveal: booth }); if (grow > 0.02) gourd(P, grow, dead, t);
    if (n === 17 && v < 5) { const wx = Math.round(46 - Math.min(v, 2) * 6), W = P.as('worm'); for (let i = 0; i < 6; i++) W.ellipse(wx + i * 4, 246 - Math.abs(Math.sin(t * 4 + i)) * 2, 3, 3, i % 2 ? 0xf4e0b0 : 0xd8a878); f.light(44, 238, 50, 0.7, 1); }
    const sit = n >= 15 && n !== 18, faint = n === 18 && v > 2.4; D.drawCast(f, s, A.mem, { jonah: { x: n <= 11 ? 150 : n <= 14 ? 130 : 108, y: 250, scale: 4, dir: n === 11 || n === 14 ? -1 : 1, pose: faint ? 'lie' : n === 13 ? 'kneel' : sit ? 'sit' : 'stand', look: n === 12 || n === 13 ? 'up' : n === 14 || n === 17 || n === 19 ? 'down' : n === 16 ? 'up' : 'ahead', smile: n === 16, hold: null, hand: { 10: [4, -15], 11: [5, -10], 12: [8, -18], 13: [5, -17], 16: [7, -19], 17: [6, -9], 18: [4, -19], 19: [9, -11], 21: [5, -9] }[n] || null } }, { jonah: 90 }, { walk: () => ({ pace: 50, max: 2 }), wind: n === 18 ? 1 : 0.4 });
    f.light(130, 200, 110, 0.4, 1); const spare = s.track('spare', n === 10 || n === 21 ? 1 : 0, 2); if (spare > 0.02) { f.light(318, 146, 150, (n === 21 ? 0.3 : 0.95) * spare, 1); if (n === 21) for (let i = 0; i < 60; i++) if (Math.sin(t * 0.6 + i * 2) > -0.5) P.glow(Math.round(172 + h2(i, 46) * 284), Math.round(132 + h2(i, 47) * 34), 0xffe08c, 1), P.glow(Math.round(172 + h2(i, 46) * 284) + 1, Math.round(132 + h2(i, 47) * 34), 0xffc060, 1), P.glow(Math.round(172 + h2(i, 46) * 284), Math.round(132 + h2(i, 47) * 34) + 1, 0xffc060, 1); } if (n === 21) for (let i = 0; i < 12; i++) D.creature(P, i % 3 ? 'sheep' : 'ox', 270 + (i * 31) % 180, 188 + (i * 7) % 16, { dir: i % 2 ? 1 : -1, pose: 'graze' });
    A.wind = n === 18 ? 1 : 0;
  }

  D.scene({
    id: 'nineveh',
    textArea: 'top',
    verses: {
      '3:1': 'On dry land again, Jonah hears God speak to him a second time.',
      '3:2': 'Go to Nineveh, that great city, and tell it what I tell you. He gets up and takes the road.',
      '3:3': 'He comes to its gate between two winged bulls of stone. The city is three days’ walk across.',
      '3:4': 'He goes in among the people and cries out: forty days more, and Nineveh will be overthrown!',
      '3:5': 'And they believe God. From the greatest to the least they put on sackcloth.',
      '3:6': 'The king hears, and leaves his throne and his robe on it, and sits down in the ashes.',
      '3:7': 'His nobles carry out the order: nobody is to eat or drink, neither people nor cattle.',
      '3:8': 'Cover them all in sackcloth, man and beast, and cry to God, and give up the violence in your hands.',
      '3:9': 'Who knows? the king says, looking up. God may yet turn, and we may live.',
      '3:10': 'God sees them turn from their evil, and does not do what he had said. Light lies on the city.',
      '4:1': 'On the hill above it Jonah turns his back. He is furious.',
      '4:2': 'I knew it, he tells God, flinging up a hand. I ran because I knew you are kind, and slow to anger.',
      '4:3': 'Take my life, he says on his knees. I would rather die.',
      '4:4': 'Is it right for you to be angry? asks God. He turns away and says nothing.',
      '4:5': 'East of the city he builds a shelter of branches, and sits in it to see what will happen.',
      '4:6': 'God makes a plant grow up over him with great broad leaves, and Jonah is very glad of the shade.',
      '4:7': 'At dawn God sends a worm. It gnaws the stem, and the leaves hang down and wither.',
      '4:8': 'The sun beats on his head and a scorching wind blows from the east, until he faints. Let me die, he says.',
      '4:9': 'Is it right to be angry about the plant? It is, says Jonah. Angry enough to die.',
      '4:10': 'You are sorry for a plant you never worked for, says God, that came in one night and went in the next.',
      '4:11': 'The lamps come out in Nineveh. Should I not be sorry for that great city, and all its people, and its animals?',
    },
    setup(k) { return { mem: {}, steppe: paintSteppe(k), gate: paintGate(k), inside: paintInside(k), hall: paintHall(k), hill: paintHill(k), stars: D.makeStars(140, 520, 100) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { steppe: 150, gate: 150, hall: 120, hill: 108 }[where], n === 18 ? 1.2 : 2.2);
      f.haze = 0.08; f.wash = 0.4; A.wind = 0;
      ({ steppe, gate, hall, hill })[where](f, s, A, t, v, n);
    },
    post(f, s, A) { if (A.wind) for (let i = 0; i < 150; i++) { const u = (s.now * (0.7 + h2(i, 51) * 0.6) + h2(i, 52)) % 1, x = 500 - u * 540, y = 70 + h2(i, 53) * 195 + Math.sin(u * 9 + i) * 5; for (let j = 0; j < 11; j++) f.add(Math.round(x + j), Math.round(y), 0.2, 0.15, 0.06); } },
  });
})(globalThis.Diorama);
