// Genesis 26. Famine: Isaac comes to Gerar of the Philistines and lodges in the street below King
// Abimelech's house; at night the LORD tells him to stay, and the stars over the roofs are his seed.
// He calls Rebekah his sister, until the king, looking out of his window, sees them laughing together.
// Then the wadi of Gerar, seen across to its loess cliff: his barley comes up a hundredfold, the
// Philistines up on the rim fill his father's wells with earth, and his servants dig them out again and
// find springing water: Esek, contention; Sitnah, enmity; then Rehoboth, where the cliff falls away and
// there is room. At Beersheba he builds an altar, the king comes to make peace, and that day the
// servants find water. Esau brings home two Hittite wives, a grief to his parents.
// Its own: a wall and a cliff. A whitewashed street-front with one painted window high in it, then a
// tall cliff of yellow loess filling the frame that the camera travels along until it opens; last, a
// great rough altar close to us at Beersheba, its fire the light of the night.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 11 ? 'street' : n <= 22 ? 'wadi' : 'beer');

  const SKIES = {
    famine: { cols: [0x9ab4c8, 0xd0d4cc, 0xf4ecd4, 0xfff4dc, 0xfffae8], amb: [1.16, 1.1, 0.98] },
    night: { cols: [0x080c22, 0x10183a, 0x1a2450, 0x26305e, 0x323c6a], amb: [0.46, 0.46, 0.64] },
    day: { cols: [0x6c9ccc, 0x98bcd8, 0xd8e0d8, 0xf4ead0, 0xfaf0dc], amb: [1.1, 1.05, 0.96] },
    late: { cols: [0x5a7cb4, 0x92a0bc, 0xe0c4a0, 0xf6d49c, 0xfce4b4], amb: [1.06, 0.96, 0.84] },
    gold: { cols: [0x5878b0, 0x9a9cb8, 0xe8c094, 0xfad49a, 0xfee6b8], amb: [1.08, 0.96, 0.82] },
    dawn: { cols: [0x4e5e98, 0x8e88a8, 0xe0ac94, 0xf8c898, 0xfce0b4], amb: [0.94, 0.86, 0.82] },
    dusk: { cols: [0x1e2450, 0x40365e, 0x844a5e, 0xb86450, 0xd8844e], amb: [0.74, 0.62, 0.66] },
  };
  const skyName = (n) => (n === 1 ? 'famine' : n <= 5 ? 'night' : n <= 11 ? 'day'
    : n <= 16 ? 'day' : n <= 21 ? 'late' : n === 22 ? 'gold' : n <= 25 ? 'night' : n <= 29 ? 'late' : n === 30 ? 'dusk' : n <= 33 ? 'dawn' : 'dusk');
  const HORIZON = { street: 40, wadi: 70, beer: 196 };
  const WALLS = [0xf6e6c4, 0xe6cfa4, 0xc8aa80], RED = [0xd87050, 0xb04838, 0x7c2c30], INDIGO = [0x46649c, 0x304878, 0x223258];

  // ================================================================ a street in Gerar (26:1-11)
  const STREET = 222, WIN = [146, 74, 34, 30];
  function paintStreet(k) {
    const L = k.layer(480, 270);
    for (let x = 0; x < 480; x++) {
      // the king's house on the left, tall; a low court wall and Isaac's lodging on the right
      const palace = x < 270, roof = palace ? 30 + (x % 24 < 12 ? 0 : 6) : x < 290 ? 120 : 132 - (x > 400 ? 30 : 0);
      for (let y = roof; y < STREET; y++) {
        const n = vnoise(x / 16, y / 10, 301) * 0.8 + bayer(x, y) * 0.5 + (y - roof) / 300 + (vnoise(x / 3, y / 40, 302) > 0.82 ? 0.4 : 0);
        let c = y - roof < 2 ? 0xfffaee : WALLS[clamp(Math.floor(n), 0, 2)];
        if (palace && x > 262) c = 0xb4946c; // its shaded corner
        if (palace && y > 186 && y < 196) c = Math.abs(D.mod(x, 18) - 9) + Math.abs(y - 191) < 5 ? RED[1] : INDIGO[1]; // a painted band
        if (y > STREET - 6) c = 0xa88866;
        L.put(x, y, c);
      }
    }
    // the window high in the king's wall, framed in red
    const [wx, wy, ww, wh] = WIN;
    L.rect(wx - 5, wy - 6, ww + 10, wh + 12, (x, y) => (y < wy - 3 ? INDIGO[1] : RED[x < wx - 2 ? 0 : 1]));
    L.rect(wx, wy, ww, wh, 0x241a1e);
    // the gate of the house, and the doorway of Isaac's lodging
    L.rect(60, 146, 40, 76, (x) => RED[x < 64 ? 0 : 1]); L.rect(66, 154, 28, 68, 0x2a1e20);
    L.rect(352, 168, 24, 54, (x) => (x < 355 ? 0x9a7a58 : 0x30241e));
    for (let x = 290; x < 480; x += 7) L.rect(x, 130 - (x > 400 ? 30 : 0), 2, 2, PAL.wood[3]); // beam ends
    // the street, dust and worn stones
    const ground = k.layer(480, 270 - STREET);
    D.paintLand(ground, { top: STREET, line: STREET, seed: 303, cols: [0xd8c4a0, 0xc8b08a, 0xb89c74, 0xa48660], marks: [['stone', 8, [0xf0e2c8, 0xbca486, 0x806a54]], ['clod', 3, [0xd8c0a0, 0xa88c6c, 0x705a44]]] });
    return { L, ground };
  }
  const STREET_START = { isaac: 520, rebekah: 540, abimelech: 80, phichol: 60, man1: 480, man2: 500 };
  function streetCast(n, v) {
    const at = {};
    const is = { person: 'isaacman', x: 330, dir: -1, scale: 2, y: STREET + 18 }, rb = { person: 'rebekah', x: 364, dir: -1, scale: 2, y: STREET + 8 };
    if (n === 1) { is.x = 300; rb.x = 330; }
    if (n >= 2 && n <= 5) Object.assign(is, { x: 250, dir: -1, look: 'up', pose: n === 3 || n === 5 ? 'kneel' : 'stand', hand: n === 4 ? [6, -20] : null });
    if (n === 6 || n === 7) Object.assign(is, { x: 300, dir: -1, hand: n === 7 ? [7, -12] : null, look: n === 7 ? 'down' : 'ahead' });
    if (n === 6 || n === 7) Object.assign(rb, { x: 364, look: 'down' });
    if (n === 8) { Object.assign(is, { x: 320, dir: 1, smile: true, hand: [8, -18] }); Object.assign(rb, { x: 338, dir: -1, smile: true, y: STREET + 16 }); }
    if (n >= 9) { Object.assign(is, { x: 230, dir: -1, look: n === 9 ? 'down' : 'ahead', hand: n === 9 ? [6, -14] : null }); Object.assign(rb, { x: 364 }); }
    if (n === 11) Object.assign(is, { look: 'ahead' });
    if (n !== 2 && n !== 3 && n !== 4 && n !== 5) at.rebekah = rb;
    at.isaac = is;
    if (n === 6 || n === 7) { at.man1 = { person: 'son2', x: 262, dir: 1, scale: 2, y: STREET + 12, hand: n === 6 ? [7, -14] : null }; at.man2 = { person: 'jubal', x: 240, dir: 1, scale: 2, y: STREET + 4, look: 'ahead' }; }
    if (n >= 9) {
      at.abimelech = { person: 'abimelech', x: 160, dir: 1, scale: 2, y: STREET + 14, hand: n === 9 ? [9, -14] : n === 10 ? [7, -16] : [5, -22] };
      at.phichol = { person: 'phichol', x: 126, dir: 1, scale: 2, y: STREET + 6, hold: 'staff' };
      if (n === 11) { at.man1 = { person: 'son2', x: 300, dir: -1, scale: 2, y: STREET + 4, pose: 'kneel', look: 'down' }; at.man2 = { person: 'jubal', x: 274, dir: -1, scale: 2, y: STREET + 22, pose: 'kneel', look: 'down' }; }
    }
    return at;
  }
  function street(f, s, A, t, v, n, night) {
    f.camera(0);
    if (n === 1 || n >= 6) D.shine(f, 420, 18, { r: 11, halo: 60 }); else { D.overcast(f); D.moon(f, 400, 22, 0.8, 7); }
    D.drawStars(f, t, A.stars, night * (n === 4 ? 1.6 : 1));
    f.layer(A.street.L, 1); f.layer(A.street.ground, 1, { y: STREET });
    const P = f.at(1);
    // the king at his window (26:8), the sill hiding all but head and shoulders
    const king = s.track('king', n === 8 ? 1 : 0, 1.5);
    if (king > 0.01) {
      const [wx, wy, ww, wh] = WIN;
      D.person(D.scaled(f.at(1, { reveal: king }), wx + 18, wy + wh + 22, 2), wx + 18, wy + wh + 22, { who: 'abimelech', dir: 1, look: 'down', blink: (t % 4) < 0.12 });
      P.rect(wx - 5, wy + wh, ww + 10, 30, (x, y) => (y < wy + wh + 3 ? RED[1] : WALLS[bayer(x, y) < 0.4 ? 1 : 0]));
    }
    // the famine: a dead fig over the lodging wall, dust on the wind
    P.line(440, 100, 432, 132, PAL.wood[3], 2); P.line(436, 112, 420, 96, PAL.wood[3], 1); P.line(438, 108, 456, 92, PAL.wood[3], 1);
    // the LORD appears (26:2-5): light standing in the street
    A.glory = s.track('glory', n >= 2 && n <= 5 ? (n === 4 ? 1.3 : 1) : 0, 2.5);
    if (A.glory > 0.01) f.light(190, 180, 120, A.glory * 0.8, 1);
    // the household's donkeys and goods at the lodging door (26:1 on)
    for (let i = 0; i < 2; i++) D.creature(P, 'donkey', 420 + i * 24, STREET + 10 + i * 8, { dir: -1, pose: n === 1 ? undefined : 'graze', frame: t * 3 });
    D.drawCast(f, s, A.streetMem, streetCast(n, v), STREET_START, { walk: () => (n === 1 ? { pace: 50, max: 5 } : { pace: 50, max: 3 }), wind: 0.4 });
    if (night > 0.4) f.light(250, 200, 50, 0.4, 1);
    A.famine = n === 1;
  }

  // ================================================================ the wadi of Gerar (26:12-22)
  const BED = 206, OLD = 280, ESEK = 560, SITNAH = 760, REHOB = 1060, CLIFF_END = 900;
  const rim = (x) => 70 + Math.sin(x / 60) * 6 + vnoise(x / 20, 1, 311) * 6 + Math.max(0, x - CLIFF_END) * 0.9;
  function paintWadi(k) {
    const W = 1300, cliff = k.layer(W, 160);
    D.paintRange(cliff, { ridge: (x) => rim(x) - 60, cols: [0xf0d8a4, 0xd8b884, 0xb8946a, 0x8a6c54], foot: 0xe8d0a8, strata: 7, grain: 16, seed: 312, light: -1 });
    const far = k.layer(W, 50);
    D.paintRange(far, { ridge: D.ridge(313, 28, 10, 90, 0.3), cols: [0xe4d0b8, 0xd0bca8, 0xbca898, 0xa8968c], foot: 0xece0cc, grain: 30, seed: 313 });
    const bed = k.layer(W, 270 - 186);
    D.paintLand(bed, {
      top: 186, line: (x) => BED - 14 + Math.sin(x / 50) * 2, seed: 314, swell: 0.5,
      cols: [0xe8dcc0, 0xdcccac, 0xccb894, 0xbca47c, 0xa88c68],
      marks: [['stone', 14, [0xfaf2e0, 0xc8b89c, 0x847460]], ['ripple', 4, [0xf4ead4, 0xd4c4a4, 0xa8967c]]],
      // the near terrace where Isaac sows, above the bed
      
    });
    const tamarisks = [0, 1, 2].map((i) => D.paintPlant(k, 'tamarisk', 315 + i, 0.9 + i * 0.2));
    const town = k.layer(220, 30);
    for (let i = 0; i < 10; i++) { const x = 8 + i * 20 + Math.floor(h2(i, 5) * 6), h = 8 + Math.floor(h2(i, 6) * 10); town.rect(x, 30 - h, 16, h, (xx, yy) => (yy === 30 - h ? 0xfffaee : xx > x + 12 ? 0xc8aa84 : 0xf0dcb8)); }
    return { cliff, far, bed, tamarisks, town };
  }
  // the near field: sown earth, then barley coming up a hundredfold (26:12)
  function drawField(P, t, grow) {
    for (let x = -40; x < 1300; x++) {
      const top = 244 + Math.sin(x / 40) * 4 + Math.max(0, x - 480) * 0.3;
      if (top > 268) break;
      for (let y = Math.floor(top); y < 270; y++) {
        const h = grow * (10 + vnoise(x / 6, y / 3, 316) * 8) * ((y - top) / 26 + 0.4), sway = Math.round(Math.sin(t * 1.2 + x / 18) * grow * 1.5);
        P.put(x, y, (x * 3 + y * 5) % 7 === 0 ? 0x7a5a40 : 0x946c4c);
        if (grow > 0.02 && h2(x, y) > 0.72) for (let j = 0; j < h; j++) P.put(x + Math.round(sway * j / 12), y - j, j > h - 3 ? (grow > 0.7 ? 0xf0d490 : 0xb8cc78) : grow > 0.7 ? 0xd8b060 : 0x8cae5a);
      }
    }
  }
  // a well in the bed: filled in, dug, or with water standing in it
  function drawWell(P, x, dug, water, t) {
    P.ellipse(x + 22, BED + 6, 12, 4, 0xd8c4a0); P.ellipse(x + 22, BED + 4, 9, 3, 0xe8dcc0); // the spoil heap
    if (dug > 0.02) { P.ellipse(x, BED + 6, 12 * dug, 4 * dug, 0x3a2c28); P.ellipse(x, BED + 4, 12 * dug, 2, 0x8a6a54); }
    if (water > 0.02) for (let i = -9; i <= 9; i++) P.put(x + i, BED + 7, (i + Math.floor(t * 4)) % 5 ? 0x5a9ab0 : 0xb8e4ec);
    for (let a = 0; a < 10; a++) P.put(x + Math.round(Math.cos(a / 10 * 6.28) * 13), BED + 6 + Math.round(Math.sin(a / 10 * 6.28) * 4), PAL.stone[2]);
  }
  const WADI_START = { isaac: 200, s1: 260, s2: 300, h1: 600, h2: 640 };
  function wadiCast(n, v) {
    const at = {};
    const ix = n <= 16 ? 190 : n <= 18 ? OLD - 40 : n === 19 ? OLD + 200 : n === 20 ? ESEK - 50 : n === 21 ? SITNAH - 50 : REHOB - 60;
    at.isaac = { person: 'isaacman', x: ix, dir: 1, scale: 2, y: BED + 22, hand: n === 22 ? [6, -20] : n === 12 ? [7, -8] : n === 16 ? [6, -14] : null, look: n === 22 ? 'up' : n === 15 ? 'up' : 'ahead', pose: n === 12 ? 'work' : 'stand' };
    if (n === 16) at.isaac.dir = 1;
    // his servants: sowing, then digging (26:18-22)
    const dig = n >= 18;
    const wellX = n <= 18 ? OLD : n === 19 ? OLD + 260 : n === 20 ? ESEK : n === 21 ? SITNAH : REHOB;
    const sx = n <= 17 ? [250, 290] : [wellX - 18, wellX + 18];
    at.s1 = { person: 'son', x: sx[0], dir: 1, scale: 2, y: BED + 12, pose: dig && !(n === 22 && v > 4) ? 'work' : n === 12 ? 'work' : 'stand', frame: undefined };
    at.s2 = { person: 'son2', x: sx[1], dir: -1, scale: 2, y: BED + 16, pose: dig && !(n === 22 && v > 4) ? 'work' : 'stand', smile: n === 22 };
    // the herdsmen of Gerar who strive for the water (26:20-21)
    if (n === 20 || n === 21) { at.h1 = { person: 'jubal', x: wellX + 44, dir: -1, scale: 2, y: BED + 14, hand: [8, -16], hold: 'staff' }; at.h2 = { person: 'phichol', x: wellX + 66, dir: -1, scale: 2, y: BED + 20, hand: v % 3 < 1.5 ? [7, -18] : [6, -10] }; }
    return at;
  }
  function wadi(f, s, A, t, v, n, night) {
    const cam = n <= 16 ? 0 : n <= 18 ? 60 : n === 19 ? 300 : n === 20 ? 360 : n === 21 ? 560 : 820;
    f.camera(s.track('wadiCam', cam, 4));
    D.shine(f, n === 22 ? 380 : 330, n === 22 ? 60 : 24, { r: 11, halo: 70 });
    const W = A.wadi;
    f.layer(W.far, 0.3, { x: -40, y: 44 });
    f.layer(W.cliff, 0.8, { x: -40, y: 10 });
    f.layer(W.town, 0.8, { x: 30, y: 52 });
    f.layer(W.bed, 1, { y: 186 });
    const P = f.at(1), Pc = f.at(0.8);
    // the Philistines on the rim, watching and envying (26:14-16), and throwing earth in (26:15)
    if (n >= 13 && n <= 16) for (let i = 0; i < 6; i++) D.person(f.at(0.8, { reveal: s.p('26:13', 2) }), 250 + i * 16 + (i % 2) * 5, 76 + (i % 3), { who: i % 2 ? 'jubal' : 'son2', figure: 'crowd', dir: 1, hand: n === 15 && i % 2 ? [6, -12] : null });
    // the flocks and herds grown great (26:13-14)
    const herd = s.track('herd', n >= 13 && n <= 16 ? 1 : 0, 3);
    if (herd > 0.01) for (let i = 0; i < 9; i++) D.creature(f.at(1, { reveal: herd }), i % 3 ? 'sheep' : 'ox', 300 + i * 22 + Math.round(Math.sin(t * 0.1 + i) * 4), BED + 4 + (i % 3) * 6, { dir: i % 2 ? 1 : -1, pose: 'graze' });
    // tents pitched in the valley (26:17 on)
    const tents = s.track('tents', n >= 17 ? 1 : 0, 2);
    if (tents > 0.01) for (const tx of [150, 200]) { const T = f.at(1, { reveal: tents }); T.poly([[tx - 20, BED], [tx, BED - 22], [tx + 22, BED]], (x, y) => ((y - BED) % 5 === 0 ? 0x5a4444 : 0x3a2e30)); }
    W.tamarisks.forEach((L, i) => D.place(f, L, [100, 680, 1180][i], BED - 4));
    // the wells: Abraham's, stopped (26:15) and opened again (26:18); the new one (26:19); Esek, Sitnah, Rehoboth
    const opened = s.track('opened', n >= 18 ? 1 : n === 15 ? 0 : n < 15 ? 1 : 0, 3);
    drawWell(P, OLD, opened, n >= 18 ? 1 : 0, t);
    for (const [x, from] of [[OLD + 260, 19], [ESEK, 20], [SITNAH, 21], [REHOB, 22]]) { const d = s.track(`w${x}`, n >= from ? 1 : 0, 3); if (d > 0.01 || n >= from) drawWell(P, x, d, n > from || (n === from && v > 4) ? 1 : 0, t); }
    drawField(P, t, s.track('barley', n >= 12 ? (n === 12 ? Math.min(1, s.vt / 5) : 1) : 0, 1));
    D.drawCast(f, s, A.wadiMem, wadiCast(n, v), WADI_START, { walk: () => ({ pace: 60, max: 4 }) });
    A.wadiN = n; A.cam = cam;
  }

  // ================================================================ Beersheba (26:23-35)
  const GROUND = 214, ALTAR = 96, TENT = 300, NEWWELL = 420;
  function paintBeer(k) {
    const land = k.layer(560, 80);
    D.paintLand(land, { top: 196, line: (x) => 200 + Math.sin(x / 60) * 3, seed: 321, cols: [0xe0c8a8, 0xd0b490, 0xbc9c78, 0xa88460, 0x8e6c4c], marks: [['grass', 10, [0xd8c890, 0xa89860, 0x6c6440]], ['stone', 6, [0xf0e4cc, 0xc0aa8c, 0x806c58]]] });
    const hills = k.layer(560, 30);
    D.paintRange(hills, { ridge: D.ridge(322, 12, 10, 80, 0.4), cols: [0xc8b0b0, 0xac98a4, 0x948498, 0x7c708a], foot: 0xd8c0b8, grain: 26, seed: 322 });
    // the altar: unhewn stones heaped close in front of us
    const altar = k.layer(180, 110);
    for (let i = 0; i < 40; i++) {
      const row = Math.floor(i / 8), x = 6 + (i % 8) * 21 + (row % 2) * 10 + Math.floor(h2(i, 1) * 5), y = 108 - row * 20 - Math.floor(h2(i, 2) * 4);
      if (Math.abs(x + 11 - 90) > 84 - row * 16) continue;
      const w = 20 + Math.floor(h2(i, 3) * 9), h = 18 + Math.floor(h2(i, 4) * 7);
      for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) {
        const e = ((dx / w - 0.5) / 0.52) ** 2 + ((dy / h - 0.5) / 0.55) ** 2 + (vnoise((x + dx) / 6, (y - dy) / 6, 324) - 0.5) * 0.5;
        if (e < 1) altar.put(x + dx, y - dy, e > 0.8 ? PAL.stone[4] : dy > h * 0.7 ? PAL.stone[1] : dx > w * 0.65 ? PAL.stone[3] : vnoise((x + dx) / 3, (y - dy) / 3, 325) > 0.65 ? PAL.stone[3] : PAL.stone[2]);
      }
    }
    const tent = D.paintTent(k, { w: 110, h: 56, poles: 3, cols: [0x4c3e3e, 0x362c30, 0x241e24], stripe: 0x8a6a54, open: [0.3, 0.7] });
    const tamarisk = D.paintPlant(k, 'tamarisk', 323, 1.3);
    return { land, hills, altar, tent, tamarisk };
  }
  const BEER_START = { isaac: 260, rebekah: 330, s1: 400, s2: 440, abimelech: 560, phichol: 590, ahuzzath: 575, esau: 520, w1: 540, w2: 560 };
  function beerCast(n, v) {
    const at = {};
    const is = { person: 'isaacman', x: 200, dir: -1, scale: 2, y: GROUND + 28 };
    if (n === 23) Object.assign(is, { x: 250, dir: -1 });
    if (n === 24) Object.assign(is, { x: 190, pose: 'kneel', look: 'up' });
    if (n === 25) Object.assign(is, { x: 160, dir: -1, look: 'up', hand: [6, -22] });
    if (n >= 26 && n <= 29) Object.assign(is, { x: 230, dir: 1, hand: n === 27 ? [7, -14] : null, look: 'ahead' });
    if (n === 30) Object.assign(is, { x: 220, dir: 1, pose: 'sit' });
    if (n === 31) Object.assign(is, { x: 250, dir: 1, hand: [8, -12] });
    if (n === 32 || n === 33) Object.assign(is, { x: 330, dir: 1, hand: n === 33 ? [6, -20] : null, smile: true });
    if (n >= 34) Object.assign(is, { x: 250, dir: -1, look: 'down', old: true });
    at.isaac = is;
    if (n !== 24) at.rebekah = { person: 'rebekah', x: n >= 34 ? 222 : TENT + 30, dir: n >= 34 ? -1 : -1, scale: 2, y: GROUND + 10, look: n >= 34 ? 'down' : 'ahead', pose: n === 30 ? 'sit' : 'stand' };
    if (n >= 25 && n <= 33) {
      const digging = n !== 32 && n !== 33 && n !== 30;
      at.s1 = { person: 'son', x: n === 32 ? 360 : NEWWELL - 14, dir: n === 32 ? -1 : 1, scale: 2, y: GROUND + 6, pose: digging ? 'work' : 'stand', hand: n === 32 ? [8, -16] : null, smile: n >= 32 };
      at.s2 = { person: 'son2', x: NEWWELL + 16, dir: -1, scale: 2, y: GROUND + 12, pose: digging ? 'work' : 'stand', smile: n >= 32 };
    }
    // Abimelech, Ahuzzath and Phichol come from Gerar (26:26-31)
    if (n >= 26 && n <= 31) {
      const kx = n === 26 ? 380 : n === 31 && v > 5 ? 560 : 300;
      at.abimelech = { person: 'abimelech', x: kx, dir: n === 31 && v > 5 ? 1 : -1, scale: 2, y: GROUND + 24, pose: n === 30 ? 'sit' : 'stand', hand: n === 28 || n === 29 ? [7, -14] : n === 31 && v < 5 ? [8, -12] : null };
      at.ahuzzath = { person: 'cainan', x: kx + 22, dir: -1, scale: 2, y: GROUND + 14, pose: n === 30 ? 'sit' : 'stand' };
      at.phichol = { person: 'phichol', x: kx + 44, dir: -1, scale: 2, y: GROUND + 20, hold: n === 30 ? undefined : 'staff', pose: n === 30 ? 'sit' : 'stand' };
    }
    // Esau's Hittite wives (26:34-35)
    if (n >= 34) {
      at.esau = { person: 'esau', x: 380, dir: -1, scale: 2, y: GROUND + 18, hand: n === 34 ? [7, -14] : null };
      at.w1 = { person: 'naamah', cloth: [0xd8a030, 0xa86c2a, 0x7a4a24], x: 408, dir: -1, scale: 2, y: GROUND + 10, look: 'ahead' };
      at.w2 = { person: 'daughter2', cloth: [0x40a8a0, 0x2c7e7a, 0x1e5a58], x: 430, dir: -1, scale: 2, y: GROUND + 22, look: 'ahead' };
    }
    return at;
  }
  function beer(f, s, A, t, v, n, night) {
    f.camera(0);
    const [sx, sy] = s.track('beerSun', n <= 25 ? [600, 300] : n <= 29 ? [380, 70] : n === 30 ? [420, 190] : n <= 33 ? [60, 150] : [420, 200], 3);
    if (night < 0.4) D.shine(f, sx, sy, { r: 11, halo: 70 }); else D.overcast(f);
    D.drawStars(f, t, A.stars, night);
    if (n <= 25) D.moon(f, 360, 46, 0.3, 6);
    const B = A.beer;
    f.layer(B.hills, 0.3, { x: -40, y: 174 });
    f.layer(B.land, 1, { x: -40, y: 196 });
    D.place(f, B.tamarisk, 470, 204);
    D.place(f, B.tent, TENT, 214);
    const P = f.at(1);
    // the new well (26:25, 26:32): a heap of spoil, then water
    const well = s.track('newWell', n >= 25 ? 1 : 0, 3);
    if (well > 0.01) { P.ellipse(NEWWELL + 30, GROUND + 4, 14 * well, 5 * well, 0xd8c09c); P.ellipse(NEWWELL, GROUND + 8, 12 * well, 4 * well, 0x3a2c28); if (n >= 32) for (let i = -8; i <= 8; i++) P.put(NEWWELL + i, GROUND + 8, (i + Math.floor(t * 4)) % 5 ? 0x5a9ab0 : 0xb8e4ec); }
    // the feast (26:30)
    const feast = s.track('feast', n === 30 ? 1 : 0, 1.5);
    if (feast > 0.01) { const M = f.at(1, { reveal: feast }); M.ellipse(266, GROUND + 26, 26, 5, PAL.cream); for (let i = 0; i < 4; i++) { M.ellipse(250 + i * 11, GROUND + 25, 3, 1.6, [PAL.honey[2], PAL.terra[3], PAL.honey[3], 0xb84a3a][i]); } f.light(266, GROUND + 10, 70, feast * 0.5, 1); }
    D.drawCast(f, s, A.beerMem, beerCast(n, v), BEER_START, { walk: () => (n === 26 ? { pace: 40, max: 5 } : { pace: 50, max: 4 }) });
    // the altar close in front, its fire from 26:25
    D.place(f, B.altar, ALTAR, 284, { flat: true, grow: s.track('altar', n >= 25 ? 1 : 0, 3) });
    const fire = s.track('altarFire', n >= 25 ? (n === 25 ? 1.2 : n >= 34 ? 0.5 : 0.8) : 0, 2);
    if (fire > 0.01) { D.fire(P.as('altar fire'), t, ALTAR, 186, 22, 34, fire); f.light(ALTAR, 170, 190, fire * 0.75, 1); }
    // the LORD appears that night (26:24)
    A.glory = s.track('beerGlory', n === 24 ? 1 : 0, 2.5);
    if (A.glory > 0.01) f.light(190, 160, 130, A.glory * 0.8, 1);
    if (night > 0.4) f.light(220, 220, 50, 0.35, 1);
    A.fire = fire;
  }

  D.scene({
    id: 'wells',
    textArea: 'top',
    verses: {
      '26:1': 'Famine. Isaac and Rebekah come down the white street of Gerar, under King Abimelech’s house.',
      '26:2': 'Night in the street. The LORD appears to Isaac in a light: do not go down into Egypt.',
      '26:3': 'Isaac kneels: stay in this land, and I will be with you and bless you.',
      '26:4': 'He stands and lifts his hand to the stars over the roofs: your seed as many as these.',
      '26:5': 'He bows again: because Abraham obeyed my voice.',
      '26:6': 'Day. Isaac lodges in Gerar; the men of the place come asking about his wife.',
      '26:7': 'He looks away: she is my sister. Rebekah stands back in the doorway.',
      '26:8': 'Long after, the king looks down from his window and sees Isaac laughing with Rebekah, his hand on her.',
      '26:9': 'Abimelech comes out with Phichol and points: she is your wife! Isaac bows his head: I feared for my life.',
      '26:10': 'What is this you have done to us? Anyone might have taken her.',
      '26:11': 'The king lifts his hand and charges all the people; they kneel: whoever touches them shall die.',
      '26:12': 'The wadi of Gerar, below its yellow cliff. Isaac sows, and the barley comes up a hundredfold.',
      '26:13': 'He grows greater and greater; the Philistines gather on the cliff top to look.',
      '26:14': 'Flocks and herds fill the wadi bed; up on the rim, the Philistines envy him.',
      '26:15': 'They throw earth down into the wells Abraham’s servants dug, and stop them.',
      '26:16': 'Abimelech sends word: go from us, you are too mighty for us. Isaac turns away.',
      '26:17': 'He pitches his tents down in the valley of Gerar.',
      '26:18': 'His servants dig out his father’s wells again and call them by his father’s names; water stands in them.',
      '26:19': 'Farther down the valley they dig a new well, and springing water rises.',
      '26:20': 'The herdsmen of Gerar come shouting: the water is ours! He calls it Esek, contention.',
      '26:21': 'They dig another, and the quarrel comes again: Sitnah, enmity.',
      '26:22': 'He moves on to where the cliff falls away and the land lies open. No one strives: Rehoboth. Now there is room.',
      '26:23': 'Night at Beersheba. Isaac goes up there and rests by his tent.',
      '26:24': 'That night the LORD appears to him: fear not, I am with you. Isaac kneels.',
      '26:25': 'He builds an altar of rough stones and calls on the LORD; its fire is lit, and his servants begin a well.',
      '26:26': 'Day. Abimelech comes from Gerar with his friend Ahuzzath and Phichol, captain of his army.',
      '26:27': 'Isaac holds out his hand: why come to me, when you hated me and sent me away?',
      '26:28': 'The king answers: we have seen the LORD is with you; let there be an oath between us.',
      '26:29': 'That you will do us no harm, as we did you none. You are the blessed of the LORD.',
      '26:30': 'Evening. Isaac spreads a feast, and they sit down and eat and drink together.',
      '26:31': 'Early in the morning they swear to each other, and the king and his men go home in peace.',
      '26:32': 'That same day a servant runs up from the well: we have found water!',
      '26:33': 'Isaac lifts his hand: Shebah, the oath. The town is Beersheba to this day.',
      '26:34': 'Years later. Esau, forty, comes home with two wives, Judith and Bashemath, daughters of the Hittites.',
      '26:35': 'Isaac and Rebekah turn away by the altar’s low fire: they are a grief of mind to them.',
    },
    quiet: [],

    setup(k) {
      return { street: paintStreet(k), streetMem: {}, wadi: paintWadi(k), wadiMem: {}, beer: paintBeer(k), beerMem: {}, stars: D.makeStars(240, 600, 160) };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      const { night } = D.daylight(f, s, SKIES, skyName(n), HORIZON[where], 3);
      f.haze = 0.09; f.wash = 0.65;
      ({ street, wadi, beer })[where](f, s, A, t, v, n, night);
      A.n = n; A.where = where;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'street') {
        if (A.famine) D.haze(f, t, 190, 250, 0xfff0d0, 0.6, 0.1);
        if (A.glory > 0.01) D.shaft(f, t, 190, 236, A.glory * 0.8, { spread: 36, lean: 30, color: 0xfff6dc });
      } else if (A.where === 'wadi') {
        // the earth thrown down into the wells (26:15)
        if (n === 15) D.particles(t, 0.1, 2.2, (i, age, k) => f.puff(f.sx(OLD + (i % 5) * 6, 1) - 20 + age * 4, 80 + age * 60, 2 + k * 5, 0.6 * (1 - k), 0xe0c8a0));
        if (n === 20 || n === 21) D.particles(t, 0.3, 2, (i, age, k) => f.blend(f.sx((n === 20 ? ESEK : SITNAH) + 40 + (i % 7) * 6, 1), BED + 20 - age * 5, PAL.sand[0], 0.4 * (1 - k)));
        D.haze(f, t, 190, 220, 0xfff4dc, 0.35, 0.04);
      } else {
        if (A.fire > 0.05) D.particles(t, 0.4, 5, (i, age, k) => f.puff(ALTAR + Math.sin(i + age) * 4 + age * 3, 160 - age * 14, 2 + k * 7, A.fire * 0.45 * (1 - k), 0xa8a098));
        if (A.glory > 0.01) D.shaft(f, t, 190, 236, A.glory * 0.8, { spread: 34, lean: -20, color: 0xfff6dc });
      }
    },
  });
})(globalThis.Diorama);
