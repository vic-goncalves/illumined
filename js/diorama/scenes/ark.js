// Genesis 6. One valley: on the left a crowded city in heat-haze, where people multiply, a giant
// strides the street and violence spreads with the fires; on the right Noah's quiet yard among olive
// trees, where the ark rises verse by verse: keel and ribs, measured with a cord, planked, and at last
// pitched dark and finished in a golden dusk.
// Its own: a city piled up a hill until it fills the frame, against a grove of gopher-wood cypress that
// falls to stumps as the ark goes up in front of it.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer } = D;
  const WORLD_W = 880;
  const HORIZON = 176;
  const FEET = 240;
  const ARK_X = 470; // the ark's left end
  const TENT_X = 372;

  const SKIES = {
    haze: { cols: [0x8a8aa0, 0xc0a890, 0xe0b888, 0xeec490, 0xf4d0a0], amb: [1.02, 0.9, 0.76] },
    corrupt: { cols: [0x2a1e2e, 0x5a2e34, 0x9a4a3a, 0xc86a40, 0xe08a48], amb: [0.76, 0.56, 0.5] },
    grief: { cols: [0x3c3e52, 0x5c5a6a, 0x7e7880, 0x968c8a, 0xa89c94], amb: [0.7, 0.68, 0.74] },
    wind: { cols: [0x4a4c60, 0x6c6874, 0x908684, 0xa69a90, 0xb8aa9a], amb: [0.74, 0.72, 0.76] },
    grace: { cols: [0x5a6aa0, 0xa898b0, 0xf0c098, 0xfcd8a4, 0xfff0d0], amb: [1, 0.9, 0.8] },
    build: { cols: [0x6a96d0, 0xa0c0e0, 0xd8e4e8, 0xf0ecdc, 0xfaf2e0], amb: [1.04, 1.02, 0.96] },
    gather: { cols: [0x46506e, 0x6c7488, 0x9aa0a8, 0xc0bcb0, 0xd8ccb4], amb: [0.88, 0.88, 0.9] },
    covenant: { cols: [0x5a80b8, 0x98b4d0, 0xe8dcc0, 0xfadcac, 0xfff0d0], amb: [1.02, 0.94, 0.84] },
    done: { cols: [0x2e3460, 0x6a5478, 0xc8786a, 0xf0a060, 0xfcc880], amb: [0.92, 0.76, 0.64] },
  };
  const SKY_AT = { '6:5': 'corrupt', '6:6': 'grief', '6:7': 'wind', '6:8': 'grace', '6:9': 'grace', '6:10': 'grace', '6:11': 'corrupt', '6:12': 'corrupt', '6:13': 'grace', '6:17': 'gather', '6:22': 'done' };
  const skyName = (c) => SKY_AT[c] || (Number(c.split(':')[1]) < 5 ? 'haze' : Number(c.split(':')[1]) < 17 ? 'build' : 'covenant');
  const SUN = { haze: [240, 50], corrupt: [140, 176], grief: [240, 90], wind: [240, 90], grace: [400, 150], build: [300, 40], gather: [300, 60], covenant: [380, 100], done: [420, 176] };
  const inCity = (c) => ['6:1', '6:2', '6:3', '6:4', '6:5', '6:6', '6:7', '6:11', '6:12'].includes(c);

  // the people of the city: anonymous, wearing the looks of Cain's line
  const CITY = { c1: ['son', 80], c2: ['daughter', 104], c3: ['son2', 140], c4: ['daughter2', 162], c5: ['lamech', 200], c6: ['adah', 222], c7: ['tubalcain', 258], c8: ['zillah', 280], c9: ['jubal', 300] };
  const START = { giant: 40, noah: 430, shem: 540, ham: 556, japheth: 572, noahwife: 744, shemwife: 534, hamwife: 574, japhethwife: 614 };
  for (const [k, [, x]] of Object.entries(CITY)) START[k] = x;

  function castFor(s) {
    const c = s.cur, v = s.vt, at = {};
    const n = Number(c.split(':')[1]);
    // the city, in every verse (seen when the camera is there)
    for (const [k, [person, x]] of Object.entries(CITY)) at[k] = { person, x, dir: x % 3 ? 1 : -1 };
    if (c === '6:1') { at.c2.hold = 'baby'; at.c2.hand = [3, -15]; at.c6.hold = 'baby'; at.c6.hand = [3, -15]; }
    if (n >= 2 && n <= 4) {
      // the sons of God take wives: each man goes to stand with a woman
      Object.assign(at.c1, { x: 94, dir: 1, hand: [6, -16] }); Object.assign(at.c2, { dir: -1 });
      Object.assign(at.c3, { x: 150, dir: 1 }); Object.assign(at.c4, { dir: -1, smile: true });
      Object.assign(at.c5, { x: 268, dir: 1 }); Object.assign(at.c8, { dir: -1 });
      if (n >= 3) for (const k in CITY) at[k].look = 'up';
    }
    if (c === '6:4') at.giant = { person: 'lamech', x: 250, dir: 1, scale: 2, hold: 'staff', hand: [3, -13], z: 999 };
    if (n === 5 || n === 11 || n === 12) {
      // violence: men strike, others fall back or flee
      Object.assign(at.c1, { x: 132, dir: 1, pose: 'raise' }); Object.assign(at.c3, { x: 146, dir: -1, pose: 'kneel', look: 'up' });
      Object.assign(at.c2, { x: 50, dir: -1 }); Object.assign(at.c4, { x: 70, dir: -1 });
      if (n >= 11) { Object.assign(at.c7, { x: 250, dir: 1, pose: 'raise' }); Object.assign(at.c9, { x: 264, dir: -1, pose: 'kneel', look: 'up' }); }
    }
    if (n === 6) for (const k in CITY) Object.assign(at[k], { look: 'down', pose: k === 'c4' || k === 'c9' ? 'sit' : undefined });
    if (n === 7) for (const k in CITY) at[k].dir = -1;

    // Noah's household
    if (n === 8) at.noah = { x: 430, dir: 1, look: 'up' };
    if (n === 9 || n === 10) at.noah = { x: 520, dir: 1, look: 'up' };
    if (n === 10) { at.shem = { x: 540, dir: -1 }; at.ham = { x: 556, dir: -1 }; at.japheth = { x: 572, dir: -1 }; }
    if (n === 13) { at.noah = { x: 450, pose: 'kneel', dir: 1, look: 'up' }; at.shem = { x: 540, dir: -1 }; at.ham = { x: 556, dir: -1 }; at.japheth = { x: 572, dir: -1 }; }
    if (n === 14) { at.noah = { x: 510, pose: 'work', dir: 1 }; at.shem = { x: 570, pose: 'work', dir: 1 }; at.ham = { x: 630, pose: 'work', dir: -1 }; at.japheth = { x: 690, pose: 'work', dir: 1 }; }
    if (n === 15) { at.japheth = { x: 480, dir: 1, hand: [6, -14] }; at.noah = { x: 722, dir: -1, hand: [6, -14] }; at.shem = { x: 590, dir: 1 }; at.ham = { x: 640, dir: -1 }; }
    if (n === 16) { at.noah = { x: 660, pose: 'work', dir: 1 }; at.shem = { x: 520, pose: 'work', dir: 1 }; at.ham = { x: 580, pose: 'work', dir: -1 }; at.japheth = { x: 710, pose: 'work', dir: 1 }; }
    if (n === 17) { at.noah = { x: 750, dir: 1, look: 'up' }; at.shem = { x: 540, dir: 1, look: 'up' }; at.ham = { x: 560, dir: 1, look: 'up' }; at.japheth = { x: 580, dir: 1, look: 'up' }; }
    if (n >= 18) {
      Object.assign(at, {
        shem: { x: 520, dir: 1 }, shemwife: { x: 534, dir: -1 }, ham: { x: 560, dir: 1 }, hamwife: { x: 574, dir: -1 },
        japheth: { x: 604, dir: 1 }, japhethwife: { x: 618, dir: -1 }, noahwife: { x: 744, dir: 1 }, noah: { x: 758, dir: 1, look: n === 18 ? 'up' : 'ahead' },
      });
      if (n === 21) {
        // the sons carry food from the tent to the ark, back and forth
        const leg = Math.floor(v / 4) % 2;
        at.shem = { x: leg ? 410 : 640, dir: leg ? -1 : 1, hold: 'sack', hand: [4, -13] };
        at.ham = { x: leg ? 640 : 420, dir: leg ? 1 : -1, hold: 'sack', hand: [4, -13] };
      }
    }
    return at;
  }

  const FIRES = [[40, 148], [112, 124], [176, 131], [206, 152], [246, 172]];
  // the land: the city's hill on the left, a dip, then Noah's rise
  const rise = (x) => 190 - 66 * Math.exp(-(((x - 120) / 150) ** 2)) - 22 * Math.exp(-(((x - 640) / 210) ** 2)) + Math.sin(x / 23) * 1.5;
  const inTown = (x, y) => x < 322 + vnoise(x / 14, y / 9, 2) * 44 + bayer(x, y) * 14;
  // the grove: x, feet, size, and the verse each tree is felled at
  const GROVE = [[452, 204, 1.2, 14], [478, 196, 1.35, 16], [508, 202, 1.1, 14], [536, 192, 1.4, 16], [566, 199, 1.2, 14], [600, 190, 1.45, 22], [634, 198, 1.15, 14], [664, 191, 1.4, 16], [698, 200, 1.2, 14], [730, 193, 1.35, 22], [764, 202, 1.1, 16], [796, 196, 1.3, 99], [826, 203, 1.15, 99], [850, 197, 1.4, 99]];
  D.scene({
    id: 'ark',
    textArea: 'top',
    verses: {
      '6:1': 'Hot hazy noon over a crowded city. People fill the street; women carry newborn daughters.',
      '6:2': 'Men go to the women they choose and stand with them.',
      '6:3': 'They look up as a light passes over the city and draws away.',
      '6:4': 'A giant strides down the street with a spear, head and shoulders above everyone.',
      '6:5': 'Smoke and fire on the rooftops; a man strikes another down, and women run.',
      '6:6': 'The sky goes grey and heavy; the city falls still in its shadow.',
      '6:7': 'A cold wind drives dust through the street and birds flee the sky.',
      '6:8': 'Across the valley, under an olive tree, warm light finds Noah.',
      '6:9': 'Noah walks along his field with the light beside him.',
      '6:10': 'His three sons, Shem, Ham and Japheth, come to stand with him.',
      '6:11': 'Red dusk over the city: fires on the roofs, and fighting in the street.',
      '6:12': 'A searching light sweeps slowly across the city.',
      '6:13': 'Noah kneels in his field as the light comes close; his sons stand behind him.',
      '6:14': 'Bright morning. The cypress grove comes down around them; the keel and ribs of the ark rise.',
      '6:15': 'Japheth holds a cord at one end of the frame while Noah walks its whole length.',
      '6:16': 'Boards cover the ribs; a door takes shape in the side, a window under the roof.',
      '6:17': 'Dark clouds gather far off on the horizon. Noah and his sons stop and look up.',
      '6:18': 'Noah’s whole household gathers before the ark: his wife, his sons and their wives.',
      '6:19': 'Two deer and two sheep come out of the hills to the ark.',
      '6:20': 'More come two by two, oxen and small creatures, and birds circle above in pairs.',
      '6:21': 'Shem and Ham carry sacks of food from the tent to the ark’s door.',
      '6:22': 'Golden dusk. The ark stands finished, dark with pitch, and the household before it.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W + 20, 170);
      D.paintLand(ground, {
        top: 100, line: rise, seed: 17,
        cols: (x, y) => (inTown(x, y) ? [0xe0b88c, 0xcc9c70, 0xb88258, 0xa06a48, 0x84543c] : [0xbcc890, 0x9cb26c, 0x7e9a54, 0x648242, 0x4c6a38, 0x385230]),
        marks: [['grass', 9, [0xa8bc68, 0x7a9450, 0x40582f], (x, y) => !inTown(x, y) || h2(x, y) < 0.12], ['stone', 0.5, [0xe0d4bc, 0xa89c8c, 0x6a605c]]],
        over: (x, y, p) => (Math.abs(x - 560 - Math.sin(y / 14) * 14) < 8 + p * 90 && p > 0.3 && vnoise(x / 8, y / 3, 12) > 0.42 ? (bayer(x, y) < 0.5 ? 0xc8a880 : 0xb08e68) : null), // chips and trodden earth of the yard
      });
      const farHills = k.layer(720, 80); D.paintRange(farHills, { ridge: D.ridge(22, 60, 46, 70, 0.4), cols: [0xb4bcd0, 0x98a4c0, 0x8290b0, 0x6c7ca0], foot: 0xb8c0cc, grain: 22, seed: 22, light: 1 });
      const town = k.layer(340, 160); D.paintTown(town, { rise: (x) => 88 * Math.exp(-(((x - 130) / 130) ** 2)) + 6, rows: 7, seed: 31, cols: [0xf0cc9c, 0xdca878, 0xbc8258, 0x86543e], haze: 0.3, x1: 318 });
      const ark = ['frame', 'planked', 'pitched'].map((st) => { const L = k.layer(D.ARK.w, D.ARK.h); D.paintArk(L, st); return L; });
      const tent = D.paintTent(k, { w: 58, h: 32, poles: 2, cols: [0xa8866a, 0x7c6050, 0x54403a], stripe: 0xc8a888 });
      const cypress = GROVE.map(([, , size], i) => D.paintPlant(k, 'cypress', i + 3, size));
      const oak = D.paintPlant(k, 'oak', 4, 0.8);
      const clouds = k.layer(900, 60); D.paintClouds(clouds, 71);
      const heat = k.layer(620, 60); D.paintCloud(heat, 'bars', 8, [0xf8d8a8, 0xd8a888, 0xa88490], 0.45);
      const fair = k.layer(620, 60); D.paintCloud(fair, 'cumulus', 9, [0xfffaf0, 0xf0e6dc, 0xd0ccd4, 0xaab0c0], 0.5);
      return { ground, farHills, town, ark, tent, cypress, oak, clouds, heat, fair, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, c = s.cur, n = Number(c.split(':')[1]), sky = skyName(c);
      D.daylight(f, s, SKIES, sky, HORIZON, 2.6);
      f.camera(s.track('cam', inCity(c) ? 20 : 390, 3.5));
      f.haze = 0.11;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      f.wash = 0.6;
      const grey = s.track('veil', n === 6 || n === 7 || n === 17 ? 0.85 : 0, 3);
      D.shine(f, sx, sy, { veil: grey, r: n < 13 ? 10 : 8 });
      const fair = s.track('fair', n >= 14 && n < 17 ? 1 : n >= 18 && n < 22 ? 0.6 : 0, 3);
      if (fair > 0.01) D.drift(f, t, A.fair, 0.12, 1.2, { y: 66, reveal: fair, x: -20 });
      const bars = s.track('bars', n < 6 || (n > 7 && n < 14) || n === 22 ? 1 : 0, 3);
      if (bars > 0.01) D.drift(f, t, A.heat, 0.12, -0.6, { y: 88, reveal: bars, x: -30 });

      // heavy cloud over the land when God grieves (6:6-7); a storm far off on the horizon (6:17)
      const grief = s.track('grief', n === 6 || n === 7 ? 1 : 0, 3);
      if (grief > 0.01) D.drift(f, t, A.clouds, 0.15, 3, { x: -60, y: 4, reveal: grief, seed: 3 });
      const storm = s.track('storm', n >= 17 ? 1 : 0, 3);
      if (storm > 0.01) f.layer(A.clouds, 0.25, { x: 260, y: HORIZON - 56, reveal: storm, seed: 4 });

      f.layer(A.farHills, 0.3, { y: 112 });
      f.layer(A.ground, 1, { y: 100 });
      f.layer(A.town, 1, { x: 0, y: FEET - 162 });
      // the grove behind the yard, felled as the work goes on
      const P = f.at(1);
      GROVE.forEach(([x, y, , until], i) => {
        const stands = s.track(`tree${i}`, n >= until ? 0 : 1, 2);
        if (stands < 1) { P.rect(x - 3, y - 4, 6, 4, PAL.wood[2]); P.ellipse(x, y - 4, 3, 1.2, PAL.wood[0]); }
        if (stands > 0.01) D.place(f, A.cypress[i], x, y, { reveal: stands });
      });
      D.place(f, A.oak, 418, 226);
      D.place(f, A.tent, TENT_X + 10, FEET - 2);
      // fires on the roofs as violence fills the city
      const fire = s.track('fire', n === 5 ? 0.6 : n === 11 || n === 12 ? 1 : n > 5 && n < 11 ? 0.3 : n > 12 ? 0.5 : 0, 2);
      if (fire > 0.01)
        FIRES.forEach(([x, y], i) => {
          if (i / FIRES.length > fire + 0.1) return;
          D.fire(P, t + i, x, y, 4 + (i % 2) * 2, 13, Math.min(1, fire + 0.2));
          f.light(x, y - 6, 46, 0.6 * fire, 1);
        });

      // the ark, built in stages
      const frame = s.p('6:14', 4), planks = s.p('6:16', 4), pitch = s.p('6:22', 3);
      const ay = FEET - D.ARK.h + 3;
      // stocks it rests on while it is built
      if (frame > 0) { P.shadow(ARK_X + D.ARK.w / 2, FEET + 1, 112 * frame, 34); for (let x = ARK_X + 40; x < ARK_X + D.ARK.w - 36; x += 34) P.rect(x, FEET - 1, 8, 4, PAL.wood[3]); }
      if (frame > 0 && pitch < 1) f.layer(A.ark[0], 1, { x: ARK_X, y: ay, grow: frame });
      if (planks > 0 && pitch < 1) f.layer(A.ark[1], 1, { x: ARK_X, y: ay, grow: planks });
      if (pitch > 0) f.layer(A.ark[2], 1, { x: ARK_X, y: ay, reveal: pitch, seed: 5 });
      // timber waiting to be used
      if (n >= 13 && n < 22) for (let i = 0; i < 9; i++) { const r = i < 4 ? 0 : i < 7 ? 1 : 2, lx = 434 + (i - [0, 4, 7][r]) * 9 + r * 4.5, ly = FEET + 15 - r * 7; P.rect(lx - 4, ly - 4, 34, 8, i % 2 ? PAL.wood[2] : PAL.wood[3]); P.rect(lx - 4, ly - 4, 34, 1, PAL.wood[1]); P.ellipse(lx - 4, ly, 3.5, 3.8, PAL.wood[0]); P.ellipse(lx - 4, ly, 1.5, 1.8, PAL.wood[1]); }
      // food stacked at the door (6:21 on)
      const food = n === 21 ? Math.min(6, Math.floor(s.vt / 1.5) + 1) : n > 21 ? 6 : 0;
      for (let i = 0; i < food; i++) P.rect(ARK_X + D.ARK.door[0] + 14 + (i % 3) * 5, FEET - 4 - Math.floor(i / 3) * 4, 4, 4, i % 2 ? PAL.sand[1] : PAL.sand[2]);

      // the animals coming two by two (6:19, 6:20 on)
      const pairs = [['deer', 784, 0, '6:19'], ['deer', 800, 3, '6:19'], ['sheep', 818, 6, '6:19'], ['sheep', 832, 2, '6:19'],
        ['ox', 776, 12, '6:20'], ['ox', 798, 15, '6:20'], ['rabbit', 840, 10, '6:20'], ['rabbit', 848, 13, '6:20']];
      for (const [kind, x, dy, from] of pairs) {
        const here = s.p(from, 3);
        if (here > 0) D.creature(f.at(1, { reveal: here }), kind, Math.round(x + (1 - here) * 40), FEET + dy - 6, { dir: -1, pose: kind === 'ox' || kind === 'sheep' ? 'graze' : null });
      }
      const birds = s.p('6:20', 3);
      for (let i = 0; i < 4 && birds > 0; i++) {
        const a = t * 0.5 + i * 1.6, r = 30 + (i % 2) * 14;
        D.bird(f.at(1, { reveal: birds }), Math.round(ARK_X + 140 + Math.cos(a) * r * 1.6 + (i % 2) * 4), Math.round(118 + Math.sin(a) * r * 0.4), { frame: t * 6 + i, color: i < 2 ? 0x4e3c30 : PAL.cream });
      }

      // the people
      const at = D.drawCast(f, s, A.mem, castFor(s), START, { feet: (x) => FEET + (x < 330 ? 6 : 3), spread: n === 15 ? 0 : 14, walk: (k) => (k === 'giant' ? { pace: 30, max: 7 } : k === 'noah' && n === 15 ? { pace: 30, max: 6 } : {}) });
      // the measuring cord (6:15)
      if (n === 15 && at.noah && at.japheth) P.line(at.japheth.x + 6, FEET - 14, at.noah.x - 6, FEET - 14, PAL.cream, 1);

      // the presence, as light: passing over the city (6:3), on Noah (6:8-9, 6:13)
      const near = n === 3 ? 40 + D.window(s.vt, 0, 6) * 300 : n === 8 ? 430 : n === 9 ? (at.noah ? at.noah.x + 14 : 520) : n === 13 ? 470 : null;
      const voice = s.track('voice', near !== null ? 1 : 0, 2);
      if (near !== null) A.voiceX = s.track('voiceX', near, n === 3 ? 0.3 : 1);
      if (voice > 0.01) f.light(A.voiceX, FEET - 28, 70, voice * (n === 3 ? 0.5 : 0.75), 1);
      A.voice = voice;
    },

    post(f, s, A) {
      const t = s.now, c = s.cur, n = Number(c.split(':')[1]);
      if (A.voice > 0.01) {
        const vx = f.sx(A.voiceX, 1);
        for (let i = 0; i < 22; i++) {
          const a = t * 0.6 + i * 0.7, r = 8 + (i % 5) * 6;
          if (Math.sin(t * 2 + i) > 0) f.add(vx + Math.cos(a) * r, FEET - 32 + Math.sin(a * 1.3) * r * 0.7, 0.5 * A.voice, 0.44 * A.voice, 0.22 * A.voice);
        }
        D.shaft(f, t, vx, FEET - 2, s.track('shaft', n === 8 ? 1 : 0, 2), { spread: 22, lean: 60 });
      }
      // God looks upon the earth (6:12): a wide pale light sweeping across the city
      const look = s.track('look', n === 12 ? 1 : 0, 2);
      if (look > 0.01) {
        const lx = f.sx(30 + ((s.vt * 40) % 320), 1);
        for (let y = 0; y < FEET + 4; y++) for (let x = Math.round(lx - 18); x <= lx + 18; x++)
          if ((1 - Math.abs(x - lx) / 18) * look * 0.7 > bayer(x, y)) f.blend(x, y, PAL.cream, 0.18);
      }
      // smoke from the burning roofs
      const fire = s.track('smoke', n === 5 ? 0.6 : n === 11 || n === 12 ? 1 : 0, 2);
      if (fire > 0.01)
        D.particles(t, 0.1, 5, (i, age, k) => {
          const [x, y] = FIRES[D.mod(i, FIRES.length)];
          f.puff(f.sx(x, 1) + age * 4 + Math.sin(age + i) * 2, y - 6 - age * 9, 2 + k * 5, 0.35 * (1 - k) * fire, 0x3a3238);
        });
      // the wind of 6:7: dust through the street, and birds fleeing
      const wind = s.track('wind', n === 7 ? 1 : 0, 2);
      for (let i = 0; i < 40 && wind > 0.01; i++) {
        const x = ((h2(i, 1) * 560 + t * (60 + h2(i, 2) * 50)) % 560) - 40, y = 150 + h2(i, 3) * 110 + Math.sin(t * 2 + i) * 6;
        f.blend(x, y, PAL.sand[1], 0.5 * wind);
      }
      if (wind > 0.01) for (let i = 0; i < 6; i++) {
        const x = (i * 70 + t * 50) % 520 - 20, y = 60 + i * 9 + Math.sin(t * 3 + i) * 3, up = Math.floor(t * 8 + i) % 2;
        f.blend(x, y, 0x2a2024, wind); f.blend(x - 1, y - up, 0x2a2024, wind); f.blend(x + 1, y - up, 0x2a2024, wind);
      }
    },
  });

})(globalThis.Diorama);
