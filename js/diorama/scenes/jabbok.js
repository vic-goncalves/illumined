// Genesis 32. On the way home the angels of God meet Jacob, a camp of light on the hill across from his
// own: Mahanaim, two camps. He sends word to Esau; the messengers come back: Esau is coming with four
// hundred men. Afraid, he splits his people in two, prays by night, and sends a present ahead, drove
// after drove down the valley road with a space between each. In the night he sends his family over the
// ford of the Jabbok and is left alone, and a man wrestles with him until the breaking of the day,
// touches his thigh, and will not let go until blessed: no more Jacob but Israel. The sun rises on him
// as he limps across Penuel.
// Its own: a road seen from above, droves strung out down it with gaps between; then the black gorge of
// the Jabbok across its water, two figures locked on a gravel bar, dawn coming over the rim.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 21 ? 'road' : 'ford');

  const SKIES = {
    day: { cols: [0x6a9ad0, 0x9abcd8, 0xd8e0d4, 0xeeecd8, 0xf8f4e4], amb: [1.08, 1.06, 0.98] },
    late: { cols: [0x56709e, 0x8c8ca8, 0xd8b098, 0xecc494, 0xf6d8ac], amb: [1.0, 0.9, 0.82] },
    night: { cols: [0x060a1e, 0x0c1232, 0x161e44, 0x1e2850, 0x26305a], amb: [0.42, 0.44, 0.62] },
    deep: { cols: [0x04061a, 0x080c26, 0x0e1432, 0x141c3c, 0x1a2244], amb: [0.36, 0.38, 0.56] },
    grey: { cols: [0x2a3460, 0x4a4c72, 0x7a6a82, 0x9a8088, 0xb08c88], amb: [0.62, 0.6, 0.7] },
    sunrise: { cols: [0x5a6aa8, 0xa090b4, 0xf0aa94, 0xfcc490, 0xffdca8], amb: [1.0, 0.9, 0.84] },
  };
  const skyName = (n) => (n <= 5 ? 'day' : n <= 8 ? 'late' : n <= 12 ? 'night' : n <= 21 ? 'day' : n <= 25 ? 'deep' : n <= 29 ? 'grey' : 'sunrise');

  // ================================================================ the road down from Mahanaim (32:1-21)
  const roadPath = (u) => [420 - u * 380 + Math.sin(u * 7) * 40, 236 - u * 120];
  function paintRoad(k) {
    const far = k.layer(560, 60);
    D.paintRange(far, { ridge: D.ridge(431, 26, 18, 90, 0.4), cols: [0xc8b8c0, 0xb0a0b0, 0x988aa0, 0x847892], foot: 0xd8c8c8, grain: 26, seed: 431 });
    const land = k.layer(560, 170);
    D.paintLand(land, {
      top: 100, line: (x) => 108 + Math.sin(x / 60) * 4, seed: 432, swell: 0.8,
      cols: [0xc8c4a4, 0xb0ac88, 0x98966c, 0x7e8058, 0x666a48],
      marks: [['grass', 16, [0xc0c088, 0x8c9060, 0x585c40]], ['stone', 6, [0xeee6d4, 0xb8ac94, 0x7a6e5e]]],
      // the road winding down the valley away from us
      over: (x, y) => { for (let i = 0; i <= 40; i++) { const [rx, ry] = roadPath(i / 40); const w = 2 + (ry - 100) / 18; if (Math.abs(y - ry) < 4 && Math.abs(x - rx) < w + 6) return Math.abs(x - rx) < w ? (bayer(x, y) < 0.5 ? 0xe8dcbc : 0xdcceaa) : null; } return null; },
    });
    const tents = [0, 1, 2].map((i) => D.paintTent(k, { w: 50 + i * 6, h: 26, poles: 3, cols: [0x5a4a48, 0x423634, 0x2c2426], stripe: [0xd88a9a, 0x6a9ab8, 0xc8b878][i], open: [0.35, 0.65] }));
    return { far, land, tents };
  }
  const ROAD_START = { jacob: 400, m1: 380, m2: 400 };
  function roadCast(n, v) {
    const at = { jacob: { person: 'jacob', x: 410, dir: -1, scale: 3, y: 262 } };
    const ja = at.jacob;
    if (n === 1 || n === 2) Object.assign(ja, { look: 'up', hand: n === 2 ? [7, -18] : null });
    if (n === 3 || n === 4 || n === 5) ja.hand = [8, -14];
    if (n === 6) ja.look = 'down';
    if (n === 7) Object.assign(ja, { hand: [9, -10], look: 'ahead' });
    if (n === 8) Object.assign(ja, { dir: 1, hand: [9, -14], look: 'ahead' });
    if (n >= 9 && n <= 12) Object.assign(ja, { pose: 'kneel', look: n === 10 ? 'down' : 'up', hand: n === 11 ? [5, -22] : n === 10 ? [3, -12] : [6, -16] });
    if (n >= 16 && n <= 20) Object.assign(ja, { hand: [9, -14] });
    // the messengers sent ahead (32:3-5) and back (32:6)
    if (n >= 3 && n <= 6) { const back = n === 6; at.m1 = { person: 'son2', x: back ? 360 : n === 3 ? 360 : n === 4 ? 260 : 150, dir: back ? 1 : -1, scale: 3, y: 256, hold: 'staff' }; at.m2 = { person: 'jubal', x: back ? 330 : n === 3 ? 330 : n === 4 ? 230 : 120, dir: back ? 1 : -1, scale: 3, y: 264, hand: back ? [8, -12] : null }; }
    return at;
  }
  // a drove on the road: a herdsman and his beasts, at road position u (0 near, 1 far)
  function drawDrove(P, u, kind, count, t, seed) {
    if (u < 0 || u > 1) return;
    const [x, y] = roadPath(u);
    for (let i = 0; i < count; i++) {
      const dx = Math.round(x + (i % 4) * 9 - 14 + Math.sin(i * 2.1 + seed) * 3), dy = Math.round(y - Math.floor(i / 4) * 3);
      D.creature(P, kind, dx, dy, { dir: -1, frame: t * 4 + i });
    }
    D.person(P, Math.round(x + 22), Math.round(y + 2), { who: 'son', figure: 'crowd', dir: -1, pose: 'walk', frame: t * 4 + seed, hold: 'staff' });
  }
  function road(f, s, A, t, v, n, night) {
    f.camera(0);
    if (skyName(n) !== 'night') D.shine(f, n >= 7 && n <= 8 ? 440 : 360, n >= 7 && n <= 8 ? 70 : 24, { r: 11, halo: 70 }); else { D.overcast(f); D.moon(f, 100, 30, 0.6, 7); }
    D.drawStars(f, t, A.stars, night * (n === 12 ? 1.4 : 1));
    const R = A.road;
    f.layer(R.far, 0.3, { x: -40, y: 56 });
    f.layer(R.land, 1, { x: -40, y: 100 });
    const P = f.at(1);
    // Jacob's camp on the slope, split into two bands (32:7-8)
    const split = s.track('split', n >= 7 ? 1 : 0, 3);
    D.place(f, R.tents[0], Math.round(300 - split * 40), 214); D.place(f, R.tents[1], Math.round(340 + split * 40), 206); D.place(f, R.tents[2], Math.round(260 - split * 40), 200);
    // God's host (32:1-2): a camp of light on the hill across the valley
    A.host = s.track('host', n <= 2 ? 1 : 0, 3);
    if (A.host > 0.01) {
      const H = f.at(1, { reveal: A.host, shadow: false }).as('vision');
      const glow = D.shapes({ put: (x, y) => H.glow(x, y, [1, 0.96, 0.82], 1), glow() {} });
      for (let i = 0; i < 9; i++) D.person(glow, 120 + i * 18 + (i % 2) * 6, 132 + (i % 3) * 4, { who: 'angel', figure: 'vision', dir: 1 });
      f.light(190, 124, 120, A.host * 0.7, 1);
    }
    // Esau's four hundred, told of (32:6): a dust far up the valley
    A.esau = s.track('esauDust', n >= 6 && n <= 8 ? 1 : 0, 2);
    // the present going on before him (32:13-21): drove after drove, a space between each
    const KINDS = [['sheep', 10], ['sheep', 10], ['camel', 4], ['ox', 5], ['donkey', 5]];
    const set = s.track('droves', n >= 16 ? (n - 15) : 0, 3);
    KINDS.forEach(([kind, count], i) => { const u = set * 0.17 - i * 0.15; if (n >= 16 && u > 0) drawDrove(P, u, kind, count, t, i); });
    // the herds gathered for the present (32:13-15)
    if (n >= 13 && n <= 15) for (let i = 0; i < 24; i++) { const kind = n === 13 ? 'sheep' : n === 14 ? (i % 2 ? 'sheep' : 'deer') : ['camel', 'ox', 'donkey'][i % 3]; D.creature(P, kind === 'deer' ? 'calf' : kind, 160 + (i % 8) * 24, 218 + Math.floor(i / 8) * 10, { dir: -1, pose: kind === 'camel' ? undefined : 'graze' }); }
    D.drawCast(f, s, A.roadMem, roadCast(n, v), ROAD_START, { walk: () => ({ pace: 40, max: 4 }), wind: 0.6 });
    if (night > 0.3) f.light(410, 230, 60, 0.4, 1);
  }

  // ================================================================ the ford of the Jabbok (32:22-32)
  const WATER = 206, BAR = [180, 360], BAR_Y = 214;
  const rimY = (x) => 46 + Math.sin(x / 50) * 10 + vnoise(x / 20, 1, 441) * 18 - Math.max(0, 120 - x) * 0.4;
  function paintFord(k) {
    // the gorge wall: dark rock rising to a ragged rim, oleanders at its foot
    const wall = k.layer(560, WATER + 2);
    for (let x = 0; x < 560; x++) {
      const rim = rimY(x);
      for (let y = Math.floor(rim); y <= WATER; y++) {
        const n = vnoise(x / 14, y / 22, 442) * 0.9 + bayer(x, y) * 0.5 + (y - rim) / 300;
        let c = [0x3a3640, 0x2e2a34, 0x24222c, 0x1c1a24][clamp(Math.floor(n * 1.6), 0, 3)];
        if (y - rim < 2) c = 0x6a6070;
        if (Math.abs(Math.sin(x / 7 + vnoise(x / 30, y / 40, 443) * 5)) < 0.06) c = 0x1a1820; // clefts running down
        wall.put(x, y, c);
      }
    }
    for (let i = 0; i < 40; i++) { const x = h2(i, 1) * 560, y = WATER - 2 - h2(i, 2) * 14, r = 4 + h2(i, 3) * 5; wall.ellipse(x, y, r * 1.4, r, (xx, yy) => ((xx + yy) % 9 === 0 ? 0xc87890 : yy < y - r * 0.3 ? 0x5a7458 : 0x3a5040)); }
    // the gravel bar in the middle of the stream
    const bar = k.layer(560, 20);
    for (let x = BAR[0]; x < BAR[1]; x++) { const e = Math.sin((x - BAR[0]) / (BAR[1] - BAR[0]) * Math.PI); for (let y = 10 - Math.round(e * 6); y < 12; y++) bar.put(x, y, h2(x >> 1, y) > 0.6 ? 0xb8a890 : h2(x, y) > 0.4 ? 0x8a7c6c : 0xa09080); }
    return { wall, bar };
  }
  // the two locked together (32:24-26), swaying as they strain
  function wrestle(f, s, A, t, v, n) {
    const sway = Math.sin(v * 1.7) * 6 + Math.sin(v * 0.6) * 4, x = 270 + Math.round(sway);
    const hurt = n >= 25, holding = n === 26;
    const P = f.at(1);
    const man = { who: 'angel', dir: -1, hand: [7, -18], look: 'ahead', blink: (t % 5) < 0.12 };
    const jac = { who: 'jacob', dir: 1, hand: [7, -18], look: hurt ? 'up' : 'ahead', pose: hurt ? 'kneel' : 'stand', blink: (t % 4.3) < 0.12 };
    const feet = BAR_Y + 2, lean = Math.round(Math.sin(v * 2.3) * 1);
    D.person(D.scaled(P, x + 12 + lean, feet, 3), x + 12 + lean, feet, man);
    if (holding) jac.hand = [8, -10];
    D.person(D.scaled(P, x - 12 - lean, feet, 3), x - 12 - lean, feet, jac);
    f.light(x, feet - 40, 90, 0.45, 1);
  }
  function ford(f, s, A, t, v, n, night) {
    f.camera(0);
    const [sx, sy] = s.track('fordSun', n <= 29 ? [420, 120] : [380, 40], 4);
    if (n >= 30) D.shine(f, sx, sy, { r: 12, halo: 90 }); else { D.overcast(f); if (n <= 25) D.moon(f, 400, 30, 0.35, 6); }
    D.drawStars(f, t, A.stars, night);
    const F = A.ford;
    f.layer(F.wall, 1, { x: -40, y: 0 });
    const P = f.at(1);
    // the water, black and moving, holding the sky
    for (let x = 0; x < 480; x++) for (let y = WATER; y < 270; y++) {
      const z = (y - WATER) / 64, r = Math.sin(x * 0.18 - t * 2 + y * 0.9) * Math.sin(y * 0.5 + t);
      P.put(x, y, r > 0.75 ? 0x6a7c9c : z < 0.08 ? 0x1c2236 : r < -0.8 ? 0x0e1222 : 0x161c2e);
    }
    f.water(0, WATER, 480, 270, WATER - 1, 1);
    f.layer(F.bar, 1, { x: -40, y: BAR_Y - 10 });
    // the family sent over the ford with torches (32:22-23)
    if (n === 22 || n === 23) {
      for (let i = 0; i < 6; i++) {
        const u = clamp((v / 9) - i * 0.08, 0, 1), x = Math.round(420 - u * 400 + i * 10), y = 234 - i * 2;
        if (u <= 0 || u >= 1) continue;
        D.person(D.scaled(f.at(1).as('crowd'), x, y, 2), x, y, { who: ['rachel', 'leah', 'bilhah', 'zilpah', 'son', 'son2'][i], figure: 'crowd', dir: -1, pose: 'walk', frame: t * 3 + i, hold: i === 0 ? 'fire' : undefined });
        P.rect(x - 12, y - 10, 24, 11, (xx, yy) => ((xx + yy + Math.floor(t * 5)) % 7 === 0 ? 0x6a7c9c : 0x161c2e));
        if (i === 0) f.light(x, y - 40, 70, 0.6, 1);
      }
    }
    // Jacob alone (32:24 on): wrestling till dawn, then limping into the sunrise
    A.bless = s.track('blessFord', n >= 28 && n <= 29 ? 1 : 0, 2.5);
    if (n === 22 || n === 23) D.person(D.scaled(P, 300, BAR_Y + 2, 3), 300, BAR_Y + 2, { who: 'jacob', dir: -1, hand: [8, -14], look: 'ahead' });
    else if (n >= 24 && n <= 29) {
      if (n <= 26) wrestle(f, s, A, t, v, n);
      else {
        // they stand apart: the names asked and given (32:27-29)
        D.person(D.scaled(P, 248, BAR_Y + 2, 3), 248, BAR_Y + 2, { who: 'jacob', dir: 1, pose: 'kneel', look: 'up', hand: n === 29 ? [7, -20] : [6, -12], blink: (t % 4.3) < 0.12 });
        D.person(D.scaled(f.at(1, { reveal: 1 - s.p('32:30', 2) }), 300, BAR_Y + 2, 3), 300, BAR_Y + 2, { who: 'angel', dir: -1, hand: n === 28 || n === 29 ? [6, -24] : [7, -12], look: 'down' });
        f.light(280, BAR_Y - 50, 100, 0.5 + A.bless * 0.4, 1);
      }
    } else {
      const walkOff = n === 31 ? clamp(v / 8, 0, 1) : n === 32 ? 1 : 0;
      const x = Math.round(248 + walkOff * 80), limp = n === 31 && walkOff < 1 && Math.floor(t * 2) % 2;
      D.person(D.scaled(P, x, BAR_Y + 2 + (limp ? 1 : 0), 3), x, BAR_Y + 2 + (limp ? 1 : 0), { who: 'jacob', dir: 1, pose: n === 30 ? 'kneel' : n === 31 && walkOff < 1 ? 'walk' : 'stand', frame: Math.floor(t * 2), look: n === 30 ? 'up' : 'ahead', hand: n === 30 ? [6, -16] : null, hold: n >= 31 ? 'staff' : undefined });
      f.light(x, BAR_Y - 40, 80, 0.4, 1);
    }
  }

  D.scene({
    id: 'jabbok',
    textArea: 'top',
    verses: {
      '32:1': 'Jacob goes on his way, and on the hill across the valley the angels of God meet him.',
      '32:2': 'He lifts his hand toward them: this is God’s host. He calls the place Mahanaim, two camps.',
      '32:3': 'He sends messengers ahead to Esau his brother, in the land of Seir.',
      '32:4': 'Say to my lord Esau: your servant Jacob has stayed with Laban until now.',
      '32:5': 'I have oxen, asses, flocks and servants; I send to find favour in your sight.',
      '32:6': 'The messengers come back up the road: Esau is coming to meet you, and four hundred men with him.',
      '32:7': 'Jacob is greatly afraid. He divides his people, flocks, herds and camels into two camps.',
      '32:8': 'If Esau falls on one, the other will escape.',
      '32:9': 'Night. He kneels: O God of my father Abraham and of Isaac, who told me to return,',
      '32:10': 'I am not worthy of the least of your mercies; with only my staff I crossed this Jordan, and now I am two camps.',
      '32:11': 'Deliver me from my brother Esau, for I fear him, lest he come and strike the mothers with the children.',
      '32:12': 'You said: I will make your seed as the sand of the sea. The stars are thick over him.',
      '32:13': 'Morning. He takes a present for Esau from what he has: the flocks gathered on the slope.',
      '32:14': 'Two hundred she goats and twenty he goats, two hundred ewes and twenty rams;',
      '32:15': 'thirty milk camels with their colts, forty cows and ten bulls, twenty she asses and ten foals.',
      '32:16': 'He gives each drove to a servant: go ahead of me, and keep a space between drove and drove.',
      '32:17': 'To the first he says: when Esau asks whose you are and where you are going,',
      '32:18': 'say: they are your servant Jacob’s, a present for my lord Esau, and he is behind us.',
      '32:19': 'So he commands the second and the third, and all who follow the droves.',
      '32:20': 'I will appease him with the present that goes before me; perhaps he will accept me.',
      '32:21': 'The present goes on ahead down the valley; he stays that night in the camp.',
      '32:22': 'Night at the ford of the Jabbok. He sends his wives, their maids and his eleven sons across with a torch.',
      '32:23': 'He sends over all that he has.',
      '32:24': 'Jacob is left alone; and a man wrestles with him until the breaking of the day.',
      '32:25': 'He cannot prevail, so he touches the hollow of Jacob’s thigh, and it is put out of joint as they wrestle.',
      '32:26': 'Let me go, for the day breaks. Jacob clings to him: I will not let you go unless you bless me.',
      '32:27': 'They stand apart in the grey light. What is your name? Jacob.',
      '32:28': 'You shall be called no more Jacob, but Israel: you have striven with God and with men, and prevailed.',
      '32:29': 'Tell me your name. Why ask my name? And he blesses him there.',
      '32:30': 'The man is gone. Jacob kneels: Peniel, for I have seen God face to face, and my life is spared.',
      '32:31': 'The sun rises on him as he crosses Penuel, limping on his thigh.',
      '32:32': 'So the children of Israel eat not the sinew of the thigh to this day; he goes on into the morning.',
    },

    setup(k) {
      return { road: paintRoad(k), roadMem: {}, ford: paintFord(k), stars: D.makeStars(260, 600, 130) };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      const { night } = D.daylight(f, s, SKIES, skyName(n), where === 'road' ? 100 : 140, 3);
      f.haze = 0.09; f.wash = 0.65;
      if (where === 'road') road(f, s, A, t, v, n, night); else ford(f, s, A, t, v, n, night);
      A.n = n; A.where = where;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'road') {
        if (A.esau > 0.01) D.particles(t, 0.2, 4, (i, age, k) => f.puff(40 + (i % 6) * 8 + age * 4, 104 - age * 5, 2 + k * 6, A.esau * 0.45 * (1 - k), 0xd8c8b0));
        if (A.host > 0.01) D.haze(f, t, 110, 150, 0xfff4dc, A.host * 0.4, 0.02);
      } else {
        D.haze(f, t, WATER - 20, WATER + 10, n >= 30 ? 0xffe0c8 : 0x8a90b0, 0.45, 0.03);
        if (A.bless > 0.01) D.shaft(f, t, 280, BAR_Y, A.bless * 0.7, { spread: 40, lean: 60, color: 0xfff0d8 });
        if (n >= 30) D.shaft(f, t, 300, BAR_Y, 0.5, { spread: 60, lean: 140, color: 0xffd8a8 });
      }
    },
  });
})(globalThis.Diorama);
