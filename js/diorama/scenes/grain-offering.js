// Leviticus 2. The offering of someone who brings bread, followed from the field to the fire. Grain, oil and
// firstfruits belong to the land Israel was going to, so it is seen as it would be kept there: the tabernacle
// standing at Shiloh (Joshua 18:1) among the hills of Ephraim, and the places the offering comes from.
// Its own: hills cut into terraces of wheat, green barley and stone walls, and never the same place for long: under
// an old olive, out through the gate of the court into the sunrise, a baking yard before dawn, a crag running
// with honey, a whole hillside of ripe wheat, the white salt shore of the Dead Sea, green barley against the sun.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp } = D;
  const { LINEN, DYED } = D.TABERNACLE;
  const num = (ref) => Number(ref.split(':')[1]);

  const WHEAT = [0xfff0b0, 0xf4d070, 0xdca848, 0xb47c3c, 0x80562f];
  const GREEN = [0xc8dc80, 0x9cc060, 0x6c9c48, 0x4c783c, 0x345430];
  const VINE = [0xa8cc78, 0x74a858, 0x4c8048, 0x34603c, 0x264834];
  const FALLOW = [0xf0cca0, 0xd8a478, 0xb87c58, 0x8c5844, 0x643c34];
  const OLIVE = [0xc4ccac, 0xa0ac8c, 0x7c8c70, 0x607058, 0x485444];
  const CLAY = [0xf0b888, 0xd48c5c, 0xb06844, 0x844834, 0x583028];
  const LIME = [0xfcf0d8, 0xe4d0b0, 0xc0a68c, 0x94806f, 0x6c5c58];
  const PRIEST = { cloth: [0xfcf8ec, 0xe4dcc8, 0xb4aa98], turban: [0xffffff, 0xc8c8d0] };
  const MAN = { person: 'boaz', cloth: [0xd87c58, 0xac5040, 0x783434] };
  const WIFE = { person: 'ruth', cloth: [0x6c98cc, 0x44689c, 0x2c4470] };

  const SKIES = {
    morning: { cols: [0x3c7cc0, 0x6ca8d4, 0xa8d0dc, 0xe8e4c8, 0xfce0a0], amb: [1.02, 0.98, 0.9] },
    sunrise: { cols: [0x4470b4, 0x88a0cc, 0xe0b8b8, 0xf8c890, 0xffe4a0], amb: [1.02, 0.92, 0.82] },
    beforeDawn: { cols: [0x141a48, 0x283068, 0x4c4884, 0x94648c, 0xe09080], amb: [0.52, 0.52, 0.76] },
    dawn: { cols: [0x304888, 0x6870ac, 0xb888ac, 0xf0a48c, 0xffd48c], amb: [0.82, 0.74, 0.82] },
    evening: { cols: [0x3c3c80, 0x80589c, 0xd07894, 0xf49c70, 0xffd080], amb: [0.94, 0.78, 0.74] },
    spring: { cols: [0x2478bc, 0x50a8d4, 0x90d0dc, 0xc8ecdc, 0xf4f4d0], amb: [1, 1, 0.95] },
    harvest: { cols: [0x2c68b4, 0x5c98d0, 0x98c4dc, 0xd8e4d8, 0xfcf0c4], amb: [1.04, 0.99, 0.88] },
    salt: { cols: [0x4c8cc4, 0x84bcd8, 0xc0dcdc, 0xf4dccc, 0xfcc8b0], amb: [1.02, 0.97, 0.93] },
    sundown: { cols: [0x40306c, 0x8c4478, 0xd85c64, 0xf88c50, 0xffcc68], amb: [0.94, 0.76, 0.68] },
    night: { cols: [0x0c1038, 0x1c1c54, 0x382c70, 0x683c7c, 0xa85478], amb: [0.5, 0.48, 0.74] },
  };
  const placeOf = (n) => (n === 1 ? 'olives' : n <= 3 ? 'gate' : n <= 7 ? 'yard' : n <= 10 ? 'valley' : n === 11 ? 'honey' : n === 12 ? 'harvest' : n === 13 ? 'salt' : n <= 15 ? 'barley' : 'valley');
  const skyOf = (n) => ({ 1: 'morning', 2: 'sunrise', 3: 'morning', 4: 'beforeDawn', 5: 'beforeDawn', 6: 'dawn', 7: 'dawn', 8: 'morning', 9: 'evening', 10: 'evening', 11: 'spring', 12: 'harvest', 13: 'salt', 14: 'sundown', 15: 'sundown', 16: 'night' }[n]);
  const HORIZON = { olives: 140, gate: 130, yard: 150, valley: 140, honey: 150, harvest: 160, salt: 140, barley: 170 };

  const tone = (cols, k, x, y) => cols[clamp(Math.floor(k + bayer(x, y) * 0.7), 0, cols.length - 1)];

  // ---------------------------------------------------------------- painting
  // A hillside in terraces: `bands` strips between the skyline and `foot`, each held up by a stone wall and
  // divided along its length into fields.
  function paintTerraces(L, { line, foot, bands, fields, patch, seed, air = 0 }) {
    const edge = (i, x) => {
      const start = line(x), u = i / bands;
      return start + (foot(x) - start) * u ** 1.3 + (i === 0 || i === bands ? 0 : (vnoise(x / 52, i * 3.7, seed) - 0.5) * 9 * (0.4 + u));
    };
    for (let x = 0; x < L.w; x++) {
      for (let i = 0; i < bands; i++) {
        const top = Math.round(edge(i, x)), end = Math.round(edge(i + 1, x)), wall = 2 + Math.floor((i / bands) * 3);
        const along = (x + h2(i, seed) * 300) / (patch * (0.7 + i * 0.12)), cell = Math.floor(along);
        const cols = fields[Math.floor(h2(cell, i * 13 + seed) * fields.length)], margin = along - cell < 0.03;
        for (let y = top; y < end; y++) {
          const u = (y - top) / Math.max(1, end - top), left = end - y;
          let c;
          if (left <= wall) c = left === wall ? LIME[0] : (x + (left % 2) * 3 + i * 5) % 6 === 0 ? LIME[4] : LIME[left === 1 ? 3 : 1 + (vnoise(x / 4, left, seed) > 0.5 ? 1 : 0)];
          else {
            const stalk = vnoise(x / 1.4, y / 3.2, seed + i) - 0.5, sweep = vnoise(x / 38, y / 9, seed + 5) - 0.5;
            c = margin ? cols[4] : tone(cols, 0.5 + u * 1.7 + stalk * 1.9 + sweep * 1.8 + (y === top ? -0.8 : 0), x, y);
          }
          L.put(x, y, air ? D.mixc(c, 0xc0d0dc, air) : c);
        }
      }
    }
  }

  // Standing corn, each stalk with its bent bearded ear.
  function paintCorn(L, count, tall, size, cols, seed, here) {
    for (let i = 0; i < count; i++) {
      const x0 = h2(i, seed) * L.w;
      if (here && !here(x0)) continue;
      const h = tall * (0.72 + h2(i, seed + 1) * 0.28), lean = (h2(i, seed + 2) - 0.3) * 15 * size, way = lean >= 0 ? 1 : -1, wide = size > 1.5 ? 2 : 1;
      const at = (u) => [x0 + lean * u * u, L.h - 1 - h * u];
      for (let j = 0; j < h; j++) {
        const [x, y] = at(j / h);
        for (let d = 0; d < wide; d++) L.put(x + d, y, cols[j < h * 0.4 ? 4 : d ? 3 : 2]);
      }
      if (i % 2 === 0) {
        const [x, y] = at(0.5);
        for (let j = 0; j < 12 * size; j++) L.put(x - j * way, y - Math.sin((j / (12 * size)) * 2.4) * 6 * size, cols[3]);
      }
      let [x, y] = at(1);
      const long = 13 * size;
      for (let j = 0; j < long; j++) {
        const a = -1.2 + (j / long) * 1.7;
        x += Math.cos(a) * way * 0.8;
        y += Math.sin(a) * 0.8;
        const half = (1 + size * 0.9) * Math.sin(Math.PI * Math.min(1, (j + 2) / long));
        for (let d = -half; d <= half; d++) L.put(x + d * 0.5, y + d * 0.7, j % 3 === 0 ? cols[2] : d < 0 ? cols[0] : cols[1]);
        if (j % 3 === 1) for (let b = 0; b < 6 * size; b++) L.put(x + way * b, y - b * 0.55 - 1, cols[0]);
      }
    }
  }

  // The clay oven of the country: a tapering jar without a bottom, built up in coils, open at the top, with a hole
  // at its foot for the fire.
  function paintOven(k) {
    const L = k.layer(76, 62), base = 60, mid = 37;
    for (let y = 8; y <= base; y++) {
      const u = (y - 8) / (base - 8), half = Math.round(17 + 17 * Math.sin(u * 1.5));
      for (let d = -half; d <= half; d++) {
        const across = (d + half) / (half * 2), coil = (y + Math.round(Math.sin(d / 9) * 1.2)) % 8;
        let k1 = 0.3 + across * 2.6 + u * 0.5 + (vnoise(d / 5, y / 4, 61) - 0.5) * 1.3 + (coil === 0 ? 0.9 : 0);
        if (u < 0.2) k1 += (0.2 - u) * 6 * vnoise(d / 4, 2, 62);
        L.put(mid + d, y, tone(CLAY, k1, mid + d, y));
      }
    }
    for (let d = -18; d <= 18; d++) for (let j = -3; j <= 3; j++) {
      const r = Math.hypot(d / 18, j / 3.4);
      if (r <= 1) r > 0.78 ? L.put(mid + d, 8 + j, j < 0 ? CLAY[2] : CLAY[0]) : L.glow(mid + d, 8 + j, [1, 0.58 + (1 - r) * 0.25, 0.24], 0.95);
    }
    for (let d = -9; d <= 9; d++) for (let y = 0; y < 15 * Math.sqrt(1 - (d / 9.6) ** 2); y++) {
      Math.abs(d) > 7 || y > 15 * Math.sqrt(1 - (d / 9.6) ** 2) - 2 ? L.put(mid - 4 + d, base - y, CLAY[4]) : L.glow(mid - 4 + d, base - y, y < 6 ? [1, 0.8, 0.36] : [0.94, 0.42, 0.16], 1);
    }
    return L;
  }

  // The runs of white linen either side of the open gate, the dyed curtain drawn back and tied to each post.
  function paintGate(L, x0, x1, from, to, base, h) {
    D.paintHangings(L, x0, from, base, h, 46);
    D.paintHangings(L, to, x1, base, h, 46);
    for (const [post, d] of [[from, 1], [to, -1]]) {
      for (let y = base - h; y < base - 2; y++) {
        const u = (y - base + h) / h, tie = 0.56, wide = u < tie ? 27 - 19 * (u / tie) ** 1.5 : 8 + 9 * ((u - tie) / (1 - tie)) ** 0.7;
        for (let i = 0; i < wide; i++) {
          const fold = Math.floor((i / wide) * 6), shade = clamp(Math.floor((i / wide) * 2.2 + (i % 4 === 3 ? 1 : 0) + bayer(i, y) * 0.5), 0, 2);
          L.put(post + d * i, y, Math.abs(u - tie) < 0.025 ? 0xf0c860 : DYED[fold % 3][shade]);
        }
      }
      for (let y = base - h - 4; y <= base; y++) for (let i = 0; i < 4; i++) L.put(post - 2 + i, y, y < base - h ? (i ? 0xc0c8d4 : 0xfcfcff) : PAL.wood[Math.min(i, 3)]);
    }
  }

  const slopeUp = (x) => 214 - 100 / (1 + Math.exp(-(x - 262) / 62)) + Math.sin(x / 47) * 3;
  const LEDGES = [[292, 178], [300, 142], [312, 128], [320, 88], [340, 78], [350, 46], [384, 38], [398, 22], [470, 30], [496, 14], [600, 14]];
  const crag = (x) => {
    const i = LEDGES.findIndex(([at]) => at > x);
    if (i === 0) return 400;
    const [x0, y0] = LEDGES[i - 1], [x1, y1] = LEDGES[i];
    return y0 + (y1 - y0) * ((x - x0) / (x1 - x0)) ** 0.8 + (vnoise(x / 3, 1, 74) - 0.5) * 7;
  };
  const shore = (x) => 196 + Math.sin(x / 58 + 1) * 12 + Math.sin(x / 19) * 3 - 26 * Math.exp(-(((x - 60) / 70) ** 2));
  const VALLEY_ROW = 178;

  function paintOlives(k) {
    const far = k.layer(560, 110), hill = k.layer(560, 160), land = k.layer(560, 270);
    D.paintRange(far, { ridge: D.ridge(21, 48, 46, 62, 0.5), cols: [0xb4c8dc, 0x98b0cc, 0x7c98ba, 0x6884a8], foot: 0xe4e4d0, grain: 24, light: 1, seed: 21 });
    const line = (x) => 50 - Math.sin((x - 130) / 105) * 26 + Math.sin(x / 33) * 3;
    paintTerraces(hill, { line, foot: () => 150, bands: 8, fields: [WHEAT, GREEN, WHEAT, VINE, GREEN], patch: 74, seed: 31, air: 0.16 });
    D.paintLand(land, {
      top: 0, line: (x) => 186 + Math.sin(x / 70 + 2) * 7, seed: 22, cols: [0xccdc84, 0xa4c464, 0x7ca44c, 0x588040, 0x3c6038],
      marks: [['grass', 13, [0xe8f0a0, 0xa0c460, 0x4c7438]], ['stone', 2, [0xf8ecd8, 0xc0b4a0, 0x807870]], ['grass', 3, [0xff9080, 0xd84848, 0x7c3038]], ['grass', 2, [0xfffce8, 0xe8dcb0, 0x7c8450]]],
      over: (x, y, p) => D.trail(x, y, 250 - (x - 280) * 0.08 + Math.sin(x / 40) * 4, 4 + p * 6, [0xf0d4a4, 0xd0a87c], 23),
    });
    const young = D.paintPlant(k, 'oak', 26, 0.42, OLIVE);
    return { olFar: far, olHill: hill, olLand: land, olGreat: D.paintPlant(k, 'oak', 24, 1.65, OLIVE), olYoung: young };
  }

  function paintCourt(k) {
    const far = k.layer(560, 100), hill = k.layer(560, 130), land = k.layer(560, 100), linen = k.layer(560, 100);
    D.paintRange(far, { ridge: D.ridge(41, 42, 38, 58, 0.5), cols: [0xe0b8bc, 0xc49cb0, 0xa484a4, 0x846c94], foot: 0xf8d8b0, grain: 22, light: 1, seed: 41 });
    paintTerraces(hill, { line: (x) => 34 + ((x - 300) / 90) ** 2 * 5 + Math.sin(x / 21) * 2, foot: () => 124, bands: 8, fields: [WHEAT, WHEAT, GREEN, VINE], patch: 66, seed: 43 });
    for (let y = 36; y < 124; y++) { // the road up from the gate, over the hill
      const u = (y - 36) / 88, cx = 294 + Math.sin(u * 5.2) * 24 * (1 - u * 0.4), half = 1 + u * u * 15;
      for (let d = -half; d <= half; d++) hill.put(cx + d, y, vnoise((cx + d) / 9, y / 2, 44) > 0.45 ? 0xfce0ac : 0xdcb080);
    }
    D.paintLand(land, {
      top: 180, line: 184, seed: 45, cols: [0xf0d49c, 0xe0b880, 0xc89c68, 0xa87c54, 0x845c44],
      marks: [['grass', 7, [0xd8dc88, 0x98a850, 0x5c7038]], ['stone', 3, [0xfcecd0, 0xccb090, 0x907460]]],
      over: (x, y, p) => (vnoise(x / 34, y / 7, 46) > 0.66 - p * 0.16 ? tone(GREEN, 0.8 + p * 2.2 + (vnoise(x / 5, y / 2, 47) - 0.5) * 2, x, y) : null),
    });
    paintGate(linen, 0, 560, 214, 372, 92, 74);
    return { gFar: far, gHill: hill, gLand: land, gLinen: linen, gAltar: D.paintAltar(k, 80) };
  }

  function paintYard(k) {
    const far = k.layer(640, 100), hill = k.layer(640, 200), land = k.layer(640, 110);
    D.paintRange(far, { ridge: D.ridge(51, 54, 50, 66, 0.5), cols: [0xa8a0c8, 0x8c88b8, 0x7070a4, 0x585c90], foot: 0xe8b0a8, grain: 24, light: 1, seed: 51 });
    const line = (x) => 124 - 74 / (1 + Math.exp(-(x - 350) / 46)) + Math.sin(x / 23) * 2;
    paintTerraces(hill, { line, foot: () => 176, bands: 7, fields: [GREEN, WHEAT, VINE, GREEN], patch: 62, seed: 53 });
    const houses = [[414, 82, 30, 20], [452, 78, 36, 24], [500, 74, 32, 22], [390, 108, 38, 25], [440, 110, 34, 28], [484, 106, 44, 26], [370, 140, 44, 30], [428, 144, 50, 33], [492, 140, 46, 31], [550, 136, 44, 34]];
    houses.forEach(([x, base, w, h], i) => D.paintHouse(hill, x, base, { w, h, cols: [0xfce8c4, 0xe4c49c, 0xc09c7c, 0x8c6c60], windows: [[6, 9], [w - 12, 9]], lit: i % 3 === 0, door: i > 5 ? Math.round(w / 2) - 6 : null, doorH: 17 }));
    D.paintLand(land, {
      top: 170, line: (x) => 176 + Math.sin(x / 60) * 4, seed: 55, cols: [0xe8c890, 0xd4a878, 0xb88860, 0x98684c, 0x704c40],
      marks: [['grass', 9, [0xc8dc80, 0x84a850, 0x486c3c]], ['stone', 4, [0xfcecd0, 0xccb090, 0x907460]]],
      over: (x, y, p) => (vnoise(x / 40, y / 9, 56) > 0.52 ? tone(GREEN, 0.8 + p * 2.4 + (vnoise(x / 5, y / 2, 57) - 0.5) * 2, x, y) : null),
    });
    return { yFar: far, yHill: hill, yLand: land, yOven: paintOven(k), yFig: D.paintPlant(k, 'oak', 58, 1.75, [0xb8d870, 0x84b450, 0x588c40, 0x3c6838, 0x284a30]) };
  }

  function paintValley(k) {
    const far = k.layer(560, 110), hill = k.layer(560, 190), land = k.layer(560, 110), linen = k.layer(400, 40);
    D.paintRange(far, { ridge: D.ridge(61, 46, 30, 120, 0.4), cols: [0xb0b8d8, 0x949ec8, 0x7884b4, 0x64709c], foot: 0xe4d0c8, grain: 24, light: -1, seed: 61 });
    const line = (x) => 118 - 82 / (1 + Math.exp(-(x - 330) / 42)) - 40 * Math.exp(-(((x - 10) / 74) ** 2)) + Math.sin(x / 27) * 3;
    paintTerraces(hill, { line, foot: () => 178, bands: 9, fields: [WHEAT, GREEN, WHEAT, VINE, GREEN, FALLOW], patch: 70, seed: 63 });
    const tree = D.paintPlant(k, 'oak', 64, 0.24, OLIVE);
    for (let i = 0; i < 17; i++) { const x = 20 + h2(i, 65) * 510, y = line(x) + 14 + h2(i, 66) * (150 - line(x)); D.stamp(hill, tree, Math.round(x - tree.w / 2), Math.round(y - tree.h)); }
    D.paintLand(land, {
      top: 170, line: (x) => 176 + Math.sin(x / 90) * 3, seed: 67, cols: [0xd4dc88, 0xacc468, 0x84a850, 0x608440, 0x446438],
      marks: [['grass', 12, [0xe8f0a0, 0xa4c464, 0x50783c]], ['stone', 2, [0xfcecd0, 0xccb8a0, 0x908070]], ['grass', 2.4, [0xff9c88, 0xd85450, 0x7c3438]]],
      over: (x, y, p) => D.trail(x, y, 212 + Math.sin(x / 46) * 4, 5 + p * 9, [0xf4d8a8, 0xd4ac80], 68),
    });
    D.paintHangings(linen, 2, 378, 38, 32, 24);
    return { vFar: far, vHill: hill, vLand: land, vLinen: linen, vTent: D.paintTabernacle(k, 0.56), vAltar: D.paintAltar(k, 36), vCorn: cornRow(k, 60, 34, 1.5, WHEAT, 69) };
  }
  function cornRow(k, count, tall, size, cols, seed, here) {
    const L = k.layer(600, Math.round(tall + 16 * size));
    paintCorn(L, count, tall, size, cols, seed, here);
    return L;
  }

  function paintHoney(k) {
    const far = k.layer(560, 100), hill = k.layer(560, 100), land = k.layer(560, 110), rock = k.layer(560, 270);
    D.paintRange(far, { ridge: D.ridge(71, 46, 44, 60, 0.5), cols: [0xa8d0dc, 0x8cb8d0, 0x709cc0, 0x5c84ac], foot: 0xdcecd8, grain: 22, light: -1, seed: 71 });
    paintTerraces(hill, { line: (x) => 34 + Math.sin(x / 74 + 1) * 13, foot: () => 98, bands: 6, fields: [GREEN, GREEN, VINE, WHEAT], patch: 80, seed: 73, air: 0.1 });
    D.paintRange(rock, { ridge: crag, cols: [0xfffaec, 0xf4e0c0, 0xccb0a0, 0x9488a0], foot: 0xe0d8b0, grain: 13, strata: 23, light: -1, seed: 75 });
    const bush = [0, 1].map((i) => D.paintPlant(k, i ? 'oak' : 'broom', 79 + i, i ? 0.34 : 0.62, [0xc8e078, 0x94bc54, 0x689444, 0x486c38, 0x304c30]));
    for (const [x, i] of [[306, 0], [331, 1], [368, 0], [428, 1], [452, 0], [484, 0]]) D.stamp(rock, bush[i], x - (bush[i].w >> 1), Math.round(crag(x)) - bush[i].h + 5);
    for (let y = 104; y < 176; y++) { // the cleft, and the combs that hang in it
      const u = (y - 104) / 72, half = 17 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.12)) * (0.8 + vnoise(1, y / 6, 76) * 0.4), cx = 400 + Math.sin(y / 15) * 4;
      for (let d = -half; d <= half; d++) rock.put(cx + d, y, d < -half + 2 ? 0x7c5c58 : d > half - 2 ? 0xf8dcb0 : tone([0x503840, 0x3c2834, 0x2c1c28], u * 1.5 + 0.4, d + 400, y));
    }
    for (const [x, y, w, h] of [[391, 112, 6, 22], [400, 114, 6, 32], [409, 118, 5, 20]]) {
      for (let j = 0; j < h; j++) for (let d = -Math.round(w * Math.sqrt(1 - (j / h) ** 2)); d <= w * Math.sqrt(1 - (j / h) ** 2); d++) {
        const cell = (j % 3 === 0) || (d + (Math.floor(j / 3) % 2) * 2 + 40) % 4 === 0;
        rock.put(x + d, y + j, cell ? 0xffd868 : d > w * 0.3 ? 0xa85c20 : 0xd88828);
      }
    }
    D.paintLand(land, {
      top: 165, line: (x) => 178 + Math.sin(x / 64) * 5, seed: 77, cols: [0xbce078, 0x90c858, 0x68a848, 0x488440, 0x306038],
      marks: [['grass', 13, [0xdcf494, 0x8ccc58, 0x3c7838]], ['grass', 8, [0xff8878, 0xe03c44, 0x7c2838]], ['grass', 3, [0xffffff, 0xe8d8f0, 0x708858]], ['stone', 2, [0xfff4dc, 0xccbca4, 0x8c8078]]],
    });
    return { hFar: far, hHill: hill, hLand: land, hRock: rock, hTree: D.paintPlant(k, 'oak', 78, 0.95, [0xe0f088, 0xacd860, 0x78b04c, 0x508840, 0x346438]), hTent: D.paintTabernacle(k, 0.14) };
  }

  function paintHarvest(k) {
    const far = k.layer(560, 170), mid = k.layer(560, 110), land = k.layer(560, 270);
    const peak = (x) => 122 - 96 * Math.exp(-(Math.abs((x - 176) / 92) ** 1.35)) - 34 * Math.exp(-(((x - 60) / 50) ** 2)) + (vnoise(x / 9, 1, 81) - 0.5) * 9;
    D.paintRange(far, { ridge: peak, cols: [0xd4e4f0, 0xa8c4e0, 0x80a4cc, 0x6488b4], foot: 0xe4ecdc, grain: 20, snow: 46, light: 1, seed: 81 });
    paintTerraces(mid, { line: (x) => 30 + Math.sin(x / 60) * 10, foot: () => 108, bands: 6, fields: [GREEN, VINE, WHEAT, GREEN], patch: 70, seed: 83, air: 0.14 });
    const line = (x) => slopeUp(x - 40);
    D.paintLand(land, {
      top: 0, line, seed: 85, swell: 1.5, cols: [0xffeca0, 0xf8d068, 0xe4b04c, 0xc48c3c, 0x986434],
      over: (x, y) => {
        const d = y - line(x);
        return d < 3 ? null : D.trail(x, y, line(x) + 14, 8, [0xfce4b8, 0xdcb488], 86);
      },
    });
    for (let i = 0; i < 9000; i++) { // the ears, small on the crest and tall near us
      const x = Math.floor(h2(i, 87) * 560), top = line(x), y = Math.round(top + 26 + h2(i, 88) * (280 - top - 26)), p = (y - top) / 160, tall = 4 + p * 13;
      for (let j = 0; j < tall; j++) land.put(x + Math.round((j / tall) ** 2 * 2), y - j, j > tall * 0.55 ? WHEAT[i % 3 === 0 ? 0 : 1] : WHEAT[p > 0.5 && i % 2 ? 4 : 3]);
    }
    return { wFar: far, wMid: mid, wLand: land, wTent: D.paintTabernacle(k, 0.26), wAltar: D.paintAltar(k, 14), wCorn: cornRow(k, 70, 42, 1.7, WHEAT, 89) };
  }

  function paintSalt(k) {
    const far = k.layer(560, 120), land = k.layer(560, 110);
    D.paintRange(far, { ridge: D.ridge(91, 52, 44, 84, 0.55), cols: [0xf8c4b0, 0xd898a0, 0xac7498, 0x7c5c8c], foot: 0xf0ccc0, grain: 17, light: -1, seed: 91 });
    D.paintLand(land, {
      top: 160, line: shore, seed: 93, cols: [0xffffff, 0xf4f4f4, 0xdce4ec, 0xbcccdc, 0x98a8c4],
      marks: [['stone', 6, [0xffffff, 0xd8e0ec, 0x94a4c0]], ['crack', 3, [0xffffff, 0xb0c0d4, 0x90a0bc]]],
      over: (x, y) => {
        const d = y - shore(x), n = vnoise(x / 40, y / 8, 94);
        return d < 4 ? (d < 2 ? 0xffffff : 0xa8e8e0) : n > 0.62 && y > 214 ? tone([0xf8dcb8, 0xe4bc94, 0xc49878], 0.4 + (n - 0.62) * 5, x, y) : null;
      },
    });
    const lumps = [0, 1, 2].map((q) => { // salt grown up out of the shallows
      const L = k.layer(70, 40);
      for (let i = 0; i < 9; i++) {
        const cx = 12 + h2(i, 95 + q) * 46, w = 6 + h2(i, 98 + q) * 8, high = (10 + h2(i, 101 + q) * 24) * (1 - Math.abs(cx - 35) / 50);
        for (let d = -w; d <= w; d++) for (let j = 0; j < high * Math.sqrt(1 - (d / w) ** 2); j++) L.put(cx + d, 39 - j, tone([0xffffff, 0xecf4f8, 0xc4d8e8, 0x98b0d0], 0.3 + (d / w + 1) * 1.1 + (vnoise(d / 3, j / 3, 104) - 0.5) * 1.4 - j / 40, d + 40, j));
      }
      return L;
    });
    return { sFar: far, sLand: land, sLumps: lumps };
  }

  function paintBarleyField(k) {
    const far = k.layer(560, 110), land = k.layer(560, 110);
    D.paintRange(far, { ridge: D.ridge(111, 50, 42, 58, 0.5), cols: [0xe89088, 0xb86484, 0x884c7c, 0x643c70], foot: 0xf8a870, grain: 22, light: 1, seed: 111 });
    D.paintLand(land, {
      top: 165, line: (x) => 178 + Math.sin(x / 80) * 4, seed: 113, cols: [0xc8d870, 0x9cb850, 0x789844, 0x58743c, 0x405434],
      marks: [['grass', 12, [0xe8f090, 0xa0c050, 0x486c34]], ['stone', 2, [0xfcdcb0, 0xc89c80, 0x805c58]]],
      over: (x, y, p) => (Math.hypot((x - 270) / 150, (y - 236) / 24) + (vnoise(x / 14, y / 4, 114) - 0.5) * 0.5 < 0.85 ? tone([0xf0c488, 0xd09c68, 0xa87450], 0.3 + p * 1.6, x, y) : null),
    });
    const sides = (x) => x < 150 || x > 420;
    return { bFar: far, bLand: land, bRows: [cornRow(k, 620, 26, 0.8, GREEN, 115), cornRow(k, 420, 40, 1.15, GREEN, 118)], bNear: cornRow(k, 90, 104, 2.5, [0xa8b85c, 0x748c40, 0x4c6834, 0x304828, 0x203420], 121, sides) };
  }

  // ---------------------------------------------------------------- things people handle
  // A clay bowl standing on row y, w half its width; `heap` 0 to 1 is how high what it holds rises over the rim.
  function bowl(P, x, y, w, heap, cols) {
    const h = Math.round(w * 0.75);
    for (let j = 0; j < h; j++) {
      const half = Math.round(w * (0.45 + 0.55 * Math.sqrt(j / (h - 1))));
      for (let d = -half; d <= half; d++) P.put(x + d, y - j, j === h - 1 ? CLAY[0] : tone(CLAY, 0.6 + ((d + half) / (half * 2 + 1)) * 2.4 + (j < 2 ? 0.8 : 0), x + d, y - j));
    }
    for (let d = -w + 1; d < w; d++) for (let j = 0; j < Math.sqrt(1 - (d / w) ** 2) * w * heap; j++) P.put(x + d, y - h - j, tone(cols, 0.2 + (d / w + 1) * 0.8, x + d, y - j));
  }
  const FLOUR = [0xfffcf0, 0xf4e8d0, 0xd8c4a8], DOUGH = [0xfcecc8, 0xe8cc9c, 0xc8a478], GRAIN = [0xfcf0a0, 0xd8c860, 0x98a048], BREAD = [0xfce0a4, 0xe0ac68, 0xa87040];
  const breads = (P, x, y, w, n) => { for (let i = 0; i < n; i++) { P.rect(x - w + (i % 2), y - i * 3 - 2, w * 2, 2, BREAD[0]); P.rect(x - w + 1 + (i % 2), y - i * 3, w * 2 - 2, 1, BREAD[2]); for (let d = -w + 2; d < w; d += 4) P.put(x + d, y - i * 3 - 1, BREAD[1]); } };
  function pour(P, t, x, y0, y1) {
    for (let y = y0; y < y1; y++) { P.glow(x, y, [1, 0.82, 0.3], 1); if ((y + Math.floor(t * 14)) % 5 < 3) P.glow(x + 1, y, [0.94, 0.66, 0.16], 1); }
  }
  function tears(P, t, x, y0, y1) { // frankincense, falling in pale drops
    for (let i = 0; i < 7; i++) { const u = (t * 0.9 + i / 7) % 1; P.glow(x + Math.round((h2(i, 131) - 0.5) * 12), y0 + u * u * (y1 - y0), [1, 0.96, 0.8], 1); }
  }
  function grass(P, t, x0, x1, y0, lit, dark) {
    for (let i = 0; i < 130; i++) {
      const x = Math.round(x0 + h2(i, 141) * (x1 - x0)), y = Math.round(y0 + h2(i, 142) * (270 - y0)), gust = Math.sin(t * 1.5 - x / 44), tall = 3 + (y - y0) / 13;
      for (let j = 0; j < tall; j++) P.put(Math.round(x + gust * 2 * (j / tall) ** 2), y - j, gust > 0.4 ? lit : dark);
    }
  }
  const sway = (t, i, amp) => Math.round(Math.sin(t * 1.2 - i * 0.7) * amp);
  const glance = (t, i) => (Math.sin(t * 0.5 + i * 2.1) > 0.6 ? 'down' : 'ahead');

  // ---------------------------------------------------------------- the places
  function olives(f, s, A, t, v) {
    f.camera(s.track('camO', v > 0.5 ? 14 : 0, 7));
    D.shine(f, 392, 74, { r: 10, halo: 120 });
    D.drift(f, t, A.fair, 0.05, 2, { x: 160, y: 58 });
    f.layer(A.olFar, 0.2, { x: -30, y: 68 });
    f.layer(A.olHill, 0.5, { x: -30, y: 82 });
    f.layer(A.olLand, 1, { x: -40 });
    D.place(f, A.olYoung, 452, 200);
    D.place(f, A.olYoung, 404, 194);
    const P = f.at(1);
    grass(P, t, -10, 510, 196, 0xe8f0a0, 0x84b04c);
    D.place(f, A.olGreat, 104, 230);
    for (let i = 0; i < 26; i++) { const x = 254 + i * 4, high = 10 + Math.round(vnoise(i / 4, 1, 151) * 3); for (let j = 0; j < high; j++) for (let d = 0; d < 4; d++) P.put(x + d - 2, 242 - j, tone(LIME, (j > high - 3 ? 0.1 : 2.1) + i / 20 + (vnoise((x + d) / 5, j / 3, 152) - 0.5) * 1.6, x + d, j)); }
    bowl(P, 304, 231, 13, 0.55, FLOUR);
    const oil = v > 1.2 && v < 5.6, spice = v > 3.6;
    D.drawCast(f, s, A.mem, {
      man: { ...MAN, x: 270, y: 236, scale: 2, dir: 1, look: 'down', hold: 'jar', hand: oil ? [11, -21] : [7, -14] },
      wife: { ...WIFE, x: 338, y: 238, scale: 2, dir: -1, look: 'down', hand: spice ? [10, -20] : [5, -14] },
    }, { man: 252, wife: 362 }, { wind: 0.5 });
    if (oil) pour(P, t, 298, 192, 217);
    if (spice) tears(P, t, 314, 202, 216);
    f.light(306, 214, 60, 0.35 + Math.sin(t * 1.4) * 0.05, 1);
    D.flock(f.at(0), t, 5, 84, 0x54688c);
  }

  function gate(f, s, A, t, v, n) {
    f.camera(s.track('camG', n === 3 ? 26 : 0, 4));
    D.shine(f, n === 2 ? 262 : 300, n === 2 ? 88 : 60, { r: 11, halo: 150 });
    f.layer(A.gFar, 0.2, { x: -30, y: 84 });
    f.layer(A.gHill, 0.7, { x: -36, y: 72 });
    f.layer(A.gLand, 1, { x: -40, y: 180 });
    f.layer(A.gLinen, 1, { x: -40, y: 104 });
    const P = f.at(1);
    for (let x = -10; x < 510; x++) { // wind going along the linen
      if (x > 172 && x < 334) continue;
      const w = Math.sin(x / 19 - t * 1.3) + Math.sin(x / 47 - t * 0.7);
      if (w > 1.2) for (let y = 130; y < 192; y++) if (bayer(x, y) < (w - 1.2) * 0.9) P.put(x, y, LINEN[2]);
    }
    const lit = s.track('memorial', n === 2 && v > 4 ? 1.3 : 0.55, 1.4);
    D.fire(P.as('fire'), t, 104, 193, 27, 10 + lit * 26, 1);
    D.place(f, A.gAltar, 104, 236);
    f.light(104, 176, 130, 0.35 + lit * 0.3, 1);
    A.smoke = { x: f.sx(104), y: 160, size: 5, k: lit * 0.8, lean: -50, tint: 0xf8dcb8 };
    const cast = {};
    if (n === 2) {
      cast.giver = { ...MAN, x: v < 0.2 ? 262 : 212, y: 236, scale: 2, dir: -1, hand: [8, -14] };
      cast.priest = { person: 'eleazar', ...PRIEST, x: v < 3.2 ? 178 : 160, y: 236, scale: 2, dir: v < 3.2 ? 1 : -1, look: 'down', hand: v > 1.6 && v < 3 ? [7, -15] : v > 3.8 ? [9, -23] : null };
      cast.aaron2 = { person: 'aaron', ...PRIEST, x: 40, y: 240, scale: 2, dir: 1, look: glance(t, 1) };
    } else {
      const eat = (i) => (Math.sin(t * 0.9 + i * 2) > 0.2 ? [4, -19] : [7, -12]);
      cast.priest = { person: 'eleazar', ...PRIEST, x: 254, y: 238, scale: 2, dir: 1, pose: 'sit', hand: eat(0), look: glance(t, 0) };
      cast.aaron3 = { person: 'aaron', ...PRIEST, x: 344, y: 236, scale: 2, dir: -1, pose: 'sit', hand: eat(1) };
      cast.ithamar = { person: 'japheth', ...PRIEST, x: 382, y: 250, scale: 2, dir: -1, pose: 'sit', hand: eat(2), look: glance(t, 2) };
    }
    const at = D.drawCast(f, s, A.mem, cast, { giver: 262, priest: 178, aaron2: 40, aaron3: 362, ithamar: 400 }, { walk: () => ({ pace: 60, max: 4.5 }), wind: 0.4 });
    if (n === 2 && at.giver) bowl(P, Math.round(at.giver.x) - 17, 214, 9, v > 2.4 ? 0.35 : 0.6, FLOUR);
    if (n === 2 && v > 3.6 && v < 5) for (let i = 0; i < 9; i++) P.glow(142 - i * 3, 190 - Math.sin(i / 3) * 6 + ((t * 20 + i) % 4), [1, 0.94, 0.76], 1);
    if (n === 3) { bowl(P, 302, 250, 13, 0.4, FLOUR); breads(P, 326, 252, 9, 2); }
    grass(P, t, -10, 510, 244, 0xe4e490, 0x88a048);
    D.flock(f.at(0), t, 4, 70, 0x64588c);
  }

  function yard(f, s, A, t, v, n) {
    f.camera(s.track('camY', { 4: 0, 5: 64, 6: 84, 7: 100 }[n], 4));
    if (n < 6) D.overcast(f); else D.shine(f, 210, 138, { r: 10, halo: 110, cols: [0xffe8b0, 0xf8a878] });
    const dark = s.track('stars', n < 6 ? 0.9 : 0, 3);
    if (dark > 0.02) D.drawStars(f, t, A.stars, dark);
    if (n < 6) D.moon(f, 214, 66, 0.25, 9);
    f.layer(A.yFar, 0.2, { x: -30, y: 76 });
    f.layer(A.yHill, 0.6, { x: -30, y: 28 });
    f.layer(A.yLand, 1, { x: -30, y: 170 });
    D.place(f, A.yFig, 34, 222);
    const P = f.at(1), flick = Math.sin(t * 7) * 0.05 + Math.sin(t * 12.7) * 0.04;
    grass(P, t, -10, 600, 206, 0xc8dc80, 0x688c44);
    for (let i = 0; i < 9; i++) { const y = 176 - ((t * 9 + i * 7) % 26); P.glow(137 + Math.sin(t * 3 + i) * 5, y, [1, 0.62, 0.24], 0.9); }
    D.place(f, A.yOven, 136, 236);
    f.light(132, 186, 120, 0.75 + flick, 1);
    f.light(130, 228, 70, 0.6 + flick, 1);

    // the hearth: three stones, the fire between them, and the pan over it
    const HX = 356, deep = n === 7;
    if (n >= 5) {
      D.fire(P.as('fire'), t, HX, 240, 17, 15, 1);
      f.light(HX, 228, 125, 0.85 + flick, 1);
    }
    for (const dx of [-21, 0, 21]) for (let j = 0; j < 13; j++) for (let d = -5; d <= 5; d++) if (Math.hypot(d / 5.5, (j - 5) / 8) < 1 && (dx || j < 5)) P.put(HX + dx + d, 242 - j, tone([0xc0a898, 0x94807c, 0x685860, 0x443c48], 0.6 + d / 6 + (13 - j) / 9, HX + d, j));
    if (deep) {
      for (let j = 0; j < 14; j++) { const half = Math.round(18 + 7 * Math.sqrt(j / 13)); for (let d = -half; d <= half; d++) P.put(HX + d, 229 - j, tone(CLAY, 1.2 + ((d + half) / (half * 2)) * 2 + (j < 3 ? 1 : 0) - (j === 13 ? 1.2 : 0), HX + d, j)); }
      for (const d of [-1, 1]) for (let i = 0; i < 6; i++) P.rect(HX + d * (25 + i) - (d < 0 ? 1 : 0), 219 - (i > 3 ? 1 : 0), 2, 3, CLAY[2]);
      for (let d = -22; d <= 22; d++) P.glow(HX + d, 215, Math.sin(d * 0.9 + t * 6) > 0.3 ? [1, 0.88, 0.46] : [0.88, 0.6, 0.18], 1);
      for (let i = 0; i < 8; i++) { const u = (t * 1.4 + h2(i, 161)) % 1; P.glow(HX - 18 + i * 5, 214 - Math.sin(u * Math.PI) * 6, [1, 0.86, 0.44], 1); }
      for (const d of [-11, 1, 12]) P.rect(HX + d - 4, 213 + Math.round(Math.sin(t * 3 + d)), 9, 2, BREAD[0]);
    } else {
      for (let d = -29; d <= 29; d++) { const top = 226 + Math.round((d / 29) ** 2 * 4); for (let j = 0; j < 4; j++) P.put(HX + d, top + j, j === 0 ? CLAY[1] : CLAY[j > 2 ? 4 : 3]); }
      if (n === 5 && v > 1.4) { const done = clamp((v - 1.4) / 3, 0, 1); for (let d = -17; d <= 17; d++) { P.put(HX + d, 224, h2(d, 162) < done * 0.4 ? BREAD[2] : BREAD[0]); P.put(HX + d, 225, BREAD[1]); } }
    }
    // the low bench where the bread is laid
    P.rect(262, 236, 44, 3, PAL.wood[0]); P.rect(262, 239, 44, 2, PAL.wood[2]); P.rect(265, 241, 3, 8, PAL.wood[3]); P.rect(300, 241, 3, 8, PAL.wood[3]);
    const cast = {};
    if (n === 4) {
      cast.baker = { ...WIFE, x: v < 0.3 ? 238 : 184, y: 240, scale: 2, dir: -1, look: 'down', hand: v > 2.6 ? (Math.sin(t * 1.6) > 0 ? [10, -25] : [7, -16]) : [7, -14] };
      cast.child = { person: 'rebekah', cloth: [0xf4cc68, 0xd09c40, 0x94682c], x: 236, y: 244, scale: 1, dir: -1, look: glance(t, 3) };
      breads(P, 284, 235, 10, v > 3 ? 3 : 2);
    } else {
      cast.baker = { ...WIFE, x: n === 7 ? 398 : 400, y: 244, scale: 2, dir: -1, pose: 'kneel', look: 'down', hand: n === 5 ? (v > 1 ? [12, -11] : [5, -10]) : n === 7 ? (Math.sin(t * 1.3) > 0 ? [9, -17] : [7, -14]) : [6, -10] };
      cast.child = { person: 'rebekah', cloth: [0xf4cc68, 0xd09c40, 0x94682c], x: n === 7 ? 438 : 248, y: 246, scale: 1, dir: n === 7 ? -1 : 1, look: glance(t, 3) };
      if (n === 6) cast.husband = { ...MAN, x: v < 0.2 ? 200 : 244, y: 250, scale: 2, dir: 1, look: 'down', hold: v > 3 ? 'jar' : null, hand: v > 3 ? [11, -21] : [9, -12] };
      if (n === 7) cast.husband = { ...MAN, x: 296, y: 254, scale: 2, dir: 1, look: 'down', hand: [6, -14], hold: 'jar' };
      if (n < 6) breads(P, 284, 235, 10, 3);
    }
    if (n === 6) { // broken in pieces, and the oil over them
      const apart = clamp((v - 1.2) / 1.4, 0, 1);
      for (let i = 0; i < 6; i++) { const x = Math.round(284 + (i - 2.5) * (5 + apart * 1.6)); P.rect(x - 2, 232 - (i % 2) * Math.round(apart * 2), 5, 3, BREAD[i % 2]); P.rect(x - 2, 234, 5, 1, BREAD[2]); if (v > 4) P.glow(x, 232, [1, 0.88, 0.4], 1); }
    }
    D.drawCast(f, s, A.mem, cast, { baker: 238, child: 236, husband: 200 }, { walk: () => ({ pace: 70, max: 2.6 }), wind: 0.3 });
    if (n === 6 && v > 3.4) pour(P, t, 274, 211, 231);
    A.smoke = { x: f.sx(n === 4 ? 137 : HX), y: n === 4 ? 172 : 208, size: 3, k: 0.5, lean: 46, tint: n < 6 ? 0x9c90c0 : 0xf0c8b0 };
  }

  function valley(f, s, A, t, v, n) {
    f.camera(s.track('camV', { 8: 16, 9: 0, 10: 8, 16: 0 }[n], 5));
    if (n === 16) D.overcast(f); else if (n === 8) D.shine(f, 214, 62, { r: 10, halo: 120 }); else D.shine(f, 176, 116, { r: 12, halo: 150, cols: [0xfff0b8, 0xf8a068] });
    if (n === 16) D.drawStars(f, t, A.stars, 1);
    else D.drift(f, t, A.fair, 0.05, 2, { x: 40, y: 56, tint: n === 8 ? null : [1, 0.72, 0.7] });
    f.layer(A.vFar, 0.2, { x: -30, y: 66 });
    f.layer(A.vHill, 0.6, { x: -30 });
    f.layer(A.vLand, 1, { x: -40, y: 170 });
    f.layer(A.vLinen, 1, { x: 22, y: 160 });
    D.place(f, A.vTent, 148, 206);
    const P = f.at(1), AX = 302, burn = s.track('burn', n === 9 ? (v > 2.2 ? 1.5 : 0.5) : n === 16 ? (v > 2 ? 1.5 : 0.7) : 0.5, 1.6);
    D.fire(P.as('fire'), t, AX, 191, 11, 5 + burn * 22, 1);
    D.place(f, A.vAltar, AX, 212);
    f.light(AX, 184, n === 16 ? 150 : 90, 0.3 + burn * (n === 16 ? 0.36 : 0.3), 1);
    A.smoke = { x: f.sx(AX), y: 172, size: n === 8 ? 3 : 5, k: burn * 0.75, lean: 54, tint: { 8: 0xf4f0e8, 9: 0xf8c0a0, 10: 0xf0b0a0, 16: 0xc890a0 }[n] };
    const cast = {};
    if (n === 8 || n === 9) {
      cast.vman = { ...MAN, x: n === 8 ? (v < 0.2 ? 444 : 350) : 372, y: 222, dir: -1, hand: n === 8 ? [7, -13] : null, look: n === 9 ? 'up' : 'ahead' };
      cast.vwife = { ...WIFE, x: n === 8 ? (v < 0.2 ? 460 : 368) : 388, y: 226, dir: -1, look: n === 9 ? 'up' : 'ahead' };
      cast.vpriest = { person: 'eleazar', ...PRIEST, x: n === 8 ? 334 : 326, y: 216, dir: n === 8 ? 1 : -1, hand: n === 9 && v > 1 ? [7, -20] : n === 8 && v > 3 ? [7, -13] : null };
      cast.vaaron = { person: 'aaron', ...PRIEST, x: 276, y: 216, dir: 1, look: glance(t, 1) };
    } else if (n === 10) {
      const eat = (i) => (Math.sin(t * 0.9 + i * 2) > 0.2 ? [4, -17] : [7, -11]);
      cast.epriest = { person: 'eleazar', ...PRIEST, x: 334, y: 228, dir: 1, pose: 'sit', hand: eat(0) };
      cast.eaaron = { person: 'aaron', ...PRIEST, x: 372, y: 226, dir: -1, pose: 'sit', hand: eat(1) };
      cast.vithamar = { person: 'japheth', ...PRIEST, x: 382, y: 236, dir: -1, pose: 'sit', hand: eat(2) };
    } else {
      cast.npriest = { person: 'eleazar', ...PRIEST, x: 330, y: 218, dir: -1, hand: v > 1 ? [7, -20] : [6, -13] };
      cast.naaron = { person: 'aaron', ...PRIEST, x: 270, y: 218, dir: 1, look: 'up' };
      cast.nman = { ...MAN, x: v < 0.2 ? 392 : 366, y: 228, dir: -1, look: v > 3 ? 'up' : 'ahead' };
      cast.nwife = { ...WIFE, x: v < 0.2 ? 408 : 384, y: 232, dir: -1, look: v > 3 ? 'up' : 'ahead' };
    }
    const at = D.drawCast(f, s, A.mem, cast, { vman: 444, vwife: 460, vpriest: 334, vaaron: 276, epriest: 334, eaaron: 372, vithamar: 382, npriest: 330, naaron: 270, nman: 392, nwife: 408 }, { walk: () => ({ pace: 26, max: 4 }), wind: 0.5 });
    if (n === 8 && at.vman && at.vman.x > 348) bowl(P, Math.round(at.vman.x) - 9, 211, 5, 0.5, BREAD);
    if (n === 10) { bowl(P, 352, 232, 7, 0.4, BREAD); breads(P, 354, 240, 5, 2); }
    if (n === 16) { f.light(376, 212, 44, 0.4, 1); for (let i = 0; i < 12; i++) { const u = (t * 0.4 + i / 12) % 1; P.glow(AX + Math.sin(t * 2 + i * 3) * 10 * u + u * 14, 180 - u * 60, [1, 0.8 - u * 0.3, 0.4], 1 - u * 0.4); } }
    if (n !== 16) D.flock(f.at(0), t, 5, 82, n === 8 ? 0x54688c : 0x5c3c64);
    f.layer(A.vCorn, 1, { x: -40 + sway(t, 0, 2), y: 280 - A.vCorn.h });
    f.layer(A.vCorn, 1, { x: -86 + sway(t, 1, 3), y: 290 - A.vCorn.h });
  }

  function honey(f, s, A, t, v) {
    f.camera(s.track('camH', v > 0.5 ? 16 : 0, 6));
    D.shine(f, 90, 56, { r: 10, halo: 110 });
    D.drift(f, t, A.fair, 0.05, 2.4, { x: 260, y: 66 });
    f.layer(A.hFar, 0.2, { x: -30, y: 74 });
    f.layer(A.hHill, 0.5, { x: -30, y: 92 });
    D.place(f, A.hTent, 196, 176, { depth: 0.7, flat: true });
    f.layer(A.hRock, 1, { x: -20 });
    f.layer(A.hLand, 1, { x: -40, y: 165 });
    const P = f.at(1);
    D.place(f, A.hTree, 62, 206);
    grass(P, t, -10, 510, 190, 0xdcf494, 0x74b84c);
    for (let i = 0; i < 4; i++) { // honey running down the rock
      const x = 372 + i * 8, long = 14 + h2(i, 171) * 22;
      for (let j = 0; j < long; j++) P.glow(x + Math.round(Math.sin(j / 7 + i) * 1.2), 146 + (i % 2) * 6 + j, (j + Math.floor(t * 5)) % 11 < 3 ? [1, 0.92, 0.56] : [0.96, 0.66, 0.16], 1);
    }
    for (let i = 0; i < 14; i++) { // the bees
      const a = t * (1.1 + h2(i, 172)) + i * 2, x = Math.round(372 + Math.cos(a) * (14 + h2(i, 173) * 46)), y = Math.round(134 + Math.sin(a * 1.7) * 24);
      P.put(x, y, 0x3c2820); P.put(x + 1, y, 0xf8c030); P.put(x, y - 1, 0xf4fcff);
    }
    f.light(382, 142, 60, 0.45 + Math.sin(t * 1.7) * 0.06, 1);
    const rise = clamp(v / 4, 0, 1), turned = v > 2.6;
    bowl(P, 226, 240, 13, 0.4 + rise * 0.6, DOUGH);
    breads(P, 178, 242, 10, 3);
    D.drawCast(f, s, A.mem, {
      hwife: { ...WIFE, x: turned ? 206 : 200, y: 238, scale: 2, dir: turned ? -1 : 1, pose: 'kneel', look: 'down', hand: turned ? [11, -8] : [7, -13] },
      hman: { ...MAN, x: turned ? 284 : 330, y: 230, scale: 2, dir: turned ? -1 : 1, look: turned ? 'ahead' : 'up', hand: turned ? null : [9, -21] },
    }, { hwife: 200, hman: 330 }, { walk: () => ({ pace: 26, max: 4 }), wind: 0.5 });
    A.smoke = { x: Math.round(212 - f.camX * 0.7), y: 168, size: 1.5, k: 0.7, lean: 24, tint: 0xf8f8f0 };
    D.flock(f.at(0), t, 5, 90, 0x48708c);
  }

  function harvest(f, s, A, t, v) {
    f.camera(s.track('camW', v > 0.5 ? 14 : 0, 7));
    D.shine(f, 392, 52, { r: 10, halo: 120 });
    D.drift(f, t, A.fair, 0.05, 2, { x: 100, y: 72 });
    f.layer(A.wFar, 0.15, { x: -30, y: 26 });
    f.layer(A.wMid, 0.4, { x: -30, y: 116 });
    f.layer(A.wLand, 1, { x: -40 });
    const P = f.at(1), feet = (x) => Math.round(slopeUp(x) + 14);
    for (let x = -10; x < 510; x++) { // the wind crossing the wheat
      const gust = Math.sin(x / 26 - t * 1.1) + Math.sin(x / 61 - t * 0.6);
      if (gust > 0.9) for (let y = feet(x) + 14; y < 270; y += 2) if (bayer(x + (y >> 2), y) < (gust - 0.9) * 0.5) P.put(x, y, WHEAT[0]);
    }
    for (const x of [236, 262, 408, 434, 456]) { // sheaves standing on the stubble
      const y = Math.round(slopeUp(x) + 34);
      P.shadow(x, y, 7, 14);
      for (let j = 0; j < 20; j++) { const half = 2 + Math.abs(j - 11) * 0.55; for (let d = -half; d <= half; d++) P.put(x + d, y - j, j === 11 ? 0x9c5c34 : WHEAT[clamp(Math.floor(1.7 + d / 4 + ((Math.round(d) + 9) % 3 === 0 ? 1 : 0) + bayer(x + d, j) * 0.6), 0, 4)]); }
    }
    D.place(f, A.wTent, 60, 222);
    D.place(f, A.wAltar, 118, 226);
    const come = s.p('2:12', 9), FILE = [0, 17, 40, 56, 84, 101, 122, 150, 166, 190];
    FILE.forEach((back, i) => {
      const x = Math.round(300 - come * 108 + back), y = feet(x) + (i % 3) * 2, going = come < 0.985;
      const who = ['boaz', 'ruth', 'jacob', 'leah', 'joseph', 'rachel', 'laban', 'naomi', 'david', 'hannah'][i];
      D.person(P, x, y, { who, figure: 'crowd', dir: -1, pose: going ? 'walk' : 'stand', frame: t * 4 + i, hand: [7, -14], look: going ? 'ahead' : glance(t, i), wind: Math.sin(t + i) * 0.4 });
      bowl(P, x - 9, y - 11, 5, 0.9, i % 3 === 0 ? [0xe85c58, 0xb83450, 0x7c2440] : i % 3 === 1 ? WHEAT : VINE);
    });
    D.person(P, 158, feet(158), { who: 'eleazar', ...PRIEST, dir: 1, hand: v > 4 ? [7, -14] : null, blink: t % 4.6 < 0.12 });
    D.flock(f.at(0), t, 6, 86, 0x4c6c94);
    f.layer(A.wCorn, 1, { x: -40 + sway(t, 0, 3), y: 292 - A.wCorn.h });
    f.layer(A.wCorn, 1, { x: -80 + sway(t, 1, 3), y: 298 - A.wCorn.h });
  }

  function salt(f, s, A, t, v) {
    f.camera(s.track('camS', v > 0.5 ? 14 : 0, 7));
    D.shine(f, 356, 46, { r: 10, halo: 110 });
    D.drawSea(f, t, 142, [0xe8fff4, 0x74ecdc, 0x34c4cc, 0x189cb8], 0.1);
    f.layer(A.sFar, 0.3, { x: -30, y: 24 });
    const P = f.at(1);
    for (const [x, y, i] of [[168, 172, 1], [410, 176, 0], [300, 166, 2], [462, 186, 1]]) f.layer(A.sLumps[i], 1, { x: x - 35, y: y - 39 });
    f.layer(A.sLand, 1, { x: -40, y: 160 });
    for (const [x, y, i] of [[24, 220, 0], [452, 254, 2]]) D.place(f, A.sLumps[i], x, y, { flat: true });
    for (let i = 0; i < 40; i++) { const x = Math.round(h2(i, 181) * 510), y = Math.round(208 + h2(i, 182) * 60); if (Math.sin(t * 2 + i * 1.7) > 0.6) P.glow(x, y, [1, 1, 1], 1); }
    // the gatherers along the shore, small, and their donkey
    D.drawCrowd(f, s, A.mem, 'gather', 5, (i) => ({ x: [70, 88, 128, 396, 418][i], y: [204, 208, 216, 216, 222][i], scale: 1, dir: i % 2 ? -1 : 1, pose: i === 1 || i === 3 ? 'work' : 'stand', look: glance(t, i), hold: i === 2 ? 'sack' : undefined, frame: t * 2 }));
    D.creature(D.scaled(P, 164, 222, 2), 'donkey', 164, 222, { dir: -1, frame: 0 });
    bowl(P, 268, 246, 13, 0.55, FLOUR);
    D.drawCast(f, s, A.mem, {
      sman: { ...MAN, x: v < 0.2 ? 222 : 246, y: 246, scale: 2, dir: 1, look: 'down', hand: v > 1.6 ? [9, -19] : [6, -13] },
      swife: { ...WIFE, x: 302, y: 248, scale: 2, dir: -1, pose: 'kneel', look: 'down', hand: [9, -11] },
    }, { sman: 222, swife: 306 }, { walk: () => ({ pace: 20, max: 2 }), wind: 0.6 });
    if (v > 1.8) for (let i = 0; i < 16; i++) { const u = (t * 0.9 + i / 16) % 1; P.glow(265 + (h2(i, 183) - 0.5) * (4 + u * 14), 211 + u * u * 21, [1, 1, 1], 1); }
    f.light(268, 230, 50, 0.3, 1);
    D.flock(f.at(0), t, 4, 92, 0x7c6490);
  }

  function barley(f, s, A, t, v, n) {
    f.camera(s.track('camB', n === 15 ? 16 : 0, 5));
    D.shine(f, n === 14 ? 352 : 350, n === 14 ? 104 : 118, { r: 19, halo: 190, cols: [0xfff4b8, 0xf88850] });
    f.layer(A.bFar, 0.2, { x: -30, y: 108 });
    f.layer(A.bLand, 1, { x: -40, y: 165 });
    f.layer(A.bRows[0], 0.8, { x: -50 + sway(t, 0, 1.6), y: 196 - A.bRows[0].h });
    f.layer(A.bRows[1], 1, { x: -50 + sway(t, 1, 2.4), y: 214 - A.bRows[1].h });
    const P = f.at(1), flick = Math.sin(t * 7) * 0.05 + Math.sin(t * 12.7) * 0.04, FX = 250;
    D.fire(P.as('fire'), t, FX, 236, 13, n === 14 ? 26 : 17, 1);
    for (let i = 0; i < 5; i++) P.line(FX - 16 + i * 5, 239 - (i % 2) * 2, FX - 4 + i * 5, 236 + (i % 2) * 2, PAL.wood[2 + (i % 2)], 2);
    f.light(FX, 220, 140, (n === 14 ? 0.85 : 0.6) + flick, 1);
    const beat = n === 14 && Math.sin(t * 4) > 0;
    const cast = {
      bman: { ...MAN, x: n === 14 ? 208 : 270, y: 240, scale: 2, dir: 1, look: 'down', hold: n === 15 ? 'jar' : null, hand: n === 14 ? [9, -17] : v > 1.4 ? [11, -21] : [7, -14] },
      bwife: { ...WIFE, x: 336, y: 242, scale: 2, dir: -1, pose: 'kneel', look: 'down', hand: n === 14 ? (beat ? [8, -20] : [9, -13]) : v > 3.2 ? [10, -18] : [6, -12] },
    };
    if (n === 14) { // full ears beaten out on a stone
      for (let j = 0; j < 9; j++) for (let d = -15; d <= 15; d++) if (Math.abs(d) < 16 - j * 0.4) P.put(312 + d, 248 - j, tone(LIME, (j > 6 ? 0.1 : 1.4) + (d + 15) / 18, 312 + d, j));
      for (let i = 0; i < 12; i++) P.put(302 + i * 2, 239 - (i % 2), GRAIN[i % 3]);
      if (beat) for (let i = 0; i < 6; i++) P.put(304 + i * 3, 234 - h2(i, Math.floor(t * 4)) * 8, GRAIN[0]);
    } else bowl(P, 304, 248, 13, 0.5, GRAIN);
    D.drawCast(f, s, A.mem, cast, { bman: 208, bwife: 336 }, { walk: () => ({ pace: 40, max: 1.6 }), wind: 0.6 });
    if (n === 14) for (let i = 0; i < 5; i++) { // a sheaf of green ears held over the flame
      const a = -0.44 + i * 0.22, dx = Math.cos(a), dy = Math.sin(a), toasted = clamp(v / 9, 0, 0.5);
      P.line(219, 206, 226 + dx * 12, 206 + dy * 12, 0xe0d078, 1);
      for (let j = 0; j < 13; j++) {
        const half = j < 2 || j > 10 ? 1 : 2;
        for (let d = -half; d <= half; d++) P.put(226 + dx * (12 + j) - dy * d, 206 + dy * (12 + j) + dx * d, d === half ? 0x34502c : h2(i, j >> 1) < toasted ? 0xd08c3c : j % 3 === 0 ? 0x88ac48 : 0xe0f088);
      }
    }
    if (n === 14) { P.rect(beat ? 318 : 316, beat ? 200 : 214, 3, beat ? 14 : 22, PAL.wood[1]); }
    if (n === 15 && v > 1.8) pour(P, t, 298, 201, 233);
    if (n === 15 && v > 3.4) tears(P, t, 310, 208, 232);
    A.smoke = { x: f.sx(FX), y: 210, size: 3, k: 0.55, lean: -44, tint: 0xf8b088 };
    D.flock(f.at(0), t, 6, 84, 0x643458);
    f.layer(A.bNear, 1, { x: -50 + sway(t, 2, 3), y: 300 - A.bNear.h });
  }

  const PLACES = { olives, gate, yard, valley, honey, harvest, salt, barley };
  D.scene({
    id: 'grain-offering',
    textArea: 'top',
    verses: {
      '2:1': 'Morning under an old olive tree. A man pours oil over a bowl of fine flour, and his wife lays frankincense on it.',
      '2:2': 'Sunrise in the open gate of the court. The priest takes a handful from the man’s bowl and burns it on the altar as its memorial.',
      '2:3': 'The rest is most holy. Aaron and his sons sit down inside the court and eat it.',
      '2:4': 'Before dawn, a clay oven glows in the yard. The woman bakes flat cakes and wafers in it, without leaven.',
      '2:5': 'She lays a cake on a pan over the hearth, and it browns in the firelight.',
      '2:6': 'The day breaks. Her husband parts the cake in pieces and pours oil over them.',
      '2:7': 'Fine flour and oil in the deep pan now: the cakes bob in it, and the oil spits.',
      '2:8': 'They carry it down through the terraced hills to the tabernacle and hold it out to the priest.',
      '2:9': 'Evening. He lays the memorial of it on the altar. The flame leaps, and the smoke goes up over the valley.',
      '2:10': 'What is left goes to Aaron and his sons, who sit together by the altar and eat.',
      '2:11': 'Spring in the hills. Dough swells with leaven, and honey runs from a cleft in the rock. They turn from both, for neither may be burned to the LORD.',
      '2:12': 'Harvest. A line of people brings the firstfruits down through the wheat to the priest. The altar has no fire for these.',
      '2:13': 'The white shore of the Salt Sea. The man lets salt fall over the flour: the salt of the covenant, never to be left out.',
      '2:14': 'Sundown in the green barley. He holds the first full ears in the fire, and she beats the grain out of them on a stone.',
      '2:15': 'He pours oil on the beaten grain, and she lays frankincense on it.',
      '2:16': 'Night. The priest burns the memorial of it, grain, oil and all the frankincense, and the sparks go up toward the stars.',
    },
    setup(k) {
      const fair = k.layer(900, 70);
      D.paintCloud(fair, 'cumulus', 201, [0xfffcf0, 0xf4e8dc, 0xd4d4dc, 0xacb8cc], 0.42);
      return {
        mem: {}, fair, stars: D.makeStars(130, 520, 130),
        ...paintOlives(k), ...paintCourt(k), ...paintYard(k), ...paintValley(k), ...paintHoney(k), ...paintHarvest(k), ...paintSalt(k), ...paintBarleyField(k),
      };
    },
    frame(f, s, A) {
      const n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), HORIZON[where], 2.4);
      f.haze = 0.08;
      f.wash = 0.45;
      A.smoke = null;
      PLACES[where](f, s, A, s.now, s.vt, n);
    },
    post(f, s, A) {
      if (A.smoke) D.rise(f, s.now, A.smoke.x, A.smoke.y, A.smoke.size, A.smoke.k, A.smoke.lean, A.smoke.tint);
    },
  });
})(globalThis.Diorama);
