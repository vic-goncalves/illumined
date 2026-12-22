// Matthew 1: the generations from Abraham to Christ, and the birth of Jesus.
// One long road runs through the whole country, from Abraham's oak to a house in Nazareth, and the staff goes from father to son
// along it. Then the same road is seen whole, on one hillside, and Joseph's yard lies under a fig tree by night.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n <= 16 ? 'road' : n === 17 || n === 22 || n === 23 || n === 25 ? 'hill' : 'yard');

  const SKIES = {
    dawn: { cols: [0x5c74ac, 0x94a0c4, 0xe0b8b8, 0xf8d0a0, 0xfce8b8], amb: [0.98, 0.9, 0.84] },
    morning: { cols: [0x3c78b8, 0x6ca4cc, 0xa4ccd8, 0xd8e4d0, 0xf8ecc4], amb: [1, 0.98, 0.92] },
    harvest: { cols: [0x4884bc, 0x84b0cc, 0xc4d0c0, 0xf0dca4, 0xfce4a0], amb: [1.02, 0.96, 0.84] },
    noon: { cols: [0x2c6cb4, 0x5898cc, 0x94c4dc, 0xcce0dc, 0xf4f0d4], amb: [1.02, 1, 0.96] },
    late: { cols: [0x4c6ca4, 0x8c94b4, 0xd4b09c, 0xf4c480, 0xfcdc94], amb: [1, 0.88, 0.76] },
    exile: { cols: [0x3c2848, 0x743c54, 0xb85450, 0xe88850, 0xfcc070], amb: [0.88, 0.68, 0.64] },
    babylon: { cols: [0x242450, 0x4c3c74, 0x905c84, 0xd48478, 0xf4b47c], amb: [0.76, 0.66, 0.74] },
    home: { cols: [0x4c80c0, 0x8cb0d4, 0xd4d0d0, 0xf8dcb8, 0xfcecc4], amb: [1, 0.95, 0.9] },
    evening: { cols: [0x383c78, 0x6c5c94, 0xb87c94, 0xf0a47c, 0xfcd088], amb: [0.9, 0.78, 0.76] },
    whole: { cols: [0x343070, 0x6c4c8c, 0xc06c84, 0xf49c70, 0xfcd484], amb: [0.88, 0.74, 0.76] },
    blue: { cols: [0x202858, 0x384478, 0x685c90, 0xa07898, 0xd89c94], amb: [0.68, 0.64, 0.78] },
    night: { cols: [0x0c1438, 0x182450, 0x283c6c, 0x3c5880, 0x5c7894], amb: [0.44, 0.5, 0.7] },
    vision: { cols: [0x1c2454, 0x3c3c74, 0x7c5c84, 0xc48c80, 0xf4c484], amb: [0.64, 0.58, 0.7] },
    birth: { cols: [0x141c4c, 0x2c3468, 0x5c4c80, 0xa86c84, 0xf0a47c], amb: [0.62, 0.58, 0.74] },
  };
  const SKY_OF = {
    1: 'dawn', 2: 'morning', 3: 'morning', 4: 'morning', 5: 'harvest', 6: 'noon', 7: 'noon', 8: 'noon', 9: 'late', 10: 'late', 11: 'exile', 12: 'babylon',
    13: 'home', 14: 'home', 15: 'evening', 16: 'evening', 17: 'whole', 18: 'blue', 19: 'night', 20: 'night', 21: 'night', 22: 'night', 23: 'vision', 24: 'dawn', 25: 'birth',
  };

  // ---- the road through the country, in world columns
  const CAMERA = { 1: 0, 2: 20, 3: 90, 4: 210, 5: 340, 6: 590, 7: 600, 8: 560, 9: 640, 10: 690, 11: 770, 12: 1080, 13: 1270, 14: 1420, 15: 1520, 16: 1560 };
  const EDGE = 60, WORLD = 2160, CITY = 830, RIVER = [1110, 1420];
  const brow = (x) => 188 + Math.sin(x / 60) * 4 + Math.sin(x / 23) * 1.5 - 38 * Math.exp(-(((x - CITY) / 150) ** 2));
  const path = (x) => 230 + Math.sin(x / 70) * 5;
  const river = (x) => 204 + Math.sin(x / 38) * 3;

  // ---- the hillside: three legs of one road, fourteen generations on each
  const crest = (x) => 128 - x * 0.07 + Math.sin(x / 50) * 4;
  const LEGS = [(x) => 146 - x * 0.07, (x) => 162 + x * 0.04, (x) => 236 - x * 0.09];
  const TURN = [56, 444];

  function spotOf(i) {
    const leg = Math.floor(i / 14), knot = Math.floor((i % 14) / 2) * 2 + 0.6 + (i % 2) * 0.72;
    const u = clamp((knot + (h2(i, 311) - 0.5) * 0.4) / 14, 0, 1);
    const x = Math.round(leg === 1 ? lerp(74, 432, u) : lerp(426, leg === 2 ? 112 : 74, u));
    return { leg, x, y: Math.round(LEGS[leg](x) + (h2(i, 312) - 0.5) * 5), dir: leg === 1 ? 1 : -1 };
  }

  function onHillRoad(x, y) {
    if (x > TURN[0] && x < TURN[1]) {
      for (const leg of LEGS) if (Math.abs(y - leg(x)) < 7) return leg(x);
    }
    if (Math.hypot(x - TURN[0], (y - 153) * 0.9) < 15) return 153;
    if (Math.hypot(x - TURN[1], (y - 188) * 1.1) < 14) return 188;
    return null;
  }

  const GRASS = [0xd8dc98, 0xb0bc6c, 0x8ca454, 0x6c8848, 0x506c3c], BARLEY = [0xfce4a0, 0xf0c870, 0xd8a850, 0xb48440, 0x8c6434];
  const FLOWERS = [['grass', 12, [0xe4e8a8, 0xa0b064, 0x587040]], ['stone', 2, [0xf4ecdc, 0xb8ae9c, 0x78706a]], ['grass', 2.6, [0xf0a890, 0xd0605c, 0x8c4444]]];
  const HONEY = [0xf4e4c0, 0xdcc498, 0xbc9c78, 0x94745c];

  function paintSheaf(k) {
    const L = k.layer(26, 30);
    for (let i = 0; i < 30; i++) {
      const lean = (i / 29 - 0.5) * 2;
      L.line(13 + lean * 7, 29, 13 + lean * 3, 15, BARLEY[1 + (i % 3)], 1);
      L.line(13 + lean * 3, 15, 13 + lean * 10, 3 + Math.abs(lean) * 5 + h2(i, 41) * 3, BARLEY[i % 3], 1);
    }
    L.rect(9, 14, 9, 2, 0x8c6434);
    return L;
  }

  function paintBench(k) {
    const L = k.layer(58, 24), wood = [0xc89c70, 0xa47850, 0x80583c, 0x5e4030];
    L.rect(2, 5, 54, 4, (x, y) => (y === 5 ? 0xe0bc8c : wood[1 + (vnoise(x / 9, y, 51) > 0.5 ? 1 : 0)]));
    for (const x of [7, 46]) L.rect(x, 9, 4, 15, (px) => (px < x + 2 ? wood[1] : wood[3]));
    L.rect(9, 17, 38, 2, wood[2]);
    L.rect(14, 2, 36, 3, (x, y) => (y === 2 ? 0xf0d0a0 : 0xc09060));
    return L;
  }

  function paintYardHouse(k) {
    const L = k.layer(200, 134);
    D.paintHouse(L, 8, 133, { w: 158, h: 108, cols: HONEY, windows: [], side: 24, seed: 71 });
    for (let y = 0; y < 100; y++) {
      for (let x = 0; x < 156; x++) {
        const course = Math.floor(y / 9), joint = (x + (course % 2) * 9 + Math.floor(h2(course, 72) * 5)) % 18 === 0;
        if ((y % 9 === 0 || joint) && vnoise(x / 5, y / 4, 73) > 0.3) L.put(9 + x, 133 - y, HONEY[2]);
      }
    }
    L.rect(4, 22, 188, 5, (x, y) => (y === 22 ? 0xfcf0d0 : HONEY[y > 25 ? 3 : 1]));
    L.rect(104, 66, 32, 5, (x, y) => (y === 66 ? 0xd8a878 : 0x80583c));
    for (let y = 71; y < 134; y++) for (let x = 107; x < 133; x++) L.put(x, y, x < 109 || x > 130 ? 0x80583c : 0x34242c);
    for (let y = 58; y < 74; y++) for (let x = 42; x < 54; x++) L.put(x, y, y === 58 || x === 42 ? 0x80583c : 0x34242c);
    return L;
  }

  function paintLayers(k) {
    const far = k.layer(880, 130), middle = k.layer(1360, 150), land = k.layer(WORLD, 270), dry = k.layer(560, 270);
    D.paintRange(far, { ridge: D.ridge(23, 56, 38, 130, 0.4), cols: [0xc4d0e0, 0xa4b4d0, 0x889cc0, 0x7488ac], foot: 0xdce0dc, grain: 24, light: -1, seed: 23 });
    D.paintLand(middle, {
      top: 0, line: (x) => 36 + Math.sin(x / 88) * 15 + Math.sin(x / 37) * 5, seed: 24,
      cols: [0xc0cc9c, 0xa4b888, 0x8ca478, 0x78906c, 0x688064], marks: [['grass', 7, [0xccd8a4, 0x849c70, 0x5c7858]]],
    });
    const isBarley = (x, y) => x > 300 + vnoise(y / 9, 2, 25) * 40 && x < 640 - vnoise(y / 9, 5, 25) * 50 && y < 216 + vnoise(x / 20, 3, 26) * 8;
    D.paintLand(land, {
      top: 0, line: (x) => brow(x - EDGE), seed: 27,
      cols: (x, y) => (isBarley(x - EDGE, y) ? BARLEY : GRASS), marks: FLOWERS,
      over: (x, y, p) => D.trail(x, y, path(x - EDGE), 5 + p * 5, [0xf0dcb4, 0xd0b48c], 28),
    });
    const DRY = 1000;                                                // the plain of Babylon, over the green, with a ragged edge
    D.paintLand(dry, {
      top: 0, line: (x) => brow(x + DRY), seed: 29, cols: [0xf0d8a4, 0xdcbc88, 0xc4a070, 0xa4805c, 0x80644c],
      marks: [['grass', 3, [0xd8d090, 0xa09c5c, 0x6c6c44]], ['clod', 4, [0xf0d8a8, 0xb08c68, 0x7c5c4c]]],
      over: (x, y, p) => {
        const inside = Math.min(x, 540 - x) / 60 + (vnoise(x / 14, y / 7, 30) - 0.5) * 1.4;
        if (inside < 0.6 + bayer(x, y) * 0.3) return false;
        const wx = x + DRY, half = clamp(Math.min(wx - RIVER[0], RIVER[1] - wx) / 9, 0, 8);
        const off = Math.abs(y - river(wx));
        if (off < half) return off > half - 1.5 ? 0x4c6c5c : 0x5c88a0;
        return D.trail(x, y, path(wx), 5 + p * 5, [0xf8e4b8, 0xd8b88c], 28);
      },
    });

    const city = k.layer(330, 116);
    D.paintTown(city, { rise: (x) => Math.max(0, Math.sin((x / 316) * Math.PI)) * 38, rows: 3, seed: 31, cols: HONEY, haze: 0.2, x0: 16, x1: 270 });
    D.paintCityWall(city, 4, 326, 115, { h: 17, gap: 46, cols: HONEY, door: 165 });
    const babylon = k.layer(300, 120);
    D.paintZiggurat(babylon, 150, 110, { w: 170, h: 92, cols: [0xf0cca0, 0xd4a478, 0xb07c5c, 0x845848] });
    D.paintTown(babylon, { rise: () => 6, rows: 2, seed: 33, cols: [0xe8c498, 0xcca074, 0xa87c5c, 0x7c5848], haze: 0.1, x0: 4, x1: 250, lit: 0.4 });
    const village = k.layer(230, 80);
    D.paintTown(village, { rise: (x) => 24 * Math.sin((x / 230) * Math.PI), rows: 3, seed: 35, cols: HONEY, haze: 0.3, x0: 4, x1: 180, lit: 0.3 });
    const nazareth = k.layer(130, 80);
    D.paintHouse(nazareth, 6, 79, { w: 92, h: 64, cols: HONEY, windows: [[14, 16], [70, 16]], door: 42, doorH: 36, seed: 37 });

    const slope = k.layer(560, 270), slopeFar = k.layer(560, 110);
    D.paintRange(slopeFar, { ridge: D.ridge(41, 44, 28, 120, 0.4), cols: [0xb4a8cc, 0x9890bc, 0x7c78a8, 0x686898], foot: 0xc8b0c0, grain: 24, light: 1, seed: 41 });
    D.paintLand(slope, {
      top: 0, line: (x) => crest(x - 40), seed: 42, cols: [0xc8d08c, 0xa4b464, 0x809c50, 0x628044, 0x48643c], marks: FLOWERS,
      over: (x, y) => { const mid = onHillRoad(x - 40, y); return mid === null ? null : D.trail(x, y, mid, 7, [0xf8e4bc, 0xd8bc90], 43); },
    });
    const lastHouse = k.layer(96, 60);
    D.paintHouse(lastHouse, 4, 59, { w: 68, h: 46, cols: HONEY, windows: [[8, 12]], door: 40, doorH: 28, seed: 44, lit: true });

    const yard = k.layer(560, 270), yardFar = k.layer(560, 120), yardHills = k.layer(560, 110);
    D.paintRange(yardFar, { ridge: D.ridge(51, 52, 30, 90, 0.4), cols: [0xacbcd8, 0x8ca0c4, 0x7488b0, 0x6074a0], foot: 0xbcc4d4, grain: 22, light: 1, seed: 51 });
    D.paintLand(yardHills, {
      top: 0, line: (x) => 40 - 22 * Math.exp(-(((x - 300) / 90) ** 2)) + Math.sin(x / 40) * 4, seed: 52,
      cols: [0xa4b888, 0x8ca474, 0x748c64, 0x60785c, 0x506850], marks: [['grass', 8, [0xb8c890, 0x6c8860, 0x48604c]]],
    });
    D.paintLand(yard, {
      top: 0, line: (x) => 200 + Math.sin(x / 46) * 4 + Math.max(0, x - 400) * 0.05, seed: 53,
      cols: (x, y) => (vnoise(x / 40, y / 14, 54) + (y - 215) * 0.006 > 0.52 ? [0xe8d0a8, 0xd0b48c, 0xb49474, 0x94785f, 0x74604f] : GRASS), marks: FLOWERS,
      over: (x, y, p) => D.trail(x, y, 232 + Math.sin(x / 60) * 3, 5 + p * 5, [0xf0dcb8, 0xd0b490], 55),
    });

    const OLIVE = [0xc4ccac, 0xa0ac8c, 0x7c8c70, 0x607058, 0x485444], clouds = k.layer(900, 70);
    D.paintCloud(clouds, 'cumulus', 57, [0xfffaf0, 0xf0e4dc, 0xd4ccd8, 0xb4b4cc], 0.4);
    return {
      far, middle, land, dry, city, babylon, village, nazareth, slope, slopeFar, lastHouse, yard, yardFar, yardHills, clouds,
      sheaf: paintSheaf(k), bench: paintBench(k), house: paintYardHouse(k),
      oak: D.paintPlant(k, 'oak', 61, 1.5), smallOak: D.paintPlant(k, 'oak', 61, 0.5), fig: D.paintPlant(k, 'oak', 62, 1.6, [0xb4cc7c, 0x8cb060, 0x689050, 0x4c7044, 0x385438]),
      olives: [63, 64, 65].map((seed) => D.paintPlant(k, 'oak', seed, 0.7, OLIVE)), palm: D.paintPlant(k, 'date', 66, 1.1), palm2: D.paintPlant(k, 'date', 67, 0.9),
      cypress: D.paintPlant(k, 'cypress', 68, 1), tent: D.paintTent(k, { w: 84, h: 36, poles: 3, cols: [0xa47c64, 0x7c5a4c, 0x583e3a] }),
      stars: D.makeStars(170, 520, 150),
    };
  }

  // ---- the people of the road
  const CROWN = [0xf4d070, 0xc89038];
  const START = {
    abraham: 150, isaacG: 160, jacobG: 160, judah: 270, tamarG: 290, perez: 300, zerah: 300, hezron: 330, ram: 340,
    amminadab: 280, nahshon: 300, salmon: 330, rahab: 390, boazG: 460, ruthG: 610, jesse: 640, davidK: 690, bathsheba: 900, solomonBoy: 910,
    solomon: 830, rehoboam: 830, abijah: 830, asa: 830, jehoshaphat: 830, joram: 830, uzziah: 830, jotham: 830, ahaz: 830, hezekiah: 830, manasseh: 830, amon: 830, josiah: 830,
    jeconiah: 860, guard: 930, guard2: 850, shealtiel: 1130, zerubbabel: 1240, abiud: 1420, eliakim: 1410, azor: 1400,
    zadok: 1560, achim: 1560, eliud: 1550, eleazarG: 1600, matthan: 1590, jacobN: 1610, josephN: 1880, maryN: 1630,
  };

  function castOnRoad(n, v) {
    const staffAt = (after) => (v > after ? 'staff' : undefined), crownAt = (after) => (v > after ? CROWN : undefined);
    const until = (after) => (v > after ? undefined : 'staff');
    const man = (person, x, more) => ({ person, x, scale: 2, dir: 1, ...more });
    const child = (person, x, more) => ({ person, x, scale: 1, dir: 1, ...more });
    switch (n) {
      case 1: return { abraham: man('abram', v > 1 ? 232 : 150, { old: true, hold: 'staff', look: v > 3.6 ? 'up' : 'ahead' }) };
      case 2: return {
        abraham: man('abram', 200, { old: true, hold: until(2), hand: v > 1 ? [7, -13] : null }),
        isaacG: man('isaac', 252, { dir: v < 2.4 ? -1 : 1, hold: v > 2 ? until(3.6) : undefined }),
        jacobG: man('jacob', 306, { dir: v < 4 ? -1 : 1, hold: staffAt(3.6) }),
      };
      case 3: return {
        judah: man('gideon', 330, { cloth: [0xd87858, 0xb05440, 0x7c3830], hold: until(3) }), tamarG: man('leah', 370, { hand: v > 1.5 ? [7, -10] : null }),
        perez: child('son2', v > 1 ? 416 : 392, { smile: true }), zerah: child('samuel', v > 1.6 ? 436 : 400, { cloth: [0xe87858, 0xc04c40, 0x843430] }),
        hezron: man('haran', 474, { hold: staffAt(3) }), ram: man('lot', 522),
      };
      case 4: return {
        amminadab: man('nahor', 356, { old: true, hold: until(1.6) }), nahshon: man('joshua', 420, { cloth: [0x6890c8, 0x44689c, 0x2c4670], hold: v > 1.6 ? until(3.4) : undefined }),
        salmon: man('jonathan', v > 1 ? 530 : 480, { cloth: [0xc05c70, 0x983e54, 0x68283c], hold: staffAt(3.4), look: v > 4 ? 'up' : 'ahead' }),
      };
      case 5: return {
        salmon: man('jonathan', 430, { cloth: [0xc05c70, 0x983e54, 0x68283c], hold: until(1.5) }), rahab: man('rachel', 474, { cloth: [0xd84840, 0xac302c, 0x781e24] }),
        boazG: man('boaz', 560, { cloth: [0x7898c0, 0x506c98, 0x34486c], hold: staffAt(1.5), dir: v > 2.5 ? 1 : -1 }),
        ruthG: man('ruth', 602, { dir: -1, hold: v > 2 ? 'baby' : undefined, look: 'down' }),
        jesse: man('elisha', v > 3 ? 720 : 680, { cloth: [0xa0606c, 0x7c4450, 0x542c38] }),
      };
      case 6: return {
        jesse: man('elisha', 706, { old: true, cloth: [0xa0606c, 0x7c4450, 0x542c38], hand: v > 1 ? [8, -20] : null }),
        davidK: man('david', 768, { cloth: [0xb04c8c, 0x843468, 0x582044], turban: crownAt(1.8), hold: staffAt(1.8), dir: v > 2 && v < 3 ? -1 : 1 }),
        bathsheba: man('hannah', 850, { dir: -1 }), solomonBoy: child('samuel', v > 2.5 ? 812 : 830, { dir: -1, cloth: [0xf4d484, 0xc89c4c, 0x8c6430] }),
      };
      case 7: return {
        solomon: man('jonathan', 720, { cloth: [0xf4d484, 0xc89c4c, 0x8c6430], turban: CROWN, hold: until(1.4), hand: [7, -13] }),
        rehoboam: man('ahab', 800, { turban: crownAt(1.4), hold: v > 1.4 ? until(3) : undefined }),
        abijah: man('haran', 900, { cloth: [0x4c8ca0, 0x346878, 0x224654], turban: crownAt(3) }), asa: man('boaz', 960, { cloth: [0xc86048, 0x984234, 0x682c28], turban: crownAt(4) }),
      };
      case 8: return {
        asa: man('boaz', 650, { cloth: [0xc86048, 0x984234, 0x682c28], turban: CROWN, old: true }), jehoshaphat: man('jacob', 720, { turban: crownAt(1), hold: until(3), look: 'up' }),
        joram: man('nahor', 860, { cloth: [0x50804c, 0x385f38, 0x264228], turban: crownAt(2.2) }), uzziah: man('jonathan', 920, { turban: crownAt(3.4), hold: staffAt(3.4) }),
      };
      case 9: return {
        jotham: man('lot', 730, { cloth: [0x587cb4, 0x3c5c8c, 0x284062], turban: CROWN }), ahaz: man('ahab', 830, { turban: crownAt(1.2), dir: -1, look: 'down' }),
        hezekiah: man('joshua', 960, { cloth: [0xd05048, 0xa03434, 0x6c2228], turban: crownAt(2.2), pose: v > 3 ? 'kneel' : 'stand', look: 'up' }),
      };
      case 10: return {
        manasseh: man('haran', 780, { old: true, cloth: [0x7c5490, 0x5c3a6c, 0x3e264a], turban: CROWN, look: 'down' }), amon: man('gideon', 880, { cloth: [0xb05c3c, 0x84402c, 0x5a2a20], turban: crownAt(1) }),
        josiah: child('samuel', v > 1 ? 986 : 940, { cloth: [0x5c8cc8, 0x3e689c, 0x2a486e], turban: crownAt(2.4), look: v > 3 ? 'up' : 'ahead' }),
      };
      case 11: return {
        jeconiah: man('ishmael', v > 0.6 ? 1010 : 900, { cloth: [0x8c5c94, 0x68406e, 0x442a4a], look: 'down' }),
        guard: man('taskmaster', 1100, { hold: 'staff' }), guard2: man('taskmaster', 880, { hold: 'staff' }),
      };
      case 12: return {
        jeconiah: man('ishmael', 1180, { cloth: [0x8c5c94, 0x68406e, 0x442a4a], pose: 'sit', look: 'down' }),
        shealtiel: man('elisha', 1246, { cloth: [0x4c8090, 0x345c6c, 0x223e4a], hold: until(3), look: v < 2 ? 'down' : 'ahead' }),
        zerubbabel: man('joshua', v > 2.5 ? 1390 : 1310, { cloth: [0xe8b050, 0xb88034, 0x7c5424], hold: staffAt(3) }),
      };
      case 13: return {
        zerubbabel: man('joshua', 1510, { cloth: [0xc04c3c, 0x94342c, 0x642224], hold: until(2.6) }), abiud: man('jacob', 1566, { hold: staffAt(2.6) }),
        eliakim: man('nahor', 1626, { cloth: [0x4878ac, 0x305884, 0x203e5e] }), azor: man('boaz', 1690, { cloth: [0xd88c4c, 0xa86434, 0x744224], look: 'up' }),
      };
      case 14: return {
        azor: man('boaz', 1540, { cloth: [0xd88c4c, 0xa86434, 0x744224], old: true, hold: until(1.6) }), zadok: man('haran', 1594, { cloth: [0x944c74, 0x6e3456, 0x4a223a], hold: v > 1.6 ? until(3.4) : undefined }),
        achim: man('jonathan', 1690, { hold: staffAt(3.4), dir: v > 4 ? 1 : -1 }), eliud: man('gideon', v > 2 ? 1800 : 1750, { cloth: [0xc85444, 0x983a34, 0x682628] }),
      };
      case 15: return {
        eliud: man('gideon', 1590, { cloth: [0xc85444, 0x983a34, 0x682628], old: true, hold: until(1.2) }), eleazarG: man('nahor', 1650, { cloth: [0x5080ac, 0x365e84, 0x24425e], hold: v > 1.2 ? until(2.6) : undefined }),
        matthan: man('lot', 1740, { cloth: [0x885c98, 0x664272, 0x462c50], hold: v > 2.6 ? until(4) : undefined }), jacobN: man('elisha', 1800, { cloth: [0xb87848, 0x8c5834, 0x603a24], hold: staffAt(4) }),
      };
      default: return {
        jacobN: man('elisha', 1720, { cloth: [0xb87848, 0x8c5834, 0x603a24], old: true, hold: until(1.8), hand: [7, -13] }),
        josephN: man('nazjoseph', 1800, { dir: v < 2.4 ? -1 : 1, hold: staffAt(1.8) }), maryN: man('mary', v > 1 ? 1868 : 1900, { dir: -1, smile: v > 3 }),
      };
    }
  }

  function companyOf(n, v, i) {
    const near = (x0, wide, y0, deep) => ({ x: Math.round(x0 + h2(i, 81) * wide), y: Math.round(y0 + h2(i, 82) * deep) });
    if (n === 2) return i < 12 && v > 1.4 ? near([356, 404, 448][i % 3], 24, 200, 14) : null;
    if (n === 4) return i < 14 ? near([240, 306, 590][i % 3] + (v > 0.6 ? 16 : 0), 38, 200, 12) : null;
    if (n === 11) return i < 20 ? near([830, 940, 1040, 1150][i % 4] + (v > 0.4 ? 24 : 0), 34, 200, 16) : null;
    if (n === 13) return i < 18 ? near([1310, 1380, 1440][i % 3] + (v > 0.4 ? 20 : 0), 44, 204, 14) : null;
    return null;
  }

  function road(f, s, A, t, v, n) {
    const cam = s.track('cam', CAMERA[n], 3.2);
    f.camera(cam);
    const [sx, sy] = s.track('sun', { 1: [400, 128], 9: [90, 100], 10: [80, 112], 11: [70, 140], 12: [60, 150], 15: [70, 130], 16: [60, 142] }[n] || [390, 60], 3);
    D.shine(f, sx, sy, { r: 10, halo: 120 });
    D.drift(f, t, A.clouds, 0.1, 3, { y: 46 });
    f.layer(A.far, 0.2, { x: -40, y: 92 });
    f.layer(A.middle, 0.5, { x: -40, y: 122 });
    if (cam > 850) f.layer(A.babylon, 1, { x: 1170, y: 78 });
    if (cam > 1200) f.layer(A.village, 1, { x: 1600, y: 112 });
    f.layer(A.land, 1, { x: -EDGE });
    if (cam > 440 && cam < 1620) f.layer(A.dry, 1, { x: 1000 });
    const P = f.at(1);
    if (cam < 460) {
      D.place(f, A.tent, 390, 200);
      D.place(f, A.oak, 118, 216);
      D.drawFlock(f, t, 'sheep', 8, [250, 340, 198, 208], { seed: 71, scale: 1 });
    }
    if (cam > 60 && cam < 720) {
      D.windGrass(P, t, [310, 620, 190, 214], [0xfcecb0, 0xd8a850], { count: 220, seed: 72 });
      for (const [x, y] of [[352, 206], [384, 212], [500, 206], [522, 213], [640, 209]]) D.place(f, A.sheaf, x, y);
    }
    if (cam > 180 && cam < 1010) {
      f.layer(A.city, 1, { x: CITY - 165, y: 78 });
      D.place(f, A.cypress, 652, 206); D.place(f, A.olives[0], 1030, 206);
    }
    if (cam > 640 && cam < 1480) {
      f.water(RIVER[0], 194, RIVER[1], 214, 196, 1);
      D.place(f, A.palm, 1130, 206); D.place(f, A.palm2, 1450, 210);
    }
    if (cam > 960) {
      D.place(f, A.olives[1], 1530, 206); D.place(f, A.olives[2], 1660, 204);
      D.place(f, A.nazareth, 1960, 214); D.place(f, A.bench, 1930, 222);
    }
    D.windGrass(P, t, [Math.floor(cam), Math.floor(cam) + 480, 198, 268], [0xecf0b0, 0x98ac60], { count: 110, seed: 73, on: (x, y) => Math.abs(y - path(x)) > 12 && (x < 1010 || x > 1530) });
    D.drawCrowd(f, s, A.mem, 'company', 20, (i) => {
      const at = companyOf(n, v, i);
      return at && { ...at, scale: 1, ...D.idle(t, i, 1), ...(n === 11 ? { look: 'down' } : {}) };
    }, { dur: 3 });
    D.drawCast(f, s, A.mem, castOnRoad(n, v), START, { feet: (x) => Math.round(path(x)), walk: () => ({ pace: 40, max: 4 }), wind: 0.5 });
    D.flock(P, t, 5, 74, 0x6c6470);
  }

  function hill(f, s, A, t, v, n) {
    f.camera(0);
    const dark = n !== 17;
    if (dark) D.overcast(f); else D.shine(f, 96, 104, { r: 11, halo: 150 });
    D.drawStars(f, t, A.stars, dark ? 0.9 : 0.15);
    f.layer(A.slopeFar, 1, { x: -40, y: 56 });
    f.layer(A.slope, 1, { x: -40 });
    const P = f.at(1);
    D.place(f, A.smallOak, 452, Math.round(crest(452)) + 8);
    D.place(f, A.cypress, 24, 158); D.place(f, A.olives[0], 250, 158, { flat: true });
    D.windGrass(P, t, [0, 480, 130, 268], [0xe4e8a8, 0x90a45c], { count: 130, seed: 91, on: (x, y) => y > crest(x) + 6 && onHillRoad(x, y) === null });
    f.layer(A.lastHouse, 1, { x: 6, y: 184 });
    f.light(50, 236, 70, 0.7 + Math.sin(t * 5) * 0.05, 1);

    D.drawCrowd(f, s, A.mem, 'generations', 42, (i) => {
      const { leg, x, y, dir } = spotOf(i);
      if (n === 17 && v < 0.4 + leg * 1.5) return null;
      if ((n === 22 || n === 23) && (leg === 2 || leg === 1 && x > 270)) return null;
      if (n === 25 && leg === 2 && x < 250) return null;
      const turned = n === 23 ? { dir: x < 360 ? 1 : -1, look: 'down' } : n === 25 ? { dir: -1, look: 'down' } : {};
      return { x, y, scale: 1, ...D.idle(t, i, dir), ...turned };
    }, { fade: 1 });
    for (let leg = 0; leg < 3; leg++) {
      const lit = s.track(`leg${leg}`, n === 17 ? (v > 0.4 + leg * 1.5 ? 0.35 : 0) : n === 25 ? 0.6 : leg < 2 ? 0.5 : 0, 1.4);
      for (const x of [130, 250, 370]) f.light(x, LEGS[leg](x) - 12, 74, lit, 1);
    }

    const seen = s.track('seen', n === 23 && v > 0.8 ? 1 : 0, 2);
    if (seen > 0) f.light(366, 156, 130, seen * 1.1, 1);
    D.drawCast(f, s, A.mem, {
      isaiah: n === 22 || n === 23 ? {
        person: 'elijah', x: n === 22 && v < 1 ? 200 : 236, y: 250, scale: 2, dir: 1, cloth: [0xe8dcc0, 0xc0a47c, 0x8c7050], look: n === 23 || v > 2.4 ? 'up' : 'down', hand: v > 2.4 || n === 23 ? [8, -19] : [6, -13],
      } : null,
      virgin: n === 23 && v > 0.8 ? { person: 'mary', x: 366, y: 184, scale: 2, dir: -1, hold: 'baby', look: 'down', figure: 'vision', fade: 2 } : null,
      josephB: n === 25 ? { person: 'nazjoseph', x: 156, y: 256, scale: 2, dir: v > 4 ? 1 : -1, hold: v > 2 ? 'baby' : undefined, look: v > 3.6 && v < 5 ? 'up' : 'down', smile: true } : null,
      maryB: n === 25 ? { person: 'mary', x: 206, y: 256, scale: 2, dir: -1, hold: v > 2 ? undefined : 'baby', look: 'down', smile: true } : null,
    }, { isaiah: 200, virgin: 366, josephB: 112, maryB: 206 }, { wind: 0.5 });
    if (n === 22 || n === 23) f.light(240, 226, 74, 0.8, 1);
    if (n === 25) f.light(180, 224, 100, 1 + Math.sin(t * 1.4) * 0.05, 1);
  }

  function yard(f, s, A, t, v, n) {
    f.camera(0);
    const day = n === 24, angelLight = s.track('angelLight', n === 20 && v > 1.6 ? 1 : n === 21 ? 1.25 : 0, 2);
    if (day) D.shine(f, 262, 122, { r: 11, halo: 140 });
    else { D.overcast(f); D.moon(f, 262, 96, 0.35, 9); }
    D.drawStars(f, t, A.stars, s.track('yardStars', day ? 0 : n === 18 ? 0.3 : n === 21 ? 1 : 0.8, 2));
    f.layer(A.yardFar, 1, { x: -40, y: 82 });
    f.layer(A.yardHills, 1, { x: -40, y: 124 });
    f.layer(A.village, 1, { x: 170, y: 92 });
    f.layer(A.yard, 1, { x: -40 });
    const P = f.at(1);
    f.layer(A.house, 1, { x: -36, y: 84 });
    const lamp = s.track('doorLamp', day ? 0.3 : n === 18 ? 1 : 0.6, 2);
    f.light(84, 190, 74, lamp + Math.sin(t * 6) * 0.04, 1);
    D.place(f, A.fig, 398, 226);
    D.place(f, A.bench, 262, 224);
    D.windGrass(P, t, [150, 480, 206, 268], [0xe4e8a8, 0x90a45c], { count: 110, seed: 92, on: (x, y) => Math.abs(y - 232) > 11 });
    if (angelLight > 0) f.light(212, 200, 130, angelLight, 1);
    f.light(338, 222, 70, day ? 0 : 0.45, 1);

    const joseph = {
      18: { x: 316, dir: -1, pose: v > 2.4 ? 'stand' : 'work', hold: v > 2.4 ? undefined : 'hammer', look: v > 4 ? 'down' : 'ahead' },
      19: { x: 340, dir: v > 3 ? 1 : -1, pose: 'sit', look: 'down', hand: v > 3.4 ? [4, -15] : null },
      20: { x: 340, dir: -1, pose: 'lie' },
      21: { x: 340, dir: -1, pose: 'lie' },
      24: { x: v > 1 ? 206 : 340, dir: -1, hand: v > 4.4 ? [7, -13] : null, smile: v > 4 },
    }[n];
    const mary = {
      18: { x: v > 0.8 ? 196 : 130, dir: 1, look: v > 3 ? 'down' : 'ahead', hand: v > 2.6 ? [4, -11] : null },
      19: v < 3 ? { x: 130, dir: -1, look: 'down' } : null,
      24: { x: v > 1.6 ? 160 : 120, dir: 1, hand: v > 4.4 ? [7, -13] : null, smile: v > 4 },
    }[n];
    D.drawCast(f, s, A.mem, {
      josephY: { person: 'nazjoseph', y: 234, scale: 2, ...joseph },
      maryY: mary && { person: 'mary', y: 234, scale: 2, ...mary },
      angelY: n === 20 && v > 1.2 || n === 21 ? {
        person: 'angel', x: 212, y: 232, scale: 2, dir: 1, cloth: [0xffffff, 0xfcf0cc, 0xe0c48c], look: n === 21 && v > 1 ? 'up' : 'ahead', hand: n === 21 && v > 1 ? [8, -20] : [7, -13], fade: 2,
      } : null,
    }, { josephY: 316, maryY: 130, angelY: 212 }, { walk: () => ({ pace: 40, max: 4 }), wind: 0.5 });
  }

  D.scene({
    id: 'emmanuel',
    textArea: 'top',
    verses: {
      '1:1': 'At sunrise Abraham walks out from under his oak, staff in hand, and looks down a long road.',
      '1:2': 'The staff goes from Abraham to Isaac, and from Isaac to Jacob, while Jacob’s twelve sons gather behind.',
      '1:3': 'Judah and Tamar watch their twin boys run ahead, where Hezron and Ram already walk.',
      '1:4': 'Amminadab, Nahshon and Salmon lead their people on, toward fields of ripe barley.',
      '1:5': 'Among the sheaves Boaz takes the staff, and Ruth holds their newborn son, Obed.',
      '1:6': 'Below Jerusalem Jesse’s son David is crowned, and the boy Solomon runs to him.',
      '1:7': 'The crown passes down from Solomon: to Rehoboam, to Abijah, to Asa.',
      '1:8': 'King follows king on the road below the city wall: Jehoshaphat, Joram, Uzziah.',
      '1:9': 'The light grows long. Ahaz turns his back, and his son Hezekiah kneels and looks up.',
      '1:10': 'After Manasseh and Amon the crown is set on Josiah, who is still a child.',
      '1:11': 'Under a red sky Jeconiah and his brothers are led out of the city, toward Babylon.',
      '1:12': 'Jeconiah sits by the river of Babylon. His grandson Zerubbabel takes the staff and sets out.',
      '1:13': 'On a clear morning Zerubbabel brings the people home, among green hills and olive trees.',
      '1:14': 'Quiet men whom nobody remembers hand the staff on: Azor, Zadok, Achim, Eliud.',
      '1:15': 'Evening comes near Nazareth, and the staff reaches Matthan, and then his son Jacob.',
      '1:16': 'Jacob gives the staff to Joseph, and Mary comes from the house to stand beside him.',
      '1:17': 'The whole road is seen on one hillside, and fourteen, fourteen and fourteen generations appear along it.',
      '1:18': 'At dusk Mary comes to Joseph in the yard, her hand on her belly, and he lays down his work.',
      '1:19': 'Mary goes away. Joseph sits under the fig tree by night, his head bowed, turning it over.',
      '1:20': 'Joseph falls asleep, and an angel of the Lord stands over him, shining in his dream.',
      '1:21': 'The angel lifts a hand to the stars, and the light grows as he gives the child’s name.',
      '1:22': 'Long before, on the same hillside, the prophet Isaiah stops and lifts his hand toward the night.',
      '1:23': 'What he spoke of appears in golden light: a young woman with a son in her arms, God with us.',
      '1:24': 'The sun rises. Joseph gets up, goes to meet Mary, and takes her hand.',
      '1:25': 'At the end of the long road Mary lays her newborn son in Joseph’s arms, and he calls him Jesus.',
    },
    setup(k) { return { mem: {}, ...paintLayers(k) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, SKY_OF[n], where === 'hill' ? 130 : 168, 2.4);
      f.haze = 0.08; f.wash = 0.45;
      ({ road, hill, yard })[where](f, s, A, t, v, n);
    },
    post(f, s) {
      const t = s.now, n = num(s.cur), where = placeOf(n);
      if (where === 'road') D.haze(f, t, 172, 200, n === 11 ? 0xf09060 : 0xfcecd0, n === 11 ? 0.24 : 0.12, 6);
      if (where === 'hill' && n !== 17) D.haze(f, t, 96, 130, 0xb0a0c8, 0.14, 4);
      if (n === 23) D.shaft(f, t, 366, 184, s.track('shaft', s.vt > 0.8 ? 0.6 : 0, 2), { spread: 34, lean: 30, color: 0xfcdc98 });
      if (n === 20 || n === 21) D.shaft(f, t, 212, 232, s.track('dream', n === 21 ? 0.7 : s.vt > 1.6 ? 0.5 : 0, 2), { spread: 30, lean: 30, color: 0xfcecc0 });
    },
  });
})(globalThis.Diorama);
