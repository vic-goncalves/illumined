// Exodus 4. Still on Horeb before the burning bush, Moses says: they will not believe me. What is that in
// your hand? A rod. Cast it down: it is a serpent, and he flees; take it by the tail: it is a rod. Put
// your hand in your bosom: it comes out leprous, white as snow; again, and it is whole. I am not
// eloquent. Who made man's mouth? Aaron your brother shall speak for you. He goes back to Jethro in
// Midian, sets his wife and sons on an ass and turns toward Egypt with the rod of God in his hand. At the
// lodging place by night the LORD meets him and seeks to kill him, and Zipporah takes a flint and
// circumcises her son. Aaron meets him at the mount of God and kisses him; in Egypt they gather the
// elders, Aaron speaks, the signs are done, and the people believe and bow their heads and worship.
// Its own: a man and his hands. Close behind Moses on the granite of Horeb, the bush only a light above
// him, and the signs happen at his feet and in his hands; then lamps among the elders' houses in Goshen.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 17 || n === 27 || n === 28 ? 'horeb' : n <= 23 ? 'midian' : n <= 26 ? 'inn' : 'goshen');

  const SKIES = {
    horeb: { cols: [0x5a6a9a, 0x8a8aa8, 0xc8a898, 0xdcb898, 0xe8c8a8], amb: [0.9, 0.84, 0.82] },
    meet: { cols: [0x7aa4d4, 0xaac4dc, 0xe0dcd0, 0xf0e4d0, 0xf8ecdc], amb: [1.04, 1.0, 0.96] },
    midian: { cols: [0x7a9ad0, 0xa8b8d4, 0xe8d0c0, 0xf4d8c0, 0xfae4cc], amb: [1.06, 0.98, 0.92] },
    night: { cols: [0x070a1e, 0x0e1434, 0x182048, 0x222c56, 0x2c3660], amb: [0.46, 0.46, 0.62] },
    goshen: { cols: [0x1e2452, 0x3a3060, 0x6a3a58, 0x9a4a4a, 0xb85e46], amb: [0.62, 0.56, 0.62] },
  };
  const skyName = (n) => (n <= 17 ? 'horeb' : n === 27 || n === 28 ? 'meet' : n <= 23 ? 'midian' : n <= 26 ? 'night' : 'goshen');

  // ================================================================ Horeb (4:1-17, 27-28)
  const MOSES = [170, 252], BUSH = [360, 92];
  function paintHoreb(k) {
    const L = k.layer(520, 270);
    // the granite slope rising to the right, cracked into great blocks
    for (let x = 0; x < 520; x++) {
      const top = 150 - Math.max(0, x - 120) * 0.42 + vnoise(x / 30, 1, 801) * 14;
      for (let y = Math.floor(top); y < 270; y++) {
        const n = vnoise(x / 22, y / 16, 802) * 0.8 + bayer(x, y) * 0.5 + (y - top) / 300;
        let c = [0xc89a8a, 0xa87a70, 0x8a5e58, 0x6a4646][clamp(Math.floor(n * 1.8), 0, 3)];
        if (Math.abs(Math.sin(x / 31 + y / 47 + vnoise(x / 50, y / 50, 803) * 3)) < 0.03) c = 0x4a3232;
        if (y - top < 2) c = 0xe8c0b0;
        L.put(x, y, c);
      }
    }
    // the bush on its ledge above
    for (let i = 0; i < 40; i++) { const x = BUSH[0] - 14 + h2(i, 1) * 28, y = BUSH[1] + 4 - h2(i, 2) * 18; L.line(BUSH[0], BUSH[1] + 6, x, y, 0x4a3a2a, 1); }
    D.paintLand(L, { top: 0, line: 236, seed: 804, cols: [0xa88070, 0x946c5e, 0x7e5a4e, 0x684840], marks: [['stone', 14, [0xd8b0a0, 0x9a7468, 0x5a3e3a]]] });
    return L;
  }
  // the rod on the ground, or a serpent there (4:2-4)
  function rodOrSerpent(P, x, y, serpent, t) {
    const S = D.scaled(P.as(serpent ? 'serpent' : 'rod'), x, y, 3);
    if (!serpent) { for (let i = 0; i < 22; i++) { S.put(x - 11 + i, y, i < 2 ? 0xf0d8a0 : 0x3a2418); S.put(x - 11 + i, y - 1, i % 4 === 0 ? 0xd8b080 : 0x5a3a24); } return; }
    for (let i = 0; i < 24; i++) { const yy = y + Math.round(Math.sin(i / 3 + t * 4) * 2); S.put(x - 12 + i, yy, i > 20 ? 0x5a6a2a : (i % 3 ? 0x8a8a3a : 0x6a7a30)); if (i === 23) { S.put(x + 12, yy - 1, 0x5a6a2a); S.put(x + 13, yy - 1, 0xd83a2a); } }
  }
  function horeb(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    f.layer(A.horebL, 1, { x: -20, y: 0 });
    const P = f.at(1);
    const meeting = n === 27 || n === 28;
    // the bush's light above (4:1-17); gone when Aaron comes (4:27)
    if (!meeting) { D.fire(P.as('bush'), t, BUSH[0], BUSH[1] + 6, 10, 22, 1); f.light(BUSH[0], BUSH[1] - 4, 220, 0.9, 1); }
    // the signs at his feet and in his hand
    if (n >= 2 && n <= 5) rodOrSerpent(P, MOSES[0] + 90, MOSES[1] - 2, n === 3 || (n === 4 && v < 3), t);
    const leprous = n === 6 ? (v > 2.5 ? 1 : 0) : n === 7 ? (v > 2.5 ? 0 : 1) : 0;
    // what will become blood (4:9): water poured out turning red
    if (n === 9) for (let i = 0; i < 180; i++) P.put(MOSES[0] + 30 + (i % 60), MOSES[1] - 2 + (i / 60 | 0), i % 3 ? 0xa82a2a : 0xd84a3a);
    const at = {};
    at.moses = { person: 'moses', x: n === 3 ? MOSES[0] - 40 : MOSES[0], dir: 1, scale: 4, y: MOSES[1], look: meeting ? 'ahead' : n === 12 ? 'down' : 'up', pose: n === 3 && v < 2 ? 'stand' : 'stand',
      hand: n === 1 || n === 10 || n === 13 ? [7, -14] : n === 9 ? [9, -8] : n === 12 ? [2, -20] : n === 17 ? [6, -24] : n === 2 ? [7, -12] : n === 4 ? [10, -4] : n === 6 || n === 7 ? (v < 2.5 ? [1, -16] : [8, -14]) : n === 28 ? [8, -16] : null,
      hold: (n >= 5 && n <= 17) || n === 1 || n === 2 || meeting ? 'staff' : undefined };
    if (meeting) { at.moses.x = 200; at.aaron = { person: 'aaron', x: n === 27 ? (v < 4 ? 440 : 236) : 260, dir: -1, scale: 4, y: MOSES[1] + 2, hand: n === 27 ? [8, -16] : null, look: n === 28 ? 'down' : 'ahead', smile: n === 27 }; }
    D.drawCast(f, s, A.horebMem, at, { moses: MOSES[0], aaron: 520 }, { walk: (k) => (k === 'aaron' && n === 27 ? { pace: 80, max: 3 } : { pace: 50, max: 2 }), wind: 0.6 });
    // the leprous hand, white as snow (4:6-7)
    if (leprous) { const H = D.scaled(P.as('hand'), MOSES[0], MOSES[1], 4); for (let dx = 7; dx <= 9; dx++) for (let dy = -15; dy <= -13; dy++) H.put(MOSES[0] + dx, MOSES[1] + dy, 0xf4f4f0); }
    // the LORD's anger (4:14), Aaron promised: warmth returns
    A.anger = s.track('anger', n === 14 ? 1 : 0, 1.5);
    if (A.anger > 0.01) f.light(BUSH[0], BUSH[1], 260, A.anger * 0.5, 1);
    A.where = 'horeb';
  }

  // ================================================================ leaving Midian (4:18-23)
  function paintMidian(k) {
    const L = k.layer(520, 270);
    D.paintLand(L, { top: 0, line: 150, seed: 811, cols: [0xf0c8b0, 0xe4b49c, 0xd8a088, 0xc48a74, 0xa87260], marks: [['ripple', 12, [0xf8dcc8, 0xd8a890, 0xa87260]]] });
    // great bare rocks standing out of the sand
    for (const [cx, w, h, sd] of [[60, 70, 80, 1], [420, 90, 100, 2], [300, 46, 50, 3]]) for (let y = 0; y < h; y++) { const u = y / h, ww = w * (1 - u * 0.35) - (u > 0.8 ? (u - 0.8) * w * 1.6 : 0) + (vnoise(y / 6, sd, 812) - 0.5) * 10; for (let x = -ww / 2; x <= ww / 2; x++) { const band = Math.floor(y / 9 + vnoise(x / 12, sd, 813) * 1.2) % 2; L.put(cx + Math.round(x), 160 - y, x > ww * 0.22 ? 0x8a5048 : y > h - 3 ? 0xf0b8a0 : band ? 0xb86e5e : 0xc88070); } }
    return L;
  }
  function midian(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 380, 28, { r: 11, halo: 70 });
    f.layer(A.midL, 1, { x: -20, y: 0 });
    D.place(f, A.tent, 120, 214);
    const P = f.at(1);
    const leaving = n >= 20;
    const u = n === 20 ? clamp(v / 8, 0, 1) : n > 20 ? 1 : 0;
    const at = {};
    at.moses = { person: 'moses', x: leaving ? Math.round(200 + u * 180) : 200, dir: n === 23 ? -1 : leaving ? 1 : -1, scale: 3, y: 244, hold: 'staff', hand: n === 18 ? [8, -14] : n === 21 ? [6, -22] : n === 22 ? [8, -16] : n === 23 ? [9, -10] : null, look: n === 19 || n === 21 ? 'up' : 'ahead' };
    if (n <= 20) at.jethro = { person: 'reuel', old: true, x: 150, dir: 1, scale: 3, y: 240, hand: n === 18 ? [8, -12] : n === 20 ? [6, -20] : null };
    if (leaving) { const ax = Math.round(160 + u * 180); D.creature(D.scaled(P, ax, 246, 2), 'donkey', ax, 246, { dir: 1, frame: u < 1 ? t * 4 : 0 }); D.person(D.scaled(P, ax - 2, 232, 2), ax - 2, 232, { who: 'zipporah', pose: 'sit', dir: 1 }); D.child(P, ax + 20, 250, { scale: 2, cloth: 0xe8d088, dir: 1, t, seed: 1, figure: 'sons' }); }
    if (!leaving) at.zipporah = { person: 'zipporah', x: 250, dir: -1, scale: 3, y: 236 };
    if (n === 19) f.light(200, 100, 160, 0.5, 1);
    D.drawCast(f, s, A.midMem, at, { moses: 200, jethro: 150, zipporah: 250 }, { walk: () => ({ pace: 30, max: 8 }), wind: 0.6 });
    A.where = 'midian';
  }

  // ================================================================ the lodging place by night (4:24-26)
  function inn(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f); D.moon(f, 400, 36, 0.2, 6);
    D.drawStars(f, t, A.stars, 1);
    f.layer(A.midL, 1, { x: -20, y: 0, tint: [0.5, 0.5, 0.7] });
    const P = f.at(1);
    D.fire(P.as('fire'), t, 260, 244, 4, 10, 1); f.light(260, 236, 90, 0.6, 1);
    // the LORD meeting him in the dark (4:24): a cold light over him, gone at 4:26
    A.dread = s.track('dread', n === 24 || (n === 25 && v < 4) ? 1 : 0, 1.5);
    if (A.dread > 0.01) f.light(170, 180, 110, A.dread * 0.6, 1);
    D.person(D.scaled(P, 170, 248, 3), 170, 248, { who: 'moses', pose: n === 24 ? 'lie' : n === 25 ? 'lie' : 'sit', look: 'up', dir: 1 });
    D.person(D.scaled(P, 310, 250, 3), 310, 250, { who: 'zipporah', pose: n === 25 ? 'kneel' : 'stand', dir: -1, hand: n === 25 ? [8, -6] : n === 26 ? [6, -16] : null, look: n === 25 ? 'down' : 'ahead' });
    D.child(P, 290, 252, { cloth: 0xe8d088, dir: 1, t, seed: 2, figure: 'son' });
    A.where = 'inn';
  }

  // ================================================================ the elders in Goshen (4:29-31)
  function goshen(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    D.drawStars(f, t, A.stars, 0.6);
    f.layer(A.goL, 1);
    const P = f.at(1);
    for (const x of [90, 380]) { D.fire(P.as('lamps'), t + x, x, 200, 1, 7, 1); P.ellipse(x - 2, 202, 5, 2, PAL.terra[2]); f.light(x, 194, 110, 0.6, 1); }
    // the rod become a serpent again before the people (4:30)
    if (n === 30) rodOrSerpent(P, 240, 252, (s.vt % 6) > 3, t);
    const at = {
      moses: { person: 'moses', x: 210, dir: 1, scale: 3, y: 246, hold: 'staff' },
      aaron: { person: 'aaron', x: 250, dir: 1, scale: 3, y: 248, hand: n === 30 ? [8, -16] : n === 29 ? [7, -14] : null },
    };
    for (let i = 0; i < 8; i++) at[`e${i}`] = { person: ['enos', 'jared', 'methuselah', 'cainan', 'mahalaleel', 'lamech2', 'shem', 'japheth'][i], old: i % 2 === 0, x: 290 + (i % 4) * 30 + (i >= 4 ? 12 : 0), dir: -1, scale: 3, y: 236 + (i >= 4 ? 12 : 0), pose: n === 31 ? 'kneel' : 'stand', look: n === 31 ? 'down' : 'ahead' };
    D.drawCast(f, s, A.goMem, at, Object.fromEntries(Object.keys(at).map((k) => [k, at[k].x])), { wind: 0.3 });
    A.where = 'goshen';
  }

  D.scene({
    id: 'signs',
    textArea: 'top',
    verses: {
      '4:1': 'On Horeb, under the bush’s light, Moses answers: they will not believe me, nor listen; they will say the LORD has not appeared to you.',
      '4:2': 'What is that in your hand? A rod.',
      '4:3': 'Cast it on the ground. He casts it down, and it becomes a serpent; Moses flees from it.',
      '4:4': 'Put out your hand and take it by the tail. He catches it, and it is a rod in his hand.',
      '4:5': 'That they may believe the LORD, the God of their fathers, has appeared to you.',
      '4:6': 'Put your hand into your bosom. He does, and draws it out leprous, white as snow.',
      '4:7': 'Put it in again. He draws it out, and it is whole again like the rest of his flesh.',
      '4:8': 'If they will not believe the first sign, they will believe the second.',
      '4:9': 'And if not, take water of the river and pour it on the dry ground, and it shall become blood.',
      '4:10': 'Moses: O my Lord, I am not eloquent; I am slow of speech and of tongue.',
      '4:11': 'Who has made man’s mouth? Who makes the dumb or deaf, the seeing or blind? Have not I, the LORD?',
      '4:12': 'Now go, and I will be with your mouth and teach you what to say.',
      '4:13': 'O my Lord, send, I pray, by the hand of someone else.',
      '4:14': 'The LORD’s anger burns, and the fire leaps: is not Aaron your brother? He can speak well, and he is coming to meet you.',
      '4:15': 'You shall speak to him and put words in his mouth; I will be with your mouth and his.',
      '4:16': 'He shall be your spokesman to the people, and you shall be to him as God.',
      '4:17': 'Take this rod in your hand, with which you shall do the signs.',
      '4:18': 'Midian. Moses returns to Jethro his father-in-law: let me go back to my brothers in Egypt. Go in peace.',
      '4:19': 'The LORD says to him in Midian: return to Egypt, for the men who sought your life are dead.',
      '4:20': 'Moses sets his wife and sons on an ass and turns back toward Egypt, the rod of God in his hand.',
      '4:21': 'When you return, do before Pharaoh all the wonders I have put in your hand; but I will harden his heart.',
      '4:22': 'Say to Pharaoh: thus says the LORD, Israel is my son, my firstborn.',
      '4:23': 'Let my son go, that he may serve me; if you refuse, I will slay your son, your firstborn.',
      '4:24': 'At the lodging place by night the LORD meets him and seeks to kill him; a cold light stands over him.',
      '4:25': 'Zipporah takes a sharp flint, circumcises her son, and touches it to his feet: a bridegroom of blood you are to me.',
      '4:26': 'So he lets him go. She says: a bridegroom of blood, because of the circumcision.',
      '4:27': 'The LORD tells Aaron: go into the wilderness to meet Moses. He meets him at the mount of God and kisses him.',
      '4:28': 'Moses tells Aaron all the words of the LORD, and all the signs he commanded.',
      '4:29': 'Night in Goshen. Moses and Aaron gather all the elders of the children of Israel.',
      '4:30': 'Aaron speaks all the words, and does the signs in the sight of the people: the rod a serpent and a rod again.',
      '4:31': 'The people believe; hearing that the LORD has visited Israel and seen their affliction, they bow their heads and worship.',
    },

    setup(k) {
      const goL = k.layer(480, 270);
      for (let x = 0; x < 480; x++) for (let y = 100; y < 230; y++) goL.put(x, y, y < 104 ? 0x8a7a6a : (x + y) % 13 === 0 ? 0x5a4a40 : x % 120 < 4 ? 0x4a3a34 : 0x6a5848);
      for (const dx of [40, 160, 280, 400]) goL.rect(dx, 170, 20, 60, 0x1a1418);
      D.paintLand(goL, { top: 0, line: 230, seed: 821, cols: [0x6a5a4a, 0x5a4c40, 0x4c4036] });
      const tent = D.paintTent(k, { w: 110, h: 54, poles: 3, cols: [0x6a4a48, 0x4a3434, 0x2c2224], stripe: 0xb07ac0, open: [0.3, 0.7] });
      return { horebL: paintHoreb(k), horebMem: {}, midL: paintMidian(k), midMem: {}, goL, goMem: {}, tent, stars: D.makeStars(200, 480, 140) };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyName(n), where === 'goshen' ? 100 : 150, 3);
      f.haze = 0.09; f.wash = 0.7;
      ({ horeb, midian, inn, goshen })[where](f, s, A, t, v, n);
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'horeb') D.particles(t, 0.15, 3, (i, age, k) => f.add(BUSH[0] + Math.sin(i + age) * 10, BUSH[1] - 10 - age * 20, 0.6 * (1 - k), 0.4 * (1 - k), 0.15 * (1 - k)));
    },
  });
})(globalThis.Diorama);
