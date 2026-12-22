// Matthew 4: the temptation, and the first disciples. Three places: the Judaean waste, whose mountain the camera climbs until the
// kingdoms of the world lie below; the pinnacle of the temple over the Kidron; and the sea of Galilee under Hermon.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, cols.length - 1)];
  const smooth = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

  const SKIES = {
    heat: { cols: [0x3c84bc, 0x74aecc, 0xb4d0cc, 0xf0deb4, 0xfcecc4], amb: [1, 0.96, 0.86] },
    night: { cols: [0x0c1434, 0x18244c, 0x2c3864, 0x4c4c78, 0x74648c], amb: [0.48, 0.52, 0.74] },
    amber: { cols: [0x5c4878, 0xa46478, 0xe08c64, 0xf8b868, 0xfce0a0], amb: [1, 0.84, 0.7] },
    noon: { cols: [0x1c60a8, 0x3484c0, 0x58a4d0, 0x90c8d8, 0xd8ecdc], amb: [1, 1, 0.95] },
    glory: { cols: [0x3c2c6c, 0x844880, 0xd86c70, 0xf8a858, 0xfce08c], amb: [1, 0.84, 0.72] },
    stern: { cols: [0x202848, 0x3c4468, 0x64648c, 0x9c8898, 0xd0b0a0], amb: [0.72, 0.7, 0.82] },
    dawn: { cols: [0x4470ac, 0x84a4cc, 0xdcbccc, 0xfcd4ac, 0xfff0c8], amb: [1, 0.95, 0.88] },
    gloom: { cols: [0x101c40, 0x1c3058, 0x344c74, 0x546488, 0x80809c], amb: [0.5, 0.56, 0.76] },
    grey: { cols: [0x203460, 0x3c5480, 0x68789c, 0x9c98ac, 0xd0aca8], amb: [0.62, 0.64, 0.8] },
    sunrise: { cols: [0x40508c, 0x8c74a4, 0xe8908c, 0xfcc07c, 0xfff0b0], amb: [1, 0.88, 0.76] },
    fresh: { cols: [0x2c7cc0, 0x5ca8d4, 0x9cd0dc, 0xd8ecd4, 0xfcf4d0], amb: [1, 1, 0.96] },
    gold: { cols: [0x4870a4, 0x8c9cb8, 0xdcb8a4, 0xf8cc88, 0xfce8a8], amb: [1, 0.92, 0.78] },
  };
  // the forty days and nights go over him, 1.6 seconds each, and rest in the last night
  const DAYS = (v) => Math.min(v / 1.6, 5.5);
  const skyOf = (n, v) => {
    if (n === 1) return 'heat';
    if (n === 2) return Math.floor(DAYS(v)) % 2 ? 'night' : 'heat';
    if (n <= 4) return 'amber';
    if (n <= 7) return 'noon';
    if (n <= 9) return 'glory';
    if (n === 10) return 'stern';
    if (n === 11) return 'dawn';
    if (n <= 14) return 'gloom';
    if (n === 15) return 'grey';
    if (n <= 17) return 'sunrise';
    return n <= 22 ? 'fresh' : 'gold';
  };
  const placeOf = (n) => (n >= 5 && n <= 7 ? 'pinnacle' : n <= 11 ? 'waste' : 'lake');
  const HORIZON = { waste: 150, pinnacle: 190, lake: 150 };

  D.PEOPLE.tempter = { ...D.PEOPLE.lot, skin: [0xb4a49c, 0x8c7c80, 0x645868], cloth: [0x64506c, 0x40324c, 0x241c30] };
  D.PEOPLE.zebedee = { ...D.PEOPLE.noah, cloth: [0xb89470, 0x90704f, 0x64503c] };
  const HOOD = [0x54445c, 0x2c2438];

  // ---------------------------------------------------------------- the waste and its mountain, world rows -200 to 270
  const PEAK = -40;
  const crest = (x) => {
    if (x > 772) return PEAK + (x - 772) * 5 + vnoise(x / 5, 1, 7) * 8;
    const u = clamp((x - 280) / 360, 0, 1), bump = Math.sin(u * Math.PI);
    return 206 + (PEAK - 206) * (u * 0.55 + smooth(u) * 0.45) + (vnoise(x / 26, 3, 8) - 0.5) * 26 * bump;
  };
  const wasteAt = (x) => 203 + Math.sin(x / 66) * 6 + Math.sin(x / 23) * 2;
  const LOAVES = [[232, 246], [254, 254], [276, 244], [212, 257], [299, 253]];

  function paintTemple(L, x0, base, w, h) {                         // a pillared front with a gable: Greece and Rome, far off
    const cols = [0xfff4d4, 0xf0d0a0, 0xc89880, 0x8c6078], body = Math.round(h * 0.68);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const up = h - 1 - y, gable = up >= body && Math.abs(x - (w - 1) / 2) > (h - up) * (w / 2) / (h - body);
        if (gable) continue;
        const shaft = up < body - 3 && up > 2;
        const tone = shaft ? (x % 6 < 3 ? (x % 6) * 0.7 : 2.6) : up === body || up === 2 ? 0 : 0.9 + x / w;
        L.put(x0 + x, base - up, pick(cols, tone, x, y));
      }
    }
  }
  function paintPyramid(L, cx, base, half) {
    for (let y = 0; y < half; y++) {
      for (let x = -half + y; x <= half - y; x++) {
        const lit = x < (half - y) * 0.25;
        L.put(cx + x, base - y, pick([0xfff0b8, 0xf0c480, 0xc08870, 0x885c74], (lit ? 0.2 : 2) + (y % 3 === 0 ? 0.6 : 0), x + 60, y));
      }
    }
  }

  function paintWaste(k) {
    const vista = k.layer(660, 200), hills = k.layer(760, 250), mount = k.layer(960, 370), foot = k.layer(800, 270);
    D.paintRange(vista, { ridge: D.ridge(14, 28, 18, 90, 0.4), cols: [0xc4bce0, 0xa09ccc, 0x7c80b4, 0x646898], foot: 0xe0ccd0, grain: 26, light: -1, seed: 14 });
    const river = (y) => 300 + Math.sin(y / 11) * 26 + (y - 46) * 0.5;
    D.paintLand(vista, {
      top: 0, line: (x) => 46 + Math.sin(x / 90) * 2, seed: 15,
      cols: (x, y) => (vnoise(x / 40, y / 7, 16) > 0.5 ? [0xd0cca0, 0xb0bc80, 0x88a464, 0x6c8c58] : [0xecd4a4, 0xe0bc84, 0xc89c6c, 0xa88464]),
      over: (x, y) => {
        const sea = ((x - 470) / 130) ** 2 + ((y - 66) / 8) ** 2;
        if (sea < 1) return y < 61 ? 0xe8ecdc : Math.sin(x / 5 + y * 3) > 0.5 ? 0x8cc4cc : 0x5c98b4;
        return Math.abs(x - river(y)) < 1 + (y - 46) * 0.05 ? 0xb4dce0 : null;
      },
      marks: [['grass', 5, [0xd8d098, 0x94a060, 0x64784c]]],
    });
    const cities = [0, 1, 2, 3, 4].map(() => k.layer(660, 200));     // each kingdom lights in its turn
    const stone = [0xfff0c0, 0xf0c88c, 0xc89074, 0x8c6070];
    paintPyramid(cities[0], 128, 60, 24);
    paintPyramid(cities[0], 162, 62, 17);
    paintPyramid(cities[0], 104, 63, 11);
    D.paintZiggurat(cities[1], 402, 62, { w: 62, h: 32, cols: stone });
    paintTemple(cities[2], 486, 76, 52, 34);
    paintTemple(cities[2], 464, 80, 24, 18);
    D.paintCityWall(cities[3], 376, 458, 104, { h: 14, cols: stone, door: null });
    paintTemple(cities[3], 396, 91, 38, 26);
    for (const [x, tall] of [[384, 28], [440, 34], [449, 22]]) {
      for (let y = 0; y < tall; y++) for (let i = 0; i < 5; i++) cities[3].put(x + i, 92 - y, y > tall - 3 ? 0xfff4c0 : stone[i < 2 ? 0 : i < 4 ? 1 : 2]);
    }
    paintTemple(cities[4], 512, 112, 42, 24);
    D.paintCityWall(cities[4], 496, 566, 124, { h: 13, cols: stone, door: null });

    D.paintRange(hills, { ridge: D.ridge(23, 40, 24, 74, 0.5), cols: [0xfce4bc, 0xecbc98, 0xc08c84, 0x885f74], foot: 0xe8c8a0, strata: 8, grain: 20, light: -1, seed: 23 });
    D.paintRange(mount, { ridge: (x) => crest(x - 40) + 60, cols: [0xfce0b0, 0xe8b488, 0xb87c70, 0x7c5064], foot: 0xe4b890, strata: 11, grain: 18, light: -1, seed: 24 });
    for (let lx = 0; lx < 960; lx++) {                              // the worn top of the ridge
      const x = lx - 40, y0 = Math.round(crest(x) + 60);
      if (x < 280 || x > 778) continue;
      for (let j = 0; j < 6; j++) mount.put(lx, y0 + j, j === 0 ? 0xfff0cc : pick([0xf4d4a4, 0xdcb088, 0xb48470], j * 0.4 + vnoise(x / 6, j, 9), lx, j));
    }
    D.paintLand(foot, {
      top: 0, line: (x) => wasteAt(x - 40), seed: 25,
      cols: (x, y) => (vnoise(x / 46, y / 10, 26) > 0.55 ? [0xfcecc8, 0xf0d8ac, 0xd8b48c, 0xb48c74] : [0xf4d4a4, 0xe4b88c, 0xc89874, 0xa07464]),
      marks: [['stone', 8, [0xfff4dc, 0xd0a88c, 0x886468]], ['crack', 3, [0xe8c49c, 0xb08870, 0x8c6860]], ['grass', 2, [0xd8cc88, 0xa89c60, 0x706848]]],
    });
    const loaf = k.layer(22, 12), rock = k.layer(22, 12);
    for (let x = -9; x <= 9; x++) {
      const up = 9 * Math.sqrt(1 - (x / 9.6) ** 2);
      for (let y = 0; y < up; y++) {
        const tone = 0.3 + (x + 9) / 10 + (1 - y / 9) * 1.3, cut = y > 4 && (x + y + 20) % 6 === 0;
        rock.put(11 + x, 11 - y, pick([0xf4e4cc, 0xd0b8a4, 0xa48c84, 0x74626c], tone + (vnoise(x / 3, y / 2, 5) - 0.5), x + 20, y));
        loaf.glow(11 + x, 11 - y, D.rgb(cut ? 0xfff0c0 : pick([0xf8cc74, 0xe0a04c, 0xb87034, 0x844824], tone, x + 20, y)), 1);
      }
    }
    const scrub = [[56, 214, 'broom', 1], [402, 222, 'thorn', 1.1], [462, 262, 'broom', 1.4], [12, 266, 'thorn', 1.3]]
      .map(([x, y, kind, size], i) => ({ x, y, L: D.paintPlant(k, kind, 70 + i, size) }));
    return { vista, cities, hills, mount, foot, loaf, rock, scrub };
  }

  function waste(f, s, A, t, v, n) {
    const high = n >= 8;
    f.camera(s.track('wasteX', high ? 500 : n === 1 ? 0 : 24, 3), s.track('wasteY', high ? -200 : 0, 3));
    if (n === 2) {
      const d = DAYS(v), u = d % 1, x = 30 + u * 330, y = 150 - Math.sin(u * Math.PI) * 104;
      if (Math.floor(d) % 2) { D.overcast(f); D.moon(f, x, y, 0.4 + d * 0.08, 8); } else D.shine(f, x, y, { r: 10, halo: 90 });
    } else if (n === 10) D.overcast(f);
    else D.shine(f, n === 1 ? 110 : n <= 4 ? 70 : n === 11 ? 440 : 400, s.track('wasteSun', n === 1 ? 46 : n <= 4 ? 98 : n === 11 ? 78 : 92, 3), { r: 11, halo: 130 });
    const stars = s.track('wasteStars', n === 2 && Math.floor(DAYS(v)) % 2 ? 1 : n === 10 ? 0.3 : 0, 0.9);
    if (stars > 0.02) D.drawStars(f, t, A.stars, stars);

    f.layer(A.vista, 0.12, { x: -20, y: 76 });
    const glory = s.track('glory', n === 8 && v > 1.6 ? 1 : n === 9 ? 1.15 : 0, n === 10 ? 1.6 : 3.4);
    A.cities.forEach((L, i) => {
      const show = clamp(glory * 2.2 - i * 0.28, 0, 1);
      if (show > 0.01) f.layer(L, 0.12, { x: -20, y: 76, reveal: show });
    });
    if (glory > 0.05) {
      for (const [x, y, r] of [[128, 50, 50], [402, 44, 60], [512, 62, 60], [418, 88, 56], [532, 104, 50]]) f.light(x - 20, y + 76, r, glory * (0.55 + Math.sin(t * 1.4 + x) * 0.12), 0.12);
      const G = f.at(0.12);
      for (let i = 0; i < 90; i++) {                               // gold winking in the streets and on the roofs
        const [cx, cy] = [[128, 58], [402, 58], [506, 74], [418, 98], [532, 118]][i % 5];
        if (Math.sin(t * 2.2 + i * 2.1) > 0.35 && glory > 0.8) G.glow(cx - 20 + Math.round((h2(i, 41) - 0.5) * 66), cy + 76 - Math.round(h2(i, 42) * 12), [1, 0.88, 0.5], 1.1);
      }
    }
    f.layer(A.hills, 0.35, { x: -40, y: 116 });
    const P = f.at(1);
    D.flock(f.at(0.1), t, 4, high ? 80 : 104, 0x6c5468);
    f.layer(A.mount, 1, { x: -40, y: -60 });

    if (!high) {
      f.layer(A.foot, 1, { x: -40 });
      for (const { x, y, L } of A.scrub) D.place(f, L, x, y);
      D.windGrass(P, t, [-10, 530, 214, 268], [0xf0dc9c, 0xa8945c], { count: 80, seed: 28 });
      const bread = s.track('bread', n === 3 && v > 2 ? 1 : 0, 1.6);
      for (const [x, y] of LOAVES) {
        D.place(f, A.rock, x, y);
        if (bread > 0.02) { f.layer(A.loaf, 1, { x: x - 11, y: y - 11, reveal: bread }); f.light(x, y - 5, 26, bread * 0.6, 1); }
      }
      D.drawCast(f, s, A.mem, {
        wjesus: {
          person: 'jesus', scale: 2, x: n === 1 ? 168 : 172, y: 238, dir: 1, pose: n === 2 ? 'sit' : 'stand',
          look: n === 2 ? (v % 6 > 3 ? 'down' : 'ahead') : n === 4 && v > 0.8 ? 'up' : n === 3 && v > 2.6 ? 'down' : 'ahead',
          hand: n === 4 && v > 1.4 ? [8, -19] : n === 3 ? [4, -13] : null,
        },
        ...(n >= 3 ? { wtempter: { person: 'tempter', turban: HOOD, scale: 2, x: n === 4 && v > 2.4 ? 364 : 330, y: 236, dir: -1, backward: n === 4, look: n === 3 && v > 2 ? 'down' : 'ahead', hand: n === 3 && v > 1.6 ? [9, -11] : null } } : {}),
      }, { wjesus: -24, wtempter: 430 }, { walk: () => ({ pace: 52, max: 3.6 }), wind: 1 });
      f.light(172, 206, 70, s.track('word', n === 4 && v > 1 ? 0.8 : 0.15, 2), 1);
      return;
    }
    const at = D.drawCast(f, s, A.mem, {
      hjesus: {
        person: 'jesus', x: n === 11 ? 732 : 740, dir: n <= 8 ? 1 : n === 11 ? 1 : -1, pose: n === 11 && v > 1 ? 'sit' : 'stand',
        hand: n === 10 && v > 0.5 ? [9, -18] : n === 11 && v > 2.8 ? [7, -12] : null, look: n === 9 && v > 2 ? 'up' : 'ahead',
      },
      htempter: {
        person: 'tempter', turban: HOOD, x: n <= 9 ? 712 : n === 10 ? (v > 1.4 ? 668 : 712) : 460, dir: 1, backward: n === 10,
        hand: n === 8 ? [9, Math.round(-17 + Math.sin(t * 1.3) * 3)] : n === 9 && v > 1 ? [8, Math.round(-8 + Math.sin(t * 1.6) * 2)] : null, look: n === 9 ? 'down' : 'ahead',
      },
      ...(n === 11 && v > 1.2 ? {
        hangel1: { person: 'angel', cloth: [0xffffff, 0xfcf0cc, 0xe0c48c], x: 712, dir: 1, held: (Q, x, y, dir) => D.drawVessel(Q, x + dir * 3, y, 4, 1) },
        hangel2: { person: 'angel2', cloth: [0xffffff, 0xfcf0cc, 0xe0c48c], x: 756, dir: -1, pose: 'kneel', hand: [7, -12] },
      } : {}),
    }, { hjesus: 740, htempter: 712, hangel1: 700, hangel2: 764 }, { feet: (x) => Math.round(crest(x)) + 3, walk: () => ({ pace: 50, max: 3.4 }), wind: 1 });
    f.light(738, PEAK - 14, 60, n === 11 ? 0.7 : 0.4, 1);
    if (at.htempter) f.light(at.htempter.x - 10, at.htempter.y - 16, 30, 0.3, 1);
  }

  // ---------------------------------------------------------------- the pinnacle, over the Kidron
  const WALL = 128, TURRET = 118, CORNER = 250;
  const wallFeet = (x) => Math.round(WALL - (WALL - TURRET) * clamp((x - 172) / 30, 0, 1));
  const olivet = (x) => 172 - 34 * smooth((x - 200) / 260) + Math.sin(x / 37) * 3;
  const road = (y) => 318 + (y - 150) * 0.5 + Math.sin(y / 13) * 26;

  function paintPinnacle(k) {
    const hills = k.layer(620, 90), hill = k.layer(620, 310), wall = k.layer(340, 310);
    D.paintRange(hills, { ridge: D.ridge(31, 32, 14, 100, 0.35), cols: [0xb8c8e0, 0x98acd0, 0x7c90bc, 0x687ca8], foot: 0xc8d4d8, grain: 26, light: -1, seed: 31 });
    D.paintLand(hill, {
      top: 0, line: (x) => olivet(x - 40), seed: 32,
      cols: (x, y) => (vnoise(x / 38, y / 9, 33) > 0.56 ? [0xe8dca0, 0xd8c484, 0xbca06c] : [0xb8cc80, 0x90b060, 0x6c9450, 0x507844]),
      over: (lx, y) => (Math.abs(lx - 40 - road(y)) < 1.5 + (y - 140) * 0.02 ? 0xf8e4b8 : (y + Math.round(Math.sin(lx / 40) * 5)) % 19 === 0 && h2(lx >> 2, y) > 0.25 ? 0xf0e0bc : null),
      marks: [['grass', 9, [0xdce498, 0x88a858, 0x507444]], ['stone', 2, [0xfcf0d8, 0xb8a890, 0x7c7468]]],
    });
    const silver = [0xc4d0a4, 0x98ac80, 0x6c886c, 0x4c6c58, 0x385448];
    const olives = Array.from({ length: 34 }, (_, i) => [262 + Math.round(h2(i, 51) * 280), h2(i, 52)])
      .map(([x, u]) => ({ x, y: Math.round(olivet(x) + 5 + u * u * 120) })).filter(({ x, y }) => Math.abs(x - road(y)) > 12).sort((a, b) => a.y - b.y);
    olives.forEach(({ x, y }, i) => {
      const L = D.paintPlant(k, i % 9 === 4 ? 'cypress' : 'oak', 130 + i, i % 9 === 4 ? 0.4 : 0.16 + (y - 140) * 0.0014, i % 9 === 4 ? undefined : silver);
      for (let d = -L.w * 0.3; d < L.w * 0.4; d++) hill.put(Math.round(x + 40 + d), y + 1, 0x4c6c48);
      D.stamp(hill, L, Math.round(x + 40 - L.w / 2), y - L.h + 1);
    });

    const white = [0xfffaf0, 0xf0e4d4, 0xd4c0b8, 0xa890a0], honey = [0xfcecc8, 0xecd0a0, 0xd0a880, 0xa07c70, 0x745868];
    for (let y = 48; y < WALL; y++) {                              // the house of the Lord, white and gold, layer x is world x + 40
      for (let x = 0; x < 104; x++) {
        const lx = 56 + x, post = x > 6 && x < 97 && [0, 1, 2, 3, 4, 5].includes((x - 8) % 22), door = x > 41 && x < 62 && y > 78;
        if (y < 52 && x % 6 > 1) continue;
        const gold = y < 55 || y === 64 || y === 65 || x < 2 || x > 101;
        const doorway = x < 44 || x > 59 || y < 81 ? 0xecbc58 : (x + (y >> 1)) % 7 === 0 ? 0xa84c58 : 0x74385c;
        const tone = post && y > 68 ? ((x - 8) % 22) * 0.4 : 1.1 + x / 120 + (y % 9 === 0 ? 0.7 : 0);
        wall.put(lx, y, door ? doorway : gold ? (y < 53 || y === 64 ? 0xfff0a8 : 0xe4b050) : pick(white, tone, lx, y));
      }
    }
    for (let lx = 0; lx < 40 + CORNER + 14; lx++) {                // Herod's great wall, falling out of sight
      const x = lx - 40, end = x >= CORNER, top = x > 202 ? TURRET : wallFeet(x);
      for (let y = top; y < 310; y++) {
        const row = Math.floor((y - TURRET) / 13), inRow = (y - TURRET) % 13, wide = 30, inBlock = (lx + (row % 2) * 15) % wide;
        const block = Math.floor((lx + (row % 2) * 15) / wide);
        let tone = 0.7 + (h2(block, row) - 0.5) * 0.9 + (vnoise(lx / 7, y / 4, 34) - 0.5) + (y - TURRET) / 190;
        if (inRow === 0 || inBlock === 0) tone += 1.5;
        else if (inRow === 1 || inBlock === 1) tone -= 0.6;
        if (end) tone += 1.5;
        const cornice = y - top;
        wall.put(lx, y, cornice === 0 ? 0xfffaE0 : cornice < 3 ? 0xf4dcac : cornice === 3 ? 0xa07c70 : pick(honey, tone, lx, y));
      }
      if (x < 160 && lx % 14 < 9) for (let j = 1; j <= 6; j++) wall.put(lx, WALL - j, j === 6 ? 0xfffae0 : lx % 14 > 6 ? 0xc8a07c : 0xecd0a0);
    }
    for (const [x, y] of [[62, 190], [148, 222], [206, 176], [100, 252], [232, 238]]) { // caper bushes rooted in the joints
      for (let i = 0; i < 46; i++) {
        const dx = (h2(i, x) - 0.5) * 16, dy = h2(i, x + 1) * 12;
        if (Math.abs(dx) < 8 - dy * 0.5) wall.put(Math.round(x + 40 + dx), Math.round(y + dy), i % 5 === 0 ? 0xc4d080 : i % 2 ? 0x7c9c54 : 0x4c7048);
      }
    }
    const clouds = k.layer(900, 70);
    D.paintCloud(clouds, 'cumulus', 58, [0xfffcf0, 0xf0ecec, 0xc8d4e4, 0xa0b4d0], 0.45);
    return { phills: hills, olivet: hill, wall, pclouds: clouds };
  }

  function pinnacle(f, s, A, t, v, n) {
    f.camera(s.track('pinX', n === 6 ? 34 : 6, 3), s.track('pinY', n === 6 ? 18 : 0, 3));
    D.shine(f, 404, 40, { r: 9, halo: 90 });
    D.drift(f, t, A.pclouds, 0.1, 3, { y: 84 });
    f.layer(A.phills, 0.2, { x: -40, y: 118 });
    f.layer(A.olivet, 0.8, { x: -40 });
    const Q = f.at(0.8);
    for (let i = 0; i < 16; i++) {                                 // travellers on the road, very small
      const y = 156 + ((h2(i, 61) * 110 + t * (i % 2 ? 1.6 : -1.6)) % 110 + 110) % 110, x = Math.round(road(y));
      Q.rect(x, Math.round(y) - 3, 2, 3, [0xb84c48, 0x3c6498, 0xf4ecdc, 0x74507c][i % 4]);
      Q.put(x, Math.round(y) - 4, 0x5c3c30);
    }
    D.flock(Q, t, 7, 176, 0xfcf8ec);
    const borne = s.track('borne', n === 6 && v > 1.4 ? 1 : 0, 1.8);
    if (borne > 0.02) {
      [[316, 226, 'angel'], [362, 238, 'angel2'], [410, 222, 'angel']].forEach(([x, y, who], i) => {
        const row = Math.round(y + Math.sin(t * 1.1 + i) * 2);
        f.light(x, row - 30, 60, borne * 0.7, 1);
        D.person(D.scaled(f.at(1, { reveal: borne * 0.85, shadow: false }), x, row, 2), x, row, {
          who, figure: 'vision', dir: -1, look: 'up', cloth: [0xffffff, 0xfcf0cc, 0xe0c48c], hand: [8, -20], wind: Math.sin(t + i),
        });
      });
    }
    f.layer(A.wall, 1, { x: -40 });
    const P = f.at(1);
    if (n === 6) {                                                 // a chip of stone goes over the edge, and takes long to fall
      const fall = (v % 3.2) / 2.2, y = TURRET + fall * fall * 170;
      if (fall < 1) { P.rect(CORNER + 16 + fall * 8, y, 3, 3, 0xfff0cc); P.put(CORNER + 18 + fall * 8, y + 2, 0x8c6c64); }
    }
    D.drawCast(f, s, A.mem, {
      pjesus: { person: 'jesus', x: n === 6 ? 246 : 240, dir: n === 7 ? -1 : 1, look: n === 6 ? 'down' : 'ahead', hand: n === 7 && v > 0.7 ? [8, -17] : null },
      ptempter: { person: 'tempter', turban: HOOD, x: n === 7 && v > 1.6 ? 186 : 218, dir: 1, backward: n === 7, look: n === 6 ? 'down' : 'ahead', hand: n === 6 && v > 0.6 ? [9, Math.round(-11 + Math.sin(t * 2) * 2)] : n === 5 && v > 3 ? [7, -14] : null },
    }, { pjesus: 176, ptempter: 146 }, { feet: wallFeet, walk: () => ({ pace: 30, max: 3.4 }), wind: 1 });
  }

  // ---------------------------------------------------------------- the sea of Galilee
  const BOAT = 590, FLOAT = 208, HALF = 80;
  const shore = (x) => 208 + 5 * Math.sin(x / 70) - 38 * smooth((210 - x) / 190);
  const pathAt = (x) => 243 + Math.sin(x / 62) * 5;
  const rail = (dx) => -21 - 20 * Math.abs(dx / HALF) ** 2.8 - (dx < 0 ? 5 * (dx / HALF) ** 2 : 0);
  const keel = (dx) => 11 - 27 * Math.abs(dx / HALF) ** 4;

  function paintLake(k) {
    const hermon = k.layer(620, 112), golan = k.layer(720, 64), land = k.layer(860, 270), town = k.layer(230, 110), hull = k.layer(HALF * 2 + 6, 64), mast = k.layer(110, 100);
    const rough = D.ridge(71, 0, 12, 34, 0.5);
    D.paintRange(hermon, { ridge: (x) => clamp(26 + Math.abs(x - 330) ** 1.12 * 0.16 + rough(x), 8, 104), cols: [0xc8d0ec, 0xa0acd8, 0x7c88bc, 0x646ca0], foot: 0xc8ccd8, snow: 26, grain: 24, light: 1, seed: 71 });
    D.paintRange(golan, { ridge: D.ridge(72, 26, 15, 96, 0.4), cols: [0xc0cc98, 0x94ac88, 0x6c8c80, 0x506c74], foot: 0xb8c8a8, grain: 18, light: 1, seed: 72 });
    D.paintLand(land, {
      top: 0, line: (x) => shore(x - 40), seed: 73, cols: [0xd0dc84, 0xa4c464, 0x7ca850, 0x588c44, 0x40703c],
      over: (lx, y) => {
        const x = lx - 40, in_ = y - shore(x), sand = x > 130 ? 13 + vnoise(x / 18, 2, 74) * 7 : 3;
        if (in_ < 2) return 0xf4fcec;
        if (in_ < sand) return vnoise(x / 5, y / 2, 75) > 0.72 ? 0x9c8c88 : pick([0xfcecc4, 0xecd0a0, 0xd4b088], in_ / 9, lx, y);
        return D.trail(x, y, pathAt(x), 5, [0xf4dcac, 0xd4b080], 76);
      },
      marks: [['grass', 15, [0xe8f0a0, 0x94b858, 0x487840]], ['stone', 3, [0xb8b0b0, 0x7c747c, 0x504c5c]], ['grass', 4, [0xfff0a0, 0xe87870, 0x8c4450]]],
    });
    D.paintTown(town, { rise: (x) => 34 - x * 0.09, rows: 3, seed: 77, cols: [0xd4c4b4, 0xa89890, 0x7c7078, 0x54505c], haze: 0.15, x0: 6, x1: 190, lit: 0.45 });
    const wood = [0xc89c70, 0xa47850, 0x80583c, 0x5e4030, 0x402c26];
    for (let dx = -HALF; dx <= HALF; dx++) {
      const top = rail(dx), bottom = keel(dx);
      for (let y = Math.round(top); y <= bottom; y++) {
        const u = (y - top) / Math.max(1, bottom - top), strake = Math.floor(u * 5), seam = u * 5 - strake;
        let tone = 0.5 + u * 2.6 + (vnoise(dx / 12 + strake * 9, strake, 5) - 0.5) * 1.2;
        if (seam < 0.2) tone += 1.1;
        if ((dx + strake * 29 + 300) % 47 === 0) tone += 1.2;
        hull.put(HALF + 3 + dx, 48 + y, y - top < 1 ? 0xf0cc98 : y - top < 3 ? 0xb48a60 : pick(wood, tone, dx + 200, y + 60));
      }
    }
    for (let y = 4; y < 98; y++) for (let i = 0; i < 4; i++) mast.put(53 + i, y, wood[i]);
    for (let x = 8; x < 102; x++) {                                // the yard, and the sail furled along it
      const y = Math.round(20 - (x - 55) * 0.1), fat = 4 + Math.round(Math.abs(Math.sin(x / 7)) * 3);
      for (let j = 0; j < fat; j++) mast.put(x, y + j, x % 22 < 2 ? 0x80583c : pick([0xfcf0d4, 0xe4d0ac, 0xb89c88], j * 0.6, x, j));
      mast.put(x, y - 1, 0x80583c);
    }
    const trees = [[222, 218, 'date', 0.8, 81], [-8, 236, 'oak', 0.8, 82], [452, 226, 'tamarisk', 0.7, 83], [716, 238, 'oak', 0.9, 84], [762, 226, 'date', 0.8, 85]]
      .map(([x, y, kind, size, seed]) => ({ x, y, L: D.paintPlant(k, kind, seed, size) }));
    const clouds = k.layer(900, 70);
    D.paintCloud(clouds, 'cumulus', 88, [0xfffaf0, 0xf4e4dc, 0xd4c8d4, 0xa8acc8], 0.4);
    return { hermon, golan, land, town, hull, mast, trees, lclouds: clouds };
  }

  // A round casting net: gathered, thrown, open on the water, drawn in; u is 0 to 1 through the throw
  function drawNet(P, hx, hy, u) {
    const out = smooth((u - 0.15) / 0.22) * (1 - smooth((u - 0.78) / 0.2)), open = smooth((u - 0.18) / 0.22) * (1 - smooth((u - 0.7) / 0.22));
    const cx = hx + 6 + out * 62, cy = hy + out * (190 - hy) - Math.sin(clamp((u - 0.15) / 0.22, 0, 1) * Math.PI) * 26, rx = 4 + open * 27, ry = 5 + open * 5;
    for (let y = -Math.ceil(ry); y <= ry; y++) {
      for (let x = -Math.ceil(rx); x <= rx; x++) {
        const d = (x / rx) ** 2 + (y / ry) ** 2;
        if (d > 1) continue;
        const rim = d > 0.8;
        if (rim || (x + y * 2 + 200) % 5 === 0 || (x - y * 2 + 200) % 5 === 0) P.put(Math.round(cx + x), Math.round(cy + y), rim ? 0x6c4c3c : 0xfcf0cc);
      }
    }
    P.line(hx, hy, Math.round(cx - rx * 0.6), Math.round(cy), 0xe8d4a8);
  }
  function drawHeap(P, x, y, half, tall) {                          // a net lying in folds
    for (let dx = -half; dx <= half; dx++) {
      const up = tall * (1 - (dx / half) ** 2) * (0.75 + vnoise(dx / 5, 2, 91) * 0.5);
      for (let j = 0; j < up; j++) P.put(x + dx, y - j, (dx + j * 2 + 100) % 5 === 0 ? 0x80604c : (dx - j + 100) % 4 === 0 ? 0xfcecc8 : 0xc8a880);
    }
  }

  const CAM = { 12: 0, 13: 10, 14: 40, 15: 70, 16: 60, 17: 50, 18: 120, 19: 120, 20: 160, 21: 250, 22: 236, 23: 130, 24: 130, 25: 60 };
  const SUN = (n) => (n <= 14 ? 178 : n === 15 ? 160 : n === 16 ? 104 : n === 17 ? 92 : n <= 22 ? 46 : 84);

  function peopleOf(n, v, t, u) {
    const mend = Math.round(Math.sin(t * 3) * 2), called = n > 20;
    const X = { 12: 86, 13: 160, 14: 172, 15: 176, 16: 176, 17: 180, 18: 236, 19: 250, 20: 392, 21: 470, 22: 440, 23: 330, 24: 330, 25: 216 }[n];
    const cast = {
      ljesus: {
        person: 'jesus', scale: 2, x: X, dir: n === 25 ? -1 : 1, hold: n <= 13 ? 'staff' : undefined,
        hand: n === 17 && v > 0.6 ? [8, -19] : (n === 19 || n === 21) && v > (n === 21 ? 2.2 : 0.6) ? [9, -16] : n === 23 || n === 24 ? [9, v > 1.6 ? -12 : -15] : null,
        look: n === 14 ? 'down' : n === 24 && v > 1.6 ? 'down' : 'ahead',
      },
    };
    if (n >= 18) {
      const gone = n > 20 || (n === 20 && v > 0.9);
      const px = n <= 20 ? (gone ? 346 : 336) : { 21: 420, 22: 392, 23: 272, 24: 272, 25: 268 }[n], ax = n <= 20 ? (gone ? 308 : 300) : { 21: 384, 22: 356, 23: 238, 24: 238, 25: 302 }[n];
      const heed = n === 19 && v > 1;
      cast.lpeter = { person: 'peter', scale: 2, x: px, dir: heed ? -1 : n === 25 ? -1 : 1, hand: n === 18 ? (u < 0.15 ? [4, -14] : u < 0.45 ? [9, -19] : [8, -13]) : heed && v > 2.4 ? [4, -15] : null };
      cast.landrew = { person: 'andrew', scale: 2, x: ax, dir: heed ? -1 : n === 25 ? -1 : 1, hand: n === 18 ? [7, -11 + mend] : null };
    }
    if (n >= 20) {
      const out = n > 22 || (n === 22 && v > 0.8);
      cast.ljames = { person: 'james', scale: 2, x: n >= 23 ? { 23: 206, 24: 206, 25: 336 }[n] : out ? 494 : 550, dir: n === 25 ? -1 : n > 22 ? 1 : -1, hand: out || (called && v > 3) ? null : [7, -14 + mend] };
      cast.ljohn = { person: 'john', scale: 2, x: n >= 23 ? { 23: 176, 24: 176, 25: 368 }[n] : out ? 530 : 584, dir: n === 25 ? -1 : n > 22 ? 1 : -1, hand: out || (called && v > 3) ? null : [7, -14 - mend] };
      cast.lzebedee = { person: 'zebedee', scale: 2, x: 628, y: FLOAT - 3, dir: -1, look: n === 22 && v > 1.5 ? 'ahead' : 'down', hand: n === 22 && v > 1.5 ? [4, -15] : [7, -14 + mend] };
    }
    return cast;
  }

  function lake(f, s, A, t, v, n) {
    const cam = s.track('lakeX', CAM[n], 3.6), sun = s.track('lakeSun', SUN(n), 3.4), day = s.track('lakeDay', n >= 16 ? 1 : 0, 3);
    f.camera(cam);
    if (n >= 15) D.shine(f, 392, sun, { r: 12, halo: n === 16 || n === 17 ? 160 : 110 }); else D.overcast(f);
    const stars = s.track('lakeStars', n <= 14 ? 0.9 : n === 15 ? 0.3 : 0, 2.5);
    if (stars > 0.02) D.drawStars(f, t, A.stars, stars);
    if (day > 0.02) D.drift(f, t, A.lclouds, 0.08, 2, { y: 74, reveal: day });
    f.layer(A.hermon, 0.1, { x: -60, y: 48 });
    f.layer(A.golan, 0.25, { x: -40, y: 100 });
    const water = s.track('lakeWater', (n <= 15 ? [0x8898b8, 0x44608c, 0x2c4470, 0x1c3058] : n <= 17 ? [0xfff0c0, 0xd89c98, 0x7c7ca4, 0x4c6490] : n <= 22 ? [0xf0fcec, 0x74ccd0, 0x3ca0b8, 0x2878a0] : [0xfff4c8, 0x94b8b8, 0x5490a4, 0x38708c]).flatMap((c) => D.rgb(c)), 3);
    D.drawSea(f, t, 150, [0, 3, 6, 9].map((i) => water.slice(i, i + 3)), 0.2);
    const P = f.at(1);
    if (day > 0.05) {                                              // the sun's road over the water
      for (let i = 0; i < 130; i++) {
        const y = 152 + h2(i, 92) * 54, x = cam + 392 + (h2(i, 93) - 0.5) * (14 + (y - 150) * 1.6);
        if (Math.sin(t * 2.2 + i * 1.9) > 0.1 && y < shore(x) - 2) for (let j = 0; j < 4; j++) P.glow(Math.round(x) + j, Math.round(y), [1, 0.9, 0.62], day * (n <= 17 ? 1.1 : 0.9));
      }
    }
    D.flock(P, t, 6, 134, n <= 15 ? 0x9ca8c8 : 0x3c4464);

    const u = (t % 5.2) / 5.2, cast = peopleOf(n, v, t, u), out = n > 22 || (n === 22 && v > 0.8);
    const heave = Math.round(Math.sin(t * 1.2) * 1.2), aside = { james: s.track('jamesOut', out ? 1 : 0, 1.6), john: s.track('johnOut', out ? 1 : 0, 2) };
    const sands = s.track('fishersUp', n > 20 || (n === 20 && v > 0.9) ? 1 : 0, 1.6);
    if (cast.ljames) {
      cast.ljames.y = Math.round(FLOAT - 3 + aside.james * 34);
      cast.ljohn.y = Math.round(FLOAT - 3 + aside.john * 40);
    }
    if (cast.lpeter) {
      cast.lpeter.y = Math.round(222 + sands * 20);
      cast.landrew.y = Math.round(226 + sands * 22);
    }
    const starts = { ljesus: -20, landrew: 300, lpeter: 336, ljames: 550, ljohn: 584, lzebedee: 628 };
    const afloat = (key) => key === 'lzebedee' || (key === 'ljames' && aside.james < 0.4) || (key === 'ljohn' && aside.john < 0.4);
    const some = (want) => Object.fromEntries(Object.entries(starts).filter(([key]) => afloat(key) === want));
    const walk = { feet: (x) => Math.round(pathAt(x)) + 2, walk: () => ({ pace: 48, max: 3.8 }), wind: 0.7 };
    f.layer(A.mast, 1, { x: BOAT - 45, y: FLOAT - 100 + heave });
    D.drawCast(f, s, A.mem, cast, some(true), walk);
    f.layer(A.hull, 1, { x: BOAT - HALF - 3, y: FLOAT - 48 + heave });
    for (let dx = 4; dx < 52; dx++) {                              // the net they mend, hanging over the side
      const long = 12 + Math.sin(dx / 6) * 4;
      for (let j = 0; j < long; j++) if ((dx + j) % 4 === 0 || (dx - j + 60) % 4 === 0) P.put(BOAT + dx, Math.round(FLOAT + rail(dx) + heave + j), j > long - 2 ? 0x503830 : 0xfcf0cc);
    }
    f.layer(A.land, 1, { x: -40 });
    f.layer(A.town, 1, { x: -34, y: 108 });
    const lamps = s.track('lamps', n <= 15 ? 1 : 0, 2.5);
    if (lamps > 0.02) for (const [x, y] of [[24, 190], [78, 196], [128, 198]]) f.light(x, y, 44, lamps * (0.5 + Math.sin(t * 3 + x) * 0.05), 1);
    for (const { x, y, L } of A.trees) D.place(f, L, x, y);
    D.windGrass(P, t, [-10, 760, 226, 268], [0xf0f4a8, 0x88b054], { count: 110, seed: 94, on: (x, y) => y > shore(x) + 22 && Math.abs(y - pathAt(x)) > 7 });

    const cast_ = s.track('netCast', n === 18 || (n === 19 && v < 0.8) ? 1 : 0, 0.8), heap = s.track('netLeft', n > 19 || (n === 19 && v > 0.8) ? 1 : 0, 0.8);
    if (heap > 0.02) drawHeap(f.at(1, { reveal: heap }), 372, 226, 20, 9);
    D.drawCrowd(f, s, A.mem, 'folk', 36, (i) => {
      const idle = D.idle(t, i, i % 2 ? 1 : -1);
      if (n >= 13 && n <= 17) {
        if (i >= 15) return null;
        const x = Math.round([214, 268, 330][i % 3] + (h2(i, 45) - 0.5) * 38), y = Math.round(shore(x) + 9 + h2(i, 46) * 16);
        if (n <= 15) return { x, y, dir: 1, pose: 'sit', look: n === 15 && i % 4 === 0 && v > 1.5 ? 'ahead' : 'down' };
        if (n === 16) return { x, y, dir: 1, pose: v > 1.8 + (i % 5) * 0.4 ? 'stand' : 'sit', look: 'up' };
        return { x, y, ...idle, dir: -1, pose: 'stand' };
      }
      if (n < 23 || i >= { 23: 16, 24: 24, 25: 36 }[n]) return null;
      const knot = [206, 262, 392, 440, 484][i % 5] - (n === 25 ? 90 + (i % 5 > 1 ? 26 : 0) : 0), x = Math.round(knot + (h2(i, 47) - 0.5) * 46);
      return { x, y: Math.round(Math.max(shore(x), 212) + 7 + h2(i, 48) * 14), ...idle, dir: n === 25 ? -1 : x > 330 ? -1 : 1 };
    }, { dur: 3 });

    D.drawCrowd(f, s, A.mem, 'sick', 5, (i) => {                    // those who are brought, and get up well
      if (n < 23 || (n === 23 && i > 0)) return null;
      const healed = n > 23 + (i > 0 ? 1 : 0) || v > 2.4 + (i % 2) * 0.8;
      const x = [376, 424, 456, 492, 520][i], y = [250, 256, 246, 258, 248][i];
      const pose = healed ? 'stand' : ['kneel', 'lie', 'stand', 'sit', 'stand'][i];
      return { x: n === 25 ? x + 6 : x, y, scale: 2, dir: -1, pose, look: healed ? 'up' : 'down', hand: healed && i % 2 === 0 ? [8, -18] : pose === 'stand' ? [5, -12] : null };
    }, { dur: 2.4 });

    const at = D.drawCast(f, s, A.mem, cast, some(false), walk);
    if (cast_ > 0.02 && at.lpeter) drawNet(f.at(1, { reveal: cast_ }).as('net'), Math.round(at.lpeter.x) + 17, 222 - 32, u);
    if (at.ljesus) f.light(at.ljesus.x, at.ljesus.y - 34, 80, n <= 15 ? 0.6 : n >= 23 ? 0.5 : 0.25, 1);
    if (n >= 13 && n <= 17) f.light(270, 206, 130, s.track('greatLight', n === 16 && v > 0.8 ? 1 : n === 17 ? 0.7 : 0.12, 2.6), 1);
  }

  D.scene({
    id: 'fishers',
    textArea: 'top',
    verses: {
      '4:1': 'Jesus walks alone into the wilderness, and the wind goes before him over the bare hills.',
      '4:2': 'Sun and moon wheel over him, day after day and night after night. He sits without food, and is hungry.',
      '4:3': 'A dark stranger comes and points at the stones, and they take on the look of warm bread.',
      '4:4': 'Jesus lifts his eyes and his hand to heaven. The bread is only stone again, and the tempter steps back.',
      '4:5': 'High over Jerusalem they walk out along the temple wall, to the very corner of the pinnacle.',
      '4:6': 'The tempter points down. A chip of stone falls and falls, and angels seem to reach up from the valley.',
      '4:7': 'Jesus turns from the edge to face him. The vision fades, and the tempter draws back.',
      '4:8': 'Up the mountain to its top, and there below, one after another, the kingdoms of the world light up in gold.',
      '4:9': 'The cities glitter. The tempter holds his hand toward the ground: only bow down.',
      '4:10': 'Jesus sends him away. The gold goes out all over the plain, and the tempter backs from him.',
      '4:11': 'Morning comes. The tempter goes off down the mountain, and angels come with food and kneel beside Jesus.',
      '4:12': 'Before daybreak in Galilee, Jesus comes along the lake road with his staff.',
      '4:13': 'He comes down to Capernaum, where lamps burn in the dark stone houses beside the sea.',
      '4:14': 'He stands by the water under the last stars, near people who sit with their heads bowed.',
      '4:15': 'A grey light finds the edges of the land, from snowy Hermon to the hills beyond the lake.',
      '4:16': 'The sun comes up over the water. Light runs across the lake to those who sat in the dark, and they rise.',
      '4:17': 'Jesus lifts his hand and begins to preach, and the people turn to him.',
      '4:18': 'He walks along the shore in the clear morning, where Simon and Andrew are throwing a net into the sea.',
      '4:19': 'He holds out his hand and calls them. They turn from the water to look at him.',
      '4:20': 'The net lies where they dropped it on the sand, and the two brothers follow him.',
      '4:21': 'Farther on, James and John sit in a ship with their father, mending nets, and Jesus calls to them.',
      '4:22': 'They climb out over the side and go after him. Zebedee watches from the ship.',
      '4:23': 'In the gold of the afternoon people gather round Jesus, and one who knelt before him stands up well.',
      '4:24': 'The sick are brought to him from every side, and one after another they are healed.',
      '4:25': 'He sets off along the lake, and a great multitude follows him.',
    },
    setup(k) {
      return { mem: {}, ...paintWaste(k), ...paintPinnacle(k), ...paintLake(k), stars: D.makeStars(170, 520, 150) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n, v), HORIZON[where], n === 2 ? 0.9 : 2.4);
      f.haze = 0.08;
      f.wash = 0.45;
      ({ waste, pinnacle, lake })[where](f, s, A, t, v, n);
    },
    post(f, s) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      if (where === 'waste') {
        D.haze(f, t, n >= 8 ? 196 : 168, n >= 8 ? 232 : 200, n === 2 ? 0xa89cb8 : 0xfcdcac, 0.16, 6);
        const gust = s.track('gust', n === 1 || n === 10 ? 1 : 0.25, 2);
        for (let i = 0; i < 70; i++) {                             // dust, and at first a brighter wind going before him
          const x = (h2(i, 96) * 520 + t * (50 + h2(i, 97) * 60)) % 520 - 20, y = 176 + h2(i, 98) * 80 + Math.sin(x / 40 + i) * 5;
          for (let j = 0; j < 4; j++) f.blend(Math.round(x) - j, Math.round(y), 0xfff4d4, gust * (0.6 - j * 0.13));
        }
        if (n === 4) D.shaft(f, t, 148, 238, s.track('wordShaft', v > 0.8 ? 0.7 : 0, 1.6), { spread: 26, lean: 34, color: 0xfff0c0 });
        if (n === 11) D.shaft(f, t, 232, 166, s.track('angelShaft', v > 0.8 ? 0.6 : 0, 1.8), { spread: 34, lean: 30, color: 0xfff4d0 });
      }
      if (where === 'pinnacle') D.haze(f, t, 214, 262, 0xd8e8f0, 0.2, 5);
      if (where === 'lake') D.haze(f, t, 140, 164, n <= 15 ? 0x8c98b8 : n <= 17 ? 0xfcd0a0 : 0xf8f4e0, 0.18, 4);
    },
  });
})(globalThis.Diorama);
