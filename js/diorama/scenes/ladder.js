// Genesis 28:10-22. Jacob, fleeing north toward Haran, stops on the stony ridge of Luz as the sun sets
// and sleeps with a stone under his head. A stairway stands on the ground beside him and rises out of
// sight, and angels go up and down on it; the LORD stands above and gives him the land, the seed like
// dust, the promise to keep him. He wakes afraid in the dark: this is the gate of heaven. At dawn he sets
// his stone up as a pillar, pours oil on it, names the place Bethel, and vows.
// Its own: a stair of light. We lie on the ground beside him among great pale boulders of limestone,
// the stairway climbing from just behind his head up out of the frame; dawn turns the same rocks rose.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);

  const SKIES = {
    sunset: { cols: [0x4a5294, 0x8a6a96, 0xe0887a, 0xf8a868, 0xffc878], amb: [1.0, 0.82, 0.7] },
    dusk: { cols: [0x1a2050, 0x342e60, 0x6a4268, 0xa05a64, 0xc87460], amb: [0.7, 0.6, 0.66] },
    dream: { cols: [0x0a0c24, 0x141838, 0x221e48, 0x302652, 0x3c2c58], amb: [0.5, 0.48, 0.64] },
    night: { cols: [0x06081a, 0x0c1028, 0x141a3a, 0x1c2246, 0x242a4e], amb: [0.42, 0.44, 0.6] },
    dawn: { cols: [0x5a6aa8, 0xa290b4, 0xf0b0a4, 0xfccaa4, 0xffe2c0], amb: [0.98, 0.88, 0.86] },
    morning: { cols: [0x7aa2d4, 0xaac4dc, 0xe8e2d4, 0xfaecd0, 0xfff4e0], amb: [1.06, 1.02, 0.96] },
  };
  const skyName = (n) => (n === 10 ? 'sunset' : n === 11 ? 'dusk' : n <= 15 ? 'dream' : n <= 17 ? 'night' : n <= 19 ? 'dawn' : 'morning');

  const HORIZON = 178, SLEEP = [150, 236], FOOT = [262, 204], TOP = [372, -30];
  function paintLand(k) {
    const far = k.layer(640, 50);
    D.paintRange(far, { ridge: D.ridge(341, 24, 16, 70, 0.4), cols: [0xc8b8c0, 0xa89cb0, 0x8c849c, 0x747088], foot: 0xd0c0c0, grain: 24, seed: 341, light: -1 });
    // Luz on the far hill, seen at dawn
    for (let i = 0; i < 8; i++) { const x = 430 + i * 9 + Math.floor(h2(i, 3) * 3), h = 4 + Math.floor(h2(i, 4) * 5); far.rect(x, 28 - h - (i % 2), 8, h, (xx, yy) => (xx > x + 5 ? 0xa89ca8 : 0xe0d4d0)); }
    const ground = k.layer(640, 110);
    D.paintLand(ground, {
      top: 170, line: (x) => 186 + Math.sin(x / 40) * 4 - Math.max(0, 200 - x) * 0.08, seed: 342, swell: 0.4,
      cols: [0xd0c4b4, 0xc0b2a0, 0xac9c88, 0x988670, 0x7e6c5a],
      marks: [['stone', 26, [0xf4ece0, 0xc8bca8, 0x847866]], ['grass', 6, [0xb8b480, 0x8a8c58, 0x5c6040]]],
    });
    // the great boulders of the ridge, close to us
    const rocks = k.layer(640, 190);
    const boulder = (cx, cy, rw, rh, seed) => {
      for (let y = -rh; y <= rh; y++) for (let x = -rw; x <= rw; x++) {
        const e = (x / rw) ** 2 + (y / rh) ** 2 + (vnoise((cx + x) / 9, (cy + y) / 7, seed) - 0.5) * 0.5;
        if (e > 1 || y > rh * 0.6) continue;
        const lit = -x / rw * 0.6 - y / rh * 0.8 + vnoise((cx + x) / 4, (cy + y) / 3, seed + 1) * 0.5;
        const c = e > 0.86 ? 0x5a5056 : lit > 0.6 ? 0xf0e8dc : lit > 0.15 ? 0xd4c8b8 : lit > -0.3 ? 0xa89c8c : 0x7a7070;
        rocks.put(cx + x, cy + y, c);
      }
    };
    for (const [cx, cy, rw, rh, sd] of [[24, 150, 90, 70, 343], [120, 178, 40, 22, 344], [520, 140, 96, 74, 345], [604, 92, 50, 46, 346], [410, 176, 34, 18, 347], [300, 186, 22, 10, 349]]) boulder(cx, cy, rw, rh, sd);
    return { far, ground, rocks };
  }
  // the stairway: broad steps of light from the ground up out of sight
  function drawStair(f, P, t, k, n) {
    if (k <= 0.01) return;
    const steps = 58;
    for (let i = 0; i < steps; i++) {
      const u = i / steps, x = FOOT[0] + (TOP[0] - FOOT[0]) * u, y = Math.round(FOOT[1] + (TOP[1] - FOOT[1]) * u), half = 30 * (1 - u * 0.6);
      const pulse = Math.sin(t * 1.5 - i * 0.3) > 0.6;
      for (let dx = -half; dx <= half; dx++) {
        const edge = Math.abs(dx) / half, X = Math.round(x + dx);
        P.glow(X, y, edge > 0.92 ? [1, 0.78, 0.46] : pulse ? [1, 1, 0.9] : [1, 0.92, 0.7], 1);
        P.put(X, y + 1, edge > 0.92 ? 0xc8884c : 0xa8784c);
        if (edge > 0.92) P.glow(X, y + 2, [1, 0.78, 0.46], 1);
      }
    }
    f.light(FOOT[0] + 20, FOOT[1] - 30, 130, k * 0.7, 1);
    f.light(TOP[0] - 40, 60, 160, k * 0.5, 1);
  }
  // the angels, small and made of light, going up and coming down
  function drawAngels(f, P, t, k) {
    if (k <= 0.01) return;
    const glowP = () => D.shapes({ put: (x, y, c) => { const [r, g, b] = D.rgb(c); const l = (r + g + b) / 3; P.glow(x, y, l > 0.6 ? [1, 1, 0.94] : [1, 0.86, 0.6], 1); }, glow() {} });
    for (let i = 0; i < 7; i++) {
      const up = i % 2 === 0, phase = D.mod(t * 0.025 + i / 7, 1), u = up ? phase : 1 - phase;
      if (u > 0.85) continue;
      const x = Math.round(FOOT[0] + (TOP[0] - FOOT[0]) * u + (i % 3 - 1) * 8), y = Math.round(FOOT[1] + (TOP[1] - FOOT[1]) * u);
      if (Math.sin(phase * Math.PI) < 0.15) continue;
      D.person(glowP(), x, y, { who: i % 2 ? 'angel' : 'angel2', figure: 'vision', dir: up ? 1 : -1, pose: 'walk', frame: t * 2 + i });
      f.light(x, y - 12, 30, k * 0.5, 1);
    }
  }
  const START = { jacob: -30 };
  function cast(n, v) {
    const ja = { person: 'jacob', x: SLEEP[0], dir: 1, scale: 3, y: SLEEP[1] };
    if (n === 10) Object.assign(ja, { x: 90, hold: 'staff', look: 'ahead' });
    else if (n === 11) Object.assign(ja, v < 4 ? { x: SLEEP[0] - 20, pose: 'kneel', look: 'down', hand: [8, -4] } : { x: SLEEP[0] - 20, pose: 'lie', dir: -1 });
    else if (n <= 15) Object.assign(ja, { x: SLEEP[0] - 20, pose: 'lie', dir: -1, blink: true });
    else if (n === 16) Object.assign(ja, { x: SLEEP[0] - 20, pose: 'sit', dir: 1, look: 'up' });
    else if (n === 17) Object.assign(ja, { x: SLEEP[0], pose: 'kneel', dir: 1, look: 'up', hand: [6, -10] });
    else if (n === 18) Object.assign(ja, { x: SLEEP[0] + 34, dir: 1, hand: v < 4 ? [6, -6] : [8, -24], look: v < 4 ? 'down' : 'up' });
    else if (n === 19) Object.assign(ja, { x: SLEEP[0] + 20, dir: 1, hand: [7, -20], look: 'ahead' });
    else Object.assign(ja, { x: SLEEP[0] + 34, dir: 1, pose: 'kneel', look: n === 21 ? 'up' : 'ahead', hand: n === 22 ? [9, -12] : [6, -20] });
    return { jacob: ja };
  }

  D.scene({
    id: 'ladder',
    textArea: 'top',
    verses: {
      '28:10': 'Sunset on the stony ridge of Luz. Jacob, going from Beersheba toward Haran, comes walking with his staff.',
      '28:11': 'Night falls. He sets a stone for his pillow and lies down among the great rocks to sleep.',
      '28:12': 'He dreams: a stairway stands on the ground beside him, its top in heaven, and angels go up and down on it.',
      '28:13': 'Above it the light grows: I am the LORD, the God of Abraham and Isaac. The land you lie on I give to you.',
      '28:14': 'Your seed like the dust of the earth, spreading west and east, north and south; in you all families blessed.',
      '28:15': 'The light comes down over him as he sleeps: I am with you, and will keep you, and bring you back.',
      '28:16': 'Jacob wakes and sits up in the dark: surely the LORD is in this place, and I knew it not.',
      '28:17': 'He kneels, afraid: how dreadful is this place! This is the house of God, the gate of heaven.',
      '28:18': 'Dawn. He sets his pillow stone up on end as a pillar and pours oil on its top.',
      '28:19': 'He names the place Beth-el, though the town over the hill was called Luz.',
      '28:20': 'He kneels by the pillar and vows: if God will be with me, and keep me, and give me bread and clothing,',
      '28:21': 'so that I come back to my father’s house in peace, then the LORD shall be my God.',
      '28:22': 'His hand on the stone: this shall be God’s house, and of all you give me I will give a tenth to you.',
    },
    quiet: [],

    setup(k) {
      return { land: paintLand(k), stars: D.makeStars(300, 600, 170), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur);
      const { night } = D.daylight(f, s, SKIES, skyName(n), HORIZON, 3);
      f.camera(s.track('cam', n === 10 ? 0 : 0, 3));
      f.haze = 0.09; f.wash = 0.7;
      const [sx, sy] = s.track('sun', n === 10 ? [80, 150] : n <= 17 ? [60, 260] : n <= 19 ? [470, 168] : [460, 100], 3);
      if (n === 10 || n >= 18) D.shine(f, sx, sy, { r: 12, halo: 80 }); else D.overcast(f);
      D.drawStars(f, t, A.stars, night * (n === 14 ? 1.3 : 1));
      if (n >= 16 && n <= 17) D.moon(f, 90, 50, 0.25, 6);
      const L = A.land;
      f.layer(L.far, 0.3, { x: -40, y: HORIZON - 30 });
      f.layer(L.ground, 1, { x: -40, y: 170 });
      const P = f.at(1, { shadow: false });
      // the stair and the angels (28:12-15); its glory when the LORD stands above (28:13)
      const stair = s.track('stair', n >= 12 && n <= 15 ? 1 : n === 17 ? 0.12 : 0, n === 16 ? 4 : 3);
      A.glory = s.track('glory', n === 13 ? 1 : n === 14 || n === 15 ? 0.6 : 0, 3);
      drawStair(f, f.at(1, { shadow: false, reveal: stair }).as('stair'), t, stair, n);
      const ang = s.track('angels', n >= 12 && n <= 15 ? 1 : 0, 3); drawAngels(f, f.at(1, { shadow: false, reveal: ang }).as('angels'), t, ang);
      if (A.glory > 0.01) f.light(TOP[0], 20, 200, A.glory * 0.7, 1);
      f.layer(L.rocks, 1, { x: -40, y: 100 });
      // the stone pillow, then the pillar set on end (28:18), oil shining on it
      const Q = f.at(1), Qn = Q.as('pillar');
      const up = s.track('pillar', n >= 18 ? 1 : 0, 2.5);
      const sx0 = SLEEP[0] + 22, sy0 = SLEEP[1] + 2;
      if (up < 0.5) { Q.ellipse(SLEEP[0] - 46, SLEEP[1] - 2, 12, 7, 0x4a4048); Q.ellipse(SLEEP[0] - 46, SLEEP[1] - 3, 11, 6, (x, y) => (y < SLEEP[1] - 5 ? 0xf4ece0 : 0x8a7e74)); }
      else { const h = Math.round(24 + 22 * (up - 0.5) * 2); Qn.rect(sx0 + 37, sy0 - h - 1, 24, h + 2, 0x4a4048); Qn.rect(sx0 + 38, sy0 - h, 22, h, (x, y) => (x < sx0 + 42 ? 0xfff4e4 : x > sx0 + 53 ? 0x6a6068 : (y + x) % 7 === 0 ? 0x9a8e84 : 0xc8bcac)); }
      if (n >= 18) { const oil = s.track('oil', n === 18 && v < 4 ? 0 : 1, 2); for (let i = 0; i < 7; i++) Q.glow(sx0 + 41 + i * 2, sy0 - 46 + (i % 2), [1, 0.9, 0.6], oil * (0.6 + 0.4 * Math.sin(t * 3 + i))); }
      // the dust of the earth rising in the light (28:14)
      A.dust = s.track('dust', n === 14 ? 1 : 0, 2);
      D.drawCast(f, s, A.mem, cast(n, v), START, { walk: () => ({ pace: 30, max: 6 }), wind: 0.5 });
      if (night > 0.4 && stair < 0.2) f.light(SLEEP[0], SLEEP[1] - 20, 50, 0.35, 1);
      A.n = n; A.stair = stair;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.glory > 0.01) D.haze(f, t, 0, 110, 0xfff0c8, A.glory * 0.5, 0.02);
      if (A.dust > 0.01) D.particles(t, 0.03, 4, (i, age, k) => { const x = h2(i, 1) * 480, y = 250 - age * 30 - h2(i, 2) * 40; f.add(x + Math.sin(age + i) * 6, y, 0.6 * A.dust * (1 - k), 0.5 * A.dust * (1 - k), 0.3 * A.dust * (1 - k)); });
      if (A.stair > 0.3) D.shaft(f, t, FOOT[0] + 10, FOOT[1], A.stair * 0.6, { spread: 50, lean: 110, color: 0xfff2d0 });
      if (A.n >= 18) D.haze(f, t, HORIZON - 10, HORIZON + 30, 0xfce0d0, 0.4, 0.02);
    },
  });
})(globalThis.Diorama);
