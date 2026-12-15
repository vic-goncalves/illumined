// Genesis 5. A thousand years told in three places that the generations keep coming back to. A doorway,
// seen from inside, where each mother holds each son: a hide shelter first, then tents, a reed house,
// brick, plaster, the house better made each time and the country outside it a different season. The
// valley seen from above it, filling up with tents and then houses and fields. And a hill against the sky
// where each father is laid down and a cairn is raised, one more each time, climbing toward the top;
// Enoch walks up past them with a light beside him and is not, and Noah stands at the end of the row.
// Its own: the refrain. Door, valley, hill, nine times, and each time the same place has changed, so the
// passing of years is something seen, not told.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, noise1, bayer, clamp, lerp, smooth, TAU } = D;

  const GENS = [
    { f: 'adam', s: 'seth', a: '5:3', b: '5:4', c: '5:5' },
    { f: 'seth', s: 'enos', a: '5:6', b: '5:7', c: '5:8' },
    { f: 'enos', s: 'cainan', a: '5:9', b: '5:10', c: '5:11' },
    { f: 'cainan', s: 'mahalaleel', a: '5:12', b: '5:13', c: '5:14' },
    { f: 'mahalaleel', s: 'jared', a: '5:15', b: '5:16', c: '5:17' },
    { f: 'jared', s: 'enoch', a: '5:18', b: '5:19', c: '5:20' },
    { f: 'enoch', s: 'methuselah', a: '5:21', b: '5:22' }, // Enoch is taken, not buried (5:23-24)
    { f: 'methuselah', s: 'lamech2', a: '5:25', b: '5:26', c: '5:27' },
    { f: 'lamech2', s: 'noah', a: '5:28', b: '5:30', c: '5:31' },
  ];
  const DEATHS = GENS.filter((g) => g.c);
  const beatOf = (ref) => { for (let g = 0; g < GENS.length; g++) for (const k of ['a', 'b', 'c']) if (GENS[g][k] === ref) return { g, beat: k }; return null; };
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (ref) => {
    const n = num(ref);
    if (n <= 2 || (n >= 22 && n <= 24) || n === 32) return 'hill';
    if (n === 29) return 'field';
    return { a: 'door', b: 'valley', c: 'hill' }[beatOf(ref).beat];
  };
  const genOf = (ref) => { const n = num(ref); return n <= 2 ? 0 : n <= 24 && n >= 22 ? 6 : n === 29 ? 8 : n === 32 ? 9 : beatOf(ref).g; };
  const FADE = 3; // seconds into a death verse when the old man is gone and his cairn is up

  const SKIES = {
    first: { cols: [0x6c90c8, 0xa8c0dc, 0xf4e0c4, 0xfff0d0, 0xfffbec], amb: [1.08, 1.02, 0.94] },
    walk: { cols: [0x4c84c8, 0x7cacdc, 0xb4d4ec, 0xe4ecec, 0xfcf8e8], amb: [1.1, 1.08, 1.02] },
    evening: { cols: [0x283068, 0x5c5490, 0xb880a4, 0xf0b4a4, 0xffdcb4], amb: [0.86, 0.76, 0.8] },
    taken: { cols: [0xd0d8f0, 0xf0ecf0, 0xfff8f0, 0xfffcf4, 0xffffff], amb: [1.2, 1.16, 1.1] },
    toil: { cols: [0xa89c90, 0xd0bca0, 0xecd4a8, 0xf4dcb0, 0xf8e4c0], amb: [1.12, 1.0, 0.84] },
    last: { cols: [0x1c1c48, 0x4c2c58, 0x9c3c4c, 0xe0603c, 0xfca04c], amb: [0.86, 0.6, 0.52] },
    door: { cols: [0x88b0d8, 0xb8d0e4, 0xe8ecdc, 0xfcf2d4, 0xfffae8], amb: [0.7, 0.6, 0.52] },
    // the eight evenings on the hill
    d0: { cols: [0x343c70, 0x7c6488, 0xd8907c, 0xfcc07c, 0xffe4ac], amb: [0.92, 0.78, 0.7] },
    d1: { cols: [0x48505c, 0x646c74, 0x84888c, 0xa0a09c, 0xb8b4ac], amb: [0.7, 0.72, 0.76] },
    d2: { cols: [0x5c3040, 0x9c4444, 0xdc6c48, 0xf89c5c, 0xffc884], amb: [0.94, 0.66, 0.56] },
    d3: { cols: [0x5c7094, 0x8c9cb8, 0xbcc4d4, 0xdcdce0, 0xecece8], amb: [0.82, 0.86, 0.96] },
    d4: { cols: [0x0c1030, 0x24204c, 0x4c3464, 0x8c5874, 0xc48484], amb: [0.52, 0.48, 0.66] },
    d5: { cols: [0x1c2434, 0x34384c, 0x5c5060, 0x8c6c64, 0xb48c70], amb: [0.66, 0.6, 0.6] },
    d6: { cols: [0x2c2c5c, 0x5c4c84, 0xa478a0, 0xe4a8a8, 0xfcd4bc], amb: [0.86, 0.76, 0.82] },
    d7: { cols: [0x04081c, 0x0c1434, 0x182450, 0x283868, 0x3c4c7c], amb: [0.44, 0.48, 0.7] },
    // the eight summers in the valley
    v0: { cols: [0x4c88c8, 0x84b0d8, 0xc4dce4, 0xf0ecd8, 0xfcf4dc], amb: [1.1, 1.06, 0.98] },
    v1: { cols: [0x7090b4, 0xa4b8c8, 0xd8dcd4, 0xf0ead4, 0xf8f0dc], amb: [1.0, 1.0, 0.96] },
    v2: { cols: [0x4c7cbc, 0x88a8d0, 0xd0d4c8, 0xf8dcac, 0xffe8c0], amb: [1.12, 1.0, 0.84] },
    v3: { cols: [0x8c9cb4, 0xb4bccc, 0xdcdce0, 0xf0ecea, 0xfaf8f4], amb: [1.04, 1.06, 1.1] },
    v4: { cols: [0x4c90c8, 0x78b4d8, 0xb8dce4, 0xe8f0dc, 0xfcf8e0], amb: [1.1, 1.08, 1.0] },
    v5: { cols: [0x6c84a8, 0x9cacc0, 0xd4ccc0, 0xf4d8b0, 0xfce4c0], amb: [1.08, 0.98, 0.86] },
    v7: { cols: [0x5878a8, 0x90a8c4, 0xccd0cc, 0xf4e4c0, 0xfcf0d4], amb: [1.06, 1.02, 0.92] },
    v8: { cols: [0x3c74b8, 0x6ca0d4, 0xacd0e4, 0xe0ecdc, 0xfcf4d8], amb: [1.12, 1.08, 1.0] },
  };
  function skyName(ref, v) {
    const n = num(ref), g = genOf(ref);
    if (n <= 2) return 'first';
    if (n === 22) return 'walk';
    if (n === 23) return 'evening';
    if (n === 24) return 'taken';
    if (n === 29) return 'toil';
    if (n === 32) return 'last';
    const beat = beatOf(ref).beat;
    if (beat === 'a') return 'door';
    if (beat === 'b') return `v${g}`;
    return `d${DEATHS.findIndex((d) => d.c === ref)}`;
  }
  // what each of those days is like on the hill: the weather that falls, and where the sun is
  const WEATHER = ['', 'rain', 'leaves', 'snow', 'moon', 'smoke', 'blossom', 'stars'];

  // ---- the hill
  const crest = (x) => 236 - 128 * smooth(clamp((x - 70) / 380, 0, 1)) + Math.sin(x / 29) * 2 + Math.sin(x / 11) * 0.8;
  const cairnX = (i) => 178 + i * 34;
  const TREE = 70, SUMMIT = 446;

  // ---- the doorway: each generation's house, and its opening onto the year outside
  const HOUSE = [
    { kind: 'hide', x: 300, w: 120, cols: [0x8c6c58, 0x6c5044, 0x4c3834, 0x30242a] },
    { kind: 'tent', x: 210, w: 140, cols: [0x5c4c4c, 0x403438, 0x2c2428, 0x1c181c], stripe: 0x7c6050 },
    { kind: 'tent', x: 320, w: 130, cols: [0x6c5048, 0x4c3838, 0x34282c, 0x221a20], stripe: 0x9c5c40 },
    { kind: 'reed', x: 240, w: 110, cols: [0xc0a46c, 0x98804c, 0x6c5c3c, 0x48402e] },
    { kind: 'brick', x: 300, w: 100, cols: [0xb47c5c, 0x8c5c48, 0x643f3a, 0x442c2c] },
    { kind: 'brick', x: 196, w: 104, cols: [0xa88470, 0x806250, 0x5c4640, 0x3c2e2e] },
    { kind: 'plaster', x: 316, w: 104, cols: [0xe4d0b4, 0xc0a88c, 0x8c7864, 0x5c5048] },
    { kind: 'plaster', x: 232, w: 108, cols: [0xd8c4c0, 0xb4a09c, 0x84747c, 0x584c58] },
    { kind: 'plaster', x: 300, w: 112, cols: [0xecdcc0, 0xccb494, 0x9c846c, 0x6c5c50] },
  ];
  const SEASON = [[1, 1, 1], [1.08, 1.04, 0.86], [0.92, 1.04, 1.06], [1.1, 0.96, 0.86], [1, 1.08, 1], [1.04, 1, 0.94], [0.96, 1.02, 1.08], [1.08, 1, 0.9], [1, 1.06, 0.96]];
  function paintRoom(g) {
    const o = HOUSE[g], L = new D.Layer(480, 270), [c0, c1, c2, c3] = o.cols, top = 70, floor = 232;
    const inDoor = (x, y) => {
      const u = (x - o.x) / (o.w / 2);
      if (Math.abs(u) > 1 || y > floor) return false;
      if (o.kind === 'hide' || o.kind === 'tent') return y > top + 6 + Math.abs(u) ** 0.8 * 70 + (o.kind === 'hide' ? (vnoise(x / 8, y / 9, g) - 0.5) * 18 : 0);
      if (o.kind === 'plaster') return y > top + 34 - Math.sqrt(Math.max(0, 1 - u * u)) * 34 + 20;
      return y > top + 20;
    };
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      if (inDoor(x, y)) continue;
      const dist = Math.abs(x - o.x) / 260, n = vnoise(x / 9, y / 7, g * 9 + 3) - 0.5;
      let tone = 1 + dist * 2.4 + (y < 40 ? (40 - y) / 30 : 0) + n * 0.9;
      if (y > floor) tone = 0.6 + (y - floor) / 26 + Math.abs(x - o.x) / 300 + n * 0.8;
      else if (o.kind === 'tent') tone += Math.floor(x / 9) % 2 ? 0.5 : 0;
      else if (o.kind === 'reed') tone += (x % 4 === 0 ? 0.7 : 0) + (y % 46 < 3 ? 0.8 : 0);
      else if (o.kind === 'brick') tone += (y % 7 === 6 || (x + Math.floor(y / 7) * 8) % 16 === 0) ? 0.8 : 0;
      else if (o.kind === 'hide') tone += vnoise(x / 30, y / 30, 7) > 0.55 ? 0.6 : 0;
      L.put(x, y, [c0, c1, c2, c3][clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, 3)]);
      if (o.stripe && y < floor && Math.floor(y / 5) % 9 === 4) L.put(x, y, o.stripe);
    }
    if (o.kind !== 'hide' && o.kind !== 'tent') for (let y = top + 14; y <= floor; y++) for (const side of [-1, 1]) for (let d = 0; d < 6; d++) L.put(o.x + side * (o.w / 2 + d), y, d < 2 ? c0 : c2);
    // a niche with a lamp in the later houses, a hanging skin or basket in the earlier
    if (g >= 4) { const nx = o.x < 240 ? o.x + 120 : o.x - 140; L.rect(nx, 150, 18, 20, 0x1c1418); L.rect(nx - 2, 170, 22, 3, c0); }
    return L;
  }

  // ---- the valley seen from above
  const river = (y) => 250 + Math.sin(y / 23) * (y - 100) * 0.5 + (y - 110) * 0.4;
  const DWELL = Array.from({ length: 46 }, (_, i) => { const y = 132 + h2(i, 401) ** 0.9 * 104, side = i % 2 ? 1 : -1, x = river(y) + side * (24 + h2(i, 402) * 140) * (0.5 + (y - 120) / 150); return { x, y, at: Math.floor(h2(i, 403) ** 0.7 * 9), size: 0.4 + (y - 120) / 140 * 0.7 }; }).sort((a, b) => a.y - b.y);

  D.scene({
    id: 'generations',
    textArea: 'top',
    verses: {
      '5:1': 'Dawn on an empty hill with one young tree. Adam stands on it alone, and light comes down round him.',
      '5:2': 'Eve stands beside him, and the light comes down on them both.',
      '5:3': 'From inside a shelter of hides, looking out at spring: Eve holds a newborn son, Seth, and Adam bends to see him.',
      '5:4': 'The valley from above in summer. A few tents stand by the river, and Seth is grown.',
      '5:5': 'Evening on the hill. Adam, white-haired, lies down by the tree, and is gone; his son lays stones over the place.',
      '5:6': 'Inside a goat-hair tent, at the time of the ripe grain: Seth’s wife holds their son Enos.',
      '5:7': 'The valley again, under a white sky: more tents, and the first fields.',
      '5:8': 'Rain on the hill. Seth is laid beside his father; a second cairn.',
      '5:9': 'A striped tent, with blue hills beyond its door: Enos’s wife holds Cainan.',
      '5:10': 'The valley in the evening of harvest, the herds coming down to the river.',
      '5:11': 'A red, windy dusk, leaves blowing. Enos is gone; a third cairn.',
      '5:12': 'A house of reeds, with snow in the doorway: Cainan’s wife holds Mahalaleel.',
      '5:13': 'The valley white with snow, smoke going up from many roofs.',
      '5:14': 'A snowy evening on the hill. Cainan is gone; a fourth cairn.',
      '5:15': 'A brick house now: Mahalaleel’s wife holds Jared in its doorway.',
      '5:16': 'The valley in spring, green fields over both slopes.',
      '5:17': 'Night, under a thin moon. Mahalaleel is gone; a fifth cairn.',
      '5:18': 'A larger house of brick: Jared’s wife holds Enoch. The tree outside is old.',
      '5:19': 'The valley in high summer, a town grown up along the river.',
      '5:20': 'A smoky dusk. Jared is gone; a sixth cairn.',
      '5:21': 'A plastered room with an arched door: Enoch’s wife holds Methuselah.',
      '5:22': 'A clear, bright day on the hill. Enoch walks up past the cairns with a light beside him, and his son watches him go.',
      '5:23': 'Evening. Enoch stands near the top of the hill, the light with him.',
      '5:24': 'The light floods the summit. Enoch goes up into it and is not there; no cairn is raised for him.',
      '5:25': 'A new room, its door onto blossom: Methuselah’s wife holds Lamech.',
      '5:26': 'The valley full of houses and orchards.',
      '5:27': 'Pale blossom blowing over the hill at dusk. Methuselah, oldest of all, is gone; a seventh cairn.',
      '5:28': 'A wide plastered house: Lamech’s wife holds a son.',
      '5:29': 'Hot noon on a stony field where his kin toil. Lamech holds up the child and names him Noah: this one shall comfort us.',
      '5:30': 'The valley below, the river shining, Noah grown.',
      '5:31': 'Night, under every star. Lamech is gone; the eighth cairn completes the row.',
      '5:32': 'Deep sunset on the hill. Noah, white-haired, stands at the end of the row with his three sons, Shem, Ham and Japheth.',
    },

    setup(k) {
      // the hill and its tree at four ages
      const hill = k.layer(520, 180);
      D.paintLand(hill, { top: 100, line: (x) => crest(x - 20), bottom: 274, seed: 411, swell: 0.6, cols: [0x9c9c6c, 0x7c845c, 0x5c6c4c, 0x445440, 0x303c34], marks: [['grass', 26, [0xb4ac74, 0x6c7854, 0x2c3c30]], ['stone', 1.6, [0xc4bca4, 0x84806c, 0x4c4c44]]] });
      const trees = [0.5, 0.8, 1.1, 1.35].map((size) => D.paintPlant(k, 'oak', 412, size, [0xb8c47c, 0x84a058, 0x5c7c48, 0x3c5c3c, 0x2c4434]));
      const cairns = DEATHS.map((_, i) => { const L = k.layer(30, 30); for (const [x, y, rx, ry] of [[15, 27, 14, 3.4], [15, 22, 12, 3.6], [15, 17, 10, 3.4], [15, 12, 7, 3], [15, 7, 4.4, 2.6], [15, 3, 2.4, 2]]) L.ellipse(x + (h2(i, y) - 0.5) * 2, y, rx, ry, (px, py) => [0xe0d8c8, 0xb0a898, 0x807c74, 0x54504c][clamp(Math.floor((py - y + ry) / ry * 1.6 + (vnoise(px / 2.4, py / 2, 413 + i) - 0.5) * 1.6), 0, 3)]); return L; });
      const farRidge = k.layer(560, 110); D.paintRange(farRidge, { ridge: D.ridge(414, 40, 26, 90, 0.3), cols: [0x98a0b8, 0x8490ac, 0x7480a0, 0x687494], grain: 30, seed: 414 });

      // the country outside the doors, and the valley from above
      const view = k.layer(560, 160);
      D.paintRange(view, { ridge: (x) => 30 + D.ridge(421, 20, 30, 70, 0.3)(x), cols: [0xa4b8cc, 0x8ca4c0, 0x7894b4, 0x6888a8], grain: 26, seed: 421 });
      D.paintLand(view, { top: 0, line: (x) => 82 + Math.sin(x / 40) * 4, bottom: 170, seed: 422, cols: [0xc4d090, 0x9cb468, 0x74984c, 0x547c40], marks: [['grass', 20, [0xd4dc94, 0x84a454, 0x40643c]]] });
      const vale = k.layer(560, 200);
      D.paintRange(vale, { ridge: (x) => 14 + D.ridge(431, 12, 22, 110, 0.3)(x), cols: [0xb4c0d0, 0x9cacc4, 0x8898b8, 0x7888ac], grain: 26, seed: 431 });
      D.paintLand(vale, { top: 0, line: (x) => 38 + Math.sin(x / 70) * 4, bottom: 230, seed: 432, cols: [0xb8c48c, 0x9cb06c, 0x7c9858, 0x608048, 0x44643c], swell: 1.8, marks: [['grass', 14, [0xc8d090, 0x7c9858, 0x445c3c]], ['stone', 1, [0xd8d0b8, 0x9c9480, 0x5c5c4c]]],
        over: (x, y) => { const wy = y + 100, d = Math.abs(x - 40 - river(wy)), w = 1 + (wy - 110) * 0.05; return wy < 110 ? null : d < w ? (h2(x, y) < 0.1 ? 0xd8ecf4 : 0x88b8d4) : d < w + 2 ? 0xd8c894 : null; } });
      const fields = k.layer(560, 200); // strips of cultivation on both banks, revealed as the generations clear them
      for (let y = 30; y < 200; y++) for (let x = 0; x < 560; x++) { const wy = y + 100, d = Math.abs(x - 40 - river(wy)), band = Math.floor((x * 0.4 + y * 1.6 + (vnoise(x / 40, y / 20, 433) - 0.5) * 30) / 9); if (wy > 120 && d > 6 && d < 40 + (wy - 120) * 0.9 && vnoise(x / 60, y / 30, 434) > 0.38) fields.put(x, y, [0xd8c47c, 0xa8b45c, 0xc49c64, 0x8ca454, 0xe0d494][band % 5]); }
      const snow = k.layer(560, 200); for (let y = 0; y < 200; y++) for (let x = 0; x < 560; x++) if (vale.mask[y * 560 + x] && vnoise(x / 22, y / 7, 435) + (bayer(x, y) - 0.5) * 0.12 > 0.3) snow.put(x, y, vnoise(x / 40, y / 12, 436) > 0.45 ? 0xf8fcfc : 0xc8d8ec);
      const ledge = k.layer(300, 100); D.paintRange(ledge, { ridge: (x) => 30 + Math.max(0, x - 150) * 0.5 + Math.sin(x / 17) * 3, cols: [0xc4a88c, 0x9c8070, 0x745c58, 0x4c3c40], grain: 14, strata: 9, seed: 437 });
      const tents = [0, 1, 2].map((i) => D.paintTent(k, { w: 14 + i * 6, h: 7 + i * 2, poles: 2, cols: [0xb08c70, 0x806458, 0x4c3c3c], open: [0.35, 0.6] }));
      const houses = [0, 1, 2].map((i) => { const L = k.layer(22 + i * 6, 16 + i * 3); D.paintHouse(L, 2, L.h - 1, { w: 13 + i * 4, h: 8 + i * 2, side: 4, cols: [0xf0dcc0, 0xd0b494, 0x9c8068, 0x6c5848], beams: false }); return L; });
      const orchard = D.paintPlant(k, 'oak', 438, 0.16, [0xfcd8e0, 0xe8b4c0, 0xb48c8c, 0x7c6c64]);

      // the stony field
      const stony = k.layer(520, 160);
      D.paintLand(stony, { top: 120, line: (x) => 142 + Math.sin(x / 50) * 6, bottom: 276, seed: 441, cols: [0xe8cca4, 0xd0ac84, 0xb08868, 0x8c6c54, 0x6c5444], marks: [['stone', 12, [0xf4e4cc, 0xb49c84, 0x6c5c54]], ['crack', 3, [0, 0, 0x5c4438]], ['grass', 2, [0xc8b47c, 0x8c845c, 0x5c5c44]]] });
      const thorn = D.paintPlant(k, 'thorn', 442, 1.2, [0xb89c84, 0x8c7064, 0x64504c, 0x443a38]);
      return { hill, trees, cairns, farRidge, view, vale, fields, snow, ledge, tents, houses, orchard, stony, thorn, rooms: [], stars: D.makeStars(380, 520, 200), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, ref = s.cur, n = num(ref), g = genOf(ref), where = placeOf(ref);
      f.place(where); Object.assign(A, { n, v, g, where });
      const sky = skyName(ref, v);
      const { night } = D.daylight(f, s, SKIES, sky, { hill: 210, door: 150, valley: 96, field: 150 }[where], 2.4);
      A.night = night; A.sky = sky; f.haze = 0.1; f.wash = 0.75; f.camera(0); D.overcast(f);
      ({ hill: drawHill, door: drawDoor, valley: drawValley, field: drawField })[where](f, s, A, t, v, n, g, ref);
    },

    post(f, s, A) {
      const t = s.now, n = A.n, v = A.v;
      if (A.where === 'hill') {
        const w = A.weather;
        if (w === 'rain') { D.haze(f, t, 150, 270, 0x9ca0a4, 0.5, 0.05); for (let i = 0; i < 150; i++) { const x = D.mod(h2(i, 1) * 520 - t * 40, 520) - 20, y = D.mod(h2(i, 2) * 300 + t * 260, 300) - 20; for (let j = 0; j < 6; j++) f.blend(x - j * 0.15, y - j, 0xc4ccd4, 0.4); } }
        if (w === 'snow') for (let i = 0; i < 160; i++) { const x = D.mod(h2(i, 1) * 520 + Math.sin(t + i) * 8 - t * 6, 520) - 20, y = D.mod(h2(i, 2) * 290 + t * (14 + h2(i, 3) * 16), 290) - 10; f.blend(x, y, 0xfcfcfc, 0.9); if (i % 3 === 0) f.blend(x + 1, y, 0xfcfcfc, 0.7); }
        if (w === 'leaves' || w === 'blossom') for (let i = 0; i < 60; i++) { const x = D.mod(h2(i, 1) * 560 + t * (60 + h2(i, 2) * 50), 560) - 40, y = 80 + h2(i, 3) * 190 + Math.sin(t * 2 + i) * 10; const c = w === 'leaves' ? (i % 3 ? 0xe08c3c : 0xb85c34) : i % 3 ? 0xfce0e8 : 0xf4b4c4; f.blend(x, y, c, 0.95); f.blend(x + 1, y, c, 0.8); }
        if (w === 'smoke') D.haze(f, t, 120, 260, 0x8c7064, 0.7, 0.03);
        if (A.shaft > 0.01) { D.shaft(f, t, A.lx, A.ly + 10, A.shaft, { spread: n === 24 ? 50 : 30, lean: 0, color: 0xfffce8 }); presence(f, t, A.lx, A.ly - 24, A.shaft, n === 24 ? 70 : 40); }
        if (n === 24) D.particles(t, 0.03, 3, (i, age, u) => { const x = A.lx + (h2(i, 2) - 0.5) * 16 + Math.sin(age * 2 + i) * 3, y = A.ly - 4 - age * 40; f.add(x, y, 0.9 * (1 - u), 0.84 * (1 - u), 0.6 * (1 - u)); });
      } else if (A.where === 'door') {
        D.shaft(f, t, A.doorX, 250, 0.5, { spread: 50, lean: -40, color: 0xfff4d8 });
        for (let i = 0; i < 30; i++) { const x = A.doorX - 60 + (h2(i, 1) * 120 + t * 3) % 120, y = 90 + h2(i, 2) * 150 + Math.sin(t + i) * 5; if (Math.sin(t * 1.2 + i * 2) > 0.2) f.add(x, y, 0.36, 0.3, 0.16); }
        if (A.g === 3) for (let i = 0; i < 60; i++) { const x = A.doorX - 50 + h2(i, 1) * 100, y = D.mod(h2(i, 2) * 160 + t * (12 + h2(i, 3) * 10), 160) + 74; if (A.isOut(x, y)) f.blend(x + Math.sin(t + i) * 3, y, 0xffffff, 0.9); }
      } else if (A.where === 'valley') {
        if (A.g === 3) { for (let i = 0; i < 12; i++) { const d = DWELL[i * 3]; if (d.at <= 3) D.particles(t, 0.5, 5, (j, age, u) => f.puff(d.x - 40 + Math.sin(age + j) * 2 + age * 2, d.y - 10 - age * 6, 1 + u * 4, (1 - u) * 0.5, 0xe0e4ec)); } }
        D.haze(f, t, 96, 150, 0xf0f0e8, 0.35, 0.02);
      } else if (A.where === 'field') {
        D.haze(f, t, 140, 262, 0xf4dcb0, 0.55, 0.06);
        for (let i = 0; i < 40; i++) { const x = (h2(i, 1) * 520 + t * (10 + h2(i, 2) * 10)) % 520 - 20, y = 160 + h2(i, 3) * 100; if (Math.sin(t + i * 2) > 0) f.blend(x, y, 0xf8e4c0, 0.5); }
      }
    },
  });

  function presence(f, t, x, y, k, r) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const d = Math.hypot(dx * 1.4, dy) / r; if (d < 1 && (1 - d) ** 1.5 * k > bayer(Math.round(x + dx), Math.round(y + dy))) f.blend(x + dx, y + dy, 0xfff6d8, 0.4); }
  }

  function drawHill(f, s, A, t, v, n, g, ref) {
    const P = f.at(0), di = DEATHS.findIndex((d) => d.c === ref);
    A.weather = di >= 0 ? WEATHER[di] : '';
    if (A.sky === 'first' || A.sky === 'walk' || di === 0 || di === 2 || di === 6 || n === 32) D.shine(f, n === 32 ? 360 : di >= 0 ? 380 - di * 20 : 110, n <= 2 ? 150 : n === 22 ? 60 : n === 32 ? 196 : 186, { r: 10, halo: 100, veil: di === 5 ? 0.6 : 0 });
    if (A.weather === 'stars' || A.weather === 'moon' || n === 32) D.drawStars(f, t, A.stars, A.weather ? 1 : 0.4);
    if (A.weather === 'moon') D.moon(f, 120, 60, 0.18, 9);
    f.layer(A.farRidge, 0, { x: -40, y: 160 });
    f.layer(A.hill, 0, { x: -20, y: 100 });
    // the tree, older each time; bare in the snow
    const age = Math.min(3, Math.floor(g / 2.6)), T = A.trees[age];
    D.place(f, T, TREE, crest(TREE) + 6, { tint: A.weather === 'snow' ? [1.1, 1.1, 1.2] : A.weather === 'leaves' ? [1.24, 0.92, 0.6] : A.weather === 'blossom' ? [1.2, 1.02, 1.04] : undefined });
    if (A.weather === 'snow') { const W = f.at(0); for (let i = 0; i < 90; i++) { const a = h2(i, 1) * TAU, r = Math.sqrt(h2(i, 2)); W.rect(TREE + Math.cos(a) * r * T.w * 0.4, crest(TREE) + 6 - T.h * 0.66 + Math.sin(a) * r * T.h * 0.3, 3, 1, 0xf4f8fc); } }
    // the cairns, one more each time a father is laid down
    DEATHS.forEach((d, i) => {
      const up = s.track(`cairn${i}`, s.reached(d.c) && !(s.is(d.c) && v < FADE) ? 1 : 0, 2);
      if (up > 0.01) D.place(f, A.cairns[i], cairnX(i), crest(cairnX(i)) + 4, { grow: up });
    });
    const cast = {}, two = { scale: 2 };
    if (n <= 2) {
      cast.adam = { ...two, wear: 'skins', person: 'adam', x: 214, dir: -1, look: 'up' };
      if (n === 2) cast.eve = { ...two, wear: 'skins', person: 'eve', x: 186, dir: 1, look: 'up', smile: true };
      A.lx = 202; A.ly = crest(202) - 20; A.shaft = s.track('shaft', 1, 2.5);
    } else if (di >= 0) {
      const G = DEATHS[di], x = cairnX(di), dress = G.f === 'adam' ? { wear: 'skins' } : {};
      if (v < FADE) cast[`old${di}`] = { ...two, ...dress, person: G.f, x: x + 2, pose: 'lie', dir: -1, old: true, blink: true, fade: 1 };
      cast[`son${di}`] = { ...two, person: G.s, x: x + 34, dir: -1, pose: v < FADE ? 'kneel' : 'stand', look: 'down' };
      if (G.f === 'adam') cast.eve0 = { ...two, wear: 'skins', person: 'eve', old: true, x: x - 30, dir: 1, pose: 'kneel', look: 'down' };
      else cast[`kin${di}`] = { ...two, person: di % 2 ? 'daughter' : 'wife', x: x - 32, dir: 1, look: 'down' };
      A.shaft = 0;
    } else if (n >= 22 && n <= 24) {
      const ex = n === 22 ? 340 : n === 23 ? 410 : SUMMIT;
      if (!(n === 24 && v > 2.4)) cast.enoch = { ...two, person: 'enoch', x: ex, dir: 1, look: 'up', fade: n === 24 ? 2.2 : 1 };
      if (n === 22) cast.methuselah = { ...two, person: 'methuselah', x: 136, dir: 1, look: 'up' };
      A.lx = s.track('lx', ex + 30, n === 22 ? 7 : 3); A.ly = crest(A.lx) - 16; A.shaft = s.track('shaft', n === 24 ? 1.3 : 0.7, 2);
      if (n === 24) f.light(SUMMIT, crest(SUMMIT) - 30, 200, s.track('flood', v > 0.6 ? 1.6 : 0.4, 2.4), 0);
    } else if (n === 32) {
      cast.noah = { ...two, person: 'noah', old: true, x: 434, dir: -1 };
      cast.shem = { ...two, person: 'shem', x: 404, dir: 1, look: 'ahead' }; cast.ham = { ...two, person: 'ham', x: 384, dir: 1 }; cast.japheth = { ...two, person: 'japheth', x: 460, dir: -1 };
      A.shaft = 0;
    }
    if (A.shaft > 0.01) f.light(A.lx, A.ly - 20, 110, A.shaft * 0.8, 0);
    const start = Object.fromEntries(Object.keys(cast).map((key) => [key, cast[key].x]));
    if (n === 22) start.enoch = 250;
    D.drawCast(f, s, A.mem, cast, start, { feet: (x) => crest(x) + 4, fade: 0.6, walk: () => (n === 22 ? { pace: 14, max: 8 } : {}) });
  }

  function drawDoor(f, s, A, t, v, n, g) {
    const o = HOUSE[g];
    A.rooms[g] = A.rooms[g] || paintRoom(g);
    const room = A.rooms[g];
    A.doorX = o.x; A.g = g; A.isOut = (x, y) => !room.mask[Math.round(y) * 480 + Math.round(x)];
    D.shine(f, o.x + 70, 92, { r: 8, halo: 60 });
    f.layer(A.view, 0, { x: -30 - g * 10, y: 80, tint: SEASON[g] });
    const P = f.at(0);
    // the season outside: blossom, grain, snow, flowers
    const tint = [[0xfcf4e0, 0xf8d0d8], [0xe8c874, 0xd0a454], [0x9cb8d8, 0x8ca4c8], [0xffffff, 0xe8f0f8], [0xfce07c, 0xf4b8c8], [0xd8b064, 0xc49048], [0xfcfcf4, 0xf0d8e0], [0xf8c8d8, 0xfcf0f4], [0xf4d870, 0xe8a060]][g];
    for (let i = 0; i < 140; i++) { const x = o.x - o.w / 2 + h2(i, 451 + g) * o.w, y = 168 + h2(i, 452) ** 0.8 * 64; P.rect(x, y, g === 3 ? 4 : 2, g === 3 ? 1 : 2, tint[i % 2]); }
    f.layer(room, 0, {});
    // the lamp or the fire in each house
    const lx = o.x < 240 ? o.x + 130 : o.x - 132;
    if (g >= 4) { D.fire(P, t, lx + 9, 166, 2, 5, 1); f.light(lx + 9, 160, 90, 0.6, 0); } else { for (let i = 0; i < 7; i++) P.ellipse(lx + Math.cos(i) * 12, 246 + Math.sin(i) * 3, 3, 2, 0x6c5c58); D.fire(P, t, lx, 246, 6, 13, 0.9); f.light(lx, 238, 110, 0.7, 0); }
    f.light(o.x, 200, 130, 0.5, 0);
    const G = GENS[g], dress = G.f === 'adam' ? { wear: 'skins' } : {}, three = { scale: 3 };
    const mother = G.f === 'adam' ? 'eve' : 'wife', mx = o.x - 52 * (o.x > 260 ? 1 : -1), fx = mx + (o.x > 260 ? 1 : -1) * 66;
    D.drawCast(f, s, A.mem, {
      [`m${g}`]: { ...three, ...dress, person: mother, cloth: g ? [[0xd8a088, 0xb87c66, 0x8a5848], [0xa8c0b0, 0x84a08c, 0x5e7866], [0xe8c890, 0xc8a46a, 0x9a7a4a], [0xc0a8d0, 0x9c84b0, 0x745e88], [0xe8b0a0, 0xc88c7c, 0x9a6458], [0xb8d0d8, 0x94b0bc, 0x6a8a98], [0xd8c0a0, 0xb89c7c, 0x8a7258], [0xf0d8b0, 0xd0b48a, 0xa08860]][g - 1] : undefined, x: mx, dir: o.x > 260 ? 1 : -1, pose: 'sit', hold: 'baby', hand: [4, -14], look: 'down', smile: v > 2 },
      [`f${g}`]: { ...three, ...dress, person: G.f, x: fx, dir: o.x > 260 ? -1 : 1, pose: v > 1.5 ? 'kneel' : 'stand', look: 'down', smile: true },
    }, { [`m${g}`]: mx, [`f${g}`]: fx }, { feet: () => 256, fade: 0.5 });
  }

  function drawValley(f, s, A, t, v, n, g) {
    const sky = A.sky;
    if (g !== 1 && g !== 3) D.shine(f, 120 + g * 30, 50, { r: 8, halo: 60 });
    f.camera(g * 8);
    const tint = { v0: [1, 1, 1], v1: [0.94, 0.96, 0.98], v2: [1.14, 1.02, 0.8], v3: [1, 1, 1.06], v4: [0.92, 1.08, 0.96], v5: [1.08, 1.04, 0.88], v7: [1.02, 1.04, 1], v8: [1, 1.06, 0.96] }[sky];
    f.layer(A.vale, 0.5, { x: -40, y: 100, tint });
    if (g >= 1) f.layer(A.fields, 0.5, { x: -40, y: 100, reveal: clamp(g / 8 + 0.2, 0, 1), seed: 5, tint });
    if (g === 3) f.layer(A.snow, 0.5, { x: -40, y: 100, reveal: 0.9, seed: 6 });
    const P = f.at(0.5);
    for (const d of DWELL) {
      if (d.at > g) continue;
      const kind = g >= 4 && d.at >= 2 ? 'house' : 'tent', L = (kind === 'house' ? A.houses : A.tents)[Math.min(2, Math.floor(d.size * 2.2))];
      const x = d.x - 40, y = d.y;
      if (g >= 7 && d.at >= 5) { f.layer(A.orchard, 0.5, { x: Math.round(x + 22 - A.orchard.w / 2), y: Math.round(y - A.orchard.h + 3) }); }
      f.layer(L, 0.5, { x: Math.round(x - L.w / 2), y: Math.round(y - L.h + 1), tint: g === 3 ? [1.08, 1.1, 1.18] : undefined });
    }
    if (g === 2) for (let i = 0; i < 12; i++) D.creature(P, 'ox', Math.round(210 + i * 9 + Math.sin(t * 0.2 + i) * 3), 160 + (i % 3) * 4, { dir: -1, frame: t * 3 + i });
    f.layer(A.ledge, 1, { x: -40, y: 170 });
    const G = GENS[g], two = { scale: 2 }, cast = {};
    cast[`vs${g}`] = { ...two, person: G.s, x: 78 + g * 8, dir: 1, look: 'down' };
    cast[`vf${g}`] = { ...two, ...(G.f === 'adam' ? { wear: 'skins' } : {}), person: G.f, x: 48 + g * 8, dir: 1, hand: v > 1.4 ? [8, -16] : null };
    if (g >= 2) cast[`vk${g}`] = { ...two, person: g % 2 ? 'daughter' : 'son2', x: 110 + g * 8, dir: -1, pose: 'sit' };
    D.drawCast(f, s, A.mem, cast, Object.fromEntries(Object.entries(cast).map(([k2, o]) => [k2, o.x])), { feet: (x) => 204 + Math.max(0, x - 150) * 0.5, fade: 0.5 });
  }

  function drawField(f, s, A, t, v) {
    D.shine(f, 320, 30, { r: 11, halo: 110 });
    f.layer(A.farRidge, 0, { x: -40, y: 98, tint: [1.1, 1.04, 0.96] });
    f.layer(A.stony, 0, { x: -20, y: 120 });
    for (const [x, y] of [[60, 190], [400, 176], [450, 230]]) D.place(f, A.thorn, x, y);
    const P = f.at(0);
    for (const [x, y] of [[210, 170], [300, 164]]) { P.ellipse(x, y, 20, 7, 0xb09c84); P.ellipse(x - 3, y - 4, 14, 6, 0xd4c0a4); }
    D.drawCast(f, s, A.mem, {
      t1: { person: 'son', figure: 'crowd', x: 182, y: 176, dir: 1, pose: 'work' }, t2: { person: 'son2', figure: 'crowd', x: 238, y: 172, dir: -1, hold: 'sack', hand: [4, -16] },
      t3: { person: 'daughter', figure: 'crowd', x: 330, y: 168, dir: -1, pose: 'work' }, t4: { person: 'son', figure: 'crowd', x: 364, y: 184, dir: 1, hold: 'sack', hand: [4, -16] },
      lamech: { person: 'lamech2', scale: 3, x: 132, y: 262, dir: 1, hold: 'baby', hand: v > 1.8 ? [7, -24] : [4, -15], look: v > 1.8 ? 'up' : 'down', smile: v > 2.6 },
      wife8: { person: 'wife', cloth: [0xf0d8b0, 0xd0b48a, 0xa08860], scale: 3, x: 66, y: 260, dir: 1, look: 'up' },
    }, { t1: 182, t2: 238, t3: 330, t4: 364, lamech: 132, wife8: 66 }, { fade: 0.5 });
  }
})(globalThis.Diorama);
