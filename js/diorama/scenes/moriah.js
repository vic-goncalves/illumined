// Genesis 22. A road that climbs: from Abraham's tent at Beersheba, east across three days, to the
// foot of a mountain in the land of Moriah, and up it, the camera rising with them, to a bare summit.
// Night and the voice; a cold blue dawn; an overcast hush for the climb, the son carrying the wood and
// the father the fire and the knife. On the summit, an altar of stones. The knife is a raised hand and a
// glint, and a sudden light out of heaven stops it; a ram is caught by its horns in the thicket behind,
// and the fire is lit with it instead. Stars shine in the day sky and the sand glitters as the promise is
// sworn. Home at evening, Abraham hears of his brother's children, faint figures over the horizon, and
// among them, lit, Rebekah.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 1260;
  const HORIZON = 182;
  const BASE = 236; // the plain
  const TENT = 70, FOOT = 700, SUMMIT = 940, ALTAR = 980, THICKET = 1030, CAMP = 640;
  const TOP = 160; // the summit's ground row
  const feet = (x) => (x < FOOT ? BASE : x < SUMMIT ? Math.round(BASE - (BASE - TOP) * D.smooth((x - FOOT) / (SUMMIT - FOOT))) : x < 1080 ? TOP : Math.round(TOP + (x - 1080) * 0.5));

  const SKIES = {
    night: { cols: [0x060a1c, 0x0c1430, 0x16204a, 0x202c56, 0x2c385e], amb: [0.42, 0.44, 0.62] },
    cold: { cols: [0x34406c, 0x6a7896, 0xa8b0bc, 0xd0ccc4, 0xe6dccc], amb: [0.86, 0.88, 0.94] },
    third: { cols: [0x6a8cbc, 0xa0b4c8, 0xd4d4c8, 0xe8e0c8, 0xf2e8d4], amb: [1.0, 0.98, 0.92] },
    hush: { cols: [0x5a6a8a, 0x7a88a0, 0x9aa4b4, 0xb4b8bc, 0xc4c4c0], amb: [0.84, 0.86, 0.9] },
    summit: { cols: [0x48546e, 0x66708a, 0x8890a2, 0xa4a8b0, 0xb4b4b4], amb: [0.76, 0.78, 0.86] },
    break: { cols: [0x8aa4d0, 0xc8d4e4, 0xfff4dc, 0xfff8e8, 0xfffcf4], amb: [1.18, 1.14, 1.04] },
    gold: { cols: [0x6a8ac4, 0xb0bcd0, 0xf0d8a8, 0xfce0a0, 0xfff0c8], amb: [1.12, 1.02, 0.84] },
    sunset: { cols: [0x2a3060, 0x5a4a70, 0xb06a64, 0xe89060, 0xf8b874], amb: [0.94, 0.76, 0.66] },
    dusk: { cols: [0x141a3c, 0x2a2c54, 0x544064, 0x8a5a64, 0xa86e64], amb: [0.62, 0.56, 0.64] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n <= 2 ? 'night' : n === 3 ? 'cold' : n === 4 ? 'third' : n <= 8 ? 'hush' : n <= 10 ? 'summit' : n <= 12 ? 'break' : n <= 18 ? 'gold' : n === 19 ? 'sunset' : n <= 23 ? 'dusk' : 'night');
  const SUN = { night: [300, 330], cold: [500, 190], third: [420, 80], hush: [400, 330], summit: [400, 330], break: [300, 50], gold: [330, 60], sunset: [40, 180], dusk: [40, 240] };
  const CAMX = (n) => (n <= 2 ? 0 : n === 3 ? 60 : n === 4 ? 330 : n === 5 ? 470 : n <= 8 ? 600 : n <= 18 ? 760 : n === 19 ? 380 : 0);
  const CAMY = (n) => (n <= 5 || n >= 19 ? 0 : n <= 8 ? -34 : -66);

  const START = { abraham: TENT + 30, isaac: TENT + 50, y1: TENT + 80, y2: TENT + 96, messenger: 300 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    const abe = { person: 'abram', old: true, x: TENT + 30, dir: 1 };
    const isaac = { person: 'isaac', x: TENT + 50, dir: -1 };
    if (n === 1) Object.assign(abe, { look: 'up', hand: [5, -16] });
    if (n === 2) Object.assign(abe, { pose: 'kneel', look: 'down' });
    if (n <= 2) delete isaac.x;
    if (n === 3) { Object.assign(abe, { x: TENT + 60, pose: v < 2.5 ? 'work' : 'stand', frame: v * 3 }); isaac.x = TENT + 90; isaac.dir = -1; }
    if (n === 4) { Object.assign(abe, { x: 560, dir: 1, look: 'up', hand: [5, -20] }); Object.assign(isaac, { x: 540, dir: 1 }); }
    if (n === 5) { Object.assign(abe, { x: FOOT - 10, dir: -1, hand: [7, -14] }); Object.assign(isaac, { x: FOOT + 4, dir: 1 }); }
    if (n >= 6 && n <= 8) {
      const x = n === 6 ? 760 : n === 7 ? 830 : 890;
      Object.assign(abe, { x, dir: n === 7 ? -1 : 1, hold: 'fire', hand: [4, -12], look: n === 8 ? 'up' : 'ahead' });
      Object.assign(isaac, { x: x + (n === 7 ? 20 : 18), dir: n === 7 ? -1 : 1, hold: 'wood', hand: [3, -14], look: n === 7 ? 'up' : 'ahead' });
      if (n === 8) abe.hand = [8, -14];
    }
    if (n >= 9 && n <= 18) {
      Object.assign(abe, { x: ALTAR - 26, dir: 1 });
      if (n === 9) abe.hand = [9, -8];
      if (n === 10) Object.assign(abe, { pose: 'raise', look: 'down', hold: 'knife' });
      if (n === 11) Object.assign(abe, { pose: 'raise', look: 'up', hold: 'knife' });
      if (n === 12) Object.assign(abe, { pose: 'kneel', look: 'up' });
      if (n === 13) Object.assign(abe, { x: THICKET - 16, look: 'ahead', hand: [7, -10] });
      if (n === 14) Object.assign(abe, { x: ALTAR - 30, hand: [6, -18], smile: true });
      if (n === 15) Object.assign(abe, { x: ALTAR - 30, look: 'up' });
      if (n === 16) Object.assign(abe, { x: ALTAR - 30, pose: 'kneel', look: 'down' });
      if (n === 17 || n === 18) Object.assign(abe, { x: ALTAR - 30, pose: n === 17 ? 'kneel' : 'stand', look: 'up' });
      // Isaac: bound on the altar (9-11), sitting up (12), beside his father after
      if (n <= 11) Object.assign(isaac, { x: ALTAR + 4, pose: 'lie', dir: 1, y: TOP - 8, blink: true });
      else if (n === 12) Object.assign(isaac, { x: ALTAR + 18, pose: 'sit', dir: -1, y: TOP, look: 'ahead' });
      else Object.assign(isaac, { x: ALTAR - 48, dir: 1, look: n === 15 || n === 17 ? 'up' : 'ahead', pose: n === 16 ? 'kneel' : 'stand' });
    }
    if (n === 19) { Object.assign(abe, { x: 260, dir: -1 }); Object.assign(isaac, { x: 280, dir: -1 }); }
    if (n >= 20) { Object.assign(abe, { x: TENT + 40, dir: 1, look: n >= 21 ? 'up' : 'ahead', pose: n >= 22 ? 'sit' : 'stand' }); Object.assign(isaac, { x: TENT + 64, dir: -1, look: n === 23 ? 'up' : 'ahead' }); }
    at.abraham = abe;
    if (isaac.x !== undefined) at.isaac = isaac;
    // the two young men, who wait below with the ass (5-18)
    if (n >= 3 && n <= 19) {
      const wait = n >= 5 && n <= 18;
      const x = n === 3 ? TENT + 110 : n === 4 ? 590 : n === 19 ? 300 : CAMP;
      at.y1 = { person: 'son2', x, dir: wait ? -1 : n === 19 ? -1 : 1, pose: wait && n > 5 ? 'sit' : 'stand' };
      at.y2 = { person: 'jubal', x: x + 16, dir: wait ? -1 : n === 19 ? -1 : 1, pose: wait && n > 5 ? 'sit' : 'stand' };
    }
    if (n >= 20 && n <= 22) at.messenger = { person: 'eliezer', x: TENT + 110, dir: -1, hand: n === 20 ? [7, -14] : n === 21 ? [6, -18] : null, hold: 'staff' };
    return at;
  }

  function paintMountain(k) {
    const L = k.layer(WORLD_W - FOOT + 80, 270 - 120);
    for (let x = 0; x < L.w; x++) {
      const wx = x + FOOT - 80, top = Math.min(feet(wx), wx < FOOT ? 270 : feet(wx)) - 120;
      for (let y = Math.max(0, top); y < L.h; y++) {
        const wy = y + 120, d = wy - feet(wx), n = vnoise(wx * 0.25, wy * 0.4, 221) * 0.6 + vnoise(wx * 0.05, wy * 0.1, 222) * 0.4 + bayer(wx, wy) * 0.1;
        let c = n > 0.62 ? PAL.stone[1] : n > 0.42 ? PAL.stone[2] : n > 0.3 ? PAL.terra[2] : PAL.stone[3];
        if (d < 2) c = PAL.stone[0];
        else if (h2(wx, wy) < 0.05) c = PAL.green[4];
        L.put(x, y, c);
      }
    }
    return L;
  }

  D.scene({
    id: 'moriah',
    textArea: 'top',
    verses: {
      '22:1': 'Night at Beersheba. A voice calls; old Abraham stands at his tent and looks up: here I am.',
      '22:2': 'He sinks to his knees and bows his head as he is told what to do.',
      '22:3': 'A cold dawn. He splits wood and saddles the ass; Isaac and two young men are ready to go.',
      '22:4': 'The third day. Abraham lifts his eyes: a mountain stands far off.',
      '22:5': 'At its foot he tells the young men to wait with the ass.',
      '22:6': 'They climb, Isaac carrying the wood, Abraham the fire and the knife.',
      '22:7': 'Isaac turns to his father: here is the fire and the wood, but where is the lamb?',
      '22:8': 'Abraham lays a hand toward him: God will provide. They climb on together.',
      '22:9': 'The summit. An altar of stones, the wood laid in order, and Isaac bound upon it.',
      '22:10': 'Abraham lifts his hand with the knife.',
      '22:11': 'Light breaks out of heaven; he looks up, his hand still raised.',
      '22:12': 'He drops to his knees; Isaac, unbound, sits up beside the altar.',
      '22:13': 'Behind them a ram is caught by its horns in the thicket. Abraham takes it, and the fire is lit.',
      '22:14': 'Gold light on the mountain: the LORD will provide.',
      '22:15': 'The light calls a second time.',
      '22:16': 'Abraham kneels, and Isaac with him.',
      '22:17': 'Stars shine out in the day sky, and the sand below glitters without number.',
      '22:18': 'The light runs down the mountain and out over all the land.',
      '22:19': 'Sunset. They come down to the young men and go home together to Beersheba.',
      '22:20': 'Evening at the tent. A messenger comes with news of Abraham’s brother Nahor.',
      '22:21': 'Faint figures rise over the horizon: Nahor’s sons by Milcah, one by one.',
      '22:22': 'More of them, eight in all.',
      '22:23': 'Among them a young woman, lit, with a water jar: Rebekah.',
      '22:24': 'Night falls; four more faint figures stand at the end of the line.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'dry', HORIZON - 4, HORIZON, { seed: 221, color: (x, wy, d, n) => (d < 1 ? PAL.sand[0] : h2(x, wy) < 0.05 ? PAL.terra[3] : n > 0.55 ? PAL.terra[0] : n > 0.35 ? PAL.sand[2] : PAL.terra[1]) });
      // the hill country of Moriah: a high blue range standing behind the whole journey
      const far = k.layer(1500, 90);
      for (let x = 0; x < far.w; x++) { const top = Math.round(36 - 26 * Math.max(0, Math.sin(x * 0.006 + 0.4)) - 8 * Math.sin(x * 0.021) - 3 * Math.sin(x * 0.08)); for (let y = Math.max(0, top); y < far.h; y++) { const k = (y - top) / 40 + (vnoise(x * 0.2, y * 0.3, 228) - 0.5) * 0.25 + (bayer(x, y) - 0.5) * 0.2; far.put(x, y, y < top + 2 ? PAL.blue[2] : k < 0.35 ? PAL.blue[3] : 0x56688e); } }
      const hills = k.layer(1500, 60); D.paintHills(hills, false, { phase: 4.4, ripple: 0.05, height: 22, color: (x, y) => (vnoise(x * 0.06, y * 0.2, 223) > 0.5 ? PAL.stone[2] : PAL.stone[3]) });
      const ridge = k.layer(700, 120); // the mountain range behind the summit
      for (let x = 0; x < ridge.w; x++) { const top = Math.round(40 + 30 * Math.sin(x * 0.012 + 1) + 10 * Math.sin(x * 0.05)); for (let y = top; y < ridge.h; y++) ridge.put(x, y, y < top + 2 ? 0xb0a8a8 : vnoise(x * 0.1, y * 0.2, 224) > 0.5 ? 0x8a8290 : 0x7a7482); }
      const mountain = paintMountain(k);
      const tent = k.layer(40, 24); for (let y = 0; y < tent.h; y++) { const half = 4 + (y / tent.h) * 16; for (let x = Math.round(20 - half); x <= 20 + half; x++) tent.put(x, y, (x >> 2) % 2 ? PAL.terra[3] : PAL.terra[2]); } tent.rect(17, tent.h - 9, 6, 9, PAL.ink);
      const thicket = k.layer(40, 18);
      for (let i = 0; i < 60; i++) { const x = 4 + h2(i, 225) * 32, y = 2 + h2(i, 226) * 15; thicket.line(20 + (h2(i, 227) - 0.5) * 20, 17, x, y, i % 3 ? 0x5a5a3a : 0x4a3e2e); }
      return { ground, far, hills, ridge, mountain, tent, thicket, stars: D.makeStars(300, 900, 170), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('camX', CAMX(n), n === 19 ? 7 : 6), s.track('camY', CAMY(n), 6));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      if (night < 0.45 && sky !== 'hush' && sky !== 'summit') D.drawSun(f, sx, sy);
      // the stars of the promise, shining in the day (22:17)
      const promise = s.track('promise', n === 17 ? 1 : 0, 2);
      D.drawStars(f, t, A.stars, Math.max(night, promise * 0.9));

      f.layer(A.far, 0.25, { y: HORIZON - 60 });
      f.layer(A.hills, 0.6, { y: HORIZON - 26 });
      f.layer(A.ridge, 0.8, { x: 820, y: HORIZON - 90 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });
      f.layer(A.mountain, 1, { x: FOOT - 80, y: 120 });
      f.layer(A.tent, 1, { x: TENT - 20, y: BASE - 23 });
      f.layer(A.thicket, 1, { x: THICKET - 20, y: TOP - 16 });
      const P = f.at(1);
      // the ram, caught by its horns (22:13), led out to the altar
      const ram = s.track('ram', n === 13 ? 1 : 0, 1.5);
      if (ram > 0.01 || n === 13) { const R = f.at(1, { reveal: Math.max(ram, 0.01) }).as('ram'); D.creature(R, 'sheep', THICKET + 4, TOP - 2, { dir: -1, pose: 'graze' }); R.put(THICKET - 2, TOP - 9, PAL.wood[2]); R.put(THICKET - 3, TOP - 8, PAL.wood[2]); R.put(THICKET - 4, TOP - 9, PAL.wood[3]); R.put(THICKET + 1, TOP - 9, PAL.wood[2]); }
      // the altar of stones and the wood on it (22:9 on)
      const altar = s.track('altar', n >= 9 && n <= 18 ? 1 : 0, 2);
      if (altar > 0.01) {
        const M = f.at(1, { reveal: altar }).as('altar');
        for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - (r === 3 ? 1 : 0); i++) M.rect(ALTAR - 16 + i * 6 + (r % 2) * 3, TOP - 4 - r * 3, 5, 3, (x, y) => (y === TOP - 4 - r * 3 ? PAL.stone[0] : PAL.stone[2]));
        for (let i = 0; i < 4; i++) M.rect(ALTAR - 14, TOP - 14 - i, 30, 1, i % 2 ? PAL.wood[2] : PAL.wood[1]);
      }
      // the fire on the altar, with the ram (22:13-14)
      const fire = s.track('fire', n >= 13 && n <= 18 ? 1 : 0, 2);
      if (fire > 0.01) { for (let i = -10; i <= 12; i++) for (let y = 0; y < 3 + ((i + Math.floor(t * 9)) & 3); y++) P.glow(ALTAR + i, TOP - 18 - y, y > 2 ? PAL.honey[1] : [1, 0.5, 0.2], fire); f.light(ALTAR, TOP - 20, 40, fire * 0.7, 1); }
      A.fire = fire;
      // the ass at Beersheba and waiting below (3-19)
      if (n >= 3) { const ax = n === 3 ? TENT + 130 : n === 4 ? 610 : n <= 18 ? CAMP + 40 : n === 19 ? 320 : TENT + 140; D.creature(P, 'donkey', s.track('assX', ax, n === 19 ? 7 : 5) | 0, feet(ax) + 2, { dir: n >= 19 ? -1 : 1, pose: n >= 5 && n <= 18 ? 'graze' : undefined, frame: t * 4 }); }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet, walk: () => (n === 4 || n === 19 ? { pace: 70, max: 6 } : { pace: 40, max: 5 }) });
      // the knife's glint (22:10-11)
      if (n === 10 || n === 11) { const kx = Math.round(A.mem.abraham), ky = feet(kx) - 32; P.put(kx + 3, ky, PAL.stone[0]); P.put(kx + 3, ky - 1, PAL.cream); if (n === 10) P.glow(kx + 3, ky - 2, [1, 1, 1], 0.6 + 0.4 * Math.sin(t * 6)); }

      // light out of heaven (22:11-12, 15-18)
      A.heaven = s.track('heaven', n === 11 || n === 12 || n === 15 ? 1 : n >= 16 && n <= 18 ? 0.6 : 0, n === 11 ? 0.8 : 2);
      if (A.heaven > 0.01) f.light(ALTAR - 20, TOP - 40, 110, A.heaven * 0.9, 1);
      // the night voice at the tent (22:1-2)
      A.voice = s.track('voice', n <= 2 ? 1 : 0, 2);
      if (A.voice > 0.01) f.light(TENT + 50, BASE - 34, 50, A.voice * 0.7, 1);
      if (n >= 20) { P.glow(TENT, BASE - 3, [1, 0.62, 0.28], 0.7); f.light(TENT, BASE - 4, 26, 0.5, 1); }
      // blessing running out over the land (22:18)
      A.land = s.track('land', n === 18 ? 1 : 0, 3);
      // Nahor's children over the horizon (22:21-24), and Rebekah lit among them (22:23)
      const vis = s.track('kin', n >= 21 ? 1 : 0, 2);
      if (vis > 0.01) {
        const count = n === 21 ? 3 : n >= 22 ? 8 : 0;
        const V = f.at(0.04, { sky: true, reveal: vis * 0.45 });
        const looks = ['son', 'son2', 'nahor', 'haran', 'cainan', 'jared', 'enos', 'lot'];
        for (let i = 0; i < count; i++) D.person(V, 120 + i * 24, HORIZON - 6, { who: looks[i], figure: 'vision', dir: -1 });
        if (n >= 23) { const R = f.at(0.04, { sky: true, reveal: Math.min(1, vis * 0.9) }); D.person(R, 320, HORIZON - 6, { who: 'rebekah', figure: 'vision', dir: -1, hold: 'jar', hand: [3, -20] }); }
        if (n >= 24) for (let i = 0; i < 4; i++) D.person(V, 350 + i * 22, HORIZON - 6, { who: ['daughter', 'son', 'son2', 'daughter2'][i], figure: 'vision', dir: -1 });
        if (n >= 23) for (let i = 0; i < 8; i++) A.sparkle = true; f.light(320 + f.camX * 0.96, HORIZON - 16, 20, vis * 0.4, 1); 0;
      }
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // shafts from heaven
      if (A.heaven > 0.01) {
        const cx = f.sx(ALTAR - 20, 1);
        for (let y = 0; y < f.sy(TOP, 1); y++) { const half = 8 + y * 0.18; for (let x = Math.round(cx - half); x <= cx + half; x += 1) { const k = 1 - Math.abs(x - cx) / half; if (k * A.heaven * 0.8 > bayer(x, y) + 0.2) f.blend(x, y, PAL.honey[0], 0.35); } }
      }
      // smoke going up from the altar
      if (A.fire > 0.05) D.particles(t, 0.5, 6, (i, age, k) => f.puff(f.sx(ALTAR, 1) + Math.sin(i + age) * 3 + age * 2, f.sy(TOP - 22, 1) - age * 10, 2 + k * 6, A.fire * 0.5 * (1 - k), PAL.stone[1]));
      // the sand glittering without number (22:17)
      if (n === 17) for (let i = 0; i < 160; i++) if (Math.sin(t * 3 + i * 7.1) > 0.6) f.add(h2(i, 3) * 480, f.sy(BASE, 1) - 40 + h2(i, 4) * 70, 0.5, 0.45, 0.3);
      // the land lit as the light runs out over it (22:18)
      if (A.land > 0.01) for (let i = 0; i < 60; i++) { const k = (t * 0.3 + h2(i, 6)) % 1; f.add(h2(i, 7) * 480, 150 + k * 120, 0.3 * A.land * (1 - k), 0.26 * A.land * (1 - k), 0.12 * A.land * (1 - k)); }
    },
  });
})(globalThis.Diorama);
