// Mark 4:35-41. Evening on the shore of Galilee: Jesus, already in the boat, points across the water. They
// push off with other little ships; the wind falls on the lake and the swells stand up over the boat, while
// he sleeps in the stern. They wake him; he speaks, and the sea lies down flat under the stars.
// Its own: one open fishing boat, close enough to see every face, held in the same frame while the water
// around it goes from evening gold to black swells taller than its rail to a mirror. The far hills never move.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const HORIZON = 140;
  const WATER = 212; // the row the boat floats at
  const HALF = 142; // half the boat's length
  const SHORE = 206; // where the beach ends

  const SKIES = {
    even: { cols: [0x4e5e88, 0x7c7a9c, 0xb88a8c, 0xe6a878, 0xf6cc8c], amb: [0.98, 0.86, 0.76] },
    dusk: { cols: [0x34406c, 0x565c84, 0x8a7690, 0xc08a80, 0xdca47c], amb: [0.8, 0.74, 0.76] },
    storm: { cols: [0x0c1218, 0x151d26, 0x222c36, 0x323e48, 0x44515a], amb: [0.5, 0.56, 0.64] },
    hush: { cols: [0x0e1630, 0x182446, 0x283a62, 0x425a86, 0x7088a8], amb: [0.62, 0.68, 0.84] },
    stars: { cols: [0x080e24, 0x101a3a, 0x1c2c54, 0x304874, 0x587498], amb: [0.56, 0.62, 0.82] },
  };
  // sea colours: [crest, light, mid, deep]
  const SEAS = {
    even: [0xf8d8a0, 0xc09a94, 0x8a7c94, 0x5e6084],
    dusk: [0xe0b090, 0x8c7c94, 0x626486, 0x444c72],
    storm: [0xb4c4c8, 0x5c7480, 0x3a505e, 0x22333f],
    hush: [0x90a8c4, 0x4a648c, 0x34496e, 0x243452],
    stars: [0x7c98bc, 0x3a527c, 0x283c62, 0x1a2a48],
  };
  const LIGHT = { 35: 'even', 36: 'dusk', 37: 'storm', 38: 'storm', 39: 'hush', 40: 'hush', 41: 'stars' };
  const BOAT = { 35: 356, 36: 446 };
  const CAM = { 35: 70, 36: 170, 38: 490, 40: 520 };
  const CALM_AT = 2.4; // seconds into 4:39 before the wind drops: first he stands and speaks

  // The rail and the keel of the boat at dx from its middle, relative to the water. The stern (left) stands higher.
  const rail = (dx) => -20 - 20 * Math.abs(dx / HALF) ** 2.8 - (dx < 0 ? 5 * (dx / HALF) ** 2 : 0);
  const keel = (dx) => 12 - 34 * Math.abs(dx / HALF) ** 4;

  // Those in the boat with him, front to back: [key, look, dx, feet]
  const CREW = [
    ['c1', 'japheth', 14, -14], ['c2', 'cainan', -26, -14], ['c3', 'reuel', 56, -14], ['c4', 'jared', 84, -17],
    ['peter', 'peter', -44, -9], ['c5', 'shem', 34, -9], ['disciple', 'disciple', 70, -9], ['c6', 'son', 104, -15],
  ];

  // Everyone's place and pose in the boat at this verse; dx from the middle of the boat.
  function castFor(n, v) {
    const at = {};
    for (const [key, look, dx, y] of CREW) at[key] = { person: look, dx, y, dir: dx % 4 ? 1 : -1 };
    const all = (o) => { for (const [key] of CREW) Object.assign(at[key], o); };
    if (n === 35) {
      all({ dir: -1 });
      at.jesus = { dx: -80, y: -19, dir: 1, hand: [9, -19] };
    } else if (n === 36) {
      all({ dir: 1 });
      at.c5.hand = [6, -24]; at.c1.hand = [6, -24]; // hauling on the sail
      at.jesus = { dx: -96, y: -22, dir: 1, pose: 'sit' };
    } else if (n === 37) {
      all({ dir: 1, look: 'up' });
      at.c1.hand = [-3, -22]; at.c6.hand = [5, -10]; // holding on to the mast and the rail
      Object.assign(at.disciple, { dir: -1, hand: [6, -22] });
      at.jesus = { dx: -92, y: -28, dir: 1, pose: 'lie', blink: true };
    } else if (n === 38) {
      all({ dir: -1 });
      Object.assign(at.peter, { dx: -50, hand: [9, -12], look: 'down' });
      Object.assign(at.c2, { hand: [8, -18] });
      Object.assign(at.c1, { hand: [7, -20] });
      at.jesus = { dx: -92, y: -28, dir: 1, pose: 'lie', blink: v < 2.6 };
    } else if (n === 39) {
      all({ dir: -1 });
      at.jesus = { dx: -88, y: -21, dir: 1, hand: [11, -21] };
    } else if (n === 40) {
      all({ dir: -1, look: 'down' });
      Object.assign(at.peter, { pose: 'kneel', y: -20 });
      at.jesus = { dx: -88, y: -21, dir: 1, hand: [7, -13] };
    } else {
      for (const [key, , dx] of CREW) Object.assign(at[key], { dir: ['c2', 'c3', 'disciple'].includes(key) ? 1 : -1, dx });
      Object.assign(at.c4, { look: 'up' });
      Object.assign(at.c1, { hand: [7, -17] });
      at.jesus = { dx: -96, y: -22, dir: -1, look: 'ahead' };
    }
    return at;
  }

  // The hull, painted once: strakes of cedar with the seams showing, patched with odd timber.
  function paintHull(L, cx, cy) {
    const cols = [0xc89c70, 0xa47850, 0x80583c, 0x5e4030, 0x402c26];
    for (let dx = -HALF; dx <= HALF; dx++) {
      const top = rail(dx), bottom = keel(dx);
      for (let y = Math.round(top); y <= bottom; y++) {
        const u = (y - top) / Math.max(1, bottom - top), strake = Math.floor(u * 6), seam = u * 6 - strake;
        let tone = 0.6 + u * 2.6 + (vnoise(dx / 14 + strake * 9, strake, 5) - 0.5) * 1.2;
        if (seam < 0.17) tone += 1.1;
        if ((dx + strake * 41 + 300) % 67 === 0) tone += 1.2; // a butt between two planks
        L.put(cx + dx, cy + y, y - top < 3 ? (y - top < 1 ? 0xe0bc8c : 0xb48a60) : cols[clamp(Math.floor(tone + bayer(dx + 200, y + 60) * 0.7), 0, 4)]);
      }
    }
  }

  // One line of swells across the view: a crest that heaves, its lit face and the dark trough beneath it.
  function drawSwell(P, x0, base, t, i, rough, C) {
    const amp = rough * (9 + i * 2), len = 34 + i * 9, speed = 1.1 + i * 0.12;
    const depth = 22 + amp * 2.2;
    for (let x = x0; x < x0 + 484; x++) {
      const a = x / len + t * speed + i * 2.1, wave = Math.sin(a) + 0.45 * Math.sin(a * 2.3 - t * 0.7);
      const y = Math.round(base - wave * amp), steep = Math.cos(a);
      for (let j = 0; j < depth; j++) {
        const u = j / depth + (bayer(x, y + j) - 0.5) * 0.22 + (steep > 0 ? 0.12 : -0.06) * rough;
        P.put(x, y + j, j < 1 + rough && wave > 0.55 ? C[0] : u < 0.26 ? C[1] : u < 0.62 ? C[2] : C[3]);
      }
      // the crest breaks and blows off to leeward
      if (rough > 0.5 && wave > 1.05) for (let j = 1; j < 4; j++) if (h2(x + Math.floor(t * 9) * 3, j + i * 7) > 0.35 + j * 0.15) P.put(x, y - j, 0xdce6e6);
    }
  }

  D.scene({
    id: 'crossing',
    textArea: 'top',
    verses: {
      '4:35': 'Evening gold on the lake. A crowd stands along the shore; Jesus, in the stern of a fishing boat, holds out his hand toward the other side.',
      '4:36': 'The crowd turns for home. The boat stands out from the shore under its sail, and other little ships go with it.',
      '4:37': 'Black wind. The sail is down, and swells rear up over the rail and break into the boat. The men hold on and look up at them.',
      '4:38': 'In the stern he lies asleep, his head on a pillow. They crowd round him, and one shakes him awake.',
      '4:39': 'He stands and holds out his hand to the sea. The wind drops, the swells sink, and the lake lies flat.',
      '4:40': 'Moonlight on still water. He turns to them, and they cannot look at him.',
      '4:41': 'Stars above the boat and stars beneath it. They turn to one another, afraid.',
    },

    setup(k) {
      const far = k.layer(700, 70);
      D.paintRange(far, { ridge: D.ridge(63, 44, 34, 110, 0.4), cols: [0xb0a4b4, 0x9088a4, 0x706c90, 0x54547a], foot: 0xa89cac, seed: 63, grain: 20 });
      const near = k.layer(900, 40);
      D.paintRange(near, { ridge: D.ridge(67, 26, 18, 90, 0.5), cols: [0x92907c, 0x747668, 0x585c58, 0x40464c], foot: 0x7c7c78, seed: 67, grain: 12 });
      // the beach: black basalt shingle running down into the water
      const beach = k.layer(SHORE + 80, 130);
      const edge = (row) => SHORE + 40 - (270 - row) * 0.5 + Math.sin(row / 5) * 5 + Math.sin(row / 13) * 8;
      D.paintLand(beach, { top: 140, line: (x) => 152 + x * 0.05 + Math.sin(x / 23) * 2, seed: 71, cols: [0xc8b088, 0xa89070, 0x86745e, 0x645850, 0x484246], marks: [['stone', 20, [0x8a8078, 0x5a5452, 0x322e34]]], over: (x, row) => (x - 60 > edge(row) ? false : null) });
      const hull = k.layer(HALF * 2 + 4, 70);
      paintHull(hull, HALF + 2, 48);
      const clouds = k.layer(900, 70); D.paintClouds(clouds, 73, [0x4e5862, 0x38424c, 0x28303a, 0x1a2028]);
      return { far, near, beach, hull, clouds, stars: D.makeStars(260, 520, HORIZON), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = Number(s.cur.split(':')[1]);
      const stormy = n === 37 || n === 38 || (n === 39 && s.vt < CALM_AT);
      const light = stormy ? 'storm' : LIGHT[n];
      D.daylight(f, s, SKIES, light, HORIZON, 3.5);
      f.haze = 0.06; f.wash = 0.5;
      const cam = s.track('cam', CAM[n] ?? 510, 4);
      f.camera(cam);
      const rough = s.track('rough', stormy ? 1 : 0.05, stormy ? 3 : 3.5);
      const sea = s.track('sea', SEAS[light].flatMap((c) => D.rgb(c)), 3.5);
      const C = [0, 1, 2, 3].map((i) => sea.slice(i * 3, i * 3 + 3));

      // the sky: a low sun, a roof of cloud, then moon and stars
      const sun = s.track('sun', n === 35 ? 0 : n === 36 ? 20 : 60, 4);
      if (sun < 40) D.shine(f, 62, HORIZON - 12 + sun, { r: 9, veil: 0.2 }); else D.overcast(f);
      const clear = s.track('clear', stormy || n < 39 ? 0 : n === 41 ? 1 : 0.5, 4);
      if (clear > 0.01) { D.drawStars(f, t, A.stars, clear * 1.3); if (clear > 0.3) D.moon(f, 414, 104 - clear * 12, 0.75, 8); }
      const roof = s.track('roof', stormy ? 1 : 0, 3);
      if (roof > 0.01) { D.drift(f, t, A.clouds, 0.1, 16, { x: -40, y: -14, reveal: roof, seed: 3 }); D.drift(f, t, A.clouds, 0.15, 26, { x: -300, y: 22, reveal: roof, seed: 4 }); }

      // the far shore, sinking into the dark with the sky
      const tint = s.track('hills', stormy ? [0.4, 0.46, 0.5] : n >= 39 ? [0.42, 0.46, 0.62] : [1, 0.95, 0.95], 3.5);
      f.layer(A.far, 0.08, { x: -40, y: HORIZON - 58, tint });
      f.layer(A.near, 0.2, { x: -40, y: HORIZON - 30, tint });

      // the lake behind the boat
      const P = f.at(1), x0 = Math.floor(cam) - 2, x1 = x0 + 484;
      for (let i = 0; i < 4; i++) drawSwell(P, x0, HORIZON + 2 + i * 18, t, i, rough, C);
      const mirror = clamp(1.05 - rough * 2, 0, 1);
      for (let y = HORIZON + 3; y < WATER; y++) if (h2(y, 9) < mirror) f.water(x0, y, x1, y + 1, HORIZON + 2, 1);

      // the stars again, in the water
      const below = s.track('below', n === 41 ? 1 : 0, 3);
      const starsBelow = (from, to) => {
        if (below > 0.01) for (const st of A.stars) {
          const y = Math.round(HORIZON + 6 + (HORIZON - st.y) * 0.95), x = Math.round(cam + st.x + Math.sin(t * 1.3 + st.x) * 0.8), k = st.b * below;
          if (y >= from && y < to && k > 0.25 && (from < WATER || Math.abs(x - 750) > HALF)) P.glow(x, y, [0.8, 0.9, 1], 0.35 + k * 0.6);
        }
      };
      starsBelow(HORIZON, WATER);

      // the shore, with the crowd on it until they are sent away
      if (cam < SHORE + 40) {
        f.layer(A.beach, 1, { x: -60, y: 140 });
        const leave = s.track('leave', n >= 36 ? 1 : 0, 5);
        const looks = ['cainwife', 'jabal', 'joanna', 'terah', 'daughter', 'nahor', 'seth', 'leah', 'bethuel'];
        looks.forEach((who, i) => {
          const y = 176 + (i * 7) % 26, x = 78 + (i * 31) % 83 - leave * (30 + i * 4), walking = leave > 0.02 && leave < 0.98;
          D.person(f.at(1), Math.round(x), y, { who, figure: 'crowd', dir: n >= 36 ? -1 : 1, pose: walking ? 'walk' : 'stand', frame: t * 4 + i, blink: (t + i) % 4 < 0.12 });
        });
      }

      // the other little ships
      const others = s.track('others', n === 35 ? 0 : 1, 3);
      if (others > 0.01) for (const [i, dx, y] of [[0, 350, 166], [1, 436, 176], [2, 40, 170]]) {
        if (i === 2 && n === 36) continue;
        const S = f.at(1, { reveal: others }), x = Math.round(cam + dx), by = Math.round(y + Math.sin(t * 1.4 + i * 2) * (1 + rough * 6));
        for (let j = 0; j < 5; j++) S.rect(x - 17 + j * 2, by - 5 + j, 34 - j * 4, 1, j ? 0x5e4438 : 0x9a7858);
        S.line(x, by - 5, x, by - 30, 0x4e3c30);
        const up = 1 - s.track('sailsDown', n >= 37 ? 1 : 0, 2);
        if (up > 0.05) S.poly([[x - 9, by - 28], [x + 9, by - 28], [x + 12, by - 28 + 19 * up], [x - 8, by - 28 + 19 * up]], 0xb89870);
        else S.rect(x - 9, by - 29, 19, 2, 0xa88a68);
        for (const h of [-10, 7]) { S.rect(x + h, by - 11, 3, 6, i ? 0x7a6a80 : 0x8a5a4a); S.rect(x + h, by - 13, 3, 2, 0x9a6e54); }
      }

      // the boat: it heaves and pitches on the swell, and everything in it with it
      const bx = Math.round(s.track('boat', BOAT[n] ?? 750, 4));
      const heave = Math.sin(t * 1.25) * 7 * rough, pitch = Math.sin(t * 1.25 + 1.1) * 0.085 * rough;
      const rise = (dx) => Math.round(WATER + heave + dx * pitch);
      const put = (dx, y, c) => P.put(bx + dx, rise(dx) + Math.round(y), c);

      // the inside of the far rail, then the mast and sail
      for (let dx = -HALF + 6; dx <= HALF - 6; dx++) for (let y = rail(dx) - 5; y < rail(dx) + 8; y++) put(dx, y, y < rail(dx) - 3 ? 0xa88460 : 0x3a2a26);
      const sail = s.track('sail', n === 36 ? 1 : 0, 2.5), lean = pitch * 90;
      for (let y = 0; y < 128; y++) for (let w = 0; w < 4; w++) P.put(bx + 4 + w - Math.round((y / 128) * lean), rise(4) - 12 - y, w === 3 ? 0xb08a64 : w ? 0x86664a : 0x5a4436);
      const yard = rise(4) - 128, sx = bx + 6 - Math.round(lean * 0.9);
      const drop = 4 + 70 * sail;
      for (let y = 0; y < drop; y++) {
        const belly = Math.sin((y / drop) * Math.PI) * 9 * sail;
        for (let x = -46; x <= 46; x++) {
          const fold = Math.sin(x * 0.42 + y * 0.03 + Math.sin(t * 1.6) * 0.5 * sail);
          P.put(sx + x + Math.round(belly), yard + y + Math.round((x / 46) ** 2 * 3 * sail), y < 2 ? 0x5a4436 : fold > 0.55 ? 0xc8a478 : fold < -0.6 ? 0x927050 : 0xae8a62);
        }
      }

      // those in the boat, farther ones first; his pillow under him
      const cast = castFor(n, s.vt), people = {};
      for (const key of [...CREW.map(([c]) => c), 'jesus']) {
        const want = cast[key], step = D.walk(s, A.mem, key, want.dx, { min: 0.8 }), dx = Math.round(step.x);
        const x = bx + dx, y = rise(dx) + want.y;
        if (key === 'jesus') {
          const deck = s.track('pillow', n === 37 || n === 38 ? 1 : 0, 0.8);
          if (deck > 0.01) { const Q = f.at(1, { reveal: deck }); Q.ellipse(x - 21, y - 2, 11, 4, (px, py) => (py < y - 3 ? 0xf0dcb8 : 0xc4a47c)); }
        }
        const { person, dx: _, y: __, ...opts } = want;
        D.person(D.scaled(P, x, y, 2), x, y, { ...opts, who: person || key, figure: key === 'jesus' || key === 'peter' || key === 'disciple' ? key : 'crowd',
          pose: step.walking ? 'walk' : want.pose, frame: t * 4 + dx, blink: want.blink || (t + dx * 0.13) % 4.6 < 0.12, wind: rough * Math.sin(t * 5) });
        people[key] = [x, y];
      }

      // water in the bottom of the boat, over their shins
      const full = s.track('full', n === 37 || n === 38 || stormy ? 1 : 0, 3);
      if (full > 0.01) for (let dx = -58; dx < 112; dx++) for (let y = -26; y < -10; y++) if (y > -10 - 15 * full + Math.sin(dx / 9 + t * 3) * 1.5) put(dx, y, y < -9 - 15 * full + 2 ? C[0] : C[1]);
      // the near side of the hull, following the pitch
      for (let dx = -HALF; dx <= HALF; dx++) for (let j = 0; j < A.hull.h; j++) {
        const p = j * A.hull.w + dx + HALF + 2;
        if (A.hull.mask[p]) P.put(bx + dx, rise(dx) - 48 + j, [A.hull.alb[p * 3], A.hull.alb[p * 3 + 1], A.hull.alb[p * 3 + 2]]);
      }

      // the lake in front of the boat
      for (let i = 0; i < 3; i++) drawSwell(P, x0, WATER + 6 + i * 20, t, i + 4, rough * 0.72, C);
      for (let y = WATER + 7; y < 270; y++) if (h2(y, 9) < mirror) f.water(x0, y, x1, y + 1, WATER + 6, 1);

      starsBelow(WATER, 270);

      // what light there is falls on him
      const [jx, jy] = people.jesus;
      f.light(jx + 6, jy - 34, 74, s.track('him', n === 35 ? 0.1 : n === 36 ? 0.2 : n >= 39 ? 0.5 : 0.55, 2), 1);
      f.light(bx + 40, WATER - 60, 110, s.track('them', n >= 37 ? 0.3 : 0.08, 2), 1);
      A.rough = rough; A.stormy = stormy; A.bow = [f.sx(bx + 96, 1), WATER - 28 + heave];
    },

    post(f, s, A) {
      const t = s.now, k = clamp((A.rough - 0.15) / 0.85, 0, 1);
      if (k < 0.01) return;
      // rain and spindrift, driven nearly flat by the wind
      for (let i = 0; i < 260 * k; i++) {
        const x = (h2(i, 1) * 540 - t * (330 + h2(i, 4) * 90)) % 540, y = (h2(i, 2) * 300 + t * (120 + h2(i, 3) * 60)) % 300 - 15;
        for (let j = 0; j < 8; j++) f.blend(D.mod(x, 540) - 30 + j, y - j * 0.4, [0.74, 0.82, 0.88], (0.3 - j * 0.034) * k);
      }
      // seas breaking over the bow
      const [bx, by] = A.bow;
      D.particles(t, 0.02, 1.1, (i, age, a) => {
        const gust = Math.max(0, Math.sin((t - age) * 1.25 - 0.4)), x = bx + (h2(i, 5) - 0.3) * 50 - age * lerp(30, 110, h2(i, 6)), y = by - age * lerp(40, 92, h2(i, 7)) + age * age * 90;
        for (const [ox, oy] of [[0, 0], [1, 0], [0, 1]]) f.blend(x + ox, y + oy, PAL.blue[0], 0.75 * k * gust * (1 - a));
      });
    },
  });
})(globalThis.Diorama);
