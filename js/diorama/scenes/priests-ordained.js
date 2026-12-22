// Leviticus 8. Moses washes, clothes and anoints Aaron and his sons, and for seven days they keep the door of the tent.
// Its own: the high priest's garments, put on piece by piece beside the bronze laver; a great oak behind the linen wall;
// and a long hillside the whole congregation comes down, over which the seven days and nights go by.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp } = D;
  const smooth = (u) => D.smooth(clamp(u, 0, 1));
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n <= 5 || n >= 33 ? 'hill' : 'court');
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, cols.length - 1)];

  const SKIES = {
    dawn: { cols: [0x5450a0, 0x9c80bc, 0xeca0ac, 0xfcc8a0, 0xffecbc], amb: [0.98, 0.88, 0.9] },
    morning: { cols: [0x3078c4, 0x68aedc, 0xa8d8e4, 0xdcecd4, 0xfcf4c8], amb: [1.05, 1.02, 0.93] },
    day: { cols: [0x2870c0, 0x58a4dc, 0x94cce8, 0xcce8e4, 0xf4f0cc], amb: [1.08, 1.05, 0.94] },
    gold: { cols: [0x6478b4, 0xa8a8bc, 0xf0c890, 0xffd880, 0xfff0ac], amb: [1.08, 0.95, 0.76] },
    coral: { cols: [0x443880, 0x945490, 0xe07470, 0xfca464, 0xffdc88], amb: [1, 0.82, 0.74] },
    dusk: { cols: [0x1c2064, 0x4c3c88, 0xa05890, 0xe88078, 0xfcc080], amb: [0.76, 0.65, 0.8] },
    night: { cols: [0x080e34, 0x121e58, 0x24347c, 0x445498, 0x7c80b0], amb: [0.5, 0.55, 0.84] },
  };
  const skyOf = (n, v) => {
    if (n <= 2) return 'dawn';
    if (n <= 9) return 'morning';
    if (n <= 17) return 'day';
    if (n <= 26) return 'gold';
    if (n <= 30) return 'coral';
    if (n <= 32) return 'dusk';
    if (n === 33) return 'night';
    if (n === 34) return 'day';
    if (n === 35) return v < 2.5 ? 'coral' : 'night';
    return 'dawn';
  };

  const GRASS = [0xc8dc88, 0x98c464, 0x68a048, 0x48803c, 0x305c34];
  const TURF = [['grass', 11, [0xe0f0a0, 0x98c85c, 0x387040]], ['stone', 0.6, [0xf0e4d0, 0xb4a89c, 0x706870]], ['grass', 2, [0xfff0d0, 0xf0c058, 0x486c38]]];
  const DUST = [0xecc890, 0xd4a874, 0xb4885c];
  const LINEN = [0xfffaf0, 0xe8e0d4, 0xb4acb0], WRAP = [0xfffaf0, 0xc8c0c4];
  const BLUE = [0x5c84d8, 0x3a58ac, 0x263a78];
  const BRONZE = [0xffd08a, 0xd8944e, 0xa8663a, 0x784430, 0x4c2c2c];
  const GOLD = 0xffdc78, GILT = 0xd49c38, SCARLET = 0xd04840, PURPLE = 0x784898, BLOOD = 0x9c2830;
  const SONS = [
    { key: 'nadab', person: 'son', cloth: [0xe08850, 0xb46038, 0x7c3c2c] },
    { key: 'abihu', person: 'seth', cloth: [0x58a898, 0x387c74, 0x20504c] },
    { key: 'eleazar', person: 'eleazar', cloth: [0xd8b050, 0xac8038, 0x74502c] },
    { key: 'ithamar', person: 'japheth', cloth: [0xb87098, 0x8c4c74, 0x5c304c] },
  ];

  // ---- what is worn. S draws at the wearer's own scale; r: how much of it is on.
  const REST = [-1, -10];
  const on = (dx, dy, r) => D.mod(dx * 7 + dy * 13, 16) / 16 < r;

  function gown(put, drop, low, cols, r) {
    for (let dy = -18; dy <= low; dy++) {
      const wide = dy > -11 ? 1 : 0;
      for (let dx = -3 - wide; dx <= 3; dx++) {
        if (on(dx, dy, r)) put(dx, dy + drop, cols[dx <= -2 - wide ? 2 : dx === 3 ? 0 : 1]);
      }
    }
  }

  function mitre(put, drop, r, plate) {
    for (let dy = -30; dy <= -27; dy++) for (let dx = -3; dx <= 2; dx++) {
      if (dy === -30 && (dx === -3 || dx === 2)) continue;
      if (on(dx, dy, r)) put(dx, dy + drop, D.mod(dx + dy * 2, 4) === 0 || dx === -3 ? WRAP[1] : WRAP[0]);
    }
    if (plate) for (let dx = 0; dx <= 2; dx++) if (on(dx, 0, r)) put(dx, drop - 27, dx === 1 ? 0xfff4c0 : GOLD);
  }

  // The robe with its bells, the ephod and its girdle, the breastplate of twelve stones, the mitre and its golden plate.
  function vestments(put, drop, w) {
    const low = drop === 9 ? -8 : drop ? -7 : -3;
    gown(put, drop, low, BLUE, w.robe);
    for (let dx = -4; dx <= 3; dx++) if (on(dx, 1, w.robe)) put(dx, low + drop, D.mod(dx, 2) ? GOLD : SCARLET);
    for (let dy = -18; dy <= -8; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (!on(dy, dx, w.ephod)) continue;
      const band = [GOLD, PURPLE, GILT, SCARLET][D.mod(dy, 4)];
      put(dx, dy + drop, dy === -11 ? GOLD : dy === -10 ? SCARLET : dx === -3 ? GILT : band);
    }
    const STONES = [0xe04840, 0x48b070, 0x4878e0, 0xf0f0ff, 0xa058c8, 0x40b8c0];
    for (let dy = -17; dy <= -12; dy++) for (let dx = 0; dx <= 4; dx++) {
      if (!on(dx, dy, w.plate)) continue;
      const set = dx % 2 === 1 && D.mod(dy, 2) === 0;
      put(dx, dy + drop, set ? STONES[D.mod(dx + dy * 2, 6)] : dx === 0 || dy === -12 ? GILT : GOLD);
    }
    mitre(put, drop, w.mitre, true);
  }

  // Dresses a cast entry: dress(put, drop) is drawn over the body, then the arm over that, then what is carried.
  function clothed(entry, dress, sleeve) {
    const hand = entry.hand || REST, drop = entry.pose === 'kneel' ? 6 : entry.pose === 'sit' ? 9 : 0, k = entry.scale, carry = entry.held;
    return {
      ...entry, hand,
      held(P, hx, hy, dir) {
        const x = hx - dir * hand[0] * k, y = hy - hand[1] * k, S = D.scaled(P.as ? P.as(entry.name) : P, x, y, k);
        const put = (dx, dy, c) => S.put(x + dir * dx, y + dy, c);
        dress(put, drop);
        const sy = -18 + drop, reach = Math.max(Math.abs(hand[0]), Math.abs(hand[1] - sy));
        for (let i = 0; i <= reach; i++) {
          const u = i / reach, c = u > 0.75 ? 0xc88a64 : sleeve[u > 0.4 ? 1 : 0];
          put(Math.round(hand[0] * u), Math.round(sy + (hand[1] - sy) * u), c);
          put(Math.round(hand[0] * u) - 1, Math.round(sy + (hand[1] - sy) * u), u > 0.75 ? 0xa86a4c : sleeve[2]);
        }
        if (carry) carry(P, hx, hy, dir);
      },
    };
  }

  // ---- what is carried
  const dish = (fat, kidneys) => (P, x, y, dir) => D.drawVessel(P, x + dir * 7, y, 9, fat, kidneys);
  function horn(P, x, y, dir) {
    for (let i = 0; i <= 15; i++) {
      const half = 3 - i * 0.17, cx = x + dir * (8 - i), cy = y - 1 - Math.round((i / 15) ** 2 * 8);
      for (let d = -Math.round(half); d <= Math.round(half); d++) P.put(cx, cy + d, i < 2 ? GOLD : d < 0 ? 0xf0dcb0 : d === 0 ? 0xc8a070 : 0x88603c);
    }
  }
  function shoulder(P, x, y, dir) {
    for (let i = -4; i <= 15; i++) {
      const half = i > 10 ? 1 : 5.5 * Math.sqrt(Math.max(0.05, 1 - ((i - 3) / 8) ** 2));
      for (let d = -Math.round(half); d <= Math.round(half); d++) {
        P.put(x + dir * i, y - 3 + d, i > 10 ? 0xfff0d8 : d < -half * 0.5 ? 0xf0b09c : d < half * 0.4 ? 0xb85048 : 0x7c3038);
      }
    }
  }
  function loaf(P, x, y) {
    for (let d = -6; d <= 6; d++) for (let j = 0; j <= 4 * Math.sqrt(1 - (d / 7) ** 2); j++) P.put(x + d, y - j, j > 2 ? 0xf8d088 : j ? 0xd09848 : 0x8c5830);
  }
  const portion = (P, x, y, dir) => { shoulder(P, x, y, dir); loaf(P, x + dir * 3, y - 9); };
  const garment = (P, x, y, dir) => {
    for (let j = 0; j < 22; j++) for (let i = 0; i < 9 + j / 5; i++) {
      P.put(x + dir * (i - 2), y - 2 + j, j > 19 ? (i % 2 ? GOLD : SCARLET) : BLUE[clamp(Math.floor(1 + Math.sin(i * 1.1 + j * 0.12) + bayer(i, j) * 0.6), 0, 2)]);
    }
  };
  // Drops thrown from (x0, y0) to (x1, y1), over and over for as long as the hand sprinkles.
  function sprinkle(P, t, x0, y0, x1, y1, cols) {
    for (let i = 0; i < 18; i++) {
      const u = D.mod(t * 0.8 + h2(i, 61), 1), tx = x1 + (h2(i, 62) - 0.5) * 44, ty = y1 + h2(i, 63) * 18;
      P.rect(Math.round(x0 + (tx - x0) * u), Math.round(y0 + (ty - y0) * u - Math.sin(u * Math.PI) * 14), 2, 2, cols[i % cols.length]);
    }
  }

  // ==== the court, looking north: the tent on the left, the laver, and the altar on the right
  const LAVER = [290, 216], ALTAR = [620, 224], HEARTH = [250, 243];

  // The laver and its foot (Exodus 30:18), all of bronze, from its outline.
  function paintLaver(k) {
    const L = k.layer(68, 50);
    const outline = [[0, 31], [3, 32], [5, 29], [12, 27], [19, 20], [23, 9], [27, 6], [31, 9], [33, 6], [40, 8], [44, 17], [49, 23]];
    for (let y = 0; y < 50; y++) {
      const i = Math.max(1, outline.findIndex(([row]) => row >= y)), [ya, wa] = outline[i - 1], [yb, wb] = outline[i];
      const half = Math.round(wa + (wb - wa) * (y - ya) / (yb - ya));
      for (let d = -half; d <= half; d++) {
        const u = (d / half + 1) / 2, seam = y === 5 || y === 23 || y === 31 || y === 44;
        let tone = 0.3 + Math.abs(u - 0.28) * 4 + (vnoise(d / 5, y / 4, 811) - 0.5) + (seam ? 1.2 : 0);
        if (y > 7 && y < 17 && D.mod(d, 9) === 0) tone += 0.8;
        L.put(34 + d, y, y < 2 ? pick([0xe8fcff, 0x9cd4ec, 0x5c9cd0], u * 2, d, y) : pick(BRONZE, tone, d, y));
      }
    }
    return L;
  }

  function paintCourt(k) {
    const range = k.layer(640, 170), wood = k.layer(860, 200), floor = k.layer(860, 270), wall = k.layer(860, 270), clouds = k.layer(900, 70);
    D.paintRange(range, { ridge: D.ridge(301, 62, 34, 120, 0.45), cols: [0xe4b8c0, 0xbc90ac, 0x907098, 0x6c587c], foot: 0xe8d4c4, grain: 24, light: -1, seed: 302 });
    D.paintLand(wood, { top: 0, line: (x) => 122 + Math.sin(x / 70) * 9 + Math.sin(x / 23) * 3, cols: [0xb0d078, 0x80b058, 0x5c9048, 0x44743c], marks: [['grass', 8, [0xd0e890, 0x88b858, 0x407040]]], seed: 303 });
    const worn = (x, wy) => D.trail(x, wy, 236 + Math.sin(x / 60) * 4, 15 + Math.sin(x / 41) * 4, DUST, 304);
    D.paintLand(floor, { top: 0, line: (x) => 166 + Math.sin(x / 66) * 2, cols: GRASS, marks: TURF, over: worn, seed: 305 });
    D.paintHangings(wall, 0, 859, 174, 42, 43);
    D.paintCloud(clouds, 'cumulus', 306, [0xffffff, 0xf4f0f0, 0xd8dcec, 0xb4c0dc], 0.4);
    return {
      range, wood, floor, wall, clouds, laver: paintLaver(k), tent: D.paintTabernacle(k, 1.2), altar: D.paintAltar(k, 84),
      oak: D.paintPlant(k, 'oak', 307, 1.55), tree: D.paintPlant(k, 'oak', 308, 0.95), cypress: D.paintPlant(k, 'cypress', 309, 1.5),
      bull: D.beasts(k, 'cow', [0xd09060, 0xa86844, 0x804c34, 0x5c3428, 0x3c2420], 2),
      ram: D.beasts(k, 'sheep', [0xfff4dc, 0xe4d0b0, 0xc0a488, 0x947868, 0x64504c], 2),
    };
  }

  // Where each of the four sons stands, [x, row], in each part of the story. The second and third keep to the rear.
  const STAND = {
    laver: [[424, 238], [444, 220], [482, 219], [504, 240]],
    beast: [[388, 240], [452, 217], [484, 216], [360, 236]],
    altar: [[430, 240], [456, 219], [408, 217], [388, 238]],
    line: [[448, 240], [478, 219], [430, 217], [404, 238]],
    supper: [[306, 244], [222, 219], [278, 218], [332, 241]],
  };
  const standOf = (n) => (n <= 13 ? 'laver' : [14, 18, 22].includes(n) ? 'beast' : n >= 31 ? 'supper' : n >= 23 && n <= 30 ? 'line' : 'altar');

  // Moses, who does everything here: [x, facing, hand, what he holds, pose].
  function mosesAt(n, v) {
    const up = v > 1;
    const touch = v < 2 ? [8, -23] : v < 3.6 ? [8, -13] : [7, -6];
    switch (n) {
      case 6: return [240, 1, [9, up ? -21 : -15], dish(0)];
      case 7: return [304, 1, [8, up ? -17 : -12], v < 2.4 ? garment : null];
      case 8: return [306, 1, up ? [9, -16] : [5, -14], null];
      case 9: return [306, 1, up ? [9, -26] : [5, -14], null];
      case 10: return [206, -1, v > 2 ? [9, -24] : [6, -14], horn];
      case 11: return [548, 1, v > 3 ? [9, -22] : [6, -14], horn];
      case 12: return [370, -1, v > 2.8 ? [9, -31] : [6, -14], horn];
      case 13: return [390, 1, [8, Math.round(-18 - 4 * Math.sin(v * 1.6))], null];
      case 14: return [546, -1, up ? [7, -15] : null, null];
      case 15: return [560, 1, v > 1.5 ? [9, -26] : [7, -14], v < 1.5 ? dish(0) : null];
      case 16: return [558, 1, [8, up ? -23 : -14], dish(1 - smooth((v - 2) / 2), true)];
      case 17: return [540, -1, null, null];
      case 18: return [548, -1, [7, -15], null];
      case 19: return [v < 0.5 ? 556 : 692, v > 3 ? -1 : 1, [8, -20], dish(0)];
      case 20: return [556, 1, [8, up ? -23 : -14], v < 3 ? shoulder : null];
      case 21: return [548, 1, up ? [7, -24] : null, null];
      case 22: return [546, -1, up ? [8, -20] : null, null];
      case 23: return [526, -1, touch, null, v >= 3.6 ? 'kneel' : 'stand'];
      case 24: return [v < 3 ? 482 : 550, v < 3 ? -1 : 1, v < 3 ? [8, -22] : [8, -20], null];
      case 25: return [556, -1, [8, -15], v > 1.5 ? shoulder : dish(1, true)];
      case 26: return [552, -1, [8, v > 1.6 ? -17 : -8], v > 1.6 ? portion : shoulder];
      case 27: return [548, -1, up ? null : [8, -15], up ? null : portion];
      case 28: return [558, 1, [8, up ? -23 : -15], v < 2.6 ? portion : null];
      case 29: return [548, 1, [8 + Math.round(Math.sin(v * 2) * 3), -21], shoulder];
      case 30: return [538, -1, [9, Math.round(-20 - Math.sin(v * 2.6) * 3)], horn];
      case 31: return [380, -1, up ? [8, -17] : null, null];
      default: return [384, -1, up ? [7, -13] : null, null];
    }
  }

  function aaronAt(n, v) {
    const up = v > 1;
    if (n === 6) return { x: 338, dir: -1, look: 'down', hand: [8, Math.round(-16 + Math.sin(v * 3) * 1.5)] };
    if (n <= 11) return { x: 340, dir: n === 11 ? 1 : -1, look: n === 9 && up ? 'down' : 'ahead', hand: n === 7 && up ? [5, -13] : null };
    if (n <= 13) return { x: 340, dir: 1, look: n === 12 ? 'down' : 'ahead' };
    if ([14, 18, 22].includes(n)) return { x: n === 14 ? 418 : 424, dir: 1, look: 'down', hand: v > 1.8 ? [8, n === 14 ? -18 : -14] : null };
    if (n <= 21) return { x: 474, dir: 1, look: n === 16 || n === 21 ? 'up' : 'ahead', hand: n === 20 && up ? [4, -14] : null };
    if (n === 23) return { x: 494, dir: 1, hand: v > 1.8 ? [6, -13] : null };
    if (n >= 31) return { x: 190, dir: 1, pose: 'sit', look: n === 32 ? 'ahead' : 'down', hand: n === 31 ? [7, Math.round(-9 - 3 * Math.max(0, Math.sin(v * 1.4)))] : [8, up ? -12 : -8], held: n === 31 || v < 2.4 ? loaf : null };
    const wave = Math.round(Math.sin(v * 2) * 3);
    return { x: 502, dir: 1, look: n === 28 || n === 29 ? 'up' : n === 30 ? 'down' : 'ahead', hand: n === 27 && up ? [7 + wave, -17] : null, held: n === 27 && up ? portion : null };
  }

  function court(f, s, A, t, v, n) {
    const C = A.court, P = f.at(1);
    const cam = Math.round(s.track('camC', n === 10 ? 44 : n <= 9 || n === 12 || n === 13 ? 66 : n === 11 ? 230 : n === 21 ? 196 : n >= 31 ? 0 : n >= 23 ? 268 : 250, 3));
    A.cam = cam;
    f.camera(cam);
    if (n >= 31) D.overcast(f);
    else D.shine(f, n <= 13 ? 396 : 60, n <= 17 ? 46 : n <= 26 ? 66 : 92, { r: 11, halo: 130 });
    D.drift(f, t, C.clouds, 0.1, 2, { y: 40, reveal: 0.95 });
    f.layer(C.range, 0.3, { x: -40, y: 10 });
    f.layer(C.wood, 1, { x: -40 });
    D.place(f, C.cypress, 240, 150);
    D.place(f, C.cypress, 268, 156);
    D.place(f, C.tree, 540, 152);
    D.place(f, C.cypress, 700, 154);
    D.place(f, C.tree, 762, 158);
    D.place(f, C.oak, 416, 160);
    D.flock(P, t, 5, 74, 0x5c5878);
    f.layer(C.floor, 1, { x: -40 });
    f.layer(C.wall, 1, { x: -40 });
    D.place(f, C.tent, 10, 212);
    const holy = s.track('holy', n === 10 && v > 1.5 ? 1 : 0, 2);
    if (holy > 0.02) f.light(150, 160, 130, holy, 1);
    D.drawCrowd(f, s, A.mem, 'people', 18, (i) => {
      if (n >= 31) return null;
      const knot = [372, 540, 712][i % 3];
      return { x: Math.round(knot + (h2(i, 45) - 0.5) * 46), y: Math.round(180 + h2(i, 46) * 10), scale: 1, ...D.idle(t, i, i % 2 ? 1 : -1) };
    }, { dur: 2 });

    D.place(f, C.laver, LAVER[0], LAVER[1]);
    for (let i = 0; i < 5; i++) P.rect(Math.round(LAVER[0] - 24 + D.mod(i * 11 + t * 5, 46)), LAVER[1] - 49, 4, 1, 0xf4ffff);
    const hallowed = s.track('hallowed', n === 11 && v > 3 ? 1 : 0, 1.5);
    if (hallowed > 0.02) f.light(ALTAR[0], 180, 90, hallowed, 1);
    const blaze = s.track('blaze', n < 16 ? 0.12 : n === 16 || n === 20 ? (v > 1.5 ? 0.8 : 0.3) : n === 21 || n === 28 ? 1 : 0.4, 1.6);
    A.blaze = blaze;
    A.smoke = D.drawAltar(f, t, C.altar, ALTAR[0], ALTAR[1], blaze);
    if (s.reached('8:15')) for (const x of [ALTAR[0] - 41, ALTAR[0] + 40]) P.rect(x, ALTAR[1] - 55, 3, Math.round(5 * s.p('8:15', 3)), BLOOD);

    // the five who are ordained
    const row = (key, y) => Math.round(s.track(`${key}Row`, y, 2.4)), spots = STAND[standOf(n)], supper = n >= 31;
    const dressed = n > 13, sons = {};
    SONS.forEach((son, i) => {
      const [x, y] = spots[i], laid = standOf(n) === 'beast' && v > 1.6 + i * 0.3;
      const wave = n === 27 && v > 1.4 + i * 0.3, eat = supper && Math.sin(t * 1.2 + i * 2) > 0;
      const entry = {
        person: son.person, name: son.key, scale: 2, x, y: row(son.key, y), z: y * 1000 + x, dir: n <= 13 ? -1 : 1, look: laid ? 'down' : 'ahead',
        cloth: dressed ? LINEN : son.cloth, turban: dressed ? WRAP : null, hand: laid ? [8, -16] : null,
      };
      if (standOf(n) === 'beast' && (i === 1 || i === 2)) entry.dir = -1;
      if (wave) Object.assign(entry, { hand: [7 + Math.round(Math.sin(v * 2) * 3), -17], held: i % 2 ? loaf : shoulder });
      if (supper) Object.assign(entry, { pose: 'sit', dir: x < HEARTH[0] ? 1 : -1, look: eat ? 'down' : 'ahead', hand: [7, eat ? -13 : -9], held: n === 32 && i % 2 ? null : loaf });
      if (n === 17 && i === 2) Object.assign(entry, { x: v < 0.5 ? 520 : 700, hand: [7, -15], held: shoulder });
      if (n === 21 && i === 2) Object.assign(entry, { x: 340, dir: -1, look: 'down', hand: [9, Math.round(-17 + Math.sin(t * 3) * 2)], held: shoulder });
      if (n === 24 && v > 1 + i * 0.5) entry.hand = [6, -14];
      if (n === 30) entry.look = 'down';
      const coat = n === 13 ? smooth((v - 0.6 - i * 0.8) / 1.2) : 0;
      sons[son.key] = n === 13 ? clothed(entry, (put) => { gown(put, 0, -5, LINEN, coat); mitre(put, 0, coat, false); }, coat > 0.5 ? LINEN : son.cloth) : entry;
    });

    const begun = n > 7 || (n === 7 && v > 0.8);
    const wear = {
      robe: s.track('robe', begun ? 1 : 0, 2), ephod: s.track('ephod', n > 7 || (n === 7 && v > 2.4) ? 1 : 0, 1.6),
      plate: s.track('plate', n > 8 || (n === 8 && v > 1) ? 1 : 0, 1.6), mitre: s.track('mitre', n > 9 || (n === 9 && v > 1) ? 1 : 0, 1.6),
    };
    const own = aaronAt(n, v), aaronRow = supper ? 243 : 238;
    const aaron = clothed({ name: 'aaron', scale: 2, y: row('aaron', aaronRow), z: aaronRow * 1000 + own.x, cloth: LINEN, ...own }, (put, drop) => {
      vestments(put, drop, wear);
      if (n < 23 || n > 30) return;
      const marks = n > 23 ? 3 : v > 4.4 ? 3 : v > 2.6 ? 2 : v > 1.2 ? 1 : 0;
      if (marks > 0) put(-1, -23, BLOOD);
      if (marks > 2) put(2, 0, BLOOD);
    }, wear.robe > 0.5 ? BLUE : LINEN);

    const [mx, dir, hand, held, pose] = mosesAt(n, v);
    const moses = { person: 'moses', scale: 2, x: mx, y: row('moses', supper ? 236 : 244), z: 244500, dir, hand, held, pose: pose || 'stand', look: n === 29 ? 'up' : 'ahead' };
    const walk = { walk: () => ({ pace: 80, max: 3 }), wind: 0.4 };

    D.drawCast(f, s, A.mem, { abihu: sons.abihu, eleazar: sons.eleazar }, { abihu: 444, eleazar: 482 }, walk);
    const beast = (key, B, x, ref, name) => {
      const show = s.track(key, n === ref ? 1 : 0, 1.4), at = x + Math.round(70 * (1 - s.p(`8:${ref}`, 2)));
      if (show > 0.01) D.drawBeast(f, B, n === ref ? at : x, 234, { dir: -1, pose: n > ref ? 'down' : D.gait(t, n === ref && v < 1.8), name, show });
    };
    beast('bullShown', C.bull, 486, 14, 'bullock');
    beast('ramShown', C.ram, 470, 18, 'ram');
    beast('otherShown', C.ram, 470, 22, 'ram');
    if (n >= 22 && n <= 30) {
      P.rect(570, 238, 30, 11, (x, y) => [0xe0b070, 0xb8844c, 0x885834][D.mod(x + (y >> 1) * 2, 4) < 2 ? 0 : D.mod(y, 3) ? 1 : 2]);
      P.rect(568, 236, 34, 2, 0xf0c888);
      loaf(P, 578, 235);
      if (n < 26 || v < 1.6) loaf(P, 591, 235);
    }
    if (supper) {
      const flare = s.track('flare', n === 32 && v > 1.5 ? 1 : 0, 1.5), [hx, hy] = HEARTH;
      D.fire(P.as('fire'), t, hx, hy - 1, Math.round(12 + flare * 3), Math.round(20 + flare * 24), 1);
      f.light(hx, hy - 12, 130 + flare * 40, 0.95 + Math.sin(t * 6) * 0.05, 1);
      P.ellipse(hx, hy - 13, 13, 8, (x, y) => pick(BRONZE, 1 + (x - hx + 13) / 11 + (y - hy + 20) / 9, x, y));
      P.rect(hx - 11, hy - 22, 23, 2, BRONZE[0]);
      for (const x of [-14, 12]) P.rect(hx + x, hy - 6, 6, 7, (px, py) => pick([0xc8b8b0, 0x988890, 0x685c70], (px - hx - x) / 2, px, py));
      A.hearth = [hx, hy - 26];
      f.light(168, 180, 80, 0.5, 1);
    }
    D.drawCast(f, s, A.mem, { nadab: sons.nadab, ithamar: sons.ithamar, aaron, moses }, { nadab: 424, ithamar: 504, aaron: 338, moses: 240 }, walk);

    if (n === 6 && v > 1) for (let j = 0; j < 14; j++) P.rect(270 + Math.round(j * 0.7), 206 + Math.round(D.mod(j * 5 + t * 24, 26)), 2, 2, j % 2 ? 0xe8fcff : 0x7cc0e8);
    if (n === 8 || n === 9) f.light(346, n === 8 ? 208 : 184, 46, 0.6 * smooth(v / 2), 1);
    if (n === 10 && v > 2) sprinkle(P, t, 186, 190, 144, 176, [0xffe890, 0xf0b840]);
    if (n === 11 && v > 3) sprinkle(P, t, 566, 196, 616, 174, [0xffe890, 0xf0b840]);
    if (n === 12 && v > 3.2) {
      const fall = Math.min(1, (v - 3.2) / 0.8);
      for (let j = 0; j < 16 * fall; j++) P.rect(346 + Math.round(Math.sin(j / 3 + t * 4) * 0.8), 176 + j, 2, 1, D.mod(j - Math.floor(t * 14), 5) ? 0xffd860 : 0xfff8c8);
      f.light(342, 186, 70, fall, 1);
    }
    if (n === 19) sprinkle(P, t, v > 3 ? 676 : 640, 200, 624, 196, [BLOOD, 0xc04840]);
    if (n === 24 && v > 4) sprinkle(P, t, 568, 200, 610, 190, [BLOOD, 0xc04840]);
    if (n === 30 && v > 0.8) sprinkle(P, t, 518, 192, 462, 190, [0xffe080, 0xc04840, 0xf0b840]);
    D.windGrass(P, t, [cam - 10, cam + 490, 254, 268], [0xe4f0a0, 0x8cc058], { count: 70, seed: 311 });
  }

  // ==== the hillside above the camp, with the tent in the valley
  const slope = (x) => 238 - 158 * smooth((x - 200) / 300) + Math.sin(x / 26) * 1.5;
  const YARD = [226, 226];

  function paintHill(k) {
    const range = k.layer(560, 180), vale = k.layer(560, 270), wall = k.layer(560, 270), front = k.layer(560, 270), hill = k.layer(560, 270), clouds = k.layer(900, 70);
    D.paintRange(range, { ridge: D.ridge(321, 56, 40, 100, 0.5), cols: [0xf0b8a0, 0xcc8c88, 0x986880, 0x6c5070], foot: 0xf0dcc0, grain: 22, light: 1, seed: 322 });
    D.paintLand(vale, { top: 0, line: (x) => 156 + Math.sin(x / 50) * 5, cols: [0xd0dc98, 0xa8c870, 0x7cac54, 0x589044], marks: [['grass', 8, [0xe0eca0, 0x98c060, 0x4c7c40]]], seed: 323 });
    D.paintHangings(wall, 0, 296, 190, 22, 27);
    D.paintHangings(front, 0, 216, 264, 27, 36);
    const path = (x, wy) => (x > 270 ? D.trail(x, wy, slope(x - 40) + 34 + Math.sin(x / 24) * 5, 6, DUST, 324) : null);
    D.paintLand(hill, { top: 0, line: (x) => slope(x - 40), cols: [0xb8d870, 0x84bc54, 0x5c9c48, 0x40803c, 0x2c5c34], marks: TURF, over: path, seed: 325 });
    D.paintCloud(clouds, 'cumulus', 326, [0xfff8f0, 0xf4e4e4, 0xd8cce0, 0xb4b0d0], 0.45);
    const tent = (w, h, cols) => D.paintTent(k, { w, h, poles: 2, cols, open: [0.2, 0.8] });
    return {
      range, vale, wall, front, hill, clouds, tent: D.paintTabernacle(k, 0.55), altar: D.paintAltar(k, 28), cypress: D.paintPlant(k, 'cypress', 327, 0.9),
      acacia: D.paintPlant(k, 'acacia', 328, 1.1), broom: D.paintPlant(k, 'broom', 329, 1),
      homes: [tent(52, 24, [0xc89878, 0x986850, 0x644038]), tent(44, 21, [0xe0c8a0, 0xb09070, 0x786050])],
      bull: D.beasts(k, 'cow', [0xd09060, 0xa86844, 0x804c34, 0x5c3428, 0x3c2420], 1),
      ram: D.beasts(k, 'sheep', [0xfff4dc, 0xe4d0b0, 0xc0a488, 0x947868, 0x64504c], 1),
    };
  }

  function hill(f, s, A, t, v, n, night) {
    const C = A.hill, P = f.at(1), late = n >= 33;
    f.camera(0);
    if (night > 0.1) D.drawStars(f, t, A.stars, night);
    const down = n === 33 || (n === 35 && v >= 2.5);
    const sunY = s.track('sunY', down ? 210 : n <= 2 ? 104 : n <= 5 ? 70 : n === 34 ? 40 : n === 35 ? 120 : 96, 2.5);
    if (sunY < 170) D.shine(f, n === 35 ? 60 : 250, sunY, { r: 11, halo: 140 });
    else D.overcast(f);
    const moonY = s.track('moonY', down ? (n === 33 ? 60 : 48) : 200, 2.5);
    if (moonY < 170) D.moon(f, n === 33 ? 120 : 330, moonY, n === 33 ? 0.35 : 0.9, 9);
    D.drift(f, t, C.clouds, 0.1, 3, { y: 54, reveal: 0.95 - night * 0.6 });
    f.layer(C.range, 0.3, { x: -40, y: 14 });
    f.layer(C.vale, 1, { x: -40 });
    for (const [x, y] of [[262, 184], [276, 188], [18, 178]]) D.place(f, C.cypress, x, y);
    f.layer(C.wall, 1, { x: -40 });
    D.place(f, C.tent, 88, 210);
    D.drawCloud(P, t, 84, 146, 60, 17, s.track('fire', down ? 1 : 0, 2.5));
    f.layer(C.hill, 1, { x: -40 });
    D.place(f, C.homes[0], 386, 164);
    D.place(f, C.homes[1], 440, 194);
    D.place(f, C.acacia, 446, 128);
    const voice = s.track('voice', n === 1 ? 1 : 0, 2.5);
    if (voice > 0.02) f.light(196, 190, 90, voice, 1);
    A.hearth = null;
    A.cam = 0;
    A.blaze = s.track('hillBlaze', n < 33 ? 0 : n === 34 ? 0.9 : 0.35, 2);
    A.smoke = D.drawAltar(f, t, C.altar, YARD[0], YARD[1], A.blaze);
    if (down) f.light(180, 204, 70, 0.8, 1);

    if (n >= 2 && n <= 5) {
      const show = s.p('8:2', 1.6);
      D.drawBeast(f, C.bull, 300, 262, { dir: -1, pose: n % 2 ? 'graze' : 'stand', name: 'bullock', show });
      D.drawBeast(f, C.ram, 338, 258, { dir: -1, pose: n % 2 ? 'stand' : 'graze', name: 'ram', show });
      D.drawBeast(f, C.ram, 362, 264, { dir: 1, pose: 'graze', name: 'ram', show });
    }
    D.drawCrowd(f, s, A.mem, 'folk', 44, (i) => {
      if (late) return null;
      const gathered = n >= 4 || (n === 3 && v > 1.5 && i % 3 === 0);
      const hx = 322 + h2(i, 51) * 138, gx = 262 + Math.sqrt(h2(i, 53)) * 84;
      const x = Math.round(gathered ? gx : hx), top = slope(x) + 12;
      const y = Math.round(gathered ? Math.max(212, top) + h2(i, 54) * 28 : top + h2(i, 52) * 62);
      return { x, y: Math.min(y, 250), scale: 1, ...D.idle(t, i, gathered ? -1 : i % 2 ? 1 : -1), ...(n === 5 && i % 4 === 0 ? { hand: [4, -15] } : {}) };
    }, { dur: 4 });
    D.drawCrowd(f, s, A.mem, 'house', 5, (i) => {
      const guard = [[182, 219], [160, 226], [198, 229], [146, 218], [172, 233]][i], son = SONS[i - 1];
      const wait = [[284, 240], [300, 236], [316, 242], [330, 234], [270, 235]][i];
      const near = [[200, 232], [188, 224], [176, 231], [164, 222], [152, 230]][i];
      const [x, y] = late ? guard : n >= 3 ? near : wait;
      const base = { who: i ? son.person : 'aaron', figure: i ? son.key : 'aaron', x, y, scale: 1, ...D.idle(t, i + 60, late || n >= 3 ? 1 : -1) };
      if (!late) return i ? { ...base, cloth: son.cloth } : base;
      const robes = i ? { cloth: LINEN, turban: WRAP } : { cloth: BLUE, turban: WRAP };
      const rest = n === 33 ? i > 1 : n === 35 && v > 3 ? i < 3 : false;
      const all = n === 36 ? { look: 'up', dir: 1, hand: v > 1 + i * 0.4 ? [7, -14] : null } : {};
      return { ...base, ...robes, ...(rest ? { pose: 'sit', hand: null, dir: 1 } : {}), ...all };
    }, { dur: 2.5 });
    const post = n === 1 ? [204, 1] : n === 2 ? [v < 0.6 ? 204 : 246, 1] : n === 3 ? [246, 1] : n <= 5 ? [212, 1] : null;
    const moses = post && {
      x: post[0], y: 238, dir: n === 1 ? -1 : post[1], look: n === 1 ? 'up' : 'ahead', hold: 'staff',
      hand: n === 3 && v > 0.6 ? [6, -21] : n === 5 ? [6, Math.round(-16 - 3 * Math.sin(v * 1.5))] : n === 2 && v > 2 ? [7, -15] : null,
    };
    const teach = n === 34 && { person: 'moses', x: v < 0.4 ? 262 : 244, y: 236, dir: -1, hold: 'staff', hand: v > 2 ? [6, -17] : null };
    D.drawCast(f, s, A.mem, { hmoses: moses ? { person: 'moses', ...moses } : null, teacher: teach || null }, { hmoses: 204, teacher: 262 }, { wind: 0.5 });
    f.layer(C.front, 1, { x: -40 });
    D.place(f, C.broom, 182, 268);
    D.windGrass(P, t, [200, 490, 170, 266], [0xe8f4a4, 0x90c45c], { count: 110, seed: 331, on: (x, y) => y > slope(x) + 6 });
  }

  D.scene({
    id: 'priests-ordained',
    textArea: 'top',
    verses: {
      '8:1': 'Dawn over the valley of the tent. Light falls on Moses as the LORD speaks to him.',
      '8:2': 'He goes to Aaron and his sons at the foot of the hill, where a bullock and two rams are waiting.',
      '8:3': 'He lifts his hand and calls the people, and the first of them start down the hillside.',
      '8:4': 'The whole congregation comes down from its tents and gathers before the door.',
      '8:5': 'Moses speaks to them: this is what the LORD commanded to be done.',
      '8:6': 'At the bronze laver Moses pours water over Aaron’s hands, while his sons wait their turn.',
      '8:7': 'He clothes Aaron in the blue robe with its golden hem, then the ephod and its woven girdle.',
      '8:8': 'He sets the breastplate over Aaron’s heart, and its stones catch the light.',
      '8:9': 'He winds the mitre on Aaron’s head, with the golden plate shining on its front.',
      '8:10': 'Moses takes the horn of oil to the tent and anoints it, and its curtains glow.',
      '8:11': 'He crosses to the altar and sprinkles the oil upon it seven times.',
      '8:12': 'He comes back and pours the oil on Aaron’s bowed head, a thread of gold.',
      '8:13': 'One after another the four sons are clothed in white coats and bonnets.',
      '8:14': 'The bullock is led up, and Aaron and his sons lay their hands on its head.',
      '8:15': 'The bullock is gone. Moses touches the horns of the altar with its blood.',
      '8:16': 'He lays the fat on the altar, and the fire leaps up.',
      '8:17': 'The rest is carried out, and smoke climbs from a second fire beyond the camp.',
      '8:18': 'A ram is brought in the golden light, and the five lay their hands on its head.',
      '8:19': 'Moses goes round the altar, sprinkling it on every side.',
      '8:20': 'He lays the pieces of the ram on the fire.',
      '8:21': 'A son washes what is left at the laver, and the whole ram goes up in one tall flame.',
      '8:22': 'The second ram comes, the ram of consecration, and they lay their hands on it.',
      '8:23': 'Moses touches Aaron’s right ear, then his thumb, then kneels to touch his foot.',
      '8:24': 'He does the same for the sons, then turns and sprinkles the altar.',
      '8:25': 'He takes up the fat, and then the right shoulder of the ram.',
      '8:26': 'From the basket he takes bread, and sets it on the shoulder.',
      '8:27': 'He fills their hands, and Aaron and his sons wave the offering before the LORD.',
      '8:28': 'Moses takes it back from them and burns it, and the fire stands high against the evening.',
      '8:29': 'He lifts the breast, his own portion, and waves it before the LORD.',
      '8:30': 'He sprinkles oil and blood over Aaron and his sons and all their garments.',
      '8:31': 'At dusk the five sit at the door of the tent round a steaming pot, and eat the bread.',
      '8:32': 'What is left goes into the fire, and it flares up.',
      '8:33': 'The first of seven nights. They stay at the door, under the moon and the fiery cloud.',
      '8:34': 'By day the altar burns again, and Moses tells them why: to make atonement for them.',
      '8:35': 'The sun goes down and another moon comes up, and still they keep their watch.',
      '8:36': 'Dawn. Aaron and his sons lift their hands at the door; they have done all that was commanded.',
    },
    setup(k) {
      return { mem: {}, stars: D.makeStars(130, 520, 150), court: paintCourt(k), hill: paintHill(k) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      const light = D.daylight(f, s, SKIES, skyOf(n, v), 160, 2.5);
      f.haze = 0.08;
      f.wash = 0.5;
      if (where === 'hill') hill(f, s, A, t, v, n, light.night);
      else court(f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = num(s.cur), court = placeOf(n) === 'court';
      const [x, y] = A.smoke, dark = n >= 27 && n !== 34;
      if (A.blaze > 0.02) D.rise(f, t, Math.round(x - A.cam), y, court ? 7 : 3, 0.3 + A.blaze * 0.6, court ? 46 : 30, dark ? 0xe0a0a0 : 0xe8dcd8);
      const beyond = s.track('beyond', n === 17 ? 1 : 0, 2.5);
      if (beyond > 0.02 && court) D.rise(f, t, 326 - A.cam, 128, 4, beyond, 40, 0xc8b8bc);
      if (court && A.hearth && n >= 31) D.rise(f, t, A.hearth[0], A.hearth[1], 3, 0.5, 24, 0xf0c0a0);
      if (n === 1) D.shaft(f, t, 200, 40, 0.5 * s.p('8:1', 2), { spread: 26, lean: 10, color: 0xfff0c0 });
    },
  });
})(globalThis.Diorama);
