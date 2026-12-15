// Genesis 1:1-2:3. Six days, six pictures. The deep heaves in the dark until light breaks over it; two
// seas are drawn apart with the sky opening between; mountains come up streaming out of the water and turn
// green; the sun, the moon and the host of stars are lit in an enormous sky; the sea fills with life, seen
// from under its surface; beasts walk the high meadows, and a man and a woman stand beneath a tree and look
// out over all of it. Each evening and morning closes one picture and opens the next.
// Its own: no two days share a horizon. Scale does the work: a whole sea, a whole range, a whole sky, and
// only on the last day anything as small as a person.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, noise1, bayer, clamp, lerp, smooth, rgb, TAU } = D;

  const SKIES = {
    before: { cols: [0x020204, 0x020205, 0x030306, 0x030307, 0x040408], amb: [0.3, 0.32, 0.46] },
    void: { cols: [0x020205, 0x030408, 0x05060c, 0x070912, 0x0a0c18], amb: [0.3, 0.32, 0.46] },
    light: { cols: [0xc88a4c, 0xf0bc68, 0xffdf98, 0xfff2c8, 0xfffbe8], amb: [1.12, 0.98, 0.8] },
    dark: { cols: [0x05060e, 0x090b18, 0x0e1224, 0x151a32, 0x1e2442], amb: [0.36, 0.38, 0.56] },
    air: { cols: [0x5c8cc8, 0x86b0dc, 0xb4d0e6, 0xdce6e2, 0xfbeccc], amb: [1.04, 1.02, 0.98] },
    morning: { cols: [0x6488c0, 0x94b0d4, 0xd0d8d8, 0xf6e2b8, 0xffeec8], amb: [1.06, 1, 0.9] },
    day: { cols: [0x3e70b4, 0x6496cc, 0x98bce0, 0xcadee6, 0xf4ecd2], amb: [1.1, 1.06, 0.98] },
    evening: { cols: [0x2c2e5c, 0x644a78, 0xb8646c, 0xec9658, 0xffd088], amb: [0.9, 0.7, 0.66] },
    night: { cols: [0x04061a, 0x090f2c, 0x111c44, 0x1c2c5a, 0x2c4070], amb: [0.4, 0.46, 0.72] },
    dawn: { cols: [0x46588e, 0x8a86ae, 0xdca49c, 0xfac890, 0xfff0c4], amb: [0.94, 0.82, 0.76] },
    golden: { cols: [0x5a6aa4, 0xb28c9c, 0xf2ac74, 0xffcc7c, 0xfff0c0], amb: [1.12, 0.92, 0.7] },
  };
  const verse = (ref) => { const [c, v] = ref.split(':').map(Number); return c === 2 ? 31 + v : v; };
  // which day's picture a verse belongs to
  const dayOf = (n) => (n <= 5 ? 1 : n <= 8 ? 2 : n <= 13 ? 3 : n <= 19 ? 4 : n <= 23 ? 5 : 6);
  // "the evening and the morning": dusk, night, dawn, then the day again
  const cycle = (v, after) => (v < 3 ? 'evening' : v < 6 ? 'night' : v < 8.5 ? 'dawn' : after);
  function skyName(n, v) {
    if (n <= 2) return n === 1 ? 'before' : 'void';
    if (n <= 4) return 'light';
    if (n === 5) return v < 3 ? 'dark' : 'light';
    if (n <= 7) return 'air';
    if (n === 8) return cycle(v, 'air');
    if (n <= 12) return 'morning';
    if (n === 13) return cycle(v, 'morning');
    if (n <= 15) return 'day';
    if (n === 16) return v < 2 ? 'evening' : 'night';
    if (n === 17) return 'night';
    if (n === 18) return 'dawn';
    if (n === 23) return cycle(v, 'day');
    if (n <= 25) return 'morning';
    if (n === 26 || n === 31) return 'golden';
    if (n === 32) return 'night';
    if (n >= 33) return n === 33 ? 'dawn' : 'golden';
    return 'day';
  }

  // ---- day 1: the deep

  // Swell behind swell, the nearest the highest. Each is a ridge of water lit along its back.
  const SWELLS = Array.from({ length: 8 }, (_, i) => { const u = i / 7; return { y: 106 + u ** 1.6 * 160, amp: 4 + u * 40, len: 26 + u * 84, speed: 0.1 + h2(i, 5) * 0.08, seed: 200 + i }; });
  let streaks; // a tile of noise the swells' streaks are read from, so no noise is worked out per pixel
  function drawDeep(f, t, cols) {
    if (!streaks) { streaks = new Float32Array(256 * 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 256; x++) streaks[y * 256 + x] = vnoise(x / 8, y / 2, 300) - 0.5; }
    const P = f.at(0), C = cols.map(rgb);
    for (const [i, w] of SWELLS.entries()) {
      const next = SWELLS[i + 1] ? SWELLS[i + 1].y + 2 : 272;
      const crest = (x) => {
        const a = Math.sin(x / (w.len * 0.36) + t * w.speed * (i % 2 ? 3 : -2.4) + noise1(x / (w.len * 1.7) + t * 0.05, w.seed) * 7), b = Math.sin(x / (w.len * 0.13) - t * 0.7 + w.seed);
        return w.y - w.amp * (((a + 1) / 2) ** 1.8 * (0.45 + noise1(x / (w.len * 2) - t * 0.08, w.seed + 40) * 0.6) + b * 0.04);
      };
      let before = crest(-3);
      for (let x = 0; x < f.W; x++) {
        const top = crest(x), rise = (top - before) * (w.len / w.amp) * 0.9; before = top;
        for (let y = Math.max(0, Math.round(top)); y < next; y++) {
          const d = y - top, streak = streaks[(Math.floor(((y + top * 0.3) * 2) / (1.6 + i * 0.2) + i * 37) & 127) * 256 + (Math.floor(((x + t * 9) * 8) / (10 + i * 6) + i * 91) & 255)];
          const tone = d < 1 ? 0 : 1.25 + clamp(rise, -1, 1) * 0.6 + d / (w.amp + 6) * 2 + streak * 2.2;
          P.put(x, y, C[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, C.length - 1)]);
        }
      }
    }
  }

  // ---- day 3: the dry land

  const PEAKS = [[70, 92, 120], [196, 26, 168], [318, 74, 120], [420, 8, 190], [560, 60, 150], [690, 96, 120]];
  const peaks = (x) => Math.min(...PEAKS.map(([px, py, w]) => py + Math.abs(x - px) / w * 150 + (noise1(x / 13, px) - 0.5) * 16 + (noise1(x / 4, py) - 0.5) * 5), 172 + noise1(x / 30, 4) * 10);
  const shore = (x) => 214 + 34 * smooth(clamp((250 - x) / 150, 0, 1)) - 14 * smooth(clamp((x - 300) / 220, 0, 1)) + Math.sin(x / 23) * 2;
  const ROCK = [0xe8b088, 0xc07c60, 0x8c5450, 0x5c3c48], GREEN3 = [0xc4d07c, 0x86a858, 0x4e7c4c, 0x2e5444];
  const FALLS = [112, 168, 243, 292, 372, 458, 505, 604];

  // ---- day 5: under the sea

  const LINE = 84; // where the surface crosses the frame
  // a fish of the shoals, 7 pixels long
  function fish(P, x, y, dir, cols, big) {
    const L = big ? 6 : 3;
    for (let d = -L; d <= L; d++) { const h = Math.round(Math.sqrt(1 - (d / (L + 0.5)) ** 2) * (big ? 2.6 : 1.3)); for (let j = -h; j <= h; j++) P.put(x + d * dir, y + j, j < 0 ? cols[0] : j > h - 1 ? cols[2] : cols[1]); }
    for (let j = 0; j < (big ? 4 : 2); j++) { P.put(x - (L + 1 + j) * dir, y - j, cols[1]); P.put(x - (L + 1 + j) * dir, y + j, cols[2]); }
    if (big) P.put(x + (L - 2) * dir, y - 1, PAL.ink);
  }
  function drawWhale(P, t, x, y) {
    const B = [0x9cb4cc, 0x6c88ac, 0x48648c, 0x30486c], len = 150;
    const spine = (u) => Math.sin(t * 1.1 - u * 2.6) * u * u * 15;
    for (let i = 0; i <= len; i++) {
      const u = i / len, half = u < 0.3 ? 21 * Math.sqrt(1 - ((0.3 - u) / 0.31) ** 2) : 21 * Math.pow(1 - (u - 0.3) / 0.7, 1.25) + 2, cx = x - i, cy = y + spine(u);
      for (let j = -half; j <= half; j++) {
        const v = j / half, pleat = v > 0.25 && u < 0.5 && Math.round(j) % 3 === 0;
        P.put(cx, cy + j, v > 0.28 && u < 0.62 ? (pleat ? 0xa8b4c4 : 0xd8dce0) : B[clamp(Math.floor((v + 1) * 1.7 + (vnoise(i / 9, j / 4, 3) - 0.5) + bayer(Math.round(cx), Math.round(cy + j)) * 0.6), 0, 3)]);
      }
    }
    for (let i = 0; i < 34; i++) for (let w = 0; w < 9 - i * 0.2; w++) P.put(x - 48 - i * 0.9 - w, y + 12 + i * 0.75 + Math.sin(t * 1.1) * i * 0.2, w < 2 ? B[1] : B[2]);
    const tx = x - len, ty = y + spine(1);
    for (const s of [-1, 1]) for (let i = 0; i < 24; i++) for (let w = 0; w < 9 - Math.abs(i - 8) * 0.45; w++) P.put(tx - i * 0.8 + w, ty + s * i * 0.55 + Math.sin(t * 1.1 - 3) * 4, s < 0 ? B[1] : B[2]);
    P.rect(x - 22, y - 1, 3, 2, 0x10182a); P.put(x - 21, y - 1, 0xf0f4f8);
    for (let i = 0; i < 26; i++) P.put(x - 1 - i, y + 5 + Math.sin(i / 8) * 2, B[3]);
  }

  // ---- day 6: the high meadow

  const TREE = 590, PAIR = 520;
  const meadow = (x) => 168 + 10 * Math.sin(x / 88 + 1) + 4 * Math.sin(x / 31);
  const BEASTS = [
    { kind: 'ox', x: 96, y: 200, dir: 1, at: 0 }, { kind: 'ox', x: 128, y: 207, dir: -1, at: 0.1 }, { kind: 'ox', x: 60, y: 211, dir: 1, at: 0.18 },
    { kind: 'deer', x: 300, y: 192, dir: -1, at: 0.2 }, { kind: 'deer', x: 322, y: 196, dir: 1, at: 0.25 }, { kind: 'deer', x: 344, y: 190, dir: -1, at: 0.3 },
    { kind: 'camel', x: 216, y: 197, dir: 1, at: 0.15 }, { kind: 'camel', x: 242, y: 202, dir: 1, at: 0.22 },
    { kind: 'sheep', x: 372, y: 216, dir: 1, at: 0.35 }, { kind: 'sheep', x: 392, y: 221, dir: -1, at: 0.4 }, { kind: 'sheep', x: 356, y: 223, dir: 1, at: 0.45 },
    { kind: 'lion', x: 196, y: 240, dir: 1, at: 0.5, k: 2, rest: true }, { kind: 'rabbit', x: 298, y: 250, dir: -1, at: 0.6, k: 2 }, { kind: 'lizard', x: 420, y: 254, dir: -1, at: 0.65, k: 2 },
  ];

  D.scene({
    id: 'creation',
    textArea: 'top',
    verses: {
      '1:1': 'Darkness. Only the faintest stirring, before anything has a shape.',
      '1:2': 'A black sea heaves without a shore; a breath of light moves over the face of the waters.',
      '1:3': 'Light breaks over the deep, and every swell turns to gold.',
      '1:4': 'The darkness is drawn to one side, and the light stands divided from it.',
      '1:5': 'Night passes right across the waters, and morning follows it: the first day.',
      '1:6': 'The waters part. One sea lifts away from the other, and a band of bright air opens between them.',
      '1:7': 'The upper waters rise higher and thin into a whole sky of cloud.',
      '1:8': 'Evening, night and morning pass between the two waters: the second day.',
      '1:9': 'The sea draws back. Bare mountains come up out of it, water pouring from their sides.',
      '1:10': 'The falls run dry. A red shore stands out of the water below the peaks.',
      '1:11': 'Green climbs the mountains from the waterline, and trees grow up along the shore.',
      '1:12': 'The meadow breaks into flower, and the trees hang with fruit.',
      '1:13': 'Evening, night and morning over the green land: the third day.',
      '1:14': 'Over an open sea with a few far islands, the sun is lit, and doubled in the water.',
      '1:15': 'Its light pours down in shafts onto the sea.',
      '1:16': 'The sun goes down. A great moon climbs, and the first stars come out round it.',
      '1:17': 'The whole sky fills: stars past counting, in a river from edge to edge.',
      '1:18': 'Dawn. The moon sinks on one side as the sun comes up on the other.',
      '1:19': 'High morning: the fourth day.',
      '1:20': 'Beneath the surface of the sea, shoals of fish turn in the light; above it the first birds fly.',
      '1:21': 'A great whale goes by, as long as a ship.',
      '1:22': 'The shoals multiply until the water glitters with them, and flocks fill the air.',
      '1:23': 'The light goes out of the water and returns: the fifth day.',
      '1:24': 'On the high meadows the beasts appear: cattle, camels, deer, sheep, a lion in the grass.',
      '1:25': 'They begin to move: walking, grazing, resting.',
      '1:26': 'A hush. Under a great spreading tree, golden light gathers over the grass.',
      '1:27': 'In the light a man and a woman are standing.',
      '1:28': 'They hold out their hands and look out over the sea, the birds and the living things.',
      '1:29': 'The man reaches up into the tree, takes down its fruit, and gives it to her.',
      '1:30': 'They watch the beasts graze on every green herb.',
      '1:31': 'The whole world stands in golden evening light. It is very good.',
      '2:1': 'Night: the full host of heaven shines over the finished world, and the two sit looking up.',
      '2:2': 'Dawn on the seventh day. Nothing stirs; the man and the woman are at rest, and so are the beasts.',
      '2:3': 'The sun stands over the quiet water, and the light stays.',
    },

    setup(k) {
      // day 2: the upper waters thinning into cloud
      const mackerel = k.layer(760, 130); D.paintCloud(mackerel, 'scales', 11, [0xffffff, 0xf2eee4, 0xd4dce6, 0xb0c4dc], 0.66);
      const heap = k.layer(760, 74); D.paintCloud(heap, 'cumulus', 12, [0xffffff, 0xfff2d8, 0xe0dce0, 0xb4c0d8], 0.8);

      // day 3: bare rock, then the same mountains green, in patches that come one after another up the slopes
      const rock = k.layer(760, 180);
      D.paintRange(rock, { ridge: peaks, cols: ROCK, grain: 22, light: -1, snow: 0, seed: 21 });
      const full = k.layer(760, 180);
      D.paintRange(full, { ridge: peaks, cols: GREEN3, grain: 22, light: -1, seed: 21 });
      const greens = Array.from({ length: 6 }, () => k.layer(760, 180));
      for (let y = 0; y < 180; y++) for (let x = 0; x < 760; x++) {
        const p = y * 760 + x;
        if (!full.mask[p]) continue;
        const up = (176 - y) / 150 + (vnoise(x / 17, y / 11, 22) - 0.5) * 0.5 + (bayer(x, y) - 0.5) * 0.06, step = Math.floor(clamp(up, 0, 2) * 7);
        if (step < 7 && y > 40) greens[Math.min(5, step)].put(x, y, [full.alb[p * 3], full.alb[p * 3 + 1], full.alb[p * 3 + 2]]);
        else greens[5].put(x, y, vnoise(x / 6, y / 4, 23) > 0.42 ? PAL.cream : PAL.blue[1]);
      }
      const bank = k.layer(700, 100), lawn = k.layer(700, 100);
      const sea = (x, y) => (y < shore(x) + (vnoise(x / 8, y / 3, 24) - 0.5) * 5 ? false : y < shore(x) + 4 ? 0xf8e0b4 : null);
      D.paintLand(bank, { top: 170, line: (x) => shore(x), seed: 25, cols: [0xe0a47c, 0xc47c5c, 0xa05c4a, 0x784440], marks: [['stone', 5, [0xf4c8a0, 0xb87c60, 0x6c4040]], ['crack', 2, [0, 0, 0x6c3c38]]], over: sea });
      D.paintLand(lawn, {
        top: 170, line: (x) => shore(x), seed: 26, cols: [0xc8cc78, 0x98b058, 0x6c9048, 0x487040, 0x345438], over: sea,
        marks: [['grass', 16, [0xd4dc88, 0x8cac54, 0x3c6440]]],
      });
      const bloom = k.layer(700, 100);
      for (let i = 0; i < 620; i++) {
        const x = Math.floor(h2(i, 31) * 700), y = shore(x) + 6 + Math.pow(h2(i, 32), 0.8) * (266 - shore(x)), big = y > 244;
        if (vnoise(x / 40, y / 12, 33) < 0.44) continue;
        const c = [0xf8d060, 0xe87858, 0xfcf4e0, 0xc898d8, 0xf0a0a8][Math.floor(vnoise(x / 60, y / 20, 34) * 5 + h2(i, 35)) % 5];
        bloom.put(x, y - 170, c); bloom.put(x + 1, y - 170, c); if (big) { bloom.put(x, y - 171, c); bloom.put(x + 1, y - 171, PAL.cream); bloom.put(x - 1, y - 170, c); bloom.put(x + 2, y - 170, c); }
      }
      const trees3 = [['cypress', 268, 1.2], ['cypress', 284, 0.9], ['oak', 396, 1.15], ['date', 208, 0.9], ['oak', 520, 0.9], ['cypress', 468, 1.4], ['date', 344, 1.15]].map(([kind, x, size], i) => ({ kind, x, size, L: D.paintPlant(k, kind, 41 + i, size), at: 0.1 + h2(i, 44) * 0.4 }));

      // day 4: low hills under an enormous sky
      const river = []; // the river of stars, thick along a slant across the sky
      for (let i = 0; i < 1500; i++) { const x = h2(i, 61) * 480, spread = (h2(i, 62) + h2(i, 63) + h2(i, 64) - 1.5) * 62; river.push({ x, y: 168 - x * 0.28 + spread + (vnoise(x / 40, 1, 65) - 0.5) * 30, b: 0.15 + h2(i, 66) ** 3 * 0.85, c: i % 5 === 0 ? [1, 0.82, 0.66] : i % 3 === 0 ? [0.72, 0.82, 1] : [1, 0.97, 0.9] }); }

      // day 5: the floor of the sea, its weed and coral
      const floor = k.layer(600, 110);
      const bed = (x) => 52 + 16 * Math.sin(x / 74) + 7 * Math.sin(x / 23 + 1) - 34 * Math.exp(-(((x - 500) / 70) ** 2)) - 26 * Math.exp(-(((x - 30) / 60) ** 2));
      D.paintRange(floor, { ridge: bed, cols: [0x7cb8b4, 0x4c8c98, 0x306880, 0x204c68], grain: 16, seed: 71 });
      for (let i = 0; i < 46; i++) {
        const x = h2(i, 72) * 600, y = bed(x) + 3 + h2(i, 73) * 34, r = 3 + h2(i, 74) * 8, c = [[0xf0907c, 0xc05c60], [0xf0c070, 0xb88450], [0xd890c0, 0x985c90], [0xe8e0c8, 0xa8a8a0]][i % 4];
        if (i % 2) for (let b = -3; b <= 3; b++) floor.line(x, y, x + b * r * 0.35, y - r * 1.5 + Math.abs(b) * 1.6, b < 0 ? c[0] : c[1], 2);
        else floor.ellipse(x, y - r * 0.4, r, r * 0.65, (px, py) => ((px + py * 2) % 4 === 0 ? c[1] : py < y - r * 0.5 ? c[0] : c[1]));
      }
      const shoals = [];
      for (let i = 0; i < 260; i++) { const g = i % 9; shoals.push({ g, dx: (h2(i, 81) + h2(i, 82) - 1) * 62, dy: (h2(i, 83) + h2(i, 84) - 1) * 20, big: g > 6, at: i / 260 }); }

      // day 6: the high meadow above a bay
      const field = k.layer(760, 130);
      D.paintLand(field, {
        top: 140, line: meadow, seed: 91, cols: [0xd0d48c, 0xacbc64, 0x84a04c, 0x5c8040, 0x3e6038], marks: [['grass', 15, [0xdce494, 0x94b054, 0x486c3c]]],
        over: (x, y) => (h2(x, y) < 0.012 && vnoise(x / 34, y / 9, 92) > 0.5 ? [0xfcf0d0, 0xf0c050, 0xe08068][(x + y) % 3] : null),
      });
      const range = k.layer(760, 140); D.paintRange(range, { ridge: (x) => peaks(x * 0.9 + 60) * 0.7 + 8, cols: [0xd0d4d8, 0x9cb0c8, 0x7c94b4, 0x647ca4], grain: 16, seed: 93, snow: 16 });
      const spur = k.layer(760, 60); D.paintRange(spur, { ridge: (x) => D.ridge(94, 36, 26, 80, 0.3)(x) + 24 * Math.exp(-(((x - 250) / 90) ** 2)), cols: [0xb0c47c, 0x84a468, 0x5c845c, 0x406854], grain: 24, seed: 94 });
      const fig = D.paintPlant(k, 'oak', 95, 2.35, [0xb4cc6c, 0x80a84c, 0x548440, 0x386438, 0x264830]);
      const near = k.layer(860, 46);
      for (let i = 0; i < 210; i++) {
        const x = h2(i, 96) * 860, h = 8 + h2(i, 97) ** 2 * 32, lean = (h2(i, 98) - 0.4) * 9;
        for (let j = 0; j < h; j++) near.put(x + lean * (j / h) ** 2, 45 - j, j > h - 3 ? 0xa8c060 : j > h * 0.5 ? 0x4c7440 : 0x2c4c34);
        if (i % 6 === 0) near.ellipse(x + lean, 45 - h, 1.6, 1.6, [0xf0c050, 0xe87858, 0xfcf0d8][i % 3]);
      }
      return { mackerel, heap, rock, greens, bank, lawn, bloom, trees3, river, floor, bed, shoals, field, range, spur, fig, near, stars: D.makeStars(320, 520, 200), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = verse(s.cur), day = dayOf(n), sky = skyName(n, v);
      A.n = n; A.day = day; A.t0 = v;
      f.place(day);
      const span = [0, 120, 200, 178, 168, LINE + 8, 178][day];
      const { night } = D.daylight(f, s, SKIES, sky, span, n === 3 ? 2 : 2.6);
      A.night = night;
      f.camera(0); f.haze = 0.1; f.wash = 0.85;
      D.overcast(f);
      [0, day1, day2, day3, day4, day5, day6][day](f, s, A, t, v, n, sky, night);
    },

    post(f, s, A) {
      const t = s.now, n = A.n, v = A.t0;
      if (A.day === 1) {
        // the breath of light over the water (1:2), then light itself in rings and rays
        if (A.spirit > 0.01) for (let i = 0; i < 46; i++) {
          const back = i * 4.6, x = A.sx - back * Math.sign(Math.cos(t * 0.22)), y = 112 + Math.sin(t * 0.9 - i * 0.16) * 9 + Math.sin(i * 2.1) * i * 0.14, k = A.spirit * (1 - i / 46);
          f.add(x, y, 0.9 * k, 0.78 * k, 0.5 * k); f.add(x + 1, y, 0.5 * k, 0.42 * k, 0.26 * k); if (i < 14) f.add(x, y - 1, 0.5 * k, 0.42 * k, 0.26 * k);
        }
        const rays = A.rays;
        if (rays > 0.01 && !A.rayAt) { // which ray each pixel is in, and how far the light reaches it
          A.rayAt = new Uint16Array(150 * 480); A.rayFall = new Float32Array(150 * 480);
          for (let y = 0; y < 150; y++) for (let x = 0; x < 480; x++) { const r = Math.hypot(x - 300, y - 106); A.rayAt[y * 480 + x] = Math.round(((Math.atan2(y - 106, x - 300) + Math.PI) / TAU) * 2047); A.rayFall[y * 480 + x] = r < 330 ? 1 - r / 330 : 0; A.rayCore = A.rayCore || new Float32Array(150 * 480); A.rayCore[y * 480 + x] = Math.max(0, 1 - r / 70) ** 2; }
        }
        if (rays > 0.01) {
          const ray = new Float32Array(2048);
          for (let i = 0; i < 2048; i++) { const a = (i / 2047) * TAU - Math.PI; ray[i] = Math.pow(Math.max(0, Math.sin(a * 9 + t * 0.1) * 0.6 + Math.sin(a * 23 - t * 0.07) * 0.4), 3); }
          for (let p = 0; p < 150 * 480; p++) {
            const k = (ray[A.rayAt[p]] * A.rayFall[p] + A.rayCore[p]) * rays, x = p % 480, y = (p / 480) | 0;
            if (k > 0.04 && k * 1.1 > bayer(x, y)) f.blend(x, y, 0xfffbe8, 0.34);
          }
        }
        // the darkness divided from the light (1:4) and passing over (1:5)
        if (A.edge > -60) for (let y = 0; y < 270; y++) {
          const e = A.edge + (y - 135) * 0.34 + Math.sin(y / 17 + t * 0.3) * 5;
          for (let x = 0, end = Math.min(480, e + 36); x < end; x++) { const k = (e - x) / 70; if (k > bayer(x, y)) f.blend(x, y, 0x05060f, 0.9); else if (k + 0.5 > bayer(x, y)) f.blend(x, y, 0x201a38, 0.3); }
        }
      } else if (A.day === 2) {
        // mist and drops between the two waters
        const m = A.part * (n === 6 ? 1 : 0.45);
        D.haze(f, t, A.low - 34, A.low + 12, 0xfffaec, 0.7 * m, 0.05);
        if (n === 6) for (let i = 0; i < 120; i++) { const x = h2(i, 1) * 480, len = A.low - A.high, y = A.high + (h2(i, 2) * len + t * (30 + h2(i, 3) * 30)) % Math.max(1, len); for (let j = 0; j < 5; j++) f.blend(x, y - j, 0xf4fcff, 0.4 * A.part); }
      } else if (A.day === 3) {
        // water pouring off the land as it rises (1:9)
        if (A.fall > 0.01) {
          for (const [i, x0] of FALLS.entries()) {
            const top = Math.round(peaks(x0) + 12 + A.sunk);
            for (let y = top, x = x0; y < 178; y++) {
              x += (vnoise(y / 9, i, 99) - 0.5) * 1.3;
              const w = 1 + (y - top) / 60;
              for (let d = -w; d <= w; d++) if (vnoise((d + i * 9) / 1.4, (y - t * 60) / 8, 98) > 0.36) f.blend(x + d, y, 0xf4faff, 0.75 * A.fall);
            }
          }
          for (let i = 0; i < 150; i++) { const x = h2(i, 6) * 480, up = (h2(i, 7) + t * 0.5) % 1; if (bayer(i, 3) < A.fall) f.puff(x, 180 - up * 12, 2 + up * 3, (1 - up) * 0.7 * A.fall, 0xf4faff); }
        }
        if (A.grown > 0.2) for (let i = 0; i < 26; i++) { const x = (h2(i, 1) * 520 + t * 6) % 520 - 20, y = 170 + h2(i, 2) * 90 + Math.sin(t + i) * 5; if (Math.sin(t * 1.4 + i * 2) > 0.2) f.add(x, y, 0.3 * A.grown, 0.26 * A.grown, 0.12 * A.grown); }
      } else if (A.day === 4) {
        if (n === 15) { D.shaft(f, t, 150, 200, A.beam, { spread: 46, lean: 110 }); D.shaft(f, t, 330, 200, A.beam, { spread: 60, lean: -70 }); }
      } else if (A.day === 5) underwater(f, s, A, t, n);
      else {
        const k = A.gather;
        if (k > 0.01) D.particles(t, 0.03, 3, (i, age, u) => { const a = h2(i, 5) * TAU, r = (1 - u) * 80, gx = f.sx(PAIR, 1); f.add(gx + Math.cos(a) * r, 190 + Math.sin(a) * r * 0.5 - (1 - u) * 16, 0.8 * k * u, 0.66 * k * u, 0.34 * k * u); });
        const air = A.night < 0.3 ? 1 : 0;
        for (let i = 0; i < 30 * air; i++) { const x = (h2(i, 1) * 520 + t * (3 + h2(i, 2) * 5)) % 520 - 20, y = 130 + h2(i, 3) * 120 + Math.sin(t * 0.7 + i) * 6; if (Math.sin(t * 1.3 + i * 1.9) > 0.2) f.add(x, y, 0.3, 0.25, 0.1); }
      }
    },
  });

  function day1(f, s, A, t, v, n) {
    const seen = s.p('1:2', 4), lit = s.track('lit', n >= 3 ? 1 : 0, 3);
    const mix = (a, b) => D.mixc(a, b, lit), dim = (c) => D.mixc(0x030408, c, seen);
    drawDeep(f, t, [mix(dim(0x3c4460), 0xfff4cc), mix(dim(0x20263c), 0xf4c47c), mix(dim(0x141828), 0x94909c), mix(dim(0x0b0e1a), 0x52688c), mix(dim(0x06070f), 0x304468)]);
    A.spirit = s.track('spirit', n === 2 ? 1 : 0, 3);
    A.sx = 240 + Math.sin(t * 0.22) * 160;
    if (A.spirit > 0.01) f.light(A.sx, 122, 120, A.spirit * 1.5, 0, 2.4);
    if (n === 1) f.light(240, 190, 190, 0.22 * (0.6 + 0.4 * Math.sin(t * 0.7)), 0, 2.2);
    A.rays = lit * s.track('rays', n === 3 ? 1 : 0.6, 2);
    A.edge = s.track('edge', n === 4 ? 190 : n === 5 && v < 2.4 ? 640 : -140, n === 5 ? 2.6 : 3);
  }

  function day2(f, s, A, t, v, n) {
    const part = s.track('part', n >= 6 && !(n === 6 && v < 0.4) ? 1 : 0.06, 4), thin = s.p('1:7', 4.5);
    A.part = part; A.high = lerp(146, 58, part) - thin * 70; A.low = lerp(150, 200, part);
    // the waters above: a sea seen from beneath, its swells hanging
    if (thin < 1) {
      const P = f.at(0, { reveal: 1 - thin }), C = [0xe4f4f8, 0x90bcd8, 0x5c8cbc, 0x3c689c, 0x2a4c80].map(rgb);
      for (let x = 0; x < 480; x++) {
        const edge = A.high + noise1(x / 46 + t * 0.12, 7) * 15 + noise1(x / 13 - t * 0.3, 8) * 5;
        for (let y = 0; y < edge; y++) { const d = edge - y; P.put(x, y, C[clamp(Math.floor(d < 1.5 ? 0 : 1 + d / 34 + (vnoise((x + t * 7) / 22, y / 3.2, 9) - 0.5) * 2.4 + bayer(x, y) * 0.7), 0, 4)]); }
      }
    }
    if (thin > 0.01) { D.drift(f, t, A.mackerel, 0, 2, { y: lerp(-40, 4, thin), reveal: thin }); D.drift(f, t, A.heap, 0, 5, { y: 116, x: 60, reveal: s.track('heap', n >= 7 ? 1 : 0, 6) }); }
    D.drawSea(f, t, Math.round(A.low), [0xf4fcfc, 0x8cbcd4, 0x4c84b0, 0x305c90], 0.35 + (1 - part) * 0.5);
    f.light(240, A.low - 10, 260, (1 - thin) * part * 0.5, 0, 3);
  }

  function day3(f, s, A, t, v, n, sky, night) {
    const rise = s.track('riseBy', n > 9 || v > 0.5 ? 1 : 0, 5.5);
    A.sunk = Math.round((1 - rise) * 178);
    if (night < 0.4) f.sunAt = [60, 90, 1];
    D.drift(f, t, A.heap, 0.02, 2, { y: 30, reveal: 0.9, tint: f.ambient });
    f.layer(A.rock, 0.4, { x: -40, y: A.sunk, clipBottom: 178 });
    const grown = s.p('1:11', 7); A.grown = grown;
    A.greens.forEach((L, i) => f.layer(L, 0.4, { x: -40, y: A.sunk, clipBottom: 178, reveal: clamp(grown * 4.2 - i * 0.6, 0, 1), seed: 12 }));
    D.drawSea(f, t, 178, [0xe8f4f0, 0x84b0c8, 0x4c7ea8, 0x305a86], 0.2 + (1 - rise) * 0.7);
    A.fall = s.track('falls', n === 9 && v > 0.8 ? 1 : 0, 3);
    const up = s.track('bank', n >= 10 || (n === 9 && v > 3) ? 1 : 0, 3.5), y = 170 + Math.round((1 - up) * 104);
    f.layer(A.bank, 1, { x: -60, y });
    if (grown > 0) f.layer(A.lawn, 1, { x: -60, y, reveal: clamp(grown * 1.5, 0, 1), seed: 14 });
    const bloom = s.p('1:12', 3.5);
    f.layer(A.bloom, 1, { x: -60, y, reveal: bloom, seed: 15 });
    for (const tr of A.trees3) {
      const g = clamp(grown * 1.5 - tr.at, 0, 1), gx = tr.x - 60, gy = shore(tr.x) + 8;
      if (g <= 0) continue;
      D.place(f, tr.L, gx, gy, tr.kind === 'oak' ? { reveal: smooth(g), seed: 5 } : { grow: smooth(g) });
      if (bloom > 0 && tr.kind === 'oak') { const P = f.at(1, { reveal: bloom }); for (let i = 0; i < 34; i++) { const a = h2(i, 3) * TAU, r = Math.sqrt(h2(i, tr.x)), fx = gx + Math.cos(a) * r * 50 * tr.size, fy = gy - 66 * tr.size + Math.sin(a) * r * 22 * tr.size; P.rect(fx, fy, 2, 2, i % 3 ? 0xe0583c : 0xf8a050); } }
    }
  }

  function day4(f, s, A, t, v, n, sky, night) {
    const lit = s.p('1:14', 3), sun = { day: n === 19 ? [300, 54] : [236, 80], evening: [60, 172], night: [40, 330], dawn: [404, 166] }[sky] || [236, 80];
    const [sx, sy] = s.track('sun4', sun, 4), moonAt = s.track('moon4', n === 16 || n === 17 ? [330, n === 17 ? 74 : 96] : n >= 18 ? [52, n === 18 ? 156 : 300] : [420, 320], 4.5);
    const vis = s.track('host', n === 16 ? 0.5 : n === 17 ? 1 : 0, 3.5);
    if (vis > 0.01) {
      D.drawStars(f, t, A.stars, vis * 1.2);
      const many = s.track('many', n === 17 ? 1 : 0, 4);
      if (many > 0.01) {
        if (!A.band) { // the glow of the river of stars, worked out once
          A.band = new Float32Array(230 * 480);
          for (let y = 0; y < 230; y++) for (let x = 0; x < 480; x++) { const off = Math.abs(y - 168 + x * 0.28 - (vnoise(x / 40, 1, 65) - 0.5) * 30); if (off < 44) A.band[y * 480 + x] = (1 - off / 44) * (0.35 + vnoise(x / 22, y / 13, 67) * 0.9 - (vnoise(x / 30, (y + x * 0.28) / 7, 68) > 0.6 ? 0.4 : 0)) * (vnoise(x / 50, y / 40, 69) > 0.5 ? 1 : -1); }
        }
        for (let p = 0; p < 230 * 480; p++) { const d = A.band[p]; if (d !== 0 && Math.abs(d) * many * 0.8 > bayer(p % 480, (p / 480) | 0)) f.blendSky(p % 480, (p / 480) | 0, d > 0 ? 0x8c90d0 : 0xc09cb8, 0.2); }
        for (const [i, st] of A.river.entries()) if (i / A.river.length < many) f.blendSky(st.x, st.y, st.c, st.b * (0.6 + 0.4 * Math.sin(t * (0.6 + st.b) + i)));
      }
    }
    if (moonAt[1] < 290) D.moon(f, moonAt[0], moonAt[1], 1, 15);
    if (sy < 300) D.shine(f, sx, sy, { r: 2 + lit * 15, halo: Math.round(40 + lit * 130), veil: 1 - lit, cols: [0xfffbe4, 0xffe49c] });
    if (night > 0.4) f.sunAt = [moonAt[0], moonAt[1], 0.5];
    // only the sea under it, from the height of the new land: every light doubled in the water
    const SEA = 168, P = f.at(0);
    for (const [cx, w, h] of [[70, 40, 9], [150, 18, 5], [400, 60, 12], [452, 22, 6]]) for (let x = cx - w; x <= cx + w; x++) { const top = Math.round(SEA - h * (1 - ((x - cx) / w) ** 2) - noise1(x / 6, cx) * 2); for (let y = top; y < SEA; y++) P.put(x, y, night > 0.4 ? 0x1c2440 : 0x7c94b0); }
    D.drawSea(f, t, SEA, night > 0.4 ? [0x8ca4d8, 0x2c3c6c, 0x1c2a54, 0x121c40] : [0xfcf4dc, 0x84aacc, 0x4c7cac, 0x305c8c], 0.12);
    const road = night > 0.4 ? moonAt[0] : sx;
    for (let y = SEA + 1; y < 270; y++) { const w = 3 + (y - SEA) * 0.5; for (let i = 0; i < w; i++) { const x = road + (h2(i, y) - 0.5) * w * 2.4; if (Math.sin(t * 3 + i * 5 + y) > 0.15) P.put(x, y, night > 0.4 ? 0xd8e4fc : 0xfff4c8); } }
    A.beam = s.track('beam', n === 15 ? 1 : 0, 2.5);
  }

  function day5(f, s, A, t, v, n, sky, night) {
    const P = f.at(0), life = s.track('life', n === 20 ? 0.45 : 1, 4);
    if (night < 0.4) D.shine(f, 356, 34, { r: 8, halo: 60 });
    // far shore and the birds over the water
    for (let x = 0; x < 480; x++) { const top = Math.round(LINE - 2 - Math.max(0, 22 - Math.abs(x - 90) * 0.24 + noise1(x / 11, 5) * 5)); for (let y = top; y < LINE + 8; y++) P.put(x, y, y < top + 2 ? 0xa8c090 : 0x84a498); }
    const flock = f.at(0, { reveal: s.p('1:20', 2) });
    for (let i = 0; i < 8 + Math.round(life * 8) + (n >= 22 ? 26 : 0); i++) { const g = i % 4, x = D.mod(t * (9 + g * 2) + i * 31 + g * 90, 560) - 40; D.bird(flock, x, 26 + g * 9 + Math.sin(i * 2.4) * 8 + Math.sin(t * 0.7 + i) * 2, { frame: t * 5 + i, color: g % 2 ? 0x3c4c68 : 0xf4f4ec }); }
    // the water in section: bright under the surface, deepening below
    const C = [0xa4e0dc, 0x64bcc8, 0x3c94b4, 0x28709c, 0x1c5080, 0x163c68].map(rgb), bob = (x) => LINE + Math.sin(x / 34 + t * 0.9) * 2.4 + Math.sin(x / 13 - t * 1.3) * 1.2;
    for (let x = 0; x < 480; x++) { const top = Math.round(bob(x)); for (let y = top; y < 270; y++) { const d = y - top; P.put(x, y, d < 2 ? 0xf0fcf8 : C[clamp(Math.floor(d / 33 + (bayer(x, y) - 0.2) * 0.9 + Math.sin(x / 60 + y / 24) * 0.25), 0, 5)]); } }
    A.bob = bob;
    f.layer(A.floor, 0, { x: -50, y: 168, reveal: 1 });
    const bedAt = (x) => 168 + A.bed(x + 50);
    for (let i = 0; i < 24; i++) { // weed, swaying
      const x0 = h2(i, 41) * 480, y0 = bedAt(x0) + 4 + h2(i, 42) * 16, h = 16 + h2(i, 43) * 38;
      for (let j = 0; j < h; j++) { const x = x0 + Math.sin(t * 0.8 + i + j * 0.09) * j * 0.12; P.put(x, y0 - j, i % 3 ? 0x2c8068 : 0x58a070); P.put(x + (j % 6 < 3 ? 1 : -1), y0 - j, i % 3 ? 0x1c6058 : 0x3c8060); }
    }
    const whale = (big) => drawWhale(big.as('whale'), t, -10 + (s.is('1:21') ? Math.min(v, 14) * 36 + 190 : 0), 158 + Math.sin(t * 0.5) * 5);
    const SH = [0xf8f0c8, 0xe8b060, 0xb07048], SL = [0xf0fcfc, 0xb4d4e0, 0x6c98b8], RD = [0xffc090, 0xe87050, 0xa04850];
    for (const [i, b] of A.shoals.entries()) {
      if (b.at > (n >= 22 ? 1 : life * 0.5)) continue;
      const turn = t * (0.11 + b.g * 0.012) + b.g * 2.2, dir = Math.cos(turn) >= 0 ? 1 : -1;
      const cx = 240 + Math.sin(turn) * (150 + b.g * 8), cy = 122 + (b.g * 37) % 86 + Math.sin(t * 0.4 + b.g) * 7;
      const x = cx + b.dx * (b.big ? 1.2 : 0.8) + Math.sin(t * 2 + i) * 1.5, y = cy + b.dy + Math.sin(t * 1.6 + i * 0.7) * 1.4;
      if (y < bob(x) + 6 || y > bedAt(clamp(x, 0, 480)) - 4) continue;
      fish(P, Math.round(x), Math.round(y), dir, b.g % 3 === 0 ? SL : b.g % 3 === 1 ? SH : RD, b.big);
    }
    if (n === 21) whale(f.at(0));
    // small ones leaping clear of the surface
    for (let i = 0; i < 3; i++) { const ph = ((t + i * 1.7) % 4.3) / 1.1; if (ph < 1) fish(P, Math.round(120 + i * 120 + ph * 22), Math.round(LINE + 3 - Math.sin(ph * Math.PI) * 17), 1, SL); }
  }

  function underwater(f, s, A, t, n) {
    // light coming down through the surface, rippling, and bubbles going up
    const k = (1 - A.night * 1.3) * 0.9;
    const along = new Float32Array(560);
    for (let u = 0; u < 560; u++) along[u] = Math.sin(u / 23 + t * 0.21) * 0.5 + Math.sin(u / 9.7 - t * 0.33) * 0.3 + Math.sin(u / 51 + t * 0.1) * 0.4;
    if (k > 0) for (let y = LINE; y < 262; y++) for (let x = 0; x < 480; x++) {
      const beam = along[Math.floor(x + (y - LINE) * 0.42)];
      if (beam > 0.35 && (beam - 0.35) * k * (1 - (y - LINE) / 190) * 1.5 > bayer(x, y)) f.blend(x, y, 0xe4fcf0, 0.26);
    }
    D.particles(t, 0.25, 5, (i, age) => { const x = h2(i, 1) * 480, y = 250 - age * 34; if (y > A.bob(x) + 3) { f.blend(x + Math.sin(age * 3 + i) * 3, y, 0xe8fcfc, 0.7); f.blend(x + Math.sin(age * 3 + i) * 3 + 1, y, 0xa0dce4, 0.5); } });
  }

  function day6(f, s, A, t, v, n, sky, night) {
    f.camera(s.track('cam6', n <= 25 ? 0 : n === 28 || n === 30 ? 200 : n >= 31 ? 170 : 250, 6));
    const [sx, sy] = s.track('sun6', { morning: [330, 70], golden: n >= 34 ? [96, 96] : [84, 126], day: [150, 40], night: [60, 300], dawn: [70, 158] }[sky], 4);
    if (sy < 200) D.shine(f, sx, sy, { r: 9, halo: 80 }); else f.sunAt = [200, 60, 0.4];
    if (night > 0.2) { D.drawStars(f, t, A.stars, night * 1.5); for (const [i, st] of A.river.entries()) f.blendSky(st.x, st.y - 30, st.c, st.b * clamp(night * 1.4 - 0.2, 0, 1)); }
    const P = f.at(1);
    f.layer(A.range, 0.12, { x: -50, y: 62 });
    D.drawSea(f, t, 162, night > 0.35 ? [0x8ca0d0, 0x40588c, 0x304878, 0x283c68] : [0xf4f4dc, 0x94bccc, 0x6898b8, 0x487ca4], 0.1);
    f.layer(A.spur, 0.4, { x: -40, y: 138 });
    f.layer(A.field, 1, { y: 140 });
    const appear = s.p('1:24', 4.5), moving = n >= 25 && n < 33, grazing = n === 30, rest = n >= 32;
    const beasts = BEASTS.map((b, i) => ({ ...b, i })).sort((a, b) => a.y - b.y);
    for (const b of beasts) {
      const r = clamp(appear * 1.7 - b.at, 0, 1);
      if (r <= 0) continue;
      const swing = t * 0.13 + b.i * 2, go = moving && !b.rest && !grazing, dir = go ? (Math.cos(swing) >= 0 ? 1 : -1) : b.dir, x = Math.round(b.x + (b.rest ? 0 : Math.sin(swing) * 12 * (moving ? 1 : 0.0)));
      const S = D.SPRITES[b.kind], walking = go && Math.abs(Math.cos(swing)) > 0.4, pose = b.rest || (rest && S.rest) ? 'rest' : (grazing || rest || !walking) && S.graze && n >= 25 ? 'graze' : null;
      const Q = f.at(1, { reveal: r });
      D.creature(b.k ? D.scaled(Q, x, b.y, b.k) : Q, b.kind, x, b.y, { dir, pose, frame: walking ? t * 4 : 0 });
    }
    D.place(f, A.fig, TREE, 232);
    // fruit in the boughs
    for (let i = 0; i < 40; i++) { const a = h2(i, 21) * TAU, r = Math.sqrt(h2(i, 22)); P.rect(TREE + Math.cos(a) * r * 112, 74 + Math.sin(a) * r * 46, 2, 3, i % 3 ? 0x8c3c5c : 0xb85c50); }
    const gather = s.track('gather', n === 26 ? 1 : n === 27 ? 0.8 : 0, 2.5);
    A.gather = gather;
    if (gather > 0.01) f.light(PAIR, 196, 120, gather * 0.75, 1);
    if (n >= 27) {
      const a = { person: 'adam', x: PAIR + 22, dir: -1, scale: 2 }, e = { person: 'eve', x: PAIR - 22, dir: 1, scale: 2 };
      if (n === 28) { Object.assign(a, { hand: [8, -20], look: 'up' }); Object.assign(e, { dir: -1, hand: [8, -18], smile: true }); }
      else if (n === 29) { if (v < 2.6) Object.assign(a, { dir: 1, pose: 'reach', hand: [6, -28], look: 'up' }); else { Object.assign(a, { hold: v < 5.5, hand: [8, -17], smile: true }); Object.assign(e, { hold: v >= 5.5, hand: [8, -17], smile: true }); } }
      else if (n === 30) { a.dir = -1; e.dir = -1; a.hand = [8, -16]; e.smile = true; }
      else if (n >= 31) { Object.assign(a, { x: PAIR + 10, pose: 'sit', dir: -1 }); Object.assign(e, { x: PAIR - 34, pose: 'sit', dir: -1 }); if (n === 31) a.smile = e.smile = true; if (n === 32) a.look = e.look = 'up'; if (n === 33) a.blink = e.blink = t % 7 < 5; }
      D.drawCast(f, s, A.mem, { man: a, woman: e }, { man: PAIR + 22, woman: PAIR - 22 }, { feet: () => 242, fade: 3 });
    }
    f.layer(A.near, 1.2, { y: 228 });
    if (n >= 28 && n <= 31) for (let i = 0; i < 12; i++) D.bird(f.at(0.3), D.mod(t * 11 + i * 43, 620) - 40 + f.camX * 0.3, 92 + (i % 4) * 8 + Math.sin(t + i) * 3, { frame: t * 5 + i, color: 0x4c5c78 });
  }
})(globalThis.Diorama);
