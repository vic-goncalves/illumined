// Genesis 3. The same garden, closer: the fig grove on the west, the tree of knowledge in the midst,
// the tree of life glowing farther off, and the garden's east edge where it gives way to bare ground.
// Golden afternoon darkens to night as the story goes from the serpent's question to the flaming sword.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, smooth, rgb, TAU } = D;
  const WORLD_W = 680;
  const GROUND = 198;
  const FEET = 242;
  const EDGE = 552; // where the garden ends and the bare ground begins

  const SKIES = {
    golden: { cols: [0x6a8ac0, 0xa8b4c8, 0xe8c89a, 0xf6d488, 0xfff0c8], amb: [1, 0.9, 0.78] },
    shadow: { cols: [0x5a6a98, 0x8a8aa8, 0xc0a894, 0xd4b896, 0xe2cca8], amb: [0.82, 0.8, 0.84] },
    cool: { cols: [0x4a5288, 0x8a7a9a, 0xd89a78, 0xf0b878, 0xf8d898], amb: [0.86, 0.72, 0.66] },
    dusk: { cols: [0x2a3060, 0x504670, 0x8e6676, 0xbc8270, 0xd89c74], amb: [0.6, 0.52, 0.6] },
    tender: { cols: [0x34386a, 0x6a5878, 0xb87a70, 0xe0a070, 0xf0c080], amb: [0.74, 0.62, 0.6] },
    twilight: { cols: [0x141a3a, 0x262a52, 0x4a4068, 0x7a5a70, 0x9a7070], amb: [0.42, 0.42, 0.56] },
    night: { cols: [0x070a1a, 0x0e1430, 0x18224a, 0x24305a, 0x323e68], amb: [0.38, 0.4, 0.6] },
  };
  function skyName(s) {
    if (!s.reached('3:7')) return 'golden';
    if (s.is('3:7')) return 'shadow';
    if (!s.reached('3:14')) return 'cool';
    if (!s.reached('3:20')) return 'dusk';
    if (!s.reached('3:22')) return 'tender';
    if (s.is('3:22')) return 'twilight';
    return 'night';
  }
  const SUN = { golden: [430, 70], shadow: [430, 84], cool: [470, 138], dusk: [520, 192], tender: [520, 200], twilight: [520, 260], night: [520, 280] };

  const KNOW = { x: 392, base: 236, size: 1.7, seed: 22 };
  const LIFE = { x: 250, base: 208, size: 0.95, seed: 21 }; // farther off, on a slower parallax layer
  const GROVE = [
    { kind: 'olive', x: 56, base: 222, size: 0.9, seed: 31 },
    { kind: 'fig', x: 128, base: 230, size: 1.2, seed: 32 },
    { kind: 'fig', x: 196, base: 236, size: 1.0, seed: 33 },
    { kind: 'olive', x: 470, base: 220, size: 0.8, seed: 34 },
    { kind: 'palm', x: 522, base: 226, size: 0.95, seed: 35 },
  ];
  const CHERUBIM = [574, 616];

  function cameraFor(s) {
    if (!s.reached('3:7')) return 160;
    if (s.is('3:7')) return 150;
    if (!s.reached('3:14')) return 60;
    if (!s.reached('3:16')) return 140;
    if (!s.reached('3:22')) return 80;
    if (s.is('3:22')) return 40;
    return 200;
  }

  // Where the man (a) and the woman (e) are at each verse, and how they hold themselves.
  function peopleFor(s) {
    const c = s.cur, v = s.vt;
    const wear = !s.reached('3:7') ? null : s.reached('3:21') ? 'skins' : 'fig';
    const a = { x: 300, dir: 1, wear }, e = { x: 350, dir: 1, look: 'up', wear };
    switch (c) {
      case '3:1': break;
      case '3:2': Object.assign(e, { x: 354, hand: [7, -24] }); break;
      case '3:3': Object.assign(e, { x: 342, look: 'up' }); break;
      case '3:4': Object.assign(e, { x: 342, look: 'ahead' }); a.dir = 1; break;
      case '3:5': Object.assign(e, { x: 360, look: 'up' }); Object.assign(a, { x: 312, look: 'up' }); break;
      case '3:6':
        a.x = 324;
        if (v < 2.5) Object.assign(e, { pose: 'reach', hand: [6, -30] });
        else if (v < 4.5) Object.assign(e, { hold: true, hand: [3, -21], look: 'ahead' });
        else {
          Object.assign(e, { dir: -1, hold: v < 6, hand: [5, -15], look: 'ahead' });
          Object.assign(a, { hand: [5, -15], hold: v >= 6, look: 'down' });
          if (v >= 7.5) a.hand = [3, -21];
        }
        break;
      case '3:7':
        Object.assign(a, { x: 324, dir: -1, look: 'down' }); Object.assign(e, { dir: 1, look: 'down' });
        a.wearReveal = e.wearReveal = D.window(v, 2, 2.5);
        break;
      case '3:8': Object.assign(a, { x: 196, pose: 'kneel', dir: 1 }); Object.assign(e, { x: 214, pose: 'kneel', dir: -1, look: 'down' }); break;
      case '3:9': Object.assign(a, { x: 196, pose: 'kneel', dir: 1, look: 'up' }); Object.assign(e, { x: 214, pose: 'kneel', dir: -1, look: 'down' }); break;
      case '3:10': case '3:11': Object.assign(a, { x: 196, dir: 1, look: 'down' }); Object.assign(e, { x: 214, pose: 'kneel', dir: -1, look: 'down' }); break;
      case '3:12': Object.assign(a, { x: 196, dir: 1, hand: [7, -19] }); Object.assign(e, { x: 214, pose: 'kneel', dir: -1, look: 'down' }); break;
      case '3:13': Object.assign(a, { x: 196, dir: 1, look: 'down' }); Object.assign(e, { x: 214, dir: 1, hand: [7, -20], look: 'ahead' }); break;
      case '3:14': Object.assign(a, { x: 196, dir: 1, look: 'down' }); Object.assign(e, { x: 214, dir: 1, look: 'down' }); break;
      case '3:15': Object.assign(a, { x: 190, dir: 1, look: 'down' }); Object.assign(e, { x: 204, dir: 1, look: 'down' }); break;
      case '3:16': Object.assign(a, { x: 190, dir: 1, look: 'down' }); Object.assign(e, { x: 214, pose: 'kneel', dir: -1, look: 'down' }); break;
      case '3:17': case '3:18': Object.assign(a, { x: 190, dir: 1, look: 'down' }); Object.assign(e, { x: 214, pose: 'kneel', dir: -1, look: 'down' }); break;
      case '3:19': Object.assign(a, { x: 190, pose: 'kneel', dir: 1, look: 'down', hand: [5, -7] }); Object.assign(e, { x: 214, pose: 'kneel', dir: -1, look: 'down' }); break;
      case '3:20': Object.assign(a, { x: 196, dir: 1, hand: [5, -16] }); Object.assign(e, { x: 210, dir: -1, look: 'up' }); break;
      case '3:21': Object.assign(a, { x: 196, dir: 1 }); Object.assign(e, { x: 210, dir: -1, look: 'ahead' }); a.wearReveal = e.wearReveal = D.window(v, 1, 3); break;
      case '3:22': Object.assign(a, { x: 196, dir: -1, look: 'up' }); Object.assign(e, { x: 210, dir: -1, look: 'up' }); break;
      case '3:23': Object.assign(a, { x: 604, dir: 1, look: 'down' }); Object.assign(e, { x: 590, dir: 1, look: 'down' }); break;
      case '3:24': Object.assign(a, { x: 656, dir: -1, look: 'ahead' }); Object.assign(e, { x: 644, dir: -1, look: 'ahead' }); break;
    }
    if (s.reached('3:21') && !s.is('3:21')) a.wearReveal = e.wearReveal = 1;
    return { a, e };
  }

  // The serpent: draped in the tree until it is cursed, then on its belly in the dust.
  function serpentAt(s) {
    if (!s.reached('3:14')) return { tree: true };
    if (s.is('3:14')) return { x: 372 - Math.min(40, s.vt * 6), fall: D.window(s.vt, 0, 1.2) };
    if (s.is('3:15')) return { x: s.vt < 3.5 ? 330 - Math.min(100, s.vt * 30) : 230 + (s.vt - 3.5) * 22 };
    return { x: 470, hidden: true };
  }

  // Grass up to the garden's east edge, then dry ground; the garden's flowers scattered through it.
  function paintGround(L) {
    D.paintTerrain(L, 'grass', GROUND - 2, GROUND, {
      color(x, wy, d, n) {
        const bare = clamp((x - EDGE + (vnoise(x * 0.1, wy * 0.2, 3) - 0.5) * 30) / 40, 0, 1);
        if (bare > bayer(x, wy)) return n > 0.6 ? PAL.terra[1] : n > 0.35 ? PAL.terra[2] : PAL.terra[3];
      },
    });
    const fcols = [PAL.honey[1], PAL.terra[0], PAL.cream, 0xc8a0d8, 0xe88a8a];
    for (let i = 0; i < 240; i++) {
      const x = Math.floor(h2(i, 9) * (EDGE - 20)), y = 4 + Math.floor(Math.pow(h2(i, 10), 0.9) * 66);
      L.put(x, y, fcols[i % fcols.length]);
    }
  }

  // Bushes in front of the fig grove: the place where they hide.
  function paintThicket(L) {
    for (const [x, rx, ry] of [[170, 30, 15], [214, 24, 13], [246, 16, 9], [120, 22, 12]])
      L.ellipse(x, 30 - ry * 0.3, rx, ry, (px, py) => {
        const n = vnoise(px * 0.35, py * 0.35, x) + bayer(px, py) * 0.2;
        return py < 30 - ry && n > 0.55 ? PAL.green[2] : n > 0.6 ? PAL.green[3] : n > 0.32 ? PAL.green[4] : PAL.green[5];
      });
    for (let i = 0; i < 14; i++) L.put(110 + h2(i, 3) * 150, 16 + h2(i, 4) * 14, i % 2 ? 0x6a3a5a : PAL.terra[1]); // ripe figs
  }

  function drawSerpent(P, s, t) {
    // olive-gold with dark bands, so it reads against the leaves
    const body = 0xb09a3a, dark = 0x4a3e1a, belly = PAL.cream, mark = 0x6a5a22;
    const sp = serpentAt(s);
    if (sp.hidden) return;
    if (sp.tree) {
      // along the underside of the canopy, its head hanging down beside the woman's
      const lean = s.track('lean', s.reached('3:4') && !s.reached('3:7') ? 1 : 0, 1.5);
      const pts = [];
      for (let i = 0; i <= 36; i++) {
        const k = i / 36;
        const x = 404 - i * 1.1 - (k > 0.75 ? (k - 0.75) * lean * 24 : 0);
        const y = 204 + Math.sin(i * 0.55 + t * 1.4) * 1.4 + (k > 0.6 ? (k - 0.6) * (28 + lean * 14) : 0);
        pts.push([x, y]);
      }
      pts.forEach(([x, y], i) => { P.put(x, y, i % 5 === 0 ? mark : body); P.put(x, y + 1, i % 5 === 2 ? dark : belly); });
      const [hx, hy] = pts[pts.length - 1];
      const sway = Math.sin(t * 1.2) * 1.5;
      P.ellipse(hx - 1 + sway, hy + 2, 2.4, 1.7, body);
      P.put(hx - 2 + sway, hy + 1, PAL.honey[0]);
      if (Math.sin(t * 4.3) > 0.7) { P.put(hx - 4 + sway, hy + 3, 0xc23a2a); P.put(hx - 5 + sway, hy + 4, 0xc23a2a); }
      return;
    }
    // on the ground, moving through the dust; a little dusty itself now
    const dusty = (c) => D.mixc(c, PAL.terra[2], 0.35);
    const y0 = lerp(204, FEET + 1, sp.fall === undefined ? 1 : smooth(sp.fall));
    const dir = s.is('3:15') && s.vt >= 3.5 ? 1 : -1;
    for (let i = 0; i < 30; i++) {
      const x = sp.x - dir * i, y = y0 - 1 + Math.round(Math.sin(i * 0.6 - t * 6 * dir) * 1.2);
      P.put(x, y, dusty(i % 5 === 0 ? mark : body)); P.put(x, y + 1, dusty(dark));
    }
    P.ellipse(sp.x + dir * 1.5, y0 - 1, 2.2, 1.4, dusty(body));
    P.put(sp.x + dir * 2, y0 - 2, PAL.honey[0]);
  }

  function drawCherub(P, x, t, k) {
    const base = FEET - 2, c = [1, 0.96, 0.84], wing = [0.95, 0.85, 0.6];
    for (let y = base - 30; y <= base; y++) {
      const w = y > base - 22 ? 2 + (y - base + 22) * 0.12 : 2;
      for (let dx = -w; dx <= w; dx++) P.glow(x + dx, y, c, k * (0.65 + 0.35 * (1 - Math.abs(dx) / (w + 1))));
    }
    for (let y = -3; y <= 3; y++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + y * y <= 9) P.glow(x + dx, base - 34 + y, c, k);
    // wings rising and folding slowly behind the body
    const lift = Math.sin(t * 1.4 + x) * 3;
    for (const side of [-1, 1])
      for (let i = 0; i < 18; i++) {
        const wx = x + side * (3 + i * 0.9), wy = base - 26 - i * 0.9 - lift * (i / 18) + (i > 12 ? (i - 12) * 1.6 : 0);
        for (let j = 0; j < 7 - i / 4; j++) P.glow(wx, wy + j, wing, k * (0.95 - i / 36));
      }
  }

  D.scene({
    id: 'fall',
    textArea: 'top',
    verses: {
      '3:1': 'Afternoon under the tree in the midst of the garden. A serpent lies along a low branch, its head turned toward the woman.',
      '3:2': 'She steps closer and answers it, gesturing up at the trees.',
      '3:3': 'She steps back from the fruit glinting above her, hands at her sides.',
      '3:4': 'The serpent slides lower, its head close to hers.',
      '3:5': 'The fruit glows in the light. She moves toward it, and the man comes nearer.',
      '3:6': 'She reaches up, takes the fruit and eats, then turns and gives it to the man beside her, and he eats.',
      '3:7': 'The light dims. They look down at themselves, and fig leaves cover them.',
      '3:8': 'In the cool of the day a wind moves through the garden, and with it a presence of light. They hide among the fig bushes.',
      '3:9': 'The light comes near the thicket. The man looks up.',
      '3:10': 'He stands, head bowed.',
      '3:11': 'He stays still, looking at the ground.',
      '3:12': 'He points to the woman.',
      '3:13': 'She rises and points toward the serpent in the tree.',
      '3:14': 'The serpent falls from the branch to the ground and crawls away through the dust.',
      '3:15': 'It slides past the woman’s heel; she steps back, and it turns away.',
      '3:16': 'The woman kneels, head bowed.',
      '3:17': 'Around the man the ground darkens.',
      '3:18': 'Thorns and thistles push up out of the earth at his feet.',
      '3:19': 'He kneels; dust runs through his fingers back to the ground.',
      '3:20': 'He turns to the woman and reaches toward her. She looks up at him.',
      '3:21': 'Warm light surrounds them, and they are clothed in coats of skins.',
      '3:22': 'Twilight. Far off, the tree of life glows; both of them look toward it.',
      '3:23': 'Night falls as they walk east, out of the garden, onto bare ground.',
      '3:24': 'At the garden’s edge stand cherubim with a flaming sword turning every way. Outside, the man and woman look back.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 74); paintGround(ground);
      const farHills = k.layer(600, 44); D.paintHills(farHills, true, { phase: 2, ripple: 0.04 });
      const hills = k.layer(660, 40);
      D.paintHills(hills, false, { phase: 1, ripple: 0.07, height: 24, color: (x, y) => (x > EDGE * 0.6 + 40 ? (vnoise(x * 0.08, y * 0.2, 6) > 0.55 ? PAL.terra[1] : PAL.terra[2]) : vnoise(x * 0.08, y * 0.2, 5) > 0.55 ? PAL.green[3] : PAL.green[4]) });
      const thicket = k.layer(300, 34); paintThicket(thicket);
      const grove = GROVE.map((g) => Object.assign({ L: D.paintTree(k, g.kind, g.seed, g.size) }, g));
      const know = Object.assign({ L: D.paintTree(k, 'fig', KNOW.seed, KNOW.size, D.SACRED_LEAVES.knowledge) }, KNOW);
      const life = Object.assign({ L: D.paintTree(k, 'fig', LIFE.seed, LIFE.size, D.SACRED_LEAVES.life) }, LIFE);
      const stars = D.makeStars(220, 540, 170);
      const thorns = [];
      for (let i = 0; i < 28; i++) thorns.push({ x: 140 + h2(i, 41) * 110, y: FEET + 2 + h2(i, 42) * 20, h: 8 + h2(i, 43) * 12, at: h2(i, 44) * 0.6, thistle: i % 3 === 0 });
      return { ground, farHills, hills, thicket, grove, know, life, stars, thorns, prev: {} };
    },

    frame(f, s, A) {
      const t = s.now;
      const { night } = D.daylight(f, s, SKIES, skyName(s), GROUND, 3);
      f.camera(s.track('cam', cameraFor(s), 7));
      f.haze = 0.1;

      const [sx, sy] = s.track('sun', SUN[skyName(s)], 4);
      D.drawSun(f, sx, sy);
      D.drawStars(f, t, A.stars, night);

      f.layer(A.farHills, 0.3, { y: GROUND - 40 });
      f.layer(A.hills, 0.6, { y: GROUND - 30 });
      // the tree of life, farther into the garden, its fruit glowing brighter as night comes
      f.layer(A.life.L, 0.8, { x: LIFE.x - A.life.L.w / 2, y: LIFE.base - A.life.L.h + 2 });
      const lifeGlow = 0.5 + night * 0.6 + s.p('3:22', 3) * 0.6;
      const LP = f.at(0.8);
      for (let i = 0; i < 12; i++) {
        const a = h2(i, 30) * TAU, r = Math.sqrt(h2(i, 31)) * 14;
        LP.glow(LIFE.x + Math.cos(a) * r * 1.2, LIFE.base - 34 + Math.sin(a) * r * 0.55, i % 3 ? PAL.honey[1] : PAL.honey[0], lifeGlow * (0.75 + 0.25 * Math.sin(t * 1.6 + i)));
      }
      f.light(LIFE.x, LIFE.base - 32, 40 + s.p('3:22', 3) * 40, 0.25 * lifeGlow, 0.8);

      f.layer(A.ground, 1, { y: GROUND - 2 });
      // the wind of the cool of the day stirs every tree
      const wind = s.track('wind', s.reached('3:8') && !s.reached('3:14') ? 1 : 0.3, 3);
      for (const g of A.grove) f.layer(g.L, 1, { x: g.x - g.L.w / 2 + Math.round(Math.sin(t * (0.8 + wind) + g.seed) * wind * 1.2), y: g.base - g.L.h + 2 });
      f.layer(A.know.L, 1, { x: KNOW.x - A.know.L.w / 2 + Math.round(Math.sin(t * 0.7 + 3) * wind), y: KNOW.base - A.know.L.h + 2 });
      const P = f.at(1);
      const glint = s.track('glint', ['3:3', '3:5', '3:6'].includes(s.cur) ? 1 : 0, 1.5);
      if (glint > 0.01) f.light(KNOW.x - 18, KNOW.base - 50, 30, 0.8 * glint * (0.85 + 0.15 * Math.sin(t * 2)), 1);
      for (let i = 0; i < 14; i++) {
        const a = h2(i, 40) * TAU, r = Math.sqrt(h2(i, 41)) * 30;
        if (s.is('3:6') && i === 3 && s.vt > 2.2) continue; // the fruit she takes
        P.put(KNOW.x + Math.cos(a) * r * 1.1, KNOW.base - 56 + Math.sin(a) * r * 0.5, i % 2 ? PAL.terra[1] : 0xc8402a);
      }

      // thorns and thistles (3:18) stay in the ground from then on
      const thorn = s.p('3:18', 5);
      if (thorn > 0)
        for (const th of A.thorns) {
          const g = smooth(clamp(thorn * 1.6 - th.at, 0, 1)), h = Math.round(th.h * g);
          for (let j = 0; j < h; j++) {
            P.put(th.x + Math.round(Math.sin(j * 0.9) * 0.6), th.y - j, PAL.wood[3]);
            if (j > 1 && j % 2 === 0) P.put(th.x + (j % 4 ? 1 : -1), th.y - j, PAL.wood[2]);
          }
          if (th.thistle && h > 3) { P.put(th.x, th.y - h - 1, 0x9a6ab0); P.put(th.x - 1, th.y - h, 0x9a6ab0); P.put(th.x + 1, th.y - h, 0x7a4a90); }
        }

      // the serpent, the people (nearer ones drawn last), and the cherubim
      drawSerpent(P.as('serpent'), s, t);
      const { a, e } = peopleFor(s);
      for (const [key, who, want] of [['e', 'eve', e], ['a', 'adam', a]]) {
        const { x, walking } = D.walk(s, A.prev, key, want.x);
        const opts = Object.assign({}, want, {
          who, pose: walking ? 'walk' : want.pose || 'stand', frame: t * 4 + (key === 'e' ? 1 : 0), dir: walking ? Math.sign(want.x - x) || want.dir : want.dir,
          blink: ((t + (key === 'e' ? 1.7 : 0)) % 4.3) < 0.12, wind: Math.sin(t * 0.9) * (0.5 + wind),
        });
        D.person(P, Math.round(x), FEET, opts);
      }
      // the thicket stands in front of them, so kneeling behind it hides them
      f.layer(A.thicket, 1, { y: FEET - 24 });

      const guard = s.p('3:24', 3);
      if (guard > 0) {
        const G = f.at(1, { reveal: guard });
        for (const x of CHERUBIM) { drawCherub(G.as('cherub'), x, t, 1); f.light(x, FEET - 18, 60, 0.6 * guard, 1); }
        // the flaming sword, turning every way between them
        const cx = (CHERUBIM[0] + CHERUBIM[1]) / 2, cy = FEET - 22, ang = t * 2.4;
        for (let i = -15; i <= 15; i++) {
          const x = cx + Math.cos(ang) * i, y = cy + Math.sin(ang) * i * 0.55;
          G.glow(x, y, Math.abs(i) < 9 ? [1, 0.95, 0.7] : [1, 0.55, 0.15], 1);
          if (h2(i, Math.floor(t * 20)) < 0.5) G.glow(x, y - 1, [1, 0.45, 0.1], 0.9);
        }
        f.light(cx, cy, 110, 1.2 * guard, 1);
      }

      // the presence of the LORD God, as moving light: never a figure
      const voice = s.track('voice', s.reached('3:8') && !s.reached('3:22') ? 1 : 0, 2.5);
      if (voice > 0.01) {
        const vx = s.is('3:8') ? lerp(-20, 250, D.window(s.vt, 0, 9)) : s.reached('3:20') ? 222 : 262;
        const x = s.track('voiceX', vx, 1.2);
        f.light(x, FEET - 30, 80, voice * (s.reached('3:20') ? 1 : 0.7), 1);
        A.voiceX = x;
      }
      A.voice = voice;
    },

    post(f, s, A) {
      const t = s.now, c = s.cur;
      // light around the presence: motes, and a shaft from above while it speaks
      if (A.voice > 0.01) {
        const vx = f.sx(A.voiceX, 1);
        for (let i = 0; i < 26; i++) {
          const a = t * 0.6 + i * 0.7, r = 8 + (i % 5) * 7;
          if (Math.sin(t * 2 + i) > 0) f.add(vx + Math.cos(a) * r, FEET - 32 + Math.sin(a * 1.3) * r * 0.7, 0.5 * A.voice, 0.42 * A.voice, 0.2 * A.voice);
        }
        const shaft = s.track('shaft', s.reached('3:9') && !s.reached('3:20') ? 1 : 0, 2);
        if (shaft > 0.01)
          for (let y = 0; y < FEET; y++) {
            const half = 7 + y * 0.05;
            for (let x = Math.round(vx - half); x <= vx + half; x++) {
              const k = (1 - Math.abs(x - vx) / half) * shaft * 0.7;
              if (k > bayer(x, y)) f.blend(x, y, PAL.honey[0], 0.22);
            }
          }
      }
      // the wind of the cool of the day carries leaves across
      const leaves = s.track('leaves', s.reached('3:8') && !s.reached('3:14') ? 1 : 0, 2);
      for (let i = 0; i < 24 && leaves > 0.01; i++) {
        const x = ((h2(i, 1) * 560 + t * (30 + h2(i, 2) * 30)) % 560) - 40, y = 120 + h2(i, 3) * 140 + Math.sin(t * 2 + i) * 8;
        f.blend(x, y, i % 3 ? PAL.green[3] : PAL.honey[2], 0.8 * leaves); f.blend(x + 1, y, PAL.green[4], 0.6 * leaves);
      }
      // the cursed ground darkens around the man
      const curse = s.track('curse', s.reached('3:17') && !s.reached('3:20') ? 1 : 0, 2.5);
      if (curse > 0.01) {
        const cx = f.sx(190, 1);
        for (let y = FEET - 6; y < 270; y++)
          for (let x = cx - 90; x < cx + 90; x++) {
            const d = Math.hypot((x - cx) / 90, (y - FEET - 8) / 28);
            if (d < 1 && (1 - d) * curse * 0.85 > bayer(x, y)) f.blend(x, y, [0.18, 0.12, 0.1], 0.35);
          }
      }
      // dust falling from his hand (3:19)
      if (c === '3:19' && s.vt > 1.5)
        D.particles(t, 0.05, 1.4, (i, age) => {
          const hx = f.sx(190, 1) + 5 + (h2(i, 1) - 0.5) * 3, hy = FEET - 7 + age * age * 16;
          if (hy < FEET + 2) f.blend(hx + Math.sin(age * 6 + i) * 1.5, hy, PAL.terra[0], 0.8);
        });
      // warmth around them as they are clothed (3:21)
      const warmth = s.track('warmth', c === '3:21' ? 1 : 0, 2);
      if (warmth > 0.01) {
        const cx = f.sx(203, 1);
        D.particles(t, 0.06, 2.5, (i, age, k) => {
          const a = h2(i, 5) * TAU, r = 6 + k * 26;
          f.add(cx + Math.cos(a) * r, FEET - 14 + Math.sin(a) * r * 0.6 - k * 10, 0.5 * warmth * (1 - k), 0.4 * warmth * (1 - k), 0.18 * warmth * (1 - k));
        });
      }
      // sparks from the turning sword
      const guard = s.p('3:24', 3);
      if (guard > 0) {
        const cx = f.sx((CHERUBIM[0] + CHERUBIM[1]) / 2, 1);
        D.particles(t, 0.03, 1.2, (i, age, k) => {
          const a = h2(i, 7) * TAU;
          f.add(cx + Math.cos(a) * (4 + age * 18), FEET - 22 + Math.sin(a) * 6 - age * 22, guard * (1 - k), guard * 0.55 * (1 - k), guard * 0.15 * (1 - k));
        });
      }
    },
  });
})(globalThis.Diorama);
