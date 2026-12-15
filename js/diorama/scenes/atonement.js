// Leviticus 16. After the death of Aaron's two sons: let Aaron not come at all times within the veil, for
// I will appear in the cloud upon the mercy seat. He washes and puts on the holy linen, brings a bullock for
// himself and two goats for the people, and casts lots on them: one for the LORD, one for the scapegoat.
// With a censer of coals and incense he goes within the veil, and the cloud covers the mercy seat; he
// sprinkles the blood seven times, and no man is in the tabernacle till he comes out. He lays both hands on
// the live goat, confesses over it all the iniquities of Israel, and a fit man leads it into the
// wilderness, a land not inhabited. The rest is burnt outside the camp. Once a year, a sabbath of rest.
// Its own: white linen, black and gold. The court at dawn under the cloud, the tent's dark skins and its
// coloured door; within the veil only the gold of the ark and the incense smoke in the dark; and a bleached
// badland of white marl that the goat walks away into until the haze takes it.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, clamp, mixc, lerp } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => ((n >= 12 && n <= 17) || n === 23 ? 'within' : n === 22 || n >= 26 ? 'land' : 'court');

  const SKIES = {
    dawn: { cols: [0x6a7aa8, 0x9aa2bc, 0xd8c4b4, 0xf0c8a4, 0xf6d4ac], amb: [0.98, 0.88, 0.82] },
    morning: { cols: [0x6a9ccc, 0x98b8d4, 0xd0d8d8, 0xeee2c8, 0xf4e2c0], amb: [1.04, 0.98, 0.9] },
    within: { cols: [0x080608, 0x0a0808, 0x0c0a0a, 0x0e0c0c, 0x100e0e], amb: [0.3, 0.27, 0.26] },
    bleached: { cols: [0x8aa4c0, 0xb0bcc8, 0xd8d4cc, 0xeadcc4, 0xf0e0c8], amb: [1.08, 1.02, 0.96] },
    after: { cols: [0x7a90b8, 0xa4acc0, 0xd8c0aa, 0xecc29a, 0xf2cc9e], amb: [1.0, 0.9, 0.82] },
    dusk: { cols: [0x2c3254, 0x4c4a6c, 0x8a6474, 0xc8846c, 0xe09c70], amb: [0.68, 0.6, 0.64] },
    night: { cols: [0x0a0e1c, 0x121a2e, 0x1c2438, 0x262c40, 0x30344a], amb: [0.3, 0.32, 0.42] },
  };
  const skyOf = (n) => (n <= 3 ? 'dawn' : (n >= 12 && n <= 17) || n === 23 ? 'within' : n <= 21 || n === 24 || n === 25 ? 'morning' : n === 22 || n === 26 ? 'bleached' : n <= 28 ? 'after' : n <= 31 ? 'dusk' : 'night');
  const LINEN = [0xfaf8f0, 0xe8e4d8, 0xc8c2b4], TURBAN = [0xfaf8f0, 0xd8d2c4];

  // ================================================================ the court (16:1-11, 18-21, 24-25)
  const CF = 168; // the foot of the linen fence
  function paintCourt(k) {
    const back = k.layer(480, 270);
    D.paintRange(back, { ridge: (x) => 112 + Math.sin(x / 60) * 6 + vnoise(x / 20, 0, 1601) * 8, cols: [0xd8b494, 0xc49c80, 0xa8846c, 0x8a6c5c], foot: 0xe0c8ac, grain: 28, light: -1, seed: 1602 });
    for (let i = 0; i < 10; i++) { const L = D.paintTent(k, { w: 30 + (i % 3) * 8, h: 14, poles: 3, cols: [0x7a5e4c, 0x5a4638, 0x3e3028] }); const x = 10 + i * 26 + h2(i, 1603) * 10; for (let y = 0; y < L.h; y++) for (let xx = 0; xx < L.w; xx++) { const p = y * L.w + xx; if (L.mask[p]) back.put(x + xx, 132 - L.h + y, [L.alb[p * 3], L.alb[p * 3 + 1], L.alb[p * 3 + 2]]); } }
    D.paintLand(back, { top: 0, line: CF, seed: 1604, cols: [0xe4d2b2, 0xdcc6a2, 0xd2b892, 0xc6aa84, 0xb89a74], marks: [['stone', 3, [0xeee0c4, 0xb09878, 0x806a54]]] });
    // the linen hangings of the court on their posts
    for (let x = 0; x < 480; x++) for (let y = 126; y < CF; y++) back.put(x, y, x % 24 < 2 ? (y < 129 ? 0xe4e8ee : y > CF - 4 ? 0x9a7a4a : 0xb8a888) : (x % 4 === 0 ? 0xe2dccc : y === 126 ? 0xfcfaf4 : 0xf4f0e4));
    // the tent of meeting: its east end with five gilded pillars and the woven door, its side under dark skins
    for (let x = 330; x < 480; x++) {
      const top = Math.round(96 + (x - 330) * 0.08), base = Math.round(198 - (x - 330) * 0.05);
      for (let y = top; y <= base; y++) back.put(x, y, y - top < 3 ? 0x5a5868 : (x - 330) % 22 === 0 ? 0x2a2834 : y > base - 6 ? 0x6e3a34 : (x - 330) % 22 < 3 ? 0x3e3c4a : 0x34323e);
    }
    for (let x = 258; x < 332; x++) for (let y = 88; y < 106; y++) back.put(x, y, y < 91 ? 0x5a5868 : y < 100 ? 0x3a3846 : 0x7a3a34); // the coverings folded over the front, red ram skins under the dark
    for (let x = 262; x < 330; x++) for (let y = 106; y < 198; y++) {
      const band = Math.floor((x - 262) / 3) % 4, c = [0x3a4a9a, 0x6a3a7a, 0xa8302c, 0xf0ebdc][band];
      back.put(x, y, (y - 106) % 23 < 2 ? mixc(c, 0xd8b050, 0.5) : mixc(c, 0x1a1418, (y - 106) / 400));
    }
    for (let i = 0; i < 5; i++) for (let y = 102; y < 198; y++) for (let d = 0; d < 4; d++) back.put(262 + i * 16 + d, y, y < 106 ? 0xe8c860 : d === 0 ? 0xf0d878 : d === 3 ? 0x9a7428 : 0xc8a040);
    // the laver of bronze
    back.ellipse(206, 192, 13, 4, 0xb88a50); back.ellipse(206, 191, 11, 3, 0x8ab0c0); back.rect(203, 194, 6, 14, 0x9a6e3e); back.ellipse(206, 208, 9, 3, 0x8a5e34);
    // the altar of burnt offering: a box of bronze with a horn at each corner
    const altar = k.layer(60, 40);
    for (let y = 6; y < 40; y++) for (let x = 4; x < 56; x++) altar.put(x, y, y < 9 ? 0xd8a060 : y > 20 && y < 24 ? 0x6a4428 : x < 10 ? 0xc89050 : x > 48 ? 0x7a5030 : (x + y) % 6 === 0 && y > 24 ? 0x8a5e34 : 0xa87444);
    for (const hx of [4, 51]) altar.rect(hx, 1, 5, 6, 0xe0aa68);
    return { back, altar };
  }
  function court(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 60, n <= 3 ? 116 : 60, { r: 10, halo: 70, veil: n <= 3 ? 0.2 : 0 });
    f.layer(A.C.back, 1);
    const P = f.at(1);
    D.pillar(f.at(0.2, { shadow: false }), t, 392, -20, 92, 20); // the cloud over the tent
    const flare = s.track('flare', n === 6 || n === 11 || n === 24 || n === 25 ? 1 : 0.4, 2);
    D.fire(P.as('fire'), t, 112, 192, 18, 10 + flare * 16, 1);
    D.place(f, A.C.altar, 112, 232, { flat: true });
    f.light(112, 186, 90 + flare * 60, 0.7 + flare * 0.5, 1);
    // blood on the horns of the altar (16:18-19)
    const horns = s.track('horns', n >= 18 && n <= 21 ? 1 : 0, 2);
    if (horns > 0.01) for (const hx of [86, 135]) for (let d = 0; d < 3 * horns; d++) P.put(hx, 194 + d, 0x8a1c1a);
    // the lots (16:8), and the goat for the LORD led away (16:9)
    const lots = s.track('lots', n === 8 || n === 9 || n === 10 ? 1 : 0, 1.5);
    const linen = n >= 4 && n <= 21, me = 'aaron';
    const at = {};
    if (n <= 3) at.moses = { x: 190, y: 250, dir: 1, scale: 3, hold: 'staff', look: n <= 2 ? 'up' : 'ahead', hand: n === 2 ? [8, -14] : n === 3 ? [9, -10] : null };
    at[me] = { x: { 1: 236, 2: 236, 3: 240, 4: 206, 6: 160, 11: 160, 18: 156, 19: 156, 24: 160, 25: 160 }[n] ?? 232, y: 252, dir: n === 4 || n === 6 || n === 11 || n >= 18 && n <= 19 || n >= 24 ? -1 : 1, scale: 3,
      cloth: linen ? LINEN : undefined, turban: linen ? TURBAN : [0xf0e8d8, 0x6a7ac0], pose: n === 4 && v < 3 ? 'kneel' : n === 21 ? 'kneel' : 'stand', look: n === 1 || n === 2 ? 'down' : n === 21 ? 'down' : 'ahead',
      hand: { 3: [8, -12], 6: [8, -16], 7: [8, -12], 8: [6, -20], 11: [8, -16], 18: [8, -14], 19: [9, -10], 20: [8, -12], 21: [8, 4], 24: [7, -20], 25: [8, -16] }[n] ?? null };
    if (n === 4 && v < 3) at[me].hand = [6, 2];
    if (n >= 20 && n <= 21) at.fitman = { person: 'son', x: 350, y: 250, dir: -1, scale: 3, hold: 'staff', look: 'down' };
    D.drawCast(f, s, A.cMem, at, { moses: 190, aaron: 236, fitman: 420 }, { walk: () => ({ pace: 40, max: 2.5 }), wind: 0.3 });
    // the beasts: the bullock and the ram (16:3, 6, 11), the two goats (16:5-10, 20-21)
    const B = (key, show, kind, x, y, o) => { const a = s.track(key, show ? 1 : 0, 1.6); if (a > 0.01) D.creature(D.scaled(f.at(1, { reveal: a }), x, y, 3), kind, x, y, o || {}); };
    B('bull', n === 3 || n === 5 || n === 6 || n === 11, 'ox', n >= 6 ? 186 : 300, 258, { dir: -1 });
    B('ram', n === 3 || n === 5, 'sheep', 352, 250, { dir: -1, pose: 'graze' });
    const goatLord = n >= 5 && n <= 8 || (n === 9 && v < 1.4);
    B('goatL', goatLord, 'goat', n === 9 ? 230 : 300, 246, { dir: n === 9 ? -1 : 1, frame: n === 9 ? t * 4 : 0 });
    B('goatS', n >= 5 && n <= 10 || n === 20 || n === 21, 'goat', n >= 20 ? 296 : 344, 248, { dir: -1, pose: n === 10 || n === 21 ? undefined : 'graze' });
    if (lots > 0.01) { const L = f.at(1, { reveal: lots, shadow: false }).as('lots'); L.rect(296, 206, 7, 9, 0xf0d070); L.rect(297, 207, 5, 7, 0xd8a840); L.rect(338, 208, 7, 9, 0xe8e2d4); L.rect(339, 209, 5, 7, 0xb8b0a4); }
    if (n === 10) f.light(344, 220, 50, 0.5, 1);
    A.burden = s.track('burden', n === 21 ? 1 : 0, 2);
  }

  // ================================================================ within the veil (16:12-17, 23)
  function paintWithin(k) {
    const L = k.layer(480, 270);
    // the inner curtains, cherubim woven in blue, purple and scarlet: seen only where the light reaches
    for (let y = 0; y < 232; y++) for (let x = 0; x < 480; x++) {
      const fold = (x % 18) < 3, motif = ((x % 72) - 36) ** 2 / 300 + ((y % 64) - 32) ** 2 / 200 < 1 && (x + y) % 3 === 0;
      L.put(x, y, motif ? [0x2a2a5a, 0x3a2448, 0x5a1c1c][(Math.floor(x / 72) + Math.floor(y / 64)) % 3] : fold ? 0x1a1612 : 0x2a241e);
    }
    for (let y = 232; y < 270; y++) for (let x = 0; x < 480; x++) L.put(x, y, h2(x, y) > 0.9 ? 0x4a3e32 : 0x3a3028);
    // the veil on the left, heavy and folded
    for (let x = 0; x < 72; x++) for (let y = 0; y < 240; y++) {
      const band = D.mod(Math.floor((x + Math.sin(y / 20) * 2) / 4), 4);
      L.put(x, y, x > 66 ? 0x1a1214 : mixc([0x3a4a9a, 0x6a3a7a, 0xa8302c, 0xe8e2d4][band], 0x100c0c, 0.35 + (x % 9) / 30));
    }
    // the ark of the testimony, its mercy seat, and the two cherubim of beaten gold
    const ax = 330, ab = 236, G = [0xfff0b0, 0xf0c860, 0xc8963a, 0x8a5e24];
    for (let y = ab - 30; y <= ab; y++) for (let x = ax - 36; x <= ax + 36; x++) L.put(x, y, y < ab - 27 ? G[0] : y === ab - 6 || y === ab - 24 ? G[3] : x > ax + 26 ? G[2] : x < ax - 30 ? G[0] : G[1]);
    for (const rx of [ax - 26, ax + 22]) { L.ellipse(rx, ab - 12, 2, 2, G[3]); }
    L.rect(ax - 60, ab - 13, 120, 2, G[2]); // the staves through the rings
    for (let y = ab - 34; y < ab - 30; y++) for (let x = ax - 38; x <= ax + 38; x++) L.put(x, y, y === ab - 34 ? G[0] : G[1]);
    for (const side of [-1, 1]) {
      const cx = ax + side * 26;
      for (let y = ab - 52; y < ab - 34; y++) for (let x = cx - 4; x <= cx + 4; x++) L.put(x, y, x * side > cx * side + 2 ? G[2] : G[1]); // kneeling, facing the seat
      L.ellipse(cx - side * 2, ab - 56, 4, 4, G[1]); L.put(cx - side * 4, ab - 57, G[3]);
      for (let i = 0; i < 30; i++) { const u = i / 29, wx = cx + side * 3 - side * u * 28, wy = ab - 54 - Math.sin(u * 1.4) * 9 + u * u * 4, th = 6 - u * 3; for (let d = 0; d < th; d++) L.put(wx, wy + d, d === 0 ? G[0] : d >= th - 1 && i % 3 === 0 ? G[3] : G[1 + (d > 2 ? 1 : 0)]); } // the wings stretched forward, meeting over the mercy seat
      for (let i = 0; i < 12; i++) { const u = i / 11, wx = cx + side * (4 + u * 8), wy = ab - 52 - u * 14; for (let d = 0; d < 4 - u * 2; d++) L.put(wx, wy + d, G[2]); } // and the back wing raised
    }
    return L;
  }
  function within(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    f.layer(A.within, 1);
    const glory = s.track('glory', n === 16 ? 1.4 : n === 17 ? 1.1 : n === 23 ? 0.6 : 0.9, 3);
    f.light(330, 170, 210, glory, 1);
    f.light(330, 196, 60, glory * 0.8, 1);
    const P = f.at(1);
    // the blood sprinkled before the mercy seat seven times (16:14), and again for the people (16:15)
    const drops = n === 14 ? Math.min(7, Math.floor(v / 0.6)) : n > 14 && n !== 23 ? 7 : n === 23 ? 7 : 0, seat = n >= 15 ? Math.min(5, n === 15 ? Math.floor(v / 0.7) : 5) : 0;
    for (let i = 0; i < drops; i++) P.put(270 + i * 6, 246 + (i % 2), 0x7a1414);
    for (let i = 0; i < seat; i++) P.put(316 + i * 6, 201, 0x8a1818);
    const linen = n !== 23;
    const at = { aaron: { x: n === 12 && v < 0.4 ? 40 : n === 15 || n === 16 ? 240 : 214, y: 254, dir: 1, scale: 3, cloth: linen ? LINEN : undefined, turban: linen ? TURBAN : [0xf0e8d8, 0x6a7ac0],
      hold: n === 12 || n === 13 ? 'censer' : null, pose: n === 17 ? 'kneel' : 'stand', look: n === 17 ? 'down' : n === 13 ? 'up' : 'ahead',
      hand: n === 12 ? [9, -10] : n === 13 ? [10, -12] : n === 14 || n === 15 ? (Math.floor(v / 0.6) % 2 ? [9, -6] : [7, -12]) : n === 16 ? [6, -20] : null } };
    D.drawCast(f, s, A.wMem, at, { aaron: 40 }, { walk: () => ({ pace: 50, max: 3 }), wind: 0 });
    if (at.aaron.hold === 'censer') f.light(214 + 30, 220, 50, 0.7, 1);
    if (n === 23) { P.rect(150, 250, 16, 5, LINEN[1]); P.rect(151, 249, 14, 2, LINEN[0]); } // the linen garments, laid down
    A.glory = glory;
    A.incense = s.track('incense', n >= 13 && n <= 17 ? 1 : n === 23 ? 0.3 : 0, 4);
  }

  // ================================================================ the camp's edge and the land not inhabited (16:22, 26-34)
  const LW = 780, LG = 196;
  function paintLand(k) {
    const ridges = [0.35, 0.55, 0.8].map((depth, i) => {
      const L = k.layer(LW + 200, 140), base = 70 + i * 18;
      D.paintRange(L, { ridge: (x) => base + Math.sin(x / (40 + i * 20) + i) * (3 + i * 3) + vnoise(x / 14, i, 1620 + i) * 8, cols: [[0xf0e8dc, 0xe2d8ca, 0xd0c4b4, 0xbcae9e], [0xeae0d0, 0xd8ccba, 0xc4b4a2, 0xaa9a88], [0xe4d8c4, 0xd0c0aa, 0xb8a690, 0x9a8a76]][i], foot: 0xf2eadc, grain: 18, strata: 5, light: 1, seed: 1623 + i });
      return { L, depth };
    });
    const ground = k.layer(LW + 60, 270);
    D.paintLand(ground, { top: 0, line: (x) => LG + Math.max(0, (x - 340) * 0.04), seed: 1626, cols: [0xe8dcc8, 0xdcccb4, 0xd0bea4, 0xc4b096, 0xb8a288], marks: [['crack', 6, [0xf0e6d4, 0xb4a088, 0x8a7a66]]] });
    const tents = [];
    for (let i = 0; i < 7; i++) tents.push({ L: D.paintTent(k, { w: 50 + (i % 3) * 14, h: 26, poles: 3, cols: [[0x8a6a52, 0x6a5040, 0x4a382e], [0x7a5a4a, 0x5a4236, 0x3e2e28], [0x9a7a5a, 0x7a5e46, 0x5a4434]][i % 3], stripe: i % 2 ? 0xc8b898 : null }), x: 20 + i * 44 + Math.round(h2(i, 1627) * 12), y: 204 + (i % 3) * 14 });
    tents.sort((a, b) => a.y - b.y);
    return { ridges, ground, tents, stars: D.makeStars(70, 520, 110) };
  }
  const LCAM = { 22: 300, 26: 210, 27: 0, 28: 0, 29: 0, 30: 0, 31: 0, 32: 40, 33: 40, 34: 40 };
  function land(f, s, A, t, v, n) {
    const cam = s.track('lcam', LCAM[n], 4);
    f.camera(cam);
    const night = n >= 32 ? 1 : n === 31 ? 0.4 : 0;
    if (n >= 29) D.overcast(f); else D.shine(f, n >= 27 ? 120 : 380, n >= 27 ? 70 : 30, { r: 11, halo: 80 });
    if (night > 0.01) D.drawStars(f, t, A.L.stars, night);
    if (n >= 32) D.moon(f, 400, 40, 0.3, 7);
    for (const r of A.L.ridges) f.layer(r.L, r.depth, { x: -40, y: LG - 140 + 8 - Math.round((1 - r.depth) * 30) });
    f.layer(A.L.ground, 1, { x: -30 });
    // the pillar of fire over the tabernacle, far back in the camp (16:32-34)
    const fire = s.track('pfire', n >= 32 ? 1 : 0, 4);
    if (fire > 0.01) { D.pillar(f.at(0.5, { shadow: false, reveal: fire }), t, 90, 96, 192, 7, { fire: 1 }); f.light(90, 160, 200, 0.8 * fire, 0.5); }
    for (const tn of A.L.tents) D.place(f, tn.L, tn.x, tn.y);
    const P = f.at(1);
    // outside the camp the bullock and the goat are burned (16:27)
    const burn = s.track('burn', n === 27 || n === 28 ? 1 : n > 28 ? 0.15 : 0, 3);
    if (burn > 0.01) { D.fire(P.as('fire'), t, 384, 236, 10, 16 * burn, burn); f.light(384, 226, 80, 0.8 * burn, 1); }
    // the scapegoat, let go, walks away into the haze (16:22)
    const away = s.track('away', n === 22 && v > 1.2 ? 1 : n > 22 ? 1 : 0, 9);
    if (n === 22 || (n === 26 && v < 1)) {
      const gx = lerp(560, 740, away), gy = Math.round(lerp(232, 214, away));
      D.creature(D.scaled(f.at(1, { reveal: clamp(1.2 - away, 0, 1) }), Math.round(gx), gy, 2), 'goat', Math.round(gx), gy, { dir: 1, frame: away > 0.01 && away < 0.99 ? t * 4 : 0 });
    }
    const at = {};
    if (n === 22) at.fitman = { person: 'son', x: v < 1.2 ? 520 : 540, y: 240, dir: 1, scale: 2, hold: 'staff', hand: v > 1.2 && v < 3 ? [8, -12] : null };
    if (n === 26) at.fitman = { person: 'son', x: v < 3 ? 470 : 300, y: 240, dir: -1, scale: 2, pose: v < 3 ? 'kneel' : 'stand', hand: v < 3 ? [7, 2] : null };
    if (n === 27) at.burner = { person: 'jabal', x: 412, y: 244, dir: -1, scale: 2, hold: 'wood' };
    if (n === 28) at.burner = { person: 'jabal', x: 300, y: 246, dir: -1, scale: 2, pose: 'kneel', hand: [7, 2] };
    if (n >= 29) {
      const sitters = ['amram', 'jochebed', 'abel', 'daughter', 'shem', 'wife', 'lot'];
      sitters.forEach((who, i) => { const tn = A.L.tents[i]; at[`s${i}`] = { person: who, x: tn.x + (i % 2 ? 22 : -20), y: tn.y + 6, dir: i % 2 ? -1 : 1, pose: 'sit', look: n === 30 || n === 33 ? 'up' : 'down', smile: n === 30 }; });
    }
    if (n === 34) at.aaron = { x: 150, y: 250, dir: -1, scale: 2, turban: [0xf0e8d8, 0x6a7ac0], look: 'up', hand: [6, -18] };
    D.drawCast(f, s, A.lMem, at, { fitman: 520, burner: 412, s0: 0, s1: 0, s2: 0, s3: 0, s4: 0, s5: 0, s6: 0, aaron: 150 }, { walk: () => ({ pace: 40, max: 4 }), wind: 0.4 });
    if (n >= 29 && n <= 31) for (let i = 0; i < 3; i++) { const tn = A.L.tents[i * 2]; D.fire(P.as('lamp'), t + i, tn.x, tn.y - 2, 1, 4, 0.9); f.light(tn.x, tn.y - 6, 30, 0.6, 1); }
    if (n >= 32) for (let i = 0; i < 7; i++) { const tn = A.L.tents[i]; f.light(tn.x, tn.y - 10, 34, 0.45, 1); }
    if (n === 34) f.light(150, 210, 40, 0.5, 1);
    A.cam = cam; A.burn = burn; A.haze = n === 22 || n === 26;
  }

  D.scene({
    id: 'atonement',
    textArea: 'top',
    verses: {
      '16:1': 'Dawn in the court of the tabernacle, the cloud standing over the tent. After the death of Aaron’s two sons, the LORD speaks to Moses.',
      '16:2': 'Moses looks up: tell Aaron not to come at all times within the veil, lest he die; for I will appear in the cloud upon the mercy seat.',
      '16:3': 'A young bullock is brought for a sin offering, and a ram for a burnt offering.',
      '16:4': 'At the laver Aaron washes, and puts on the holy linen: the coat, the girdle and the linen turban.',
      '16:5': 'Two kids of the goats are brought from the people for a sin offering, and the ram for a burnt offering.',
      '16:6': 'At the altar Aaron offers the bullock for himself and for his house; the fire leaps up.',
      '16:7': 'He presents the two goats before the LORD at the door of the tent.',
      '16:8': 'He casts lots over them: one lot for the LORD, one for the scapegoat.',
      '16:9': 'The goat on which the LORD’s lot fell is led away to be offered.',
      '16:10': 'The other stands alive before the LORD, to be sent away into the wilderness.',
      '16:11': 'At the altar Aaron offers the bullock of the sin offering for himself and his house.',
      '16:12': 'Within the veil, in the dark: Aaron comes in with a censer of burning coals and his hands full of incense.',
      '16:13': 'He puts the incense on the fire, and the cloud of it rises and covers the mercy seat, that he die not.',
      '16:14': 'He sprinkles the blood with his finger before the mercy seat, seven times.',
      '16:15': 'Then the goat’s blood for the people, upon the mercy seat and before it.',
      '16:16': 'Atonement for the holy place, because of the uncleanness and transgressions of Israel; the light over the mercy seat brightens.',
      '16:17': 'No man is in the tabernacle while he is within. He kneels alone before the ark.',
      '16:18': 'In the court he goes out to the altar and puts the blood on its horns round about.',
      '16:19': 'He sprinkles it seven times, and cleanses it and hallows it.',
      '16:20': 'When he has made an end, the live goat is brought, and a fit man stands ready.',
      '16:21': 'Aaron lays both his hands on the goat’s head and confesses over it all the iniquities of Israel.',
      '16:22': 'Out past the camp into bleached hills: the man lets the goat go, and it walks away bearing their iniquities into a land not inhabited.',
      '16:23': 'Inside, Aaron puts off the linen garments and leaves them there.',
      '16:24': 'He washes, puts on his own garments, and offers the burnt offerings for himself and for the people.',
      '16:25': 'The fat of the sin offering burns on the altar, the smoke going up.',
      '16:26': 'The man who let the goat go washes his clothes and bathes, and then comes back toward the camp.',
      '16:27': 'Outside the camp the bullock and the goat of the sin offering are burned.',
      '16:28': 'He who burns them washes, and then comes into the camp.',
      '16:29': 'Dusk over the tents: a statute for ever. On the tenth day of the seventh month, afflict your souls and do no work.',
      '16:30': 'On that day the priest makes atonement for you, to cleanse you; the people lift their faces.',
      '16:31': 'A sabbath of rest. The camp is still, and the first stars come out.',
      '16:32': 'Night, and the pillar of fire over the tabernacle: the anointed priest, in his father’s stead, shall make the atonement in the holy linen.',
      '16:33': 'For the sanctuary, the tent, the altar, the priests and all the people; its light falls over the camp.',
      '16:34': 'An everlasting statute, once a year. Aaron stands at the camp’s edge: he did as the LORD commanded Moses.',
    },
    quiet: ['16:31'],

    setup(k) {
      return { C: paintCourt(k), cMem: {}, within: paintWithin(k), wMem: {}, L: paintLand(k), lMem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), where === 'court' ? CF : where === 'land' ? LG : 200, 3);
      f.haze = 0.09; f.wash = 0.6;
      ({ court, within, land })[where](f, s, A, t, v, n);
      A.where = where;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'court') {
        D.particles(t, 0.35, 7, (i, age, u) => f.puff(112 + Math.sin(i + age) * 6 + age * 4, 176 - age * 16, 5 + age * 3, 0.3 * (1 - u), 0xd8d0c8)); // the altar's smoke
        if (A.burden > 0.01) D.particles(t, 0.05, 1.6, (i, age, u) => f.blend(300 + (h2(i, 1) - 0.5) * 30, 150 + age * 40 + h2(i, 2) * 10, 0x3a3030, 0.5 * A.burden * (1 - u)));
      }
      if (A.where === 'within') { const g = A.glory; for (let y = 160; y < 206; y++) for (let x = 296; x < 366; x++) { const d = ((x - 331) / 34) ** 2 + ((y - 186) / 20) ** 2; if (d < 1) { const a = (1 - d) * 0.22 * g * (0.85 + 0.15 * Math.sin(t * 1.3 + x * 0.1)); f.add(x, y, a, a * 0.92, a * 0.7); } } }
      if (A.where === 'within' && A.incense > 0.01) D.particles(t, 0.12, 6, (i, age, u) => f.puff(250 + age * 14 + Math.sin(i + age) * 8, 214 - age * 14, 6 + age * 4, 0.22 * A.incense * Math.sin(u * Math.PI), 0xe8e0d0));
      if (A.where === 'land') {
        if (A.haze) D.haze(f, t, 150, 230, 0xf4ecdc, 0.25, 0.03);
        if (A.burn > 0.1) D.particles(t, 0.4, 7, (i, age, u) => f.puff(f.sx(384, 1) + age * 6, 220 - age * 14, 5 + age * 3, 0.3 * A.burn * (1 - u), 0x8a8078));
      }
    },
  });
})(globalThis.Diorama);
