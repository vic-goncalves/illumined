// Genesis 25. The generations, seen from high over the south country at night: every household a light.
// Keturah's sons kindle round Abraham's fire and go away east; his fire goes out, and two torches, Isaac's
// and Ishmael's, meet at the cave of Machpelah; twelve fires of Ishmael's princes kindle from Havilah to
// Shur, and his own goes out among them. Then close at Isaac's hearth by the well Lahai-roi: he prays for
// barren Rebekah; at night she asks the LORD at the well why the children fight in her, and sees two
// lights in its water turn apart; twins are born, red Esau and Jacob holding his heel. Years on, Jacob stirs a pot of
// red lentils as Esau comes in faint from the field, and sells his birthright for it.
// Its own: a map of lights. The country from the air at night, families as fires on it; then no sky at
// all: the camp from above, tent roof across the top, a great pot whose mouth is full of red lentils.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 18 ? 'map' : 'camp');

  const SKIES = {
    night: { cols: [0x070a1c, 0x0c1230, 0x141c40, 0x1e2850, 0x283260], amb: [0.5, 0.52, 0.7] },
    predawn: { cols: [0x0c1230, 0x1a2048, 0x3a3460, 0x6a4a6a, 0x9a6a70], amb: [0.6, 0.58, 0.72] },
    noon: { cols: [0x80a8d4, 0xa8c4dc, 0xe0dcc8, 0xf4e6c4, 0xfaeed4], amb: [1.12, 1.06, 0.94] },
    dark: { cols: [0x060818, 0x0c1028, 0x141a3a, 0x1c2448, 0x242c52], amb: [0.42, 0.44, 0.62] },
    dawn: { cols: [0x4c5c98, 0x8a86aa, 0xd8a898, 0xf4c49c, 0xfadcb4], amb: [0.92, 0.84, 0.82] },
    day: { cols: [0x7aa0d0, 0xa4c0d8, 0xe4dac0, 0xf6e2b8, 0xfaeac8], amb: [1.1, 1.04, 0.92] },
    evening: { cols: [0x4a5c9c, 0x8a7aa8, 0xe09a84, 0xf6b070, 0xffcc88], amb: [1.02, 0.86, 0.74] },
    red: { cols: [0x3a3a7a, 0x7a4a78, 0xc85a5a, 0xe8744a, 0xf8984c], amb: [0.98, 0.74, 0.64] },
    dusk: { cols: [0x1a1e48, 0x3a2e5e, 0x7a3e5a, 0xb0504a, 0xd06a48], amb: [0.72, 0.58, 0.62] },
  };
  const skyName = (n) => (n <= 10 ? 'night' : n <= 16 ? 'predawn' : n <= 18 ? 'dawn'
    : n <= 21 ? 'noon' : n <= 23 ? 'dark' : n <= 26 ? 'dawn' : n <= 28 ? 'day' : n <= 30 ? 'evening' : n <= 33 ? 'red' : 'dusk');

  // ================================================================ the south country from the air (25:1-18)
  const SKYLINE = 58;
  // relief: the hill country down the middle, the rift and the Salt Sea east of it, the plateau beyond
  const ridge = (x, y) => Math.exp(-(((x - 196 - (y - 120) * 0.15) / 34) ** 2)) * clamp(1.6 - (y - SKYLINE) / 110, 0, 1);
  const plateau = (x) => D.smooth(clamp((x - 280) / 70, 0, 1)) * 0.55;
  const rift = (x, y) => Math.exp(-(((x - 262 - (y - 100) * 0.05) / 10) ** 2));
  const heightAt = (x, y) => ridge(x, y) * 1.1 + plateau(x) - rift(x, y) * 0.6 + vnoise(x / 26, y / 14, 281) * 0.35 + vnoise(x / 7, y / 4, 282) * 0.1;
  const SEA = (x, y) => Math.abs(x - 262) < 7 - Math.abs(y - 112) * 0.14 && y > 86 && y < 136;
  const DELTA = (x, y) => (x + 10) ** 2 / 50 ** 2 + (y - 268) ** 2 / 40 ** 2 < 1;
  // the Great Sea along the west, its coast bending toward Egypt
  const coast = (y) => 96 - (y - SKYLINE) * 0.28 + Math.sin(y / 9) * 2 + vnoise(1, y / 12, 284) * 6;
  function paintMap(k) {
    const L = k.layer(480, 270 - SKYLINE);
    const LAND = [0xb4a4b0, 0x9a8c9e, 0x7e7288, 0x625a72, 0x4a4460];
    for (let x = 0; x < 480; x++) for (let y = SKYLINE; y < 270; y++) {
      const far = clamp(1 - (y - SKYLINE) / 50, 0, 1), h = heightAt(x, y);
      // moonlight from the upper right: slopes facing it are lit
      const slope = (heightAt(x + 1, y - 1) - heightAt(x - 1, y + 1)) * 8;
      let c;
      if (SEA(x, y)) c = (x * 5 + y * 3) % 13 === 0 ? 0x8a9ac8 : y % 3 === 0 ? 0x1c2850 : 0x141c3c;
            else {
        c = LAND[clamp(Math.floor(2.4 - slope * 3 - h * 0.9 + bayer(x, y) * 0.9), 0, 4)];
        // desert east and south: warmer sand under the moon
        if ((x > 320 || y > 200) && h < 0.7) c = mixc(c, 0xc0a29a, 0.3);
        if (x < coast(y)) c = x > coast(y) - 2 ? 0x8a94c0 : (x * 7 + y * 3) % 17 === 0 ? 0x5a6898 : 0x161e40;
      }
      if (far > 0) c = mixc(c, 0x6a6488, far * 0.7);
      L.put(x, y - SKYLINE, c);
    }
    return L;
  }
  const HEBRON = [196, 114], CAVE = [208, 106], LAHAIROI = [170, 198], PARAN = [118, 222], EAST = [470, 128];
  // Ishmael's twelve princes, from Havilah in the east to Shur before Egypt (25:13-16), in the order named
  const PRINCES = [[448, 160], [410, 186], [372, 206], [330, 224], [292, 240], [250, 250], [212, 246], [80, 236], [52, 212], [150, 252], [96, 252], [420, 220]];
  const PRINCE_VERSE = [13, 13, 13, 13, 14, 14, 14, 15, 15, 15, 15, 15];
  // Keturah's six sons and their sons: lights round Abraham, then away east (25:1-6)
  const KIN = [...Array(16)].map((_, i) => ({ at: [HEBRON[0] + Math.cos(i * 2.4) * (10 + (i % 4) * 4), HEBRON[1] + Math.sin(i * 2.4) * (6 + (i % 3) * 3)], verse: i < 6 ? 2 : i < 9 ? 3 : 4, east: [EAST[0] - (i % 5) * 18, EAST[1] - 20 + (i * 7) % 60] }));
  function fire(f, P, x, y, k, t, seed) {
    if (k <= 0.01) return;
    const flick = 0.85 + 0.15 * Math.sin(t * 6 + seed * 3) * Math.sin(t * 2.3 + seed);
    P.glow(x, y, [1, 0.86, 0.5], k * flick); P.glow(x + 1, y, [1, 0.7, 0.34], k * flick); P.glow(x, y - 1, [1, 0.94, 0.7], k * 0.9 * flick);
    P.glow(x - 1, y, [1, 0.6, 0.3], k * 0.6 * flick); P.glow(x, y + 1, [1, 0.6, 0.3], k * 0.6 * flick);
    f.light(x, y, 16 + k * 10, k * 0.8, 1);
  }
  function map(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    D.drawStars(f, t, A.stars, n >= 17 ? 0.5 : 1);
    D.moon(f, 400, 24, 0.62, 7);
    f.layer(A.mapL, 1, { y: SKYLINE });
    f.ambient = f.ambient.map((c) => c * 0.8);
    const P = f.at(1, { shadow: false }).as('fires');
    // Abraham's fire: Keturah's beside it (25:1), out at his death (25:8)
    const abe = s.track('abeFire', n < 8 ? 1 : n === 8 ? 0 : 0, n === 8 ? 5 : 2);
    fire(f, P, HEBRON[0], HEBRON[1], abe * 1.2, t, 1);
    fire(f, P, HEBRON[0] + 6, HEBRON[1] + 3, s.track('keturah', n <= 7 ? 1 : 0, 3), t, 2);
    const go = s.track('kinGo', n >= 6 ? 1 : 0, 6);
    KIN.forEach((kn, i) => {
      const on = s.track(`kin${i}`, n >= kn.verse ? (n >= 9 ? 0.5 : 1) : 0, 2);
      const u = D.smooth(clamp(go * 1.3 - (i % 5) * 0.06, 0, 1));
      fire(f, P, Math.round(kn.at[0] + (kn.east[0] - kn.at[0]) * u), Math.round(kn.at[1] + (kn.east[1] - kn.at[1]) * u), on * 0.7, t, i + 5);
    });
    // Isaac's camp by the well Lahai-roi in the south
    const isaac = s.track('isaacFire', n === 5 || n === 11 ? 1.5 : 0.9, 2);
    fire(f, P, LAHAIROI[0], LAHAIROI[1], isaac, t, 30);
    if (n === 5) for (let i = 0; i < 5; i++) { const u = D.mod(t * 0.25 + i / 5, 1); P.glow(Math.round(HEBRON[0] + (LAHAIROI[0] - HEBRON[0]) * u), Math.round(HEBRON[1] + (LAHAIROI[1] - HEBRON[1]) * u), [1, 0.86, 0.5], 0.6 * Math.sin(u * Math.PI)); }
    // Ishmael's fire in Paran, out at the end (25:17)
    fire(f, P, PARAN[0], PARAN[1], s.track('ishFire', n >= 17 ? 0 : 1, n === 17 ? 5 : 2), t, 31);
    // the two sons go to bury him (25:9), torches meeting at the cave
    const bury = s.track('bury', n >= 9 ? 1 : 0, 6), cave = s.track('cave', n === 9 ? 1 : n === 10 ? 0.5 : 0, 3);
    if (n >= 9 && n <= 10) for (const [from, seed] of [[LAHAIROI, 40], [PARAN, 41]]) { const u = D.smooth(bury); fire(f, P, Math.round(from[0] + (CAVE[0] - 3 + seed % 2 * 6 - from[0]) * u), Math.round(from[1] + (CAVE[1] + 2 - from[1]) * u), 1, t, seed); }
    if (cave > 0.01) { f.light(CAVE[0], CAVE[1], 18, cave * 0.8, 1); P.glow(CAVE[0], CAVE[1], [1, 0.9, 0.7], cave); }
    // two small lights left in the cave: Abraham and Sarah (25:10)
    const rest = s.track('rest', n === 10 ? 1 : n > 10 ? 0.35 : 0, 3);
    if (rest > 0.01) { P.glow(CAVE[0] - 1, CAVE[1] + 1, [0.9, 0.9, 1], rest); P.glow(CAVE[0] + 2, CAVE[1] + 1, [0.9, 0.9, 1], rest); }
    // the twelve princes (25:13-16), each with the lights of its towns round it (25:16)
    const towns = s.track('towns', n >= 16 ? 1 : 0, 3);
    PRINCES.forEach(([x, y], i) => {
      const k = s.track(`prince${i}`, n >= PRINCE_VERSE[i] ? 1 : 0, 2);
      fire(f, P, x, y, k, t, 50 + i);
      if (towns > 0.01) for (let j = 0; j < 4; j++) P.glow(x + Math.round(Math.cos(j * 1.6 + i) * 7), y + Math.round(Math.sin(j * 1.6 + i) * 4), [1, 0.8, 0.5], towns * k * 0.45);
    });
    // the generations of Ishmael named (25:12): a light from his fire along the way to Shur
    if (n === 12) { const u = D.mod(t * 0.2, 1); P.glow(Math.round(PARAN[0] - u * 60), Math.round(PARAN[1] - u * 8), [1, 0.9, 0.6], Math.sin(u * Math.PI)); }
    A.n = n;
  }

  // ================================================================ the hearth at Lahai-roi (25:19-34)
  // Seen from a little above, no sky: the tent's roof across the top, the hearth and the pot in the
  // middle, the well at the right, the field running off at the bottom right.
  const POT = [236, 192], WELL = [394, 150], DOOR = 150;
  function paintCamp(k) {
    const L = k.layer(480, 270);
    D.paintLand(L, {
      top: 0, line: 0, seed: 291, swell: 0.4,
      cols: [0xe0c49c, 0xd8b88c, 0xcca67a, 0xbc9468, 0xa88058],
      marks: [['grass', 10, [0xd8c48c, 0xa89058, 0x6c5c3c], (x, y) => x + y * 0.8 > 380], ['stone', 5, [0xf4e4c8, 0xc4a888, 0x84684c]], ['clod', 3, [0xe0c49c, 0xb08c64, 0x7c5c40]]],
      // a trodden yard round the hearth, and the way out to the field
      over: (x, y) => (Math.hypot((x - POT[0]) / 120, (y - POT[1] - 8) / 60) < 1 && vnoise(x / 8, y / 4, 290) > 0.3 ? (bayer(x, y) < 0.5 ? 0xd4b490 : 0xc8a882) : D.trail(x, y, POT[1] + 30 + (x - 260) * 0.45, 10, [0xe8d0aa, 0xdcc098], 294)),
    });
    // the tent seen from above its front: the roof's woven strips, then the shade under the eave
    const HAIR = [0x2c2226, 0x3c3032, 0x4c3c3a, 0x7a5a48];
    for (let x = 0; x < 340; x++) {
      const eave = 74 + Math.sin(x / 26) * 3 - Math.max(0, x - 300) * 0.9, shade = eave + 38 - Math.max(0, x - 280) * 0.6;
      for (let y = 0; y < shade; y++) {
        let c;
        if (y < eave) { const band = Math.floor((y + Math.sin(x / 26) * 3) / 11); c = band % 3 === 1 ? HAIR[3] : (x * 3 + y * 5) % 13 === 0 ? HAIR[0] : HAIR[1]; if (y > eave - 3) c = x % 6 < 3 ? 0x9a7650 : 0x6a4c36; }
        else c = (x > DOOR - 34 && x < DOOR + 40) ? (y > shade - 8 ? (x % 10 < 5 ? 0xa8402e : 0x2e4a6a) : 0x1e1618) : y > shade - 3 ? HAIR[2] : (x + y) % 7 === 0 ? HAIR[0] : HAIR[1];
        L.put(x, y, c);
      }
    }
    for (const px of [60, 200, 290]) for (let y = 74; y < 112; y++) L.put(px, y, PAL.wood[1]);
    // the well Lahai-roi: a curb of stones round dark water
    for (let a = 0; a < 40; a++) { const ang = (a / 40) * Math.PI * 2, x = WELL[0] + Math.cos(ang) * 30, y = WELL[1] + Math.sin(ang) * 11; L.ellipse(x, y, 4, 3, a % 2 ? PAL.stone[3] : PAL.stone[2]); L.put(Math.round(x), Math.round(y) - 2, PAL.stone[1]); }
    L.ellipse(WELL[0], WELL[1], 24, 7, 0x1c2a34);
    const brooms = [0, 1, 2].map((i) => D.paintPlant(k, 'broom', 293 + i, 0.8 + i * 0.25));
    return { L, brooms };
  }
  // the great pot of lentils on its three stones, its mouth open to us
  function drawPot(f, P, t, heat, red) {
    const [px, py] = POT;
    for (const [dx, dy] of [[-24, 20], [24, 20], [0, 26]]) P.ellipse(px + dx, py + dy, 8, 4, (x, y) => (y < py + dy - 1 ? PAL.stone[1] : PAL.stone[3]));
    if (heat > 0.01) { D.fire(P.as('fire'), t, px, py + 26, 16, 12, heat); f.light(px, py + 10, 110, heat * 0.7, 1); }
    for (let y = -8; y <= 22; y++) {
      const w = 30 * Math.sqrt(clamp(1 - ((y - 4) / 19) ** 2, 0, 1));
      for (let x = -w; x <= w; x++) { const u = x / (w + 0.01); P.put(px + Math.round(x), py + y, (x * 3 + y * 7) % 23 === 0 ? 0x6e3a2a : u < -0.5 ? 0x5e3226 : u < 0.1 ? 0x8e4c34 : u < 0.6 ? 0xb86a44 : 0xd88a60); }
    }
    // the rim, and inside it the lentils, red and bubbling
    for (let x = -22; x <= 22; x++) for (let y = -8; y <= 8; y++) {
      const r = (x / 22) ** 2 + (y / 7) ** 2;
      if (r > 1) continue;
      if (r > 0.7) P.put(px + x, py - 10 + y, y < 0 ? 0x5e3226 : 0xe8a070);
      else if (red > 0.01) { const b = Math.sin(x * 0.9 + t * 3 + y * 2) * Math.sin(y * 1.3 - t * 2) > 0.5; P.put(px + x, py - 10 + y, b ? 0xf08a50 : (x + y) % 3 ? 0xb83a24 : 0xd0502c); }
      else P.put(px + x, py - 10 + y, 0x3a2420);
    }
  }
  // Rebekah's two babies (25:24-26): red Esau, and Jacob's hand on his heel
  function drawTwins(P, x, y, k) {
    const B = D.scaled(P.as('twins'), x, y, 3);
    for (const [oy, red] of [[0, true], [4, false]]) {
      for (let dx = 0; dx < 7; dx++) for (let dy = 0; dy < 3; dy++) B.put(x + dx, y + oy + dy, dy === 0 ? PAL.cream : PAL.sand[0]);
      B.put(x + 7, y + oy, 0xc88a64); B.put(x + 7, y + oy + 1, 0xa86a4c);
      if (red) { B.put(x + 7, y - 1, 0xd0602c); B.put(x + 8, y, 0xc8502e); B.put(x + 8, y - 1, 0xc8502e); }
    }
    if (k > 0.5) { B.put(x - 1, y + 3, 0xc88a64); B.put(x - 1, y + 2, 0xa86a4c); } // the little hand on the heel
  }
  const CAMP_START = { isaac: 130, rebekah: 160, esau: 500, jacob: 140 };
  // each one's place on the ground: [x, feet row]
  function campCast(n, v) {
    const at = {}, old = n >= 27;
    const put = (key, person, x, y, o) => { at[key] = Object.assign({ person, x, y, scale: 3, dir: 1 }, o); return at[key]; };
    if (n !== 22 && n !== 23 && n <= 28) {
      if (n <= 20) put('isaac', 'isaacman', 128, 132, { smile: n === 20, look: 'ahead' });
      else if (n === 21) put('isaac', 'isaacman', 352, 160, { pose: 'kneel', look: 'up', hand: [6, -22] });
      else if (n <= 26) put('isaac', 'isaacman', 196, 140, { pose: n === 26 ? 'kneel' : 'stand', look: 'down', smile: n === 25, dir: -1 });
      else if (n === 27) put('isaac', 'isaacman', 118, 128, { old, look: 'ahead' });
      else put('isaac', 'isaacman', 118, 128, { old, pose: 'sit', hand: [5, -12] });
    }
    if (n <= 26 || n === 28) {
      if (n === 20) put('rebekah', 'rebekah', 160, 134, { dir: -1, look: 'ahead', smile: true });
      else if (n === 21) put('rebekah', 'rebekah', 166, 132, { look: 'ahead', hand: [2, -12] });
      else if (n === 22) put('rebekah', 'rebekah', v < 4 ? 170 : 358, v < 4 ? 136 : 166, { look: 'down', hand: v < 4 ? [2, -11] : null });
      else if (n === 23) put('rebekah', 'rebekah', 358, 166, { pose: 'kneel', look: 'down', hand: [7, -8] });
      else if (n >= 24 && n <= 26) put('rebekah', 'rebekah', 150, 130, { pose: 'sit', look: 'down', smile: n === 26 });
      else if (n === 28) put('rebekah', 'rebekah', 300, 128, { hand: [7, -16], look: 'ahead' });
    }
    if (n >= 27) {
      const es = put('esau', 'esau', 440, 250, { dir: -1, hold: 'staff' });
      const ja = put('jacob', 'jacob', 150, 132, {});
      if (n === 27) Object.assign(es, { x: 430, y: 252, dir: 1 });
      if (n === 28) { Object.assign(es, { x: 164, y: 142, dir: -1, pose: 'kneel', hold: undefined, hand: [7, -10] }); Object.assign(ja, { x: 322, y: 130 }); }
      if (n >= 29) { Object.assign(ja, { x: 188, y: 214, pose: 'kneel', hand: [8, -14] }); Object.assign(es, { hold: undefined }); }
      if (n === 29) Object.assign(es, v < 4 ? { x: 446, y: 258 } : { x: 300, y: 232, look: 'down' });
      if (n >= 30) Object.assign(es, { x: 290, y: 228, pose: 'kneel' });
      if (n === 30) Object.assign(es, { hand: [9, -12], look: 'down' });
      if (n === 31) Object.assign(ja, { pose: 'stand', hand: [7, -16] });
      if (n === 32) Object.assign(es, { hand: [6, -8], look: 'down' });
      if (n === 33) { Object.assign(es, { hand: [5, -24], look: 'up' }); ja.pose = 'stand'; }
      if (n === 34) { Object.assign(es, v < 6 ? { pose: 'sit', hand: [5, -14], look: 'down' } : { x: 500, y: 266, dir: 1, pose: 'stand' }); Object.assign(ja, { pose: 'stand', hand: v < 3 ? [8, -12] : null }); }
    }
    return at;
  }
  function camp(f, s, A, t, v, n, night) {
    f.camera(0);
    const [sx, sy] = s.track('campSun', n <= 21 ? [300, -200] : n <= 28 ? [-200, -60] : [700, -20], 3);
    if (night < 0.4) D.shine(f, sx, sy, { r: 1, halo: 1 }); else D.overcast(f);
    const C = A.camp;
    f.layer(C.L, 1);
    D.place(f, C.brooms[0], 452, 214); D.place(f, C.brooms[1], 40, 250); D.place(f, C.brooms[2], 470, 110);
    const P = f.at(1);
    // the oracle in the well (25:23): two figures of light in the dark water, turning apart
    A.vision = s.track('vision', n === 23 ? 1 : 0, 3);
    if (A.vision > 0.01) {
      const V = f.at(1, { reveal: A.vision, shadow: false }).as('vision'), sep = Math.round(A.vision * 6);
      for (const [dx, tall, w] of [[-8 - sep, 12, 3], [8 + sep, 9, 2]]) for (let dy = 0; dy < tall; dy++) for (let x = -w; x <= w; x++) if (Math.abs(x) <= w - (dy < 3 ? 1 : 0)) V.glow(WELL[0] + dx + x, WELL[1] + 4 - dy, [0.9, 0.94, 1], A.vision * (0.6 + 0.4 * Math.sin(t * 2 + dy)));
      f.light(WELL[0], WELL[1], 60, A.vision * 0.6, 1);
    }
    const heat = s.track('heat', n === 22 || n === 23 ? 0.25 : n >= 29 ? 1 : 0.5, 2);
    drawPot(f, P.as('pot'), t, heat, n >= 29 ? 1 : 0);
    const cast = campCast(n, v);
    for (const key of Object.keys(cast)) cast[key].y = Math.round(s.track(`${key}Y`, cast[key].y, 2.5));
    const at = D.drawCast(f, s, A.campMem, cast, CAMP_START, { walk: (k) => (k === 'esau' && n === 34 ? { pace: 30, max: 6 } : n === 29 ? { pace: 40, max: 4 } : { pace: 50, max: 4 }) });
    if (n >= 24 && n <= 26 && at.rebekah) drawTwins(P, Math.round(at.rebekah.x) + 8, at.rebekah.y - 40, n === 26 ? 1 : 0);
    if (n === 20 && at.rebekah) { const G = P.as('gold'); G.glow(Math.round(at.rebekah.x) - 3, at.rebekah.y - 31, [1, 0.84, 0.4], 1); G.glow(Math.round(at.rebekah.x) + 6, at.rebekah.y - 72, [1, 0.86, 0.44], 1); }
    // the venison (25:28), the bread and the bowl (25:34)
    if (n === 28 && at.esau) P.rect(Math.round(at.esau.x) - 32, at.esau.y - 34, 12, 6, (x, y) => (y === at.esau.y - 34 ? 0xc06a4a : 0x8e3c2c));
    if (n === 34) { const B = P.as('bowl'), bx = 262, by = 236; B.ellipse(bx, by, 10, 4, PAL.terra[3]); B.ellipse(bx, by - 1, 8, 2.6, v < 6 ? 0xc8502e : PAL.terra[4]); B.ellipse(bx + 18, by + 2, 7, 3, PAL.honey[2]); }
    if (n === 22 || n === 23) f.light(at.rebekah ? at.rebekah.x : 300, 140, 50, 0.4, 1);
    if (night > 0.3) f.light(DOOR, 100, 60, 0.3, 1);
    A.dust = n === 29 && v < 5 ? 1 : n === 34 && v > 6 ? 1 : 0;
    A.n = n;
  }

  D.scene({
    id: 'twins',
    textArea: 'top',
    verses: {
      '25:1': 'Night over the south country, seen from high above. Beside Abraham’s fire at Hebron another is lit: Keturah, his wife.',
      '25:2': 'Six small fires kindle round theirs: Zimran, Jokshan, Medan, Midian, Ishbak and Shuah.',
      '25:3': 'From Jokshan’s, more: Sheba and Dedan, and Dedan’s sons.',
      '25:4': 'And from Midian’s: Ephah, Epher, Hanoch, Abidah and Eldaah.',
      '25:5': 'Far to the south Isaac’s fire burns brighter: Abraham gives him all he has.',
      '25:6': 'With gifts, the other sons are sent away: their lights move off east across the desert.',
      '25:7': 'Abraham’s fire burns on alone, small and steady: a hundred and seventy-five years.',
      '25:8': 'It sinks, and goes out. He dies in a good old age, full of years.',
      '25:9': 'Two torches cross the dark, Isaac’s from the south and Ishmael’s from Paran, and meet at the cave of Machpelah.',
      '25:10': 'The cave light dies down; two small lights rest there, Abraham and Sarah.',
      '25:11': 'Isaac’s fire by the well Lahai-roi flares up: God blesses him.',
      '25:12': 'A light goes out from Ishmael’s fire in Paran toward Shur: his generations.',
      '25:13': 'Fires kindle in the east: Nebajoth, Kedar, Adbeel, Mibsam.',
      '25:14': 'Then Mishma, Dumah and Massa, across the desert.',
      '25:15': 'Hadar, Tema, Jetur, Naphish, Kedemah: twelve fires from Havilah to Shur.',
      '25:16': 'Round each one the lights of towns and strongholds: twelve princes and their nations.',
      '25:17': 'Ishmael’s own fire goes out, at a hundred and thirty-seven years.',
      '25:18': 'Dawn comes up in the east over the twelve fires, from Havilah to Shur before Egypt.',
      '25:19': 'Noon by the well Lahai-roi. Isaac, Abraham’s son, stands at his tent.',
      '25:20': 'Rebekah beside him, his wife from Padan-aram, sister of Laban.',
      '25:21': 'She is barren. Isaac kneels by the well and prays for her, and Rebekah’s hand goes to her side.',
      '25:22': 'Night. The children struggle within her; she leaves the embers and goes out to the well to ask the LORD.',
      '25:23': 'She kneels at the well that sees: in its dark water two lights stand up and turn apart, the greater and the lesser: the elder shall serve the younger.',
      '25:24': 'Dawn. Her days are fulfilled: Rebekah sits in the tent door with twins.',
      '25:25': 'The first is red all over, like a hairy coat: Esau.',
      '25:26': 'His brother’s hand holds his heel: Jacob. Isaac, sixty now, kneels beside them.',
      '25:27': 'Years later. Esau, a hunter, strides out into the field with his bow; Jacob stays by the tents.',
      '25:28': 'Esau brings venison to old Isaac, who loves him; Rebekah keeps her hand on Jacob’s shoulder.',
      '25:29': 'Evening. Jacob stirs a great pot of lentils; Esau comes in from the field, faint.',
      '25:30': 'He drops beside the pot: feed me with that red, that red stuff! So he is called Edom.',
      '25:31': 'Jacob rises, ladle held back: first sell me your birthright.',
      '25:32': 'Esau slumps: I am about to die. What good is a birthright to me?',
      '25:33': 'Swear to me today. Esau lifts his hand and swears, and sells his birthright.',
      '25:34': 'Jacob gives him bread and lentils. He eats, drinks, gets up and walks off into the dusk: so Esau despised his birthright.',
    },

    setup(k) {
      return { mapL: paintMap(k), camp: paintCamp(k), campMem: {}, stars: D.makeStars(260, 640, 160) };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      const { night } = D.daylight(f, s, SKIES, skyName(n), where === 'map' ? SKYLINE : 0, 3);
      f.haze = 0.09; f.wash = 0.7;
      if (where === 'map') map(f, s, A, t, v, n); else camp(f, s, A, t, v, n, night);
      A.where = where;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'map') {
        // thin cloud drifting under us
        D.haze(f, t, 150, 230, 0x8a90b8, 0.25, 0.02);
        if (n >= 18) D.haze(f, t, SKYLINE, 90, 0xf0b890, 0.5, 0.02);
      } else {
        if (n >= 19 && n !== 22 && n !== 23) D.particles(t, 0.5, 4, (i, age, k) => f.puff(f.sx(POT[0], 1) + Math.sin(i + age) * 4 + age * 3, POT[1] - 18 - age * 10, 2 + k * 6, (n >= 29 ? 0.5 : 0.25) * (1 - k), 0xe8e0d8));
        if (A.dust) D.particles(t, 0.2, 2, (i, age, k) => f.blend(300 + ((i * 41) % 180), 250 - age * 6 + (i % 4) * 3, PAL.sand[0], 0.35 * (1 - k)));
        
      }
    },
  });
})(globalThis.Diorama);
