// Genesis 18. The heat of the day at Mamre: a long black goat-hair tent, a great oak, and three
// travellers standing where no one was. Abraham runs, bows, washes their feet, and feeds them under the
// oak while Sarah bakes at the hearth and listens from the tent door, and laughs. In the afternoon the
// men walk east with him to the edge of the hills, where the land falls away to the plain of Jordan and
// Sodom lies far below in the haze. Two go down; Abraham stays before the LORD as the light fails, and
// pleads: points of light over the distant city, fifty, forty-five, forty, thirty, twenty, ten.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 1000;
  const HORIZON = 170;
  const FEET = 232;
  const TENT = 40, HEARTH = 150, OAK = 250, HERD = 430, EDGE = 760;
  const CITY = 668, CITY2 = 742, PLAIN_Y = HORIZON + 12; // Sodom and Gomorrah on the plain below (depth 0.55)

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

  // A long Bedouin tent of black goat hair, its front open on the shady inside.
  function paintTent(L) {
    const poles = [8, 46, 84];
    for (let x = 2; x < L.w - 2; x++) {
      const near = Math.min(...poles.map((p) => Math.abs(x - p)));
      const top = Math.round(2 + Math.min(4, near * 0.18));
      for (let y = top; y < 13; y++) L.put(x, y, y === top ? 0x4e4038 : (x + (y >> 1)) % 7 === 0 ? 0x3a302c : y > 10 ? 0x221a1c : 0x2e2626);
      for (let y = 13; y < L.h; y++) {
        const side = x < 9 || x > L.w - 11;
        L.put(x, y, side ? ((x >> 1) % 2 ? 0x2e2626 : 0x3a302c) : bayer(x, y) > 0.7 ? 0x241c1c : 0x1a1214);
      }
    }
    for (const p of poles) for (let y = 0; y < L.h; y++) L.put(p, y, PAL.wood[2]);
    for (let x = 12; x < 40; x++) L.put(x, L.h - 1, (x >> 2) % 2 ? PAL.terra[3] : PAL.terra[2]); // a rug inside
    for (let y = 2; y < 6; y++) L.put(1, y + 4, PAL.wood[3]); // guy rope
  }

  // Looking over the edge: the plain of Jordan far below, a narrow band under the hills of Moab with
  // the Salt Sea and two walled cities, and nearer, the escarpment falling away in blue shadow.
  const PLAIN_H = 20;
  function paintPlain(L) {
    for (let x = 0; x < L.w; x++)
      for (let y = 0; y < L.h; y++) {
        const n = vnoise(x * 0.06, y * 0.3, 181) * 0.7 + bayer(x, y) * 0.3;
        let c;
        if (y < PLAIN_H) {
          c = n > 0.62 ? 0xc8b49a : n > 0.38 ? 0xb09c88 : 0x988a80;
          if (y >= 3 && y <= 6 && x > 780) c = y === 3 ? PAL.blue[1] : PAL.blue[2]; // the Salt Sea
          if (y < 2) c = 0xa8a0a8;
        } else {
          // the escarpment's slopes, ribbed with gullies, darkening as they drop away
          const k = (y - PLAIN_H) / (L.h - PLAIN_H), rib = vnoise(x * 0.12, y * 0.03, 188) + k * 0.3 + bayer(x, y) * 0.25;
          c = rib > 1.0 ? 0x4a3e52 : rib > 0.75 ? 0x5e4c5c : rib > 0.5 ? 0x7a6066 : 0x92766e;
          if (y === PLAIN_H) c = 0x8a7e86;
        }
        L.put(x, y, c);
      }
    for (const [cx, w] of [[CITY, 40], [CITY2, 26]]) {
      const base = PLAIN_Y - HORIZON;
      for (let x = cx - w / 2; x < cx + w / 2; x++) for (let y = base - 3; y < base + 1; y++) L.put(x, y, y === base - 3 ? PAL.stone[0] : PAL.stone[1]);
      for (let i = 0; i < w / 5; i++) {
        const bx = cx - w / 2 + 2 + i * 5, bh = 3 + Math.floor(h2(i, cx) * 6);
        for (let y = 0; y < bh; y++) for (let x = 0; x < 4; x++) L.put(bx + x, base - 4 - y, y === bh - 1 ? PAL.stone[0] : x === 3 ? PAL.stone[3] : PAL.stone[1]);
        L.put(bx + 1, base - 5, PAL.ink); // a window
      }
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
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'grass', HORIZON - 4, HORIZON, {
        seed: 181,
        color(x, wy, d, n) {
          // the hills break off in a cliff falling to the plain (beyond EDGE)
          const edge = EDGE - (wy - HORIZON) * 0.7 + vnoise(x * 0.3, wy * 0.3, 7) * 8;
          if (x > edge - 8) return n > 0.5 ? PAL.stone[2] : PAL.stone[3];
          // a trodden path east
          if (Math.abs(wy - FEET - 2) < 2 && x > OAK + 30 && vnoise(x * 0.1, wy, 3) > 0.3) return n > 0.5 ? PAL.sand[0] : PAL.sand[1];
          // green at the oaks, giving way eastward to the pale dry chalk of the hill country
          const dry = vnoise(x * 0.03, wy * 0.1, 182) * 0.6 + bayer(x, wy) * 0.4;
          if ((x - 430) / 260 > dry) return n > 0.6 ? PAL.sand[0] : n > 0.35 ? PAL.sand[1] : h2(x, wy) < 0.07 ? PAL.green[3] : PAL.sand[2];
          return null;
        },
      });
      // pixels beyond the cliff stay empty, so the plain below shows through
      for (let x = EDGE - 70; x < WORLD_W; x++) for (let y = 0; y < ground.h; y++) {
        const wy = HORIZON - 4 + y, edge = EDGE - (wy - HORIZON) * 0.7 + vnoise(x * 0.3, wy * 0.3, 7) * 8;
        if (x > edge || wy < HORIZON) ground.mask[y * ground.w + x] = 0;
      }
      const plain = k.layer(1100, 270 - HORIZON); paintPlain(plain);
      const far = k.layer(1300, 34); D.paintHills(far, true, { phase: 0.9, ripple: 0.025 });
      const hills = k.layer(1100, 34); D.paintHills(hills, false, { phase: 4.1, ripple: 0.04, height: 24, color: (x, y) => (vnoise(x * 0.08, y * 0.2, 18) > 0.5 ? 0x8a8a5a : 0x6a7450) });
      const tent = k.layer(94, 26); paintTent(tent);
      // a foreground of dry grass tufts and stones in shade, framing the bottom of the picture
      const fore = k.layer(1400, 22);
      for (let x = 0; x < fore.w; x++) {
        const h = Math.round(6 + vnoise(x * 0.05, 1, 185) * 10 + (h2(x, 3) < 0.2 ? h2(x, 4) * 5 : 0));
        for (let y = fore.h - h; y < fore.h; y++) fore.put(x, y, y === fore.h - h ? (x % 3 ? 0x6a6a3a : 0x8a7e4a) : (x + y) % 5 === 0 ? 0x3a3a2a : 0x4a4a30);
      }
      for (let i = 0; i < 30; i++) { const cx = h2(i, 186) * fore.w; fore.ellipse(cx, fore.h - 3, 5 + h2(i, 187) * 5, 4, (x, y) => (y < fore.h - 5 ? PAL.stone[3] : PAL.stone[4])); }
      const oak = D.paintTree(k, 'olive', 181, 1.8, [0xa8b070, 0x7a9050, 0x58703e, 0x3a4e30]);
      const oak2 = D.paintTree(k, 'olive', 182, 1.1, [0xa8b070, 0x7a9050, 0x58703e, 0x3a4e30]);
      return { ground, plain, far, hills, tent, fore, oak, oak2, stars: D.makeStars(260, 700, 170), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), n === 18 ? 7 : 5));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      if (night < 0.45 && sx > -30) D.drawSun(f, sx, sy);
      D.drawStars(f, t, A.stars, n >= 31 ? night : night * 0.4);

      f.layer(A.far, 0.25, { y: HORIZON - 30, tint: [0.92, 0.86, 1] }); // the mountains of Moab
      f.layer(A.hills, 0.45, { y: HORIZON - 26 });
      f.layer(A.plain, 0.55, { y: HORIZON });
      const P = f.at(1), Pl = f.at(0.55);
      // smoke over the cities (18:20 on)
      A.smoke = s.track('smoke', n >= 20 ? 1 : 0, 3);
      f.layer(A.ground, 1, { y: HORIZON - 4 });

      f.layer(A.oak2, 1, { x: 470 - A.oak2.w / 2, y: FEET - A.oak2.h + 2 });
      f.layer(A.tent, 1, { x: TENT, y: FEET - A.tent.h + 1 });
      // the hearth: ring of stones, and fire while Sarah bakes (18:6-8)
      const fire = s.track('fire', n >= 6 && n <= 8 ? 1 : n >= 9 && n <= 15 ? 0.3 : 0, 2);
      for (let i = -4; i <= 4; i++) P.put(HEARTH + i, FEET, i % 2 ? PAL.stone[2] : PAL.stone[3]);
      if (fire > 0.01) {
        for (let i = -2; i <= 2; i++) for (let y = 1; y <= 2 + ((i + Math.floor(t * 8)) & 1); y++) P.glow(HEARTH + i, FEET - y, y > 2 ? PAL.honey[1] : [1, 0.5, 0.2], fire);
        f.light(HEARTH, FEET - 3, 26, fire * 0.6, 1);
      }
      A.fire = fire;
      // the meal on a cloth in the oak's shade (18:8-15), and the water jar (18:4)
      const meal = s.track('meal', n >= 8 && n <= 15 ? 1 : 0, 1.5);
      if (meal > 0.01) {
        const M = f.at(1, { reveal: meal });
        M.rect(OAK - 26, FEET - 1, 52, 2, (x, y) => (y === FEET - 1 ? PAL.cream : PAL.sand[0]));
        for (const [dx, c] of [[-18, PAL.honey[2]], [-12, PAL.honey[2]], [-4, PAL.terra[3]], [6, PAL.cream], [14, PAL.honey[3]]]) { M.put(OAK + dx, FEET - 2, c); M.put(OAK + dx + 1, FEET - 2, c); M.put(OAK + dx, FEET - 3, c); }
      }
      if (n >= 4 && n <= 15) { P.rect(OAK - 34, FEET - 5, 3, 5, PAL.terra[2]); P.put(OAK - 33, FEET - 6, PAL.terra[3]); }
      // the herd, and the calf brought out (18:7)
      if (n <= 21) for (let i = 0; i < 4; i++) D.creature(P, 'ox', HERD + 30 + i * 20 + Math.round(Math.sin(t * 0.2 + i) * 2), FEET + 2 + (i % 2) * 3, { dir: i % 2 ? 1 : -1, pose: 'graze' });
      if (n === 7) { const k = clamp(s.vt / 4, 0, 1); D.creature(P, 'calf', Math.round(HERD + 14 - k * 8), FEET + 1, { dir: -1, frame: k < 1 ? t * 5 : 0 }); }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET, walk: (k) => (n === 2 || n === 7 ? { pace: 110, max: 2 } : n >= 16 && n <= 21 ? { pace: 30, max: 7 } : n === 33 ? { pace: 30, max: 9 } : {}) });
      // the oak in front of the tent, its shade over the guests
      f.layer(A.oak, 1, { x: OAK - A.oak.w / 2 + 40, y: FEET - A.oak.h + 4 });

      // the lights over the city as Abraham pleads (18:24-33)
      const count = s.track('count', ASK[n] || 0, 2.5), fade = s.track('lightsOn', n >= 24 && n <= 32 ? 1 : n === 33 ? 0.4 : 0, 2);
      A.lights = [];
      if (fade > 0.01)
        for (let i = 0; i < 50; i++) {
          const a = clamp(count - i, 0, 1) * fade;
          if (a <= 0.02) continue;
          const lx = CITY - 18 + Math.floor(h2(i, 1) * 36), ly = PLAIN_Y - 4 - Math.floor(h2(i, 2) * 8);
          Pl.glow(lx, ly, [1, 0.86, 0.5], a * (0.75 + 0.25 * Math.sin(t * 2 + i)));
          A.lights.push([lx, ly, a]);
        }
      if (fade > 0.01) f.light(CITY, PLAIN_Y - 4, 16 + count * 0.4, fade * 0.35, 0.55);
      // the LORD, in a warm stillness, while he speaks with Abraham at the cliff
      const presence = s.track('presence', n >= 22 && n <= 32 ? (n === 25 ? 1.3 : 1) : n === 14 ? 0.7 : 0, 2);
      if (presence > 0.01) f.light(n === 14 ? OAK - 22 : 716, FEET - 14, n === 25 ? 80 : 50, presence * (n === 25 ? 0.8 : 0.5), 1);
      f.layer(A.fore, 1.25, { y: 270 - A.fore.h + 4 });
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // hearth smoke
      if (A.fire > 0.05) D.particles(t, 0.5, 5, (i, age, k) => f.puff(f.sx(HEARTH, 1) + Math.sin(i * 1.7 + age) * 3 + age * 2, FEET - 6 - age * 9, 2 + k * 4, A.fire * 0.5 * (1 - k), PAL.stone[1]));
      // smoke going up from the cities of the plain
      if (A.smoke > 0.01) for (const c of [CITY, CITY2]) D.particles(t, 0.7, 8, (i, age, k) => f.puff(f.sx(c, 0.55) + Math.sin(i + age * 0.6) * 4 + age * 1.5, PLAIN_Y - 6 - age * 5, 3 + k * 8, A.smoke * 0.45 * (1 - k), 0x6a5a66));
      // heat haze over the ground at noon
      if (n <= 3) for (let i = 0; i < 40; i++) f.blend(((h2(i, 1) * 520 + t * 14) % 520) - 20, HORIZON + 6 + h2(i, 3) * 30 + Math.sin(t * 3 + i) * 1.5, PAL.honey[0], 0.3);
      // dust from the path as they walk east
      if (n >= 16 && n <= 18) D.particles(t, 0.3, 2, (i, age, k) => f.blend(f.sx(400 + ((i * 37) % 300), 1), FEET - age * 4, PAL.sand[0], 0.3 * (1 - k)));
    },
  });
})(globalThis.Diorama);
