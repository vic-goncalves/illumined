// Matthew 3: John in the wilderness, and the baptism of Jesus. Two places: a chalk ravine above the Jordan at daybreak, whose
// crooked path is made straight, and the river itself, seen over the water, where what John speaks of happens on the banks.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

  const SKIES = {
    dawn: { cols: [0x2c2c5c, 0x6c4c80, 0xb86c84, 0xf0a07c, 0xfcd49c], amb: [0.74, 0.64, 0.72] },
    sunrise: { cols: [0x4c70ac, 0x88a0c4, 0xd8bcc0, 0xf8d0a4, 0xfff0c8], amb: [1, 0.93, 0.84] },
    morning: { cols: [0x2c78b8, 0x5ca4cc, 0x9cccd8, 0xd4e8d8, 0xf8f0d0], amb: [1, 1, 0.96] },
    stern: { cols: [0x4c5878, 0x74809c, 0xa8a4a8, 0xd8bc9c, 0xf0d09c], amb: [0.86, 0.8, 0.78] },
    amber: { cols: [0x44386c, 0x8c5478, 0xd07c68, 0xf4b068, 0xfce09c], amb: [0.95, 0.78, 0.66] },
    clear: { cols: [0x3c68a8, 0x7498c0, 0xb8c4c8, 0xf0dcb4, 0xfcecc0], amb: [1, 0.95, 0.86] },
    glory: { cols: [0x5878b0, 0x98a8c8, 0xe8d0b4, 0xfce4a8, 0xfff4cc], amb: [1, 0.96, 0.84] },
  };
  const skyOf = (n) => (n <= 2 ? 'dawn' : n <= 4 ? 'sunrise' : n <= 6 ? 'morning' : n <= 10 ? 'stern' : n <= 12 ? 'amber' : n <= 15 ? 'clear' : 'glory');
  const placeOf = (n) => (n <= 4 ? 'wild' : 'river');

  const robe = (cloth) => ({ ...D.PEOPLE.cainan, cloth });
  D.PEOPLE.pharisee1 = robe([0x5c6498, 0x40487c, 0x282c54]);
  D.PEOPLE.pharisee2 = robe([0x7c4c74, 0x5c3458, 0x3c2040]);
  D.PEOPLE.sadducee1 = robe([0xb84c4c, 0x8c3440, 0x5c2430]);
  D.PEOPLE.sadducee2 = robe([0x3c7470, 0x285854, 0x183c3c]);
  D.PEOPLE.stonechild = { skin: [0xfcf0d4, 0xe4d0ac, 0xb8a084], hair: [0xd0b890, 0xa88c6c], wear: 'tunic', cloth: [0xfcf4e0, 0xe8d8b8, 0xb8a488] };

  // ---------------------------------------------------------------- the ravine; layers are drawn 40 to the left
  const CLEFT = [108, 182];                                        // where the wild bees live, in the left wall
  function paintWild(k) {
    const far = k.layer(560, 110), valley = k.layer(560, 270), spurs = k.layer(560, 230);
    const left = k.layer(330, 330), right = k.layer(330, 330), floor = k.layer(560, 270);
    D.paintRange(far, { ridge: D.ridge(9, 32, 18, 90, 0.4), cols: [0xc8b0cc, 0xa490bc, 0x8478a8, 0x685c90], foot: 0xe8c8bc, grain: 22, light: -1, seed: 9 });
    D.paintLand(valley, {
      line: (x) => 158 + Math.sin(x / 60) * 2, bottom: 220, seed: 14, cols: [0xccd0a0, 0xa0b878, 0x74985c, 0x547848],
      over: (x, y) => (Math.abs(y - 170 - Math.sin(x / 17) * 3) < 2 ? 0xa8dce0 : null),
      marks: [['grass', 8, [0xb8c880, 0x648850, 0x3c6040]]],
    });
    const spurL = (x) => 66 + 180 * ease((x - 130) / 120), spurR = (x) => 80 + 170 * ease((452 - x) / 118);
    D.paintRange(spurs, {
      ridge: (x) => Math.min(spurL(x), spurR(x)) + (vnoise(x / 11, 2, 31) - 0.5) * 16,
      cols: [0xf4d8c8, 0xdcb0ac, 0xb88c98, 0x8c6c88], strata: 8, grain: 18, light: -1, seed: 15,
    });
    const wall = (x) => 16 + 290 * ease((x - 112) / 158) + (vnoise(x / 13, 3, 41) - 0.5) * 16;
    const chalk = [0xfce8cc, 0xe8bc98, 0xc08c78, 0x885c60];
    D.paintRange(left, { ridge: wall, cols: chalk, strata: 11, grain: 20, light: 1, seed: 16 });
    D.paintRange(right, { ridge: (x) => wall(329 - x) + 4 * Math.sin(x / 19), cols: chalk, strata: 12, grain: 22, light: -1, seed: 27 });
    const [cx, cy] = [CLEFT[0] + 40, CLEFT[1] + 60];
    for (let y = -17; y <= 13; y++) {
      const half = 7 * Math.sqrt(1 - ((y + 2) / 16) ** 2 || 0) + (vnoise(y / 3, 1, 5) - 0.5) * 3;
      for (let x = -half; x <= half; x++) left.put(cx + x, cy + y, x < -half + 2 ? 0x68443c : 0x38242c);
    }
    for (let i = 0; i < 4; i++) {
      const x0 = cx - 4 + i * 3, long = 9 + Math.round(h2(i, 3) * 7);
      for (let y = 0; y < long; y++) for (let x = 0; x < 2; x++) left.put(x0 + x, cy - 13 + y, (x + y) % 3 ? 0xf0b040 : 0xb87028);
    }
    D.paintLand(floor, {
      line: (x) => 202 - 28 * ease((Math.abs(x - 290) - 50) / 200) + Math.sin(x / 23) * 1.5, seed: 18,
      cols: [0xf8dcbc, 0xe8bc9c, 0xcc9c84, 0xa87c70, 0x80605f],
      marks: [['stone', 7, [0xfff0d8, 0xc8a090, 0x7c5c60]], ['crack', 2, [0xb88c78, 0x906860, 0x6c4c50]], ['grass', 3, [0xd8d088, 0x9c9c60, 0x60683c]]],
    });
    const path = (mid) => {
      const L = k.layer(560, 270);
      for (let y = 204; y < 270; y++) {
        const p = (y - 204) / 66, half = 3 + p * 24;
        for (let x = 0; x < 560; x++) {
          const d = Math.abs(x - mid(p)) / half + (vnoise(x / 9, y / 3, 52) - 0.5) * 0.35;
          if (d < 0.82 || (d < 1 && bayer(x, y) > (d - 0.82) * 5)) L.put(x, y, d > 0.75 ? 0xc89c80 : vnoise(x / 20, y / 3, 53) > 0.45 ? 0xfff0d0 : 0xf4d8b4);
        }
      }
      return L;
    };
    return {
      far, valley, spurs, left, right, floor,
      crooked: path((p) => 290 + Math.sin(p * 8.5) * (12 + 58 * p)), straight: path((p) => 290 + p * 14),
      broom: D.paintPlant(k, 'broom', 4, 1), bush: D.paintPlant(k, 'broom', 8, 1.5), thorn: D.paintPlant(k, 'thorn', 5, 0.8),
    };
  }

  function wild(f, s, A, t, v, n) {
    f.camera(s.track('wildCam', n >= 4 ? -14 : n === 3 ? 10 : 0, 4));
    D.shine(f, 258, s.track('sunUp', n >= 4 ? 88 : n === 3 ? 104 : 142, 4), { r: 9, halo: 120 });
    f.layer(A.far, 0.3, { x: -40, y: 98 });
    f.layer(A.valley, 0.5, { x: -40 });
    f.layer(A.spurs, 0.8, { x: -40, y: 40 });
    f.layer(A.left, 1, { x: -40, y: -60 });
    f.layer(A.right, 1, { x: 190, y: -60 });
    f.layer(A.floor, 1, { x: -40 });
    const made = s.track('madeStraight', n > 3 || (n === 3 && v > 0.8) ? 1 : 0, 3);
    f.layer(A.crooked, 1, { x: -40, reveal: 1 - made });
    f.layer(A.straight, 1, { x: -40, reveal: made });
    const P = f.at(1);
    D.flock(f.at(0.4), t, 5, 92, 0x6c5068);
    D.place(f, A.thorn, 352, 208);
    D.place(f, A.broom, 60, 214);
    D.place(f, A.bush, 420, 236);
    D.windGrass(P, t, [20, 460, 214, 266], [0xf0e4a0, 0xa89c60], { count: 70, seed: 64, on: (x) => Math.abs(x - 250) > 60 });

    D.drawCrowd(f, s, A.mem, 'hearers', 9, (i) => {
      if (n < 2) return null;
      const knot = [300, 330, 372][i % 3], come = n > 2 || v > 0.6;
      return {
        x: Math.round((come ? knot : 262) + (h2(i, 45) - 0.5) * 22), y: Math.round((come ? 214 : 206) + h2(i, 46) * (come ? 14 : 4)), scale: 1,
        ...D.idle(t, i, -1), pose: n === 4 && i % 3 === 1 ? 'sit' : 'stand',
      };
    }, { dur: 3 });

    const john = {
      1: { x: v > 0.6 ? 176 : 84, look: v > 3 ? 'up' : 'ahead' },
      2: { x: 190, hand: v > 1 ? [8, Math.round(-19 + Math.sin(t * 1.6) * 1.5)] : null },
      3: { x: 204, hand: v > 1 ? [9, -15] : null },
      4: { x: 128, dir: -1, hand: v > 4.6 ? [4, -18] : v > 2.2 ? [9, -21] : null },
    }[n];
    if (n === 4 && v > 3.4) {
      john.held = (Q, x, y, dir) => {
        for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) Q.put(x + dir * i, y - j, (i + j) % 2 ? 0xfcc850 : 0xc07c28);
      };
    }
    D.drawCast(f, s, A.mem, { baptist: { y: 230, scale: 2, dir: 1, ...john } }, { baptist: 84 }, { walk: () => ({ pace: 34, max: 5 }), wind: 0.8 });

    for (let i = 0; i < 7; i++) {
      const a = t * (1.6 + h2(i, 6)) + i * 2, r = 7 + h2(i, 7) * 12;
      P.put(CLEFT[0] + Math.cos(a) * r, CLEFT[1] - 4 + Math.sin(a * 1.4) * r * 0.7, i % 2 ? 0xffd858 : 0x4c3020);
    }
    for (let i = 0; i < 5; i++) {                                  // locusts, springing out of the dry grass
      const beat = (t * 0.5 + h2(i, 8)) % 1, hop = clamp(beat * 3, 0, 1), x = Math.round(150 + i * 21 + hop * 8), y = Math.round(246 + h2(i, 9) * 14 - Math.sin(hop * Math.PI) * 10);
      for (let j = 0; j < 4; j++) P.put(x + j, y, j === 3 ? 0x50582c : 0x88943c);
      P.put(x, y - 1, 0x88943c);
      P.put(x + 1, y + 1, 0x50582c);
    }
  }

  // ---------------------------------------------------------------- the river
  const TREE = [104, 171], BARREN = 190, BURN = [246, 165], FLOOR = [500, 143], CHAFF = [552, 146];
  const bankAt = (x) => 150 - 22 * ease((x - 400) / 80) + Math.sin(x / 41) * 2;
  const shoreAt = (x) => 172 + Math.sin(x / 37) * 3 + Math.sin(x / 13);
  const nearAt = (x) => Math.min(238 + 44 * ease((x - 176) / 64), 276 - 50 * ease((x - 340) / 60)) + Math.sin(x / 15) * 1.2;
  // Whoever wades: the row their feet are on, and the row of the water's face, where they are hidden below
  const bedAt = (x) => 236 - 18 * ease((388 - x) / 58);
  const faceAt = (x) => bedAt(x) - 24 * ease((388 - x) / 50);
  const inWater = (P) => {
    const S = {
      put(x, y, c) { if (y <= faceAt(x)) P.put(x, y, c); },
      glow(x, y, c, a) { if (y <= faceAt(x)) P.glow(x, y, c, a); },
      shadow(x, y, half, tall) { if (x > 384 || y < 172) P.shadow(x, y, half, tall); },
    };
    S.as = (name) => inWater(P.as(name));
    return D.shapes(S);
  };

  function paintBarren(k) {
    const L = k.layer(150, 96), W = [0xd8c4ac, 0xa89080, 0x74605c, 0x483c44];
    const limb = (x, y, angle, long, thick, depth) => {
      for (let i = 0; i < long; i++) {
        const a = angle + Math.sin(i / 6 + depth * 2) * 0.16, half = thick * (1 - (i / long) * 0.45) / 2;
        x += Math.sin(a);
        y -= Math.cos(a);
        for (let d = -half; d <= half; d++) L.put(x + d, y, W[clamp(Math.floor((d / Math.max(half, 0.5) + 1) * 1.6 + h2(i, depth) * 0.7), 0, 3)]);
      }
      if (depth < 4) for (const [i, turn] of [[0, -0.55], [1, 0.42]]) limb(x, y, angle + turn + (h2(depth * 5 + i, Math.round(x)) - 0.5) * 0.3, long * 0.66, thick * 0.58, depth + 1);
    };
    limb(60, 83, 0.05, 27, 8, 0);
    return [0, 0.15, 0.35, 0.6, 0.85, 1.1, 1.32].map((a) => (a ? D.heel(k, L, a, 60, 83) : L));
  }

  function paintRiver(k) {
    const moab = k.layer(640, 100), marl = k.layer(660, 58), bank = k.layer(680, 182), near = k.layer(680, 50);
    D.paintRange(moab, { ridge: D.ridge(21, 32, 20, 84, 0.45), cols: [0xccc0dc, 0xa8a4cc, 0x8888b8, 0x6c6c9c], foot: 0xe0d4d4, grain: 24, light: -1, seed: 21 });
    D.paintRange(marl, { ridge: D.ridge(33, 24, 13, 40, 0.5), cols: [0xfff4dc, 0xf0d8b8, 0xd0ac9c, 0xa08490], strata: 7, grain: 15, light: -1, seed: 33 });
    D.paintLand(bank, {
      line: (x) => bankAt(x - 40), bottom: 180, seed: 34, cols: [0xd0d890, 0xa8c070, 0x80a458, 0x5c8448],
      over: (lx, y) => {
        const x = lx - 40, shore = shoreAt(x), e = ((x - FLOOR[0]) / 46) ** 2 + ((y - FLOOR[1]) / 8) ** 2;
        if (y > shore) return false;
        if (y > shore - 3) return y > shore - 1 ? 0x8c6c54 : 0xecd4a4;
        if (e < 1) return e > 0.84 ? ((x >> 2) % 2 ? 0xf0e4d0 : 0xa89484) : vnoise(x / 12, y / 2, 35) > 0.5 ? 0xf8e0ac : 0xe8c890;
        return Math.abs(x - 330 - (y - 150) * 1.4) < 4 + (y - 148) * 0.35 ? 0xf0d8ac : null;
      },
      marks: [['grass', 16, [0xe4e8a0, 0x88ac58, 0x446c3c]], ['grass', 3, [0xfcf0d0, 0xe888a0, 0x884860]]],
    });
    D.paintHouse(bank, 40 + 446, 133, { w: 34, h: 23, cols: [0xf8e8c8, 0xe0c49c, 0xb89474, 0x886854], windows: [], door: 14 });
    for (let x = -17; x <= 17; x++) {                              // the wheat on the floor
      const tall = 9 * (1 - (x / 18) ** 2) + h2(x + 30, 4) * 1.5;
      for (let y = 0; y < tall; y++) bank.put(40 + FLOOR[0] + x, FLOOR[1] + 2 - y, y > tall - 2 ? 0xfff0a8 : (x + y * 2) % 5 < 2 ? 0xd89c3c : 0xf0c058);
    }
    for (let i = 0; i < 230; i++) {                                // reeds along the far water
      const x = Math.round(h2(i, 71) * 640) - 40;
      if (vnoise(x / 34, 2, 72) < 0.5 || Math.abs(x - 350) < 34) continue;
      const tall = 5 + h2(i, 73) * 9;
      for (let j = 0; j < tall; j++) bank.put(x + 40 + (j / tall) ** 2 * 2, shoreAt(x) + 1 - j, j > tall - 3 && i % 3 === 0 ? 0xb07848 : i % 2 ? 0x5c8c4c : 0x3c6840);
    }
    D.paintLand(near, {
      top: 220, line: (x) => nearAt(x - 40), seed: 36, cols: [0xe0cc98, 0xa8b868, 0x7c9c50, 0x587c44, 0x3c5c38],
      marks: [['grass', 16, [0xe0e898, 0x8cac58, 0x3c5c38]], ['stone', 3, [0xfcf0dc, 0xb8a898, 0x706468]], ['grass', 3, [0xffe490, 0xe07870, 0x844448]]],
    });
    const silver = [0xd4dcb0, 0xa4b88c, 0x789470, 0x54745c, 0x3c5848], deep = [0xc4d478, 0x90b454, 0x648c44, 0x44683c, 0x2c4c34];
    const grove = [[-14, 'oak', 0.6, silver], [36, 'tamarisk', 0.9], [150, 'tamarisk', 0.7], [222, 'oak', 0.42, silver], [274, 'oak', 0.55, deep],
      [306, 'tamarisk', 0.7], [380, 'oak', 0.5, silver], [414, 'cypress', 0.7], [590, 'oak', 0.6, deep]]
      .map(([x, kind, size, cols], i) => ({ x, y: Math.round(bankAt(x)) + 4 + (i % 3) * 2, L: D.paintPlant(k, kind, 60 + i, size, cols) }));
    const great = D.paintPlant(k, 'oak', 12, 1.35, deep);
    const fruit = [];
    for (let i = 0; fruit.length < 34 && i < 300; i++) {
      const a = h2(i, 81) * 6.28, r = Math.sqrt(h2(i, 82)), x = Math.round(great.w / 2 + Math.cos(a) * r * 66), y = Math.round(great.h - 91 + Math.sin(a) * r * 32);
      if (great.mask[y * great.w + x] && great.mask[(y + 3) * great.w + x]) fruit.push([x - Math.round(great.w / 2) + TREE[0], y - great.h + 1 + TREE[1]]);
    }
    const trees = [...grove, { x: TREE[0], y: TREE[1], L: great }];    // they never move, so they are part of the bank
    for (const { L, x, y } of trees) D.stamp(bank, L, Math.round(x - L.w / 2) + 40, y - L.h + 1);
    const clouds = k.layer(900, 64);
    D.paintCloud(clouds, 'cumulus', 44, [0xfffaec, 0xf4e4d8, 0xd4c4cc, 0xa8a4bc], 0.5);
    const stones = [0, 1, 2, 3, 4].map((i) => {
      const L = k.layer(30, 16), half = 9 + h2(i, 91) * 4, tall = 8 + h2(i, 92) * 4;
      for (let x = -half; x <= half; x++) {
        const up = tall * (1 - Math.abs(x / half) ** 2.6) * (0.86 + vnoise(x / 4, i, 93) * 0.25);
        for (let y = 0; y < up; y++) {
          const tone = 0.7 + (x / half + 1) * 0.7 + (1 - y / tall) * 1.2 + (vnoise(x / 5, y / 3, 94 + i) - 0.5) * 1.4;
          L.put(15 + x, 15 - y, [0xf8ecd4, 0xd8c4ac, 0xac988c, 0x7c6c70][clamp(Math.floor(tone + bayer(x + 20, y) * 0.7), 0, 3)]);
        }
      }
      return L;
    });
    return { moab, marl, bank, near, trees, fruit, clouds, stones, barren: paintBarren(k), reeds: D.paintPlant(k, 'papyrus', 7, 1.15) };
  }
  const STONES = [[86, 254], [116, 248], [142, 260], [170, 252], [196, 264]];

  const DOVE = {
    up: ['..ww....ww..', '..www..www..', '...wwwwww...', '....wwwwwwb.', '..swwwwww...', '.ss..ss.....'],
    down: ['............', '.....www....', '....wwwwwwb.', '.swwwwwww...', 'sswwwwwwww..', '..ww....ww..'],
    rest: ['............', '......www...', '....wwwwwwb.', '..wwwwwww...', 'sswwwwww....', '.s...ss.....'],
  };
  function drawDove(P, x, y, shape) {
    DOVE[shape].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== '.') for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) P.put(x + i - 6 + dx, y + j - 5 + dy, 0x4c6494);
      }
    });
    DOVE[shape].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === 'w') P.glow(x + i - 6, y + j - 5, [1, 0.99, 0.94], 1);
        else if (row[i] !== '.') P.put(x + i - 6, y + j - 5, row[i] === 'b' ? 0xd88050 : 0x7088b8);
      }
    });
  }

  // What the great multitude, the teachers, John and Jesus do in each verse
  function peopleOf(n, v, t, dip) {
    const swing = Math.sin(t * 4), toss = Math.max(0, Math.sin(t * 2.2));
    const cast = {
      winnower1: { person: 'jabal', figure: 'crowd', x: 478, y: 146, dir: 1, hold: 'staff', hand: [6, Math.round(-11 - toss * (n === 12 ? 6 : 2))] },
      winnower2: { person: 'son', figure: 'crowd', x: 525, y: 149, dir: -1, hold: 'staff', hand: [6, Math.round(-11 - (1 - toss) * (n === 12 ? 6 : 2))] },
      rbaptist: { person: 'baptist', x: 268, dir: 1, scale: 2 },
    };
    const john = cast.rbaptist;
    if (n <= 6) {
      cast.penitent1 = { person: 'nahor', scale: 2, dir: -1, x: n === 6 && v > 0.3 ? 306 : 414, look: 'down' };
      cast.penitent2 = { person: 'joanna', scale: 2, dir: -1, x: n === 6 && v > 1.4 ? 356 : 440, look: n === 6 ? 'down' : 'ahead', hand: n === 6 ? [4, -14] : null };
      if (dip.penitent > 0.01) cast.penitent1.y = bedAt(306) + dip.penitent * 25;
      john.hand = n === 6 ? (v > 2.6 ? [9, Math.round(-19 + dip.penitent * 7)] : [6, -14]) : v > 1.5 ? [8, -18] : null;
    }
    if (n >= 7 && n <= 13) {
      const back = n === 13 ? 230 : 0, heed = n === 8 || n === 10 ? 'up' : n === 9 ? 'down' : 'ahead';
      [['pharisee1', 392, 0], ['sadducee1', 414, 1], ['pharisee2', 438, 0], ['sadducee2', 458, 1]].forEach(([key, x, kind], i) => {
        cast[key] = {
          x: x + back + (n === 11 || n === 12 ? 14 : 0), scale: 2, dir: n === 13 ? 1 : -1, look: v > 1 + i * 0.4 ? heed : 'ahead',
          turban: kind ? [0xf8dc98, 0xc09048] : [0xfcf8ec, 0xc8bcac], hand: n === 9 && i === 1 && v > 1.5 ? [4, -15] : i === 2 ? [5, -12] : null,
        };
      });
    }
    if (n === 7) Object.assign(john, { x: 284, hand: v > 1.8 ? [9, Math.round(-17 + Math.sin(t * 3))] : null });
    if (n === 8) Object.assign(john, { dir: -1, look: 'up', hand: v > 0.8 ? [9, -20] : null });
    if (n === 9) Object.assign(john, { x: 256, dir: -1, look: 'down', hand: v > 0.8 ? [9, -13] : null });
    if (n === 10) {
      Object.assign(john, { dir: -1, hand: v > 0.6 ? [9, -17] : null });
      cast.woodcutter = {
        person: 'jubal', x: 178, y: 170, dir: 1, hand: v < 3.4 ? [5, Math.round(-15 + swing * 5)] : [4, -9],
        held: (Q, x, y, dir) => {
          for (let i = 0; i < 6; i++) Q.put(x + dir * i, y - Math.round(i * 0.7), 0x7c5438);
          for (let j = -1; j < 3; j++) for (let i = 0; i < 2; i++) Q.put(x + dir * (5 + i), y - 3 + j, i ? 0xf0f4f8 : 0x8890a0);
        },
      };
    }
    if (n === 11) Object.assign(john, { look: v > 1 ? 'up' : 'down', hand: v > 1 ? [8, -20] : [7, -11] });
    if (n === 12) Object.assign(john, { hand: v > 0.8 ? [9, -19] : null });
    if (n >= 13) cast.jesus = { x: n === 13 ? (v > 0.6 ? 404 : 540) : n === 14 ? 392 : n === 15 ? (v > 0.8 ? 330 : 392) : n === 16 && v < 4.4 ? 330 : 354, dir: -1, scale: 2 };
    if (n === 13) Object.assign(john, { look: 'ahead', hand: v > 3 ? [4, -15] : null });
    if (n === 14) Object.assign(john, { x: v > 0.6 ? 338 : 268, look: v > 3 ? 'down' : 'ahead', hand: v > 1.8 ? [7, Math.round(-16 + Math.sin(t * 2.4))] : null });
    if (n === 15) {
      Object.assign(john, { x: 286, backward: true, look: v > 2.5 ? 'down' : 'ahead', hand: v > 2.5 ? [4, -15] : null });
      cast.jesus.hand = v > 0.6 ? [7, -13] : null;
    }
    if (n >= 16) {
      Object.assign(john, { x: 296, look: n === 17 || v > 4 ? 'up' : 'down', hand: n === 16 && v < 3.6 ? [9, Math.round(-19 + dip.jesus * 8)] : n === 17 ? [4, -15] : null });
      cast.jesus.look = n === 17 || v > 3.6 ? 'up' : 'down';
      if (dip.jesus > 0.01) cast.jesus.y = bedAt(330) + dip.jesus * 28;
      if (n === 17) cast.jesus.hand = v > 1.4 ? [7, -14] : null;
    }
    return cast;
  }
  const CAMERA = { 5: 10, 6: 14, 7: 26, 8: 0, 9: 0, 10: 4, 11: 26, 12: 90, 13: 56, 14: 50, 15: 44, 16: 44, 17: 36 };

  function river(f, s, A, t, v, n) {
    const cam = s.track('riverCam', CAMERA[n], 3.6), open = s.track('opened', n > 16 || (n === 16 && v > 2.6) ? 1 : 0, 3);
    f.camera(cam);
    A.open = open;
    A.cam = cam;
    if (n >= 7 && n <= 10) D.shine(f, 330, 44, { r: 8, halo: 60, veil: 0.6 });
    else D.shine(f, n <= 6 ? 400 : n <= 12 ? 330 : 420, s.track('riverSun', n <= 6 ? 50 : n <= 12 ? 96 : 66, 4), { r: 10, halo: 110 });
    if (open > 0.01) {                                             // the heavens opened, over the place where he stands
      const cx = Math.round(354 - cam);
      for (let y = 0; y < 116; y++) for (let x = Math.max(0, cx - 170); x < Math.min(480, cx + 170); x++) {
        const d = Math.hypot((x - cx) / 170, y / 116), k = (1 - d) * open * 1.5;
        if (k > bayer(x, y) * 0.3) f.blendSky(x, y, 0xfffae0, Math.min(1, k));
      }
    }
    D.drift(f, t, A.clouds, 0.15, 2.5, { y: 32 });
    f.layer(A.moab, 0.3, { x: -40, y: 76 });
    f.layer(A.marl, 0.6, { x: -40, y: 100 });
    const sea = Object.create(f);
    sea.water = () => {};                                          // marked once, below, when the bank is in
    D.drawSea(sea, t, 164, [0xf0fce8, 0x88d0c0, 0x4ca4a4, 0x2c7888], 0.2);
    f.layer(A.bank, 1, { x: -40 });
    const P = f.at(1);
    for (const { L, x, y } of A.trees) P.shadow(x, y, L.w * 0.3, L.h * 0.8);

    const felled = s.track('felled', n > 10 || (n === 10 && v > 3.4) ? 1 : 0, 1.5);
    f.layer(A.barren[Math.round(felled * felled * 6)], 1, { x: BARREN - 60, y: 168 - 83 });
    const ripe = s.track('ripe', n === 8 ? 1 : 0, 2);
    A.fruit.forEach(([x, y], i) => {
      const lit = clamp(ripe * 2 - h2(i, 83), 0, 1);
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        if (lit > 0.3) P.glow(x + dx, y + dy, dx + dy ? [1, 0.45, 0.2] : [1, 0.82, 0.5], 0.8 + lit * 0.4);
        else P.put(x + dx, y + dy, dx + dy ? 0xb83c34 : 0xf07850);
      }
    });
    if (ripe > 0.02) f.light(TREE[0], 84, 90, ripe * 0.6, 1);

    const burning = s.track('burning', n >= 10 && n <= 12 ? 1 : 0, 2), chaff = s.track('chaff', n === 12 ? 1 : n === 11 ? 0.35 : 0, 2);
    for (const [[x, y], k, w, h] of [[BURN, burning, 7, 17], [CHAFF, chaff, 9, 25]]) {
      if (k < 0.05) continue;
      D.fire(P.as('fire'), t, x, y, w, h, k);
      for (let d = -w; d <= w; d++) P.put(x + d, y + 1, d % 3 ? 0x4c3430 : 0x80503c);
      f.light(x, y - 6, 70, k * 0.9, 1);
    }
    A.burning = burning;
    A.chaff = chaff;
    f.water(cam - 4, 174, cam + 490, 270, 173, 1);

    D.drawCrowd(f, s, A.mem, 'far', 24, (i) => {
      const come = n > 5 || v > 0.5, knot = [300, 352, 388, 418][i % 4];
      const x = Math.round((come ? knot : 334) + (h2(i, 45) - 0.5) * 34), y = Math.round(come ? 158 + h2(i, 46) * 10 : 151 + h2(i, 46) * 8);
      const idle = D.idle(t, i, x > 330 ? -1 : 1);
      if (n >= 16 && (n === 17 || v > 4)) return { x, y, scale: 1, ...idle, look: 'up', pose: n === 17 && i % 3 ? 'kneel' : 'stand' };
      return { x, y, scale: 1, ...idle };
    }, { dur: 3.4 });

    f.layer(A.near, 1, { x: -40, y: 220 });
    D.windGrass(P, t, [-10, 600, 236, 268], [0xf0f0a8, 0x88a854], { count: 130, seed: 65, on: (x, y) => y > nearAt(x) + 3 });
    const risen = s.track('stonesRise', n === 9 && v > 1 ? 1 : 0, 2.4);
    STONES.forEach(([x, y], i) => {
      const k = clamp(risen * 1.8 - i * 0.2, 0, 1);
      if (k > 0.02) {
        D.person(f.at(1, { reveal: k, shadow: false }), x, y - 7, { who: 'stonechild', figure: 'vision', dir: i % 2 ? 1 : -1, look: 'up', hand: i % 2 ? [5, -14] : null, blink: (t + i) % 4 < 0.12 });
        f.light(x, y - 16, 34, k * 0.5, 1);
      }
      D.place(f, A.stones[i], x, y);
    });

    D.drawCrowd(f, s, A.mem, 'spit', 5, (i) => {
      const x = (n <= 6 ? [468, 490, 512, 538, 560] : n <= 12 ? [512, 530, 556, 574, 590] : [452, 474, 502, 516, 548])[i];
      return { x, y: 242 + ((i * 7) % 4) * 5, scale: 2, ...D.idle(t, i + 40, -1), pose: n === 17 && i !== 1 ? 'kneel' : 'stand' };
    }, { dur: 2.6 });

    const dip = {
      penitent: s.track('dipPenitent', n === 6 && v > 3.2 && v < 4.9 ? 1 : 0, 1),
      jesus: s.track('dipJesus', n === 16 && v > 0.5 && v < 2 ? 1 : 0, 0.9),
    };
    const wading = Object.create(f);
    wading.at = (depth, opts) => inWater(f.at(depth, opts));
    const at = D.drawCast(wading, s, A.mem, peopleOf(n, v, t, dip), {
      winnower1: 478, winnower2: 525, woodcutter: 160, rbaptist: 268, penitent1: 430, penitent2: 456,
      pharisee1: 520, sadducee1: 548, pharisee2: 572, sadducee2: 596, jesus: 540,
    }, { feet: bedAt, walk: () => ({ pace: 38, max: 4.5 }), wind: 0.6 });

    for (const key of ['rbaptist', 'penitent1', 'penitent2', 'jesus']) {
      if (!at[key] || at[key].x > 380) continue;
      const x = Math.round(at[key].x), y = Math.round(faceAt(x));
      for (let d = -8; d <= 8; d++) P.put(x + d, y + 1, (d + Math.floor(t * 4)) % 4 ? 0xe8fcf0 : 0x88d0c0);
      for (let ring = 0; ring < 3; ring++) {
        const r = 9 + ((t * 7 + ring * 9) % 27);
        for (let a = 0.1; a < 3.1; a += 1.6 / r) if (bayer(Math.round(a * 40), ring) > r / 44) P.put(x + Math.cos(a) * r, y + 2 + Math.sin(a) * r * 0.24, 0xd0f4e4);
      }
    }
    // water poured from John's hand, and fire-coloured light coming over the river
    const pour = s.track('pour', n === 11 && v > 1.2 ? 1 : 0, 0.8);
    if (pour > 0.05) {
      for (let i = 0; i < 26 * pour; i++) {
        const u = (t * 1.1 + h2(i, 84)) % 1;
        P.glow(285 + (h2(i, 85) - 0.5) * (3 + u * 9), 178 + u * u * 18, i % 3 ? [1, 0.8, 0.45] : [1, 0.96, 0.8], 1);
      }
      for (let i = 0; i < 150; i++) {
        const x = 200 + h2(i, 86) * 170, y = 184 + h2(i, 87) * 48;
        if (Math.sin(t * 2.4 + i * 1.7) > 0.25 && y < nearAt(x) - 2 && Math.abs(x - 268) > 9) for (let j = 0; j < 5; j++) P.glow(x + j, y, i % 2 ? [1, 0.55, 0.2] : [1, 0.8, 0.4], pour);
      }
    }
    if (chaff > 0.4) {                                             // the grain falls back, and the wind takes the chaff to the fire
      for (let i = 0; i < 80; i++) {
        const u = (t * 0.55 + h2(i, 88)) % 1, wheat = i % 2;
        const x = FLOOR[0] - 8 + h2(i, 89) * 16 + (wheat ? u * 5 : u * 50), y = FLOOR[1] - 6 - Math.sin(u * Math.PI) * (wheat ? 24 : 30 + h2(i, 90) * 8) + (wheat ? 0 : u * 4);
        P.put(x, y, wheat ? 0xfcc848 : 0xfff4d4);
        if (wheat) P.put(x + 1, y, 0xd89430);
      }
    }
    if (n >= 16) {
      const come = s.track('dove', n === 17 || v > 3.4 ? 1 : 0, 3.4), jx = at.jesus ? at.jesus.x : 354;
      const x = Math.round(jx + 4 + (1 - come) * 46 + Math.sin(come * 7) * 9 * (1 - come)), y = Math.round(-14 + come * (faceAt(jx) - 34 + 14));
      drawDove(P.as('dove'), x, y, come > 0.985 ? 'rest' : Math.floor(t * 6) % 2 ? 'up' : 'down');
      f.light(x, y, 40, open * 0.25, 1);
      f.light(jx, 190, 130, s.track('beloved', n === 17 ? 0.8 : 0, 3), 1);
    }
    D.place(f, A.reeds, 14, 272);
    D.place(f, A.reeds, 592, 272);
  }

  D.scene({
    id: 'baptism',
    textArea: 'top',
    verses: {
      '3:1': 'Daybreak in a chalk ravine above the Jordan. John comes walking out of the wilderness.',
      '3:2': 'His hand goes up as he cries out, and people come up the ravine to hear.',
      '3:3': 'The sun clears the hills, and the crooked path down to the river is made straight.',
      '3:4': 'In camel’s hair and a leather girdle, John takes wild honey from the bees in the rock, while locusts spring in the dry grass.',
      '3:5': 'Morning on the river. People come down the far bank in crowds, and John waits for them in the water.',
      '3:6': 'One wades out to him with bowed head, goes down under the water, and comes up again.',
      '3:7': 'The light turns stern. Pharisees and Sadducees arrive in fine robes, and John points straight at them.',
      '3:8': 'He turns to the great tree across the water, and its fruit shines among the leaves.',
      '3:9': 'He points to the stones on the bank, and children pale as the rock seem to stand up out of them.',
      '3:10': 'An axe swings at the root of the barren tree. It falls beside the fire.',
      '3:11': 'John lifts river water and lets it run from his hand, and light like fire comes over the river.',
      '3:12': 'On the threshing floor above the bank the wheat is tossed. The grain falls back, and the chaff blows into the fire.',
      '3:13': 'The teachers go. Jesus comes along the bank from Galilee, down to the edge of the water.',
      '3:14': 'John wades to meet him and holds out his hands to stop him.',
      '3:15': 'Jesus answers gently and steps down into the river. John gives way and bows his head.',
      '3:16': 'Jesus goes under and comes up out of the water. The heavens open, and the Spirit comes down like a dove and rests on him.',
      '3:17': 'Light fills the river from bank to bank, and the people kneel as the voice speaks from heaven.',
    },
    setup(k) { return { mem: {}, open: 0, cam: 0, burning: 0, chaff: 0, ...paintWild(k), ...paintRiver(k) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), where === 'wild' ? 160 : 130, 2.6);
      f.haze = 0.08;
      f.wash = 0.45;
      ({ wild, river })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = num(s.cur);
      if (placeOf(n) === 'wild') {
        D.haze(f, t, 150, 200, n <= 2 ? 0xc898b0 : 0xfcdcb0, 0.2, 0.05);
        return;
      }
      if (n <= 6) D.haze(f, t, 160, 186, 0xf8fcec, 0.16, 0.05);
      if (A.burning > 0.05) D.rise(f, t, BURN[0] - A.cam, BURN[1] - 14, 3, A.burning * 0.6, 34, 0xd8b098);
      if (A.chaff > 0.4) D.rise(f, t, CHAFF[0] - A.cam, CHAFF[1] - 20, 3, A.chaff * 0.6, 24, 0xf0b888);
      if (A.open > 0.02) D.shaft(f, t, 354 - A.cam, 214, A.open * (n === 17 ? 0.95 : 0.7), { spread: n === 17 ? 62 : 44, lean: 16, color: 0xfff4cc });
    },
  });
})(globalThis.Diorama);
