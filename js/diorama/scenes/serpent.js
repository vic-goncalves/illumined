// Numbers 21:4-20. On the long way round Edom the people lose heart and speak against God and Moses. Fiery serpents
// come among them. They ask Moses to pray, and he is told to make a serpent and set it on a pole: whoever is bitten
// and looks at it lives. Then they go on, by Oboth and Zared and the gorge of the Arnon, to a well the princes dig
// with their staves while Israel sings, and up to the top of Pisgah.
// Its own: copper. Rust-red cliffs streaked with green ore, and a bronze serpent on a pole that climbs the whole
// frame above people lying at its foot. Then a gorge seen down its length, a well shown in section with the
// singers above and the water waiting under the ground, and a crest with the whole Salt Sea below it.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  const placeOf = (n) => (n <= 9 ? 'copper' : n <= 12 ? 'night' : n <= 15 ? 'arnon' : n <= 18 ? 'well' : 'pisgah');
  const SKIES = {
    glare: { cols: [0x9c8474, 0xc4a080, 0xdcb890, 0xecca9c, 0xf4d8ac], amb: [1.04, 0.92, 0.8] },
    fear: { cols: [0x542c34, 0x7c3c38, 0xa8543c, 0xcc7444, 0xe49854], amb: [0.78, 0.62, 0.6] },
    pray: { cols: [0x4c4858, 0x746470, 0xa08480, 0xc8a48c, 0xe0c09c], amb: [0.8, 0.74, 0.76] },
    live: { cols: [0x488c9c, 0x78acac, 0xb0ccb8, 0xe4dcb4, 0xf8e4b0], amb: [1.06, 1.0, 0.88] },
    camp: { cols: [0x0c1434, 0x14204c, 0x203060, 0x344474, 0x4c5c88], amb: [0.44, 0.48, 0.7] },
    rise: { cols: [0x30406c, 0x6c6890, 0xb88898, 0xf0ac84, 0xfcd890], amb: [0.8, 0.72, 0.74] },
    clear: { cols: [0x4888c0, 0x78acd0, 0xacccd8, 0xdce0d0, 0xf0e8cc], amb: [1.04, 1.0, 0.94] },
    spring: { cols: [0x5c98c0, 0x90bccc, 0xc4d8cc, 0xecE4c0, 0xfcecc0], amb: [1.06, 1.02, 0.92] },
    end: { cols: [0x4c5c98, 0x8c80ac, 0xd0a0a4, 0xf8c494, 0xffdca0], amb: [0.96, 0.84, 0.8] },
  };
  const skyOf = (n) => ({ 4: 'glare', 5: 'glare', 6: 'fear', 7: 'pray', 8: 'pray', 9: 'live', 10: 'camp', 11: 'rise', 12: 'camp', 13: 'clear', 14: 'clear', 15: 'end', 16: 'spring', 17: 'spring', 18: 'spring', 19: 'clear', 20: 'end' })[n];
  const MEN = ['shem', 'jabal', 'nahor', 'cainan', 'japheth', 'son'];

  // ================================================================ the copper cliffs (21:4-9)
  function paintCopper(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 92 - Math.exp(-(((x - 70) / 90) ** 2)) * 26 - Math.exp(-(((x - 500) / 110) ** 2)) * 34 + Math.floor(Math.sin(x / 34) * 2) * 5 + vnoise(x / 14, 0, 4001) * 8, cols: [0xd88058, 0xb45c44, 0x8c4038, 0x602c30], foot: 0xe09c70, grain: 24, strata: 9, light: -1, seed: 4002 });
    // green copper ore: thin seams along the beds of the rock, stained a little way down the face
    for (let x = 0; x < 560; x++) for (const [i, y0] of [128, 151, 172].entries()) { const rich = vnoise(x / 30, i * 9, 4005) - 0.5; if (rich < 0) continue; const y1 = y0 + Math.sin(x / 34 + i) * 4, len = 3 + rich * 60 * vnoise(x / 3, i, 4006); for (let j = 0; j < len; j++) if (bayer(x, Math.floor(y1) + j) < 0.95 - (j / len) * 0.8) L.put(x, Math.floor(y1) + j, j < 2 ? 0x7cb498 : j < 5 ? 0x5c8c7c : 0x74665c); }
    D.paintLand(L, { top: 0, line: (x) => 196 + Math.sin(x / 60) * 5, seed: 4003, cols: [0xdc9468, 0xcc8058, 0xb46c4c, 0x985844, 0x7c483c], marks: [['stone', 6, [0xf0b890, 0xa86450, 0x5c3434]], ['crack', 4, [0xe4a078, 0x944c3c, 0x643430]]] });
    return L;
  }
  function snake(f, t, i, x, y, k, col) { // a small burning serpent, moving
    const P = f.at(1, { reveal: k }).as(`serpent${i}`), dir = i % 2 ? 1 : -1;
    for (let j = 0; j < 24; j++) { const u = j / 24, sx = x - dir * j * 1.3, sy = y + Math.sin(j * 0.55 - t * 7 + i) * 2.6 * (0.4 + u); P.rect(sx, sy, 2, j < 20 ? 3 : 2, j % 5 === 0 ? 0xffd070 : col || 0xf0582c); }
    P.rect(x + (dir > 0 ? 1 : -3), y - 3, 5, 4, 0xfc7c38); P.put(x + dir * 3, y - 2, 0x2c1418);
  }
  function bronze(P, x, y0, y1, k) { // wound on its pole, the head raised above it
    const B = [0xffe49c, 0xe0a04c, 0xa86430, 0x643828], bottom = 188, top = y0 + 8;
    P.rect(x - 3, y0 + 14, 6, y1 - y0 - 14, 0x7c5440); P.rect(x - 3, y0 + 14, 2, y1 - y0 - 14, 0xb48460);
    const N = 420; for (let j = 0; j < N * k; j++) { const u = j / N, a = u * Math.PI * 7, sx = x + Math.sin(a) * (15 - u * 3), sy = bottom - u * (bottom - top - 12), front = Math.cos(a) > 0, w = 3 + Math.min(1, u * 5) * 4; if (!front) { P.rect(x + Math.sin(a) * (15 - u * 3) - (Math.abs(Math.sin(a)) < 0.25 ? 99999 : 2), sy + 1, 4, w - 1, B[3]); continue; } P.rect(sx - 2, sy, 5, w, B[2]); P.rect(sx - 2, sy, 5, w - 2, j % 9 < 2 ? B[2] : B[1]); P.rect(sx - 2, sy, 5, 2, B[0]); }
    if (k > 0.97) { for (let j = 0; j < 20; j++) { const u = j / 20, sx = x + 4 - Math.sin(u * 3.1) * 10, sy = top + 12 - j; P.rect(sx - 3, sy, 7, 3, j % 4 ? B[1] : B[2]); P.rect(sx - 3, sy, 2, 3, B[0]); } P.poly([[x - 16, top - 9], [x - 4, top - 14], [x + 7, top - 12], [x + 8, top - 5], [x - 4, top - 4]], B[1]); P.line(x - 14, top - 10, x + 5, top - 13, B[0], 2); P.rect(x - 7, top - 10, 2, 2, 0x3c2020); }
  }
  const POLE = 318;
  function copper(f, s, A, t, v, n) {
    f.camera(0); if (n === 6) D.overcast(f); else D.shine(f, n === 9 ? 330 : 140, n === 9 ? 62 : 28, { r: n === 9 ? 18 : 13, halo: 130, veil: n <= 5 ? 0.4 : 0 });
    f.layer(A.copper, 1, { x: -40 });
    const bitten = n >= 6, live = n === 9 ? s.track('live', v > 2.2 ? 1 : 0, 2.5) : s.track('live', 0, 0.6);
    // the people: a file, then a crowd against Moses, then the bitten on the ground (21:6)
    D.drawCrowd(f, s, A.mem, 'far', 10, (i) => { const down = bitten && i % 3 === 0 && !(n === 9 && v > 2.6 + i * 0.2); return { who: D.FOLK[(i * 3) % 16], x: n === 4 ? 40 + i * 46 : 30 + i * 30 + (i > 5 ? 130 : 0), y: 216 + (i % 3) * 5, scale: 2, dir: n === 4 ? 1 : n === 9 ? (i > 5 ? -1 : 1) : i > 5 ? -1 : 1, pose: n === 4 ? (i % 4 ? 'walk' : 'stand') : down ? 'lie' : n === 7 ? 'kneel' : 'stand', look: n === 4 || n === 7 ? 'down' : n === 9 ? 'up' : 'ahead', hold: n === 4 && i % 3 === 1 ? 'sack' : null, hand: n === 5 && i % 2 ? [8, -18] : n === 6 && !down ? [5, -19] : null }; }, { dur: 2.5 });
    const c = {}, at = (o) => ({ scale: 4, ...o });
    c.moses = at({ old: true, x: n === 4 ? 372 : n === 7 || n === 8 ? 262 : n === 9 ? 384 : 262, y: 252, dir: n === 5 || n === 6 || n === 9 ? -1 : 1, hold: n <= 6 ? 'staff' : null, pose: n === 7 && v > 2 ? 'kneel' : 'stand', look: n === 7 || n === 8 || n === 9 ? 'up' : n === 6 ? 'down' : 'ahead', hand: n === 7 ? [6, -20] : n === 8 ? [8, -16] : n === 9 ? [9, -22] : null });
    const rose = n === 9 && v > 3;
    c.first = at({ person: 'shem', x: 112, y: 256, dir: 1, pose: n === 6 || n === 8 || (n === 9 && !rose) ? 'lie' : n === 7 ? 'kneel' : 'stand', look: n === 9 ? 'up' : n === 4 || n === 7 ? 'down' : 'ahead', smile: rose, hand: n === 5 ? [9, -16] : rose ? [7, -20] : null });
    c.wife1 = at({ person: 'milcah', x: n === 6 || n === 8 || n === 9 ? 72 : 58, y: 262, dir: 1, pose: n === 6 || n === 7 || n === 8 || (n === 9 && !rose) ? 'kneel' : 'stand', look: n === 9 ? 'up' : n === 5 ? 'ahead' : 'down', smile: rose, hand: n === 5 ? [6, -20] : n === 8 || (n === 9 && !rose) ? [9, -5] : null });
    if (n !== 4) c.third = at({ person: 'nahor', x: 206, y: 262, dir: 1, pose: n === 6 || n === 7 ? 'kneel' : n === 8 ? 'lie' : n === 9 && !rose ? 'sit' : 'stand', look: n === 9 ? 'up' : 'down', smile: rose, hand: n === 5 ? [10, -13] : n === 6 ? [2, -4] : n === 9 ? [8, -20] : null });
    D.drawCast(f, s, A.mem, c, { moses: 372, first: 112, wife1: 58, third: 206 }, { walk: () => ({ pace: 60, max: 2.4 }), fade: 1, wind: 0.4 });
    const snakes = s.track('snakes', n >= 6 && n <= 8 ? 1 : 0, 1.6); if (snakes > 0.02) for (let i = 0; i < 11; i++) { const d = i % 2 ? 1 : -1, run = n === 6 ? clamp((v - i * 0.16) / 2, 0, 1) : 1; snake(f, t, i, Math.round(36 + i * 41 + d * (run * 26 - 26) + Math.sin(t * 0.5 + i) * 3), 226 + (i * 17) % 38, snakes * clamp(run * 3, 0, 1)); }
    if (n === 6) f.light(240, 236, 200, 0.4 * snakes, 1);
    const told = s.track('told', n === 8 ? 1 : 0, 2); if (told > 0.02) { bronze(f.at(1, { reveal: told * 0.5, shadow: false }).as('vision'), POLE, 78, 240, 1); f.light(POLE, 120, 130, 0.8 * told, 1); }
    const up = s.track('raised', n === 9 ? 1 : 0, 1.2); if (up > 0.02) { bronze(f.at(1, { reveal: up }).as('bronze'), POLE, 78, 250, 1); f.light(POLE, 110, 190, 0.7 * up, 1); for (let i = 0; i < 9; i++) f.at(1, { reveal: up }).ellipse(POLE - 16 + i * 4, 250 - (i % 3) * 3, 5, 3, i % 2 ? 0xa86c54 : 0xd09070); }
    A.live = live; A.up = up;
  }

  // ================================================================ camps by night, and towards the sunrise (21:10-12)
  function paintNight(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 150 - Math.exp(-(((x - 420) / 120) ** 2)) * 36 + vnoise(x / 28, 0, 4010) * 10, cols: [0x8c84a0, 0x6c6888, 0x504e70, 0x3c3c5c], foot: 0x9c90a4, grain: 30, light: 1, seed: 4011 });
    D.paintLand(L, { top: 0, line: 176, seed: 4012, cols: [0xb8a0a0, 0xa08c90, 0x887880, 0x70646e, 0x58505c], marks: [['stone', 6, [0xd0bcb8, 0x887880, 0x4c4454]], ['grass', 8, [0xa8a488, 0x787868, 0x4c5050]]] });
    return { L, tents: [0, 1, 2].map((r) => D.paintTent(k, { w: 30 + r * 14, h: 18 + r * 8, seed: 4013 + r, cols: [0xd0b49c, 0xa88c80, 0x7c6868, 0x544854] })) };
  }
  function night(f, s, A, t, v, n) {
    f.camera(s.track('ncam', (n - 11) * 26, 3)); const sun = s.track('sunup', n === 11 ? 1 : 0, 3);
    D.drawStars(f, t, A.stars, 1 - sun); if (sun > 0.02) D.shine(f, 400, Math.round(166 - sun * 72), { r: 16, halo: 140 }); else D.moon(f, n === 10 ? 110 : 330, 44, 11, n === 10 ? 0.3 : 0.75);
    f.layer(A.night.L, 1, { x: -40 });
    for (let i = 0; i < 17; i++) { const r = Math.floor(i / 6); D.place(f, A.night.tents[r], -20 + (i % 6) * 96 + r * 34 + (i * 17) % 22, 188 + r * 17 + (i % 2) * 4); }
    const P = f.at(1), fires = 1 - sun; for (let i = 0; i < 9; i++) { const x = 20 + (i * 109) % 436, y = 196 + (i % 4) * 12; if (fires > 0.05) { D.fire(P.as('fire'), t + i, x, y, 3, 8 * fires, fires); f.light(x, y - 6, 46, 0.75 * fires, 1); } }
    const walk = n === 11; D.drawCrowd(f, s, A.mem, 'campers', 9, (i) => ({ who: D.FOLK[(i * 5) % 16], x: (walk ? 130 : 96) + i * 30 + (i % 2) * 9, y: 250 + (i % 2) * 8, scale: 2, dir: 1, pose: walk ? 'walk' : n === 12 && i % 2 ? 'sit' : 'stand', hold: walk && i % 3 === 0 ? 'sack' : null }), { dur: 3 });
    f.light(230, 226, 190, 0.5 * fires, 1);
  }

  // ================================================================ the gorge of the Arnon, seen down its length (21:13-15)
  function paintArnon(k) {
    const L = k.layer(560, 270), mid = 292;
    D.paintRange(L, { ridge: (x) => 134 + vnoise(x / 18, 0, 4024) * 7, cols: [0xd8c8c4, 0xc4b4b8, 0xb0a4b0, 0x9c94a4], foot: 0xdcd0cc, grain: 20, light: -1, seed: 4025 });
    for (let y = 172; y < 270; y++) for (let x = 0; x < 560; x++) { const p = (y - 172) / 98, cx = mid + Math.sin(p * 6.5 + 0.6) * (4 + p * 24), w = 1.5 + p ** 1.5 * 30, d = x - cx; L.put(x, y, Math.abs(d) < w ? ((y * 2 + (d >> 2) + Math.floor(vnoise(x / 6, y / 2, 4026) * 6)) % 11 < 1 ? 0xb8d8d8 : mixc(0x8cb4bc, 0x3c7480, clamp(p + (Math.abs(d) / w) * 0.15, 0, 1))) : Math.abs(d) < w + 3 + p * 8 ? mixc(0xa8b48c, 0x64784c, p) : mixc(0xd8c0a4, 0xa88468, p + (vnoise(x / 7, y / 3, 4027) - 0.5) * 0.3)); }
    for (let i = 0; i < 6; i++) { // headland behind headland, the far ones pale
      const p = i / 5, haze = 1 - p, gap = 10 + p * p * 74, top = 128 - p * 20, foot = 180 + p * 92;
      for (let x = 0; x < 560; x++) { const side = x < mid ? -1 : 1, off = Math.abs(x - mid + Math.sin(i * 2.1) * 12) - gap - vnoise(i * 7, x / 9, 4020) * 7; if (off < 0) continue;
        const drop = Math.max(0, 1 - off / (70 + p * 110)), y0 = Math.floor((top + (side < 0 && i === 5 ? 62 : 0) + drop ** 1.8 * (foot - top) * 0.98) / 5) * 5 + vnoise(x / 15, i, 4021) * 5;
        for (let y = Math.floor(y0); y < (i === 5 ? 270 : foot + 4 + vnoise(x / 11, i, 4028) * 6); y++) { const band = Math.floor((y + vnoise(x / 40, i, 4022) * 8 + i * 5) / 7) % 5, lit = (side > 0 ? 0.28 : -0.05) + (vnoise(x / 6, y / 26, 4023 + i) - 0.5) * 0.5 - clamp((y - y0) / 160, 0, 0.35); let c = [0xd8a880, 0xc48c70, 0xe4c49c, 0xa87464, 0xb89080][band]; c = mixc(c, lit > 0 ? 0xfff0d0 : 0x44304c, Math.min(0.7, Math.abs(lit) + (lit > 0 ? 0 : 0.18)) + (bayer(x, y) - 0.5) * 0.08); L.put(x, y, mixc(c, 0xb8c0cc, haze * 0.62)); } }
    }
    return L;
  }
  function arnon(f, s, A, t, v, n) {
    f.camera(s.track('acam', n === 13 ? -8 : n === 14 ? 14 : 26, 5)); D.shine(f, n === 15 ? 262 : 110, n === 15 ? 104 : 30, { r: 13, halo: 110 }); f.layer(A.arnon, 1, { x: -40 });
    const glint = s.track('glint', n >= 14 ? 1 : 0, 3); if (glint > 0.02) { const P = f.at(1); for (let i = 0; i < 70 * glint; i++) { const y = 188 + h2(i, 41) * 80, w = (y - 176) * 0.7, x = 252 + (h2(i, 42) - 0.5) * w * 1.3; if ((t * 0.8 + h2(i, 43) * 3) % 3 < 1.2) P.glow(x, y, 0xe8fcff, 0.9); } f.light(254, 230, 110, 0.7 * glint, 1); }
    const ar = s.track('ar', n === 15 ? 1 : 0, 2.5); if (ar > 0.02) { const P = f.at(1, { reveal: ar }).as('town'); for (let i = 0; i < 13; i++) { const x = 366 + i * 8, h = 7 + h2(i, 44) * 8; P.rect(x, 116 - h, 8, h + 4, i % 2 ? 0xe8c498 : 0xc89c80); P.rect(x + 3, 116 - h + 4, 2, 2, 0x5c4048); } f.light(415, 110, 70, 0.5 * ar, 1); }
    D.drawCrowd(f, s, A.mem, 'rim', 8, (i) => ({ who: D.FOLK[(i * 3 + 1) % 16], x: 12 + i * 20 + (n - 13) * 6, y: 226 + (i % 2) * 6 + i * 1.5, scale: 2, dir: 1, pose: n === 13 ? 'walk' : 'stand', look: n === 14 ? 'down' : 'ahead', hand: (n === 14 && i === 7) || (n === 15 && i % 3 === 1) ? [9, -15] : null, hold: i % 4 === 0 ? 'staff' : null }), { dur: 3 });
  }

  // ================================================================ the well, in section (21:16-18)
  const GY = 154, WX = 254;
  function paintWell(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 118 + Math.sin(x / 50) * 6 + vnoise(x / 22, 0, 4030) * 6, cols: [0xd0c8a4, 0xb8ac8c, 0x9c9078, 0x807868], foot: 0xe8dcb8, grain: 24, light: -1, seed: 4031 });
    for (let x = 0; x < 560; x++) { const g = GY - 4 + Math.sin(x / 70) * 2; for (let y = Math.floor(g); y < 270; y++) { const d = y - g, w = d + Math.sin(x / 38) * 5 + vnoise(x / 24, y / 9, 4032) * 9; let c = d < 3 ? 0xf0dca8 : w < 24 ? 0xd4a874 : w < 48 ? 0xb88458 : w < 74 ? 0x9c6c50 : 0x745048; if (h2(x >> 1, y >> 1) > 0.988 && d > 8) c = 0xe0c4a0; L.put(x, y, mixc(c, 0x4c3440, clamp(d / 260, 0, 0.4) + (bayer(x, y) - 0.5) * 0.08)); } }
    for (let i = 0; i < 24; i++) { const x = h2(i, 45) * 560, y = 176 + h2(i, 46) * 70, r = 4 + h2(i, 47) * 8; L.ellipse(x, y, r * 1.4, r, (px, py) => (py < y - r * 0.3 ? 0xd8bc9c : px < x ? 0xb0947c : 0x84685c)); }
    return L;
  }
  function well(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 380, 26, { r: 12, halo: 90 }); f.layer(A.well, 1, { x: -40 });
    const P = f.at(1), dig = s.track('dig', n === 18 ? 1 : 0, 1.9), rise = s.track('rise', n === 18 && v > 1.7 ? 1 : 0, 1.6), stir = s.track('stir', n >= 17 ? 1 : 0, 2);
    // water asleep under the ground, and the shaft coming down to it
    for (let y = 222; y < 256; y++) { const w = 92 * Math.sqrt(Math.max(0, 1 - ((y - 239) / 17) ** 2)); for (let d = -Math.floor(w); d < w; d++) P.put(WX + d, y, (y + Math.round(Math.sin(d / 9 + t * (0.6 + stir * 2)) * (1 + stir * 2))) % 9 < 1 ? 0x9cdce0 : y < 228 ? 0x64b0c0 : 0x34788c); }
    const deep = GY - 3 + dig * 74; for (let y = GY - 3; y < deep; y++) { const w = 17 + Math.sin(y / 5) * 2, wet = y > 228 - rise * 66; for (let d = -Math.floor(w); d < w; d++) P.put(WX + d, y, wet ? (d < -w + 4 ? 0xa8e4e8 : (y + (d >> 2)) % 7 < 1 ? 0xb4ecec : 0x4c9cb0) : d < -w + 4 ? 0x5c3c3c : 0x3c2830); }
    if (rise > 0.3) for (let i = 0; i < 46; i++) { const a = (t * 1.1 + h2(i, 48)) % 1, dx = (h2(i, 49) - 0.5) * 52; P.glow(WX + dx * a, 164 - Math.sin(a * Math.PI) * (30 + h2(i, 50) * 20) * rise, i % 3 ? 0xb4ecf4 : 0xffffff, 0.95); }
    f.light(WX, 236, 130, 0.35 + 0.5 * stir, 1); if (rise > 0.05) f.light(WX, 156, 130, 0.6 * rise, 1);
    const sing = n >= 17; D.drawCrowd(f, s, A.mem, 'singers', 14, (i) => { const left = i % 2 === 0, r = Math.floor(i / 2); return { who: D.FOLK[i], x: WX + (left ? -1 : 1) * ((n === 16 ? 114 : 106) + r * 20), y: GY + (r % 2) * 5, scale: 2, dir: left ? 1 : -1, look: sing && (i + Math.floor(t)) % 3 === 0 ? 'up' : 'ahead', smile: sing, hand: sing && i % 3 !== 1 ? [6, -17 - Math.round(Math.sin(t * 2.4 + i) * 2)] : null }; }, { dur: 2.5 });
    const c = { moses: { old: true, x: WX - 82, y: GY + 6, scale: 2, dir: 1, hold: n < 18 ? 'staff' : null, look: n === 16 && v < 2.5 ? 'up' : 'ahead', hand: n === 18 ? [9, -15] : null } };
    for (let i = 0; i < 4; i++) c[`prince${i}`] = { person: MEN[i], turban: [0xf0e4cc, 0xc8b08c], x: WX + [-36, 36, -24, 26][i] + (n === 16 ? [-14, 14, -10, 10][i] : 0), y: GY + (i > 1 ? 7 : 2), scale: 2, dir: i % 2 ? -1 : 1, hold: 'staff', look: n === 18 ? 'down' : 'ahead', pose: n === 18 && v < 2.4 ? 'work' : 'stand', smile: n === 18 && v > 2.4 };
    D.drawCast(f, s, A.mem, c, { moses: WX - 82, prince0: WX - 50, prince1: WX + 50, prince2: WX - 34, prince3: WX + 36 }, { walk: () => ({ pace: 30, max: 2 }), wind: 0.4 });
  }

  // ================================================================ up through Moab to the top of Pisgah (21:19-20)
  function paintPisgah(k) {
    const far = k.layer(560, 270), near = k.layer(620, 270), crest = (x) => 236 - Math.exp(-(((x - 210) / 110) ** 2)) * 32 + vnoise(x / 16, 0, 4043) * 8;
    D.paintRange(far, { ridge: (x) => 128 + Math.sin(x / 60) * 5 + vnoise(x / 20, 0, 4040) * 7, cols: [0xd8b0a8, 0xb890a0, 0x987894, 0x7c6484], foot: 0xe8c4b0, grain: 20, light: -1, seed: 4041 });
    for (let y = 156; y < 270; y++) for (let x = 0; x < 560; x++) { const shoreA = 158 + Math.sin(x / 45) * 3, shoreB = 192 + Math.sin(x / 60 + 1) * 8 - (x - 280) * 0.05; if (y < shoreA) continue; far.put(x, y, y < shoreB ? mixc(0xb8d0d4, 0x6c9cb8, (y - shoreA) / 40 + (bayer(x, y) - 0.5) * 0.2) : y < shoreB + 2 ? 0xf8ecd8 : mixc(0xe4c49c, 0xac8878, (y - shoreB) / 60 + (vnoise(x / 30, y / 4, 4042) - 0.5) * 0.35 + (bayer(x, y) - 0.5) * 0.1)); }
    D.paintLand(near, { top: 0, line: crest, seed: 4044, cols: [0xd8ac80, 0xb88c6c, 0x98705c, 0x7c5850, 0x604448], marks: [['stone', 7, [0xe8c8a4, 0x9c7464, 0x50383c]], ['grass', 6, [0xb8a880, 0x847458, 0x584c44]]] });
    return { far, near, crest };
  }
  function pisgah(f, s, A, t, v, n) {
    f.camera(s.track('pcam', n === 19 ? 0 : 22, 4)); D.shine(f, n === 19 ? 110 : 370, n === 19 ? 30 : 100, { r: n === 19 ? 12 : 16, halo: 130 });
    f.layer(A.pisgah.far, 0.4, { x: -30 }); f.layer(A.pisgah.near, 1, { x: -30 });
    if (n === 20) { const P = f.at(0.4); for (let i = 0; i < 50; i++) if ((t * 0.7 + h2(i, 51) * 3) % 3 < 1) P.glow(260 + h2(i, 52) * 200, 163 + h2(i, 53) * 22, 0xffe8c0, 0.8); }
    const feet = (x) => Math.round(A.pisgah.crest(x + 30) + 5);
    D.drawCrowd(f, s, A.mem, 'climbers', 11, (i) => { const x = n === 19 ? 24 + i * 21 : 40 + i * 19; return { who: D.FOLK[(i * 7 + 2) % 16], x, y: feet(x), scale: 2, dir: 1, pose: n === 19 ? 'walk' : 'stand', hold: i % 4 === 1 ? 'sack' : null, look: 'ahead' }; }, { dur: 3 });
    const x = n === 19 ? 266 : 262; D.drawCast(f, s, A.mem, { moses: { old: true, x, y: feet(x) + 6, scale: 3, dir: 1, hold: 'staff', hand: null, look: 'ahead' } }, { moses: 262 }, { wind: 0.4 });
  }

  D.scene({
    id: 'serpent',
    textArea: 'top',
    verses: {
      '21:4': 'A long weary file goes the far way round Edom, under rust-red cliffs streaked green with copper.',
      '21:5': 'They stop and turn on Moses: why have you brought us up to die here? We loathe this bread.',
      '21:6': 'Burning serpents pour out over the stones, and people fall.',
      '21:7': 'We have sinned, they say on their knees; pray for us. And Moses kneels and prays.',
      '21:8': 'The shape of a serpent on a pole stands in the light: everyone who is bitten and looks at it will live.',
      '21:9': 'Moses raises a serpent of bronze over the camp. The bitten lift their eyes to it, and get up.',
      '21:10': 'They move on, and their fires burn that night at Oboth.',
      '21:11': 'They walk toward the sunrise, through the wilderness east of Moab.',
      '21:12': 'Another night’s camp, in the valley of Zared.',
      '21:13': 'They come out on the rim of the Arnon, a gorge between Moab and the Amorites.',
      '21:14': 'Far below, light runs along the brooks of the Arnon, as the book of the wars of the LORD tells.',
      '21:15': 'The stream winds down toward the houses of Ar, on Moab’s border.',
      '21:16': 'At Beer the people gather, and water lies hidden under the ground at their feet: I will give them water.',
      '21:17': 'Israel sings: spring up, O well! And the dark water stirs.',
      '21:18': 'The princes dig with their staves, down and down, and the water leaps up to them.',
      '21:19': 'On again, climbing from camp to camp through Moab.',
      '21:20': 'They stand on the top of Pisgah, with the Salt Sea and the wilderness spread out below.',
    },
    setup(k) { return { mem: {}, copper: paintCopper(k), night: paintNight(k), arnon: paintArnon(k), well: paintWell(k), pisgah: paintPisgah(k), stars: D.makeStars(170, 520, 160) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { copper: 170, night: 170, arnon: 130, well: 120, pisgah: 140 }[where], n === 6 ? 1.6 : 2.5);
      f.haze = 0.1; f.wash = 0.45; A.live = A.up = 0;
      ({ copper, night, arnon, well, pisgah })[where](f, s, A, t, v, n);
      A.where = where; A.n = n;
    },
    post(f, s, A) {
      const t = s.now;
      if (A.where === 'copper' && A.n <= 5) D.haze(f, t * 2, 170, 230, 0xe8b088, 0.4, 1);
      if (A.up > 0.02) D.particles(t, 0.14, 3.5, (i, age, u) => { const a = Math.sin(u * Math.PI) * 0.8 * A.up; f.add(POLE + (h2(i, 54) - 0.5) * 70, 200 - age * 30 - h2(i, 55) * 30, a, a * 0.75, a * 0.35); });
      if (A.where === 'arnon') D.haze(f, t, 130, 190, 0xc8d0dc, 0.3, 0.6);
    },
  });
})(globalThis.Diorama);
