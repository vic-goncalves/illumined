// Genesis 6. One valley: on the left a crowded city in heat-haze, where people multiply, a giant
// strides the street and violence spreads with the fires; on the right Noah's quiet yard among olive
// trees, where the ark rises verse by verse: keel and ribs, measured with a cord, planked, and at last
// pitched dark and finished in a golden dusk.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, smooth } = D;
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

  function paintCity(L) {
    const T = PAL.terra, S = PAL.sand;
    const blocks = [[0, 40, 36], [36, 30, 48], [62, 44, 30], [104, 24, 58], [126, 40, 40], [164, 34, 52], [196, 46, 34], [240, 26, 62], [264, 38, 44], [300, 30, 32]];
    for (const [bx, bw, bh] of blocks) {
      const top = L.h - bh;
      for (let y = top; y < L.h; y++)
        for (let x = bx; x < Math.min(L.w, bx + bw); x++) {
          const n = vnoise(x * 0.3, y * 0.3, bx);
          let c = x === bx + bw - 1 ? T[3] : (y - top) % 4 === 3 ? T[2] : n > 0.62 ? S[1] : n > 0.3 ? T[1] : T[2];
          if (y === top) c = PAL.wood[2];
          if ((y - top) % 12 > 5 && (y - top) % 12 < 10 && (x - bx) % 9 > 3 && (x - bx) % 9 < 7 && y < L.h - 6) c = PAL.ink;
          L.put(x, y, c);
        }
    }
  }
  const FIRES = [[40, 192], [118, 182], [178, 188], [252, 178], [290, 196]];

  function paintTent(L) {
    for (let y = 0; y < L.h; y++) {
      const half = 3 + (y / L.h) * (L.w / 2 - 3);
      for (let x = Math.round(L.w / 2 - half); x <= L.w / 2 + half; x++) L.put(x, y, Math.floor(x / 3) % 2 ? PAL.wood[3] : PAL.wood[2]);
    }
    for (let y = L.h - 8; y < L.h; y++) for (let x = Math.round(L.w / 2) - 2; x <= L.w / 2 + 2; x++) L.put(x, y, PAL.ink);
  }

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
      '6:14': 'Bright morning. Noah and his sons work timber; the keel and ribs of the ark rise.',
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
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'grass', HORIZON - 4, HORIZON, {
        seed: 17,
        color(x, wy, d, n) {
          // trodden dusty ground through the city
          const city = clamp((340 - x) / 40, 0, 1);
          if (city > bayer(x, wy)) return n > 0.62 ? PAL.sand[1] : n > 0.38 ? PAL.sand[2] : PAL.terra[2];
          return null;
        },
      });
      const farHills = k.layer(720, 44); D.paintHills(farHills, true, { phase: 2.2, ripple: 0.042 });
      const hills = k.layer(760, 40); D.paintHills(hills, false, { phase: 4, ripple: 0.06, height: 24, color: (x, y) => (x < 230 ? (vnoise(x * 0.08, y * 0.2, 9) > 0.55 ? PAL.terra[2] : PAL.terra[3]) : vnoise(x * 0.08, y * 0.2, 5) > 0.55 ? PAL.green[3] : PAL.green[4]) });
      const city = k.layer(330, 66); paintCity(city);
      const ark = ['frame', 'planked', 'pitched'].map((st) => { const L = k.layer(D.ARK.w, D.ARK.h); D.paintArk(L, st); return L; });
      const tent = k.layer(34, 22); paintTent(tent);
      const olives = [D.paintTree(k, 'olive', 101, 0.9), D.paintTree(k, 'olive', 102, 0.75)];
      const clouds = k.layer(900, 60); D.paintClouds(clouds, 71);
      return { ground, farHills, hills, city, ark, tent, olives, clouds, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, c = s.cur, n = Number(c.split(':')[1]), sky = skyName(c);
      D.daylight(f, s, SKIES, sky, HORIZON, 2.6);
      f.camera(s.track('cam', inCity(c) ? 20 : 390, 3.5));
      f.haze = 0.11;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      D.drawSun(f, sx, sy);

      // heavy cloud over the land when God grieves (6:6-7); a storm far off on the horizon (6:17)
      const grief = s.track('grief', n === 6 || n === 7 ? 1 : 0, 3);
      if (grief > 0.01) f.layer(A.clouds, 0.15, { x: -60 + t * 3, y: 4, reveal: grief, seed: 3 });
      const storm = s.track('storm', n >= 17 ? 1 : 0, 3);
      if (storm > 0.01) f.layer(A.clouds, 0.25, { x: 260, y: HORIZON - 56, reveal: storm, seed: 4 });

      f.layer(A.farHills, 0.3, { y: HORIZON - 40 });
      f.layer(A.hills, 0.6, { y: HORIZON - 30 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });
      f.layer(A.city, 1, { x: 0, y: FEET - 62 });
      f.layer(A.olives[0], 1, { x: 418 - A.olives[0].w / 2, y: FEET - A.olives[0].h + 2 });
      f.layer(A.olives[1], 1, { x: 850 - A.olives[1].w / 2, y: FEET - A.olives[1].h + 2 });
      f.layer(A.tent, 1, { x: TENT_X, y: FEET - 20 });

      // fires on the roofs as violence fills the city
      const fire = s.track('fire', n === 5 ? 0.6 : n === 11 || n === 12 ? 1 : n > 5 && n < 11 ? 0.3 : n > 12 ? 0.5 : 0, 2);
      const P = f.at(1);
      if (fire > 0.01)
        FIRES.forEach(([x, y], i) => {
          if (i / FIRES.length > fire + 0.1) return;
          for (let j = 0; j < 6; j++) P.glow(x + Math.sin(j * 2.1 + t * 9 + i) * 2, y - h2(j, Math.floor(t * 12) + i) * 6, j % 2 ? [1, 0.5, 0.15] : [1, 0.8, 0.4], 1);
          f.light(x, y - 3, 34, 0.5 * fire, 1);
        });

      // the ark, built in stages
      const frame = s.p('6:14', 4), planks = s.p('6:16', 4), pitch = s.p('6:22', 3);
      const ay = FEET - D.ARK.h + 3;
      // stocks it rests on while it is built
      if (frame > 0) for (let x = ARK_X + 14; x < ARK_X + D.ARK.w - 10; x += 30) P.rect(x, FEET - 2, 6, 3, PAL.wood[3]);
      if (frame > 0 && pitch < 1) f.layer(A.ark[0], 1, { x: ARK_X, y: ay, grow: frame });
      if (planks > 0 && pitch < 1) f.layer(A.ark[1], 1, { x: ARK_X, y: ay, grow: planks });
      if (pitch > 0) f.layer(A.ark[2], 1, { x: ARK_X, y: ay, reveal: pitch, seed: 5 });
      // timber waiting to be used
      if (n >= 13 && n < 22) for (let i = 0; i < 4; i++) P.rect(436, FEET - 3 - i * 2, 26 - i * 4, 2, i % 2 ? PAL.wood[1] : PAL.wood[2]);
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
        D.bird(f.at(1, { reveal: birds }), Math.round(ARK_X + 140 + Math.cos(a) * r * 1.6 + (i % 2) * 4), Math.round(150 + Math.sin(a) * r * 0.4), { frame: t * 6 + i, color: i < 2 ? 0x4e3c30 : PAL.cream });
      }

      // the people
      const at = D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET, walk: (k) => (k === 'giant' ? { pace: 30, max: 7 } : k === 'noah' && n === 15 ? { pace: 30, max: 6 } : {}) });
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
        // grace: a shaft of warm light on Noah (6:8)
        const shaft = s.track('shaft', n === 8 ? 1 : 0, 2);
        if (shaft > 0.01)
          for (let y = 0; y < FEET - 4; y++) {
            const half = 7 + y * 0.04;
            for (let x = Math.round(vx - half); x <= vx + half; x++) if ((1 - Math.abs(x - vx) / half) * shaft * 0.8 > bayer(x, y)) f.blend(x, y, PAL.honey[0], 0.26);
          }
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
