// Genesis 29. Spring in the east country: a well in a green field outside Haran with a great round
// stone on its mouth, three flocks lying round it waiting. Jacob talks with the shepherds; Rachel comes
// with her father's sheep, and he rolls the stone away alone, waters her flock, kisses her and weeps.
// Laban runs out to embrace him. Jacob asks for Rachel and serves seven years, the seasons going round
// the field like days. Then Laban's court at night, seen from among the wedding guests: a veiled bride
// led in, and in the morning it is Leah. A week, then Rachel too, and seven more years; and the LORD
// sees Leah, who bears Reuben, Simeon, Levi and Judah.
// Its own: the great stone. A green field, the one green of the book so far, round a millstone-sized
// lid on a well; then lamplight seen over the heads and shoulders of a crowd.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 20 ? 'field' : 'court');

  const SKIES = {
    spring: { cols: [0x6c9ed6, 0x98bede, 0xd4e2dc, 0xeef0d8, 0xf8f6e4], amb: [1.06, 1.06, 0.98] },
    noon: { cols: [0x6094d0, 0x8cb6da, 0xcce0e0, 0xeaf0dc, 0xf6f6e6], amb: [1.12, 1.1, 1.0] },
    evening: { cols: [0x4c5c9c, 0x8c7ca8, 0xe0a088, 0xf6bc7c, 0xffd496], amb: [1.0, 0.86, 0.74] },
    night: { cols: [0x080c22, 0x10183a, 0x1a2450, 0x26305e, 0x323c6a], amb: [0.44, 0.44, 0.62] },
    morning: { cols: [0x8aaed8, 0xb4cce0, 0xe8e4d8, 0xf8ecd4, 0xfff4e4], amb: [1.02, 0.98, 0.94] },
    day: { cols: [0x76a4d4, 0xa4c2dc, 0xe0e2d4, 0xf4ecd4, 0xfcf2e0], amb: [1.08, 1.04, 0.96] },
  };
  const skyName = (n) => (n <= 8 ? 'noon' : n <= 13 ? 'spring' : n <= 19 ? 'evening' : n === 20 ? 'spring'
    : n === 21 ? 'day' : n <= 24 ? 'night' : n <= 27 ? 'morning' : n === 28 ? 'night' : 'day');

  // ================================================================ the field and the well (29:1-20)
  const HOR = 116, WELL = [236, 226], STONE_R = [70, 20];
  // the field through the seasons of seven years (29:20): green, gold, brown, then green again
  const SEASONS = [[0x9cc070, 0x7ea858, 0x5e8a44, 0x466e38], [0xd8c070, 0xc0a050, 0x9c8040, 0x7c6434], [0xb8a080, 0x9c8468, 0x806a54, 0x645244], [0xa8c878, 0x86ae5c, 0x648e48, 0x4a723c]];
  function paintField(k) {
    const far = k.layer(640, 40);
    D.paintRange(far, { ridge: D.ridge(361, 18, 8, 110, 0.3), cols: [0xc8d0c8, 0xb0bcbc, 0x98a8b0, 0x8494a4], foot: 0xdce4dc, grain: 30, seed: 361 });
    // Haran far off: beehive roofs on a low mound
    for (let i = 0; i < 12; i++) { const cx = 470 + i * 8 + Math.floor(h2(i, 2) * 3), r = 3 + Math.floor(h2(i, 3) * 2), by = 34 - (i % 3); for (let dy = 0; dy < r * 1.6; dy++) { const w = r * Math.sqrt(1 - (dy / (r * 1.6)) ** 2); for (let dx = -w; dx <= w; dx++) far.put(cx + dx, by - dy, dx > w * 0.3 ? 0xb8a8a0 : 0xe8dcd0); } }
    const lands = SEASONS.map((cols, i) => {
      const L = k.layer(640, 270 - HOR);
      D.paintLand(L, { top: HOR, line: HOR + 2, seed: 362, swell: 0.6, cols: [mixc(cols[0], 0xd8e0d0, 0.4), ...cols],
        marks: i === 2 ? [['clod', 10, [0xd0b898, 0xa08468, 0x6c5844]], ['stone', 3, [0xf0e8d8, 0xc0b4a0, 0x847866]]] : [['grass', 30, [mixc(cols[0], 0xffffff, 0.3), cols[1], cols[3]]], ['stone', 3, [0xf0e8d8, 0xc0b4a0, 0x847866]]] });
      return L;
    });
    // the well: a curb of stones round the mouth
    const curb = k.layer(200, 64);
    for (let a = 0; a < 48; a++) { const ang = (a / 48) * Math.PI * 2, x = 100 + Math.cos(ang) * 84, y = 32 + Math.sin(ang) * 24; curb.ellipse(x, y, 9, 6, a % 2 ? PAL.stone[2] : PAL.stone[3]); curb.ellipse(x - 1, y - 2, 6, 3, PAL.stone[1]); }
    curb.ellipse(100, 32, 70, 19, 0x1a2228);
    return { far, lands, curb };
  }
  // the great stone on the well's mouth, rolled aside (29:10), its top lit
  function drawStone(P, x, y) {
    const [rw, rh] = STONE_R;
    for (let dy = -rh - 12; dy <= rh; dy++) for (let dx = -rw; dx <= rw; dx++) {
      const side = dy > -12 ? (dx / rw) ** 2 + (dy / rh) ** 2 <= 1 : false, top = (dx / rw) ** 2 + ((dy + 12) / rh) ** 2 <= 1;
      if (!side && !top) continue;
      let c = top ? ((dx / rw) ** 2 + ((dy + 12) / rh) ** 2 > 0.86 ? 0xc8bcac : vnoise((x + dx) / 6, (y + dy) / 3, 363) > 0.6 ? 0xb8ac9c : 0xd8ccbc) : dx < -rw * 0.4 ? 0x8a7e74 : 0x6a6060;
      if (top && Math.abs(dx) < 4 && Math.abs(dy + 12) < 2) c = 0x5a5050; // the hole for the bar
      P.put(x + dx, y + dy, c);
    }
  }
  const FIELD_START = { jacob: -30, s1: 330, s2: 366, s3: 150, rachel: 640, laban: 640, leah: 640 };
  function fieldCast(n, v) {
    const at = {};
    const ja = { person: 'jacob', x: 100, dir: 1, scale: 2, y: 212 };
    if (n === 1) Object.assign(ja, { x: v < 6 ? 80 : 110, hold: 'staff' });
    else if (n === 2 || n === 3) Object.assign(ja, { x: 120, look: 'ahead', hold: 'staff' });
    else if (n >= 4 && n <= 8) Object.assign(ja, { x: 140, hand: n === 4 || n === 5 ? [7, -14] : n === 7 ? [6, -24] : null, look: n === 7 ? 'up' : 'ahead' });
    else if (n === 9) Object.assign(ja, { x: 140, look: 'ahead' });
    else if (n === 10) Object.assign(ja, { x: v < 1 ? 140 : WELL[0] + 40, y: 214, dir: -1, pose: v > 1.2 && v < 5 ? 'work' : 'stand', hand: v > 1.2 && v < 5 ? [9, -6] : null });
    else if (n === 11) Object.assign(ja, { x: 306, y: 248, smile: false, look: 'down', hand: [6, -16] });
    else if (n === 12) Object.assign(ja, { x: 306, y: 248, hand: [7, -14] });
    else if (n === 13 || n === 14) Object.assign(ja, { x: 360, y: 236, smile: true });
    else if (n <= 19) Object.assign(ja, { x: 330, y: 236, hand: n === 18 ? [8, -16] : n === 19 ? [9, -12] : null, look: n === 17 ? 'ahead' : 'ahead' });
    else Object.assign(ja, { x: 150 + Math.round(Math.sin(v * 0.4) * 40), y: 232, hold: 'staff' });
    at.jacob = ja;
    // the shepherds of Haran, lying with their flocks by the well (29:2-8)
    if (n >= 2 && n <= 10) {
      at.s1 = { person: 'son2', x: 350, dir: -1, scale: 2, y: 200, pose: n <= 3 ? 'sit' : 'stand', hand: n === 6 ? [8, -14] : n === 8 ? [6, -10] : null, hold: 'staff' };
      at.s2 = { person: 'jabal', x: 392, dir: -1, scale: 2, y: 212, pose: n === 3 ? 'stand' : 'sit', hand: n === 4 ? [6, -14] : null };
      at.s3 = { person: 'son', x: 330, dir: -1, scale: 2, y: 190, pose: n === 3 ? 'work' : 'sit', look: n === 5 ? 'ahead' : 'down' };
    }
    // Rachel with her father's sheep (29:6-19)
    if (n >= 6 && n <= 20) {
      const rx = n === 6 ? 560 : n === 9 ? 360 : n <= 11 ? 330 : n === 12 ? 640 : n <= 15 ? 600 : n === 20 ? 210 + Math.round(Math.sin(v * 0.4 + 1) * 40) : 404;
      at.rachel = { person: 'rachel', x: rx, dir: n === 12 ? 1 : -1, scale: 2, y: n === 6 ? 150 : n === 10 ? 254 : 250, smile: n === 11 || n === 17 || n === 19 || n === 20, look: n === 11 ? 'down' : 'ahead', hold: n === 6 || n === 9 ? 'staff' : undefined };
      if (n >= 13 && n <= 15) delete at.rachel;
    }
    // Laban runs out (29:13) and bargains (29:15-19); Leah beside her sister (29:16-17)
    if (n >= 13 && n <= 19) at.laban = { person: 'laban', x: n === 13 ? 384 : 460, dir: -1, scale: 2, y: 232, hand: n === 13 ? [9, -16] : n === 15 ? [7, -14] : n === 19 ? [9, -12] : null, smile: n === 19 };
    if (n >= 16 && n <= 19) at.leah = { person: 'leah', x: 432, dir: -1, scale: 2, y: 226, look: n === 17 ? 'down' : 'ahead' };
    return at;
  }
  function field(f, s, A, t, v, n) {
    f.camera(s.track('fieldCam', n === 1 ? 0 : n === 6 ? 120 : n <= 12 ? 40 : 100, 3));
    D.shine(f, n <= 8 ? 300 : n <= 19 ? 440 : 360, n <= 8 ? 20 : n <= 19 ? 90 : 40, { r: 11, halo: 70 });
    const F = A.field;
    f.layer(F.far, 0.3, { x: -40, y: HOR - 36 });
    // the seven years (29:20): the field going round its seasons
    let season = 0, mix = 0;
    if (n === 20) { const u = D.mod(v / 2.2, 4); season = Math.floor(u); mix = clamp((u - season - 0.6) / 0.4, 0, 1); }
    f.layer(F.lands[season], 1, { x: -40, y: HOR });
    if (mix > 0) f.layer(F.lands[(season + 1) % 4], 1, { x: -40, y: HOR, reveal: mix, seed: 7 });
    const P = f.at(1);
    D.place(f, F.curb, WELL[0], WELL[1] + 24, { flat: true });
    // the stone: on the mouth, rolled aside by Jacob (29:10), back in its place after
    const off = s.track('rolled', n === 10 && v > 1.2 ? 1 : n === 11 || n === 12 ? 1 : 0, 3);
    drawStone(P.as('stone'), Math.round(WELL[0] - off * 120), Math.round(WELL[1] - off * 14));
    // the three flocks lying by the well (29:2-8), Laban's sheep coming with Rachel and drinking (29:9-12)
    const flocks = n >= 2 && n <= 19;
    for (let i = 0; i < 16; i++) {
      if (!flocks && n !== 20 && n !== 1) continue;
      const g = i % 3, hx = [380, 440, 70][g] + (h2(i, 1) - 0.5) * 60, hy = [170, 226, 180][g] + h2(i, 2) * 24;
      D.creature(P, 'sheep', Math.round(hx + Math.sin(t * 0.1 + i) * 2), Math.round(hy), { dir: i % 2 ? 1 : -1, pose: n === 20 || (t + i) % 6 < 4 ? 'graze' : undefined });
    }
    const rflock = s.track('rflock', n >= 9 && n <= 12 ? 1 : 0, 3);
    if (rflock > 0.01) for (let i = 0; i < 8; i++) {
      const drink = n >= 10 && off > 0.8, x = drink ? WELL[0] - 50 + i * 14 : 380 + i * 12 - (n === 9 ? Math.round(clamp(s.vt / 6, 0, 1) * 30) : 30), y = drink ? WELL[1] + (i % 2 ? -30 : 30) : 248 + (i % 3) * 6;
      D.creature(f.at(1, { reveal: rflock }), 'sheep', x, y, { dir: drink ? (i % 2 ? 1 : -1) : -1, pose: drink ? 'graze' : undefined, frame: t * 4 + i });
    }
    D.drawCast(f, s, A.fieldMem, fieldCast(n, v), FIELD_START, { walk: (k) => (k === 'laban' && n === 13 ? { pace: 110, max: 2 } : k === 'rachel' && n === 12 ? { pace: 110, max: 3 } : n === 20 ? { pace: 30, max: 2 } : { pace: 50, max: 4 }), wind: 0.6 });
    // the month he stays (29:14): the moon over the field
    if (n === 14) D.moon(f, 120, 40, 0.5 + 0.4 * Math.sin(s.vt * 0.5), 7);
    // Rachel in the evening light (29:17)
    A.fair = s.track('fair', n === 17 ? 1 : 0, 2);
    if (A.fair > 0.01) f.light(404, 200, 60, A.fair * 0.5, 1);
    A.tears = n === 11;
  }

  // ================================================================ Laban's court (29:21-35)
  const FLOOR = 214, CHAMBER = 380, LAMPS = [90, 200, 300];
  function paintCourt(k) {
    const L = k.layer(480, 270);
    const WALL = [0xe0c4a0, 0xcca886, 0xb08a6c];
    for (let x = 0; x < 480; x++) {
      const top = x < 330 ? 60 + (x % 30 < 15 ? 0 : 4) : 44;
      for (let y = top; y < FLOOR; y++) {
        const n = vnoise(x / 18, y / 12, 371) * 0.8 + bayer(x, y) * 0.5 + (y - top) / 260;
        let c = y - top < 2 ? 0xfaecd4 : WALL[clamp(Math.floor(n), 0, 2)];
        if (x >= 330 && x < 334) c = 0x8a6a54;
        L.put(x, y, c);
      }
    }
    // the bridal chamber's door with its curtain, an awning of cloth over the court
    L.rect(CHAMBER - 18, 120, 40, 94, (x) => (x < CHAMBER - 14 ? 0x9a6a50 : 0x2a1e20));
    L.rect(CHAMBER - 22, 114, 48, 8, 0x7a3a34);
    for (let x = 0; x < 330; x++) for (let y = 60; y < 76; y++) { const sag = Math.sin((x % 110) / 110 * Math.PI) * 8; if (y < 66 + sag) L.put(x, y, ((x >> 3) + (y >> 2)) % 2 ? 0xc85a44 : 0xe8c890); }
    for (let i = 0; i < 4; i++) L.rect(i * 110, 60, 3, FLOOR - 60, PAL.wood[2]);
    const floor = k.layer(480, 270 - FLOOR);
    D.paintLand(floor, { top: FLOOR, line: FLOOR, seed: 372, cols: [0xd0b490, 0xc4a480, 0xb4926c, 0xa08060], marks: [['stone', 6, [0xf0e0c4, 0xb89c7c, 0x7c6450]]] });
    return { L, floor };
  }
  // the wedding guests in front of us, seen from behind: heads and shoulders against the light
  function drawGuests(f, t, k) {
    if (k <= 0.01) return;
    const Q = f.at(1, { reveal: k });
    const dark = D.shapes({ put: (x, y, c) => { const [r, g, b] = D.rgb(c); Q.put(x, y, mixc(0x1c1418, c, ((r + g + b) / 3) * 0.25)); }, glow() {} });
    const named = dark;
    [[30, 300, 4, 'jubal'], [110, 310, 4, 'son2'], [430, 306, 4, 'son'], [470, 296, 3, 'jabal'], [200, 318, 4, 'cainan']].forEach(([x, y, sc, who], i) => {
      const bob = Math.round(Math.sin(t * 1.4 + i * 2) * 1);
      D.person(D.scaled(named, x, y + bob, sc), x, y + bob, { who, figure: 'crowd', dir: i % 2 ? 1 : -1, look: 'ahead', hand: (t + i) % 5 < 1 ? [6, -20] : null });
    });
  }
  const COURT_START = { jacob: 200, laban: 260, leah: CHAMBER + 40, rachel: 460, zilpah: 470, bilhah: 470 };
  function courtCast(n, v) {
    const at = {};
    const ja = { person: 'jacob', x: 180, dir: 1, scale: 2, y: FLOOR + 10 };
    const lb = { person: 'laban', x: 250, dir: -1, scale: 2, y: FLOOR + 4 };
    if (n === 21) { ja.hand = [8, -14]; }
    if (n === 22) { Object.assign(ja, { x: 160, pose: 'sit', smile: true }); Object.assign(lb, { x: 240, hand: [7, -18], smile: true }); }
    if (n === 23) { Object.assign(ja, { x: CHAMBER - 40, dir: 1 }); Object.assign(lb, { x: CHAMBER - 70, dir: 1, hand: [8, -12] }); }
    if (n === 24) { Object.assign(ja, { x: 150, pose: 'sit' }); Object.assign(lb, { x: CHAMBER - 50, dir: 1, hand: [8, -12] }); }
    if (n === 25) { Object.assign(ja, { x: 290, dir: -1, hand: [9, -16] }); Object.assign(lb, { x: 220, dir: 1 }); }
    if (n === 26 || n === 27) { Object.assign(ja, { x: 290, dir: -1, look: n === 27 ? 'ahead' : 'down' }); Object.assign(lb, { x: 230, dir: 1, hand: n === 27 ? [8, -22] : [7, -14] }); }
    if (n === 28) { Object.assign(ja, { x: 300, dir: 1, smile: true }); Object.assign(lb, { x: 250, dir: 1, hand: [7, -16] }); }
    if (n >= 29 && n <= 30) { Object.assign(ja, { x: 300, dir: 1, smile: true, look: 'ahead' }); Object.assign(lb, { x: 210, dir: 1, hand: n === 29 ? [7, -12] : null }); }
    if (n >= 31) { Object.assign(ja, { x: 110, dir: 1, look: 'ahead', hold: 'staff' }); }
    at.jacob = ja;
    if (n <= 30) at.laban = lb;
    // Leah: veiled and led in (29:23), unveiled in the morning (29:25), then with her sons (29:31-35)
    if (n >= 23 && n <= 25) at.leah = { person: 'leah', x: n === 25 ? CHAMBER + 2 : CHAMBER - 10, dir: -1, scale: 2, y: FLOOR + 6, look: 'down' };
    if (n >= 26 && n <= 30) at.leah = { person: 'leah', x: CHAMBER + 4, dir: -1, scale: 2, y: FLOOR + 2, look: 'down' };
    if (n >= 31) at.leah = { person: 'leah', x: 230, dir: 1, scale: 2, y: FLOOR + 10, pose: 'sit', look: n === 31 ? 'up' : 'down', smile: n >= 32, hand: n === 35 ? [6, -20] : null };
    if (n === 24) at.zilpah = { person: 'zilpah', x: CHAMBER + 32, dir: -1, scale: 2, y: FLOOR };
    if (n === 27) at.rachel = { person: 'rachel', x: 446, dir: -1, scale: 2, y: FLOOR + 4, look: 'ahead' };
    if (n >= 28) at.rachel = { person: 'rachel', x: n >= 31 ? 400 : 330, dir: -1, scale: 2, y: FLOOR + 4, smile: n === 28 || n === 30, look: n >= 31 ? 'down' : 'ahead' };
    if (n === 29) at.bilhah = { person: 'bilhah', x: 360, dir: -1, scale: 2, y: FLOOR };
    return at;
  }
  function court(f, s, A, t, v, n, night) {
    f.camera(0);
    if (skyName(n) !== 'night') D.shine(f, 380, 18, { r: 10, halo: 60 }); else { D.overcast(f); D.moon(f, 420, 22, 0.9, 7); }
    D.drawStars(f, t, A.stars, night);
    f.layer(A.court.L, 1); f.layer(A.court.floor, 1, { y: FLOOR });
    const P = f.at(1);
    // lamps hung under the awning for the feast (29:22-23, 29:28)
    const lit = s.track('lamps', night > 0.3 ? 1 : 0, 2);
    for (const x of LAMPS) { P.line(x, 66, x, 92, PAL.wood[3], 1); P.ellipse(x, 94, 4, 2, PAL.terra[2]); if (lit > 0.01) { D.fire(P.as('lamps'), t + x, x + 2, 92, 1, 6, lit); f.light(x, 96, 90, lit * 0.6, 1); } }
    // the feast spread on the ground
    const feast = s.track('feast', n === 22 || n === 28 ? 1 : 0, 1.5);
    if (feast > 0.01) { const M = f.at(1, { reveal: feast }); M.ellipse(190, FLOOR + 22, 40, 5, PAL.cream); for (let i = 0; i < 6; i++) { M.ellipse(160 + i * 12, FLOOR + 21, 3, 1.5, [PAL.honey[2], PAL.terra[3], 0x8a3a5a, PAL.honey[3], 0x6a7a3a, PAL.cream][i]); } }
    const at = D.drawCast(f, s, A.courtMem, courtCast(n, v), COURT_START, { walk: () => ({ pace: 40, max: 4 }), wind: 0.3 });
    // the bride's veil over Leah (29:23-24), gone in the morning (29:25)
    const veil = s.track('veil', n === 23 || n === 24 ? 1 : 0, n === 25 ? 1.5 : 1);
    if (veil > 0.01 && at.leah) {
      const x = Math.round(at.leah.x), y = at.leah.y, V = D.scaled(f.at(1, { reveal: veil }).as('leah'), x, y, 2);
      for (let dy = -30; dy <= -4; dy++) for (let dx = -6; dx <= 4; dx++) { if (Math.abs(dx + 1) > 3 + (dy + 30) * 0.12) continue; V.put(x - dx, y + dy, dx === -6 || dx === 4 ? 0xb88a5a : (dx + dy) % 5 === 0 ? 0xe8c070 : 0xd8a850); }
    }
    // Leah's sons (29:32-35), swaddled in her arms and then beside her
    const sons = n >= 35 ? 4 : n >= 34 ? 3 : n >= 33 ? 2 : n >= 32 ? 1 : 0;
    if (sons && at.leah) {
      if (sons > 1) P.rect(Math.round(at.leah.x) - 36 - (sons - 1) * 14, at.leah.y - 2, (sons - 1) * 14 + 16, 4, (x, y) => ((x + y) % 4 ? 0xc8a868 : 0xa8884c)); // a mat
      const B = P.as('sons'), lx = Math.round(at.leah.x), ly = at.leah.y;
      for (let i = 0; i < sons; i++) {
        const newest = i === sons - 1, bx = newest ? lx + 8 : lx - 34 - i * 14, by = newest ? ly - 24 : ly - 6;
        const Sb = D.scaled(B, bx, by, 2);
        for (let dx = 0; dx < 6; dx++) for (let dy = 0; dy < 3; dy++) Sb.put(bx + dx, by + dy, dy === 0 ? PAL.cream : (dx + i) % 3 ? PAL.sand[0] : [0xd8a088, 0x9ab0c8, 0xb8c890][i % 3]);
        Sb.put(bx + 6, by, 0xc88a64); Sb.put(bx + 6, by + 1, 0xa86a4c);
      }
      f.light(lx, ly - 20, 50, 0.3, 1);
    }
    // the LORD sees Leah (29:31)
    A.seen = s.track('seen', n === 31 ? 1 : 0, 2.5);
    if (A.seen > 0.01) f.light(230, 170, 90, A.seen * 0.6, 1);
    drawGuests(f, t, s.track('guests', n === 22 || n === 23 || n === 28 ? 1 : 0, 2));
    A.lit = lit;
  }

  D.scene({
    id: 'rachel',
    textArea: 'top',
    verses: {
      '29:1': 'Jacob goes on his way into the east country, across green fields toward Haran.',
      '29:2': 'He sees a well in the field with a great stone on its mouth, and three flocks of sheep lying by it.',
      '29:3': 'Only when all the flocks are gathered do the shepherds roll away the stone and water them.',
      '29:4': 'My brothers, where are you from? From Haran.',
      '29:5': 'Do you know Laban, son of Nahor? We know him.',
      '29:6': 'Is he well? He is; and look, his daughter Rachel is coming with the sheep. A shepherd points across the field.',
      '29:7': 'Jacob points at the sun: it is still high day; water the sheep and take them back to feed.',
      '29:8': 'They shake their heads: we cannot, until all the flocks are gathered and the stone is rolled away.',
      '29:9': 'While he is still speaking, Rachel comes with her father’s sheep, for she keeps them.',
      '29:10': 'Jacob sets his shoulder to the great stone, rolls it from the well’s mouth alone, and waters Laban’s flock.',
      '29:11': 'He kisses Rachel, lifts up his voice, and weeps.',
      '29:12': 'He tells her he is Rebekah’s son, her father’s kinsman; she runs to tell her father.',
      '29:13': 'Laban runs out to meet him, embraces him and kisses him, and brings him home.',
      '29:14': 'You are my bone and my flesh. Jacob stays with him a month; the moon goes round over the field.',
      '29:15': 'Evening. Laban asks: should you serve me for nothing? What shall your wages be?',
      '29:16': 'Laban has two daughters: Leah, the elder, and Rachel, the younger.',
      '29:17': 'Leah’s eyes are gentle; Rachel stands in the evening light, beautiful.',
      '29:18': 'Jacob loves Rachel: I will serve you seven years for Rachel your younger daughter.',
      '29:19': 'Laban holds out his hand: better I give her to you than to another. Stay with me.',
      '29:20': 'Jacob serves seven years for Rachel; the field goes green, gold, bare and green again, and they seem but a few days.',
      '29:21': 'Laban’s court. Jacob stands before him: give me my wife, for my days are fulfilled.',
      '29:22': 'Night. Laban gathers the men of the place and makes a feast under the lamps.',
      '29:23': 'In the dark he leads his daughter in, veiled, to the bridal chamber, and Jacob follows.',
      '29:24': 'Laban gives his maid Zilpah to be her handmaid.',
      '29:25': 'Morning: and behold, it is Leah. Jacob turns on Laban: what have you done to me? Did I not serve you for Rachel?',
      '29:26': 'It is not done in our country, to give the younger before the firstborn.',
      '29:27': 'Finish her week, and we will give you the other too, for seven years more.',
      '29:28': 'Jacob does so, and at the week’s end Laban gives him Rachel to wife; the lamps are lit again.',
      '29:29': 'Laban gives his maid Bilhah to Rachel.',
      '29:30': 'Jacob loves Rachel more than Leah, and serves Laban seven more years.',
      '29:31': 'The LORD sees that Leah is unloved, and opens her womb; but Rachel is barren.',
      '29:32': 'Leah bears a son: Reuben, for the LORD has looked on my affliction.',
      '29:33': 'Another: Simeon, for the LORD has heard.',
      '29:34': 'A third: Levi; now my husband will be joined to me.',
      '29:35': 'A fourth: Judah. Leah lifts her hand: now I will praise the LORD.',
    },

    setup(k) {
      return { field: paintField(k), fieldMem: {}, court: paintCourt(k), courtMem: {}, stars: D.makeStars(200, 600, 60) };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      const { night } = D.daylight(f, s, SKIES, skyName(n), where === 'field' ? HOR : 60, 3);
      f.haze = 0.08; f.wash = 0.65;
      if (where === 'field') field(f, s, A, t, v, n); else court(f, s, A, t, v, n, night);
      A.n = n; A.where = where;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'field') {
        // pollen and seed drifting over the spring grass
        for (let i = 0; i < 30; i++) { const x = D.mod(h2(i, 1) * 520 + t * (4 + h2(i, 2) * 4), 520) - 20, y = 130 + h2(i, 3) * 120 + Math.sin(t * 0.7 + i) * 6; if (Math.sin(t * 1.3 + i * 1.9) > 0.3) f.add(x, y, 0.3, 0.3, 0.16); }
      } else if (A.lit > 0.05) {
        for (const x of LAMPS) D.particles(t + x, 0.8, 3, (i, age, k) => f.puff(x + 2 + Math.sin(i + age) * 2, 86 - age * 8, 1 + k * 2, 0.2 * (1 - k) * A.lit, 0x8a7a70));
      }
    },
  });
})(globalThis.Diorama);
