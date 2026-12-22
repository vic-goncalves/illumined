// Matthew 8: a green slope running down into black-stone Capernaum, a small boat under mountains of water, and the
// steep place of the Gergesenes at dawn.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, smooth, lerp } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n <= 17 ? 'town' : n <= 27 ? 'lake' : 'steep');
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, cols.length - 1)];
  const bump = (x, mid, half) => Math.exp(-(((x - mid) / half) ** 2));

  const BASALT = [0xa49c9c, 0x7c7480, 0x5c5668, 0x443e52, 0x302c3e];
  const PLASTER = [0xf8e4c0, 0xe4c49c, 0xc49c7c, 0x94705c];
  const WOOD = [0xc89c70, 0xa47850, 0x80583c, 0x5e4030, 0x402c26];
  const STEEL = [0xe4e8ec, 0x98a0b0], RAGS = [0xc8c4b4, 0x9c988c, 0x6c6864];

  D.PEOPLE.leper = { ...D.PEOPLE.noah, skin: [0xf0e4dc, 0xd0c0bc, 0xa09498], cloth: RAGS };
  D.PEOPLE.cleansed = { ...D.PEOPLE.noah, cloth: RAGS };
  D.PEOPLE.centurion = { ...D.PEOPLE.lot, cloth: [0xe86c50, 0xbc3c38, 0x7c2830] };
  D.PEOPLE.wifesmother = { ...D.PEOPLE.marymother, hair: [0xc8c0c0, 0x98909c], cloth: [0xd890a0, 0xb06880, 0x784860] };
  D.PEOPLE.gergesene1 = { ...D.PEOPLE.baptist, cloth: [0xb09878, 0x80684c, 0x544434] };
  D.PEOPLE.gergesene2 = { ...D.PEOPLE.baptist, hair: [0x8c4c30, 0x5c3024], cloth: [0x98a088, 0x6c7460, 0x484c44] };

  const SKIES = {
    morning: { cols: [0x3c7cc4, 0x6ca4d8, 0xa4cce4, 0xd8ecdc, 0xfcf4cc], amb: [1, 0.98, 0.92] },
    noon: { cols: [0x2c6cb4, 0x5494cc, 0x8cbcdc, 0xc0dce0, 0xecf0d8], amb: [1.02, 1, 0.96] },
    feast: { cols: [0x503c80, 0x945c90, 0xdc7c7c, 0xfcb070, 0xffe49c], amb: [0.86, 0.7, 0.68] },
    outer: { cols: [0x0c0c20, 0x141430, 0x201c44, 0x3c2c54, 0x7c5058], amb: [0.36, 0.34, 0.5] },
    gold: { cols: [0x5888bc, 0x90b0c4, 0xd0ccb0, 0xf4d898, 0xffe8a0], amb: [1, 0.9, 0.76] },
    even: { cols: [0x242858, 0x54407c, 0xa05880, 0xe88468, 0xfcc07c], amb: [0.58, 0.5, 0.66] },
    shore: { cols: [0x1c2458, 0x44407c, 0x885c8c, 0xd8848c, 0xf8bc94], amb: [0.66, 0.58, 0.74] },
    sail: { cols: [0x141c48, 0x2c3468, 0x545084, 0x8c6c94, 0xc08c98], amb: [0.56, 0.54, 0.74] },
    storm: { cols: [0x0c1420, 0x182430, 0x283a44, 0x3c5458, 0x587470], amb: [0.5, 0.58, 0.64] },
    calm: { cols: [0x0c1440, 0x182860, 0x2c4884, 0x5474a4, 0x98acc4], amb: [0.58, 0.64, 0.86] },
    dawn: { cols: [0x545098, 0x9878b0, 0xe09ca8, 0xfcc49c, 0xffecb4], amb: [0.86, 0.78, 0.8] },
    day: { cols: [0x4878bc, 0x80a8d0, 0xb8ccd8, 0xf0dcc0, 0xfff0c4], amb: [1, 0.95, 0.9] },
  };
  const skyOf = (n, v) => {
    if (n <= 4) return 'morning';
    if (n <= 10) return 'noon';
    if (n === 11) return 'feast';
    if (n === 12) return 'outer';
    if (n <= 15) return 'gold';
    if (n <= 17) return 'even';
    if (n <= 22) return 'shore';
    if (n === 23) return 'sail';
    if (n <= 25 || (n === 26 && v < 2)) return 'storm';
    if (n <= 27) return 'calm';
    return n <= 31 ? 'dawn' : 'day';
  };

  // ---------------------------------------------------------------- the slope and the town
  const slope = (x) => 186 - 82 * smooth(clamp((350 - x) / 390, 0, 1)) + Math.sin(x / 47) * 2;
  const feet = (x) => Math.round(slope(x) + 48 - 6 * smooth(clamp((x - 640) / 90, 0, 1)));
  const crest = (x) => 124 - 14 * bump(x, 450, 150) + Math.sin(x / 38) * 2;
  const HILL = 0.4, FEAST = 450;                                   // the hill behind the town, and the table on its crest
  const HOUSE = { x: 716, w: 220, top: 118, base: 230 };           // Peter's house, its near wall taken away
  const ROMAN = { x: 588, w: 92, top: 134, base: 206, door: 624 };

  function masonry(L, x0, y0, x1, y1, cols, seed) {                // rough courses, no two stones alike
    for (let y = y0; y <= y1; y++) {
      const course = Math.floor((y - y0) / 8), at = (y - y0) % 8;
      for (let x = x0; x <= x1; x++) {
        const shift = h2(course, seed) * 14, stone = Math.floor((x + shift) / 14), side = Math.floor(x + shift) % 14;
        let tone = 0.7 + h2(stone, course + seed) * 1.5 + ((y - y0) / (y1 - y0)) * 0.7 + (vnoise(x / 4, y / 3, seed) - 0.5);
        if (at === 7 || side === 0) tone += 1.6;
        if (at === 0 && side > 1) tone -= 0.7;
        L.put(x, y, pick(cols, tone, x, y));
      }
    }
  }

  function paintPeterHouse(k) {
    const { w, top, base } = HOUSE, L = k.layer(w + 24, base - top + 4), h = base - top, X = 12;
    masonry(L, X, 8, X + w, h, BASALT, 31);
    for (let y = 24; y < h - 7; y++) {                             // the room inside
      for (let x = X + 12; x <= X + w - 12; x++) {
        const u = (x - X) / w, v = (y - 24) / (h - 31);
        let tone = 0.35 + Math.abs(u - 0.55) * 1.7 + (1 - v) * 0.7 + (vnoise(x / 11, y / 7, 32) - 0.5) * 0.9;
        if (y < 28) tone += 1.4;
        L.put(x, y, pick(PLASTER, tone, x, y));
      }
    }
    for (let y = h - 7; y <= h; y++) for (let x = X; x <= X + w; x++) L.put(x, y, pick([0xdcb48c, 0xb48c6c, 0x8c6854], 0.4 + (y - h + 7) * 0.2 + (x % 19 === 0 ? 1 : 0), x, y));
    for (let y = 40; y < h - 7; y++) for (let x = X; x < X + 12; x++) L.put(x, y, x < X + 2 ? 0x7c7480 : 0x3c2c30); // the doorway, on the left
    L.rect(X, 37, 14, 3, WOOD[1]);
    for (let x = X - 6; x <= X + w + 6; x++) for (let y = 3; y < 11; y++) L.put(x, y, y < 5 ? 0xd0b48c : pick(WOOD, 0.8 + (y - 5) * 0.4 + ((x >> 3) % 2) * 0.5, x, y));
    for (let x = X + 6; x < X + w; x += 18) { L.rect(x, 11, 6, 5, WOOD[2]); L.rect(x, 11, 6, 1, WOOD[0]); }
    for (let x = X + 20; x < X + w - 14; x += 18) L.rect(x, 24, 5, 4, WOOD[3]);
    for (let y = 0; y < 18; y++) for (let x = 0; x < 15; x++) if (y > 2 || Math.abs(x - 7) < 4 + y) L.put(X + 62 + x, 44 + y, y > 15 ? 0xf8e4c0 : 0x74564c); // a niche for the lamp
    for (let y = 0; y < 22; y++) for (let x = 0; x < 18; x++) L.put(X + 128 + x, 42 + y, x % 6 === 0 || y === 11 ? WOOD[3] : 0xa8d0dc); // a window
    L.rect(X + 125, 64, 24, 2, 0xf8e4c0);
    D.paintJar(L, X + 34, h - 7, 24);
    D.paintJar(L, X + 48, h - 7, 17);
    for (let i = 0; i < 9; i++) { L.ellipse(X + 184 + (i % 3) * 5, 48 + i * 2, 3, 3, i % 2 ? 0xc87850 : 0xe0a068); } // onions, hung to dry
    L.line(X + 188, 28, X + 188, 48, WOOD[3], 1);
    for (let x = 0; x < 74; x++) for (let y = 0; y < 5; y++) L.put(X + 130 + x, h - 9 + y, pick([0xe8c8a0, 0xb87c60, 0x7c4c4c], (x % 9 < 3 ? 1 : 0) + y * 0.3, x, y)); // the mat
    return L;
  }

  function paintRomanHouse(k) {
    const { w, top, base } = ROMAN, h = base - top, L = k.layer(w + 12, h + 2), X = 6, dx = ROMAN.door - ROMAN.x + X;
    for (let y = 10; y <= h; y++) {
      for (let x = X; x <= X + w; x++) {
        let tone = 0.2 + ((x - X) / w) * 1.2 + (vnoise(x / 9, y / 6, 36) - 0.5) * 0.9;
        if (y < 15) tone += 1.2;
        L.put(x, y, y > h - 16 ? pick([0xd87860, 0xb04c44, 0x7c3438], tone, x, y) : pick([0xfcf0d8, 0xecd8b8, 0xccb094, 0x9c8070], tone, x, y));
      }
    }
    for (let y = 2; y < 11; y++) for (let x = X - 5 + Math.floor((10 - y) / 2); x <= X + w + 5 - Math.floor((10 - y) / 2); x++) L.put(x, y, pick([0xe89468, 0xbc6048, 0x843c38], (x % 5 === 0 ? 1.6 : 0.3) + (y % 4 === 1 ? 0.7 : 0), x, y));
    L.rect(dx - 3, h - 39, 44, 39, 0xd8c0a0);
    L.rect(dx, h - 36, 38, 36, 0x4c343c);
    L.rect(dx, h - 3, 38, 3, 0xa07c64);
    L.rect(X + 10, h - 44, 12, 14, 0x5c4048);
    L.rect(X + 9, h - 30, 14, 2, 0xfcf0d8);
    return L;
  }

  function paintTownPlace(k) {
    const arbel = k.layer(640, 130), hill = k.layer(820, 180), land = k.layer(1120, 270), town = k.layer(690, 110);
    const rough = D.ridge(311, 0, 9, 40, 0.5);
    D.paintRange(arbel, {                                          // the cliffs of Arbel, one long step down to the lake
      ridge: (x) => clamp(24 + 58 * smooth(clamp((x - 300) / 60, 0, 1)) + 34 * smooth(clamp((90 - x) / 120, 0, 1)) + rough(x), 8, 124),
      cols: [0xf0d8c0, 0xc8acb0, 0x9890b0, 0x7480a8], foot: 0xb8ccb4, strata: 11, grain: 20, light: -1, seed: 311,
    });
    D.paintLand(hill, {
      top: 0, line: (x) => crest(x - 40), seed: 312, cols: [0xd4e090, 0xa8c86c, 0x7cac58, 0x5c904c, 0x48783f],
      marks: [['grass', 9, [0xe4eca0, 0x90b45c, 0x547c44]], ['stone', 2, [0xe8dcc8, 0xa8a098, 0x747078]]],
    });
    D.paintLand(land, {
      top: 0, line: (x) => slope(x - 40), seed: 313,
      cols: [0xdce488, 0xacc85c, 0x7cac48, 0x54903c, 0x3c7038],
      over: (lx, y) => D.trail(lx, y, feet(lx - 40) - 3, 7 + smooth(clamp((lx - 420) / 160, 0, 1)) * 12, [0xf0d4a4, 0xc8a07c], 314),
      marks: [['grass', 14, [0xf0f4a0, 0x98bc54, 0x48803c]], ['stone', 4, [0x9c949c, 0x645c6c, 0x3c384c]], ['grass', 4, [0xffd8d0, 0xe0605c, 0x903c4c]]],
    });
    D.paintTown(town, { rise: (x) => 30 - Math.abs(x - 330) * 0.05, rows: 3, seed: 315, cols: [0xb4a8a4, 0x88808c, 0x645e70, 0x48425a], haze: 0.35, hazeCol: 0xc8c4bc, x0: 8, x1: 650 });
    const clouds = k.layer(900, 70);
    D.paintCloud(clouds, 'cumulus', 316, [0xfffcf0, 0xf8ece0, 0xdcdce4, 0xb4c4d8], 0.45);
    return { arbel, hill, land, town, clouds, peterHouse: paintPeterHouse(k), romanHouse: paintRomanHouse(k),
      fig: D.paintPlant(k, 'oak', 317, 1.55), olive: D.paintPlant(k, 'oak', 318, 0.55, [0xc4ccac, 0xa0ac8c, 0x7c8c70, 0x607058, 0x485444]), palm: D.paintPlant(k, 'date', 319, 1.2) };
  }

  const CAM = { 1: 0, 2: 20, 3: 20, 4: 50, 5: 220, 6: 262, 7: 262, 8: 262, 9: 250, 10: 230, 11: 290, 12: 290, 13: 270, 14: 500, 15: 500, 16: 470, 17: 470 };
  const JESUS = { 1: 190, 2: 214, 3: 226, 4: 226, 5: 392, 6: 420, 7: 446, 8: 446, 9: 440, 10: 436, 11: 446, 12: 446, 13: 446, 14: 806, 15: 812, 16: 672, 17: 654 };

  function townCast(n, v) {
    const cast = {
      jesus: {
        scale: 2, x: JESUS[n], dir: n === 10 && v > 0.8 ? -1 : 1, z: 5000,
        look: n === 2 || (n === 3 && v < 3) || n === 14 ? 'down' : n === 12 ? 'down' : 'ahead',
        hand: n === 3 ? (v > 0.6 ? [11, -11] : null) : n === 4 && v > 0.8 ? [8, -18] : n === 7 && v > 0.8 ? [8, -16] : n === 10 && v > 1.4 ? [7, -15]
          : n === 11 && v > 0.8 ? [8, -20] : n === 13 && v > 0.8 ? [9, -18] : n === 14 && v > 2.8 ? [7, -13] : n === 15 && v < 1.6 ? [11, -8] : n === 16 && v > 1 ? [9, -17] : n === 17 ? [10, -14] : null,
      },
    };
    if (n <= 3) {
      const clean = n === 3 && v > 1.8;
      const leper = { scale: 2, x: n === 1 ? 372 : 256, dir: -1, pose: n === 1 ? 'stand' : 'kneel', look: n === 2 && v < 2.2 ? 'down' : 'up', hand: n === 2 && v > 2.6 ? [7, -13] : null };
      if (!clean) cast.leper = { ...leper, fade: 0.9 };
      else cast.cleansed = { ...leper, fade: 0.9, pose: v > 3.4 ? 'stand' : 'kneel', look: 'down', hand: v > 3.6 ? [7, -13] : null };
    }
    if (n === 4) cast.cleansed = { scale: 2, x: v > 1.6 ? 470 : 256, dir: v > 1.6 ? 1 : -1 };
    if (n >= 5 && n <= 13) {
      const home = n === 13 && v > 1.6;
      cast.centurion = {
        scale: 2, x: home ? 566 : n === 5 ? 474 : 506, dir: home || (n === 9 && v > 0.5) || (n === 6 && v > 0.8 && v < 3.2) ? 1 : -1, turban: STEEL,
        pose: n === 8 && v > 0.6 ? 'kneel' : 'stand', look: n === 8 ? 'down' : n === 11 || n === 12 ? 'up' : 'ahead',
        hand: n === 5 ? [7, -13] : n === 6 && v > 0.8 ? [8, -16] : n === 8 ? [4, -14] : n === 9 && v > 0.6 ? [9, v % 2.6 < 1.3 ? -19 : -13] : null,
      };
    }
    if (n >= 14) {
      const up = n > 14 && (n > 15 || v > 2.2);
      cast.wifesmother = {
        scale: 2, x: up ? (n === 15 && v > 3.6 ? 850 : 872) : 872, dir: -1, pose: up ? 'stand' : n === 15 && v > 1.2 ? 'sit' : 'lie', blink: n === 14 ? true : undefined,
        ...(up && { held: (P, x, y, dir) => D.drawVessel(P, x + dir * 4, y, 7, 1) }),
      };
      cast.hpeter = { person: 'peter', scale: 2, x: n >= 16 ? 700 : 768, dir: n >= 16 ? -1 : 1, look: n === 14 ? 'down' : 'ahead', hand: n === 14 && v > 1.4 ? [8, -13] : null };
      cast.handrew = { person: 'andrew', scale: 2, x: n >= 16 ? 756 : 740, dir: n >= 16 ? -1 : 1, look: n === 14 ? 'down' : 'ahead', hand: n === 15 && v > 2.6 ? [4, -15] : null };
    }
    return cast;
  }
  const TOWN_FROM = { jesus: 60, leper: 372, cleansed: 256, centurion: 560, wifesmother: 872, hpeter: 744, handrew: 716 };

  function drawFeast(f, s, A, t, v, n) {                           // from the east and the west, to one table on the hill
    const come = s.track('feast', n === 11 || n === 12 ? 1 : 0, 1.8), near = s.track('feastNear', n === 12 || (n === 11 && v > 0.6) ? 1 : 0, 4.2);
    if (come < 0.02) return;
    const P = f.at(HILL, { reveal: come, shadow: false }), top = Math.round(crest(FEAST));
    f.light(FEAST, top - 14, 130, come * (0.95 + Math.sin(t * 1.3) * 0.05), HILL);
    const guest = (x, who, dir, pose, i) => D.person(P, Math.round(x), Math.round(crest(x)) + 4, { who, dir, pose, figure: 'vision', frame: t * 4 + i, blink: (t + i) % 4 < 0.12 });
    [['abram', -26, 1], ['isaac', -9, 1], ['jacob', 24, -1]].forEach(([who, dx, dir], i) => guest(FEAST + dx, who, dir, 'sit', i));
    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? 1 : -1, rank = Math.floor(i / 2), x = FEAST + side * (44 + rank * 13 + (1 - near) * (70 + rank * 8));
      guest(x, D.FOLK[(i * 3) % D.FOLK.length], -side, near > 0.02 && near < 0.98 ? 'walk' : rank < 3 ? 'sit' : 'stand', i);
    }
    P.rect(FEAST - 19, top - 3, 38, 3, 0xfcf0d0);
    P.rect(FEAST - 19, top, 38, 3, 0xc89868);
    for (let i = 0; i < 5; i++) P.ellipse(FEAST - 14 + i * 7, top - 4, 2, 1, i % 2 ? 0xe0a050 : 0xb84c50);
    const out = s.track('outcast', n === 12 ? 1 : 0, 5), shown = s.track('outcastShown', n === 12 ? 1 : 0, 1.2);
    if (shown < 0.02) return;
    const Q = f.at(1, { reveal: shown });
    for (let i = 0; i < 4; i++) {                                  // out of the light, down into the dark street
      const x = Math.round(lerp(560, 330, out) + i * 24 + (i % 2) * 6), y = 206 + (i % 3) * 4;
      D.person(Q, x, y, { who: D.FOLK[i * 2 + 2], figure: 'crowd', dir: -1, look: 'down', pose: out > 0.98 ? (i % 2 ? 'kneel' : 'stand') : 'walk', frame: t * 3 + i, hand: out > 0.98 ? [3, -20] : null });
      if (i === 1) f.light(x, y - 16, 70, shown * 0.4, 1);
    }
  }

  function town(f, s, A, t, v, n) {
    const cam = s.track('townCam', CAM[n], n === 14 ? 2.4 : 3.6);
    f.camera(cam);
    if (n <= 10 || (n >= 13 && n <= 15)) D.shine(f, s.track('townSunX', n <= 4 ? 412 : n <= 10 ? 330 : 70, 3), s.track('townSunY', n <= 4 ? 62 : n <= 10 ? 28 : 74, 3), { r: 11, halo: 120 });
    else D.overcast(f);
    const stars = s.track('townStars', n === 12 ? 0.35 : n >= 16 ? 0.6 : 0, 2.5), fair = s.track('townClouds', n === 12 || n >= 16 ? 0 : 1, 2.5);
    if (stars > 0.02) D.drawStars(f, t, A.stars, stars);
    if (fair > 0.02) D.drift(f, t, A.clouds, 0.06, 2.4, { y: 22, reveal: fair });
    f.layer(A.arbel, 0.15, { x: -40, y: 52 });
    f.layer(A.hill, HILL, { x: -40 });
    drawFeast(f, s, A, t, v, n);
    const P = f.at(1);
    D.flock(f.at(0), t, 6, 78, n >= 16 ? 0x3c3458 : 0x4c5878);
    f.layer(A.town, 1, { x: 370, y: 90 });
    f.layer(A.land, 1, { x: -40 });
    D.place(f, A.olive, 60, 172);
    D.place(f, A.olive, 304, 206);
    D.place(f, A.palm, 962, 218);

    D.place(f, A.romanHouse, ROMAN.x + ROMAN.w / 2, ROMAN.base);
    const well = n > 13 || (n === 13 && v > 2.4), sick = s.track('servantSick', n >= 5 && !well ? 1 : 0, 0.8), whole = s.track('servantWell', well && n < 16 ? 1 : 0, 0.8);
    const sx = ROMAN.door + 19, sy = ROMAN.base - 3;
    if (sick > 0.02) {
      const S = f.at(1, { reveal: sick, shadow: false }), pain = n === 6 ? Math.round(Math.sin(t * 5) * 1.4) : 0;
      S.rect(sx - 17, sy, 34, 2, 0xe8d0a8);
      D.person(S, sx, sy - 1 + (pain > 0 ? -1 : 0), { who: 'son', figure: 'crowd', pose: 'lie', dir: 1, blink: true });
    }
    if (whole > 0.02) D.person(f.at(1, { reveal: whole }), sx, sy, { who: 'son', figure: 'crowd', dir: -1, hand: Math.sin(t * 2) > 0 ? [7, -21] : [7, -18] });
    f.light(sx, sy - 14, 44, s.track('servantLight', n === 6 ? 0.55 : well ? 0.8 : 0.3, 1.2), 1);

    D.place(f, A.peterHouse, HOUSE.x + HOUSE.w / 2, HOUSE.base);
    const lamp = s.track('peterLamp', n >= 16 ? 1 : n >= 14 ? 0.6 : 0.25, 2);
    P.rect(HOUSE.x + 66, HOUSE.top + 56, 8, 3, 0xa8663a);
    D.fire(P.as('lamp'), t, HOUSE.x + 74, HOUSE.top + 56, 3, 6, 1);
    f.light(HOUSE.x + 74, HOUSE.top + 54, 110, lamp * (0.7 + Math.sin(t * 3.1) * 0.04), 1);
    if (n >= 14) f.light(858, 206, 90, n >= 16 ? 0.7 : 0.35, 1);
    D.place(f, A.fig, 350, 214);
    D.windGrass(P, t, [-10, 700, 200, 266], [0xf4f8ac, 0x84b04c], { count: 130, seed: 320, on: (x, y) => y > slope(x) + 6 && Math.abs(y - feet(x)) > 15 });

    const patrol = (i) => {                                        // the soldiers go, and come, and do this
      if (n !== 9) return null;
      const go = v > 0.9, come = v > 2.4;
      return [{ x: go ? 664 : 584, y: 222, dir: 1 }, { x: come ? 556 : 676, y: 230, dir: -1 }, { x: 594, y: 236, dir: -1, pose: v > 3 ? 'work' : 'stand' }][i];
    };
    D.drawCrowd(f, s, A.mem, 'soldiers', 3, (i) => {
      const at = patrol(i);
      return at && { ...at, scale: 2, who: i < 2 ? 'centurion' : 'jabal', turban: i < 2 ? STEEL : undefined };
    }, { dur: 2, fade: 0.8 });

    D.drawCrowd(f, s, A.mem, 'throng', 34, (i) => {                // the multitude that comes down with him
      if (n >= 14) return null;
      const spread = (h2(i, 321) - 0.5) * 44, side = i % 2 ? 1 : -1, idle = D.idle(t, i, 1);
      const knot = n === 1 ? (v > 0.3 ? [20, 62, 104, 146][i % 4] : [-40, -4, 40, 84][i % 4]) : n <= 4 ? [36, 82, 124, 164][i % 4] : 0;
      if (n >= 5 && i >= 22) return null;
      const x = Math.round((n >= 5 ? [CAM[n] + 26, CAM[n] + 62, CAM[n] + 92, CAM[n] + 118][i % 4] : knot) + spread * (n >= 5 ? 0.6 : 1));
      const back = n === 3 && v > 1.8 ? { look: 'ahead', hand: i % 3 ? null : [4, -15] } : n === 2 ? { dir: i % 4 === 0 ? -1 : 1 } : {};
      return { x, y: feet(x) + Math.round(side * (7 + h2(i, 322) * 11)) - 4, ...idle, ...back, ...(n >= 11 && n <= 12 && { dir: 1, look: 'up' }) };
    }, { dur: 3.4 });

    D.drawCrowd(f, s, A.mem, 'ailing', 11, (i) => {                // at evening, everyone who is sick
      if (n < 16) return null;
      const healed = n === 17 ? true : v > 2.2 + i * 0.3, x = [500, 526, 548, 572, 592, 612, 628, 520, 560, 600, 486][i], y = [228, 244, 226, 240, 224, 248, 230, 256, 254, 258, 250][i];
      const pose = healed ? 'stand' : ['stand', 'lie', 'kneel', 'sit', 'stand', 'kneel', 'stand', 'sit', 'lie', 'kneel', 'stand'][i];
      return { x: n === 16 && v < 0.2 ? x - 60 : x, y, scale: i % 3 === 0 || i === 5 ? 2 : 1, pose, dir: 1, look: healed ? (i % 2 ? 'up' : 'ahead') : 'down', hand: n === 17 && v > 0.6 + i * 0.2 ? (i % 2 ? [8, -18] : [4, -15]) : null };
    }, { dur: 2 });
    const staves = s.track('staves', n === 17 && v > 0.8 ? 1 : 0, 1);
    if (staves > 0.02) {                                           // crutches and a mat they no longer need, in his arms and at his feet
      const S = f.at(1, { reveal: staves });
      for (const [x, y, d] of [[634, 246, 26], [640, 251, 30], [660, 250, 24]]) { S.line(x, y, x + d, y - 3, WOOD[1], 2); S.line(x, y - 3, x, y + 3, WOOD[0], 2); }
      for (let j = 0; j < 7; j++) S.rect(680, 246 + j, 24, 1, j % 3 ? 0xd8b48c : 0xa87860);
    }
    if (n >= 16) for (const [x, y] of [[508, 236], [604, 236]]) f.light(x, y - 20, 90, 0.5 + Math.sin(t * 4 + x) * 0.05, 1);

    const at = D.drawCast(f, s, A.mem, townCast(n, v), TOWN_FROM, { feet, walk: () => ({ pace: 52, max: 3.6 }), wind: 0.5 });
    if (at.jesus) f.light(at.jesus.x + 8, at.jesus.y - 34, 84, s.track('townHim', n === 3 ? 0.7 : n === 12 ? 0.6 : n >= 16 ? 0.8 : 0.25, 1.6), 1);
  }

  // ---------------------------------------------------------------- the lake: people at life size, the water bigger than they are
  const HORIZON = 156, FLOAT = 218, HALF = 64;
  const bank = (y) => 150 + (y - 150) * 1.5 + Math.sin(y / 7) * 5;
  const rail = (dx) => -13 - 16 * Math.abs(dx / HALF) ** 2.6, keel = (dx) => 9 - 20 * Math.abs(dx / HALF) ** 3.4;
  const SEAS = {
    shore: [0xf8c4a4, 0xa07c9c, 0x605c8c, 0x3c4474], sail: [0xc09cac, 0x606494, 0x3c4878, 0x28345c],
    storm: [0xe4f0ec, 0x54888c, 0x2c5864, 0x183844], calm: [0xc8dcf0, 0x5480b0, 0x305c94, 0x1c3c70],
  };
  const SWELLS = [[172, 78, 210, 0.42], [190, 52, 160, -0.6], [208, 30, 126, 0.8], [246, 26, 104, -1]]; // resting row, height, length, speed
  function swellAt(i, x, t, rough) {
    const [base, tall, long, speed] = SWELLS[i], a = (x / long) * Math.PI + t * speed + i * 1.7;
    return base - rough * tall * ((1 - Math.abs(Math.sin(a))) ** 1.25 + 0.12 * Math.sin(a * 3.7 + t));
  }

  function drawSwell(P, A, i, x0, t, rough, C) {                   // a hill of water: pale at its edge, dark down its face, foam sliding on it
    const deep = 46 + SWELLS[i][1], drift = Math.floor(t * (14 + i * 6));
    for (let x = x0; x < x0 + 484; x++) {
      const top = Math.round(swellAt(i, x, t, rough)), lean = swellAt(i, x + 4, t, rough) - top, lit = clamp(-lean * 0.1, -0.35, 0.35);
      const end = Math.min(270, top + deep, i < 2 ? Math.ceil(swellAt(i + 1, x, t, rough)) + 1 : 270); // the next swell hides the rest
      for (let j = 0; top + j < end; j++) {
        const grain = A.grain[((x + drift + j * 2) & 255) + (((j * 3) & 127) << 8)], u = j / deep + (grain - 0.5) * 0.5 + lit;
        const foam = j < 2 || (j < 14 && grain > 0.6 + j * 0.02) || grain > 0.83;
        P.put(x, top + j, foam ? C[0] : u < 0.2 ? C[1] : u < 0.58 ? C[2] : C[3]);
      }
    }
  }

  function paintLakePlace(k) {
    const far = k.layer(640, 60), land = k.layer(420, 270), hull = k.layer(HALF * 2 + 14, 56), fox = k.layer(34, 20);
    D.paintRange(far, { ridge: D.ridge(331, 34, 20, 100, 0.4), cols: [0xc09cb0, 0x90809c, 0x68688c, 0x4c547c], foot: 0xa88ca4, grain: 20, seed: 331 });
    D.paintLand(land, {
      top: 0, line: (x) => 150 + x * 0.02 + Math.sin(x / 29) * 3, seed: 332, cols: [0xc0cc84, 0x94b068, 0x6c9454, 0x4c7848, 0x385c40],
      over: (lx, y) => {
        const gap = bank(y) - (lx - 40);
        if (gap < 0) return false;
        if (gap < 2) return 0xf0f0e4;
        if (gap < 22 + vnoise(y / 9, 3, 333) * 10) return vnoise(lx / 5, y / 2, 334) > 0.7 ? 0x5c5464 : pick([0xf0d8b0, 0xd0ac90, 0xa88478], gap / 14, lx, y);
        return D.trail(lx, y, 206 + Math.sin(lx / 30) * 5, 5, [0xe8cca0, 0xb89478], 335);
      },
      marks: [['grass', 14, [0xdce498, 0x88ac58, 0x446c40]], ['stone', 4, [0x9c949c, 0x605868, 0x383448]], ['grass', 3, [0xfce0a0, 0xe08070, 0x884454]]],
    });
    for (let dx = -HALF; dx <= HALF; dx++) {
      const top = rail(dx), bottom = keel(dx);
      for (let y = Math.round(top); y <= bottom; y++) {
        const u = (y - top) / Math.max(1, bottom - top), strake = Math.floor(u * 5), seam = u * 5 - strake;
        let tone = 0.5 + u * 2.3 + (vnoise(dx / 9 + strake * 9, strake, 336) - 0.5) * 1.2;
        if (seam < 0.22) tone += 1.1;
        hull.put(HALF + 7 + dx, 40 + y, y - top < 1 ? 0xf0cc98 : y - top < 3 ? 0xb48a60 : pick(WOOD, tone, dx + 200, y + 60));
      }
    }
    for (let j = 0; j < 14; j++) { hull.rect(HALF * 2 + 6 + (j >> 2), 14 - j, 3, 1, WOOD[1]); hull.rect(5 - (j >> 2), 14 - j, 3, 1, WOOD[2]); }
    const RUST = (x, y) => pick([0xf0a05c, 0xc87040, 0x8c4834], (y - 6) / 5, x, y);
    fox.poly([[0, 11], [6, 7], [11, 10], [9, 13], [3, 14]], RUST);
    fox.put(0, 11, 0xfcf0e0); fox.put(1, 11, 0xfcf0e0);
    fox.poly([[9, 9], [15, 7], [23, 8], [24, 13], [11, 14]], RUST);
    for (const x of [11, 14, 20, 23]) fox.rect(x, 13, 1, 6, 0x4c3034);
    fox.poly([[21, 9], [23, 4], [27, 4], [32, 8], [26, 10]], RUST);
    fox.rect(23, 1, 2, 4, 0x8c4834); fox.rect(27, 2, 1, 3, 0xc87040);
    fox.put(27, 6, 0x181018); fox.put(32, 8, 0x181018);
    const grain = new Float32Array(256 * 128);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 256; x++) {   // wraps round sideways
      const m = x / 255, one = vnoise(x / 13, y / 6, 337), two = vnoise((x - 256) / 13, y / 6, 337);
      grain[y * 256 + x] = lerp(one, two, m) * 0.7 + h2(x, y) * 0.3;
    }
    const clouds = k.layer(900, 70);
    D.paintClouds(clouds, 338, [0x5c6c74, 0x40505a, 0x2a3842, 0x18222c]);
    return { lfar: far, shoreLand: land, hull, fox, grain, roof: clouds, nestTree: D.paintPlant(k, 'oak', 339, 1.05) };
  }

  // Each man's place on the shore (x, y), and in the boat (across from its middle)
  const CREW = [['peter', 196, 210, -20], ['andrew', 180, 216, -6], ['james', 168, 206, 10], ['john', 214, 206, 20], ['disciple', 120, 226, 32], ['cleopas', 154, 214, 43], ['jesus', 206, 222, -42]];

  function crewActs(n, v, t) {
    const acts = {}, all = (o) => CREW.forEach(([key], i) => { acts[key] = { ...acts[key], ...(typeof o === 'function' ? o(i) : o) }; });
    all((i) => D.idle(t, i, 1));
    acts.jesus = { dir: 1 };
    if (n === 18) acts.jesus = { dir: v > 0.8 ? 1 : -1, hand: v > 1 ? [9, -18] : null };
    if (n === 19) acts.jesus = { dir: -1 };
    if (n === 20) acts.jesus = { dir: -1, hand: v > 0.8 ? [8, v > 2.6 ? -20 : -9] : null, look: v > 2.6 ? 'up' : 'down' };
    if (n === 21) { acts.jesus = { dir: -1 }; acts.disciple = { dir: v > 1.4 ? -1 : 1, hand: [8, -14] }; }
    if (n === 22) { acts.jesus = { dir: v > 2 ? 1 : -1, hand: v > 0.6 && v < 2.4 ? [8, -17] : null }; acts.disciple = { dir: 1, look: v < 1.4 ? 'down' : 'ahead' }; }
    if (n === 24) {
      all((i) => ({ dir: i % 2 ? -1 : 1, look: 'up', hand: [7, i % 2 ? -13 : -17], pose: i % 3 === 1 ? 'kneel' : 'stand' }));
      acts.jesus = { pose: 'lie', dir: 1, blink: true, look: 'ahead', hand: null };
    }
    if (n === 25) {
      all((i) => ({ dir: -1, look: 'down', hand: v > 1 + i * 0.3 ? [8, -14 - (i % 3) * 2] : null, pose: 'stand' }));
      acts.peter = { dir: -1, pose: 'kneel', hand: [9, -8 + Math.round(Math.sin(t * 7))], look: 'down' };
      acts.jesus = { pose: v > 3 ? 'sit' : 'lie', dir: 1, blink: v < 2.4 };
    }
    if (n === 26) {
      all((i) => ({ dir: -1, look: v > 3 && i % 2 ? 'up' : 'ahead', hand: null }));
      acts.jesus = { dir: 1, pose: v < 0.6 ? 'sit' : 'stand', hand: v > 1.2 ? [10, -20] : null };
    }
    if (n === 27) {
      all((i) => ({ dir: i % 2 ? -1 : 1, look: i === 2 ? 'down' : 'ahead', hand: v > 0.8 + i * 0.35 ? (i % 2 ? [4, -15] : [7, -16]) : null }));
      acts.peter = { dir: -1, pose: v > 1 ? 'kneel' : 'stand' };
      acts.jesus = { dir: 1, look: 'up' };
    }
    return acts;
  }

  function lake(f, s, A, t, v, n) {
    const wild = n === 24 || n === 25 || (n === 26 && v < 2), look = n <= 22 ? 'shore' : n === 23 ? 'sail' : wild ? 'storm' : 'calm';
    const boatX = s.track('boatX', n <= 22 || (n === 23 && v < 2.6) ? 336 : n === 23 ? 450 : 690, 4);
    const cam = s.track('lakeCam', n <= 22 || (n === 23 && v < 2.2) ? 0 : n === 23 ? 150 : 446, 4);
    f.camera(cam);
    const rough = s.track('rough', wild ? 1 : 0, wild ? 2.6 : 3), sea = s.track('sea', SEAS[look].flatMap((c) => D.rgb(c)), 2.6);
    const C = [0, 3, 6, 9].map((i) => sea.slice(i, i + 3));
    if (n <= 22) D.shine(f, 392, 140, { r: 9, halo: 110 }); else D.overcast(f);
    const stars = s.track('lakeStars', wild ? 0 : n >= 26 ? 1.2 : n === 23 ? 0.6 : 0.2, 2.6), dark = s.track('roof', wild ? 1 : 0, 2.6);
    if (stars > 0.02) D.drawStars(f, t, A.stars, stars);
    if (n >= 26 && !wild) D.moon(f, 372, 104, 1, 9);
    if (dark > 0.02) {
      D.drift(f, t, A.roof, 0.1, 18, { x: -40, y: -14, reveal: dark, seed: 3 });
      D.drift(f, t, A.roof, 0.15, 30, { x: -300, y: 26, reveal: dark, seed: 4 });
    }
    f.layer(A.lfar, 0.08, { x: -40, y: HORIZON - 56, tint: s.track('farTint', wild ? [0.4, 0.5, 0.52] : n >= 26 ? [0.5, 0.6, 0.85] : [1, 0.95, 1], 2.6) });
    D.drawSea(f, t, HORIZON, C, 0.12 + rough * 0.5);
    const P = f.at(1), x0 = Math.floor(cam) - 2, glitter = s.track('moonRoad', n >= 26 && !wild ? 1 : n <= 22 ? 0.7 : 0, 2.6);
    if (glitter > 0.02) {
      const mid = n <= 22 ? 392 : 372, warm = n <= 22 ? [1, 0.76, 0.56] : [0.84, 0.92, 1];
      for (let i = 0; i < 120; i++) {
        const y = Math.round(HORIZON + 2 + h2(i, 341) * 104), x = Math.round(cam + mid + (h2(i, 342) - 0.5) * (12 + (y - HORIZON) * 0.9));
        if (Math.sin(t * 2 + i * 1.9) > 0) for (let j = 0; j < 4; j++) P.glow(x + j, y, warm, glitter);
      }
    }
    const heavy = rough > 0.03 ? f.at(1, { reveal: clamp(rough * 3, 0, 1), shadow: false }) : null;
    if (heavy) for (let i = 0; i < 3; i++) drawSwell(heavy, A, i, x0, t, rough, C);

    if (cam < 340) {                                               // the shore, with its fox and its nesting birds
      f.layer(A.shoreLand, 1, { x: -40 });
      D.place(f, A.nestTree, 62, 200);
      D.windGrass(P, t, [-6, 300, 170, 266], [0xe4eca0, 0x7ca050], { count: 60, seed: 343, on: (x, y) => x < bank(y) - 34 && Math.abs(y - 206) > 8 });
      P.ellipse(84, 243, 13, 8, (x, y) => (y < 238 ? 0x5c4438 : 0x1c1420));
      P.rect(68, 249, 32, 3, 0xa88460);
      const out = s.track('fox', n === 20 && v > 0.5 ? 1 : 0, 2);
      if (out > 0.02) f.layer(A.fox, 1, { x: Math.round(84 + out * 34), y: 231 + (out < 0.98 ? Math.round(Math.sin(t * 12)) : 0), reveal: clamp(out * 2, 0, 1) });
      const home = s.track('nests', n === 20 && v > 1.6 ? 1 : 0, 2.8);
      if (home > 0.02) for (let i = 0; i < 6; i++) {
        const x = lerp(250 + i * 26, 22 + i * 15, home), y = lerp(96 + (i % 3) * 9, 112 + ((i * 7) % 22), home);
        D.bird(f.at(1, { reveal: clamp(home * 4, 0, 1) }), Math.round(x), Math.round(y), { frame: t * 7 + i, perched: home > 0.98, dir: -1, color: 0xf4e4d8 });
      }
      const bury = s.track('bury', n === 21 && v > 0.6 ? 1 : n === 22 ? 1 : 0, 1.4), pass = s.track('buryGo', n === 21 ? 0.55 : n === 22 ? 1 : 0, 5);
      if (bury > 0.02) {                                           // far up the bank, a father carried to his grave
        const B = f.at(1, { reveal: bury }), x = Math.round(122 - pass * 64), y = 178;
        for (const dx of [-14, 13]) D.person(B, x + dx, y, { who: dx < 0 ? 'nahor' : 'lot', figure: 'crowd', dir: -1, look: 'down', pose: 'walk', frame: t * 3 + dx });
        B.rect(x - 19, y - 20, 38, 2, WOOD[1]);
        B.ellipse(x, y - 23, 13, 3, (px, py) => (py < y - 23 ? 0xfcf4e4 : 0xd0c4bc));
        D.person(B, x + 32, y + 2, { who: 'milcah', figure: 'crowd', dir: -1, look: 'down', pose: 'walk', frame: t * 3, hand: [3, -20] });
      }
      D.drawCrowd(f, s, A.mem, 'shoreFolk', 20, (i) => {
        if (n > 23) return null;
        const x = Math.round([18, 58, 100, 130][i % 4] + (h2(i, 344) - 0.5) * 30), y = Math.round(204 + h2(i, 345) * 30);
        return { x: n === 18 && v < 0.6 ? x - 24 : x, y, ...D.idle(t, i, 1), ...(n === 23 && { dir: 1, hand: i % 3 === 0 ? [7, -20] : null }) };
      }, { dur: 2.6 });
      const scribe = n === 19 || n === 20;
      D.drawCast(f, s, A.mem, scribe ? { scribe: { person: 'noah', cloth: [0x7c84d0, 0x5058a0, 0x34386c], turban: [0xfcf4e0, 0xd8c8b0], x: 182, y: 232, dir: 1, hand: v > 0.8 && n === 19 ? [8, -16] : null, look: n === 20 && v > 3 ? 'down' : 'ahead' } } : {},
        { scribe: 120 }, { wind: 0.5 });
      f.light(200, 200, 120, 0.35, 1);
    }

    // the boat, riding the third swell, and everyone in it with it
    const under = (dx) => lerp(FLOAT + Math.sin(t * 1.1) * 0.8, swellAt(2, boatX + dx, t, rough) + 9, rough);
    const left = under(-44), right = under(44), level = (left + right) / 2, tilt = clamp((right - left) / 88, -0.3, 0.3);
    const ride = (dx) => Math.round(level + dx * tilt), bx = Math.round(boatX);
    const board = s.track('aboard', n >= 23 ? 1 : 0, 2.4), acts = crewActs(n, v, t);
    const canvas = s.track('canvas', n === 23 && v > 2 ? 1 : 0, 1.6);
    const mx = (up) => bx + 2 - Math.round(up * tilt * 0.8);
    for (let up = 6; up < 78; up++) for (let i = 0; i < 3; i++) P.put(mx(up) + i, ride(2) - up, WOOD[i + 1]);
    const yard = ride(2) - 76, drop = Math.round(4 + canvas * 44);
    for (let j = 0; j < drop; j++) {
      const belly = Math.sin((j / drop) * Math.PI) * 7 * canvas;
      for (let x = -30; x <= 30; x++) {
        const fold = Math.sin(x * 0.5 + Math.sin(t * 1.5) * 0.5);
        P.put(mx(76) + x + Math.round(belly), yard + j + Math.round(x * tilt), j < 2 ? WOOD[2] : fold > 0.5 ? 0xf0d8b0 : fold < -0.6 ? 0xac8c78 : 0xd4b490);
      }
    }
    const person = ([key, sx, sy, dx], i) => {
      const want = key === 'disciple' ? (n <= 20 ? 120 : n === 21 ? 176 : v > 1.4 || n > 22 ? 190 : 176) : key === 'jesus' ? (n === 18 ? 212 : 222) : sx;
      const from = D.walk(s, A.mem, `crew-${key}`, want, { pace: 40 }), u = clamp(board * 1.5 - i * 0.07, 0, 1), inBoat = key === 'jesus' ? -20 : -7;
      const x = Math.round(lerp(from.x, bx + dx, u)), y = Math.round(lerp(sy, ride(dx) + inBoat, u) - Math.sin(u * Math.PI) * 6);
      const walking = from.walking || (u > 0.01 && u < 0.99), act = acts[key];
      if (key === 'jesus' && act.pose === 'lie') P.ellipse(x - 11, y - 1, 5, 2, 0xe0a070);
      D.person(P, x, y, { ...act, who: key, pose: walking ? 'walk' : act.pose || 'stand', dir: walking ? 1 : act.dir, hand: walking ? null : act.hand, frame: t * 4 + i,
        blink: act.blink || (t + i * 0.7) % 4.6 < 0.12, wind: Math.sin(t * (1 + rough * 4) + i) * (0.4 + rough * 0.6) });
      return [x, y];
    };
    const ashore = board < 0.5, drawHull = () => {
      for (let dx = -HALF - 6; dx <= HALF + 6; dx++) for (let j = 0; j < A.hull.h; j++) {
        const p = j * A.hull.w + dx + HALF + 7;
        if (A.hull.mask[p]) P.put(bx + dx, ride(dx) - 40 + j, [A.hull.alb[p * 3], A.hull.alb[p * 3 + 1], A.hull.alb[p * 3 + 2]]);
      }
    };
    if (ashore) drawHull();
    const spots = CREW.map(person), him = spots[CREW.length - 1];
    if (!ashore) drawHull();
    if (heavy) drawSwell(heavy, A, 3, x0, t, rough, C);
    f.light(him[0] + 5, him[1] - 14, 60, s.track('lakeHim', wild ? 0.85 : n >= 26 ? 0.7 : 0.35, 1.6), 1);
    if (board > 0.5) f.light(bx + 16, ride(16) - 26, 84, s.track('lakeThem', wild ? 0.55 : 0.4, 2), 1);
  }

  // ---------------------------------------------------------------- the steep place, with the tombs in its foot
  const WATERLINE = 206, BRINK = 470;
  const steepTop = (x) => (x < BRINK ? 104 - 10 * bump(x, 300, 120) + 16 * smooth(clamp((120 - x) / 160, 0, 1)) + Math.sin(x / 23) * 1.6
    : 104 + 122 * smooth(clamp((x - BRINK) / 156, 0, 1)) + Math.sin(x / 9) * 1.5);
  const beach = (x) => 212 + Math.sin(x / 31) * 2 + 70 * smooth(clamp((x - 400) / 130, 0, 1));
  const TOMBS = [[62, 40, 60], [176, 44, 66], [262, 30, 44]];       // left edge, width, height

  function paintSteepPlace(k) {
    const far = k.layer(640, 60), cliff = k.layer(740, 270), sand = k.layer(640, 270), pig = k.layer(26, 18);
    D.paintRange(far, { ridge: D.ridge(351, 32, 18, 90, 0.4), cols: [0xe8c4c0, 0xb8a4bc, 0x9094b8, 0x7484b0], foot: 0xe8d0c0, grain: 22, light: 1, seed: 351 });
    D.paintRange(cliff, { ridge: (x) => steepTop(x - 40), cols: [0xf0b89c, 0xc08888, 0x885e78, 0x583e60], strata: 13, grain: 17, light: 1, seed: 352 });
    for (let lx = 0; lx < 740; lx++) {                             // turf over the brow, hanging down the rock
      const x = lx - 40, top = Math.round(steepTop(x)), thick = x > BRINK ? 9 + vnoise(x / 8, 1, 353) * 26 : 12 + vnoise(x / 9, 1, 353) * 17;
      for (let j = -1; j < thick; j++) if (top + j < 270) cliff.put(lx, top + j, pick([0xe4e88c, 0xacc85c, 0x78a44c, 0x4c7c44], (j / thick) * 2.6 + (vnoise(lx / 4, j / 2, 354) - 0.5) * 1.4, lx, j + 9));
    }
    TOMBS.forEach(([x, w, h], i) => {                              // a doorway hewn in the rock, its frame cut back in steps
      const base = 216, lx = x + 40;
      for (let y = -8; y < h; y++) for (let dx = -7; dx < w + 7; dx++) {
        const edge = Math.min(dx, w - 1 - dx, y), row = base - h + y;
        if (edge < 0) cliff.put(lx + dx, row, pick([0xf8d4b4, 0xd0a09c, 0x986c80], (dx > w ? 0 : dx < 0 ? 1.4 : 0.5) + (edge === -1 ? 1.2 : 0) + (vnoise(dx / 5, y / 4, 355 + i) - 0.5), lx + dx, row));
        else cliff.put(lx + dx, row, edge < 3 && dx > w / 2 ? 0x6c4864 : pick([0x3c2840, 0x281c30, 0x181020], edge / 7, lx + dx, row));
      }
    });
    D.paintLand(sand, {
      top: 0, line: (x) => beach(x - 40), seed: 356, cols: [0xf4d4a8, 0xdcb090, 0xb88c80, 0x906c70, 0x6c5060],
      over: (lx, y) => { const gap = y - beach(lx - 40); return lx > 470 && gap < 3 ? 0xfcf4e4 : null; },
      marks: [['stone', 9, [0xc8a4a0, 0x846070, 0x4c3850]], ['grass', 4, [0xdce08c, 0x94a858, 0x586c44]]],
    });
    pig.poly([[2, 7], [6, 3], [13, 2], [18, 4], [24, 8], [24, 11], [20, 12], [17, 14], [6, 14], [2, 11]], (x, y) => pick([0xf0c0ac, 0xc48c84, 0x885860], (y - 2) / 4.4, x, y));
    for (const x of [5, 8, 15, 18]) pig.rect(x, 13, 2, 4, 0x6c444c);
    pig.poly([[16, 4], [19, 1], [20, 6]], 0x885860);
    pig.put(21, 7, 0x201420);
    pig.line(2, 7, 0, 5, 0xc48c84, 1);
    return { sfar: far, cliff, sand, pigR: pig, pigL: D.flip(k, pig), thorn: D.paintPlant(k, 'thorn', 357, 0.9), brow: D.paintPlant(k, 'oak', 358, 0.62) };
  }

  function drawHerd(f, s, A, t, v, n) {
    const run = s.track('herdRun', n > 32 || (n === 32 && v > 1.2) ? 1 : 0, 5), P = f.at(1), HERD = 30;
    if (run > 0.995) return;
    for (let i = 0; i < HERD; i++) {
      const home = 334 + (i / HERD) * 122 + h2(i, 361) * 12, u = clamp(run * 1.7 - (1 - i / HERD) * 0.7, 0, 1);
      const x = home + (640 - home) * u ** 1.5, ground = steepTop(x) + 2 + h2(i, 362) * 9, wet = x > 588;
      if (u >= 1) continue;
      const running = u > 0.001, hop = running ? Math.round(Math.abs(Math.sin(t * 11 + i)) * 4) : 0, turn = Math.sin(t * 0.3 + i * 2.4) > 0;
      const root = !running && Math.sin(t * 1.7 + i * 1.3) > 0.4 ? 1 : 0;
      const L = running || turn ? A.pigR : A.pigL, y = Math.round(wet ? lerp(ground, 226, 0.5) : ground);
      f.layer(L, 1, { x: Math.round(x) - 13, y: y - 17 - hop + root, reveal: wet ? clamp((640 - x) / 52, 0, 1) : 1 });
      if (wet) for (let j = 0; j < 9; j++) P.put(Math.round(x + (h2(i, j) - 0.5) * 26), Math.round(212 - h2(j, i + Math.floor(t * 8)) * 20), 0xfcfcf4);
    }
  }

  function steepCast(n, v, t) {
    const free = n > 32 || (n === 32 && v > 1.6), shake = Math.round(Math.sin(t * 9) * 1.5);
    const cast = {
      sjesus: { person: 'jesus', scale: 2, y: 246, x: n === 28 ? 322 : 316, dir: -1, hand: n === 32 && v > 0.6 && v < 3.4 ? [10, -19] : n === 34 && v > 3 ? [6, -13] : null },
      speter: { person: 'peter', scale: 2, y: 252, x: 372, dir: -1, hand: n === 29 ? [4, -15] : null, look: n === 31 || n === 32 ? 'up' : 'ahead' },
      sjohn: { person: 'john', scale: 2, y: 244, x: 400, dir: n === 30 || (n === 32 && v > 2) ? 1 : -1, look: n === 30 || n === 32 ? 'up' : 'ahead', hand: n === 30 && v > 1 ? [8, -20] : null },
    };
    const wild = (i) => (free ? { pose: n === 32 && v < 4 ? 'kneel' : i || n === 34 ? 'stand' : 'sit', look: n === 32 ? 'down' : 'up', hand: n === 33 && i ? [4, -15] : n === 34 ? [7, -13] : null }
      : n === 28 ? { pose: 'stand', hand: [9, -14 + shake] } : n === 29 ? { pose: i && v > 2 ? 'kneel' : 'stand', hand: [9, -18 + shake * (i ? -1 : 1)] }
        : n === 30 ? { pose: 'stand', look: 'down', hand: [3, -20 + shake] } : { pose: v > 0.8 ? 'kneel' : 'stand', look: 'up', hand: [9, -14 + shake] });
    cast.gergesene1 = { scale: 2, y: 242, x: n === 28 ? (v > 0.8 ? 226 : 198) : n === 29 ? 250 : n >= 33 ? 266 : 256, dir: 1, ...wild(0) };
    cast.gergesene2 = { scale: 2, y: 250, x: n === 28 ? (v > 0.9 ? 150 : 84) : n === 29 ? 206 : 216, dir: 1, ...wild(1) };
    return cast;
  }

  function steep(f, s, A, t, v, n) {
    f.camera(s.track('steepCam', n <= 29 ? 0 : n === 30 ? 120 : n === 31 ? 100 : n === 32 ? 186 : n === 33 ? 60 : 20, n === 32 ? 2.6 : 3.4));
    D.shine(f, s.track('steepSunX', n <= 31 ? 432 : 404, 4), s.track('steepSunY', n <= 29 ? 92 : n <= 31 ? 80 : 46, 4), { r: 11, halo: 130 });
    f.layer(A.sfar, 0.12, { x: -40, y: WATERLINE - 66 });
    D.drawSea(f, t, WATERLINE - 12, n <= 31 ? [0xfff0cc, 0xe4a8a4, 0x9484a8, 0x5c6498] : [0xf8fce8, 0x8cc4cc, 0x4c98b4, 0x34749c], 0.22);
    f.layer(A.cliff, 1, { x: -40 });
    const P = f.at(1);
    D.place(f, A.brow, 70, 112);
    D.place(f, A.thorn, 236, 100);
    D.flock(f.at(0), t, 5, 84, 0x5c4c78);
    D.windGrass(P, t, [0, BRINK, 94, 124], [0xf4f4a4, 0x8cb450], { count: 80, seed: 363, on: (x, y) => y > steepTop(x) && y < steepTop(x) + 12 });

    const foam = s.track('foam', n === 32 && v > 2.8 ? 1 : 0, 1.6);
    drawHerd(f, s, A, t, v, n);
    if (foam > 0.02) for (let i = 0; i < 90 * foam; i++) P.rect(Math.round(592 + h2(i, 364) * 70 + Math.sin(t * 3 + i) * 3), Math.round(204 + h2(i, 365) * 34), 4, 1, 0xfcfcf4);
    D.drawCrowd(f, s, A.mem, 'keepers', 3, (i) => {                 // those that kept them
      const x = n >= 33 ? 44 + i * 26 : n === 32 && v > 2 ? 396 + i * 22 : [346, 402, 440][i];
      if (n === 34) return null;
      return { x, y: Math.round(steepTop(x)) + 5, hold: 'staff', who: ['nahor', 'jabal', 'lot'][i], ...(n <= 31 ? D.idle(t, i, i ? -1 : 1) : { dir: n === 32 ? 1 : -1 }) };
    }, { dur: n === 33 ? 4.4 : 1.6 });

    f.layer(A.sand, 1, { x: -40 });
    f.layer(A.hull, 1, { x: 424, y: 206 + Math.round(Math.sin(t * 1.2)) });
    D.drawCrowd(f, s, A.mem, 'city', 26, (i) => {                   // the whole city, stopping short of him
      if (n < 34) return null;
      const near = i < 9, x = Math.round((near ? [58, 112, 158][i % 3] : [30, 84, 136][i % 3]) + (h2(i, 366) - 0.5) * 34);
      const plead = v > 2.4 + (i % 5) * 0.4;
      return { x: v > 0.2 ? x : x - 70, y: Math.round(near ? 240 + h2(i, 367) * 18 : 221 + h2(i, 367) * 10), scale: near ? 2 : 1, ...D.idle(t, i, 1), dir: 1,
        ...(plead && i % 2 === 0 && { hand: [9, -14] }), ...(plead && i % 7 === 3 && { pose: 'kneel' }) };
    }, { dur: 2.6 });
    const at = D.drawCast(f, s, A.mem, steepCast(n, v, t), { sjesus: 380, speter: 420, sjohn: 440, gergesene1: 198, gergesene2: 84 }, { walk: () => ({ pace: 50, max: 3 }), wind: 0.5 });
    const flee = n === 32 ? D.window(v, 1, 1.8) : 0;                // what leaves them goes up the rock, into the herd
    if (flee > 0 && flee < 1) for (let i = 0; i < 70; i++) {
      const u = clamp(flee * 1.5 - (i / 70) * 0.5, 0, 1), sway = Math.sin(u * 9 + i) * 7;
      if (u > 0 && u < 1) P.rect(Math.round(lerp(i % 2 ? 256 : 216, 396, u) + sway), Math.round(lerp(204, 98, u) - Math.sin(u * Math.PI) * 20 + sway * 0.6), 3, 2, i % 3 ? 0x2c1838 : 0x54306c);
    }
    if (at.sjesus) f.light(at.sjesus.x, at.sjesus.y - 34, 96, 0.5, 1);
    f.light(230, 210, 80, s.track('freed', n >= 33 || (n === 32 && v > 1.6) ? 0.6 : 0.2, 2), 1);
  }

  const PLACES = { town, lake, steep };

  D.scene({
    id: 'great-calm',
    textArea: 'top',
    verses: {
      '8:1': 'Jesus comes down the green mountainside, and a great crowd follows him.',
      '8:2': 'A leper in grey rags kneels in the path before him, and holds out his hand.',
      '8:3': 'Jesus reaches out and touches him; the whiteness leaves his skin, and he stands up clean.',
      '8:4': 'Jesus sends him on his way, and he sets off down the road to the priest.',
      '8:5': 'At the edge of black-stone Capernaum, a centurion comes out to meet him.',
      '8:6': 'He points to his house, where his servant lies in the doorway, racked with pain.',
      '8:7': 'Jesus steps toward the house, ready to come.',
      '8:8': 'The centurion kneels: only speak the word.',
      '8:9': 'At his command one soldier goes, another comes, and a servant bends to his work.',
      '8:10': 'Jesus turns in wonder to the people behind him.',
      '8:11': 'Over the town, on the sunset hill, people come from east and west to sit at a table with Abraham, Isaac and Jacob.',
      '8:12': 'Night falls everywhere but there, and others go weeping away into the dark.',
      '8:13': 'The centurion turns for home, and his servant is standing in the doorway, well.',
      '8:14': 'In Peter’s house, his wife’s mother lies sick of a fever.',
      '8:15': 'Jesus touches her hand; she sits up, rises, and brings them a dish.',
      '8:16': 'At evening the sick are brought to the door, and one after another they stand up healed.',
      '8:17': 'Their crutches and mats lie at his feet, and they lift their hands.',
      '8:18': 'On the shore the crowd presses close, and Jesus points across the lake.',
      '8:19': 'A scribe in a white turban comes up to him, promising to follow anywhere.',
      '8:20': 'A fox slips out of its hole and birds fly home to their tree; he has nowhere to lay his head.',
      '8:21': 'A disciple looks back, to where a dead man is carried along the bank.',
      '8:22': 'Jesus calls him on. The bearers go their way, and he turns to the boat.',
      '8:23': 'They climb aboard, the sail comes down, and the little boat puts out in the dusk.',
      '8:24': 'Waves rise like mountains and break over the boat. In the stern, he is asleep.',
      '8:25': 'They crowd round him, and Peter shakes him awake.',
      '8:26': 'He stands and stretches out his hand; the wind drops, and the sea lies flat under the moon.',
      '8:27': 'On the shining water they turn to one another in wonder.',
      '8:28': 'At dawn, under a steep cliff, two wild men come out of the tombs.',
      '8:29': 'They come at Jesus shouting, their hands raised, and he does not move.',
      '8:30': 'High on the clifftop, a great herd of swine is feeding.',
      '8:31': 'The two men fall to their knees, begging, and look up toward the herd.',
      '8:32': 'A darkness leaves them, and the whole herd rushes down the steep place into the sea.',
      '8:33': 'The herdsmen run along the clifftop to the city; below, the two men are quiet.',
      '8:34': 'The whole city comes out to meet Jesus, and with outstretched hands they beg him to go.',
    },
    setup(k) {
      return { mem: {}, stars: D.makeStars(170, 520, 150), ...paintTownPlace(k), ...paintLakePlace(k), ...paintSteepPlace(k) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n, v), { town: 150, lake: HORIZON, steep: 190 }[where], 2.4);
      f.haze = 0.08;
      f.wash = 0.45;
      PLACES[where](f, s, A, t, v, n);
    },
    post(f, s) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      if (where === 'town') {
        const ray = s.track('cleanRay', n === 3 && v > 1.2 ? 0.7 : n === 17 ? 0.4 : 0, 1.6);
        if (ray > 0.02) D.shaft(f, t, f.sx(n === 17 ? 654 : 246, 1), n === 17 ? 232 : 222, ray, { spread: 26, lean: 40, color: 0xfff0c0 });
      }
      if (where === 'steep' && n <= 31) D.haze(f, t, 176, 216, 0xf8c8b8, 0.16, 5);
      if (where !== 'lake') return;
      const rain = s.track('squall', n === 24 || n === 25 || (n === 26 && v < 1.8) ? 1 : 0, 1.8);
      if (rain < 0.02) return;
      const streak = D.rgb(0xd4e8ec);
      for (let i = 0; i < 230 * rain; i++) {
        const fall = (h2(i, 371) + t * (1.4 + h2(i, 372) * 0.6)) % 1, x = Math.round(h2(i, 373) * 640 - fall * 130), y = Math.round(fall * 268);
        for (let j = 0; j < 8; j++) f.blend(x - Math.floor(j / 2), y + j, streak, 0.36);
      }
    },
  });
})(globalThis.Diorama);
