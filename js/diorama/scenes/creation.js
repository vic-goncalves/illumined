// Genesis 1:1-2:3. One coastline at the beginning of the world, unfolding verse by verse
// from darkness over the deep to the stillness of the seventh day.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, smooth, rgb, mixc, TAU } = D;
  const HORIZON = 176;
  const WORLD_W = 640;

  // Skies: gradient (top to horizon), ambient light on the land, warm light colour.
  const SKIES = {
    void: { cols: [0x040408, 0x05060b, 0x07080f, 0x090b14, 0x0b0e1a], amb: [0.16, 0.17, 0.24] },
    light: { cols: [0xfff3d0, 0xf8dc98, 0xd8a46a, 0x6a4a40, 0x2a2030], amb: [0.95, 0.85, 0.7] },
    day: { cols: [0x6a8cc4, 0x8eaad6, 0xb8cce0, 0xe8e2d0, 0xf8dca0], amb: [1, 0.97, 0.92] },
    dusk: { cols: [0x34385e, 0x6a5276, 0xb8706a, 0xe89a5a, 0xf8c878], amb: [0.78, 0.6, 0.56] },
    night: { cols: [0x070a1a, 0x0e1430, 0x18224a, 0x24305a, 0x323e68], amb: [0.28, 0.32, 0.5] },
    dawn: { cols: [0x4a5a8c, 0x8a88aa, 0xd8a89a, 0xf6c890, 0xfff0c8], amb: [0.86, 0.76, 0.72] },
    golden: { cols: [0x5a6a9e, 0xa88a96, 0xe8a878, 0xf8c878, 0xfff0c8], amb: [1, 0.84, 0.66] },
  };
  // "The evening and the morning": dusk, night, dawn, then the day settles.
  const cycle = (since, after) => (since < 2.5 ? 'dusk' : since < 5.5 ? 'night' : since < 8 ? 'dawn' : after);

  function skyName(s) {
    const c = s.cur, at = (r) => s.since(r);
    if (!s.reached('1:3')) return 'void';
    if (c === '1:3' || c === '1:4') return 'light';
    if (c === '1:5') return cycle(at('1:5'), 'light');
    if (c === '1:8') return cycle(at('1:8'), 'day');
    if (c === '1:13') return cycle(at('1:13'), 'day');
    if (c === '1:16' || c === '1:17') return at('1:16') < 3 && c === '1:16' ? 'dusk' : 'night';
    if (c === '1:18') return at('1:18') < 3 ? 'dawn' : 'day';
    if (c === '1:23') return cycle(at('1:23'), 'day');
    if (c === '1:31') return 'golden';
    if (c === '2:1') return 'night';
    if (c === '2:2') return 'dawn';
    if (c === '2:3') return 'golden';
    return 'day';
  }
  const SUN = { day: [150, 56], light: [150, 56], dusk: [70, 174], golden: [90, 150], night: [240, 240], dawn: [420, 172], void: [240, 240] };
  const MOON = { night: [372, 54], dusk: [420, 150], dawn: [80, 150] };

  // The land: a coast rising to low hills on the east (right) side of the world.
  const landTop = (x) => {
    if (x < 282) return 999;
    if (x < 362) return Math.round(lerp(272, 194, smooth((x - 282) / 80)));
    return Math.round(194 - (x - 362) * 0.1 + 4 * Math.sin(x * 0.035) + 2 * Math.sin(x * 0.11));
  };
  const LAND_Y = 120;

  function paintLand(L) {
    const [t0, t1, t2, t3, t4] = PAL.terra;
    for (let x = 0; x < L.w; x++) {
      const top = landTop(x);
      if (top > 300) continue;
      for (let y = top; y < 270; y++) {
        const d = y - top, ly = y - LAND_Y;
        const n = vnoise(x * 0.16, y * 0.3, 3) * 0.6 + vnoise(x * 0.05, y * 0.08, 4) * 0.4 + bayer(x, y) * 0.08;
        let c = n > 0.62 ? t1 : n > 0.4 ? t2 : t3;
        if (d > 40 && n < 0.5) c = t4;
        if (h2(x, y) < 0.03) c = PAL.stone[2];
        if (d < 2) c = t0;
        if (x < 400 && d < 6 && y > 196) c = d < 2 ? PAL.sand[0] : PAL.sand[1];
        L.put(x, ly, c);
      }
    }
    // weathered stone outcrops
    for (const [x, y, r] of [[372, 214, 9], [610, 180, 7], [452, 236, 6]]) {
      L.ellipse(x, y - LAND_Y, r, r * 0.6, PAL.stone[2]);
      L.ellipse(x - 1, y - LAND_Y - 2, r * 0.8, r * 0.4, PAL.stone[1]);
      L.put(x + r * 0.5, y - LAND_Y + 1, PAL.stone[3]);
    }
  }

  function paintGrass(L) {
    const G = PAL.green;
    for (let x = 0; x < L.w; x++) {
      const top = landTop(x);
      if (top > 300) continue;
      const beach = x < 400 ? 7 : 0;
      for (let y = top + beach; y < 270; y++) {
        const d = y - top;
        // fine grass texture: short vertical strokes over gentle patches, darker toward the bottom
        const n = vnoise(x * 0.2, y * 0.35, 9) * 0.55 + vnoise(x * 0.04, y * 0.07, 10) * 0.45 + bayer(x, y) * 0.08;
        let c = n > 0.66 ? G[2] : n > 0.4 ? G[3] : G[4];
        if (d < 2) c = G[1];
        else if (h2(x, y) < 0.05) c = G[1];
        else if (h2(x, y + 1) < 0.05) c = G[2];
        if (d > 50 && n < 0.5) c = G[5];
        L.put(x, y - LAND_Y, c);
      }
      if (h2(x, 4) < 0.35 && top + beach < 270) {
        const hgt = 1 + Math.floor(h2(x, 5) * 3);
        for (let k = 1; k <= hgt; k++) L.put(x, top + beach - k - LAND_Y, k === hgt ? G[1] : G[2]);
      }
    }
  }

  function paintFlowers(L) {
    const cols = [PAL.honey[1], PAL.terra[0], PAL.cream, 0xc8a0d8, PAL.honey[2]];
    for (let i = 0; i < 260; i++) {
      const x = 300 + Math.floor(h2(i, 9) * 340), top = landTop(x);
      if (top > 300) continue;
      const y = top + 8 + Math.floor(Math.pow(h2(i, 10), 0.8) * (268 - top - 8));
      if (y >= 270) continue;
      L.put(x, y - LAND_Y, cols[i % cols.length]);
      if (i % 3 === 0) L.put(x, y - LAND_Y + 1, PAL.green[4]);
    }
  }

  function paintClouds(L) {
    for (let i = 0; i < 7; i++) {
      const cx = 20 + h2(i, 1) * 520, cy = 24 + h2(i, 2) * 56, w = 22 + Math.pow(h2(i, 3), 1.5) * 60;
      for (let j = 0; j < 7; j++) {
        const bx = cx + (j - 3) * w * 0.16, by = cy - Math.sin((j / 6) * Math.PI) * w * 0.18;
        const r = w * (0.16 + Math.sin((j / 6) * Math.PI) * 0.12);
        L.ellipse(bx, by, r, r * 0.75, (x, y) => (y > cy + r * 0.2 ? PAL.blue[1] : y < by - r * 0.4 && x < bx ? 0xffffff : PAL.cream));
      }
      L.rect(cx - w * 0.5, cy, w, 3, PAL.blue[1]);
    }
  }

  function paintFar(L) {
    for (let x = 0; x < L.w; x++) {
      const top = Math.round(26 - 10 * Math.max(0, Math.sin(x * 0.012 + 0.5)) - 5 * Math.sin(x * 0.041) - (x > 330 ? (x - 330) * 0.04 : 0));
      for (let y = top; y < L.h; y++) L.put(x, y, y < top + 2 ? PAL.blue[2] : y > L.h - 8 ? PAL.blue[2] : PAL.blue[3]);
    }
  }

  function paintSea(L) {
    for (let y = 0; y < L.h; y++)
      for (let x = 0; x < L.w; x++) {
        const deep = y / L.h;
        let c = deep < 0.25 ? PAL.blue[3] : deep < 0.6 ? PAL.blue[4] : PAL.blue[5];
        if (Math.sin(x * 0.09 + y * 1.7) * Math.sin(x * 0.023 - y * 0.4) > 0.55 + deep * 0.3) c = deep < 0.4 ? PAL.blue[2] : PAL.blue[3];
        L.put(x, y, y === 0 ? PAL.blue[2] : c);
      }
  }

  const TREES = [
    { kind: 'olive', x: 395, seed: 1, size: 0.8, at: 0 },
    { kind: 'palm', x: 330, seed: 2, size: 0.85, at: 0.25 },
    { kind: 'fig', x: 560, seed: 3, size: 1.3, at: 0.1 },
    { kind: 'olive', x: 470, seed: 4, size: 1, at: 0.35 },
    { kind: 'palm', x: 625, seed: 5, size: 1, at: 0.5 },
    { kind: 'olive', x: 640, seed: 6, size: 0.7, at: 0.6 },
  ];
  const ANIMALS = [
    { kind: 'ox', x: 430, dir: 1, at: 0 }, { kind: 'sheep', x: 458, dir: -1, at: 0.15 }, { kind: 'sheep', x: 474, dir: 1, at: 0.3 },
    { kind: 'deer', x: 600, dir: -1, at: 0.2 }, { kind: 'lion', x: 505, dir: -1, at: 0.45, rest: true },
    { kind: 'rabbit', x: 404, dir: 1, at: 0.55 }, { kind: 'lizard', x: 372, dir: -1, at: 0.6, onRock: true },
  ];
  const PEOPLE_X = 536;

  function cameraFor(c, s) {
    if (!s.reached('1:9')) return 40;
    if (!s.reached('1:14')) return 130;
    if (!s.reached('1:20')) return 70;
    if (!s.reached('1:24')) return 0;
    if (c === '1:31') return 90;
    if (s.reached('2:1')) return 110;
    return 150;
  }

  D.scene({
    id: 'creation',
    textArea: 'top',
    verses: {
      '1:1': 'Darkness. Only the faintest stirring, before anything has a shape.',
      '1:2': 'A dark sea appears; a breath of light moves over the face of the waters, rippling them.',
      '1:3': 'Light breaks from above: honey-gold floods the sky and spills across the water.',
      '1:4': 'Darkness draws back to one side as the light is divided from it.',
      '1:5': 'Evening falls, night passes, and morning returns: the first day.',
      '1:6': 'Mist rises from the sea, lifting the upper waters away from the lower.',
      '1:7': 'The mist settles into clouds high above; open blue sky appears between.',
      '1:8': 'Another evening and morning pass over the open sky: the second day.',
      '1:9': 'The waters draw back and dry land rises out of the sea, water streaming from its slopes.',
      '1:10': 'The camera finds the new coast; the sea glitters below the hills.',
      '1:11': 'Grass spreads across the bare earth, and trees grow up from the ground.',
      '1:12': 'Flowers open and fruit ripens on the branches.',
      '1:13': 'Evening and morning over the green land: the third day.',
      '1:14': 'The sun appears in the sky for the first time.',
      '1:15': 'Sunbeams slant across the land and light the leaves.',
      '1:16': 'The sun sets; the moon rises and the stars come out.',
      '1:17': 'The stars brighten and fill the sky.',
      '1:18': 'Dawn returns: the night gives way to day.',
      '1:19': 'Morning settles: the fourth day.',
      '1:20': 'Fish leap from the water and the first birds lift into the sky.',
      '1:21': 'A great whale breaches far out at sea; more creatures fill the water and the air.',
      '1:22': 'Flocks multiply overhead and birds settle in the trees.',
      '1:23': 'Evening and morning pass over the living sea: the fifth day.',
      '1:24': 'On the land, animals appear one by one: cattle, sheep, deer, a lion, a rabbit, a lizard.',
      '1:25': 'The animals begin to move: walking, grazing, resting.',
      '1:26': 'A hush. Golden light gathers beneath the great fig tree.',
      '1:27': 'Within the light, a man and a woman are there.',
      '1:28': 'They raise their arms and look out over the sea, the sky and the living things.',
      '1:29': 'The man reaches up into the tree and gathers fruit to share.',
      '1:30': 'The animals graze on the green herbs around them.',
      '1:31': 'The whole world glows in golden evening light. It is very good.',
      '2:1': 'Night: the full host of heaven shines over the finished world.',
      '2:2': 'Dawn on the seventh day. Everything is still; the man and woman rest.',
      '2:3': 'The quiet morning lingers in warm light, blessed and set apart.',
    },

    setup(k) {
      const land = k.layer(WORLD_W, 150), grass = k.layer(WORLD_W, 150), flowers = k.layer(WORLD_W, 150);
      paintLand(land); paintGrass(grass); paintFlowers(flowers);
      const clouds = k.layer(560, 110); paintClouds(clouds);
      const far = k.layer(540, 40); paintFar(far);
      const sea = k.layer(620, 100); paintSea(sea);
      const fg = k.layer(720, 34);
      for (let i = 0; i < 90; i++) {
        const x = 420 + Math.floor(h2(i, 1) * 300), h = 6 + Math.floor(h2(i, 2) * 20);
        for (let j = 0; j < h; j++) fg.put(x + Math.round(Math.sin(j * 0.2 + i) * (j / h) * 2), 33 - j, j > h - 2 ? PAL.green[2] : PAL.green[5]);
        if (h2(i, 3) < 0.25) fg.put(x, 33 - h, i % 2 ? PAL.honey[1] : PAL.terra[0]);
      }
      const trees = TREES.map((tr) => Object.assign({ L: D.paintTree(k, tr.kind, tr.seed, tr.size) }, tr));
      // the first stars, then the whole host of heaven (1:17)
      const stars = D.makeStars(260, 520, 165), firstStars = stars.slice(0, 121);
      return { land, grass, flowers, clouds, far, sea, fg, trees, stars, firstStars };
    },

    frame(f, s, A) {
      const t = s.now, c = s.cur;
      const { night } = D.daylight(f, s, SKIES, skyName(s), HORIZON, 2.6);
      f.camera(s.track('cam', cameraFor(c, s), 7));

      const sk = f.at(0.04, { sky: true });
      // stars, then the host of heaven on the last night
      const starVis = s.p('1:16', 3) * night * (1 + s.p('1:17', 3) * 0.6);
      D.drawStars(f, t, s.reached('1:17') ? A.stars : A.firstStars, starVis);
      // sun and moon
      if (s.reached('1:14')) {
        const [sx, sy] = s.track('sun', SUN[skyName(s)] || SUN.day, 3);
        const sunP = s.p('1:14', 3);
        const r = 9;
        for (let y = -r - 14; y <= r + 14; y++)
          for (let x = -r - 14; x <= r + 14; x++) {
            const d = Math.hypot(x, y);
            if (d <= r) { if (sunP > bayer(x + 40, y + 40)) sk.put(sx + x, sy + y, d < r - 2 ? PAL.honey[0] : PAL.honey[1]); }
            else if (d < r + 14 && (1 - (d - r) / 14) * 0.5 * sunP > bayer(x + 40, y + 40)) f.blendSky(f.sx(sx + x, 0.04), sy + y, PAL.honey[1], 0.25);
          }
      }
      if (s.reached('1:16')) {
        const [mx, my] = s.track('moon', MOON[skyName(s)] || [380, 240], 3.5);
        for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) {
          const d = Math.hypot(x, y);
          if (d <= 7) sk.put(mx + x, my + y, x + y > 4 && d > 4 ? PAL.blue[1] : PAL.blue[0]);
        }
      }

      // clouds lift out of the sea mist and settle high
      const cloudP = s.p('1:6', 4);
      if (cloudP > 0) f.layer(A.clouds, 0.12, { y: lerp(90, 0, s.p('1:7', 5)), reveal: cloudP, seed: 3 });

      // birds high and far
      const birds = s.p('1:20', 3) + s.p('1:22', 3);
      if (birds > 0) {
        const P = f.at(0.5, { reveal: Math.min(1, birds) });
        const n = Math.round(6 + birds * 8);
        for (let i = 0; i < n; i++) {
          const x = ((t * (14 + (i % 4) * 3) + i * 47) % 760) - 60, y = 60 + Math.sin(t * 0.6 + i) * 8 + (i % 5) * 9;
          D.bird(P, x, y, { frame: t * 6 + i, color: PAL.wood[3] });
        }
      }

      // far hills rise with the land
      const landP = s.p('1:9', 6);
      if (landP > 0) f.layer(A.far, 0.3, { y: HORIZON - 34 + (1 - landP) * 40, clipBottom: HORIZON });

      // the deep
      const seaP = s.p('1:2', 3);
      if (seaP > 0) {
        f.layer(A.sea, 0.8, { y: HORIZON, reveal: seaP });
        f.water(-200, HORIZON, 900, 270, HORIZON, 0.8);
      }
      // the whale (1:21), breaching every so often far out to sea
      if (s.reached('1:21')) {
        const cyc = (s.since('1:21') % 11) / 3.2;
        if (cyc < 1) {
          const P = f.at(0.8), wx = 150 + cyc * 40, wy = HORIZON + 22 - Math.sin(cyc * Math.PI) * 16;
          const grey = PAL.blue[5], belly = PAL.blue[2];
          P.ellipse(wx, wy, 16, 5, grey);
          P.ellipse(wx + 4, wy + 2, 10, 2, belly);
          P.put(wx + 12, wy - 1, PAL.ink);
          P.poly([[wx - 15, wy], [wx - 24, wy - 6], [wx - 22, wy + 1], [wx - 25, wy + 6]], grey);
        }
      }
      // fish leaping (1:20 onward)
      if (s.reached('1:20')) {
        const P = f.at(0.8);
        for (let i = 0; i < 3 + Math.round(s.p('1:22') * 4); i++) {
          const period = 2.6 + (i % 3) * 0.9, ph = ((t + i * 1.13) % period) / 0.9;
          if (ph > 1) continue;
          const x = 40 + ((i * 53) % 230), y = HORIZON + 16 + (i % 4) * 14 - Math.sin(ph * Math.PI) * 9;
          const dir = i % 2 ? 1 : -1, cc = PAL.blue[1];
          P.put(x + ph * 10 * dir, y, cc); P.put(x + ph * 10 * dir - dir, y + (ph < 0.5 ? 1 : -1), cc); P.put(x + ph * 10 * dir - 2 * dir, y + (ph < 0.5 ? 1 : -1), PAL.blue[2]);
        }
      }

      // the land rises out of the sea
      if (landP > 0) {
        const rise = Math.round((1 - landP) * 110);
        const grow = s.p('1:11', 6), bloom = s.p('1:12', 4);
        f.layer(A.land, 1, { y: LAND_Y + rise });
        if (grow > 0) f.layer(A.grass, 1, { y: LAND_Y + rise, reveal: grow, seed: 11 });
        if (bloom > 0) f.layer(A.flowers, 1, { y: LAND_Y + rise, reveal: bloom, seed: 5 });
        for (const tr of A.trees) {
          const g = clamp(grow * 1.4 - tr.at, 0, 1);
          if (g <= 0) continue;
          const sway = Math.round(Math.sin(t * 0.8 + tr.seed) * 0.6);
          f.layer(tr.L, 1, { x: tr.x - tr.L.w / 2 + sway * (g > 0.99 ? 1 : 0), y: landTop(tr.x) + rise - tr.L.h + 2, grow: smooth(g) });
          if (bloom > 0 && tr.kind !== 'palm') {
            const P = f.at(1, { reveal: bloom });
            for (let i = 0; i < 9 * tr.size; i++)
              P.put(tr.x + (h2(tr.seed, i) - 0.5) * 34 * tr.size, landTop(tr.x) + rise - tr.L.h * 0.55 + (h2(i, tr.seed) - 0.5) * 16 * tr.size, tr.kind === 'olive' ? 0x4e5a3a : PAL.terra[1]);
          }
        }

        // animals
        const appear = s.p('1:24', 5), moving = s.reached('1:25'), grazing = s.reached('1:30'), resting = s.reached('2:2');
        if (appear > 0)
          for (const [i, a] of ANIMALS.entries()) {
            const r = clamp(appear * 1.6 - a.at, 0, 1);
            if (r <= 0) continue;
            const wander = moving && !resting && !a.rest ? Math.sin(t * 0.12 + i * 2) * 14 : 0;
            const walking = moving && !resting && !a.rest && Math.abs(Math.cos(t * 0.12 + i * 2)) > 0.35 && !(grazing && i % 2 === 0);
            const dir = moving && !a.rest ? (Math.cos(t * 0.12 + i * 2) >= 0 ? 1 : -1) : a.dir;
            const x = a.x + wander, y = (a.onRock ? 210 : landTop(Math.round(x)) + 6 + (i % 3) * 3) + rise;
            const pose = a.rest || (resting && D.SPRITES[a.kind].rest) ? (D.SPRITES[a.kind].rest ? 'rest' : null) : grazing && !walking && D.SPRITES[a.kind].graze ? 'graze' : null;
            D.creature(f.at(1, { reveal: r }), a.kind, Math.round(x), y, { dir, frame: walking ? t * 4 : 0, pose });
          }

        // the man and the woman
        const glow = s.p('1:26', 4) * (1 - s.p('1:28', 6) * 0.6);
        const gy = landTop(PEOPLE_X) + 4 + rise;
        if (glow > 0) f.light(PEOPLE_X + 5, gy - 14, 40 + glow * 50, glow * 1.1, 1);
        const made = s.p('1:27', 4);
        if (made > 0) {
          const P = f.at(1, { reveal: made });
          const blinkA = (t % 4.3) < 0.12, blinkB = ((t + 1.7) % 5.1) < 0.12, wind = Math.sin(t * 0.9);
          // they stand facing each other, the woman on the west side, the fig tree behind the man
          let a = { who: 'adam', dir: -1, blink: blinkA }, e = { who: 'eve', dir: 1, blink: blinkB, wind };
          if (c === '1:28') { a.pose = 'raise'; a.look = 'up'; e.look = 'up'; e.dir = s.vt % 6 < 3 ? -1 : 1; a.dir = 1; }
          else if (c === '1:29') {
            const v = s.vt;
            if (v < 2.5) { a.dir = 1; a.pose = 'reach'; a.hand = [6, -27]; a.look = 'up'; }
            else { a.hold = true; a.hand = [5, -15]; e.pose = 'reach'; e.hand = [5, -15]; e.smile = true; a.smile = true; }
          } else if (s.reached('1:31') && !s.reached('2:2')) { a.pose = 'sit'; e.pose = 'sit'; a.dir = -1; e.dir = -1; a.look = c === '2:1' ? 'up' : 'ahead'; e.look = a.look; }
          else if (s.reached('2:2')) { a.pose = 'sit'; e.pose = 'sit'; a.dir = -1; e.dir = -1; a.blink = c === '2:2' && (t % 7) < 3; e.blink = a.blink; }
          else if (c === '1:30') { a.look = 'down'; e.look = 'down'; }
          D.person(P, PEOPLE_X - 6, gy, e);
          D.person(P, PEOPLE_X + 6, gy, a);
        }
        if (grow > 0) f.layer(A.fg, 1.25, { x: 0, y: 270 - 34 + rise, reveal: grow, seed: 7 });
      }

      // the light, before there is a sun
      const lightP = s.p('1:3', 3) * (1 - s.p('1:14', 4));
      if (lightP > 0) f.light(240 + f.camX * 0.04, -30, 260, lightP * 0.5, 0.04);
      if (!s.reached('1:3') && s.reached('1:2')) f.light(240 + Math.sin(t * 0.25) * 140 + f.camX * 0.8, HORIZON - 2, 46, 0.5 * seaP, 0.8);
      f.warmColor = [1, 0.8, 0.52];
      f.haze = 0.1;
    },

    post(f, s, A) {
      const t = s.now, c = s.cur;
      // 1:2 the breath of light moving over the water, with a ripple trail
      const spirit = s.p('1:2', 3) * (1 - s.p('1:3', 2));
      if (spirit > 0) {
        const x = 240 + Math.sin(t * 0.25) * 140, y = HORIZON - 3;
        for (let i = 0; i < 18; i++) {
          const a = i / 18 * TAU + t, r = 3 + (i % 3) * 2;
          f.add(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.5, 0.5 * spirit, 0.42 * spirit, 0.28 * spirit);
        }
        for (let k = 1; k < 40; k++) {
          const tx = x - Math.cos(t * 0.25) * k * 3, w = 2 + k * 0.4;
          if (h2(k, Math.floor(t * 6)) < 0.6) for (let j = -w; j < w; j++) f.blend(tx + j, HORIZON + 2 + k * 0.6, [0.5, 0.48, 0.42], 0.25 * spirit * (1 - k / 40));
        }
      }
      // 1:3 rays of the first light; they soften as the sky forms
      const rays = s.p('1:3', 2) * (1 - s.p('1:6', 4)) * (c === '1:3' ? 1 : 0.5);
      if (rays > 0.01)
        for (let y = 0; y < 270; y += 1)
          for (let x = 0; x < 480; x++) {
            const a = Math.atan2(y + 30, x - 240), d = Math.hypot(x - 240, y + 30);
            const ray = Math.pow(Math.max(0, Math.sin(a * 11 + t * 0.12)), 6) * Math.max(0, 1 - d / 340);
            if (ray * rays > bayer(x, y)) f.blend(x, y, PAL.honey[0], 0.3);
          }
      // 1:4 darkness divided from the light, drawn back to the west
      const divide = s.track('divide', c === '1:4' ? 1 : 0, 2.5);
      if (divide > 0.01) {
        const edge = lerp(480, 150, divide);
        for (let y = 0; y < 270; y++)
          for (let x = 0; x < 480; x++) {
            const k = clamp((edge - x) / 120, 0, 1) * divide;
            if (k > bayer(x, y)) f.blend(x, y, [0.03, 0.03, 0.06], 0.8);
          }
      }
      // 1:6-1:7 mist rising from the sea into the sky
      const mist = s.track('mist', c === '1:6' || c === '1:7' ? 1 : 0, 2);
      if (mist > 0.01) D.particles(t, 0.05, 6, (i, age, k) => {
        const x = (h2(i, 1) * 560 - 40) - f.camX * 0.5, y = HORIZON - age * 22;
        f.puff(x + Math.sin(age + i) * 3, y, 2 + age * 1.6, (1 - k) * 0.5 * mist, PAL.blue[0]);
      });
      // 1:9 water streaming down the rising land
      const stream = s.track('stream', c === '1:9' ? 1 : 0, 1.5);
      if (stream > 0.01) D.particles(t, 0.01, 0.8, (i, age) => {
        const wx = 300 + h2(i, 2) * 300, sx = f.sx(wx, 1), top = landTop(wx) + Math.round((1 - s.p('1:9', 6)) * 110);
        f.blend(sx, top + age * 60, PAL.blue[1], 0.6 * stream);
      });
      // glints on the sea once it has a shore
      const glint = s.p('1:10', 3);
      if (glint > 0)
        for (let i = 0; i < 50; i++) {
          const x = h2(i, 70) * 480, y = HORIZON + 3 + Math.pow(h2(i, 71), 1.6) * 90;
          if (Math.sin(t * 1.8 + i * 2.1) > 0.75 && f.warmAt(x, y) >= 0) f.blend(x, y, PAL.honey[0], 0.5 * glint);
        }
      // 1:15 sunbeams across the land
      const beams = s.track('beams', c === '1:15' ? 1 : 0, 2.5);
      if (beams > 0.01)
        for (let y = 0; y < 270; y++)
          for (let x = 0; x < 480; x++) {
            const band = Math.sin((x * 0.6 + y) * 0.05 + t * 0.2);
            if (band > 0.82 && beams * 0.55 > bayer(x, y)) f.blend(x, y, PAL.honey[0], 0.22);
          }
      // dust and seeds drifting in the daylight
      const daylight = clamp((f.ambient[0] - 0.6) * 2.5, 0, 1) * s.p('1:11', 3);
      for (let i = 0; i < 36 && daylight > 0; i++) {
        const x = (h2(i, 1) * 520 + t * (3 + h2(i, 2) * 5)) % 520 - 20, y = 110 + h2(i, 3) * 140 + Math.sin(t * 0.7 + i) * 6;
        if (Math.sin(t * 1.3 + i * 1.9) > 0.2) f.add(x, y, 0.22 * daylight, 0.18 * daylight, 0.08 * daylight);
      }
      // 1:26 motes of light settling where the people will be
      const gather = s.track('gather', c === '1:26' || c === '1:27' ? 1 : 0, 2);
      if (gather > 0.01) {
        const gx = f.sx(PEOPLE_X, 1), gy = landTop(PEOPLE_X) - 10;
        D.particles(t, 0.06, 3, (i, age, k) => {
          const a = h2(i, 5) * TAU, r = (1 - k) * 40;
          f.add(gx + Math.cos(a) * r, gy + Math.sin(a) * r * 0.6 - (1 - k) * 10, 0.6 * gather * k, 0.5 * gather * k, 0.25 * gather * k);
        });
      }
    },
  });
})(globalThis.Diorama);
