// Exodus 14. The shore of the Red sea at Pi-hahiroth, with the tower of Migdol on the left and the
// sea filling the middle of the picture to the far shore. Israel camps by the water. Pharaoh's
// chariots muster in the white glare of Egypt and come on; the people look back and cry out, and
// Moses tells them to stand still. Night: the pillar moves behind them, dark toward Egypt and bright
// toward Israel; an east wind blows all night and the sea goes back. The waters stand up as a wall
// behind the path and a wall in front of it, and the people go over on dry ground with the chariots
// after them; in the morning watch the wheels come off, Moses stretches out his hand from the far
// shore, and the sea returns. Morning on the east shore: wreckage on the sand, and the people believe.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 1720;
  const HORIZON = 156;
  const FEET = 226;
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
  const CAM = (n) => (n <= 4 ? 260 : n <= 7 ? 0 : n <= 9 ? 60 : n <= 18 ? 300 : n <= 20 ? 160 : n === 21 ? 480 : n <= 23 ? 640 : n <= 25 ? 680 : n <= 28 ? 780 : n === 29 ? 1000 : n === 30 ? 1000 : 1200);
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
      D.person(P, Math.round(x), FEET - 2 - back * 3, o);
    }
  }

  // a horse and chariot, facing dir, with a driver; wheel false when it has come off
  function chariot(P, x, y, dir, t, opts) {
    const C = P.as(opts.figure || 'chariot');
    const at = (dx, dy, c) => C.put(x + dir * dx, y + dy, c);
    const step = Math.floor(t * 8) % 2, horse = 0x8a5a3a, hd = 0x5e3a26;
    // the horse
    for (let dx = 4; dx <= 15; dx++) for (let dy = -12; dy <= -8; dy++) at(dx, dy, dy === -12 ? 0xa87050 : horse);
    for (let dy = -17; dy <= -12; dy++) { at(15 + ((-12 - dy) >> 1), dy, horse); at(16 + ((-12 - dy) >> 1), dy, horse); }
    at(18, -17, horse); at(19, -16, hd); at(14, -16, hd); at(14, -15, hd);
    for (const lx of [5, 7, 13, 15]) for (let dy = -7; dy <= -1; dy++) at(lx + (opts.still ? 0 : (step && lx % 2 ? (dy > -4 ? 1 : 0) : 0)), dy, hd);
    at(3, -11, hd); at(2, -10, hd); at(2, -9, hd);
    // the car and the wheel
    for (let dx = -6; dx <= 1; dx++) for (let dy = -14; dy <= -8; dy++) at(dx, dy, dy === -14 ? PAL.honey[1] : opts.color || PAL.honey[3]);
    for (let dx = 1; dx <= 4; dx++) at(dx, -10, PAL.wood[2]);
    if (opts.wheel !== false) for (let a = 0; a < 6.28; a += 0.5) at(-2 + Math.round(Math.cos(a + t * (opts.still ? 0 : 6)) * 4), -4 + Math.round(Math.sin(a) * 4), PAL.wood[3]);
    else at(-7, -1, PAL.wood[3]);
    // the driver
    for (let dy = -22; dy <= -15; dy++) { at(-3, dy, dy < -19 ? 0xb07a58 : PAL.cream); at(-2, dy, dy < -19 ? 0xb07a58 : PAL.cream); }
    at(-3, -23, 0x2a3a6a); at(-2, -23, 0x2a3a6a);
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
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'dry', HORIZON - 4, HORIZON, {
        seed: 901,
        color(x, wy, d, n) {
          if (d < 1) return PAL.sand[0];
          if (x > SEA0 - 6 && x < SEA1 + 6) return 0x3a6a8a; // under the sea, painted over in frame()
          return h2(x, wy) < 0.03 ? PAL.stone[2] : h2(x + 5, wy) < 0.03 ? PAL.sand[0] : n > 0.5 ? PAL.sand[1] : 0xd8bc8c;
        },
      });
      const far = k.layer(1300, 30);
      for (let x = 0; x < 1300; x++) { const h = 4 + Math.round(10 * Math.abs(Math.sin(x * 0.007 + 1.2)) + 4 * vnoise(x * 0.05, 0, 902)); for (let y = 30 - h; y < 30; y++) far.put(x, y, y === 30 - h ? 0xb8a090 : 0x9a8478); }
      const tower = k.layer(30, 70);
      tower.rect(4, 10, 22, 60, (x, y) => (x > 21 ? 0xa88a6a : y % 6 === 0 ? 0xb89a78 : 0xd0b490)); for (let x = 2; x < 28; x += 5) tower.rect(x, 4, 3, 6, 0xc0a07a); tower.rect(12, 20, 4, 8, PAL.ink);
      const tents = [0, 1, 2, 3].map((i) => { const L = k.layer(44, 20); for (let y = 0; y < 20; y++) { const half = 6 + y; for (let x = Math.round(22 - half); x <= 22 + half; x++) L.put(x, y, (x >> 2) % 2 ? 0x8a7458 : 0x6e5a44); } L.rect(19, 10, 6, 10, PAL.ink); return L; });
      return { ground, far, tower, tents, stars: D.makeStars(300, 900, 150), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), v = s.vt, sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), n === 22 || n === 23 ? 6 : 4));
      f.haze = sky === 'glare' ? 0.14 : 0.08;
      const [sx, sy] = s.track('sun', sky === 'dawn' ? [1700, 150] : sky === 'morning' ? [1300, 60] : sky === 'evening' ? [0, 160] : [400, 40], 3);
      if (night < 0.45) D.drawSun(f, sx, sy);
      D.drawStars(f, t, A.stars, night);

      f.layer(A.far, 0.35, { y: HORIZON - 28 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });
      f.layer(A.tower, 1, { x: MIGDOL - 15, y: FEET - 68 });
      if (n >= 2 && n <= 20) A.tents.forEach((L, i) => f.layer(L, 1, { x: CAMP - 20 + i * 46, y: FEET - 22 - (i % 2) * 3 }));
      const P = f.at(1);

      // ---- the sea ----
      const part = s.track('part', PART(n), n === 21 ? 6 : n === 27 ? 2.5 : n === 28 ? 3 : 2);
      A.part = part;
      const W = f.at(1);
      const wave = (x, y) => { const w = vnoise(x * 0.16 + t * 0.4, y * 0.7, 903) + (bayer(x, y) - 0.5) * 0.2; return w > 0.68 ? 0x7aaac0 : w > 0.5 ? 0x4a7a98 : y < HORIZON + 8 ? 0x5a8aa8 : 0x3a6a8a; };
      const bedTop = FEET - 14, bedBot = FEET + 8, frontTop = Math.round(bedBot - part * 4);
      let wallTop = bedTop;
      for (let x = SEA0; x <= SEA1; x++) {
        const edge = Math.min(x - SEA0, SEA1 - x), open = part > 0.02 && edge > 4;
        wallTop = Math.round(bedTop - part * clamp(edge / 40, 0, 1) * (56 + 24 * Math.sin(Math.PI * (x - SEA0) / (SEA1 - SEA0)) + 5 * Math.sin(x * 0.13 + t * 2)));
        if (!open) { for (let y = HORIZON; y < 270; y++) W.put(x, y, wave(x, y)); continue; }
        // the far sea, flat, above the back wall
        for (let y = HORIZON; y < wallTop; y++) W.put(x, y, wave(x, y));
        // the back wall of water, standing up
        for (let y = wallTop; y < bedTop; y++) W.put(x, y, y < wallTop + 2 ? PAL.blue[0] : y < wallTop + 5 && h2(x, y) < 0.5 ? PAL.blue[1] : (x * 3 + Math.round(vnoise(x * 0.1, y * 0.04 - t * 0.6, 904) * 8)) % 11 < 2 ? 0x4a7a9a : y > bedTop - 6 ? 0x2a5272 : 0x34627e);
        // the dry ground of the bed
        for (let y = bedTop; y < bedBot; y++) W.put(x, y, h2(x, y) < 0.06 ? PAL.stone[3] : y < bedTop + 2 ? 0x8a7a64 : 0xa8946e);
        // the front wall
        for (let y = frontTop; y < 270; y++) W.put(x, y, y < frontTop + 2 ? PAL.blue[0] : (x * 5 + Math.round(vnoise(x * 0.1, y * 0.05 + t * 0.6, 905) * 8)) % 13 < 2 ? 0x4a7a9a : 0x2a5878);
      }
      if (part < 0.5) f.water(SEA0, HORIZON, SEA1, 270, HORIZON, 1);

      // Pharaoh's host: chariots mustering (14:6-7), pursuing (14:8-9, 14:17-18), in the sea (14:23-25)
      const host = (count, x0, gap, moving, wheel) => { for (let i = 0; i < count; i++) chariot(P, Math.round(x0 - i * gap - (i % 2) * 6), FEET + (i % 2) * 6, 1, t + i * 0.3, { still: !moving, wheel: wheel ? !(i % 2) : true, figure: 'chariot' }); };
      if (n === 6) chariot(P, 220, FEET + 2, 1, t, { still: true, figure: 'pharaoh' });
      if (n === 7) host(8, 360, 34, false);
      if (n === 8 || n === 9) host(6, n === 8 ? 300 + ((t * 20) % 60) : 320, 34, true);
      if (n >= 10 && n <= 18) host(6, 260, 40, false);
      if (n >= 19 && n <= 20) host(5, 180, 40, false);
      if (n === 23) host(4, SEA0 + 180 + clamp(v / 6, 0, 1) * 120, 40, true);
      if (n === 24 || n === 25) host(4, SEA0 + 300, 40, n === 24, n === 25);
      if (n === 26 || n === 27 || n === 28 && v < 1.5) host(4, SEA0 + 340 - (n >= 27 ? clamp(v / 4, 0, 1) * 6 : 0), 40, n >= 27, true);
      // when the sea returns, the water closes over them (14:27-28)
      if (n >= 27 && n <= 28) { const R = f.at(1, { reveal: clamp(1 - part, 0, 1) }); for (let x = SEA0; x <= SEA1; x++) for (let y = FEET - 40; y < FEET + 12; y++) R.put(x, y, wave(x, y)); }

      // Israel
      if (n >= 2 && n <= 9) people(f, t, 12, CAMP - 30, WEST - 20, 910, 'sit');
      if (n >= 10 && n <= 12) people(f, t, 16, CAMP - 30, WEST - 30, 910, 'afraid');
      if (n >= 13 && n <= 20) people(f, t, 16, CAMP - 30, WEST - 30, 910, 'still');
      if (n === 21) people(f, t, 16, CAMP - 10, WEST + 10, 910, 'still');
      if (n === 22) people(f, t, 22, SEA0 + 10, SEA1 + 40, 911, 'march');
      if (n === 29) people(f, t, 22, SEA1 + 10, SEA1 + 300, 911, 'march');
      if (n >= 23 && n <= 28) people(f, t, 16, EAST - 10, EAST + 220, 912, n >= 26 ? 'still' : 'march');
      if (n >= 30) people(f, t, 20, EAST - 20, EAST + 300, 913, n === 31 ? 'worship' : 'still');
      // wreckage on the east shore (14:30)
      if (n >= 30) for (let i = 0; i < 6; i++) { const x = SEA1 + 16 + i * 26; P.ellipse(x, FEET + 8 + (i % 2) * 3, 3, 3, i % 2 ? PAL.honey[3] : PAL.wood[3]); P.put(x, FEET + 8 + (i % 2) * 3, PAL.wood[2]); }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET, walk: () => (n === 24 ? { pace: 60, max: 4 } : {}) });

      // the pillar: ahead, then between the camps (14:19-20), looking out in the morning watch (14:24)
      const px = n >= 19 && n <= 20 ? 300 : n === 24 ? SEA0 + 160 : WEST + 60;
      const pil = s.track('pil', n >= 19 && n <= 21 || n === 24 ? 1 : 0, 2), pX = s.track('pX', px, 4);
      if (pil > 0.01) {
        const C = f.at(1, { reveal: pil }).as('pillar');
        for (let y = 20; y < FEET; y++) { const w = 10 + (FEET - y) * 0.05 + Math.sin(y * 0.15 + t * 1.5) * 2; for (let x = Math.round(pX - w); x <= pX + w; x++) { const sw = vnoise(x * 0.1, y * 0.06 - t * 0.5, 920), dark = x < pX - w * 0.2 && n <= 20; C.put(x, y, dark ? (sw > 0.55 ? 0x3a3a4a : 0x24242e) : sw > 0.6 ? PAL.cream : sw > 0.45 ? PAL.honey[1] : PAL.honey[3]); } }
        f.light(pX + 60, FEET - 40, 160, pil * 0.8, 1);
      }
      if (n === 1 || n === 15) f.light(WEST, FEET - 40, 60, 0.5, 1);
      if (n === 31) f.light(EAST, FEET - 30, 120, 0.6, 1);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // the east wind (14:21)
      if (n === 21) for (let i = 0; i < 80; i++) { const k = (t * 0.8 + h2(i, 1)) % 1; f.blend(480 - k * 520, 40 + h2(i, 2) * 200, PAL.blue[0], 0.35 * (1 - k)); }
      // spray where the waters fall back (14:27-28)
      if ((n === 27 || n === 28) && A.part > 0.02) for (let i = 0; i < 60; i++) f.blend(f.sx(SEA0 + h2(i, 3) * (SEA1 - SEA0), 1), FEET - 30 - h2(i, 4) * 50 * A.part + Math.sin(t * 4 + i) * 3, PAL.blue[0], 0.5);
    },
  });
})(globalThis.Diorama);
