// Leviticus 4. Four who sinned without knowing it, the anointed priest, the whole people, a ruler, and anyone at all, and
// what is done for each. For the first two the blood goes in before the veil, and the bullock out to the place of ashes.
// The court is seen from its gate, looking west, so the lampstand is on the left within and the sun sets behind the tent.
// Its own: the white walls of the court running away from us to the small tent under one snow mountain; the veil with its
// woven cherubim, blue and gold by lamplight; and an almond in blossom over the ash place, its petals always falling.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, smooth } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => ([5, 6, 7, 16, 17, 18].includes(n) ? 'holy' : [11, 12, 13, 21, 27, 28, 32].includes(n) ? 'ashes' : 'court');
  const DARK = [0, 0, 0, 0, 0];
  const SKIES = {
    dawn: { cols: [0x3c4c94, 0x8078b4, 0xd89cb0, 0xfcc4a4, 0xffe8c0], amb: [0.96, 0.88, 0.92] },
    spring: { cols: [0x2c78c4, 0x60acdc, 0xa0d4e4, 0xd8ecdc, 0xfcf4c8], amb: [1.08, 1.04, 0.92] },
    gold: { cols: [0x4c68b0, 0x98a0c4, 0xecc49c, 0xffd888, 0xfff0b4], amb: [1.08, 0.95, 0.76] },
    coral: { cols: [0x34307c, 0x80508c, 0xd86c7c, 0xfc9c68, 0xffd888], amb: [0.95, 0.77, 0.74] },
    dusk: { cols: [0x1c2064, 0x4c3c88, 0x9c5490, 0xe47c78, 0xfcbc7c], amb: [0.76, 0.64, 0.8] },
    night: { cols: [0x080e34, 0x121e58, 0x24347c, 0x445498, 0x7c80b0], amb: [0.48, 0.54, 0.84] },
    stars: { cols: [0x0a0e38, 0x1c1c5c, 0x3c2c7c, 0x783c84, 0xc86480], amb: [0.6, 0.52, 0.78] },
    lamps: { cols: DARK, amb: [0.78, 0.72, 0.78] },
    lampsLow: { cols: DARK, amb: [0.5, 0.46, 0.68] },
  };
  const skyOf = (n) => (n <= 2 ? 'dawn' : n <= 4 ? 'spring' : n <= 7 ? 'lamps' : n <= 12 ? 'spring' : n === 13 ? 'night' : n <= 15 ? 'spring' : n <= 18 ? 'lampsLow'
    : n <= 20 ? 'gold' : n === 21 ? 'coral' : n <= 28 ? 'spring' : n <= 32 ? 'gold' : n === 33 ? 'coral' : n === 34 ? 'dusk' : 'stars');

  const GRASS = [0xc8dc88, 0x98c464, 0x68a048, 0x48803c, 0x305c34];
  const TURF = [['grass', 12, [0xe4f0a0, 0x9ccc60, 0x386c38]], ['stone', 1.5, [0xf0e4d0, 0xb4a89c, 0x706870]], ['grass', 2.6, [0xfff0f0, 0xf0a8b8, 0x486c38]]];
  const WOVEN = [[0xe8c49c, 0xb88868, 0x7c5850], [0xc89878, 0x946458, 0x604448], [0xf0dcb8, 0xc8a484, 0x8c6c60]];
  const DUST = [0xf4dcac, 0xe0c08c, 0xc49c70];
  const RED = 0x9c2430;
  const PRIEST = { person: 'eleazar', cloth: [0xfffaf0, 0xe8e0d4, 0xb4acb0], turban: [0xfffaf0, 0xc8c0c4] };
  const RULER = { person: 'boaz', cloth: [0xa870c4, 0x784898, 0x4c2c68], turban: [0xf8ecd0, 0xc8a884] };
  const WOMAN = { person: 'ruth', cloth: [0xe88858, 0xbc5844, 0x803838] };
  const MAN = { person: 'jacob', cloth: [0x5ca4b4, 0x387890, 0x24506c] };
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, cols.length - 1)];

  // ---- the court, from its gate
  const ALTAR = 240, FOOT = 214, FAR = 152;
  function paintCourt(k) {
    const range = k.layer(560, 150), land = k.layer(560, 270 - 132), walls = k.layer(560, 270), clouds = k.layer(900, 60);
    const wild = D.ridge(52, 0, 11, 26, 0.6);
    const peak = (x) => 6 + Math.min(Math.abs(x - 338) * 0.62 + 5 * Math.sin(x / 11), 60 + Math.abs(x - 150) * 0.11, 74 + Math.abs(x - 520) * 0.3) + wild(x) * 0.8 + 6;
    D.paintRange(range, { ridge: peak, cols: [0xd4d4e4, 0x9ca8cc, 0x7480b0, 0x545c90], foot: 0xc0d0b8, grain: 20, light: -1, snow: 24, seed: 53 });
    const worn = (x, y) => {
      const p = (y - FAR) / 118, rough = (vnoise(x / 13, y / 4, 61) - 0.5) * 26 * (0.3 + p);
      const path = y > FAR && Math.abs(x - 280 + Math.sin(y / 15) * 5) + rough < 13 + p * 26, ring = ((x - 280) / 92) ** 2 + ((y - 221) / 15) ** 2 + rough / 34 < 1;
      return path || ring ? pick(DUST, 0.3 + vnoise(x / 17, y / 3, 62) * 2.2, x, y) : null;
    };
    D.paintLand(land, { top: 132, line: (x) => 138 + Math.sin(x / 50) * 3, cols: GRASS, marks: TURF, over: worn, seed: 54 });
    D.paintCourtWalls(walls, FAR);
    D.paintCloud(clouds, 'cumulus', 55, [0xffffff, 0xf0f0f4, 0xd0dcec, 0xb0c0dc], 0.4);
    const tents = [58, 59, 60].map((seed, i) => D.paintTent(k, { w: 46, h: 24, poles: 2, shut: true, cols: WOVEN[i] }));
    return { range, land, walls, clouds, tents, palm: D.paintPlant(k, 'date', 56, 0.62), altar: D.paintAltar(k, 50), front: D.paintTentFront(k) };
  }

  // ---- the place of ashes, outside the camp
  const HEAP = 372;
  const brow = (x) => 184 + 26 * smooth((x - 170) / 260) + Math.sin(x / 31) * 2;
  function paintAshes(k) {
    const range = k.layer(560, 120), vale = k.layer(560, 110), land = k.layer(560, 110);
    const wild = D.ridge(81, 44, 30, 46, 0.45);
    D.paintRange(range, { ridge: (x) => Math.max(4 + Math.sin(x / 9), wild(x)), cols: [0xc4d0e8, 0x90a4d0, 0x6c80b4, 0x50609c], foot: 0xc8dcc0, grain: 17, light: 1, snow: 11, seed: 82 });
    const stream = (x, y) => Math.abs(y - 152 - Math.sin(x / 47) * 6 - x * 0.03) < 1.6;
    D.paintLand(vale, { top: 122, line: (x) => 126 + Math.sin(x / 60) * 4, bottom: 232, cols: [0xccdca0, 0xacd07c, 0x84b45c, 0x649c50, 0x4c8448], marks: [['grass', 5, [0xd8e898, 0x8cbc60, 0x54884c]]], seed: 83,
      over: (x, y) => (stream(x, y) ? pick([0xd0ecf0, 0x80bcd8, 0x5494bc], vnoise(x / 6, y, 84) * 2.4, x, y) : null) });
    const way = (x, y, p) => (Math.abs(x - 330 - 46 * Math.sin(p * 3.1) - p * 26) < 5 + p * 13 + (vnoise(x / 8, y / 4, 86) - 0.5) * 8 ? pick(DUST, vnoise(x / 13, y / 3, 87) * 2.6, x, y) : null);
    D.paintLand(land, { top: 160, line: (x) => brow(x - 40), cols: GRASS, marks: TURF, over: way, seed: 85 });
    const PINK = [0xfffaf4, 0xfce0e4, 0xf4b8c8, 0xd08cac, 0x94608c];
    return { range, vale, land, heap: D.paintAshHeap(k), camp: D.paintCamp(k, WOVEN), almond: D.paintPlant(k, 'oak', 90, 1.62, PINK), sprig: D.paintPlant(k, 'oak', 91, 0.42, PINK) };
  }

  // ==== the court
  // What each offering is, who brings it, and how near to us they stand.
  const OFFERINGS = [
    { last: 10, beast: 'bull', who: 'aaron', dress: PRIEST, from: 3, hand: 4, x: 334, y: 230, reach: 31 },
    { last: 20, beast: 'bull', who: 'elder', dress: { person: 'abram' }, from: 14, hand: 15, x: 334, y: 230, reach: 31 },
    { last: 26, beast: 'buck', who: 'ruler', dress: RULER, from: 23, hand: 24, x: 372, y: 254, reach: 39, scale: 2, after: 344 },
    { last: 31, beast: 'doe', who: 'woman', dress: WOMAN, from: 29, hand: 29, x: 178, y: 256, reach: 39, scale: 2, after: 150 },
    { last: 35, beast: 'lamb', who: 'man', dress: MAN, from: 33, hand: 33, x: 322, y: 232, reach: 23, after: 304 },
  ];
  function court(f, s, A, t, v, n) {
    const C = A.court, sky = skyOf(n), fire = s.track('fire', sky === 'stars' ? 1 : sky === 'dusk' ? 0.4 : 0, 3), P = f.at(1), o = OFFERINGS.find((e) => n <= e.last);
    f.camera(s.track('camC', n >= 22 && n <= 24 ? 14 : n === 1 ? -6 : 0, 4));
    if (sky === 'dawn' || fire > 0.05) D.overcast(f);
    else D.shine(f, ...(sky === 'gold' ? [150, 84] : sky === 'coral' ? [138, 112] : [92, 40]), { r: 10, halo: 110 });
    if (fire > 0.2) D.drawStars(f, t, A.stars, fire);
    D.drift(f, t, C.clouds, 0.1, 2, { y: 52, reveal: 0.95 - fire * 0.6 });
    f.layer(C.range, 0.3, { x: -40, y: 10 });
    f.layer(C.land, 1, { x: -40, y: 132 });
    for (const [x, y, i] of [[86, 143, 0], [40, 146, 1], [-4, 152, 2], [396, 143, 1], [444, 147, 2], [486, 153, 0]]) D.place(f, C.tents[i], x, y);
    D.place(f, C.palm, 122, 150); D.place(f, C.palm, 66, 153); D.place(f, C.palm, 414, 152);
    f.layer(C.walls, 1, { x: -40 });
    D.place(f, C.front, 240, 162);
    D.drawCloud(P, t, 240, 108, 48, 25, fire);
    if (n <= 2) {
      const voice = s.track('voice', n === 1 && v > 0.6 ? 1 : 0.3, 2.5);
      f.light(240, 150, 80, 0.7 * voice, 1);
      for (let y = 118; y < 161; y++) for (let x = 226; x < 255; x++) if (bayer(x, y) < 0.32 * voice) P.glow(x, y, [1, 0.88, 0.56], 0.9);
    }

    const burning = [10, 19, 20, 26, 31, 35].includes(n), blaze = s.track('blaze', burning && v > 0.8 ? 1 : 0.25, 2.5);
    A.smoke = [ALTAR, 176, blaze];
    D.fire(P.as('fire'), t, ALTAR, 188, Math.round(15 + blaze * 5), Math.round(9 + blaze * 24), 1);
    f.light(ALTAR, 182, 70 + blaze * 60, 0.45 + blaze * 0.5 + Math.sin(t * 7) * 0.04, 1);
    D.place(f, C.altar, ALTAR, FOOT);
    const horns = s.track('horns', ([25, 30, 34].includes(n) && v > 1) || [26, 31, 35].includes(n) ? 1 : 0, 1);
    for (const x of [ALTAR - 25, ALTAR + 23]) if (horns > 0) P.rect(x, 182, 2, 2 + Math.round(horns * 5), RED);
    const poured = s.track('poured', [9, 10, 19, 20, 26, 31, 35].includes(n) || (n === 8 && v > 0.6) || ([25, 30, 34].includes(n) && v > 2.4) ? 1 : 0, 2);
    for (let i = 0; i < 34 * poured; i++) P.rect(ALTAR - 24 + Math.round(h2(i, 5) * 46), FOOT - 1 + Math.round(h2(i, 6) * 3), 3, 1, i % 3 ? RED : 0x6c1c28);

    const here = n >= o.from && n <= o.hand;
    const arrive = o.x + (n === o.from && v < 0.3 ? 90 : 0), walk = D.walk(s, A.mem, `${o.beast}${o.from}`, arrive, { pace: 26, max: 4 });
    if (here) D.drawBeast(f, A.beasts[o.beast], Math.round(walk.x), o.y, { dir: -1, pose: walk.walking ? D.gait(t, true) : n === o.hand && v > 3 ? 'down' : 'stand', name: 'offering' });

    const cast = {};
    if (n <= 2) cast.moses = { x: n === 1 ? (v < 0.4 ? 300 : 272) : 262, y: 184, dir: n === 1 ? -1 : 1, look: n === 1 ? 'up' : 'ahead', hold: 'staff', hand: n === 2 && v > 1 ? [8, -19] : null };
    if (here || n === 22) cast[o.who] = { ...o.dress, x: n === 22 ? (v < 0.4 ? 200 : 262) : arrive - o.reach - (n === o.hand ? 2 : 6), y: o.y + 1, scale: o.scale, dir: 1, look: n === 22 || n === o.hand ? 'down' : 'ahead', hand: n === o.hand && v > 0.8 ? [9, -15] : null };
    else if (n >= 25) cast[o.who] = { ...o.dress, x: o.after, y: o.y - 3, scale: o.scale, dir: o.after < ALTAR ? 1 : -1, pose: burning && v < 2.4 ? 'kneel' : 'stand', look: burning ? 'up' : 'ahead' };
    const busy = [8, 9, 25, 30, 34].includes(n), side = n > 28 && n < 32 ? 1 : -1;
    if (n >= 3) cast.priest = { ...PRIEST, x: ALTAR + side * (busy ? 34 : 44), y: FOOT + 2, dir: -side, look: n === 8 ? 'down' : burning ? 'up' : 'ahead',
      hand: n === 8 ? [9, -8] : [9, 25, 30, 34].includes(n) && v > 0.5 ? (v > 2.4 && n > 9 ? [9, -8] : [8, -26]) : burning ? [8, -20] : null };
    if (n === 8 || n === 9) cast.helper = { ...PRIEST, x: n === 8 ? 310 : ALTAR + 34, y: 218, dir: n === 8 ? 1 : -1, pose: n === 8 ? 'work' : 'stand', hand: n === 9 ? [8, -22] : null };
    const at = D.drawCast(f, s, A.mem, cast, { moses: 300, aaron: 390, elder: 390, ruler: 200, woman: 330, man: 330, priest: 196, helper: 310 }, { walk: () => ({ pace: 28, max: 4 }), wind: 0.4 });
    if (busy && n !== 9 && at.priest) {
      const x = Math.round(at.priest.x) - side * 9, y = at.priest.y - (v > 2.4 || n === 8 ? 9 : 14);
      D.drawVessel(P, x, y, 3);
      if (v > (n === 8 ? 0.6 : 2.4) && v < 6) for (let j = 2; j < 9; j++) P.put(x - side * 3 + (Math.floor(t * 9 + j) % 3 === 0), y + j, 0xb43038);
    }
    if ((n === 8 || n === 9) && at.helper) {
      const x = n === 8 ? 322 : Math.round(at.helper.x) - 9, y = n === 8 ? 220 : at.helper.y - 22;
      D.drawVessel(P, x, y, 7, n === 8 ? smooth((v - 1) / 2.5) : 1, n === 9);
    }
    D.drawCrowd(f, s, A.mem, 'people', 38, (i) => {
      if (n !== 2 && (n < 14 || n > 20)) return null;
      if (n === 15 && i < 5) return { x: [306, 292, 318, 296, 332][i], y: [219, 225, 214, 238, 213][i], dir: 1, look: 'down', hand: i < 3 ? [8, -15] : null, who: ['abram', 'jacob', 'laban', 'reuel', 'isaac'][i], old: true };
      const left = i % 2, row = h2(i, 45), aside = (h2(i, 46) - 0.5) * (34 + row * 46);
      return { x: Math.round(left ? 144 - row * 70 + aside : 398 + row * 34 + aside * 0.8), y: Math.round(188 + row * 66), dir: left ? 1 : -1, look: n === 20 && v > 1 + h2(i, 47) * 2 ? 'up' : n === 19 && i % 3 ? 'down' : 'ahead' };
    }, { dur: 2.6 });
  }

  // ==== before the veil
  const { WIDE, ROOF, FLOOR } = D.HOLY;
  function holy(f, s, A, t, v, n) {
    const H = A.holy, P = f.at(1), late = n > 10, m = late ? n - 11 : n;
    f.camera(0);
    D.overcast(f);
    f.layer(H.room, 1);
    const beyond = s.track('beyond', m === 6 ? 1 : 0.35, 3) * (0.9 + Math.sin(t * 0.8) * 0.1);
    for (let y = ROOF + 6; y < FLOOR; y++) for (const x of [WIDE[0] + 7, WIDE[1] - 8]) for (let i = 0; i < 5; i++) if (bayer(x + i, y) < beyond * (1 - i / 5)) P.glow(x + (x < 240 ? i : -i), y, [1, 0.88, 0.6], beyond);
    D.place(f, H.table, 404, 226);
    D.place(f, H.lampstand, 82, 230);
    D.drawLamps(P, t, 82, 230);
    f.light(83, 164, 230, 0.95 + Math.sin(t * 5) * 0.03, 1);
    const near = m === 7 ? 224 : m === 6 ? 206 : v < 0.4 ? 140 : 190, dip = m === 6 && v > 0.8, beat = D.mod(v - 1, 0.75), count = clamp(Math.ceil((v - 1) / 0.75), 0, 7);
    const priest = { ...PRIEST, x: near, y: 226, scale: 2, dir: 1, look: m === 6 ? 'ahead' : 'down', hand: dip && count < 7 && beat < 0.4 ? [10, -21] : m === 7 && v > 1 ? [8, -19] : [6, -13] };
    D.place(f, H.incense, 258, 222);
    if (m === 7) for (const x of [246, 269]) P.rect(x, 180, 2, Math.round(7 * s.track('gold', v > 1.4 ? 1 : 0, 1.2)), RED);
    const me = Object.values(D.drawCast(f, s, A.mem, { [late ? 'night' : 'day']: priest }, { day: 140, night: 140 }, { walk: () => ({ pace: 30, max: 3 }), wind: 0.1 }))[0];
    if (me) {
      const x = Math.round(me.x) + 9, y = 202;
      D.drawVessel(P, x, y, 5);
      P.rect(x - 4, y - 1, 9, 1, RED);
    }
    if (m >= 6) for (let i = 0; i < (m === 6 ? count : 7); i++) {
      const x = 284 + i * 8, y = 207 + (i % 2) * 3, fall = m === 6 && i === count - 1 && beat < 0.4 ? beat / 0.4 : 1;
      if (fall < 1) P.rect(lerp(232, x, fall), lerp(184, y, fall * fall) - Math.sin(fall * Math.PI) * 12, 2, 2, 0xc83840);
      else P.rect(x, y, 4, 1, RED);
    }
    for (const x of [255, 258, 261]) P.glow(x, 184, 0xffa858, 1 + Math.sin(t * 4 + x) * 0.2);
  }

  // ==== outside the camp
  function ashes(f, s, A, t, v, n) {
    const Z = A.ashes, P = f.at(1), sky = skyOf(n), dark = s.track('dark', n === 13 ? 1 : 0, 2);
    f.camera(s.track('camZ', n === 27 ? -10 : n === 32 ? 6 : 0, 4));
    if (n === 13) { D.overcast(f); D.drawStars(f, t, A.stars, dark); D.moon(f, 330, 44, 0.8, 11); }
    else D.shine(f, ...(sky === 'coral' ? [404, 98] : sky === 'gold' ? [390, 74] : [350, 40]), { r: 10, halo: 110 });
    f.layer(Z.range, 0.3, { x: -40, y: 38 });
    f.layer(Z.vale, 0.8, { x: -40, y: 122 });
    D.drawCamp(f, t, Z.camp, 330, 171, 0.8, dark, (i) => n === 13 && h2(i, 12) * 7 > v - 0.5);
    f.light(100, 170, 150, 0.22 * dark, 1);

    f.layer(Z.land, 1, { x: -40, y: 160 });
    D.place(f, Z.sprig, 214, 196); D.place(f, Z.sprig, 462, 216);
    D.place(f, Z.almond, 88, 224);
    D.place(f, Z.heap, HEAP + 46, 238);
    const lit = n === 12 ? s.p('4:12', 3.5) : n === 21 ? 0.45 + 0.55 * s.p('4:21', 3) : n === 13 ? 0.16 : 0, fx = HEAP - 26, fy = 240;
    if (n <= 21) {
      for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r; i++) P.rect(fx - 22 + i * 9 + r * 4, fy - 3 - r * 4, 9, 4, (x, y) => [0xc89c70, 0x80583c, 0x5e4030, 0x402c26][D.mod(y, 4)]);
      if (n > 11) P.ellipse(fx, fy - 14, 17, 5, (x, y) => pick([0xb87048, 0x844c38, 0x583430], (y - fy + 19) / 4, x, y));
      if (lit > 0.03) D.fire(P.as('fire'), t, fx, fy - 9, Math.round(7 + 13 * lit), Math.round(6 + 36 * lit), 1);
      f.light(fx, fy - 18, 50 + 100 * lit, lit * 1.1, 1);
    }
    A.smoke = [f.sx(fx, 1), fy - 16 - 30 * lit, lit];
    // two men with a pole between them, and the bullock's hide slung from it
    if (n === 11 || n === 12 || n === 21) {
      const q = n === 21 ? 1 : s.p('4:11', 5.5), x = Math.round(lerp(238, 292, q)), y = Math.round(lerp(212, 238, q)), going = q < 0.98 && n === 11, down = n !== 11;
      ['aaron', 'eleazar'].forEach((who, i) => D.person(P, down && i ? HEAP + 28 : x + i * 36 - (down ? 12 : 0), y + i, { ...PRIEST, who, dir: down && i ? -1 : 1, pose: going ? 'walk' : 'stand', frame: t * 4 + i * 2,
        look: n === 21 ? 'up' : down ? 'down' : 'ahead', hand: down ? (n === 12 && v < 3 ? [8, -13] : null) : [4, -19] }));
      if (!down) {
        P.rect(x - 4, y - 21, 48, 2, 0x80583c);
        P.poly([[x + 7, y - 20], [x + 31, y - 20], [x + 26, y - 6], [x + 12, y - 6]], (px, py) => pick([0xd88c58, 0xb06844, 0x7c4838], (py - y + 20) / 6, px, py));
      }
    }
    // the flock under the blossom, and the one that is chosen
    if (n >= 27) {
      const flock = Array.from({ length: 13 }, (_, i) => ({ i, x: Math.round([262, 330, 420][i % 3] + (h2(i, 21) - 0.5) * 86 + Math.sin(t * 0.2 + i * 2) * 5), y: Math.round(219 + h2(i, 22) * 40) }));
      for (const g of flock.sort((a, b) => a.y - b.y)) D.drawBeast(f, A.beasts[g.i % 2 ? 'lamb' : g.i % 4 ? 'kid' : 'dark'], g.x, g.y, { dir: Math.cos(t * 0.2 + g.i * 2) > 0 ? 1 : -1, pose: Math.sin(t * 0.3 + g.i * 3) > -0.5 ? 'graze' : 'stand' });
      const leave = n === 32 ? D.walk(s, A.mem, 'led', v < 0.4 ? 206 : 262, { pace: 12, max: 6 }) : null;
      if (n === 28) D.drawBeast(f, A.beasts.kid, 172, 244, { dir: -1, name: 'offering' });
      if (n === 32) D.drawBeast(f, A.beasts.lamb, Math.round(leave.x), 246, { dir: 1, pose: D.gait(t, leave.walking), name: 'offering' });
      const cast = n === 32 ? { herdsman: { ...MAN, x: v < 0.4 ? 180 : 236, y: 247, dir: 1, hold: 'staff' } }
        : { goatwife: { ...WOMAN, x: n === 28 ? 149 : v < 0.4 ? 90 : 116, y: 245, dir: 1, look: n === 27 ? 'down' : 'ahead', hand: v < 2 ? null : n === 28 ? [9, -14] : [4, -15] } };
      D.drawCast(f, s, A.mem, cast, { goatwife: 90, herdsman: 180 }, { walk: () => ({ pace: 14, max: 5 }), wind: 0.6 });
    }
    for (let i = 0; i < 44; i++) { // petals
      const age = D.mod(t * (0.05 + h2(i, 31) * 0.04) + h2(i, 32), 1), x = 14 + h2(i, 33) * 160 + age * (70 + h2(i, 34) * 130) + Math.sin(t * 1.3 + i) * 5;
      P.rect(Math.round(x), Math.round(120 + h2(i, 35) * 30 + age * 125), 1 + (i % 3 === 0), 1, i % 2 ? 0xfff0f0 : 0xf8c0d0);
    }
    if (n !== 13) D.flock(f.at(0, { sky: false }), t, 5, 84, 0x5c5c80);
  }

  D.scene({
    id: 'sin-offering',
    textArea: 'top',
    verses: {
      '4:1': 'At dawn Moses comes before the tent, and light gathers in its doorway.',
      '4:2': 'He turns to the people in the court, to tell them of sins done unawares.',
      '4:3': 'The anointed priest has sinned; he leads in a young bullock without blemish.',
      '4:4': 'He lays his hand on its head before the tent, and it sinks to the ground.',
      '4:5': 'He carries a bowl of its blood into the holy place, where the seven lamps burn.',
      '4:6': 'Seven times he sprinkles it on the ground before the veil.',
      '4:7': 'He touches the horns of the golden incense altar with it.',
      '4:8': 'The rest is poured out at the foot of the great altar, and the fat is taken.',
      '4:9': 'The fat and the two kidneys are lifted to the altar in a bronze dish.',
      '4:10': 'The priest burns them, and the flames leap up.',
      '4:11': 'The hide and all the rest are carried out of the camp on a pole.',
      '4:12': 'In the clean place where the ashes are poured, it burns on a fire of wood.',
      '4:13': 'Night. The whole people have sinned and do not know it; the lamps go out one by one.',
      '4:14': 'Now it is known. The people fill the court, and a bullock is brought.',
      '4:15': 'The elders gather round and lay their hands on its head.',
      '4:16': 'By night the priest carries the blood in, and the gold shines in the dark.',
      '4:17': 'Seven times again before the veil, with light along its edges.',
      '4:18': 'He puts blood on the horns of the golden altar for all the people.',
      '4:19': 'In the evening the fat is burned, and the people bow their heads.',
      '4:20': 'Atonement is made; one after another they look up, forgiven.',
      '4:21': 'Outside the camp the second bullock burns against the setting sun.',
      '4:22': 'A ruler of the people walks into the court alone, his head bowed.',
      '4:23': 'He has learned what he did, and brings a male goat without blemish.',
      '4:24': 'He lays his hand on the goat’s head, and it goes down.',
      '4:25': 'The priest puts the blood on the horns of the great altar, and pours the rest at its foot.',
      '4:26': 'The fat burns; the ruler kneels, then rises forgiven.',
      '4:27': 'Under the almond blossom a woman of the common people stops, a hand to her heart.',
      '4:28': 'She goes to the flock and chooses a female goat without blemish.',
      '4:29': 'Late in the day she lays her hand on its head.',
      '4:30': 'The priest puts its blood on the horns of the altar, and pours out the bowl.',
      '4:31': 'The smoke goes up, a sweet savour; she kneels, and rises forgiven.',
      '4:32': 'Another comes down through the flock with a female lamb beside him.',
      '4:33': 'The sun is setting as he lays his hand on the lamb’s head.',
      '4:34': 'At dusk its blood is put on the horns and poured out below.',
      '4:35': 'The last offering burns under the stars, and he too is forgiven.',
    },
    setup(k) {
      const RUST = [0xf0b070, 0xcc7c48, 0x9c5434, 0x6c3830, 0x40242c], BLACK = [0x8c7c80, 0x5c5058, 0x403842, 0x2c2632, 0x1c1822], WOOL = [0xfffcf0, 0xf0e4d0, 0xd0c0b0, 0x9c8c8c, 0x6c5c64];
      return {
        mem: {}, stars: D.makeStars(140, 520, 130), court: paintCourt(k), holy: D.paintHolyPlace(k), ashes: paintAshes(k),
        beasts: { bull: D.beasts(k, 'cow', RUST, 1), buck: D.beasts(k, 'goat', BLACK, 2), doe: D.beasts(k, 'goat', RUST, 2), kid: D.beasts(k, 'goat', RUST, 1), dark: D.beasts(k, 'goat', BLACK, 1), lamb: D.beasts(k, 'sheep', WOOL, 1) },
      };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), 145, 2);
      f.haze = where === 'holy' ? 0.05 : 0.08;
      f.wash = 0.45;
      ({ court, holy, ashes })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, where = placeOf(num(s.cur)), late = ['coral', 'dusk', 'stars', 'night'].includes(skyOf(num(s.cur)));
      if (where === 'holy') { D.rise(f, t, 258, 183, 2, 0.75, 14, 0xc0c4e8); return; }
      const [x, y, k] = A.smoke;
      D.rise(f, t, f.sx(x, where === 'court' ? 1 : 0), y, where === 'court' ? 3 : 5, k, 56, late ? 0xf0b0a0 : 0xe8e4ec);
      if (where === 'ashes') D.rise(f, t, f.sx(362, 0.8), 156, 1, 0.6, 20, 0xf4f0f0);
    },
  });
})(globalThis.Diorama);
