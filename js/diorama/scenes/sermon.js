// Matthew 5: the blessed come up the hill one by one and sit down round Jesus; a lamp in a house below a lit city;
// and one country road where his sayings are acted out, from a brothers' quarrel to rain on two men's fields.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, cols.length - 1)];
  const smooth = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

  const SKIES = {
    morning: { cols: [0x5c8cc8, 0x8cb4dc, 0xbcd4e0, 0xf0dcc8, 0xfcd0a8], amb: [1, 0.96, 0.9] },
    high: { cols: [0x3c7cc4, 0x68a4d8, 0x98c8e4, 0xc8e4e8, 0xecf4e0], amb: [1.02, 1, 0.94] },
    gold: { cols: [0x5c5490, 0xa06c98, 0xe08c84, 0xfcb870, 0xffe49c], amb: [1, 0.86, 0.74] },
    night: { cols: [0x141838, 0x202850, 0x343c70, 0x545088, 0x806c98], amb: [0.62, 0.58, 0.72] },
    dawn: { cols: [0x5c6cac, 0x9c8cb8, 0xdca4ac, 0xf8c49c, 0xfce4b0], amb: [0.94, 0.86, 0.84] },
    noon: { cols: [0x4888c8, 0x78b0dc, 0xa8d0e4, 0xd4e4dc, 0xf4ecd0], amb: [1, 0.98, 0.92] },
    wrath: { cols: [0x4c3050, 0x844458, 0xb85c50, 0xdc8858, 0xf4b874], amb: [0.92, 0.74, 0.7] },
    dusk: { cols: [0x403c78, 0x74588c, 0xb87090, 0xec9880, 0xfcc888], amb: [0.86, 0.74, 0.78] },
    stars: { cols: [0x181c48, 0x282c64, 0x444484, 0x746098, 0xb47c98], amb: [0.7, 0.66, 0.82] },
    late: { cols: [0x4c74a8, 0x84a0bc, 0xc4c0b0, 0xf0d09c, 0xfcdc94], amb: [1, 0.92, 0.8] },
    shower: { cols: [0x6478a0, 0x94a0b4, 0xccb8ac, 0xf8cc90, 0xffe8a4], amb: [0.96, 0.9, 0.82] },
  };
  const skyOf = (n) => {
    if (n <= 12) return 'morning';
    if (n === 13) return 'dawn';
    if (n <= 16) return 'night';
    if (n <= 20) return 'high';
    if (n === 48) return 'gold';
    if (n === 22) return 'wrath';
    if (n <= 26) return 'noon';
    if (n <= 32) return 'dusk';
    if (n <= 37) return 'stars';
    return n <= 42 ? 'late' : n <= 44 ? 'dawn' : 'shower';
  };
  const placeOf = (n) => (n >= 14 && n <= 16 ? 'house' : n <= 12 || (n >= 17 && n <= 20) || n === 48 ? 'mount' : 'road');
  const HORIZON = { mount: 122, house: 140, road: 150 };

  D.PEOPLE.legionary = { ...D.PEOPLE.lot, cloth: [0xdc6450, 0xb03c38, 0x742830] };
  D.PEOPLE.scribe1 = { ...D.PEOPLE.noah, cloth: [0x6c74b8, 0x484c90, 0x303060] };
  D.PEOPLE.scribe2 = { ...D.PEOPLE.lot, cloth: [0xa86c98, 0x7c4874, 0x503050] };
  const LINEN = [0xfcf4e0, 0xd8c8b0], STEEL = [0xe4e8ec, 0x98a0b0];
  const RED = [0xe08868, 0xb85c48, 0x7c3c38], BLUE = [0x84acd0, 0x5880ac, 0x3c5880], CREAM = [0xfcecc8, 0xe4cca0, 0xb09474];
  const RUST = [0xc49068, 0x986848, 0x684434], TEAL = [0x78b8a8, 0x4c8c84, 0x34605c], PLUM = [0xb488b0, 0x885c88, 0x5c3c60];

  // What people hold: drawn at the hand
  const loaf = (P, x, y) => {
    P.rect(x - 3, y - 4, 8, 4, 0xe0a458);
    P.rect(x - 2, y - 5, 6, 1, 0xfcd890);
    P.rect(x - 2, y, 6, 1, 0x945c34);
  };
  const scroll = (P, x, y) => {
    P.rect(x - 1, y - 8, 9, 12, 0xfcf0d0);
    for (let j = 0; j < 4; j++) P.rect(x + 1, y - 6 + j * 2, j === 3 ? 3 : 5, 1, 0x8c6c58);
    P.rect(x - 2, y - 9, 11, 2, 0xc89c70);
    P.rect(x - 2, y + 4, 11, 2, 0xa47850);
  };
  const cloak = (P, x, y) => {
    for (let i = -4; i < 6; i++) {
      const long = 15 + Math.round(Math.sin(i) * 2);
      for (let j = 0; j < long; j++) P.put(x + i, y - 2 + j, j === 0 ? 0xf0c09c : i % 3 ? 0xb45c48 : 0x843c38);
    }
  };

  // ---- the hill above the lake: it climbs from the lower left to the upper right
  const crest = (x) => 188 - 74 * smooth(x / 500) + Math.sin(x / 29) * 1.5;
  const SEAT = 352, climb = (x) => Math.round(238 - 29 * smooth((x - 150) / (SEAT - 170)));
  const SEATS = [[182, 228], [150, 238], [118, 228], [88, 242], [58, 230], [34, 246], [124, 258], [180, 258]];

  function paintMount(k) {
    const golan = k.layer(620, 80), land = k.layer(560, 270), bloom = k.layer(560, 270), rock = k.layer(74, 24), clouds = k.layer(900, 70);
    D.paintRange(golan, {
      ridge: D.ridge(91, 36, 20, 104, 0.4), cols: [0xe4c4d4, 0xbc9cc4, 0x9080b4, 0x70689c], foot: 0xf0d4c4, grain: 22, light: 1, seed: 91,
    });
    D.paintLand(land, {
      top: 0, line: (x) => crest(x - 40), seed: 92,
      cols: (x, y) => (vnoise(x / 44, y / 12, 93) > 0.58 ? [0xf0e494, 0xccc868, 0x9cac50, 0x708c44] : [0xccdc80, 0x9cc460, 0x70a44c, 0x4c8444, 0x38683c]),
      over: (lx, y) => {
        const x = lx - 40;
        return x < SEAT - 12 ? D.trail(x, y, climb(x) + 2, 4, [0xf4dcac, 0xd0a878], 94) : null;
      },
      marks: [['grass', 14, [0xecf4a4, 0x90b854, 0x406c3c]], ['stone', 4, [0xf4ecdc, 0xb8b0a4, 0x706c70]], ['grass', 3, [0xffa088, 0xdc4c44, 0x80343c]]],
    });
    for (let i = 0; i < 520; i++) {                                // anemones, larger toward the reader
      const x = Math.round(h2(i, 95) * 556), low = crest(x - 40) + 8, y = Math.round(low + h2(i, 96) * (266 - low));
      const col = [0xf05848, 0xe87cb0, 0xfcf4e4, 0xb484d8][Math.floor(h2(i, 97) * 4)], big = y > 215 ? 2 : 1;
      bloom.rect(x, y - big, big + 1, big, col);
      bloom.put(x, y, 0x48743c);
      if (big > 1) bloom.put(x + 1, y - 1, 0xfce080);
    }
    const meadow = k.layer(560, 270);                              // the hill in full flower, one layer instead of two
    D.stamp(meadow, land, 0, 0);
    D.stamp(meadow, bloom, 0, 0);
    for (let x = 1; x < 73; x++) {                                 // the ledge he sits on
      const top = Math.round(4 + ((x - 34) / 34) ** 6 * 10 + vnoise(x / 9, 1, 98) * 3);
      for (let y = top; y < 24; y++) {
        const tone = (y - top) / 8 + x / 60 + (vnoise(x / 7, y / 4, 99) - 0.5) * 1.6;
        rock.put(x, y, y === top ? 0xfcf4e0 : pick([0xe4dccc, 0xc0b4a8, 0x948c8c, 0x68646c], tone, x, y));
      }
    }
    D.paintCloud(clouds, 'cumulus', 101, [0xfffaf0, 0xf8e4d8, 0xd8c8d8, 0xb0b0d0], 0.45);
    return { golan, mountLand: land, bloom, meadow, rock, mclouds: clouds, oak: D.paintPlant(k, 'oak', 102, 1.5), sapling: D.paintPlant(k, 'cypress', 103, 0.7) };
  }

  const BLESSED = [
    { who: 'jacob', cloth: RUST }, { who: 'naomi', cloth: [0x9c94b4, 0x6c6488, 0x48425c] }, { who: 'ruth', cloth: CREAM }, { who: 'esau', cloth: BLUE },
    { who: 'boaz', cloth: RED }, { who: 'samuel', scale: 1, cloth: LINEN.concat(0xa89880) }, { who: 'jonathan', cloth: PLUM }, { who: 'jonah', cloth: CREAM },
  ];
  // Who stands beside the blessed one, in which verses: dx from their seat
  const BESIDE = [
    { from: 4, to: 4, seat: 1, dx: 26, who: 'ruth', cloth: TEAL, dir: -1, hand: [9, -19] },
    { from: 6, to: 6, seat: 3, dx: 34, who: 'hannah', cloth: RED, dir: -1, held: loaf },
    { from: 7, to: 7, seat: 4, dx: 26, who: 'noah', old: true, cloth: TEAL, dir: -1, hand: [8, -14], hold: 'staff' },
    { from: 9, to: 9, seat: 6, dx: -32, who: 'lot', cloth: BLUE, dir: 1, hand: [9, -15] },
    { from: 9, to: 9, seat: 6, dx: 32, who: 'laban', cloth: RED, dir: -1, hand: [9, -15] },
    { from: 11, to: 11, seat: 7, dx: -40, who: 'laban', cloth: RUST, dir: 1, hand: [10, -20] },
    { from: 11, to: 11, seat: 7, dx: 44, who: 'lot', cloth: TEAL, dir: -1, hand: [10, -21] },
  ];
  const DOING = [
    { pose: 'kneel', look: 'down', hand: [7, -10] }, { look: 'down', hand: [3, -22] }, { look: 'down', hand: [6, -9] }, { hand: [9, -15] },
    { hand: [9, -16] }, { look: 'up', hand: [5, -19] }, { hand: [9, -15] }, { look: 'down', hand: [4, -15] },
  ];

  function mount(f, s, A, t, v, n) {
    f.camera(s.track('mountX', n >= 3 && n <= 12 ? 0 : 18, 4));
    D.shine(f, n === 48 ? 210 : n >= 17 ? 250 : 60, s.track('mountSun', n === 48 ? 92 : n >= 17 ? 34 : 74 - n * 2, 4), { r: 12, halo: n === 48 ? 170 : 110 });
    D.drift(f, t, A.mclouds, 0.08, n === 18 ? 9 : 3, { y: 50 });
    f.layer(A.golan, 0.1, { x: -40, y: 44 });
    const tint = n === 48 ? [0xfff0b4, 0xf4b88c, 0xa880a4, 0x685c90] : n >= 17 ? [0xf0fcf0, 0x7cd0d8, 0x3c9cc0, 0x28749c] : [0xfcf4e0, 0xa4d0d8, 0x6098bc, 0x44709c];
    const water = s.track('mountWater', tint.flatMap((c) => D.rgb(c)), 3);
    D.drawSea(f, t, 122, [0, 3, 6, 9].map((i) => water.slice(i, i + 3)), 0.15);
    const P = f.at(1);
    for (let i = 0; i < 4; i++) {                                  // boats far down on the lake
      const x = Math.round(30 + i * 64 + Math.sin(t * 0.07 + i * 2) * 14), y = 134 + ((i * 7) % 17);
      P.rect(x - 4, y, 9, 2, 0x5c4448);
      for (let j = 0; j < 8; j++) P.rect(x, y - 1 - j, Math.max(1, 5 - Math.round(j * 0.6)), 1, 0xfff4dc);
    }
    const open = s.track('bloom', n > 5 || (n === 5 && v > 0.6) ? 1 : 0.12, 2.6);
    f.layer(open >= 1 ? A.meadow : A.mountLand, 1, { x: -40 });
    if (open < 1) f.layer(A.bloom, 1, { x: -40, reveal: open, seed: 104 });
    D.place(f, A.sapling, 296, crest(296) + 10);
    D.windGrass(P, t, [-10, 500, 206, 268], [0xf0f8ac, 0x84b050], { count: 120, seed: 105 });
    const flying = n === 12 ? 12 : 5;
    D.flock(P, t, flying, n === 12 ? 92 : 108, 0x4c4c70);

    const joy = n === 48 || (n === 12 && v > 0.8);
    D.drawCrowd(f, s, A.mem, 'multitude', 34, (i) => {              // the multitudes, along the brow of the hill
      const knot = [34, 92, 146, 214, 262][i % 5], late = n === 1 && v < 0.5 + (i % 6) * 0.25;
      const x = Math.round(knot + (h2(i, 45) - 0.5) * 44 - (late ? 64 : 0)), y = Math.round(crest(x) + 9 + h2(i, 46) * 20);
      const idle = D.idle(t, i, 1);
      if (joy) return { x, y, ...idle, dir: 1, look: 'up' };
      return { x, y, ...idle, pose: n > 1 && i % 3 ? 'sit' : 'stand' };
    }, { dur: 3 });
    D.place(f, A.oak, 432, 210);
    D.place(f, A.rock, SEAT + 2, 226);

    const standing = n >= 17 || n === 1;
    const reading = n === 17 || n === 18;
    const teach = { 2: [8, -17], 3: [9, -15], 5: [8, -11], 8: [7, -20], 10: [8, -16], 12: [8, -21], 19: [9, -13], 20: [9, -18], 48: [8, -21] }[n];
    const cast = {
      jesus: {
        x: SEAT, scale: 2, dir: n === 20 && v > 0.8 ? 1 : -1, pose: standing ? 'stand' : 'sit', look: (n === 18 && v > 1) || (n === 48 && v > 1.5) ? 'up' : 'ahead',
        hand: v > 0.6 && teach ? teach : null, held: reading ? scroll : null,
      },
    };
    [['peter', 294, 236], ['john', 236, 232], ['andrew', 262, 247], ['james', 306, 259]].forEach(([who, x, y], i) => {
      const come = n > 1 || v > 0.8 + i * 0.3;
      cast[who] = { x: come ? x : x - 90, y, scale: 2, ...D.idle(t, i + 3, 1), dir: 1, pose: n === 1 || joy ? 'stand' : 'sit' };
      if (joy) cast[who].look = 'up';
    });
    D.drawCast(f, s, A.mem, cast, { jesus: 150, peter: 200, john: 140, andrew: 170, james: 210 }, { feet: climb, walk: () => ({ pace: 60, max: 3.6 }), wind: 0.6 });

    D.drawCrowd(f, s, A.mem, 'blessed', 19, (i) => {
      if (i < 8) {
        const turn = 3 + i, [sx, sy] = SEATS[i];
        if (n < turn) return null;
        const own = n === turn || (i === 7 && n === 11), arriving = n === turn && v < 0.4;
        const look = { ...BLESSED[i], scale: BLESSED[i].scale || 2, x: arriving ? sx - 44 : sx, y: arriving ? Math.min(264, sy + 10) : sy, dir: 1 };
        if (joy) return { ...look, look: 'up', smile: true, hand: i % 2 ? [7, -19] : [6, -14] };
        return own ? { ...look, ...(v > 1.6 || n !== turn ? DOING[i] : {}) } : { ...look, ...D.idle(t, i + 20, 1), dir: 1, pose: 'sit' };
      }
      if (i < 15) {
        const { from, to, seat, dx, ...person } = BESIDE[i - 8];
        if (n < from || n > to) return null;
        return { scale: 2, ...person, x: SEATS[seat][0] + dx + (v < 0.5 ? Math.sign(dx) * 24 : 0), y: SEATS[seat][1] + 1 };
      }
      if (n === 19 && i < 17) {                                    // one teaches a child to keep the least of them
        if (i === 15) return { who: 'boaz', scale: 2, cloth: TEAL, x: v < 0.5 ? 400 : 378, y: 254, dir: 1, look: 'down', hand: v > 1.4 ? [8, -13] : null };
        return { who: 'samuel', x: v < 0.5 ? 440 : 410, y: 256, dir: -1, look: 'up', cloth: CREAM };
      }
      if (n === 20 && i >= 17) {
        return { who: i === 17 ? 'scribe1' : 'scribe2', scale: 2, turban: LINEN, x: (i === 17 ? 414 : 452) + (v < 0.5 ? 24 : 0), y: i === 17 ? 250 : 256,
          dir: -1, hand: v > 2 && i === 17 ? [4, -15] : null };
      }
      return null;
    }, { dur: 1.8 });
    if (n >= 3 && n <= 11) {
      const [x, y] = SEATS[Math.min(7, n - 3)];
      const at = s.track('blessing', [x, y - 24], 1.4);
      f.light(at[0], at[1], 62, 0.5 + Math.sin(t * 1.4) * 0.05, 1);
    }
    f.light(SEAT, 176, 84, n === 48 ? 0.8 : 0.4, 1);
  }

  // ---- a house at night, its window open on the city on the hill
  const WINDOW = { x0: 40, x1: 238, sill: 180, mid: 139, top: 70 };
  const LAMP = [314, 236], STAND = [350, 172];
  const openAt = (x, y) => {
    if (x < WINDOW.x0 || x > WINDOW.x1 || y > WINDOW.sill) return false;
    const u = (x - WINDOW.mid) / (WINDOW.x1 - WINDOW.mid);
    return y > WINDOW.top + 34 * (1 - Math.sqrt(Math.max(0, 1 - u * u)));
  };

  function paintHouse(k) {
    const room = k.layer(480, 270), hill = k.layer(560, 130), town = k.layer(150, 62), lit = k.layer(150, 62), bushel = k.layer(32, 26);
    const bowl = D.ridge(111, 0, 8, 40, 0.5);
    D.paintRange(hill, { ridge: (x) => 88 - 44 * Math.exp(-(((x - 176) / 74) ** 2)) + bowl(x), cols: [0x8c9cb4, 0x687c9c, 0x4c6080, 0x384868], foot: 0x587060, grain: 18, light: 1, seed: 112 });
    const cols = [0xd8ccd4, 0xaca0b4, 0x7c7490, 0x54506c], rise = (x) => 30 - Math.abs(x - 75) * 0.32;
    D.paintTown(town, { rise, rows: 3, seed: 113, cols, haze: 0.1, x0: 8, x1: 124 });
    D.paintTown(lit, { rise, rows: 3, seed: 113, cols, haze: 0.1, x0: 8, x1: 124, lit: 0.95 });
    const plaster = [0xf0d0a0, 0xd8b084, 0xb88c6c, 0x8c6858, 0x644c4c], floor = [0xd8b48c, 0xb89070, 0x90705c, 0x68504c];
    for (let y = 0; y < 270; y++) {
      for (let x = 0; x < 480; x++) {
        if (openAt(x, y)) continue;
        if (y >= 210) {                                             // flagstones, wider toward the reader
          const row = Math.floor(Math.sqrt((y - 210) * 1.6)), edge = Math.floor(Math.sqrt(Math.max(0, y - 211) * 1.6)) !== row;
          const wide = 34 + row * 7, seam = (x + row * 23) % wide === 0;
          room.put(x, y, pick(floor, 0.6 + vnoise(x / 14, y / 5, 114) * 1.4 + (edge || seam ? 1.3 : 0), x, y));
          continue;
        }
        if (y < 24) {                                               // beams under the roof
          const beam = x % 58 < 13;
          room.put(x, y, pick([0x80583c, 0x5e4030, 0x402c26, 0x2c2022], (beam ? 0.4 : 2.2) + (x % 58) / 16 + vnoise(x / 20, y / 3, 115) * 0.7, x, y));
          continue;
        }
        const jamb = openAt(x - 7, y) || openAt(x + 7, y) || openAt(x, y + 7) || (y > WINDOW.sill && y < WINDOW.sill + 7 && x > WINDOW.x0 - 7 && x < WINDOW.x1 + 7);
        const course = Math.floor(y / 13), joint = y % 13 === 0 || (x + course * 17) % 31 === 0;
        const tone = jamb ? 0.2 + (y > WINDOW.sill ? (y - WINDOW.sill) / 5 : 0) : 1.3 + vnoise(x / 24, y / 15, 116) * 1.3 + (joint ? 0.8 : 0) + (y > 200 ? 1 : 0) - (24 / y) * 0.4;
        room.put(x, y, pick(plaster, tone, x, y));
      }
    }
    for (let y = 44; y < 118; y += 36) {                            // two shelves of jars
      for (let x = 392; x < 466; x++) for (let j = 0; j < 4; j++) room.put(x, y + 32 + j, j === 0 ? 0xc89c70 : 0x5e4030);
      for (let i = 0; i < 3; i++) D.paintJar(room, 408 + i * 21, y + 31, 15 + ((i + y) % 3) * 3);
    }
    for (let y = 0; y < 25; y++) {                                  // the bushel, a basket turned over
      const half = 9 + y * 0.22;
      for (let x = Math.round(-half); x <= half; x++) {
        const weave = (Math.floor((x + 30) / 3) + Math.floor(y / 3)) % 2;
        bushel.put(16 + x, y, y > 22 || y === 0 ? 0xecc484 : pick([0xdcac6c, 0xb88450, 0x8c5c3c, 0x5c3c30], 0.3 + weave * 0.9 + (x + half) / half * 0.7, x + 20, y));
      }
    }
    return { room, hill, town, lit, bushel };
  }

  function house(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    D.drawStars(f, t, A.stars, 0.9);
    f.layer(A.hill, 0, { x: -40, y: 78 });
    const shining = s.track('cityLit', n > 14 || (n === 14 && v > 0.8) ? 1 : 0, 3);
    f.layer(A.town, 0, { x: 68, y: 82 });
    if (shining > 0.01) f.layer(A.lit, 0, { x: 68, y: 82, reveal: shining, seed: 117 });
    f.light(134, 116, 90, shining * 0.75, 0);
    const lifted = s.track('bushelUp', n > 15 || (n === 15 && v > 0.9) ? 1 : 0, 1.4);
    const raised = s.track('lampUp', n > 15 || (n === 15 && v > 2.2) ? 1 : 0, 1.5);
    D.drawCrowd(f, s, A.mem, 'neighbours', 3, (i) => (n === 16
      ? { x: [70, 104, 132][i] + (v < 0.5 ? -20 : 0), y: 224 + (i % 2) * 5, scale: 2, dir: 1, look: v > 2 ? 'up' : 'ahead', smile: v > 2 } : null), { dur: 1.6 });
    f.layer(A.room, 1);
    const P = f.at(1);
    P.rect(STAND[0] - 1, STAND[1] + 4, 3, 62, 0xa8663a);            // the candlestick
    P.rect(STAND[0] - 1, STAND[1] + 4, 1, 62, 0xffd08a);
    P.rect(STAND[0] - 8, STAND[1] + 3, 17, 2, 0xd8944e);
    P.rect(STAND[0] - 9, STAND[1] + 66, 19, 3, 0x784430);
    const lx = Math.round(D.lerp(LAMP[0], STAND[0], raised)), ly = Math.round(D.lerp(LAMP[1], STAND[1], raised) - Math.sin(raised * Math.PI) * 6);
    const Q = P.as('lamp');
    Q.rect(lx - 6, ly - 2, 12, 4, 0xc88458);
    Q.rect(lx - 4, ly + 2, 8, 1, 0x7c4838);
    Q.rect(lx + 5, ly - 3, 4, 3, 0xe0a070);
    for (let j = 0; j < 8; j++) {
      const wide = j < 4 ? 2 : 1, sway = Math.round(Math.sin(t * 7 + j) * (j / 8));
      for (let i = 0; i < wide; i++) Q.glow(lx + 6 + i + sway, ly - 4 - j, j < 4 ? [1, 0.95, 0.7] : [1, 0.7, 0.3], 1.3);
    }
    f.light(lx + 6, ly - 8, 60 + lifted * 90 + raised * 110, 0.35 + lifted * 0.35 + raised * 0.35 + Math.sin(t * 5) * 0.03, 1);
    f.layer(A.bushel, 1, { x: Math.round(LAMP[0] - 16 - lifted * 52), y: Math.round(LAMP[1] - 20 - Math.sin(lifted * Math.PI) * 22) });
    const lifting = n === 15 && v > 0.7 && v < 2.2, setting = n === 15 && v >= 2.2 && v < 4.4;
    D.drawCast(f, s, A.mem, {
      hfather: { person: 'boaz', cloth: BLUE, x: n === 14 ? 268 : 292, y: 246, scale: 2, dir: n === 14 ? -1 : 1, look: lifting ? 'down' : 'ahead',
        hand: n === 14 && v > 1 ? [9, -20] : lifting ? [8, -8] : setting ? [10, -22] : null },
      hmother: { person: 'ruth', cloth: RED, x: n === 16 && v > 0.6 ? 190 : n === 14 ? 226 : 400, y: 250, scale: 2, dir: -1, look: 'ahead',
        held: n === 16 ? loaf : null, hand: n === 16 && v > 1.8 ? [10, -20] : null, smile: raised > 0.8 },
      hson: { person: 'samuel', cloth: CREAM, x: n === 14 ? 300 : 432, y: 240, scale: 1, dir: -1, look: 'up', hand: n === 14 && v > 1.6 ? [8, -20] : null, smile: true },
    }, { hfather: 290, hmother: 250, hson: 320 }, { walk: () => ({ pace: 70, max: 3 }), wind: 0.3 });
  }

  // ---- one road, 1000 pixels of it: a village, an olive, a milestone, two fields; Jerusalem on the ridge behind
  const pathAt = (x) => 243 + Math.sin(x / 74) * 4, brow = (x) => 190 + Math.sin(x / 88) * 5 + Math.sin(x / 31) * 1.5;
  const CITY = 380, HEDGE = 772, JAIL = 44, DOOR = 164, LAMB = 356;
  const CAM = { 13: 60, 21: 20, 22: 20, 23: 160, 24: 150, 25: 220, 26: 0, 27: 70, 28: 100, 29: 120, 30: 120, 31: 50, 32: 70, 41: 460, 42: 500 };
  const camOf = (n) => CAM[n] ?? (n <= 37 ? 300 : n <= 40 ? 340 : 520);

  function paintFront(L, x0, base, w, h, doorX, seed) {             // a flat-roofed stone house with a doorway for people at scale 2
    const stone = [0xf4dcb0, 0xdcb88c, 0xb89070, 0x8c6c5c, 0x64504a];
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) {
        const gx = x0 + x, gy = base - h + y, course = Math.floor(y / 9), up = h - y, dx = Math.abs(gx - doorX);
        if (dx < 15 && up < 66) { L.put(gx, gy, pick([0x54404c, 0x3c2c3c, 0x281e2c], 0.4 + (dx < 13 ? 1 : 0) + up / 90, gx, gy)); continue; }
        if (dx < 20 && up < 71) { L.put(gx, gy, pick(up >= 66 ? [0xc89c70, 0x80583c] : stone, up >= 66 ? (y % 5) / 4 : 0.3 + (gx > doorX ? 0.7 : 0), gx, gy)); continue; }
        const joint = y % 9 === 0 || (x + course * 13 + Math.floor(h2(course, seed) * 9)) % 22 === 0;
        const tone = y < 2 ? 0 : y < 6 ? 0.5 : y < 9 ? 3 : 0.7 + x / w * 0.9 + (vnoise(gx / 12, gy / 7, seed) - 0.5) * 1.4 + (joint ? 1 : 0) + (up < 6 ? 0.8 : 0);
        L.put(gx, gy, pick(stone, tone, gx, gy));
      }
    }
  }

  function paintRoad(k) {
    const far = k.layer(780, 150), city = k.layer(200, 74), hills = k.layer(920, 110), land = k.layer(1100, 270), street = k.layer(290, 130);
    const rough = D.ridge(121, 0, 9, 50, 0.5);
    D.paintRange(far, { ridge: (x) => 52 - 24 * Math.exp(-(((x - CITY - 40) / 120) ** 2)) + rough(x), cols: [0xc4ccdc, 0xa0b0cc, 0x8090b8, 0x68789c], foot: 0xc8d4c8, grain: 22, light: 1, seed: 122 });
    const pale = [0xfcf0d8, 0xe4ccb4, 0xb8a4a4, 0x88809c];
    D.paintTown(city, { rise: (x) => 24 - Math.abs(x - 100) * 0.1, rows: 3, seed: 123, cols: pale, haze: 0.3, hazeCol: 0xc8c8d8, x0: 12, x1: 166 });
    for (let x = 0; x < 34; x++) {                                  // the temple, white and gold over the roofs
      for (let y = 0; y < 34; y++) city.put(112 + x, 12 + y, y < 2 ? 0xffd870 : pick(pale, 0.1 + x / 24 + (x % 7 === 0 && y > 8 ? 1 : 0), x, y));
    }
    D.paintCityWall(city, 4, 194, 73, { h: 15, cols: pale, door: null });
    D.paintRange(hills, { ridge: D.ridge(124, 34, 15, 118, 0.35), cols: [0xc0d088, 0x94b46c, 0x6c9460, 0x507854], foot: 0xc8d08c, strata: 9, grain: 20, light: 1, seed: 125 });
    D.paintLand(land, {
      top: 0, line: (x) => brow(x - 40), seed: 126,
      cols: (x, y) => (vnoise(x / 50, y / 11, 127) > 0.56 ? [0xecdc94, 0xd0b86c, 0xac9454, 0x847448] : [0xd0dc84, 0xa4c060, 0x7ca450, 0x588444, 0x406838]),
      over: (lx, y) => {
        const x = lx - 40, slant = HEDGE + (y - 210) * 0.4;
        if (x > 630 && x < 1040 && y > brow(x) + 5 && y < 229 && Math.abs(x - slant) > 6) {
          const green = x < slant, row = Math.floor(x * 0.2 + (y - 190) * (x - HEDGE) * 0.004) % 2;
          return pick(green ? [0xc8e07c, 0x8cc054, 0x5c9444, 0x3c6c3c] : [0xdca878, 0xb87c58, 0x8c5844, 0x644038], 0.4 + Math.abs(row) * 1.3 + vnoise(x / 7, y / 3, 128) * 1.1, lx, y);
        }
        return D.trail(x, y, pathAt(x), 12, [0xf8e0b4, 0xd4ac7c], 129);
      },
      marks: [['grass', 11, [0xe8f0a0, 0x94b458, 0x48703c]], ['stone', 4, [0xf4ecdc, 0xb8ac9c, 0x746c6c]], ['grass', 2.4, [0xffc068, 0xe07048, 0x8c4438]]],
    });
    paintFront(street, 2, 128, 104, 98, JAIL + 40, 131);
    paintFront(street, 122, 128, 140, 88, DOOR + 40, 132);
    const wall = k.layer(16, 42), mile = k.layer(16, 40);
    for (let y = 0; y < 42; y++) {
      for (let x = 0; x < 12; x++) {
        const tone = 0.4 + x / 6 + (vnoise((x + 3) / 4, y / 3, 133) - 0.4) * 2 + (y % 6 === 0 ? 1 : 0);
        if (y > 3 || (x > 2 && x < 9)) wall.put(x + 2, y, pick([0xf4e8d0, 0xc8b8a4, 0x988880, 0x6c6064], tone, x, y));
      }
    }
    for (let y = 0; y < 40; y++) {
      const half = y > 34 ? 7 : y < 3 ? 3 + y : 5;
      for (let x = -half; x <= half; x++) mile.put(8 + x, y, pick([0xfcf0dc, 0xd8c8b4, 0xa8988c, 0x74686c], (x + half) / half * 1.3 + ([12, 16, 20].includes(y) && Math.abs(x) < 3 ? 1.6 : 0), x + 9, y));
    }
    const olive = [0xc4ccac, 0xa0ac8c, 0x7c8c70, 0x607058, 0x485444];
    const trees = [[402, 222, 'oak', 1, 134, olive], [272, 206, 'cypress', 1.3, 135], [600, 214, 'date', 1.1, 136], [HEDGE + 236, 216, 'oak', 0.8, 137, olive]]
      .map(([x, y, kind, size, seed, cols]) => ({ x, y, L: D.paintPlant(k, kind, seed, size, cols) }));
    const clouds = k.layer(900, 70);
    D.paintCloud(clouds, 'cumulus', 138, [0xfff8ec, 0xf0dcd4, 0xccbccc, 0xa09cbc], 0.4);
    return { rfar: far, city, rhills: hills, roadLand: land, street, wall, mile, trees, rclouds: clouds };
  }

  // Everyone on the road: where they stand on it never changes, so nobody hops between rows. [person, cloth, row, starting x, more]
  const ROAD = {
    salter: ['ruth', TEAL, 240, 200], walker1: ['lot', RED, 250, 440], walker2: ['boaz', BLUE, 256, 480],
    angry: ['esau', RED, 244, 160], brother: ['jacob', BLUE, 250, 260], officer: ['legionary', null, 238, 110, { turban: STEEL }],
    wife: ['rachel', CREAM, 242, 150], husband: ['joseph', TEAL, 248, 120], looker: ['laban', PLUM, 254, 400],
    swearer: ['jonah', RED, 246, 480], friend: ['jonathan', CREAM, 250, 440], elder: ['noah', TEAL, 254, 650, { old: true }],
    striker: ['laban', RUST, 244, 510], meek: ['jonathan', CREAM, 248, 650], soldier: ['legionary', null, 242, 600, { turban: STEEL, hold: 'staff' }],
    beggar: ['jacob', RUST, 254, 868],
    farmer: ['boaz', CREAM, 224, 660], enemy: ['esau', BLUE, 224, 880],
    guest1: ['lot', RED, 250, 560], guest2: ['jonah', TEAL, 254, 720], guest3: ['joseph', CREAM, 246, 740], stranger: ['laban', PLUM, 250, 960],
  };

  function actsOf(n, v, t) {                                        // who is on the road in this verse, and what they do
    const talk = Math.sin(t * 2) > 0;
    switch (n) {
      case 13: return { salter: { x: 236, dir: 1, look: 'down', hand: v > 0.6 && v < 3 ? [9, -13] : null, hold: 'jar' },
        walker1: { x: v > 1.6 ? 292 : 440, dir: -1, look: 'down' }, walker2: { x: v > 2 ? 336 : 480, dir: -1 } };
      case 21: return { angry: { x: 196, dir: 1, hand: v > 0.8 ? [6, -28] : [4, -14] }, brother: { x: v > 1.2 ? 252 : 236, dir: -1, pose: v > 1.8 ? 'kneel' : 'stand', look: 'up', hand: [7, -18] },
        officer: { x: v > 1.6 ? 136 : 110, dir: 1 } };
      case 22: return { angry: { x: 214, dir: 1, hand: talk ? [10, -20] : [9, -15] }, brother: { x: 254, dir: v > 1.5 ? 1 : -1, look: 'down', hand: [3, -22] },
        officer: { x: v > 1 ? 168 : 136, dir: 1, hand: v > 2.4 ? [10, -18] : null } };
      case 23: return { angry: { x: v > 0.3 ? 326 : 240, dir: 1, look: v > 3 ? 'down' : 'ahead', hand: v > 3 ? [3, -23] : [7, -11] }, brother: { x: 218, dir: -1, pose: 'sit', look: 'down' } };
      case 24: return { angry: { x: v > 0.6 ? 270 : 326, dir: -1, hand: v > 2.4 ? [9, -18] : null, smile: v > 3 }, brother: { x: v > 0.8 ? 246 : 218, dir: 1, hand: v > 2.4 ? [9, -17] : null, smile: v > 3 } };
      case 25: return { angry: { x: v > 0.5 ? 470 : 290, dir: 1, hand: talk ? [8, -15] : null }, brother: { x: v > 0.5 ? 508 : 330, dir: -1, hand: v > 3.6 ? [9, -15] : null } };
      case 26: return { officer: { x: 100, dir: -1, hand: [9, -13], look: 'down' } };
      case 27: return { husband: { x: v > 0.3 ? 250 : 130, dir: 1 }, wife: { x: v > 0.3 ? 286 : 166, dir: v > 3 ? -1 : 1, smile: true } };
      case 28: return { husband: { x: 262, dir: 1 }, wife: { x: 300, dir: -1 }, looker: { x: v > 0.5 ? 366 : 400, dir: -1, look: v > 3 ? 'down' : 'ahead' } };
      case 29: return { husband: { x: 222, dir: -1 }, wife: { x: 256, dir: -1 }, looker: { x: 380, dir: v > 0.6 ? 1 : -1, look: 'down', hand: v > 1 ? [3, -24] : null } };
      case 30: return { looker: { x: v > 2.6 ? 470 : 380, dir: 1, look: 'down', hand: v < 1.4 ? [10, -18] : [3, -13] } };
      case 31: return { husband: { x: 200, dir: 1, held: scroll, hand: v > 1 ? [9, -16] : [5, -13] }, wife: { x: 246, dir: -1, look: v > 2 ? 'down' : 'ahead', hand: v > 2.4 ? [8, -14] : null } };
      case 32: return { wife: { x: v > 0.8 ? 340 : 246, dir: 1, look: 'down', hold: 'sack' } };
      case 33: return { swearer: { x: 540, dir: 1, hand: v > 0.8 ? [5, -27] : null }, friend: { x: 494, dir: 1 }, elder: { x: 592, dir: -1 } };
      case 34: return { swearer: { x: 540, dir: 1, look: 'up', hand: v < 1.6 ? [5, -27] : [4, -14] }, friend: { x: 494, dir: 1, look: v > 1.4 ? 'up' : 'ahead' }, elder: { x: 592, dir: -1, look: v > 2 ? 'up' : 'ahead' } };
      case 35: return { swearer: { x: 540, dir: -1, pose: v > 0.8 ? 'kneel' : 'stand', look: 'down', hand: v > 1.4 ? [7, -4] : null }, friend: { x: 494, dir: -1, hand: v > 2 ? [9, -21] : null },
        elder: { x: 592, dir: -1 } };
      case 36: return { swearer: { x: 540, dir: 1 }, friend: { x: 494, dir: 1 }, elder: { x: 580, dir: -1, look: 'down', hand: v > 0.8 ? [2, -27] : null } };
      case 37: return { swearer: { x: 524, dir: -1, hand: v > 1.2 ? [8, -15] : null, look: v > 2.6 && v < 3.4 ? 'down' : 'ahead' }, friend: { x: v > 0.5 ? 498 : 470, dir: 1, hand: v > 1.2 ? [7, -15] : null },
        elder: { x: 592, dir: -1, smile: v > 2 } };
      case 38: return { striker: { x: v > 0.3 ? 560 : 520, dir: 1, hand: talk ? [9, -20] : [6, -16] }, meek: { x: v > 0.3 ? 606 : 640, dir: -1 } };
      case 39: return { striker: { x: 572, dir: 1, hand: v > 0.8 && v < 1.6 ? [11, -23] : [3, -13] }, meek: { x: v > 1.2 ? 610 : 602, dir: v > 1.2 && v < 2.8 ? 1 : -1, look: v > 2.8 ? 'ahead' : 'down' } };
      case 40: return { striker: { x: 570, dir: 1, held: v > 3 ? cloak : null, hand: v > 1.6 ? [9, -16] : null }, meek: { x: 608, dir: -1, held: v <= 3 ? cloak : null, hand: v > 1 ? [9, -16] : [4, -15] } };
      case 41: return { soldier: { x: v > 0.5 ? 812 : 650, dir: 1 }, meek: { x: v > 0.5 ? 764 : 608, dir: 1, hold: 'sack', hand: [4, -19] } };
      case 42: return { meek: { x: 822, dir: 1, look: 'down', held: v < 3 ? loaf : null, hand: v > 1 ? [9, -10] : [5, -14] }, beggar: { x: 866, dir: -1, pose: 'sit', look: 'up', held: v >= 3 ? loaf : null, hand: v > 1.4 ? [8, -12] : null } };
      case 43: return { farmer: { x: 706, dir: -1, pose: 'work' }, enemy: { x: v > 1 ? 846 : 820, dir: v < 1.4 ? -1 : 1, hand: v < 1.4 ? [10, -21] : null } };
      case 44: return { farmer: { x: 742, dir: 1, pose: v > 1 ? 'kneel' : 'stand', look: 'up', hand: v > 1.6 ? [7, -18] : null }, enemy: { x: 846, dir: v > 2.4 ? -1 : 1 } };
      case 45: return { farmer: { x: 716, dir: 1, look: v > 1 ? 'up' : 'ahead', hand: v > 2 ? [9, -17] : null }, enemy: { x: 838, dir: -1, look: v > 1.4 ? 'up' : 'ahead', hand: v > 2.6 ? [9, -17] : null } };
      case 46: return { guest1: { x: v > 0.3 ? 616 : 580, dir: 1, hand: talk ? [9, -17] : [6, -14], smile: true }, guest2: { x: v > 0.3 ? 656 : 700, dir: -1, hand: [9, -16], smile: true },
        guest3: { x: v > 0.3 ? 694 : 730, dir: -1, smile: true }, stranger: { x: 900, dir: 1, look: 'down' } };
      case 47: return { guest1: { x: 616, dir: 1 }, guest2: { x: 656, dir: v > 1.6 ? 1 : -1 }, guest3: { x: v > 0.5 ? 862 : 694, dir: 1, hand: v > 3.6 ? [9, -17] : null, smile: true },
        stranger: { x: 900, dir: v > 2.4 ? -1 : 1, hand: v > 3.8 ? [8, -15] : null } };
      default: return {};
    }
  }

  function road(f, s, A, t, v, n) {
    f.camera(s.track('roadX', camOf(n), 3));
    const night = n >= 33 && n <= 37, dawning = n >= 43;
    const sun = s.track('roadSun', dawning ? (n === 43 ? 172 : n === 44 ? 160 : 92) : n === 13 ? 120 : n >= 27 && n <= 32 ? 132 : n >= 38 ? 82 : 56, 3.4);
    if (night) D.overcast(f); else D.shine(f, n >= 38 ? 330 : 420, sun, { r: 12, halo: n === 45 ? 180 : 120 });
    const stars = s.track('roadStars', night ? (n === 34 ? 1.2 : 0.7) : 0, 2.4);
    if (stars > 0.02) D.drawStars(f, t, A.stars, stars);
    const cloudy = s.track('roadCloud', night ? 0 : 1, 2);
    if (cloudy > 0.02) D.drift(f, t, A.rclouds, 0.1, 3, { y: 62, reveal: cloudy });
    f.layer(A.rfar, 0.4, { x: -40, y: 60 });
    f.layer(A.city, 0.4, { x: CITY - 100, y: 30 });
    const crown = s.track('cityGlow', n === 35 ? 1 : n === 23 || n === 24 ? 0.5 : 0, 2.4);
    if (crown > 0.02) f.light(CITY + 20, 72, 110, crown, 0.4);
    f.layer(A.rhills, 0.65, { x: -40, y: 112 });
    f.layer(A.roadLand, 1, { x: -40 });
    const P = f.at(1);
    f.layer(A.street, 1, { x: -40, y: 82 });
    const jailed = s.track('jailed', n === 26 ? 1 : 0, 1.4);
    if (jailed > 0.02) {
      const J = f.at(1, { reveal: jailed });
      f.light(JAIL + 14, 176, 50, jailed * 0.8, 1);
      D.person(D.scaled(J, JAIL - 4, 208, 2), JAIL - 4, 208, { who: 'jacob', cloth: CREAM, dir: 1, look: 'down', hand: [9, -15], blink: t % 4 < 0.12 });
      const u = (t % 1.5) / 1.5;                                    // the farthings, one by one
      if (n === 26) J.rect(Math.round(JAIL + 18 + u * 20), Math.round(176 + u * u * 34), 3, 2, 0xffd870);
    }
    for (let x = JAIL - 12; x <= JAIL + 12; x += 6) P.rect(x, 144, 2, 65, 0x54484c);
    P.rect(JAIL - 14, 164, 29, 2, 0x746468);
    for (const { x, y, L } of A.trees) D.place(f, L, x, y);
    D.place(f, A.mile, 668, 238);
    D.place(f, A.wall, HEDGE, 230);
    D.windGrass(P, t, [-10, 1010, 212, 268], [0xf0f4a8, 0x8cb054], { count: 170, seed: 140, on: (x, y) => Math.abs(y - pathAt(x)) > 13 && (x < 630 || y > 232) });
    D.windGrass(P, t, [636, HEDGE - 12, 204, 226], [0xe0f490, 0x68a048], { count: 90, seed: 141 });
    D.flock(f.at(0), t, night ? 0 : 4, 96, 0x5c5474);

    const salt = s.track('salt', n === 13 && v > 0.9 ? 1 : 0, 1.8);
    if (salt > 0.02) {
      const S = f.at(1, { reveal: salt }).as('salt');
      for (let i = 0; i < 150; i++) {
        const r = Math.sqrt(h2(i, 142)), a = h2(i, 143) * 6.28;
        S.rect(Math.round(288 + Math.cos(a) * r * 34), Math.round(247 + Math.sin(a) * r * 6), 3, 1, i % 4 ? 0xffffff : 0xd4d8e4);
      }
      if (n === 13 && v < 3) for (let i = 0; i < 12; i++) S.put(258 + (i % 4) * 3, Math.round(216 + ((t * 40 + i * 9) % 32)), 0xffffff);
    }
    if (n === 23 || n === 24) {
      const lamb = D.walk(s, A.mem, 'lamb', n === 23 && v < 0.3 ? 270 : LAMB, { pace: 34, max: 4 });
      const x = Math.round(lamb.x);
      D.creature(D.scaled(P, x, 247, 2), 'sheep', x, 247, { dir: n === 24 ? -1 : 1, pose: n === 24 && v > 2 && v < 5 ? 'graze' : 'stand', frame: lamb.walking ? t * 4 : 0 });
    }

    const acts = actsOf(n, v, t), cast = {}, starts = {};
    for (const [key, [person, cloth, y, x, more]] of Object.entries(ROAD)) {
      starts[key] = x;
      if (acts[key]) cast[key] = { person, y, z: y, scale: 2, ...(cloth && { cloth }), ...more, ...acts[key] };
    }
    const at = D.drawCast(f, s, A.mem, cast, starts, { walk: () => ({ pace: 56, max: 4 }), wind: n === 45 ? 1 : 0.6 });
    const dim = night ? 0.75 : n >= 27 && n <= 32 ? 0.45 : 0;
    if (dim) for (const key of Object.keys(at)) f.light(at[key].x, at[key].y - 32, 52, dim, 1);
    if (n >= 27 && n <= 32) f.light(DOOR, 178, 70, s.track('doorLamp', n === 32 && v > 2 ? 0.05 : 0.8, 1.6), 1);
    if (n === 22) f.light(at.angry ? at.angry.x : 214, 200, 100, 0.6 + Math.sin(t * 6) * 0.1, 1);
    A.temple = f.sx(CITY + 28, 0.4);
  }

  const PLACES = { mount, house, road };
  D.scene({
    id: 'sermon',
    textArea: 'top',
    verses: {
      '5:1': 'Jesus climbs the green hill above the lake and sits down; his disciples come to him.',
      '5:2': 'He lifts his hand and begins to teach, and the multitudes settle along the hillside.',
      '5:3': 'A poor man in worn clothes comes up the path and kneels with empty hands.',
      '5:4': 'A mourning woman wipes her eyes, and another lays a hand on her shoulder.',
      '5:5': 'A gentle young woman comes quietly, and wild flowers open all over the hill.',
      '5:6': 'A hungry man reaches out, and a woman brings him bread.',
      '5:7': 'A man gives his arm to an old man with a staff, and helps him up the slope.',
      '5:8': 'A child looks up into a shaft of light.',
      '5:9': 'A peacemaker stands between two men and brings their hands together.',
      '5:10': 'A man driven from his home comes with bowed head and finds a place.',
      '5:11': 'Two men point and jeer at him; he holds his hand to his heart.',
      '5:12': 'Everyone rises and looks up, glad, as birds stream over the lake.',
      '5:13': 'On the road below, a woman throws out spoiled salt, and travellers tread it down.',
      '5:14': 'Night. Through a window, the city on the hill lights up, house by house.',
      '5:15': 'A father lifts the basket from a lamp and sets it on its stand; the whole room glows.',
      '5:16': 'The light reaches the neighbours outside, and the mother hands them bread.',
      '5:17': 'By full daylight on the hill, Jesus stands with the scroll of the law open in his hand.',
      '5:18': 'He looks up from the scroll as the clouds pass over the lake.',
      '5:19': 'Beside him, a man bends to teach a child the least of the commandments.',
      '5:20': 'Two scribes in fine robes come near, and he turns toward them.',
      '5:21': 'Outside a village, a man lifts his hand against his brother; an officer looks on.',
      '5:22': 'The sky reddens as he shouts, and his brother hides his face.',
      '5:23': 'Leading a lamb toward the altar in Jerusalem, he stops and remembers his brother.',
      '5:24': 'He leaves the lamb on the road and goes back, and the brothers embrace.',
      '5:25': 'Two men with a quarrel talk it over as they walk the road together.',
      '5:26': 'Behind bars, a debtor pays out his coins to the last farthing.',
      '5:27': 'At dusk, a husband and wife walk home together.',
      '5:28': 'A man by the road watches her too long, then drops his eyes.',
      '5:29': 'He turns away and covers his eye with his hand.',
      '5:30': 'He draws back his reaching hand, and walks off down the road.',
      '5:31': 'At his door, a husband holds out a writing of divorcement to his wife.',
      '5:32': 'She goes away alone with her bundle, and the lamp in the doorway goes out.',
      '5:33': 'Under the first stars, a man lifts his hand to swear an oath before his friends.',
      '5:34': 'He looks up at the heavens, bright with stars, and his hand comes down.',
      '5:35': 'He kneels and touches the earth, and Jerusalem glows on its ridge.',
      '5:36': 'An old man touches the white hair he cannot turn black.',
      '5:37': 'Two friends clasp hands on a plain yes.',
      '5:38': 'In the late sun, an angry man squares up to another on the road.',
      '5:39': 'Struck on one cheek, the man turns the other, and does not strike back.',
      '5:40': 'He holds out his cloak as well, and the other man takes it.',
      '5:41': 'He carries a soldier’s pack past the milestone, and on into a second mile.',
      '5:42': 'He bends to a beggar by the road and gives him bread.',
      '5:43': 'Before dawn, a man shouts across the wall between two fields, then turns his back.',
      '5:44': 'His neighbour kneels at the wall and prays for him.',
      '5:45': 'The sun comes up on both fields, and the rain falls on both men.',
      '5:46': 'Friends greet their friends, while a stranger stands alone.',
      '5:47': 'One of them leaves the circle and goes over to greet the stranger.',
      '5:48': 'Evening gold fills the hill; Jesus and all the people look up to heaven.',
    },
    setup(k) {
      return { mem: {}, stars: D.makeStars(130, 520, 150), ...paintMount(k), ...paintHouse(k), ...paintRoad(k) };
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
      if (where === 'mount') {
        D.shaft(f, t, SEATS[5][0] + 6, 236, s.track('pureLight', n === 8 ? 1 : 0, 1.8), { spread: 26, lean: 60, color: 0xfff0c0 });
      }
      if (where !== 'road') return;
      if (A.temple !== undefined && A.temple > 0 && A.temple < 480 && n < 33) D.rise(f, t, A.temple, 42, 3, 0.6, 30, 0xf0e0d8);
      const rain = s.track('rain', n === 45 && s.vt > 1.6 ? 1 : 0, 2);
      if (rain > 0.02) {
        for (let i = 0; i < 150 * rain; i++) {
          const fall = (h2(i, 151) + t * (1.1 + h2(i, 152) * 0.4)) % 1, x = Math.round(h2(i, 153) * 520 - fall * 26), y = Math.round(fall * 262);
          for (let j = 0; j < 6; j++) f.blend(x - Math.floor(j / 3), y + j, D.rgb(0xf4f8ff), 0.5);
        }
      }
    },
  });
})(globalThis.Diorama);
