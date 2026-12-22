// Judges 16. Samson carries off the gates of Gaza by night. He loves Delilah, whom the lords of the Philistines
// pay to find out where his strength lies. Three times he mocks her: green withs, new ropes, his locks in the
// loom; the fourth time he tells her, and she has him shaved while he sleeps. They put out his eyes and set him
// to grind in prison, where his hair begins to grow. At Dagon's feast he is stood between the pillars, prays
// once more, and brings the house down on them and on himself. His brothers come down and bury him.
// Its own: two pillars. A hall the height of the frame resting on two painted trunks of cedar with one man
// between them. Before it, plum and lamp-gold in a small room with a great loom, and a millstone in the dark.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, lerp, bayer } = D;
  const placeOf = (n) => (n <= 2 ? 'gate' : n === 3 ? 'hill' : n <= 20 ? 'room' : n <= 22 ? 'mill' : n <= 30 ? 'temple' : 'hill');
  // Samson with his seven locks, and shorn (only this story needs them)
  D.PEOPLE.samson = { skin: [0xd49468, 0xb4744c, 0x844e38], hair: [0x5c3424, 0x3c2018], beard: true, long: true, wear: 'tunic', cloth: [0xd0a060, 0xa87c44, 0x785430] };
  D.PEOPLE.shorn = { ...D.PEOPLE.samson, hair: [0x9c6c50, 0x8a5a44], long: false };
  D.PEOPLE.delilah = { skin: [0xd8a07c, 0xb8805e, 0x8a5a44], hair: [0x2a1a22, 0x180e16], long: true, wear: 'tunic', cloth: [0x4cb0a8, 0x2e8884, 0x1e5c60] };
  D.PEOPLE.philistine = { skin: [0xc88e6a, 0xa66e4e, 0x7a4c38], hair: [0xc84838, 0x983028], wear: 'tunic', cloth: [0xf0dcb8, 0xb85040, 0x6c2c30] }; // the red feathered headdress of the sea peoples

  const SKIES = {
    night: { cols: [0x0a1434, 0x12204c, 0x1c3060, 0x2c4470, 0x48607c], amb: [0.5, 0.56, 0.76] },
    lamp: { cols: [0x141028, 0x1c1634, 0x2a2044, 0x3a2c54, 0x4c3860], amb: [0.7, 0.58, 0.66] },
    late: { cols: [0x54406c, 0x90587c, 0xd07c74, 0xf4a868, 0xfcc878], amb: [0.88, 0.72, 0.7] },
    dark: { cols: [0x100c14, 0x100c14, 0x100c14, 0x100c14, 0x100c14], amb: [0.44, 0.42, 0.5] },
    feast: { cols: [0x6c5078, 0xb07478, 0xe8a070, 0xfcc87c, 0xffdc98], amb: [0.96, 0.8, 0.72] },
    fall: { cols: [0x5c5058, 0x887468, 0xb89878, 0xd4b08c, 0xe4c49c], amb: [0.8, 0.72, 0.68] },
    dawn: { cols: [0x6c84ac, 0xa0a8bc, 0xdcbcb0, 0xf4d4b0, 0xfce4bc], amb: [0.92, 0.88, 0.88] },
  };
  const skyOf = (n, v) => (n <= 3 ? 'night' : n === 5 || n === 18 ? 'late' : n === 16 ? (Math.floor(v / 1.6) % 2 ? 'late' : 'lamp') : n <= 20 ? 'lamp' : n <= 22 ? 'dark' : n <= 29 ? 'feast' : n === 30 ? 'fall' : 'dawn');

  // ================================================================ the gate of Gaza by night (16:1-2)
  function paintGate(k) {
    const L = k.layer(480, 270);
    for (let y = 70; y < 270; y++) for (let x = 0; x < 480; x++) {
      if (y > 214) { L.put(x, y, (y - 214) % 13 < 1 || (x + Math.floor((y - 214) / 13) * 17) % 44 < 1 ? 0x504858 : mixc(0x988894, 0x6c6070, (y - 214) / 56)); continue; }
      const tower = (x > 110 && x < 178) || (x > 302 && x < 370), top = tower ? 70 : 96, notch = Math.floor(x / 9) % 2 ? 8 : 0;
      if (y < top + notch) continue;
      const row = Math.floor(y / 9), j = y % 9 === 0 || (x + (row % 2) * 11) % 22 === 0;
      if (x >= 186 && x < 294 && y > 112) { const post = x < 192 || x > 287, bar = Math.abs(y - 162) < 5; L.put(x, y, post ? 0x7c5440 : bar ? 0x9c7050 : Math.abs(x - 240) < 1 ? 0x140e14 : (x - 186) % 12 < 1 ? 0x38262a : y % 34 < 3 ? 0xb08850 : 0x64443a); continue; }
      L.put(x, y, j ? 0x5c5060 : mixc(tower ? 0xc4b0a8 : 0xa89498, 0x786878, clamp((tower ? (x % 192 - 110) / 80 : 0.5) + (h2(row, Math.floor((x + (row % 2) * 11) / 22)) - 0.5) * 0.3, 0, 1)));
    }
    return L;
  }
  function gate(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 1); D.moon(f, 60, 36, 0.8, 11);
    f.layer(A.gate, 1);
    const P = f.at(1);
    for (const x of [144, 336]) { D.fire(P.as('fire'), t + x, x, 128, 4, 15, 1); P.rect(x - 5, 128, 11, 4, 0x4c3434); f.light(x, 118, 100, 0.9, 1); }
    D.drawCast(f, s, A.mem, n === 1 ? { gsam: { person: 'samson', x: 214, y: 244, scale: 4, dir: 1 } } : {}, { gsam: 40 }, { walk: () => ({ pace: 60, max: 4 }) });
    D.drawCrowd(f, s, A.mem, 'watch', 9, (i) => (n === 2 ? { who: 'philistine', x: i < 5 ? 60 + i * 26 : 336 + (i - 5) * 30, y: 240 + (i % 3) * 9, scale: 3, dir: i < 5 ? 1 : -1, pose: i % 3 === 1 ? 'stand' : 'kneel', hold: i % 3 === 1 ? 'staff' : 'knife' } : null));
  }

  // ================================================================ the hill before Hebron (16:3), and his father's tomb (16:31)
  function paintHill(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 120 + Math.sin(x / 52) * 12 + vnoise(x / 20, 0, 3401) * 16, cols: [0x8c9cb0, 0x74849c, 0x5c6c86, 0x48566e], foot: 0xa0acb8, grain: 22, light: -1, seed: 3402 });
    D.paintLand(L, { top: 0, line: (x) => 216 - Math.exp(-(((x - 300) / 150) ** 2)) * 62, seed: 3403, cols: [0xa8a884, 0x949870, 0x808860, 0x6c7850, 0x5a6644], marks: [['grass', 12, [0xb4bc80, 0x7c8854, 0x505c3c]], ['stone', 5, [0xdcd4bc, 0xa09c8c, 0x64645c]]] });
    return L;
  }
  function hill(f, s, A, t, v, n) {
    f.camera(0);
    if (n === 3) { D.overcast(f); D.drawStars(f, t, A.stars, 1); D.moon(f, 262, 92, 1, 34); } else D.shine(f, 90, 100, { r: 13, halo: 100 });
    f.layer(A.hill, 1, { x: -40 });
    const P = f.at(1);
    if (n === 3) { // the doors, both posts and the bar, on one man's shoulders
      const x = Math.round(lerp(120, 262, s.track('climb', v > 0.2 ? 1 : 0.35, 6))), gy = (q) => Math.round(218 - Math.exp(-(((q + 40 - 300) / 150) ** 2)) * 62), y = gy(x);
      D.person(D.scaled(P, x, y, 3), x, y, { who: 'samson', dir: 1, pose: 'walk', frame: t * 2.4, hand: [4, -22], look: 'down', wind: Math.sin(t) });
      const G = P.as('gates'), bob = Math.floor(t * 2.4) % 2, tx = (u, w) => [x - 8 + u * 0.96 + w * 0.28, y - 62 + bob - w * 0.96 + u * 0.28];
      for (const [a, b] of [[-46, -2], [2, 46]]) { G.poly([tx(a, 0), tx(b, 0), tx(b, 62), tx(a, 62)], 0x7c5444); for (let u = a + 6; u < b; u += 9) G.line(...tx(u, 1), ...tx(u, 61), 0x3c2a2c, 1); for (const w of [10, 52]) G.line(...tx(a, w), ...tx(b, w), 0xc89c58, 3); }
      G.line(...tx(-50, -5), ...tx(-50, 68), 0xa8785c, 5); G.line(...tx(50, -5), ...tx(50, 68), 0xa8785c, 5); G.line(...tx(-54, 31), ...tx(54, 31), 0xb88860, 5);
      f.light(x, y - 80, 120, 0.35, 1);
    } else {
      P.ellipse(300, 168, 40, 26, 0xc8bca4); P.ellipse(300, 170, 34, 22, 0xa49884); P.ellipse(300, 172, 15, 15, 0x2c2628); P.rect(270, 178, 60, 12, 0x8c9468); P.ellipse(338, 172, 13, 13, 0xd8ccb4); P.ellipse(341, 174, 10, 10, 0xb0a48e);
      const u = s.track('bier', v > 0.3 ? 1 : 0, 5), bx = Math.round(lerp(60, 200, u)), by = Math.round(lerp(238, 204, u));
      const B = P.as('bier'); B.rect(bx - 34, by - 40, 68, 3, 0x7c5840); B.ellipse(bx, by - 45, 27, 6, 0xf0e8d8); B.ellipse(bx - 3, by - 47, 22, 3, 0xfffaf0);
      for (const [i, dx] of [-32, -14, 14, 32].entries()) D.person(D.scaled(P, bx + dx, by + (i % 2) * 6, 2), bx + dx, by + (i % 2) * 6, { who: ['nahor', 'jabal', 'son', 'cainan'][i], figure: 'crowd', dir: 1, look: 'down', pose: u < 0.97 ? 'walk' : 'stand', frame: t * 3 + i, hand: [2, -19] });
      for (let i = 0; i < 6; i++) { const x = Math.round(bx - 72 - i * 19), y = by + 12 + (i % 3) * 6; D.person(D.scaled(P, x, y, 2), x, y, { who: D.FOLK[i + 3], figure: 'crowd', dir: 1, look: 'down', pose: u < 0.97 ? 'walk' : 'stand', frame: t * 3 + i }); }
    }
  }

  // ================================================================ Delilah's room in the valley of Sorek (16:4-20)
  const FLOOR = 204;
  function paintRoom(k) {
    const L = k.layer(480, 270);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      if (y >= FLOOR) { const p = (y - FLOOR) / 66, rug = y > 214 && y < 262 && Math.abs(x - 226) < 132 + p * 40; const zig = (x + Math.abs((y * 2) % 16 - 8)) % 22; L.put(x, y, rug ? (y < 218 || y > 258 ? 0xe0b060 : zig < 4 ? 0xe8c078 : zig < 12 ? 0x8c2c44 : 0x5c1c3c) : mixc(0x9c6c5c, 0x6c4448, p + (h2(x >> 2, y >> 1) - 0.5) * 0.14)); continue; }
      if (x > 206 && x < 262 && y > 74 && y < 128) { if ((x - 206) % 11 > 2 && (y - 74) % 11 > 2) continue; L.put(x, y, 0x4c3040); continue; } // a lattice onto the valley
      const band = y > 146 && y < 160;
      L.put(x, y, band ? ((x % 28 < 14 ? (x % 28) + (y - 146) < 14 : (x % 28) - 14 > y - 146) ? 0xb84c40 : 0xe8c890) : y >= 144 && y <= 162 ? 0x3c2434 : mixc(0x8c5868, 0x4c3050, clamp(Math.abs(x - 240) / 330 + (90 - y) / 260 + (vnoise(x / 16, y / 16, 3410) - 0.5) * 0.2 + (bayer(x, y) - 0.5) * 0.12, 0, 1)));
    }
    L.rect(202, 70, 64, 5, 0xa87860); L.rect(202, 128, 64, 6, 0xb88468);
    // shelves with the painted jars of the Philistines
    L.rect(284, 106, 66, 4, 0x6c4838); for (const [i, x] of [292, 312, 332].entries()) { L.ellipse(x, 97, 8, 9, 0xe8d0a4); L.rect(x - 8, 95, 16, 2, 0xa83c34); L.rect(x - 4, 85, 8, 5, 0xc8a880); L.rect(x - 2 + i, 98, 4, 2, 0x38242c); }
    return L;
  }
  function paintLoom(k) {
    const L = k.layer(110, 168), W = [0xb88458, 0x8c5c40, 0x5c3a30];
    for (const x of [6, 94]) { L.rect(x, 4, 8, 162, W[1]); L.rect(x, 4, 2, 162, W[0]); L.rect(x + 6, 4, 2, 162, W[2]); }
    L.rect(0, 10, 108, 9, W[1]); L.rect(0, 10, 108, 2, W[0]);
    for (let x = 16; x < 94; x += 2) L.rect(x, 19, 1, 126, 0xe8dcc4);
    for (let y = 19; y < 74; y++) for (let x = 15; x < 94; x++) L.put(x, y, Math.floor(y / 9) % 3 === 0 ? 0xd89c3c : Math.floor(y / 9) % 3 === 1 ? ((x + y) % 8 < 4 ? 0x4c9c98 : 0x347c80) : 0xc85c4c);
    for (let x = 18; x < 94; x += 9) L.ellipse(x, 148, 3, 4, 0xa07060);
    return L;
  }
  function room(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f);
    if (skyOf(n, v) === 'lamp') D.drawStars(f, t, A.stars, 1);
    f.layer(A.room, 1);
    const P = f.at(1), pull = s.track('pull', n === 14 && v > 2 ? 1 : 0, 0.7);
    f.layer(A.loom, 1, { x: 18 + Math.round(pull * 26), y: 48 - Math.round(pull * 5) });
    const curtain = s.track('curtain', [5, 8, 9, 12, 18, 20].includes(n) ? 1 : [14, 19].includes(n) ? 0.5 : 0, 1.5);
    const spring = (n === 9 || n === 12) && v > 2;
    // the lords and the men lying in wait, behind the curtain
    for (let x = 384; x < 470; x++) for (let y = 78; y < FLOOR + 8; y++) P.put(x, y, 0x1c1020);
    D.drawCrowd(f, s, A.mem, 'lords', 5, (i) => { const inn = n === 20 ? 1 : 0; if (![5, 8, 9, 12, 18, 19, 20].includes(n) || (n === 19 && i)) return null; return { who: 'philistine', x: n === 19 ? 296 : inn ? 286 + i * 34 : n === 5 || n === 18 || n === 8 ? 340 + i * 26 : 400 + i * 14, y: n === 19 ? 236 : inn ? 226 + (i % 2) * 14 : 216 + (i % 2) * 6, scale: 4, dir: -1, hand: n === 5 || n === 18 ? [8, -12] : n === 8 && i === 0 ? [10, -13] : n === 19 ? [9, -5] : n === 20 && i < 2 ? [9, -14] : null, hold: n === 5 || n === 18 ? 'sack' : n === 19 ? 'knife' : n === 20 && i > 1 ? 'staff' : null }; }, { fade: 0.8 });
    const open = Math.round(curtain * 62);
    for (let y = 70; y < FLOOR + 10; y++) for (let x = 380 + open; x < 476; x++) { const fold = Math.sin(((x - 380 - open) / (96 - open)) * 30 + Math.sin(t * 0.8 + y / 40) * 0.3); P.put(x, y, y < 74 ? 0xc89848 : fold > 0.4 ? 0xb03c54 : fold > -0.4 ? 0x84283f : 0x501a32); }
    if ([14, 19].includes(n)) for (const y of [122, 150]) { P.glow(376 + open + 8, y, [1, 0.9, 0.7], 1); P.glow(376 + open + 13, y, [1, 0.9, 0.7], 1); }
    // the lamp on its stand
    P.rect(364, 148, 3, 60, 0x9c7040); P.ellipse(365, 210, 12, 3, 0x7c5434); P.ellipse(365, 147, 10, 3, 0xc89450); D.fire(P.as('lamp'), t, 368, 145, 3, 13, 1); f.light(364, 136, 230, 1.05, 1); f.light(200, 190, 130, 0.45, 1);
    // Samson and Delilah
    const asleep = n === 19 || (n === 14 && v < 2), bare = n >= 20 || (n === 19 && v > 3), lying = asleep;
    const sat = [4, 6, 7, 10, 11, 13, 15, 16, 17].includes(n), bound = (n === 8 && v > 1.5) || ((n === 9 || n === 12) && v < 2);
    const cast = {};
    if (n !== 5 && n !== 18) cast[bare ? 'shorn' : 'samson'] = { x: n === 19 ? 254 : n === 14 ? (v < 2 ? 150 : 186) : n === 20 ? 214 : 176, y: n === 19 ? 240 : 236, z: 0, scale: 4, dir: n === 14 ? 1 : 1, pose: lying ? 'lie' : sat || (n === 8 && v < 1.5) ? 'sit' : 'stand', look: n === 16 ? 'down' : 'ahead', smile: n === 7 || n === 11 || n === 13, blink: asleep,
      hand: spring ? [9, -21] : n === 7 ? [8, -10] : n === 11 ? [8, -13] : n === 13 ? [-4, -16] : n === 17 ? [-2, -17] : n === 20 ? (Math.sin(t * 9) > 0 ? [7, -16] : [8, -14]) : n === 16 ? [2, -16] : null };
    cast.delilah = { x: n === 5 || n === 18 ? 282 : n === 19 ? 176 : n === 13 || n === 14 ? 268 : n === 20 ? 120 : n === 15 ? 300 : n === 8 || n === 12 ? 232 : 270, y: n === 19 ? 238 : 238, z: 1, scale: 4, dir: n === 5 || n === 18 || n === 19 || n === 20 || n === 15 ? 1 : -1, pose: n === 4 || n === 6 || n === 7 || n === 17 || n === 19 ? 'sit' : 'stand', look: n === 19 ? 'down' : 'ahead', smile: n === 4,
      hand: { 5: [8, -13], 6: [9, -12], 8: [9, -11], 9: [8, -21], 10: [6, -10], 12: v < 2 ? [8, -20] : null, 14: [8, -21], 16: [9, -15], 18: [9, -13], 19: [5, -10], 20: [8, -18] }[n] || null };
    if (n === 8) { cast.delilah.x = 236; }
    const at = D.drawCast(f, s, A.mem, cast, { samson: 176, shorn: 254, delilah: 270 }, { walk: () => ({ pace: 90, max: 1.6 }), fade: 0.7 });
    const sx = (at.samson || at.shorn || { x: 176 }).x;
    if (bound) { const R = P.as('cords'), c = n === 12 ? 0xe8d8b0 : 0x94c45c; for (let i = 0; i < 6; i++) R.line(sx - 14, 236 - 74 + i * 7, sx + 14, 236 - 71 + i * 7, i % 2 ? c : mixc(c, 0x302020, 0.3), 2); }
    if (spring && v < 3.6) { const u = (v - 2) / 1.6, c = n === 12 ? 0xe8d8b0 : 0x94c45c; for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 14 + u * 70, x = sx + Math.cos(a) * r, y = 186 + Math.sin(a) * r * 0.5 + u * u * 40; P.line(x, y, x + Math.cos(a * 3) * 7, y + 4, c, 2); } }
    if (n === 13 || n === 14) { const y = n === 14 && v < 2 ? 224 : n === 13 ? 172 : 140; for (let i = 0; i < 7; i++) P.line(sx - 12, y + i * 2, 74 + i * 5 + pull * 26, 122 - i * 2, i % 2 ? 0x5c3424 : 0x74442c, 2); } // the seven locks, woven into the web
    if (n >= 19 && bare) for (let i = 0; i < 7; i++) { const x = 186 + i * 11, y = 246 + (i % 3) * 5; P.line(x, y, x + 5, y + 3, 0x5c3424, 2); P.line(x + 5, y + 3, x + 11, y, 0x3c2018, 2); }
    if (n === 5 || n === 18) for (let i = 0; i < 12; i++) P.rect(296 + (i % 6) * 6, 244 + Math.floor(i / 6) * 4, 5, 3, i % 3 ? 0xd8dce4 : 0xffffff);
  }

  // ================================================================ the prison mill (16:21-22)
  function paintMill(k) {
    const L = k.layer(480, 270);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) { const vault = 40 + ((x - 240) / 240) ** 2 * 90; const row = Math.floor((y + (y < vault ? 0 : 0)) / 13), j = y % 13 === 0 || (x + (row % 2) * 17) % 34 === 0;
      if (y > 206) L.put(x, y, mixc(0x5c5458, 0x3c363e, (y - 206) / 64 + (h2(x >> 1, y) - 0.5) * 0.2)); else if (Math.abs(x - 330) < 15 && y > 66 && y < 92) { if ((x - 315) % 8 > 1) L.glow(x, y, [0.86, 0.9, 1], 0.9); else L.put(x, y, 0x201c24); } else L.put(x, y, j ? 0x1c1820 : mixc(0x5a525c, 0x2a2430, clamp(Math.hypot(x - 250, y - 150) / 270 + (h2(row, Math.floor((x + (row % 2) * 17) / 34)) - 0.5) * 0.2, 0, 1))); }
    return L;
  }
  function mill(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f);
    f.layer(A.mill, 1);
    // his round carries on from one verse into the next, but starts from the same place for whoever arrives by a skip
    if (A.millVerse !== n) { A.millFrom = A.millVerse ? A.millAngle : 2.6; A.millVerse = n; }
    const P = f.at(1), a = (A.millAngle = A.millFrom + v * 0.5), cx = 250, cy = 206, pole = Math.cos(a) * 118, back = Math.sin(a) < 0;
    const man = () => { const x = Math.round(cx + pole), y = Math.round(cy + 26 + Math.sin(a) * 20); D.person(D.scaled(f.at(1), x, y, 4), x, y, { who: 'shorn', dir: Math.sin(a) > 0 ? -1 : 1, pose: 'walk', frame: t * 2.4, look: 'down', blink: true, hand: [8, -14], cloth: [0x9c8c7c, 0x74665c, 0x4c4240] }); if (n === 22) { const u = s.track('grow', 1, 4); f.light(x, y - 100, 34, 0.8, 1); for (let i = 0; i < 9 * u; i++) P.rect(x - 11 + i * 2.4, y - 112 - (i % 3) * 2, 2, 5, 0x6c3c28); } for (const d of [-6, 6]) P.rect(x + d, y - 8, 6, 3, 0xd8a050); };
    const arm = () => P.line(cx, cy - 52, cx + pole * 0.92, cy - 34 + Math.sin(a) * 20, 0x9c7450, 5);
    if (back) { arm(); man(); }
    P.ellipse(cx, cy + 18, 76, 20, 0x4c464e); P.ellipse(cx, cy + 10, 74, 18, 0x9c949c); P.ellipse(cx, cy + 9, 68, 15, 0x7c747c);
    P.poly([[cx - 44, cy + 2], [cx + 44, cy + 2], [cx + 36, cy - 42], [cx - 36, cy - 42]], (x) => mixc(0xb4acb0, 0x5c545e, clamp((x - cx + 44) / 88 + Math.sin(x / 5 + a * 5) * 0.09, 0, 1))); P.ellipse(cx, cy + 2, 44, 11, 0x6c646c); P.ellipse(cx, cy - 42, 36, 9, 0xc8c0c4); P.ellipse(cx, cy - 42, 12, 4, 0x3c343c);
    for (let i = 0; i < 40; i++) P.put(cx + Math.cos(i * 1.7) * (52 + (i % 5) * 3), cy + 9 + Math.sin(i * 1.7) * (12 + (i % 3)), 0xf0dca8);
    if (!back) { arm(); man(); }
    f.light(300, 150, 190, 0.6, 1); f.light(cx + pole, 170, 80, 0.5, 1);
  }

  // ================================================================ Dagon's house (16:23-30)
  const PX = [190, 290], ROOF = 72, HALL = 226;
  function paintTemple(k) {
    const back = k.layer(480, 270), roof = k.layer(520, 40), ruin = k.layer(480, 170);
    for (let y = ROOF; y < 270; y++) for (let x = 0; x < 480; x++) {
      if (y > 176) { const p = (y - 176) / 94, u = (x - 240) / (0.5 + p); back.put(x, y, (Math.floor(u / 34 + 100) + Math.floor(Math.sqrt(p) * 7)) % 2 ? mixc(0xd8b490, 0xb08464, p) : mixc(0xa85c50, 0x743c40, p)); continue; }
      const band = y < 88 ? ((x + y) % 16 < 8 ? 0x3c5c7c : 0xe8c488) : y > 160 ? (x % 24 < 12 ? 0xa83c38 : 0x382838) : null;
      back.put(x, y, band || mixc(0xc4846c, 0x7c4650, clamp(Math.abs(x - 240) / 300 + (y - 90) / 300 + (vnoise(x / 20, y / 20, 3420) - 0.5) * 0.15 + (bayer(x, y) - 0.5) * 0.1, 0, 1)));
    }
    // the image of Dagon, a bearded king of stone, on his dais against the back wall
    const G = [0x8c7c80, 0x685c68, 0x4c4454, 0x34303e]; back.rect(196, 166, 88, 12, G[2]); back.rect(196, 166, 88, 2, G[0]);
    back.poly([[218, 166], [262, 166], [256, 118], [224, 118]], (x, y) => (y % 7 < 1 ? G[2] : x < 234 ? G[0] : x < 250 ? G[1] : G[2])); back.ellipse(240, 107, 11, 12, G[1]); back.rect(232, 110, 16, 16, G[2]); for (let i = 0; i < 6; i++) back.rect(233 + i * 3, 111, 1, 15, G[3]); back.poly([[228, 99], [252, 99], [247, 90], [233, 90]], 0xe0a83c); back.rect(234, 105, 4, 2, 0x2c1c20); back.rect(243, 105, 4, 2, 0x2c1c20); back.line(258, 126, 270, 108, G[1], 6); back.line(222, 126, 212, 144, G[1], 6);
    // raised benches down both sides
    for (let r = 0; r < 4; r++) for (const side of [0, 1]) { const y = 168 + r * 17, w = 118 - r * 12; back.rect(side ? 480 - w : 0, y, w, 17, r % 2 ? 0x8c5c50 : 0x7c5048); back.rect(side ? 480 - w : 0, y, w, 2, 0xc89470); }
    for (let x = 0; x < 520; x++) for (let y = 0; y < 26; y++) roof.put(x, y, y < 3 ? 0xf0cc98 : y < 9 ? 0xb07c60 : y < 11 ? 0x4c3034 : x % 20 < 11 ? (y > 21 ? 0x6c4438 : 0x9c6848) : 0x38242c);
    const heap = (x) => 74 + Math.sin(x / 60) * 14 + vnoise(x / 26, 0, 3421) * 52 - Math.exp(-(((x - 240) / 60) ** 2)) * 26;
    for (let x = 0; x < 480; x++) for (let y = Math.round(170 - heap(x) + 8); y < 170; y++) ruin.put(x, y, mixc(0x7c5450, 0x3c2a34, (y - 60) / 110));
    for (let i = 0; i < 1100; i++) { const x = h2(i, 91) * 490 - 10, y = 172 - (1 - i / 1100) * heap(clamp(x, 0, 479)) - h2(i, 92) * 6, w = 10 + h2(i, 93) * 26, c = [0xb8846c, 0x8c5c50, 0xd8b08c, 0x6c4444, 0xa85c50][i % 5], a = (h2(i, 94) - 0.5) * 0.9; ruin.poly([[x, y], [x + w, y + a * w * 0.5], [x + w - 2, y + 9 + a * w * 0.5], [x - 1, y + 9]], c); ruin.line(x, y, x + w, y + a * w * 0.5, mixc(c, 0xffe8c8, 0.4), 1); }
    for (const [x0, y0, x1, y1] of [[70, 148, 206, 84], [420, 150, 284, 78]]) for (let j = 0; j < 20; j++) ruin.line(x0, y0 + j, x1, y1 + j, j < 4 ? 0xe88c60 : j < 13 ? 0xb84c40 : 0x702c34, 1);
    ruin.ellipse(300, 116, 17, 13, 0x685c68); ruin.ellipse(297, 113, 12, 8, 0x8c7c80); ruin.poly([[314, 106], [326, 110], [322, 126], [313, 126]], 0xe0a83c); ruin.rect(292, 116, 4, 2, 0x2c1c20); // the idol's head among the stones
    return { back, roof, ruin };
  }
  function temple(f, s, A, t, v, n) {
    const crash = n === 30 && v > 2.2, drop = s.track('drop', crash ? 1 : 0, 1.3), push = s.track('push', n === 30 ? 1 : 0, 2.2), quake = n === 30 && v > 1 && v < 4 ? Math.round(Math.sin(t * 38) * 1.5) : 0;
    f.camera(quake, 0); D.overcast(f);
    const T = A.temple, P = f.at(1), sink = Math.round(drop * drop * 150);
    const ruins = s.track('ruin', crash && v > 2.8 ? 1 : 0, 1);
    if (ruins < 0.99) f.layer(T.back, 1, { reveal: 1 - ruins });
    f.light(240, 130, 210, 0.75 * (1 - ruins), 1);
    if (drop < 0.5) for (const x of [140, 340]) { P.rect(x - 2, 150, 4, 28, 0xa87840); P.ellipse(x, 150, 10, 3, 0xd8a450); D.fire(P.as('fire'), t + x, x, 149, 6, 18, 1); f.light(x, 138, 90, 0.8, 1); }
    const gone = drop > 0.6;
    if (!gone) for (let i = 0; i < 58; i++) { // the lords and their people on the benches, close-packed
      const r = i % 4, side = i % 8 < 4 ? 0 : 1, q = Math.floor(i / 8), w = 118 - r * 12, x = side ? 480 - 10 - q * (w / 7.4) : 10 + q * (w / 7.4), cheer = [23, 24, 25, 27].includes(n) && Math.floor(t * 2.4 + i * 0.7) % 3 === 0, fear = n === 30;
      D.person(P, Math.round(x), 168 + r * 17 + (q % 2), { who: i % 3 ? 'philistine' : D.FOLK[(i * 3) % 16], figure: 'crowd', dir: fear ? (i % 2 ? 1 : -1) : side ? -1 : 1, blink: (t + i) % 5 < 0.12, hand: cheer || (fear && i % 2) ? [5, -21] : null, smile: !fear });
    }
    // on the roof, looking down (16:27)
    const up = s.track('roofmen', n >= 27 ? 1 : 0.35, 2.5);
    for (let i = 0; i < 46; i++) if (h2(i, 95) < up && !gone) { const x = 6 + i * 10.4; D.person(f.at(1), Math.round(x), ROOF + 1 + sink + (i % 2), { who: i % 2 ? 'philistine' : D.FOLK[i % 16], figure: 'crowd', dir: x < 240 ? 1 : -1, look: 'down', blink: true, hand: n === 30 && i % 2 ? [5, -21] : null }); }
    if (ruins < 0.99) f.layer(T.roof, 1, { x: -20, y: ROOF + sink, reveal: 1 - ruins });
    // the two middle pillars, bowing outward under his hands
    for (const [i, x] of PX.entries()) { const lean = (i ? 1 : -1) * (push * 15 + drop * 90), S = P.as('pillars'); if (drop < 0.95) for (let y = ROOF + 26 + sink; y < HALL; y++) { const u = (HALL - y) / (HALL - ROOF - 26), cx = x + lean * u, half = 10 + u * 4, cap = u > 0.9 ? 6 : u < 0.05 ? 5 : 0; for (let d = -half - cap; d <= half + cap; d++) { const m = d / (half + cap); S.put(cx + d, y, cap ? (m < -0.3 ? 0xf0d098 : m < 0.4 ? 0xc89c60 : 0x8c6444) : m < -0.62 ? 0xf09068 : m < 0.1 ? 0xcc5844 : m < 0.6 ? 0xa03c38 : 0x6c2830); } } }
    const cast = {}, between = n >= 26 && !gone;
    if (n >= 25 && !gone) { cast.tsam = { person: 'shorn', x: n === 25 ? 226 : 240, y: 238, scale: 4, dir: 1, blink: true, look: n === 28 ? 'up' : n === 30 ? 'down' : n === 29 ? 'down' : 'ahead', pose: 'stand', cloth: [0x9c8c7c, 0x74665c, 0x4c4240], hand: n >= 29 ? [10, -17] : n === 28 ? [6, -20] : n === 26 ? [9, -13] : [7, -8] }; if (n <= 27) cast.lad = { person: 'son2', x: n === 25 ? 262 : n === 26 ? 268 : 330, y: 244, scale: 3, dir: n === 27 ? 1 : -1, hand: n < 27 ? [7, -16] : null }; }
    if (n <= 24) { cast.priest = { person: 'philistine', cloth: [0xf8ecd4, 0xd0b48c, 0x8c7050], x: 240, y: 220, scale: 3, dir: n === 23 ? -1 : 1, hand: [7, -20] }; cast.lordA = { person: 'philistine', x: 158, y: 240, scale: 3, dir: 1, hand: n === 24 ? [7, -20] : [6, -12] }; cast.lordB = { person: 'philistine', x: 324, y: 242, scale: 3, dir: -1, hand: n === 24 ? [6, -13] : [7, -19] }; }
    const at = D.drawCast(f, s, A.mem, cast, { tsam: 120, lad: 160, priest: 240, lordA: 158, lordB: 324 }, { walk: () => ({ pace: 50, max: 3 }), fade: 0.9 });
    if (n >= 29 && at.tsam && !at.tsam.walking) { P.as('shorn').line(at.tsam.x - 6, 238 - 72, at.tsam.x - 38, 238 - 68, 0xb4744c, 5); if (n === 28 || n === 29) f.light(240, 150, 70, 0.6, 1); } // his other hand on the other pillar
    if (n === 28) f.light(240, 130, 90, 1, 1);
    // hair a little grown (16:22)
    if (at.tsam && !gone) for (let i = 0; i < 8; i++) P.rect(at.tsam.x - 12 + i * 3, 238 - 110 - (i % 2) * 2, 2, 5, 0x6c3c28);
    if (ruins > 0.01) f.layer(T.ruin, 1, { y: 100, reveal: ruins });
    A.crash = n === 30 ? v : 0;
  }

  D.scene({
    id: 'samson',
    textArea: 'top',
    verses: {
      '16:1': 'Samson comes by night to the gate of Gaza, and goes in to a harlot’s house.',
      '16:2': 'The men of Gaza crouch about the gate all night, waiting to kill him in the morning.',
      '16:3': 'At midnight he takes the gates, posts, bar and all, on his shoulders, and carries them up the hill under the moon.',
      '16:4': 'In the valley of Sorek he sits with Delilah in the lamplight, and loves her.',
      '16:5': 'The lords of the Philistines come through her curtain with silver: find out where his great strength lies.',
      '16:6': 'Delilah leans toward him: tell me, where does your strength lie?',
      '16:7': 'Samson smiles: seven green withs, never dried, and I would be weak as any man.',
      '16:8': 'The lords bring her the withs, and she winds them round him.',
      '16:9': 'The Philistines are upon you! The withs fly apart like thread in a fire, and the men stay behind the curtain.',
      '16:10': 'You have mocked me and told me lies, she says; tell me how you may be bound.',
      '16:11': 'New ropes, he tells her, that have never been used.',
      '16:12': 'She ties him with new ropes; the Philistines are upon you! He snaps them from his arms.',
      '16:13': 'He offers her his seven locks: weave them into the web on your loom.',
      '16:14': 'She pins his hair in the loom while he sleeps; he wakes, and drags the whole loom after him.',
      '16:15': 'Delilah turns her back on him: how can you say you love me, when your heart is not with me?',
      '16:16': 'Night after night she presses him, until he holds his head, vexed to death.',
      '16:17': 'He tells her all his heart, a hand on his hair: no razor has ever touched my head.',
      '16:18': 'She knows it is the truth. Come up this once, she tells the lords, and they bring the money.',
      '16:19': 'He sleeps on her knees; a man creeps in with a blade, and the seven locks fall on the rug.',
      '16:20': 'He wakes and shakes himself as before, not knowing that the LORD has left him, and they close in.',
      '16:21': 'Blinded, bronze on his ankles, he walks the millstone round in the prison at Gaza.',
      '16:22': 'Round and round in the dark; and the hair of his head begins to grow again.',
      '16:23': 'In Dagon’s house the lords of the Philistines feast: our god has given us our enemy.',
      '16:24': 'The whole crowd on the benches cheers their god.',
      '16:25': 'Call for Samson, to make us sport! A boy leads him in by the hand.',
      '16:26': 'Samson asks the boy: let me feel the pillars the house stands on, and lean on them.',
      '16:27': 'The house is full, and on the roof three thousand more look down at him.',
      '16:28': 'He lifts his blind face: O Lord GOD, remember me, and strengthen me only this once.',
      '16:29': 'He takes hold of the two middle pillars, one hand on each.',
      '16:30': 'Let me die with the Philistines. He bows with all his might, the pillars part, and the house comes down.',
      '16:31': 'Morning: his brothers carry him up to his father’s tomb in the hills, between Zorah and Eshtaol.',
    },
    setup(k) {
      return { mem: {}, stars: D.makeStars(150, 520, 130), gate: paintGate(k), hill: paintHill(k), room: paintRoom(k), loom: paintLoom(k), mill: paintMill(k), temple: paintTemple(k) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where === 'hill' ? `hill${n}` : where);
      D.daylight(f, s, SKIES, skyOf(n, v), { gate: 130, hill: 150, room: 130, mill: 100, temple: 80 }[where], n === 16 ? 1.2 : 2);
      f.haze = 0.09; f.wash = 0.55; A.crash = 0;
      ({ gate, hill, room, mill, temple })[where](f, s, A, t, v, n);
      A.where = where; A.n = n; if (where !== 'mill') A.millVerse = 0;
    },
    post(f, s, A) {
      const t = s.now;
      if (A.where === 'mill') D.shaft(f, t, 300, 232, 0.5, { spread: 34, lean: -40, color: 0xc8d4f0 });
      if (A.n === 28) D.shaft(f, t, 240, 238, 0.6 * s.p('16:28', 2), { spread: 36, lean: 0 });
      if (A.where === 'temple' && A.n < 30) D.particles(t, 0.4, 5, (i, age, u) => f.puff([140, 340][i % 2] + Math.sin(i + age) * 6, 130 - age * 9, 3 + age * 2, 0.2 * (1 - u), 0xc8b0a8));
      if (A.crash > 2.2) { const k = clamp((A.crash - 2.2) / 0.6, 0, 1) * clamp(1.3 - (A.crash - 3) / 8, 0.3, 1); D.particles(t, 0.045, 2.8, (i, age, u) => f.puff(h2(i, 96) * 480, 236 - h2(i, 97) * 90 - age * 16, 10 + age * 9, 0.5 * k * (1 - u), 0xd8bc9c)); }
    },
  });
})(globalThis.Diorama);
