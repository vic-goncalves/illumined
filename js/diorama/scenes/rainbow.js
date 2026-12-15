// Genesis 9. A rain-washed valley below Ararat, the ark small and dark on the far mountain. God
// blesses Noah and his sons; soft rain, and the bow set in the cloud. Then the years: tents spread,
// Noah plants a vineyard; a lamplit night in his tent, Ham who tells, Shem and Japheth who walk
// backward with a garment; the morning of the curse and the blessings; and at last a cairn on the
// hill, like the cairns of his fathers.
// Its own: a green bowl of a valley, a river winding up it to a huge snow mountain, and one hillside that
// turns into stone-walled terraces of vines; the bow spans the whole of it.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, TAU } = D;
  const WORLD_W = 780;
  const HORIZON = 182;
  const FEET = 240;
  const TENT_X = 300; // Noah's tent (left edge)
  const FIRE_X = 380;
  const VINES = [440, 640];
  const CAIRN_X = 700;

  const SKIES = {
    washed: { cols: [0x5a8cc8, 0x8cb4dc, 0xc4dce8, 0xe8f0e8, 0xf4f4e8], amb: [1.02, 1.04, 1] },
    blessing: { cols: [0x6a8cc4, 0xa8bcd8, 0xf0dcb8, 0xfce6b8, 0xfff4d8], amb: [1.06, 0.98, 0.88] },
    rain: { cols: [0x5a6478, 0x7a8494, 0x9aa2aa, 0xb4b8b8, 0xc4c6c0], amb: [0.84, 0.86, 0.9] },
    bow: { cols: [0x4a5a78, 0x7a8aa0, 0xc8c4b8, 0xf0dcb0, 0xfcecc8], amb: [1, 0.94, 0.86] },
    day: { cols: [0x4e7cbc, 0x80a4d4, 0xbcd0e0, 0xece8d4, 0xf8eccc], amb: [1.04, 1, 0.9] },
    vine: { cols: [0x5a78a8, 0xa89a98, 0xe8c088, 0xf8d490, 0xfce4b0], amb: [1.04, 0.92, 0.74] },
    night: { cols: [0x070a1a, 0x0e1430, 0x18224a, 0x24305a, 0x323e68], amb: [0.42, 0.44, 0.62] },
    dawn: { cols: [0x4a5a8c, 0x8a88aa, 0xd8a89a, 0xf6c890, 0xfff0c8], amb: [0.9, 0.82, 0.76] },
    years: { cols: [0x3a3c6a, 0x7a5a78, 0xc87a62, 0xe89a5a, 0xf4b870], amb: [0.88, 0.72, 0.62] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  function skyName(c) {
    const n = n_(c);
    if (n <= 7) return n === 1 || n === 6 ? 'blessing' : 'washed';
    if (n <= 12) return 'rain';
    if (n <= 17) return 'bow';
    if (n <= 20) return n === 20 ? 'vine' : 'day';
    if (n <= 23) return 'night';
    if (n <= 27) return 'dawn';
    return 'years';
  }
  const SUN = { washed: [140, 70], blessing: [200, 60], rain: [200, 90], bow: [80, 120], day: [240, 40], vine: [420, 120], night: [240, 300], dawn: [90, 176], years: [440, 176] };
  const cameraFor = (n) => (n === 20 || n === 28 ? 300 : n >= 21 && n <= 27 ? 150 : n === 29 ? 320 : 120);

  const START = { noah: 360, noahwife: 344, shem: 400, shemwife: 414, ham: 430, hamwife: 444, japheth: 460, japhethwife: 474 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    const all = (dir) => { for (const k in START) at[k] = { x: START[k], dir, old: k === 'noah' }; };
    if (n <= 19) {
      all(-1);
      at.noah.dir = 1;
      if (n === 1 || n === 8 || n === 13 || n === 17) for (const k in at) at[k].look = 'up';
      if (n === 4) Object.assign(at.noah, { pose: 'raise', look: 'ahead' });
      if (n === 5) { Object.assign(at.shem, { x: 404, dir: 1 }); Object.assign(at.ham, { x: 420, dir: -1 }); Object.assign(at.japheth, { x: 436, dir: -1 }); }
      if (n === 3) for (const k of ['shem', 'ham', 'japheth']) Object.assign(at[k], { pose: 'sit', dir: -1 });
      if (n === 19) { Object.assign(at.shem, { x: 180, dir: -1 }); Object.assign(at.shemwife, { x: 194, dir: -1 }); Object.assign(at.japheth, { x: 462, dir: 1 }); Object.assign(at.japhethwife, { x: 476, dir: 1 }); Object.assign(at.ham, { x: 532, dir: 1 }); Object.assign(at.hamwife, { x: 546, dir: 1 }); }
    } else if (n === 20) {
      at.noah = { x: 520, pose: 'work', dir: 1, old: true }; at.noahwife = { x: 480, dir: 1 };
    } else if (n === 21) {
      // he is within his tent: only the lamplight shows
    } else if (n === 22) {
      at.ham = v < 2.5 ? { x: TENT_X + 24, dir: -1, look: 'ahead' } : { x: FIRE_X + 14, dir: 1, hand: [7, -17] };
      at.shem = { x: FIRE_X + 34, dir: -1, look: 'ahead' }; at.japheth = { x: FIRE_X + 48, dir: -1, look: 'ahead' };
    } else if (n === 23) {
      // they walk backward into the tent with the garment on their shoulders, faces turned away
      const k = clamp((v - 0.5) / 4, 0, 1);
      at.shem = { x: lerp(FIRE_X + 30, TENT_X + 34, k), dir: 1, backward: true, look: 'down' };
      at.japheth = { x: lerp(FIRE_X + 44, TENT_X + 48, k), dir: 1, backward: true, look: 'down' };
      at.ham = { x: FIRE_X + 14, dir: -1, look: 'down' };
    } else if (n === 24) {
      at.noah = { x: TENT_X + 22, pose: 'sit', dir: 1, old: true, look: 'down' };
    } else if (n <= 27) {
      at.noah = { x: TENT_X + 30, dir: 1, old: true, pose: n === 27 ? 'raise' : 'stand', hand: n === 25 ? [7, -18] : n === 26 ? [6, -20] : null };
      at.ham = { x: TENT_X + 66, dir: -1, look: 'down' };
      at.shem = { x: TENT_X + 86, dir: -1, look: n === 26 ? 'up' : 'ahead' };
      at.japheth = { x: TENT_X + 104, dir: -1, look: n === 27 ? 'up' : 'ahead' };
      if (n === 25) at.ham.x = TENT_X + 74;
    } else if (n === 28) {
      at.noah = { x: 560, pose: 'sit', dir: -1, old: true };
    } else if (n === 29) {
      if (!(v > 3)) at.noah = { x: 560, pose: 'lie', dir: 1, old: true, blink: true };
      at.shem = { x: 584, dir: -1, look: 'down' }; at.japheth = { x: 600, dir: -1, look: 'down' }; at.ham = { x: 616, dir: -1, look: 'down' };
    }
    return at;
  }

  // the valley: low in the middle where the river comes down, the vineyard's hill to the east
  const land = (x) => 196 - 50 * Math.exp(-(((x - 640) / 120) ** 2)) - 26 * Math.exp(-(((x - 60) / 130) ** 2)) + Math.sin(x / 21) * 1.2;
  const river = (y) => 268 + Math.sin((y - 190) / 13) * (6 + (y - 190) * 0.5) - (y - 190) * 1.6;
  const terrace = (x, r) => lerp(land(x) + 5, 226, (r + 0.4) / 4.6);

  function paintVines(L, x0, y0) {
    for (let r = 0; r < 5; r++) {
      for (let x = 0; x < L.w; x++) { const y = Math.round(terrace(x0 + x, r)) - y0; for (let j = 0; j < 2 + r; j++) L.put(x, y + 1 + j, j === 0 ? PAL.stone[0] : (x + (j >> 1) * 3) % 6 === 0 ? PAL.stone[4] : h2(x >> 2, j + r * 9) > 0.5 ? PAL.stone[1] : PAL.stone[2]); }
      for (let x = 4 + r * 2; x < L.w - 4; x += 9 + r * 2) {
        const y = Math.round(terrace(x0 + x, r)) - y0, z = 0.6 + r * 0.22;
        for (let j = 0; j < 7 * z; j++) L.put(x + Math.round(Math.sin(j) * 0.6), y - j, PAL.wood[3]);
        L.ellipse(x, y - 8 * z, 5.5 * z, 3.6 * z, (px, py) => { const n = vnoise(px * 0.5, py * 0.6, r) - (py - y + 8 * z) * 0.09; return n > 0.62 ? PAL.green[1] : n > 0.4 ? PAL.green[2] : PAL.green[4]; });
        for (let g = 0; g < 1 + r * 0.6; g++) { const gx = x - 3 * z + g * 3, gy = y - 5 * z; L.put(gx, gy, 0x8a4a8a); L.put(gx + 1, gy, 0x5a2e5a); L.put(gx, gy + 1, 0x5a2e5a); if (r > 2) L.put(gx, gy + 2, 0x3e2040); }
      }
    }
  }
  D.scene({
    id: 'rainbow',
    textArea: 'top',
    verses: {
      '9:1': 'A rain-washed morning in the valley below Ararat, the ark small and dark on the mountain. Light falls on Noah and his sons.',
      '9:2': 'A deer at the edge of the field startles and runs from them.',
      '9:3': 'The sons sit by the fire; meat cooks over it.',
      '9:4': 'Noah stands and lifts his hand as he speaks.',
      '9:5': 'Shem turns to face his brothers.',
      '9:6': 'Warm light rests over all of them together.',
      '9:7': 'Sunlight breaks; lambs come out among the flock.',
      '9:8': 'Clouds come over, and a soft rain begins. They look up.',
      '9:9': 'Rain falls gently on the household.',
      '9:10': 'The animals stand in the rain with them, unafraid of it.',
      '9:11': 'The rain is light, and the stream does not rise.',
      '9:12': 'The rain thins.',
      '9:13': 'Sun through the rain: a bow is set in the cloud, from end to end of the sky.',
      '9:14': 'The cloud darkens, and the bow shines brighter in it.',
      '9:15': 'A second, fainter bow appears above the first.',
      '9:16': 'The light grows warm around the bow.',
      '9:17': 'Noah looks up at it, and the household with him.',
      '9:18': 'The bow fades. Noah’s three sons stand together.',
      '9:19': 'They go out across the valley, each his own way, and tents rise where they settle.',
      '9:20': 'Late summer. Noah works on a slope of rows of vines, heavy with grapes.',
      '9:21': 'Night. Lamplight glows inside Noah’s tent.',
      '9:22': 'Ham comes from the tent door and goes to his brothers at the fire, pointing.',
      '9:23': 'Shem and Japheth walk backward to the tent, a garment over their shoulders, faces turned away.',
      '9:24': 'Dawn. Noah sits at his tent door, head bowed.',
      '9:25': 'He stands and points at Ham, who steps back, head down.',
      '9:26': 'He turns to Shem, and Shem looks up.',
      '9:27': 'He lifts his arms toward Japheth.',
      '9:28': 'The years pass: Noah sits old among the vines as autumn comes.',
      '9:29': 'He lies down and is gone; his sons stand over him, and a cairn rises on the hill.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 140);
      D.paintLand(ground, {
        top: 130, line: land, seed: 41, cols: [0xc4d8a8, 0xa4c47c, 0x84aa5c, 0x66904a, 0x4c743c, 0x3a5c34],
        marks: [['grass', 10, [0xb4d078, 0x7ca452, 0x3c6034]], ['grass', 0.9, [0xf4d878, 0xe8a0a8, 0x5c8440]], ['stone', 0.4, [0xe0dcd0, 0xa8a89c, 0x64685c]]],
        over: (x, y, p) => { const w = 1 + p * 15, d = Math.abs(x - river(y)); return d < w ? ((x * 0.5 + y * 2.3) % 9 < 1.5 ? 0xe8f4f4 : d > w - 2 ? 0x7ea8bc : 0x9cc8dc) : d < w + 2 + p * 4 ? 0xc8b898 : null; },
      });
      const ararat = k.layer(620, 150);
      D.paintRange(ararat, { ridge: (x) => D.ridge(47, 128, 30, 60, 0.7)(x) - 92 * Math.exp(-(Math.abs((x - 300) / 100) ** 1.5)) - 34 * Math.exp(-(((x - 440) / 44) ** 2)), cols: [0xc4d0e0, 0x9cb0cc, 0x7c94b8, 0x607aa4], foot: 0xb4c8c4, snow: 34, grain: 20, seed: 47 });
      const hills = k.layer(820, 80); D.paintRange(hills, { ridge: D.ridge(48, 52, 40, 70, 0.3), cols: [0xa8c498, 0x8cae84, 0x729874, 0x5c8268], foot: 0xb0c8a4, grain: 34, seed: 48 });
      const tent = D.paintTent(k, { w: 74, h: 36, poles: 3, cols: [0xa8826a, 0x74544a, 0x4a3634], stripe: 0xc88a5c, open: [0.3, 0.72] });
      const tents = [0, 1, 2].map((i) => D.paintTent(k, { w: 40 + i * 4, h: 24, poles: 2, cols: [[0xd8c0a0, 0xb09878, 0x786450], [0x9c6a5a, 0x74483e, 0x4c302c], [0x8c8478, 0x645e58, 0x423e3c]][i] }));
      const vines = k.layer(VINES[1] - VINES[0] + 60, 110); paintVines(vines, VINES[0], 130);
      const oak = D.paintPlant(k, 'oak', 8, 0.95);
      const cairn = k.layer(13, 12);
      for (const [x, y, rx, ry] of [[6, 9, 6, 2.4], [6, 6, 4.5, 2], [6, 3.5, 3, 1.6], [6, 1.5, 1.6, 1.2]]) cairn.ellipse(x, y, rx, ry, (px, py) => (vnoise(px * 0.7, py * 0.7, 9) > 0.55 ? PAL.stone[1] : PAL.stone[2]));
      const fair = k.layer(640, 60); D.paintCloud(fair, 'cumulus', 15, [0xffffff, 0xf4f0ea, 0xd8dce4, 0xb0bcd0], 0.55);
      const clouds = k.layer(900, 60); D.paintClouds(clouds, 121, [0xb8bcc4, 0x9aa0aa, 0x80868e, 0x666c76]);
      return { ground, ararat, hills, tent, tents, vines, oak, cairn, fair, clouds, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, c = s.cur, n = n_(c), sky = skyName(c);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', cameraFor(n), 5));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      f.wash = 0.85;
      if (sky === 'night') D.moon(f, 372, 44, 0.6); else D.shine(f, sx, sy, { veil: s.track('veil', sky === 'rain' ? 1 : sky === 'bow' ? 0.4 : 0, 3) });
      const fair = s.track('fair', n <= 7 || (n >= 18 && n <= 20) ? 1 : 0, 3);
      if (fair > 0.01) D.drift(f, t, A.fair, 0.1, 1.5, { x: -40, y: 72, reveal: fair });
      if (night > 0.2) for (let i = 0; i < 140; i++) f.blendSky(f.sx(h2(i, 1) * 560, 0.04), h2(i, 2) * 150, [1, 0.96, 0.86], night * h2(i, 3));

      const cloud = s.track('cloud', n >= 8 && n <= 16 ? (n === 14 ? 1 : 0.85) : 0, 3);
      if (cloud > 0.01) D.drift(f, t, A.clouds, 0.12, 3, { x: -60, y: 4, reveal: cloud, seed: 2 });
      // the bow in the cloud (9:13-17), and a fainter second bow (9:15)
      A.bow = s.track('bow', n >= 13 && n <= 17 ? (n === 14 ? 1 : 0.85) : 0, 3);
      A.bow2 = s.track('bow2', n >= 15 && n <= 17 ? 0.4 : 0, 3);

      // Ararat and the ark on it, far off
      f.layer(A.ararat, 0.25, { x: -50, y: 60 });
      const FA = f.at(0.25);
      FA.rect(268, 92, 15, 4, 0x2a2024); FA.rect(270, 90, 11, 2, 0x4a382e); FA.rect(266, 91, 2, 2, 0x2a2024); FA.rect(283, 91, 2, 2, 0x2a2024);
      f.layer(A.hills, 0.6, { y: 138 });
      f.layer(A.ground, 1, { y: 130 });
      // the vineyard (9:20 on), growing in
      const vines = s.p('9:20', 4);
      if (vines > 0) f.layer(A.vines, 1, { x: VINES[0], y: 130, reveal: vines, seed: 3, tint: n >= 28 ? [1.12, 0.92, 0.66] : null });
      // tents of the sons as they spread out (9:19 on)
      const spread = s.p('9:19', 4);
      if (spread > 0) [[150, 0], [470, 1], [550, 2]].forEach(([x, i]) => D.place(f, A.tents[i], x + 15, i ? 214 - i * 5 : 222, { reveal: clamp(spread * 1.6 - i * 0.3, 0, 1), seed: 5 + i }));
      D.place(f, A.oak, 236, 222);
      D.place(f, A.tent, TENT_X + 18, FEET - 6);
      const P = f.at(1);
      // lamplight in the tent at night (9:21-23)
      const lamp = s.track('lamp', n >= 21 && n <= 23 ? 1 : 0, 2);
      if (lamp > 0.01) {
        for (let y = FEET - 23; y < FEET - 7; y++) for (let x = TENT_X + 5; x <= TENT_X + 33; x++) if (bayer(x, y) < 1.1 - Math.abs(x - TENT_X - 19) / 22) P.glow(x, y, [1, 0.62, 0.28], lamp * (0.5 + 0.1 * Math.sin(t * 5)));
        f.light(TENT_X + 18, FEET - 12, 60, 0.6 * lamp, 1);
      }
      // the fire
      const fireOn = s.track('fireOn', n <= 7 || (n >= 21 && n <= 24) ? 1 : 0.15, 2);
      for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; P.rect(FIRE_X + Math.cos(a) * 8 - 1, FEET + 2 + Math.sin(a) * 3, 3, 2, i % 2 ? PAL.stone[2] : PAL.stone[3]); }
      P.line(FIRE_X - 5, FEET + 2, FIRE_X + 5, FEET + 1, PAL.wood[3], 2);
      D.fire(P, t, FIRE_X, FEET + 1, 5, 14, fireOn);
      f.light(FIRE_X, FEET - 4, 70, 0.65 * fireOn, 1);
      if (n === 3) { P.line(FIRE_X - 10, FEET - 12, FIRE_X + 10, FEET - 12, PAL.wood[1], 1); P.line(FIRE_X - 10, FEET + 1, FIRE_X - 10, FEET - 14, PAL.wood[2], 1); P.line(FIRE_X + 10, FEET + 1, FIRE_X + 10, FEET - 14, PAL.wood[2], 1); P.rect(FIRE_X - 4, FEET - 14, 9, 4, PAL.terra[2]); P.rect(FIRE_X - 3, FEET - 14, 7, 1, PAL.terra[0]); }
      // the cairn (9:29)
      const cairn = s.track('cairn', s.reached('9:29') && !(s.is('9:29') && s.vt < 3) ? 1 : 0, 2);
      if (cairn > 0.01) f.layer(A.cairn, 1, { x: CAIRN_X - 46, y: land(CAIRN_X - 40) - 9, grow: cairn });

      // the flock, lambs among them from 9:7; a deer that startles and runs (9:2)
      const sheep = 5 + (s.reached('9:7') ? 3 : 0);
      for (let i = 0; i < sheep; i++) {
        const x = 470 + i * 13 + Math.round(Math.sin(t * 0.2 + i) * 3), lamb = i >= 5;
        D.creature(f.at(1, { reveal: lamb ? s.p('9:7', 2) : 1 }), 'sheep', x, FEET + 6 + (i % 3) * 4, { dir: i % 2 ? 1 : -1, pose: 'graze' });
      }
      const flee = s.is('9:2') ? clamp((s.vt - 0.8) / 3, 0, 1) : s.reached('9:2') ? 1 : 0;
      if (flee < 1) D.creature(P, 'deer', Math.round(250 - flee * 200), FEET + 2, { dir: flee > 0 ? -1 : 1, frame: flee > 0 ? t * 6 : 0, pose: flee > 0 ? null : 'graze' });
      if (n === 10) for (let i = 0; i < 3; i++) D.creature(P, i === 1 ? 'ox' : 'deer', 200 + i * 24, FEET + 6, { dir: 1, pose: 'graze' });

      // the people
      const at = D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET + 4, spread: n === 23 || n === 29 ? 0 : 16, walk: (k) => (n === 19 ? { pace: 40, max: 6 } : n === 23 ? { min: 0.3 } : {}) });
      // the garment between Shem and Japheth (9:23)
      if (n === 23 && at.shem && at.japheth) for (let x = Math.round(at.shem.x) - 2; x <= at.japheth.x + 2; x++) { P.put(x, FEET - 14, PAL.cream); P.put(x, FEET - 13, PAL.sand[1]); P.put(x, FEET - 12, PAL.sand[1]); if (x % 3 === 0) P.put(x, FEET - 11, PAL.sand[2]); }

      // the presence: the blessing (9:1, 9:6) and the covenant (9:8-9), as light on them
      const voice = s.track('voice', n === 1 || n === 6 || n === 8 || n === 9 ? 1 : n === 26 ? 0.5 : 0, 2);
      A.voiceX = n === 26 ? TENT_X + 86 : 400;
      if (voice > 0.01) f.light(A.voiceX, FEET - 14, 90, voice * 0.5, 1);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // the rainbow: concentric bands, dithered in
      for (const [k, r0, a0] of [[A.bow, 186, 1], [A.bow2, 222, 0.5]]) {
        if (k <= 0.01) continue;
        // the bow is at infinity: it does not move with the camera
        const cx = 250, cy = 246, bands = [[0.85, 0.25, 0.2], [0.95, 0.55, 0.2], [0.95, 0.85, 0.3], [0.4, 0.75, 0.35], [0.3, 0.5, 0.85], [0.45, 0.3, 0.7]];
        const order = r0 > 200 ? bands.slice().reverse() : bands;
        for (let y = 0; y < 230; y++) for (let x = 0; x < 480; x++) {
          const d = Math.hypot(x - cx, (y - cy) * 1.05), b = Math.floor((d - r0) / 4);
          if (b < 0 || b >= 6) continue;
          const fadeEnds = clamp((HORIZON + 16 - y) / 30, 0, 1); // the ends meet the land, not the grass in front
          if (k * a0 * fadeEnds * 0.85 > bayer(x, y)) f.blend(x, y, order[b], 0.5);
        }
      }
      // gentle rain (9:8-12), and the light rain the bow shines through (9:13-14)
      const rain = s.track('rain', n >= 8 && n <= 11 ? 0.8 : n >= 12 && n <= 14 ? 0.35 : 0, 2);
      for (let i = 0; i < 200 * rain; i++) {
        const x = (h2(i, 1) * 520 + t * 30) % 520 - 20, y = (h2(i, 2) * 300 + t * (200 + h2(i, 3) * 60)) % 300 - 20;
        for (let j = 0; j < 4; j++) f.blend(x - j * 0.2, y - j, [0.8, 0.86, 0.92], (0.26 - j * 0.05) * rain);
      }
      // the warm light of blessing
      D.shaft(f, t, f.sx(400, 1), FEET, s.track('shaftB', n === 1 || n === 6 ? 1 : 0, 2), { spread: 60, lean: -80 });
      // smoke from the fire
      D.particles(t, 0.3, 4, (i, age, k) => f.puff(f.sx(FIRE_X, 1) + Math.sin(age + i) * 2 + age * 2, FEET - 16 - age * 9, 1.5 + k * 3, 0.18 * (1 - k), PAL.stone[1]));
      // autumn leaves over the vines (9:28)
      if (n === 28) D.particles(t, 0.25, 5, (i, age) => f.blend(f.sx(VINES[0] + h2(i, 4) * 200 + age * 8, 1) + Math.sin(age * 3 + i) * 3, FEET - 34 + age * 8, i % 2 ? PAL.honey[3] : PAL.terra[1], 0.9));
    },
  });
})(globalThis.Diorama);
