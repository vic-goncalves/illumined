// Exodus 14. The shore of the Red sea at Pi-hahiroth, with the tower of Migdol on the left and the
// sea filling the middle of the picture to the far shore. Israel camps by the water. Pharaoh's
// chariots muster in the white glare of Egypt and come on; the people look back and cry out, and
// Moses tells them to stand still. Night: the pillar moves behind them, dark toward Egypt and bright
// toward Israel; an east wind blows all night and the sea goes back. The waters stand up as a wall
// behind the path and a wall in front of it, and the people go over on dry ground with the chariots
// after them; in the morning watch the wheels come off, Moses stretches out his hand from the far
// shore, and the sea returns. Morning on the east shore: wreckage on the sand, and the people believe.
// Its own: the wall. For half the story the sea is only a flat line; then it stands up to the top of the
// frame, green glass with fish going by inside it, and the people walk along the foot of it.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, smooth } = D;
  const WORLD_W = 1720;
  const HORIZON = 156;
  const FEET = 228;
  const SEA0 = 600, SEA1 = 1170, MIGDOL = 210, CAMP = 380, WEST = 560, EAST = 1220;

  const SKIES = {
    afternoon: { cols: [0x4a7ab8, 0x88a8cc, 0xd0d4cc, 0xe8e0cc, 0xf6eedc], amb: [1.02, 1.0, 0.94] },
    glare: { cols: [0xb0a890, 0xd4c8a8, 0xece0c0, 0xf6ead0, 0xfff6e4], amb: [1.14, 1.04, 0.88] },
    evening: { cols: [0x2a2c5a, 0x5a4a72, 0xa86a72, 0xd88c70, 0xf0b07a], amb: [0.86, 0.72, 0.7] },
    night: { cols: [0x02041a, 0x080c2c, 0x0e1640, 0x141e48, 0x1a2450], amb: [0.36, 0.4, 0.58] },
    watch: { cols: [0x0e1838, 0x1e2a52, 0x34406a, 0x4a5478, 0x5a6280], amb: [0.5, 0.54, 0.7] },
    dawn: { cols: [0x2a3a70, 0x6a6a96, 0xc89a9a, 0xf0b890, 0xfcdcac], amb: [0.94, 0.84, 0.8] },
    morning: { cols: [0x4a86c8, 0x84acd8, 0xc8dce4, 0xe8ece0, 0xf8f4e4], amb: [1.04, 1.04, 0.98] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n <= 4 ? 'afternoon' : n <= 9 ? 'glare' : n <= 18 ? 'evening' : n <= 23 ? 'night' : n <= 25 ? 'watch' : n <= 28 ? 'dawn' : 'morning');
  const CAM = (n) => (n <= 4 ? 260 : n <= 7 ? 0 : n <= 9 ? 60 : n <= 18 ? 270 : n <= 20 ? 160 : n === 21 ? 480 : n <= 23 ? 640 : n <= 25 ? 680 : n <= 28 ? 780 : n === 29 ? 1000 : n === 30 ? 1000 : 1200);
  // how far the sea stands open, by verse
  const PART = (n) => (n < 21 ? 0 : n <= 26 ? 1 : n === 27 ? 0.4 : 0);

  const START = { moses: WEST, pharaoh: 140 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    const m = { x: WEST, dir: -1, old: true, hold: 'staff', hand: [3, -13] };
    if (n === 1 || n === 15) Object.assign(m, { look: 'up', dir: 1 });
    if (n === 2 || n === 4) Object.assign(m, { hand: [8, -16], hold: null, dir: n === 2 ? 1 : -1 });
    if (n >= 10 && n <= 12) Object.assign(m, { x: WEST - 20, look: 'ahead', dir: -1 });
    if (n === 13 || n === 14) Object.assign(m, { x: WEST - 30, dir: -1, pose: n === 13 ? 'raise' : 'stand', hold: n === 13 ? null : 'staff', hand: n === 13 ? null : [3, -13] });
    if (n === 16) Object.assign(m, { dir: 1, hand: [3, -20] });
    if (n === 21) Object.assign(m, { x: WEST + 20, dir: 1, hand: [9, -16], look: 'ahead' });
    if (n >= 22 && n <= 23) Object.assign(m, { x: n === 22 ? SEA0 + 120 : SEA1 - 60, dir: 1, pose: 'walk', frame: s.now * 3 });
    if (n >= 24) Object.assign(m, { x: EAST, dir: -1 });
    if (n === 26 || n === 27) Object.assign(m, { hand: [9, -16] });
    if (n === 31) Object.assign(m, { x: EAST + 40, dir: -1, look: 'up' });
    at.moses = m;
    if (n >= 21 && n <= 23) at.moses.x = Math.round(lerp(WEST + 20, n === 21 ? WEST + 20 : n === 22 ? SEA0 + 200 : SEA1 + 20, clamp(v / 6, 0, 1)));
    return at;
  }

  const FOLK = ['son2', 'daughter', 'daughter2', 'shemwife', 'hamwife', 'japhethwife', 'shem', 'ham', 'japheth', 'jochebed', 'amram', 'miriam', 'cainan', 'son'];
  function people(f, t, count, x0, x1, seed, mode) {
    const P = f.at(1);
    for (let i = 0; i < count; i++) {
      const back = (i * 5) % 3, span = x1 - x0;
      let x = x0 + h2(i, seed) * span;
      const o = { who: FOLK[i % FOLK.length], figure: 'crowd', dir: h2(i, seed + 1) > 0.5 ? 1 : -1, frame: t * 3 + i };
      if (mode === 'afraid') { o.dir = -1; o.pose = i % 3 ? 'raise' : 'stand'; o.look = 'up'; }
      if (mode === 'still') { o.dir = -1; o.pose = 'stand'; }
      if (mode === 'march') { x = x0 + ((h2(i, seed) * span + t * 14) % span); o.pose = 'walk'; o.dir = 1; if (i % 3 === 0) { o.hold = 'sack'; o.hand = [4, -14]; } }
      if (mode === 'worship') { o.dir = -1; o.pose = i % 3 === 0 ? 'raise' : 'kneel'; o.look = i % 3 === 0 ? 'up' : 'down'; }
      if (mode === 'sit') { o.pose = i % 2 ? 'sit' : 'stand'; }
      D.person(P, Math.round(x), FEET + 6 - back * 8 + Math.round(h2(i, seed + 5) * 4), o);
    }
  }

  // A horse and chariot, facing dir, with its driver. opts: still, wheel (false when it has come off),
  // color (of the car), figure.
  function chariot(P, x, y, dir, t, opts) {
    const C = P.as(opts.figure || 'crowd'), coat = [[0xb87c50, 0x8c5838, 0x603828], [0x6c5c5c, 0x4c4044, 0x30282e], [0xe0d0bc, 0xb8a490, 0x887868]][Math.abs(Math.round(x)) % 3 && opts.figure !== 'pharaoh' ? (opts.coat || 0) : 2];
    const at = (dx, dy, c) => C.put(x + dir * dx, y + dy, c), gait = (i) => (opts.still ? 0 : Math.sin(t * 11 + i * 1.7) * 3.4);
    for (const [i, lx] of [[0, 8], [1, 11], [2, 23], [3, 26]]) for (let j = 0; j < 11; j++) { const sway = gait(i) * (j / 10); at(lx + sway, -11 + j, i % 2 ? coat[2] : coat[1]); at(lx + 1 + sway, -11 + j, coat[2]); }
    C.ellipse(x + dir * 17, y - 15, 11, 5, (px, py) => (py < y - 17 ? coat[0] : py < y - 13 ? coat[1] : coat[2]));
    for (let j = 0; j < 12; j++) for (let w = 0; w < 6 - j * 0.2; w++) at(24 + j * 0.6 + w, -17 - j, w > 3 ? coat[0] : w < 1 ? coat[2] : coat[1]); // neck
    for (let w = 0; w < 9; w++) for (let j = 0; j < 4; j++) at(30 + w, -29 + j + (w >> 2), j === 0 ? coat[0] : coat[1]); at(33, -28, 0x1c1418);
    for (const dx of [30, 31, 32]) { at(dx, -33, 0xc04c3c); at(dx, -32, 0xd8a850); at(dx - 1, -34, 0xc04c3c); } // plume
    for (let j = 0; j < 9; j++) at(6 - j * 0.4 + gait(0) * 0.2, -16 + j, coat[2]);
    for (let dx = -2; dx < 10; dx++) at(dx, -13, PAL.wood[2]);
    for (let dx = -15; dx <= 0; dx++) for (let dy = -21; dy <= -9; dy++) if (dy > -21 + (dx + 15) * 0.2 || dx > -3) at(dx, dy, dy < -19 || dx === 0 ? 0xfce49c : (dx + dy) % 5 === 0 ? 0x2c5c80 : opts.color || 0xb88440);
    if (opts.wheel !== false) { const turn = opts.still ? 0 : t * 9; for (let a = 0; a < 6.28; a += 0.13) at(-8 + Math.cos(a) * 8, -8 + Math.sin(a) * 8, a > 3.4 ? PAL.wood[1] : PAL.wood[3]); for (let i = 0; i < 6; i++) for (let r = 0; r < 8; r++) at(-8 + Math.cos(turn + i * 1.047) * r, -8 + Math.sin(turn + i * 1.047) * r, PAL.wood[2]); }
    else for (let a = 0; a < 6.28; a += 0.13) at(-24 + Math.cos(a) * 9, -2 + Math.sin(a) * 3, PAL.wood[2]);
    for (let dy = -38; dy <= -20; dy++) for (let dx = -11; dx <= -6; dx++) at(dx, dy, dy < -32 ? (dx < -8 || dy < -36 ? 0x24305c : 0xb07850) : dx < -9 ? 0xc8bca8 : dy > -24 ? 0xd8a850 : 0xf4ecdc);
    for (let dx = -6; dx < 1; dx++) at(dx, -27, 0xb07850); for (let dx = 0; dx < 27; dx += 1) if (dx % 2) at(dx, -26 + dx * 0.12, 0x5c4034); // reins
  }

  // The moving face of the standing water: shades 0 (foam) to 4 (deep), tiling both ways, looked up by
  // every column of the wall each frame.
  const TILE = 256;
  const GLASS = [0xe8fcf8, 0x98dcd4, 0x50a8b0, 0x2c7c90, 0x1c5874, 0x143c58];
  function waterFace() {
    const face = new Float32Array(TILE * TILE), wrap = (v, n) => Math.abs((v / n) % 2 - 1) * n; // folds, so the edges meet
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const u = wrap(x, 128), v = wrap(y, 128); face[y * TILE + x] = (vnoise(u / 5, v / 26, 921) - 0.5) * 1.5 + (vnoise(u / 17, v / 40, 922) - 0.5) * 1.6 + (vnoise(u / 2.2, v / 9, 923) > 0.78 ? -0.8 : 0); }
    return face;
  }
  D.scene({
    id: 'red-sea',
    textArea: 'top',
    verses: {
      '14:1': 'Afternoon by the Red sea. Moses stands on the shore and looks up as the LORD speaks.',
      '14:2': 'Encamp before Pi-hahiroth, between Migdol and the sea: the tents go up along the water.',
      '14:3': 'Pharaoh will say: the wilderness hath shut them in.',
      '14:4': 'I will be honoured upon Pharaoh and his host. And they did so.',
      '14:5': 'The white glare of Egypt. Word comes to the king that the people are fled.',
      '14:6': 'He makes ready his chariot.',
      '14:7': 'Six hundred chosen chariots, and all the chariots of Egypt, with their captains.',
      '14:8': 'He pursues, and Israel goes out with a high hand.',
      '14:9': 'The horses and chariots come on, and overtake them by the sea.',
      '14:10': 'Evening. The people lift up their eyes and see the Egyptians, and cry out.',
      '14:11': 'Were there no graves in Egypt? They turn on Moses.',
      '14:12': 'Better to serve the Egyptians than to die in the wilderness.',
      '14:13': 'Moses lifts his hands: fear ye not, stand still, and see the salvation of the LORD.',
      '14:14': 'The LORD shall fight for you, and ye shall hold your peace. The people stand quiet.',
      '14:15': 'Wherefore criest thou unto me? Speak, that they go forward.',
      '14:16': 'Lift up thy rod, and stretch out thine hand over the sea.',
      '14:17': 'The hearts of the Egyptians are hardened; the chariots wait in their ranks.',
      '14:18': 'The Egyptians shall know that I am the LORD.',
      '14:19': 'Night. The pillar of cloud goes from before them and stands behind them.',
      '14:20': 'Darkness to the Egyptians, light to Israel: the one comes not near the other all the night.',
      '14:21': 'Moses stretches out his hand over the sea; a strong east wind blows all night, and the waters are divided.',
      '14:22': 'The people go into the midst of the sea on dry ground, the waters a wall on either hand.',
      '14:23': 'The Egyptians pursue, and go in after them into the midst of the sea.',
      '14:24': 'In the morning watch the LORD looks out through the pillar and troubles their host.',
      '14:25': 'The chariot wheels come off; they drive heavily: let us flee.',
      '14:26': 'Stretch out thine hand over the sea: Moses, on the far shore, turns.',
      '14:27': 'He stretches out his hand; at dawn the sea returns to its strength.',
      '14:28': 'The waters cover the chariots and the horsemen; there remains not one.',
      '14:29': 'But the children of Israel walked upon dry land in the midst of the sea.',
      '14:30': 'Morning on the east shore: wheels and shields wash up on the sand.',
      '14:31': 'The people see the great work, and fear the LORD, and believe the LORD and his servant Moses.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 120);
      const DUNE = [0xf4dcb8, 0xe4c498, 0xd0a87c, 0xb08864, 0x906c54], ROSE = [0xf8dcc8, 0xe8c0a8, 0xd0a08c, 0xb08074, 0x8c6464];
      D.paintLand(ground, {
        top: 150, line: (x) => 170 + Math.sin(x / 46) * 4 + Math.sin(x / 19) * 1.5, seed: 901, cols: (x) => (x < 900 ? DUNE : ROSE),
        marks: [['stone', 1.6, [0xf8e8d0, 0xbca08c, 0x7c6460]], ['ripple', 2.4, [0xfcecd0, 0, 0xac8864], (x) => x < 560], ['grass', 0.8, [0xb8b080, 0x8c8458, 0x605c40]]],
        // the shores run away from us toward the horizon, so the sea opens out as it comes near
        over: (x, y) => { const d = y - 168, a = SEA0 + 24 - d * 0.5 + Math.sin(y / 7) * 5 + (vnoise(y / 3, 1, 924) - 0.5) * 6, b = SEA1 - 24 + d * 0.5 - Math.sin(y / 8) * 5 + (vnoise(y / 3, 2, 925) - 0.5) * 6; return x > a && x < b ? false : (x > a - 5 && x < b + 5) ? 0xfcfcf0 : (x > a - 16 && x < b + 16) ? (bayer(x, y) < 0.6 ? 0xa88468 : 0xb8947c) : null; },
      });
      const far = k.layer(1120, 80); D.paintRange(far, { ridge: D.ridge(902, 66, 46, 70, 0.5), cols: [0xe8bcac, 0xc8949c, 0xa47488, 0x805c78], foot: 0xe4c4b8, grain: 12, seed: 902 });
      const tower = k.layer(70, 120); // Migdol
      for (let y = 8; y < 120; y++) { const half = 22 + y * 0.07; for (let d = -half; d <= half; d++) { const u = d / half; tower.put(35 + d, y, [0xf0d4ac, 0xd0ac84, 0xa47c64, 0x74564e][clamp(Math.floor(0.5 + (u > 0.45 ? 1.5 : 0) + vnoise((35 + d) / 8, y / 6, 926) * 1.1 + (y % 8 === 0 ? 0.6 : 0) + bayer(35 + d, y) * 0.7), 0, 3)]); } }
      for (let x = 10; x < 62; x += 10) tower.rect(x, 0, 6, 9, 0xd0ac84); tower.rect(30, 34, 6, 13, 0x2c2024); tower.rect(30, 70, 6, 13, 0x2c2024); tower.rect(8, 18, 54, 4, 0x8c6858);
      const tents = [[86, 42, 3], [66, 34, 3], [98, 46, 4], [60, 32, 3]].map(([w, h, poles], i) => D.paintTent(k, { w, h, poles, cols: [0x84705c, 0x5c4c44, 0x3c3232], stripe: [0xd8b890, 0x7c98a0, 0xb06c50, 0xd8c8a8][i], open: [0.25, 0.75] }));
      const bed = k.layer(SEA1 - SEA0 + 80, 80); D.paintLand(bed, { top: 190, line: 190, seed: 927, cols: [0x8c7c6c, 0xa8947c, 0xc0a888, 0xa48c74], over: (x, y) => { const e = Math.min(x, SEA1 - SEA0 + 80 - x) - (270 - y) * 0.35 - vnoise(y / 4, 5, 928) * 14; return e < 0 ? false : null; }, marks: [['stone', 3, [0xd8d0bc, 0x948c84, 0x544e54]], ['ripple', 4, [0xd4c4a4, 0, 0x84705c]], ['grass', 1.6, [0x74a084, 0x4c7c6c, 0x305850]]] });
      return { ground, far, tower, tents, bed, face: waterFace(), glass: GLASS.map(D.rgb), stars: D.makeStars(380, 900, 150), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), v = s.vt, sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), n === 22 || n === 23 ? 6 : 4));
      f.haze = sky === 'glare' ? 0.14 : 0.08;
      const [sx, sy] = s.track('sun', sky === 'dawn' ? [1700, 150] : sky === 'morning' ? [1300, 60] : sky === 'evening' ? [0, 160] : [400, 40], 3);
      f.wash = sky === 'glare' ? 0.45 : 0.7;
      if (sky !== 'night' && sky !== 'watch') D.shine(f, sx - (sx > 480 ? f.camX : 0), sy); else D.overcast(f);
      D.drawStars(f, t, A.stars, night);

      const part = s.track('part', PART(n), n === 21 ? 6 : n === 27 ? 2.5 : n === 28 ? 3 : 2);
      A.part = part;
      f.layer(A.far, 0.3, { y: HORIZON - 66 });
      const seaInView = f.camX + 480 > SEA0 - 60 && f.camX < SEA1 + 60;
      if (seaInView) D.drawSea(f, t, HORIZON + 6, [0xd8f0ec, 0x6cb0b8, 0x3c8498, 0x245c78], n === 21 || n === 27 || n === 28 ? 0.7 : 0.15);
      f.layer(A.ground, 1, { y: 150 });
      D.place(f, A.tower, MIGDOL, 204);
      if (n >= 2 && n <= 20) [[CAMP - 8, 204], [CAMP + 70, 198], [CAMP + 150, 206], [CAMP + 34, 194]].forEach(([x, y], i) => D.place(f, A.tents[i], x, y));
      const P = f.at(1);

      // ---- the sea divided: the bed laid bare, and the water standing up behind it
      const bedTop = Math.round(lerp(226, 200, part)), bedEnd = Math.round(lerp(228, 254, part));
      const shade = (x, y, deep) => A.face[(Math.floor(y - t * 22) & 255) * 256 + (Math.floor(x) & 255)] + deep;
      const view0 = Math.max(SEA0 - 34, Math.floor(f.camX)), view1 = Math.min(SEA1 + 34, Math.floor(f.camX) + 480);
      if (part > 0.01) {
        f.layer(A.bed, 1, { x: SEA0 - 40, y: bedTop, clipBottom: bedEnd });
        const W = P;
        for (let x = view0; x < view1; x++) {
          const end = smooth(clamp(Math.min(x - SEA0 + 34, SEA1 + 34 - x) / 96, 0, 1));
          const top = Math.round(bedTop - part * end * (128 + Math.sin(x / 47 + t * 0.6) * 9 + Math.sin(x / 13 + t * 1.8) * 4));
          for (let y = top; y < bedTop; y++) {
            const d = y - top, deep = d < 3 ? -1 : d < 9 ? 0.6 : 1.5 + (d / 130) * 1.9 + (bedTop - y < 6 ? -2.2 : 0);
            W.put(x, y, A.glass[clamp(Math.floor(shade(x, y, deep) + bayer(x, y) * 0.8), 0, 5)]);
          }
        }
        // fish going by inside it
        if (part > 0.8) for (let i = 0; i < 9; i++) {
          const big = i === 0, dir = i % 2 ? 1 : -1, len = big ? 34 : 5 + (i % 3) * 2, fx = SEA0 + 60 + D.mod(h2(i, 930) * 450 + dir * t * (big ? 5 : 9 + i), 450), fy = 118 + h2(i, 931) * 56 + Math.sin(t * 0.7 + i) * 3;
          const F = f.at(1, { reveal: 0.6 }); F.ellipse(fx, fy, len, len * 0.32, 0x0c2c44); for (let j = 0; j < len * 0.5; j++) F.rect(fx - dir * (len + j), fy - j * 0.6, 1, j * 1.2 + 1, 0x0c2c44);
        }
      }
      // Pharaoh's host: chariots mustering (14:6-7), pursuing (14:8-9, 14:17-18), in the sea (14:23-25)
      const host = (count, x0, gap, moving, wheel) => { for (let i = 0; i < count; i++) chariot(P, Math.round(x0 - i * gap - (i % 2) * 14), FEET + 4 + ((i * 2) % 3) * 8, 1, t + i * 0.3, { coat: i % 3, still: !moving, wheel: wheel ? !(i % 2) : true, figure: 'crowd' }); };
      if (n === 6) chariot(P, 250, FEET + 8, 1, t, { still: true, figure: 'pharaoh', color: 0xe8b048 });
      if (n === 7) host(10, 440, 46, false);
      if (n === 8 || n === 9) host(9, n === 8 ? 380 + Math.sin(t * 0.5) * 20 : 400 + Math.min(v * 6, 50), 48, true);
      if (n >= 10 && n <= 18) host(6, 352, 46, false);
      if (n >= 19 && n <= 20) host(5, 252, 46, false);
      if (n === 23) host(4, SEA0 + 180 + clamp(v / 6, 0, 1) * 120, 54, true);
      if (n === 24 || n === 25) host(4, SEA0 + 320, 54, n === 24, n === 25);
      if (n === 26 || (n === 27 || n === 28) && part > 0.05) host(4, SEA0 + 340, 54, n >= 27, true);

      // Israel
      if (n >= 2 && n <= 9) people(f, t, 14, CAMP + 20, WEST - 20, 910, 'sit');
      if (n >= 10 && n <= 12) people(f, t, 16, CAMP + 20, WEST - 30, 910, 'afraid');
      if (n >= 13 && n <= 20) people(f, t, 16, CAMP + 20, WEST - 30, 910, 'still');
      if (n === 21) people(f, t, 16, CAMP - 10, WEST + 10, 910, 'still');
      if (n === 22) people(f, t, 22, SEA0 + 10, SEA1 + 40, 911, 'march');
      if (n === 29) people(f, t, 22, SEA1 + 10, SEA1 + 300, 911, 'march');
      if (n >= 23 && n <= 28) people(f, t, 16, EAST - 10, EAST + 220, 912, n >= 26 ? 'still' : 'march');
      if (n >= 30) people(f, t, 20, EAST - 20, EAST + 300, 913, n === 31 ? 'worship' : 'still');
      // wreckage on the east shore (14:30)
      if (n >= 30) for (let i = 0; i < 6; i++) { const x = SEA1 + 44 + i * 37; const y = FEET + 14 + (i % 3) * 7; if (i % 2) P.ellipse(x, y, 8, 4, (px, py) => (Math.hypot((px - x) / 2, py - y) < 1.4 ? 0xfce49c : py < y ? 0xd8a44c : 0x9c6c30)); else { P.ellipse(x, y, 9, 4, (px, py) => (Math.hypot((px - x) / 9, (py - y) / 4) > 0.66 || Math.abs(px - x) < 1 || py === y ? PAL.wood[2] : null)); } }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET + 4, walk: () => (n === 24 ? { pace: 60, max: 4 } : {}) });

      // the near lip of the water, in front of everything on the bed; closing over it when the sea returns
      if (part > 0.01) {
        const W = f.at(1);
        for (let x = view0; x < view1; x++) {
          const end = smooth(clamp(Math.min(x - SEA0 + 34, SEA1 + 34 - x) / 110, 0, 1)), surge = n >= 27 ? (1 - part) * 60 * end * (0.8 + Math.sin(x / 23 + t * 3) * 0.2) : 0;
          const top = Math.round(bedEnd + 26 * (1 - end) - 5 * end - surge + Math.sin(x / 19 + t * 1.4) * 2);
          for (let y = top; y < 270; y++) W.put(x, y, A.glass[clamp(Math.floor(shade(x + 90, y, y - top < 2 ? -1 : y - top < 5 ? 0.5 : 2.4) + bayer(x, y) * 0.8), 0, 5)]);
        }
      }

      // the pillar: between the camps (14:19-20), and looking out in the morning watch (14:24)
      const px = n >= 19 && n <= 20 ? 330 : n === 24 ? SEA0 + 150 : WEST + 60;
      const pil = s.track('pil', n >= 19 && n <= 21 || n === 24 ? 1 : 0, 2), pX = s.track('pX', px, 4);
      if (pil > 0.01) {
        D.pillar(f.at(1, { reveal: pil }).as('pillar'), t, Math.round(pX), -4, n === 24 ? 208 : FEET - 4, 26, { fire: 1, dark: n <= 20 });
        f.light(pX + 70, FEET - 60, 250, pil * 0.8, 1);
      }
      if (n === 1 || n === 15) f.light(WEST, FEET - 40, 60, 0.5, 1);
      if (n === 31) f.light(EAST, FEET - 30, 120, 0.6, 1);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // the east wind (14:21)
      if (n === 21) for (let i = 0; i < 80; i++) { const k = (t * 0.8 + h2(i, 1)) % 1; const y = 40 + h2(i, 2) * 200; for (let j = 0; j < 14; j++) f.blend(480 - k * 520 + j, y + Math.sin(k * 5) * 4, PAL.blue[0], 0.3 * (1 - k) * (j / 14)); }
      // spray where the waters fall back (14:27-28)
      if ((n === 27 || n === 28) && A.part > 0.02) for (let i = 0; i < 60; i++) f.blend(f.sx(SEA0 + h2(i, 3) * (SEA1 - SEA0), 1), FEET - 30 - h2(i, 4) * 50 * A.part + Math.sin(t * 4 + i) * 3, PAL.blue[0], 0.5);
    },
  });
})(globalThis.Diorama);
