// Genesis 12. A journey south through four lands. The call comes at night under the stars at Haran;
// at dawn Abram sets out with Sarai, Lot, their people and flocks; Canaan, with the great oak at
// Shechem and an altar there, and another on the hill by Bethel; the dry south, then famine; at the
// border of Egypt, at dusk, Abram and Sarai alone; the Nile, Pharaoh's house, and Sarai taken into it;
// a shadow of plague over the palace; and at sunset they are sent away with all they have.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, smooth } = D;
  const WORLD_W = 2200;
  // a high horizon: more land, closer to the road, than the river journey before it
  const HORIZON = 160;
  const FEET = 240;
  const HARAN = 120, OAK = 660, BETHEL = 1000, FAMINE = [1260, 1560], NILE = 1700, PALACE = 1860;

  const SKIES = {
    night: { cols: [0x070a1a, 0x0e1430, 0x18224a, 0x24305a, 0x323e68], amb: [0.42, 0.44, 0.62] },
    dawn: { cols: [0x4a5a8c, 0x8a88aa, 0xd8a89a, 0xf6c890, 0xfff0c8], amb: [0.92, 0.84, 0.78] },
    morning: { cols: [0x6a90c4, 0xa0b8d4, 0xdcdcd0, 0xf4e4c4, 0xfcecd0], amb: [1.02, 0.98, 0.9] },
    bright: { cols: [0x5a88c8, 0x8eb0d8, 0xc8d8e0, 0xf0ecd8, 0xfaf4e0], amb: [1.06, 1.04, 0.96] },
    afternoon: { cols: [0x5a78a8, 0x9a9aa8, 0xdcc4a0, 0xf4d4a0, 0xfce0b4], amb: [1.04, 0.94, 0.8] },
    famine: { cols: [0xb0b0a8, 0xd0c8b4, 0xe8dcc0, 0xf4e8cc, 0xfaf0d8], amb: [1.12, 1.06, 0.92] },
    dusk: { cols: [0x2e3460, 0x6a5478, 0xc8786a, 0xf0a060, 0xfcc880], amb: [0.9, 0.76, 0.66] },
    nile: { cols: [0x4a7ab8, 0x7aa8d0, 0xc0d8dc, 0xf0e8c8, 0xfce8b0], amb: [1.08, 1.02, 0.88] },
    plague: { cols: [0x2a2630, 0x3e3840, 0x5a5050, 0x766860, 0x8a7a6a], amb: [0.62, 0.58, 0.6] },
    sunset: { cols: [0x22264a, 0x4a3a62, 0x9a4e58, 0xd8704c, 0xf0a060], amb: [0.86, 0.66, 0.58] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const SKY_AT = { 1: 'night', 2: 'night', 3: 'night', 4: 'dawn', 5: 'morning', 6: 'morning', 7: 'bright', 8: 'afternoon', 9: 'afternoon', 10: 'famine', 11: 'dusk', 12: 'dusk', 13: 'dusk', 14: 'nile', 15: 'nile', 16: 'nile', 17: 'plague', 18: 'afternoon', 19: 'afternoon', 20: 'sunset' };
  const SUN = { night: [300, 320], dawn: [60, 186], morning: [140, 110], bright: [240, 40], afternoon: [360, 100], famine: [240, 30], dusk: [440, 190], nile: [260, 40], plague: [260, 300], sunset: [440, 190] };
  const CAM = { 1: 0, 2: 0, 3: 0, 4: 40, 5: 380, 6: 500, 7: 520, 8: 800, 9: 1040, 10: 1200, 11: 1440, 12: 1440, 13: 1440, 14: 1600, 15: 1680, 16: 1600, 17: 1660, 18: 1640, 19: 1640, 20: 1540 };

  // Abram's company: where they stand at each stop, in order along the road
  const COMPANY = ['abram', 'sarai', 'lot', 'serv1', 'serv2', 'serv3'];
  const LOOKS = { serv1: 'son', serv2: 'daughter2', serv3: 'son2' };
  const START = { abram: HARAN + 20, sarai: HARAN + 4, lot: HARAN + 36, serv1: HARAN - 20, serv2: HARAN - 36, serv3: HARAN - 52, pharaoh: PALACE + 30, prince1: PALACE - 30, prince2: PALACE - 10, eg1: NILE + 40, eg2: NILE + 70 };
  function stopAt(x, dir) { const at = {}; COMPANY.forEach((k, i) => { at[k] = { person: LOOKS[k], x: x - i * 16, dir }; }); return at; }

  function castFor(s) {
    const n = n_(s.cur), v = s.vt;
    let at = {};
    if (n <= 3) at.abram = { x: HARAN + 30, dir: 1, look: 'up' };
    else if (n === 4) { at.abram = { x: HARAN + 120, dir: 1 }; at.lot = { x: HARAN + 100, dir: 1 }; }
    else if (n === 5) at = stopAt(OAK - 60, 1);
    else if (n === 6) at = stopAt(OAK - 10, 1);
    else if (n === 7) { at = stopAt(OAK - 10, 1); Object.assign(at.abram, { x: OAK + 30, pose: 'kneel', look: 'up' }); }
    else if (n === 8) { at = stopAt(BETHEL - 20, 1); Object.assign(at.abram, { x: BETHEL + 24, pose: 'raise', look: 'up' }); }
    else if (n === 9) at = stopAt(1230, 1);
    else if (n === 10) at = stopAt(1520, 1);
    else if (n <= 13) {
      at = stopAt(1560, 1);
      at.abram = { x: 1620, dir: -1, hand: n === 12 ? null : n === 13 ? [6, -16] : null, look: n === 12 ? 'ahead' : 'ahead' };
      at.sarai = { x: 1604, dir: 1, look: n === 13 ? 'down' : 'ahead' };
      if (n === 12) { at.abram.dir = 1; at.abram.hand = [7, -19]; }
    } else {
      // in Egypt
      at = stopAt(NILE + 96, 1);
      at.eg1 = { person: 'egyptian', x: NILE + 70, dir: -1, look: n === 14 ? 'ahead' : 'ahead' };
      at.eg2 = { person: 'egyptian', x: NILE + 90, dir: -1, cloth: [0xe8d8b0, 0xc8b48a, 0x9a8a6a], long: true };
      if (n >= 15 && n <= 18) delete at.sarai; // in Pharaoh's house
      if (n === 15) { at.prince1 = { person: 'egyptian', x: PALACE - 50, dir: 1 }; at.prince2 = { person: 'egyptian', x: PALACE - 34, dir: 1 }; }
      if (n === 16) { at.abram = { x: NILE + 130, dir: 1, smile: false }; }
      if (n === 17) { at.prince1 = { person: 'egyptian', x: PALACE - 40, pose: 'kneel', dir: 1, look: 'down' }; at.prince2 = { person: 'egyptian', x: PALACE - 20, pose: 'lie', dir: 1, blink: true }; at.pharaoh = { x: PALACE + 20, pose: 'kneel', dir: -1, look: 'down' }; }
      if (n === 18 || n === 19) { at.pharaoh = { x: PALACE - 50, dir: -1, hand: [7, -18] }; at.abram = { x: PALACE - 90, dir: 1, look: 'down' }; }
      if (n === 19) at.sarai = { x: PALACE - 74, dir: -1 };
      if (n === 20) { at = stopAt(1610, -1); at.prince1 = { person: 'egyptian', x: 1700, dir: -1, hold: 'staff', hand: [3, -13] }; at.prince2 = { person: 'egyptian', x: 1716, dir: -1, hold: 'staff', hand: [3, -13] }; }
    }
    return at;
  }

  function paintOak(k) { return D.paintTree(k, 'olive', 171, 1.6, [0x9aa86a, 0x768a52, 0x566c40, 0x3a4c30]); }
  function paintTown(L, seed) {
    for (const [x, w, h] of [[0, 14, 10], [12, 18, 14], [28, 12, 9], [38, 16, 12]])
      for (let y = L.h - h; y < L.h; y++) for (let i = 0; i < w; i++) L.put(x + i, y, i === w - 1 ? PAL.terra[3] : y === L.h - h ? PAL.wood[2] : vnoise((x + i) * 0.3, y * 0.3, seed) > 0.6 ? PAL.sand[1] : PAL.terra[1]);
  }
  function paintPalace(L) {
    const W = 0xf2ead8, Wd = 0xd8ccb0, Ws = 0xb8aa8c;
    // pylons at both ends, a colonnade between, a painted band along the top
    for (let x = 0; x < L.w; x++) {
      const pylon = x < 34 || x > L.w - 35, top = pylon ? 0 + Math.round(Math.abs((x < 34 ? x : L.w - 1 - x) - 17) * 0.15) : 18;
      for (let y = top; y < L.h; y++) {
        let c = (pylon ? (x % 34 > 30 ? Ws : W) : Wd);
        if (!pylon && y > 26 && (x - 34) % 14 > 9) c = 0x3a2c26; // between the columns
        if (y >= top && y < top + 3) c = (x >> 2) % 3 === 0 ? 0x3a6aa0 : (x >> 2) % 3 === 1 ? 0xc8a040 : 0xa04a3a;
        L.put(x, y, c);
      }
    }
    for (let y = L.h - 20; y < L.h; y++) for (let x = Math.floor(L.w / 2) - 6; x <= L.w / 2 + 6; x++) L.put(x, y, 0x2a1e1a); // gate
  }
  function paintTent(L) {
    for (let y = 0; y < L.h; y++) { const half = 3 + (y / L.h) * (L.w / 2 - 3); for (let x = Math.round(L.w / 2 - half); x <= L.w / 2 + half; x++) L.put(x, y, Math.floor(x / 3) % 2 ? PAL.wood[3] : PAL.wood[4]); }
    for (let y = L.h - 7; y < L.h; y++) for (let x = Math.round(L.w / 2) - 2; x <= L.w / 2 + 2; x++) L.put(x, y, PAL.ink);
  }

  D.scene({
    id: 'call',
    textArea: 'top',
    verses: {
      '12:1': 'Night at Haran. Abram stands alone outside his tent under the stars, and a light is with him.',
      '12:2': 'The stars grow brighter and more numerous over him.',
      '12:3': 'The light spreads out across the dark land.',
      '12:4': 'Dawn. Abram sets out from Haran, and Lot goes with him.',
      '12:5': 'The whole company follows: Sarai, their people, sheep and oxen, out along the road into Canaan.',
      '12:6': 'They come to a great oak at Shechem; a Canaanite town stands on the hill.',
      '12:7': 'Light by the oak. Abram kneels, and an altar of stones rises there.',
      '12:8': 'On a hill between two towns, Abram pitches his tent, builds another altar and lifts up his hands.',
      '12:9': 'They go on south, the land growing drier.',
      '12:10': 'Famine: cracked earth and dead trees under a white sky. They keep walking, toward Egypt.',
      '12:11': 'Dusk at the border. Abram turns to Sarai, apart from the others.',
      '12:12': 'He points toward Egypt, where a palace stands by the river.',
      '12:13': 'He reaches out to her; she lowers her head.',
      '12:14': 'Egypt: palms by the Nile. Egyptians turn to look at Sarai.',
      '12:15': 'Princes of Pharaoh come, and Sarai is taken through the gate of his palace.',
      '12:16': 'Gifts are brought to Abram: flocks, oxen, camels.',
      '12:17': 'A shadow falls over Pharaoh’s house; his people fall ill in the courtyard.',
      '12:18': 'Pharaoh comes out to Abram, pointing at him.',
      '12:19': 'Sarai is brought back out to Abram.',
      '12:20': 'Sunset. Pharaoh’s men see them off, the whole company and their camels, back the way they came.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'grass', HORIZON - 4, HORIZON, {
        seed: 81,
        color(x, wy, d, n) {
          // green fades into dry land going south, and comes back only along the Nile
          const nile = clamp(1 - Math.abs(x - 1760) / 110, 0, 1) * 1.6, dry = clamp((x - 1100) / 200, 0, 1) - nile;
          const famine = x > FAMINE[0] && x < FAMINE[1];
          if (famine && Math.abs(vnoise(x * 0.09, wy * 0.22, 31) - 0.5) < 0.018 && d > 4) return PAL.terra[4];
          if (dry > vnoise(x * 0.04, wy * 0.12, 5) * 0.7 + bayer(x, wy) * 0.3) return n > 0.62 ? PAL.sand[0] : n > 0.38 ? PAL.sand[1] : PAL.sand[2];
          if (x > 1660 && x < 1760 && Math.abs(wy - 232 - (x - 1700) * 0.05) < 4) return PAL.blue[2]; // the Nile's edge
          return null;
        },
      });
      const far = k.layer(WORLD_W, 34); D.paintHills(far, true, { phase: 3.3, ripple: 0.025 });
      const hills = k.layer(WORLD_W, 36); D.paintHills(hills, false, { phase: 0.7, ripple: 0.05, height: 24, color: (x, y) => (x > 1150 ? (vnoise(x * 0.08, y * 0.2, 9) > 0.55 ? PAL.sand[1] : PAL.terra[2]) : vnoise(x * 0.08, y * 0.2, 5) > 0.55 ? PAL.green[3] : PAL.green[4]) });
      const oak = paintOak(k);
      const towns = [0, 1, 2].map((i) => { const L = k.layer(56, 16); paintTown(L, 40 + i); return L; });
      const palace = k.layer(200, 46); paintPalace(palace);
      const tent = k.layer(30, 20); paintTent(tent);
      const altar = k.layer(16, 11);
      for (const [x, y, rx, ry] of [[8, 8, 7, 3], [7, 5, 5, 2], [8, 2, 3.5, 2]]) altar.ellipse(x, y, rx, ry, (px, py) => (vnoise(px * 0.6, py * 0.6, 7) > 0.55 ? PAL.stone[1] : PAL.stone[2]));
      const palms = [D.paintTree(k, 'palm', 181, 0.8), D.paintTree(k, 'palm', 182, 0.65), D.paintTree(k, 'palm', 183, 0.9)];
      const dead = D.paintTree(k, 'olive', 184, 0.6, [0x9a8a6a, 0x7a6a50, 0x5a4c3a, 0x3e3428]);
      return { ground, far, hills, oak, towns, palace, tent, altar, palms, dead, mem: {}, stars: D.makeStars(300, 560, 170) };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = SKY_AT[n];
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM[n], n === 5 ? 7 : 4));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      if (night < 0.4) D.drawSun(f, sx, sy);
      // the stars of the call, brighter and more numerous in 12:2
      D.drawStars(f, t, n >= 2 && n <= 3 ? A.stars : A.stars.slice(0, 120), night * (n === 2 ? 1.6 : 1));

      f.layer(A.far, 0.3, { y: HORIZON - 30 });
      f.layer(A.hills, 0.6, { y: HORIZON - 30 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });
      // places along the way
      f.layer(A.tent, 1, { x: HARAN - 30, y: FEET - 19 });
      f.layer(A.towns[0], 0.85, { x: OAK + 40, y: FEET - 38 });
      f.layer(A.towns[1], 0.85, { x: BETHEL - 120, y: FEET - 36 });
      f.layer(A.towns[2], 0.85, { x: BETHEL + 110, y: FEET - 36 });
      f.layer(A.oak, 1, { x: OAK - A.oak.w / 2, y: FEET - A.oak.h + 2 });
      const P = f.at(1);
      const alt7 = s.p('12:7', 3), alt8 = s.p('12:8', 3);
      if (alt7 > 0) f.layer(A.altar, 1, { x: OAK + 44, y: FEET - 10, grow: alt7 });
      if (alt8 > 0) { f.layer(A.altar, 1, { x: BETHEL + 40, y: FEET - 10, grow: alt8 }); f.layer(A.tent, 1, { x: BETHEL - 20, y: FEET - 19, reveal: alt8, seed: 3 }); }
      for (const x of [FAMINE[0] + 40, FAMINE[0] + 180]) f.layer(A.dead, 1, { x: x - A.dead.w / 2, y: FEET - A.dead.h + 2 });
      [NILE - 20, NILE + 140, 2060].forEach((x, i) => f.layer(A.palms[i], 1, { x: x - A.palms[i].w / 2, y: FEET - A.palms[i].h + 2 }));
      // Pharaoh's palace, darkened by the plague (12:17)
      const plague = s.track('plague', n === 17 ? 1 : 0, 2);
      f.layer(A.palace, 1, { x: PALACE - 100, y: FEET - 45, tint: plague > 0.01 ? [1 - plague * 0.45, 1 - plague * 0.5, 1 - plague * 0.4] : null });

      // flocks with the company, and the gifts of Egypt (12:16 on)
      const along = n >= 5;
      if (along) {
        const base = A.mem.abram ?? HARAN;
        for (let i = 0; i < 5; i++) D.creature(P, i < 3 ? 'sheep' : 'ox', Math.round(base - 110 - i * 16), FEET + 6 + (i % 2) * 5, { dir: n === 20 ? -1 : 1, frame: A.mem.walking ? t * 4 : 0, pose: A.mem.walking ? null : 'graze' });
      }
      const gifts = s.p('12:16', 3);
      if (gifts > 0) for (let i = 0; i < 4; i++) D.creature(f.at(1, { reveal: gifts }), i < 2 ? 'camel' : 'sheep', Math.round((A.mem.abram ?? NILE) + 30 + i * 22), FEET + 6 + (i % 2) * 4, { dir: n === 20 ? -1 : 1, frame: n === 20 ? t * 4 : 0 });

      const at = D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET, walk: () => (n === 5 ? { pace: 50, max: 7 } : { pace: 60, max: 5 }) });
      A.mem.walking = at.abram?.walking;
      if (at.abram) A.mem.abram = at.abram.x;

      // the presence: the call (12:1-3), at the oak (12:7), at Bethel (12:8)
      const at_ = n <= 3 ? HARAN + 30 : n === 7 ? OAK + 30 : n === 8 ? BETHEL + 24 : null;
      const voice = s.track('voice', at_ !== null ? (n === 3 ? 1.6 : 1) : 0, 2);
      if (at_ !== null) A.voiceX = at_;
      if (voice > 0.01) f.light(A.voiceX, FEET - 28, 60 + (n === 3 ? 160 : 0), voice * 0.6, 1);
      A.voice = voice;
    },

    post(f, s, A) {
      const t = s.now, n = n_(s.cur);
      if (A.voice > 0.01) {
        const vx = f.sx(A.voiceX, 1);
        for (let i = 0; i < 24; i++) {
          const a = t * 0.6 + i * 0.7, r = 8 + (i % 5) * 6;
          if (Math.sin(t * 2 + i) > 0) f.add(vx + Math.cos(a) * r, FEET - 32 + Math.sin(a * 1.3) * r * 0.7, 0.5 * A.voice, 0.44 * A.voice, 0.22 * A.voice);
        }
      }
      // heat shimmer and dust in the famine (12:10)
      if (n === 10) for (let i = 0; i < 40; i++) {
        const x = ((h2(i, 1) * 560 + t * 20) % 560) - 40, y = 160 + h2(i, 3) * 100;
        f.blend(x, y, PAL.sand[0], 0.35);
      }
      // the shadow over Pharaoh's house (12:17)
      const plague = s.track('plagueShade', n === 17 ? 1 : 0, 2);
      if (plague > 0.01) {
        const px = f.sx(PALACE, 1);
        for (let y = 0; y < 270; y++) for (let x = px - 140; x < px + 140; x++)
          if ((1 - Math.abs(x - px) / 140) * plague * 0.8 > bayer(x, y)) f.blend(x, y, [0.1, 0.08, 0.1], 0.3);
      }
    },
  });
})(globalThis.Diorama);
