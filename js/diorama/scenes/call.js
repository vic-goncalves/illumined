// Genesis 12. A journey south through four lands. The call comes at night under the stars at Haran;
// at dawn Abram sets out with Sarai, Lot, their people and flocks; Canaan, with the great oak at
// Shechem and an altar there, and another on the hill by Bethel; the dry south, then famine; at the
// border of Egypt, at dusk, Abram and Sarai alone; the Nile, Pharaoh's house, and Sarai taken into it;
// a shadow of plague over the palace; and at sunset they are sent away with all they have.
// Its own: five countries on one road, and the land itself says which: beehive Haran on a brown steppe,
// Shechem's oak between two mountains, the stony ridge of Bethel, the eroded Negev, Egypt dead level with
// pylons, palms and pyramids.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp } = D;
  const WORLD_W = 2200;
  // a high horizon: more land, closer to the road, than the river journey before it
  const HORIZON = 160;
  const FEET = 240;
  const HARAN = 120, OAK = 660, BETHEL = 1000, NILE = 1700, PALACE = 1860;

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

  const bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
  const land = (x) => 190 - 8 * bump(x, 120, 160) - 26 * bump(x, 760, 110) - 12 * bump(x, 520, 80) - 34 * bump(x, 1020, 130) - 14 * bump(x, 1330, 60) - 18 * bump(x, 1470, 40) + (x > 1580 ? 12 * clamp((x - 1580) / 80, 0, 1) : 0) + Math.sin(x / 17) * 1.2;
  const STEPPE = [0xd8c8a0, 0xc0aa7c, 0xa48c60, 0x887048], GREEN = [0xc4d49c, 0xa0b870, 0x7e9a52, 0x608042, 0x486836], RIDGE = [0xe4dcc4, 0xc8c098, 0xa8a474, 0x8a8658, 0x6c6c46], NEGEV = [0xf4dcb4, 0xe4b888, 0xd09a68, 0xb87c50, 0x98603f], EGYPT = [0xf0dcac, 0xd0c47c, 0x98a850, 0x688a40, 0x4c7038];
  function country(x, y) {
    const e = x + (bayer(x, y) - 0.5) * 60 + (vnoise(x / 34, y / 12, 8) - 0.5) * 110;
    return e < 400 ? STEPPE : e < 850 ? GREEN : e < 1160 ? RIDGE : e < 1620 ? NEGEV : EGYPT;
  }
  const NILE_AT = (y) => 1690 + (y - 202) * -1.1 + Math.sin(y / 8) * 4;

  function paintHives(L) {
    for (let i = 0; i < 5; i++) {
      const cx = 16 + i * 21, w = 10 + h2(i, 4) * 2, h = 24 + h2(i, 5) * 10, y0 = L.h - 1 - (i % 2) * 5;
      for (let j = 0; j < h; j++) { const half = w * Math.sqrt(1 - (j / h) ** 1.7); for (let d = -half; d <= half; d++) L.put(cx + d, y0 - j, j < 10 && Math.abs(d) < 3 ? 0x2a1a18 : [0xe8c49c, 0xcca078, 0xa87e5c, 0x7c5c48][clamp(Math.floor(d / half * 1.3 + 1.3 + bayer(Math.round(cx + d), j) * 0.9), 0, 3)]); }
    }
  }
  // Pharaoh's house: two battered pylons with flagstaffs and a winged disc, colonnades running off each side
  function paintPalace(L) {
    const C = [0xfcecc8, 0xecd0a0, 0xcca878, 0xa07c5c], base = L.h - 1, mid = L.w / 2, paint = [0x3a70a8, 0xd8a840, 0xb0483c, 0x3c8c74];
    for (let x = 0; x < L.w; x++) for (let y = 48; y < L.h; y++) if (Math.abs(x - mid) > 70) {
      const c = x % 18;
      L.put(x, y, y < 52 ? paint[(x >> 2) % 4] : y < 56 ? C[0] : c < 8 ? (y < 62 ? paint[y % 2 ? 3 : 1] : C[clamp(Math.floor(c / 2.4), 0, 3)]) : y > 92 ? C[3] : 0x3c2824);
    }
    for (const side of [-1, 1]) for (let y = 10; y <= base; y++) {
      const half = 26 + (y - 10) * 0.1, cx = mid + side * 42;
      for (let d = -half; d <= half; d++) {
        const x = cx + d, u = d / half; let c = C[clamp(Math.floor(u * 1.1 + 0.9 + bayer(Math.round(x), y) * 0.8), 0, 3)];
        if (y < 14) c = paint[(Math.round(x) >> 1) % 4]; else if (y < 16) c = C[3];
        else if (Math.abs(u) < 0.6 && y > 30 && y < 84) { const g = h2(Math.floor((d + 40) / 5), Math.floor(y / 9)); if (g > 0.45 && y % 9 > 2 && (Math.round(d) + 40) % 5 < 3) c = g > 0.8 ? paint[0] : g > 0.65 ? paint[2] : C[3]; } // carved figures
        L.put(x, y, c);
      }
      if (y === base) for (const dx of [-14, 12]) { for (let j = -8; j < 84; j++) L.put(cx + dx, base - j - 8, 0x7c4c34); for (let j = 0; j < 12; j++) L.put(cx + dx + 1 + (j % 6), base - 88 + Math.floor(j / 6) * 2, paint[2]); }
    }
    for (let y = 30; y <= base; y++) for (let d = -16; d <= 16; d++) L.put(mid + d, y, y < 38 ? (Math.abs(d) < 4 ? paint[2] : paint[(Math.abs(d) >> 1) % 2 ? 0 : 1]) : Math.abs(d) > 11 ? C[1] : 0x2a1a1c);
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
      const ground = k.layer(WORLD_W, 130);
      D.paintLand(ground, {
        top: 140, line: land, seed: 81, cols: country,
        marks: [['grass', 7, [0xb8cc80, 0x86a258, 0x4c6c3c], (x) => (x > 380 && x < 870) || x > 1640], ['grass', 3, [0xd8c48c, 0xa88c5c, 0x705c40], (x) => x < 420 || (x > 860 && x < 1300)], ['stone', 3, [0xf4ece0, 0xc0b4a0, 0x80746a], (x) => x > 830 && x < 1300], ['crack', 2.2, [0, 0, 0x8c5a40], (x) => x > 1230 && x < 1590]],
        over: (x, y, p) => {
          const r = Math.abs(x - NILE_AT(y)); // the Nile
          if (y > 200 && r < 20 + p * 26) return r > 18 + p * 24 ? 0x5c8444 : (x + y * 11) % 19 < 4 ? 0xd4e8ec : r > 12 + p * 18 ? 0x6ca0b4 : 0x8cbccc;
          // the road, pale and worn, all the way down
          const w = y - 232 - Math.sin(x / 60) * 5 - Math.sin(x / 23) * 2;
          return Math.abs(w) < 5 + vnoise(x / 8, y / 3, 3) * 5 && bayer(x, y) < 0.62 ? (x < 400 ? 0xd4bc90 : x < 860 ? 0xc8b88c : x < 1580 ? 0xecc8a0 : 0xe0cc98) : null;
        },
      });
      const far = k.layer(1100, 120); // at 0.35: Taurus foothills, Ebal and Gerizim, Judah, the Negev's mesas, then nothing but pyramids
      const tall = (x) => 108 - 30 * bump(x, 60, 70) - 56 * bump(x, 205, 46) - 66 * bump(x, 372, 52) - 38 * bump(x, 520, 60) - 8;
      D.paintRange(far, { ridge: (x) => { const mesa = x > 600 && x < 800 ? clamp((x - 600) / 24, 0, 1) * Math.min(24, 34 * Math.max(0, vnoise(x / 30, 5, 6) - 0.3) * 3) : 0; return (x < 620 ? tall(x) - D.ridge(82, 0, -10, 18, 0.8)(x) : 104) - mesa; }, cols: [0xd0c8c0, 0xacaab0, 0x8c90a4, 0x707894], foot: 0xd8d0bc, grain: 15, seed: 82 });
      for (const [cx, h] of [[880, 40], [928, 30], [962, 17]]) for (let j = 0; j < h; j++) for (let d = -j * 1.25; d <= j * 1.25; d++) far.put(cx + d, 104 - h + j, d < j * 0.35 ? (j % 4 === 3 ? 0xe0c498 : 0xf0d8ac) : j % 4 === 3 ? 0xa88c78 : 0xbc9c80);
      const oak = D.paintPlant(k, 'oak', 171, 1.25, [0xb0c070, 0x88a054, 0x648044, 0x466238, 0x30482e]);
      const towns = [0, 1, 2].map((i) => { const L = k.layer(92, 48); D.paintTown(L, { rise: (x) => 18 * Math.sin((x / 92) * Math.PI), rows: 3, seed: 40 + i * 5, cols: [0xf0e0c0, 0xd4bc94, 0xac9070, 0x7c6858], haze: 0.35 }); return L; });
      const hives = k.layer(118, 42); paintHives(hives);
      const palace = k.layer(300, 104); paintPalace(palace);
      const tent = D.paintTent(k, { w: 66, h: 34, poles: 3, cols: [0x7c6458, 0x54423e, 0x362a2c], stripe: 0xb88c5c });
      const altar = k.layer(16, 11);
      for (const [x, y, rx, ry] of [[8, 8, 7, 3], [7, 5, 5, 2], [8, 2, 3.5, 2]]) altar.ellipse(x, y, rx, ry, (px, py) => (vnoise(px * 0.6, py * 0.6, 7) > 0.55 ? PAL.stone[1] : PAL.stone[2]));
      const palms = [1, 0.8, 1.1].map((z, i) => D.paintPlant(k, 'date', 181 + i, z));
      const dead = [0.9, 1.2].map((z, i) => D.paintPlant(k, 'thorn', 184 + i, z, [0xb89c78, 0x8c7054, 0x64503f, 0x44362e]));
      const olives = [0, 1].map((i) => D.paintTree(k, 'olive', 186 + i, 0.7));
      const cloud = k.layer(700, 60); D.paintCloud(cloud, 'scales', 83, [0xfffaf0, 0xe8dcd8, 0xc8c0cc], 0.62);
      return { ground, far, oak, towns, hives, palace, tent, altar, palms, dead, olives, cloud, mem: {}, stars: D.makeStars(520, 560, 170) };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = SKY_AT[n];
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM[n], n === 5 ? 7 : 4));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      f.wash = 0.7;
      if (sky === 'night') D.overcast(f); else D.shine(f, sx, sy, { veil: s.track('veil', n === 17 ? 1 : 0, 2), r: n === 10 ? 14 : 8, halo: n === 10 ? 90 : 46 });
      const scales = s.track('scales', n >= 6 && n <= 9 ? 1 : n >= 18 ? 0.8 : 0, 3);
      if (scales > 0.01) D.drift(f, t, A.cloud, 0.1, 2, { x: -30, y: 84, reveal: scales });
      // the stars of the call, brighter and more numerous in 12:2
      D.drawStars(f, t, n >= 2 && n <= 3 ? A.stars : A.stars.slice(0, 200), night * (n === 2 ? 1.6 : 1));

      f.layer(A.far, 0.35, { y: 92 });
      f.layer(A.ground, 1, { y: 140 });
      // places along the way
      D.place(f, A.hives, HARAN + 190, 204);
      D.place(f, A.hives, HARAN - 70, 200);
      D.place(f, A.tent, HARAN - 8, 226);
      D.place(f, A.towns[0], 770, 186);
      D.place(f, A.towns[1], BETHEL - 130, 186);
      D.place(f, A.towns[2], BETHEL + 160, 184);
      [[480, 208, 0], [560, 200, 1], [880, 206, 1], [1120, 206, 0]].forEach(([x, y, i]) => D.place(f, A.olives[i], x, y));
      D.place(f, A.oak, OAK, 222);
      const P = f.at(1);
      const alt7 = s.p('12:7', 3), alt8 = s.p('12:8', 3);
      if (alt7 > 0) f.layer(A.altar, 1, { x: OAK + 48, y: FEET - 10, grow: alt7 });
      if (alt8 > 0) { f.layer(A.altar, 1, { x: BETHEL + 40, y: FEET - 10, grow: alt8 }); D.place(f, A.tent, BETHEL - 36, 224, { reveal: alt8, seed: 3 }); }
      [[1290, 214], [1400, 222], [1500, 208], [1575, 218]].forEach(([x, y], i) => D.place(f, A.dead[i % 2], x, y));
      [[1640, 216, 0], [1664, 222, 1], [1722, 214, 2], [2030, 220, 0], [2070, 214, 2]].forEach(([x, y, i]) => D.place(f, A.palms[i], x, y));
      // Pharaoh's palace, darkened by the plague (12:17)
      const plague = s.track('plague', n === 17 ? 1 : 0, 2);
      D.place(f, A.palace, PALACE + 10, 224, { tint: plague > 0.01 ? [1 - plague * 0.45, 1 - plague * 0.5, 1 - plague * 0.4] : null });

      // flocks with the company, and the gifts of Egypt (12:16 on)
      const along = n >= 5;
      if (along) {
        const base = A.mem.abram ?? HARAN;
        for (let i = 0; i < 5; i++) D.creature(P, i < 3 ? 'sheep' : 'ox', Math.round(base - 110 - i * 16), FEET + 6 + (i % 2) * 5, { dir: n === 20 ? -1 : 1, frame: A.mem.walking ? t * 4 : 0, pose: A.mem.walking ? null : 'graze' });
      }
      const gifts = s.p('12:16', 3);
      if (gifts > 0) for (let i = 0; i < 4; i++) D.creature(f.at(1, { reveal: gifts }), i < 2 ? 'camel' : 'sheep', Math.round((A.mem.abram ?? NILE) + 30 + i * 22), FEET + 6 + (i % 2) * 4, { dir: n === 20 ? -1 : 1, frame: n === 20 ? t * 4 : 0 });

      const at = D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET - 2, spread: 14, walk: () => (n === 5 ? { pace: 50, max: 7 } : { pace: 60, max: 5 }) });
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
      if (n === 10) D.haze(f, t, 170, 250, 0xfcecd0, 0.8, 0.1);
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
