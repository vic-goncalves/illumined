// Genesis 31. Laban's sons mutter and Laban's face has turned; the LORD tells Jacob to go home. He calls
// Rachel and Leah out to the pasture among his speckled flock and tells them, and they answer: we have
// nothing left in our father's house. While Laban is away shearing, Rachel takes his household gods, and
// by night the camels carry them all across the Euphrates. Laban rides after them seven days and
// overtakes them in the wooded hills of Gilead; God warns him in a dream. He searches the tents and does
// not find the gods, for Rachel sits on them in the camel's saddle. Jacob's twenty years pour out of him.
// Then they heap up stones between the two camps as a witness, eat on the heap, and in the morning
// Laban kisses his daughters and grandchildren and goes home.
// Its own: green dark Gilead. Oak-wooded hills, two camps on two shoulders of the mountain facing each
// other across a saddle, and the cairn of witness rising in the gap between them.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 16 ? 'pasture' : n <= 24 ? 'river' : 'gilead');

  const SKIES = {
    noon: { cols: [0x6c9cd0, 0x9cbcd8, 0xdcdfd0, 0xf0ead0, 0xf8f2e0], amb: [1.1, 1.06, 0.98] },
    dream: { cols: [0x3a4a8a, 0x6a6a9a, 0xb8a0b0, 0xd8c0b8, 0xe8d8c8], amb: [0.86, 0.84, 0.92] },
    night: { cols: [0x070a1e, 0x0e1434, 0x182048, 0x222c56, 0x2c3660], amb: [0.44, 0.46, 0.64] },
    dust: { cols: [0x8aa0c0, 0xb8bcc0, 0xe0d0b4, 0xecd8b0, 0xf2e0bc], amb: [1.06, 0.98, 0.86] },
    green: { cols: [0x6a9ccc, 0x96bad4, 0xd4e0d4, 0xe8ecd8, 0xf4f4e4], amb: [1.04, 1.04, 0.98] },
    late: { cols: [0x5a7ab4, 0x9a9cb8, 0xe4bca0, 0xf4cc98, 0xfadcb0], amb: [1.04, 0.94, 0.84] },
    dusk: { cols: [0x1e2452, 0x3e3462, 0x7e4a62, 0xb06454, 0xcc8256], amb: [0.74, 0.62, 0.66] },
    dawn: { cols: [0x5a6aa6, 0x9c90b2, 0xeab4a4, 0xf8cca6, 0xffe2c0], amb: [0.96, 0.88, 0.84] },
  };
  const skyName = (n) => (n <= 9 ? 'noon' : n <= 13 ? 'dream' : n <= 16 ? 'noon' : n <= 18 ? 'noon' : n <= 21 ? 'night' : n <= 23 ? 'dust' : n === 24 ? 'night'
    : n <= 35 ? 'green' : n <= 42 ? 'late' : n <= 53 ? 'late' : n === 54 ? 'dusk' : 'dawn');

  // ================================================================ the pasture (31:1-16)
  function paintPasture(k) {
    const far = k.layer(560, 40);
    D.paintRange(far, { ridge: D.ridge(401, 18, 8, 100, 0.3), cols: [0xccc8bc, 0xb4b0a8, 0x9c9a94, 0x888680], foot: 0xe0dccc, grain: 30, seed: 401 });
    const land = k.layer(560, 150);
    D.paintLand(land, { top: 120, line: (x) => 140 + Math.sin(x / 80) * 6, seed: 402, swell: 0.7, cols: [0xd0cca0, 0xb8b888, 0xa0a46c, 0x868c56, 0x6c7444], marks: [['grass', 24, [0xd0d090, 0xa0a464, 0x5c6440]], ['stone', 3, [0xf0e8d4, 0xc0b49c, 0x847864]]] });
    return { far, land };
  }
  const PAST_START = { jacob: 160, rachel: 520, leah: 540 };
  function pastureCast(n, v) {
    const at = { jacob: { person: 'jacob', x: 200, dir: 1, scale: 3, y: 236, hold: 'staff' } };
    const ja = at.jacob;
    if (n === 1) ja.look = 'down';
    if (n === 2) ja.dir = -1;
    if (n === 3) Object.assign(ja, { look: 'up', hold: undefined, hand: [5, -22] });
    if (n >= 4) {
      at.rachel = { person: 'rachel', x: n === 4 ? 440 : 300, dir: -1, scale: 3, y: 244, look: n >= 14 ? 'ahead' : 'down' };
      at.leah = { person: 'leah', x: n === 4 ? 448 : 340, dir: -1, scale: 3, y: 232, look: n >= 14 ? 'ahead' : 'down' };
      Object.assign(ja, { hold: undefined, hand: n === 5 || n === 9 ? [8, -14] : n === 7 ? [6, -20] : n === 8 ? [8, -8] : n >= 10 && n <= 13 ? [5, -22] : null, look: n >= 10 && n <= 13 ? 'up' : 'ahead' });
      if (n >= 14) { at.rachel.hand = n === 14 ? [8, -14] : null; at.leah.hand = n === 16 ? [8, -12] : null; at.leah.smile = n === 16; }
    }
    return at;
  }
  function pasture(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 380, 26, { r: 11, halo: 70 });
    f.layer(A.pas.far, 0.3, { x: -40, y: 104 });
    f.layer(A.pas.land, 1, { x: -40, y: 120 });
    const P = f.at(1);
    // Jacob's flock, speckled and spotted, all about them
    for (let i = 0; i < 18; i++) {
      const x = 20 + ((i * 53) % 460) + Math.round(Math.sin(t * 0.1 + i) * 4), y = 150 + ((i * 17) % 40);
      D.creature(P, 'sheep', x, y, { dir: i % 2 ? 1 : -1, pose: (t * 0.3 + i) % 5 < 3 ? 'graze' : undefined });
      for (let j = 0; j < 3; j++) P.put(x + Math.floor(h2(i, j) * 8) - 4, y - 4 - Math.floor(h2(i, j + 5) * 2), i % 3 ? 0x3a2a24 : 0x8a5a3a);
    }
    // Laban's sons muttering at the field's edge (31:1), and Laban turned away (31:2)
    if (n === 1 || n === 2) for (let i = 0; i < 3; i++) D.person(P, 420 + i * 14, 150 + i * 3, { who: i === 1 && n === 2 ? 'laban' : 'son2', figure: 'crowd', dir: n === 2 ? 1 : -1, old: i === 1 && n === 2, hand: n === 1 && i === 0 ? [6, -14] : null });
    // the dream of the rams (31:10-12): speckled rams in light along the ridge
    A.dream = s.track('dream', n >= 10 && n <= 13 ? 1 : 0, 2);
    if (A.dream > 0.01) {
      const V = f.at(1, { reveal: A.dream, shadow: false }).as('vision');
      const glow = D.shapes({ put: (x, y, c) => { const [r, g, b] = D.rgb(c); V.glow(x, y, (r + g + b) / 3 > 0.5 ? [1, 0.98, 0.9] : [0.7, 0.5, 0.3], 1); }, glow() {} });
      for (let i = 0; i < 5; i++) { const x = 120 + i * 60 + Math.round(D.mod(t * 6, 60)); D.creature(D.scaled(glow, x, 124, 2), 'sheep', x, 124, { dir: 1, frame: t * 3 + i }); }
      f.light(280, 110, 200, A.dream * 0.5, 1);
    }
    D.drawCast(f, s, A.pasMem, pastureCast(n, v), PAST_START, { walk: () => ({ pace: 40, max: 4 }), wind: 0.7 });
    A.voice = s.track('voice', n === 3 || n === 13 ? 1 : 0, 2);
    if (A.voice > 0.01) f.light(200, 150, 120, A.voice * 0.5, 1);
  }

  // ================================================================ across the river (31:17-24)
  const RIVER = [196, 236];
  function paintRiver(k) {
    const far = k.layer(960, 40);
    D.paintRange(far, { ridge: D.ridge(411, 22, 10, 90, 0.4), cols: [0x8a8aa0, 0x6e7088, 0x585a72, 0x44465e], foot: 0x7c7e94, grain: 30, seed: 411 });
    const bank = k.layer(960, 60);
    D.paintLand(bank, { top: 160, line: 166, bottom: RIVER[0] + 1, seed: 412, cols: [0xa8a098, 0x948a80, 0x7c7268, 0x645c54], marks: [['grass', 20, [0xa8a888, 0x7c7c60, 0x4c4c3c]]] });
    const near = k.layer(960, 40);
    D.paintLand(near, { top: RIVER[1], line: RIVER[1], seed: 413, cols: [0x8a7c64, 0x766a54, 0x625846, 0x4e4638], marks: [['stone', 12, [0xd0c4ac, 0x948670, 0x5c5244]], ['grass', 10, [0x8a9060, 0x5c6440, 0x3c4430]]] });
    return { far, bank, near };
  }
  function river(f, s, A, t, v, n, night) {
    f.camera(s.track('riverCam', n <= 17 ? 0 : n <= 19 ? 60 : n === 20 ? 200 : n === 21 ? 340 : n <= 23 ? 220 : 120, 4));
    if (n === 22 || n === 23) D.shine(f, 380, 40, { r: 11, halo: 70 }); else { D.overcast(f); D.moon(f, 110, 40, 0.85, 8); }
    D.drawStars(f, t, A.stars, night);
    const R = A.riv;
    f.layer(R.far, 0.3, { x: -40, y: 130 });
    f.layer(R.bank, 1, { x: -40, y: 160 });
    const P = f.at(1);
    // the river: wide and moving, the moon in it
    for (let x = -40; x < 960; x++) for (let y = RIVER[0]; y < RIVER[1]; y++) P.put(x, y, (x * 2 + y * 7 + Math.floor(t * 8)) % 29 === 0 ? 0x8aa4c8 : y < RIVER[0] + 2 ? 0x3c4c6c : 0x2c3a5a);
    f.water(-40, RIVER[0], 960, RIVER[1], RIVER[0] - 1, 1);
    // the caravan: wives and children on the camels, the flocks driven before them (31:17-21)
    const go = s.track('caravan', n >= 17 && n <= 21 ? 1 : n >= 22 ? 1 : 0, 0.01);
    if (n >= 17 && n <= 21) {
      const goal = n === 17 ? 250 : n <= 19 ? 320 : n === 20 ? 460 : 600, lead = s.track('lead', goal, 5), moving = Math.abs(lead - goal) > 1;
      const inRiver = n === 21;
      const riders = ['jacob', 'rachel', 'leah', 'bilhah', 'zilpah'];
      for (let i = 4; i >= 0; i--) {
        const x = Math.round(lead - i * 52), y = inRiver ? RIVER[0] + 18 : RIVER[0] - 2;
        const top = D.camel(P, x, y, { pose: moving ? 'walk' : 'stand', dir: 1, frame: t * 3 + i, load: i + 2, t });
        D.person(D.scaled(f.at(1), x + 2, top, 2), x + 2, top, { who: riders[i], figure: i <= 1 ? riders[i] : 'crowd', pose: 'sit', dir: 1, blink: (t + i) % 4.4 < 0.12 });
      }
      for (let i = 0; i < 10; i++) D.creature(P, 'sheep', Math.round(lead + 40 + (i % 5) * 14), (inRiver ? RIVER[0] + 12 : RIVER[0] - 4) - (i >> 1) % 2 * 4, { dir: 1, frame: t * 4 + i });
      f.light(lead, RIVER[0] - 30, 120, 0.4, 1);
    }
    // Laban, away shearing his sheep (31:19), where Rachel takes the gods from his tent
    if (n === 19) { const G = P.as('teraphim'), gx = 240, gy = RIVER[0] - 50; for (let i = 0; i < 3; i++) { G.rect(gx + i * 6, gy, 4, 9, 0xc8a050); G.rect(gx + i * 6 + 1, gy - 3, 2, 3, 0xd8b868); G.glow(gx + i * 6 + 1, gy + 2, [1, 0.8, 0.4], 0.9); } f.light(gx, gy, 40, 0.4, 1); }
    // Laban and his kinsmen riding after them (31:22-23): dust on the road by day
    if (n === 22 || n === 23) {
      for (let i = 0; i < 6; i++) { const x = Math.round(270 + i * 26 + (n === 23 ? clamp(v / 6, 0, 1) * 120 : 0)), y = RIVER[0] - 4 + (i % 2) * 3; D.creature(P, 'donkey', x, y, { dir: 1, frame: t * 6 + i }); D.person(D.scaled(f.at(1), x, y - 9, 1), x, y - 9, { who: i === 0 ? 'laban' : 'son2', figure: i === 0 ? 'laban' : 'crowd', pose: 'sit', dir: 1, old: i === 0 }); }
      A.dust = 1;
    } else A.dust = 0;
    // God comes to Laban in a dream by night (31:24)
    A.warn = s.track('warn', n === 24 ? 1 : 0, 2.5);
    if (n === 24) { D.person(D.scaled(P, 300, RIVER[0] - 6, 2), 300, RIVER[0] - 6, { who: 'laban', old: true, pose: 'lie', dir: 1 }); }
    if (A.warn > 0.01) f.light(300, RIVER[0] - 40, 110, A.warn * 0.7, 1);
    f.layer(R.near, 1, { x: -40, y: RIVER[1] });
  }

  // ================================================================ Mount Gilead (31:25-55)
  const SADDLE = 250, HEAP_Y = 222;
  const hill = (x) => 214 - 46 * Math.exp(-(((x - 70) / 110) ** 2)) - 52 * Math.exp(-(((x - 440) / 120) ** 2)) + Math.sin(x / 23) * 2;
  function paintGilead(k) {
    const W = 560;
    const far = k.layer(W, 140);
    D.paintRange(far, { ridge: (x) => 30 + D.ridge(421, 0, 18, 70, 0.4)(x), cols: [0x7a9a7c, 0x5e7e68, 0x4a6656, 0x3a5046], foot: 0x9ab49c, grain: 22, seed: 421, light: -1 });
    // the oak woods of Gilead, dark clumps over the far slopes
    for (let i = 0; i < 420; i++) { const x = h2(i, 1) * W, y = 34 + h2(i, 2) * 100, r = 3 + h2(i, 3) * 4; far.ellipse(x, y, r * 1.3, r, (xx, yy) => (yy < y - r * 0.3 ? 0x6a8a5a : xx > x + r * 0.5 ? 0x2c4434 : 0x405c40)); }
    const land = k.layer(W, 120);
    D.paintLand(land, { top: 150, line: (x) => hill(x - 40), seed: 422, swell: 0.6, cols: [0xa8b080, 0x8c9a68, 0x748654, 0x5c7044, 0x485a38], marks: [['grass', 24, [0xb8c088, 0x7c8c58, 0x4c5a38]], ['stone', 6, [0xe8e0cc, 0xb0a48c, 0x746a5c]]] });
    const oaks = [0, 1, 2].map((i) => D.paintPlant(k, 'oak', 423 + i, 1.4 + i * 0.3, [0x9ab070, 0x6e8a50, 0x4e6a40, 0x364e32, 0x24382a]));
    const tents = [0, 1].map((i) => D.paintTent(k, { w: 76, h: 38, poles: 3, cols: i ? [0x7a6a5a, 0x5a4c42, 0x3e3430] : [0x4a3c3c, 0x342a2c, 0x221c20], stripe: i ? 0xa88a5a : 0xd88a9a, open: [0.35, 0.65] }));
    return { far, land, oaks, tents };
  }
  // the cairn of witness, rising stone by stone (31:46-52), with the standing pillar (31:45)
  function drawHeap(P, k, pillar, t) {
    const H = P.as('heap');
    if (pillar > 0.01) { const h = Math.round(56 * pillar); H.rect(SADDLE - 6, HEAP_Y - h, 13, h, (x) => (x < SADDLE - 2 ? 0xf0e8d8 : x > SADDLE + 3 ? 0x7a7066 : 0xc8bcac)); }
    const stones = Math.floor(k * 60);
    for (let i = 0; i < stones; i++) {
      const row = Math.floor(Math.sqrt(i * 1.6)), x = SADDLE + Math.round((h2(i, 1) - 0.5) * (80 - row * 8)), y = HEAP_Y - row * 6 + Math.round(h2(i, 2) * 2);
      H.ellipse(x, y, 6, 4, (xx, yy) => (yy < y - 1 ? PAL.stone[1] : xx > x + 1 ? PAL.stone[3] : PAL.stone[2]));
    }
  }
  const GIL_START = { jacob: 160, laban: 360, rachel: 100, leah: 120, kin1: 420, kin2: 440, bro1: 120, bro2: 90 };
  function gileadCast(n, v) {
    const at = {};
    const ja = { person: 'jacob', x: 200, dir: 1, scale: 2, y: 232 };
    const lb = { person: 'laban', old: true, x: 312, dir: -1, scale: 2, y: 232 };
    if (n === 25) { ja.x = 150; lb.x = 380; }
    if (n >= 26 && n <= 30) lb.hand = n === 29 ? [8, -18] : n === 30 ? [9, -12] : [7, -14];
    if (n === 31 || n === 32) ja.hand = n === 32 ? [8, -16] : [6, -12];
    if (n >= 33 && n <= 35) Object.assign(lb, { x: n === 33 ? 120 : 92, dir: -1, look: 'down' });
    if (n >= 36 && n <= 42) Object.assign(ja, { x: 222, hand: n === 36 ? [9, -18] : n === 38 || n === 40 ? [6, -20] : n === 42 ? [5, -22] : [8, -14], look: n === 40 ? 'up' : 'ahead' });
    if (n >= 36 && n <= 42) lb.look = 'down';
    if (n === 43 || n === 44) lb.hand = n === 43 ? [9, -12] : [8, -16];
    if (n === 45) Object.assign(ja, { x: SADDLE - 22, pose: 'work' });
    if (n === 46) Object.assign(ja, { x: 216, hand: [8, -14] });
    if (n === 47 || n === 48 || n === 51 || n === 52) lb.hand = [9, -14];
    if (n === 49 || n === 50) lb.hand = [5, -22];
    if (n === 53) { lb.hand = [5, -22]; ja.hand = [5, -22]; }
    if (n === 54) Object.assign(ja, { x: 210, pose: 'kneel', hand: [6, -14] });
    if (n === 55) Object.assign(lb, { x: v < 5 ? 150 : 460, dir: v < 5 ? -1 : 1, hand: v < 5 ? [8, -14] : null });
    at.jacob = ja; at.laban = lb;
    // Jacob's wives near his tents; Rachel sits on the camel saddle (31:34-35)
    at.rachel = { person: 'rachel', x: 92, dir: 1, scale: 2, y: 220, pose: n >= 33 && n <= 35 ? 'sit' : 'stand', look: n === 35 ? 'ahead' : 'ahead', hand: n === 35 ? [7, -10] : null };
    at.leah = { person: 'leah', x: 128, dir: 1, scale: 2, y: 226 };
    if (n === 55) { at.rachel.x = 136; at.leah.x = 158; }
    // the kinsmen on both sides, gathering stones (31:46)
    at.kin1 = { person: 'son2', x: 400, dir: -1, scale: 2, y: 214, pose: n === 46 ? 'work' : 'stand', hold: n === 46 ? undefined : 'staff' };
    at.kin2 = { person: 'jubal', x: 428, dir: -1, scale: 2, y: 222, pose: n === 46 || n === 54 ? 'work' : 'stand' };
    at.bro1 = { person: 'son', x: 160, dir: 1, scale: 2, y: 214, pose: n === 46 ? 'work' : 'stand' };
    if (n === 54) { for (const key of ['kin1', 'kin2', 'bro1']) at[key].pose = 'sit'; Object.assign(lb, { pose: 'sit', x: 290 }); }
    if (n === 55 && v > 5) { delete at.kin1; delete at.kin2; }
    return at;
  }
  function gilead(f, s, A, t, v, n, night) {
    f.camera(0);
    if (n !== 54) D.shine(f, n >= 55 ? 60 : n >= 36 ? 420 : 340, n >= 55 ? 150 : n >= 36 ? 80 : 30, { r: 11, halo: 70 }); else D.overcast(f);
    D.drawStars(f, t, A.stars, n === 54 ? night : 0);
    const G = A.gil;
    f.layer(G.far, 0.35, { x: -40, y: 92 });
    f.layer(G.land, 1, { x: -40, y: 150 });
    D.place(f, G.oaks[0], 20, Math.round(hill(20)) + 6); D.place(f, G.oaks[1], 510, Math.round(hill(510)) + 6); D.place(f, G.oaks[2], 340, Math.round(hill(340)) - 6);
    // the two camps on the two shoulders: Jacob's on the left, Laban's on the right
    D.place(f, G.tents[0], 70, 212); D.place(f, G.tents[1], 450, 204);
    const P = f.at(1);
    // the camel saddle Rachel sits on (31:34)
    P.rect(80, 210, 26, 8, (x, y) => (y === 210 ? 0xc89a5a : (x + y) % 5 === 0 ? 0xb04a3a : 0x8a3a2e));
    // Laban searching the tents: their doors lit as he goes in (31:33)
    A.search = s.track('search', n === 33 ? 1 : 0, 1.5);
    if (A.search > 0.01) f.light(70, 196, 50, A.search * 0.6, 1);
    drawHeap(P, s.track('heap', n >= 46 ? 1 : 0, n === 46 ? 6 : 2), s.track('pillar', n >= 45 ? 1 : 0, 2), t);
    // the meal on the heap (31:46, 31:54), the sacrifice's fire (31:54)
    if (n === 54) { D.fire(P.as('fire'), t, SADDLE + 40, 226, 6, 14, 1); f.light(SADDLE + 40, 216, 120, 0.7, 1); }
    D.drawCast(f, s, A.gilMem, gileadCast(n, v), GIL_START, { walk: () => (n === 55 ? { pace: 40, max: 5 } : { pace: 40, max: 4 }), wind: 0.5 });
    // the grandchildren kissed goodbye (31:55)
    if (n === 55 && v < 5) for (let i = 0; i < 3; i++) D.person(P, 176 + i * 10, 232, { who: ['son', 'son2', 'jubal'][i], figure: 'crowd', dir: 1 });
    A.n = n;
  }

  D.scene({
    id: 'gilead',
    textArea: 'top',
    verses: {
      '31:1': 'In the pasture among his speckled flock, Jacob hears Laban’s sons at the field’s edge: he has taken all our father had.',
      '31:2': 'He turns and sees Laban’s face: it is not toward him as before.',
      '31:3': 'He lifts his face: the LORD says, return to the land of your fathers, and I will be with you.',
      '31:4': 'He sends for Rachel and Leah to come out to him in the field.',
      '31:5': 'I see your father’s face is not toward me as before; but the God of my father has been with me.',
      '31:6': 'You know that with all my strength I have served your father.',
      '31:7': 'He has cheated me and changed my wages ten times; but God did not let him hurt me.',
      '31:8': 'If he said the speckled are your wages, the flock bore speckled; if the striped, they bore striped.',
      '31:9': 'So God has taken your father’s cattle and given them to me.',
      '31:10': 'In a dream at mating time I saw the rams leaping: striped, speckled and grizzled.',
      '31:11': 'The angel of God called me in the dream: Jacob. And I said, here I am.',
      '31:12': 'Lift up your eyes and see: I have seen all that Laban does to you.',
      '31:13': 'I am the God of Bethel, where you anointed the pillar. Arise, go back to the land of your kindred.',
      '31:14': 'Rachel and Leah answer: is there any portion left for us in our father’s house?',
      '31:15': 'Does he not count us strangers? He has sold us, and spent our price.',
      '31:16': 'All the riches God has taken from him are ours and our children’s. Do whatever God has told you.',
      '31:17': 'Jacob rises and sets his sons and his wives on the camels.',
      '31:18': 'He drives off all his cattle and goods, to go to Isaac his father in Canaan.',
      '31:19': 'Laban has gone to shear his sheep; Rachel steals the household gods from her father’s tent.',
      '31:20': 'Jacob steals away by night, and tells Laban nothing.',
      '31:21': 'He flees with all he has, crosses the river under the moon, and sets his face toward Mount Gilead.',
      '31:22': 'On the third day Laban is told that Jacob has fled.',
      '31:23': 'He takes his kinsmen and rides after him seven days, and overtakes him in the hills of Gilead.',
      '31:24': 'That night God comes to Laban in a dream: take heed, say nothing to Jacob, good or bad.',
      '31:25': 'The wooded hills of Gilead: Jacob’s tents on one shoulder of the mountain, Laban’s on the other.',
      '31:26': 'Laban comes across to him: what have you done, carrying off my daughters like captives of the sword?',
      '31:27': 'Why did you flee in secret, and not let me send you off with songs, tambourine and harp?',
      '31:28': 'You did not let me kiss my sons and daughters. You have done foolishly.',
      '31:29': 'It is in my power to harm you; but your father’s God spoke to me last night.',
      '31:30': 'Even if you longed for your father’s house, why did you steal my gods?',
      '31:31': 'Jacob answers: because I was afraid you would take your daughters from me by force.',
      '31:32': 'Whoever has your gods shall not live. Search, and take what is yours. He does not know Rachel took them.',
      '31:33': 'Laban goes into Jacob’s tent, and Leah’s, and the maids’, and finds nothing; then into Rachel’s.',
      '31:34': 'Rachel has put the gods in the camel’s saddle and sits on it. Laban searches all the tent and finds nothing.',
      '31:35': 'Let not my lord be angry that I cannot rise before you; the way of women is upon me.',
      '31:36': 'Jacob is angry and rounds on Laban: what is my trespass, that you have hunted me so hotly?',
      '31:37': 'You have searched all my stuff; set here before our kinsmen anything of yours that you found.',
      '31:38': 'Twenty years I have been with you; your ewes and goats did not miscarry, and I ate none of your rams.',
      '31:39': 'What beasts tore I did not bring you; I bore the loss, stolen by day or by night.',
      '31:40': 'By day the drought consumed me, and the frost by night, and sleep fled from my eyes.',
      '31:41': 'Fourteen years for your two daughters, six for your flock; and you changed my wages ten times.',
      '31:42': 'If the God of my father, the Fear of Isaac, had not been with me, you would have sent me away empty.',
      '31:43': 'Laban answers: the daughters are my daughters, the children my children, the flocks my flocks.',
      '31:44': 'Come, let us make a covenant, you and I, and let it be a witness between us.',
      '31:45': 'Jacob takes a stone and sets it up as a pillar in the saddle between the camps.',
      '31:46': 'Gather stones! His kinsmen heap them up round the pillar, and they eat there on the heap.',
      '31:47': 'Laban calls it Jegar-sahadutha; Jacob calls it Galeed.',
      '31:48': 'This heap is a witness between me and you today.',
      '31:49': 'And Mizpah: the LORD watch between me and you when we are apart.',
      '31:50': 'If you afflict my daughters, or take other wives, God is witness between us.',
      '31:51': 'See this heap and this pillar, which I have set between us.',
      '31:52': 'I will not pass over it to you to harm you, nor you over it to me.',
      '31:53': 'Both lift their hands: the God of Abraham and of Nahor judge between us. Jacob swears by the Fear of Isaac.',
      '31:54': 'Dusk. Jacob offers a sacrifice on the mountain, and they eat bread together and stay the night.',
      '31:55': 'At dawn Laban kisses his daughters and grandchildren, blesses them, and goes home.',
    },

    setup(k) {
      return { pas: paintPasture(k), pasMem: {}, riv: paintRiver(k), gil: paintGilead(k), gilMem: {}, stars: D.makeStars(240, 700, 150) };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      const { night } = D.daylight(f, s, SKIES, skyName(n), where === 'pasture' ? 120 : where === 'river' ? 160 : 150, 3);
      f.haze = 0.09; f.wash = 0.65;
      if (where === 'pasture') pasture(f, s, A, t, v, n); else if (where === 'river') river(f, s, A, t, v, n, night); else gilead(f, s, A, t, v, n, night);
      A.n = n; A.where = where;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'pasture' && A.dream > 0.01) D.haze(f, t, 90, 160, 0xe8e0f8, A.dream * 0.4, 0.02);
      if (A.where === 'river') {
        if (A.dust) D.particles(t, 0.1, 3, (i, age, k) => f.puff(f.sx(200 + (i % 9) * 24, 1) - age * 10, RIVER[0] - 6 - age * 6, 2 + k * 6, 0.45 * (1 - k), 0xe0d0b0));
        if (A.warn > 0.01) D.shaft(f, t, f.sx(300, 1), RIVER[0] - 6, A.warn * 0.7, { spread: 30, lean: 40, color: 0xf0f0ff });
      }
      if (A.where === 'gilead') D.haze(f, t, 120, 170, A.n >= 55 ? 0xfce0d0 : 0xe0ece0, 0.35, 0.02);
    },
  });
})(globalThis.Diorama);
