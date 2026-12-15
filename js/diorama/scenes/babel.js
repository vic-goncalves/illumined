// Genesis 11:1-9. The plain of Shinar, seen with a low horizon so the tower has the sky to grow in.
// People come from the east all together, speaking with one voice: their speech is the same gold above
// every head. They burn brick, raise a city, and build the tower up toward the clouds; a light comes
// down to see it; then each group's speech turns its own colour, they cannot understand one another,
// and they go off in every direction, leaving the tower unfinished in an empty red evening.
// Its own: the flattest land in the book, all sky, so that one huge brick tower owns the frame: lit face,
// shaded face, stairs and scaffolds, with a canal of the river catching its reflection.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, smooth } = D;
  const WORLD_W = 720;
  const HORIZON = 212;
  const FEET = 246;
  const TOWER_X = 268; // left edge of the tower layer
  const TOWER = { w: 190, h: 178 };
  const KILNS = [190, 540];

  const SKIES = {
    dawn: { cols: [0x4a5a8c, 0x8a88aa, 0xd8a89a, 0xf6c890, 0xfff0c8], amb: [0.92, 0.84, 0.78] },
    morning: { cols: [0x6a90c4, 0xa0b8d4, 0xdcdcd0, 0xf4e4c4, 0xfcecd0], amb: [1.02, 0.98, 0.9] },
    noon: { cols: [0x8aa4c4, 0xc0c8cc, 0xece4cc, 0xfaf0d4, 0xfff8e4], amb: [1.12, 1.06, 0.92] },
    wind: { cols: [0x8a7a5e, 0xa89470, 0xc8ac80, 0xd8bc8c, 0xe0c494], amb: [0.94, 0.86, 0.72] },
    evening: { cols: [0x2a2040, 0x5a3050, 0xa04a4a, 0xd8704c, 0xf0a060], amb: [0.82, 0.6, 0.54] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n === 1 ? 'dawn' : n === 2 ? 'morning' : n <= 6 ? 'noon' : n <= 8 ? 'wind' : 'evening');
  const SUN = { dawn: [560, 196], morning: [460, 120], noon: [300, 24], wind: [260, 60], evening: [90, 204] };

  // the builders: anonymous, in many looks; group decides their tongue after 11:7
  const FOLK = [['son', 0], ['daughter', 0], ['lamech', 1], ['adah', 1], ['jubal', 2], ['zillah', 2], ['son2', 3], ['naamah', 3], ['tubalcain', 0], ['daughter2', 2]];
  const TONGUE = [[0.95, 0.35, 0.25], [0.35, 0.6, 0.95], [0.45, 0.85, 0.4], [0.8, 0.45, 0.9]];
  const START = {};
  FOLK.forEach((_, i) => { START[`b${i}`] = 560 + i * 12; });

  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    FOLK.forEach(([person, group], i) => {
      const k = `b${i}`, base = { person, dir: -1 };
      if (n === 1) at[k] = { ...base, x: 470 + i * 14 };
      else if (n === 2) at[k] = { ...base, x: i < 5 ? 200 + i * 18 : 440 + i * 14, dir: i % 2 ? 1 : -1, pose: i % 3 === 0 ? 'sit' : null };
      else if (n === 3) at[k] = { ...base, x: (i < 5 ? KILNS[0] - 30 : KILNS[1] - 40) + (i % 5) * 16, dir: i % 2 ? 1 : -1, pose: i % 2 ? 'work' : null, hold: i % 2 ? null : 'sack', hand: [4, -13] };
      else if (n <= 6) {
        // carrying brick to the tower and back, or laying it at the walls
        const leg = Math.floor((v + i * 0.7) / 3) % 2;
        at[k] = i % 3 === 0 ? { ...base, x: i < 5 ? 250 : 470, pose: 'work', dir: i < 5 ? 1 : -1 }
          : { ...base, x: leg ? (i < 5 ? 210 : 500) : (i < 5 ? 296 : 432), dir: leg ? (i < 5 ? -1 : 1) : (i < 5 ? 1 : -1), hold: leg ? null : 'sack', hand: [4, -13] };
      } else if (n === 7) {
        // they turn to each other and do not understand: hands up, heads shaking
        const gx = [200, 290, 440, 540][group];
        at[k] = { ...base, x: gx + (i % 3) * 14, dir: i % 2 ? 1 : -1, pose: i % 4 === 0 ? 'raise' : null, hand: i % 4 === 1 ? [7, -18] : null, look: i % 3 ? 'ahead' : 'up' };
      } else if (n === 8) {
        const away = [-40, 120, 620, 780][group];
        at[k] = { ...base, x: away + (i % 3) * 12, dir: away < 360 ? -1 : 1 };
      }
    });
    return at;
  }

  // stepped storeys of brick, each drawn in from the one below, seen at a corner: lit front, shaded side,
  // buttresses, a great stair up the middle, the top storey raw and wrapped in poles
  function paintTower(L) {
    const B = [0xf0c898, 0xd8a474, 0xba8058, 0x94603f], S = [0x8c5a48, 0x744a40, 0x5c3a38], tiers = [44, 36, 30, 26, 22];
    let y1 = L.h, x0 = 0, w = L.w;
    tiers.forEach((h, tier) => {
      const y0 = y1 - h, side = Math.round(w * 0.2), front = w - side, raw = tier === tiers.length - 1;
      for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) {
        const d = y - y0, inset = Math.round((1 - d / h) * 3), bx = x + (Math.floor(d / 3) % 2) * 3;
        if (x < inset || x > w - inset - 1) continue;
        if (raw && d < 10 * vnoise(x / 8, 2, 4) + 2) continue; // the unfinished edge
        const n = vnoise((x0 + x) / 7, y / 3, tier), shadow = d < 5 && !raw ? 0.5 : 0;
        if (x < front) {
          const butt = x % 16; let tone = 0.35 + n * 1.2 + (butt > 11 ? 1 : butt === 0 ? -0.6 : 0) + d / h * 0.5 + shadow;
          if (d % 3 === 2 || bx % 6 === 5) tone += 0.6;
          L.put(x0 + x, y, d === 0 ? 0xfce4bc : B[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, 3)]);
        } else L.put(x0 + x, y, d === 0 ? B[2] : S[clamp(Math.floor(0.2 + n * 1.4 + (d % 3 === 2 ? 0.7 : 0) + bayer(x, y) * 0.8), 0, 2)]);
      }
      for (let x = 10; x < front - 8; x += 16) if (h > 24) for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) L.put(x0 + x + i - 1, y0 + 9 + j, j === 0 ? B[0] : 0x2a1a1c);
      x0 += Math.round(w * 0.085); w = Math.round(w * 0.8); y1 = y0;
    });
    // the stair, straight up the lit front
    const cx = 77;
    for (let y = L.h - 1; y > 46; y--) { const half = 4 + (y - 46) * 0.07; for (let d = -half - 2; d <= half + 2; d++) L.put(cx + d, y, Math.abs(d) > half ? 0xfce0b4 : y % 3 === 0 ? B[3] : y % 3 === 1 ? B[0] : B[1]); }
    for (let x = 56; x < 128; x += 13) for (let y = 4; y < 46; y++) L.put(x, y, y % 9 ? PAL.wood[3] : PAL.wood[1]);
    for (const y of [12, 24, 36]) for (let x = 52; x < 130; x++) { L.put(x, y, PAL.wood[1]); L.put(x, y + 1, PAL.wood[3]); }
    L.line(100, 14, 124, 2, PAL.wood[2], 2); L.line(124, 2, 124, 18, PAL.sand[1], 1); L.rect(121, 18, 7, 5, PAL.terra[1]); // a crane, a basket of brick
  }
  function paintKiln(L) {
    const cx = L.w / 2;
    for (let y = 0; y < L.h; y++) { const half = 6 + Math.sqrt(y / L.h) * (cx - 7); for (let d = -half; d <= half; d++) { const tone = 1.3 + d / half * 1.3 + (y % 4 === 3 ? 0.7 : 0) + vnoise(d / 4, y / 3, 5) - 0.5; L.put(cx + d, y, [0xd89468, 0xb06e4c, 0x8a523c, 0x643a30][clamp(Math.floor(tone + bayer(cx + d, y) * 0.8), 0, 3)]); } }
    L.ellipse(cx, 1, 5, 1.4, 0x2a1a1a); L.ellipse(cx, L.h - 2, 6, 8, 0x1a0e0e);
  }
  D.scene({
    id: 'babel',
    textArea: 'top',
    verses: {
      '11:1': 'Dawn. A long company of people comes over the plain from the east together, all speaking alike.',
      '11:2': 'They stop on a wide plain in Shinar and pitch their tents.',
      '11:3': 'Hot noon: they mould bricks and burn them in kilns, smoke rising; rows of bricks dry in the sun.',
      '11:4': 'City walls rise, and in their midst a tower, tier on tier, as they carry brick up to it.',
      '11:5': 'A light comes down from high above to the top of the tower.',
      '11:6': 'The tower stands high toward the clouds, and the builders swarm about its foot.',
      '11:7': 'A hot wind. They turn to each other and cannot understand: each group’s speech is its own colour now.',
      '11:8': 'They go off in every direction, group by group, and leave the city half built.',
      '11:9': 'Red evening over the empty plain: the unfinished tower of Babel stands alone in the dust.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 70);
      D.paintLand(ground, {
        top: 200, line: HORIZON - 4, seed: 61, cols: [0xf0dcb4, 0xe0c090, 0xd0a874, 0xbc9060, 0xa47a50],
        marks: [['crack', 1.6, [0, 0, 0x946c48]], ['grass', 2, [0xc8b468, 0x98904c, 0x6c683c]], ['clod', 4, [0xf0d8ac, 0, 0x946c48]]],
        // the canal, cut dead straight across the plain, green along its banks
        over: (x, y) => (y > 213 && y < 221 ? (y > 219 || y < 215 ? ((x * 7 + y) % 5 < 3 ? 0x94a05c : 0x707e48) : (x + y * 9) % 23 < 5 ? 0xe4eee4 : 0x8ab0b8) : null),
      });
      const far = k.layer(760, 24);
      for (let x = 0; x < far.w; x++) { const palms = vnoise(x / 18, 1, 9) > 0.5 ? h2(x >> 1, 3) * 7 + 3 : 1; for (let y = Math.round(18 - palms); y < 24; y++) far.put(x, y, y < 16 ? 0x8a9878 : 0xa8a888); }
      const tower = k.layer(TOWER.w, TOWER.h); paintTower(tower);
      const brick = [0xf0c898, 0xd8a474, 0xb47c56, 0x7c5040];
      const walls = [150, 160].map((w, i) => { const L = k.layer(w, 52); D.paintTown(L, { rise: () => 12, rows: 2, seed: 70 + i, cols: brick, haze: 0.2 }); return L; });
      const kiln = k.layer(34, 28); paintKiln(kiln);
      const date = [0, 1, 2].map((i) => D.paintPlant(k, 'date', 30 + i, 0.6 + i * 0.2));
      const tents = [0, 1, 2, 3].map((i) => D.paintTent(k, { w: 38 + (i % 3) * 6, h: 22, poles: 2, cols: [[0xc8a888, 0x9c7c64, 0x685044], [0xb48068, 0x84584a, 0x583a34]][i % 2] }));
      const clouds = k.layer(700, 70); D.paintCloud(clouds, 'cumulus', 143, [0xfffaec, 0xf4e8d0, 0xd8cab4, 0xb8a898], 0.8);
      const bars = k.layer(700, 60); D.paintCloud(bars, 'bars', 144, [0xf8b070, 0xc86a58, 0x7a4058], 0.6);
      return { ground, far, tower, walls, kiln, date, tents, clouds, bars, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      D.daylight(f, s, SKIES, sky, HORIZON, 2.6);
      f.camera(s.track('cam', n === 1 ? 200 : 120, 4));
      f.haze = 0.12;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      f.wash = 0.6;
      D.shine(f, sx, sy, { veil: s.track('veil', n === 7 || n === 8 ? 0.8 : 0, 2), r: n === 9 ? 13 : 8 });
      const bars = s.track('bars', n === 9 || n === 1 ? 1 : 0, 3);
      if (bars > 0.01) D.drift(f, t, A.bars, 0.1, 1, { x: -60, y: 120, reveal: bars });
      // clouds the tower reaches toward (11:6)
      const cl = s.track('clouds', n >= 5 && n <= 7 ? 1 : 0, 3);
      if (cl > 0.01) D.drift(f, t, A.clouds, 0.15, 2, { x: -80, y: 26, reveal: cl, seed: 2 });

      f.layer(A.far, 0.3, { y: HORIZON - 24 });
      f.layer(A.ground, 1, { y: 200 });
      const P = f.at(1);

      // tents (11:2-3), struck when they start to build
      const tents = s.track('tents', n === 2 || n === 3 ? 1 : 0, 2);
      if (tents > 0.01) [150, 240, 460, 560].forEach((x, i) => D.place(f, A.tents[i], x + 11, 232 + (i % 2) * 5, { reveal: tents, seed: 3 + i }));
      [[132, 225], [520, 222], [628, 230]].forEach(([x, y], i) => D.place(f, A.date[i], x, y));
      // kilns and drying brick (11:3 on)
      const kilns = s.p('11:3', 2);
      if (kilns > 0) {
        KILNS.forEach((x) => {
          D.place(f, A.kiln, x, FEET - 4, { reveal: kilns, seed: 4 });
          const fire = n <= 6 ? kilns : 0.2;
          D.fire(P, t + x, x, FEET - 4, 4, 8, fire);
          f.light(x, FEET - 6, 44, 0.6 * fire, 1);
        });
        for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) { const bx = KILNS[0] + 14 + i * 7 - r * 4, by = FEET + 6 + r * 5; P.rect(bx, by, 5, 2, PAL.terra[0]); P.rect(bx, by + 2, 5, 1, PAL.terra[3]); }
      }
      // the city walls and the tower, built through 11:4-6
      const walls = s.p('11:4', 4);
      if (walls > 0) { f.layer(A.walls[0], 1, { x: 130, y: 178, grow: walls }); f.layer(A.walls[1], 1, { x: 450, y: 178, grow: walls }); }
      const built = s.track('built', n < 4 ? 0 : n === 4 ? 0.55 : n === 5 ? 0.8 : 1, n === 4 ? 6 : 4);
      if (built > 0.01) { P.shadow(TOWER_X + TOWER.w / 2, FEET - 12, TOWER.w * 0.46, 120); f.layer(A.tower, 1, { x: TOWER_X, y: FEET - 11 - TOWER.h, grow: built }); }

      // the people, and their speech
      const at = D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET + 2, spread: 20, walk: () => (n === 1 ? { pace: 20, max: 6 } : n === 8 ? { pace: 40, max: 7 } : { pace: 40, max: 2.5 }) });
      A.speech = [];
      FOLK.forEach(([, group], i) => {
        const p = at[`b${i}`];
        if (!p || n >= 8) return;
        const talking = Math.sin(t * 3 + i * 1.7) > (n === 7 ? -0.3 : 0.2);
        if (talking) A.speech.push([p.x, p.y - 31, n >= 7 ? TONGUE[group] : [1, 0.85, 0.4], i]);
      });

      // the LORD comes down to see (11:5-6), and goes down to confound them (11:7): as light
      const down = n === 5 ? clamp(s.vt / 4, 0, 1) : n === 6 ? 1 : 0;
      const voice = s.track('voice', n === 5 || n === 6 ? 1 : n === 7 ? 0.6 : 0, 2);
      A.voiceY = lerp(-20, FEET - TOWER.h - 6, smooth(down));
      if (voice > 0.01) f.light(TOWER_X + 92, A.voiceY + 10, 90, voice * 0.7, 1);
      A.voice = voice;
    },

    post(f, s, A) {
      const t = s.now, n = n_(s.cur);
      // speech: small strokes above the heads, gold for all until 11:7, then each group's own colour
      for (const [x, y, c, i] of A.speech) {
        const sx = f.sx(x, 1);
        for (let j = 0; j < 3; j++) if (Math.sin(t * 6 + i + j) > -0.2) f.add(sx - 2 + j * 2, y - (j % 2), c[0] * 0.7, c[1] * 0.7, c[2] * 0.7);
      }
      // the light coming down the sky to the tower (11:5)
      D.shaft(f, t, f.sx(TOWER_X + 92, 1), A.voiceY + 22, A.voice, { spread: 26 });
      // kiln smoke (11:3-6)
      if (n >= 3 && n <= 6) D.particles(t, 0.15, 5, (i, age, k) => f.puff(f.sx(KILNS[D.mod(i, 2)], 1) + age * 3, FEET - 34 - age * 11, 2 + k * 7, 0.3 * (1 - k), 0x5a5050));
      // the hot wind of 11:7-8, and dust over the empty plain at evening (11:9)
      const dust = s.track('dust', n === 7 || n === 8 ? 1 : n === 9 ? 0.5 : 0, 2);
      D.haze(f, t, 170, 262, 0xd8b484, dust * 0.9, 0.5);
      for (let i = 0; i < 50 && dust > 0.01; i++) {
        const x = ((h2(i, 1) * 560 + t * (50 + h2(i, 2) * 40)) % 560) - 40, y = 150 + h2(i, 3) * 120 + Math.sin(t * 2 + i) * 6;
        f.blend(x, y, PAL.sand[1], 0.5 * dust);
      }
    },
  });
})(globalThis.Diorama);
