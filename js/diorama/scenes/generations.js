// Genesis 5. One homestead across a thousand years, the camera almost still while time moves: each
// generation's three beats ("lived and begat", "begat sons and daughters", "and he died") are a turn
// of the seasons (spring morning, summer noon, autumn dusk). Tents gather on the left as the family
// grows, the tree in the middle grows old, and a row of cairns climbs the ridge on the right, one for
// each "and he died". Enoch has none: he walks up the ridge with the light, and is not.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, smooth, TAU } = D;
  const WORLD_W = 680;
  const HORIZON = 172;
  const FEET = 238;
  const TREE_X = 300;
  const HEARTH = 196;
  const SUMMIT = 604;
  const ridgeY = (x) => Math.round(FEET - smooth(clamp((x - 330) / 270, 0, 1)) * 44);

  // Each generation: father, son, and the verses of its beats (begat, sons and daughters, died).
  const GENS = [
    { f: 'adam', s: 'seth', a: '5:3', b: '5:4', c: '5:5' },
    { f: 'seth', s: 'enos', a: '5:6', b: '5:7', c: '5:8' },
    { f: 'enos', s: 'cainan', a: '5:9', b: '5:10', c: '5:11' },
    { f: 'cainan', s: 'mahalaleel', a: '5:12', b: '5:13', c: '5:14' },
    { f: 'mahalaleel', s: 'jared', a: '5:15', b: '5:16', c: '5:17' },
    { f: 'jared', s: 'enoch', a: '5:18', b: '5:19', c: '5:20' },
    { f: 'enoch', s: 'methuselah', a: '5:21', b: '5:22' }, // taken, not dead: 5:23-24
    { f: 'methuselah', s: 'lamech2', a: '5:25', b: '5:26', c: '5:27' },
    { f: 'lamech2', s: 'noah', a: '5:28', b: '5:30', c: '5:31' },
  ];
  const DEATHS = GENS.filter((g) => g.c);
  const cairnX = (i) => 352 + i * 30;
  const DEATH_FADE = 3.2; // seconds into a death verse when the old man fades and his cairn rises
  const WIFE_CLOTH = [null, [0xd8a088, 0xb87c66, 0x8a5848], [0xa8c0b0, 0x84a08c, 0x5e7866], [0xe8c890, 0xc8a46a, 0x9a7a4a], [0xc0a8d0, 0x9c84b0, 0x745e88],
    [0xe8b0a0, 0xc88c7c, 0x9a6458], [0xb8d0d8, 0x94b0bc, 0x6a8a98], [0xd8c0a0, 0xb89c7c, 0x8a7258], [0xf0d8b0, 0xd0b48a, 0xa08860]];

  const SKIES = {
    origin: { cols: [0x4a5a8c, 0x9a8aa8, 0xe8b890, 0xfcd8a0, 0xfff0d0], amb: [0.95, 0.86, 0.78] },
    blessing: { cols: [0x6a8cc4, 0xa8bcd8, 0xf0dcb8, 0xfce6b8, 0xfff4d8], amb: [1.04, 0.98, 0.9] },
    spring: { cols: [0x7a9cc8, 0xb4c8dc, 0xe4e4cc, 0xf4e4c4, 0xfaecd0], amb: [1, 0.98, 0.92] },
    summer: { cols: [0x4e78b8, 0x7c9cd0, 0xb8cce0, 0xe8e4cc, 0xf8e8c0], amb: [1.06, 1, 0.88] },
    autumn: { cols: [0x3a3c6a, 0x7a5a78, 0xc87a62, 0xe89a5a, 0xf4b870], amb: [0.86, 0.7, 0.6] },
    walk: { cols: [0x5a88c8, 0x9ab8dc, 0xd8e4e8, 0xf0f0e0, 0xfcf8e8], amb: [1.04, 1.02, 0.98] },
    evening: { cols: [0x2a3060, 0x5a5480, 0xb08098, 0xe8b0a0, 0xf8d0a8], amb: [0.82, 0.74, 0.76] },
    taken: { cols: [0xb8c4e0, 0xe0e0e8, 0xfaf4e4, 0xfff8e8, 0xfffcf0], amb: [1.1, 1.06, 1] },
    toil: { cols: [0x8a8a98, 0xb0a898, 0xd0b898, 0xdcc0a0, 0xe4caa8], amb: [0.94, 0.88, 0.8] },
    last: { cols: [0x1e2448, 0x4a3a62, 0x9a4e58, 0xd8704c, 0xf0a060], amb: [0.8, 0.62, 0.56] },
  };
  const SUN = { origin: [120, 160], blessing: [240, 60], spring: [90, 120], summer: [260, 36], autumn: [440, 168], walk: [300, 46], evening: [460, 190], taken: [470, 30], toil: [260, 70], last: [450, 178] };
  // the generation of the verses outside the three beats
  const GEN_OF = { '5:1': 0, '5:2': 0, '5:23': 6, '5:24': 6, '5:29': 8, '5:32': 9 };
  const SPECIAL = { '5:1': 'origin', '5:2': 'blessing', '5:22': 'walk', '5:23': 'evening', '5:24': 'taken', '5:29': 'toil', '5:32': 'last' };

  // which generation and beat a verse belongs to
  function beatOf(ref) {
    for (let g = 0; g < GENS.length; g++) for (const k of ['a', 'b', 'c']) if (GENS[g][k] === ref) return { g, beat: k };
    return null;
  }
  function skyName(c) {
    if (SPECIAL[c]) return SPECIAL[c];
    return { a: 'spring', b: 'summer', c: 'autumn' }[beatOf(c).beat];
  }
  function cameraFor(c) {
    return c === '5:22' ? 120 : c === '5:23' || c === '5:24' ? 140 : c === '5:29' ? 90 : 60;
  }

  // Sons and daughters of the line, at home among the tents. One more appears with each "begat sons
  // and daughters", up to as many as there are.
  const KIN = [['son', 150, 1], ['daughter', 172, -1], ['son2', 126, 1, 'sit'], ['daughter2', 192, -1, 'sit']];
  const START = { adam: 232, eve: 214, wife: 214, noah: 250, shem: 254, ham: 270, japheth: 286, son: 150, daughter: 172, son2: 126, daughter2: 192 };
  for (const g of GENS) START[g.s] = START[g.s] || 250;

  function castFor(s) {
    const c = s.cur, v = s.vt, at = {};
    const kin = GENS.filter((g) => s.reached(g.b)).length;
    const mourning = beatOf(c)?.beat === 'c';
    KIN.slice(0, Math.min(kin, KIN.length)).forEach(([who, x, dir, pose]) => { at[who] = { x, dir, pose, look: mourning ? 'down' : 'ahead' }; });
    const skins = { wear: 'skins' };

    if (c === '5:1') at.adam = { ...skins, x: 232, dir: 1, look: 'up' };
    else if (c === '5:2') { at.adam = { ...skins, x: 240, dir: -1, look: 'up' }; at.eve = { ...skins, x: 222, dir: 1, look: 'up', smile: true }; }
    else if (c === '5:32') {
      at.noah = { x: 232, dir: 1, old: true };
      at.shem = { x: 254, dir: -1 }; at.ham = { x: 270, dir: -1 }; at.japheth = { x: 286, dir: -1, look: 'ahead' };
    } else {
      const { g, beat } = beatOf(c) || { g: GEN_OF[c], beat: null };
      const G = GENS[g], dress = G.f === 'adam' ? skins : {};
      const wife = G.f === 'adam' ? 'eve' : 'wife', wifeDress = G.f === 'adam' ? skins : { cloth: WIFE_CLOTH[g] };
      if (beat === 'a') {
        at[G.f] = { ...dress, x: 232, dir: -1, look: 'down', smile: true };
        at[wife] = { ...wifeDress, x: 214, dir: 1, hold: 'baby', hand: [3, -15], look: 'down' };
      } else if (beat === 'b' && c !== '5:22') {
        at[G.f] = { ...dress, x: 228, dir: 1 };
        at[wife] = { ...wifeDress, x: 212, dir: 1 };
        at[G.s] = { x: 250, dir: -1 };
      } else if (beat === 'c') {
        // the old man lies down where he stood and is gone; his son stands over him
        if (!(v > DEATH_FADE)) at[G.f] = { ...dress, x: 228, pose: 'lie', dir: 1, old: true, blink: true };
        at[G.s] = { x: 254, dir: -1, look: 'down' };
        if (G.f === 'adam') at.eve = { ...skins, x: 210, pose: 'kneel', dir: 1, look: 'down', old: true };
      }
      // Enoch walks with God up the ridge (5:22), stands at its top (5:23), and is not (5:24)
      if (c === '5:22') {
        at.enoch = { x: 500, dir: 1, look: 'up' };
        at.wife = { cloth: WIFE_CLOTH[6], x: 212, dir: 1 };
        at.methuselah = { x: 240, dir: 1, look: 'up' };
      }
      if (c === '5:23') at.enoch = { x: 572, dir: 1, look: 'up' };
      if (c === '5:24' && !(v > 1.2)) at.enoch = { x: SUMMIT, dir: 1, look: 'up' };
      // Noah named (5:29): Lamech holds him at the edge of the stony field where the others toil
      if (c === '5:29') {
        at.lamech2 = { x: 312, dir: 1, hold: 'baby', hand: [3, -15], look: 'down' };
        at.wife = { cloth: WIFE_CLOTH[8], x: 296, dir: 1 };
        at.son = { x: 350, pose: 'work', dir: -1 };
        at.son2 = { x: 374, pose: 'work', dir: 1 };
      }
    }
    // the wife of each generation is drawn in her own colours
    return at;
  }
  const CAST = Object.keys(START);

  function paintTent(L, i) {
    const stripes = [[PAL.wood[3], PAL.wood[4]], [PAL.terra[2], PAL.terra[3]], [PAL.wood[2], PAL.wood[3]], [PAL.stone[2], PAL.stone[3]]][i % 4];
    for (let y = 0; y < L.h; y++) {
      const half = 3 + (y / L.h) * (L.w / 2 - 3);
      for (let x = Math.round(L.w / 2 - half); x <= L.w / 2 + half; x++) L.put(x, y, Math.floor(x / 3) % 2 ? stripes[0] : stripes[1]);
    }
    for (let x = 0; x < L.w; x++) L.put(x, 0, x > L.w / 2 - 4 && x < L.w / 2 + 4 ? PAL.wood[1] : null);
    for (let y = L.h - 7; y < L.h; y++) for (let x = Math.round(L.w / 2) - 2; x <= L.w / 2 + 2; x++) L.put(x, y, PAL.ink);
  }
  const TENT_AT = (i) => ({ x: 62 + (i % 5) * 30 + (i >= 5 ? 15 : 0), back: i >= 5 });

  function paintCairn(L, seed) {
    const S = PAL.stone;
    for (const [x, y, rx, ry] of [[6, 9, 6, 2.4], [6, 6, 4.5, 2], [6, 3.5, 3, 1.6], [6, 1.5, 1.6, 1.2]])
      L.ellipse(x, y, rx, ry, (px, py) => (vnoise(px * 0.7, py * 0.7, seed) > 0.55 ? S[1] : py > y ? S[3] : S[2]));
  }

  function paintRidge(L) {
    const G = PAL.green, S = PAL.stone;
    for (let x = 0; x < L.w; x++) {
      const wx = x + 300, top = ridgeY(wx) - (FEET - 50);
      for (let y = top; y < L.h; y++) {
        const wy = y + FEET - 50, d = y - top;
        const n = vnoise(wx * 0.12, wy * 0.3, 44) * 0.7 + vnoise(wx * 0.04, wy * 0.1, 45) * 0.3 + (bayer(wx, wy) - 0.5) * 0.06;
        const stony = (wx - 330) / 300 + n * 0.5 > 0.75;
        let c = stony ? (n > 0.55 ? S[1] : n > 0.35 ? S[2] : S[3]) : n > 0.6 ? G[2] : n > 0.35 ? G[3] : G[4];
        if (d < 2) c = stony ? S[0] : G[1];
        L.put(x, y, c);
      }
    }
  }

  function paintStonyField(L) {
    for (let x = 0; x < L.w; x++)
      for (let y = 0; y < L.h; y++) {
        if (x < 2 + h2(y, 3) * 3 || x > L.w - 3 - h2(y, 4) * 3) continue;
        const furrow = (y + Math.floor(x * 0.06)) % 4;
        let c = furrow === 0 ? PAL.wood[3] : furrow === 1 ? PAL.terra[3] : PAL.wood[2];
        if (h2(x, y + 9) < 0.07) c = PAL.stone[2];
        L.put(x, y, c);
      }
  }

  D.scene({
    id: 'generations',
    textArea: 'top',
    verses: {
      '5:1': 'Dawn at a homestead, a young tree beside it. Adam stands alone, light about him.',
      '5:2': 'Eve stands with him, and light comes down on them both.',
      '5:3': 'Spring morning. Eve holds a newborn son, Seth; Adam bends to see him.',
      '5:4': 'Summer noon. Seth is grown; a son of the family stands among the tents.',
      '5:5': 'Autumn dusk. Adam, white-haired, lies down beneath the tree and is gone. A cairn rises on the ridge.',
      '5:6': 'Spring again. Seth’s wife holds their son, Enos.',
      '5:7': 'Summer. Enos is grown; a daughter of the house stands by the tents, and the tents multiply.',
      '5:8': 'Autumn. Seth lies down and is gone; a second cairn stands on the ridge.',
      '5:9': 'Spring. Enos’s wife holds Cainan.',
      '5:10': 'Summer. Cainan is grown; more of the family sit among the tents.',
      '5:11': 'Autumn. Enos is gone; a third cairn.',
      '5:12': 'Spring. Cainan’s wife holds Mahalaleel. The tree has grown broad.',
      '5:13': 'Summer. Mahalaleel is grown, and the homestead is full.',
      '5:14': 'Autumn. Cainan is gone; a fourth cairn.',
      '5:15': 'Spring. Mahalaleel’s wife holds Jared.',
      '5:16': 'Summer. Jared is grown.',
      '5:17': 'Autumn. Mahalaleel is gone; a fifth cairn.',
      '5:18': 'Spring. Jared’s wife holds Enoch. The tree is old and wide now.',
      '5:19': 'Summer. Enoch is grown.',
      '5:20': 'Autumn. Jared is gone; a sixth cairn.',
      '5:21': 'Spring. Enoch’s wife holds Methuselah.',
      '5:22': 'Clear, bright day. Enoch walks up the ridge with a light beside him, past the cairns, while Methuselah watches from home.',
      '5:23': 'Evening. Enoch stands near the top of the ridge, looking up, the light with him.',
      '5:24': 'Light floods the summit; Enoch rises into it and is not there. No cairn is raised for him.',
      '5:25': 'Spring. Methuselah’s wife holds Lamech.',
      '5:26': 'Summer. Lamech is grown.',
      '5:27': 'Autumn. Methuselah, oldest of all, lies down and is gone; a seventh cairn.',
      '5:28': 'Spring. Lamech’s wife holds a son.',
      '5:29': 'Dusty light. Lamech holds the child, Noah, at the edge of a stony field where his kin bend to the work.',
      '5:30': 'Summer. Noah is grown.',
      '5:31': 'Autumn. Lamech is gone; the eighth cairn completes the row.',
      '5:32': 'Deep sunset. Noah, white-haired, stands with his three sons, Shem, Ham and Japheth.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'grass', HORIZON - 4, HORIZON, { seed: 13 });
      const farHills = k.layer(700, 44); D.paintHills(farHills, true, { phase: 5.4, ripple: 0.03 });
      const hills = k.layer(760, 40); D.paintHills(hills, false, { phase: 0.6, ripple: 0.05, height: 28 });
      const ridge = k.layer(WORLD_W - 300, 70); paintRidge(ridge);
      const trees = [0.75, 1, 1.25, 1.5].map((size) => D.paintTree(k, 'fig', 93, size));
      const tents = Array.from({ length: 10 }, (_, i) => { const L = k.layer(30, 18); paintTent(L, i); return L; });
      const cairns = DEATHS.map((_, i) => { const L = k.layer(13, 12); paintCairn(L, 50 + i); return L; });
      const field = k.layer(64, 11); paintStonyField(field);
      return { ground, farHills, hills, ridge, trees, tents, cairns, field, stars: D.makeStars(200, 560, 150), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, c = s.cur, sky = skyName(c);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 2.6);
      f.camera(s.track('cam', cameraFor(c), 5));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      D.drawSun(f, sx, sy);
      D.drawStars(f, t, A.stars, night);

      f.layer(A.farHills, 0.3, { y: HORIZON - 40 });
      f.layer(A.hills, 0.6, { y: HORIZON - 30 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });

      // the tents: one more for every "sons and daughters"
      const count = 1 + GENS.filter((g) => s.reached(g.b)).length;
      for (const back of [true, false])
        A.tents.forEach((L, i) => {
          const { x, back: isBack } = TENT_AT(i);
          if (isBack !== back) return;
          const up = s.track(`tent${i}`, i < count ? 1 : 0, 2);
          if (up > 0.01) f.layer(L, 1, { x, y: FEET - 17 - (back ? 8 : 0), reveal: up, seed: 7 + i });
        });

      // the tree, growing with the generations, its leaves turning with the seasons
      const gen = GEN_OF[c] ?? beatOf(c).g;
      const stage = Math.min(3, Math.floor(gen / 2.5));
      const season = sky === 'autumn' || sky === 'last' || sky === 'evening' ? [1.16, 0.88, 0.6] : sky === 'summer' ? [1.02, 1.02, 0.9] : [1, 1.04, 0.98];
      const tint = s.track('leafTint', season, 2.5);
      A.trees.forEach((L, i) => {
        const shown = s.track(`tree${i}`, i === stage ? 1 : 0, 3);
        if (shown > 0.01) f.layer(L, 1, { x: TREE_X - L.w / 2, y: FEET - L.h + 2, reveal: shown, seed: 20 + i, tint });
      });

      f.layer(A.ridge, 1, { x: 300, y: FEET - 50 });
      // the cairns, one by one, each rising once the old man is gone
      DEATHS.forEach((g, i) => {
        const up = s.track(`cairn${i}`, s.reached(g.c) && !(s.is(g.c) && s.vt < DEATH_FADE) ? 1 : 0, 2);
        if (up > 0.01) f.layer(A.cairns[i], 1, { x: cairnX(i) - 6, y: ridgeY(cairnX(i)) - 10, grow: up });
      });
      const field = s.p('5:29', 2);
      if (field > 0) f.layer(A.field, 1, { x: 334, y: FEET - 8, reveal: field, seed: 9 });

      // the hearth, lit at dusk
      const P = f.at(1);
      P.ellipse(HEARTH, FEET + 1, 5, 2, PAL.stone[3]);
      const fire = s.track('fire', night > 0.15 || sky === 'autumn' || sky === 'last' ? 1 : 0.25, 2);
      for (let i = 0; i < 6; i++) P.glow(HEARTH + Math.sin(i * 2.3 + t * 9) * 2, FEET - h2(i, Math.floor(t * 12)) * 5 * fire, [1, 0.7, 0.3], fire);
      f.light(HEARTH, FEET - 4, 50, 0.55 * fire, 1);

      // the people
      const cast = castFor(s);
      const order = CAST.slice().sort((a, b) => (cast[a]?.x ?? 0) - (cast[b]?.x ?? 0));
      for (const who of order) {
        const want = cast[who];
        const shown = s.track(`${who}Shown`, want ? 1 : 0, who === 'enoch' && c === '5:24' ? 2.5 : 1.6);
        const target = want ? want.x : A.mem[`${who}Target`] ?? START[who];
        const step = D.walk(s, A.mem, who, target, c === '5:22' ? { pace: 30, max: 9 } : {});
        if (shown <= 0.01 || !want) continue;
        const pose = step.walking ? 'walk' : want.pose || 'stand';
        const opts = { ...want, who, pose, dir: step.walking ? step.dir || want.dir : want.dir, frame: t * 4 + who.length,
          blink: want.blink || ((t + who.length * 0.7) % 4.6) < 0.12, wind: Math.sin(t * 0.9) * 0.6 };
        if (step.walking && want.hold !== 'baby') opts.hand = null;
        D.person(f.at(1, { reveal: shown }), Math.round(step.x), ridgeY(Math.round(step.x)), opts);
        if (who === 'enoch') A.enochX = step.x;
      }

      // the presence: light about Adam (5:1), on Adam and Eve (5:2), walking with Enoch (5:22-24)
      const near = c === '5:1' ? 232 : c === '5:2' ? 231 : ['5:22', '5:23', '5:24'].includes(c) ? (A.enochX ?? 500) + 12 : null;
      const voice = s.track('voice', near !== null ? (c === '5:24' ? 2 : 1) : 0, 2);
      if (near !== null) A.voiceX = s.track('voiceX', near, 0.8);
      if (voice > 0.01) f.light(A.voiceX, ridgeY(Math.round(A.voiceX)) - 22, 60 + voice * 30, voice * 0.6, 1);
      A.voice = voice;
    },

    post(f, s, A) {
      const t = s.now, c = s.cur;
      if (A.voice > 0.01) {
        const vx = f.sx(A.voiceX, 1), vy = ridgeY(Math.round(A.voiceX)) - 22;
        for (let i = 0; i < 26; i++) {
          const a = t * 0.6 + i * 0.7, r = 6 + (i % 5) * 6;
          if (Math.sin(t * 2 + i) > 0) f.add(vx + Math.cos(a) * r, vy + Math.sin(a * 1.3) * r * 0.7, 0.5 * A.voice, 0.44 * A.voice, 0.24 * A.voice);
        }
        // light coming down: the blessing (5:2) and the summit where Enoch is taken (5:24)
        const shaft = s.track('shaft', c === '5:2' || c === '5:24' ? 1 : 0, 2);
        if (shaft > 0.01)
          for (let y = 0; y < vy + 20; y++) {
            const half = (c === '5:24' ? 9 : 7) + y * 0.04;
            for (let x = Math.round(vx - half); x <= vx + half; x++) if ((1 - Math.abs(x - vx) / half) * shaft * 0.8 > bayer(x, y)) f.blend(x, y, PAL.honey[0], 0.26);
          }
      }
      // Enoch rising into the light (5:24): motes lifting from where he stood
      const rise = s.track('rise', c === '5:24' ? 1 : 0, 1.5);
      if (rise > 0.01) {
        const ex = f.sx(SUMMIT, 1), ey = ridgeY(SUMMIT);
        D.particles(t, 0.04, 3, (i, age, k) => {
          const x = ex + (h2(i, 2) - 0.5) * 10 + Math.sin(age * 2 + i) * 2, y = ey - 4 - age * 22;
          f.add(x, y, 0.7 * rise * (1 - k), 0.62 * rise * (1 - k), 0.4 * rise * (1 - k));
        });
      }
      // dust over the stony field (5:29)
      const dust = s.track('dust', c === '5:29' ? 1 : 0, 2);
      for (let i = 0; i < 26 && dust > 0.01; i++) {
        const x = f.sx(330 + ((h2(i, 1) * 90 + t * (4 + h2(i, 2) * 5)) % 90), 1), y = FEET - 4 - h2(i, 3) * 26 + Math.sin(t + i) * 3;
        if (Math.sin(t * 1.1 + i * 1.7) > 0) f.blend(x, y, PAL.sand[0], 0.45 * dust);
      }
      // falling leaves in autumn
      const fall = s.track('leaves', skyName(c) === 'autumn' ? 1 : 0, 2);
      if (fall > 0.01)
        D.particles(t, 0.35, 6, (i, age, k) => {
          const x = f.sx(TREE_X + (h2(i, 4) - 0.5) * 60 + age * 6, 1) + Math.sin(age * 3 + i) * 4, y = FEET - 58 + age * 10;
          if (y < FEET) f.blend(x, y, i % 2 ? PAL.honey[3] : PAL.terra[1], 0.9 * fall);
        });
    },
  });
})(globalThis.Diorama);
