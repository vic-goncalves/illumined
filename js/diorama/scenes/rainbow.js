// Genesis 9. A rain-washed valley below Ararat, the ark small and dark on the far mountain. God
// blesses Noah and his sons; soft rain, and the bow set in the cloud. Then the years: tents spread,
// Noah plants a vineyard; a lamplit night in his tent, Ham who tells, Shem and Japheth who walk
// backward with a garment; the morning of the curse and the blessings; and at last a cairn on the
// hill, like the cairns of his fathers.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, smooth, TAU } = D;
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

  function paintTent(L) {
    for (let y = 0; y < L.h; y++) {
      const half = 4 + (y / L.h) * (L.w / 2 - 4);
      for (let x = Math.round(L.w / 2 - half); x <= L.w / 2 + half; x++) L.put(x, y, Math.floor(x / 4) % 2 ? PAL.wood[3] : PAL.wood[4]);
    }
    for (let y = L.h - 11; y < L.h; y++) for (let x = Math.round(L.w / 2) - 3; x <= L.w / 2 + 3; x++) L.put(x, y, 0x140c0c);
  }
  function paintArarat(L) {
    for (let x = 0; x < L.w; x++) {
      const top = Math.round(L.h - 6 - (L.h - 10) * Math.max(0, 1 - Math.abs(x - L.w * 0.45) / (L.w * 0.45)) ** 1.4 - Math.sin(x * 0.07) * 2);
      for (let y = Math.max(0, top); y < L.h; y++) {
        // snow on the heights, then rock shading smoothly darker toward the foot, finely dithered
        const snow = y < L.h * 0.42 + vnoise(x * 0.2, 0, 6) * 8, shade = (y - top) / 50 + (x > L.w * 0.45 ? 0.25 : 0) + (bayer(x, y) - 0.5) * 0.3;
        L.put(x, y, snow ? (shade < 0.3 ? PAL.blue[0] : PAL.blue[1]) : shade < 0.5 ? PAL.blue[2] : shade < 1 ? PAL.blue[3] : PAL.blue[4]);
      }
    }
  }
  function paintVines(L) {
    for (let row = 0; row < 4; row++) {
      const y = 6 + row * 7;
      for (let x = 2 + row * 3; x < L.w - 4; x += 9) {
        for (let j = 0; j < 6; j++) L.put(x, y - j, PAL.wood[3]);
        L.ellipse(x + 1, y - 7, 4, 2.5, (px, py) => (vnoise(px * 0.5, py * 0.5, row) > 0.5 ? PAL.green[2] : PAL.green[3]));
        L.put(x + 2, y - 5, 0x5a2e5a); L.put(x - 1, y - 6, 0x6a3a6a); // grapes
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
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'grass', HORIZON - 4, HORIZON, { seed: 41 });
      const ararat = k.layer(420, 90); paintArarat(ararat);
      const hills = k.layer(820, 40); D.paintHills(hills, false, { phase: 1.8, ripple: 0.05, height: 22 });
      const tent = k.layer(40, 28); paintTent(tent);
      const tents = [0, 1, 2].map(() => { const L = k.layer(30, 20); paintTent(L); return L; });
      const vines = k.layer(VINES[1] - VINES[0], 30); paintVines(vines);
      const cairn = k.layer(13, 12);
      for (const [x, y, rx, ry] of [[6, 9, 6, 2.4], [6, 6, 4.5, 2], [6, 3.5, 3, 1.6], [6, 1.5, 1.6, 1.2]]) cairn.ellipse(x, y, rx, ry, (px, py) => (vnoise(px * 0.7, py * 0.7, 9) > 0.55 ? PAL.stone[1] : PAL.stone[2]));
      const clouds = k.layer(900, 60); D.paintClouds(clouds, 121, [0xb8bcc4, 0x9aa0aa, 0x80868e, 0x666c76]);
      return { ground, ararat, hills, tent, tents, vines, cairn, clouds, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, c = s.cur, n = n_(c), sky = skyName(c);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', cameraFor(n), 5));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      if (sky !== 'night') D.drawSun(f, sx, sy);
      if (night > 0.2) for (let i = 0; i < 140; i++) f.blendSky(f.sx(h2(i, 1) * 560, 0.04), h2(i, 2) * 150, [1, 0.96, 0.86], night * h2(i, 3));

      const cloud = s.track('cloud', n >= 8 && n <= 16 ? (n === 14 ? 1 : 0.85) : 0, 3);
      if (cloud > 0.01) f.layer(A.clouds, 0.12, { x: -60 + t * 3, y: -16, reveal: cloud, seed: 2 });
      // the bow in the cloud (9:13-17), and a fainter second bow (9:15)
      A.bow = s.track('bow', n >= 13 && n <= 17 ? (n === 14 ? 1 : 0.85) : 0, 3);
      A.bow2 = s.track('bow2', n >= 15 && n <= 17 ? 0.4 : 0, 3);

      // Ararat and the ark on it, far off
      f.layer(A.ararat, 0.25, { x: 40, y: HORIZON - 88 });
      const FA = f.at(0.25);
      FA.rect(40 + 180, HORIZON - 67, 14, 3, 0x2a2024); FA.rect(40 + 182, HORIZON - 69, 10, 2, 0x3a2c26);
      f.layer(A.hills, 0.6, { y: HORIZON - 26 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });

      // the vineyard (9:20 on), growing in
      const vines = s.p('9:20', 4);
      if (vines > 0) f.layer(A.vines, 1, { x: VINES[0], y: FEET - 24, grow: vines, tint: n >= 28 ? [1.12, 0.92, 0.66] : null });
      // tents of the sons as they spread out (9:19 on)
      const spread = s.p('9:19', 4);
      if (spread > 0) [[150, 0], [470, 1], [550, 2]].forEach(([x, i]) => f.layer(A.tents[i], 1, { x, y: FEET - 19, reveal: clamp(spread * 1.6 - i * 0.3, 0, 1), seed: 5 + i }));
      f.layer(A.tent, 1, { x: TENT_X, y: FEET - 27 });
      const P = f.at(1);
      // lamplight in the tent at night (9:21-23)
      const lamp = s.track('lamp', n >= 21 && n <= 23 ? 1 : 0, 2);
      if (lamp > 0.01) {
        for (let y = FEET - 10; y < FEET + 1; y++) for (let x = TENT_X + 17; x <= TENT_X + 23; x++) P.glow(x, y, [1, 0.62, 0.28], lamp * (0.55 + 0.15 * Math.sin(t * 5)));
        f.light(TENT_X + 20, FEET - 6, 34, 0.6 * lamp, 1);
      }
      // the fire
      const fireOn = s.track('fireOn', n <= 7 || (n >= 21 && n <= 24) ? 1 : 0.15, 2);
      P.ellipse(FIRE_X, FEET + 1, 5, 2, PAL.stone[3]);
      for (let i = 0; i < 6; i++) P.glow(FIRE_X + Math.sin(i * 2.3 + t * 9) * 2, FEET - h2(i, Math.floor(t * 12)) * 5 * fireOn, i % 2 ? [1, 0.55, 0.2] : [1, 0.85, 0.45], fireOn);
      f.light(FIRE_X, FEET - 4, 46, 0.6 * fireOn, 1);
      if (n === 3) { P.line(FIRE_X - 6, FEET - 8, FIRE_X + 6, FEET - 8, PAL.wood[2], 1); P.rect(FIRE_X - 2, FEET - 10, 5, 2, PAL.terra[2]); }
      // the cairn (9:29)
      const cairn = s.track('cairn', s.reached('9:29') && !(s.is('9:29') && s.vt < 3) ? 1 : 0, 2);
      if (cairn > 0.01) f.layer(A.cairn, 1, { x: CAIRN_X - 6, y: FEET - 11, grow: cairn });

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
      const at = D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET, walk: (k) => (n === 19 ? { pace: 40, max: 6 } : n === 23 ? { min: 0.3 } : {}) });
      // the garment between Shem and Japheth (9:23)
      if (n === 23 && at.shem && at.japheth) for (let x = Math.round(at.shem.x) - 2; x <= at.japheth.x + 2; x++) { P.put(x, FEET - 18, PAL.cream); P.put(x, FEET - 17, PAL.sand[1]); if (x % 3 === 0) P.put(x, FEET - 16, PAL.sand[1]); }

      // the presence: the blessing (9:1, 9:6) and the covenant (9:8-9), as light on them
      const voice = s.track('voice', n === 1 || n === 6 || n === 8 || n === 9 ? 1 : n === 26 ? 0.5 : 0, 2);
      A.voiceX = n === 26 ? TENT_X + 86 : 400;
      if (voice > 0.01) f.light(A.voiceX, FEET - 30, 90, voice * 0.6, 1);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // the rainbow: concentric bands, dithered in
      for (const [k, r0, a0] of [[A.bow, 210, 1], [A.bow2, 250, 0.5]]) {
        if (k <= 0.01) continue;
        // the bow is at infinity: it does not move with the camera
        const cx = 240, cy = 300, bands = [[0.85, 0.25, 0.2], [0.95, 0.55, 0.2], [0.95, 0.85, 0.3], [0.4, 0.75, 0.35], [0.3, 0.5, 0.85], [0.45, 0.3, 0.7]];
        const order = r0 > 220 ? bands.slice().reverse() : bands;
        for (let y = 0; y < 230; y++) for (let x = 0; x < 480; x++) {
          const d = Math.hypot(x - cx, (y - cy) * 1.05), b = Math.floor((d - r0) / 3);
          if (b < 0 || b >= 6) continue;
          const fadeEnds = clamp((HORIZON + 2 - y) / 40, 0, 1); // the ends meet the land, not the grass in front
          if (k * a0 * fadeEnds * 0.75 > bayer(x, y)) f.blend(x, y, order[b], 0.35);
        }
      }
      // gentle rain (9:8-12), and the light rain the bow shines through (9:13-14)
      const rain = s.track('rain', n >= 8 && n <= 11 ? 0.8 : n >= 12 && n <= 14 ? 0.35 : 0, 2);
      for (let i = 0; i < 200 * rain; i++) {
        const x = (h2(i, 1) * 520 + t * 30) % 520 - 20, y = (h2(i, 2) * 300 + t * (200 + h2(i, 3) * 60)) % 300 - 20;
        for (let j = 0; j < 4; j++) f.blend(x - j * 0.2, y - j, [0.8, 0.86, 0.92], (0.26 - j * 0.05) * rain);
      }
      // the warm light of blessing
      const shaft = s.track('shaftB', n === 1 || n === 6 ? 1 : 0, 2);
      if (shaft > 0.01) {
        const vx = f.sx(400, 1);
        for (let y = 0; y < FEET - 4; y++) { const half = 26 + y * 0.08; for (let x = Math.round(vx - half); x <= vx + half; x++) if ((1 - Math.abs(x - vx) / half) * shaft * 0.6 > bayer(x, y)) f.blend(x, y, PAL.honey[0], 0.2); }
      }
      // smoke from the fire
      D.particles(t, 0.3, 4, (i, age, k) => f.puff(f.sx(FIRE_X, 1) + Math.sin(age + i) * 2 + age * 2, FEET - 8 - age * 8, 1.5 + k * 3, 0.18 * (1 - k), PAL.stone[1]));
      // autumn leaves over the vines (9:28)
      if (n === 28) D.particles(t, 0.25, 5, (i, age) => f.blend(f.sx(VINES[0] + h2(i, 4) * 200 + age * 8, 1) + Math.sin(age * 3 + i) * 3, FEET - 34 + age * 8, i % 2 ? PAL.honey[3] : PAL.terra[1], 0.9));
    },
  });
})(globalThis.Diorama);
