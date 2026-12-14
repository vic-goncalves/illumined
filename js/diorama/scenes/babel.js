// Genesis 11:1-9. The plain of Shinar, seen with a low horizon so the tower has the sky to grow in.
// People come from the east all together, speaking with one voice: their speech is the same gold above
// every head. They burn brick, raise a city, and build the tower up toward the clouds; a light comes
// down to see it; then each group's speech turns its own colour, they cannot understand one another,
// and they go off in every direction, leaving the tower unfinished in an empty red evening.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, smooth } = D;
  const WORLD_W = 720;
  const HORIZON = 212;
  const FEET = 248;
  const TOWER_X = 300; // left edge of the tower layer
  const TOWER = { w: 128, h: 160 };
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

  function paintTower(L) {
    const tiers = 7, T = PAL.terra, S = PAL.sand;
    for (let tier = 0; tier < tiers; tier++) {
      const w = Math.round(L.w * (1 - tier * 0.12)), x0 = Math.round((L.w - w) / 2), y1 = L.h - tier * 22, y0 = y1 - 22;
      for (let y = y0; y < y1; y++)
        for (let x = x0; x < x0 + w; x++) {
          const course = (y - y0) % 4 === 3, joint = (x + Math.floor((y - y0) / 4) * 3) % 7 === 0;
          const n = vnoise(x * 0.3, y * 0.3, tier);
          let c = x === x0 + w - 1 || x === x0 + w - 2 ? T[3] : course || joint ? T[2] : n > 0.62 ? S[1] : T[1];
          if (y === y0) c = S[0];
          // the ramp winding up across each tier's face
          const ramp = ((x - x0) - (y1 - y) * (tier % 2 ? -3 : 3) + w * 4) % w;
          if (ramp < 5 && y > y0 + 2) c = ramp < 2 ? S[2] : S[0];
          if ((x - x0) % 14 === 6 && (y - y0) > 8 && (y - y0) < 14) c = PAL.ink;
          L.put(x, y, c);
        }
    }
    // scaffold on the unfinished top
    for (let x = Math.round(L.w * 0.32); x < L.w * 0.68; x += 7) for (let y = 0; y < 18; y++) L.put(x, y, PAL.wood[3]);
    for (let x = Math.round(L.w * 0.32); x < L.w * 0.68; x++) { L.put(x, 4, PAL.wood[2]); L.put(x, 11, PAL.wood[2]); }
  }
  function paintWall(L, seed) {
    for (let x = 0; x < L.w; x++) for (let y = 0; y < L.h; y++) {
      const merlon = y < 3 && x % 6 > 2;
      if (y < 3 && !merlon) continue;
      L.put(x, y, x === L.w - 1 ? PAL.terra[3] : y % 4 === 3 ? PAL.terra[2] : vnoise(x * 0.3, y * 0.3, seed) > 0.6 ? PAL.sand[1] : PAL.terra[1]);
    }
  }
  function paintKiln(L) {
    L.ellipse(L.w / 2, L.h - 6, L.w / 2 - 1, 8, (x, y) => (vnoise(x * 0.4, y * 0.4, 3) > 0.55 ? PAL.terra[2] : PAL.terra[3]));
    for (let y = L.h - 5; y < L.h; y++) for (let x = L.w / 2 - 2; x <= L.w / 2 + 2; x++) L.put(x, y, PAL.ink);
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
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'dry', HORIZON - 4, HORIZON, { seed: 61, color: (x, wy, d, n) => (n > 0.6 ? PAL.sand[0] : n > 0.38 ? PAL.sand[1] : PAL.sand[2]) });
      const far = k.layer(760, 30); D.paintHills(far, true, { phase: 0.9, ripple: 0.02 });
      const tower = k.layer(TOWER.w, TOWER.h); paintTower(tower);
      const walls = [k.layer(110, 22), k.layer(110, 22)]; paintWall(walls[0], 1); paintWall(walls[1], 2);
      const kiln = k.layer(26, 16); paintKiln(kiln);
      const tents = [0, 1, 2, 3].map(() => {
        const L = k.layer(22, 14);
        for (let y = 0; y < 14; y++) { const half = 2 + (y / 14) * 9; for (let x = Math.round(11 - half); x <= 11 + half; x++) L.put(x, y, Math.floor(x / 3) % 2 ? PAL.wood[3] : PAL.wood[4]); }
        return L;
      });
      const clouds = k.layer(900, 60); D.paintClouds(clouds, 141, [0xfaf4e4, 0xe8e0cc, 0xcfc6b2, 0xb4aa98]);
      return { ground, far, tower, walls, kiln, tents, clouds, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      D.daylight(f, s, SKIES, sky, HORIZON, 2.6);
      f.camera(s.track('cam', n === 1 ? 200 : 120, 4));
      f.haze = 0.12;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      D.drawSun(f, sx, sy);
      // clouds the tower reaches toward (11:6)
      const cl = s.track('clouds', n >= 5 && n <= 7 ? 1 : 0, 3);
      if (cl > 0.01) f.layer(A.clouds, 0.15, { x: -80 + t * 2, y: 70, reveal: cl, seed: 2 });

      f.layer(A.far, 0.3, { y: HORIZON - 26 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });
      const P = f.at(1);

      // tents (11:2-3), struck when they start to build
      const tents = s.track('tents', n === 2 || n === 3 ? 1 : n >= 8 ? 0 : 0.6, 2);
      if (tents > 0.01) [150, 240, 460, 560].forEach((x, i) => f.layer(A.tents[i], 1, { x, y: FEET - 13, reveal: tents, seed: 3 + i }));
      // kilns and drying brick (11:3 on)
      const kilns = s.p('11:3', 2);
      if (kilns > 0) {
        KILNS.forEach((x) => {
          f.layer(A.kiln, 1, { x: x - 13, y: FEET - 15, reveal: kilns, seed: 4 });
          const fire = n <= 6 ? kilns : 0.2;
          for (let i = 0; i < 4; i++) P.glow(x + Math.sin(i * 2 + t * 8) * 1.5, FEET - 3 - h2(i, Math.floor(t * 10)) * 3, [1, 0.6, 0.2], fire);
          f.light(x, FEET - 4, 24, 0.5 * fire, 1);
        });
        for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) P.rect(KILNS[0] + 22 + i * 5, FEET + 4 + r * 4, 3, 2, r % 2 ? PAL.terra[1] : PAL.terra[2]);
      }
      // the city walls and the tower, built through 11:4-6
      const walls = s.p('11:4', 4);
      if (walls > 0) { f.layer(A.walls[0], 1, { x: 170, y: FEET - 21, grow: walls }); f.layer(A.walls[1], 1, { x: 440, y: FEET - 21, grow: walls }); }
      const built = s.track('built', n < 4 ? 0 : n === 4 ? 0.55 : n === 5 ? 0.8 : 1, n === 4 ? 6 : 4);
      if (built > 0.01) f.layer(A.tower, 1, { x: TOWER_X, y: FEET - TOWER.h + 1, grow: built });

      // the people, and their speech
      const at = D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET, walk: () => (n === 1 ? { pace: 20, max: 6 } : n === 8 ? { pace: 40, max: 7 } : { pace: 40, max: 2.5 }) });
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
      A.voiceY = lerp(-20, FEET - TOWER.h - 10, smooth(down));
      if (voice > 0.01) f.light(TOWER_X + TOWER.w / 2, A.voiceY + 10, 90, voice * 0.7, 1);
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
      if (A.voice > 0.01) {
        const vx = f.sx(TOWER_X + TOWER.w / 2, 1);
        for (let y = 0; y < A.voiceY + 16; y++) {
          const half = 8 + y * 0.03;
          for (let x = Math.round(vx - half); x <= vx + half; x++) if ((1 - Math.abs(x - vx) / half) * A.voice * 0.7 > bayer(x, y)) f.blend(x, y, PAL.honey[0], 0.22);
        }
      }
      // kiln smoke (11:3-6)
      if (n >= 3 && n <= 6) D.particles(t, 0.15, 5, (i, age, k) => f.puff(f.sx(KILNS[D.mod(i, 2)], 1) + age * 3, FEET - 14 - age * 9, 1.5 + k * 4, 0.3 * (1 - k), 0x5a5050));
      // the hot wind of 11:7-8, and dust over the empty plain at evening (11:9)
      const dust = s.track('dust', n === 7 || n === 8 ? 1 : n === 9 ? 0.5 : 0, 2);
      for (let i = 0; i < 50 && dust > 0.01; i++) {
        const x = ((h2(i, 1) * 560 + t * (50 + h2(i, 2) * 40)) % 560) - 40, y = 150 + h2(i, 3) * 120 + Math.sin(t * 2 + i) * 6;
        f.blend(x, y, PAL.sand[1], 0.5 * dust);
      }
    },
  });
})(globalThis.Diorama);
