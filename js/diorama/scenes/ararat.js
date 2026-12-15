// Genesis 8. A mountain world under the flood. A wind passes over the waters, the rain stops, the
// clouds part; the ark settles on a peak of Ararat still just under the water, and the tops of the
// mountains appear, then the slopes, then dry ground going green. The raven goes to and fro, the dove
// comes back to Noah's hand, comes back again at evening with an olive leaf, and then does not come
// back. They come out, Noah builds an altar, and at the end the seasons turn, day and night.
// Its own: an archipelago of jagged peaks coming up out of a flat bright sea, seen from the water and then
// from the bare rock the ark sits on, high above everything.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 900;
  const HORIZON = 214;
  const ARK_X = 170;
  const REST = 206; // the keel's row where the ark comes to rest
  const ALTAR_X = 590;
  // the mountain the ark rests on: a broad shoulder, falling away on both sides
  const mountTop = (x) => Math.round(x < 140 ? 206 + (140 - x) * 0.5 : x > 620 ? 206 + (x - 620) * 0.45 : 206 + Math.sin(x * 0.05) * 1.2);

  const SKIES = {
    wind: { cols: [0x3e4652, 0x5a6470, 0x7a848c, 0x949ca0, 0xa4aaac], amb: [0.7, 0.74, 0.8] },
    parting: { cols: [0x4e6480, 0x7a8ea4, 0xa8b4bc, 0xc8c8c0, 0xd8d4c8], amb: [0.84, 0.86, 0.88] },
    pale: { cols: [0x6a88a8, 0x96aec4, 0xc4d0d8, 0xe0e0d8, 0xeae6dc], amb: [0.92, 0.94, 0.94] },
    rest: { cols: [0x4a5a8c, 0x9a8aa8, 0xe8b890, 0xfcd8a0, 0xfff0d0], amb: [0.96, 0.88, 0.8] },
    aqua: { cols: [0x5a98b8, 0x8cbcd0, 0xc0dce0, 0xe4ece4, 0xf0f0e4], amb: [0.98, 1, 0.98] },
    evening: { cols: [0x343c6c, 0x6a5a80, 0xc88a7a, 0xf0b07a, 0xfcd49a], amb: [0.9, 0.78, 0.7] },
    spring: { cols: [0x6a9ad4, 0x9cc0e4, 0xd4e8ec, 0xf0f4e4, 0xfaf6e4], amb: [1.04, 1.04, 0.98] },
    dusk: { cols: [0x2e3460, 0x6a5478, 0xc8786a, 0xf0a060, 0xfcc880], amb: [0.92, 0.78, 0.66] },
    harvest: { cols: [0x5a78a8, 0xa89a98, 0xe8c088, 0xf8d490, 0xfce4b0], amb: [1.04, 0.92, 0.74] },
    cold: { cols: [0x8aa0bc, 0xb4c4d4, 0xdce4ec, 0xeef2f4, 0xf6f8f8], amb: [0.9, 0.96, 1.08] },
    heat: { cols: [0x6a9ad0, 0xb8cce0, 0xf0ead0, 0xfcf0c8, 0xfff8e0], amb: [1.1, 1.04, 0.9] },
    night: { cols: [0x070a1a, 0x0e1430, 0x18224a, 0x24305a, 0x323e68], amb: [0.4, 0.42, 0.6] },
  };
  const verseNo = (c) => Number(c.split(':')[1]);
  const SKY_AT = { 1: 'wind', 2: 'parting', 3: 'pale', 4: 'rest', 5: 'pale', 10: 'pale', 11: 'evening', 12: 'spring', 13: 'spring', 14: 'spring', 20: 'dusk', 21: 'dusk' };
  // 8:22: seedtime and harvest, cold and heat, summer and winter, day and night
  const CYCLE = ['spring', 'harvest', 'cold', 'heat', 'aqua', 'cold', 'pale', 'night'];
  function skyName(s) {
    const n = verseNo(s.cur);
    if (n === 22) return CYCLE[Math.floor(s.vt / 1.4) % CYCLE.length];
    return SKY_AT[n] || (n <= 9 ? 'aqua' : 'spring');
  }
  const SUN = { wind: [300, 80], parting: [300, 70], pale: [320, 60], rest: [120, 190], aqua: [300, 50], evening: [440, 196], spring: [260, 46], dusk: [440, 200], harvest: [380, 120], cold: [300, 120], heat: [260, 30], night: [300, 300] };
  // the water's surface by verse (world rows); below the frame once the earth is dry
  const LEVEL = { 1: 150, 2: 166, 3: 186, 4: 202, 5: 214, 6: 222, 7: 222, 8: 224, 9: 224, 10: 230, 11: 232, 12: 244 };
  const levelAt = (n) => LEVEL[n] ?? 300;

  const START = { noah: 400, noahwife: 410, shem: 420, shemwife: 430, ham: 440, hamwife: 450, japheth: 460, japhethwife: 470 };
  function castFor(s) {
    const n = verseNo(s.cur), at = {};
    if (n < 18) return at;
    const spots = n >= 20 ? { noah: ALTAR_X - 16, noahwife: ALTAR_X - 40, shem: ALTAR_X + 18, shemwife: ALTAR_X + 30, ham: ALTAR_X - 54, hamwife: ALTAR_X - 66, japheth: ALTAR_X + 44, japhethwife: ALTAR_X + 56 }
      : { noah: 470, noahwife: 488, shem: 506, shemwife: 520, ham: 536, hamwife: 550, japheth: 566, japhethwife: 580 };
    for (const who in spots) at[who] = { x: spots[who], dir: n >= 20 ? (spots[who] < ALTAR_X ? 1 : -1) : 1, old: who === 'noah', look: n === 21 ? 'up' : 'ahead' };
    if (n >= 20) at.noah = { x: ALTAR_X - 14, pose: n === 20 ? 'kneel' : 'raise', dir: 1, old: true, look: 'up' };
    return at;
  }

  const rock = [0xd8ccc0, 0xb0a498, 0x8a7e7a, 0x665c60, 0x484048];
  D.scene({
    id: 'ararat',
    textArea: 'top',
    verses: {
      '8:1': 'Grey sea to every horizon. A wind passes over the water, and the ark rides it.',
      '8:2': 'The rain stops and the clouds begin to part.',
      '8:3': 'Pale sunlight; the water is going down.',
      '8:4': 'Gold dawn. The ark settles and rests, grounded on a mountaintop still just under the water.',
      '8:5': 'The tops of the mountains of Ararat rise out of the sea all around.',
      '8:6': 'Noah opens the window under the roof and looks out.',
      '8:7': 'A raven flies out and goes to and fro over the water.',
      '8:8': 'Noah sends out a white dove.',
      '8:9': 'She finds nowhere to rest and flies back; Noah reaches out and takes her in.',
      '8:10': 'Days pass. He sends the dove out again.',
      '8:11': 'Evening: the dove comes back with an olive leaf in her beak.',
      '8:12': 'Morning. The dove flies out over the mountains and does not come back.',
      '8:13': 'Noah climbs onto the roof of the ark and looks out: the ground is dry.',
      '8:14': 'Green spreads over the mountain slopes.',
      '8:15': 'Light comes to the ark.',
      '8:16': 'The door opens, and a ramp goes down to the ground.',
      '8:17': 'Birds rise from the window into the open sky.',
      '8:18': 'Noah, his wife, his sons and their wives come out onto the mountainside.',
      '8:19': 'The animals come out after them and spread over the slopes.',
      '8:20': 'Dusk. Noah kneels at a stone altar he has built, and its fire burns.',
      '8:21': 'The smoke rises into a shaft of warm light; Noah lifts his arms.',
      '8:22': 'Spring, harvest, cold and heat, summer and winter, day and night: the seasons turn over the mountain.',
    },

    setup(k) {
      const far = k.layer(760, 130); D.paintRange(far, { ridge: D.ridge(17, 84, 78, 58, 0.8), cols: [0xc8d4e0, 0xa4b6cc, 0x8498b6, 0x687ea0], seed: 17, snow: 12, grain: 14 });
      const near = k.layer(860, 150); D.paintRange(near, { ridge: (x) => D.ridge(33, 118, 96, 84, 0.75)(x) + (x > 180 && x < 420 ? 26 : 0), cols: [0xc0b4b4, 0x968c96, 0x706a7c, 0x504c62], seed: 33, snow: 9, grain: 15 });
      const shape = { top: 150, line: mountTop, bottom: 280, seed: 91 };
      const mount = k.layer(WORLD_W, 120); D.paintLand(mount, { ...shape, cols: rock, swell: 1.8, marks: [['stone', 3.5, [0xe8dccc, 0xa89c94, 0x5c5258]], ['crack', 2, [0, 0, 0x584e54]]] });
      const grass = k.layer(WORLD_W, 120); D.paintLand(grass, { ...shape, seed: 93, cols: [0xc8d88c, 0xa4c068, 0x80a450, 0x5e8642, 0x446a38], marks: [['grass', 16, [0xc0d878, 0x80a450, 0x3c6034]], ['stone', 1.2, [0xe8dccc, 0xa89c94, 0x5c5258]], ['grass', 1.6, [0xf4a8b0, 0xe8e0f0, 0x5c8440]]], over: (x, y) => (vnoise(x * 0.04, y * 0.09, 93) < 0.3 ? rock[vnoise(x * 0.2, y * 0.5, 4) > 0.5 ? 1 : 2] : null) });
      const ark = k.layer(D.ARK.w, D.ARK.h); D.paintArk(ark, 'pitched');
      const fair = k.layer(700, 70); D.paintCloud(fair, 'cumulus', 12, [0xffffff, 0xf0f0f0, 0xd0d8e0, 0xa8b8cc], 0.6);
      const altar = k.layer(18, 12);
      for (const [x, y, rx, ry] of [[9, 9, 8, 3], [8, 5, 6, 2.5], [9, 2, 4, 2]]) altar.ellipse(x, y, rx, ry, (px, py) => (vnoise(px * 0.6, py * 0.6, 7) > 0.55 ? PAL.stone[1] : PAL.stone[2]));
      const olive = D.paintTree(k, 'olive', 111, 0.8);
      const clouds = k.layer(900, 60); D.paintClouds(clouds, 95, [0x8a929c, 0x6e7680, 0x565c66, 0x40444c]);
      return { far, near, mount, grass, ark, altar, olive, clouds, fair, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = verseNo(s.cur), sky = skyName(s);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, n === 22 ? 1.2 : 3);
      f.camera(s.track('cam', n >= 18 ? 260 : n >= 13 ? 170 : 110, 5));
      f.haze = 0.08;
      const [sx, sy] = s.track('sun', SUN[sky], n === 22 ? 1.2 : 3);
      f.wash = 0.6;
      if (sky !== 'night') D.shine(f, sx, sy, { veil: s.track('veil', n <= 2 || sky === 'cold' ? 0.7 : 0, 2) }); else D.overcast(f);
      const fair = s.track('fair', n >= 5 && n !== 11 && n < 20 ? 1 : 0, 3);
      if (fair > 0.01) D.drift(f, t, A.fair, 0.12, 1.5, { y: 74, x: -60, reveal: fair });
      if (night > 0.2) for (let i = 0; i < 120; i++) f.blendSky(f.sx(h2(i, 1) * 560, 0.04), h2(i, 2) * 150, [1, 0.96, 0.86], night * h2(i, 3));

      // the storm clouds breaking up and drifting off
      const clouds = s.track('clouds', n <= 1 ? 1 : n === 2 ? 0.6 : n === 3 ? 0.25 : 0, 3);
      if (clouds > 0.01) { D.drift(f, t, A.clouds, 0.1, 8, { x: -100, y: -20, reveal: clouds, seed: 1 }); D.drift(f, t, A.clouds, 0.15, 12, { x: -400, y: 4, reveal: clouds, seed: 2 }); }

      // the mountains, the water over them, and the ark
      const level = s.track('level', levelAt(n), 3.5);
      const under = s.track('under', n < 4 ? 90 : n === 4 ? 62 : 0, 5); // peaks still beneath the water (8:1-4)
      f.layer(A.far, 0.25, { y: 106 + under });
      f.layer(A.near, 0.5, { y: 120 + under });
      f.layer(A.mount, 1, { y: 150 });
      const green = s.p('8:14', 4);
      if (green > 0) f.layer(A.grass, 1, { y: 150, reveal: green, seed: 9 });
      const olive = s.p('8:14', 5);
      if (olive > 0) f.layer(A.olive, 1, { x: 680 - A.olive.w / 2, y: mountTop(680) - A.olive.h + 2, grow: olive });
      if (level < 270) D.drawSea(f, t, level, [0xb0c0c8, 0x7e94a2, 0x5c7484, 0x42586a], n <= 1 ? 0.8 : 0.3);

      const keel = Math.min(level + 4, REST), floating = level + 4 < REST;
      const bob = floating ? Math.sin(t * 0.8) * 1.5 : 0;
      const ax = ARK_X, ay = Math.round(keel - D.ARK.h + 3 + bob);
      if (level > 220) f.at(1).shadow(ax + D.ARK.w / 2, REST + 2, 110, 40);
      f.layer(A.ark, 1, { x: ax, y: ay });
      const P = f.at(1);
      if (floating || level < REST + 2) for (let y = Math.max(Math.round(level), ay + D.ARK.h - 5); y < ay + D.ARK.h + 1; y++)
        for (let x = ax + 26; x < ax + D.ARK.w - 26; x++) if ((x + y + Math.floor(t * 2)) % 4) P.put(x, y, 0x5c7484);

      // the window opened (8:6 on), Noah at it, his hand reaching for the dove (8:9, 8:11)
      const open = s.p('8:6', 2);
      const wx = ax + 80, wy = ay + 15;
      if (open > 0) {
        for (let y = wy - 2; y <= wy + 3; y++) for (let x = wx - 6; x <= wx + 6; x++) P.put(x, y, 0x120c0c);
        if (n >= 6 && n <= 12) {
          D.person(f.at(1, { reveal: open }), wx, wy + 18, { who: 'noah', old: true, dir: 1, look: n === 6 || n === 12 ? 'ahead' : 'up', hand: n === 9 || n === 11 ? [8, -16] : [3, -14], blink: (t % 4) < 0.1 });
          // the hull in front of him: only his head and shoulders show at the window
          for (let y = wy + 4; y < wy + 20; y++) for (let x = wx - 8; x <= wx + 12; x++) { const i = ((y - ay) * A.ark.w + x - ax) * 3; P.put(x, y, [A.ark.alb[i], A.ark.alb[i + 1], A.ark.alb[i + 2]]); }
        }
      }
      // the roof partly taken off (8:13 on), Noah up there looking out
      const roofOff = s.p('8:13', 2);
      if (roofOff > 0) for (let y = ay + 4; y < ay + 17; y++) for (let x = ax + 150; x < ax + 200; x++) if (bayer(x, y) < roofOff) P.put(x, y, 0x241818);
      if (n === 13) D.person(P, ax + 174, ay + 4, { who: 'noah', old: true, dir: 1, look: 'ahead', blink: (t % 4) < 0.1 });
      // the door opens and a ramp goes down (8:16 on)
      const door = s.p('8:16', 2), [dx, dy, dw, dh] = D.ARK.door;
      if (door > 0) {
        for (let y = ay + dy + 2; y < ay + dy + dh; y++) for (let x = ax + dx + 2; x < ax + dx + dw - 2; x++) if ((y - ay - dy) / dh < door) P.put(x, y, 0x1a1210);
        f.at(1, { reveal: door }).poly([[ax + dx, ay + dy + dh - 1], [ax + dx + dw, ay + dy + dh - 1], [ax + dx + dw + 34, REST + 18], [ax + dx + dw + 8, REST + 20]], (x, y) => (y % 4 === 0 ? PAL.wood[2] : PAL.wood[1]));
        f.light(ax + dx + dw / 2, ay + dy + dh - 6, 18, 0.4 * door, 1);
      }

      // the altar (8:20 on)
      const altar = s.p('8:20', 2);
      if (altar > 0) {
        f.layer(A.altar, 1, { x: ALTAR_X - 9, y: mountTop(ALTAR_X) + 1, reveal: altar, seed: 4 });
        D.fire(P, t, ALTAR_X, mountTop(ALTAR_X) + 1, 5, 16, altar);
        f.light(ALTAR_X, mountTop(ALTAR_X) - 14, 50, 0.7 * altar, 1);
      }

      // the birds: the raven to and fro (8:7), the dove out and back (8:8-12)
      if (n === 7 || (n > 7 && n < 13)) {
        const rx = wx + 140 + Math.sin(t * 0.6) * 150, ry = 120 + Math.sin(t * 1.3) * 12;
        D.bird(P, Math.round(rx), Math.round(ry), { frame: t * 6, color: 0x1a1414 });
      }
      const doveOut = (from, k) => [Math.round(lerp(wx + 8, wx + 260, k)), Math.round(lerp(wy - 2, 110, Math.sqrt(k)))];
      let dove = null;
      if (n === 8 || n === 10) dove = doveOut(0, clamp(s.vt / 5, 0, 1));
      if (n === 9 || n === 11) dove = doveOut(0, 1 - clamp(s.vt / 5, 0, 1));
      if (n === 12) dove = [Math.round(lerp(wx + 8, wx + 600, clamp(s.vt / 6, 0, 1))), Math.round(lerp(wy - 2, 60, clamp(s.vt / 6, 0, 1)))];
      if (dove) {
        D.bird(f.at(1).as('dove'), dove[0], dove[1], { frame: t * 7, color: PAL.cream });
        if (n === 11) { P.put(dove[0] + 2, dove[1] + 1, PAL.green[2]); P.put(dove[0] + 3, dove[1] + 1, PAL.green[3]); }
      }
      // birds rising from the window (8:17)
      if (n === 17) for (let i = 0; i < 6; i++) {
        const k = clamp((s.vt - i * 0.5) / 4, 0, 1);
        if (k > 0) D.bird(P, Math.round(wx + i * 9 + k * (60 + i * 30)), Math.round(wy - k * (80 + i * 8)), { frame: t * 6 + i, color: i % 2 ? PAL.cream : 0x4e3c30 });
      }

      // the animals coming out and spreading over the slopes (8:19 on)
      const out = s.p('8:19', 5);
      if (out > 0) {
        const kinds = ['ox', 'sheep', 'deer', 'lion', 'rabbit', 'sheep', 'deer', 'ox', 'rabbit', 'lizard'];
        kinds.forEach((kind, i) => {
          const dir = i % 2 ? 1 : -1, x = Math.round(ax + dx + dw + 20 + dir * out * (60 + i * 26) + (dir > 0 ? 40 : -10));
          D.creature(f.at(1, { reveal: clamp(out * 3 - i * 0.2, 0, 1) }), kind, x, mountTop(x) + 16 + (i % 4) * 11, { dir, pose: out >= 1 && kind !== 'lion' ? 'graze' : null, frame: out < 1 ? t * 4 : 0 });
        });
      }

      // the household
      D.drawCast(f, s, A.mem, castFor(s), START, { feet: (x) => mountTop(x) + 14, spread: 18 });

      // the presence: at the ark (8:1, 8:15), and on the altar (8:21)
      const at = s.cur === '8:1' || s.cur === '8:15' ? ax + dx + dw / 2 : n === 21 ? ALTAR_X : null;
      const voice = s.track('voice', at !== null ? 1 : 0, 2);
      if (at !== null) A.voiceX = s.track('voiceX', at, 1);
      if (voice > 0.01) f.light(A.voiceX, ay + 30, 70, voice * 0.8, 1);
      A.voice = voice; A.level = level;
    },

    post(f, s, A) {
      const t = s.now, n = verseNo(s.cur);
      // the wind passing over the water (8:1)
      const wind = s.track('windLines', n === 1 ? 1 : 0, 2);
      for (let i = 0; i < 30 && wind > 0.01; i++) {
        const x = ((h2(i, 1) * 600 + t * (90 + h2(i, 2) * 40)) % 600) - 60, y = A.level - 4 - h2(i, 3) * 70;
        for (let j = 0; j < 8; j++) f.blend(x + j, y, PAL.blue[0], 0.25 * wind * (1 - j / 8));
      }
      if (A.voice > 0.01) {
        const vx = f.sx(A.voiceX, 1);
        const shaft = s.track('shaft', n === 21 ? 1 : 0, 2);
        D.shaft(f, t, vx, 214, shaft, { spread: 34, lean: -70 });
      }
      // altar smoke rising (8:20 on)
      const smoke = s.p('8:20', 2);
      if (smoke > 0) D.particles(t, 0.12, 5, (i, age, k) => f.puff(f.sx(ALTAR_X, 1) + Math.sin(age + i) * 2, mountTop(ALTAR_X) - 12 - age * 14, 2 + k * 6, 0.3 * (1 - k) * smoke, PAL.stone[1]));
      // frost in the cold of 8:22
      if (n === 22 && ['cold'].includes(skyNameAt(s))) for (let i = 0; i < 120; i++) f.blend(h2(i, 5) * 480, (h2(i, 6) * 300 + t * 20) % 270, PAL.cream, 0.6);
    },
  });
  function skyNameAt(s) { return CYCLE[Math.floor(s.vt / 1.4) % CYCLE.length]; }
})(globalThis.Diorama);
