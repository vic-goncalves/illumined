// Exodus 5. Moses and Aaron stand in the court below Pharaoh's window: let my people go. Who is the
// LORD, that I should obey him? Get back to your burdens. That day he commands the taskmasters: give
// them no more straw, but the same tale of bricks. The people scatter over all the reaped fields of Egypt
// gathering stubble instead of straw; the taskmasters hurry them, and the Hebrew officers are beaten. The
// officers cry to Pharaoh and are sent away: you are idle. They meet Moses and Aaron in the way and
// curse them. At night Moses turns to the LORD: why have you brought evil on this people?
// Its own: looking up and looking down. Moses and Aaron small in a court under a high painted balcony
// where Pharaoh leans out; then a wide reaped field at dusk, the people scattered over it, bent to the stubble.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 9 || (n >= 15 && n <= 18) ? 'court' : 'field');

  const SKIES = {
    day: { cols: [0x6a9cd8, 0x98bce0, 0xdce6e4, 0xf4f0e0, 0xfcfaf0], amb: [1.1, 1.06, 0.98] },
    dust: { cols: [0x9aa0b0, 0xc8b8a4, 0xe8c8a0, 0xf4cc94, 0xfad8a4], amb: [1.08, 0.96, 0.82] },
    evening: { cols: [0x404c8e, 0x806c9a, 0xd8887a, 0xf0a46c, 0xfcc484], amb: [0.96, 0.8, 0.7] },
    night: { cols: [0x070a1e, 0x0e1434, 0x182048, 0x222c56, 0x2c3660], amb: [0.46, 0.46, 0.62] },
  };
  const skyName = (n) => (n <= 9 ? 'day' : n <= 14 ? 'dust' : n <= 18 ? 'day' : n <= 21 ? 'evening' : 'night');

  // ================================================================ the court under the window (5:1-9, 15-18)
  const WIN = [290, 46, 150, 60], COURT = 250;
  function paintCourt(k) {
    const L = k.layer(480, 270);
    for (let x = 0; x < 480; x++) for (let y = 0; y < COURT; y++) {
      let c = (x + y) % 23 === 0 ? 0xe0d2b8 : 0xf0e6d4;
      if (x > 240) c = y < 14 ? ((x >> 3) % 2 ? 0x2a4a8a : 0xd8b048) : (x + y) % 19 === 0 ? 0xe4d6bc : 0xf6eedc; // the palace front
      if (x > 240 && Math.abs(Math.sin(x / 7)) < 0.25 && y > 140 && y < 180) c = 0xc84a3a; // painted captives' frieze
      if (x > 236 && x < 242) c = 0xc8b8a0;
      L.put(x, y, c);
    }
    // the window of appearances: a projecting balcony with a cushioned sill
    const [wx, wy, ww, wh] = WIN;
    L.rect(wx - 6, wy - 8, ww + 12, wh + 16, (x, y) => (y < wy - 4 ? 0x2a4a8a : y > wy + wh + 2 ? 0xd8b048 : 0xc84a3a));
    L.rect(wx, wy, ww, wh, 0x2a1e20);
    L.rect(wx - 10, wy + wh + 6, ww + 20, 6, (x) => ((x >> 2) % 2 ? 0xd8b048 : 0x2a4a8a));
    D.paintLand(L, { top: 0, line: COURT, seed: 831, cols: [0xd8c8a8, 0xccb894, 0xbca480, 0xa88e6c] });
    return L;
  }
  function court(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 120, 26, { r: 11, halo: 70 });
    f.layer(A.courtL, 1);
    const P = f.at(1);
    // Pharaoh leaning out of the window, head and shoulders (5:1-9, 15-18)
    const [wx, wy, ww, wh] = WIN;
    D.person(D.scaled(P, wx + 76, wy + wh + 36, 3), wx + 76, wy + wh + 36, { who: 'newking', figure: 'pharaoh', dir: -1, look: 'down', hand: n === 2 || n === 17 ? [8, -16] : n === 4 || n === 18 || n === 8 ? [9, -10] : n === 9 ? [3, -24] : n >= 6 && n <= 7 ? [6, -20] : null });
    P.rect(wx - 10, wy + wh + 6, ww + 20, 40, (x, y) => (y < wy + wh + 12 ? ((x >> 2) % 2 ? 0xd8b048 : 0x2a4a8a) : 0xf6eedc));
    const at = {};
    if (n <= 9) {
      at.moses = { person: 'moses', x: 150, dir: 1, scale: 3, y: COURT + 6, look: 'up', hold: 'staff', hand: n === 3 ? [6, -20] : null };
      at.aaron = { person: 'aaron', x: 180, dir: 1, scale: 3, y: COURT + 12, look: 'up', hand: n === 1 ? [7, -22] : n === 3 ? [8, -16] : null };
      if (n >= 6) for (let i = 0; i < 3; i++) at[`tm${i}`] = { person: 'taskmaster', x: 260 + i * 30, dir: -1, scale: 3, y: COURT + 8 + (i % 2) * 6, look: 'up', hold: 'staff', pose: n === 6 || n === 9 ? 'kneel' : 'stand' };
      if (n >= 6) { delete at.moses; delete at.aaron; }
    } else {
      for (let i = 0; i < 4; i++) at[`o${i}`] = { person: ['son', 'jubal', 'cainan', 'jabal'][i], x: 160 + i * 30, dir: 1, scale: 3, y: COURT + 6 + (i % 2) * 6, look: 'up', pose: n === 15 || n === 16 ? 'kneel' : 'stand', hand: n === 15 && i === 0 ? [6, -20] : n === 16 && i === 1 ? [7, -16] : null };
    }
    D.drawCast(f, s, A.cMem, at, Object.fromEntries(Object.keys(at).map((k) => [k, k.startsWith('tm') ? 480 : at[k].x])), { walk: () => ({ pace: 50, max: 3 }), wind: 0.3 });
    A.where = 'court';
  }

  // ================================================================ the stubble fields (5:10-14, 19-23)
  function paintField(k) {
    const L = k.layer(520, 270);
    D.paintRange(L, { ridge: (x) => 120 + Math.sin(x / 80) * 4, cols: [0xd8c4a4, 0xc4ac8c, 0xb09474, 0x9a7e62], foot: 0xe8d4b8, grain: 30, seed: 841 });
    D.paintLand(L, { top: 0, line: 130, seed: 842, cols: [0xd8c08c, 0xc8aa78, 0xb89464, 0xa47e52, 0x8c6844],
      over: (x, y) => { const z = (y - 130) / 140; if ((x + Math.floor(y * 1.3)) % Math.max(2, Math.round(3 + z * 6)) === 0) return bayer(x, y) < 0.5 ? 0xe8d098 : 0xa48450; return null; } });
    // the brick stacks drying at the field's edge
    for (let i = 0; i < 4; i++) { const x = 360 + i * 30, by = 200 - i * 3; for (let r = 0; r < 5; r++) for (let b = 0; b < 4 - (r >> 1); b++) L.rect(x + b * 7 + (r % 2) * 3, by - r * 4, 6, 3, (xx, yy) => (yy === by - r * 4 ? 0xb87a54 : 0x8a5638)); }
    return L;
  }
  function field(f, s, A, t, v, n, night) {
    f.camera(0);
    if (n <= 21) D.shine(f, n <= 14 ? 300 : 420, n <= 14 ? 40 : 120, { r: 12, halo: 80 }); else { D.overcast(f); D.moon(f, 400, 30, 0.4, 6); }
    D.drawStars(f, t, A.stars, night);
    f.layer(A.fieldL, 1, { x: -20, y: 0 });
    const P = f.at(1);
    // the people scattered over the stubble, bent, gathering (5:12-13)
    if (n >= 11 && n <= 14) for (let i = 0; i < 18; i++) { const x = 20 + Math.round(h2(i, 1) * 320), y = 150 + Math.round(h2(i, 2) * 100), sc = y > 210 ? 2 : 1; D.person(sc > 1 ? D.scaled(P, x, y, 2) : P, x, y, { who: ['son', 'jubal', 'cainan', 'wife', 'daughter', 'son2'][i % 6], figure: 'crowd', dir: i % 2 ? 1 : -1, pose: (t * 0.6 + i) % 4 < 3 ? 'work' : 'stand', frame: t * 2 + i, hold: i % 3 === 0 ? 'sack' : undefined }); }
    const at = {};
    if (n === 10 || n === 13 || n === 14) at.tm = { person: 'taskmaster', x: n === 10 ? 280 : 300, dir: -1, scale: 3, y: 250, hold: 'staff', hand: n === 13 ? [8, -16] : n === 14 ? [4, -26] : [8, -14] };
    // the officer beaten (5:14)
    if (n === 14) at.officer = { person: 'jabal', x: 250, dir: 1, scale: 3, y: 254, pose: 'kneel', look: 'down', hand: [2, -18] };
    // in the way: the officers meet Moses and Aaron (5:19-21)
    if (n >= 19 && n <= 21) { at.moses = { person: 'moses', x: 140, dir: 1, scale: 3, y: 250, hold: 'staff', look: n === 21 ? 'down' : 'ahead' }; at.aaron = { person: 'aaron', x: 170, dir: 1, scale: 3, y: 256 }; for (let i = 0; i < 3; i++) at[`o${i}`] = { person: ['son', 'jubal', 'cainan'][i], x: 260 + i * 28, dir: -1, scale: 3, y: 248 + (i % 2) * 8, hand: n === 21 ? (i === 0 ? [8, -16] : i === 1 ? [6, -22] : null) : n === 19 && i === 1 ? [2, -20] : null, look: n === 19 ? 'down' : 'ahead' }; if (n === 21) { at.aaron.dir = -1; at.moses.pose = 'stand'; } }
    // Moses alone in the night (5:22-23)
    if (n >= 22) at.moses = { person: 'moses', x: 220, dir: 1, scale: 3, y: 250, pose: 'kneel', look: 'up', hand: n === 22 ? [6, -22] : [8, -14] };
    D.drawCast(f, s, A.fMem, at, Object.fromEntries(Object.keys(at).map((k) => [k, at[k].x])), { walk: () => ({ pace: 40, max: 3 }), wind: 0.6 });
    if (n >= 22) f.light(220, 220, 70, 0.4, 1);
    A.where = 'field'; A.dusty = n >= 11 && n <= 14;
  }

  D.scene({
    id: 'straw',
    textArea: 'top',
    verses: {
      '5:1': 'The court below Pharaoh’s window. Moses and Aaron say: thus says the LORD God of Israel, let my people go, that they may hold a feast to me in the wilderness.',
      '5:2': 'Pharaoh leans out: who is the LORD, that I should obey his voice? I know not the LORD, and I will not let Israel go.',
      '5:3': 'The God of the Hebrews has met with us; let us go three days into the desert and sacrifice, lest he fall on us.',
      '5:4': 'Why do you take the people from their work? Get back to your burdens.',
      '5:5': 'The people of the land are many now, and you make them rest from their burdens.',
      '5:6': 'That same day Pharaoh commands the taskmasters and officers, bowing below him:',
      '5:7': 'give the people no more straw to make brick; let them go and gather straw for themselves.',
      '5:8': 'The tale of bricks shall be the same; they are idle, and so they cry, let us go and sacrifice.',
      '5:9': 'Lay more work on the men, so they have no time for lying words.',
      '5:10': 'The reaped fields. The taskmasters go out and tell the people: Pharaoh says, I will not give you straw.',
      '5:11': 'Go, get straw where you can find it; your work shall not be lessened at all.',
      '5:12': 'The people scatter over all the land of Egypt to gather stubble instead of straw.',
      '5:13': 'The taskmasters hurry them: fulfil your daily task, as when there was straw.',
      '5:14': 'The Hebrew officers set over them are beaten: why have you not fulfilled your task?',
      '5:15': 'The officers come and cry to Pharaoh under his window: why do you deal so with your servants?',
      '5:16': 'There is no straw, and they say, make brick; your servants are beaten, but the fault is in your own people.',
      '5:17': 'You are idle, idle; that is why you say, let us go and sacrifice to the LORD.',
      '5:18': 'Go and work; no straw shall be given you, yet you shall deliver the tale of bricks.',
      '5:19': 'Evening. The officers see they are in trouble.',
      '5:20': 'They meet Moses and Aaron standing in the way as they come out from Pharaoh.',
      '5:21': 'The LORD look on you and judge: you have made us stink before Pharaoh and put a sword in their hand to kill us.',
      '5:22': 'Night. Moses turns to the LORD alone among the brick stacks: Lord, why have you brought evil on this people? Why did you send me?',
      '5:23': 'Since I came to Pharaoh to speak in your name, he has done evil to this people, and you have not delivered them at all.',
    },

    setup(k) {
      return { courtL: paintCourt(k), cMem: {}, fieldL: paintField(k), fMem: {}, stars: D.makeStars(200, 480, 120) };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      const { night } = D.daylight(f, s, SKIES, skyName(n), where === 'court' ? 20 : 130, 3);
      f.haze = 0.09; f.wash = 0.65;
      if (where === 'court') court(f, s, A, t, v, n); else field(f, s, A, t, v, n, night);
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'field' && A.dusty) D.haze(f, t, 130, 210, 0xfff0c8, 0.5, 0.06);
    },
  });
})(globalThis.Diorama);
