// Exodus 13. The edge of the wilderness, pale limestone under a deep clear sky. On the left, a halt on
// the march: Moses on a flat rock speaks to the people sitting below, about the firstborn and the
// feast, a lamb and a young ass and a calf brought near; a father shows his son, and green ears of
// barley stand at the front for the month Abib. In the middle the road forks: north toward the
// Philistines' watchtowers, and the way of the wilderness that God leads them by; the people go up
// harnessed, and the bones of Joseph are carried in his coffin. On the right, the white cliffs of Etham
// and the tents below them, and the pillar: cloud by day, fire by night.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 1520;
  const HORIZON = 160;
  const FEET = 230;
  const ROCK = 120, FORK = 720, ETHAM = 1180, PILLAR = 1380;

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
      D.person(P, Math.round(x), FEET - 2 - back * 3, o);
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
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'dry', HORIZON - 4, HORIZON, {
        seed: 801,
        color(x, wy, d, n) {
          if (d < 1) return 0xe0dccc;
          // the road worn into the pale ground, forking at FORK
          const road = Math.abs(wy - (FEET + 2)) < 4 && x > FORK - 120 || x > FORK - 120 && x < FORK && Math.abs(wy - (FEET + 2) + (FORK - x) * 0.25) < 3;
          if (road) return h2(x, wy) < 0.2 ? 0xc8bca4 : 0xd8ccb0;
          return h2(x, wy) < 0.03 ? PAL.stone[3] : h2(x + 5, wy) < 0.04 ? 0xf4f0e4 : n > 0.5 ? 0xe4dccc : 0xd4ccb8;
        },
      });
      // far low hills, and the Philistines' watchtowers on them to the left of the fork
      const far = k.layer(1100, 40);
      for (let x = 0; x < 1100; x++) { const h = 6 + Math.round(10 * Math.abs(Math.sin(x * 0.009 + 0.5)) + 4 * vnoise(x * 0.04, 0, 802)); for (let y = 40 - h; y < 40; y++) far.put(x, y, y === 40 - h ? 0xb8c0c8 : 0xa0a8b4); }
      for (const tx of [380, 430]) { far.rect(tx, 14, 8, 26, 0x8a8a90); for (let x = tx; x < tx + 8; x += 3) far.put(x, 13, 0x8a8a90); }
      // the white cliffs of Etham
      const cliffs = k.layer(800, 90);
      for (let x = 0; x < 800; x++) { const top = Math.round(10 + 20 * vnoise(x * 0.03, 0, 803) + (x < 60 ? (60 - x) * 1.2 : 0)); for (let y = Math.max(0, top); y < 90; y++) cliffs.put(x, y, y < top + 2 ? 0xfaf6ec : (x + Math.round(vnoise(x * 0.2, y * 0.05, 804) * 6)) % 14 < 3 ? 0xc8c0b0 : y > 70 ? 0xd8d0c0 : 0xece6d8); }
      // the flat rock Moses stands on
      const rock = k.layer(90, 16);
      rock.ellipse(45, 16, 44, 14, (x, y) => (y < 6 ? 0xece6d8 : h2(x, y) < 0.1 ? PAL.stone[3] : PAL.stone[1]));
      const tents = [0, 1, 2, 3].map((i) => { const L = k.layer(44, 20); for (let y = 0; y < 20; y++) { const half = 6 + y; for (let x = Math.round(22 - half); x <= 22 + half; x++) L.put(x, y, (x >> 2) % 2 ? 0x8a7458 : 0x6e5a44); } L.rect(19, 10, 6, 10, PAL.ink); return L; });
      const barley = k.layer(160, 20);
      for (let i = 0; i < 90; i++) { const x = h2(i, 805) * 160, hh = 10 + h2(i, 806) * 9; barley.line(x, 20, x + 1, 20 - hh, PAL.green[3]); barley.rect(Math.round(x), Math.round(20 - hh - 3), 2, 4, i % 3 ? PAL.green[1] : PAL.honey[1]); }
      return { ground, far, cliffs, rock, tents, barley, stars: D.makeStars(300, 900, 150), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), v = s.vt, sky = skyName(n, v);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), 5));
      f.haze = 0.08;
      const [sx, sy] = s.track('sun', sky === 'morning' ? [60, 120] : sky === 'gold' ? [440, 150] : [260, 30], 3);
      if (night < 0.45) D.drawSun(f, sx, sy);
      D.drawStars(f, t, A.stars, night);
      if (n === 10) f.at(0.04, { sky: true }).ellipse(400, 40, 6, 6, (x, y) => (x > 402 ? 0xdce4ec : PAL.cream));

      f.layer(A.far, 0.35, { y: HORIZON - 36 });
      f.layer(A.cliffs, 0.7, { x: ETHAM * 0.7 - 260, y: HORIZON - 80 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });
      f.layer(A.rock, 1, { x: ROCK - 45, y: FEET - 12 });
      A.tents.forEach((L, i) => f.layer(L, 1, { x: ETHAM - 60 + i * 52, y: FEET - 22 - (i % 2) * 3 }));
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
      if (n === 15) { P.rect(312, FEET - 10, 24, 12, (x, y) => (y === FEET - 10 ? PAL.stone[2] : (x + y) % 5 === 0 ? PAL.stone[4] : PAL.stone[3])); D.creature(P, 'sheep', 324, FEET - 10, { dir: -1, pose: 'graze' }); }
      // the barley of Abib (13:4)
      const abib = s.track('abib', n === 4 ? 1 : 0, 1.5);
      if (abib > 0.01) f.layer(A.barley, 1.15, { x: 120, y: 270 - 22, grow: abib });
      // loaves (13:6-7)
      if (n === 6 || n === 7) for (let i = 0; i < 6; i++) P.ellipse(200 + i * 40, FEET + 3, 3, 1, PAL.sand[0]);
      // the coffin of Joseph, carried on poles (13:19)
      if (n === 19) { const cx = Math.round(FORK + 20 + ((t * 10) % 200)); const C = P.as('coffin'); C.rect(cx - 12, FEET - 22, 24, 6, (x, y) => (y === FEET - 22 ? PAL.honey[1] : PAL.honey[3])); C.rect(cx - 18, FEET - 16, 36, 1, PAL.wood[3]); for (const dx of [-16, 14]) D.person(P, cx + dx, FEET, { who: dx < 0 ? 'shem' : 'ham', figure: 'crowd', pose: 'walk', dir: 1, frame: t * 3 + dx, hand: [2, -16] }); }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: (x) => (Math.abs(x - ROCK) < 34 ? FEET - 10 : FEET), walk: () => ({}) });

      // the voice on the rock (13:1), the pillar (13:21-22)
      if (n === 1) f.light(ROCK, FEET - 40, 60, 0.6, 1);
      const pillar = s.track('pillar', n >= 21 ? 1 : 0, 3);
      const fireOn = s.track('fireOn', n === 22 || n === 21 && v >= 3 ? 1 : 0, 2);
      A.pillar = pillar; A.night = fireOn; A.n = n;
      if (pillar > 0.01) {
        const C = f.at(1, { reveal: pillar }).as('pillar');
        for (let y = 20; y < FEET; y++) {
          const w = 10 + (FEET - y) * 0.06 + Math.sin(y * 0.15 + t * 1.5) * 2;
          for (let x = Math.round(PILLAR - w); x <= PILLAR + w; x++) {
            const k = (x - PILLAR) / w, swirl = vnoise(x * 0.1, y * 0.06 - t * 0.5, 820);
            const day = k > 0.4 ? 0xc8ccd4 : swirl > 0.55 ? 0xffffff : 0xeaeef2;
            const fire = swirl > 0.6 ? PAL.cream : swirl > 0.45 ? PAL.honey[1] : k > 0.5 ? 0xc8482a : PAL.honey[3];
            C.put(x, y, fireOn > 0.5 ? fire : day);
          }
        }
        if (fireOn > 0.01) f.light(PILLAR, FEET - 60, 220, pillar * fireOn * 1.1, 1);
      }
    },

    post(f, s, A) {
      const t = s.now;
      if (A.pillar > 0.01 && A.night > 0.5) for (let i = 0; i < 30; i++) { const k = (t * 0.3 + h2(i, 1)) % 1; f.add(f.sx(PILLAR + (h2(i, 2) - 0.5) * 50, 1), FEET - k * 220, 0.5 * (1 - k), 0.3 * (1 - k), 0.1 * (1 - k)); }
    },
  });
})(globalThis.Diorama);
