// Exodus 19. The wilderness of Sinai: a great red-brown mountain rising out of the plain, with a path
// zig-zagging up its face to the summit, and the tents of Israel spread out below it. Moses goes up and
// comes down. An eagle of light for the eagles' wings; the elders and then all the people answering;
// a thick cloud settling on the top. Washing days: garments drying on lines, the bounds of stones set
// round the foot. On the third day the sky goes black: thunder and lightning, the trumpet, the mountain
// on a smoke like a furnace and quaking, fire on the top; Moses called up into it and sent back down.
// Its own: the size of it. One red mountain takes the whole frame and Moses shrinks as he climbs, until
// he is a spark of red under the fire; the weather is the other character, from empty sky to a lid of
// storm pressed down on the summit.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 1100;
  const HORIZON = 198;
  const FEET = 236;
  const SX = 700, SY = 78, BOUNDS = 566;

  // The way up the face of the mount, in switchbacks. A place on it is how far he has walked from its
  // foot, in pixels; less than nothing is out on the plain.
  const WAY = [[560, FEET], [616, 212], [742, 190], [628, 166], [744, 144], [662, 122], [722, 104], [SX, SY + 2]];
  const LEG = WAY.slice(1).map(([x, y], i) => Math.hypot(x - WAY[i][0], y - WAY[i][1]));
  const TOP = LEG.reduce((a, b) => a + b, 0);
  function onWay(p) {
    if (p <= 0) return { x: WAY[0][0] + p, y: FEET, right: 1 };
    let i = 0; while (i < LEG.length - 1 && p > LEG[i]) p -= LEG[i++];
    const u = Math.min(1, p / LEG[i]);
    return { x: lerp(WAY[i][0], WAY[i + 1][0], u), y: lerp(WAY[i][1], WAY[i + 1][1], u) + Math.sin(u * 17 + i) * 2.2 * Math.sin(u * Math.PI), right: WAY[i + 1][0] > WAY[i][0] ? 1 : -1 };
  }
  const SKIES = {
    gold: { cols: [0x4a6aa8, 0x8a98b8, 0xd8c0a0, 0xf0d0a0, 0xfce4c0], amb: [1.04, 0.94, 0.84] },
    clear: { cols: [0x3a72c0, 0x74a0d4, 0xbcd4e4, 0xe4ece8, 0xf6f4ec], amb: [1.04, 1.04, 1.0] },
    evening: { cols: [0x22264c, 0x4a3e66, 0x8a5a70, 0xc07a6e, 0xe0a070], amb: [0.8, 0.66, 0.66] },
    storm: { cols: [0x0a0a12, 0x16141e, 0x24202a, 0x342c32, 0x46383a], amb: [0.56, 0.5, 0.52] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n <= 2 ? 'gold' : n <= 13 ? 'clear' : n <= 15 ? 'evening' : 'storm');
  const CAM = (n) => (n <= 2 || n === 15 ? 120 : 360);

  const PLACE = { 3: 190, 4: 190, 5: 190, 6: 190, 7: -60, 8: -60, 9: 270, 10: -40, 11: -90, 12: -40, 13: -40, 14: -100, 15: -170, 16: -110, 17: -40, 18: -40, 19: -16, 20: TOP, 21: TOP, 22: TOP, 23: TOP, 24: 150, 25: -80 };
  function drawMoses(f, s, n) {
    const to = PLACE[n] === undefined ? -190 : PLACE[n], was = s.track('wayLag', to, 0.4);
    const p = s.track('way', to, clamp(Math.abs(to - was) / 60, 2, 6)), at = onWay(p), walking = Math.abs(p - to) > 1.5;
    const far = clamp((FEET - at.y) / (FEET - SY), 0, 1), x = Math.round(at.x), y = Math.round(at.y);
    const o = { who: 'moses', dir: walking ? at.right * (to > p ? 1 : -1) : 1, old: true, hold: 'staff', hand: [3, -13], pose: walking ? 'walk' : 'stand', frame: s.now * 4 };
    if (!walking) {
      if (n === 4 || n === 21) Object.assign(o, { pose: 'kneel', hold: null, hand: null, look: 'up' });
      if (n === 6 || n === 23 || n === 19) Object.assign(o, { pose: 'raise', hold: null, hand: null, look: 'up' });
      if (n === 5 || n === 9) o.look = 'up';
      if ([7, 8, 12, 14, 15, 25].includes(n)) Object.assign(o, { dir: -1, hold: null, hand: [8, -16] });
      if (n === 10 || n === 22) Object.assign(o, { look: 'up', hand: [6, -18], hold: null });
      if (n === 17) Object.assign(o, { hand: [9, -14], hold: null });
    }
    const P = f.at(1);
    D.person(far > 0.02 ? D.scaled(P, x, y, lerp(1, 0.5, far)) : P, x, y, o);
    f.light(x, y - 8, 20, far * 1.1, 1);
  }
  const FOLK = ['son2', 'daughter', 'daughter2', 'shemwife', 'hamwife', 'japhethwife', 'shem', 'ham', 'japheth', 'jochebed', 'amram', 'miriam', 'cainan', 'son'];
  function people(f, t, count, x0, x1, seed, mode) {
    const P = f.at(1), crowd = [];
    for (let i = 0; i < count; i++) {
      const span = x1 - x0, y = Math.round(214 + h2(i, seed + 6) * 42);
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
      crowd.push([Math.round(x), y, o]);
    }
    crowd.sort((a, b) => a[1] - b[1]).forEach(([x, y, o]) => D.person(P, x, y, o));
  }

  // Cloud in a heap of lumps, lit from the upper left; [cx, cy, radius] each. cols light to dark.
  function heap(L, lumps, cols, seed) {
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      let best = 0, up = 0;
      for (const [cx, cy, r] of lumps) { const d = 1 - Math.hypot(x - cx, (y - cy) * 1.2) / r + (vnoise(x / 5, y / 4, seed) - 0.5) * 0.22; if (d > best) { best = d; up = (cy - y + (cx - x) * 0.5) / r; } }
      if (best > 0) L.put(x, y, cols[clamp(Math.floor(cols.length * 0.45 - up * 2 + (vnoise(x / 8, y / 5, seed + 1) - 0.5) * 1.6 + bayer(x, y) * 0.8), 0, cols.length - 1)]);
    }
    return L;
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
      const ground = k.layer(WORLD_W, 90);
      D.paintLand(ground, {
        top: 180, line: (x) => 194 + Math.sin(x / 60) * 2 + (x > 480 ? 6 : 0), seed: 1001, cols: [0xdca888, 0xc88c6c, 0xac6c54, 0x8c5044, 0x6c3c3c],
        marks: [['stone', 4, [0xf0c8a8, 0xa86c58, 0x4c2c34]], ['crack', 0.8, [0, 0, 0x744440]], ['grass', 0.7, [0xbca878, 0x8c7c54, 0x54483c]]],
      });
      // the mount: spires and buttresses of red granite around one summit
      const mount = k.layer(WORLD_W - 360, 220), ox = 360, spires = [[SX, SY, 1.15], [SX - 74, 124, 1.5], [SX + 92, 112, 1.35], [SX - 138, 162, 1.2], [SX + 168, 134, 1.1], [SX + 250, 120, 0.9], [SX - 210, 186, 0.8], [SX + 330, 140, 0.8]];
      const crest = (x) => { const wx = x + ox; let top = 240; for (const [cx, cy, steep] of spires) top = Math.min(top, cy + Math.max(0, Math.abs(wx - cx) - 7) * steep * (1 + 0.35 * Math.sin(Math.abs(wx - cx) / 13))); return top + (vnoise(x / 4, 0, 1002) - 0.5) * 7; };
      D.paintRange(mount, { ridge: crest, cols: [0xe0946c, 0xb4604c, 0x804038, 0x4c2830], grain: 26, seed: 1003 });
      for (let i = 0; i < 46; i++) { const x = h2(i, 1005) * mount.w, top = crest(x) + 14, y0 = top + h2(i, 1006) * 70; for (let j = 0; j < 22 + h2(i, 1007) * 40; j++) if (y0 + j < 210) mount.put(x + Math.sin(j / 9 + i) * 2, y0 + j, 0x4c2830); } // clefts
      for (let p = 26; p < TOP; p += 0.5) { const { x, y } = onWay(p); if (vnoise(p / 7, 1, 1011) < 0.24) continue; mount.put(x - ox, y, 0xe0a884); mount.put(x - ox, y + 1, 0xc08468); mount.put(x - ox, y + 2, 0x5c3034); }
      const scree = k.layer(WORLD_W - 360, 22);
      for (let i = 0; i < 260; i++) { const x = 60 + h2(i, 1008) * (scree.w - 60), s = 2 + h2(i, 1009) * 6, y = 20 - h2(i, 1010) * 10; scree.ellipse(x, y, s * 1.3, s * 0.8, (px, py) => (py < y - s * 0.2 ? 0xd88c68 : px > x + s * 0.4 ? 0x5c3034 : 0x9c5444)); }
      const tents = [[88, 42, 3], [64, 34, 3], [104, 48, 4], [72, 36, 3], [58, 32, 3], [92, 44, 3]].map(([w, h, poles], i) => D.paintTent(k, { w, h, poles, cols: [[0x64504c, 0x443638, 0x2c2428], [0x94765c, 0x6c5444, 0x483834]][i % 2], stripe: [0xc8a884, 0x8c4c40, 0xb8a08c][i % 3], open: [0.25, 0.75] }));
      const far = k.layer(620, 60); D.paintRange(far, { ridge: D.ridge(1004, 52, 36, 46, 0.8), cols: [0xd8a498, 0xb88488, 0x946c7c, 0x745870], foot: 0xe0b8a4, grain: 13, seed: 1004 });
      const puffs = (n, w, h, seed, size) => Array.from({ length: n }, (_, i) => [w * (0.14 + 0.72 * (i + h2(i, seed)) / n), h * (0.42 + 0.22 * h2(i, seed + 1)), size * (0.6 + h2(i, seed + 2) * 0.6)]);
      const cloud = heap(k.layer(250, 96), puffs(17, 250, 96, 1020, 30), [0xfffcf0, 0xe8ecf0, 0xc4cedc, 0x98a4bc, 0x78829c], 1021);
      const STORM = [0x8c7074, 0x5c4850, 0x3c3038, 0x261e28, 0x16121c];
      const lid = [0, 1].map((i) => { const L = k.layer(900, 130); const lumps = []; for (let x = -20; x < 920; x += 34) lumps.push([x, 30 + h2(x, 1030 + i) * 34, 40 + h2(x, 1032 + i) * 26]); return heap(L, lumps, STORM, 1033 + i); });
      return { ground, far, mount, scree, mountX: ox, tents, cloud, lid, stars: D.makeStars(300, 900, 170) };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), v = s.vt, sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      const quake = s.track('quake', n === 18 ? 1 : n === 16 || n === 19 ? 0.4 : 0, 1);
      f.camera(s.track('cam', CAM(n), 4) + Math.round(Math.sin(t * 31) * 2 * quake));
      f.haze = 0.08;
      const [sx, sy] = s.track('sun', sky === 'gold' ? [54, 130] : sky === 'evening' ? [60, 170] : [120, 40], 3);
      f.wash = 0.75;
      if (sky !== 'storm') D.shine(f, sx, sy); else D.overcast(f);
      D.drawStars(f, t, A.stars, sky === 'evening' ? 0.5 : 0);
      const storm = s.track('storm', sky === 'storm' ? 1 : 0, 3), fire = s.track('fire', n >= 18 ? 1 : n >= 16 ? 0.45 : 0, 2);
      // the lid of the storm, its far side behind the mountain
      if (storm > 0.01) { for (const x of [0, 820]) f.layer(A.lid[0], 0, { x: Math.round(x - D.mod(t * 7, 820)), y: -14, reveal: storm }); }

      f.layer(A.far, 0.4, { y: 140 });
      // fire on the top, leaping up from behind it
      if (fire > 0.01) { const F = f.at(1).as('fire'); for (const [dx, dy, w, h] of [[-22, 34, 16, 40], [2, 10, 18, 46], [24, 30, 15, 40]]) D.fire(F, t + dx, SX + dx, SY + dy, w, h, fire); f.light(SX, SY - 6, 230, fire, 1); f.light(SX, SY + 60, 130, fire * 0.5, 1); }
      f.layer(A.mount, 1, { x: A.mountX, y: 0 });
      f.layer(A.ground, 1, { y: 180 });
      f.layer(A.scree, 1, { x: A.mountX, y: 190 });
      [[150, 214], [232, 206], [330, 212], [428, 205], [496, 209], [66, 208]].forEach(([x, y], i) => D.place(f, A.tents[i], x, y));
      const P = f.at(1);
      // the bounds: a line of stones round the foot (19:12 on)
      const bounds = s.track('bounds', n >= 12 ? 1 : 0, 2);
      if (bounds > 0.01) { const B = f.at(1, { reveal: bounds }); for (let i = 0; i < 30; i++) { const bx = 520 + i * 13, by = 218 + Math.sin(i / 4) * 4 + (i % 3), r = 3 + (i * 7) % 3; B.ellipse(bx, by, r, r * 0.75, (x, y) => (y < by - 1 ? 0xf4dcc0 : x > bx + 1 ? 0x84605c : 0xc8a090)); } }
      // garments on lines between the tents (19:10, 19:14)
      if (n === 10 || n === 14) for (let l = 0; l < 3; l++) { const lx = 380 + l * 74, ly = 196 + l * 5; P.rect(lx - 1, ly - 3, 2, 34, PAL.wood[2]); P.rect(lx + 50, ly - 3, 2, 34, PAL.wood[2]); P.line(lx, ly, lx + 50, ly, PAL.wood[3]); for (let g = 0; g < 4; g++) P.rect(lx + 4 + g * 12, ly + 1, 9, 13 + Math.sin(t * 2 + g + l) * 1.5, [0xe8d088, 0x9ab8d8, 0xd8a088, 0xf4ecdc][(g + l) % 4]); }
      // the ram's horn laid by the bounds (19:13)
      if (n === 13) { P.line(BOUNDS - 20, FEET + 4, BOUNDS - 10, FEET + 1, PAL.cream); P.line(BOUNDS - 10, FEET + 1, BOUNDS - 8, FEET - 2, PAL.cream); }

      // the people
      if (n === 1) people(f, t, 22, 110, 600, 1010, 'arrive');
      if (n >= 2 && n <= 5 || n === 9 || n === 15 || n === 20 || n === 23) people(f, t, 18, n === 15 ? 130 : 366, 560, 1011, 'sit');
      if (n === 7) people(f, t, 6, 390, 470, 1012, 'elders');
      if (n === 8) people(f, t, 24, 366, 480, 1013, 'answer');
      if (n === 10 || n === 14) people(f, t, 15, 366, 590, 1014, 'wash');
      if (n === 6 || n >= 11 && n <= 13 || n === 21 || n === 24 || n === 25) people(f, t, 18, 366, 500, 1015, 'look');
      if (n === 16) people(f, t, 22, 366, 560, 1016, 'tremble');
      if (n >= 17 && n <= 19) people(f, t, 26, 366, 510, 1017, 'tremble');
      if (n === 22) people(f, t, 6, 430, 520, 1018, 'priests');

      if (n >= 24) D.person(P, n === 24 ? 452 : 440, FEET + 2, { who: 'aaron', dir: 1, old: true, look: 'up' });
      drawMoses(f, s, n);

      // the cloud: white and thick (19:9), then smoke going up as of a furnace
      const cloud = s.track('cloud', n >= 9 && n <= 15 ? 1 : 0, 3);
      if (cloud > 0.01) f.layer(A.cloud, 1, { x: SX - 125 + Math.round(Math.sin(t * 0.25) * 5), y: 30, reveal: cloud });
      if (storm > 0.01) {
        for (const x of [0, 820]) f.layer(A.lid[1], 0, { x: Math.round(x - D.mod(t * 13 + 300, 820)), y: -62, reveal: storm });
        const S = f.at(1, { reveal: storm });
        for (let y = 0; y < SY - 6; y++) { const up = 1 - y / (SY - 6), half = 20 + up * 62; for (let dx = -half; dx <= half; dx++) { const nse = vnoise(dx / 13 + Math.sin(up * 3) * 2, y / 9 + t * 1.4, 1040) * 0.7 + vnoise(dx / 5, y / 4 + t * 2.4, 1041) * 0.3; if (Math.abs(dx) / half + (nse - 0.5) * 1.3 > 0.75 || nse < 0.34) continue; const lit = fire * (1 - up) * 1.3 + (nse - 0.5) * 3 - dx / half * 0.4 + bayer(Math.round(dx) + 500, y) * 0.8; S.put(SX + dx, y, lit > 1.5 ? 0xb05c3c : lit > 0.9 ? 0x74443c : lit > 0.3 ? 0x483438 : 0x2c222a); } }
      }
      // the LORD's voice on the mount
      const voice = s.track('voice', n >= 3 && n <= 6 || n === 9 || n >= 19 && n <= 23 ? 1 : 0, 2);
      if (voice > 0.01) f.light(SX, SY - 20, 90, voice * 0.6, 1);
            A.n = n; A.storm = sky === 'storm';
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // the eagle of light (19:4)
if (n === 4) {
        const cx = 150 + Math.sin(t * 0.4) * 22, cy = 104 + Math.sin(t * 0.7) * 6, flap = Math.sin(t * 1.7);
        for (let i = -100; i <= 100; i++) {
          const u = Math.abs(i) / 100, y = cy - Math.sin(u * 2.2) * 24 * (0.7 + flap * 0.3) + u * u * 16, deep = (1 - u) * 20 + 7 + (Math.abs(i) % 9) * 0.9; // each feather a step in the trailing edge
          for (let j = 0; j < deep; j++) { f.blend(cx + i, y + j, j < 3 ? 0xfff8dc : Math.abs(i) % 9 === 0 ? 0xc88c44 : j > deep * 0.6 ? 0xe8b058 : 0xfcdc8c, 0.9); }
        }
        for (let j = -16; j < 34; j++) { const half = j < -6 ? 4 : j < 14 ? 7 - j * 0.15 : 3 + (j - 14) * 0.5; for (let d = -half; d <= half; d++) f.blend(cx + d, cy + j, j < -6 ? 0xfff8dc : d > half * 0.3 ? 0xd8a04c : 0xf8d484, 0.95); }
      }
      // lightning in the storm
      if (A.storm && n !== 15) { const seed = Math.floor(t * 1.3); if (h2(seed, 7) > 0.55 && (t * 1.3) % 1 < 0.18) { let x = h2(seed, 8) < 0.5 ? 30 + h2(seed, 9) * 180 : 400 + h2(seed, 9) * 70, y = 34; while (y < 196) { const nx = x + (h2(seed, y) - 0.5) * 24, ny = y + 8; for (let k = 0; k < 8; k++) f.add(Math.round(lerp(x, nx, k / 8)), Math.round(lerp(y, ny, k / 8)), 0.9, 0.9, 1); x = nx; y = ny; } for (let yy = 0; yy < 270; yy += 3) for (let xx = 0; xx < 480; xx += 3) f.add(xx, yy, 0.05, 0.05, 0.07); } }
    },
  });
})(globalThis.Diorama);
