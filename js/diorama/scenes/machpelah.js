// Genesis 23. Night in a goat-hair tent at Kirjath-arba, close to: Sarah lies still by a low lamp, and at
// grey dawn Abraham comes in and kneels to weep for her. Then the gate of the city, seen from inside its
// passage: the sons of Heth on the stone benches along both walls, Abraham standing between them, and through
// the bright outer gate the very field and cave he asks for. The silver is weighed close to, on a cloth, until
// the beam hangs level. Last, the field of Machpelah at evening, the bier carried up the path between its
// terraces to the cave in the rock, and at dusk the stone set in its mouth.
// Its own: a bargain seen from the shade. One-point perspective down a gate passage of cyclopean limestone,
// cool grey stone around a bright doorway of honey light with the field in it; and the one balance in the book.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, smooth, mixc } = D;

  const SKIES = {
    night: { cols: [0x080a1c, 0x10152e, 0x1a1e3e, 0x262a4c, 0x34345a], amb: [0.46, 0.42, 0.56] },
    dawn: { cols: [0x1a2042, 0x30365c, 0x585474, 0x8c7488, 0xc4988c], amb: [0.6, 0.56, 0.66] },
    morning: { cols: [0x6488bc, 0x98b2d4, 0xcedae2, 0xeee8d8, 0xfaf2e0], amb: [0.94, 0.92, 0.94] },
    noon: { cols: [0x5684c4, 0x88acd6, 0xc4d6e4, 0xf2ead2, 0xfff4da], amb: [1.02, 0.97, 0.88] },
    evening: { cols: [0x46467a, 0x86668a, 0xd48674, 0xf2b07a, 0xfcd6a0], amb: [1.02, 0.8, 0.66] },
    dusk: { cols: [0x1a1e46, 0x363866, 0x645276, 0xa06e7a, 0xd49484], amb: [0.66, 0.6, 0.74] },
  };
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n <= 2 ? 'tent' : n === 16 ? 'silver' : n >= 19 ? 'field' : 'gate');
  const skyName = (n) => (n === 1 ? 'night' : n === 2 ? 'dawn' : n <= 11 ? 'morning' : n <= 18 ? 'noon' : n === 19 ? 'evening' : 'dusk');

  // cool limestone in shade, light to dark
  const STONE = [0xdcd0c0, 0xb8ac9e, 0x948a84, 0x726a6c, 0x524c54, 0x36323c];
  // Big irregular blocks: which block a point is in, how near its edge, and where in it.
  function block(x, y, seed, cw, ch) {
    const gx = Math.floor(x / cw), gy = Math.floor(y / ch);
    let d1 = 9, d2 = 9, id = 0, cx = 0, cy = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const X = gx + i, Y = gy + j, px = (X + 0.2 + h2(X, Y * 7 + seed) * 0.6) * cw, py = (Y + 0.2 + h2(X * 3, Y + seed) * 0.6) * ch;
      const d = Math.hypot((x - px) / cw, ((y - py) / ch) * 1.2);
      if (d < d1) { d2 = d1; d1 = d; id = X * 131 + Y; cx = px; cy = py; } else if (d < d2) d2 = d;
    }
    return { edge: d2 - d1, id, dx: (x - cx) / cw, dy: (y - cy) / ch };
  }
  // a cyclopean stone at (x, y): joints dark, each block rounded, lit from `side` (-1 left, 1 right)
  function masonry(x, y, seed, cw, ch, base, side, cols) {
    const b = block(x, y, seed, cw, ch);
    if (b.edge < 0.04) return cols[cols.length - 2];
    const rim = b.edge < 0.09 ? (b.dy > 0 || b.dx * side < 0 ? 0.6 : -0.5) : 0;
    const tone = base + h2(b.id, seed) * 0.7 + b.dy * 0.7 - b.dx * side * 0.5 + rim + (vnoise(x / 9, y / 7, seed) - 0.5) * 0.4 + bayer(x, y) * 0.5;
    return cols[clamp(Math.floor(tone), 0, cols.length - 2)];
  }

  // ---- the tent

  const HAIR = [0x5e4a42, 0x4a3a3a, 0x3a2e30, 0x2a2026, 0x1e171c];
  const DOOR = [372, 452, 178]; // the door's left and right edges and its sill, on the screen
  const doorTop = (x) => 44 + ((x - 412) / 40) ** 2 * 14;
  function paintTent(k) {
    const L = k.layer(520, 270);
    for (let lx = 0; lx < 520; lx++) {
      const x = lx - 20, roof = 26 + 12 * Math.sin(Math.PI * D.mod(x + 40, 150) / 150), floor = Math.round(166 + 3 * Math.sin(x / 23));
      for (let y = 0; y < 270; y++) {
        if (x > DOOR[0] && x < DOOR[1] && y >= doorTop(x) && y < DOOR[2]) continue;
        let c;
        if (y < roof) { // the roof cloth from below, in long woven strips
          const strip = D.mod(y + x * 0.04, 11);
          c = HAIR[clamp(Math.floor(2.6 + (strip < 1 ? 1 : 0) + (roof - y) / 40 + bayer(x, y) * 0.5), 0, 4)];
        } else if (y < floor) { // the back wall, hanging in folds, with a woven band across it
          const fold = Math.sin(x / 7 + vnoise(x / 30, 0, 231) * 6);
          c = HAIR[clamp(Math.floor(1.4 - fold * 0.8 + (y - roof < 5 ? 1.2 : 0) + (floor - y < 4 ? 0.8 : 0) + bayer(x, y) * 0.6), 0, 4)];
          if (y >= 96 && y <= 105) c = y === 96 || y === 105 ? 0x6c5040 : D.mod(x + Math.abs(y - 100.5) * 2, 12) < 2 ? PAL.honey[4] : fold > 0.6 ? 0x5e3028 : PAL.terra[3];
        } else { // beaten earth, and a striped rug
          const ry = y - 176, left = 30 - ry * 1.1, right = 420 + ry * 0.7;
          if (ry >= 0 && x > left && x < right) {
            const band = Math.floor(ry / 9) % 4, edge = x - left < 3 || right - x < 3;
            c = edge ? 0x4a2a26 : [0x6e3a30, 0x7a5a40, 0x5e3430, 0x8a7458][band];
            if (band === 3 && D.mod(x + ry * 2, 16) < 3) c = 0x6e3a30;
          } else c = [0x6c5444, 0x5a4438, 0x483630][clamp(Math.floor(vnoise(x / 9, y / 3, 232) * 2 + bayer(x, y) * 0.8), 0, 2)];
        }
        L.put(lx, y, c);
      }
    }
    // the door flap, rolled back, and the pole that holds the roof
    for (let y = 34; y < 180; y++) for (let lx = DOOR[1] + 20; lx < DOOR[1] + 38; lx++) L.put(lx, y, lx < DOOR[1] + 24 ? 0x6e5a4c : HAIR[(Math.floor(y / 6) + lx) % 3 === 0 ? 3 : 2]);
    for (let y = 0; y < 182; y++) for (let d = 0; d < 6; d++) L.put(84 + d, y, PAL.wood[d < 1 ? 1 : d < 4 ? 2 : 4]);
    // her spindle leaning on the pole, a water jar, the fleece she lies on
    L.line(98, 184, 112, 120, PAL.wood[1]); L.ellipse(100, 176, 5, 2, PAL.wood[3]); L.ellipse(112, 118, 5, 7, 0xe8dcc4);
    L.ellipse(56, 178, 12, 15, (x, y) => (y < 168 ? PAL.terra[1] : x > 62 ? PAL.terra[4] : PAL.terra[2])); L.rect(51, 160, 10, 5, PAL.terra[3]);
    L.ellipse(220, 230, 74, 10, (x, y) => (y < 226 ? 0xa89478 : (x + y) % 5 < 1 ? 0x6e5c4c : 0x8c7862)); // a fleece
    L.ellipse(266, 221, 13, 5, (x, y) => (y < 220 ? PAL.cream : 0xd8ccb4)); // her pillow
    return L;
  }
  function paintNight(k) { // what the door looks out on: the hill country, and an oak
    const L = k.layer(150, 70);
    D.paintRange(L, { ridge: (x) => 22 + 9 * Math.sin(x / 31) + 4 * Math.sin(x / 9), cols: [0x34344e, 0x2a2a42, 0x222236, 0x1a1a2c], grain: 14, seed: 233 });
    L.ellipse(88, 16, 16, 12, 0x1e1e30); L.rect(86, 22, 4, 12, 0x1a1828);
    return L;
  }

  // ---- the gate

  // One-point perspective from inside the passage: the near portal frames x 80..400 from row 34 to the floor;
  // the outer gate, `FAR` times as far, frames 160..320 from row 87 to 205. Everything converges on VP.
  // In near units the portal is HW wide each side, UP above VP and 130 below; the benches are 18 high and
  // 34 deep along both walls.
  const VP = [240, 140], FAR = 0.5, HW = 160, UP = 106, BENCH = 126, OPEN = [172, 308, 100, 205];
  function paintGate(k) {
    const L = k.layer(600, 270);
    for (let lx = 0; lx < 600; lx++) {
      const x = lx - 60, ax = Math.abs(x - VP[0]), side = x < VP[0] ? 1 : -1;
      for (let y = 0; y < 270; y++) {
        let c;
        if (ax > HW || y < VP[1] - UP) {
          c = masonry(x + 600, y, 241, 70, 42, 1.6, side, STONE);
          if (y >= 4 && y < 34 && ax < 184) c = y === 33 ? STONE[5] : y > 29 ? STONE[4] : STONE[clamp(Math.floor(2.2 + (y - 4) / 40 + vnoise(x / 30, y / 8, 242) * 0.9 + bayer(x, y) * 0.5), 0, 4)]; // the lintel
          if (ax >= HW - 1 && ax <= HW + 2 && y > 34) c = STONE[1]; // the jamb catching light from the passage
        } else if (ax <= HW * FAR && y >= VP[1] - UP * FAR && y <= VP[1] + 130 * FAR) { // the outer gate's inner face, and its opening
          if (x > OPEN[0] && x < OPEN[1] && y > OPEN[2]) continue;
          c = masonry(x * 2, y * 2, 243, 70, 42, 2.4, 0, STONE);
          if (Math.abs(x - OPEN[0]) <= 1 || Math.abs(x - OPEN[1]) <= 1 || (y === OPEN[2] && x > OPEN[0] && x < OPEN[1])) c = STONE[1];
        } else {
          const top = (y - VP[1]) / 112, front = ax / BENCH, ceil = (VP[1] - y) / UP, floor = (y - VP[1]) / 130, wall = ax / HW;
          if (y > VP[1] && top >= 0.6 && top <= 1 && ax >= BENCH * top && ax <= HW * top) c = STONE[2 + (bayer(x, y) * 0.8 + (HW * top - ax) / 40 > 0.7 ? 0 : 1)]; // bench top
          else if (front >= 0.6 && front <= 1 && y >= VP[1] + 112 * front && y <= VP[1] + 130 * front) c = masonry(x * 3, y * 2, 244, 30, 14, 2.6, 0, STONE); // bench front
          else if (y < VP[1] && ceil >= FAR && ax <= HW * ceil) { // beams over the passage
            const z = (1 / ceil - 1) * 160;
            c = D.mod(z, 30) < 9 ? (D.mod(z, 30) < 2 ? PAL.wood[2] : PAL.wood[3]) : (x + Math.round(z)) % 4 ? 0x2a2228 : 0x382c30;
          } else if (y > VP[1] && floor >= FAR && ax <= HW * floor) { // paving, worn pale down the middle
            const X = (x - VP[0]) / floor, Z = (1 / floor - 1) * 160, b = block(X + 900, Z, 245, 48, 26);
            c = b.edge < 0.06 ? 0x4a4450 : [0xb8ac9c, 0x9a8f86, 0x7e7470, 0x625a5e][clamp(Math.floor(1.6 + h2(b.id, 246) * 0.9 - (Math.abs(X) < 44 ? 0.9 : 0) + Z / 160 * 0.6 + bayer(x, y) * 0.5), 0, 3)];
          } else { // the side walls going away
            const along = (1 / wall - 1) * 160, h = (y - VP[1]) / wall;
            c = masonry(along + 300, h + 300, 247, 60, 38, 2.5 + along / 200, side, STONE);
          }
        }
        L.put(lx, y, c);
      }
    }
    return L;
  }
  // Outside the gate: the road going down, the valley, and across it the field of Machpelah with its trees
  // round the borders and the cave in a ledge of white rock at its end. Drawn at depth 0.6 from (125, 100).
  const OUT = [125, 100], CAVE_OUT = [150, 57];
  const BORDER = [[98, 47], [110, 44], [122, 41], [136, 39], [166, 37], [180, 36], [194, 37], [204, 46], [204, 58], [96, 60], [112, 66], [140, 68], [170, 66], [192, 64]];
  function paintOutside(k) {
    const L = k.layer(230, 120);
    for (let x = 0; x < 230; x++) {
      const far = Math.round(26 + 5 * Math.sin(x / 23) + 3 * Math.sin(x / 9)), hill = Math.round(70 - x * 0.16 + 2 * Math.sin(x / 13)), road = 86;
      for (let y = far; y < 120; y++) {
        let c;
        if (y < hill) c = y - far < 2 ? 0xdcdcea : [0xc4c8dc, 0xb0b4d0][(y - far) > 6 ? 1 : 0];
        else if (y < road) {
          const d = y - hill, inField = x > 94 && x < 208 && y > 36 && y < 70;
          c = inField ? (d % 5 === 0 ? 0xe4d8b0 : [0xd4c47c, 0xb4ac68, 0x96985c][clamp(Math.floor(d / 9 + bayer(x, y) * 0.8), 0, 2)]) : [0xa8b07c, 0x8c9a6c, 0x76885e][clamp(Math.floor(d / 8 + bayer(x, y) * 0.8), 0, 2)];
          const ledge = CAVE_OUT[1] - 1 - (x - CAVE_OUT[0]) * 0.16;
          if (x > 132 && x < 180 && Math.abs(y - ledge) < 2.5 + vnoise(x / 6, 1, 252) * 2) c = y < ledge - 1 ? 0xf4ecdc : y < ledge + 1 ? 0xdcd0bc : 0xb8a898;
        } else { // the road down from the gate, pale and dusty
          const mid = Math.abs(x - 116 - (y - road) * 0.4) < 12 + (y - road) * 1.2;
          c = mid ? [0xf4e8cc, 0xe4d4b4][bayer(x, y) > 0.8 ? 1 : 0] : [0xd8c8a4, 0xc0ac88, 0xa89474][clamp(Math.floor(vnoise(x / 6, y / 3, 251) * 2 + bayer(x, y) * 0.7), 0, 2)];
        }
        L.put(x, y, c);
      }
    }
    L.rect(CAVE_OUT[0] - 2, CAVE_OUT[1] - 1, 4, 3, 0x3a2c30); L.put(CAVE_OUT[0] - 1, CAVE_OUT[1] - 2, 0x3a2c30); L.put(CAVE_OUT[0], CAVE_OUT[1] - 2, 0x3a2c30);
    for (const [x, y] of BORDER) L.ellipse(x, y - 2, 4, 3, (px, py) => (py < y - 3 ? 0xa4b08c : px > x + 1 ? 0x4c5c48 : 0x6c7c60));
    for (const [x, y] of BORDER) L.put(x, y + 1, PAL.wood[3]);
    return L;
  }
  // the benches: a seat at depth `sc` (1 near, FAR far) on the left (-1) or right (1) wall
  const seat = (side, sc) => [Math.round(VP[0] + side * 132 * sc), Math.round(VP[1] + 112 * sc + 2)];
  const floorY = (sc) => Math.round(VP[1] + 130 * sc);
  const HETH = [[0x6a7ab0, 0x4e5e8e, 0x364468], [0xb8704a, 0x925438, 0x683c2a], [0xd8c49c, 0xb8a078, 0x8a7656], [0x8a5a7a, 0x6c4460, 0x4c3046], [0x9aa070, 0x7c8256, 0x5a603e]];
  const ELDERS = [['h1', 'nahor', 1, 0.9, 2, 0], ['f1', 'terah', -1, 0.72, 1, 2], ['f2', 'methuselah', -1, 0.62, 1, 4], ['f3', 'jared', 1, 0.7, 1, 3], ['f4', 'reuel', 1, 0.6, 1, 1]];
  const PASSERS = [['p1', 'son', 196, 0], ['p2', 'daughter2', 216, 4], ['p3', 'son2', 286, 2]];

  function gateCast(s, n) {
    const v = s.vt, at = {};
    const abe = { person: 'abram', old: true, scale: 2, x: 252, y: floorY(0.96), dir: -1 };
    if (n === 3) Object.assign(abe, { x: v < 0.4 ? 336 : 252, look: v > 3 ? 'ahead' : 'down' });
    if (n === 4) abe.hand = [8, -16];
    if (n === 5 || n === 6) Object.assign(abe, { dir: 1, look: n === 6 ? 'up' : 'ahead' });
    if (n === 7 || n === 12) Object.assign(abe, { pose: 'work', hand: [6, -1], look: 'down', dir: n === 7 ? 1 : -1 }); // bowed to the ground
    if (n === 8) abe.hand = [7, -12];
    if (n === 9) Object.assign(abe, { dir: 1, hand: [9, -21], look: 'up' });
    if (n === 11) abe.look = 'down';
    if (n >= 13 && n <= 15) Object.assign(abe, { hold: 'sack', hand: n === 14 ? [3, -9] : [7, -13] });
    if (n === 17) Object.assign(abe, { x: 238, hand: [8, -12] });
    if (n === 18) Object.assign(abe, { x: 238, dir: 1, hand: [8, -17], smile: true });
    at.abe = abe;
    const up = n >= 10, eph = { person: 'phichol', cloth: [0xc85a48, 0xa0402f, 0x6e2c22], scale: 2, x: up ? 158 : 116, y: Math.round(s.track('ephronY', up ? floorY(0.94) : seat(-1, 0.95)[1], 1.2)), dir: 1, pose: up ? 'stand' : 'sit' };
    if (n === 9) eph.look = 'up';
    if (n === 11) eph.hand = [8, -18];
    if (n === 14) eph.hand = [7, -14];
    if (n === 15) Object.assign(eph, { hand: [6, -8], smile: true });
    if (n === 17) Object.assign(eph, { x: 214, hand: [7, -12], smile: true });
    if (n === 18) Object.assign(eph, { x: 190, hand: [8, -17] });
    at.ephron = eph;
    for (const [key, person, side, sc, scale, c] of ELDERS) {
      const stand = n >= 17, [sx, sy] = seat(side, sc);
      const o = { person, cloth: HETH[c], figure: 'crowd', old: c % 2 === 0, scale, x: stand ? sx - side * 14 * sc : sx, y: stand ? floorY(sc) : sy, dir: -side, pose: stand ? 'stand' : 'sit' };
      if ((n === 5 && key === 'h1') || (n === 6 && scale === 2)) o.hand = [8, -16];
      if (n === 6 && key !== 'h1') o.smile = true;
      if (n === 8 || n === 10) o.dir = side === 1 ? -1 : 1, o.look = 'ahead';
      if (n === 9 || n === 17) o.look = 'up';
      if (n === 18) o.hand = [7, -15];
      at[key] = o;
    }
    if (n >= 10) for (const [key, person, x, c] of PASSERS) at[key] = { person, cloth: HETH[c], figure: 'crowd', x, y: floorY(0.55), dir: x < 240 ? 1 : -1, look: n === 17 ? 'up' : 'ahead', hand: n === 18 && key === 'p3' ? [7, -14] : null };
    return at;
  }
  const GATE_START = { abe: 336, ephron: 116, h1: 359, f1: 145, f2: 158, f3: 332, f4: 319, p1: 290, p2: 290, p3: 300 };

  function gate(f, s, A, t, v, n) {
    f.camera(Math.round(s.track('cam', n === 3 ? 18 : n === 10 || n === 11 ? -14 : n === 18 ? 8 : 0, 3)));
    D.overcast(f);
    f.layer(A.outside, 0.6, { x: OUT[0], y: OUT[1] });
    // passers-by on the road beyond the gate, going about their day
    const Q = f.at(0.6);
    for (let i = 0; i < 2; i++) { const u = D.mod(t * 0.018 + i * 0.5, 1), x = OUT[0] + 40 + u * 150; D.person(Q, Math.round(x), OUT[1] + 96 + i * 6, { who: i ? 'son' : 'jubal', figure: 'crowd', dir: 1, pose: 'walk', frame: t * 3 + i }); }
    f.layer(A.gate, 1, { x: -60, y: 0 });
    A.cave = s.track('caveLit', n === 9 ? 1 : n >= 17 ? 0.6 : 0, 2);
    if (A.cave > 0.01) f.light(OUT[0] + CAVE_OUT[0], OUT[1] + CAVE_OUT[1], 26, A.cave, 0.6);
    D.drawCast(f, s, A.mem, gateCast(s, n), GATE_START, { fade: 1.2, walk: () => ({ pace: 30, max: 2.4 }) });
    // light through the outer gate, falling on the near people
    f.light(240, 160, 150, 0.35, 1);
  }

  // ---- the silver, weighed

  function paintClose(k) {
    const L = k.layer(480, 270), DIM = [0x74686a, 0x645a5e, 0x544c54, 0x463e48, 0x342e38];
    for (let x = 0; x < 480; x++) for (let y = 0; y < 270; y++) {
      if (y < 200) { L.put(x, y, masonry(x + 40, y, 261, 150, 96, 1 + (y / 200) * 0.7 + Math.abs(x - 240) / 400, x < 240 ? 1 : -1, DIM)); continue; }
      // a woven cloth over the bench: broad plain fields between narrow bands, widening toward us
      const r = Math.pow((y - 200) / 70, 0.8) * 6, band = Math.floor(r), w = r - band;
      let c = [0xd8c49c, PAL.terra[2], 0xd8c49c, 0x4a5e88][band % 4];
      if (band % 2 === 0 && w > 0.4 && w < 0.5) c = PAL.terra[3];
      if (y < 205) c = y < 203 ? STONE[2] : STONE[4];
      L.put(x, y, c);
    }
    return L;
  }
  const PIVOT = [240, 98], ARM = 150, DROP = 74;
  function silver(f, s, A, t, v) {
    f.camera(0); D.overcast(f);
    f.layer(A.close, 0, { x: 0, y: 0 });
    const P = f.at(0), B = P.as('balance');
    const fill = smooth(clamp((v - 0.8) / 5.2, 0, 1)), settle = Math.max(0, v - 6);
    const a = 0.2 * (1 - fill) + (fill >= 1 ? Math.sin(settle * 4) * 0.03 * Math.exp(-settle * 1.2) : Math.sin(t * 2.6) * 0.012);
    // the stand: a post on a wooden foot
    B.rect(PIVOT[0] - 3, PIVOT[1], 6, 226 - PIVOT[1], (x) => (x < PIVOT[0] - 1 ? PAL.wood[1] : x > PIVOT[0] + 1 ? PAL.wood[4] : PAL.wood[2]));
    B.rect(PIVOT[0] - 30, 224, 60, 10, (x, y) => (y < 226 ? PAL.wood[1] : x > PIVOT[0] + 20 ? PAL.wood[4] : PAL.wood[3]));
    B.ellipse(PIVOT[0], PIVOT[1] - 4, 5, 5, PAL.wood[2]);
    const ends = [-1, 1].map((d) => [PIVOT[0] + d * ARM * Math.cos(a), PIVOT[1] - d * ARM * Math.sin(a)]);
    for (let i = -ARM; i <= ARM; i++) { const x = PIVOT[0] + i * Math.cos(a), y = PIVOT[1] - i * Math.sin(a); B.put(x, y - 1, 0xe0b868); B.put(x, y, 0xb07c3c); B.put(x, y + 1, 0x704c2c); }
    ends.forEach(([ex, ey], i) => {
      const py = ey + DROP;
      for (const dx of [-28, 0, 28]) B.line(ex, ey, ex + dx, py, 0xc8b490);
      B.ellipse(ex, py + 4, 34, 8, (x, y) => (y < py + 1 ? 0xf0c878 : x > ex + 22 ? 0x7a4e2c : 0xc08a48)); // a bronze pan
      if (i === 0) for (const [dx, r] of [[-15, 9], [5, 10], [22, 6]]) B.ellipse(ex + dx, py - r * 0.6 + 1, r, r * 0.8, (x, y) => (y < py - r * 0.9 ? 0x6c6470 : x > ex + dx + r * 0.3 ? 0x2c2830 : 0x48424e)); // stone weights
      else { // the silver: rings and coils heaped in the pan
        const heap = Math.round(fill * 30);
        for (let j = 0; j < heap; j++) { const rx = ex + (h2(j, 262) - 0.5) * 48 * (1 - j / 44), ry = py - 1 - (j / 30) * 13 + h2(j, 263) * 2; B.ellipse(rx, ry, 4.5, 2.6, (x, y) => (Math.hypot(x - rx, (y - ry) * 1.7) < 1.6 ? null : y < ry ? 0xf4f4f0 : 0x9ca0a8)); }
      }
    });
    // Abraham's arm and hand from the right, pouring the silver out of a leather bag
    // (the hand is the bag's holder, not a figure: it comes in from the edge on purpose)
    const hx = Math.round(ends[1][0] + 14), hy = Math.round(ends[1][1] + 26), cloth = D.PEOPLE.abram.cloth, skin = D.PEOPLE.abram.skin;
    P.poly([[480, hy - 30], [480, hy + 14], [hx + 26, hy + 8], [hx + 22, hy - 12]], (x, y) => (y < hy - 8 - (x - hx) * 0.2 ? cloth[0] : (x * 3 + y) % 13 < 1 ? cloth[2] : cloth[1])); // the sleeve
    P.ellipse(hx + 14, hy - 1, 11, 10, (x, y) => (y < hy - 6 ? skin[0] : y > hy + 5 ? skin[2] : skin[1])); // the back of the hand
    P.ellipse(hx, hy, 14, 11, (x, y) => (y < hy - 6 ? 0xb07850 : x < hx - 8 ? 0x6a4430 : (x + y) % 7 < 1 ? 0x6a4430 : 0x8a5a3a)); // the bag
    P.rect(hx - 4, hy - 13, 8, 4, 0x5a3a2a);
    for (let i = 0; i < 4; i++) P.rect(hx + 2 + i * 3, hy - 9 + i, 3, 8, i % 2 ? skin[1] : skin[0]); // fingers round its neck
    if (fill < 1) for (let i = 0; i < 3; i++) { const u = D.mod(t * 1.6 + i / 3, 1), x = hx - 14 + u * 2, y = hy + 4 + u * (ends[1][1] + DROP - hy - 6); B.ellipse(x, y, 3, 1.6, u < 0.5 ? 0xf4f4f0 : 0xc8ccd4); P.glow(x - 1, y - 1, [1, 1, 0.94], 1); }
    f.light(240, 40, 300, 0.7, 0);
  }

  // ---- the field of Machpelah

  const crest = (x) => 172 - 62 * smooth(clamp((x - 30) / 360, 0, 1)) + 4 * Math.sin(x / 37);
  const CAVE = [352, 188], PATH = [[70, 264], [334, 190]], PATH_LEN = Math.hypot(264, 74);
  const pathAt = (d) => [lerp(PATH[0][0], PATH[1][0], d / PATH_LEN), lerp(PATH[0][1], PATH[1][1], d / PATH_LEN)];
  const pathX = (y) => lerp(PATH[1][0], PATH[0][0], (y - PATH[1][1]) / (PATH[0][1] - PATH[1][1]));
  const TERRACE = [0xe8d090, 0xccb474, 0xa89c64, 0x86844f, 0x646a46];
  const LEDGE = [0xf8ead2, 0xe4ccb0, 0xc4a690, 0x9c7c74, 0x6c5458];
  function paintField(k) {
    const L = k.layer(520, 210), top = 60;
    for (let lx = 0; lx < 520; lx++) {
      const x = lx - 20, c0 = crest(x), ledge = 74 * smooth(clamp((x - 236) / 70, 0, 1)) * (1 - smooth(clamp((x - 440) / 60, 0, 1)));
      for (let y = Math.max(top, Math.round(c0)); y < 270; y++) {
        const d = y - c0;
        let c;
        const m1 = Math.hypot((x - CAVE[0]) / 21, (y - CAVE[1] + 18) / 24), m2 = Math.hypot((x - 400) / 11, (y - 186) / 13);
        const mouth = (m1 < 1 && y < CAVE[1]) || (m2 < 1 && y < 190), lip = (m1 < 1.14 && y < CAVE[1] + 1) || (m2 < 1.2 && y < 191);
        if (mouth) c = mixc(0x1c141a, 0x4a3438, clamp((y - CAVE[1] + 40) / 44, 0, 1) * (x < CAVE[0] + 8 ? 1 : 0.5));
        else if (lip) c = y < CAVE[1] - 22 || (x < CAVE[0] && x < 400) ? LEDGE[0] : LEDGE[3];
        else if (d < ledge) { // the ledge of soft white rock the cave is cut into, in beds
          const bed = D.mod(y + vnoise(x / 40, 3, 271) * 8, 9);
          c = LEDGE[clamp(Math.floor(0.6 + (bed < 1.2 ? 1.6 : 0) + d / ledge * 1.2 - (x < 300 ? 0.4 : 0) + vnoise(x / 8, y / 6, 272) * 0.8 + bayer(x, y) * 0.5), 0, 4)];
        } else if (y >= PATH[1][1] && Math.abs(x - pathX(y)) < 3 + (y - 190) * 0.08) c = [0xf8e4c0, 0xe8cca4][bayer(x, y) > 0.75 ? 1 : 0];
        else { // terraces following the hill, wider toward us, each held up by a dry-stone wall
          const e = Math.sqrt(Math.max(0, d - ledge) + 6) * 3.1, step = Math.floor(e), r = e - step;
          if (r > 0.86) c = r > 0.94 ? 0x7c6c64 : 0xd8ccbc;
          else c = TERRACE[clamp(Math.floor(0.6 + h2(step, Math.floor((x + step * 37) / 110)) * 1.4 + r * 1.3 + (y - 150) / 90 + bayer(x, y) * 0.7), 0, 4)];
        }
        L.put(lx, y - top, c);
      }
    }
    return L;
  }

  function field(f, s, A, t, v, n) {
    f.camera(0);
    if (n === 19) D.shine(f, 74, 122, { r: 12, halo: 110, cols: [0xfff2cc, 0xffc488] }); else D.overcast(f);
    D.drawStars(f, t, A.stars, n === 20 ? s.p('23:20', 4) * 0.6 : 0);
    f.layer(A.hills, 0, { x: -20, y: 92 });
    f.layer(A.field, 0, { x: -20, y: 60 });
    for (const [x, dy, i] of [[40, 4, 0], [118, 2, 1], [196, 2, 2], [262, 1, 3], [452, 66, 4], [490, 78, 0]]) D.place(f, A.olives[i], x, Math.round(crest(x) + dy));
    const P = f.at(0);
    // the stone set in the cave's mouth (23:20)
    const shut = s.p('23:20', 2.4);
    if (shut > 0.01) f.at(0, { reveal: shut }).as('stone').ellipse(CAVE[0], CAVE[1] - 16, 19, 16, (x, y) => [0xb09484, 0x8a7070, 0x625058, 0x463a44][clamp(Math.floor(0.9 + (x - CAVE[0]) / 14 + (y - CAVE[1] + 16) / 16 + (vnoise(x / 4, y / 4, 273) - 0.5) * 1.2 + bayer(x, y) * 0.6), 0, 3)]);
    // the procession: Abraham ahead, the bier on four shoulders, Isaac behind
    const k = s.track('procession', n === 19 ? 1 : 0, 1.6);
    if (k > 0.01) {
      const go = smooth(clamp(v / 9, 0, 1)), lead = lerp(100, PATH_LEN - 6, go), Q = f.at(0, { reveal: k });
      const walking = n === 19 && go < 1, fr = walking ? t * 3 : 0, pose = walking ? 'walk' : 'stand';
      const who = (name, d, o) => { const [x, y] = pathAt(d); D.person(D.scaled(Q, Math.round(x), Math.round(y), 2), Math.round(x), Math.round(y), Object.assign({ who: name, dir: 1, pose, frame: fr }, o)); return [x, y]; };
      who('isaac', lead - 108, { figure: 'isaac', look: 'down' });
      const back = pathAt(lead - 72), front = pathAt(lead - 28);
      who('son2', lead - 66, { figure: 'crowd', hand: [3, -19], frame: fr + 1 }); who('jubal', lead - 22, { figure: 'crowd', hand: [3, -19], frame: fr + 2 });
      // the bier: two poles, and her body wound in linen
      const sh = (p) => [p[0], p[1] - 36];
      const [bx, by] = sh(back), [fx, fy] = sh(front), Bier = Q.as('bier');
      Bier.line(bx - 6, by + 1, fx + 6, fy - 1, PAL.wood[3], 2);
      const mx = (bx + fx) / 2, my = (by + fy) / 2 - 5, ang = Math.atan2(fy - by, fx - bx);
      for (let i = -22; i <= 22; i++) for (let j = -5; j <= 4; j++) if ((i / 23) ** 2 + (j / 5.5) ** 2 < 1) Bier.put(mx + i * Math.cos(ang) - j * Math.sin(ang), my + i * Math.sin(ang) + j, j < -2 ? PAL.cream : i % 7 === 0 ? 0xb8a890 : j > 2 ? 0xc8bca8 : 0xe8dfcc);
      who('son', lead - 72, { figure: 'crowd', hand: [3, -19] }); who('jabal', lead - 28, { figure: 'crowd', hand: [3, -19], frame: fr + 3 });
      who('abram', lead, { figure: 'abe', old: true, look: go > 0.9 ? 'up' : 'down' });
      f.light(mx, my, 70, 0.4, 0);
    }
    if (n === 20) {
      D.drawCast(f, s, A.mem, {
        abe20: { person: 'abram', old: true, scale: 2, x: 330, y: 194, dir: 1, pose: 'kneel', hand: [7, -12], look: 'down' },
        isaac20: { person: 'isaac', scale: 2, x: 292, y: 202, dir: 1, look: 'down' },
        w1: { person: 'nahor', cloth: HETH[0], old: true, scale: 2, x: 196, y: 236, dir: 1, hand: [8, -14] },
        w2: { person: 'reuel', cloth: HETH[1], scale: 2, x: 164, y: 248, dir: 1 },
      }, { abe20: 330, isaac20: 292, w1: 196, w2: 164 }, { fade: 1.6 });
      f.light(320, 160, 120, 0.55, 0); f.light(180, 210, 90, 0.4, 0);
    }
    A.olivesWind = n === 19 ? 1 : 0.5;
  }

  // ---- the tent at night

  function tent(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f);
    D.drawStars(f, t, A.stars, n === 1 ? 1 : 0.5);
    f.layer(A.night, 0, { x: 352, y: 118 });
    f.layer(A.tent, 0, { x: -20, y: 0 });
    const P = f.at(0);
    D.person(D.scaled(P, 216, 228, 3), 216, 228, { who: 'sarai', figure: 'sarah', old: true, pose: 'lie', dir: -1, blink: true });
    // a striped wool blanket over her, to the shoulder
    P.as('sarah').poly([[166, 217], [218, 212], [228, 215], [228, 227], [164, 227]], (x, y) => (y < 215 ? PAL.terra[1] : D.mod(x, 14) < 3 ? PAL.terra[4] : D.mod(x, 14) < 5 ? PAL.honey[3] : PAL.terra[2]));
    // the lamp, burning low through the night
    const lamp = s.track('lamp', n === 1 ? (v > 3 ? 0.55 : 0.85) : 0.5, 4), lx = 132, ly = 236;
    P.ellipse(lx, ly - 7, 12, 5, (x, y) => (y < ly - 9 ? STONE[1] : STONE[3])); P.ellipse(lx, ly - 13, 8, 3, (x, y) => (y < ly - 14 ? PAL.terra[1] : PAL.terra[3])); P.rect(lx + 6, ly - 15, 3, 2, PAL.terra[2]);
    D.fire(P.as('lamp'), t, lx + 7, ly - 15, 2, Math.round(4 + lamp * 6), 1);
    f.light(lx + 7, ly - 20, 150 + lamp * 60, lamp, 0);
    if (n === 2) f.light(412, 150, 130, s.p('23:2', 3) * 0.5, 0);
    D.drawCast(f, s, A.mem, n === 2 ? { abe2: { person: 'abram', old: true, scale: 3, x: 304, y: 252, dir: -1, pose: 'sit', look: 'down', hand: v > 4 ? [2, -14] : [6, -8] } } : {},
      { abe2: 412 }, { fade: 1.4, walk: () => ({ pace: 50, max: 3 }) });
  }

  D.scene({
    id: 'machpelah',
    textArea: 'top',
    verses: {
      '23:1': 'Night in a tent at Kirjath-arba. Sarah lies still on her bed, a hundred and twenty-seven years old, and the lamp burns low.',
      '23:2': 'Grey dawn at the door. Abraham comes in, kneels by her head, and weeps for her.',
      '23:3': 'At the city gate, in the shade of its great stones, Abraham rises from his mourning to speak to the sons of Heth.',
      '23:4': 'He holds out his hand: I am a stranger and a sojourner with you; give me a burying place.',
      '23:5': 'Abraham turns, and an elder of Heth answers him.',
      '23:6': 'Hear us, my lord, a mighty prince among us: bury thy dead in the choice of our sepulchres.',
      '23:7': 'Abraham bows himself to the ground before the people of the land.',
      '23:8': 'He rises and asks them to entreat for him to Ephron the son of Zohar, and they turn to Ephron.',
      '23:9': 'He points out through the gate, where the cave of Machpelah catches the sun at the end of a field.',
      '23:10': 'Ephron rises from among them, and people coming in at the gate stop to listen.',
      '23:11': 'Ephron holds out his hand: the field and the cave I give thee, before my people; bury thy dead.',
      '23:12': 'Abraham bows down again before the people of the land.',
      '23:13': 'He holds up a bag of silver: I will give thee money for the field; take it of me.',
      '23:14': 'Ephron answers him, and Abraham lowers the bag.',
      '23:15': 'Four hundred shekels of silver: what is that betwixt me and thee?',
      '23:16': 'On a cloth on the bench, Abraham weighs out the silver until the beam hangs level.',
      '23:17': 'The field, its cave and every tree in its borders are made sure to him; the two men clasp hands.',
      '23:18': 'The sons of Heth and all who came in at the gate stand up as witnesses.',
      '23:19': 'Evening at Machpelah. They carry Sarah up through the field to the cave in the rock.',
      '23:20': 'Dusk. The stone is set in the cave mouth; the field and the cave are Abraham’s, a burying place.',
    },

    setup(k) {
      const hills = k.layer(520, 100);
      D.paintRange(hills, { ridge: (x) => 20 + 8 * Math.sin(x / 47) + 5 * Math.sin(x / 17 + 1), cols: [0xe0b8b0, 0xc8a0a8, 0xac8ca0, 0x927a94], foot: 0xd8a8a0, grain: 20, seed: 281 });
      const olives = [0.62, 0.5, 0.46, 0.42, 0.7].map((size, i) => D.paintPlant(k, 'oak', 290 + i, size, [0xd0d4b4, 0xa0ac88, 0x76866c, 0x52645a, 0x3a4a48]));
      return { tent: paintTent(k), night: paintNight(k), gate: paintGate(k), outside: paintOutside(k), close: paintClose(k), field: paintField(k), hills, olives, stars: D.makeStars(200, 520, 180), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where); A.n = n; A.where = where;
      const { night } = D.daylight(f, s, SKIES, skyName(n), { tent: 170, gate: 140, silver: 140, field: 150 }[where], 3);
      A.night = night; f.haze = 0.09; f.wash = 0.6;
      ({ tent, gate, silver, field })[where](f, s, A, t, v, n);
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'gate') {
        // the sun through the outer gate, lying on the paving, and dust turning in it
        const cam = f.camX, noon = s.track('noon', n >= 12 ? 1 : 0, 4), x0 = OPEN[0] - cam, x1 = OPEN[1] - cam, lean = lerp(-18, -4, noon);
        for (let y = 206; y < 226; y++) { const u = (y - 206) / 20, a = 0.34 * (1 - u); for (let x = Math.round(x0 + lean * u); x < x1 + lean * u; x++) if (a > bayer(x, y) * 0.6) f.blend(x, y, 0xfff0c8, 0.3); }
        for (let i = 0; i < 24; i++) { const u = D.mod(h2(i, 1) + t * 0.02, 1), x = x0 + h2(i, 2) * (x1 - x0) + Math.sin(t * 0.6 + i) * 6, y = 120 + u * 100; if (Math.sin(t * 1.3 + i * 2) > 0.1) f.add(x, y, 0.3, 0.26, 0.16); }
        if (n === 17) for (const [i, [bx, by]] of BORDER.entries()) { // light running round the borders
          const k = Math.max(0, Math.sin((s.vt * 1.6 - i * 0.35))) * s.p('23:17', 1);
          if (k > 0.05) { const x = f.sx(OUT[0] + bx, 0.6), y = OUT[1] + by - 3; f.add(x, y, 0.6 * k, 0.5 * k, 0.25 * k); f.add(x + 1, y, 0.4 * k, 0.32 * k, 0.15 * k); f.add(x, y - 1, 0.4 * k, 0.32 * k, 0.15 * k); }
        }
      } else if (A.where === 'tent') {
        if (n === 2) { const k = s.p('23:2', 3); for (let y = 178; y < 226; y++) for (let x = DOOR[0] - (y - 178) * 0.8; x < DOOR[1] - (y - 178) * 0.3; x++) if (k * 0.5 * (1 - (y - 178) / 48) > bayer(Math.round(x), y)) f.blend(x, y, 0xc8b0c0, 0.3); }
        D.particles(t, 0.4, 5, (i, age, u) => f.add(139 + Math.sin(i + age) * 4, 210 - age * 9, 0.12 * (1 - u), 0.1 * (1 - u), 0.07 * (1 - u)));
      } else if (A.where === 'field') {
        if (n === 19) { D.haze(f, t, 200, 270, 0xffd8a8, 0.3, 0.04); for (let i = 0; i < 30; i++) { const x = D.mod(h2(i, 1) * 480 + t * 4, 480), y = 150 + h2(i, 2) * 110 + Math.sin(t + i) * 4; if (Math.sin(t * 1.1 + i * 2) > 0.3) f.add(x, y, 0.35, 0.26, 0.12); } }
        else D.haze(f, t, 214, 270, 0x8c80a8, 0.35, 0.02);
      }
    },
  });
})(globalThis.Diorama);
