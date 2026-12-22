// Joshua 2. Two spies lodge at the house of Rahab, which is built on the wall of Jericho. She hides them under flax
// on her roof, sends the king's men the wrong way, and asks them to spare her family. She lets them down by a cord
// through her window; the scarlet thread in it will be the sign. They hide three days in the hills and go back.
// Its own: one house, cut open from roof to foundations, standing in the thickness of a city wall at night. Lamp
// orange inside, blue-black outside, and one line of scarlet. The camera goes up to the flax on the roof and down
// the whole height of the wall with the cord.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  const placeOf = (n) => (n <= 21 ? 'house' : n === 22 ? 'hills' : 'camp');
  const SKIES = {
    dusk: { cols: [0x2c2c5c, 0x584878, 0x98688c, 0xdc9484, 0xf8c48c], amb: [0.7, 0.6, 0.7] },
    night: { cols: [0x080e28, 0x0c1638, 0x142248, 0x20325c, 0x304870], amb: [0.36, 0.4, 0.62] },
    deep: { cols: [0x060a20, 0x0a1230, 0x101c40, 0x1a2a54, 0x284068], amb: [0.34, 0.4, 0.64] },
    first: { cols: [0x28345c, 0x4c5480, 0x8c7c98, 0xd4a494, 0xf4d0a0], amb: [0.66, 0.62, 0.72] },
    hot: { cols: [0x5088bc, 0x84a8c8, 0xb8c8cc, 0xe4dcc4, 0xf4e8c8], amb: [1.04, 0.98, 0.92] },
    morn: { cols: [0x5c80ac, 0x98a8c0, 0xd4c4b8, 0xf4d8ac, 0xfce8bc], amb: [0.98, 0.92, 0.86] },
  };
  const skyOf = (n) => (n === 1 ? 'dusk' : n <= 7 ? 'night' : n <= 20 ? 'deep' : n === 21 ? 'first' : n === 22 ? 'hot' : 'morn');

  // ================================================================ the house on the wall (2:1-21)
  // the roof is at 120, the floor at 200, the ground outside at 330; the wall stands from 334 to 366
  const ROOF = 120, FLOOR = 200, FOOT = 330, W0 = 334, W1 = 366, WIN = [152, 180], X0 = 132;
  function paintHouse(k) {
    const far = k.layer(720, 420), L = k.layer(720, 420);
    D.paintRange(far, { ridge: (x) => 150 - Math.exp(-(((x - 610) / 90) ** 2)) * 58 + vnoise(x / 20, 0, 4201) * 14, cols: [0x7c88a8, 0x5c688c, 0x444e74, 0x343c5c], foot: 0x7c88a0, grain: 26, light: -1, seed: 4202 });
    for (let y = 176; y < 420; y++) for (let x = 0; x < 720; x++) far.put(x, y, mixc(0x74808c, 0x485464, clamp((y - 176) / 170 + (vnoise(x / 26, y / 6, 4203) - 0.5) * 0.4, 0, 1)));
    // other houses of the town, stepping up behind on the left
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = -10 + i * 42 + r * 15, h = 104 - r * 26 + Math.floor(h2(i, r) * 22), w = 38 + Math.floor(h2(r, i) * 10); if (x + w > X0 + 30) continue; const lit = [0x9c8c88, 0x8c7c7c, 0x7c6c70][r]; L.rect(x, FLOOR - h, w, h, lit); L.rect(x, FLOOR - h, w, 3, 0xb8a89c); L.rect(x + w - 8, FLOOR - h + 3, 8, h - 3, 0x5c5060); if (h2(i, r + 4) > 0.4) L.rect(x + 10, FLOOR - h + 12, 5, 7, h2(i, r + 9) > 0.5 ? 0xf8b860 : 0x3c3444); }
    // under the floor, the old town's brick and rubble: the wall stands on its slope
    const bank = (x) => (x < W1 ? FLOOR : FOOT + Math.max(0, 22 - (x - W1)) * -1 + Math.sin(x / 40) * 2);
    for (let x = 0; x < 720; x++) for (let y = Math.floor(bank(x)); y < 420; y++) { const d = y - bank(x); if (x < W1) { const row = Math.floor(y / 9), off = (row % 2) * 9, j = y % 9 < 1 || (x + off) % 18 < 1; L.put(x, y, d < 4 ? 0xb09880 : j ? 0x54484c : mixc(0x8c786c, 0x64545c, clamp(h2(row, Math.floor((x + off) / 18)) * 0.8 + d / 400, 0, 1))); } else L.put(x, y, d < 2 ? 0xb0a890 : mixc(0x8c8878, 0x54565c, clamp(d / 80 + (vnoise(x / 12, y / 4, 4205) - 0.5) * 0.5, 0, 1))); }
    // the room, cut open: back wall, ceiling beams, roof
    for (let y = ROOF + 8; y < FLOOR; y++) for (let x = X0; x < W0; x++) L.put(x, y, mixc(0xd8ac80, 0x9c7058, clamp(vnoise(x / 26, y / 16, 4206) * 0.8 + (y > 184 ? 0.2 : 0) + (bayer(x, y) - 0.5) * 0.14, 0, 1)));
    for (let x = X0 - 10; x < W0; x++) for (let y = ROOF; y < ROOF + 9; y++) L.put(x, y, y < ROOF + 2 ? 0xc8b090 : y < ROOF + 5 ? 0x8c7460 : (x % 22 < 9 ? 0x7c5840 : 0x4c3834));
    for (let y = ROOF - 9; y < FLOOR; y++) for (let x = X0 - 10; x < X0; x++) if (y < 148 || x < X0 - 6) L.put(x, y, x < X0 - 7 ? 0xc0a48c : 0x94786c); // the street wall, with its door
    L.rect(X0 - 10, 148, 10, 52, 0x5c4034);
    // the city wall itself, and the window through it
    for (let y = ROOF - 15; y < FOOT + 6; y++) for (let x = W0; x < W1; x++) { if (y > WIN[0] && y < WIN[1]) continue; const batter = y > 220 ? (y - 220) * 0.12 : 0; if (x > W1 - 1 + batter) continue; const row = Math.floor(y / 8), off = (row % 2) * 8, j = y % 8 < 1 || (x + off) % 16 < 1; L.put(x, y, x > W1 - 4 ? 0xb8a898 : j ? 0x64545a : mixc(0xa08c80, 0x786870, h2(row, Math.floor((x + off) / 16)))); }
    for (let i = 0; i < 3; i++) L.rect(W0 + i * 12, ROOF - 22, 8, 8, 0xa89488);
    L.rect(W0, WIN[1], W1 - W0, 3, 0x8c6048); L.rect(W0, WIN[0] - 2, W1 - W0, 3, 0x7c5440);
    // a ladder to the roof, beds, jars, a loom of red wool
    for (let y = ROOF + 2; y < FLOOR; y++) { for (const d of [0, 11]) L.rect(158 + d - (y - ROOF) * 0.12, y, 2, 1, 0x6c4836); if (y % 9 === 0) L.rect(159 - (y - ROOF) * 0.12, y, 11, 2, 0x8c6044); }
    L.rect(292, 150, 3, 50, 0x6c4836); L.rect(322, 150, 3, 50, 0x6c4836); L.rect(290, 150, 38, 3, 0x8c6044); for (let y = 153; y < 190; y++) for (let x = 296; x < 322; x++) L.put(x, y, y > 174 ? (x % 3 ? 0x9c7c64 : 0xe4d0b0) : (x + y) % 4 ? 0xb83438 : 0xd85850);
    return { far, L };
  }
  const FLAX = [0xd0c890, 0xa8a068, 0x7c7850];
  function flax(P, x, y, w, h, seed) { for (let i = 0; i < w * 1.6; i++) { const u = h2(i, seed), px = x + u * w, top = h * (1 - (2 * u - 1) ** 2 * 0.6), y0 = y - h2(seed, i) * top; P.line(px - 8, y0 + (h2(i, 91) - 0.5) * 4, px + 9, y0 + (h2(i, 92) - 0.5) * 4, FLAX[i % 3], 1); } }
  const torch = (f, t, x, y, i) => { const P = f.at(1); P.rect(x, y - 2, 2, 16, 0x6c4836); D.fire(P.as('torch'), t + i, x + 1, y - 2, 3, 11, 1); f.light(x, y - 8, 62, 0.95, 1); };
  function house(f, s, A, t, v, n) {
    const outside = n === 7, down = (n >= 15 && n <= 20);
    const cx = s.track('cx', n <= 2 ? -34 : n <= 5 ? -10 : outside ? 210 : n <= 14 ? 26 : 150, outside || n === 8 ? 2 : 3), cy = s.track('cy', down ? 74 : outside ? 62 : n === 21 ? 10 : -34, n === 15 ? 3 : 2.4);
    f.camera(cx, cy); D.overcast(f); D.drawStars(f, t, A.stars, n === 1 ? 0.1 : n === 21 ? 0.15 : n === 11 ? 1 : 0.75); if (n > 1) D.moon(f, 392, 40, 11, 0.24);
    f.layer(A.house.far, 0.55, { x: -40, y: 0 }); f.layer(A.house.L, 1, { x: -40, y: 0 });
    const ox = -40, rm = X0 + ox, P = f.at(1), wx0 = W0 + ox, wx1 = W1 + ox; // the layer starts 40 to the left
    // the lamp in the room
    P.rect(rm + 82, 184, 3, 16, 0x6c4836); P.ellipse(rm + 83, 183, 7, 3, 0xc08058); D.fire(P.as('lamp'), t, rm + 86, 181, 2, 8, 1); f.light(rm + 90, 172, 128, n === 21 ? 0.7 : 1.1, 1); f.light(wx0 + 16, 168, 40, 0.6, 1);
    // flax laid in order on the roof (2:6), and the men beneath it
    flax(P, rm + 96, ROOF - 1, 34, 13, 3); flax(P, rm + 172, ROOF - 1, 26, 11, 4);
    const hid = s.track('hid', n >= 4 && n <= 7 ? 1 : 0, 1.4);
    const c = {}, S = 2, roof = n >= 8 && n <= 14, at = (o) => ({ scale: S, ...o });
    if (n === 1) { c.spy1 = at({ person: 'shem', x: v > 1 ? rm + 38 : rm - 34, y: FLOOR, dir: 1, hold: 'staff' }); c.spy2 = at({ person: 'nahor', x: v > 1 ? rm + 14 : rm - 58, y: FLOOR, dir: 1 }); }
    if (n === 2 || n === 3) { c.spy1 = at({ person: 'shem', x: rm + 58, y: FLOOR, dir: n === 3 ? -1 : 1, pose: 'sit' }); c.spy2 = at({ person: 'nahor', x: rm + 122, y: FLOOR, dir: -1, pose: 'sit' }); }
    if (n <= 5 || n === 21) c.rahab = at({ person: 'rahab', x: n === 1 ? rm + 96 : n === 2 ? rm + 150 : n === 21 ? wx0 - 10 : rm + 16, y: FLOOR, dir: n === 21 ? 1 : -1, hand: { 1: [8, -13], 3: [6, -14], 4: [7, -15], 5: [10, -17], 21: [9, -17] }[n] || null, hold: n === 2 ? 'jar' : null });
    if (n === 6 || n === 7) c.rrahab = at({ person: 'rahab', x: n === 6 ? rm + 72 : rm + 60, y: ROOF, dir: 1, pose: n === 6 && v < 3 ? 'work' : 'stand', look: n === 6 ? 'down' : 'ahead' });
    if (roof) { c.rrahab = at({ person: 'rahab', x: n === 8 ? rm + 62 : rm + 72, y: ROOF, dir: 1, pose: n === 12 || n === 13 ? 'kneel' : 'stand', look: n === 11 ? 'up' : 'ahead', hand: { 8: [6, -12], 9: [8, -14], 10: [10, -20], 11: [3, -15], 12: [9, -14], 13: [6, -5] }[n] || null });
      c.rspy1 = at({ person: 'shem', x: rm + 116, y: ROOF, dir: -1, pose: n === 8 ? 'sit' : 'stand', hand: n === 14 ? [6, -23] : null }); c.rspy2 = at({ person: 'nahor', x: rm + 146, y: ROOF + 0, dir: -1, pose: n <= 10 ? 'sit' : 'stand', hand: n === 14 ? [5, -22] : null }); }
    if (down) { c.wrahab = at({ person: 'rahab', x: wx0 - 8, y: FLOOR, dir: 1, look: n === 15 ? 'down' : 'ahead', hand: n === 16 ? [12, -20] : n === 15 ? [9, -14] : n === 20 ? [4, -14] : [9, -15] });
      for (const i of [0, 1]) { const land = n > 15 || v > 2.4 + i * 1.8, y = Math.round(s.track(`climb${i}`, land ? FOOT - 1 : n === 15 && v < 0.1 ? 196 : 262 - i * 50, n === 15 ? 1.7 : 0.8)); c[`dspy${i}`] = at({ person: i ? 'nahor' : 'shem', x: land && y > FOOT - 8 ? wx1 + 42 + (1 - i) * 30 : wx1 + 9, y, dir: land && y > FOOT - 8 ? -1 : -1, look: n >= 16 ? 'up' : 'ahead', hand: !land ? [4, -22] : { 17: i ? null : [6, -20], 18: i ? [8, -23] : null, 19: i ? null : [7, -16], 20: i ? [7, -19] : null }[n] || null }); } }
    // her father's house, asleep below (2:13)
    const kin = s.track('kin', n === 13 || n === 18 ? 1 : 0, 1.2); if (kin > 0.02) { const Q = f.at(1, { reveal: kin }); for (const [i, w] of ['terah', 'milcah', 'lot', 'daughter'].entries()) { const x = rm + 34 + i * 38 + (i > 1 ? 12 : 0); D.person(D.scaled(Q, x, FLOOR, 2), x, FLOOR, { who: w, figure: 'crowd', old: i === 0, pose: i % 2 ? 'sit' : 'stand', dir: i < 2 ? 1 : -1, blink: true }); } f.light(rm + 90, 176, 110, 0.4 * kin, 1); }
    D.drawCast(f, s, A.mem, c, { spy1: rm - 34, spy2: rm - 58, rahab: rm + 96, rrahab: rm + 40, rspy1: rm + 116, rspy2: rm + 146, wrahab: wx0 - 40, dspy0: wx1 + 9, dspy1: wx1 + 9 }, { walk: () => ({ pace: 45, max: 2.2 }), fade: 0.7, wind: 0.3 });
    if (hid > 0.02) { for (const [i, w] of ['shem', 'nahor'].entries()) { const x = rm + 118 + i * 46; D.person(D.scaled(f.at(1, { reveal: hid }), x, ROOF, 2), x, ROOF, { who: w, figure: 'crowd', pose: 'lie', dir: 1, blink: i === 1 }); } flax(f.at(1, { reveal: hid }), rm + 92, ROOF - 1, 92, 12, 5); }
    if (roof || n === 6) f.light(rm + 100, 92, 100, 0.95, 1);
    // the king, told of it, at a lit window of the town (2:2)
    const king = s.track('king', n === 2 ? 1 : 0, 1.4); if (king > 0.02) { const K = f.at(1, { reveal: king }); K.rect(-22, 92, 70, 60, 0x4c3438); K.rect(-19, 95, 64, 56, 0xe0a060); D.person(D.scaled(K.as('king'), -2, 151, 2), -2, 151, { who: 'melchizedek', dir: 1, turban: [0xf0c050, 0xb88434], hand: [5, -11] }); D.person(D.scaled(K, 30, 151, 2), 30, 151, { who: 'philistine', figure: 'crowd', dir: -1, hand: [6, -17] }); f.light(12, 120, 80, 1 * king, 1); }
    // his men at the door, and then away with torches to the fords, and the gate shut behind them (2:3-7)
    if (n >= 3 && n <= 5) D.drawCrowd(f, s, A.mem, 'men', 4, (i) => ({ who: ['philistine', 'phichol', 'jared', 'philistine'][i], x: rm - 28 - i * 23 - (n === 5 && v > 2 ? 14 : 0), y: FLOOR, scale: 2, dir: n === 5 && v > 2 ? -1 : 1, hold: i === 1 ? 'staff' : null, hand: i !== 1 ? [6, -19] : null }), { dur: 1.6, fade: 0.8 }); if (n >= 3 && n <= 5) for (const i of [0, 2]) torch(f, t, rm - 16 - i * 23 - (n === 5 && v > 2 ? 26 : 0), 158, i);
    if (outside) for (let i = 0; i < 7; i++) { const x = Math.round(400 + i * 27 + Math.min(v, 7) * 15), y = 322 - i * 6; D.person(D.scaled(P, x, y, i > 3 ? 1 : 2), x, y, { who: i % 2 ? 'philistine' : 'phichol', figure: 'crowd', dir: 1, pose: 'walk', frame: t * 7 + i, hand: null }); if (i % 2 === 0) torch(f, t, x + 12, y - (i > 3 ? 20 : 40), i); }
    // the cord, and the scarlet thread she ties there (2:15-21)
    const cord = s.track('cord', down ? 1 : 0, 0.9); if (cord > 0.02) { const len = (FOOT - 14 - 176) * cord; for (let j = 0; j < len; j++) P.rect(wx1 + 3 + Math.sin(j / 26 + t * 1.2) * (j / 60), 176 + j, 2, 1, j % 5 < 2 ? 0x9c7c54 : 0xe0c494); P.line(wx0 - 2, 170, wx1 + 3, 176, 0xe0c494, 2); f.light(wx1 + 40, 296, 120, 0.85, 1); }
    const red = s.track('red', n === 18 || n === 21 ? 1 : 0, 1.6); if (red > 0.02) { const T = f.at(1).as('thread'), len = (n === 21 ? 54 : 30) * red; T.line(wx1 - 6, WIN[0] + 4, wx1 + 2, WIN[1] - 4, 0xe03038, 3); for (let j = 0; j < len; j++) T.rect(wx1 + 1 + Math.sin(j / 9 + t * 1.6) * (1 + j / 20), WIN[1] - 5 + j, 3, 1, j % 6 < 2 ? 0xa81c2c : 0xf0444c); f.light(wx1 + 4, 184, 50, 0.8 * red, 1); }
  }

  // ================================================================ three days in the hills (2:22)
  function paintHills(k) {
    const L = k.layer(560, 270);
    D.paintLand(L, { top: 0, line: 176, seed: 4220, cols: [0xe0cca0, 0xd0b88c, 0xb8a078, 0x9c8668, 0x806c58], marks: [['stone', 7, [0xf4e8cc, 0xb4a088, 0x70605c]], ['grass', 5, [0xc8c490, 0x98946c, 0x605c4c]]] });
    D.paintRange(L, { ridge: (x) => 52 + Math.max(0, x - 318) * 2.6 + vnoise(x / 18, 0, 4221) * 18, cols: [0xf4e8cc, 0xd4c0a0, 0xb09c84, 0x88786c], foot: 0xd8c49c, grain: 30, strata: 13, light: 1, seed: 4222 });
    for (let y = 130; y < 264; y++) for (let x = 60; x < 300; x++) { const cave = Math.hypot((x - 176) / 92, (y - 222) / 78) + vnoise(x / 11, y / 11, 4223) * 0.18; if (cave < 1) L.put(x, y, mixc(0x2c2430, 0x6c544c, clamp(cave ** 3 + (y > 244 ? 0.5 : 0) + (bayer(x, y) - 0.5) * 0.12, 0, 1))); else if (cave < 1.05 && y < 222) L.put(x, y, 0xe0cca8); }
    return L;
  }
  function hills(f, s, A, t, v) {
    f.camera(0); D.shine(f, 392, 34, { r: 13, halo: 110 }); f.layer(A.hills, 1, { x: -40 });
    D.drawCast(f, s, A.mem, { h1: { person: 'shem', x: 176, y: 250, scale: 3, dir: 1, pose: 'kneel', hand: v > 1.5 ? [10, -14] : null }, h2: { person: 'nahor', x: 116, y: 252, scale: 3, dir: 1, pose: 'sit' } }, { h1: 176, h2: 116 }, { wind: 0.2 });
    f.light(150, 210, 110, 0.75, 1);
    for (let i = 0; i < 7; i++) { const x = Math.round(452 - ((i * 17 + t * 6) % 130)), y = 196 + (i % 3) * 5; D.person(f.at(1), x, y, { who: i % 2 ? 'philistine' : 'phichol', figure: 'crowd', dir: -1, pose: 'walk', frame: t * 4 + i, hold: i % 3 ? null : 'staff' }); }
  }

  // ================================================================ back to Joshua, among the acacias (2:23-24)
  function paintCamp(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 128 + Math.sin(x / 66) * 8 + vnoise(x / 24, 0, 4230) * 9, cols: [0xd4b8a8, 0xb49c98, 0x948088, 0x746878], foot: 0xe8d4b8, grain: 24, light: 1, seed: 4231 });
    D.paintLand(L, { top: 0, line: 160, seed: 4232, cols: [0xdcc898, 0xc8b080, 0xb0986c, 0x947e5a, 0x78664c], marks: [['grass', 12, [0xd8d098, 0x9c946c, 0x605c48]], ['stone', 4, [0xf0e4cc, 0xb4a48c, 0x746860]]] });
    return { L, tents: [0, 1].map((i) => D.paintTent(k, { w: 64 + i * 40, h: 34 + i * 20, seed: 4233 + i, cols: [0xa08070, 0x74584f, 0x4c3a3c] })), tree: D.paintPlant(k, 'acacia', 4235, 1.7) };
  }
  function camp(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 90, 50, { r: 13, halo: 120 }); f.layer(A.camp.L, 1, { x: -40 });
    for (const [i, [x, y]] of [[40, 176], [132, 172], [252, 176]].entries()) D.place(f, A.camp.tents[0], x, y); D.place(f, A.camp.tree, 366, 214); D.place(f, A.camp.tents[1], 70, 216);
    D.drawCast(f, s, A.mem, { joshua: { x: 196, y: 252, scale: 4, dir: 1, look: 'ahead', smile: n === 24, hand: n === 24 ? [3, -14] : null }, c1: { person: 'shem', x: 276, y: 252, scale: 4, dir: -1, hand: n === 23 ? [9, -13] : [9, -20] }, c2: { person: 'nahor', x: 330, y: 256, scale: 4, dir: n === 24 ? 1 : -1, hand: n === 24 ? [10, -17] : null } }, { joshua: 196, c1: 420, c2: 460 }, { walk: () => ({ pace: 60, max: 2.6 }), wind: 0.4 });
  }

  D.PEOPLE.rahab = { ...D.PEOPLE.ruth, cloth: [0xe0b070, 0xb8844c, 0x805838] };

  D.scene({
    id: 'rahab',
    textArea: 'top',
    verses: {
      '2:1': 'At dusk two men from Joshua slip into Jericho and in at the door of Rahab, whose house stands on the city wall.',
      '2:2': 'At a lit window the king is told: men of Israel have come here tonight.',
      '2:3': 'His men are at her door with torches: bring out the men who came to you.',
      '2:4': 'Rahab stands in the doorway. Men came, she says; I did not know from where. Above her the two lie hidden.',
      '2:5': 'She points away down the street: they left when it was dark. Go after them quickly.',
      '2:6': 'On the roof she lays stalks of flax over the two men.',
      '2:7': 'The torches hurry out across the plain toward the fords of the Jordan, and the gate is shut behind them.',
      '2:8': 'Before they sleep she comes up to them on the roof.',
      '2:9': 'I know the LORD has given you the land, she says; we are all afraid of you.',
      '2:10': 'Her arm sweeps out over the dark: we have heard how he dried up the Red Sea before you.',
      '2:11': 'She looks up, and the stars burn brighter: the LORD your God is God in heaven above and on earth beneath.',
      '2:12': 'She kneels to them: swear to me by the LORD that you will be kind to my father’s house.',
      '2:13': 'In the lit room below are her father and mother, her brothers and sisters: save our lives.',
      '2:14': 'The two men raise their hands: our life for yours.',
      '2:15': 'She lets them down by a cord through the window, all the way down the city wall.',
      '2:16': 'From the window she points to the hills: hide there three days, until they come back.',
      '2:17': 'At the foot of the wall they look up to her: we will keep the oath you made us swear.',
      '2:18': 'Tie this scarlet thread in the window, and bring your whole family into the house.',
      '2:19': 'Whoever is inside with you, his blood will be on our heads.',
      '2:20': 'But if you tell anyone, we are free of the oath.',
      '2:21': 'So be it, she says. They are gone, and in the first light she ties the scarlet line in the window.',
      '2:22': 'From a cave in the hills they watch the king’s men search the road, and find nobody.',
      '2:23': 'They cross back over the river to Joshua, and tell him all that happened.',
      '2:24': 'Truly, they say, the LORD has given us the whole land.',
    },
    setup(k) { return { mem: {}, house: paintHouse(k), hills: paintHills(k), camp: paintCamp(k), stars: D.makeStars(190, 520, 150) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { house: 180, hills: 160, camp: 140 }[where], 2.5);
      f.haze = 0.09; f.wash = 0.45;
      ({ house, hills, camp })[where](f, s, A, t, v, n);
      A.where = where;
    },
    post(f, s, A) { if (A.where === 'camp') D.haze(f, s.now, 150, 190, 0xf0dcc0, 0.3, 0.6); },
  });
})(globalThis.Diorama);
