// Judges 7. Thirty-two thousand men camp with Gideon by the spring of Harod, and the LORD says they are too many. The
// fearful go home, then all who kneel to drink, until three hundred are left. By night Gideon creeps down to the
// camp of Midian and hears a man tell a dream of a barley loaf. Then three companies with trumpets and lamps hidden
// in jars stand round the camp, break the jars and shout, and the whole host runs.
// Its own: a valley at night seen from above, black tents and small fires as far as the hills, and a ring of three
// hundred lights that opens round it all at once. By day the opposite: a green pool under a cliff, near enough to see
// who kneels to drink and who lifts the water in his hand.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  const placeOf = (n) => (n <= 8 ? 'spring' : n === 12 || (n >= 19 && n <= 22) ? 'valley' : n === 13 || n === 14 ? 'tent' : n <= 18 ? 'slope' : 'fords');
  const SKIES = {
    morn: { cols: [0x5890bc, 0x8cb4c8, 0xc0d0c4, 0xe8dcb8, 0xf8e8c0], amb: [1.0, 0.98, 0.9] },
    after: { cols: [0x4c7cac, 0x88a4b8, 0xc8c4ac, 0xf0d49c, 0xfce0a8], amb: [1.02, 0.94, 0.84] },
    night: { cols: [0x080c24, 0x0c1434, 0x142048, 0x1e2e58, 0x2c4068], amb: [0.34, 0.38, 0.6] },
    fire: { cols: [0x100c28, 0x201638, 0x3c2448, 0x643850, 0x8c5050], amb: [0.4, 0.34, 0.48] },
    dawn: { cols: [0x34406c, 0x6c688c, 0xb8889c, 0xf0ac8c, 0xfcd498], amb: [0.84, 0.76, 0.78] },
    day: { cols: [0x5898c0, 0x90b8c8, 0xc8d4c4, 0xf0e0b8, 0xfcecc4], amb: [1.04, 0.98, 0.9] },
  };
  const skyOf = (n) => (n <= 4 ? 'morn' : n <= 8 ? 'after' : n <= 19 ? 'night' : n <= 22 ? 'fire' : n === 23 ? 'dawn' : 'day');

  // ================================================================ the spring of Harod, under its cliff (7:1-8)
  function paintSpring(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 116 + Math.sin(x / 60) * 8 + vnoise(x / 22, 0, 4301) * 9, cols: [0xb8c4a4, 0x9cac90, 0x80907c, 0x68786c], foot: 0xd8dcb8, grain: 24, light: -1, seed: 4302 });
    D.paintLand(L, { top: 0, line: 150, seed: 4303, cols: [0xc8d090, 0xb0bc78, 0x96a464, 0x7c8a54, 0x667246], marks: [['grass', 9, [0xe0e4a4, 0x9cac6c, 0x5c6c44]], ['stone', 3, [0xf0e8d4, 0xb4ac98, 0x747064]]] });
    D.paintRange(L, { ridge: (x) => 42 + Math.max(0, x - 150) * 0.5 + Math.max(0, x - 262) * 2.2 + vnoise(x / 15, 0, 4305) * 16, cols: [0xece0c4, 0xc8b89c, 0xa09480, 0x786f68], foot: 0xc8c49c, grain: 28, strata: 12, light: 1, seed: 4306 }); // the cliff of Gilboa
    for (let y = 130; y < 200; y++) for (let x = 90; x < 220; x++) { const cave = Math.hypot((x - 150) / 50, (y - 196) / 56) + vnoise(x / 8, y / 8, 4307) * 0.14; if (cave < 1) L.put(x, y, mixc(0x1c2830, 0x485450, clamp(cave ** 3, 0, 1))); } // the cave the spring comes out of
    D.paintLand(L, { top: 0, line: (x) => 192 - clamp((x - 270) / 40, 0, 1) * 42, seed: 4303, cols: [0xc8d090, 0xb0bc78, 0x96a464, 0x7c8a54, 0x667246], marks: [['grass', 9, [0xe0e4a4, 0x9cac6c, 0x5c6c44]], ['stone', 3, [0xf0e8d4, 0xb4ac98, 0x747064]]] });
    for (let y = 192; y < 226; y++) for (let x = 0; x < 560; x++) { const e = 1 - ((y - 209) / 17) ** 2, x0 = 96 - 40 * Math.sqrt(Math.max(0, e)) + vnoise(1, y / 4, 4309) * 8, x1 = 420 + 90 * Math.sqrt(Math.max(0, e)); if (x < x0 || x > x1) continue; const st = vnoise(x / 30, y / 2, 4310); L.put(x, y, y < 195 ? 0x5c6c58 : st > 0.74 ? 0xc4e4d4 : mixc(0x84bcac, 0x3c7c7c, clamp((y - 192) / 34 + (st - 0.5) * 0.4, 0, 1))); }
    return L;
  }
  function spring(f, s, A, t, v, n) {
    f.camera(s.track('scam', n <= 4 ? 0 : 24, 4)); D.shine(f, 370, n <= 4 ? 40 : 58, { r: 13, halo: 120 }); f.layer(A.spring, 1, { x: -40 }); f.water(40, 196, 480, 226, 193, 1);
    const P = f.at(1), c = { gideon: { x: n >= 5 ? 116 : 96, y: 254, scale: 4, dir: 1, look: n === 2 || n === 4 || n === 7 ? 'up' : 'ahead', hold: n === 1 ? 'staff' : null, hand: { 3: [9, -20], 5: [9, -15], 7: [4, -14], 8: [8, -13] }[n] || null } };
    // the host: the fearful leave, then those who knelt; three hundred stay
    D.drawCrowd(f, s, A.mem, 'host', 26, (i) => { const lap = i % 5 === 2, fear = i >= 14, who = D.FOLK[(i * 2) % 16], r = i % 2;
      if (n <= 2) return { who, x: 176 + (i % 13) * 23 + r * 7, y: i < 13 ? 190 : 240 + r * 9, scale: 2, dir: -1, hold: i % 4 === 0 ? 'staff' : null };
      if (n === 3) return fear ? { who, x: 330 + (i - 14) * 15, y: 178 + r * 6, scale: 1, dir: 1, pose: 'walk', look: 'down' } : { who, x: 186 + i * 22, y: 240 + r * 9, scale: 2, dir: -1 };
      if (fear) return null;
      if (n === 4) return { who, x: 176 + i * 21, y: 238 + r * 9, scale: 2, dir: r ? 1 : -1, pose: 'walk' };
      if (n <= 6) return { who, x: 172 + i * 22, y: 232 + r * 5, scale: 2, dir: i % 3 ? 1 : -1, pose: lap ? 'stand' : 'kneel', look: lap ? 'ahead' : 'down', hand: lap ? [4, (t + i) % 1.8 < 1.1 ? -19 : -10] : [6, -2] };
      return lap ? { who, x: 200 + i * 9, y: 246, scale: 3, dir: -1, hold: null, hand: n === 8 ? [6, -13] : null } : { who, x: n === 7 ? 300 + i * 11 : 390 + i * 9, y: 178 + r * 5, scale: 1, dir: 1, pose: 'walk' }; }, { dur: 3, fade: 1.2 });
    if (n === 5 || n === 6) f.light(260, 214, 160, 0.35, 1);
    if (n === 6 || n === 7) for (const i of [2, 7, 12]) f.light(n === 6 ? 172 + i * 22 : 200 + i * 9, 200, 46, 0.8, 1);
    D.drawCast(f, s, A.mem, c, { gideon: 96 }, { wind: 0.4 });
    if (n === 2 || n === 4 || n === 7) f.light(c.gideon.x, 190, 90, 0.7, 1);
    if (n === 8) for (const i of [2, 7, 12]) { const x = 200 + i * 9, H = P.as('horns'); H.line(x - 14, 206, x - 24, 200, 0xe8d8b0, 3); H.line(x - 24, 200, x - 28, 193, 0xb89464, 3); }
  }

  // ================================================================ the hillside by night (7:9-11, 15-18)
  function paintSlope(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 124 - Math.exp(-(((x - 420) / 100) ** 2)) * 34 + vnoise(x / 26, 0, 4320) * 9, cols: [0x7080a8, 0x54648c, 0x3f4c74, 0x303a5c], foot: 0x7c8cac, grain: 26, light: -1, seed: 4321 });
    D.paintLand(L, { top: 0, line: (x) => 178 + (x - 280) * 0.13 + Math.sin(x / 50) * 4, seed: 4322, cols: [0x9ca4a0, 0x848e90, 0x6c7880, 0x58626c, 0x464e5a], marks: [['grass', 14, [0xb8c0ac, 0x7c8888, 0x444c54]], ['stone', 7, [0xd0d4d4, 0x8c949c, 0x4c5460]]] });
    return L;
  }
  const jar = (P, x, y, lit) => { P.ellipse(x, y, 7, 9, (px, py) => (px < x - 2 ? 0xd8946c : px < x + 3 ? 0xb06c4c : 0x7c4838)); P.rect(x - 4, y - 12, 8, 4, 0xc08058); if (lit) { P.glow(x - 1, y - 12, 0xffd070, 1); P.glow(x + 1, y - 13, 0xffe8a0, 1); P.glow(x, y - 12, 0xfff0b0, 1); } };
  function slope(f, s, A, t, v, n) {
    const low = n === 11; f.camera(s.track('slcam', low ? 40 : n >= 15 ? 0 : 16, 3)); D.overcast(f); D.drawStars(f, t, A.stars, 1); D.moon(f, 96, 42, 12, 0.22); f.layer(A.slope, 1, { x: -40 });
    const P = f.at(1), glow = s.track('campglow', low ? 1 : 0.6, 3); for (let i = 0; i < 30; i++) { const x = 330 + h2(i, 11) * 190, y = 158 + (x - 330) * 0.1 + h2(i, 12) * 10; if (h2(i, Math.floor(t * 3 + i)) > 0.12) P.glow(x, y, i % 3 ? 0xf89848 : 0xffd080, glow); } f.light(430, 166, 90, 0.6 * glow, 1);
    const c = {}; c.gideon = { x: low ? 268 : n >= 15 ? 150 : 176, y: n >= 15 ? 250 : low ? 246 : 244, scale: 4, dir: 1, pose: n === 9 && v < 1.4 ? 'lie' : (n === 15 && v < 3) || (low && v > 2.4) ? 'kneel' : 'stand', look: n === 9 || n === 15 ? 'up' : 'ahead', hand: { 10: [9, -12], 15: v < 3 ? [6, -18] : [9, -21], 16: [10, -13], 17: [3, -16], 18: [7, -20] }[n] || null };
    if (n <= 11) c.phurah = { person: 'son', x: low ? 208 : n === 10 ? 236 : 262, y: low ? 256 : 252, scale: 4, dir: n === 10 ? -1 : low ? 1 : -1, pose: n === 9 ? 'lie' : low && v > 2.4 ? 'kneel' : 'stand', blink: n === 9 };
    f.light(low ? 240 : n >= 15 ? 270 : 200, 200, 150, 0.95, 1); if (n >= 15) f.light(150, 196, 90, 0.8, 1);
    if (n >= 15) { D.drawCrowd(f, s, A.mem, 'three', 14, (i) => ({ who: D.FOLK[(i * 2) % 16], x: 214 + (i % 7) * 36 + (i > 6 ? 16 : 0), y: 212 + (i > 6 ? 34 : 0) + (i % 2) * 5, scale: 3, dir: -1, pose: n === 15 && v < 3 ? 'sit' : 'stand', look: 'ahead', hand: n >= 16 ? (n === 18 && i % 2 ? [5, -20] : [7, -12]) : null }), { dur: 2, fade: 0.9 });
      const gear = s.track('gear', n >= 16 && n <= 18 ? 1 : 0, 1.2); if (gear > 0.02) { const Q = f.at(1, { reveal: gear }).as('jars'); for (let i = 0; i < 14; i++) { const x = 214 + (i % 7) * 36 + (i > 6 ? 16 : 0) - 21, y = 212 + (i > 6 ? 34 : 0) + (i % 2) * 5 - 32; jar(Q, x, y, true); if (i % 3 === 0) f.light(x, y - 12, 38, 0.8 * gear, 1); } } }
    if (n >= 16) { const H = P.as('horn'), y = n === 18 ? 170 : 200; H.line(178, y + 6, 190, y + 2, 0xf0e0b8, 4); H.line(190, y + 2, 198, y - 8, 0xc09c68, 5); }
    D.drawCast(f, s, A.mem, c, { gideon: 176, phurah: 262 }, { walk: () => ({ pace: 60, max: 2.2 }), fade: 1, wind: 0.3 });
  }

  // ================================================================ the camp in the valley, from above (7:12, 19-22)
  function paintValley(k) {
    const L = k.layer(560, 270), crest = k.layer(560, 90);
    D.paintRange(L, { ridge: (x) => 82 - Math.exp(-(((x - 360) / 80) ** 2)) * 28 + vnoise(x / 24, 0, 4330) * 10, cols: [0x7484ac, 0x586890, 0x424f78, 0x323c60], foot: 0x7c88a8, grain: 22, light: -1, seed: 4331 });
    D.paintLand(L, { top: 0, line: 104, seed: 4332, cols: [0x7c8894, 0x707c88, 0x646f7c, 0x58626f, 0x4c5562], marks: [['grass', 4, [0x98a4a0, 0x6c7880, 0x444c58]]] });
    const spots = []; for (let i = 0; i < 330; i++) { const p = h2(i, 21), y = 110 + p ** 1.25 * 112, x = h2(i, 22) * 560, z = (y - 100) / 122; spots.push([x, y, z, i]); }
    spots.sort((a, b) => a[1] - b[1]);
    for (const [x, y, z, i] of spots) { const w = 5 + z * 21, h = 3 + z * 11; if (i % 6 === 5) { // camels lying among them, without number
      const c = 0xa48c7c; L.ellipse(x, y - h * 0.4, w * 0.36, h * 0.36, c); L.ellipse(x, y - h * 0.75, w * 0.13, h * 0.26, 0xc0a890); L.line(x + w * 0.34, y - h * 0.4, x + w * 0.5, y - h * 0.95, c, Math.max(1, z * 2)); L.rect(x + w * 0.46, y - h * 1.05, Math.max(2, w * 0.2), Math.max(1, h * 0.18), 0xc0a890); continue; }
      L.poly([[x - w / 2, y], [x - w * 0.38, y - h * 0.75], [x, y - h], [x + w * 0.38, y - h * 0.7], [x + w / 2, y]], (px, py) => (py < y - h * 0.72 + Math.abs(px - x) * 0.12 ? 0x6c6470 : px < x - w * 0.1 ? 0x4c4654 : 0x383444)); L.rect(x - w * 0.12, y - h * 0.5, w * 0.24, h * 0.5, i % 4 ? 0x1c1a28 : 0xd88c4c); }
    for (let x = 0; x < 560; x++) { const top = 34 - Math.exp(-(((x - 100) / 110) ** 2)) * 26 + vnoise(x / 14, 0, 4333) * 7; for (let y = Math.floor(top); y < 90; y++) crest.put(x, y, y < top + 2 ? 0x8894a4 : mixc(0x4c5668, 0x282e40, clamp((y - top) / 40 + (vnoise(x / 9, y / 4, 4334) - 0.5) * 0.5, 0, 1))); }
    return { L, crest };
  }
  const RINGN = 100, ring = (i) => { const a = (i / RINGN) * Math.PI * 2, w = 1 + (h2(i, 23) - 0.5) * 0.05; return [240 + Math.cos(a) * 226 * w, 162 + Math.sin(a) * 58 * w]; };
  function valley(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, n === 12 || n === 19 ? 1 : 0.6); f.layer(A.valley.L, 1, { x: -40 });
    const P = f.at(1), broke = n >= 20 && !(n === 20 && v < 0.7), rush = s.track('rush', n >= 21 ? 1 : 0, 2);
    for (let i = 0; i < 26; i++) { const x = h2(i, 24) * 470, y = 116 + h2(i, 25) * 98, r = (y - 90) / 60; D.fire(P.as('fire'), t + i, x, y, Math.max(1, Math.round(r)), 2 + r * 3, 1); if (i % 2 === 0) f.light(x, y, 24 + r * 12, 0.8, 1); }
    // the three companies, first only their shapes with a spark in a jar, then all at once the lamps (7:20)
    const stand = s.track('stand', n >= 19 ? 1 : 0, 2), open = s.track('open', broke ? 1 : 0, 0.6);
    if (stand > 0.02) { for (let i = 0; i < RINGN; i++) { const [x, y] = ring(i), z = (y - 100) / 120, h = Math.round(6 + z * 9), Q = P.as('companies'); if (h2(i, 26) > stand) continue; Q.rect(x, y - h, 2 + Math.round(z), h, 0x5c5064); Q.rect(x, y - h - 2, 2 + Math.round(z), 2, 0x98786c);
      if (open < 0.05) { if (i % 3 === 0) P.glow(x + 3, y - h * 0.6, 0xc87838, 0.8); continue; }
      const r = Math.round((1.6 + z * 2.6) * open), fl = Math.floor(t * 9 + i * 3) % 3; for (let dy = -r - fl; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.abs(dx) + Math.abs(dy) * 0.7 <= r) P.glow(x + 4 + dx, y - h - 2 + dy, dy > 0 ? 0xffe8a0 : 0xffa848, 1); if (i % 7 === 0) f.light(x, y - h, 34 + z * 24, 0.7 * open, 1); } }
    // the host runs, away east toward the Jordan (7:21-22)
    if (rush > 0.02) for (let i = 0; i < 150; i++) { const y0 = 118 + h2(i, 27) * 90, z = (y0 - 100) / 120, go = (h2(i, 28) + t * (0.05 + h2(i, 29) * 0.06)) % 1, x = go * 560 - 40, y = y0 - go * 16 * (y0 > 170 ? 1 : 0) + Math.sin(go * 40 + i) * 2, h = 3 + Math.round(z * 6); if (h2(i, 30) > rush) continue; const Q = x > 6 && x < 470 ? P.as('midian') : P; Q.rect(x, y - h, 1 + Math.round(z), h, [0xb87c68, 0x8c6880, 0xc8a078][i % 3]); Q.rect(x, y - h - 1 - Math.round(z), 1 + Math.round(z), 1 + Math.round(z), 0xd8a888); if (n === 22 && i % 11 === 0 && Math.floor(t * 4 + i) % 3 === 0) { P.glow(x + 2, y - h, 0xffffff, 1); P.glow(x + 3, y - h - 1, 0xffffff, 1); } }
    f.layer(A.valley.crest, 1, { x: -40, y: 186 });
    const top = (x) => 186 + 34 - Math.exp(-(((x + 40 - 100) / 110) ** 2)) * 26 + 5;
    const c = { vgideon: { person: 'gideon', x: 62, y: Math.round(top(62)) + 6, scale: 2, dir: 1, pose: n === 12 ? 'kneel' : 'stand', hand: n >= 20 ? [7, -21] : n === 19 ? [5, -14] : null }, vphurah: { person: 'son', x: 28, y: Math.round(top(28)) + 8, scale: 2, dir: 1, pose: n === 12 ? 'kneel' : 'stand', hand: n >= 20 ? [6, -20] : null } };
    D.drawCast(f, s, A.mem, c, { vgideon: 62, vphurah: 28 }, { wind: 0.3 }); f.light(48, 190, 60, 0.7, 1);
    if (n >= 20 && open > 0.1) { D.fire(P.as('lamp'), t, 80, 178, 3, 10 * open, open); f.light(80, 172, 90, 1 * open, 1); }
    A.open = open; A.since = broke ? v : 0;
  }

  // ================================================================ at the edge of the camp: the dream (7:13-14)
  function paintTent(k) {
    const L = k.layer(520, 270), near = k.layer(520, 110);
    D.paintLand(L, { top: 0, line: 176, seed: 4340, cols: [0xa08c80, 0x8c7870, 0x786660, 0x645450, 0x524444], marks: [['stone', 5, [0xc0aca0, 0x84746c, 0x4c4044]]] });
    for (let y = 70; y < 214; y++) for (let x = 0; x < 520; x++) { const eave = 104 + Math.abs(x - 330) * 0.17 + Math.sin(x / 30) * 3, roof = 72 + Math.abs(x - 330) * 0.2; if (x < 150 || x > 512 || y < roof) continue; if (y < eave) L.put(x, y, y < roof + 2 ? 0xa88478 : (x + y) % 17 < 2 ? 0x4c343c : Math.floor((y - roof) / 7) % 3 === 1 ? 0x8c4040 : 0x6c4c4c); else if (y < 196) L.put(x, y, (x % 74 < 3) ? 0x9c7450 : mixc(0x74504c, 0x3c2830, clamp(vnoise(x / 14, y / 30, 4341) * 0.9 + (bayer(x, y) - 0.5) * 0.15, 0, 1))); } // goat hair, striped red
    for (let x = 0; x < 520; x++) { const top = 58 + (x > 210 ? (x - 210) * 0.4 : 0) + vnoise(x / 13, 0, 4342) * 16; for (let y = Math.floor(top); y < 110; y++) near.put(x, y, y < top + 2 ? 0x6c7488 : mixc(0x3c4256, 0x1c2030, clamp((y - top) / 40, 0, 1))); }
    return { L, near };
  }
  function tent(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 0.9); f.layer(A.tent.L, 1, { x: -20 }); const P = f.at(1);
    D.fire(P.as('fire'), t, 300, 226, 12, 22, 1); f.light(300, 200, 210, 1.15, 1); for (let i = 0; i < 9; i++) P.ellipse(300 + (i - 4) * 6, 228 + (i % 2) * 2, 4, 3, i % 2 ? 0x8c7c78 : 0x5c5054);
    const lit = n === 14; D.drawCast(f, s, A.mem, { teller: { person: 'philistine', x: 236, y: 232, scale: 4, dir: 1, pose: 'sit', look: lit ? 'ahead' : 'ahead', hand: n === 13 ? (v % 3 < 1.8 ? [8, -18] : [9, -11]) : [3, -8] }, fellow: { person: 'phichol', x: 376, y: 236, scale: 4, dir: -1, pose: lit && v > 1 ? 'stand' : 'sit', hand: lit ? [9, -19] : null, look: 'ahead' } }, { teller: 236, fellow: 376 }, { wind: 0 });
    // the dream on the tent wall: a round loaf rolls in, and a tent goes over (7:13)
    const dream = s.track('dream', n === 13 ? 1 : 0, 1); if (dream > 0.02) { const V = f.at(1, { reveal: dream * 0.9, shadow: false }).as('vision'), roll = clamp((v - 0.8) / 2.4, 0, 1), lx = 200 + roll * 96, ly = 150 - Math.abs(Math.sin(roll * 9)) * 9, tip = clamp((v - 3) / 1, 0, 1); V.ellipse(lx, ly, 13, 13, (x, y) => { const a = Math.atan2(y - ly, x - lx) - roll * 9, d = Math.hypot(x - lx, y - ly); return d > 11 ? 0xa87038 : Math.abs(Math.sin(a * 2)) < 0.2 ? 0xb88040 : 0xf0c878; }); const h = 34 * (1 - tip), k = tip * 24; V.poly([[322, 164], [336 + k, 164 - h * 0.8 - 3], [352 + k, 164 - h - 4], [370 + k, 164 - h * 0.7 - 3], [384 + k, 164]], (x, y) => ((x + y) % 9 < 3 ? 0xd8a080 : 0xb87060)); f.light(300, 140, 90, 0.4 * dream, 1); }
    const sword = s.track('sword', lit ? 1 : 0, 1.4); if (sword > 0.02) { const V = f.at(1, { reveal: sword * 0.9, shadow: false }).as('sword'); V.rect(298, 106, 5, 52, 0xf8ecd0); V.rect(298, 106, 2, 52, 0xffffff); V.poly([[298, 106], [303, 106], [300.5, 98]], 0xffffff); V.rect(290, 158, 21, 4, 0xd8a850); V.rect(298, 162, 5, 11, 0x8c5c40); f.light(300, 130, 70, 0.5 * sword, 1); }
    f.layer(A.tent.near, 1, { x: -20, y: 160 });
    const G = f.at(1); for (const [w, x, y] of [['son', 38, 262], ['gideon', 92, 264]]) D.person(D.scaled(G, x, y, 4), x, y, { who: w, dir: 1, pose: 'kneel', look: 'ahead', smile: w === 'gideon' && lit && v > 2, hand: w === 'gideon' ? [5, -10] : null, blink: ((t + x) % 4.6) < 0.12 }); f.light(96, 206, 80, 0.8, 1);
  }

  // ================================================================ the pursuit to the Jordan (7:23-25)
  function paintFords(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 104 + Math.sin(x / 50) * 9 + vnoise(x / 20, 0, 4350) * 12, cols: [0xd4b4a8, 0xb49498, 0x907888, 0x705f76], foot: 0xe8d0b8, grain: 24, light: 1, seed: 4351 });
    D.paintLand(L, { top: 0, line: 144, seed: 4352, cols: [0xd0c890, 0xbab47c, 0xa09c68, 0x868456, 0x6e6c48], marks: [['grass', 16, [0xe0dca4, 0xa4a46c, 0x606448]], ['stone', 3, [0xf0e8d8, 0xb8ac9c, 0x74706c]]], over: (x, wy) => { const c = 250 + (wy - 144) * 1.5 + Math.sin(wy / 14) * 22, w = 8 + (wy - 144) * 0.62, d = Math.abs(x - c); return d < w ? (vnoise(x / 16, wy / 2, 4353) > 0.7 ? 0xd0e4dc : mixc(0x8cb4b4, 0x4c7c88, (wy - 144) / 126)) : d < w + 5 ? 0x7c7050 : null; } });
    return L;
  }
  function fords(f, s, A, t, v, n) {
    f.camera(s.track('fcam', n === 23 ? 0 : 20, 4)); D.shine(f, n === 23 ? 380 : 110, n === 23 ? 92 : 34, { r: 13, halo: 120 }); f.layer(A.fords, 1, { x: -40 });
    const flee = s.track('flee', n === 23 || n === 24 ? 1 : 0, 1); if (flee > 0.02) for (let i = 0; i < 22; i++) { const x = Math.round((h2(i, 31) * 500 + t * (n === 23 ? 26 : 10)) % 520 - 20), y = 152 + (i % 4) * 5; D.person(f.at(1, { reveal: flee }), x, y, { who: i % 2 ? 'philistine' : 'phichol', figure: 'crowd', dir: 1, pose: 'walk', frame: t * 8 + i }); }
    D.drawCrowd(f, s, A.mem, 'chase', 14, (i) => ({ who: D.FOLK[(i * 2) % 16], x: n === 23 ? 20 + i * 26 : n === 24 ? (i < 7 ? 150 + i * 19 : 366 + (i - 7) * 15) : i < 7 ? 16 + i * 18 : 356 + (i - 7) * 16, y: 206 + (i % 3) * 9, scale: 2, dir: n === 23 ? 1 : i < 7 ? 1 : -1, pose: n === 23 ? 'walk' : 'stand', hold: i % 2 ? 'staff' : null }), { dur: 2.6 });
    const c = { gideon: { x: n === 23 ? 150 : n === 24 ? 96 : 172, y: 254, scale: 4, dir: 1, hold: n === 23 ? 'staff' : null, look: n === 25 ? 'down' : 'ahead', hand: n === 24 ? [10, -17] : null } };
    if (n >= 24) for (const i of [0, 1]) c[`eph${i}`] = { person: ['jabal', 'cainan'][i], x: n === 24 ? 168 + i * 44 : 250 + i * 48, y: 256, scale: 4, dir: n === 24 ? (v > 2 ? 1 : -1) : -1, hold: n === 25 ? 'sack' : 'staff', look: n === 25 ? 'down' : 'ahead' };
    D.drawCast(f, s, A.mem, c, { gideon: 96, eph0: 300, eph1: 350 }, { walk: () => ({ pace: 60, max: 2.4 }), fade: 1, wind: 0.4 });
    if (n === 25) { const P = f.at(1).as('spears'); for (const [x, y] of [[216, 250], [226, 255]]) { P.line(x - 22, y + 4, x + 24, y, 0x8c6448, 2); P.rect(x + 24, y - 2, 8, 4, 0xe8e0d0); } }
  }

  D.scene({
    id: 'gideon',
    textArea: 'top',
    verses: {
      '7:1': 'Early in the morning Gideon and all his men camp by the spring of Harod, with Midian to the north of them.',
      '7:2': 'He looks up and listens: the people with you are too many; Israel will say, my own hand has saved me.',
      '7:3': 'Whoever is afraid may go home, he calls. A long file walks away over the hills, twenty-two thousand of them.',
      '7:4': 'There are still too many: bring them down to the water, and I will test them for you there.',
      '7:5': 'They go down to the pool and drink, and Gideon watches how.',
      '7:6': 'Most of them kneel with their faces to the water; a few lift it to their mouths in their hands.',
      '7:7': 'By these three hundred I will save you. The others are sent home.',
      '7:8': 'The three hundred keep the food and the trumpets, and the camp of Midian lies below them in the valley.',
      '7:9': 'That night the LORD wakes him: get up, go down to the camp.',
      '7:10': 'If you are afraid to go, take Phurah your servant with you.',
      '7:11': 'The two creep down the dark hillside until they crouch near the outposts, to hear what is said there.',
      '7:12': 'The valley is full of them: tents like a swarm of grasshoppers, camels like the sand of the sea.',
      '7:13': 'By a fire a man tells his dream: a barley loaf came rolling into the camp, struck a tent, and it fell flat.',
      '7:14': 'That can only be the sword of Gideon, says his friend, and gets to his feet.',
      '7:15': 'Gideon worships. Then he is back among his men: get up, for the LORD has given them into your hand.',
      '7:16': 'He gives every man a trumpet and an empty jar with a lamp hidden inside it.',
      '7:17': 'Look at me, he tells them, and do as I do.',
      '7:18': 'When I blow the trumpet, all of you blow, on every side of the camp.',
      '7:19': 'In the middle watch the three companies stand in the dark round the whole camp.',
      '7:20': 'The jars break, and a ring of lights opens round the valley: the sword of the LORD, and of Gideon!',
      '7:21': 'Every man stands where he is, and the whole host runs, crying out.',
      '7:22': 'The trumpets sound; in the confusion swords flash against each other, and the host flees toward the Jordan.',
      '7:23': 'At daybreak men come from Naphtali, Asher and Manasseh to follow them.',
      '7:24': 'Gideon sends to Ephraim: come down, and hold the fords of the Jordan before they reach them.',
      '7:25': 'The two princes of Midian, Oreb and Zeeb, are caught and killed, and their heads are brought to Gideon over the river.',
    },
    setup(k) { return { mem: {}, spring: paintSpring(k), slope: paintSlope(k), valley: paintValley(k), tent: paintTent(k), fords: paintFords(k), stars: D.makeStars(180, 520, 130) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { spring: 140, slope: 150, valley: 104, tent: 176, fords: 130 }[where], n === 20 ? 0.8 : 2.5);
      f.haze = 0.09; f.wash = 0.45; A.open = 0;
      ({ spring, slope, valley, tent, fords })[where](f, s, A, t, v, n);
      A.where = where; A.n = n;
    },
    post(f, s, A) {
      const t = s.now;
      if (A.open > 0.05) D.haze(f, t, 96, 200, 0xf8a868, 0.14 * A.open, 0.8);
      if (A.where === 'spring') D.haze(f, t, 150, 200, 0xe8f0d8, 0.25, 0.5);
    },
  });
})(globalThis.Diorama);
