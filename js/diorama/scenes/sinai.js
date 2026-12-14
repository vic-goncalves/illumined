// Exodus 19. The wilderness of Sinai: a great red-brown mountain rising out of the plain, with a path
// zig-zagging up its face to the summit, and the tents of Israel spread out below it. Moses goes up and
// comes down. An eagle of light for the eagles' wings; the elders and then all the people answering;
// a thick cloud settling on the top. Washing days: garments drying on lines, the bounds of stones set
// round the foot. On the third day the sky goes black: thunder and lightning, the trumpet, the mountain
// on a smoke like a furnace and quaking, fire on the top; Moses called up into it and sent back down.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 1060;
  const HORIZON = 176;
  const FEET = 232;
  const BASE = 470, SX = 712, SY = 70, BOUNDS = 452;
  // the path up the face of the mount: Moses' feet at x
  const feet = (x) => (x <= BASE ? FEET : x >= SX ? SY : Math.round(lerp(FEET, SY, (x - BASE) / (SX - BASE))));

  const SKIES = {
    gold: { cols: [0x4a6aa8, 0x8a98b8, 0xd8c0a0, 0xf0d0a0, 0xfce4c0], amb: [1.04, 0.94, 0.84] },
    clear: { cols: [0x3a72c0, 0x74a0d4, 0xbcd4e4, 0xe4ece8, 0xf6f4ec], amb: [1.04, 1.04, 1.0] },
    evening: { cols: [0x22264c, 0x4a3e66, 0x8a5a70, 0xc07a6e, 0xe0a070], amb: [0.8, 0.66, 0.66] },
    storm: { cols: [0x0a0a12, 0x16141e, 0x24202a, 0x342c32, 0x46383a], amb: [0.56, 0.5, 0.52] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n <= 2 ? 'gold' : n <= 13 ? 'clear' : n <= 15 ? 'evening' : 'storm');
  const CAM = (n) => (n <= 2 ? 0 : 280);

  const START = { moses: 360, aaron: 380 };
  function mosesAt(n, v) {
    // where Moses is on the mount, verse by verse (x along the path)
    const table = { 3: [BASE + 20, 600], 4: 600, 5: 600, 6: 600, 7: 420, 8: 420, 9: [BASE, 640], 10: 640, 11: [600, 420], 12: 440, 13: 440, 14: 400, 15: 380, 16: 400, 17: 430, 18: 430, 19: 440, 20: [BASE, SX], 21: SX, 22: SX, 23: SX, 24: [SX, 620], 25: 420 };
    const e = table[n];
    if (e === undefined) return 330;
    return Array.isArray(e) ? Math.round(lerp(e[0], e[1], clamp(v / 6, 0, 1))) : e;
  }
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    const x = mosesAt(n, v), m = { x, dir: 1, old: true, hold: 'staff', hand: [3, -13] };
    const moving = n === 3 || n === 9 || n === 20 || n === 24 || n === 11;
    if (moving) Object.assign(m, { pose: 'walk', frame: s.now * 3, dir: n === 11 || n === 24 ? -1 : 1 });
    if (n === 4 || n === 21) Object.assign(m, { pose: 'kneel', hold: null, hand: null, look: 'up' });
    if (n === 5) Object.assign(m, { look: 'up' });
    if (n === 6 || n === 23 || n === 19) Object.assign(m, { pose: 'raise', hold: null, hand: null, look: 'up' });
    if (n === 7 || n === 8 || n === 25 || n === 15 || n === 14 || n === 12) Object.assign(m, { dir: -1, hold: null, hand: [8, -16] });
    if (n === 10 || n === 22) Object.assign(m, { look: 'up', hand: [6, -18], hold: null });
    if (n === 17) Object.assign(m, { dir: 1, hand: [9, -14], hold: null });
    at.moses = m;
    if (n >= 24) at.aaron = { person: 'aaron', x: n === 24 ? 400 : 446, dir: 1, old: true, look: 'up' };
    return at;
  }

  const FOLK = ['son2', 'daughter', 'daughter2', 'shemwife', 'hamwife', 'japhethwife', 'shem', 'ham', 'japheth', 'jochebed', 'amram', 'miriam', 'cainan', 'son'];
  function people(f, t, count, x0, x1, seed, mode) {
    const P = f.at(1);
    for (let i = 0; i < count; i++) {
      const back = (i * 5) % 3, span = x1 - x0;
      let x = x0 + h2(i, seed) * span;
      const o = { who: FOLK[i % FOLK.length], figure: 'crowd', dir: 1, frame: t * 3 + i };
      if (mode === 'arrive') { x = x0 + ((h2(i, seed) * span + t * 12) % span); o.pose = 'walk'; if (i % 3 === 0) { o.hold = 'sack'; o.hand = [4, -14]; } }
      if (mode === 'sit') { o.pose = i % 3 ? 'sit' : 'stand'; o.dir = h2(i, seed + 2) > 0.5 ? 1 : -1; }
      if (mode === 'answer') { o.pose = 'raise'; o.look = 'up'; }
      if (mode === 'look') { o.look = 'up'; }
      if (mode === 'wash') { o.pose = i % 2 ? 'work' : 'stand'; o.dir = i % 3 ? 1 : -1; }
      if (mode === 'tremble') { o.pose = i % 3 ? 'kneel' : 'stand'; o.look = i % 3 ? 'down' : 'up'; o.dir = 1; x += Math.sin(t * 20 + i) * 0.6; }
      if (mode === 'elders') { o.who = ['enos', 'jared', 'enoch', 'methuselah', 'cainan', 'mahalaleel'][i % 6]; o.old = true; o.dir = 1; }
      if (mode === 'priests') { o.who = ['enoch', 'abel', 'visitor'][i % 3]; o.pose = 'kneel'; o.look = 'down'; }
      D.person(P, Math.round(x), FEET - 2 - back * 3, o);
    }
  }

  D.scene({
    id: 'sinai',
    textArea: 'top',
    verses: {
      '19:1': 'The third month. Late gold light: the people come into the wilderness of Sinai.',
      '19:2': 'They pitch their tents in the plain before the mount.',
      '19:3': 'Moses goes up the path toward God, and the LORD calls to him out of the mountain.',
      '19:4': 'I bare you on eagles’ wings: an eagle of light spreads its wings over the camp.',
      '19:5': 'If ye will obey my voice, ye shall be a peculiar treasure unto me.',
      '19:6': 'A kingdom of priests, and an holy nation.',
      '19:7': 'Moses comes down and lays the words before the elders.',
      '19:8': 'All the people answer together: all that the LORD hath spoken we will do.',
      '19:9': 'He goes back up, and a thick cloud settles on the top of the mount.',
      '19:10': 'Sanctify them to day and to morrow: the people wash their clothes.',
      '19:11': 'Be ready against the third day. Moses comes down; the people look up at the mount.',
      '19:12': 'Bounds are set round the foot of the mount, a line of stones: touch it not.',
      '19:13': 'Not a hand shall touch it; when the trumpet soundeth long, they shall come up.',
      '19:14': 'Moses sanctifies the people; garments dry on lines between the tents.',
      '19:15': 'Evening: be ready against the third day.',
      '19:16': 'The third day: thunders and lightnings, a thick cloud, the trumpet exceeding loud. The camp trembles.',
      '19:17': 'Moses brings them out to stand at the nether part of the mount.',
      '19:18': 'Mount Sinai is all on a smoke, as the smoke of a furnace; fire on the top, and the mount quakes.',
      '19:19': 'The trumpet waxes louder and louder; Moses speaks, and God answers him by a voice.',
      '19:20': 'The LORD comes down on the top of the mount and calls Moses up, and Moses goes up.',
      '19:21': 'On the top he kneels: go down, charge the people lest they break through to gaze.',
      '19:22': 'Let the priests also sanctify themselves: they kneel by the bounds.',
      '19:23': 'Moses: the people cannot come up; thou chargedst us to set bounds.',
      '19:24': 'Away, get thee down, and come up again, thou and Aaron with thee.',
      '19:25': 'So Moses goes down unto the people and speaks to them.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'dry', HORIZON - 4, HORIZON, {
        seed: 1001,
        color(x, wy, d, n) { if (d < 1) return 0xc8a088; return h2(x, wy) < 0.03 ? PAL.stone[3] : h2(x + 7, wy) < 0.03 ? PAL.sand[0] : n > 0.5 ? 0xc89a74 : 0xb88a66; },
      });
      // the mount: red-brown granite, a face cut by gullies, and the path up it
      const W = WORLD_W - BASE + 140, H = FEET + 6, mount = k.layer(W, H);
      const ox = BASE - 140; // world x of the layer's left edge
      for (let x = 0; x < W; x++) {
        const wx = x + ox, d = Math.abs(wx - SX);
        const top = Math.round(SY - 4 + Math.pow(d / 330, 1.3) * 190 + vnoise(wx * 0.05, 0, 1002) * 8);
        for (let y = Math.max(0, top); y < H; y++) {
          const gully = vnoise(wx * 0.09, y * 0.015, 1003) + (bayer(wx, y) - 0.5) * 0.15;
          const shade = (wx - SX) / 300 + (gully - 0.5) * 0.6;
          mount.put(x, y, y < top + 2 ? 0xc89074 : shade > 0.45 ? 0x5a3430 : shade > 0.05 ? 0x7a4636 : 0x965a42);
        }
      }
      // the path, a pale line from the base to the summit
      for (let wx = BASE; wx <= SX; wx++) { const y = feet(wx); for (let dy = 0; dy < 2; dy++) if (y + dy >= 0 && y + dy < H) mount.put(wx - ox, y + dy, 0xb88a6c); }
      const tents = [0, 1, 2, 3, 4, 5, 6].map((i) => { const L = k.layer(40, 18); for (let y = 0; y < 18; y++) { const half = 5 + y; for (let x = Math.round(20 - half); x <= 20 + half; x++) L.put(x, y, (x >> 2) % 2 ? (i % 2 ? 0x6e5a44 : 0x5a4a3a) : (i % 2 ? 0x8a7458 : 0x7a6650)); } L.rect(17, 9, 6, 9, PAL.ink); return L; });
      const far = k.layer(900, 34);
      for (let x = 0; x < 900; x++) { const h = 6 + Math.round(16 * Math.abs(Math.sin(x * 0.012)) + 6 * vnoise(x * 0.05, 0, 1004)); for (let y = 34 - h; y < 34; y++) far.put(x, y, y === 34 - h ? 0xb08a7a : 0x8e6e66); }
      return { ground, far, mount, mountX: ox, tents, stars: D.makeStars(300, 900, 170), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), v = s.vt, sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      const quake = s.track('quake', n === 18 ? 1 : n === 16 || n === 19 ? 0.4 : 0, 1);
      f.camera(s.track('cam', CAM(n), 4) + Math.round(Math.sin(t * 31) * 2 * quake));
      f.haze = 0.08;
      const [sx, sy] = s.track('sun', sky === 'gold' ? [60, 150] : sky === 'evening' ? [100, 180] : [300, 36], 3);
      if (sky !== 'storm') D.drawSun(f, sx, sy);

      f.layer(A.far, 0.35, { y: HORIZON - 32 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });
      f.layer(A.mount, 1, { x: A.mountX, y: 0 });
      A.tents.forEach((L, i) => f.layer(L, 1, { x: 30 + i * 54 + (i % 2) * 10, y: FEET - 18 - (i % 2) * 4 - (i % 3) * 2 }));
      const P = f.at(1);

      // the bounds: a line of stones round the foot (19:12 on)
      const bounds = s.track('bounds', n >= 12 ? 1 : 0, 2);
      if (bounds > 0.01) { const B = f.at(1, { reveal: bounds }); for (let i = 0; i < 12; i++) B.ellipse(BOUNDS + 10 - i * 9, FEET + 6 + (i % 2), 3, 2, i % 2 ? PAL.stone[1] : PAL.stone[3]); }
      // garments on lines between the tents (19:10, 19:14)
      if (n === 10 || n === 14) for (let l = 0; l < 3; l++) { const lx = 80 + l * 110, ly = FEET - 22; P.line(lx, ly, lx + 50, ly, PAL.wood[3]); for (let g = 0; g < 4; g++) P.rect(lx + 4 + g * 12, ly + 1, 7, 8, [0xe8d088, 0x9ab8d8, 0xd8a088, 0xf4ecdc][(g + l) % 4]); }
      // the ram's horn laid by the bounds (19:13)
      if (n === 13) { P.line(BOUNDS - 20, FEET + 4, BOUNDS - 10, FEET + 1, PAL.cream); P.line(BOUNDS - 10, FEET + 1, BOUNDS - 8, FEET - 2, PAL.cream); }

      // the people
      if (n === 1) people(f, t, 20, 0, 420, 1010, 'arrive');
      if (n >= 2 && n <= 5 || n === 9 || n === 15 || n === 20 || n === 23) people(f, t, 16, 20, 420, 1011, 'sit');
      if (n === 7) people(f, t, 6, 340, 410, 1012, 'elders');
      if (n === 8) people(f, t, 20, 120, 420, 1013, 'answer');
      if (n === 10 || n === 14) people(f, t, 14, 40, 400, 1014, 'wash');
      if (n === 6 || n >= 11 && n <= 13 || n === 21 || n === 24 || n === 25) people(f, t, 16, 150, 430, 1015, 'look');
      if (n === 16) people(f, t, 18, 20, 420, 1016, 'tremble');
      if (n >= 17 && n <= 19) people(f, t, 20, 260, 440, 1017, 'tremble');
      if (n === 22) people(f, t, 6, 380, 440, 1018, 'priests');

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: (x) => feet(x), walk: () => ({}) });

      // the cloud on the top (19:9 on), the smoke and fire (19:16 on)
      const cloud = s.track('cloud', n >= 9 ? 1 : 0, 3), fire = s.track('fire', n >= 18 ? 1 : n >= 16 ? 0.4 : 0, 2);
      if (cloud > 0.01) {
        const C = f.at(1, { reveal: cloud });
        for (let i = 0; i < 16; i++) { const cx = SX - 80 + i * 11 + Math.round(Math.sin(t * 0.3 + i) * 4), cy = SY - 16 - Math.round(h2(i, 1) * 26) - (n >= 18 ? Math.round(((t * 6 + i * 9) % 50)) : 0); C.ellipse(cx, cy, 14 + Math.round(h2(i, 2) * 8), 9, (x, y) => (n >= 16 ? (vnoise(x * 0.1, y * 0.1, 1020) > 0.5 ? 0x3a3438 : 0x2a2428) : vnoise(x * 0.1, y * 0.1, 1020) > 0.55 ? 0xf4f2f0 : 0xd8d8dc)); }
      }
      if (fire > 0.01) { const F = f.at(1, { reveal: fire }).as('fire'); for (let i = 0; i < 60; i++) { const k = (t * (1 + h2(i, 3)) + h2(i, 4)) % 1; F.put(Math.round(SX - 30 + h2(i, 5) * 60), Math.round(SY + 2 - k * 30), k < 0.3 ? PAL.cream : k < 0.6 ? PAL.honey[1] : 0xc8482a); } f.light(SX, SY - 10, 140, fire, 1); }
      // the LORD's voice on the mount
      const voice = s.track('voice', n >= 3 && n <= 6 || n === 9 || n >= 19 && n <= 23 ? 1 : 0, 2);
      if (voice > 0.01) f.light(SX, SY - 20, 90, voice * 0.6, 1);
      if (sky === 'storm') { P.glow(60, FEET - 4, [1, 0.6, 0.28], 0.4); }
      A.n = n; A.storm = sky === 'storm'; A.fire = fire;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // the eagle of light (19:4)
      if (n === 4) { const cx = 240 + Math.sin(t * 0.4) * 30, cy = 70 + Math.sin(t * 0.7) * 6, flap = Math.sin(t * 2) * 6; for (let i = -60; i <= 60; i++) { const y = cy + Math.abs(i) * 0.25 - Math.abs(i) / 60 * flap; for (let j = 0; j < 4 - Math.abs(i) / 20; j++) f.add(cx + i, y + j, 0.5, 0.44, 0.26); } for (let j = 0; j < 12; j++) f.add(cx, cy + j, 0.6, 0.5, 0.3); }
      // lightning in the storm
      if (A.storm && n !== 15) { const seed = Math.floor(t * 1.3); if (h2(seed, 7) > 0.55 && (t * 1.3) % 1 < 0.18) { let x = 120 + h2(seed, 8) * 360, y = 0; while (y < 140) { const nx = x + (h2(seed, y) - 0.5) * 24, ny = y + 8; for (let k = 0; k < 8; k++) f.add(Math.round(lerp(x, nx, k / 8)), Math.round(lerp(y, ny, k / 8)), 0.9, 0.9, 1); x = nx; y = ny; } for (let yy = 0; yy < 270; yy += 3) for (let xx = 0; xx < 480; xx += 3) f.add(xx, yy, 0.05, 0.05, 0.07); } }
      // smoke rising (19:18)
      if (A.fire > 0.5) for (let i = 0; i < 40; i++) { const k = (t * 0.2 + h2(i, 9)) % 1; f.blend(f.sx(SX - 40 + h2(i, 10) * 80, 1) + Math.sin(t + i) * 6, SY - 30 - k * 120, 0x2a2428, 0.5 * (1 - k)); }
    },
  });
})(globalThis.Diorama);
