// Genesis 7. The same yard and the finished ark under a heavy, airless sky; the household and the
// animals go in two by two and the LORD shuts the door. Then the water: puddles, the fountains of the
// deep bursting from the ground, rain without end; the ark lifts and floats; the hills go under, then
// the mountains, then the last rooftop of the city, until there is only the ark on a grey sea.
// Its own: a camera low to the ground in wet green-black light, a wood and a town that go under row by
// row, then nothing but heaving swells with torn cloud dragging over them.
(function (D) {
  'use strict';
  const { PAL, h2, clamp, lerp, smooth } = D;
  const WORLD_W = 900;
  const HORIZON = 176;
  const FEET = 240;
  const ARK_X = 320;
  const DOOR = ARK_X + D.ARK.door[0] + 7; // where people and animals go in

  const SKIES = {
    still: { cols: [0x5a6458, 0x7a8270, 0x9a9e84, 0xb4b292, 0xc4bf9c], amb: [0.9, 0.9, 0.8] },
    gather: { cols: [0x3a4048, 0x565c60, 0x787c78, 0x969686, 0xa8a690], amb: [0.78, 0.78, 0.76] },
    storm: { cols: [0x14181e, 0x22282e, 0x343a40, 0x484e52, 0x585e60], amb: [0.5, 0.54, 0.6] },
    deluge: { cols: [0x1c2228, 0x2c3238, 0x40464a, 0x565c5e, 0x686e6e], amb: [0.56, 0.6, 0.66] },
    grey: { cols: [0x5a6068, 0x747a80, 0x8e9296, 0xa4a8a8, 0xb4b6b4], amb: [0.8, 0.82, 0.86] },
  };
  const verseNo = (c) => Number(c.split(':')[1]);
  function skyName(c) {
    const n = verseNo(c);
    if (n <= 3) return 'still';
    if (n <= 9) return 'gather';
    if (n <= 16) return 'storm';
    if (n <= 22) return 'deluge';
    return 'grey';
  }
  // the top of the water, by verse (world rows); below the frame means dry
  const LEVEL = { 10: 254, 11: 240, 12: 228, 13: 224, 14: 222, 15: 220, 16: 218, 17: 204, 18: 196, 19: 170, 20: 142 };
  const levelAt = (c) => { const n = verseNo(c); return n < 10 ? 300 : LEVEL[n] ?? 140; };
  const cameraFor = (c) => { const n = verseNo(c); return n === 19 || n === 21 ? 30 : n >= 18 ? 200 : 250; };

  // who goes in, and when (seconds into 7:7), and the animals of 7:8-9 and 7:14-15
  const HOUSE = [['noah', 0], ['noahwife', 0.8], ['shem', 1.6], ['shemwife', 2.2], ['ham', 2.8], ['hamwife', 3.4], ['japheth', 4], ['japhethwife', 4.6]];
  const START = { noah: 560, noahwife: 580, shem: 600, shemwife: 616, ham: 632, hamwife: 648, japheth: 664, japhethwife: 680 };
  const PAIRS = [['ox', 0], ['sheep', 1.2], ['deer', 2.4], ['lion', 3.6], ['rabbit', 4.8], ['lizard', 5.6]];

  function castFor(s) {
    const c = s.cur, n = verseNo(c), v = s.vt, at = {};
    if (n <= 6) {
      // before they go in: gathered by the ark
      HOUSE.forEach(([who], i) => { at[who] = { x: START[who] - (n >= 5 ? 40 : 0), dir: -1, look: n === 4 ? 'up' : 'ahead' }; });
      if (n === 1) at.noah = { x: DOOR + 10, dir: -1, look: 'up' };
      if (n === 6) at.noah = { x: DOOR + 30, dir: 1, old: true, look: 'ahead' };
      at.noah.old = true;
    } else if (n === 7) {
      // one by one up to the door, and in
      HOUSE.forEach(([who, t0]) => { if (v < t0 + 4.2) at[who] = { x: v < t0 ? START[who] : DOOR, dir: -1, old: who === 'noah', fade: 0.6 }; });
    }
    return at;
  }

  // the land that drowns: a hill to the west with the last of the city on it, falling to the ark's meadow
  const land = (x) => 196 - 48 * Math.exp(-(((x - 60) / 130) ** 2)) - 16 * Math.exp(-(((x - 760) / 120) ** 2)) + Math.sin(x / 19) * 1.5;
  const WOOD = [[196, 206, 0.6], [246, 203, 0.75], [292, 210, 0.6], [640, 200, 0.7], [716, 196, 0.6], [790, 206, 0.8]];
  // the sea's edge heaving against the sky, instead of a ruled line, once it is open water
  function swells(f, t, level, rough) {
    if (level > 216) return;
    const P = f.at(1), x0 = Math.floor(f.camX);
    for (let x = x0; x < x0 + 480; x++) {
      const h = (Math.sin(x / 31 + t * 0.9) + Math.sin(x / 13 - t * 1.4) * 0.5 + 1.5) * 2.6 * rough;
      for (let j = 0; j < h + 3; j++) P.put(x, Math.round(level + 2 - j), j > h + 1.5 ? 0x9aaab2 : j > h * 0.5 ? 0x5c7080 : 0x46596a);
    }
  }

  D.scene({
    id: 'flood',
    textArea: 'top',
    verses: {
      '7:1': 'A heavy, airless sky. The finished ark stands open; Noah, white-haired, at its door, looks up into the light.',
      '7:2': 'Clean beasts gather in the field by sevens: a flock of sheep, oxen.',
      '7:3': 'Birds settle in rows along the roof of the ark.',
      '7:4': 'Far off, dark curtains of rain hang on the horizon. The household looks up.',
      '7:5': 'Noah walks out among the animals and leads them toward the ark.',
      '7:6': 'Noah stands at the foot of the ramp, an old man; the wind rises.',
      '7:7': 'One after another, Noah, his wife, his sons and their wives go up into the ark.',
      '7:8': 'The animals follow in pairs: oxen, sheep, deer, lions,',
      '7:9': 'rabbits and creeping things, two and two, while Noah reaches out from the door to guide them in.',
      '7:10': 'Storm dark. Water creeps across the ground in sheets.',
      '7:11': 'The ground bursts open in fountains, and the sky opens: lightning and pouring rain.',
      '7:12': 'Rain without end. The water rises around the ark’s keel.',
      '7:13': 'At the door, the household looks out once more into the rain.',
      '7:14': 'The last creatures hurry in, and birds fly in at the window under the roof.',
      '7:15': 'The last pair goes up the ramp, through the water.',
      '7:16': 'Light falls on the door, and it closes and is sealed.',
      '7:17': 'The water lifts the ark from the ground; it floats.',
      '7:18': 'The ark drifts on the rising flood, rocking in the rain.',
      '7:19': 'Westward, the green hills sink, and the last towers of the city go under with them.',
      '7:20': 'The far mountains go under; there is no land left.',
      '7:21': 'Birds circle over the place where the city stood, with nowhere to land.',
      '7:22': 'Nothing left above the water but the rain.',
      '7:23': 'Only the ark remains, a small warm light in its window.',
      '7:24': 'The rain has stopped. A grey, endless sea, and the ark upon it.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 140);
      D.paintLand(ground, { top: 130, line: land, seed: 23, cols: [0xa0b090, 0x80986c, 0x668254, 0x4e6a42, 0x3a5236, 0x2a3e2c], marks: [['grass', 14, [0x98b070, 0x66824c, 0x2c4228]]] });
      const farHills = k.layer(760, 90); D.paintRange(farHills, { ridge: D.ridge(41, 62, 60, 60, 0.7), cols: [0x9aacb8, 0x7c90a4, 0x62768e, 0x4a5c76], foot: 0x98a8ae, seed: 41, grain: 16 });
      const ark = k.layer(D.ARK.w, D.ARK.h); D.paintArk(ark, 'pitched');
      const towers = k.layer(210, 96); D.paintTown(towers, { rise: (x) => 34 * Math.sin((x / 210) * Math.PI), rows: 3, seed: 19, cols: [0xd8b090, 0xb88a68, 0x946850, 0x664640], haze: 0.15 });
      const wood = WOOD.map(([, , size], i) => D.paintPlant(k, 'oak', i + 11, size, [0x90a868, 0x6c8850, 0x4e6a40, 0x364e34, 0x263a2a]));
      const clouds = k.layer(900, 70); D.paintClouds(clouds, 81, [0x6a7078, 0x50565e, 0x3a3e48, 0x262830]);
      const torn = k.layer(900, 60); D.paintCloud(torn, 'cirrus', 83, [0x5c646c, 0x444a54], 0.8);
      return { ground, farHills, ark, towers, wood, clouds, torn, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, c = s.cur, n = verseNo(c), sky = skyName(c);
      D.daylight(f, s, SKIES, sky, HORIZON, 3);
      const cam = s.track('cam', cameraFor(c), 4);
      f.camera(cam);
      f.haze = 0.06; f.wash = 0.6;
      D.overcast(f);
      const level = s.track('level', levelAt(c), 3.5);
      const raining = n >= 11 && n <= 22;

      // rain curtains on the horizon (7:4 on), and the low storm roof once it breaks
      const far = s.track('farRain', n >= 4 && n < 10 ? 1 : 0, 3);
      if (far > 0.01) f.layer(A.clouds, 0.2, { x: 120, y: HORIZON - 58, reveal: far, seed: 2 });
      const roof = s.track('roof', n >= 10 && n <= 22 ? 1 : 0, 3);
      if (roof > 0.01) { D.drift(f, t, A.clouds, 0.1, 4, { x: -40, y: -26, reveal: roof, seed: 3 }); D.drift(f, t, A.clouds, 0.15, 6, { x: -300, y: -6, reveal: roof, seed: 4 }); }

      const torn = s.track('torn', n >= 4 ? 1 : 0, 4);
      if (torn > 0.01) { f.layer(A.torn, 0.1, { x: -((t * 14) % 400), y: 34, reveal: torn }); f.layer(A.torn, 0.1, { x: -30 - ((t * 9) % 360), y: 78, reveal: torn * 0.8 }); }

      // the land, until the water takes it
      f.layer(A.farHills, 0.3, { y: 112 + s.track('drowned', n >= 20 ? 70 : 0, 5) });
      f.layer(A.ground, 1, { y: 130 + s.track('sunk', n >= 20 ? 40 : 0, 5) });
      if (n < 21) { f.layer(A.towers, 1, { x: -36, y: 84 + s.track('town', n >= 20 ? 90 : 0, 5) }); WOOD.forEach(([x, y], i) => D.place(f, A.wood[i], x, y + s.track('wood', n >= 20 ? 70 : 0, 5))); }
      // the water, rising over everything drawn so far
      const lift = clamp((236 - level) * 0.9, 0, 200);
      if (level < 270) swells(f, t, level, raining ? 1 : 0.35), D.drawSea(f, t, level + 2, raining ? [0x8a9aa4, 0x5a6e7e, 0x3e5262, 0x2a3a48] : [0xa8b4bc, 0x7a8c98, 0x586c7a, 0x3e5060], raining ? 1 : 0.3);

      // the ark: standing on its stocks, then lifted, rocking, drifting
      const afloat = clamp((236 - level) / 12, 0, 1);
      const rock = afloat * Math.sin(t * (raining ? 1.3 : 0.6)) * (raining ? 2 : 1);
      const drift = s.track('drift', n >= 18 ? 60 : 0, 6);
      const ax = ARK_X + drift, ay = Math.round(FEET - D.ARK.h + 4 - lift + rock);
      if (afloat < 1) f.at(1).shadow(ax + D.ARK.w / 2, FEET + 1, 112, 30);
      f.layer(A.ark, 1, { x: Math.round(ax), y: ay });
      const P = f.at(1);
      // the ramp to the door while they go in
      const ramp = s.track('ramp', n < 16 ? 1 : 0, 2);
      if (ramp > 0.01) f.at(1, { reveal: ramp }).poly([[DOOR - 8, FEET - 7], [DOOR + 10, FEET - 7], [DOOR + 40, FEET + 10], [DOOR + 18, FEET + 11]], (x, y) => (y % 4 === 0 ? PAL.wood[2] : PAL.wood[1]));
      // the door: open (dark, a lamp inside) until the LORD shuts it (7:16)
      const shut = s.p('7:16', 2.5);
      const [dx, dy, dw, dh] = D.ARK.door;
      if (shut < 1) for (let y = dy + 2; y < dy + dh; y++) for (let x = dx + 2; x < dx + dw - 2; x++)
        if ((y - dy) / dh > shut) P.put(Math.round(ax) + x, ay + y, (x + y) % 3 ? 0x1a1210 : 0x2a1a14);
      if (shut < 1) f.light(ax + dx + dw / 2, ay + dy + dh - 4, 16, 0.5 * (1 - shut), 1);
      // the window glows from within once they are in, and through the long days
      const lamp = s.p('7:13', 3);
      if (lamp > 0) for (let x = 48; x < D.ARK.w - 48; x += 27) for (let j = 0; j < 5; j++) for (let i = 0; i < 2; i++) if ((x + j) % 9 > 1) P.glow(Math.round(ax) + x + j, ay + D.ARK.window + i, [1, 0.72, 0.36], lamp * (0.7 + 0.2 * Math.sin(t * 2 + x)));
      if (n >= 23) f.light(ax + D.ARK.w / 2, ay + 24, 60, 0.6, 1);
      // a band of water in front of the keel, so the ark sits in the flood rather than on it
      if (level < FEET + 4) for (let y = Math.max(Math.round(level), ay + D.ARK.h - 6); y < ay + D.ARK.h + 2; y++)
        for (let x = Math.round(ax) + 26; x < ax + D.ARK.w - 26; x++) if ((x + y + Math.floor(t * 3)) % 5) P.put(x, y, raining ? 0x3e5262 : 0x586c7a);

      // fountains of the great deep bursting from the ground (7:11)
      const burst = s.track('burst', n === 11 ? 1 : n === 12 ? 0.4 : 0, 1.5);
      if (burst > 0.01)
        for (const fx of [120, 230, 610, 700, 780]) {
          const hgt = (14 + Math.sin(t * 7 + fx) * 3) * burst;
          for (let y = 0; y < hgt; y++) for (let w = -1; w <= 1; w++) P.put(fx + w + Math.round(Math.sin(y * 0.6 + t * 9) * 0.6), Math.round(level) - y, y > hgt - 3 ? PAL.blue[0] : w ? PAL.blue[2] : PAL.blue[1]);
        }

      // birds on the roof (7:3 until they go in at the window, 7:14), and circling over the flood (7:21)
      const perched = s.track('perched', n >= 3 && n < 14 ? 1 : 0, 2);
      for (let i = 0; i < 7 && perched > 0.01; i++) D.bird(f.at(1, { reveal: perched }), Math.round(ax + 76 + i * 22), ay + 1, { perched: true, dir: i % 2 ? 1 : -1, color: i % 3 ? PAL.cream : PAL.honey[1] });
      const circling = s.track('circling', n === 21 ? 1 : 0, 2);
      for (let i = 0; i < 5 && circling > 0.01; i++) {
        const a = t * 0.7 + i * 1.3;
        D.bird(f.at(1, { reveal: circling }), Math.round(cam + 120 + Math.cos(a) * 60 + i * 20), Math.round(110 + Math.sin(a) * 12), { frame: t * 6 + i });
      }

      // the animals: gathering by sevens (7:2), led toward the ark (7:5), going in two by two (7:8-9, 7:14-15)
      const flock = s.track('flock', n >= 2 && n < 8 ? 1 : 0, 2);
      for (let i = 0; i < 7 && flock > 0.01; i++) {
        const x = 640 + i * 16 - (n >= 5 ? 50 : 0) + Math.round(Math.sin(t * 0.2 + i) * 3);
        D.creature(f.at(1, { reveal: flock }), i < 5 ? 'sheep' : 'ox', x, FEET + 4 + (i % 3) * 5, { dir: -1, pose: n >= 5 ? null : 'graze', frame: n >= 5 ? t * 4 : 0 });
      }
      const going = (from, list, gap) => {
        if (!s.is(from)) return;
        list.forEach(([kind, t0], i) => {
          const k = clamp((s.vt - t0) / 3, 0, 1);
          if (k <= 0 || k >= 1) return;
          const x = lerp(DOOR + 150, DOOR + 4, k);
          for (const pair of [0, 1]) D.creature(f.at(1, { reveal: 1 - smooth(clamp((k - 0.85) / 0.15, 0, 1)) }), kind, Math.round(x + pair * gap), FEET + 2 + pair * 4 - Math.round(k > 0.85 ? (k - 0.85) * 40 : 0), { dir: -1, frame: s.now * 5 });
        });
      };
      going('7:8', PAIRS.slice(0, 4), 12); going('7:9', PAIRS.slice(2), 10);
      going('7:14', [['rabbit', 0], ['lizard', 1], ['sheep', 2.2]], 10); going('7:15', [['deer', 0.3]], 12);
      if (s.is('7:14')) for (let i = 0; i < 4; i++) {
        const k = clamp((s.vt - i * 0.8) / 2.5, 0, 1);
        if (k > 0 && k < 1) D.bird(P, Math.round(lerp(ax + 300, ax + 140, k)), Math.round(lerp(96, ay + 23, k)), { frame: t * 6 + i });
      }

      // the household, and in 7:13 at the open door looking out
      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET + 8, spread: n === 7 ? 0 : 16, walk: () => (n === 7 ? { pace: 60, min: 0.8, max: 4 } : {}) });
      // Noah at the door reaching out to guide the animals in (7:9)
      if (n === 9) D.person(P, Math.round(ax + dx + 7), ay + dy + dh, { who: 'noah', dir: 1, old: true, hand: [7, -14], blink: (t % 4) < 0.1 });
      if (n === 13) for (const [i, who] of ['noah', 'shem', 'noahwife'].entries())
        D.person(P, Math.round(ax + dx + 4 + i * 3), ay + dy + dh, { who, dir: 1, look: 'up', old: who === 'noah', blink: (t % 4) < 0.1 });

      // the LORD shuts him in (7:16), and speaks to Noah at the door (7:1): as light
      const voice = s.track('voice', n === 1 || n === 16 ? 1 : 0, 2);
      if (voice > 0.01) f.light(ax + dx + dw / 2, ay + dy + 6, 60, voice * 0.9, 1);
      A.voice = voice; A.door = [f.sx(ax + dx + dw / 2, 1), ay + dy];
      A.raining = raining; A.level = level;
    },

    post(f, s, A) {
      const t = s.now, c = s.cur, n = verseNo(c);
      if (A.voice > 0.01) {
        const [vx, vy] = A.door;
        D.shaft(f, t, vx, vy + 26, A.voice, { spread: 26, lean: 90 });
      }
      // rain: slanting, heavier in the deluge
      const rain = s.track('rain', A.raining ? (n <= 12 || (n >= 17 && n <= 20) ? 1 : 0.7) : n === 10 ? 0.25 : 0, 2);
      if (rain > 0.01)
        for (let i = 0; i < 420 * rain; i++) {
          // streaks four or five pixels long, slanting with the wind
          const x = (h2(i, 1) * 520 + t * 90 + h2(i, 4) * 40) % 520 - 20, y = (h2(i, 2) * 300 + t * (240 + h2(i, 3) * 80)) % 300 - 20;
          for (let j = 0; j < 7; j++) f.blend(x - j * 0.5, y - j, [0.72, 0.8, 0.88], (0.32 - j * 0.05) * rain);
        }
      // lightning in the first fury (7:11-16)
      if (n >= 11 && n <= 16) {
        const strike = Math.max(0, Math.sin(t * 0.9) * Math.sin(t * 3.7) - 0.85) * 6;
        if (strike > 0.01) for (let p = 0; p < 480 * 270; p += 1) { const x = p % 480, y = (p / 480) | 0; if (y < A.level) f.add(x, y, 0.35 * strike, 0.38 * strike, 0.45 * strike); }
      }
      // spray where the fountains burst (7:11)
      const burst = s.track('spray', n === 11 ? 1 : 0, 1.5);
      if (burst > 0.01)
        D.particles(t, 0.03, 1.2, (i, age, k) => {
          const fx = [120, 230, 610, 700, 780][D.mod(i, 5)];
          f.add(f.sx(fx, 1) + (h2(i, 5) - 0.5) * 16 * age, A.level - 14 * burst + age * age * 40 - age * 20, 0.4 * burst * (1 - k), 0.45 * burst * (1 - k), 0.5 * burst * (1 - k));
        });
    },
  });
})(globalThis.Diorama);
