// Luke 24. One long country from Jerusalem westward. On the left, a garden under olive trees with a
// tomb cut in the rock, its round stone rolled away: the women come at first light with spices, find
// it empty, and two men in shining garments stand by them. Next to it the city wall of Jerusalem, a
// house with a lamp in its upper room where the eleven are gathered, and the porch of the temple. Then
// the road to Emmaus, threescore furlongs through hills and olive groves under the afternoon sun, where
// a stranger walks with two of them and the things they speak of rise faintly over the road. At the
// end of the road, the village, a house, a table: he breaks the bread and is gone. They run back by
// night; he stands in the midst of the eleven and eats before them. Last, the hill at Bethany at dawn,
// his hands lifted, and he is carried up into heaven.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 2320;
  const HORIZON = 168;
  const FEET = 232;
  const TOMB = 150, ROOM = 560, TEMPLE = 420, ROAD0 = 760, ROAD1 = 1500, HOUSE = 1660, BETHANY = 1960;

  const SKIES = {
    first: { cols: [0x1a2248, 0x3a3a68, 0x7a6080, 0xc08a86, 0xe8b498], amb: [0.78, 0.72, 0.76] },
    morning: { cols: [0x5a86c4, 0x90b0d4, 0xd4dcd8, 0xece8d8, 0xf8f4e4], amb: [1.02, 1.0, 0.96] },
    road: { cols: [0x4a7ab8, 0x88a8cc, 0xd8d4c4, 0xf0e0c0, 0xfcecd0], amb: [1.04, 0.98, 0.9] },
    evening: { cols: [0x2a2c5a, 0x5a4a72, 0xb07070, 0xe0946c, 0xf8c078], amb: [0.9, 0.74, 0.68] },
    night: { cols: [0x04061a, 0x0a1030, 0x141c44, 0x1c264e, 0x262e56], amb: [0.4, 0.42, 0.6] },
    bethany: { cols: [0x3a5a9a, 0x7a96c4, 0xd8c8c0, 0xf8dcb4, 0xfff0d8], amb: [1.02, 0.96, 0.9] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n <= 8 ? 'first' : n <= 12 ? 'morning' : n <= 28 ? 'road' : n <= 32 ? 'evening' : n <= 49 ? 'night' : n <= 52 ? 'bethany' : 'morning');
  // where the two disciples are on the road, verse by verse
  const walkX = (n, v) => (n < 13 ? ROAD0 : n > 28 ? HOUSE - 60 : Math.round(lerp(ROAD0 + (n - 13) * 50, ROAD0 + (n - 12) * 50, clamp(v / 8, 0, 1))));
  const CAM = (n, v) => (n <= 8 || n === 12 ? 0 : n <= 11 ? 330 : n <= 28 ? walkX(n, v) - 200 : n <= 32 ? HOUSE - 260 : n === 33 ? 1200 : n <= 49 ? 330 : n <= 52 ? BETHANY - 240 : 260);

  const START = { magdalene: TOMB - 120, joanna: TOMB - 140, marymother: TOMB - 160, peter: ROOM, cleopas: ROAD0, disciple: ROAD0 - 20, jesus: ROAD0 - 60, a1: TOMB + 10, a2: TOMB + 50, jesusB: BETHANY, peterB: BETHANY - 50, cleopasB: BETHANY - 74, cleopasR: ROOM + 60 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    // the women at the tomb (24:1-8), and telling the apostles (24:9-11)
    if (n <= 8) {
      const base = n === 1 ? lerp(TOMB - 100, TOMB + 30, clamp(v / 5, 0, 1)) : n === 3 ? TOMB - 4 : TOMB + 40;
      ['magdalene', 'joanna', 'marymother'].forEach((w, i) => {
        const o = { x: Math.round(base + i * 18), dir: -1, hold: n <= 2 ? 'jar' : null, hand: n <= 2 ? [3, -15] : null, look: n === 2 ? 'ahead' : 'ahead' };
        if (n === 1) o.dir = 1;
        if (n === 3) Object.assign(o, { x: TOMB - 8 + i * 14, look: 'down' });
        if (n === 4) o.look = 'up';
        if (n === 5) Object.assign(o, { pose: 'kneel', look: 'down' });
        if (n === 6 || n === 7) Object.assign(o, { pose: 'kneel', look: 'up' });
        if (n === 8) Object.assign(o, { smile: true, hand: i === 0 ? [6, -18] : null });
        at[w] = o;
      });
      if (n >= 4) { at.a1 = { person: 'angel', x: TOMB + 4, dir: 1, hand: n === 6 ? [8, -16] : null }; at.a2 = { person: 'angel2', x: TOMB + 96, dir: -1, hand: n === 7 ? [8, -18] : null }; }
    }
    if (n >= 9 && n <= 11) {
      ['magdalene', 'joanna', 'marymother'].forEach((w, i) => (at[w] = { x: ROOM - 70 + i * 18, dir: 1, hand: i === 0 || n === 10 ? [8, -14] : null, smile: true }));
      at.peter = { x: ROOM + 10, dir: -1, look: n === 11 ? 'down' : 'ahead', pose: n === 11 ? 'sit' : 'stand' };
    }
    if (n === 12) at.peter = { x: v < 2.5 ? TOMB + 80 : TOMB + 12, dir: -1, pose: v < 2.5 ? 'walk' : 'reach', hand: v < 2.5 ? null : [8, -6], look: 'down', frame: s.now * 5 };
    // the road (24:13-28)
    if (n >= 13 && n <= 28) {
      const x = walkX(n, v), stop = n === 17 || n === 18 || n === 28;
      at.cleopas = { x, dir: 1, pose: stop ? 'stand' : 'walk', frame: s.now * 3, look: n === 17 || n === 21 ? 'down' : 'ahead', hand: n === 18 || n === 19 ? [8, -14] : null };
      at.disciple = { x: x - 18, dir: 1, pose: stop ? 'stand' : 'walk', frame: s.now * 3 + 1, look: n === 17 || n === 21 ? 'down' : 'ahead', hand: n === 22 || n === 23 ? [8, -14] : null };
      if (n >= 15) at.jesus = { x: n === 15 ? Math.round(lerp(x - 80, x - 40, clamp(v / 5, 0, 1))) : n === 28 ? x + 40 : x - 40, dir: n === 17 || n === 18 ? 1 : 1, pose: stop ? 'stand' : 'walk', frame: s.now * 3 + 2, hand: n === 17 || n >= 25 && n <= 27 ? [8, -14] : null };
      if (n === 17 || n === 18) { at.cleopas.dir = -1; at.disciple.dir = -1; at.disciple.x = x + 18; }
    }
    // Emmaus (24:29-32)
    if (n >= 29 && n <= 32) {
      at.cleopas = { x: n === 29 ? HOUSE - 50 : HOUSE + 34, dir: n === 29 ? 1 : -1, pose: n === 29 ? 'stand' : 'sit', hand: n === 29 ? [8, -12] : n === 32 ? [7, -16] : null, look: n === 31 ? 'up' : 'ahead', smile: n >= 31 };
      at.disciple = { x: n === 29 ? HOUSE - 70 : HOUSE - 34, dir: 1, pose: n === 29 ? 'stand' : 'sit', hand: n === 29 ? [8, -12] : n === 32 ? [7, -16] : null, look: n === 31 ? 'up' : 'ahead', smile: n >= 31 };
      if (n <= 30) at.jesus = { x: n === 29 ? HOUSE - 20 : HOUSE, dir: -1, pose: n === 30 ? 'sit' : 'stand', hand: n === 30 ? [5, -18] : null };
    }
    if (n === 33) { at.cleopas = { x: Math.round(lerp(1440, 1260, clamp(v / 5, 0, 1))), dir: -1, pose: 'walk', frame: s.now * 5 }; at.disciple = { x: Math.round(lerp(1460, 1280, clamp(v / 5, 0, 1))), dir: -1, pose: 'walk', frame: s.now * 5 + 1 }; }
    // the eleven (24:34-49)
    if (n >= 34 && n <= 49) {
      const near = n === 40 || n === 41;
      at.peter = { x: near ? ROOM - 4 : ROOM - 30, dir: 1, hand: n === 34 ? [7, -16] : n === 40 ? [8, -8] : null, pose: n === 37 ? 'kneel' : n === 41 ? 'raise' : n >= 43 && n <= 48 ? 'sit' : 'stand', look: n === 37 || n === 40 ? 'down' : 'ahead', smile: n === 34 || n === 41 };
      at.cleopasR = { person: 'cleopas', x: near ? ROOM + 30 : ROOM + 40, dir: -1, hand: n === 35 ? [7, -14] : n === 42 ? [7, -12] : null, hold: n === 42 ? 'jar' : null, pose: n === 37 ? 'kneel' : n === 41 ? 'raise' : n >= 44 && n <= 48 ? 'sit' : 'stand', smile: n >= 41 };
      if (n >= 36) at.jesus = { x: ROOM + 16, dir: n === 42 || n === 43 ? 1 : -1, hand: n === 38 || n === 39 || n === 40 ? [8, -12] : n === 43 ? [4, -18] : n === 43 ? [4, -18] : n === 46 ? [8, -20] : n >= 44 && n <= 48 ? [7, -16] : n === 49 ? [5, -22] : null, look: n === 40 ? 'down' : n === 49 ? 'up' : 'ahead' };
    }
    // Bethany (24:50-52), the temple (24:53)
    if (n >= 50 && n <= 52) {
      if (n <= 51) at.jesusB = { person: 'jesus', x: BETHANY, dir: -1, pose: 'raise', y: n === 51 ? Math.round(FEET - 14 - clamp(v / 6, 0, 1) * 150) : FEET - 14 };
      at.peterB = { person: 'peter', x: BETHANY - 50, dir: 1, pose: n === 52 ? 'kneel' : 'stand', look: 'up' };
      at.cleopasB = { person: 'cleopas', x: BETHANY - 74, dir: 1, pose: n === 52 ? 'kneel' : 'stand', look: 'up' };
    }
    if (n === 53) { at.peter = { x: TEMPLE + 20, dir: 1, pose: 'raise', look: 'up', smile: true }; at.magdalene = { x: TEMPLE - 6, dir: 1, pose: 'raise', look: 'up', smile: true }; }
    return at;
  }

  // the eleven, sitting in the room
  const ELEVEN = ['shem', 'ham', 'japheth', 'son', 'son2', 'jabal', 'jubal', 'enos', 'cainan'];
  const elevenX = (i) => (i < 5 ? ROOM - 150 + i * 18 : ROOM + 60 + (i - 5) * 18);
  function eleven(f, t, n) {
    const P = f.at(1);
    ELEVEN.forEach((w, i) => {
      const o = { who: w, figure: 'crowd', dir: i % 2 ? -1 : 1, pose: n === 37 ? 'kneel' : n === 36 || n >= 43 ? 'sit' : i % 3 ? 'sit' : 'stand', look: n === 37 ? 'down' : n === 36 || n === 49 ? 'up' : 'ahead', smile: n === 41 || n === 34 || n === 43 };
      if (n === 11 && i % 2) o.dir = 1;
      D.person(P, elevenX(i), FEET - (i % 2) * 3, o);
    });
  }

  function paintTomb(k) {
    const L = k.layer(150, 70);
    for (let x = 0; x < 150; x++) { const top = Math.round(10 + 8 * Math.sin(x * 0.05) + vnoise(x * 0.1, 0, 1201) * 8); for (let y = top; y < 70; y++) L.put(x, y, y < top + 2 ? PAL.stone[0] : vnoise(x * 0.1, y * 0.1, 1202) > 0.6 ? PAL.stone[2] : PAL.stone[1]); }
    L.ellipse(60, 52, 12, 18, (x, y) => (y > 46 ? 0x1c1418 : 0x2a2024));
    L.rect(48, 52, 24, 18, 0x1c1418);
    return L;
  }

  function paintRoom(k) {
    const W = 290, H = 90, L = k.layer(W, H);
    L.rect(0, 10, W, H - 10, (x, y) => (y > H - 4 ? PAL.wood[2] : h2(x, y) < 0.03 ? PAL.stone[3] : (y >> 3) % 2 && (x + 4 * (y >> 3)) % 16 === 0 ? 0x8a7a68 : 0xa8967e));
    L.rect(0, 4, W, 6, PAL.stone[2]);
    L.rect(0, 10, 6, H - 10, PAL.stone[1]); L.rect(W - 6, 10, 6, H - 10, PAL.stone[1]);
    L.rect(40, 24, 10, 16, 0x24202c); L.rect(240, 24, 10, 16, 0x24202c);
    return L;
  }

  function paintCity(k) {
    const W = 460, H = 60, L = k.layer(W, H);
    for (let x = 0; x < W; x++) for (let y = 30; y < H; y++) L.put(x, y, y === 30 ? 0xd8ccb0 : (x + (y >> 2) * 5) % 11 === 0 ? 0xb8a88c : 0xc8b898);
    for (let i = 0; i < 8; i++) { const x = 20 + i * 56, w = 16 + (i % 3) * 8, h = 10 + (i % 4) * 7; L.rect(x, 30 - h, w, h, (px, py) => (px > x + w - 3 ? 0xb8a88c : 0xd8ccb0)); }
    // the temple, gold-roofed
    L.rect(300, 0, 70, 30, (x, y) => (y < 4 ? PAL.honey[2] : x % 10 < 2 ? 0xc8b898 : 0xe8e0cc));
    return L;
  }

  function paintHouse(k) {
    const W = 140, H = 60, L = k.layer(W, H);
    L.rect(6, 12, W - 12, H - 12, (x, y) => (y > H - 4 ? PAL.wood[2] : h2(x, y) < 0.04 ? PAL.terra[3] : 0x8a6a52));
    L.rect(0, 6, W, 6, (x, y) => (y < 8 ? PAL.wood[1] : PAL.wood[3]));
    L.rect(0, 12, 6, H - 12, PAL.terra[1]); L.rect(W - 6, 12, 6, H - 12, PAL.terra[1]);
    L.rect(60, 22, 12, 10, 0x3a2a3a);
    return L;
  }

  D.scene({
    id: 'emmaus',
    textArea: 'top',
    verses: {
      '24:1': 'Very early on the first day of the week, the women come into the garden with the spices they had prepared.',
      '24:2': 'The great round stone is rolled away from the tomb.',
      '24:3': 'They go in, and the body of the Lord Jesus is not there.',
      '24:4': 'As they wonder, two men in shining garments stand by them.',
      '24:5': 'Afraid, they bow their faces to the earth: why seek ye the living among the dead?',
      '24:6': 'He is not here, but is risen: remember how he spake unto you in Galilee.',
      '24:7': 'The Son of man must be crucified, and the third day rise again. Three crosses stand faint on a far hill.',
      '24:8': 'And they remember his words.',
      '24:9': 'Morning in Jerusalem. They come back and tell the eleven, gathered in the upper room.',
      '24:10': 'Mary Magdalene, and Joanna, and Mary the mother of James, and the others with them.',
      '24:11': 'Their words seem to them idle tales; Peter sits with his head down.',
      '24:12': 'Then Peter runs to the tomb, stoops down, and sees the linen clothes laid by themselves.',
      '24:13': 'The same day two of them walk out on the road to Emmaus, threescore furlongs.',
      '24:14': 'They talk together of all these things.',
      '24:15': 'Jesus himself draws near and goes with them.',
      '24:16': 'But their eyes are holden, that they should not know him.',
      '24:17': 'What manner of communications are these? They stand still, looking sad.',
      '24:18': 'Cleopas answers: art thou only a stranger in Jerusalem?',
      '24:19': 'Concerning Jesus of Nazareth, a prophet mighty in deed and word.',
      '24:20': 'How the chief priests and our rulers delivered him, and crucified him.',
      '24:21': 'But we trusted it had been he which should have redeemed Israel; this is the third day.',
      '24:22': 'Certain women of our company were early at the sepulchre.',
      '24:23': 'They found not his body, and saw a vision of angels, which said he was alive.',
      '24:24': 'Some of us went and found it even so: but him they saw not.',
      '24:25': 'O fools, and slow of heart to believe all that the prophets have spoken.',
      '24:26': 'Ought not Christ to have suffered these things, and to enter into his glory?',
      '24:27': 'Beginning at Moses and all the prophets, he expounds to them the scriptures.',
      '24:28': 'They draw near the village, and he makes as though he would go further.',
      '24:29': 'Evening. They constrain him: abide with us, for the day is far spent.',
      '24:30': 'At the table he takes bread, and blesses it, and breaks it, and gives to them.',
      '24:31': 'Their eyes are opened and they know him; and he vanishes out of their sight.',
      '24:32': 'Did not our heart burn within us while he talked with us by the way?',
      '24:33': 'They rise the same hour and hurry back by night to Jerusalem.',
      '24:34': 'They find the eleven gathered: the Lord is risen indeed, and hath appeared to Simon.',
      '24:35': 'And they tell how he was known of them in breaking of bread.',
      '24:36': 'As they speak, Jesus himself stands in the midst of them: peace be unto you.',
      '24:37': 'They are terrified, and suppose they have seen a spirit.',
      '24:38': 'Why are ye troubled?',
      '24:39': 'Behold my hands and my feet, that it is I myself.',
      '24:40': 'He shews them his hands and his feet.',
      '24:41': 'They believe not for joy, and wonder: have ye here any meat?',
      '24:42': 'They give him a piece of broiled fish, and of an honeycomb.',
      '24:43': 'And he takes it, and eats before them.',
      '24:44': 'All things must be fulfilled, written in the law of Moses, the prophets and the psalms.',
      '24:45': 'Then he opens their understanding of the scriptures.',
      '24:46': 'Thus it behoved Christ to suffer, and to rise from the dead the third day.',
      '24:47': 'Repentance and remission of sins preached in his name among all nations, beginning at Jerusalem.',
      '24:48': 'And ye are witnesses of these things.',
      '24:49': 'Tarry in the city until ye be endued with power from on high.',
      '24:50': 'Dawn on the hill at Bethany. He lifts up his hands and blesses them.',
      '24:51': 'While he blesses them he is parted from them, and carried up into heaven.',
      '24:52': 'They worship him, and go back to Jerusalem with great joy.',
      '24:53': 'And they are continually in the temple, praising and blessing God. Amen.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'dry', HORIZON - 4, HORIZON, {
        seed: 1203,
        color(x, wy, d, n) {
          if (d < 1) return PAL.sand[0];
          // the road: a pale worn band from the city to Emmaus
          if (x > ROAD0 - 40 && x < HOUSE + 20 && Math.abs(wy - FEET - 2) < 5) return h2(x, wy) < 0.15 ? 0xd8c8a4 : 0xe4d8b8;
          return h2(x, wy) < 0.05 ? PAL.green[4] : h2(x + 7, wy) < 0.04 ? PAL.stone[2] : n > 0.55 ? PAL.green[2] : n > 0.3 ? 0xb8a878 : PAL.green[3];
        },
      });
      const hills = k.layer(1400, 40);
      for (let x = 0; x < 1400; x++) { const h = 8 + Math.round(18 * Math.abs(Math.sin(x * 0.008 + 0.3)) + 6 * vnoise(x * 0.04, 0, 1204)); for (let y = 40 - h; y < 40; y++) hills.put(x, y, y < 40 - h + 2 ? 0xb0b890 : vnoise(x * 0.1, y * 0.2, 1205) > 0.6 ? 0x8a9a70 : 0x9aa880); }
      const olives = [0, 1, 2, 3, 4, 5].map((i) => D.paintTree(k, 'olive', 1210 + i, 0.75 + (i % 3) * 0.12));
      return { ground, hills, olives, tomb: paintTomb(k), room: paintRoom(k), city: paintCity(k), house: paintHouse(k), stars: D.makeStars(300, 900, 160), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), v = s.vt, sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n, v), n >= 13 && n <= 28 ? 3 : 4));
      f.haze = 0.08;
      const [sx, sy] = s.track('sun', sky === 'first' ? [-20, 160] : sky === 'evening' ? [1900, 160] : sky === 'bethany' ? [2100, 150] : [900, 40], 3);
      if (night < 0.45) D.drawSun(f, sx, sy);
      D.drawStars(f, t, A.stars, night);

      f.layer(A.hills, 0.4, { y: HORIZON - 38 });
      f.layer(A.city, 0.75, { x: 220, y: HORIZON - 56 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });
      // olive trees: in the garden, along the road, on the hill of Bethany
      [40, 280, 900, 1180, 1420, 2060].forEach((x, i) => f.layer(A.olives[i], 1, { x: x - A.olives[i].w / 2, y: FEET - A.olives[i].h + 4 }));
      f.layer(A.tomb, 1, { x: TOMB - 30, y: FEET - 68 });
      f.layer(A.room, 1, { x: ROOM - 165, y: FEET - 88 });
      f.layer(A.house, 1, { x: HOUSE - 80, y: FEET - 58 });
      const P = f.at(1);
      // the round stone, rolled away
      P.ellipse(TOMB + 134, FEET - 15, 15, 15, (x, y) => { const r = Math.hypot(x - TOMB - 134, y - FEET + 15); return r > 13.5 ? 0x4a4048 : r < 4 ? PAL.stone[3] : x > TOMB + 138 ? 0x8a7e78 : 0xa89c90; });
      // the hill at Bethany
      P.ellipse(BETHANY - 30, FEET + 6, 150, 26, (x, y) => (y < FEET - 17 ? 0xa8b878 : h2(x, y) < 0.06 ? PAL.green[4] : 0x8aa060));
      // the linen clothes (24:12)
      if (n === 12 || n === 3) P.rect(TOMB + 22, FEET - 4, 10, 3, PAL.cream);
      // the table and the bread at Emmaus (24:30-32), the bread broken (24:30)
      if (n >= 30 && n <= 32) { P.rect(HOUSE - 30, FEET - 8, 60, 2, PAL.wood[1]); P.rect(HOUSE - 28, FEET - 6, 2, 6, PAL.wood[2]); P.rect(HOUSE + 26, FEET - 6, 2, 6, PAL.wood[2]); P.ellipse(HOUSE - 6, FEET - 10, 3, 1, PAL.sand[0]); P.ellipse(HOUSE + 6, FEET - 10, 3, 1, PAL.sand[0]); }
      // the fish and the honeycomb (24:42-43)
      if (n === 42) { P.ellipse(ROOM + 30, FEET - 10, 4, 1, PAL.stone[1]); P.rect(ROOM + 36, FEET - 11, 4, 3, PAL.honey[2]); }
      if (n >= 34 && n <= 49 || n >= 9 && n <= 11) eleven(f, t, n);
      // the cloud that takes him up (24:51)
      if (n === 51) { const C = f.at(1, { reveal: clamp((v - 3) / 3, 0, 1) }); C.ellipse(BETHANY, Math.round(FEET - 30 - clamp(v / 6, 0, 1) * 150), 30, 8, PAL.cream); }
      // the temple porch (24:53)
      if (n === 53) { const T = f.at(1); for (const cx of [TEMPLE - 40, TEMPLE + 50]) T.rect(cx - 4, FEET - 50, 8, 50, (x, y) => (x > cx + 1 ? PAL.stone[2] : PAL.cream)); T.rect(TEMPLE - 50, FEET - 56, 110, 6, PAL.honey[2]); }

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET, walk: () => (n === 12 ? { pace: 90, max: 3 } : n === 1 ? { pace: 40, max: 5 } : {}) });

      // lights: the shining men (24:4-7), the lamp of the upper room, the house at Emmaus, the risen Lord
      if (n >= 4 && n <= 8) { f.light(TOMB + 4, FEET - 16, 30, 0.9, 1); f.light(TOMB + 96, FEET - 16, 30, 0.9, 1); }
      if (n >= 34 && n <= 49 || n === 9 && night > 0.3) { P.glow(ROOM - 20, FEET - 60, [1, 0.7, 0.34], 0.8); f.light(ROOM - 20, FEET - 40, 110, 0.8, 1); }
      if (n >= 29 && n <= 32) { P.glow(HOUSE + 20, FEET - 40, [1, 0.66, 0.3], 0.7); f.light(HOUSE, FEET - 20, 80, 0.7, 1); }
      const lord = s.track('lord', n === 36 || n === 49 || n >= 50 && n <= 51 || n === 31 ? 1 : n >= 37 && n <= 48 ? 0.5 : 0, 1.5);
      if (lord > 0.01) f.light(n >= 50 ? BETHANY : n === 31 ? HOUSE : ROOM + 16, n === 51 ? FEET - 30 - clamp(v / 6, 0, 1) * 150 : FEET - 16, 50, lord * 0.8, 1);
      if (n === 39 || n === 40) { const hy = n === 39 ? FEET - 22 : FEET - 2; for (const dx of [-6, 8]) { P.glow(ROOM + 16 + dx, hy, [1, 0.9, 0.7], 0.9); f.light(ROOM + 16 + dx, hy, 14, 0.9, 1); } }
      if (n === 45) for (const x of [ROOM - 30, ROOM + 60, ...ELEVEN.map((w, i) => elevenX(i))]) { P.glow(x, FEET - 34, [1, 0.92, 0.6], 0.9); f.light(x, FEET - 30, 12, 0.7, 1); }
      if (n === 32) { f.light(HOUSE + 34, FEET - 14, 18, 0.6, 1); f.light(HOUSE - 34, FEET - 14, 18, 0.6, 1); }

      // what they speak of on the road, faint over it (24:19-24, 24:27), and the crosses (24:7)
      const kind = { 7: 'crosses', 19: 'teach', 20: 'crosses', 21: 'dawn', 22: 'women', 23: 'angels', 24: 'empty', 27: 'prophets', 44: 'prophets', 46: 'risen', 47: 'nations' }[n];
      const vis = s.track('vis', kind ? 1 : 0, 1.2);
      if (vis > 0.01 && kind) {
        const V = f.at(0.04, { sky: true, reveal: vis * 0.55 }), gy = 110, cx = 240;
        V.ellipse(cx, gy + 2, 110, 3, (x, y) => (y <= gy ? 0xf0e6d4 : 0xd0c4b0));
        const who = (w, x, o) => D.person(V, x, gy, Object.assign({ who: w, figure: 'vision', dir: 1 }, o));
        if (kind === 'crosses') { V.ellipse(cx, gy, 60, 10, 0xb0a890); for (const dx of [-30, 0, 30]) { V.rect(cx + dx - 1, gy - 34 - (dx ? 0 : 6), 2, 30 + (dx ? 0 : 6), 0x5a4a3a); V.rect(cx + dx - 7, gy - 28 - (dx ? 0 : 6), 14, 2, 0x5a4a3a); } }
        if (kind === 'teach') { who('jesus', cx - 40, { hand: [8, -16] }); for (let i = 0; i < 5; i++) who(ELEVEN[i], cx + i * 18, { pose: 'sit', dir: -1 }); }
        if (kind === 'dawn') { V.ellipse(cx, gy - 4, 14, 14, PAL.honey[1]); V.rect(cx - 20, gy - 1, 40, 2, 0xf0e6d4); }
        if (kind === 'women') ['magdalene', 'joanna', 'marymother'].forEach((w, i) => who(w, cx - 30 + i * 20, { hold: 'jar', hand: [3, -15] }));
        if (kind === 'angels') { who('angel', cx - 20, { hand: [8, -16] }); who('angel2', cx + 20, { dir: -1 }); }
        if (kind === 'empty') { V.ellipse(cx, gy - 12, 12, 16, 0x2a2024); V.rect(cx - 6, gy - 4, 10, 3, PAL.cream); who('peter', cx - 40, { look: 'down' }); }
        if (kind === 'prophets') { who('moses', cx - 50, { old: true, hold: 'staff', hand: [3, -13] }); V.rect(cx - 36, gy - 24, 8, 12, PAL.stone[1]); for (let i = 0; i < 3; i++) who(['noah', 'enoch', 'methuselah'][i], cx + i * 26, { old: true, dir: -1, hand: [6, -12] }); }
        if (kind === 'risen') { V.ellipse(cx, gy - 6, 18, 18, PAL.honey[1]); V.ellipse(cx - 40, gy - 12, 12, 16, 0x2a2024); for (const dx of [40, 60, 80]) { V.rect(cx + dx - 1, gy - 24, 2, 24, 0x5a4a3a); V.rect(cx + dx - 5, gy - 20, 10, 2, 0x5a4a3a); } }
        if (kind === 'nations') for (let i = 0; i < 10; i++) who(['egyptian', 'son', 'daughter', 'abimelech', 'phichol', 'hagar', 'ishmael', 'daughter2', 'reuel', 'zipporah'][i], cx - 100 + i * 22, { dir: i % 2 ? 1 : -1, smile: true });
      }
      A.n = n; A.lord = lord;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // he vanishes out of their sight (24:31)
      if (n === 31) for (let i = 0; i < 30; i++) { const k = (t * 0.3 + h2(i, 1)) % 1; f.add(f.sx(HOUSE + (h2(i, 2) - 0.5) * 20, 1), FEET - 20 - k * 60, 0.5 * (1 - k), 0.46 * (1 - k), 0.3 * (1 - k)); }
      // light from heaven at the ascension (24:51)
      if (n === 51) for (let i = 0; i < 50; i++) { const k = (t * 0.25 + h2(i, 3)) % 1; f.add(f.sx(BETHANY + (h2(i, 4) - 0.5) * 80, 1), k * FEET, 0.4 * (1 - k * 0.5), 0.38 * (1 - k * 0.5), 0.28 * (1 - k * 0.5)); }
    },
  });
})(globalThis.Diorama);
