// Genesis 21. Beersheba: Abraham's tents on the left, the stone ring of a well in the middle of the
// picture, and the wilderness running away east. A rose dawn for Isaac's birth and Sarah's laughter;
// a gold afternoon for the feast the day he is weaned (a small child among the guests), soured by
// Ishmael's mocking. Night, and Abraham alone under the stars. Then the white heat of the wilderness,
// the empty bottle, a lad under a shrub and his mother weeping a bowshot away, until a light calls and
// a well shines where she had not seen it. Back at Beersheba, a clear morning for the oath with
// Abimelech: the flocks given, seven ewe lambs penned apart, hands raised over the well. Last, a grove
// of tamarisks grows up by the well, and Abraham calls on the everlasting God.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 1320;
  const HORIZON = 178;
  const FEET = 236;
  const TENT_S = 80, FEAST = 210, WELL = 400, PEN = 340, SHRUB = 900, SPRING = 990, HAGAR_SIT = 1050, GROVE = 470;

  const SKIES = {
    rose: { cols: [0x5a5a8c, 0xa088a8, 0xeab0a8, 0xfcd0b0, 0xfff0dc], amb: [1.0, 0.88, 0.84] },
    morning: { cols: [0x6a90c4, 0xa4bcd4, 0xe4dcc8, 0xf4e6c8, 0xfcf2dc], amb: [1.04, 1.0, 0.92] },
    feast: { cols: [0x4a68a8, 0x9a9cb0, 0xe8c08c, 0xf8d090, 0xffe4b0], amb: [1.06, 0.92, 0.74] },
    dusk: { cols: [0x22264c, 0x463c64, 0x8a5266, 0xc06c5c, 0xe09464], amb: [0.78, 0.62, 0.6] },
    night: { cols: [0x060a1c, 0x0c1430, 0x16204a, 0x202c56, 0x2c385e], amb: [0.4, 0.44, 0.62] },
    early: { cols: [0x3a4a7a, 0x7a84a4, 0xc8b0a8, 0xe8c8a8, 0xf6dcbc], amb: [0.9, 0.86, 0.82] },
    glare: { cols: [0xc8c4b8, 0xe0d8c4, 0xf2e8d0, 0xfaf2e0, 0xfffaee], amb: [1.2, 1.12, 0.96] },
    paran: { cols: [0x3a3a6a, 0x7a5a78, 0xc87a6a, 0xeca070, 0xfcc488], amb: [0.98, 0.8, 0.68] },
    clear: { cols: [0x4a7ac0, 0x80a8d8, 0xc0d4e0, 0xe0e4d8, 0xf0ecdc], amb: [1.02, 1.02, 0.98] },
    evening: { cols: [0x2c3a6a, 0x6a6a8c, 0xc0907c, 0xe8b07c, 0xf8cc98], amb: [0.94, 0.8, 0.7] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n <= 7 ? (n === 4 || n === 5 ? 'morning' : 'rose') : n <= 10 ? 'feast' : n === 11 ? 'dusk' : n <= 13 ? 'night' : n === 14 ? 'early' : n <= 19 ? 'glare' : n <= 21 ? 'paran' : n <= 32 ? 'clear' : n === 33 ? 'evening' : 'night');
  const SUN = { rose: [60, 170], morning: [140, 90], feast: [380, 110], dusk: [480, 200], night: [300, 320], early: [500, 175], glare: [700, 20], paran: [1100, 175], clear: [300, 40], evening: [560, 180] };
  const CAM = (n) => (n <= 13 ? 30 : n === 14 ? 240 : n <= 19 ? 820 : n <= 21 ? 860 : n <= 32 ? 200 : n === 33 ? 140 : 40);

  const START = { abraham: TENT_S + 40, sarah: TENT_S + 18, hagar: TENT_S + 160, ishmael: TENT_S + 176, g1: FEAST + 40, g2: FEAST + 56, g3: FEAST + 80, king: WELL + 140, phichol: WELL + 158, wife: 1000 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    const abe = { person: 'abram', old: true, x: TENT_S + 40, dir: -1 };
    const sarah = { person: 'sarai', old: true, x: TENT_S + 18, dir: 1 };
    if (n === 1) { sarah.hand = [2, -10]; sarah.look = 'up'; abe.x = TENT_S + 70; }
    if (n >= 2 && n <= 7) { sarah.hold = 'baby'; sarah.hand = [3, -15]; sarah.smile = n >= 6; }
    if (n === 3) { Object.assign(abe, { hold: 'baby', hand: [3, -19], look: 'up', smile: true }); delete sarah.hold; delete sarah.hand; }
    if (n === 4 || n === 5) { Object.assign(abe, { hold: 'baby', hand: [3, -15], dir: 1, smile: n === 5 }); delete sarah.hold; delete sarah.hand; }
    if (n === 6) sarah.look = 'up';
    if (n === 7) sarah.pose = 'sit';
    if (n >= 8 && n <= 10) { abe.x = FEAST - 10; abe.dir = 1; sarah.x = FEAST - 30; sarah.dir = 1; }
    if (n === 9) sarah.look = 'ahead';
    if (n === 10) { sarah.x = FEAST - 20; sarah.hand = [8, -14]; abe.dir = -1; abe.look = 'down'; }
    if (n === 11) { abe.x = TENT_S + 60; abe.pose = 'sit'; abe.look = 'down'; sarah.x = TENT_S + 6; }
    if (n === 12 || n === 13) { abe.x = TENT_S + 90; abe.dir = 1; abe.look = 'up'; abe.pose = n === 12 ? 'kneel' : 'stand'; delete sarah.x; }
    if (n === 14) { abe.x = TENT_S + 190; abe.dir = 1; abe.hand = [6, -18]; delete sarah.x; }
    if (n >= 15 && n <= 21) { delete abe.x; delete sarah.x; }
    if (n >= 22 && n <= 32) { abe.x = n === 25 ? WELL - 22 : n === 30 ? PEN + 30 : WELL - 40; abe.dir = 1; abe.pose = n === 24 || n === 31 ? 'raise' : 'stand'; abe.hand = n === 25 ? [8, -6] : n === 27 || n === 30 ? [8, -12] : null; delete sarah.x; }
    if (n === 33) { abe.x = GROVE - 14; abe.dir = 1; abe.pose = v < 2.5 ? 'work' : 'kneel'; abe.look = v < 2.5 ? 'down' : 'up'; delete sarah.x; }
    if (n === 34) { abe.x = TENT_S + 40; abe.pose = 'sit'; abe.dir = 1; sarah.x = TENT_S + 10; }
    if (abe.x !== undefined) at.abraham = abe;
    if (sarah.x !== undefined) at.sarah = sarah;

    // Hagar and Ishmael
    if (n >= 6 && n <= 13) {
      at.hagar = { x: TENT_S + 170, dir: -1, look: n === 10 ? 'down' : 'ahead' };
      at.ishmael = { x: n >= 8 && n <= 10 ? FEAST + 60 : TENT_S + 186, dir: -1, smile: n === 9, hand: n === 9 ? [7, -12] : null };
      if (n === 11 || n >= 12) { at.hagar.x = TENT_S + 160; at.ishmael.x = TENT_S + 176; }
    }
    if (n === 14) { at.hagar = { x: v > 2.5 ? 520 : TENT_S + 214, dir: 1, hold: 'sack', hand: [4, -14] }; at.ishmael = { x: v > 2.5 ? 540 : TENT_S + 230, dir: 1 }; }
    if (n >= 15 && n <= 19) {
      const lie = n >= 15 && n <= 17;
      at.ishmael = { x: SHRUB + 6, dir: -1, pose: lie ? 'lie' : 'stand', look: n === 19 ? 'ahead' : 'down', hand: n === 19 ? [4, -17] : null };
      at.hagar = { x: n === 15 ? SHRUB + 22 : n <= 17 ? HAGAR_SIT : n === 18 ? SHRUB + 20 : SPRING + 8, dir: n === 19 ? -1 : -1, pose: n === 16 ? 'sit' : n === 17 ? 'kneel' : 'stand', look: n === 16 ? 'down' : n === 17 ? 'up' : 'ahead', hand: n === 16 ? [2, -19] : n === 18 ? [-6, -14] : n === 19 ? [-5, -12] : null, hold: n === 15 || n === 19 ? 'sack' : null };
      if (n === 19) at.ishmael.x = SPRING - 14, at.ishmael.dir = 1;
    }
    if (n === 20) at.ishmael = { x: 980, dir: 1, hand: [8, -16], pose: 'stand' };
    if (n === 21) { at.ishmael = { x: 1000, dir: 1, hand: [6, -14] }; at.hagar = { x: 960, dir: 1, smile: true }; at.wife = { person: 'egyptian', x: 1030, dir: -1, look: 'down' }; }
    // Abimelech and Phichol (22-32)
    if (n >= 22 && n <= 32) {
      const go = n === 32;
      at.king = { person: 'abimelech', x: go ? 760 : n === 26 ? WELL + 56 : n === 29 || n === 30 ? PEN + 50 : WELL + 40, dir: go ? 1 : -1, pose: n === 31 ? 'raise' : 'stand', hand: n === 23 ? [6, -18] : n === 26 ? [6, -8] : n === 29 ? [8, -6] : null, look: n === 28 ? 'down' : 'ahead' };
      at.phichol = { person: 'phichol', x: go ? 780 : WELL + 60, dir: go ? 1 : -1, hold: 'staff', hand: [3, -13] };
    }
    // the guests at the feast (8-10)
    if (n >= 8 && n <= 10) { at.g1 = { person: 'eliezer', x: FEAST + 30, dir: -1, pose: 'sit' }; at.g2 = { person: 'daughter', x: FEAST + 46, dir: -1, pose: 'sit', smile: true }; at.g3 = { person: 'son2', x: FEAST + 90, dir: -1, pose: 'sit' }; }
    if (n === 6) { at.g2 = { person: 'daughter', x: TENT_S + 40, dir: -1, smile: true }; at.g3 = { person: 'daughter2', x: TENT_S + 58, dir: -1, smile: true }; }
    if (n === 4) ['g1', 'g2', 'g3'].forEach((k, i) => { at[k] = { person: ['eliezer', 'daughter', 'son2'][i], x: TENT_S + 70 + i * 16, dir: -1, look: 'down' }; });
    return at;
  }

  // A small child (the weaned Isaac), about half a person tall.
  function child(P, x, y, dir, t, walk) {
    P = P.as('isaac');
    const C = D.PEOPLE.sarai.skin, cloth = [0x9ab8d8, 0x6a88b0];
    const at = (dx, dy, c) => P.put(x + dir * dx, y + dy, c);
    const step = walk ? Math.floor(t * 5) % 2 : 0;
    at(-1, -1, C[2]); at(1, -1, C[2]); if (step) at(0, -1, C[2]);
    for (let dy = -7; dy <= -2; dy++) for (let dx = -2; dx <= 1; dx++) at(dx, dy, dx === 1 ? cloth[0] : cloth[1]);
    for (let dy = -12; dy <= -8; dy++) for (let dx = -2; dx <= 1; dx++) at(dx, dy, dx === 1 ? C[0] : C[1]);
    at(-2, -12, 0x3a2620); at(-1, -12, 0x3a2620); at(0, -12, 0x3a2620); at(-2, -11, 0x3a2620);
    at(1, -10, 0x24161a); at(2, -5, C[1]);
  }

  function paintWell(k) {
    const L = k.layer(34, 30);
    L.rect(4, 16, 26, 14, (x, y) => ((x + (y >> 1) * 3) % 6 === 0 ? PAL.stone[3] : y === 16 ? PAL.stone[0] : x > 25 ? PAL.stone[3] : PAL.stone[1]));
    L.rect(6, 15, 22, 2, PAL.ink);
    for (const x of [6, 26]) L.rect(x, 0, 2, 16, PAL.wood[2]);
    L.rect(6, 1, 22, 2, PAL.wood[1]);
    L.line(17, 3, 17, 12, PAL.stone[3]);
    L.rect(15, 12, 4, 3, PAL.wood[2]);
    return L;
  }

  D.scene({
    id: 'isaac',
    textArea: 'top',
    verses: {
      '21:1': 'Rose dawn at Beersheba. Light rests on Sarah at her tent door, her hand on her belly.',
      '21:2': 'Sarah holds her newborn son; old Abraham comes to her.',
      '21:3': 'Abraham lifts the child up and names him Isaac.',
      '21:4': 'The eighth day: the household gathers, heads bowed, as Abraham holds his son.',
      '21:5': 'Abraham, a hundred years old, smiles down at the child in his arms.',
      '21:6': 'Sarah throws back her head and laughs; the women laugh with her.',
      '21:7': 'She sits and nurses her son.',
      '21:8': 'Years later, a gold afternoon: a feast on the day Isaac is weaned, and the small boy toddles among the guests.',
      '21:9': 'Ishmael laughs at the little one, pointing; Sarah sees.',
      '21:10': 'Sarah turns to Abraham, pointing at Hagar and her son.',
      '21:11': 'Dusk. Abraham sits alone, his head bowed, grieved.',
      '21:12': 'Night. He kneels, and a light speaks to him.',
      '21:13': 'He stands and looks up at the stars.',
      '21:14': 'Early morning. Abraham lays bread and a bottle of water on Hagar’s shoulder and sends her away with the lad.',
      '21:15': 'The white glare of the wilderness. The water is gone; she lays the lad under a shrub.',
      '21:16': 'She sits a bowshot away, her face in her hand, and weeps.',
      '21:17': 'A light calls to her out of heaven, and she looks up.',
      '21:18': 'She goes back and lifts the lad up by the hand.',
      '21:19': 'Her eyes are opened: a well shines nearby. She fills the bottle and gives him drink.',
      '21:20': 'Years pass. Ishmael, grown, draws a bow in the wilderness; a gazelle runs.',
      '21:21': 'Sunset in Paran: his mother brings him a wife from Egypt.',
      '21:22': 'A clear morning at the well of Beersheba. Abimelech and Phichol, his captain, come to Abraham.',
      '21:23': 'Abimelech lifts his hand: swear to deal kindly with me.',
      '21:24': 'Abraham raises his hands: I will swear.',
      '21:25': 'He points down at the well that the king’s servants seized.',
      '21:26': 'Abimelech spreads his hands: he did not know.',
      '21:27': 'Abraham gives him sheep and oxen.',
      '21:28': 'He sets seven ewe lambs apart in a little pen.',
      '21:29': 'Abimelech points at them: what do these mean?',
      '21:30': 'Abraham holds out his hand: take them, as witness that he dug this well.',
      '21:31': 'Both raise their hands over the well and swear; the place is called Beersheba.',
      '21:32': 'Abimelech and Phichol walk away west.',
      '21:33': 'Evening. Abraham plants a tamarisk by the well, kneels, and calls on the everlasting God.',
      '21:34': 'Many days go by: the grove stands tall over the well under the stars, and Abraham sits at his tent with Isaac.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'dry', HORIZON - 4, HORIZON, {
        seed: 211,
        color(x, wy, d, n) {
          if (d < 1) return PAL.sand[0];
          // stony desert eastward, sparse grass by the camp and well
          // pale stony desert eastward, sparse grass by the camp and well
          const east = (x - 560) / 120 > vnoise(x * 0.05, wy * 0.2, 216) * 0.6 + bayer(x, wy) * 0.4;
          if (east) return h2(x, wy) < 0.07 ? PAL.stone[2] : n > 0.5 ? PAL.sand[0] : PAL.sand[1];
          return h2(x, wy) < 0.09 ? PAL.green[3] : h2(x + 3, wy) < 0.04 ? PAL.green[2] : n > 0.5 ? PAL.sand[1] : PAL.sand[2];
        },
      });
      const far = k.layer(1600, 30); D.paintHills(far, true, { phase: 4.6, ripple: 0.022 });
      const hills = k.layer(1400, 24); D.paintHills(hills, false, { phase: 0.6, ripple: 0.04, height: 14, color: (x, y) => (vnoise(x * 0.06, y * 0.2, 212) > 0.5 ? PAL.terra[1] : PAL.terra[2]) });
      const tents = [0, 1, 2].map((i) => { const L = k.layer(40, 24); for (let y = 0; y < L.h; y++) { const half = 4 + (y / L.h) * 16; for (let x = Math.round(20 - half); x <= 20 + half; x++) L.put(x, y, i === 0 ? ((x >> 2) % 2 ? PAL.terra[3] : PAL.terra[2]) : (x >> 2) % 2 ? 0x3a302c : 0x4a3e36); } L.rect(17, L.h - 9, 6, 9, PAL.ink); return L; });
      const well = paintWell(k);
      const shrub = k.layer(30, 12);
      for (let i = 0; i < 40; i++) { const x = 3 + h2(i, 213) * 24, y = 2 + h2(i, 214) * 9; shrub.line(15, 11, x, y, i % 3 ? 0x7a7a54 : 0x5a5a40); }
      const grove = [0, 1, 2].map((i) => D.paintTree(k, 'olive', 215 + i, 0.8 + i * 0.15, [0xb0b898, 0x8a9878, 0x6a7a5e, 0x4a5a46]));
      return { ground, far, hills, tents, well, shrub, grove, stars: D.makeStars(300, 900, 170), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), n === 15 ? 6 : 5));
      f.haze = sky === 'glare' ? 0.14 : 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      if (night < 0.45) D.drawSun(f, sx, sy);
      // the stars Abraham is shown (21:13) and the long nights (21:34)
      D.drawStars(f, t, A.stars, night * (n === 13 ? 1.6 : 1));

      f.layer(A.far, 0.3, { y: HORIZON - 28 });
      f.layer(A.hills, 0.55, { y: HORIZON - 18 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });
      f.layer(A.tents[1], 1, { x: TENT_S - 62, y: FEET - 23 });
      f.layer(A.tents[0], 1, { x: TENT_S - 20, y: FEET - 23 });
      f.layer(A.tents[2], 1, { x: TENT_S + 140, y: FEET - 23 });
      // the tamarisk grove, planted (21:33) and grown (21:34)
      const grow = s.track('grove', n >= 34 ? 1 : n === 33 ? 0.25 : 0, n === 33 ? 4 : 3);
      if (grow > 0.01) A.grove.forEach((L, i) => f.layer(L, 1, { x: GROVE + i * 34 - L.w / 2, y: FEET - L.h + 2, grow: i === 0 ? grow : clamp(grow * 1.4 - 0.4, 0, 1) }));
      f.layer(A.well, 1, { x: WELL - 17, y: FEET - A.well.h + 2 });
      f.layer(A.shrub, 1, { x: SHRUB - 15, y: FEET - 11 });
      const P = f.at(1);

      // the feast (21:8-10): a long cloth with bread, a jar and lamps
      const feast = s.track('feast', n >= 8 && n <= 10 ? 1 : 0, 1.5);
      if (feast > 0.01) { const M = f.at(1, { reveal: feast }); M.rect(FEAST + 20, FEET - 1, 90, 2, (x, y) => (y === FEET - 1 ? PAL.cream : PAL.sand[0])); for (let i = 0; i < 9; i++) { const c = [PAL.honey[2], PAL.terra[2], PAL.cream][i % 3]; M.put(FEAST + 26 + i * 10, FEET - 2, c); M.put(FEAST + 27 + i * 10, FEET - 2, c); } }
      // the little boy at the feast (21:8-10), and at his father's side (21:34)
      if (n >= 8 && n <= 10) child(P, Math.round(FEAST + 20 + Math.sin(s.vt * 0.6) * 14), FEET, Math.cos(s.vt * 0.6) > 0 ? 1 : -1, t, true);
      if (n === 34) child(P, TENT_S + 56, FEET, -1, t, false);
      // the well that Hagar's eyes are opened to (21:19)
      const spring = s.track('spring', n >= 19 && n <= 21 ? 1 : 0, 2);
      if (spring > 0.01) { const W = f.at(1, { reveal: spring }).as('well'); W.ellipse(SPRING, FEET + 2, 14, 3, (x, y) => (y <= FEET + 1 ? PAL.blue[3] : PAL.blue[4])); for (let i = -15; i <= 15; i += 2) W.put(SPRING + i, FEET - 1, i % 4 ? PAL.stone[3] : PAL.stone[4]); f.water(SPRING - 14, FEET, SPRING + 14, FEET + 6, FEET, 1); f.light(SPRING, FEET, 30, spring * 0.6, 1); }
      // flocks at the camp; the gift of sheep and oxen (21:27) and the seven ewe lambs (21:28-31)
      const gift = s.track('gift', n >= 27 && n <= 32 ? 1 : 0, 3), away = n === 32 ? clamp(s.vt / 5, 0, 1) : 0;
      for (let i = 0; i < 6; i++) {
        let x = TENT_S + 250 + i * 14, moving = false;
        // four of them go over to Abimelech (21:27) and leave with him (21:32)
        if (n >= 22 && n <= 32 && i < 4) { x = Math.round(lerp(WELL - 110 + i * 12, WELL + 76 + i * 14, gift) + away * 380); moving = (gift > 0.02 && gift < 0.98) || (away > 0 && away < 1); }
        D.creature(P, i % 3 === 2 ? 'ox' : 'sheep', x, FEET + 4 + (i % 2) * 4, { dir: n === 32 || moving ? 1 : -1, pose: moving ? undefined : 'graze', frame: t * 5 + i });
      }
      const pen = s.track('pen', n >= 28 && n <= 31 ? 1 : 0, 2);
      if (pen > 0.01) { const M = f.at(1, { reveal: pen }); for (let x = PEN - 26; x <= PEN + 26; x += 4) M.rect(x, FEET - 6, 1, 7, PAL.wood[2]); M.rect(PEN - 26, FEET - 5, 53, 1, PAL.wood[1]); for (let i = 0; i < 7; i++) D.creature(f.at(1, { reveal: pen }), 'sheep', PEN - 20 + i * 7, FEET + 1 + (i % 2) * 2, { dir: i % 2 ? 1 : -1, pose: 'graze' }); }

      // a gazelle running before Ishmael's bow (21:20)
      if (n === 20) { const k = clamp(s.vt / 5, 0, 1); D.creature(P, 'deer', Math.round(1060 + k * 140), FEET + 2, { dir: 1, frame: t * 8 }); P.line(986, FEET - 22, 986, FEET - 10, PAL.wood[1]); }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET, walk: (k) => (n === 14 ? { pace: 60, max: 5 } : n === 32 ? { pace: 60, max: 6 } : {}) });

      // light: on Sarah (21:1), on Abraham at night (21:12), from heaven on Hagar (21:17-19), on the oath (21:31) and on the grove (21:33)
      const L = (key, on, x, r, k) => { const a = s.track(key, on ? 1 : 0, 2); if (a > 0.01) f.light(x, FEET - 20, r, a * k, 1); return a; };
      L('lSarah', n === 1, TENT_S + 18, 50, 0.7);
      A.voice = L('lNight', n === 12, TENT_S + 100, 60, 0.9);
      A.angel = L('lHagar', n >= 17 && n <= 18, HAGAR_SIT - 30, 80, 0.9);
      L('lOath', n === 31, WELL, 70, 0.7);
      L('lGrove', n === 33, GROVE, 60, 0.6);
      // lamps in the tents at night
      if (n >= 11 && n <= 13 || n === 34) { P.glow(TENT_S, FEET - 3, [1, 0.62, 0.28], 0.7); f.light(TENT_S, FEET - 4, 26, 0.5, 1); }
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.angel > 0.01) for (let i = 0; i < 30; i++) { const k = (t * 0.2 + h2(i, 1)) % 1; f.add(f.sx(HAGAR_SIT - 30, 1) + (h2(i, 2) - 0.5) * 60, k * 200, 0.4 * A.angel * (1 - k), 0.38 * A.angel * (1 - k), 0.26 * A.angel * (1 - k)); }
      if (A.voice > 0.01) for (let i = 0; i < 16; i++) { const a = t * 0.5 + i * 0.8; f.add(f.sx(TENT_S + 100, 1) + Math.cos(a) * 18, FEET - 40 + Math.sin(a * 1.3) * 10, 0.4 * A.voice, 0.38 * A.voice, 0.26 * A.voice); }
      // heat shimmer in the wilderness
      if (n >= 15 && n <= 19) for (let i = 0; i < 50; i++) f.blend(((h2(i, 1) * 520 + t * 12) % 520) - 20, HORIZON + 4 + h2(i, 3) * 40 + Math.sin(t * 3 + i) * 1.5, PAL.cream, 0.3);
    },
  });
})(globalThis.Diorama);
