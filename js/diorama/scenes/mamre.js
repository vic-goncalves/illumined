// Genesis 18. The heat of the day at Mamre: a long black goat-hair tent, a great oak, and three
// travellers standing where no one was. Abraham runs, bows, washes their feet, and feeds them under the
// oak while Sarah bakes at the hearth and listens from the tent door, and laughs. In the afternoon the
// men walk east with him to the edge of the hills, where the land falls away to the plain of Jordan and
// Sodom lies far below in the haze. Two go down; Abraham stays before the LORD as the light fails, and
// pleads: points of light over the distant city, fifty, forty-five, forty, thirty, twenty, ten.
// Its own: shade. The great oak's canopy roofs the whole first half, dark leaves across the top of the
// frame and coins of sun on the ground; then the walk out from under it into nothing but air and distance.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp } = D;
  const WORLD_W = 1000;
  const HORIZON = 134;
  const FEET = 234;
  const TENT = 40, HEARTH = 150, OAK = 250, HERD = 430, EDGE = 760;
  const CITY = 668, CITY2 = 742, PLAIN_Y = HORIZON + 24; // Sodom and Gomorrah on the plain below (depth 0.55)

  const SKIES = {
    heat: { cols: [0x8aa4c4, 0xc4ccd0, 0xf0ead8, 0xfff6e0, 0xfffaec], amb: [1.14, 1.1, 1.0] },
    after: { cols: [0x7090c0, 0xa8b8cc, 0xe8d8b8, 0xf8e0b0, 0xfce8c4], amb: [1.06, 0.98, 0.86] },
    late: { cols: [0x4a5e98, 0x8a8aa8, 0xd8aa88, 0xf0c088, 0xf8d4a0], amb: [1.0, 0.86, 0.72] },
    dusk: { cols: [0x262a56, 0x4a3a66, 0x8a4a60, 0xc06450, 0xe08a5c], amb: [0.82, 0.64, 0.62] },
    dusk2: { cols: [0x1e2450, 0x3e3462, 0x7a445e, 0xa85a54, 0xc87458], amb: [0.74, 0.6, 0.62] },
    gloam: { cols: [0x141a3c, 0x262a54, 0x4a3a62, 0x7a4a5e, 0x9a5a5a], amb: [0.62, 0.54, 0.66] },
    gloam2: { cols: [0x0e1434, 0x1c224a, 0x34305a, 0x543e5c, 0x6a4a5a], amb: [0.52, 0.5, 0.66] },
    night: { cols: [0x080a1c, 0x0e1430, 0x18204a, 0x242c56, 0x30365e], amb: [0.42, 0.44, 0.62] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  // the light fails a little more with each of Abraham's questions (18:22-33)
  const skyName = (n) => (n <= 8 ? 'heat' : n <= 15 ? 'after' : n <= 21 ? 'late' : n <= 23 ? 'dusk' : n <= 25 ? 'dusk2' : n <= 27 ? 'gloam' : n <= 29 ? 'gloam2' : 'night');
  const SUN = { heat: [250, 22], after: [330, 70], late: [-60, 150], dusk: [-60, 200], dusk2: [-60, 220], gloam: [-60, 240], gloam2: [-60, 260], night: [-60, 300] };
  const CAM = (n) => (n === 1 ? 0 : n === 7 ? 110 : n <= 15 ? 40 : n <= 17 ? 300 : n <= 21 ? 470 : 520);
  // how many of the righteous Abraham asks for (18:24-32)
  const ASK = { 24: 50, 25: 50, 26: 50, 27: 50, 28: 45, 29: 40, 30: 30, 31: 20, 32: 10, 33: 10 };

  const START = { abraham: TENT + 70, sarah: TENT + 20, lord: 330, a1: 350, a2: 368, lad: HERD + 20 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    const abe = { person: 'abram', old: true, x: TENT + 70, dir: 1 };
    const guests = n >= 2 && n <= 33;
    // the three sit under the oak from 18:4 to 18:15
    const seated = n >= 4 && n <= 15;
    const eat = (i) => (n === 8 && Math.floor(v * 1.5 + i) % 3 === 0 ? [4, -14] : null);
    if (guests) {
      if (n <= 3) { at.lord = { person: 'visitor', x: 330, dir: -1 }; at.a1 = { person: 'angel', x: 348, dir: -1 }; at.a2 = { person: 'angel2', x: 366, dir: -1 }; }
      else if (seated) {
        const turn = n >= 13 ? -1 : 1;
        at.lord = { person: 'visitor', x: OAK - 22, dir: turn, pose: n === 14 ? 'stand' : 'sit', hand: n === 10 || n === 14 ? [6, -18] : n === 15 ? [7, -16] : eat(0), look: n === 13 ? 'ahead' : 'ahead' };
        at.a1 = { person: 'angel', x: OAK + 2, dir: -1, pose: 'sit', hand: eat(1) };
        at.a2 = { person: 'angel2', x: OAK + 22, dir: -1, pose: 'sit', hand: eat(2) };
      } else if (n <= 21) {
        const go = n === 16 ? 430 : n === 17 ? 560 : 680;
        at.lord = { person: 'visitor', x: go, dir: n === 17 || n === 19 ? -1 : 1, hand: n === 19 ? [7, -14] : null };
        at.a1 = { person: 'angel', x: go + 20, dir: 1, look: n >= 20 ? 'down' : 'ahead' };
        at.a2 = { person: 'angel2', x: go + 36, dir: 1, look: n >= 20 ? 'down' : 'ahead' };
        if (n === 21) at.lord = { person: 'visitor', x: 720, dir: 1, look: 'down' };
      } else {
        // two go down toward Sodom (18:22); the LORD stays until 18:33
        if (n < 33) at.lord = { person: 'visitor', x: 716, dir: -1, hand: n === 26 || n === 28 || n === 29 || n === 30 || n === 31 || n === 32 ? [6, -14] : null };
      }
    }
    if (n === 1) Object.assign(abe, { x: TENT + 70, pose: 'sit', dir: 1, blink: v % 3 < 1.2 }); // dozing in the heat
    else if (n === 2) Object.assign(abe, { x: 306, pose: v > 3 ? 'kneel' : 'stand', look: 'down', dir: 1 });
    else if (n === 3) Object.assign(abe, { x: 306, pose: 'kneel', look: 'up', hand: [6, -12] });
    else if (n === 4) Object.assign(abe, { x: OAK - 50, dir: 1, hold: 'sack', hand: [5, -10] }); // the water jar
    else if (n === 5) Object.assign(abe, { x: OAK - 46, dir: 1, look: 'down', hand: [2, -15] });
    else if (n === 6) Object.assign(abe, { x: TENT + 54, dir: -1, hand: [7, -15] });
    else if (n === 7) Object.assign(abe, { x: HERD - 16, dir: 1, hand: [7, -10] });
    else if (n === 8) Object.assign(abe, { x: OAK - 44, dir: 1, look: 'down' });
    else if (n === 9) Object.assign(abe, { x: OAK - 44, dir: -1, hand: [8, -16] });
    else if (n <= 12) Object.assign(abe, { x: OAK - 44, dir: 1, look: n === 11 ? 'down' : 'ahead' });
    else if (n <= 15) Object.assign(abe, { x: OAK - 44, dir: n === 13 ? -1 : 1, look: n === 14 ? 'up' : 'ahead' });
    else if (n <= 21) Object.assign(abe, { x: n === 16 ? 410 : n === 17 ? 540 : n === 21 ? 694 : 660, dir: n === 19 ? 1 : 1, look: n >= 20 ? 'down' : 'ahead' });
    else if (n === 33) Object.assign(abe, { x: 420, dir: -1, look: 'down' });
    else {
      const kneel = n === 27 || n === 30 || n === 32;
      Object.assign(abe, { x: n === 22 ? 676 : 690, dir: 1, pose: n === 25 ? 'raise' : kneel ? 'kneel' : 'stand', look: n === 27 || n === 32 ? 'down' : 'up', hand: n === 23 || n === 24 || n === 28 || n === 31 ? [7, -14] : null });
    }
    at.abraham = abe;
    // Sarah: at the hearth (18:6-8), then in the tent door behind him (18:9-15)
    if (n >= 6 && n <= 8) at.sarah = { person: 'sarai', old: true, x: HEARTH - 12, dir: 1, pose: 'work' };
    else if (n >= 9 && n <= 15) at.sarah = { person: 'sarai', old: true, x: n === 15 ? TENT + 84 : TENT + 62, dir: n === 12 ? -1 : 1, look: n === 11 || n === 15 ? 'down' : 'ahead', smile: n === 12, hand: n === 12 ? [2, -17] : n === 15 ? [6, -15] : null };
    // the young man who dresses the calf (18:7-8)
    if (n === 7) at.lad = { person: 'son2', x: HERD + 4, dir: -1 };
    if (n === 8) at.lad = { person: 'son2', x: HEARTH + 26, dir: 1, pose: 'work' };
    return at;
  }

  // the camp on its shelf of the hills, the land sinking toward the brink, and the brink itself
  const land = (x) => 172 + 36 * clamp((x - 500) / 170, 0, 1) ** 1.4 + Math.sin(x / 31) * 2.5 + Math.sin(x / 13);
  const brink = (y) => EDGE - 24 - (y - 200) * 0.5 + (vnoise(y / 7, 2, 7) - 0.5) * 34;

  // The plain of Jordan far below: baked flats, the salt sea, a green thread of river, two cities.
  function paintPlain(L) {
    D.paintLand(L, {
      line: 0, bottom: 110, seed: 181, cols: [0xd8c4bc, 0xccb09c, 0xb8987c, 0xa08064, 0x806450],
      over: (x, y) => {
        const s = (x - 800) / 260, shore = 12 + Math.sin(x / 40) * 3;
        if (x > 770 && y > 5 && y < shore + s * 10) return y < 7 || (x * 3 + y * 17) % 37 < 5 ? 0xe4ecf0 : y < 12 ? 0x9cb4cc : 0x7494b8;
        const d = Math.abs(x - 640 - Math.sin(Math.log(y + 4) * 6) * (20 + y * 0.6)), w = 0.8 + y * 0.03;
        return d < w ? 0xb4ccd8 : d < w * 3.5 + 1 ? 0x7c9060 : null;
      },
    });
    for (const [cx, w] of [[CITY, 64], [CITY2, 40]]) {
      const base = PLAIN_Y - HORIZON;
      for (let r = 2; r >= 0; r--) for (let b = -w / 2 + r * 5; b < w / 2 - r * 5; b += 6) { const h = 5 + h2(b + 99, cx + r) * 7; for (let y = 0; y < h; y++) for (let x = 0; x < 6; x++) L.put(cx + b + x, base - 2 - r * 5 - y, x > 3 ? 0x947468 : y > h - 2 ? 0xf8e4c8 : y === 3 && x === 1 ? 0x443438 : 0xd8b494); }
      for (let x = -w / 2 - 3; x <= w / 2 + 3; x++) for (let y = 0; y < 5; y++) L.put(cx + x, base - 2 + y, y === 0 ? 0xf4dcbc : Math.abs(x) < 3 && y > 1 ? 0x34282c : x % 8 === 0 ? 0x9c7c68 : 0xc4a084);
    }
  }
  D.scene({
    id: 'mamre',
    textArea: 'top',
    verses: {
      '18:1': 'The heat of the day at Mamre. Abraham, old now, sits in the door of his black tent beneath a great oak.',
      '18:2': 'He looks up: three men stand nearby. He runs to them and bows to the ground.',
      '18:3': 'On his knees he looks up at them and asks them not to pass by.',
      '18:4': 'He brings water; the three sit down to rest in the shade of the oak.',
      '18:5': 'He bows his head, his hand on his heart, promising bread.',
      '18:6': 'He hurries to the tent. Sarah kneads the meal and bakes cakes on the hearth; smoke rises.',
      '18:7': 'Abraham runs out to the herd and gives a young calf to a young man.',
      '18:8': 'Butter, milk, cakes and meat are set out on a cloth; Abraham stands by while they eat.',
      '18:9': 'They ask for Sarah; he turns and points to the tent.',
      '18:10': 'The first of them lifts his hand: Sarah will have a son. She listens in the tent door behind them.',
      '18:11': 'The light softens. Two old people: Abraham bows his head; Sarah stands in the doorway.',
      '18:12': 'Sarah turns aside, her hand at her mouth, and laughs to herself.',
      '18:13': 'The visitor turns toward the tent.',
      '18:14': 'He rises, his hand lifted: is any thing too hard for the LORD?',
      '18:15': 'Sarah steps out, eyes down, her hand raised: she did not laugh. He answers her: but you did.',
      '18:16': 'Afternoon. The men set out east, and Abraham walks with them.',
      '18:17': 'On the path the first of them looks back at Abraham.',
      '18:18': 'They come to the edge of the hills: far below lies the plain of Jordan, with the Salt Sea beyond.',
      '18:19': 'He lays his hand toward Abraham, close beside him in the evening gold.',
      '18:20': 'They all look down at the plain, where smoke rises over Sodom and Gomorrah.',
      '18:21': 'He steps to the edge and looks down at the cities.',
      '18:22': 'Dusk. Two of them go down toward Sodom; Abraham stands before the LORD.',
      '18:23': 'Abraham draws near, his hand held out.',
      '18:24': 'Fifty small lights kindle over the distant city.',
      '18:25': 'Abraham lifts his arms: shall not the Judge of all the earth do right?',
      '18:26': 'The LORD answers, and the fifty lights shine steady.',
      '18:27': 'Abraham kneels, his head bowed: he is but dust and ashes.',
      '18:28': 'He asks again; five of the lights go out. Forty-five.',
      '18:29': 'Forty.',
      '18:30': 'The light is failing. He kneels and asks for thirty.',
      '18:31': 'He rises and asks for twenty. Stars come out.',
      '18:32': 'He bows to the ground and asks one last time: ten lights remain.',
      '18:33': 'The LORD goes his way into the night, and Abraham walks home alone.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 120);
      const TURF = [0xd0d098, 0xb4b870, 0x949c54, 0x747e40, 0x586434], SHADE = [0x8c9c74, 0x6c8058, 0x546848, 0x40543e, 0x304234], CHALK = [0xf0e4cc, 0xdccaa8, 0xc0aa88, 0xa08c70, 0x80705c];
      const dry = (x, y) => (x - 430) / 170 > vnoise(x / 30, y / 9, 182) * 0.7 + bayer(x, y) * 0.3;
      D.paintLand(ground, {
        top: 150, line: land, seed: 181,
        cols: (x, y) => {
          if (dry(x, y)) return CHALK;
          // the oak's pool of shade, with coins of sunlight where the leaves part
          const r = Math.hypot((x - OAK - 60) / 185, (y - 236) / 34) + (vnoise(x / 14, y / 5, 183) - 0.5) * 0.3;
          return r < 1 && vnoise(x / 6.5, y / 2.6, 184) < 0.7 ? SHADE : TURF;
        },
        marks: [['grass', 9, [0xc8cc7c, 0x949c54, 0x4c5c34], (x, y) => !dry(x, y)], ['stone', 2.6, [0xfcf4e0, 0xc8b898, 0x847460], dry], ['grass', 1.4, [0xd4bc80, 0x9c8858, 0x64563c], dry]],
        over: (x, y, p) => {
          const past = x - brink(y);
          if (past > 14) return false;
          if (past > -6) return bayer(x, y) < 0.5 + past / 30 ? 0x6c5c58 : 0x948070;
          return x > OAK + 90 + vnoise(x / 9, y / 3, 3) * 60 ? D.trail(x, y, 242 + Math.sin(x / 50) * 3, Math.min(6, (x - OAK - 90) / 14), [0xecdab4, 0xd8c094], 4) : null;
        },
      });
      const plain = k.layer(1100, 140); paintPlain(plain);
      const moab = k.layer(800, 60); D.paintRange(moab, { ridge: D.ridge(185, 34, 24, 100, 0.4), cols: [0xe0c4bc, 0xc4a4a8, 0xa88c9c, 0x8c7890], foot: 0xe0ccc4, strata: 9, grain: 18, seed: 185, light: -1 });
      // the hill country's shoulder, falling east to the plain; nearer, the spurs below the brink
      const shoulder = k.layer(640, 150); D.paintRange(shoulder, { ridge: (x) => 20 + D.ridge(186, 14, 22, 60, 0.4)(x) + Math.max(0, x - 400) * 0.9, cols: [0xc8c8a0, 0xa8ac80, 0x8c9068, 0x707454], foot: 0xc4c09c, grain: 24, seed: 186 });
      const spurs = k.layer(1300, 110); D.paintRange(spurs, { ridge: (x) => D.ridge(187, 74, 66, 44, 0.6)(x) + Math.max(0, 620 - x) * 0.5 - Math.max(0, x - 900) * 0.1, cols: [0xd8b094, 0xb08870, 0x886460, 0x604a54], strata: 11, grain: 14, seed: 187 });
      const tent = D.paintTent(k, { w: 132, h: 60, poles: 4, cols: [0x54464a, 0x382e34, 0x241e26], stripe: 0x6c5850, open: [0.1, 0.86] });
      const oak = D.paintPlant(k, 'oak', 181, 2.5, [0xa8b86c, 0x7c964e, 0x587640, 0x3c5834, 0x283e2a]);
      const oak2 = D.paintPlant(k, 'oak', 182, 0.8);
      const cloud = k.layer(760, 70); D.paintCloud(cloud, 'bars', 188, [0xf8c8a0, 0xd89488, 0x9c6c80], 0.55);
      return { ground, plain, moab, shoulder, spurs, tent, oak, oak2, cloud, stars: D.makeStars(320, 700, 170), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), n === 18 ? 7 : 5));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      f.wash = 0.7;
      if (night < 0.45 && sx > -30) D.shine(f, sx, sy, { r: n <= 8 ? 13 : 8, halo: n <= 8 ? 90 : 46 }); else D.overcast(f);
      const bars = s.track('bars', n >= 16 && n <= 30 ? 1 : 0, 4);
      if (bars > 0.01) D.drift(f, t, A.cloud, 0.1, 1, { y: 54, reveal: bars });
      D.drawStars(f, t, A.stars, n >= 31 ? night : night * 0.4);

      f.layer(A.moab, 0.25, { y: HORIZON - 44 });
      f.layer(A.plain, 0.55, { y: HORIZON });
      f.layer(A.shoulder, 0.55, { y: HORIZON - 30 });
      f.layer(A.spurs, 0.8, { y: 166 });
      const P = f.at(1), Pl = f.at(0.55);
      // smoke over the cities (18:20 on)
      A.smoke = s.track('smoke', n >= 20 ? 1 : 0, 3);
      f.layer(A.ground, 1, { y: 150 });

      D.place(f, A.oak2, 540, 204);
      D.place(f, A.tent, TENT + 24, FEET - 4);
      D.place(f, A.oak, OAK + 74, FEET - 4, { flat: true });
      // the hearth: ring of stones, and fire while Sarah bakes (18:6-8)
      const fire = s.track('fire', n >= 6 && n <= 8 ? 1 : n >= 9 && n <= 15 ? 0.3 : 0, 2);
      for (let i = 0; i < 9; i++) { const a = i * 0.7; P.rect(HEARTH + Math.cos(a) * 9 - 1, FEET + 2 + Math.sin(a) * 3, 3, 2, i % 2 ? PAL.stone[2] : PAL.stone[4]); }
      if (fire > 0.01) {
        D.fire(P, t, HEARTH, FEET + 1, 5, 13, fire);
        f.light(HEARTH, FEET - 3, 60, fire * 0.6, 1);
      }
      A.fire = fire;
      // the meal on a cloth in the oak's shade (18:8-15), and the water jar (18:4)
      const meal = s.track('meal', n >= 8 && n <= 15 ? 1 : 0, 1.5);
      if (meal > 0.01) {
        const M = f.at(1, { reveal: meal });
        M.poly([[OAK - 30, FEET + 2], [OAK + 34, FEET + 2], [OAK + 42, FEET + 11], [OAK - 38, FEET + 11]], (x, y) => (y > FEET + 9 ? 0xb85c48 : (x + y) % 11 === 0 ? PAL.sand[1] : PAL.cream));
        for (const [dx, c] of [[-18, PAL.honey[2]], [-12, PAL.honey[2]], [-4, PAL.terra[3]], [6, PAL.cream], [14, PAL.honey[3]]]) { M.ellipse(OAK + dx + 2, FEET + 6, 4, 1.8, 0x8c5c44); M.ellipse(OAK + dx + 2, FEET + 5, 3, 1.6, c); }
      }
      if (n >= 4 && n <= 15) { P.ellipse(OAK - 36, FEET - 1, 4, 5, PAL.terra[2]); P.ellipse(OAK - 37, FEET - 2, 2, 3, PAL.terra[1]); P.rect(OAK - 38, FEET - 8, 4, 3, PAL.terra[1]); }
      // the herd, and the calf brought out (18:7)
      if (n <= 21) for (let i = 0; i < 4; i++) D.creature(P, 'ox', HERD + 30 + i * 22 + Math.round(Math.sin(t * 0.2 + i) * 2), FEET - 8 + (i % 2) * 10, { dir: i % 2 ? 1 : -1, pose: 'graze' });
      if (n === 7) { const k = clamp(s.vt / 4, 0, 1); D.creature(P, 'calf', Math.round(HERD + 14 - k * 8), FEET + 1, { dir: -1, frame: k < 1 ? t * 5 : 0 }); }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET + 2, spread: n >= 16 && n <= 21 ? 8 : 0, walk: (k) => (n === 2 || n === 7 ? { pace: 110, max: 2 } : n >= 16 && n <= 21 ? { pace: 30, max: 7 } : n === 33 ? { pace: 30, max: 9 } : {}) });

      // the lights over the city as Abraham pleads (18:24-33)
      const count = s.track('count', ASK[n] || 0, 2.5), fade = s.track('lightsOn', n >= 24 && n <= 32 ? 1 : n === 33 ? 0.4 : 0, 2);
      A.lights = [];
      if (fade > 0.01)
        for (let i = 0; i < 50; i++) {
          const a = clamp(count - i, 0, 1) * fade;
          if (a <= 0.02) continue;
          const lx = CITY - 30 + Math.floor(h2(i, 1) * 60), ly = PLAIN_Y - 3 - Math.floor(h2(i, 2) * 16);
          Pl.glow(lx, ly, [1, 0.86, 0.5], a * (0.75 + 0.25 * Math.sin(t * 2 + i)));
          A.lights.push([lx, ly, a]);
        }
      if (fade > 0.01) f.light(CITY, PLAIN_Y - 4, 16 + count * 0.4, fade * 0.35, 0.55);
      // the LORD, in a warm stillness, while he speaks with Abraham at the cliff
      const presence = s.track('presence', n >= 22 && n <= 32 ? (n === 25 ? 1.3 : 1) : n === 14 ? 0.7 : 0, 2);
      if (presence > 0.01) f.light(n === 14 ? OAK - 22 : 716, FEET - 14, n === 25 ? 80 : 50, presence * (n === 25 ? 0.8 : 0.5), 1);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // hearth smoke
      if (A.fire > 0.05) D.particles(t, 0.5, 5, (i, age, k) => f.puff(f.sx(HEARTH, 1) + Math.sin(i * 1.7 + age) * 3 + age * 2, FEET - 6 - age * 9, 2 + k * 4, A.fire * 0.5 * (1 - k), PAL.stone[1]));
      // smoke going up from the cities of the plain
      if (A.smoke > 0.01) for (const c of [CITY, CITY2]) D.particles(t, 0.7, 8, (i, age, k) => f.puff(f.sx(c, 0.55) + Math.sin(i + age * 0.6) * 4 + age * 1.5, PLAIN_Y - 12 - age * 9, 3 + k * 10, A.smoke * 0.45 * (1 - k), 0x6a5a66));
      // heat haze over the ground at noon
      if (n <= 3) for (let i = 0; i < 40; i++) f.blend(((h2(i, 1) * 520 + t * 14) % 520) - 20, HORIZON + 6 + h2(i, 3) * 30 + Math.sin(t * 3 + i) * 1.5, PAL.honey[0], 0.3);
      // dust from the path as they walk east
      if (n >= 16 && n <= 18) D.particles(t, 0.3, 2, (i, age, k) => f.blend(f.sx(400 + ((i * 37) % 300), 1), FEET - age * 4, PAL.sand[0], 0.3 * (1 - k)));
    },
  });
})(globalThis.Diorama);
