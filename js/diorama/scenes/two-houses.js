// Matthew 6-7: a street corner and the closed room beside it, a valley of lilies with two gates, and two houses in a storm.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp } = D;
  const num = (ref) => { const [c, n] = ref.split(':').map(Number); return c === 7 ? 100 + n : n; };   // 6:9 is 9, 7:9 is 109
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, cols.length - 1)];
  const smooth = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

  const SKIES = {
    morning: { cols: [0x3c7cc0, 0x6ca8d4, 0xa4d0e0, 0xdce8d4, 0xfcecc0], amb: [1, 0.97, 0.9] },
    late: { cols: [0x4470b0, 0x88a0c0, 0xd0b8b0, 0xf4c890, 0xfcdc98], amb: [1, 0.9, 0.76] },
    dusk: { cols: [0x302c60, 0x5c4880, 0xa46088, 0xe08870, 0xfcbc78], amb: [0.72, 0.6, 0.7] },
    glory: { cols: [0x6858a0, 0xb478a0, 0xf0a080, 0xfccc80, 0xfff0b4], amb: [1, 0.84, 0.68] },
    night: { cols: [0x0c1238, 0x18245c, 0x28407c, 0x3c5c90, 0x5c7ca0], amb: [0.42, 0.46, 0.68] },
    black: { cols: [0x060a20, 0x0c1434, 0x142048, 0x1c2c58, 0x283c64], amb: [0.27, 0.29, 0.46] },
    ashen: { cols: [0x6c809c, 0x90a0b0, 0xb4bcc0, 0xd4d0c8, 0xe8dccc], amb: [0.82, 0.84, 0.9] },
    noon: { cols: [0x2c74c4, 0x58a0dc, 0x94c8ec, 0xc8e4ec, 0xecf4dc], amb: [1, 1, 0.94] },
    ember: { cols: [0x2c2454, 0x683868, 0xb84c60, 0xec8050, 0xfcc068], amb: [0.76, 0.58, 0.62] },
    storm: { cols: [0x141c2c, 0x243040, 0x384854, 0x506068, 0x687878], amb: [0.55, 0.62, 0.74] },
  };
  const skyOf = (n) => {
    if (n <= 4) return 'morning';
    if (n === 5) return 'late';
    if (n <= 8) return 'dusk';
    if (n <= 12) return 'glory';
    if (n === 13) return 'night';
    if (n <= 15) return 'late';
    if (n <= 18) return 'ashen';
    if (n <= 22) return 'night';
    if (n === 23) return 'black';
    if (n <= 33) return 'morning';
    if (n === 34) return 'dusk';
    if (n <= 106) return 'noon';
    if (n <= 108) return 'dusk';
    if (n <= 111) return 'glory';
    if (n <= 114) return 'late';
    if (n <= 118) return 'noon';
    if (n <= 120) return 'late';
    if (n <= 123) return 'ember';
    if (n === 125 || n === 127) return 'storm';
    return n <= 126 ? 'morning' : 'glory';
  };
  const placeOf = (n) => (n <= 24 || (n >= 107 && n <= 111) ? 'lane' : n >= 124 && n <= 127 ? 'houses' : 'field');
  const HORIZON = { lane: 190, field: 170, houses: 170 };

  const RED = [0xe07860, 0xb44c44, 0x783438], BLUE = [0x7cb0dc, 0x4c80b4, 0x345884], CREAM = [0xfcecc8, 0xe4cca0, 0xb09474];
  const RUST = [0xb88868, 0x8c6048, 0x5c4034], TEAL = [0x70bcac, 0x448c84, 0x2c5c5c], PLUM = [0xb888c0, 0x885494, 0x583464];
  const INDIGO = [0x7078c0, 0x484c94, 0x303064], GOLD = [0xfce088, 0xe0a848, 0xa06c30], LINEN = [0xfcf4e0, 0xd8c8b0];
  const HONEY = [0xf8e4bc, 0xe0c094, 0xbc9470, 0x8c6c58, 0x5c4844], CHALK = [0xfcf4e0, 0xe0d4bc, 0xb8a898, 0x887c7c, 0x5c5460];
  const PLASTER = [0xe8c490, 0xcc9c6c, 0xa87454, 0x7c5448], WOOD = [0xc89c70, 0xa47850, 0x80583c, 0x5e4030, 0x402c26];

  // things in a hand
  const loaf = (P, x, y) => {
    P.rect(x - 5, y - 3, 11, 5, (px, py) => (py < y - 1 ? 0xf0c078 : 0xb87840));
    P.rect(x - 3, y - 4, 7, 1, 0xfcdc9c);
  };
  const fish = (P, x, y, dir) => {
    P.rect(x - 6, y - 2, 12, 4, (px, py) => (py < y ? 0xd4e4ec : 0x7c98ac));
    P.rect(x - 4, y - 3, 8, 6, (px, py) => (py < y ? 0xc0d8e4 : 0x88a4b8));
    P.poly([[x - dir * 5, y], [x - dir * 11, y - 5], [x - dir * 11, y + 4]], 0x7c98ac);
    P.put(x + dir * 4, y - 1, 0x202838);
  };
  const purse = (P, x, y) => {
    P.rect(x - 4, y, 9, 8, (px) => (px < x ? 0xd89c50 : 0x98602c));
    P.rect(x - 2, y - 3, 5, 3, 0xfcd470);
  };
  const trumpet = (P, x, y, dir) => {
    for (let i = -6; i < 26; i++) {
      const half = i < 16 ? 1 : 1 + (i - 15) * 0.5, row = y - 12 - i * 0.35;
      for (let j = -half; j <= half; j++) P.put(x + dir * i, Math.round(row + j), j < 0 ? 0xffe8a0 : 0xc08c3c);
    }
  };
  const lampInHand = (P, x, y, dir) => {
    P.rect(x - 4, y - 2, 10, 4, 0xb87048);
    P.glow(x + dir * 5, y - 4, 0xffe8a0, 1.2);
    P.glow(x + dir * 5, y - 5, 0xffc860, 1.2);
    P.glow(x + dir * 5, y - 6, 0xff9c40, 1);
  };
  const lily = (P, x, y) => {
    P.rect(x, y - 6, 1, 10, 0x4c8840);
    P.rect(x - 3, y - 10, 7, 4, 0xf04838);
    P.rect(x - 1, y - 8, 3, 2, 0x401c34);
  };
  const figs = (P, x, y) => {
    P.rect(x - 9, y, 19, 9, (px, py) => ((px + py) % 4 < 2 ? 0xc89458 : 0x8c5c38));
    for (let i = 0; i < 6; i++) P.rect(x - 8 + i * 3, y - 3 - (i % 2) * 2, 3, 4, i % 3 ? 0x74407c : 0xa464a0);
  };
  const pearls = (P, x, y) => { for (let i = 0; i < 4; i++) P.rect(x - 4 + i * 3, y - 2 - (i % 2) * 2, 2, 2, 0xffffff); };

  // A flat-roofed stone building. `keep` leaves out what it refuses, so that one house can be broken into pieces.
  function masonry(L, o) {
    const { x0, base, w, h, door, half, high, seed, cols = HONEY, course = 8, keep } = o;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (keep && !keep(x, y)) continue;
        const gx = x0 + x, gy = base - h + y, up = h - y, dx = Math.abs(x - door), row = Math.floor(y / course);
        let c;
        if (dx < half && up <= high) c = pick([0x5c4048, 0x402c3c, 0x2c2030], 0.4 + (1 - up / high), gx, gy);
        else if (dx < half + 4 && up <= high + 4) c = pick(up > high ? WOOD : cols, 0.5 + (x > door ? 0.8 : 0), gx, gy);
        else {
          const joint = y % course === 0 || (x + row * 11 + Math.floor(h2(row, seed) * 9)) % (course * 2 + 3) === 0;
          const tone = y < 2 ? 0 : y < 5 ? 0.6 : y < 7 ? 3 : 0.5 + (x / w) * 1.3 + (vnoise(gx / 11, gy / 6, seed) - 0.5) * 1.4 + (joint ? 1 : 0);
          c = pick(cols, tone, gx, gy);
        }
        L.put(gx, gy, c);
      }
    }
  }

  // ---- the street corner, and the house beside it cut open toward us ----
  const DOOR = 256, FLOOR = 242, ROOF = 112, CEIL = 126, LAMP = [300, 194], CHEST = 452, TABLE = 412;
  const WIN = { x0: 318, x1: 352, y0: 138, y1: 166 }, HOLE = [372, 210];

  function paintLane(k) {
    const hills = k.layer(560, 150), near = k.layer(560, 100), ground = k.layer(560, 270), front = k.layer(230, 270), room = k.layer(290, 170);
    const rough = D.ridge(211, 0, 10, 60, 0.4);
    D.paintRange(hills, { ridge: (x) => 26 + 62 * smooth((x - 230) / 130) + rough(x) * 0.6, cols: [0xb4d0b0, 0x8cb494, 0x6c9484, 0x587c78], foot: 0xdce0b8, grain: 22, light: -1, seed: 211 });
    D.paintRange(near, { ridge: (x) => 44 + Math.sin(x / 50) * 8, cols: [0xb0c870, 0x88a854, 0x648848, 0x4c6c44], foot: 0xc8cc80, grain: 16, light: -1, seed: 212 });
    D.paintLand(ground, {
      top: 0, line: () => 206, seed: 213, cols: [0xf0d8a8, 0xdcbc8c, 0xc49c74, 0xa88064, 0x886454],
      marks: [['stone', 7, [0xfcf0d4, 0xc8b094, 0x8c7464]], ['grass', 1.6, [0xd4dc88, 0x90a454, 0x5c7440]]],
    });
    masonry(front, { x0: 0, base: 224, w: 182, h: 122, door: 112, half: 15, high: 66, seed: 214, cols: CHALK, course: 11 });
    for (const cx of [72, 146]) {
      for (let y = 118; y < 224; y++) {
        const wide = y < 124 || y > 216 ? 9 : 6;
        for (let x = -wide; x <= wide; x++) front.put(cx + x, y, pick([0xfffcec, 0xf0dcc0, 0xc8a890, 0x907c78], (x + wide) / wide * 1.4 + (x % 4 === 0 ? 0.6 : 0), cx + x, y));
      }
    }
    for (let i = 0; i < 3; i++) front.rect(60 - i * 5, 224 + i * 4, 98 + i * 12, 4, (x, y) => ((y - 224) % 4 === 0 ? 0xfcf0d8 : pick([0xd8c4a8, 0xa89480], vnoise(x / 6, y, 215) * 1.6, x, y)));

    for (let y = 0; y < FLOOR + 8 - ROOF; y++) {
      for (let x = 0; x < 290; x++) {
        const gx = DOOR + x, gy = ROOF + y;
        if (gx >= WIN.x0 && gx < WIN.x1 && gy >= WIN.y0 && gy < WIN.y1) continue;
        const wall = x < 11, slab = gy < CEIL;
        if (wall && gy >= 174 && gy < FLOOR) continue;
        let c = pick(PLASTER, 0.5 + (vnoise(x / 17, y / 10, 216) - 0.5) * 1.5 + (gy < CEIL + 9 ? 1.1 : 0) + Math.max(0, gx - 400) / 90, gx, gy);
        if (wall || slab) c = y < 2 ? 0xfff0cc : pick(HONEY, 0.7 + (y % 9 === 0 || (x + Math.floor(y / 9) * 11) % 21 === 0 ? 1 : 0) + vnoise(x / 8, y / 5, 217), gx, gy);
        const frame = gx >= WIN.x0 - 3 && gx < WIN.x1 + 3 && gy >= WIN.y0 - 3 && gy < WIN.y1 + 4;
        if (frame) c = gy >= WIN.y1 ? 0xf8dcac : pick(WOOD, 1.2 + (gx > WIN.x0 ? 0.8 : 0), gx, gy);
        if (gy >= FLOOR - 4) c = pick([0xe0bc90, 0xbc9470, 0x94705c, 0x6c5048], 0.3 + (gy - FLOOR + 4) / 5 + vnoise(x / 9, y / 2, 218) * 0.7, gx, gy);
        room.put(x, y, c);
      }
    }
    for (let x = 16; x < 290; x += 19) room.rect(x, CEIL - ROOF, 6, 5, (px, y) => (y === CEIL - ROOF ? 0xa47850 : 0x5e4030));
    room.rect(368 - DOOR, 158 - ROOF, 56, 3, (x, y) => (y === 158 - ROOF ? 0xc89c70 : 0x5e4030));
    D.paintJar(room, 380 - DOOR, 158 - ROOF, 14);
    D.paintJar(room, 402 - DOOR, 158 - ROOF, 11);
    D.paintJar(room, 282 - DOOR, FLOOR - ROOF - 1, 24);
    room.rect(LAMP[0] - DOOR - 1, LAMP[1] - ROOF + 3, 3, FLOOR - LAMP[1] - 4, (x) => pick(WOOD, 0.6 + (x % 3), x, 0));
    room.rect(LAMP[0] - DOOR - 6, LAMP[1] - ROOF, 13, 4, (x, y) => (y === LAMP[1] - ROOF ? 0xe09c68 : 0x9c5c3c));

    const table = k.layer(60, 26), chest = k.layer(44, 28);
    table.rect(2, 4, 56, 4, (x, y) => (y === 4 ? 0xe0bc8c : pick(WOOD, 1 + vnoise(x / 9, y, 219), x, y)));
    for (const x of [6, 49]) table.rect(x, 8, 5, 18, (px, y) => pick(WOOD, 1.6 + (px - x) * 0.4, px, y));
    for (let y = 0; y < 28; y++) {
      const inset = y < 8 ? Math.round(3 - Math.sqrt(y + 1)) : 0;
      for (let x = Math.max(0, inset); x < 44 - Math.max(0, inset); x++) {
        const band = x % 14 < 3 || y === 9 || y === 10;
        chest.put(x, y, band ? pick([0xffd890, 0xd09850, 0x885830], y / 14 + (x % 14) * 0.2, x, y) : pick(WOOD, 0.7 + y / 13 + x / 40 + (y % 6 === 5 ? 1 : 0), x, y));
      }
    }
    const hole = k.layer(48, 66);
    for (let y = 0; y < 66; y++) {
      const half = 21 * Math.sqrt(Math.max(0, 1 - ((y - 40) / 40) ** 2)) + (vnoise(y / 4, 3, 220) - 0.5) * 6;
      for (let x = -23; x < 23; x++) {
        if (Math.abs(x) < half) hole.put(24 + x, y, Math.abs(x) > half - 3 ? pick(HONEY, 2 + h2(x, y), x, y) : pick([0x1c2850, 0x141c3c], y / 40, x, y));
      }
    }
    return { hills, nearHills: near, lane: ground, front, room, table, chest, hole, palm: D.paintPlant(k, 'date', 221, 1.25) };
  }

  const LANE = {                                                    // person, cloth, row, where they first come in, more
    giver: ['jacob', BLUE, 242, 172], hyp: ['hypocrite', null, 250, 96], hyp2: ['hypocrite2', null, 246, 60], blower: ['japheth', RED, 243, 60],
    beggar: ['lot', RUST, 254, 206], wife: ['rebekah', TEAL, 241, 404], son: ['samuel', LINEN.concat(0xa89880), 244, 380, { scale: 1 }],
    debtor: ['esau', CREAM, 246, 150], thief: ['cain', [0x586078, 0x3c4258, 0x282c40], 241, 376], pagan1: ['nahor', TEAL, 248, 90],
    pagan2: ['haran', RED, 252, 140], pagan3: ['laban', GOLD, 248, 190], rich: ['laban', RED, 248, 90, { turban: [0xf4d070, 0xc89038] }],
    master: ['boaz', PLUM, 248, 226, { turban: LINEN }], guest: ['cleopas', GOLD, 246, 150],
  };

  function laneActs(n, v, t) {
    const beat = Math.sin(t * 2.2) > 0;
    const begging = { x: 206, dir: -1, pose: 'sit', look: 'up' };
    switch (n) {
      case 1: return { hyp: { x: v > 0.5 ? 138 : 96, dir: beat && v > 2 ? -1 : 1, held: purse }, beggar: begging };
      case 2: return { hyp: { x: 168, dir: 1, held: purse, hand: v > 1.6 ? [9, -14] : [5, -18] }, blower: { x: v > 0.3 ? 92 : 60, dir: -1, held: trumpet, hand: [6, -17] },
        beggar: { ...begging, hand: v > 1.6 ? [8, -13] : null } };
      case 3: return { giver: { x: v > 0.5 ? 172 : 130, dir: 1, hand: v > 2.2 ? [9, -11] : null }, beggar: { ...begging, hand: v > 2 ? [8, -12] : null } };
      case 4: return { giver: { x: v > 0.5 ? 240 : 172, dir: 1 }, beggar: { ...begging, look: v > 2.4 ? 'up' : 'down', hand: [7, -13], smile: v > 2 } };
      case 5: return { hyp: { x: v > 0.5 ? 186 : 120, dir: 1, look: 'up', hand: v > 1.6 ? [8, -25] : [4, -14] }, hyp2: { x: 96, dir: 1, look: 'up', hand: v > 2.2 ? [8, -24] : null } };
      case 6: return { giver: { x: v > 0.2 ? 332 : 232, dir: v > 3 ? 1 : -1, pose: v > 3.4 ? 'kneel' : 'stand', look: v > 3.4 ? 'down' : 'ahead' } };
      case 7: return { giver: { x: 332, dir: 1, pose: 'kneel', look: 'down' }, pagan1: { x: 90, dir: 1, look: 'up', hand: beat ? [8, -24] : [6, -13] },
        pagan2: { x: 140, dir: 1, look: 'up', hand: beat ? [6, -13] : [8, -24] }, pagan3: { x: 190, dir: -1, look: 'up', hand: beat ? [8, -24] : [6, -13] } };
      case 8: return { giver: { x: 332, dir: 1, pose: 'kneel', look: v > 1.2 ? 'up' : 'down' } };
      case 9: return { giver: { x: 332, dir: 1, pose: 'kneel', look: 'up', hand: v > 0.8 ? [9, -17] : [4, -13] } };
      case 10: return { giver: { x: 332, dir: v > 1.8 ? -1 : 1, look: 'up', hand: [8, -16] } };
      case 11: return { giver: { x: v > 0.5 ? 376 : 332, dir: 1, hand: v > 2 ? [9, -15] : null, held: v > 3.4 ? loaf : null },
        wife: { x: v > 0.5 ? 430 : 404, dir: -1, held: v > 3.4 ? null : loaf, smile: true }, son: { x: 354, dir: 1, look: 'up', hand: v > 3.4 ? [6, -18] : null } };
      case 12: return { giver: { x: v > 0.3 ? 236 : 340, dir: -1, hand: v > 2.8 ? [10, -13] : null }, debtor: { x: v > 0.3 ? 196 : 150, dir: 1, pose: v > 1.4 && v < 4 ? 'kneel' : 'stand', look: v > 3 ? 'up' : 'down', hand: v > 3 ? [9, -14] : null } };
      case 13: return { giver: { x: v > 0.3 ? 276 : 300, dir: -1, held: lampInHand, hand: [9, -17] }, wife: { x: 332, dir: -1 }, son: { x: 312, dir: -1 } };
      case 14: return { giver: { x: v > 0.3 ? 210 : 236, dir: -1, hand: v > 1.6 ? [9, -18] : null, smile: true }, debtor: { x: v > 0.3 ? 184 : 150, dir: 1, hand: v > 1.6 ? [9, -16] : null, smile: true } };
      case 15: return { hyp: { x: v > 1.4 ? 112 : 150, dir: v > 1 ? -1 : 1, hand: v < 1 ? [9, -20] : null }, debtor: { x: 188, dir: -1, pose: 'kneel', look: 'up', hand: [9, -14] } };
      case 16: return { hyp: { x: v > 0.5 ? 172 : 140, dir: 1, look: 'down', hand: beat ? [3, -22] : [4, -14] }, hyp2: { x: v > 0.5 ? 104 : 80, dir: 1, look: 'down', hand: [3, -20] } };
      case 17: return { giver: { x: 304, dir: -1, look: 'down', hand: v < 0.8 ? [9, -12] : beat ? [4, -23] : [6, -14] }, hyp: { x: 172, dir: -1, look: 'down' }, hyp2: { x: 104, dir: 1, look: 'down' } };
      case 18: return { giver: { x: v > 0.6 ? 224 : 304, dir: -1, look: v > 3 ? 'up' : 'ahead', smile: true }, hyp: { x: 156, dir: -1, look: 'down' }, hyp2: { x: 104, dir: 1, look: 'down' } };
      case 19: return { thief: { x: v > 1.6 ? 420 : 378, dir: 1, look: 'down', hand: v > 2.4 ? [10, -10] : [8, -15] } };
      case 20: return { giver: { x: v > 0.5 ? 166 : 250, dir: 1, held: purse, hand: v > 2.6 ? [10, -11] : [5, -14] }, beggar: { ...begging, hand: v > 2.6 ? [8, -13] : null, smile: v > 3 } };
      case 21: return { giver: { x: v > 0.5 ? 238 : 190, dir: -1, look: 'up', hand: v > 1.6 ? [4, -16] : null, smile: v > 2.4 }, beggar: { ...begging, x: 172, smile: true } };
      case 22: return { giver: { x: v > 0.3 ? 344 : 262, dir: 1, held: lampInHand, hand: v > 1.6 ? [9, -23] : [8, -15], look: 'ahead' } };
      case 23: return { giver: { x: 344, dir: v > 2 ? -1 : 1, look: 'down', hand: v > 1 ? [3, -23] : [8, -15] } };
      case 24: return { giver: { x: v > 3 ? 184 : 166, dir: v > 1.4 && v < 3 ? 1 : v >= 3 ? 1 : -1, look: 'ahead' }, rich: { x: 96, dir: 1, held: purse, hand: beat ? [10, -18] : [8, -14] },
        master: { x: 232, dir: -1, hand: beat ? [8, -14] : [10, -20] } };
      case 107: return { guest: { x: v > 0.3 ? 232 : 150, dir: 1, hand: v > 2.4 ? (Math.sin(t * 9) > 0 ? [11, -19] : [8, -19]) : null }, giver: { x: 356, dir: v > 3 ? -1 : 1 } };
      case 108: return { guest: { x: v > 1.6 ? 316 : 232, dir: 1, smile: v > 2, hand: v > 3.6 ? [9, -16] : null }, giver: { x: 352, dir: -1, smile: true, hand: v > 0.6 ? [9, -16] : null } };
      case 109: return { giver: { x: 372, dir: -1, held: v > 1.4 ? loaf : null, hand: v > 2.4 ? [10, -11] : [5, -16], look: 'down' }, son: { x: v > 0.3 ? 342 : 320, dir: 1, look: 'up', hand: [7, -19] } };
      case 110: return { giver: { x: 372, dir: -1, held: v > 1 ? fish : null, hand: v > 2 ? [11, -10] : [6, -17], look: 'down' }, son: { x: 340, dir: 1, look: 'up', held: loaf, hand: [5, -13] },
        wife: { x: 440, dir: -1, smile: true } };
      default: return { giver: { x: 376, dir: v > 2 ? 1 : -1, pose: 'sit', look: v > 2.4 ? 'up' : 'ahead', smile: true }, son: { x: v > 0.5 ? 352 : 340, dir: 1, smile: true, hand: [6, -14] },
        wife: { x: 446, dir: -1, pose: v > 1 ? 'sit' : 'stand', hand: v > 1.6 ? [9, -13] : null, smile: true }, guest: { x: 322, dir: 1, pose: 'sit', smile: true } };
    }
  }

  const WATCHED = [[158, 220], [176, 226], [222, 219], [238, 225], [204, 216], [150, 229]];
  function lane(f, s, A, t, v, n) {
    f.camera(0);
    const dark = n === 13 || (n >= 19 && n <= 23), low = n >= 6 && n <= 12 || n >= 107;
    if (dark) D.overcast(f); else D.shine(f, 208, s.track('laneSun', low ? 142 : n >= 14 && n <= 18 ? 92 : n === 5 ? 104 : 72, 3), { r: 11, halo: n === 9 || n === 10 ? 190 : 120 });
    const stars = s.track('laneStars', dark ? (n === 20 || n === 21 ? 1.3 : n === 23 ? 0.15 : 0.7) : 0, 2);
    if (stars > 0.02) D.drawStars(f, t, A.stars, stars);
    f.layer(A.hills, 0.8, { x: -40, y: 82 });
    f.layer(A.nearHills, 0.9, { x: -40, y: 128 });
    f.layer(A.lane, 1, { x: -40 });
    D.place(f, A.palm, 236, 214);
    f.layer(A.front, 1, { x: -40 });
    f.layer(A.room, 1, { x: DOOR, y: ROOF });
    const P = f.at(1);
    D.flock(f.at(0), t, dark ? 0 : 4, 92, 0x5c5474);
    for (let i = 0; i < 90; i++) {                                 // a vine along the roof, stirring
      const x = 256 + h2(i, 222) * 224, y = 112 + h2(i, 223) ** 2 * 20 + Math.sin(t * 1.3 + x / 20) * 1.2;
      P.rect(Math.round(x), Math.round(y), 5, 3, [0x9cc45c, 0x6c9c48, 0x487840, 0x305838][i % 4]);
    }

    const broken = s.track('hole', n === 19 ? 1 : 0, 1.4);
    if (broken > 0.02) f.layer(A.hole, 1, { x: HOLE[0] - 24, y: 176, reveal: broken });
    f.layer(A.table, 1, { x: TABLE - 30, y: FLOOR - 25, reveal: s.track('table', n === 19 ? 0 : 1, 1) });
    const taken = s.track('taken', n === 20 || n === 21 ? 0 : 1, 1.4);
    f.layer(A.chest, 1, { x: CHEST - 18, y: FLOOR - 25, reveal: taken });

    const open = s.track('door', (n === 6 && v < 2.4) || n === 11 || n === 12 || n === 13 || n === 14 || n === 18 || n === 20 || n === 21 || (n === 22 && v < 1.6) || n >= 108 ? 1 : 0, 0.9);
    const leaf = Math.round(6 + open * 22), hinge = open > 0.5 ? DOOR + 10 : DOOR + 2;
    P.rect(hinge, 174, leaf, FLOOR - 174, (x, y) => (y === 174 ? 0xe0bc8c : y % 24 < 3 ? 0x54443c : pick(WOOD, 0.8 + ((x - hinge) % 7 === 6 ? 1.6 : 0) + vnoise(x, y / 9, 224), x, y)));

    const crowd = [1, 2, 5, 7, 16].includes(n);
    D.drawCrowd(f, s, A.mem, 'watchers', WATCHED.length, (i) => (crowd ? { x: WATCHED[i][0], y: WATCHED[i][1], scale: 1, ...D.idle(t, i, i % 2 ? -1 : 1), ...(n === 2 && v > 1 && { dir: -1, hand: [6, -17] }) } : null));

    const acts = laneActs(n, v, t), cast = {}, starts = {};
    for (const [key, [person, cloth, y, x, more]] of Object.entries(LANE)) {
      starts[key] = x;
      if (acts[key]) cast[key] = { person, y, z: y, scale: 2, ...(cloth && { cloth }), ...more, ...acts[key] };
    }
    const at = D.drawCast(f, s, A.mem, cast, starts, { walk: () => ({ pace: 52, max: 4 }), wind: 0.5 });

    if (n === 4 && v > 1.2) f.light(192, 226, 30, 0.7 + Math.sin(t * 5) * 0.2, 1);
    if ((n === 3 && v > 2.4) || (n === 4 && at.beggar)) P.as('coin').rect(191, 227, 3, 3, 0xffe070);
    const lit = s.track('lamp', n === 13 || n === 22 || n === 23 ? 0 : 1, 1);
    if (lit > 0.4) {
      for (let j = 0; j < 6; j++) P.glow(LAMP[0] + 4 + Math.round(Math.sin(t * 7 + j) * (j / 5)), LAMP[1] - 1 - j, [0xfff4c0, 0xffd870, 0xffa848][j >> 1], 1.2);
    }
    const inside = dark ? 0.95 : low ? 0.75 : 0.25;
    f.light(LAMP[0] + 4, LAMP[1] - 6, 130, lit * inside + Math.sin(t * 6) * 0.03, 1);
    const carried = s.track('carried', n === 22 ? 1.3 : n === 13 ? 1 : n === 23 ? 0.12 : 0, 1.8);
    if (carried > 0.02 && at.giver) f.light(at.giver.x + (n === 13 ? -18 : 18), 194, n === 22 ? 210 : 110, carried, 1);
    if (dark) for (const key of ['beggar', 'thief', 'giver']) if (at[key]) f.light(at[key].x, at[key].y - 34, 50, n === 23 ? 0.3 : 0.6, 1);
    if (n >= 107) f.light(230, 206, 70, 0.4, 1);

    if (n === 19) {                                                 // moths round the treasure
      const M = P.as('moth');
      for (let i = 0; i < 7; i++) {
        const x = Math.round(CHEST + Math.sin(t * 1.4 + i * 2) * 20), y = Math.round(200 + Math.cos(t * 1.9 + i * 1.7) * 12), up = Math.sin(t * 16 + i) > 0 ? 1 : 0;
        M.rect(x - 2, y - up, 2, 2, 0xf0e4cc);
        M.rect(x + 1, y - up, 2, 2, 0xd0bca0);
      }
    }
  }

  // ---- the valley of lilies, and the two gates beyond it ----
  const TREE = 96, BAD = 440, BUSH = 372, OVEN = 344, WIDE = 540, STRAIT = 730;
  const footOf = (x) => 206 - 44 * smooth((x - 600) / 120);         // the foot of the wall
  const broadAt = (x) => 208 + (WIDE - x) * 0.2, narrowAt = (x) => 164 + (STRAIT - x) * 0.3;
  const CAM = { 101: 90, 102: 90, 103: 100, 104: 100, 105: 100, 106: 110, 112: 130, 113: 300, 114: 330, 115: 140, 116: 130, 117: 20, 118: 30, 119: 130, 120: 0, 121: 330, 122: 330, 123: 310 };

  function paintField(k) {
    const far = k.layer(760, 120), hills = k.layer(860, 110), land = k.layer(900, 270), wall = k.layer(420, 200), clouds = k.layer(900, 70);
    D.paintRange(far, { ridge: D.ridge(231, 44, 30, 130, 0.45), cols: [0xc4d8ec, 0x98b4d8, 0x7898c4, 0x6480ac], foot: 0xdce8e0, grain: 26, light: -1, seed: 231 });
    D.paintRange(hills, { ridge: (x) => 40 + Math.sin(x / 62) * 17 + Math.sin(x / 23) * 4, cols: [0xb8dc80, 0x84b858, 0x589448, 0x407444], foot: 0xc4d884, grain: 18, light: -1, seed: 232 });
    D.paintLand(land, {
      top: 0, seed: 233,
      line: (x) => 182 + Math.sin(x / 70) * 6 - 38 * smooth((x - 640) / 130),
      cols: (x, y) => (vnoise(x / 60, y / 16, 234) > 0.6 ? [0xe4e890, 0xc0cc64, 0x94ac48, 0x708c40, 0x546c38] : [0xc0dc78, 0x94bc58, 0x6c9c48, 0x4c7c40, 0x386038]),
      marks: [['grass', 13, [0xe8f0a0, 0x8cb450, 0x487038]], ['stone', 2, [0xfcf4e0, 0xc0b8a8, 0x7c7470]], ['grass', 2, [0xfcf0f8, 0xe4b4dc, 0x9870a0]]],
      over: (lx, y, p) => {
        const x = lx - 40;
        if (x > 230 && x < WIDE + 24) { const c = D.trail(x, y, broadAt(x), 7 + p * 9, [0xf4dcac, 0xd0ac80], 235); if (c) return c; }
        return x > 500 && x < STRAIT + 6 ? D.trail(x, y, narrowAt(x), 2, [0xfcecc8, 0xd8bc94], 236) : null;
      },
    });
    for (let x = 0; x < 420; x++) {
      const gx = 470 + x, foot = Math.round(footOf(gx)), end = 1 - smooth(x / 26), h = Math.round(76 - end * 60 - (Math.floor(x / 9) % 2 ? 0 : 7));
      for (let up = 0; up < h; up++) {
        const wide = (gx - WIDE) ** 2 / 26 ** 2 + Math.max(0, up - 26) ** 2 / 22 ** 2, strait = (gx - STRAIT) ** 2 / 8 ** 2 + Math.max(0, up - 28) ** 2 / 8 ** 2;
        const row = Math.floor(up / 8), joint = up % 8 === 0 || (x + row * 9) % 19 === 0;
        let c = pick(HONEY, 0.6 + (vnoise(gx / 13, up / 7, 237) - 0.4) * 1.6 + (joint ? 1 : 0) + (up > h - 3 ? -1 : 0) + (up < 6 ? 0.8 : 0), gx, up);
        if (up < 48 && wide < 1.35) c = pick(HONEY, gx < WIDE ? 0.2 : 1.6, gx, up);
        if (up < 38 && strait < 2) c = pick(HONEY, gx < STRAIT ? 0 : 1.2, gx, up);
        if (up < 48 && wide < 1) c = pick([0x9c4438, 0x64303c, 0x3c2438, 0x241c30], up / 13, gx, up);
        if (up < 38 && strait < 1) c = pick([0xfff4c4, 0xfcdc8c], up / 20, gx, up);
        wall.put(x, foot - up - 30, c);
      }
    }
    D.paintCloud(clouds, 'cumulus', 238, [0xffffff, 0xf0ece8, 0xccd4e4, 0xa0b0d0], 0.45);

    const oven = k.layer(40, 34);
    for (let y = 0; y < 34; y++) {
      const half = 9 + 10 * Math.sqrt(y / 33);
      for (let x = Math.ceil(-half); x <= half; x++) {
        const mouth = Math.abs(x) < 7 && y > 17 && (x * x) / 49 + ((y - 26) ** 2) / 81 < 1;
        oven.put(20 + x, y, mouth ? 0x2c1c20 : pick([0xf0c090, 0xd09468, 0xa46c50, 0x704840], (x + half) / half * 1.2 + vnoise(x / 4, y / 4, 239), x + 20, y));
      }
    }
    // pigs and a wolf, facing right, each one outline
    const shaded = (top, low, cols, seed) => (x, y) => pick(cols, ((y - top) / (low - top)) * 2.6 + (vnoise(x / 4, y / 2, seed) - 0.5) * 1.2, x, y);
    const pig = k.layer(52, 34), PINK = shaded(4, 28, [0xe0b0a0, 0xb88078, 0x8c5c5c, 0x5c4048], 240);
    for (const x of [10, 15, 32, 37]) pig.rect(x, 23, 4, 10, x % 5 ? 0x5c4048 : 0x8c5c5c);
    pig.poly([[4, 13], [9, 7], [20, 4], [31, 6], [37, 6], [43, 11], [50, 16], [50, 21], [44, 22], [38, 26], [12, 26], [5, 21]], PINK);
    pig.poly([[34, 7], [40, 3], [41, 12]], 0x8c5c5c);
    pig.put(43, 14, 0x201820);
    pig.rect(49, 16, 2, 5, 0xf0c0b0);
    pig.line(4, 13, 1, 10, 0xb88078, 1);
    const wolf = k.layer(70, 46), fleece = k.layer(70, 46), GREY = shaded(6, 34, [0xa0a0a8, 0x707480, 0x4c505c, 0x30343f], 241);
    for (const x of [15, 21, 41, 46]) wolf.poly([[x, 26], [x + 6, 26], [x + 4, 44], [x, 44]], x % 2 ? 0x4c505c : 0x30343f);
    wolf.poly([[16, 17], [4, 24], [1, 36], [7, 33], [17, 25]], GREY);
    wolf.poly([[14, 18], [22, 14], [40, 13], [47, 7], [50, 1], [53, 6], [58, 9], [68, 14], [67, 18], [56, 20], [50, 28], [40, 30], [24, 27], [15, 29]], GREY);
    wolf.rect(57, 11, 2, 2, 0xffd040);
    for (let x = 59; x < 67; x += 3) wolf.rect(x, 18, 1, 2, 0xffffff);
    fleece.poly([[11, 20], [15, 10], [25, 6], [38, 6], [47, 1], [55, 4], [56, 9], [51, 16], [50, 28], [41, 33], [22, 33], [12, 30]],
      (x, y) => pick([0xfffcf0, 0xe8dccc, 0xc0b0a8, 0x94848c], y / 15 + (vnoise(x / 2.4, y / 2.4, 242) - 0.4) * 2, x, y));

    const lilies = Array.from({ length: 330 }, (_, i) => {
      const y = 194 + h2(i, 243) ** 0.8 * 74;
      return { x: Math.round(-10 + h2(i, 244) * 500), y: Math.round(y), z: (y - 190) / 78, hue: h2(i, 245), late: h2(i, 246) };
    }).filter((l) => l.x < 230 || Math.abs(l.y - broadAt(l.x)) > 15).sort((a, b) => a.y - b.y);
    const bad = D.paintPlant(k, 'thorn', 247, 2.3, [0xa89478, 0x80705c, 0x5c5048, 0x443c3c, 0x302a30]);
    return { ffar: far, fhills: hills, field: land, wall, fclouds: clouds, oven, pigs: [pig, D.flip(k, pig)], wolf, fleece, lilies, bad,
      tree: D.paintPlant(k, 'oak', 248, 1.7, [0xd8ec84, 0xa4cc5c, 0x70a048, 0x48783c, 0x305434]), bush: D.paintPlant(k, 'thorn', 249, 1.2) };
  }

  const FIELD = {
    lord: ['jesus', null, 236, 158], worrier: ['laban', RUST, 244, 300], wifeB: ['leah', PLUM, 240, 336], tall: ['jonah', GOLD, 240, 290], friend: ['joseph', RED, 242, 330],
    solomon: ['boaz', GOLD, 238, 290, { turban: [0xf4d070, 0xc89038] }], baker: ['naomi', INDIGO, 242, 270], trader1: ['nahor', RED, 236, 260], trader2: ['haran', GOLD, 242, 220],
    judge: ['hypocrite', null, 242, 250], brother: ['jacob', BLUE, 242, 350], keeper: ['lot', CREAM, 242, 260], porter: ['cleopas', RUST, 242, 300],
    picker: ['ruth', RED, 246, 300], feller: ['boaz', TEAL, 242, 390], doorkeeper: ['jesus', null, 170, 708, { scale: 1 }],
    scribeA: ['hypocrite', null, 238, 330], scribeB: ['hypocrite2', null, 244, 370],
  };

  function fieldActs(n, v, t) {
    const beat = Math.sin(t * 2) > 0;
    const seat = { x: 158, dir: 1, pose: 'sit', hand: beat ? [9, -14] : [6, -11] };
    switch (n) {
      case 25: return { lord: seat, worrier: { x: v > 0.5 ? 262 : 300, dir: -1, look: 'down', hold: 'sack' } };
      case 26: return { lord: { ...seat, look: 'up', hand: [9, -19] }, worrier: { x: 262, dir: 1, look: v > 1 ? 'up' : 'ahead', hold: 'sack' } };
      case 27: return { lord: seat, tall: { x: 284, dir: 1, look: 'up', hand: v > 0.8 ? [2, -29] : null }, friend: { x: 326, dir: -1, hand: v > 1.6 ? [9, -24] : null, smile: v > 3 } };
      case 28: return { lord: { ...seat, hand: v > 0.6 ? [11, -8] : null, look: 'down' }, worrier: { x: 262, dir: 1, look: 'down' } };
      case 29: return { lord: { ...seat, held: lily, hand: [9, -15] }, solomon: { x: v > 0.5 ? 312 : 290, dir: -1, look: v > 2.4 ? 'down' : 'ahead' } };
      case 30: return { lord: seat, baker: { x: v > 0.5 ? 312 : 270, dir: 1, look: 'down', hold: v < 2.2 ? 'sack' : undefined, hand: v > 2.2 ? [10, -9] : null } };
      case 31: return { lord: seat, worrier: { x: 268, dir: 1, hand: beat ? [9, -15] : [6, -11] }, wifeB: { x: 312, dir: -1, look: 'down', hold: 'jar' } };
      case 32: return { lord: seat, worrier: { x: 246, dir: 1 }, trader1: { x: v > 0.3 ? 400 : 290, dir: 1, hold: 'sack' }, trader2: { x: v > 0.3 ? 350 : 240, dir: 1, hold: 'jar' } };
      case 33: return { lord: { ...seat, hand: v > 2 ? [10, -14] : null }, worrier: { x: v > 0.5 ? 206 : 246, dir: -1, pose: v > 2 ? 'kneel' : 'stand', look: 'up' }, wifeB: { x: v > 0.8 ? 244 : 312, dir: -1, look: 'up' } };
      case 34: return { lord: { ...seat, hand: null, look: 'down' }, worrier: { x: 236, dir: -1, pose: v > 1.4 ? 'lie' : 'sit', look: 'down' }, wifeB: { x: 286, dir: -1, pose: 'sit', look: v > 2 ? 'down' : 'up' } };
      case 101: return { judge: { x: v > 0.3 ? 290 : 250, dir: 1, hand: v > 1.2 ? [12, -20] : null }, brother: { x: 350, dir: -1, look: 'down' } };
      case 102: return { judge: { x: v > 1.6 ? 282 : 290, dir: 1, backward: true, look: v > 1.6 ? 'down' : 'ahead' }, brother: { x: 350, dir: -1, hand: v > 0.8 ? [12, -20] : null } };
      case 103: return { judge: { x: 276, dir: 1, hand: v > 2 ? [6, -20] : null }, brother: { x: 366, dir: -1, hand: [3, -24] } };
      case 104: return { judge: { x: v > 0.6 ? 294 : 276, dir: 1, hand: [11, -18] }, brother: { x: v > 1 ? 392 : 366, dir: -1, backward: true, look: v > 1.4 ? 'down' : 'ahead' } };
      case 105: return { judge: { x: v > 3 ? 340 : 294, dir: 1, look: v < 2.6 ? 'down' : 'ahead', hand: v < 2.4 ? [6, -20] : v > 4 ? [9, -23] : null }, brother: { x: 376, dir: -1, smile: v > 4 } };
      case 106: return { keeper: { x: v > 2.8 ? 226 : 264, dir: 1, backward: true, held: v < 1.4 ? pearls : null, hand: v < 1.4 ? [9, -13] : v > 2.6 ? [8, -19] : null } };
      case 112: return { porter: { x: v > 2.4 ? 372 : 316, dir: 1, look: v < 2 ? 'down' : 'ahead', hold: v < 2 ? 'sack' : undefined, smile: v > 2.6 },
        keeper: { x: v > 2.4 ? 412 : v > 0.3 ? 346 : 390, dir: v > 2.4 ? 1 : -1, hold: v < 2 ? undefined : 'sack', hand: v < 2 ? [9, -14] : null } };
      case 116: return { picker: { x: v > 0.3 ? 334 : 300, dir: 1, look: 'down', hand: v > 1.4 && v < 2.6 ? [11, -13] : v >= 2.6 ? [3, -17] : null } };
      case 117: return { picker: { x: v > 0.3 ? 196 : 280, dir: -1, look: 'up', hand: v > 2.6 ? [8, -26] : null } };
      case 118: return { picker: { x: 186, dir: -1, look: 'up', held: figs, hand: [7, -12] }, feller: { x: v > 0.5 ? 384 : 350, dir: 1, look: v > 2 ? 'down' : 'up', hand: v > 1.8 ? [9, -12] : null } };
      case 119: return { feller: { x: 400, dir: 1, pose: v < 2.4 ? 'work' : 'stand', hold: 'hammer', look: v > 2.4 ? 'down' : 'ahead' } };
      case 120: return { picker: { x: v > 0.5 ? 240 : 186, dir: 1, held: figs, hand: v > 2 ? [10, -14] : [7, -12], smile: true }, friend: { x: v > 0.5 ? 288 : 330, dir: -1, hand: v > 2.4 ? [9, -13] : null, smile: v > 2.4 } };
      case 121: case 122: return { doorkeeper: { x: 708, dir: -1, look: 'down', hand: n === 122 && v > 2 ? [5, -14] : null } };
      case 123: return { doorkeeper: { x: v > 2.6 ? 718 : 708, dir: v > 2.6 ? 1 : -1, hand: v < 2.4 ? [9, -18] : null } };
      case 128: return { lord: { ...seat, pose: v > 1 ? 'stand' : 'sit', hand: null }, scribeA: { x: 340, dir: -1, hand: v > 1.6 ? [4, -21] : null }, scribeB: { x: 376, dir: -1 } };
      case 129: return { lord: { x: v > 0.5 ? 190 : 158, dir: 1, hand: v > 1.8 ? [9, -20] : null }, scribeA: { x: v > 2 ? 384 : 340, dir: 1, look: 'down' }, scribeB: { x: v > 2 ? 424 : 376, dir: 1, look: 'down' } };
      default: return n < 112 ? { lord: seat } : {};
    }
  }

  function drawLilies(P, A, t, bloom, near) {
    for (const l of A.lilies) {
      if ((l.y > 250) !== near) continue;
      const open = clamp(bloom * 1.6 - l.late * 0.6, 0, 1), size = Math.round(1 + l.z * 2.4 * open), tall = Math.round((3 + l.z * 8) * (0.5 + open * 0.5));
      const x = l.x + Math.round(Math.sin(t * 1.4 - l.x / 44) * (0.4 + l.z * 1.4)), y = l.y - tall;
      P.rect(l.x, y + 1, 1, tall, 0x4c8840);
      if (open < 0.1) { P.put(x, y, 0x90b058); continue; }
      const [lit, deep] = l.hue < 0.68 ? [0xfc5c44, 0xc82c38] : l.hue < 0.86 ? [0xc88cf0, 0x8454b8] : [0xffffff, 0xd8cce4];
      P.rect(x - size, y - size + 1, size * 2 + 1, size, lit);
      P.rect(x - Math.max(0, size - 1), y + 1, Math.max(1, size * 2 - 1), 1, deep);
      if (size > 1) P.rect(x, y, 1, 1, 0x381830);
    }
  }

  function field(f, s, A, t, v, n) {
    f.camera(s.track('fieldX', CAM[n] ?? 0, 3));
    const sunset = n >= 121, dim = n === 34;
    D.shine(f, sunset ? 330 : 400, s.track('fieldSun', n >= 128 ? 116 : sunset ? 132 : dim ? 146 : n >= 101 && n <= 106 ? 44 : n >= 112 && n <= 114 ? 92 : 66, 3), { r: 11, halo: n >= 128 ? 180 : 130 });
    const stars = s.track('fieldStars', dim && v > 1 ? 0.7 : 0, 2.4);
    if (stars > 0.02) D.drawStars(f, t, A.stars, stars);
    D.drift(f, t, A.fclouds, 0.1, 3, { y: 70 });
    f.layer(A.ffar, 0.3, { x: -40, y: 78 });
    f.layer(A.fhills, 0.55, { x: -40, y: 112 });
    f.layer(A.field, 1, { x: -40 });
    f.layer(A.wall, 1, { x: 470, y: 30 });
    const P = f.at(1);
    const strait = s.track('strait', n === 121 || n === 122 ? 1.1 : n === 114 ? 0.9 : n === 123 && v > 2.6 ? 0.25 : 0.45, 1.8);
    f.light(STRAIT, footOf(STRAIT) - 16, 80, strait, 1);
    f.light(WIDE, 196, 44, 0.3 + Math.sin(t * 3) * 0.06, 1);
    D.flock(f.at(0), t, 5, 86, 0x4c5c80);
    D.windGrass(P, t, [-10, 800, 190, 266], [0xf0f8a0, 0x80b04c], { count: 210, seed: 250, on: (x, y) => x < 230 || (y > footOf(x) + 8 && Math.abs(y - broadAt(x)) > 16) });

    const standing = s.track('badTree', n === 119 && v > 2.4 || n > 119 ? 0 : 1, 1.4);
    if (standing > 0.02) D.place(f, A.bad, BAD, 226, { reveal: standing });
    const burning = s.track('burning', n === 119 && v > 2.8 ? 1 : 0, 1.6);
    if (burning > 0.05) {
      for (let i = 0; i < 5; i++) P.line(BAD - 26 + i * 6, 228 - (i % 2) * 5, BAD + 8 + i * 5, 226 - ((i + 1) % 3) * 4, 0x443030, 3);
      D.fire(P.as('fire'), t, BAD, 227, 38, 34, burning);
      f.light(BAD, 214, 110, burning, 1);
    }
    D.place(f, A.bush, BUSH, 238);
    const baking = s.track('oven', n === 30 || n === 31 ? 1 : 0, 1.4);
    if (baking > 0.02) {
      D.place(f, A.oven, OVEN + 10, 238, { reveal: baking });
      if (n === 30 && v > 2.4) {
        D.fire(P.as('fire'), t, OVEN + 10, 236, 9, 11, 1);
        f.light(OVEN + 10, 230, 60, 0.9, 1);
      }
    }
    D.place(f, A.tree, TREE, 226);
    const fruit = s.track('fruit', n >= 117 && n <= 120 ? 1 : 0, 2);
    if (fruit > 0.02) {
      for (let i = 0; i < 46; i++) {
        const a = h2(i, 251) * 6.28, r = Math.sqrt(h2(i, 252));
        if (h2(i, 253) > fruit) continue;
        const x = Math.round(TREE + Math.cos(a) * r * 84), y = Math.round(100 + Math.sin(a) * r * 34);
        P.rect(x, y, 4, 4, 0x9c4c94);
        P.glow(x + 1, y, 0xf0a0d8, 1);
      }
    }
    const bloom = s.track('bloom', n < 28 ? 0.18 : 1, 3.4);
    drawLilies(P, A, t, bloom, false);

    const taught = n <= 34 || n >= 128;
    D.drawCrowd(f, s, A.mem, 'hearers', 18, (i) => {
      if (!taught) return null;
      const knot = [222, 268, 318, 388][i % 4], up = n === 128 ? v > 0.8 + h2(i, 254) * 2 : n === 129;
      return { x: Math.round(knot + (h2(i, 255) - 0.5) * 34), y: Math.round(200 + h2(i, 256) * 20), scale: 1, ...D.idle(t, i, -1), pose: up || i % 3 === 0 ? 'stand' : 'sit',
        ...(up && { hand: i % 2 ? [4, -21] : [6, -15], dir: -1 }) };
    });
    D.drawCrowd(f, s, A.mem, 'many', 22, (i) => {
      if (n === 113 || n === 114) {
        const x = Math.round((n === 114 || v > 0.5 ? 440 : 350) + h2(i, 257) * 96);
        return { x, y: Math.round(broadAt(x) + 2 + (h2(i, 258) - 0.5) * 14), dir: 1, scale: 1 };
      }
      if (n < 121 || n > 123) return null;
      const gone = n === 123 && v > 1.2 + h2(i, 259) * 1.6, pressing = n === 122 && v > 0.5 ? 22 : 0;
      const x = Math.round(gone ? 420 + h2(i, 257) * 110 : 560 + pressing + h2(i, 257) * 100);
      return { x, y: Math.round((gone ? broadAt(x) : narrowAt(x)) + 6 + h2(i, 258) * 24), scale: 1, dir: gone ? -1 : 1, look: gone ? 'down' : 'up',
        pose: n === 122 && v > 2 && i % 4 === 0 ? 'kneel' : 'stand', hand: gone ? null : Math.sin(t * 2 + i) > 0 ? [8, -23] : [6, -15] };
    }, { dur: 3.4 });
    D.drawCrowd(f, s, A.mem, 'few', 3, (i) => {
      if (n !== 114) return null;
      const x = v > 0.5 ? 706 - i * 34 : 610 - i * 26;
      return { x, y: Math.round(narrowAt(x)) + 1, dir: 1, look: 'up', scale: 1, cloth: [CREAM, BLUE, RED][i] };
    }, { dur: 4.4 });

    if (n === 115) D.drawFlock(f, t, 'sheep', 9, [170, 330, 214, 246], { seed: 260, scale: 1 });
    const prowl = s.track('wolf', n === 115 ? 1 : 0, 1.2);
    if (prowl > 0.02) {
      const x = Math.round(s.track('wolfX', n === 115 && v > 0.5 ? 372 : 430, 3)), W = { y: 206, x: x - 35, reveal: prowl };
      f.at(1).shadow(x, 250, 24, 20);
      f.layer(A.wolf, 1, W);
      f.layer(A.fleece, 1, { ...W, y: 206 + Math.round(s.track('fleece', n === 115 && v > 3.2 ? 12 : 0, 1.6)), reveal: Math.min(prowl, s.track('hidden', n === 115 && v > 3.2 ? 0 : 1, 2)) });
    }
    const swine = s.track('swine', n === 106 ? 1 : 0, 1);
    if (swine > 0.02) {
      const near = s.track('swineX', n === 106 && v > 0.6 ? 0 : 90, 2.4), turn = n === 106 && v > 1.4 ? 1 : 0;
      for (let i = 0; i < 4; i++) {
        const x = 318 + i * 42 + near, y = 236 + (i % 3) * 8 - (Math.sin(t * 9 + i * 2) > 0 ? 1 : 0);
        f.at(1).shadow(x + 26, y, 18, 10);
        f.layer(A.pigs[1], 1, { x: Math.round(x - turn * Math.round(Math.sin(t * 2 + i) * 3)), y: y - 32, reveal: swine });
      }
      if (n === 106 && v > 1.3) for (let i = 0; i < 9; i++) P.rect(290 + i * 6, Math.round(240 + h2(i, 261) * 14), 2, 2, 0xffffff);
    }

    const acts = fieldActs(n, v, t), cast = {}, starts = {};
    for (const [key, [person, cloth, y, x, more]] of Object.entries(FIELD)) {
      starts[key] = x;
      if (acts[key]) cast[key] = { person, y, z: y, scale: 2, ...(cloth && { cloth }), ...more, ...acts[key] };
    }
    const at = D.drawCast(f, s, A.mem, cast, starts, { walk: () => ({ pace: 50, max: 4 }), wind: 0.8 });
    if (n >= 103 && n <= 105 && at.judge) {                         // the beam in his own eye, then on the grass
      const down = s.track('beamDown', n === 105 && v > 1.2 ? 1 : 0, 1.3), swing = n === 104 ? Math.sin(t * 1.6) * 5 : 0;
      const x = Math.round(D.lerp(at.judge.x + 7, 262, down)), y = Math.round(D.lerp(192, 254, down)), B = P.as('beam');
      for (let i = 0; i < 54; i++) for (let j = 0; j < 7; j++) B.put(x + i, Math.round(y + j - (i / 54) * (6 + swing) * (1 - down)), j === 0 ? 0xf0c890 : pick(WOOD, 0.4 + j * 0.4 + vnoise(i / 8, j, 262), i, j));
    }
    if (n === 26) {
      const land = smooth((v - 0.3) / 2.4), B = f.at(1);
      for (let i = 0; i < 12; i++) {
        const x = Math.round(284 + h2(i, 263) * 130 + (1 - land) * 60), y = Math.round(D.lerp(110 + h2(i, 264) * 40, 232 + h2(i, 265) * 20, land));
        D.bird(B, x, y - (land > 0.98 && Math.sin(t * 4 + i * 2) > 0.6 ? 1 : 0), { frame: t * 7 + i, perched: land > 0.98, dir: i % 2 ? 1 : -1, color: [0x4c5478, 0x7c5848, 0xfcf8f0][i % 3] });
      }
    }
    if (dim) for (const key of ['lord', 'worrier', 'wifeB']) if (at[key]) f.light(at[key].x, at[key].y - 24, 50, 0.45, 1);
    if (sunset && n < 128) f.light(640, 190, 90, 0.5, 1);
    if (n === 29) f.light(290, 240, 130, s.track('lilyGlow', v > 1.6 ? 0.6 : 0, 1.6), 1);
    drawLilies(P, A, t, bloom, true);
  }

  // ---- two houses above a dry stream bed ----
  const ROCK = { x: 116, foot: 150 }, SAND = { x: 394, foot: 200 }, HW = 100, HH = 58;
  const PIECES = 15, pieceOf = (x, y) => { const row = Math.min(2, Math.floor(y / 20)); return row * 5 + clamp(Math.floor((x + (row % 2) * 8 + vnoise(x / 5, y / 3, 271) * 8 - 4) / 20), 0, 4); };

  function paintHouses(k) {
    const far = k.layer(700, 110), hills = k.layer(700, 120), bed = k.layer(700, 270), rock = k.layer(360, 170), bank = k.layer(420, 90);
    D.paintRange(far, { ridge: D.ridge(272, 46, 32, 120, 0.4), cols: [0xc0c8e0, 0x98a4cc, 0x7c88b4, 0x687498], foot: 0xe4e0d8, grain: 26, light: -1, seed: 272 });
    D.paintRange(hills, { ridge: (x) => 30 + Math.abs(x - 340) * -0.06 + Math.sin(x / 47) * 9 + 14, cols: [0xc0d084, 0x90ac60, 0x688450, 0x506848], foot: 0xd8cc90, grain: 18, light: -1, seed: 273 });
    D.paintLand(bed, { top: 0, line: () => 190, seed: 274, cols: [0xf8e4b4, 0xe8cc98, 0xd0ac80, 0xb48c6c, 0x94705c], marks: [['ripple', 7, [0xfcf0cc, 0xd8b88c, 0xa88468]], ['stone', 5, [0xfcf4e4, 0xb8b0a8, 0x787478]]] });
    for (let x = 0; x < 360; x++) {
      const gx = x - 40, edge = 14 * vnoise(gx / 12, 1, 275), top = Math.round(20 + Math.sin(gx / 19) * 1.5 + 130 * smooth((gx - 236 - edge) / 46));
      for (let y = top; y < 170; y++) {
        const face = Math.floor(gx / 26 + vnoise(gx / 30, y / 24, 276) * 2.4), cut = (gx / 26 + vnoise(gx / 30, y / 24, 276) * 2.4) - face;
        const layer = (y + Math.floor(vnoise(gx / 40, 2, 277) * 12)) % 24 < 2 ? 1 : 0;
        const tone = y - top < 3 ? 0 : 0.5 + cut * 1.5 + layer + (y - top) / 90 + (vnoise(gx / 5, y / 4, 278) - 0.5) * 1.1;
        rock.put(x, y, pick([0xfcf0d8, 0xdcc8b0, 0xb09c98, 0x7c7080, 0x544c60], tone, gx, y));
      }
      if (h2(x, 279) > 0.5) rock.rect(x, top - 2, 1, 3, 0x7ca048);
    }
    for (let x = 0; x < 420; x++) {
      const top = Math.round(12 + 60 * (1 - smooth((x - 6) / 60)) + Math.sin(x / 30) * 1.5);
      for (let y = top; y < 90; y++) bank.put(x, y, pick([0xfff0c0, 0xf0d098, 0xd4a878, 0xac8060], (y - top) / 26 + (vnoise(x / 14, y / 2.5, 280) - 0.4) * 1.1, x, y));
    }
    const wise = k.layer(HW, HH), pieces = [], shape = { x0: 0, base: HH, w: HW, h: HH, door: 34, half: 8, high: 33 };
    masonry(wise, { ...shape, seed: 281, cols: HONEY });
    wise.rect(66, 18, 9, 10, 0x402c3c);
    for (let i = 0; i < PIECES; i++) {
      const L = k.layer(HW, HH);
      masonry(L, { ...shape, seed: 282, cols: [0xfcd8b0, 0xe0a880, 0xb87c64, 0x885858, 0x584048], keep: (x, y) => pieceOf(x, y) === i });
      pieces.push(L);
    }
    const storm = k.layer(900, 90);
    D.paintCloud(storm, 'bars', 283, [0x74808c, 0x505c6c, 0x384454, 0x242e40], 0.8);
    return { hfar: far, hhills: hills, bed, rock, bank, wise, pieces, storm, cypress: D.paintPlant(k, 'cypress', 284, 1.1) };
  }

  function houses(f, s, A, t, v, n) {
    f.camera(s.track('houseX', n === 124 ? 0 : n === 125 ? 10 : 90, 3));
    const wild = n === 125 || n === 127, gale = s.track('gale', wild ? 1 : 0, 2);
    if (wild) D.overcast(f); else D.shine(f, 330, 84, { r: 11, halo: 120 });
    if (gale > 0.02) D.drift(f, t, A.storm, 0.1, 22, { y: 4, reveal: gale });
    f.layer(A.hfar, 0.3, { x: -40, y: 88 });
    f.layer(A.hhills, 0.55, { x: -40, y: 112 });
    f.layer(A.bed, 1, { x: -40 });
    const P = f.at(1);
    f.layer(A.bank, 1, { x: 270, y: 186 });
    f.layer(A.rock, 1, { x: -40, y: 130 });
    D.place(f, A.cypress, 38, 152);
    const built = s.track('wise', n > 124 || v > 0.6 ? 1 : 0.35, 4);
    f.layer(A.wise, 1, { x: ROCK.x, y: ROCK.foot - HH + 1, grow: built });
    const raised = s.track('foolish', n === 127 || (n === 126 && v > 0.8) ? 1 : 0, 3), fall = s.track('fall', n === 127 && v > 1.6 ? 1 : 0, 3.4);
    if (raised > 0.02) {
      A.pieces.forEach((L, i) => {
        const w = clamp((fall - h2(i, 285) * 0.35) / 0.65, 0, 1), lean = fall * 6;
        f.layer(L, 1, { x: Math.round(SAND.x + (h2(i, 286) - 0.6) * 54 * w - lean), y: Math.round(SAND.foot - HH + w * w * (62 + (i % 5) * 4)), grow: raised });
      });
    }
    const cast = {};
    if (n === 124) cast.builder = { person: 'joseph', cloth: BLUE, x: v > 2.6 ? 222 : 228, y: 152, scale: 1, dir: -1, pose: v < 3 ? 'work' : 'stand', hold: v < 3 ? 'hammer' : undefined };
    if (n === 126) cast.fool = { person: 'laban', cloth: RED, x: v > 3 ? 366 : 374, y: 203, scale: 1, dir: 1, pose: v < 3.4 ? 'work' : 'stand', hold: v < 3.4 ? 'hammer' : undefined };
    if (n === 127) cast.fool = { person: 'laban', cloth: RED, x: v > 1 ? 526 : 380, y: 203, scale: 1, dir: v > 4 ? -1 : 1, hand: v > 4 ? [3, -24] : null };
    D.drawCast(f, s, A.mem, cast, { builder: 238, fool: 350 }, { walk: () => ({ pace: 60, max: 3 }), wind: wild ? 1 : 0.4 });
    if (n === 127) f.light(526, 186, 44, 0.6, 1);
    f.light(ROCK.x + 34, 134, 66, s.track('wiseLamp', wild ? 1 : 0, 1.6) + Math.sin(t * 5) * 0.03, 1);
    if (gale > 0.4) P.rect(ROCK.x + 67, 111, 7, 8, (x, y) => (y < 114 ? 0xffc860 : 0xffe8a0));

    const flood = s.track('flood', n === 125 ? 212 : n === 127 ? (v > 1.4 ? 206 : 216) : 274, 3.2);
    if (flood < 270) {
      const row = Math.round(flood + Math.sin(t * 2) * 1.5);
      D.drawSea(f, t * 1.8, row, [0xf0ece0, 0xa8a090, 0x7c7870, 0x545860], 0.9);
      for (let i = 0; i < 70; i++) {                               // foam torn along by the current, and spray against the rock
        const x = Math.round(f.camX - 10 + D.mod(h2(i, 287) * 500 + t * (60 + h2(i, 288) * 50), 500)), y = Math.round(row + 2 + h2(i, 289) * 50);
        P.rect(x, y, 4 + (i % 6), 1, 0xf8f4ec);
      }
      for (let i = 0; i < 40; i++) {
        const u = D.mod(t * 0.9 + h2(i, 290), 1), x = 244 + h2(i, 291) * 36 + (h2(i, 292) - 0.5) * 30 * u;
        P.rect(Math.round(x), Math.round(row - Math.sin(u * Math.PI) * (10 + h2(i, 293) * 22)), 2, 2, 0xfcfcf8);
      }
    } else {
      D.windGrass(P, t, [-10, 236, 148, 152], [0xd8e488, 0x88a850], { count: 60, seed: 294 });
      D.flock(f.at(0), t, 4, 90, 0x5c5c78);
    }
  }

  D.PEOPLE.hypocrite = { ...D.PEOPLE.noah, cloth: PLUM, turban: LINEN };
  D.PEOPLE.hypocrite2 = { ...D.PEOPLE.lot, cloth: INDIGO, turban: LINEN };

  const PLACES = { lane, field, houses };
  D.scene({
    id: 'two-houses',
    textArea: 'top',
    verses: {
      '6:1': 'By the synagogue, a rich man comes out with his purse and looks about to see who is watching.',
      '6:2': 'A trumpet sounds as he gives to a beggar, and the whole street turns to look.',
      '6:3': 'Later, with nobody there, another man slips a coin into the beggar’s hand.',
      '6:4': 'He walks on without a word; the coin shines in the beggar’s palm.',
      '6:5': 'At the street corner, men lift their hands to pray where everyone can see them.',
      '6:6': 'The quiet man goes into his house, shuts the door, and kneels by a lamp.',
      '6:7': 'Out in the street, others chant the same words over and over.',
      '6:8': 'In the closed room he lifts his head; light is already falling through the window.',
      '6:9': 'He holds out his hand toward heaven and prays, and the window fills with gold.',
      '6:10': 'He stands, and the light spreads from the sky over the hills, the street and the house.',
      '6:11': 'His wife brings bread to the table for him and their child.',
      '6:12': 'A man who owes him kneels at the door, and he bends to raise him up.',
      '6:13': 'Night falls; he holds up a lamp in the doorway, his family safe behind him.',
      '6:14': 'In the morning, the two men embrace in the street.',
      '6:15': 'The rich man turns his back on the same man, still kneeling.',
      '6:16': 'Under a grey sky, the rich men go about bowed and gloomy, to be seen fasting.',
      '6:17': 'Indoors, the quiet man washes his face at the water jar.',
      '6:18': 'He steps out smiling, and nobody guesses that he fasts.',
      '6:19': 'By night, moths flutter round a chest, and a thief breaks through the wall to reach it.',
      '6:20': 'Under bright stars, the quiet man brings his own savings out to the beggar.',
      '6:21': 'His chest is gone from the room; he looks up, his hand on his heart.',
      '6:22': 'He lifts a lamp, and the whole room fills with light.',
      '6:23': 'The lamp goes out, and he stands in deep darkness.',
      '6:24': 'By day, a servant stands between two masters, each of them calling him.',
      '6:25': 'In a green valley, Jesus sits teaching under a great tree; a worried man clutches his sack.',
      '6:26': 'Birds come down from the sky and feed in the grass.',
      '6:27': 'A man stretches up as tall as he can, and is no taller.',
      '6:28': 'All over the valley, the lilies open.',
      '6:29': 'King Solomon in his gold stands among them, and the flowers outshine him.',
      '6:30': 'A woman feeds dry grass to an oven, while the field blooms round her.',
      '6:31': 'The worried man and his wife hold out an empty jar and empty hands.',
      '6:32': 'Traders hurry past with their loads, seeking the same things.',
      '6:33': 'The man leaves his sack, and kneels beside Jesus.',
      '6:34': 'Evening comes; he lies down in the grass and sleeps under the first stars.',
      '7:1': 'At noon, a man points his finger at his brother.',
      '7:2': 'His brother points back at him, and he steps away.',
      '7:3': 'With a great beam in his own eye, he peers at a speck in his brother’s.',
      '7:4': 'He reaches out to help, and his brother ducks away from the beam.',
      '7:5': 'He lays the beam down on the grass; now he sees clearly, and helps his brother.',
      '7:6': 'A man throws pearls to swine; they trample them and turn on him.',
      '7:7': 'At dusk, a traveller comes up the street and knocks at a shut door.',
      '7:8': 'The door opens, and he is welcomed into the light.',
      '7:9': 'A child asks for bread, and his father holds out a loaf.',
      '7:10': 'He asks for a fish, and his father gives him a fish.',
      '7:11': 'The family and their guest sit down together in the golden light.',
      '7:12': 'On the road, a man takes the load from a tired traveller and carries it for him.',
      '7:13': 'A crowd streams down the broad road to a wide, dark gate.',
      '7:14': 'Three people climb the narrow path to a small gate full of light.',
      '7:15': 'Among the sheep, a fleece slips, and there is a wolf beneath it.',
      '7:16': 'A woman reaches into a thorn bush for fruit, and draws back her hand.',
      '7:17': 'She turns to the great tree, its branches heavy with ripe figs.',
      '7:18': 'She fills her basket there; a man finds nothing on the crooked tree.',
      '7:19': 'He cuts the barren tree down, and it burns.',
      '7:20': 'She shares out the good fruit.',
      '7:21': 'At sunset, many climb to the narrow gate, calling out to the Lord who stands there.',
      '7:22': 'They press nearer and plead, and some fall to their knees.',
      '7:23': 'He sends them away, and they go back down into the dusk.',
      '7:24': 'A wise man builds his house high on solid rock.',
      '7:25': 'Rain, wind and flood beat against it, and its lamp still burns.',
      '7:26': 'In fair weather, a foolish man builds his house on the sand.',
      '7:27': 'The flood comes; the house on the sand breaks apart and falls into the water.',
      '7:28': 'In the evening gold, the people rise to their feet, astonished.',
      '7:29': 'Jesus stands among them with his hand lifted, and the scribes turn away.',
    },
    setup(k) {
      return { mem: {}, stars: D.makeStars(140, 520, 170), ...paintLane(k), ...paintField(k), ...paintHouses(k) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), HORIZON[where], 2.4);
      f.haze = 0.08;
      f.wash = 0.4;
      PLACES[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = num(s.cur), where = placeOf(n);
      if (where === 'lane') {
        const ray = s.track('windowRay', n === 9 || n === 10 ? 1 : n === 8 ? 0.6 : n === 111 ? 0.5 : 0, 2);
        if (ray > 0.02) D.shaft(f, t, 346, 240, ray, { spread: 30, lean: -20, color: 0xffe8a8 });
      }
      if (where === 'field') {
        const ray = s.track('fieldRay', n === 33 || n === 29 ? 0.7 : 0, 2);
        if (ray > 0.02) D.shaft(f, t, n === 29 ? 262 : 212, 244, ray, { spread: 30, lean: 50, color: 0xfff0c0 });
        if (n === 30) D.rise(f, t, OVEN + 10, 204, 3, 0.7, 30, 0xe8e0d8);
        if (n === 119 && s.vt > 3) D.rise(f, t, f.sx(BAD, 1), 192, 5, 1, 50, 0xd8b8a0);
      }
      if (where !== 'houses') return;
      const rain = s.track('rain', n === 125 || n === 127 ? 1 : 0, 1.6);
      if (rain < 0.02) return;
      for (let i = 0; i < 260 * rain; i++) {
        const fall = (h2(i, 295) + t * (1.5 + h2(i, 296) * 0.6)) % 1, x = Math.round(h2(i, 297) * 600 - fall * 90), y = Math.round(fall * 266);
        for (let j = 0; j < 8; j++) f.blend(x - Math.floor(j / 2.5), y + j, D.rgb(0xdce8f4), 0.42);
      }
    },
  });
})(globalThis.Diorama);
