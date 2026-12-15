// Exodus 13. The edge of the wilderness, pale limestone under a deep clear sky. On the left, a halt on
// the march: Moses on a flat rock speaks to the people sitting below, about the firstborn and the
// feast, a lamb and a young ass and a calf brought near; a father shows his son, and green ears of
// barley stand at the front for the month Abib. In the middle the road forks: north toward the
// Philistines' watchtowers, and the way of the wilderness that God leads them by; the people go up
// harnessed, and the bones of Joseph are carried in his coffin. On the right, the white cliffs of Etham
// and the tents below them, and the pillar: cloud by day, fire by night.
// Its own: whiteness. Chalk country, so bright it has almost no colour but the sky, worn by wind into
// stumps and mushrooms. Then one upright thing in all that flatness, as tall as the frame: the pillar,
// white on blue by day, and by night the only light there is.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp } = D;
  const WORLD_W = 1520;
  const HORIZON = 168;
  const FEET = 232;
  const ROCK = 120, FORK = 720, ETHAM = 1180, PILLAR = 1392;

  const SKIES = {
    morning: { cols: [0x2a5aa8, 0x5a8ac8, 0xa8c8e0, 0xdce8ec, 0xf4f4ec], amb: [1.02, 1.02, 1.0] },
    noon: { cols: [0x1e4ea0, 0x4a7cc4, 0x98bce0, 0xd0e0ec, 0xf0f2ee], amb: [1.08, 1.06, 1.02] },
    gold: { cols: [0x3a5a9a, 0x7a90b8, 0xd8c0a0, 0xf0d0a0, 0xfce8c4], amb: [1.04, 0.94, 0.84] },
    night: { cols: [0x02061a, 0x081030, 0x101a44, 0x18224c, 0x202a54], amb: [0.38, 0.42, 0.6] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n, v) => (n <= 2 ? 'morning' : n <= 16 ? 'noon' : n <= 20 ? 'gold' : n === 21 ? (v < 3 ? 'noon' : 'night') : 'night');
  const CAM = (n) => (n <= 16 ? 0 : n <= 19 ? 540 : 1040);

  const START = { moses: ROCK, father: 260, son: 274, aaron: ROCK - 24 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    if (n <= 16) {
      const m = { x: ROCK, dir: 1, old: true, hold: 'staff', hand: [3, -13] };
      if (n === 1) Object.assign(m, { look: 'up', pose: 'kneel', hold: null, hand: null });
      if (n === 3 || n === 10) Object.assign(m, { pose: 'raise', hold: null, hand: null });
      if (n === 4 || n === 6 || n === 7) Object.assign(m, { hand: [8, -14] });
      if (n === 5 || n === 11) Object.assign(m, { look: 'up', hand: [8, -20], hold: null });
      at.moses = m;
      at.aaron = { person: 'aaron', x: ROCK - 26, dir: 1, old: true, look: n === 1 ? 'up' : 'ahead' };
      const fa = { person: 'son', x: 270, dir: -1 };
      if (n === 2) Object.assign(fa, { hold: 'baby', hand: [3, -19], look: 'up' });
      if (n === 8 || n === 14) Object.assign(fa, { dir: 1, hand: [8, -14], x: 260 });
      if (n === 9 || n === 16) Object.assign(fa, { hand: n === 9 ? [3, -8] : [2, -21], look: n === 16 ? 'up' : 'down' });
      if (n === 12 || n === 13) Object.assign(fa, { x: 300, dir: 1, hand: [7, -6] });
      if (n === 15) Object.assign(fa, { x: 300, dir: 1, pose: 'kneel', hold: 'knife', hand: [6, -8], look: 'down' });
      if (n === 6) Object.assign(fa, { pose: 'sit', smile: true });
      if (n === 7) Object.assign(fa, { hand: [7, -12] });
      at.father = fa;
    }
    if (n >= 17 && n <= 19) {
      at.moses = { x: n === 17 ? FORK - 10 : FORK + 80, dir: 1, old: true, hold: 'staff', hand: [3, -13], pose: n === 17 ? 'stand' : 'walk', frame: s.now * 3 };
      if (n === 17) Object.assign(at.moses, { hold: null, hand: [8, -14], dir: 1 });
    }
    if (n >= 20) {
      at.moses = { x: ETHAM + 120, dir: 1, old: true, hold: 'staff', hand: [3, -13], look: n === 21 ? 'up' : 'ahead' };
      at.aaron = { person: 'aaron', x: ETHAM + 98, dir: 1, old: true, look: 'up' };
      if (n === 22) { at.moses.pose = 'raise'; at.moses.hold = null; at.moses.hand = null; }
    }
    return at;
  }

  const FOLK = ['son2', 'daughter', 'daughter2', 'shemwife', 'hamwife', 'japhethwife', 'shem', 'ham', 'japheth', 'jochebed', 'amram', 'miriam', 'cainan'];
  function people(f, t, count, x0, x1, seed, mode) {
    const P = f.at(1);
    for (let i = 0; i < count; i++) {
      const back = (i * 5) % 3, span = x1 - x0;
      let x = x0 + h2(i, seed) * span;
      const o = { who: FOLK[i % FOLK.length], figure: 'crowd', dir: -1, frame: t * 3 + i };
      if (mode === 'sit') { o.pose = 'sit'; o.look = i % 4 === 0 ? 'up' : 'ahead'; }
      if (mode === 'raise') { o.pose = i % 2 ? 'raise' : 'sit'; o.look = 'up'; }
      if (mode === 'march') { x = x0 + ((h2(i, seed) * span + t * 10) % span); o.pose = 'walk'; o.dir = 1; if (i % 3 === 0) { o.hold = 'staff'; o.hand = [3, -13]; } else if (i % 3 === 1) { o.hold = 'sack'; o.hand = [4, -14]; } }
      if (mode === 'camp') { o.pose = i % 3 === 0 ? 'sit' : 'stand'; o.dir = h2(i, seed + 2) > 0.5 ? 1 : -1; o.look = 'up'; }
      D.person(P, Math.round(x), FEET + 10 - back * 11 + Math.round(h2(i, seed + 4) * 5), o);
    }
  }

  // a small child (the son who asks), half a person tall
  function child(P, x, y, dir, point) {
    P = P.as('child');
    const C = D.PEOPLE.jochebed.skin, cloth = [0xe8d088, 0xc8ac60];
    const at = (dx, dy, c) => P.put(x + dir * dx, y + dy, c);
    at(-1, -1, C[2]); at(1, -1, C[2]);
    for (let dy = -7; dy <= -2; dy++) for (let dx = -2; dx <= 1; dx++) at(dx, dy, dx === 1 ? cloth[0] : cloth[1]);
    for (let dy = -12; dy <= -8; dy++) for (let dx = -2; dx <= 1; dx++) at(dx, dy, dx === 1 ? C[0] : C[1]);
    at(-2, -12, 0x3a2620); at(-1, -12, 0x3a2620); at(0, -12, 0x3a2620); at(-2, -11, 0x3a2620); at(1, -10, 0x24161a);
    if (point) { at(2, -8, C[1]); at(3, -9, C[1]); at(4, -10, C[1]); } else at(2, -5, C[1]);
  }

  D.scene({
    id: 'pillar',
    textArea: 'top',
    verses: {
      '13:1': 'Morning at a halt on the march. Moses kneels on a flat rock, and the LORD speaks to him.',
      '13:2': 'Sanctify unto me all the firstborn: a father holds up his first son.',
      '13:3': 'Moses lifts his hands to the people sitting below: remember this day.',
      '13:4': 'This day ye came out, in the month Abib: green ears of barley stand in the sun.',
      '13:5': 'He looks up: when the LORD brings thee into a land flowing with milk and honey.',
      '13:6': 'Seven days of unleavened bread, and on the seventh a feast.',
      '13:7': 'No leaven seen in all thy quarters: the flat loaves are passed among them.',
      '13:8': 'Thou shalt shew thy son: a father points back the way they came.',
      '13:9': 'A sign upon thine hand, a memorial between thine eyes.',
      '13:10': 'Keep this ordinance from year to year: Moses raises his hands under sun and moon together.',
      '13:11': 'When the LORD shall bring thee into the land of the Canaanites...',
      '13:12': 'Set apart every firstling: a young calf is brought near.',
      '13:13': 'The firstling of an ass redeemed with a lamb.',
      '13:14': 'In time to come thy son shall ask thee: what is this?',
      '13:15': 'Because the LORD slew the firstborn of Egypt, I sacrifice, and I redeem my sons.',
      '13:16': 'A token upon thine hand, frontlets between thine eyes.',
      '13:17': 'Afternoon at the fork of the road. North stand the watchtowers of the Philistines; Moses points the other way.',
      '13:18': 'God leads them about by the wilderness of the Red sea; they go up harnessed, in ranks.',
      '13:19': 'And Moses takes the bones of Joseph with them, his coffin carried on poles.',
      '13:20': 'They encamp in Etham, under white cliffs at the edge of the wilderness.',
      '13:21': 'The LORD goes before them in a pillar of cloud by day, and in a pillar of fire by night.',
      '13:22': 'He takes not away the pillar from before the people.',
    },

    setup(k) {
      const CHALK = [0xfcf8ec, 0xf0e8d8, 0xdcd0c0, 0xc0b2a8, 0xa4969a], SHADE = [0xffffff, 0xf0e8dc, 0xc4c0c8, 0x9498ac];
      const line = (x) => 180 + Math.sin(x / 80) * 4 + Math.sin(x / 31) * 2;
      const ground = k.layer(WORLD_W, 110);
      D.paintLand(ground, {
        top: 160, line, seed: 801, cols: CHALK,
        marks: [['ripple', 2.6, [0xffffff, 0, 0xc4b8b0]], ['stone', 1.6, [0xffffff, 0xd4ccc8, 0x9c98a8]], ['grass', 0.6, [0xb8b48c, 0x8c8c68, 0x68684c]]],
        // the road they march on, and at the fork the other one, climbing north to the watchtowers
        over: (x, y) => { const u = clamp((y - 186) / 48, 0, 1), mid = FORK - 120 + 90 * u * u + Math.sin(y / 7) * 5 * u, w = 2 + u * u * 22; return (x > FORK - 190 && D.trail(x, y, 238 + Math.sin(x / 70) * 3, 9, [0xe0d0b4, 0xccb89c], 806)) || (y > 184 && y < 236 && Math.abs(x - mid) < w * (0.8 + vnoise(x / 5, y / 3, 807) * 0.4) ? (bayer(x, y) < 0.6 ? 0xd8c8ac : 0xc8b498) : null); },
      });
      // chalk stumps that the wind has undercut: [x, feet row, height, half width]
      const stumps = k.layer(WORLD_W, 130), STUMPS = [[36, 200, 74, 34], [352, 192, 46, 22], [432, 206, 88, 30], [560, 194, 40, 24], [880, 200, 70, 30], [968, 192, 44, 26], [1012, 208, 94, 26]];
      for (const [cx, foot, h, w] of STUMPS) for (let j = 0; j < h; j++) {
        const u = j / h, half = w * (u > 0.62 ? Math.sqrt(Math.max(0, 1 - ((u - 0.7) / 0.32) ** 2)) : 0.46 + 0.5 * Math.abs(u - 0.4) ** 1.2 + (u < 0.1 ? 0.3 : 0)) * (0.9 + vnoise(j / 6, cx, 808) * 0.2);
        for (let d = -half; d <= half; d++) { const v = d / half, bed = (j + Math.round(vnoise((cx + d) / 16, 3, 809) * 6)) % 11 === 0; stumps.put(cx + d, foot - 110 - j + 18, SHADE[clamp(Math.floor(0.5 + v * 1.4 + (u > 0.5 && u < 0.66 ? 1.3 : 0) + (bed ? 0.8 : 0) + vnoise((cx + d) / 6, j / 5, 810) * 0.6 + bayer(cx + d, j) * 0.6), 0, 3)]); }
      }
      // the Philistines' hills and towers in the north; the white wall of Etham in the east
      const far = k.layer(820, 70); D.paintRange(far, { ridge: D.ridge(802, 58, 30, 120, 0.3), cols: [0xc8d4e0, 0xacbccc, 0x94a4bc, 0x8090ac], foot: 0xdce4e8, grain: 18, seed: 802 });
      for (const [tx, h] of [[196, 30], [224, 40], [262, 26]]) { const y0 = 34 - h + 20; far.rect(tx, y0, 11, 50, (x) => (x > tx + 7 ? 0x64708c : 0x8c98b0)); for (let x = tx - 1; x < tx + 12; x += 4) far.rect(x, y0 - 3, 2, 3, 0x8c98b0); far.rect(tx + 4, y0 + 5, 2, 4, 0x48506c); }
      const cliffs = k.layer(680, 150);
      D.paintRange(cliffs, { ridge: (x) => 22 + 128 * (1 - D.smooth(clamp((x - 20) / 130, 0, 1))) + D.ridge(803, 14, 30, 26, 0.8)(x) * 0.6 + 60 * D.smooth(clamp((x - 400) / 120, 0, 1)), cols: SHADE, strata: 13, grain: 11, seed: 803 });
      const rock = k.layer(110, 34); D.paintRange(rock, { ridge: (x) => 2 + 30 * Math.abs((x - 55) / 55) ** 5 + vnoise(x / 8, 1, 811) * 2, cols: SHADE, strata: 9, grain: 10, seed: 811 });
      const tents = [[96, 48, 4], [72, 38, 3], [86, 42, 3], [62, 34, 3]].map(([w, h, poles], i) => D.paintTent(k, { w, h, poles, cols: [0x8c7464, 0x64504a, 0x443638], stripe: [0xd8c4a4, 0xa85c48, 0x7c8ca0, 0xc89c60][i], open: [0.25, 0.75] }));
      const barley = k.layer(520, 70);
      for (let i = 0; i < 260; i++) { const x = 6 + h2(i, 805) * 508, h = 26 + h2(i, 806) * 30, lean = 4 + h2(i, 812) * 5, c = [0xb4c468, 0x8ca44c, 0x6c843c][i % 3]; barley.line(x, 69, x + lean, 69 - h, c); for (let j = 0; j < 9; j++) { barley.put(x + lean + j * 0.4, 69 - h - j, j % 2 ? 0xe4e08c : 0xb8c060); barley.put(x + lean + j * 0.4 + 1, 69 - h - j, 0x9cac54); } barley.line(x + lean + 3, 60 - h, x + lean + 6, 54 - h, 0xe4e08c); }
      return { ground, stumps, far, cliffs, rock, tents, barley, stars: D.makeStars(420, 900, 150), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), v = s.vt, sky = skyName(n, v);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), 5));
      f.haze = 0.08;
      const [sx, sy] = s.track('sun', sky === 'morning' ? [60, 120] : sky === 'gold' ? [440, 150] : sky === 'night' ? [260, 330] : [260, 30], 3);
      f.wash = 0.8;
      if (night < 0.45) D.shine(f, sx, sy); else D.overcast(f);
      D.drawStars(f, t, A.stars, night);
      if (n === 10) D.moon(f, 410, 46, 0.7, 8);

      f.layer(A.far, 0.3, { y: 120 });
      f.layer(A.cliffs, 0.7, { x: ETHAM * 0.7 - 110, y: 42 });
      f.layer(A.ground, 1, { y: 160 });
      f.layer(A.stumps, 1, { y: 92 });
      D.place(f, A.rock, ROCK - 8, FEET + 8);
      [[ETHAM - 40, 206], [ETHAM + 44, 198], [ETHAM - 112, 200], [ETHAM + 116, 204]].forEach(([x, y], i) => D.place(f, A.tents[i], x, y));
      const P = f.at(1);

      // the people: sitting before Moses (13:1-16), marching (13:17-19), camped (13:20-22)
      if (n >= 2 && n <= 16) people(f, t, 14, 180, 460, 810, n === 3 || n === 10 ? 'raise' : 'sit');
      if (n >= 17 && n <= 19) people(f, t, 22, 560, 1040, 811, 'march');
      if (n >= 20) people(f, t, 16, ETHAM - 80, ETHAM + 90, 812, 'camp');
      // the son (13:8, 13:14, 13:15)
      if (n === 8 || n === 14 || n === 15) child(P, n === 15 ? 284 : 280, FEET, n === 8 ? -1 : 1, n === 14);
      // firstlings: the lamb, the calf, the young ass (13:2, 13:12-15)
      if (n === 12) D.creature(P, 'calf', 318, FEET + 2, { dir: -1 });
      if (n === 13) { D.creature(P, 'donkey', 330, FEET + 2, { dir: -1 }); D.creature(P, 'sheep', 312, FEET + 4, { dir: 1 }); }
      if (n === 2) D.creature(P, 'calf', 318, FEET + 2, { dir: -1 });
      if (n === 15) { P.rect(308, FEET - 12, 34, 16, (x, y) => (y === FEET - 12 ? 0x98909c : (y - FEET + 12) % 5 === 4 || (x + (y >> 2) * 5) % 11 === 0 ? 0x544c60 : 0x746c7c)); D.creature(P, 'sheep', 325, FEET - 12, { dir: -1, pose: 'graze' }); }
      // the barley of Abib (13:4)
      const abib = s.track('abib', n === 4 ? 1 : 0, 1.5);
      if (abib > 0.01) f.layer(A.barley, 1.2, { x: Math.sin(t * 0.9) * 2 - 10, y: 270 - 58, grow: abib });
      // loaves (13:6-7)
      if (n === 6 || n === 7) for (let i = 0; i < 6; i++) P.ellipse(200 + i * 40, FEET + 18, 5, 2, i % 2 ? PAL.sand[0] : PAL.honey[2]);
      // the coffin of Joseph, carried on poles (13:19)
      if (n === 19) { const cx = Math.round(FORK + 20 + ((t * 10) % 200)); const C = P.as('coffin'); C.rect(cx - 21, FEET - 27, 42, 11, (x, y) => (y < FEET - 25 ? 0xfce49c : (x - cx + 21) % 10 < 2 ? 0x2c5ca0 : y > FEET - 19 ? 0x9c6c30 : 0xd8a44c)); C.ellipse(cx + 18, FEET - 28, 5, 4, 0xd8a44c); C.rect(cx - 32, FEET - 16, 64, 2, PAL.wood[2]); for (const dx of [-28, 27]) D.person(P, cx + dx, FEET, { who: dx < 0 ? 'shem' : 'ham', figure: 'crowd', pose: 'walk', dir: 1, frame: t * 3 + dx, hand: [2, -16] }); }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: (x) => (Math.abs(x - ROCK) < 40 ? FEET - 21 : FEET + 4), walk: () => ({}) });

      // the voice on the rock (13:1), the pillar (13:21-22)
      if (n === 1) f.light(ROCK, FEET - 40, 60, 0.6, 1);
      const pillar = s.track('pillar', n >= 21 ? 1 : 0, 3);
      const fireOn = s.track('fireOn', n === 22 || n === 21 && v >= 3 ? 1 : 0, 2);
      A.pillar = pillar; A.night = fireOn; A.n = n;
      if (pillar > 0.01) {
        D.pillar(f.at(1, { reveal: pillar }).as('pillar'), t, PILLAR, -4, FEET - 2, 24, { fire: fireOn });
        if (fireOn > 0.01) f.light(PILLAR, FEET - 70, 330, pillar * fireOn * 0.9, 1);
      }
    },

    post(f, s, A) {
      const t = s.now;
      if (A.pillar > 0.01 && A.night > 0.5) for (let i = 0; i < 30; i++) { const k = (t * 0.3 + h2(i, 1)) % 1; f.add(f.sx(PILLAR + (h2(i, 2) - 0.5) * 50, 1), FEET - k * 220, 0.5 * (1 - k), 0.3 * (1 - k), 0.1 * (1 - k)); }
    },
  });
})(globalThis.Diorama);
