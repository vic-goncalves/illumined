// Genesis 2:4-25. Dry ground, then mist; the man formed from the dust; a garden planted around him,
// a river parting four ways; the animals brought to be named; the woman; the two of them together.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, smooth, rgb, TAU } = D;
  const WORLD_W = 640;
  const GROUND = 196;
  const PATH_Y = 240;

  const SKIES = {
    dry: { cols: [0xa8b4c8, 0xd0c8b0, 0xe8d0a0, 0xf0d8a8, 0xf4e0b0], amb: [1, 0.92, 0.82] },
    heat: { cols: [0xc8c4bc, 0xe8dcc0, 0xf8e4b8, 0xfff0cc, 0xfff6dc], amb: [1.08, 0.96, 0.8] },
    mist: { cols: [0x9aaccc, 0xc4cad2, 0xdcdace, 0xe8e2d0, 0xf0e6d0], amb: [0.9, 0.9, 0.9] },
    morning: { cols: [0x7a9cc8, 0xa8c0dc, 0xe8dcc0, 0xf8dca0, 0xfff0c8], amb: [1, 0.95, 0.86] },
    day: { cols: [0x6a8cc4, 0x8eaad6, 0xb8cce0, 0xe8e2d0, 0xf8dca0], amb: [1, 0.97, 0.92] },
    warning: { cols: [0x6a84b4, 0x8aa0c4, 0xb0bccc, 0xd8d4c8, 0xe8d8b8], amb: [0.86, 0.87, 0.92] },
    evening: { cols: [0x4a5288, 0x8a7a9a, 0xd89a78, 0xf0b878, 0xf8d898], amb: [0.9, 0.74, 0.64] },
    night: { cols: [0x070a1a, 0x0e1430, 0x18224a, 0x24305a, 0x323e68], amb: [0.3, 0.34, 0.52] },
    dawn: { cols: [0x4a5a8c, 0x8a88aa, 0xd8a89a, 0xf6c890, 0xfff0c8], amb: [0.86, 0.76, 0.72] },
    golden: { cols: [0x6a8ac0, 0xb8b0b8, 0xf0c08a, 0xf8d498, 0xfff0c8], amb: [1, 0.88, 0.72] },
  };
  function skyName(s) {
    const c = s.cur;
    if (c === '2:5') return 'heat';
    if (!s.reached('2:6')) return 'dry';
    if (c === '2:6') return 'mist';
    if (!s.reached('2:11')) return 'morning';
    if (c === '2:17') return 'warning';
    if (!s.reached('2:18')) return 'day';
    if (!s.reached('2:21')) return 'evening';
    if (c === '2:21') return s.since('2:21') < 2.5 ? 'evening' : 'night';
    if (c === '2:22') return 'dawn';
    return 'golden';
  }
  const SUN = { heat: [400, 34], dry: [400, 60], mist: [400, 70], morning: [430, 110], day: [300, 46], warning: [300, 46], evening: [80, 150], night: [80, 240], dawn: [440, 176], golden: [420, 120] };

  // The river: one spring in the garden, parting into four heads. [name, points]
  const RIVERS = [
    ['Pison', [[160, 214], [80, 226], [6, 250]]],
    ['Gihon', [[160, 214], [124, 240], [92, 272]]],
    ['Hiddekel', [[160, 214], [204, 242], [236, 272]]],
    ['Euphrates', [[160, 214], [246, 226], [330, 246], [394, 272]]],
  ];
  const SPRING = [[150, 200], [160, 214]];

  const TREES = [
    { kind: 'olive', x: 520, base: 200, size: 0.55, seed: 14, at: 0.45 },
    { kind: 'olive', x: 392, base: 203, size: 0.65, seed: 17, at: 0.5 },
    { kind: 'olive', x: 36, base: 207, size: 0.85, seed: 11, at: 0.1 },
    { kind: 'palm', x: 214, base: 210, size: 1.05, seed: 13, at: 0.2 },
    { kind: 'fig', x: 108, base: 213, size: 1.05, seed: 12, at: 0.3 },
    { kind: 'palm', x: 630, base: 209, size: 0.95, seed: 16, at: 0.55 },
    { kind: 'fig', x: 580, base: 218, size: 1.25, seed: 15, at: 0.35 },
  ];
  const LIFE = { kind: 'fig', x: 290, base: 224, size: 1.55, seed: 21, at: 0.6, leaf: D.SACRED_LEAVES.life };
  const KNOW = { kind: 'fig', x: 482, base: 222, size: 1.4, seed: 22, at: 0.7, leaf: D.SACRED_LEAVES.knowledge };

  const PROCESSION = [
    { kind: 'ox', from: -40, to: 270, y: 246, delay: 0 }, { kind: 'sheep', from: -30, to: 296, y: 250, delay: 0.6 },
    { kind: 'sheep', from: -60, to: 308, y: 254, delay: 1.1 }, { kind: 'deer', from: 680, to: 412, y: 246, delay: 0.3 },
    { kind: 'deer', from: 700, to: 426, y: 252, delay: 0.9 }, { kind: 'lion', from: 690, to: 448, y: 258, delay: 1.6, rest: true },
    { kind: 'rabbit', from: -20, to: 354, y: 258, delay: 2 }, { kind: 'rabbit', from: -50, to: 364, y: 260, delay: 2.4 },
  ];

  function cameraFor(c, s) {
    if (!s.reached('2:7')) return 80;
    if (c === '2:7') return 160;
    if (c === '2:8') return 120;
    if (c === '2:9') return 140;
    if (c === '2:10') return 40;
    if (c === '2:11' || c === '2:12') return 0;
    if (c === '2:13') return 20;
    if (c === '2:14') return 110;
    if (!s.reached('2:18')) return 150;
    return 110;
  }

  // Where the man is, and how he holds himself, at each verse.
  function adamFor(c, s) {
    const since = s.vt;
    switch (c) {
      case '2:7': return { x: 420, pose: since < 8 ? 'lie' : since < 10 ? 'sit' : 'stand', look: since > 10 ? 'up' : 'ahead', dir: -1 };
      case '2:8': return { x: 420, dir: Math.floor(since / 2.5) % 2 ? 1 : -1 };
      case '2:9': return { x: 360, dir: -1, look: 'up' };
      case '2:10': case '2:11': case '2:12': case '2:13': case '2:14': return { x: 360, dir: -1 };
      case '2:15': return { x: 400, pose: 'work', dir: 1 };
      case '2:16': return { x: 400, look: 'up', dir: -1 };
      case '2:17': return { x: 410, dir: 1 };
      case '2:18': return { x: 346, pose: 'sit', dir: -1, look: 'down' };
      case '2:19': return { x: 346, dir: since % 5 < 2.5 ? -1 : 1 };
      case '2:20': return { x: 346, pose: since % 3 < 1.4 ? 'raise' : 'stand', dir: Math.floor(since / 3) % 2 ? 1 : -1 };
      case '2:21': return { x: 330, pose: since < 2.5 ? 'stand' : 'lie', dir: -1 };
      case '2:22': return { x: 330, pose: 'lie', dir: -1 };
      case '2:23': return { x: 330, pose: since < 1.5 ? 'sit' : 'stand', dir: -1, smile: since > 2 };
      case '2:24': return { x: 330 + Math.min(18, since * 2), pose: since > 1.5 && since < 9 ? 'walk' : 'stand', dir: 1, smile: true };
      case '2:25': return { x: 348, dir: -1, smile: true };
      default: return { x: 420, dir: -1 };
    }
  }

  // River pixels with their distance from the spring (for the flow) and which head they belong to.
  function buildRiver() {
    const px = new Map();
    const plot = (x, y, d, b, w) => {
      for (let dy = -Math.ceil(w / 2); dy <= Math.ceil(w / 2); dy++)
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          const e = (dx * dx) / (w * w) + (dy * dy * 4) / (w * w);
          if (e > 1) continue;
          const k = `${Math.round(x + dx)},${Math.round(y + dy)}`, cur = px.get(k);
          if (!cur || cur.d > d) px.set(k, { x: Math.round(x + dx), y: Math.round(y + dy), d, b, edge: e > 0.82 });
        }
    };
    const walk = (pts, b, d0) => {
      let d = d0;
      for (let i = 0; i + 1 < pts.length; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], len = Math.hypot(x1 - x0, y1 - y0);
        for (let s = 0; s <= len; s += 0.5) {
          const x = lerp(x0, x1, s / len), y = lerp(y0, y1, s / len);
          plot(x, y, d + s, b, 1.5 + ((y - 200) / 72) * 7);
        }
        d += len;
      }
      return d;
    };
    const d0 = walk(SPRING, -1, 0);
    RIVERS.forEach(([, pts], b) => walk(pts, b, d0));
    return [...px.values()].sort((a, b) => a.y - b.y);
  }

  D.scene({
    id: 'garden',
    textArea: 'top',
    verses: {
      '2:4': 'The new earth again, seen closer: a wide plain beneath low hills.',
      '2:5': 'Nothing grows yet. The ground is dry and cracked; dust drifts in the hot light.',
      '2:6': 'A mist rises out of the earth and drifts across it, darkening the dry ground.',
      '2:7': 'Dust gathers into the shape of a man lying on the ground. Breath of light enters him; he sits up, then stands.',
      '2:8': 'Trees spring up all around him and the ground turns green. He looks about at the garden.',
      '2:9': 'Two trees stand apart in the middle: one glowing with golden fruit, one heavy with red.',
      '2:10': 'A spring wells up and a river runs out through the garden, parting into four streams.',
      '2:11': 'The first stream, Pison, glints with gold along its bed.',
      '2:12': 'Pale bdellium and dark onyx stones gleam beside the water.',
      '2:13': 'The second stream, Gihon, shimmers as the light passes over it.',
      '2:14': 'The third and fourth, Hiddekel and Euphrates, catch the sun as the view moves east.',
      '2:15': 'The man kneels and works the soil, tending a young plant.',
      '2:16': 'He looks up toward a voice; warm light falls on him.',
      '2:17': 'He turns toward the tree of knowledge. The light cools and the garden goes quiet.',
      '2:18': 'Evening. The man sits alone by the river.',
      '2:19': 'Animals come to him from both sides, and birds settle in the branches.',
      '2:20': 'He names them one by one, raising his hand to each. They stand in pairs; he stands alone.',
      '2:21': 'Night falls. He lies down beneath the tree of life and sleeps deeply under a soft light.',
      '2:22': 'At dawn, the light gathers beside him and the woman is there.',
      '2:23': 'He wakes, rises, and turns to her with joy. Birds lift into the air.',
      '2:24': 'They take each other by the hand and walk together.',
      '2:25': 'They stand together in the golden light by the river, unashamed.',
    },

    setup(k) {
      const dry = k.layer(WORLD_W, 78), damp = k.layer(WORLD_W, 78), grass = k.layer(WORLD_W, 78);
      for (const [L, kind] of [[dry, 'dry'], [damp, 'damp'], [grass, 'grass']]) D.paintTerrain(L, kind, GROUND - 4, GROUND);
      const farHills = k.layer(560, 44), hillsDry = k.layer(620, 40), hillsGreen = k.layer(620, 40);
      D.paintHills(farHills, true, { phase: 1 });
      D.paintHills(hillsDry, false, { phase: 2, color: (x, y) => (vnoise(x * 0.08, y * 0.2, 5) > 0.55 ? PAL.terra[1] : PAL.terra[2]) });
      D.paintHills(hillsGreen, false, { phase: 2 });
      const trees = TREES.map((t) => Object.assign({ L: D.paintTree(k, t.kind, t.seed, t.size) }, t));
      const life = Object.assign({ L: D.paintTree(k, LIFE.kind, LIFE.seed, LIFE.size, LIFE.leaf) }, LIFE);
      const know = Object.assign({ L: D.paintTree(k, KNOW.kind, KNOW.seed, KNOW.size, KNOW.leaf) }, KNOW);
      // flowers and pomegranate shrubs scattered through the garden
      const flowers = k.layer(WORLD_W, 78);
      const fcols = [PAL.honey[1], PAL.terra[0], PAL.cream, 0xc8a0d8, 0xe88a8a];
      for (let i = 0; i < 320; i++) {
        const x = Math.floor(h2(i, 9) * WORLD_W), y = 4 + Math.floor(Math.pow(h2(i, 10), 0.9) * 72);
        flowers.put(x, y, fcols[i % fcols.length]);
        if (i % 3 === 0) flowers.put(x, y + 1, PAL.green[4]);
      }
      for (const [x, y] of [[70, 22], [250, 14], [540, 20], [600, 40], [20, 50]]) {
        flowers.ellipse(x, y, 7, 5, (px, py) => (py < y - 1 && bayer(px, py) < 0.5 ? PAL.green[2] : PAL.green[4]));
        for (let j = 0; j < 4; j++) flowers.put(x + (h2(x, j) - 0.5) * 10, y + (h2(j, x) - 0.5) * 6, PAL.terra[1]);
      }
      // a near band of tall grass and bushes, for depth
      const fg = k.layer(720, 40);
      for (let i = 0; i < 140; i++) {
        const x = Math.floor(h2(i, 61) * 720), h = 5 + Math.floor(Math.pow(h2(i, 62), 2) * 26);
        if (x > 250 && x < 470 && h > 12) continue; // keep the middle clear for the people
        for (let j = 0; j < h; j++) fg.put(x + Math.round(Math.sin(j * 0.2 + i) * (j / h) * 2), 39 - j, j > h - 2 ? PAL.green[2] : PAL.green[5]);
        if (h2(i, 63) < 0.3) fg.put(x, 39 - h, i % 2 ? PAL.honey[1] : PAL.terra[0]);
      }
      for (const bx of [30, 140, 560, 680]) fg.ellipse(bx, 36, 22, 12, (px, py) => (vnoise(px * 0.3, py * 0.3, bx) > 0.5 ? PAL.green[4] : PAL.green[5]));
      const stars = D.makeStars(200, 520, 170);
      return { fg, dry, damp, grass, farHills, hillsDry, hillsGreen, trees, life, know, flowers, river: buildRiver(), stars };
    },

    frame(f, s, A) {
      const t = s.now, c = s.cur;
      const { cols, night } = D.daylight(f, s, SKIES, skyName(s), GROUND, 2.8);
      f.camera(s.track('cam', cameraFor(c, s), 7));
      f.warmColor = [1, 0.8, 0.52];

      // sun and stars, behind everything
      const [sx, sy] = s.track('sun', SUN[skyName(s)], 3);
      D.drawSun(f, sx, sy);
      D.drawStars(f, t, A.stars, night);

      const garden = s.p('2:8', 6), wet = s.p('2:6', 4);
      f.layer(A.farHills, 0.3, { y: GROUND - 40 });
      f.layer(A.hillsDry, 0.6, { y: GROUND - 32 });
      if (garden > 0) f.layer(A.hillsGreen, 0.6, { y: GROUND - 32, reveal: garden, seed: 5 });

      f.layer(A.dry, 1, { y: GROUND - 4 });
      if (wet > 0) f.layer(A.damp, 1, { y: GROUND - 4, reveal: wet * (1 - garden), seed: 8 });
      if (garden > 0) {
        f.layer(A.grass, 1, { y: GROUND - 4, reveal: garden, seed: 11 });
        f.layer(A.flowers, 1, { y: GROUND - 4, reveal: s.p('2:9', 4), seed: 6 });
      }

      // the river, flowing out from its spring
      const flow = s.p('2:10', 7) * 420;
      if (flow > 0) {
        const P = f.at(1), sk0 = cols[2];
        const hi = { Pison: s.track('hi0', c === '2:11' || c === '2:12' ? 1 : 0, 1.5), Gihon: s.track('hi1', c === '2:13' ? 1 : 0, 1.5) };
        const hi2 = s.track('hi2', c === '2:14' ? 1 : 0, 1.5);
        const shine = [hi.Pison, hi.Gihon, hi2, hi2];
        for (const p of A.river) {
          if (p.d > flow) continue;
          const front = flow - p.d < 6 && flow < 420;
          const ripple = Math.sin(p.x * 0.5 - t * 3 + p.y * 1.3) > 0.7;
          let col = p.edge ? PAL.sand[1] : ripple ? PAL.blue[0] : D.mixc(PAL.blue[2], sk0, 0.18);
          if (!p.edge && p.b >= 0 && shine[p.b] > 0 && Math.sin(p.d * 0.3 - t * 4) > 1 - shine[p.b] * 0.9) col = PAL.blue[0];
          P.put(p.x, p.y, front ? PAL.blue[0] : col);
        }
        // gold and stones along Pison
        const gold = s.p('2:11', 3), stones = s.p('2:12', 3);
        for (let i = 0; i < 26; i++) {
          const r = A.river[Math.floor(h2(i, 77) * A.river.length)];
          if (r.b !== 0 || r.d > flow) continue;
          if (gold > h2(i, 1)) P.put(r.x, r.y, Math.sin(t * 3 + i) > 0.3 ? PAL.honey[0] : PAL.honey[2]);
          if (stones > h2(i, 2)) P.put(r.x + 2, r.y + 1, i % 2 ? PAL.stone[0] : 0x2a2430);
        }
      }

      // trees grow up around the man
      const still = s.track('still', c === '2:17' ? 1 : 0, 2);
      const drawTree = (tr, g) => {
        if (g <= 0) return;
        const sway = g > 0.99 ? Math.round(Math.sin(t * 0.8 + tr.seed) * 0.6 * (1 - still)) : 0;
        f.layer(tr.L, 1, { x: tr.x - tr.L.w / 2 + sway, y: tr.base - tr.L.h + 2, grow: smooth(g) });
      };
      for (const tr of A.trees) drawTree(tr, clamp(garden * 1.5 - tr.at, 0, 1));
      const special = clamp(garden * 1.5 - 0.6, 0, 1);
      drawTree(A.life, special);
      drawTree(A.know, clamp(garden * 1.5 - 0.7, 0, 1));
      const mid = s.p('2:9', 4);
      if (special > 0.9) {
        // the tree of life: fruit that glows; the tree of knowledge: red fruit
        const P = f.at(1);
        const pulse = 0.7 + 0.3 * Math.sin(t * 1.6);
        for (let i = 0; i < 16; i++) {
          const a = h2(i, 30) * TAU, r = Math.sqrt(h2(i, 31)) * 22;
          P.glow(A.life.x + Math.cos(a) * r * 1.15, A.life.base - 54 + Math.sin(a) * r * 0.55, i % 3 ? PAL.honey[1] : PAL.honey[0], (0.5 + mid * 0.6) * pulse);
        }
        f.light(A.life.x, A.life.base - 52, 50 + mid * 30, (0.25 + mid * 0.45) * pulse * (0.6 + night), 1);
        for (let i = 0; i < 12; i++) {
          const a = h2(i, 40) * TAU, r = Math.sqrt(h2(i, 41)) * 20;
          P.put(A.know.x + Math.cos(a) * r * 1.1, A.know.base - 48 + Math.sin(a) * r * 0.55, i % 2 ? PAL.terra[1] : 0xc8402a);
        }
      }

      // the animals brought to the man (2:19 onward)
      const animals = [];
      if (s.reached('2:19')) {
        const since = s.since('2:19');
        PROCESSION.forEach((a, i) => {
          const k = smooth(D.window(since, a.delay, 6));
          const x = lerp(a.from, a.to, k), moving = k > 0 && k < 1;
          const resting = s.reached('2:21');
          const pose = a.rest && (k >= 1 || resting) ? 'rest' : resting && D.SPRITES[a.kind].graze ? 'graze' : null;
          animals.push({ y: a.y, draw: () => D.creature(f.at(1), a.kind, Math.round(x), a.y, { dir: a.from < a.to ? 1 : -1, frame: moving ? t * 5 + i : 0, pose }) });
        });
      }
      // a young plant the man tends (2:15)
      const sprout = s.p('2:15', 6);
      if (sprout > 0) {
        const P = f.at(1), h = Math.round(sprout * 9);
        for (let j = 0; j < h; j++) P.put(410, PATH_Y - 1 - j, PAL.green[3]);
        if (h > 4) { P.put(409, PATH_Y - h + 2, PAL.green[2]); P.put(411, PATH_Y - h + 3, PAL.green[2]); P.put(408, PATH_Y - h + 3, PAL.green[1]); }
        if (h > 7) P.put(410, PATH_Y - h, PAL.terra[0]);
      }

      // the man
      const people = [];
      if (s.reached('2:7')) {
        const want = adamFor(c, s);
        const step = D.walk(s, A, 'adam', want.x, { pace: 12, max: Infinity });
        const x = step.x, walking = step.walking;
        const formed = c === '2:7' ? D.window(s.vt, 2.5, 2.5) : 1;
        const pose = walking ? 'walk' : want.pose || 'stand';
        const blink = (t % 4.1) < 0.12 || (pose === 'lie' && c !== '2:7');
        people.push({ y: PATH_Y, draw: () => D.person(f.at(1, { reveal: formed }), Math.round(x), PATH_Y, { who: 'adam', pose, look: want.look, dir: walking ? Math.sign(want.x - x) || 1 : want.dir, frame: t * 4, blink, smile: want.smile, hand: c === '2:24' && !walking ? [5, -15] : null }) });
        if (c === '2:7' && s.vt > 4 && s.vt < 8) f.light(x - 12, PATH_Y - 6, 50, 0.6 * D.window(s.vt, 4, 1), 1);
      }
      // the woman
      const made = s.p('2:22', 4);
      if (made > 0) {
        const c2 = c === '2:24' ? 'walk' : 'stand';
        const ex = c === '2:24' ? 318 + Math.min(18, s.vt * 2) : c === '2:25' ? 336 : 312;
        const walking = c === '2:24' && s.vt > 1.5 && s.vt < 9;
        people.push({ y: PATH_Y, draw: () => D.person(f.at(1, { reveal: made }), Math.round(ex), PATH_Y, {
          who: 'eve', dir: 1, pose: walking ? c2 : 'stand', frame: t * 4 + 1, wind: Math.sin(t * 0.9), blink: ((t + 1.7) % 5.1) < 0.12,
          smile: s.reached('2:23'), hand: c === '2:24' && !walking ? [5, -15] : null,
        }) });
        if (c === '2:22') f.light(ex, PATH_Y - 14, 60, 0.7 * made, 1);
      }
      // birds settle in the knowledge tree's neighbour, the olive, and lift off at 2:23
      if (s.reached('2:19')) {
        const P = f.at(1);
        for (let i = 0; i < 6; i++) {
          const land = smooth(D.window(s.since('2:19'), 1 + i * 0.4, 3));
          const lift = s.reached('2:23') ? smooth(D.window(s.since('2:23'), 0.5 + i * 0.15, 4)) : 0;
          const px = 392 + (i - 3) * 7, py = 158 + (i % 2) * 5;
          const x = lerp(lerp(560 + i * 20, px, land), px + 60 + i * 30, lift), y = lerp(lerp(90 + i * 6, py, land), 40 - i * 8, lift);
          D.bird(P, Math.round(x), Math.round(y), { frame: t * 7 + i, perched: land >= 1 && lift === 0, color: i % 2 ? PAL.wood[3] : PAL.terra[3] });
        }
      }
      for (const a of [...animals, ...people].sort((p, q) => p.y - q.y)) a.draw();
      if (garden > 0) f.layer(A.fg, 1.25, { y: 232, reveal: garden, seed: 9 });
    },

    post(f, s, A) {
      const t = s.now, c = s.cur;
      // dust drifting over the dry plain
      // thicker in the heat of 2:5
      const dust = 1 - s.p('2:8', 4), motes = Math.round(30 + 40 * s.track('heat', s.cur === '2:5' ? 1 : 0, 2));
      for (let i = 0; i < motes && dust > 0; i++) {
        const x = (h2(i, 1) * 520 + t * (6 + h2(i, 2) * 8)) % 520 - 20, y = 170 + h2(i, 3) * 90 + Math.sin(t + i) * 4;
        if (Math.sin(t * 1.1 + i * 1.7) > 0) f.blend(x, y, PAL.sand[0], 0.4 * dust);
      }
      // 2:6 mist rising from the ground
      const mist = s.track('mist', c === '2:6' ? 1 : 0, 2.5);
      if (mist > 0.01) D.particles(t, 0.04, 6, (i, age, k) => {
        const x = h2(i, 1) * 520 - 20, y = 270 - h2(i, 2) * 70 - age * 10;
        f.puff(x + Math.sin(age + i) * 4, y, 3 + age * 2, (1 - k) * 0.45 * mist, PAL.cream);
      });
      // 2:7 dust gathering into a man, then the breath of life
      if (c === '2:7') {
        const v = s.vt, ax = f.sx(420, 1), ay = PATH_Y - 3;
        if (v < 4.5)
          for (let i = 0; i < 90; i++) {
            const k = smooth(clamp(v / 3.5 - h2(i, 3) * 0.3, 0, 1));
            const sx0 = ax + (h2(i, 1) - 0.5) * 140, sy0 = ay + (h2(i, 2) - 0.6) * 40;
            const tx = ax - 14 + h2(i, 4) * 28, ty = ay - 1 + h2(i, 5) * 3;
            f.blend(lerp(sx0, tx, k), lerp(sy0, ty, k), PAL.terra[0], 0.7 * (1 - D.window(v, 3.5, 1)));
          }
        if (v > 4 && v < 8)
          D.particles(t, 0.03, 1.6, (i, age, k) => {
            const tx = ax - 13, ty = ay - 2;
            const x = lerp(tx + (h2(i, 1) - 0.5) * 30, tx, k), y = lerp(ty - 70 - h2(i, 2) * 30, ty, k);
            f.add(x, y, 0.7 * k, 0.6 * k, 0.3 * k);
          });
      }
      // sparkles around the tree of life
      const mid = s.p('2:9', 3);
      for (let i = 0; i < 14 && mid > 0; i++) {
        const a = t * 0.4 + i * 0.45, r = 20 + (i % 4) * 6;
        const x = f.sx(A.life.x, 1) + Math.cos(a) * r * 1.3, y = A.life.base - 54 + Math.sin(a * 1.3) * r * 0.55;
        if (Math.sin(t * 2 + i) > 0.2) f.add(x, y, 0.5 * mid, 0.42 * mid, 0.18 * mid);
      }
      // 2:16 light falling on the man from above
      const voice = s.track('voice', c === '2:16' ? 1 : 0, 2);
      if (voice > 0.01) {
        const cx = f.sx(400, 1);
        for (let y = 0; y < PATH_Y; y++) {
          const half = 6 + y * 0.05;
          for (let x = Math.round(cx - half); x <= cx + half; x++) {
            const k = (1 - Math.abs(x - cx) / half) * voice * 0.8;
            if (k > bayer(x, y)) f.blend(x, y, PAL.honey[0], 0.28);
          }
        }
      }
      // 2:17 a hush around the tree of knowledge
      const hush = s.track('hush', c === '2:17' ? 1 : 0, 2.5);
      if (hush > 0.01) {
        const kx = f.sx(A.know.x, 1), ky = A.know.base - 48;
        for (let y = ky - 60; y < ky + 50; y++)
          for (let x = kx - 70; x < kx + 70; x++) {
            const d = Math.hypot(x - kx, (y - ky) * 1.3) / 70;
            if (d < 1 && (1 - d) * hush * 0.6 > bayer(x, y)) f.blend(x, y, PAL.blue[6], 0.25);
          }
      }
      // 2:22 light gathering where the woman will stand
      if (c === '2:22' && s.vt < 5)
        D.particles(t, 0.05, 2.5, (i, age, k) => {
          const a = h2(i, 5) * TAU, r = (1 - k) * 34, gx = f.sx(312, 1), gy = PATH_Y - 12;
          f.add(gx + Math.cos(a) * r, gy + Math.sin(a) * r * 0.7, 0.6 * k, 0.5 * k, 0.3 * k);
        });
      // petals and pollen in the warm light at the end
      const joy = s.p('2:23', 3);
      for (let i = 0; i < 28 && joy > 0; i++) {
        const x = (h2(i, 1) * 520 + t * (8 + h2(i, 2) * 6)) % 520 - 20, y = (h2(i, 3) * 200 + t * (6 + h2(i, 4) * 4)) % 220 + 20;
        f.blend(x + Math.sin(t + i) * 3, y, i % 3 ? PAL.terra[0] : PAL.cream, 0.7 * joy);
      }
      const day = clamp((f.ambient[0] - 0.75) * 3, 0, 1) * s.p('2:8', 3) * (1 - joy);
      for (let i = 0; i < 30 && day > 0; i++) {
        const x = (h2(i, 11) * 520 + t * (3 + h2(i, 12) * 5)) % 520 - 20, y = 120 + h2(i, 13) * 130 + Math.sin(t * 0.7 + i) * 6;
        if (Math.sin(t * 1.3 + i * 1.9) > 0.2) f.add(x, y, 0.2 * day, 0.17 * day, 0.07 * day);
      }
    },
  });
})(globalThis.Diorama);
