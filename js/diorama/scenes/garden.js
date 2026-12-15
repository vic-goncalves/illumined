// Genesis 2:4-25. A plain of baked red clay under a white sky; mist comes up and wets it; a man is shaped
// out of the clay itself and breathed into. Then the garden grows until it has closed over his head:
// trunks like pillars, a roof of leaves, light coming down between. From above, one river leaves the
// trees and parts into four across the whole country. Back inside he tends and keeps it, sees the two
// trees, names the beasts at a pool, sleeps beneath the tree of life, and wakes to her.
// Its own: an indoors made of plants. After the bare clay there is no horizon again until the river is
// seen from the air; everything is green light, trunks, hanging leaves and still water.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, noise1, bayer, clamp, lerp, smooth, TAU } = D;
  const MAN = 262, BANK = 232; // where he is formed, and the row his feet stand on
  const LIFE = 250, KNOW = 560; // the two trees, along the grove
  const POOL = 196;

  const SKIES = {
    baked: { cols: [0xa8bccc, 0xd4d8d0, 0xf0e4c8, 0xfcecc8, 0xfff2d4], amb: [1.12, 1.04, 0.92] },
    white: { cols: [0xd0d0c4, 0xf0e8d0, 0xfff4d8, 0xfff8e4, 0xfffbee], amb: [1.26, 1.14, 0.96] },
    mist: { cols: [0x90a8bc, 0xb4c4cc, 0xd0d8d4, 0xe4e4d8, 0xf0ead8], amb: [0.82, 0.86, 0.94] },
    breath: { cols: [0x6484ac, 0x9cb4c8, 0xdcd8c0, 0xf8dca4, 0xfff0c8], amb: [0.98, 0.9, 0.8] },
    leaf: { cols: [0x8cc070, 0xb4d884, 0xd8ec9c, 0xf0f8b8, 0xfcfcd0], amb: [1.0, 1.02, 0.86] },
    high: { cols: [0x4c80c0, 0x7ca8d4, 0xb0d0e4, 0xdce6dc, 0xf8ecc8], amb: [1.12, 1.06, 0.96] },
    hush: { cols: [0x4c7c84, 0x6c989c, 0x8cb4ac, 0xacc8b8, 0xc4d4c0], amb: [0.62, 0.76, 0.84] },
    evening: { cols: [0xb47848, 0xe09c54, 0xf4bc68, 0xffd888, 0xffe8a8], amb: [1.0, 0.8, 0.6] },
    deep: { cols: [0x101c38, 0x182848, 0x203858, 0x2c4868, 0x385874], amb: [0.38, 0.48, 0.66] },
    dawn: { cols: [0xd89c94, 0xf0b8a0, 0xfcd4b0, 0xffe8c4, 0xfff4dc], amb: [1.02, 0.86, 0.8] },
    joy: { cols: [0xf0c070, 0xfcd888, 0xffeca8, 0xfff6c8, 0xfffbe0], amb: [1.14, 1.0, 0.8] },
  };
  const num = (ref) => Number(ref.split(':')[1]);
  function skyName(n, v) {
    if (n === 4) return 'baked';
    if (n === 5) return 'white';
    if (n === 6) return 'mist';
    if (n === 7) return v < 4 ? 'mist' : 'breath';
    if (n >= 10 && n <= 14) return 'high';
    if (n === 17) return 'hush';
    if (n <= 16) return 'leaf';
    if (n <= 20) return 'evening';
    if (n === 21) return v < 0.3 ? 'evening' : 'deep';
    return n === 22 ? 'dawn' : 'joy';
  }
  const placeOf = (n) => (n <= 8 ? 'clay' : n >= 10 && n <= 14 ? 'above' : n >= 18 && n <= 20 ? 'pool' : 'grove');

  // The country from the air. Each river is a path from the garden's trees out toward the reader:
  // points [x, y], widening as it comes near.
  const SPRING = [232, 112];
  const RIVERS = [
    ['2:11', [SPRING, [204, 116], [150, 124], [112, 140], [40, 150], [-30, 172]]], // Pison, round Havilah
    ['2:13', [SPRING, [216, 128], [226, 146], [174, 170], [150, 206], [70, 240], [40, 290]]], // Gihon, round Ethiopia
    ['2:14', [SPRING, [252, 126], [262, 146], [310, 168], [296, 204], [344, 240], [350, 290]]], // Hiddekel
    ['2:14', [SPRING, [268, 114], [320, 122], [366, 134], [420, 146], [448, 170], [520, 190]]], // Euphrates
  ];
  function paintCountry(k) {
    const L = k.layer(480, 210), top = 60, rivers = [];
    const G = [0xb8c890, 0x98b870, 0x789c54, 0x5c8448, 0x44683c], SAND = [0xe8d0a0, 0xdcb880, 0xc49864, 0xa47850, 0x845c44];
    for (const [ref, pts] of RIVERS) {
      const path = [];
      for (let i = 0; i + 1 < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
        for (let u = 0; u < 1; u += 0.02) { const cr = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3); path.push([cr(0), cr(1)]); } }
      rivers.push({ ref, path });
    }
    const wide = (y) => 1 + ((y - 100) / 170) ** 1.2 * 9 || 1;
    const far = new Float32Array(480 * 210).fill(99);
    for (const r of rivers) for (const [px, py] of r.path) { const w = Math.max(1, wide(Math.max(101, py))), R = w * 5; for (let y = Math.max(0, Math.floor(py - R * 0.6)); y < py + R * 0.6 && y < 270; y++) for (let x = Math.max(0, Math.floor(px - R)); x < px + R && x < 480; x++) if (y >= top) { const d = Math.hypot((x - px) / w, (y - py) / (w * 0.5)), p = (y - top) * 480 + x; if (d < far[p]) far[p] = d; } }
    D.paintLand(L, {
      top, line: (x) => 84 + Math.sin(x / 60) * 2, seed: 101, cols: (x, y) => (vnoise(x / (20 + (y - 80) * 0.5), y / (4 + (y - 80) * 0.14), 102) + (2 - Math.min(2, far[(y - top) * 480 + x] || 2)) * 0.1 > 0.52 ? G : SAND),
      over: (x, y) => { const d = far[(y - top) * 480 + x]; return d < 1 ? 0x7cb0c8 : d < 1.35 ? 0xf0e0b0 : d < 2.3 + vnoise(x / 5, y / 3, 103) * 1.6 ? (bayer(x, y) < 0.5 ? 0x5c8c4c : 0x487840) : null; },
    });
    // woods, as rounded heads of trees, smaller with distance; thickest of all in the garden itself
    const heads = [];
    for (let i = 0; i < 900; i++) { const y = 88 + h2(i, 104) ** 1.5 * 178, x = h2(i, 105) * 480; if (vnoise(x / 46, y / 15, 106) > 0.58) heads.push([x, y]); }
    for (let i = 0; i < 420; i++) { const a = h2(i, 107) * TAU, r = Math.sqrt(h2(i, 108)); heads.push([236 + Math.cos(a) * r * 92, 101 + Math.sin(a) * r * 13, 1]); }
    for (const [x, y, eden] of heads.sort((a, b) => a[1] - b[1])) {
      const r = 1.6 + (y - 84) * 0.034 + (eden ? 1 : 0), p = (Math.round(y) - top) * 480 + Math.round(x);
      if (!eden && far[p] < 2) continue;
      L.ellipse(x, y - r - top, r * 1.15, r, (px, py) => { const v = (py - (y - r - top)) / r + (px - x) / r * 0.5; return v < -0.5 ? (eden ? 0xd0dc80 : 0x9cb868) : v < 0.2 ? (eden ? 0x7cac50 : 0x688c4c) : eden ? 0x407444 : 0x3c6040; });
    }
    return { L, rivers, wide };
  }

  // The man while he is still clay: his own shape, in the colours of the ground he is made from.
  const CLAY = [0xffd0a4, 0xf0a880, 0xd08868, 0xa86450, 0x7c4440];
  function ofClay(P) {
    return D.shapes({ put: (x, y, c) => { const [r, g, b] = D.rgb(c); P.put(x, y, CLAY[clamp(Math.floor((1 - (r + g + b) / 2.4) * 5), 0, 4)]); }, glow() {} });
  }

  // A tree of the midst: wide, low-forked, its crown reaching out of the frame.
  function fruitTree(k, seed, leaf) { return D.paintPlant(k, 'oak', seed, 2.25, leaf); }

  D.scene({
    id: 'garden',
    textArea: 'top',
    verses: {
      '2:4': 'A plain of red clay under a pale sky, cracked and empty to the edge of sight.',
      '2:5': 'Not a plant, not a blade. The heat whitens the sky and dust lifts off the ground.',
      '2:6': 'Mist comes up out of the cracks and spreads over the plain, and the clay darkens, wet.',
      '2:7': 'The clay draws together into the shape of a man. Breath goes into him as light; he sits up, and stands.',
      '2:8': 'Grass, ferns and great trees grow up around him until their leaves close over his head.',
      '2:9': 'Deep in the garden stand two trees: one shining with gold, and beyond it one hung with dark red fruit.',
      '2:10': 'From high above: a river runs out of the garden’s trees and parts into four across the whole land.',
      '2:11': 'The first, Pison, lights up along its length; gold glitters in its bed.',
      '2:12': 'Pale bdellium and dark onyx shine on its banks.',
      '2:13': 'The second, Gihon, winds away shining to the south.',
      '2:14': 'Hiddekel and Euphrates catch the sun, running east.',
      '2:15': 'Back among the trees the man kneels in the good soil, and a seedling opens its leaves under his hands.',
      '2:16': 'A shaft of light comes down through the leaves. He looks up into it.',
      '2:17': 'He turns to the tree with the dark fruit. The light goes cold, and nothing moves.',
      '2:18': 'Evening gold at a still pool. The man sits by himself, and his reflection with him.',
      '2:19': 'The beasts come down to the water to him, from both sides, and birds settle.',
      '2:20': 'He lifts his hand to each and names it. They stand two by two; he has no one beside him.',
      '2:21': 'Night in the garden. He lies asleep beneath the shining tree.',
      '2:22': 'At first light the brightness gathers beside him, and the woman is there.',
      '2:23': 'He wakes and gets up, and sees her. Birds go up through the leaves.',
      '2:24': 'They take each other’s hand.',
      '2:25': 'They walk together under the trees in the gold of the morning, unashamed.',
    },

    setup(k) {
      // the clay plain, dry and wet, looking down across it
      const clay = k.layer(560, 190), wet = k.layer(560, 190), rim = (x) => 92 + 4 * Math.sin(x / 70) + 2 * Math.sin(x / 19);
      const cracks = (x, y) => { // plates of dried mud, larger toward the reader
        const p = (y - 88) / 182, sz = 5 + p * 44, gx = x / sz + 40, gy = y / (sz * 0.42), ix = Math.floor(gx), iy = Math.floor(gy);
        let a = 9, b = 9;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const d = Math.hypot(ix + i + h2(ix + i, iy + j) - gx, iy + j + h2(iy + j, ix + i + 7) - gy); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
        return b - a;
      };
      const CL = [0xf4c898, 0xe0a070, 0xc87c54, 0xa85c44, 0x8c4838], WT = [0xc49078, 0xa86c58, 0x8c5046, 0x6c3c3a, 0x542e32];
      D.paintLand(clay, { top: 80, line: rim, seed: 111, swell: 0.7, cols: CL, over: (x, y, p) => { const c = cracks(x, y); return c < 0.05 + p * 0.03 ? (p < 0.12 ? 0xb87454 : 0x5c2c2c) : c < 0.13 + p * 0.02 && p > 0.1 ? 0xf8cc9c : null; } });
      D.paintLand(wet, { top: 80, line: rim, seed: 112, swell: 1.2, cols: WT, over: (x, y, p) => (vnoise(x / (14 + p * 50), y / (3 + p * 10), 113) > 0.8 ? (bayer(x, y) < 0.4 ? 0xb0aeb4 : 0x8c8490) : null) });
      const mesas = k.layer(560, 40); D.paintRange(mesas, { ridge: (x) => 30 - 14 * smooth(clamp(Math.sin(x / 62 + 2) * 3, 0, 1)) - 4 * vnoise(x / 9, 2, 114), cols: [0xe8b890, 0xd09478, 0xb47c70, 0x9c6c6c], strata: 6, grain: 12, seed: 114 });

      // the garden: three depths of wood, then floor, then what hangs and stands close to the reader
      const W = 860, flat = (y) => () => y;
      const wood3 = k.layer(700, 220); D.paintGrove(wood3, { trunks: 22, girth: 9, base: flat(190), bark: [0xd0e0a0, 0xb4cc90, 0x9cb884], leaf: [0xe0f0a8, 0xc8e094, 0xacd084, 0x98bc7c], canopy: 130, seed: 121 });
      const wood2 = k.layer(780, 230); D.paintGrove(wood2, { trunks: 13, girth: 22, base: (x) => 200 + Math.sin(x / 40) * 4, bark: [0xb4ac78, 0x8c9064, 0x6c7c58, 0x54684c], leaf: [0xb8d478, 0x94bc64, 0x6c9c54, 0x50804c], canopy: 92, seed: 122 });
      const wood1 = k.layer(W, 250); D.paintGrove(wood1, { trunks: 7, girth: 50, base: (x) => 214 + Math.sin(x / 30) * 5, bark: [0xd8a878, 0xa87c58, 0x7c5c48, 0x58443c, 0x3c3032], leaf: [0x9cc05c, 0x6c9c48, 0x487c40, 0x305c38, 0x20442e], canopy: 62, gap: [140, 690], seed: 123 });
      const floor = k.layer(W, 100);
      const dapple = (x, y) => vnoise(x / 26, y / 6, 125) * 0.7 + vnoise(x / 9, y / 3, 126) * 0.3 > 0.6;
      D.paintLand(floor, { top: 170, line: (x) => 186 + Math.sin(x / 52) * 4, seed: 124, cols: (x, y) => (dapple(x, y) ? [0xe4ec94, 0xc4dc74, 0xa0c45c, 0x84ac4c] : [0x84ac5c, 0x64904c, 0x4c7844, 0x34603c, 0x284c34]), marks: [['grass', 12, [0xb8d468, 0x6c9c48, 0x2c5434]], ['grass', 3, [0xf4e498, 0x9cb850, 0x4c7844]]] });
      for (let i = 0; i < 260; i++) { const x = h2(i, 127) * W, y = 192 + h2(i, 128) * 76; if (vnoise(x / 30, y / 12, 129) > 0.5) { const c = [0xfcf4e0, 0xf0a0b0, 0xf8d060, 0xc8a0e0][Math.floor(vnoise(x / 50, y / 30, 130) * 6) % 4]; floor.put(x, y - 170, c); floor.put(x + 1, y - 170, c); floor.put(x, y - 171, c); } }
      const fern = (L, x, y, r, cols) => { for (let b = -4; b <= 4; b++) { const a = b * 0.33; for (let j = 0; j < r; j++) { const u = j / r, fx = x + Math.sin(a) * j * 1.1, fy = y - Math.cos(a) * j + u * u * r * 0.55; L.put(fx, fy, cols[1]); const leaf = Math.round(Math.sin(u * Math.PI) * r * 0.16); for (let q = 1; q <= leaf; q++) if (j % 2) { L.put(fx - q, fy + q * 0.5, cols[0]); L.put(fx + q, fy + q * 0.5, cols[2]); } } } };
      const near = k.layer(1060, 150);
      for (let i = 0; i < 34; i++) { const x = h2(i, 131) * 1060, mid = Math.abs(((x / 1.2) % 480) - 240) < 120; fern(near, x, 149, (mid ? 20 : 40) + h2(i, 132) * (mid ? 12 : 44), [0x548848, 0x34643c, 0x1c4030]); }
      // creepers hanging from the roof
      const vines = k.layer(1000, 130);
      for (let i = 0; i < 40; i++) { const x = h2(i, 133) * 1000, len = 30 + h2(i, 134) ** 2 * 96; for (let j = 0; j < len; j++) { const vx = x + Math.sin(j / 17 + i) * 3; vines.put(vx, j, 0x2c5434); if (j % 5 === i % 5) { vines.rect(vx + (j % 2 ? 1 : -3), j, 3, 2, i % 3 ? 0x487c40 : 0x6ca04c); } if (i % 5 === 0 && j > len - 8) vines.rect(vx - 1, j, 3, 1, 0xe890a8); } }
      const life = fruitTree(k, 141, [0xeee6a0, 0xb8c468, 0x84a450, 0x5c8444, 0x3c643c]), know = fruitTree(k, 143, [0x88ac68, 0x5c8454, 0x40684c, 0x2c4c40, 0x203a36]);

      // the pool: its far bank of trees, and the near one
      const pool2 = k.layer(640, 180); D.paintGrove(pool2, { trunks: 17, girth: 13, base: (x) => 152 + Math.sin(x / 26) * 3, bark: [0xf0c078, 0xc49058, 0x98704c, 0x705844], leaf: [0xe8d068, 0xb8b04c, 0x849044, 0x5c7440], canopy: 84, seed: 151 });
      const pool1 = k.layer(640, 200); D.paintGrove(pool1, { trunks: 5, girth: 46, base: (x) => 182 + Math.sin(x / 20) * 3, bark: [0xd89c60, 0x9c6c48, 0x6c4c3c, 0x483432, 0x30262a], leaf: [0xb4a848, 0x7c843c, 0x546838, 0x384c34], canopy: 48, gap: [110, 500], seed: 152 });
      const bank = k.layer(640, 60); D.paintLand(bank, { top: 150, line: (x) => 158 + Math.sin(x / 44) * 4, bottom: 190, seed: 153, cols: [0x8c9448, 0x6c7c40, 0x546c3c, 0x405838], marks: [['grass', 18, [0xb4ac54, 0x6c7c40, 0x34503a]]], over: (x, y) => (y > POOL - 14 + Math.sin(x / 33) * 5 ? false : y > POOL - 16 + Math.sin(x / 33) * 5 ? 0xe8cc90 : null) });
      const shore = k.layer(640, 60); D.paintLand(shore, { top: 210, line: (x) => 226 + Math.sin(x / 47 + 2) * 6 + Math.abs(x - 300) * 0.02, bottom: 274, seed: 154, cols: [0xc8c060, 0x98a04c, 0x6c8440, 0x486438], marks: [['grass', 20, [0xe0d474, 0x8c9c48, 0x3c5834]]] });
      const reeds = [60, 108, 470, 520].map((x, i) => ({ x, L: D.paintPlant(k, 'papyrus', 155 + i, 0.8 + (i % 2) * 0.3, [0xf0dc84, 0xb0b050, 0x788c44, 0x4c6838]) }));
      return { clay, wet, mesas, rim, wood3, wood2, wood1, floor, near, vines, life, know, country: paintCountry(k), pool2, pool1, bank, shore, reeds, stars: D.makeStars(180, 520, 120), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      A.n = n; A.v = v; A.where = where;
      const { night } = D.daylight(f, s, SKIES, skyName(n, v), { clay: 96, above: 86, pool: 170, grove: 190 }[where], n === 21 ? 2 : 2.5);
      A.night = night; f.haze = 0.1; f.wash = 0.75; f.camera(0);
      ({ clay, above, pool, grove })[where](f, s, A, t, v, n, night);
    },

    post(f, s, A) {
      const t = s.now, n = A.n, v = A.v;
      if (A.where === 'clay') {
        const dust = (1 - s.p('2:6', 3)) * (n === 5 ? 1 : 0.5);
        if (dust > 0.02) { D.haze(f, t, 92, 190, 0xfff0d0, dust * 0.6, 0.12); for (let i = 0; i < 70; i++) { const x = (h2(i, 1) * 540 + t * (9 + h2(i, 2) * 16)) % 540 - 30, y = 100 + h2(i, 3) * 160 + Math.sin(t + i) * 4; if (Math.sin(t * 1.1 + i * 1.7) > 0) f.blend(x, y, 0xfff0d0, 0.5 * dust); } }
        const mist = s.track('mist', n === 6 ? 1 : n === 7 && v < 3 ? 0.5 : 0, 3);
        if (mist > 0.01) { D.haze(f, t, 84, 270, 0xf0f2ec, 0.9 * mist, 0.05); D.particles(t, 0.06, 6, (i, age, k) => f.puff(h2(i, 1) * 500 - 10 + Math.sin(age + i) * 5, 265 - h2(i, 2) * 150 - age * 8, 4 + age * 3.4, (1 - k) * 0.42 * mist, 0xf4f4ee)); }
        if (n === 7 && v > 3 && v < 7) D.particles(t, 0.02, 1.7, (i, age, u) => { const a = h2(i, 1) * TAU, r = (1 - u) * 90; f.add(MAN - 46 + Math.cos(a) * r, BANK - 8 - Math.abs(Math.sin(a)) * r, 0.8 * u, 0.66 * u, 0.34 * u); });
        if (A.grown > 0.5) D.shaft(f, t, 300, 226, (A.grown - 0.5) * 1.4, { spread: 40, lean: 120, color: 0xf8fcc8 });
      } else if (A.where === 'above') {
        // shadows of clouds crossing, and birds below us
        for (let y = 90; y < 270; y++) for (let x = 0; x < 480; x++) if (A.cloudShade[(((x + t * 5) | 0) % 480) + (y - 90) * 480] > bayer(x, y)) f.blend(x, y, 0x24405c, 0.22);
      } else if (A.where === 'pool') {
        D.haze(f, t, 170, 214, 0xffe8b0, 0.5, 0.04);
        D.shaft(f, t, 150, 214, 0.7, { spread: 34, lean: 150, color: 0xffe09c });
        for (let i = 0; i < 40; i++) { const x = (h2(i, 1) * 520 + t * 4) % 520 - 20, y = 90 + h2(i, 3) * 150 + Math.sin(t * 0.7 + i) * 7; if (Math.sin(t * 1.3 + i * 1.9) > 0) f.add(x, y, 0.5, 0.38, 0.14); }
      } else {
        const day = clamp(1 - A.night * 2, 0, 1) * (1 - A.hush);
        if (day > 0.02) { D.shaft(f, t, f.sx(120, 1), 226, day * 0.7, { spread: 26, lean: 110, color: 0xf8fcc0 }); D.shaft(f, t, f.sx(420, 1), 232, day * 0.8, { spread: 36, lean: 130, color: 0xf8fcc0 }); D.shaft(f, t, f.sx(700, 1), 226, day * 0.6, { spread: 24, lean: 110, color: 0xf8fcc0 }); }
        for (let i = 0; i < 44; i++) { const x = (h2(i, 1) * 520 + t * (2 + h2(i, 2) * 4)) % 520 - 20, y = 90 + h2(i, 3) * 160 + Math.sin(t * 0.6 + i) * 7; if (Math.sin(t * 1.3 + i * 1.9) > 0.1) f.add(x, y, 0.36 * day, 0.34 * day, 0.14 * day); }
        if (A.voice > 0.01) D.shaft(f, t, f.sx(A.voiceX, 1), 240, A.voice, { spread: 34, lean: 20, color: 0xfffce0 });
        if (A.hush > 0.02) D.haze(f, t, 150, 250, 0x8cb0b4, A.hush * 0.7, 0.015);
        // fireflies at night, light gathering at dawn (2:22), blossom coming down in the joy of it (2:23 on)
        if (A.night > 0.2) for (let i = 0; i < 34; i++) { const x = h2(i, 5) * 480 + Math.sin(t * 0.4 + i) * 16, y = 130 + h2(i, 6) * 120 + Math.cos(t * 0.5 + i * 2) * 8, k = Math.max(0, Math.sin(t * 1.1 + i * 2.3)) * A.night; f.add(x, y, 0.7 * k, 0.8 * k, 0.3 * k); f.add(x + 1, y, 0.3 * k, 0.36 * k, 0.12 * k); }
        if (n === 22 && v < 6) D.particles(t, 0.025, 2.6, (i, age, u) => { const a = h2(i, 5) * TAU, r = (1 - u) * 84; f.add(f.sx(LIFE + 70, 1) + Math.cos(a) * r, 206 + Math.sin(a) * r * 0.6, 0.8 * u, 0.62 * u, 0.4 * u); });
        const joy = s.p('2:23', 3);
        for (let i = 0; i < 46 && joy > 0; i++) { const x = (h2(i, 1) * 520 + t * (6 + h2(i, 2) * 7)) % 520 - 20 + Math.sin(t + i) * 4, y = (h2(i, 3) * 230 + t * (10 + h2(i, 4) * 8)) % 250 + 20; f.blend(x, y, i % 3 ? 0xfcc0c8 : PAL.cream, 0.9 * joy); if (i % 2) f.blend(x + 1, y, 0xf0a0b0, 0.8 * joy); }
      }
    },
  });

  // Draws the wood from far to near. g: how far it has grown, 0 to 1.
  function drawWood(f, A, t, g) {
    const up = (at, span) => smooth(clamp((g - at) / span, 0, 1));
    const grow = (L, depth, x, y, u, seed) => f.layer(L, depth, { x, y: y + Math.round((1 - u) * 70), reveal: u, seed });
    grow(A.wood3, 0.25, -60, 0, up(0, 0.4), 3);
    grow(A.wood2, 0.5, -60, 0, up(0.12, 0.45), 5);
    f.layer(A.floor, 1, { x: -20, y: 170, reveal: up(0, 0.35), seed: 6 });
    grow(A.wood1, 0.9, -30, -20, up(0.35, 0.6), 7);
  }
  const drawNear = (f, A, t, g) => {
    f.layer(A.vines, 1.15, { x: -20 + Math.round(Math.sin(t * 0.5)), y: Math.round(-130 * (1 - g)) });
    f.layer(A.near, 1.2, { x: -40 + Math.round(Math.sin(t * 0.7) * 1.2), y: 122 + Math.round((1 - g) * 150) });
  };

  function clay(f, s, A, t, v, n) {
    const grown = s.p('2:8', 6.5); A.grown = grown;
    if (grown < 0.6) D.shine(f, 356, 40, { r: n === 5 ? 15 : 9, halo: n === 5 ? 130 : 60, veil: n >= 6 ? 0.6 : 0 }); else f.sunAt = [180, 60, 0.6];
    f.layer(A.mesas, 0, { x: -40, y: 62, reveal: 1 - clamp(grown * 2, 0, 1) });
    f.layer(A.clay, 0, { x: -40, y: 80, reveal: 1 - clamp(grown * 2, 0, 1), seed: 2 });
    const wet = s.p('2:6', 4);
    if (wet > 0) f.layer(A.wet, 0, { x: -40, y: 80, reveal: Math.min(wet, 1 - clamp(grown * 2, 0, 1)), seed: 4 });
    if (grown > 0) drawWood(f, A, t, grown);
    const P = f.at(1);
    if (n === 7) {
      const heap = s.track('heap', v > 0.4 ? 1 : 0, 2.6), gone = s.track('rises', v > 5.6 ? 1 : 0, 0.8);
      if (gone < 1) {
        const Q = f.at(1, { reveal: heap * (1 - gone) }).as('clay man');
        Q.ellipse(MAN, BANK + 14, 62, 7 * heap, (x, y) => (y < BANK + 11 ? 0x9c6050 : 0x4c2a2c));
        D.person(D.scaled(v < 4.6 ? ofClay(Q) : Q, MAN, BANK + 12, 3), MAN, BANK + 12, { who: 'adam', pose: 'lie', blink: true });
      }
      if (v > 2) f.light(MAN - 20, BANK - 12, 130, clamp((v - 2) / 1.8, 0, 1), 1);
    }
    if (n === 8 || (n === 7 && v > 5.6)) {
      const man = n === 7 ? { pose: v < 7.4 ? 'sit' : 'stand', look: v > 8 ? 'up' : 'ahead' } : { dir: Math.floor(v / 2.6) % 2 ? -1 : 1, look: 'up' };
      D.drawCast(f, s, A.mem, { clayman: { person: 'adam', x: MAN, scale: 3, dir: 1, ...man } }, { clayman: MAN }, { feet: () => BANK + 14, fade: 0.8 });
    }
    if (grown > 0) drawNear(f, A, t, grown);
  }

  function above(f, s, A, t, v, n) {
    if (!A.cloudShade) { A.cloudShade = new Float32Array(480 * 180); for (let y = 0; y < 180; y++) for (let x = 0; x < 480; x++) { const a = (x / 480) * TAU; A.cloudShade[y * 480 + x] = clamp((vnoise(Math.cos(a) * 2.4 + 5, Math.sin(a) * 2.4 + y / (20 + y * 0.3), 161) - 0.62) * 5, 0, 1); } }
    D.shine(f, 400, 30, { r: 8, halo: 70 });
    const P = f.at(0), { L, rivers, wide } = A.country;
    for (let x = 0; x < 480; x++) { const top = Math.round(72 - noise1(x / 60, 3) * 16 - noise1(x / 14, 4) * 5); for (let y = top; y < 90; y++) P.put(x, y, y < top + 2 ? 0xc4d4e0 : y < 80 ? 0x9cb4cc : 0xb4c8cc); }
    f.layer(L, 0, { y: 60 });
    // the water running out from the trees, and each river lit in its turn
    const flow = s.track('flow', n > 10 || v > 0.3 ? 1 : 0, 5);
    for (const [i, r] of rivers.entries()) {
      const lit = s.track(`lit${i}`, r.ref === s.cur || (i === 0 && n === 12) ? 1 : 0, 1.4), reach = flow * r.path.length;
      for (const [j, [x, y]] of r.path.entries()) {
        if (j > reach) break;
        const w = Math.max(1, wide(Math.max(101, y)));
        for (let d = -w * 0.9; d <= w * 0.9; d++) for (let e = 0; e < 2; e++) { const wave = Math.sin(j * 0.45 - t * 4 + d * 0.3); P.put(x + d, y + e - 0.5, lit > 0.02 && wave * 0.5 + 0.5 < lit * 0.8 ? (lit > bayer(Math.round(x + d), Math.round(y)) ? 0xfff6c8 : 0xb4dcec) : wave > 0.75 ? 0xd4ecf4 : 0x6ca4c8); }
      }
      if (lit > 0.05) for (let j = 20; j < reach; j += 34) f.light(r.path[j][0], r.path[j][1], 34, lit * 0.45, 0, 2);
    }
    const gold = s.track('gold', n === 11 || n === 12 ? 1 : 0, 2), stones = s.track('stones', n === 12 ? 1 : 0, 2);
    for (let i = 0; i < 46; i++) { const [x, y] = rivers[0].path[Math.floor(30 + h2(i, 1) * (rivers[0].path.length - 60))], off = (h2(i, 2) - 0.5) * 30, yy = y + 4 + h2(i, 3) * 12; if (gold > h2(i, 4) && Math.sin(t * 3 + i * 2) > -0.2) P.glow(x + off, yy - 6, [1, 0.84, 0.34], 1); if (stones > h2(i, 5)) { const c = i % 2 ? [0xfffaf0, 0xd8d0c0] : [0x584860, 0x20182c]; P.rect(x + off, yy, 3, 2, c[1]); P.put(x + off, yy, c[0]); P.put(x + off + 1, yy, c[0]); } }
    for (let i = 0; i < 9; i++) D.bird(P, D.mod(t * 12 + i * 9 + (i % 2) * 14, 560) - 40, 150 + Math.abs(i - 4) * 5 + Math.sin(t * 0.5) * 8, { frame: t * 5 + i, color: 0xfcfaf0 });
  }

  function pool(f, s, A, t, v, n) {
    f.sunAt = [60, 90, 0.8];
    const P = f.at(1);
    f.layer(A.pool2, 0, { x: -50, y: 0 });
    f.layer(A.pool1, 0, { x: -70, y: -8 });
    f.layer(A.bank, 0, { x: -80, y: 150 });
    D.drawSea(f, t, POOL - 14, [0xfff0b8, 0xc8a860, 0x7c8854, 0x4c6c58], 0.02);
    f.layer(A.bank, 0, { x: -80, y: 150 });
    f.water(0, POOL - 19, 480, 236, POOL - 14, 0);
    // the beasts on the far bank and the near one, two by two
    const come = s.reached('2:19') ? 1 : 0, M = 250;
    const herd = [['deer', -30, 92, 182, 1], ['deer', -50, 112, 180, 1], ['ox', 520, 392, 183, -1], ['ox', 548, 416, 181, -1], ['camel', -80, 146, 181, 1], ['camel', -104, 168, 179, 1], ['donkey', 530, 342, 181, -1], ['donkey', 560, 362, 179, -1]];
    for (const [i, [kind, from, to, y, dir]] of herd.entries()) { const w = D.walk(s, A.mem, `beast${i}`, come ? to : from, { pace: 90, max: 3.4 }); if (w.x < -20 || w.x > 500) continue; D.creature(P, kind, Math.round(w.x), y, { dir, frame: w.walking ? t * 5 + i : 0, pose: !w.walking && n === 19 && i % 3 === 0 && D.SPRITES[kind].graze ? 'graze' : null }); }
    for (const r of A.reeds) D.place(f, r.L, r.x, 236, { flat: true });
    f.layer(A.shore, 0, { x: -60, y: 210 });
    const nearBy = [['lion', 560, 420, 252, -1, 2], ['lion', 600, 372, 262, -1, 2], ['sheep', -60, 84, 250, 1, 2], ['sheep', -90, 120, 260, 1, 2], ['rabbit', -30, 172, 262, 1, 2], ['rabbit', -50, 194, 266, 1, 2]];
    const man = { person: 'adam', x: M, scale: 2, dir: 1, pose: 'sit', look: 'down' };
    if (n === 19) Object.assign(man, { look: 'ahead', dir: v % 5 < 2.5 ? 1 : -1 });
    if (n === 20) { const turn = Math.floor(v / 2.4) % 2; Object.assign(man, { pose: 'stand', look: v > 6 ? 'down' : 'ahead', dir: turn ? -1 : 1, hand: v > 6 ? null : [8, -20] }); }
    D.drawCast(f, s, A.mem, { poolman: man }, { poolman: M }, { feet: () => 246, fade: 0.5 });
    for (const [i, [kind, from, to, y, dir, k]] of nearBy.entries()) { const w = D.walk(s, A.mem, `near${i}`, come ? to : from, { pace: 100, max: 3.6 }); if (w.x < -30 || w.x > 520) continue; const x = Math.round(w.x); D.creature(D.scaled(P, x, y, k), kind, x, y, { dir, frame: w.walking ? t * 5 + i : 0, pose: !w.walking && kind === 'lion' ? 'rest' : null }); }
    for (let i = 0; i < 8; i++) { const down = s.track(`perch${i}`, come && !(n === 19 && v < 1 + i * 0.3) ? 1 : 0, 2.2); if (down <= 0) continue; const px = 200 + i * 13, py = 222 + (i % 3) * 3; D.bird(P, Math.round(lerp(480 + i * 10, px, down)), Math.round(lerp(70 + i * 6, py, down)), { frame: t * 7 + i, perched: down >= 1, color: i % 2 ? 0xfcf4e4 : 0x4c6ca0 }); }
  }

  function grove(f, s, A, t, v, n, night) {
    A.hush = s.track('hush', n === 17 ? 1 : 0, 2);
    f.camera(s.track('groveCam', n === 9 ? (v < 5 ? 90 : 250) : n === 15 || n === 16 ? 190 : n === 17 ? 330 : n === 25 ? 120 : 40, n === 9 ? 7 : 5));
    f.sunAt = [200, 50, 0.5];
    drawWood(f, A, t, 1);
    // the two trees in the midst: gold fruit that gives its own light, and fruit dark as wine
    const P = f.at(1), glow = (1.05 + 0.15 * Math.sin(t * 1.4)) * (1 + night * 0.5), still = 1 - A.hush;
    D.place(f, A.know, KNOW + Math.round(Math.sin(t * 0.6) * still * 0.7), 222);
    D.place(f, A.life, LIFE + Math.round(Math.sin(t * 0.7) * still * 0.7), 218);
    for (let i = 0; i < 46; i++) {
      const a = h2(i, 30) * TAU, r = Math.sqrt(h2(i, 31)), x = LIFE + Math.cos(a) * r * 106, y = 68 + Math.sin(a) * r * 46, c = i % 3 ? [1, 0.84, 0.36] : [1, 0.95, 0.7];
      P.glow(x, y, c, glow); P.glow(x + 1, y, c, glow); P.glow(x, y + 1, c, glow * 0.8); P.glow(x + 1, y + 1, c, glow * 0.8);
      const b = h2(i, 40) * TAU, q = Math.sqrt(h2(i, 41)), kx = KNOW + Math.cos(b) * q * 104, ky = 74 + Math.sin(b) * q * 44;
      P.rect(kx, ky, 3, 3, i % 2 ? 0xa8283c : 0xd04848); P.put(kx, ky, 0xf8a090);
    }
    f.light(LIFE, 74, 130, 0.34 * glow + night * 0.5, 1);
    // the seedling he tends (2:15)
    const plant = s.track('plant', n >= 15 && !(n === 15 && v < 1) ? 1 : 0, 2.8), SX = 446;
    if (plant > 0) { const h = Math.round(plant * 20); P.ellipse(SX, 243, 13, 3, 0x6c4434); for (let j = 0; j < h; j++) P.rect(SX, 242 - j, 2, 1, 0x84b050); for (const [d, at] of [[-1, 0.4], [1, 0.55], [-1, 0.75], [1, 0.9]]) if (plant > at) for (let i = 0; i < 8; i++) { P.put(SX + d * (i + 1), 242 - at * 20 - Math.sin(i / 8 * 3) * 3, 0xb8dc68); P.put(SX + d * (i + 1), 243 - at * 20 - Math.sin(i / 8 * 3) * 2, 0x6ca048); } }
    const cast = {}, two = { scale: 2 };
    if (n === 15) cast.man = { ...two, person: 'adam', x: 424, dir: 1, pose: 'work', look: 'down' };
    else if (n === 16) cast.man = { ...two, person: 'adam', x: 420, dir: 1, look: 'up' };
    else if (n === 17) cast.man = { ...two, person: 'adam', x: 450, dir: 1, look: 'up' };
    else if (n === 9) cast.man = { ...two, person: 'adam', x: 356, dir: v < 5 ? -1 : 1, look: 'up' };
    else {
      const M = LIFE - 6, W = LIFE + 70;
      if (n <= 22) cast.sleeper = { ...two, person: 'adam', x: M, dir: 1, pose: n === 21 && v < 1.6 ? 'sit' : 'lie', blink: true };
      if (n === 23) cast.man = { ...two, person: 'adam', x: v < 2 ? M : M + 22, dir: 1, pose: v < 2 ? 'sit' : 'stand', smile: true, hand: v > 4 ? [6, -16] : null };
      if (n === 24) cast.man = { ...two, person: 'adam', x: M + 40, dir: 1, smile: true, hand: [6, -13] };
      if (n === 25) cast.man = { ...two, person: 'adam', x: LIFE + 136, dir: 1, smile: true };
      if (n >= 22) cast.woman = { ...two, person: 'eve', fade: n === 22 ? 4 : 0.5, x: n === 25 ? W + 90 : W, dir: n === 25 ? 1 : -1, smile: n >= 23, hand: n === 24 ? [6, -13] : null };
      if (n === 22) f.light(W, 206, 100, s.track('made', v > 0.5 ? 0.8 : 0, 3), 1);
      if (n === 21) f.light(M, 226, 110, 0.35 * night, 1);
    }
    D.drawCast(f, s, A.mem, cast, { man: LIFE - 6, sleeper: LIFE - 6, woman: LIFE + 70 }, { feet: () => 246, fade: 0.5, walk: () => (n === 25 ? { pace: 16, max: 8 } : {}) });
    const rise = s.track('birdsUp', n >= 23 ? 1 : 0, 5);
    if (n >= 23 && rise < 1) for (let i = 0; i < 14; i++) D.bird(P, LIFE + 60 + (i - 7) * 14 + rise * (i - 7) * 16, 190 - i % 3 * 14 - rise * 210, { frame: t * 8 + i, color: i % 2 ? 0xfcf4e4 : 0x5c84b4 });
    drawNear(f, A, t, 1);
  }
})(globalThis.Diorama);
