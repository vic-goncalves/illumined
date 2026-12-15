// Genesis 44. By night Joseph's steward fills the brothers' sacks and puts the silver cup in the mouth
// of the youngest's. At dawn they set out; outside the city the steward overtakes them: why have you
// returned evil for good? Let him die with whom it is found. Every man opens his sack on the road, the
// steward searches from the eldest to the youngest, and the cup is in Benjamin's. They tear their
// clothes and go back. In Joseph's house Judah comes near and speaks: of their old father, of the son
// torn in pieces, of the lad whose life is bound up in his father's; let me stay as your slave in
// his place, for how shall I go up to my father without him?
// Its own: a row of opened sacks on a road, and the silver coming out of the last; then two men close,
// one on his knees and one breaking.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 2 ? 'night' : n <= 13 ? 'road' : 'plea');

  const SKIES = {
    night: { cols: [0x070a1e, 0x0e1434, 0x182048, 0x222c56, 0x2c3660], amb: [0.46, 0.46, 0.62] },
    dawn: { cols: [0x5a6aa6, 0x9c90b2, 0xeab4a4, 0xf8cca6, 0xffe2c0], amb: [0.96, 0.88, 0.84] },
    morning: { cols: [0x7aa4d4, 0xaac4dc, 0xe8e2d0, 0xf8ead0, 0xfff4e2], amb: [1.04, 1.0, 0.94] },
    day: { cols: [0x6a9cd8, 0x98bce0, 0xdce6e4, 0xf4f0e0, 0xfcfaf0], amb: [1.1, 1.06, 0.98] },
  };
  const skyName = (n) => (n <= 2 ? 'night' : n <= 5 ? 'dawn' : n <= 13 ? 'morning' : 'day');
  const ELEVEN = ['son', 'jabal', 'jubal', 'cainan', 'son2', 'enos', 'mahalaleel', 'jared', 'shem', 'japheth'];
  const BENJ = { person: 'son2', cloth: [0xe8c070, 0xc89a48, 0x9a7034] };

  // the silver cup: a footed bowl, shining
  function cup(P, x, y) {
    const C = D.scaled(P.as('cup'), x, y, 2);
    for (let dy = 0; dy < 4; dy++) for (let dx = -3 + (dy >> 1); dx <= 3 - (dy >> 1); dx++) C.glow(x + dx, y + dy, dy === 0 ? [1, 1, 1] : [0.86, 0.9, 0.96], 1);
    C.glow(x, y + 4, [0.8, 0.84, 0.9], 1); C.glow(x - 1, y + 5, [0.8, 0.84, 0.9], 1); C.glow(x + 1, y + 5, [0.8, 0.84, 0.9], 1);
  }
  function sack(P, x, y, open) {
    const S = D.scaled(P.as('sacks'), x, y, 2);
    for (let dy = -10; dy <= 1; dy++) for (let dx = -5; dx <= 5; dx++) { const w = 4 - (dy < -7 ? 1 : 0), edge = Math.abs(dx) === w + 1 || dy === 1 || dy === -10; if (Math.abs(dx) > w + 1 || (dy === -10 && Math.abs(dx) > w)) continue; S.put(x + dx, y + dy, edge ? 0x5a4434 : (dx + dy) % 4 ? 0xc8b088 : 0xa8906c); }
    if (open) { for (let dx = -3; dx <= 3; dx++) S.put(x + dx, y - 9, 0xe8c060); S.put(x - 5, y - 8, 0xa8906c); S.put(x + 5, y - 8, 0xa8906c); }
  }

  // ================================================================ the courtyard by night (44:1-2)
  function paintCourt(k) {
    const L = k.layer(480, 270);
    for (let x = 0; x < 480; x++) for (let y = 70; y < 220; y++) L.put(x, y, (x + y) % 23 === 0 ? 0xd8ccb4 : 0xe8dcc6);
    L.rect(60, 130, 36, 90, (x) => (x < 63 ? 0xc84a3a : 0x2a1e20));
    D.paintLand(L, { top: 0, line: 220, seed: 691, cols: [0xd8c8a8, 0xccb894, 0xbca480, 0xa88e6c], marks: [['stone', 6, [0xf0e4cc, 0xc0aa8c, 0x806c58]]] });
    return L;
  }
  function night(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f); D.moon(f, 400, 36, 0.7, 7);
    D.drawStars(f, t, A.stars, 1);
    f.layer(A.court, 1);
    const P = f.at(1);
    for (let i = 0; i < 11; i++) sack(P, 150 + i * 24, 240 + (i % 2) * 6, false);
    for (let i = 0; i < 3; i++) D.creature(D.scaled(P, 400 + i * 24, 226, 2), 'donkey', 400 + i * 24, 226, { dir: -1, pose: 'graze' });
    D.fire(P.as('lamp'), t, 400, 252, 1, 7, 1); P.ellipse(398, 254, 5, 2, PAL.terra[2]); f.light(400, 240, 120, 0.7, 1);
    // the cup going into the youngest's sack (44:2)
    const into = n === 2 ? clamp(v / 4, 0, 1) : 0;
    if (n === 2) cup(P, 380 - Math.round(into * 0), 210 + Math.round(into * 22));
    const at = { steward: { person: 'egyptian', x: n === 1 ? 300 : 392, dir: n === 1 ? 1 : -1, scale: 3, y: 246, hand: n === 1 ? [8, -14] : [9, -10], look: n === 2 ? 'down' : 'ahead' } };
    if (n === 1) at.joseph = { person: 'joseph', x: 240, dir: 1, scale: 3, y: 236, hand: [8, -14] };
    D.drawCast(f, s, A.nMem, at, { steward: 300, joseph: 240 }, { wind: 0 });
    A.where = 'night';
  }

  // ================================================================ the road outside the city (44:3-13)
  function paintRoad(k) {
    const L = k.layer(560, 270);
    // the city behind: its white walls and granary domes, small on the plain
    D.paintRange(L, { ridge: (x) => 130 + Math.sin(x / 70) * 4, cols: [0xd8c8b0, 0xc8b49c, 0xb8a088, 0xa48c74], foot: 0xe8dcc8, grain: 30, seed: 701 });
    for (let x = 20; x < 220; x++) for (let y = 112; y < 140; y++) L.put(x, y, y < 114 ? 0xfffaee : (x + y) % 11 === 0 ? 0xd8cab4 : 0xece2d0);
    for (let i = 0; i < 5; i++) { const cx = 40 + i * 40; for (let dy = 0; dy < 12; dy++) { const w = 9 * Math.sqrt(1 - (dy / 12) ** 2); for (let dx = -w; dx <= w; dx++) L.put(cx + Math.round(dx), 112 - dy, 0xf6eee0); } }
    D.paintLand(L, { top: 0, line: 140, seed: 702, cols: [0xd8c8a0, 0xc8b488, 0xb8a070, 0xa48c60, 0x8a7450], marks: [['stone', 8, [0xf0e8d4, 0xc0b49c, 0x847864]]],
      over: (x, y) => D.trail(x, y, 214 + (x - 280) * 0.08, 14, [0xe8dcbc, 0xdccaa8], 703) });
    return L;
  }
  function road(f, s, A, t, v, n) {
    f.camera(s.track('roadCam', n <= 5 ? 0 : 40, 4));
    D.shine(f, 70, n <= 5 ? 130 : 70, { r: 12, halo: 80 });
    f.layer(A.road, 1, { x: -40, y: 0 });
    const P = f.at(1);
    // the sacks taken down and opened on the road, eldest to youngest (44:11-12)
    const down = n >= 11;
    const searched = n === 12 ? Math.min(11, Math.floor(v / 0.6)) : n >= 13 ? 11 : 0;
    for (let i = 0; i < 11; i++) { const x = 120 + i * 30, y = down ? 262 : 232 + (i % 2) * 6; if (down) sack(P, x, y, i < searched); else D.creature(D.scaled(P, x, y - 6, 2), 'donkey', x, y - 6, { dir: n === 13 ? -1 : 1, frame: n <= 4 ? t * 4 + i : 0 }); }
    // the cup in Benjamin's sack (44:12), held up
    if (n >= 12 && searched >= 11) cup(P, 120 + 10 * 30 + 16, 214);
    const at = {};
    ELEVEN.forEach((who, i) => { at[`b${i}`] = { person: who, x: (n <= 4 ? 140 : 110) + i * 28 + (i % 2) * 6, dir: n === 13 ? -1 : 1, scale: 2, y: (n >= 11 ? 226 : 246) + (i % 2) * 12 + (i % 3) * 2, pose: n === 13 ? 'kneel' : 'stand', look: n === 12 || n === 13 ? 'down' : 'ahead', hand: n === 7 && i === 3 ? [8, -14] : n === 9 && i === 3 ? [6, -20] : n === 13 ? [2, -18] : null }; });
    at.benjamin = Object.assign({ x: (n <= 4 ? 140 : 110) + 10 * 28 + 20, dir: 1, scale: 2, y: n >= 11 ? 236 : 254, look: n >= 12 ? 'down' : 'ahead', pose: n === 13 ? 'kneel' : 'stand' }, BENJ);
    if (n >= 4) at.steward = { person: 'egyptian', x: n === 4 ? 40 : n <= 11 ? 90 : 420, dir: 1, scale: 3, y: 250, hand: n === 5 || n === 6 || n === 10 ? [8, -14] : n === 12 ? [6, -24] : null };
    D.drawCast(f, s, A.rMem, at, Object.assign({ steward: -20, benjamin: 430 }, ...ELEVEN.map((_, i) => ({ [`b${i}`]: 140 + i * 28 }))), { walk: (k) => (k === 'steward' && n === 4 ? { pace: 90, max: 3 } : { pace: 40, max: 4 }), wind: 0.6 });
    A.where = 'road';
  }

  // ================================================================ Judah's plea (44:14-34)
  function paintPlea(k) {
    const L = k.layer(480, 270);
    for (let x = 0; x < 480; x++) for (let y = 0; y < 230; y++) L.put(x, y, y < 16 ? ((x >> 3) % 2 ? 0x2a4a8a : 0xd8b048) : y > 200 ? 0xe0d2b8 : (x + y) % 23 === 0 ? 0xe4d8c0 : 0xf2eadb);
    for (const cx of [40, 440]) for (let y = 16; y < 230; y++) { const w = 9; for (let d = -w; d <= w; d++) L.put(cx + d, y, y < 30 ? (d < 0 ? 0x3a8a5a : 0x5aaa6a) : (y - 30) % 26 < 2 ? 0xc84a3a : d < -3 ? 0xc8c0b0 : 0xf0e8dc); }
    D.paintLand(L, { top: 0, line: 230, seed: 711, cols: [0xd8c8a8, 0xccb894, 0xbca480, 0xa88e6c] });
    return L;
  }
  function plea(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    f.layer(A.plea, 1);
    const P = f.at(1);
    // Joseph seated, his composure giving way as Judah speaks of the father and the lost son
    const moved = n >= 30 ? 2 : n >= 27 ? 1 : 0;
    D.person(D.scaled(P, 360, 248, 4), 360, 248, { who: 'joseph', dir: -1, pose: 'sit', look: moved ? 'down' : 'ahead', hand: n === 15 || n === 17 ? [8, -14] : moved === 2 ? [2, -22] : moved === 1 ? [3, -18] : null, blink: (t % 4.6) < 0.12 });
    // Judah on his knees close before him (44:14, 18-34)
    const jh = { 14: [3, -16], 16: [6, -18], 18: [8, -14], 20: [6, -10], 22: [8, -12], 24: [7, -16], 26: [8, -14], 28: [2, -20], 29: [6, -10], 31: [3, -18], 32: [2, -16], 33: [8, -16], 34: [6, -20] }[n] || null;
    D.person(D.scaled(P, 220, 252, 4), 220, 252, { who: 'jabal', dir: 1, pose: n === 14 || n >= 18 ? 'kneel' : 'stand', look: n === 14 || n === 31 ? 'down' : 'up', hand: jh, blink: (t % 3.9) < 0.12 });
    // the brothers behind him, and Benjamin with the cup beside the steward
    ['son', 'jubal', 'cainan'].forEach((who, i) => D.person(D.scaled(P, 90 + i * 34, 246 + (i % 2) * 6, 3), 90 + i * 34, 246 + (i % 2) * 6, { who, figure: 'brothers', dir: 1, pose: n === 14 ? 'kneel' : 'stand', look: 'down' }));
    D.person(D.scaled(P, 268, 238, 3), 268, 238, Object.assign({ who: 'son2', figure: 'benjamin', dir: 1, look: n >= 29 ? 'ahead' : 'down' }, BENJ));
    if (n <= 17) cup(P, 420, 200);
    f.light(300, 170, 160, 0.35, 1);
    A.where = 'plea';
  }

  D.scene({
    id: 'cup',
    textArea: 'top',
    verses: {
      '44:1': 'Night in Joseph’s courtyard. He commands his steward: fill the men’s sacks with as much food as they can carry, and put each man’s silver in its mouth.',
      '44:2': 'And put my cup, the silver cup, in the mouth of the youngest’s sack. The steward does it by lamplight.',
      '44:3': 'At first light the men are sent away with their asses.',
      '44:4': 'They are just out of the city when Joseph tells his steward: up, follow them; say, why have you returned evil for good?',
      '44:5': 'Is this not the cup my lord drinks from, and divines with? You have done evil.',
      '44:6': 'He overtakes them on the road and speaks these words.',
      '44:7': 'Why does my lord say this? Far be it from your servants to do such a thing.',
      '44:8': 'The silver we found in our sacks we brought back from Canaan; how should we steal silver or gold?',
      '44:9': 'With whomever it is found, let him die, and we will be my lord’s slaves.',
      '44:10': 'Let it be as you say: he with whom it is found shall be my slave, and you shall be blameless.',
      '44:11': 'Quickly every man takes his sack down to the ground and opens it.',
      '44:12': 'He searches, beginning with the eldest and ending with the youngest, and the cup is found in Benjamin’s sack.',
      '44:13': 'They tear their clothes, load their asses, and go back to the city.',
      '44:14': 'Judah and his brothers come to Joseph’s house, where he still is, and fall on the ground before him.',
      '44:15': 'What deed is this? Do you not know that such a man as I can divine?',
      '44:16': 'Judah: what shall we say, how shall we clear ourselves? God has found out our iniquity; we are my lord’s slaves.',
      '44:17': 'Far be it from me: only the man in whose hand the cup was found shall be my slave; go up in peace to your father.',
      '44:18': 'Judah comes near: my lord, let your servant speak a word, and let not your anger burn, for you are as Pharaoh.',
      '44:19': 'My lord asked his servants: have you a father, or a brother?',
      '44:20': 'We said: we have an old father, and a young son of his old age; his brother is dead, he alone is left of his mother, and his father loves him.',
      '44:21': 'You said: bring him down, that I may set my eyes on him.',
      '44:22': 'We said: the lad cannot leave his father; if he leaves him, his father will die.',
      '44:23': 'You said: unless your youngest brother comes with you, you shall see my face no more.',
      '44:24': 'When we went up to your servant our father, we told him the words of my lord.',
      '44:25': 'Our father said: go again, buy us a little food.',
      '44:26': 'We said: we cannot go down unless our youngest brother is with us.',
      '44:27': 'Your servant my father said: you know that my wife bore me two sons.',
      '44:28': 'One went out from me, and I said, surely he is torn in pieces; I have not seen him since. Joseph bows his head.',
      '44:29': 'If you take this one also and harm befalls him, you will bring down my grey hairs in sorrow to the grave.',
      '44:30': 'Now, when I come to my father and the lad is not with us, since his life is bound up in the lad’s life,',
      '44:31': 'he will see the lad is not with us, and he will die; we will bring his grey hairs down in sorrow to the grave.',
      '44:32': 'For your servant became surety for the lad to my father: if I do not bring him back, let me bear the blame forever.',
      '44:33': 'Now let your servant stay instead of the lad as my lord’s slave, and let the lad go up with his brothers.',
      '44:34': 'For how shall I go up to my father without the lad, and see the evil that would come on him? Joseph’s hands cover his face.',
    },

    setup(k) {
      return { court: paintCourt(k), nMem: {}, road: paintRoad(k), rMem: {}, plea: paintPlea(k), stars: D.makeStars(200, 480, 70) };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyName(n), where === 'road' ? 140 : 70, 3);
      f.haze = 0.09; f.wash = 0.65;
      if (where === 'night') night(f, s, A, t, v, n); else if (where === 'road') road(f, s, A, t, v, n); else plea(f, s, A, t, v, n);
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'road') D.haze(f, t, 120, 160, 0xfff0dc, 0.35, 0.03);
    },
  });
})(globalThis.Diorama);
