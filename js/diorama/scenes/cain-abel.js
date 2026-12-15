// Genesis 4. A rock shelter east of Eden, looking out from its dark at the first child's first morning.
// Two brothers, two kinds of ground: ploughed rows and a high pasture. Two altars on a bare hilltop, and
// two smokes, one straight up and one flat along the ground. Then the grain: a field of it as high as a
// man's shoulder under a storm, two who wade into it and one who comes out, and a hollow in the stalks.
// Then the road to Nod and a city growing by firelight, harp and forge and boast; and morning again at
// last, a new son, and people on a hilltop calling on the name of the LORD.
// Its own: the standing grain. It fills the frame, closes over what is done in it, and dies where it grew.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, noise1, bayer, clamp, lerp, smooth, TAU } = D;

  const SKIES = {
    birth: { cols: [0x584c84, 0xa4709c, 0xec9c98, 0xfcc89c, 0xffecc4], amb: [1, 0.84, 0.78] },
    toil: { cols: [0x5c94c8, 0x90b8d8, 0xc8d8d4, 0xf0e4c0, 0xfcecc4], amb: [1.08, 1.02, 0.92] },
    offering: { cols: [0x6c5078, 0xb46c74, 0xec9860, 0xfcc470, 0xffe8a4], amb: [1.02, 0.82, 0.64] },
    wrath: { cols: [0x38384c, 0x5c5460, 0x8c7468, 0xb89470, 0xd4b080], amb: [0.78, 0.7, 0.68] },
    storm: { cols: [0x1c2030, 0x30343f, 0x4c4c4c, 0x747058, 0xa09468], amb: [0.78, 0.74, 0.66] },
    ash: { cols: [0x241c2c, 0x44303c, 0x744444, 0xa8604c, 0xd08858], amb: [0.76, 0.6, 0.56] },
    road: { cols: [0x060818, 0x0e1230, 0x1c2048, 0x30305c, 0x4c4468], amb: [0.46, 0.48, 0.7] },
    nod: { cols: [0x08060f, 0x140e1e, 0x261a2c, 0x402634, 0x603638], amb: [0.5, 0.42, 0.5] },
    seth: { cols: [0x4c88c4, 0x84b4d8, 0xc0dce0, 0xf0ecc8, 0xfff8d8], amb: [1.06, 1.02, 0.92] },
    call: { cols: [0x5c74b4, 0xa498b8, 0xf4bc94, 0xffdc90, 0xfff8d0], amb: [0.94, 0.8, 0.7] },
  };
  const num = (ref) => Number(ref.split(':')[1]);
  const skyName = (n) => (n === 1 ? 'birth' : n === 2 ? 'toil' : n <= 4 ? 'offering' : n <= 7 ? 'wrath' : n === 8 ? 'storm' : n <= 15 ? 'ash' : n === 16 ? 'road' : n <= 24 ? 'nod' : n === 25 ? 'seth' : 'call');
  const placeOf = (n) => (n === 1 || n === 25 ? 'shelter' : n === 2 ? 'farm' : n <= 7 ? 'altars' : n <= 15 ? 'grain' : n === 16 ? 'road' : n <= 24 ? 'city' : 'call');
  const GOLD = [0xf8dc88, 0xe0b058, 0xb07c3c, 0x7c5434], WITHER = [0xa89484, 0x84706a, 0x605054, 0x403840];

  // Barley: each stalk bends at the top under a bearded ear. Stalks grow from the layer's bottom row.
  function paintBarley(L, count, tall, size, cols, seed) {
    const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => h2(b, seed + 5) - h2(a, seed + 5));
    for (const i of order) {
      const x0 = h2(i, seed) * L.w, h = tall * (0.72 + h2(i, seed + 1) * 0.28), lean = (h2(i, seed + 2) - 0.35) * 14 * size, w = size > 1.5 ? 2 : 1;
      const at = (u) => [x0 + lean * u * u, L.h - 1 - h * u];
      for (let j = 0; j < h; j++) { const [x, y] = at(j / h); for (let d = 0; d < w; d++) L.put(x + d, y, j < h * 0.4 ? cols[3] : d ? cols[2] : cols[1 + (i % 2)]); }
      if (i % 3 === 0) { const [lx, ly] = at(0.5); for (let j = 0; j < 11 * size; j++) L.put(lx + j * (i % 2 ? 1 : -1), ly - Math.sin((j / (11 * size)) * 2.4) * 5 * size, cols[2]); }
      let [x, y] = at(1);
      for (let j = 0; j < 13 * size; j++) {
        const a = -1.2 + (j / (13 * size)) * 1.7 * (lean >= 0 ? 1 : 1), dx = Math.cos(a) * (lean >= 0 ? 1 : -1); x += dx * 0.8; y += Math.sin(a) * 0.8;
        const half = (1 + size * 0.9) * Math.sin(Math.PI * Math.min(1, (j + 2) / (13 * size)));
        for (let d = -half; d <= half; d++) L.put(x + d * 0.5, y + d * 0.7, (j + (d > 0 ? 1 : 0)) % 3 === 0 ? cols[2] : d < 0 ? cols[0] : cols[1]);
        if (j % 3 === 1) for (let b = 0; b < 6 * size; b++) L.put(x + dx * b, y - b * 0.55 - 1, cols[0]);
      }
    }
  }
  function altar(L, cx, base, w, h, seed) { // unhewn stones, piled
    const S = [0xdccbb8, 0xb09c90, 0x80706c, 0x544a50];
    for (let r = 0, y = base; y > base - h; r++) { const rh = 7 + h2(r, seed) * 4, half = w / 2 - r * 1.5; for (let x = -half; x < half;) { const sw = 8 + h2(x + r * 9, seed) * 10; L.ellipse(cx + x + sw / 2, y - rh / 2, sw / 2 + 0.6, rh / 2 + 0.8, (px, py) => { const v = (py - y + rh) / rh + (px - cx - x) / sw * 0.35; return S[clamp(Math.floor(v * 3.2 + (vnoise(px / 3, py / 3, seed) - 0.5) * 1.2), 0, 3)]; }); x += sw; } y -= rh - 1; }
  }
  // A column of smoke: rising straight (flat 0) or dragged along the ground (flat 1). In post.
  function smoke(f, t, x, y, k, flat, col) {
    D.particles(t, 0.07, 6.5, (i, age, u) => {
      const up = lerp(age * 30, 4 + Math.sin(age + i) * 3 - age * age * 0.5, flat), over = lerp(Math.sin(i * 1.3 + age) * (2 + age * 1.6), -age * 26 + Math.sin(i + age) * 4, flat);
      f.puff(x + over, y - up, 5 + u * (flat ? 12 : 22), (1 - u) * 0.85 * k, col);
    });
  }

  const D1 = 112, D2 = 356; // Cain's altar and Abel's
  const HOLLOW = 206; // where Abel falls in the grain
  const crest = (x) => 208 - 12 * Math.sin((x + 20) / 160) + 3 * Math.sin(x / 27);

  // the city: houses along one street, put up as the generations pass
  const HOUSES = [
    { x: 150, w: 96, h: 88, at: 17, door: 40 }, { x: 34, w: 84, h: 66, at: 18, door: 50 }, { x: 290, w: 100, h: 74, at: 18, door: 18 },
    { x: -60, w: 80, h: 92, at: 18, door: 44 }, { x: 420, w: 92, h: 96, at: 18, door: 60 }, { x: 560, w: 96, h: 64, at: 19, door: 30 },
  ];
  const HEARTH = 262, HARP = 500, FORGE = 610, TENTS = 840;

  D.scene({
    id: 'cain-abel',
    textArea: 'top',
    verses: {
      '4:1': 'From inside a rock shelter east of Eden: rose dawn over empty country, and in the mouth of the cave Eve holds her newborn son up to the light.',
      '4:2': 'Years on. Cain breaks the ground in long dark rows; across the slope, Abel watches his sheep in the high pasture.',
      '4:3': 'A bare hilltop at evening. Cain lays sheaves of his grain on an altar of stones.',
      '4:4': 'On the other altar, Abel’s offering burns up bright, and its smoke goes straight to heaven.',
      '4:5': 'The sky closes over. Cain’s smoke crawls along the ground, and he turns his face away.',
      '4:6': 'A light comes near to Cain where he stands.',
      '4:7': 'At his heel a darkness is crouching, like a beast at a door.',
      '4:8': 'Storm light on standing grain. The brothers wade out into it, talking. Cain’s arm goes up, and Abel goes down among the stalks and is not seen again.',
      '4:9': 'The storm has gone by. The light comes over the field, and Cain stands in it alone.',
      '4:10': 'From the hollow in the grain, something red stirs and rises from the ground.',
      '4:11': 'He looks at his hand.',
      '4:12': 'The field dies around him, gold to grey.',
      '4:13': 'He goes down on his knees among the dead stalks.',
      '4:14': 'He gets up, and looks out over the empty earth.',
      '4:15': 'He lifts his face, and a mark is set on him: a small light on his brow.',
      '4:16': 'Night, and a road over bare hills. One small figure goes east with the mark upon him; far behind, the gate of Eden still burns.',
      '4:17': 'Firelight in the land of Nod. Cain’s wife holds their son Enoch, and behind them the first house of a city goes up.',
      '4:18': 'House after house rises along the street, and light after light on the hill behind: Irad, Mehujael, Methusael, Lamech.',
      '4:19': 'Lamech stands in the street with his two wives, Adah and Zillah.',
      '4:20': 'Beyond the last house, Jabal keeps his cattle among black tents.',
      '4:21': 'Jubal sits against a wall, plucking the strings of a harp.',
      '4:22': 'Tubal-cain hammers at a white-hot forge and the sparks fly over the roofs; his sister Naamah looks on.',
      '4:23': 'Lamech calls his wives to him and speaks.',
      '4:24': 'He flings up his arms in a boast, and the forge roars up red behind him.',
      '4:25': 'The rock shelter again, in clear morning, with green outside it now. Eve holds another son, Seth.',
      '4:26': 'Sunrise on the hilltop. Seth holds his own son Enos, and round a new altar people kneel and call upon the name of the LORD.',
    },

    setup(k) {
      // the shelter: the dark of the rock, and the country outside it at two times
      const cave = k.layer(520, 270);
      for (let y = 0; y < 270; y++) for (let x = 0; x < 520; x++) {
        const r = Math.hypot((x - 286) / 196, (y - 150) / 112) + (vnoise(x / 26, y / 20, 301) - 0.5) * 0.3 + (vnoise(x / 7, y / 6, 302) - 0.5) * 0.07;
        const floor = y > 226 + Math.sin(x / 40) * 4 + (vnoise(x / 12, 3, 303) - 0.5) * 5;
        if (r < 1 && !floor) continue;
        const edge = floor ? (y - 226) / 44 + Math.abs(x - 286) / 400 : (r - 1) * 2.4, tone = edge * 4 + (vnoise((x + y * 0.5) / 13, (y - x * 0.2) / 5, 304) - 0.5) * 2.4;
        cave.put(x, y, (floor ? [0xe8b490, 0xb07c68, 0x78504c, 0x503438, 0x34242c] : [0xc08468, 0x7c5050, 0x543840, 0x382630, 0x241a24])[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, 4)]);
      }
      const bareFar = k.layer(560, 120); D.paintRange(bareFar, { ridge: D.ridge(305, 66, 56, 90, 0.4), cols: [0xe8b49c, 0xc48c88, 0x9c6c7c, 0x7c5874], grain: 20, strata: 12, seed: 305 });
      const plain = k.layer(560, 90), plainG = k.layer(560, 90), pl = (x) => 168 + Math.sin(x / 50) * 4;
      D.paintLand(plain, { top: 160, line: pl, bottom: 240, seed: 306, cols: [0xf0bc98, 0xd49478, 0xb07260, 0x8c5850], marks: [['stone', 4, [0xf8d0ac, 0xb47c68, 0x7c5050]]] });
      D.paintLand(plainG, { top: 160, line: pl, bottom: 240, seed: 307, cols: [0xd0d488, 0xa4b864, 0x789c50, 0x548044], marks: [['grass', 18, [0xdce494, 0x8cac58, 0x44703f]]] });
      const tree = D.paintPlant(k, 'oak', 308, 0.95, [0xd0dca4, 0xa0b480, 0x748c68, 0x506c58]);

      // the farm: rows running away from the reader, and the pasture climbing beside them
      const farm = k.layer(520, 220), hill = (x) => 152 - 86 * smooth(clamp((x - 200) / 260, 0, 1)) + Math.sin(x / 33) * 3;
      const split = (y) => 270 + (270 - y) * 0.55 + Math.sin(y / 15) * 7; // where plough land stops
      D.paintLand(farm, {
        top: 50, line: hill, seed: 311, cols: [0xc8d490, 0xa4bc68, 0x7c9c4c, 0x58803f, 0x3e6438], marks: [['grass', 12, [0xdce898, 0x8cac54, 0x44703c], (x, y) => x > split(y) + 4]],
        over: (x, y) => {
          if (x > split(y) || y < 154) return null;
          if (x > split(y) - 5) return bayer(x, y) < 0.5 ? 0x8c6c44 : 0x6c8c44;
          const u = (x - 210) / (y - 128), r = D.mod(u * 5.2 + 0.2, 1), clod = vnoise(x / 4, y / 2.4, 312);
          return r < 0.24 ? (clod > 0.4 ? 0xd89468 : 0xb87450) : r < 0.55 ? (clod > 0.6 ? 0xa4643f : 0x8c5240) : r < 0.8 ? 0x5c3434 : clod > 0.5 ? 0x84bc50 : 0x4c5c38;
        },
      });
      const hillsB = k.layer(560, 100); D.paintRange(hillsB, { ridge: D.ridge(313, 72, 54, 110, 0.3), cols: [0xb8ccd8, 0x94b0c8, 0x7898b8, 0x6484a8], grain: 24, seed: 313 });

      // the hilltop of the altars
      const top = k.layer(520, 110); D.paintLand(top, { top: 160, line: (x) => crest(x - 20), bottom: 278, seed: 321, cols: [0xe0a868, 0xb07c54, 0x805848, 0x583e40, 0x3c2c34], marks: [['grass', 12, [0xf0c880, 0xa08050, 0x4c3838]], ['stone', 3, [0xe8c8a0, 0x9c7c6c, 0x54444c]]] });
      const altars = k.layer(520, 270); altar(altars, D1 + 20, 222, 62, 40, 322); altar(altars, D2 + 20, 216, 62, 40, 323);
      const lid = k.layer(800, 130); D.paintCloud(lid, 'bars', 324, [0xa8909c, 0x7c6c7c, 0x5c5468, 0x3c3a50], 0.9);

      // the grain
      const field = k.layer(520, 170); D.paintLand(field, { top: 100, line: (x) => 122 + Math.sin(x / 70) * 5, bottom: 230, seed: 331, cols: [0xd8c078, 0xc49c54, 0xa07840, 0x7c5a38], marks: [['grass', 46, [0xf0d484, 0xb88c48, 0x80603c]]] });
      const dead = k.layer(520, 170); D.paintLand(dead, { top: 100, line: (x) => 122 + Math.sin(x / 70) * 5, bottom: 230, seed: 331, cols: [0x9c8c88, 0x80706c, 0x645458, 0x4c4048], marks: [['grass', 30, [0xb4a498, 0x7c6c68, 0x4c4048]], ['crack', 4, [0, 0, 0x382c34]]] });
      const stand = (cols) => [[460, 34, 0.7, 46, 341], [330, 46, 1.05, 66, 342], [210, 26, 1.6, 98, 343], [84, 20, 2.5, 130, 344]].map(([count, tall, size, h, seed], i) => { const L = k.layer(580, h); paintBarley(L, count, tall, size, i < 2 ? cols : cols, seed); return L; });

      // the road over the hills by night
      const r1 = k.layer(560, 130), r2 = k.layer(560, 120), r3 = k.layer(560, 110);
      D.paintRange(r1, { ridge: D.ridge(351, 70, 60, 130, 0.3), cols: [0x6c6c9c, 0x4c4c80, 0x383a68, 0x2a2c54], grain: 34, seed: 351 });
      D.paintRange(r2, { ridge: (x) => 26 + 22 * Math.sin(x / 80 + 1) + 5 * Math.sin(x / 21), cols: [0x80789c, 0x58527c, 0x403c62, 0x2e2c4c], grain: 40, seed: 352 });
      D.paintLand(r3, { top: 170, line: (x) => 206 - 20 * Math.sin(x / 110 + 0.4), seed: 353, cols: [0x9c8ca4, 0x746884, 0x544c68, 0x38344c], marks: [['stone', 5, [0xb4a8bc, 0x6c6480, 0x2c2a40]]], over: (x, y) => D.trail(x, y, 232 - 18 * Math.sin(x / 110 + 0.4), 5, [0xb8a8b4, 0x9c8c9c], 354) });

      // the city
      const M = [0xe8a878, 0xc07c58, 0x8c5448, 0x5c383c];
      const houses = HOUSES.map((h, i) => { const L = k.layer(h.w + 14, h.h + 2); D.paintHouse(L, 0, h.h + 1, { w: h.w, h: h.h, side: 12, cols: M, brick: i % 2 === 0, door: h.door, doorH: 46, seed: 361 + i }); for (let y = 0; y < 40; y++) for (let x = 2; x < 22; x++) { const px = h.door - 5 + x, py = h.h - y; if (x < 4 || x > 19 || y > 37) L.put(px, py, PAL.wood[3]); else L.glow(px, py, [1, 0.62 - y * 0.006, 0.24], 0.95 - y * 0.016); } for (let x = 8; x < h.w - 14; x += 20) if (Math.abs(x - h.door) > 18) L.rect(x, 16, 7, 9, 0x2c1c24); return L; });
      const town = k.layer(1000, 130); D.paintTown(town, { rows: 4, rise: (x) => 64 * Math.sin(clamp(x / 1000, 0, 1) * Math.PI) ** 0.7, cols: [0x8c5c5c, 0x6c4450, 0x4c3040, 0x34222f], haze: 0.35, hazeCol: 0x4c3040, lit: 0.55, seed: 371 });
      const street = k.layer(1100, 60); D.paintLand(street, { top: 210, line: (x) => 218 + Math.sin(x / 60) * 2, seed: 372, cols: [0xb88468, 0x98684f, 0x78504a, 0x583c40], marks: [['stone', 5, [0xc89c80, 0x7c5850, 0x44303a]], ['clod', 5, [0xc08c70, 0, 0x4c363c]]] });
      const tents = [[100, 52, 0.15], [80, 42, 0.2]].map(([w, h, o]) => D.paintTent(k, { w, h, poles: 3, cols: [0x5c4a4c, 0x3c3034, 0x241c24], stripe: 0x744c48, open: [o, 0.8] }));

      // the hilltop of 4:26
      const rise = k.layer(520, 90); D.paintLand(rise, { top: 180, line: (x) => 226 - 22 * Math.exp(-(((x - 270) / 150) ** 2)) + Math.sin(x / 24) * 1.5, bottom: 278, seed: 381, cols: [0xf0cc80, 0xb4a058, 0x747c48, 0x4c5c40], marks: [['grass', 24, [0xfce49c, 0xa49c54, 0x445038]]] });
      const last = k.layer(90, 60); altar(last, 45, 56, 66, 34, 382);
      const mist = k.layer(760, 80); D.paintCloud(mist, 'bars', 383, [0xfff4d8, 0xfcd8b0, 0xe4b0a0], 0.75);
      return { cave, bareFar, plain, plainG, tree, farm, hill, hillsB, top, altars, lid, field, dead, gold: stand(GOLD), grey: stand(WITHER), r1, r2, r3, houses, town, street, tents, rise, last, mist, stars: D.makeStars(340, 520, 190), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where); A.n = n; A.v = v; A.where = where; A.mark = null;
      const { night } = D.daylight(f, s, SKIES, skyName(n), { shelter: 172, farm: 120, altars: 206, grain: 124, road: 190, city: 210, call: 216 }[where], 3);
      A.night = night; f.haze = 0.1; f.wash = 0.75; f.camera(0); D.overcast(f);
      ({ shelter, farm, altars, grain, road, city, call })[where](f, s, A, t, v, n);
    },

    post(f, s, A) {
      const t = s.now, n = A.n, v = A.v;
      if (A.where === 'shelter') {
        D.shaft(f, t, 250, 250, 0.7, { spread: 60, lean: n === 1 ? -120 : 90, color: n === 1 ? 0xffdcb8 : 0xfffce0 });
        for (let i = 0; i < 30; i++) { const x = 110 + (h2(i, 1) * 300 + t * 3) % 300, y = 80 + h2(i, 2) * 150 + Math.sin(t + i) * 5; if (Math.sin(t * 1.2 + i * 2) > 0.2) f.add(x, y, 0.4, 0.32, 0.18); }
      } else if (A.where === 'altars') {
        smoke(f, t, D2, 166, A.abelFire, 0, n <= 4 ? 0xfff0d0 : 0xd8ccc4);
        smoke(f, t, D1, 172, A.cainFire, s.track('flat', n >= 5 ? 1 : 0, 2), 0x6c6068);
        if (n === 4) D.shaft(f, t, D2, 196, s.track('accepted', 1, 2), { spread: 34, lean: 0 });
        light(f, t, A.lx, 150, A.near, 46);
        const sin = s.track('sin', n === 7 ? 1 : 0, 2.2);
        if (sin > 0.01) { // something low and dark behind his heel, breathing, with two dull sparks for eyes
          const cx = 226, base = 226, breathe = Math.sin(t * 1.5) * 1.6;
          for (let y = base - 36; y <= base + 3; y++) for (let x = cx - 50; x <= cx + 46; x++) {
            const u = (x - cx) / 46, back = 20 * Math.max(0, 1 - ((u - 0.25) / 0.72) ** 2) + 11 * Math.exp(-(((u + 0.55) / 0.16) ** 2)) + breathe + (vnoise(x / 3, t * 0.8, 9) - 0.5) * 4;
            const k = (back - (base - y)) / 5; if (k * sin > bayer(x, y)) f.blend(x, y, 0x0c0810, 0.86);
          }
          const e = sin * (0.7 + 0.3 * Math.sin(t * 2.3)); for (const x of [196, 203]) { f.add(x, base - 20 - breathe, 0.9 * e, 0.34 * e, 0.1 * e); f.add(x + 1, base - 20 - breathe, 0.6 * e, 0.2 * e, 0.05 * e); }
        }
      } else if (A.where === 'grain') {
        if (n === 8) { // rain-wind over the field
          for (let i = 0; i < 70; i++) { const x = D.mod(h2(i, 1) * 560 - t * (150 + h2(i, 2) * 90), 560) - 40, y = 90 + h2(i, 3) * 170; for (let j = 0; j < 7; j++) f.blend(x + j, y - j * 0.25, i % 3 ? 0xe8d494 : 0xb8bcb8, 0.4); }
          const bolt = Math.max(0, 1 - Math.abs(v - 4.3) * 3); if (bolt > 0) for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) if (bolt * 0.8 > bayer(x, y)) f.blend(x, y, 0xf4f0dc, 0.3);
        }
        light(f, t, A.lx, 130, A.near, 62);
        const cry = s.track('cry', n === 10 ? 1 : n === 11 ? 0.4 : 0, 1.6);
        if (cry > 0.01) D.particles(t, 0.025, 3.4, (i, age, u) => { const x = HOLLOW + (h2(i, 1) - 0.5) * 74 + Math.sin(age * 2 + i) * 4, y = 214 - age * 26, k = cry * Math.sin(u * Math.PI); f.add(x, y, 0.95 * k, 0.2 * k, 0.12 * k); f.add(x, y + 1, 0.6 * k, 0.1 * k, 0.06 * k); });
        if (n >= 12) D.haze(f, t, 130, 262, 0x8c7c7c, 0.5, 0.05);
      } else if (A.where === 'road') D.haze(f, t, 150, 214, 0x8c88b0, 0.55, 0.03);
      else if (A.where === 'city') {
        const fx = f.sx(FORGE, 1);
        if (n >= 22) D.particles(t, n === 24 ? 0.008 : 0.02, 1.7, (i, age, u) => { const a = -Math.PI / 2 + (h2(i, 7) - 0.5) * 2, sp = (n === 24 ? 110 : 74) * (0.5 + h2(i, 8)); f.add(fx + Math.cos(a) * sp * age, 206 + Math.sin(a) * sp * age + age * age * 42, 1 - u, 0.6 * (1 - u), 0.18 * (1 - u)); });
        smoke(f, t, f.sx(HEARTH, 1), 214, 0.3, 0, 0x4c3c48);
        D.particles(t, 0.12, 3, (i, age, u) => f.add(f.sx(HEARTH, 1) + Math.sin(i * 2 + age * 2) * (4 + age * 5), 226 - age * 34, 0.9 * (1 - u), 0.45 * (1 - u), 0.12 * (1 - u)));
        if (n === 21) for (let i = 0; i < 7; i++) { const u = (t * 0.22 + i / 7) % 1; f.add(f.sx(HARP, 1) + 16 + u * 60 + Math.sin(u * 9 + i) * 5, 196 - u * 50 + Math.cos(i * 2) * 8, 0.9 * (1 - u), 0.75 * (1 - u), 0.4 * (1 - u)); }
      } else if (A.where === 'call') {
        D.shaft(f, t, 250, 190, 0.8, { spread: 60, lean: 0, color: 0xfffce0 });
        smoke(f, t, 250, 176, 0.55, 0, 0xfff4dc);
      }
      if (A.mark) { const [x, y, k] = A.mark, q = k * (0.8 + 0.2 * Math.sin(t * 2.2)); for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) { const d = Math.hypot(dx, dy) / 5.5; if (d < 1) f.add(x + dx, y + dy, (1 - d) ** 2 * q, (1 - d) ** 2 * 0.8 * q, (1 - d) ** 2 * 0.42 * q); } }
    },
  });

  // The LORD drawing near, as light.
  function light(f, t, x, y, k, r) {
    if (k < 0.01) return;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const d = Math.hypot(dx * 1.4, dy) / r; if (d < 1 && (1 - d) ** 1.5 * k > bayer(Math.round(x + dx), Math.round(y + dy))) f.blend(x + dx, y + dy, 0xfff4cc, 0.42); }
    for (let i = 0; i < 26; i++) { const a = t * 0.5 + i * 0.8, q = 8 + (i % 6) * r * 0.19; if (Math.sin(t * 2 + i) > 0) f.add(x + Math.cos(a) * q, y + Math.sin(a * 1.3) * q * 0.9, 0.8 * k, 0.7 * k, 0.4 * k); }
  }

  function shelter(f, s, A, t, v, n) {
    const late = n === 25;
    D.shine(f, late ? 330 : 176, late ? 70 : 146, { r: 10, halo: 90 });
    f.layer(A.bareFar, 0, { x: -40, y: 78, tint: late ? [0.86, 1, 1.04] : undefined });
    f.layer(late ? A.plainG : A.plain, 0, { x: -40, y: 160 });
    if (late) { D.place(f, A.tree, 372, 204); for (let i = 0; i < 4; i++) D.creature(f.at(0), 'sheep', 176 + i * 23, 190 + (i % 2) * 7, { dir: i % 2 ? 1 : -1, pose: 'graze' }); }
    else { const T = f.at(0); for (let i = 0; i < 10; i++) T.glow(148 + h2(i, 1) * 5, 160 - h2(i, Math.floor(t * 11)) * 12, [1, 0.6, 0.2], 1); } // the sword at Eden's gate, far off
    f.light(264, 160, 190, 0.5, 0);
    f.layer(A.cave, 0, { x: -20, y: 0 });
    const P = f.at(0); // the night's fire, burnt low
    for (let i = 0; i < 8; i++) P.ellipse(378 + Math.cos(i * 0.8) * 15, 252 + Math.sin(i * 0.8) * 4, 4, 2.6, i % 2 ? 0x84706c : 0x544448);
    D.fire(P, t, 378, 252, 7, late ? 5 : 13, 0.9); f.light(378, 244, 70, late ? 0.25 : 0.6, 0);
    const skins = { wear: 'skins', scale: 3 };
    D.drawCast(f, s, A.mem, late
      ? { eve25: { ...skins, person: 'eve', x: 236, dir: 1, hold: 'baby', hand: [4, -15], look: 'down', smile: v > 2 }, adam25: { ...skins, person: 'adam', x: 300, dir: -1, hand: [7, -15], look: 'down', smile: true } }
      : { eve1: { ...skins, person: 'eve', x: 226, dir: -1, hold: 'baby', hand: v > 1.6 ? [6, -20] : [4, -15], look: v > 1.6 ? 'ahead' : 'down', smile: true }, adam1: { ...skins, person: 'adam', x: 294, dir: -1, look: 'ahead', smile: true } },
    { eve25: 236, adam25: 300, eve1: 226, adam1: 294 }, { feet: () => 256, fade: 0.4 });
  }

  function farm(f, s, A, t, v) {
    D.shine(f, 92, 44, { r: 9, halo: 80 });
    f.layer(A.hillsB, 0, { x: -40, y: 62 });
    f.layer(A.farm, 0, { x: -20, y: 50 });
    const P = f.at(0);
    for (let i = 0; i < 13; i++) { const x = 318 + h2(i, 1) * 140 + Math.sin(t * 0.15 + i * 2) * 5, y = 110 + h2(i, 2) * 90 + (460 - x) * 0.18; D.creature(P, 'sheep', Math.round(x), Math.round(y), { dir: i % 2 ? 1 : -1, pose: Math.sin(t * 0.3 + i) > -0.2 ? 'graze' : null }); }
    for (const [x, y] of [[404, 250], [446, 238], [352, 258]]) D.creature(D.scaled(P, x, y, 2), 'sheep', x, y, { dir: x > 400 ? -1 : 1, pose: 'graze' });
    D.drawCast(f, s, A.mem, {
      cain2: { person: 'cain', x: 128, y: 250, dir: 1, pose: 'work', scale: 3 },
      abel2: { person: 'abel', x: 378, y: 222, dir: -1, hold: 'staff', hand: [4, -14], scale: 2, look: v % 6 < 3 ? 'ahead' : 'up' },
    }, { cain2: 128, abel2: 378 }, { fade: 0.4 });
  }

  function altars(f, s, A, t, v, n) {
    if (n <= 4) D.shine(f, 236, 186, { r: 12, halo: 130 });
    const lid = s.track('lid', n >= 5 ? 1 : 0, 3);
    if (lid > 0.01) { D.drift(f, t, A.lid, 0, 7, { y: -46 + lid * 20, reveal: lid }); D.drift(f, t, A.lid, 0, 12, { y: -76 + lid * 20, x: 120, reveal: lid }); }
    f.layer(A.top, 0, { x: -20, y: 160 });
    const P = f.at(0);
    const cf = s.track('cainFire', n >= 5 ? 0.3 : 0.6, 2), af = s.track('abelFire', n >= 4 ? 1 : 0.35, 1.6);
    D.fire(P, t, D1, 178, 13, 18, cf); D.fire(P, t, D2, 172, 18, 46, af);
    f.layer(A.altars, 0, { x: -20, y: 0 });
    for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) P.put(D1 - 22 + i * 3 + Math.round((i - 4) * j * 0.12), 182 - j, j > 8 ? 0xfcdc80 : j === 4 ? 0x7c4c34 : i % 2 ? 0xd0a04c : 0xb07c3c); // his sheaves
    A.cainFire = n >= 3 ? 0.8 : 0; A.abelFire = af;
    f.light(D1, 166, 70, cf * 0.5, 0); f.light(D2, 150, 130, af * 0.9, 0);
    A.near = s.track('near', n >= 6 ? 1 : 0, 2); A.lx = 92;
    if (A.near > 0.01) f.light(A.lx, 150, 130, A.near * 0.8, 0);
    const c = { person: 'cain', scale: 2, x: 168, dir: -1 }, b = { person: 'abel', scale: 2, x: 300, dir: 1 };
    if (n === 3) { Object.assign(c, { hand: [8, -18], look: 'ahead' }); }
    if (n === 4) { c.look = 'up'; Object.assign(b, { pose: 'kneel', look: 'up', hand: [6, -15] }); }
    if (n === 5) { Object.assign(c, { x: 182, dir: 1, look: 'down' }); Object.assign(b, { pose: 'kneel', look: 'up' }); }
    if (n === 6) { Object.assign(c, { x: 182, dir: v > 1.4 ? -1 : 1, look: 'down' }); b.x = 410; }
    if (n === 7) { Object.assign(c, { x: 170, dir: -1, look: 'ahead' }); b.x = 410; }
    D.drawCast(f, s, A.mem, { cain3: c, abel3: b }, { cain3: 168, abel3: 300 }, { feet: (x) => crest(x) + 24, fade: 0.4 });
  }

  function grain(f, s, A, t, v, n) {
    if (n === 8) { D.drift(f, t, A.lid, 0, 22, { y: -36, tint: [0.62, 0.66, 0.72] }); D.drift(f, t, A.lid, 0, 34, { y: -72, x: 200, tint: [0.5, 0.54, 0.62] }); }
    else if (n < 14) D.shine(f, 396, 112, { r: 11, halo: 110, veil: 0.3, cols: [0xffc890, 0xf08c5c] });
    const die = s.track('die', n >= 12 ? 1 : 0, 3.6), gust = n === 8 ? 3.4 : 1;
    f.layer(A.field, 0, { x: -20, y: 100 });
    if (die > 0) f.layer(A.dead, 0, { x: -20, y: 100, reveal: die, seed: 4 });
    const ROWS = [[176, 1.3], [200, 1.7], [262, 2.3], [292, 3]];
    const fallen = n > 8 || v > 4.6, hollow = s.track('hollow', fallen ? 1 : 0, 0.9);
    const row = (i) => {
      const [base, amp] = ROWS[i], sway = Math.round(Math.sin(t * (0.9 + gust * 0.4) - i * 0.7) * amp * gust * 0.6 - (gust > 2 ? amp * 3 : 0));
      const put = (L, reveal, drop) => f.layer(L, 0, { x: -50 + sway, y: base - L.h + drop, reveal, seed: 30 + i });
      put(A.gold[i], 1 - die, Math.round(die * 10)); if (die > 0) put(A.grey[i], die * 0.8, 14 + i * 5);
    };
    row(0);
    const c = { person: 'cain', scale: 3, x: 262, dir: -1 }, b = { person: 'abel', scale: 3, x: HOLLOW, dir: 1 };
    const cast = { cain8: c };
    if (n === 8) {
      c.x = v < 0.3 ? 330 : 262; b.x = v < 0.3 ? 120 : HOLLOW - 22;
      if (v > 2.2 && v < 3.7) c.hand = [7, -17];
      if (v >= 3.7 && v < 4.7) Object.assign(c, { pose: 'raise' });
      if (v >= 4.7) c.look = 'down';
      if (!fallen) cast.abel8 = b;
    }
    row(1); row(2);
    if (n === 9) Object.assign(c, { x: 316, dir: 1, hand: [7, -13], look: 'ahead' });
    if (n === 10) Object.assign(c, { x: 316, dir: -1, look: 'down' });
    if (n === 11) Object.assign(c, { x: 316, dir: -1, look: 'down', hand: [6, -17] });
    if (n === 12) Object.assign(c, { x: 316, dir: v > 2 ? 1 : -1, look: 'down' });
    if (n === 13) Object.assign(c, { x: 316, dir: -1, pose: 'kneel', look: 'down', hand: [2, -14] });
    if (n === 14) Object.assign(c, { x: 316, dir: 1, look: 'ahead' });
    if (n === 15) Object.assign(c, { x: 316, dir: -1, look: 'up' });
    // Abel going down: he drops behind the stalks
    if (n === 8 && fallen && v < 5.8) { const u = (v - 4.6) / 1.1; D.person(D.scaled(f.at(0), HOLLOW - 22, Math.round(262 + u * u * 78), 3), HOLLOW - 22, Math.round(262 + u * u * 78), { who: 'abel', dir: 1, look: 'up' }); }
    const out = D.drawCast(f, s, A.mem, cast, { cain8: 330, abel8: 120 }, { feet: () => 262, fade: 0.4, walk: () => ({ pace: 34, max: 2.6 }) });
    // the hollow pressed into the grain where he lies
    if (hollow > 0.02) { const P = f.at(0, { reveal: hollow }); P.ellipse(HOLLOW, 214, 52, 13, (x, y) => (vnoise(x / 4, y / 2, 5) > 0.62 ? (die > 0.5 ? 0x605054 : 0x94683c) : y < 209 ? 0x2c1c20 : 0x442c28)); }
    if (n === 10 || n === 11) f.light(HOLLOW, 214, 90, (0.5 + 0.2 * Math.sin(t * 2.4)) * (n === 10 ? 1 : 0.5), 0);
    if (n === 10 || n === 11) f.warmColor = [1, 0.34, 0.2];
    row(3);
    A.near = s.track('near', n >= 9 ? 1 : 0, 2.2); A.lx = 400;
    if (A.near > 0.01 && n !== 10 && n !== 11) f.light(A.lx, 140, 170, A.near * 0.9, 0);
    if (n >= 14 && out.cain8) { const m = s.p('4:15', 2); if (m > 0) { A.mark = [316 + c.dir * 2, 262 - 25 * 3, m]; f.light(316, 187, 60, m * 0.6, 0); } }
  }

  function road(f, s, A, t, v) {
    D.drawStars(f, t, A.stars, 1); D.moon(f, 372, 62, 0.22, 11);
    f.layer(A.r1, 0, { x: -40, y: 104 });
    const P = f.at(0); // Eden, far behind him in the west
    for (let i = 0; i < 16; i++) P.glow(44 + (h2(i, 1) - 0.5) * 7, 148 - h2(i, Math.floor(t * 10)) * 15, [1, 0.62, 0.22], 1);
    f.light(44, 142, 70, 0.8, 0);
    f.layer(A.r2, 0, { x: -40, y: 146 });
    f.layer(A.r3, 0, { x: -40, y: 170 });
    const w = D.walk(s, A.mem, 'cain16', v > 0.2 ? 330 : 150, { pace: 18, max: 12 }), x = Math.round(w.x), y = Math.round(233 - 18 * Math.sin((x + 40) / 110 + 0.4));
    D.person(D.scaled(f.at(0), x, y, 2), x, y, { who: 'cain', dir: 1, pose: w.walking ? 'walk' : 'stand', frame: t * 4, look: 'down' });
    f.light(x, y - 44, 70, 0.7, 0); A.mark = [x + 3, y - 51, 1];
  }

  function city(f, s, A, t, v, n) {
    f.camera(s.track('cityCam', n <= 18 ? 20 : n === 19 || n >= 23 ? 130 : n === 20 ? 560 : n === 21 ? 290 : 370, 3.4));
    const cam = f.camX;
    D.drawStars(f, t, A.stars, 0.7);
    f.layer(A.town, 0.35, { x: -120, y: 92, reveal: s.track('town', n >= 18 && !(n === 18 && v < 0.6) ? 1 : 0, 4), seed: 3 });
    f.layer(A.street, 1, { x: -100, y: 210 });
    HOUSES.forEach((h, i) => {
      const up = s.track(`house${i}`, n > h.at || (n === h.at && v > 0.3 + (i % 5) * 0.55) ? 1 : 0, 2.4);
      if (up > 0) f.layer(A.houses[i], 1, { x: h.x, y: 222 - h.h, grow: up });
      if (up > 0.9) f.light(h.x + h.door + 6, 208, 56, 0.5, 1);
    });
    const P = f.at(1);
    // Jabal's tents past the end of the street
    D.place(f, A.tents[0], TENTS + 10, 226); D.place(f, A.tents[1], TENTS + 128, 222);
    for (const [x, y, d, p] of [[TENTS + 60, 238, 1, 'graze'], [TENTS + 190, 236, -1, null], [TENTS + 236, 244, 1, 'graze'], [TENTS + 150, 256, 1, 'graze']]) D.creature(D.scaled(P, x, y, 2), 'ox', x, y, { dir: d, pose: p });
    for (const x of [TENTS + 236, TENTS + 60, TENTS + 150, TENTS + 190]) f.light(x, 232, 64, 0.95, 1);
    f.light(TENTS + 20, 214, 120, 0.8, 1);
    // the fire in the street
    for (let i = 0; i < 9; i++) P.ellipse(HEARTH + Math.cos(i * 0.7) * 19, 244 + Math.sin(i * 0.7) * 5, 4, 3, i % 2 ? 0x8c7068 : 0x5c4648);
    D.fire(P, t, HEARTH, 245, 13, 32, 1); f.light(HEARTH, 228, 170, 0.95 + 0.06 * Math.sin(t * 8), 1);
    // the forge
    if (n >= 21) {
      const roar = s.track('roar', n === 24 ? 1 : 0, 0.8), on = s.p('4:22', 1.2);
      P.poly([[FORGE - 30, 250], [FORGE - 24, 212], [FORGE + 24, 212], [FORGE + 30, 250]], (x, y) => ((y - 212) % 9 === 0 || (x + Math.floor((y - 212) / 9) * 7) % 15 === 0 ? 0x3c2c30 : 0x84605a));
      D.fire(P, t, FORGE, 213, 18, 24 + roar * 50, on); f.light(FORGE, 200, 120 + roar * 110, on * (0.9 + roar * 0.6), 1);
      P.rect(FORGE - 62, 236, 22, 6, 0x6c6470); P.rect(FORGE - 56, 242, 10, 10, 0x4c3c3c); P.glow(FORGE - 54, 235, [1, 0.8, 0.4], on); for (let i = 0; i < 11; i++) P.glow(FORGE - 57 + i, 234, [1, 0.6 + (i % 3) * 0.12, 0.22], on);
    }
    if (n >= 21 && n <= 24) { // the harp
      for (let i = 0; i <= 26; i++) { P.rect(HARP + 12 + i * 0.1, 250 - i, 2, 1, 0xc08c5c); P.rect(HARP + 13 + i * 0.7, 250 - i * 0.4 - Math.sin(i / 26 * 3) * 4, 2, 2, 0x9c6844); P.rect(HARP + 15 + i * 0.62, 224 + i * 0.6, 2, 1, 0xe0b078); }
      for (let i = 0; i < 5; i++) { const hum = Math.round(Math.sin(t * 22 + i) * (Math.floor(t * 3) % 5 === i ? 1 : 0)); P.line(HARP + 16 + i * 3 + hum, 227 + i * 1.8, HARP + 16 + i * 3 + hum, 247 - i * 0.8, 0xfcecc4); }
    }
    const cast = {}, two = { scale: 2 };
    if (n === 17) Object.assign(cast, { c: { ...two, person: 'cain', x: 204, dir: 1, hand: [8, -17] }, w: { ...two, person: 'cainwife', x: 322, dir: -1, hold: 'baby', hand: [4, -15] } });
    if (n === 18) Object.assign(cast, { c: { ...two, person: 'cain', x: 180, dir: v % 5 < 2.5 ? 1 : -1, look: 'up' }, w: { ...two, person: 'cainwife', x: 334, dir: -1, look: 'up' }, k1: { ...two, person: 'son', figure: 'crowd', x: 96, dir: 1, hold: 'sack', hand: [5, -18] }, k2: { ...two, person: 'son2', figure: 'crowd', x: 408, dir: -1, pose: 'work' } });
    if (n >= 19) {
      cast.l = { ...two, person: 'lamech', x: 330, dir: 1 }; cast.a = { ...two, person: 'adah', x: 206, dir: 1 }; cast.z = { ...two, person: 'zillah', x: 396, dir: -1 };
      cast.z.cloth = [0xfcf0d4, 0xf0d0a0, 0xc09c6c];
      if (n >= 23) { Object.assign(cast.l, { x: 356, dir: -1, hand: [8, -20] }); Object.assign(cast.z, { x: 302, dir: 1, look: 'up' }); Object.assign(cast.a, { look: 'up', x: 212 }); }
      if (n === 24) { Object.assign(cast.l, { pose: 'raise', hand: null }); Object.assign(cast.z, { x: 296, look: 'down' }); cast.a.look = 'down'; }
      if (n >= 20) cast.jabal = { ...two, person: 'jabal', x: TENTS + 96, dir: -1, hold: 'staff', hand: [4, -14] };
      if (n >= 21) cast.jubal = { ...two, person: 'jubal', x: HARP, dir: 1, pose: 'sit', hand: [9 + (Math.sin(t * 5) > 0 ? 1 : 0), -11] };
      if (n >= 22) { cast.tubal = { ...two, person: 'tubalcain', x: FORGE - 82, dir: 1, hold: 'hammer', hand: Math.sin(t * 5) > 0.1 ? [8, -22] : [11, -9], pose: 'stand' }; cast.naamah = { ...two, person: 'naamah', x: FORGE + 70, dir: -1 }; }
    }
    if (n === 22 && cam) f.light(FORGE - 50, 228, 60, 0.5, 1);
    D.drawCast(f, s, A.mem, cast, { c: 204, w: 322, k1: 96, k2: 408, l: 330, a: 206, z: 392, jabal: TENTS + 96, jubal: HARP, tubal: FORGE - 82, naamah: FORGE + 70 }, { feet: () => 256, fade: 1 });
  }

  function call(f, s, A, t, v) {
    D.shine(f, 250, 168, { r: 26, halo: 190, cols: [0xfffce8, 0xffe8a0] });
    D.drift(f, t, A.mist, 0, 2, { y: 144 });
    const P = f.at(0);
    for (let x = 0; x < 480; x++) { const top = Math.round(206 - noise1(x / 50, 4) * 14 - noise1(x / 12, 5) * 4); for (let y = top; y < 240; y++) P.put(x, y, y < top + 2 ? 0xd8a898 : 0xb88c94); }
    f.layer(A.rise, 0, { x: -20, y: 180 });
    D.fire(P, t, 250, 190, 12, 24, 1); f.light(250, 180, 150, 0.8, 0);
    f.layer(A.last, 0, { x: 205, y: 162 });
    const K = { scale: 2, pose: 'kneel', look: 'up' }, at = {};
    at.seth26 = { person: 'seth', x: 182, scale: 2, dir: 1, hold: 'baby', hand: [5, v > 2 ? -19 : -15], look: 'up' };
    at.adam26 = { ...K, person: 'adam', wear: 'skins', old: true, x: 318, dir: -1 }; at.eve26 = { ...K, person: 'eve', wear: 'skins', old: true, x: 360, dir: -1 };
    for (const [key, person, x, pose] of [['m1', 'son', 132, 'kneel'], ['m2', 'daughter', 92, 'kneel'], ['m3', 'son2', 48, 'stand'], ['m4', 'daughter2', 402, 'kneel'], ['m5', 'son', 440, 'stand']]) at[key] = { person, figure: 'crowd', x, pose, look: 'up', scale: 2, dir: x < 250 ? 1 : -1, hand: pose === 'stand' && v > 1.5 + x / 300 ? [8, -22] : null };
    D.drawCast(f, s, A.mem, at, Object.fromEntries(Object.entries(at).map(([key, o]) => [key, o.x])), { feet: (x) => 256 - 10 * Math.exp(-(((x - 250) / 120) ** 2)), fade: 0.5 });
  }
})(globalThis.Diorama);
