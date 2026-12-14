// Genesis 17. Noon at Mamre, white-gold, and a column of light standing before Abram, who falls on
// his face. The promises are shown as faint pictures above the horizon (nations, kings) and as light
// running across the land; the sign of the covenant is told by the household gathering (a mother with
// her eight-day-old, the bought servants, one man who turns away), never by the act. Sarah at her tent
// door, Abraham laughing on his face, Ishmael with twelve faint princes behind him; the light goes up;
// and at evening the men of the house rest by lamplight in the tents.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, smooth } = D;
  const WORLD_W = 720;
  const HORIZON = 182;
  const FEET = 242;
  const LIGHT = 300, TENT_A = 150, TENT_S = 210;

  const SKIES = {
    noon: { cols: [0x7a9cc8, 0xb0c4d8, 0xece8d8, 0xfaf2dc, 0xfff8e8], amb: [1.12, 1.08, 0.98] },
    late: { cols: [0x5a78a8, 0x9a9aa8, 0xdcc4a0, 0xf4d4a0, 0xfce0b4], amb: [1.04, 0.94, 0.8] },
    sunset: { cols: [0x22264a, 0x4a3a62, 0x9a4e58, 0xd8704c, 0xf0a060], amb: [0.84, 0.66, 0.6] },
    night: { cols: [0x070a1a, 0x0e1430, 0x18224a, 0x24305a, 0x323e68], amb: [0.4, 0.42, 0.6] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n <= 16 ? 'noon' : n <= 20 ? 'late' : n <= 22 ? 'sunset' : 'night');
  const SUN = { noon: [240, 26], late: [380, 90], sunset: [440, 190], night: [300, 320] };
  const CAM = (n) => (n >= 9 && n <= 14 ? 160 : n >= 23 ? 60 : 100);

  const HOUSE = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
  const HOUSE_LOOK = { h1: 'son', h2: 'son2', h3: 'eliezer', h4: 'jabal', h5: 'egyptian', h6: 'tubalcain' };
  const START = { abraham: LIGHT - 40, sarah: TENT_S + 20, ishmael: TENT_A + 40, mother: 420, h1: 380, h2: 396, h3: 412, h4: 440, h5: 456, h6: 472 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    const abe = { person: 'abram', x: LIGHT - 40, dir: 1, old: true };
    if (n <= 8) Object.assign(abe, n === 1 ? { look: 'up' } : n === 2 ? { look: 'up', pose: 'kneel' } : n === 3 ? { pose: 'lie', dir: -1 } : n === 5 ? { pose: 'stand', look: 'up', hand: [6, -20] } : { pose: 'kneel', look: n === 3 ? 'down' : 'up' });
    else if (n <= 14) {
      Object.assign(abe, { x: 360, dir: 1, pose: n === 10 ? 'raise' : 'stand', hand: n === 11 ? [7, -18] : null });
      HOUSE.forEach((k, i) => { at[k] = { person: HOUSE_LOOK[k], x: (n >= 10 ? 384 : 400) + i * 16, dir: -1, look: n === 11 ? 'down' : 'ahead', pose: n === 11 && i % 2 ? 'kneel' : 'stand' }; });
      if (n === 12) at.mother = { person: 'daughter2', x: 384, dir: -1, hold: 'baby', hand: [3, -15] };
      if (n === 14) at.h6 = { person: 'tubalcain', x: 600, dir: 1 }; // turns and walks away
    } else if (n <= 22) {
      Object.assign(abe, { x: LIGHT - 40, dir: n === 18 || n === 20 ? -1 : 1, pose: n === 17 ? 'kneel' : 'stand', look: n === 17 ? 'down' : 'up', smile: n === 17, hand: n === 18 ? [7, -16] : null });
      at.sarah = { person: 'sarai', x: n === 16 ? TENT_S + 56 : TENT_S + 20, dir: 1, old: true, look: n === 15 || n === 16 || n === 19 ? 'up' : 'ahead' };
      if (n >= 18) at.ishmael = { x: TENT_A + 40, dir: 1, look: n === 20 ? 'up' : 'ahead' };
    } else {
      Object.assign(abe, { x: n === 26 ? TENT_A + 46 : TENT_A + 22, pose: 'sit', dir: 1, hand: n === 26 ? [7, -10] : null });
      if (n === 23) Object.assign(abe, { pose: 'stand', hand: [6, -16], x: TENT_A + 30 });
      at.ishmael = { x: TENT_A + 60, dir: -1, pose: n >= 25 ? 'sit' : 'stand' };
      if (n === 27) HOUSE.forEach((k, i) => { at[k] = { person: HOUSE_LOOK[k], x: 330 + i * 22, dir: i % 2 ? 1 : -1, pose: 'sit' }; });
    }
    at.abraham = abe;
    return at;
  }

  function paintTent(L) {
    for (let y = 0; y < L.h; y++) { const half = 3 + (y / L.h) * (L.w / 2 - 3); for (let x = Math.round(L.w / 2 - half); x <= L.w / 2 + half; x++) L.put(x, y, Math.floor(x / 3) % 2 ? PAL.wood[3] : PAL.wood[4]); }
    for (let y = L.h - 9; y < L.h; y++) for (let x = Math.round(L.w / 2) - 3; x <= L.w / 2 + 3; x++) L.put(x, y, 0x140c0c);
  }

  D.scene({
    id: 'abraham',
    textArea: 'top',
    verses: {
      '17:1': 'White-gold noon at Mamre. A column of light stands before Abram, an old man now, and he looks up into it.',
      '17:2': 'He sinks to his knees.',
      '17:3': 'He falls on his face before it.',
      '17:4': 'Faint pictures rise above the horizon: crowds of people, nation after nation.',
      '17:5': 'Abram stands, his hand lifted: he will be Abraham.',
      '17:6': 'The pictures above the land become a line of kings.',
      '17:7': 'He kneels again; the light grows.',
      '17:8': 'Light runs out over the whole land, from one end to the other.',
      '17:9': 'Abraham goes out to the men of his house.',
      '17:10': 'He raises his arm and speaks; they gather closer.',
      '17:11': 'They bow their heads; some kneel.',
      '17:12': 'A mother comes forward holding her eight-day-old son.',
      '17:13': 'The servants bought from strangers stand among the rest.',
      '17:14': 'One man turns and walks away from them.',
      '17:15': 'Abraham comes back before the light. Sarah stands at her tent door, and light touches her.',
      '17:16': 'She steps out toward it, lifting her face.',
      '17:17': 'Abraham falls on his face, and laughs.',
      '17:18': 'He turns toward Ishmael, standing by the tents, and reaches out his hand.',
      '17:19': 'The light warms over Sarah’s tent.',
      '17:20': 'Behind Ishmael, twelve faint figures stand like princes.',
      '17:21': 'Sunset comes on; the light still rests on Sarah’s tent.',
      '17:22': 'The column of light rises up into the sky and is gone.',
      '17:23': 'Night. Abraham leads Ishmael and the men of his house toward the tents.',
      '17:24': 'Abraham sits at his tent door in the lamplight, resting.',
      '17:25': 'Ishmael sits near him.',
      '17:26': 'Abraham sits beside his son, a hand on his shoulder.',
      '17:27': 'All the men of the house rest by the tents under the stars.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'grass', HORIZON - 4, HORIZON, { seed: 121 });
      const far = k.layer(900, 30); D.paintHills(far, true, { phase: 0.2, ripple: 0.03 });
      const hills = k.layer(900, 34); D.paintHills(hills, false, { phase: 3.6, ripple: 0.05, height: 22 });
      const tents = [0, 1, 2, 3].map(() => { const L = k.layer(32, 22); paintTent(L); return L; });
      const oaks = [D.paintTree(k, 'olive', 261, 1.3, [0x9aa86a, 0x768a52, 0x566c40, 0x3a4c30]), D.paintTree(k, 'olive', 262, 1.0, [0x9aa86a, 0x768a52, 0x566c40, 0x3a4c30])];
      return { ground, far, hills, tents, oaks, stars: D.makeStars(240, 560, 170), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), 4));
      f.haze = 0.12;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      if (night < 0.4) D.drawSun(f, sx, sy);
      D.drawStars(f, t, A.stars, night);

      f.layer(A.far, 0.3, { y: HORIZON - 26 });
      f.layer(A.hills, 0.6, { y: HORIZON - 30 });
      // the land lit from end to end (17:8)
      const land = s.track('land', n === 8 ? 1 : 0, 2);
      f.layer(A.ground, 1, { y: HORIZON - 4, tint: land > 0.01 ? [1 + land * 0.15, 1 + land * 0.12, 1 + land * 0.02] : null });
      f.layer(A.oaks[0], 1, { x: 60 - A.oaks[0].w / 2, y: FEET - A.oaks[0].h + 2 });
      f.layer(A.oaks[1], 1, { x: 560 - A.oaks[1].w / 2, y: FEET - A.oaks[1].h + 2 });
      [[TENT_A - 16, 0], [TENT_S, 1], [500, 2], [540, 3]].forEach(([x, i]) => f.layer(A.tents[i], 1, { x, y: FEET - 21 }));
      const P = f.at(1);
      // lamplight in the tents at night (17:23 on)
      if (n >= 23) for (const x of [TENT_A, TENT_S + 16, 516, 556]) { for (let y = FEET - 8; y < FEET + 1; y++) for (let i = -2; i <= 2; i++) P.glow(x + i, y, [1, 0.62, 0.28], 0.55 + 0.1 * Math.sin(t * 5 + x)); f.light(x, FEET - 4, 30, 0.5, 1); }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET, walk: (k) => (k === 'h6' ? { pace: 40, max: 6 } : {}) });

      // the column of light (17:1-22), rising away at the end (17:22)
      const on = n <= 8 || (n >= 15 && n <= 22);
      const column = s.track('column', on ? 1 : n >= 9 && n <= 14 ? 0.35 : 0, 2);
      const rise = n === 22 ? clamp(s.vt / 4, 0, 1) : 0;
      A.column = column * (1 - rise); A.rise = rise;
      const at = n >= 19 && n <= 21 ? TENT_S + 16 : LIGHT;
      A.colX = s.track('colX', at, 2);
      if (A.column > 0.01) f.light(A.colX, FEET - 30 - rise * 120, 70 + (n === 7 ? 40 : 0), A.column * 0.8, 1);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // the column itself
      if (A.column > 0.01) {
        const cx = f.sx(A.colX, 1), top = -10 - A.rise * 200, bottom = FEET - A.rise * 160;
        for (let y = Math.max(0, Math.round(top)); y < Math.min(270, bottom); y++) {
          const half = 15 + Math.sin(y * 0.1 + t) * 2;
          for (let x = Math.round(cx - half); x <= cx + half; x++) { const k = 1 - Math.abs(x - cx) / half; if (k * A.column > bayer(x, y) * 0.8) f.blend(x, y, k > 0.6 ? PAL.honey[0] : PAL.honey[1], 0.45); }
        }
        for (let i = 0; i < 30; i++) { const y = (h2(i, 2) * 230 + t * 18) % 230, x = cx + (h2(i, 1) - 0.5) * 22; f.add(x, y - A.rise * 150, 0.4 * A.column, 0.36 * A.column, 0.2 * A.column); }
      }
      // pictures over the horizon: nations (17:4), kings (17:6), twelve princes behind Ishmael (17:20)
      const vis = s.track('vis', n === 4 || n === 6 || n === 20 ? 1 : 0, 2);
      if (vis > 0.01) {
        const V = f.at(0.04, { sky: true, reveal: vis * 0.5 });
        const looks = ['son', 'daughter', 'son2', 'daughter2', 'nahor', 'milcah', 'lot', 'sarai', 'haran', 'egyptian', 'jabal', 'hagar'];
        if (n === 4) for (let r = 0; r < 2; r++) looks.forEach((who, i) => D.person(V, 30 + i * 36 + r * 18, 150 - r * 24, { who, figure: 'vision', dir: i % 2 ? 1 : -1, frame: i }));
        if (n === 6) looks.slice(0, 8).forEach((who, i) => D.person(V, 60 + i * 50, 140, { who, figure: 'vision', dir: 1, hold: 'staff', hand: [3, -13] }));
        if (n === 20) looks.forEach((who, i) => D.person(V, 50 + i * 30, 150, { who: 'ishmael', figure: 'vision', dir: 1, hold: 'staff', hand: [3, -13] }));
      }
    },
  });
})(globalThis.Diorama);
