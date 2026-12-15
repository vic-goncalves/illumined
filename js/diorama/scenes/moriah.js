// Genesis 22. A road that climbs: from Abraham's tent at Beersheba, east across three days, to the
// foot of a mountain in the land of Moriah, and up it, the camera rising with them, to a bare summit.
// Night and the voice; a cold blue dawn; an overcast hush for the climb, the son carrying the wood and
// the father the fire and the knife. On the summit, an altar of stones. The knife is a raised hand and a
// glint, and a sudden light out of heaven stops it; a ram is caught by its horns in the thicket behind,
// and the fire is lit with it instead. Stars shine in the day sky and the sand glitters as the promise is
// sworn. Home at evening, Abraham hears of his brother's children, faint figures over the horizon, and
// among them, lit, Rebekah.
// Its own: height. The picture climbs. Ridge behind ridge in paler and paler blue, cypresses on a cold
// grey mountain, and at the top nothing around them but air, with the valley drowned in cloud below.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp } = D;
  const WORLD_W = 1260;
  const HORIZON = 176;
  const BASE = 236; // the plain
  const TENT = 70, FOOT = 700, SUMMIT = 940, ALTAR = 980, THICKET = 1030, CAMP = 640;
  const TOP = 96; // the summit's ground row
  const feet = (x) => (x < FOOT ? BASE : x < SUMMIT ? Math.round(BASE - (BASE - TOP) * D.smooth((x - FOOT) / (SUMMIT - FOOT))) : x < 1090 ? TOP : Math.round(TOP + (x - 1090) * 0.9));

  const SKIES = {
    night: { cols: [0x060a1c, 0x0c1430, 0x16204a, 0x202c56, 0x2c385e], amb: [0.42, 0.44, 0.62] },
    cold: { cols: [0x34406c, 0x6a7896, 0xa8b0bc, 0xd0ccc4, 0xe6dccc], amb: [0.86, 0.88, 0.94] },
    third: { cols: [0x6a8cbc, 0xa0b4c8, 0xd4d4c8, 0xe8e0c8, 0xf2e8d4], amb: [1.0, 0.98, 0.92] },
    hush: { cols: [0x5a6a8a, 0x7a88a0, 0x9aa4b4, 0xb4b8bc, 0xc4c4c0], amb: [0.84, 0.86, 0.9] },
    summit: { cols: [0x48546e, 0x66708a, 0x8890a2, 0xa4a8b0, 0xb4b4b4], amb: [0.76, 0.78, 0.86] },
    break: { cols: [0x8aa4d0, 0xc8d4e4, 0xfff4dc, 0xfff8e8, 0xfffcf4], amb: [1.18, 1.14, 1.04] },
    gold: { cols: [0x6a8ac4, 0xb0bcd0, 0xf0d8a8, 0xfce0a0, 0xfff0c8], amb: [1.12, 1.02, 0.84] },
    sunset: { cols: [0x2a3060, 0x5a4a70, 0xb06a64, 0xe89060, 0xf8b874], amb: [0.94, 0.76, 0.66] },
    dusk: { cols: [0x141a3c, 0x2a2c54, 0x544064, 0x8a5a64, 0xa86e64], amb: [0.62, 0.56, 0.64] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n <= 2 ? 'night' : n === 3 ? 'cold' : n === 4 ? 'third' : n <= 8 ? 'hush' : n <= 10 ? 'summit' : n <= 12 ? 'break' : n <= 18 ? 'gold' : n === 19 ? 'sunset' : n <= 23 ? 'dusk' : 'night');
  const SUN = { night: [300, 330], cold: [500, 190], third: [420, 80], hush: [400, 330], summit: [400, 330], break: [300, 50], gold: [330, 60], sunset: [40, 180], dusk: [40, 240] };
  const CAMX = (n) => (n <= 2 ? 0 : n === 3 ? 60 : n === 4 ? 330 : n === 5 ? 470 : n <= 8 ? 520 + (n - 6) * 60 : n <= 18 ? 760 : n === 19 ? 380 : 0);
  const CAMY = (n) => (n <= 5 || n >= 19 ? 0 : { 6: -18, 7: -56, 8: -100 }[n] || TOP - 228);

  const START = { abraham: TENT + 30, isaac: TENT + 50, y1: TENT + 80, y2: TENT + 96, messenger: 300 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    const abe = { person: 'abram', old: true, x: TENT + 30, dir: 1 };
    const isaac = { person: 'isaac', x: TENT + 50, dir: -1 };
    if (n === 1) Object.assign(abe, { look: 'up', hand: [5, -16] });
    if (n === 2) Object.assign(abe, { pose: 'kneel', look: 'down' });
    if (n <= 2) delete isaac.x;
    if (n === 3) { Object.assign(abe, { x: TENT + 60, pose: v < 2.5 ? 'work' : 'stand', frame: v * 3 }); isaac.x = TENT + 90; isaac.dir = -1; }
    if (n === 4) { Object.assign(abe, { x: 560, dir: 1, look: 'up', hand: [5, -20] }); Object.assign(isaac, { x: 540, dir: 1 }); }
    if (n === 5) { Object.assign(abe, { x: FOOT - 10, dir: -1, hand: [7, -14] }); Object.assign(isaac, { x: FOOT + 4, dir: 1 }); }
    if (n >= 6 && n <= 8) {
      const x = n === 6 ? 760 : n === 7 ? 830 : 890;
      Object.assign(abe, { x, dir: n === 7 ? -1 : 1, hold: 'fire', hand: [4, -12], look: n === 8 ? 'up' : 'ahead' });
      Object.assign(isaac, { x: x + (n === 7 ? 20 : 18), dir: n === 7 ? -1 : 1, hold: 'wood', hand: [3, -14], look: n === 7 ? 'up' : 'ahead' });
      if (n === 8) abe.hand = [8, -14];
    }
    if (n >= 9 && n <= 18) {
      Object.assign(abe, { x: ALTAR - 32, dir: 1 });
      if (n === 9) abe.hand = [9, -8];
      if (n === 10) Object.assign(abe, { pose: 'raise', look: 'down', hold: 'knife' });
      if (n === 11) Object.assign(abe, { pose: 'raise', look: 'up', hold: 'knife' });
      if (n === 12) Object.assign(abe, { pose: 'kneel', look: 'up' });
      if (n === 13) Object.assign(abe, { x: THICKET - 16, look: 'ahead', hand: [7, -10] });
      if (n === 14) Object.assign(abe, { x: ALTAR - 36, hand: [6, -18], smile: true });
      if (n === 15) Object.assign(abe, { x: ALTAR - 36, look: 'up' });
      if (n === 16) Object.assign(abe, { x: ALTAR - 36, pose: 'kneel', look: 'down' });
      if (n === 17 || n === 18) Object.assign(abe, { x: ALTAR - 36, pose: n === 17 ? 'kneel' : 'stand', look: 'up' });
      // Isaac: bound on the altar (9-11), sitting up (12), beside his father after
      if (n <= 11) Object.assign(isaac, { x: ALTAR + 4, pose: 'lie', dir: 1, y: TOP - 21, blink: true });
      else if (n === 12) Object.assign(isaac, { x: ALTAR + 34, pose: 'sit', dir: -1, y: TOP + 3, look: 'ahead' });
      else Object.assign(isaac, { x: ALTAR - 58, dir: 1, look: n === 15 || n === 17 ? 'up' : 'ahead', pose: n === 16 ? 'kneel' : 'stand' });
    }
    if (n === 19) { Object.assign(abe, { x: 260, dir: -1 }); Object.assign(isaac, { x: 280, dir: -1 }); }
    if (n >= 20) { Object.assign(abe, { x: TENT + 40, dir: 1, look: n >= 21 ? 'up' : 'ahead', pose: n >= 22 ? 'sit' : 'stand' }); Object.assign(isaac, { x: TENT + 64, dir: -1, look: n === 23 ? 'up' : 'ahead' }); }
    at.abraham = abe;
    if (isaac.x !== undefined) at.isaac = isaac;
    // the two young men, who wait below with the ass (5-18)
    if (n >= 3 && n <= 19) {
      const wait = n >= 5 && n <= 18;
      const x = n === 3 ? TENT + 110 : n === 4 ? 590 : n === 19 ? 300 : CAMP;
      at.y1 = { person: 'son2', x, dir: wait ? -1 : n === 19 ? -1 : 1, pose: wait && n > 5 ? 'sit' : 'stand' };
      at.y2 = { person: 'jubal', x: x + 16, dir: wait ? -1 : n === 19 ? -1 : 1, pose: wait && n > 5 ? 'sit' : 'stand' };
    }
    if (n >= 20 && n <= 22) at.messenger = { person: 'eliezer', x: TENT + 110, dir: -1, hand: n === 20 ? [7, -14] : n === 21 ? [6, -18] : null, hold: 'staff' };
    return at;
  }

  const ROCK = [0xe4e2dc, 0xb8b8bc, 0x8c8e9c, 0x646878];
  function paintMountain(k) {
    const L = k.layer(WORLD_W - FOOT + 60, 270 - 80), wx0 = FOOT - 60;
    D.paintRange(L, { ridge: (x) => (x < 60 ? L.h : feet(x + wx0) - 80), cols: ROCK, grain: 20, seed: 221 });
    // the ground they walk on, laid over the rock: thin along the climb, broad on the summit
    const TURF = [0xd8d4c4, 0xbcb8a4, 0x9c9c88, 0x7c8070];
    for (let x = 50; x < L.w; x++) {
      const wx = x + wx0, top = feet(wx) - 80, deep = 9 + 40 * clamp(1 - Math.abs(wx - 1010) / 130, 0, 1) + vnoise(x / 9, 2, 222) * 12;
      for (let d = 0; d < deep; d++) L.put(x, top + d, d < 1 ? 0xf4f0e4 : TURF[clamp(Math.floor(d / 16 + vnoise(x / 16, (d + x * 0.1) / 3, 223) * 2.4 - 0.4 + bayer(x, top + d)), 0, 3)]);
    }
    for (let i = 0; i < 70; i++) { const x = 60 + h2(i, 230) * (L.w - 70), d = 3 + h2(i, 231) * 34, y = feet(x + wx0) - 80 + d, r = 1 + Math.floor(d / 11 + h2(i, 232) * 2); L.ellipse(x, y, r * 1.7, r, (xx, yy) => (yy < y ? ROCK[0] : ROCK[2])); }
    return L;
  }
  D.scene({
    id: 'moriah',
    textArea: 'top',
    verses: {
      '22:1': 'Night at Beersheba. A voice calls; old Abraham stands at his tent and looks up: here I am.',
      '22:2': 'He sinks to his knees and bows his head as he is told what to do.',
      '22:3': 'A cold dawn. He splits wood and saddles the ass; Isaac and two young men are ready to go.',
      '22:4': 'The third day. Abraham lifts his eyes: a mountain stands far off.',
      '22:5': 'At its foot he tells the young men to wait with the ass.',
      '22:6': 'They climb, Isaac carrying the wood, Abraham the fire and the knife.',
      '22:7': 'Isaac turns to his father: here is the fire and the wood, but where is the lamb?',
      '22:8': 'Abraham lays a hand toward him: God will provide. They climb on together.',
      '22:9': 'The summit. An altar of stones, the wood laid in order, and Isaac bound upon it.',
      '22:10': 'Abraham lifts his hand with the knife.',
      '22:11': 'Light breaks out of heaven; he looks up, his hand still raised.',
      '22:12': 'He drops to his knees; Isaac, unbound, sits up beside the altar.',
      '22:13': 'Behind them a ram is caught by its horns in the thicket. Abraham takes it, and the fire is lit.',
      '22:14': 'Gold light on the mountain: the LORD will provide.',
      '22:15': 'The light calls a second time.',
      '22:16': 'Abraham kneels, and Isaac with him.',
      '22:17': 'Stars shine out in the day sky, and the sand below glitters without number.',
      '22:18': 'The light runs down the mountain and out over all the land.',
      '22:19': 'Sunset. They come down to the young men and go home together to Beersheba.',
      '22:20': 'Evening at the tent. A messenger comes with news of Abraham’s brother Nahor.',
      '22:21': 'Faint figures rise over the horizon: Nahor’s sons by Milcah, one by one.',
      '22:22': 'More of them, eight in all.',
      '22:23': 'Among them a young woman, lit, with a water jar: Rebekah.',
      '22:24': 'Night falls; four more faint figures stand at the end of the line.',
    },

    setup(k) {
      // three days of country: rose loess at Beersheba, then dry hill pasture, then grey stony ground
      const ground = k.layer(WORLD_W, 100);
      const LOESS = [0xe8c4b0, 0xd8a894, 0xbc8878, 0x986860], HILL = [0xd4d0a8, 0xb8b484, 0x989464, 0x747450], STONY = [0xd0ccc4, 0xb0aca8, 0x8c8a8c, 0x6c6c74];
      D.paintLand(ground, {
        top: 170, line: (x) => 190 + Math.sin(x / 58) * 6 + Math.sin(x / 21) * 2, seed: 221,
        cols: (x, y) => { const e = x + (vnoise(x / 24, y / 8, 224) - 0.5) * 110 + (bayer(x, y) - 0.5) * 36; return e < 330 ? LOESS : e < 590 ? HILL : STONY; },
        marks: [['grass', 4, [0xd4cc90, 0xa0a068, 0x606440], (x) => x > 300 && x < 640], ['stone', 2.4, [0xf0ece4, 0xb4b0b0, 0x74727c], (x) => x > 430]],
        over: (x, y) => D.trail(x, y, 241 + Math.sin(x / 44) * 3, 6, [0xe8dcc4, 0xd0c0a8], 225),
      });
      const MIST = 0xc4ccd8;
      const ranges = [
        [k.layer(640, 180), [0xb4c0d4, 0xa4b2c8, 0x98a6be, 0x8c9ab4], D.ridge(226, 44, 34, 110, 0.4), 22],
        [k.layer(760, 180), [0x98a8c0, 0x8494b0, 0x7080a0, 0x607090], D.ridge(227, 54, 42, 80, 0.5), 17],
        [k.layer(920, 180), [0x8090a8, 0x687890, 0x546480, 0x44546e], D.ridge(228, 62, 40, 60, 0.6), 14],
      ].map(([L, cols, ridge, grain], i) => { D.paintRange(L, { ridge, cols, foot: MIST, grain, seed: 226 + i, light: 1 }); return L; });
      const mountain = paintMountain(k);
      const tent = D.paintTent(k, { w: 104, h: 56, poles: 4, cols: [0x8c5c58, 0x643c44, 0x402a34], stripe: 0xd89c70, open: [0.5, 0.86] });
      const trees = [1.1, 1.45, 0.9, 1.25].map((size, i) => D.paintPlant(k, 'cypress', 229 + i, size));
      const oak = D.paintPlant(k, 'oak', 233, 0.75, [0xb0b480, 0x8c9464, 0x6c784c, 0x50603c, 0x3c4a30]);
      const thicket = D.paintPlant(k, 'thorn', 234, 1.5);
      const deck = k.layer(820, 120); D.paintCloud(deck, 'bars', 235, [0xd0d4dc, 0xa8b0c0, 0x7c8498], 0.85);
      return { ground, ranges, mountain, tent, trees, oak, thicket, deck, stars: D.makeStars(300, 900, 170), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('camX', CAMX(n), n === 19 ? 7 : 6), s.track('camY', CAMY(n), 6));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      f.wash = 0.7;
      const grey = s.track('grey', n >= 5 && n <= 10 ? 1 : 0, n === 11 ? 1 : 3);
      if (night < 0.45 && grey < 0.5) D.shine(f, sx, sy, n === 11 || n === 12 ? { r: 12, halo: 130, cols: [0xffffff, PAL.honey[0]] } : undefined); else D.overcast(f);
      D.drift(f, t, A.deck, 0.06, 1.5, { y: 10, reveal: grey });
      // the stars of the promise, shining in the day (22:17)
      const promise = s.track('promise', n === 17 ? 1 : 0, 2);
      D.drawStars(f, t, A.stars, Math.max(night, promise * 0.9));

      // Nahor's children over the horizon (22:21-24), and Rebekah lit among them (22:23)
      const vis = s.track('kin', n >= 21 ? 1 : 0, 2);
      if (vis > 0.01) {
        const V = f.at(0.04, { sky: true, reveal: vis * 0.8 }), rise = (x, w, o) => D.person(V, x, Math.round(124 + Math.sin(x / 40) * 4), { who: w, figure: 'vision', dir: -1, ...o });
        f.light(250 + f.camX * 0.96, 118, 130, vis * 0.55, 1);
        ['son', 'son2', 'nahor', 'haran', 'cainan', 'jared', 'enos', 'lot'].slice(0, n === 21 ? 3 : 8).forEach((w, i) => rise(96 + i * 24, w));
        if (n >= 23) { rise(312, 'rebekah', { hold: 'jar', hand: [3, -20] }); f.light(312 + f.camX * 0.96, 110, 34, vis, 1); }
        if (n >= 24) ['daughter', 'son', 'son2', 'daughter2'].forEach((w, i) => rise(352 + i * 22, w));
      }
      A.ranges.forEach((L, i) => f.layer(L, [0.15, 0.3, 0.5][i], { y: [96, 104, 112][i] }));
      f.layer(A.ground, 1, { y: 170 });
      f.layer(A.mountain, 1, { x: FOOT - 60, y: 80 });
      [[672, 214], [716, 0], [792, 0], [1142, 0]].forEach(([x, y], i) => D.place(f, A.trees[i], x, y || feet(x) + 5));
      D.place(f, A.oak, 420, 206);
      D.place(f, A.tent, TENT - 6, 224);
      D.place(f, A.thicket, THICKET + 6, TOP + 5);
      const P = f.at(1);
      // the ram, caught by its horns (22:13), led out to the altar
      const ram = s.track('ram', n === 13 ? 1 : 0, 1.5);
      if (ram > 0.01 || n === 13) { const R = f.at(1, { reveal: Math.max(ram, 0.01) }).as('ram'), rx = THICKET + 2, ry = TOP + 6; R.ellipse(rx, ry - 9, 9, 6, (x, y) => (y < ry - 11 ? 0xf4ecdc : vnoise(x, y, 3) > 0.5 ? 0xd8ccb8 : 0xb4a894)); for (const d of [-6, -3, 4, 7]) R.rect(rx + d, ry - 4, 2, 5, 0x584840); R.ellipse(rx - 11, ry - 14, 4, 3, 0x786454); for (let a = 0; a < 5.2; a += 0.25) R.rect(rx - 8 + Math.cos(a) * (4.6 - a * 0.5), ry - 18 + Math.sin(a) * (4.6 - a * 0.5), 2, 2, a % 0.5 ? 0xe8d0a0 : 0xa8885c); }
      // the altar of stones and the wood on it (22:9 on)
      const altar = s.track('altar', n >= 9 && n <= 18 ? 1 : 0, 2);
      if (altar > 0.01) {
        const M = f.at(1, { reveal: altar }).as('altar');
        for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const w = 8 + h2(i, r) * 3, x0 = ALTAR - 21 + i * 9 + (r % 2) * 3, y0 = TOP - 3 - r * 5; M.rect(x0, y0, w, 5, (x, y) => (y === y0 ? ROCK[0] : x > x0 + w - 3 || y === y0 + 4 ? ROCK[3] : ROCK[1])); }
        for (let i = 0; i < 7; i++) M.line(ALTAR - 20 + (i % 3) * 2, TOP - 14 - i, ALTAR + 24 - (i % 2) * 3, TOP - 15 - ((i * 3) % 7), i % 2 ? PAL.wood[3] : PAL.wood[1]);
      }
      // the fire on the altar, with the ram (22:13-14)
      const fire = s.track('fire', n >= 13 && n <= 18 ? 1 : 0, 2);
      if (fire > 0.01) { D.fire(P, t, ALTAR + 2, TOP - 18, 17, 26, fire); f.light(ALTAR, TOP - 24, 80, fire * 0.7, 1); }
      A.fire = fire;
      // the ass at Beersheba and waiting below (3-19)
      if (n >= 3) { const ax = n === 3 ? TENT + 130 : n === 4 ? 610 : n <= 18 ? CAMP + 40 : n === 19 ? 320 : TENT + 140; D.creature(P, 'donkey', s.track('assX', ax, n === 19 ? 7 : 5) | 0, feet(ax) + 2, { dir: n >= 19 ? -1 : 1, pose: n >= 5 && n <= 18 ? 'graze' : undefined, frame: t * 4 }); }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: (x) => feet(x) + 3, walk: () => (n === 4 || n === 19 ? { pace: 70, max: 6 } : { pace: 40, max: 5 }) });
      // the knife's glint (22:10-11)
      if (n === 10 || n === 11) { const kx = Math.round(A.mem.abraham), ky = feet(kx) - 32; P.put(kx + 3, ky, PAL.stone[0]); P.put(kx + 3, ky - 1, PAL.cream); if (n === 10) P.glow(kx + 3, ky - 2, [1, 1, 1], 0.6 + 0.4 * Math.sin(t * 6)); }

      // light out of heaven (22:11-12, 15-18)
      A.heaven = s.track('heaven', n === 11 || n === 12 || n === 15 ? 1 : n >= 16 && n <= 18 ? 0.6 : 0, n === 11 ? 0.8 : 2);
      if (A.heaven > 0.01) f.light(ALTAR - 20, TOP - 40, 110, A.heaven * 0.9, 1);
      // the night voice at the tent (22:1-2)
      A.voice = s.track('voice', n <= 2 ? 1 : 0, 2);
      if (A.voice > 0.01) f.light(TENT + 50, BASE - 34, 90, A.voice * 0.7, 1);
      if (n >= 20) { D.fire(P, t, TENT + 86, BASE + 6, 4, 13); f.light(TENT + 86, BASE, 70, 0.7, 1); }
      // blessing running out over the land (22:18)
      A.land = s.track('land', n === 18 ? 1 : 0, 3);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // shafts from heaven
      if (A.heaven > 0.01) {
        D.shaft(f, t, f.sx(ALTAR - 24, 1), f.sy(TOP, 1) + 4, A.heaven, { spread: 58, lean: -60, color: 0xfff6dc });
      }
      // cloud lying in the valley below the summit
      D.haze(f, t, 178, 262, 0xdce2ea, s.track('cloudsea', n >= 8 && n <= 18 ? 0.8 : 0, 3) * (f.camY < -60 ? 1 : 0), 0.04);
      // smoke going up from the altar
      if (A.fire > 0.05) D.particles(t, 0.5, 6, (i, age, k) => f.puff(f.sx(ALTAR, 1) + Math.sin(i + age) * 3 + age * 2, f.sy(TOP - 22, 1) - age * 10, 2 + k * 6, A.fire * 0.5 * (1 - k), PAL.stone[1]));
      // the sand glittering without number (22:17)
      if (n === 17) for (let i = 0; i < 160; i++) if (Math.sin(t * 3 + i * 7.1) > 0.6) f.add(h2(i, 3) * 480, f.sy(BASE, 1) - 40 + h2(i, 4) * 70, 0.5, 0.45, 0.3);
      // the land lit as the light runs out over it (22:18)
      if (A.land > 0.01) for (let i = 0; i < 60; i++) { const k = (t * 0.3 + h2(i, 6)) % 1; f.add(h2(i, 7) * 480, 150 + k * 120, 0.3 * A.land * (1 - k), 0.26 * A.land * (1 - k), 0.12 * A.land * (1 - k)); }
    },
  });
})(globalThis.Diorama);
