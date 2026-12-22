// Luke 10:25-42. A lawyer asks Jesus who his neighbour is, and is told of a man robbed and left half dead on the
// road down to Jericho. A priest passes, and a Levite. A Samaritan stops, binds him up, and pays for his keep. Then
// in a village Martha is busy with the meal while her sister Mary sits and listens.
// Its own: a slope. The Jericho road is cut slantwise down a white cliff, so there is no level ground in the frame,
// and the man lies on the outer edge while the others keep to the wall. A stair for a street, a gallery round an inn
// yard in the first light, and a red kitchen with a blue door.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  const placeOf = (n) => (n <= 29 || n === 36 || n === 37 ? 'stair' : n <= 34 ? 'road' : n === 35 ? 'inn' : 'home');
  const SKIES = {
    stair: { cols: [0x5890bc, 0x8cb8c8, 0xc0d4c8, 0xe8e0bc, 0xf8ecc8], amb: [0.98, 0.96, 0.9] },
    road: { cols: [0x4484b8, 0x78acc8, 0xb0ccd0, 0xdce0cc, 0xf0e8cc], amb: [1.04, 1.02, 0.98] },
    late: { cols: [0x5078a4, 0x8ca4b0, 0xccbca4, 0xf0c890, 0xfcdca4], amb: [0.94, 0.84, 0.76] },
    inn: { cols: [0x5c6ca4, 0x9c94b8, 0xdcb0b0, 0xf8cca4, 0xfce4b8], amb: [0.84, 0.78, 0.82] },
    home: { cols: [0x70a4c4, 0x98bccc, 0xc4d4cc, 0xe8e4c8, 0xf8f0d4], amb: [0.76, 0.7, 0.68] },
  };
  const skyOf = (n) => (n === 33 || n === 34 ? 'late' : placeOf(n));
  const HAT = [0xe8e0d0, 0xa89c90];
  const plaster = (x, y, a, b, seed) => mixc(a, b, clamp(vnoise(x / 22, y / 16, seed) * 0.7 + (bayer(x, y) - 0.5) * 0.12, 0, 1));

  // ================================================================ the stair street (10:25-29, 36-37)
  const STEP = [112, 121, 132, 145, 160, 178, 199, 224, 254, 290];
  function paintStair(k) {
    const L = k.layer(560, 270);
    for (let q = 0; q < 9; q++) { const y0 = STEP[q], y1 = STEP[q + 1], tread = y0 + (y1 - y0) * 0.6; for (let y = y0; y < Math.min(270, y1); y++) for (let x = 0; x < 560; x++) { const w = 34 + q * 6, j = (x + q * 23) % w < 1; L.put(x, y, y < y0 + 1 ? 0xfcf0d8 : y < tread ? (j ? 0xb8a488 : mixc(0xe8d4b0, 0xd0b894, h2(Math.floor((x + q * 23) / w), q) * 0.8)) : j ? 0x7c6c68 : mixc(0xac947c, 0x8c7870, (y - tread) / (y1 - tread))); } }
    const side = (x0, dir, face, dark, seed) => { for (let x = 0; x < 200; x++) { const xx = x0 + dir * x, p = x / 200, foot = 270 - p * 158, top = 4 + p * 44 + (x > 110 ? 14 : 0); for (let y = top; y < foot; y++) L.put(xx, y, y < top + 2 ? 0xfcf0dc : plaster(xx, y, face, dark, seed)); } };
    side(0, 1, 0xe8ccac, 0xc4a088, 4901); side(559, -1, 0xb49888, 0x907c7c, 4902);
    for (const [x, y, w, h] of [[56, 92, 26, 74], [128, 74, 14, 20], [446, 88, 28, 76], [396, 80, 13, 18]]) { L.rect(x, y, w, h, 0x4c4450); L.rect(x - 2, y - 4, w + 4, 4, 0x8c6448); if (h > 60) L.rect(x + 3, y + 3, w - 6, h - 3, x < 200 ? 0x5c8898 : 0x4c7484); }
    for (const x of [30, 108, 492]) for (let i = 0; i < 40; i++) L.ellipse(x + (h2(i, x) - 0.5) * 30, 58 + h2(i, x + 1) * 30, 3, 3, [0xb85c84, 0x688c5c, 0x4c7450, 0xd87c98][i % 4]);
    return L;
  }
  function stair(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 262, 74, { r: 12, halo: 110 }); f.layer(A.stair, 1, { x: -40 }); const c = {}, W = ['lot', 'milcah', 'jabal', 'nahor', 'zilpah', 'cainan', 'joanna'], sx = [146, 176, 384, 352, 122, 284, 192], sy = [196, 172, 206, 172, 220, 156, 156];
    for (let i = 0; i < 7; i++) c[`h${i}`] = { person: W[i], x: sx[i], y: sy[i], scale: sy[i] > 190 ? 3 : 2, dir: sx[i] < 250 ? 1 : -1, pose: 'sit', look: 'ahead', hand: n === 37 && i % 2 ? [5, -14] : null, smile: n === 37 };
    c.jesus = { x: 236, y: 220, scale: 4, dir: 1, pose: 'sit', look: 'ahead', smile: n === 28 || n === 37, hand: { 26: [8, -13], 28: [8, -18], 36: [7, -20], 37: [10, -14] }[n] || null };
    c.lawyer = { person: 'isaacman', turban: HAT, x: n === 25 ? 330 : 312, y: 252, scale: 4, dir: -1, look: n === 37 ? 'down' : 'ahead', hand: { 25: [8, -16], 27: [3, -15], 29: [9, -13], 36: [3, -20], 37: [2, -14] }[n] || null };
    D.drawCast(f, s, A.mem, c, { jesus: 236, lawyer: 372, h0: 146, h1: 176, h2: 384, h3: 352, h4: 122, h5: 284, h6: 192 }, { walk: () => ({ pace: 40, max: 2 }), wind: 0.4 }); f.light(236, 180, 100, 0.4 + (n === 27 || n === 28 ? 0.25 : 0), 1);
  }

  // ================================================================ the road down to Jericho (10:30-34)
  const RY = (x) => 148 + x * 0.17; // the wall's foot, where the road begins, by screen x
  function paintRoad(k) {
    const far = k.layer(560, 270), L = k.layer(560, 270), N = k.layer(560, 270);
    D.paintRange(far, { ridge: (x) => 82 + vnoise(x / 34, 0, 4910) * 14, cols: [0xb4a8c0, 0x9c94b4, 0x847ea4, 0x706c94], foot: 0xd4ccc8, grain: 28, light: 1, seed: 4911 });
    for (let y = 132; y < 270; y++) for (let x = 300; x < 560; x++) far.put(x, y, y < 141 && x > 380 + vnoise(x / 9, y, 4912) * 14 ? (y % 3 ? 0x94bccc : 0xd8ecec) : mixc(0xdcd0b0, 0xb8a88c, clamp((y - 132) / 90 + (vnoise(x / 18, y / 4, 4913) - 0.5) * 0.5, 0, 1))); for (let i = 0; i < 60; i++) far.ellipse(462 + (h2(i, 1) - 0.5) * 60, 156 + h2(i, 2) * 7, 4, 2, i % 2 ? 0x7c9c70 : 0x5c8060); // Jericho's palms
    D.paintRange(L, { ridge: (x) => (x < 250 ? -30 : (x - 250) * 0.86 - 18) + vnoise(x / 14, 0, 4914) * 16, cols: [0xfcf0dc, 0xe8d8c4, 0xc0b4bc, 0x9490a8], foot: 0xdcccbc, grain: 34, strata: 13, light: 1, seed: 4915 });
    for (let x = 0; x < 560; x++) { const y0 = Math.round(RY(x - 40)); for (let y = y0 - 5; y < y0 + 76; y++) { const p = (y - y0) / 76; L.put(x, y, y < y0 ? 0xa098a4 : p > 0.94 ? 0xfcf4e0 : h2(x >> 1, y) > 0.97 ? 0xb09c8c : mixc(0xd8c4a8, 0xf0dfc0, clamp(p + (vnoise(x / 20, (y - x * 0.17) / 5, 4916) - 0.5) * 0.4, 0, 1))); } }
    for (let i = 0; i < 38; i++) { const x = h2(i, 3) * 560, y = RY(x - 40) + h2(i, 4) ** 2 * 60 + 3, r = 2 + h2(i, 5) * 4; L.ellipse(x, y + 1, r + 1, r * 0.5, 0x9c8c88); L.ellipse(x, y - r * 0.4, r, r * 0.7, (px, py) => (py < y - r * 0.5 ? 0xfcf4e4 : 0xc8bab0)); }
    D.paintRange(N, { ridge: (x) => RY(x - 40) + 74 + vnoise(x / 10, 0, 4917) * 5, cols: [0xe8d8c4, 0xb8acb4, 0x8480a0, 0x5c5c84], foot: 0x6c6c90, grain: 18, light: 1, seed: 4918 });
    return { far, L, N };
  }
  function road(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 432, n >= 33 ? 62 : 40, { r: 12, halo: 120 }); f.layer(A.road.far, 0.5, { x: -40 }); f.layer(A.road.L, 1, { x: -40 }); f.layer(A.road.N, 1, { x: -40 }); const P = f.at(1), mx = 250, my = Math.round(RY(mx) + 60), c = {}, down = n > 30 || v > 2.6;
    const helped = n === 34 && v > 2.8;
    if (!helped) c.man = { person: down ? 'hurt' : 'nahor', x: mx, y: my, scale: 3, dir: 1, pose: down ? 'lie' : 'stand', hand: null };
    if (n === 30) for (let i = 0; i < 3; i++) { const x = down ? [372, 408, 440][i] : [214, 290, 312][i]; c[`thief${i}`] = { person: ['cainan', 'jabal', 'philistine'][i], cloth: [[0x6c5058, 0x4c3844, 0x342834], [0x5c5c50, 0x444438, 0x2c2c28], [0x74503c, 0x50382c, 0x382820]][i], x, y: RY(x) + [22, 34, 58][i], scale: 3, dir: down || i === 0 ? 1 : -1, hold: down && i === 1 ? 'sack' : 'wood', look: 'ahead' }; }
    if (n === 31) c.priest = { person: 'priestman', turban: [0xfffcf0, 0xd0c8c0], x: v < 1.8 ? 178 : 356, y: RY(v < 1.8 ? 178 : 356) + 7, scale: 3, dir: 1, look: 'ahead', hand: [-3, -16] };
    if (n === 32) c.levite = { person: 'levite', turban: HAT, x: v < 2.6 ? 206 : 372, y: v < 2.6 ? RY(206) + 34 : RY(372) + 8, scale: 3, dir: 1, look: v < 2.6 ? 'down' : 'ahead', hand: v < 2.6 ? [3, -20] : null };
    if (n >= 33) c.samaritan = { person: 'samaritan', turban: [0xd8705c, 0x984848], x: n === 33 ? 196 : helped ? 330 : 222, y: n === 33 ? RY(196) + 46 : helped ? RY(330) + 48 : RY(222) + 62, scale: 3, dir: 1, pose: n === 34 && !helped ? 'kneel' : 'stand', look: n === 33 || (n === 34 && !helped) ? 'down' : 'ahead', hand: n === 33 ? [5, -17] : helped ? null : [9, -7] };
    if (n >= 33) { const x = n === 33 ? 130 : Math.round(s.track('ass', n === 34 && v > 0.6 ? 262 : 146, 1.4)), y = Math.round(RY(x) + 44); D.creature(D.scaled(P, x, y, 4), 'donkey', x, y, { dir: 1, frame: n === 34 && v < 2.2 ? t * 3 : 0 }); if (helped) c.rider = { person: 'hurt', x: 254, y: Math.round(RY(262) + 44) - 21, z: 9000, scale: 3, dir: 1, pose: 'sit', look: 'down', hand: [5, -7], fade: 0.7 }; }
    D.drawCast(f, s, A.mem, c, { man: n === 30 ? 150 : mx, thief0: 60, thief1: 380, thief2: 420, priest: 30, levite: 30, samaritan: 60, rider: 254 }, { walk: () => ({ pace: 80, max: 2 }), fade: 0.7, wind: 0.4 });
    if (n === 34 && !helped) { for (const d of [0, 12]) P.rect(mx - 12 + d, my - 14, 5, 7, 0xfcf8ec); P.rect(236, my - 4, 6, 9, 0xb86c4c); P.rect(238, my - 7, 3, 3, 0xe0a07c); }
    if (n >= 33 && !helped) f.light(mx, my - 24, 90, 0.35, 1);
  }

  // ================================================================ the inn yard next morning (10:35)
  function paintInn(k) {
    const L = k.layer(560, 270);
    for (let y = 58; y < 196; y++) for (let x = 0; x < 560; x++) { const u = x % 92, room = y > 136 && u > 14 && u < 78, open = y > 78 && y < 118 && u > 8 && u < 84; L.put(x, y, y < 61 ? 0xf8dcc4 : room ? mixc(0x5c4850, 0x3c303c, (y - 136) / 60) : open ? mixc(0x846874, 0x6c5464, (y - 78) / 40) : plaster(x, y, 0xe4c4a8, 0xbc9c90, 4920)); }
    L.rect(0, 118, 560, 6, 0xa07454); L.rect(0, 118, 560, 2, 0xdcac7c); L.rect(0, 102, 560, 3, 0xb0805c); for (let x = 2; x < 560; x += 9) L.rect(x, 104, 2, 14, 0x8c6048); for (let x = 0; x < 560; x += 92) L.rect(x + 2, 62, 6, 134, 0x8c6048);
    D.paintLand(L, { top: 0, line: 194, seed: 4921, cols: [0xd4b494, 0xc4a484, 0xac8c74, 0x947868, 0x7c665c], marks: [['stone', 5, [0xf0d8b8, 0xac9080, 0x786460]]] });
    L.line(300, 196, 330, 122, 0x9c7050, 3); L.line(314, 196, 344, 122, 0x9c7050, 3); for (let i = 0; i < 8; i++) L.line(302 + i * 3.7, 190 - i * 9, 316 + i * 3.7, 190 - i * 9, 0xc89468, 2);
    return L;
  }
  function inn(f, s, A, t, v) {
    f.camera(0); D.shine(f, 80, 54, { r: 12, halo: 120 }); f.layer(A.inn, 1, { x: -40 }); const P = f.at(1);
    P.rect(82, 200, 92, 6, 0xb08058); P.rect(86, 206, 4, 12, 0x7c5440); P.rect(166, 206, 4, 12, 0x7c5440); P.rect(82, 194, 92, 7, 0xe8d8c0);
    D.creature(D.scaled(P, 392, 250, 5), 'donkey', 392, 250, { dir: 1 }); D.drawCast(f, s, A.mem, { hurtbed: { person: 'hurt', x: 122, y: 196, scale: 3, dir: 1, pose: 'lie' }, host: { person: 'eli', x: 238, y: 250, scale: 4, dir: 1, smile: true, look: 'ahead', hand: [9, -13] }, samaritan2: { person: 'samaritan', turban: [0xd8705c, 0x984848], x: 304, y: 252, scale: 4, dir: -1, look: 'ahead', smile: true, hand: v < 3 ? [8, -14] : [-8, -18] } }, { hurtbed: 122, host: 238, samaritan2: 330 }, { walk: () => ({ pace: 40, max: 1 }), wind: 0.3 });
    P.rect(121, 180, 13, 4, 0xfcf8ec); for (const x of [270, 276]) P.ellipse(x, 197, 2, 2, 0xf0f4f8); f.light(271, 196, 60, 0.55, 1); f.light(126, 180, 70, 0.7, 1);
  }

  // ================================================================ Martha's kitchen (10:38-42)
  function paintHome(k) {
    const L = k.layer(540, 270);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 540; x++) { if (y > 188) { const p = (y - 188) / 82, r = Math.floor(Math.sqrt(p) * 6), u = (x - 270) / (0.6 + p) + 2000, j = u % 36 < 1.4 || Math.abs(Math.sqrt(p) * 6 - r) < 0.07; L.put(x, y, j ? 0x84604c : mixc(0xe0b488, 0xb88c6c, h2(Math.floor(u / 36), r) * 0.8)); continue; } if (x > 400 && x < 464 && y > 74) { L.put(x, y, 0xf8f0d4); continue; } L.put(x, y, y < 16 ? (x % 54 < 15 ? 0x7c5444 : 0x503840) : y > 158 ? plaster(x, y, 0xf0dcc0, 0xd4b89c, 4930) : plaster(x, y, 0xc8705c, 0x9c5050, 4931)); }
    L.rect(394, 68, 76, 7, 0x4c7ca0); L.rect(394, 68, 6, 122, 0x4c7ca0); L.rect(464, 68, 6, 122, 0x3c6488); L.poly([[470, 72], [500, 60], [500, 206], [470, 190]], (x, y) => ((x - 470) % 8 < 1 ? 0x345878 : 0x5c90b0)); // the blue door, standing open
    L.poly([[44, 188], [52, 112], [128, 112], [136, 188]], (x, y) => plaster(x, y, 0xe4c8a8, 0xb89880, 4932)); L.ellipse(90, 172, 25, 26, (x, y) => (y < 188 ? 0x382830 : null)); L.rect(46, 106, 88, 7, 0xf4dcbc);
    for (const [x, y, w] of [[160, 84, 96], [160, 116, 96]]) { L.rect(x, y, w, 4, 0x7c5444); for (let i = 0; i < 5; i++) { const px = x + 10 + i * 19, r = 5 + h2(i, y) * 3; L.ellipse(px, y - r, r, r, (q) => (q < px ? 0xe0b088 : 0xac7860)); L.rect(px - 2, y - r * 2 - 2, 5, 3, 0xe8c09c); } }
    for (let i = 0; i < 4; i++) { L.line(286 + i * 18, 16, 286 + i * 18, 34, 0xb89870, 1); for (let j = 0; j < 7; j++) L.ellipse(286 + i * 18 + (h2(i, j) - 0.5) * 7, 36 + j * 3, 3, 3, i % 2 ? 0xf0e0cc : 0x74905c); }
    return L;
  }
  function home(f, s, A, t, v, n) {
    f.camera(0); f.layer(A.home, 1, { x: -30 }); const P = f.at(1); D.fire(P.as('fire'), t, 60, 186, 9, 13, 1); P.ellipse(60, 162, 14, 9, (x) => (x < 58 ? 0x7c6464 : 0x4c4048)); f.light(60, 172, 110, 0.85, 1); f.light(402, 160, 190, 0.8, 1); for (let i = 0; i < 6; i++) { const u = (t * 0.2 + i / 6) % 1; P.ellipse(60 + Math.sin(u * 6 + i) * 4, 152 - u * 40, 2 + u * 3, 2 + u * 2, 0xc8a8a0); }
    const c = {}, busy = n === 39 || n === 42;
    c.jesus = { x: n === 38 ? 366 : 326, y: n === 38 ? 246 : 232, scale: 4, dir: -1, pose: n === 38 ? 'stand' : 'sit', look: 'ahead', smile: n !== 41, hand: { 39: [8, -14], 41: [9, -17], 42: [6, -9] }[n] || null };
    c.martha = { person: 'martha', x: n === 38 ? 262 : busy ? 112 : 194, y: n === 38 ? 246 : 242, scale: 4, dir: n === 39 ? -1 : 1, look: n === 42 ? 'ahead' : 'ahead', smile: n === 38, hold: n === 39 ? 'jar' : null, hand: { 38: [9, -13], 40: [10, -15], 41: [3, -12], 42: [3, -10] }[n] || null };
    c.marysis = { person: 'marysis', x: n === 38 ? 208 : 268, y: n === 38 ? 238 : 256, scale: n === 38 ? 3 : 4, dir: 1, pose: n === 38 ? 'stand' : 'sit', look: n === 40 ? 'down' : 'up', smile: true, hand: [4, -9] };
    if (n > 38) { P.rect(302, 226, 58, 6, 0xb88458); P.rect(302, 226, 58, 2, 0xe8bc88); P.rect(308, 232, 6, 18, 0x7c5440); P.rect(348, 232, 6, 18, 0x7c5440); }
    D.drawCast(f, s, A.mem, c, { jesus: 400, martha: 220, marysis: 200 }, { walk: () => ({ pace: 60, max: 2 }), wind: 0 });
    if (n > 38) { P.rect(20, 240, 74, 6, 0xb88458); P.rect(20, 240, 74, 2, 0xe8bc88); P.rect(26, 246, 6, 20, 0x7c5440); P.rect(82, 246, 6, 20, 0x7c5440); for (let i = 0; i < 4; i++) P.ellipse(32 + i * 16, 236, 7, 4, i % 2 ? 0xe0a868 : 0x8ca060); } f.light(290, 210, 90, n === 42 ? 0.7 : 0.3, 1);
  }

  const wear = (who, cloth) => ({ ...D.PEOPLE[who], cloth });
  D.PEOPLE.hurt = wear('nahor', [0xe8dcc8, 0xbcac9c, 0x8c7c78]); D.PEOPLE.priestman = wear('jared', [0xfcf8ec, 0xd8d4d0, 0xa0a0b4]); D.PEOPLE.levite = wear('isaacman', [0x90a8cc, 0x647ca8, 0x445880]); D.PEOPLE.samaritan = wear('jabal', [0xd88c4c, 0xac6438, 0x74442c]); D.PEOPLE.martha = wear('milcah', [0xe0b458, 0xb48840, 0x7c5c34]); D.PEOPLE.marysis = wear('joanna', [0x7cb0a8, 0x548c88, 0x3c6464]);
  D.scene({
    id: 'samaritan',
    textArea: 'top',
    verses: {
      '10:25': 'On a street of steps a lawyer stands up to test Jesus: what must I do to have eternal life?',
      '10:26': 'Jesus turns the question back to him: what is written in the law?',
      '10:27': 'Hand on his heart, he answers: love God with all you are, and your neighbour as yourself.',
      '10:28': 'You are right, Jesus says. Do this, and you will live.',
      '10:29': 'But he wants to be in the right, and asks: who is my neighbour?',
      '10:30': 'On the steep road down to Jericho robbers set on a man, strip him, and leave him half dead.',
      '10:31': 'A priest comes down the road, sees him, and goes by close to the wall on the other side.',
      '10:32': 'A Levite comes and looks at him, and crosses over too.',
      '10:33': 'Then a Samaritan comes with his donkey, sees him, and is filled with pity.',
      '10:34': 'He pours on oil and wine, binds his wounds, lifts him on to the donkey, and leads him to an inn.',
      '10:35': 'In the morning he gives the innkeeper two coins: look after him, and I will repay the rest.',
      '10:36': 'Which of the three, Jesus asks, was a neighbour to him?',
      '10:37': 'The one who was kind to him, says the lawyer, his eyes down. Go, and do the same.',
      '10:38': 'In a village a woman named Martha welcomes Jesus into her house.',
      '10:39': 'Her sister Mary sits down at his feet to listen, while Martha works at the hearth.',
      '10:40': 'Martha comes over: Lord, do you not care that she leaves me to do it all? Tell her to help me.',
      '10:41': 'Martha, Martha, he says, reaching out a hand, you are anxious about so many things.',
      '10:42': 'Only one is needed. Mary has chosen it, and it will not be taken from her.',
    },
    setup(k) { return { mem: {}, stair: paintStair(k), road: paintRoad(k), inn: paintInn(k), home: paintHome(k) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { stair: 110, road: 120, inn: 60, home: 150 }[where], 1.8);
      f.haze = 0.09; f.wash = 0.4;
      ({ stair, road, inn, home })[where](f, s, A, t, v, n);
      A.where = where;
    },
    post(f, s, A) { if (A.where === 'home') D.shaft(f, s.now, 402, 250, 0.2, { spread: 60, lean: -0.7, color: [1, 0.9, 0.7] }); },
  });
})(globalThis.Diorama);
