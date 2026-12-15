// Genesis 24. Abraham, very old, makes his steward swear in the shade of his tent at Hebron: a wife for
// Isaac from his own kindred, and Isaac never to go back. Ten camels cross to the city of Nahor in Haran
// and kneel at evening by its well, a stair cut down through red clay and limestone to a spring. Rebekah
// goes down it with her jar and up again, gives him drink and draws for every camel. That night in her
// father's domed house he tells it all again by lamplight, and in the morning she says: I will go. At
// eventide in the Negev, Isaac walks in the field and sees the camels coming down the slope.
// Its own: the earth in section. At the well we see the ground cut open, the stair and the spring under
// the kneeling camels against an apricot sky; at night the inside of a beehive dome, where the servant's
// telling plays as shadows in the lamp's light on the wall. Bookended by two tents, one by day, one lit.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 9 ? 'tent' : n <= 31 ? 'well' : n <= 60 ? 'house' : 'field');

  const SKIES = {
    morning: { cols: [0x86acd4, 0xb4cce0, 0xe0e6dc, 0xf6eed6, 0xfff6e2], amb: [1.04, 1.0, 0.94] },
    after: { cols: [0x6a94c4, 0x9ab8d0, 0xd8d4bc, 0xf0dcae, 0xf8e4bc], amb: [1.08, 1.0, 0.88] },
    evening: { cols: [0x5c74ac, 0x9a92b0, 0xe4ae8a, 0xf8c27a, 0xffd690], amb: [1.06, 0.92, 0.78] },
    sunset: { cols: [0x3e4a88, 0x7a5a86, 0xd07868, 0xf49656, 0xffbc6c], amb: [0.98, 0.8, 0.68] },
    dusk: { cols: [0x1e2650, 0x3a3462, 0x7a4660, 0xb4604e, 0xd88050], amb: [0.74, 0.62, 0.66] },
    night: { cols: [0x0a0e22, 0x121a36, 0x1c2648, 0x26305a, 0x2e3a62], amb: [0.46, 0.44, 0.58] },
    dawn: { cols: [0x5a6aa0, 0x9a8aa8, 0xe0aa9a, 0xf8c8a0, 0xfce0bc], amb: [0.86, 0.8, 0.8] },
    south: { cols: [0x7aa4d0, 0xa8c4d8, 0xe8dcc0, 0xf8e4b8, 0xfcecc8], amb: [1.1, 1.04, 0.92] },
    eventide: { cols: [0x4a5a98, 0x8a7aa4, 0xe09a84, 0xf8b874, 0xffd494], amb: [1.0, 0.84, 0.72] },
    gloaming: { cols: [0x1a2048, 0x343060, 0x6c4464, 0xa05c5a, 0xc87a5c], amb: [0.66, 0.58, 0.66] },
  };
  const skyName = (n) => (n <= 9 ? 'morning' : n === 10 ? 'after' : n <= 20 ? 'evening' : n <= 27 ? 'sunset' : n <= 31 ? 'dusk'
    : n <= 53 ? 'night' : n <= 60 ? 'dawn' : n <= 62 ? 'south' : n <= 66 ? 'eventide' : 'gloaming');
  const HORIZON = { tent: 150, well: 112, house: 150, field: 206 };

  // a water jar: on the shoulder, held out in front, or tipped to pour
  function drawJar(P, x, y, dir, how) {
    const S = D.scaled(P.as ? P.as('jar') : P, x, y, 2), T = PAL.terra;
    const rows = how === 'pour' ? ['..bbbb.', '.bbbbbbc', 'dbbbbbbc', '.bbbbbbc', '..bbbb..'] : ['.ccc.', '.bcb.', 'bbbbb', 'bbbbd', 'bbbbd', '.bbd.', '..d..'];
    const [ox, oy] = how === 'shoulder' ? [-3, -29] : how === 'hand' ? [5, -19] : [6, -17];
    const col = { b: T[2], c: T[0], d: T[3] };
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (col[r[i]]) S.put(x + dir * (ox + i - 2), y + oy + j, col[r[i]]); });
  }
  // something whose colours turn to one: the shapes in the lamplight on the wall
  const ink = (P, c) => D.shapes({ put: (x, y) => P.put(x, y, c), glow() {} });

  // ================================================================ the tent at Hebron (24:1-9)
  const valance = (x) => 72 + 20 * Math.sin(Math.PI * clamp((x - 20) / 440, 0, 1));
  const DOOR_L = 26, DOOR_R = 454, SILL = 200;
  function paintTentInside(k) {
    const L = k.layer(480, 270);
    const HAIR = [0x2a2024, 0x3a2c2e, 0x4a3a3a, 0x6c5048];
    for (let x = 0; x < 480; x++) {
      const v = valance(x);
      for (let y = 0; y < 270; y++) {
        let c = null;
        if (y < v) {
          // the roof seen from beneath: woven strips running along the tent, sagging with it
          const band = Math.floor((v - y) / 13), u = (v - y) % 13, near = clamp(1 - (v - y) / 40, 0, 1);
          c = band % 3 === 1 ? HAIR[3] : (x * 3 + y * 5) % 11 === 0 ? HAIR[0] : u < 1 ? HAIR[0] : HAIR[1];
          if (near > bayer(x, y) * 1.4) c = mixc(c, 0x9a7458, near * 0.5);
          if (y > v - 3) c = (x % 6 < 3) ? 0xb08a5a : 0x8a6440; // the hem, fringed
        } else if (x < DOOR_L || x > DOOR_R) {
          if (y < SILL + 4) { const e = x < DOOR_L ? DOOR_L - x : x - DOOR_R; c = e < 2 ? 0x8a6a54 : (x >> 2) % 4 === 0 ? HAIR[3] : HAIR[(x + y) % 7 === 0 ? 0 : 1]; }
        }
        if (y >= SILL) {
          // the beaten floor, then the rug Abraham sits on: kilim bands and diamonds
          const z = (y - SILL) / 70, rx0 = 64 - z * 50, rx1 = 300 + z * 30;
          c = vnoise(x / 9, y / 4, 241) > 0.6 ? 0x5a4436 : bayer(x, y) < 0.2 ? 0x4a382e : 0x523e32;
          if (y < SILL + 3) c = 0x6a5442;
          if (x > rx0 && x < rx1 && y > SILL + 6) {
            const ry = y - SILL - 6, edge = x < rx0 + 4 || x > rx1 - 4 || ry < 3 || y > 264;
            const band = Math.floor(ry / 9) % 4, d = Math.abs(D.mod(x - 180, 24) - 12) + Math.abs((ry % 9) - 4) * 2.4;
            c = edge ? 0xe8d8b4 : band === 1 ? (d < 7 ? 0xf0d8a0 : 0x2a2024) : band === 3 ? 0x2e4a6a : d < 4 ? 0xf0d8a0 : 0xa8402e;
          }
        }
        if (c !== null) L.put(x, y, c);
      }
    }
    for (const px of [DOOR_L - 3, DOOR_R + 3]) L.rect(px - 2, valance(px) - 2, 5, SILL + 6 - valance(px), (x) => (x === px - 2 ? 0x8a6a50 : x === px + 2 ? 0x3a2c26 : 0x6a5040));
    return L;
  }
  function paintHebron(k) {
    const far = k.layer(560, 90);
    D.paintRange(far, { ridge: (x) => 18 + D.ridge(241, 8, 16, 70, 0.3)(x) + Math.max(0, 200 - x) * 0.08, cols: [0xece0c8, 0xcac2b0, 0xa8a49e, 0x888696], foot: 0xe4dccc, strata: 6, grain: 22, seed: 242, light: 1 });
    // Kiriath-arba on its hill, the city of the Canaanites
    for (let i = 0; i < 9; i++) { const x = 380 + i * 9 + Math.floor(h2(i, 3) * 4), hgt = 5 + Math.floor(h2(i, 4) * 5); far.rect(x, 26 - hgt - (i % 3), 8, hgt, (xx, yy) => (xx > x + 5 ? 0xb0a49c : yy === 26 - hgt - (i % 3) ? 0xfff4e0 : 0xe8dcc8)); }
    const near = k.layer(560, 80);
    D.paintLand(near, {
      top: 140, line: (x) => 152 + Math.sin(x / 50) * 4, bottom: 214, seed: 243, cols: [0xd8d0a8, 0xccc494, 0xc4b07c, 0xb89c68, 0xa88a58],
      marks: [['stone', 6, [0xfcf4e0, 0xd0c4a4, 0x948670]], ['grass', 8, [0xc4c480, 0x949c58, 0x646e40]]],
      // terrace walls stepping down the slope
      over: (x, y) => ((y - 140 + Math.sin(x / 30) * 2) % 12 < 1.2 && y < 186 ? 0xf0e6cc : (y - 140 + Math.sin(x / 30) * 2) % 12 < 2.2 && y < 186 ? 0x9c8c74 : null),
    });
    const olives = [0, 1, 2, 3].map((i) => D.paintPlant(k, 'oak', 244 + i, 0.55 + h2(i, 9) * 0.3, [0xc8ccb0, 0x9ca88c, 0x748468, 0x56644e, 0x3c4838]));
    return { far, near, olives };
  }
  const TENT_START = { abraham: 150, eliezer: 470 };
  function tentCast(n, v) {
    const abe = { person: 'abram', old: true, x: 150, dir: 1, pose: 'sit', scale: 3, y: 244 };
    const at = { abraham: abe };
    if (n === 1) Object.assign(abe, { look: v % 5 < 2 ? 'ahead' : 'down' });
    if (n === 2) abe.hand = [8, -14];
    if (n === 3) Object.assign(abe, { hand: [6, -22], look: 'up' });
    if (n === 4) abe.hand = [9, -16];
    if (n === 6) abe.hand = [8, -9];
    if (n === 7) Object.assign(abe, { look: 'up', hand: [5, -20] });
    if (n === 8) abe.hand = [9, -13];
    if (n === 9) Object.assign(abe, { look: 'down', hand: [7, -10] });
    if (n >= 2) {
      const sv = { person: 'eliezer', x: n === 2 ? 310 : n === 8 ? 238 : n === 9 ? 214 : 290, dir: -1, scale: 3, y: 250 };
      if (n === 3 || n === 6) sv.look = 'down';
      if (n === 4) Object.assign(sv, { dir: 1, look: 'ahead' });
      if (n === 5) Object.assign(sv, { hand: [7, -12], look: 'ahead' });
      if (n === 7) sv.look = 'up';
      if (n === 9) Object.assign(sv, { pose: 'kneel', hand: [9, -5], look: 'down' });
      at.eliezer = sv;
    }
    return at;
  }
  function tent(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 430, 30, { r: 10, halo: 60 });
    const H = A.hebron;
    f.layer(H.far, 0.2, { x: -40, y: 92 });
    f.layer(H.near, 0.6, { x: -40, y: 140 });
    for (const [i, x, y] of [[0, 80, 170], [1, 196, 158], [2, 300, 176], [3, 410, 162]]) D.place(f, H.olives[i], x, y);
    // the flocks Abraham was blessed with, grazing on the terraces
    const P = f.at(1);
    for (let i = 0; i < 7; i++) {
      const x = 110 + i * 40 + Math.round(Math.sin(t * 0.07 + i * 2) * 10 + h2(i, 5) * 14), y = 182 + Math.floor(h2(i, 6) * 14);
      D.creature(P, i === 3 ? 'ox' : 'sheep', x, y, { dir: Math.sin(t * 0.07 + i * 2 + 1) > 0 ? 1 : -1, pose: (t * 0.3 + i) % 5 < 3.5 ? 'graze' : undefined });
    }
    f.layer(A.tentIn, 1);
    // the light from the open side on the people inside
    f.light(240, 214, 190, 0.45, 1);
    f.ambient = f.ambient.map((c) => c * 0.82);
    A.angel = s.track('angel', n === 7 ? 1 : 0, 2.5);
    if (A.angel > 0.01) f.light(236, 150, 120, A.angel * 0.6, 1);
    const at = D.drawCast(f, s, A.tentMem, tentCast(n, v), TENT_START, { walk: () => ({ pace: 60, max: 3 }), wind: 0 });
    A.oathHand = at.eliezer;
  }

  // ================================================================ the well of Nahor (24:10-31)
  const SURF = 150, BAND = 112, MOUTH = 336, BOT = 250, SLOPE = 0.75;
  const SPRING = MOUTH + (BOT - SURF) / SLOPE; // where the stair reaches the water
  const POOL = [SPRING + 6, SPRING + 92];
  const TROUGH = [256, 304];
  const stairY = (x) => clamp(SURF + (x - MOUTH) * SLOPE, SURF, BOT);
  const stepY = (x) => (x < MOUTH ? SURF : x >= SPRING ? BOT : SURF + Math.min(BOT - SURF, Math.floor((x - MOUTH) / 8) * 6));
  const ceilY = (x) => (x > SPRING + 70 ? BOT - 64 + ((x - SPRING - 70) / 34) ** 2 * 70 : stairY(x) - 64);
  const inShaft = (x, y) => x >= MOUTH - 1 && x < SPRING + 104 && y < (x >= POOL[0] && x < POOL[1] ? BOT + 14 : stepY(x)) && y > ceilY(x);
  const CAMEL_AT = [[42, 142], [70, 150], [104, 140], [128, 149], [158, 138], [186, 147], [212, 140], [236, 150], [84, 133], [196, 132]];
  function paintSection(k) {
    const L = k.layer(760, 270 - SURF + 2);
    const CLAY = [0xb86c4c, 0xa05a40, 0x864834], LIME = [0xdccfb4, 0xc4b496, 0xa89878], SHAFT = [0x5a4a4c, 0x48393e, 0x372c32];
    for (let x = 0; x < L.w; x++) {
      const b1 = SURF + 7 + vnoise(x / 30, 1, 251) * 3, b2 = 192 + vnoise(x / 60, 2, 252) * 8, b3 = b2 + 7 + vnoise(x / 20, 3, 253) * 4;
      for (let y = SURF; y < 270; y++) {
        const n = vnoise(x / 14, y / 6, 254) * 0.8 + bayer(x, y) * 0.5;
        let c;
        if (inShaft(x, y)) {
          // the far wall of the cutting, in shade, the chisel marks running down it
          const deep = clamp((y - SURF) / 110, 0, 1);
          c = SHAFT[clamp(Math.floor(deep * 1.6 + n * 0.9 + ((x * 2 + y) % 9 === 0 ? 0.6 : 0)), 0, 2)];
          if (y >= stepY(x) - 1 && x < SPRING) c = 0x6a5a58;
        } else if (y < b1) c = (x * 7 + y * 3) % 13 === 0 ? 0x7a6044 : n > 0.9 ? 0x3e2e24 : 0x54402e;
        else if (y < b2) { c = CLAY[clamp(Math.floor(n * 1.4 + (y - b1) / 60), 0, 2)]; if (h2(x * 3 + y, 255) > 0.992) c = 0xd8c0a0; }
        else if (y < b3) c = h2(x >> 1, y >> 1) > 0.6 ? 0xc8b08c : (x + y) % 3 ? 0x9c8068 : 0x7a644e;
        else {
          c = LIME[clamp(Math.floor(n * 1.3 + (y - b3) / 90), 0, 2)];
          if (D.mod(y - b3 + Math.sin(x / 40) * 3, 13) < 1) c = 0xa09078; // bedding planes
          // dark with seep near the spring
          const wet = clamp(1 - Math.hypot((x - SPRING - 40) / 120, (y - BOT) / 40), 0, 1);
          if (wet > bayer(x, y) * 1.1) c = mixc(c, 0x6c7474, 0.35 + wet * 0.3);
        }
        // the treads cut into the rock catch the light, and the shaft's roof throws a line of shadow
        if (!inShaft(x, y) && inShaft(x, y - 1)) c = y < BOT ? 0xf4ead4 : 0xd8ccb4;
        if (!inShaft(x, y) && inShaft(x, y + 1) && y > SURF + 2) c = 0x2e2428;
        L.put(x, y - SURF, c);
      }
    }
    // roots hanging into the clay, and the grassy lip of the ground
    for (let i = 0; i < 40; i++) { let x = Math.floor(h2(i, 256) * 740), y = SURF + 2; const len = 6 + h2(i, 257) * 18; for (let j = 0; j < len; j++) { if (!inShaft(x, y)) L.put(x, y - SURF, 0x3a2a20); y++; if (h2(i, j) > 0.7) x += h2(i, j + 9) > 0.5 ? 1 : -1; } }
    for (let x = 0; x < L.w; x++) if (!(x > MOUTH - 2 && ceilY(x) < SURF)) { L.put(x, 0, 0x8c8c4c); L.put(x, 1, x % 3 ? 0x6c6c3c : 0x54402e); }
    return L;
  }
  function paintPlain(k) {
    const L = k.layer(760, SURF + 2 - BAND);
    D.paintLand(L, {
      top: BAND, line: BAND, bottom: SURF + 1, seed: 258, swell: 0.6,
      cols: [0xd4bc98, 0xccb088, 0xc0a074, 0xb08c60, 0x9c7a50],
      marks: [['grass', 14, [0xd8d090, 0xa8a060, 0x6c7040]], ['stone', 2, [0xf4e8d0, 0xc8b494, 0x8a765c]]],
      over: (x, y) => {
        // the mouth of the cutting, going back into the ground, and its kerb of stones
        if (x > MOUTH - 4 && x < MOUTH + 86 && y > SURF - 8) return y < SURF - 6 ? 0xe8dcc0 : 0x2a2024;
        if (x > MOUTH - 4 && x < MOUTH + 86 && y > SURF - 10) return (x >> 2) % 2 ? 0xc8b8a0 : 0xa89880;
        return D.trail(x, y, BAND + 10 + (x / 330) * 26, 3 + x / 60, [0xe8d4b0, 0xd8c09c], 259);
      },
    });
    return L;
  }
  // the city of Nahor on its mound: a mud-brick wall with towers, beehive roofs over it, one gate
  function paintCity(k) {
    const L = k.layer(240, 70), base = 69;
    for (let x = 0; x < 240; x++) {
      const top = base - 26 * Math.sqrt(clamp(1 - ((x - 120) / 118) ** 2, 0, 1));
      for (let y = Math.floor(top); y <= base; y++) L.put(x, y, y - top < 1.5 ? 0xd8b494 : bayer(x, y) < 0.3 ? 0x9a7462 : 0xaa846c);
    }
    for (let x = 26; x < 214; x++) {
      const tower = (x - 26) % 46 < 12, top = base - 24 - 12 - (tower ? 8 : 0) - ((x - 26) % 46 < 12 && x % 4 < 2 ? 2 : 0);
      for (let y = top; y < base - 22; y++) L.put(x, y, y - top < 1 ? 0xf0d4b0 : (y - top) % 4 === 3 ? 0x9a6c58 : x % 46 > 40 ? 0xa47864 : 0xc49a7c);
    }
    for (let i = 0; i < 9; i++) { const cx = 40 + i * 20 + Math.floor(h2(i, 4) * 8), r = 6 + Math.floor(h2(i, 5) * 3), by = base - 36 - (i % 2) * 2; for (let dy = 0; dy < r * 1.5; dy++) { const w = r * Math.sqrt(1 - (dy / (r * 1.5)) ** 2); for (let dx = -w; dx <= w; dx++) L.put(cx + dx, by - dy, dx > w * 0.3 ? 0xb08a74 : 0xdcb898); } }
    L.rect(112, base - 32, 14, 10, (x, y) => (y < base - 30 ? 0x7a5848 : 0x2a1e20));
    return L;
  }
  const WELL_START = { eliezer: -40, laban: -50 };
  function wellCast(n, v) {
    const at = {};
    const sv = { person: 'eliezer', x: 330, dir: -1, scale: 2, y: 146 };
    if (n === 10) Object.assign(sv, { x: 300, dir: 1 });
    else if (n === 11) sv.hand = [8, -10];
    else if (n === 12) Object.assign(sv, { x: 318, dir: 1, look: 'up', hand: [5, -20] });
    else if (n === 13) Object.assign(sv, { x: 318, dir: -1, look: 'ahead' });
    else if (n === 14) Object.assign(sv, { x: 318, dir: -1, hand: [6, -14] });
    else if (n <= 16) Object.assign(sv, { x: 318, dir: n === 16 ? 1 : -1, look: n === 16 ? 'down' : 'ahead' });
    else if (n <= 19) Object.assign(sv, { x: 314, dir: 1, hand: n === 18 ? [7, -16] : n === 17 ? [6, -12] : null });
    else if (n <= 21) Object.assign(sv, { x: 362, y: 138, dir: -1, hand: n === 21 ? [3, -21] : null, look: 'ahead' });
    else if (n <= 25) Object.assign(sv, { x: 330, dir: -1, hand: n === 22 ? [8, -12] : n === 23 ? [6, -16] : null, smile: n === 25 });
    else if (n <= 27) Object.assign(sv, { x: 330, dir: -1, pose: 'kneel', look: n === 26 ? 'down' : 'up', hand: n === 27 ? [6, -18] : null });
    else Object.assign(sv, { x: 330, dir: -1, look: n === 28 ? 'ahead' : 'ahead', hand: n === 31 ? [6, -12] : null });
    at.eliezer = sv;
    // Laban, running out from the city (24:29-31)
    if (n >= 29) at.laban = { person: 'laban', x: n === 29 ? 200 : 292, dir: 1, scale: 2, y: 147, hand: n === 31 ? [8, -18] : n === 30 ? [6, -14] : null };
    return at;
  }
  // Rebekah walks her own path: on the plain, and down the stair into the ground
  function rebekahAt(n, v) {
    if (n < 15 || n > 28) return null;
    if (n === 15) return { x: 300, dir: 1 };
    if (n === 16) return v < 5 ? { x: SPRING + 6, dir: 1, jar: 'shoulder' } : v < 7 ? { x: SPRING + 6, dir: 1, jar: 'fill' } : { x: 326, dir: -1 };
    if (n === 17) return { x: 330, dir: -1, look: 'ahead' };
    if (n === 18) return { x: 330, dir: -1, pose: 'reach', jar: 'hand', hand: [6, -12] };
    if (n === 19) return { x: 330, dir: -1, jar: 'hand', hand: [7, -12], look: 'ahead' };
    if (n <= 21) {
      // to the trough and back down to the spring, again and again
      const trip = Math.floor(v / 7) % 2;
      return trip ? { x: SPRING + 6, dir: 1, jar: v % 7 < 2 ? 'shoulder' : 'fill' } : { x: TROUGH[1] + 10, dir: -1, jar: v % 7 > 2.6 ? 'pour' : 'shoulder' };
    }
    if (n <= 27) return { x: 352, dir: -1, hand: n === 24 ? [8, -16] : n === 25 ? [6, -10] : null, dirOverride: n === 24 ? 1 : 0, smile: n === 25, look: n === 26 || n === 27 ? 'down' : 'ahead' };
    return { x: -60, dir: -1 };
  }
  function well(f, s, A, t, v, n, night) {
    f.camera(s.track('wellCam', n === 10 ? 0 : n === 15 || n >= 28 ? 10 : 40, n === 10 ? 4 : 3));
    const [sx, sy] = s.track('wellSun', n <= 10 ? [60, 40] : n <= 20 ? [96, 78] : n <= 27 ? [104, 100] : [104, 126], 3);
    if (night < 0.4) D.shine(f, f.sx(sx, 0.05), sy, { r: 10, halo: 70 }); else D.overcast(f);
    D.drawStars(f, t, A.stars, n >= 28 ? night : 0);
    f.layer(A.hills, 0.2, { x: -40, y: BAND - 14 });
    f.layer(A.city, 0.6, { x: -20, y: BAND - 66 });
    f.layer(A.plain, 1, { y: BAND });
    f.layer(A.section, 1, { y: SURF });
    const P = f.at(1);
    // the spring: dark water at the foot of the stair, stirred when a jar goes in
    const stir = A.stir || 0;
    for (let x = POOL[0]; x < POOL[1]; x++) for (let y = BOT + 1; y < BOT + 13; y++) {
      const r = Math.sin(x * 0.4 - t * 2 + y) * 0.5 + stir * Math.sin(Math.hypot(x - POOL[0] - 6, (y - BOT) * 3) * 0.8 - t * 8);
      P.put(x, y, y === BOT + 1 ? (r > 0.2 ? 0xa8d4d0 : 0x6aa4a8) : r > 0.85 ? 0x6aa0a4 : y < BOT + 5 ? 0x3c7480 : 0x2a5260);
    }
    f.light(POOL[0] + 40, BOT - 6, 60, 0.18, 1);
    // the trough, of stone, filling as she pours
    const fill = s.track('trough', n >= 20 && n <= 21 ? 1 : n === 22 ? 0.3 : 0, 6);
    P.rect(TROUGH[0], SURF - 7, TROUGH[1] - TROUGH[0], 8, (x, y) => (y === SURF - 7 ? 0xf0e4cc : x === TROUGH[0] || x === TROUGH[1] - 1 ? 0xa89880 : 0xc8b89c));
    P.rect(TROUGH[0] + 2, SURF - 7, TROUGH[1] - TROUGH[0] - 4, 2, fill > 0.2 ? (x) => ((x + Math.floor(t * 3)) % 9 === 0 ? 0xc8e8e0 : 0x5a9aa0) : 0x6a5a50);

    // the camels: come in laden (24:10), kneel (24:11), drink at the trough (24:20-21), kneel again
    const arrive = s.track('caravan', n >= 10 ? 1 : 0, 0.01), walkIn = n === 10 ? clamp(v / 6, 0, 1) : 1;
    const drinking = n >= 20 && n <= 21;
    for (let i = 0; i < 10; i++) {
      const [hx, hy] = CAMEL_AT[i];
      let x = hx, pose = 'kneel', dir = 1;
      if (n === 10) { x = Math.round(hx - (1 - D.smooth(walkIn)) * 300); pose = walkIn < 1 ? 'walk' : 'stand'; }
      else if (drinking && (i === 7 || i === 6 || i === 5)) { x = { 7: TROUGH[0] - 18, 6: TROUGH[0] - 12, 5: TROUGH[0] - 26 }[i]; pose = 'drink'; }
      else if (n >= 20 && n <= 22) pose = 'stand';
      const y = drinking && i === 6 ? 143 : hy;
      if (arrive > 0) D.camel(P, x, y, { pose, dir, frame: t * 4 + i, load: n <= 31 ? i + 1 : 0, t });
    }
    // the women coming out of the city to draw water (24:11-16), small on the path
    if (n >= 11 && n <= 16) for (let i = 0; i < 3; i++) {
      const u = D.mod(t * 0.012 + i * 0.33, 1), x = Math.round(60 + u * 90), y = BAND + 4 + Math.round(u * 12);
      D.person(f.at(1, { reveal: s.p('24:11', 2) }), x, y, { who: i === 1 ? 'daughter' : 'daughter2', figure: 'crowd', pose: 'walk', dir: 1, frame: t * 3 + i, hold: 'jar' });
    }

    const at = D.drawCast(f, s, A.wellMem, wellCast(n, v), WELL_START, { walk: (k) => (n === 10 ? { pace: 60, max: 6 } : n === 17 || n === 29 ? { pace: 120, max: 2 } : { pace: 50, max: 3 }) });
    // Rebekah, whose feet follow the stair when she is at the well
    const rb = rebekahAt(n, v);
    const stair = n >= 16 && n <= 21;
    const lastX = A.wellMem.rebekah ?? -60, y = stair ? stairY(lastX) : SURF;
    const want = rb ? { person: 'rebekah', x: rb.x, dir: rb.dirOverride || rb.dir, scale: 2, y, pose: rb.pose, hand: rb.hand, look: rb.look, smile: rb.smile } : null;
    const rat = D.drawCast(f, s, A.wellMem, want ? { rebekah: want } : {}, { rebekah: 300 }, { walk: () => (n === 28 ? { pace: 110, max: 4 } : n >= 20 && n <= 21 ? { pace: 90, max: 3 } : { pace: 55, max: 4 }) }).rebekah;
    A.stir = 0;
    if (rat) {
      const walking = rat.walking, jar = walking ? 'shoulder' : rb.jar || (n >= 16 && n <= 21 ? 'shoulder' : null);
      const d = rat.walking ? Math.sign(rb.x - rat.x) || rb.dir : (rb.dirOverride || rb.dir);
      const jx = Math.round(rat.x), jy = rat.y;
      if (jar === 'fill') { drawJar(P, jx + d * 12, BOT + 16, d, 'hand'); A.stir = 1; }
      else if (jar) drawJar(P, jx, jy, d, jar);
      if (jar === 'pour') for (let i = 0; i < 6; i++) P.put(jx + d * (16 + (i >> 1)), jy - 30 + i * 3 + Math.floor(t * 12 + i) % 3, 0xb8e0e0);
      // the gold on her wrists and at her face (24:22 on)
      const gold = s.p('24:22', 2) * (n <= 28 ? 1 : 0);
      if (gold > 0.01 && n >= 23) { const G = P.as('gold'); G.glow(jx + d * 2, jy - 21, [1, 0.82, 0.36], gold); G.glow(jx - d * 2, jy - 21, [1, 0.82, 0.36], gold * 0.8); G.glow(jx + d * 3, jy - 44, [1, 0.86, 0.44], gold); }
      if (n >= 17 && n <= 27 && n !== 20 && n !== 21) f.light(jx, jy - 26, 50, 0.25, 1);
    }
    // the gold held out in his hand (24:22)
    if (n === 22 && at.eliezer) { const G = P.as('gold'), gx = Math.round(at.eliezer.x) - 16, gy = 146 - 25; for (let i = 0; i < 3; i++) G.glow(gx - i * 2, gy + (i % 2), [1, 0.84, 0.4], 0.9 + 0.1 * Math.sin(t * 4 + i)); f.light(gx, gy, 30, 0.4, 1); }
    // his thanks (24:26-27) and Laban's welcome (24:31): warmth gathering at the well
    A.thanks = s.track('thanks', n === 27 ? 1 : n === 26 ? 0.6 : 0, 2);
    if (A.thanks > 0.01) f.light(330, 120, 90, A.thanks * 0.5, 1);
    A.welcome = s.track('welcome', n >= 30 ? 1 : 0, 2);
    if (A.welcome > 0.01) { f.light(300, 128, 70, A.welcome * 0.45, 1); f.light(52, BAND - 30, 30, A.welcome * 0.5, 0.6); }
  }

  // ================================================================ Bethuel's house (24:32-60)
  const FLOOR = 238, DOOR = [34, 96], DOOR_TOP = 138, LAMP = 252, PICT = [262, 168];
  const archTop = (x) => DOOR_TOP + 12 - 12 * Math.sqrt(clamp(1 - ((x - (DOOR[0] + DOOR[1]) / 2) / ((DOOR[1] - DOOR[0]) / 2)) ** 2, 0, 1));
  const inDoor = (x, y) => x > DOOR[0] && x < DOOR[1] && y > archTop(x) && y < FLOOR - 4;
  function paintDome(k) {
    const L = k.layer(480, 270);
    const MUD = [0xc0966c, 0xa47a58, 0x886248, 0x6c4c3a];
    for (let x = 0; x < 480; x++) for (let y = 0; y < 270; y++) {
      if (inDoor(x, y)) continue;
      let c;
      if (y < FLOOR) {
        // the corbelled courses of the dome, curving over to meet above us
        const u = (x - 240) / 300, ring = y + u * u * 120 * (1 - y / 270), course = Math.floor(ring / 7), off = course % 2 ? 6 : 0;
        const n = vnoise(x / 18, y / 10, 261) * 0.9 + bayer(x, y) * 0.5 + (1 - y / FLOOR) * 1.2 + Math.abs(u) * 0.8;
        c = MUD[clamp(Math.floor(n), 0, 3)];
        if (D.mod(ring, 7) < 1) c = 0x5a3e30; else if (D.mod(x + off, 13) < 1) c = 0x6a4a38;
        if (y > FLOOR - 6) c = 0x7a5844;
        // the door's jambs, thick as the wall
        const dj = x >= DOOR[0] - 4 && x <= DOOR[1] + 4 && y > archTop(x) - 5;
        if (dj) c = x < DOOR[0] + 1 || x > DOOR[1] - 1 || y < archTop(x) + 1 ? 0xd8b48c : 0xb08a68;
      } else c = (x * 3 + y * 7) % 17 === 0 ? 0x6a4c3a : bayer(x, y) < 0.25 ? 0x7a5a44 : 0x86644c;
      L.put(x, y, c);
    }
    // reed mats on the floor
    for (const [x0, x1, y0] of [[84, 236, 244], [292, 470, 242]]) for (let y = y0; y < 262; y++) for (let x = x0 - (y - y0); x < x1 + (y - y0) * 0.6; x++) L.put(x, y, (x + y * 2) % 4 === 0 ? 0xa8884c : y % 3 === 0 ? 0xc8a868 : 0xd8b878);
    // a niche with store jars, a grinding stone, a water skin on a peg
    L.rect(130, 150, 36, 34, (x, y) => (y < 161 ? 0x5a3e30 : 0x3a2a24));
    for (let i = 0; i < 3; i++) { const cx = 138 + i * 10; L.ellipse(cx, 174, 4, 8, i % 2 ? 0xb06a44 : 0xc88054); L.rect(cx - 2, 164, 4, 3, 0x8e4c34); }
    for (let i = 0; i < 2; i++) { const cx = 10 + i * 12; L.ellipse(cx, FLOOR - 9, 5, 10, i % 2 ? 0xa45e40 : 0xc07a50); L.ellipse(cx + 2, FLOOR - 13, 2, 4, 0xd89a70); }
    // a woven hanging on the wall, pale wool with dark bands
    L.rect(414, 150, 56, 82, (x, y) => (y < 152 ? PAL.wood[2] : (y - 150) % 18 < 3 ? 0x8e4c34 : (x + y) % 5 === 0 ? 0xc8b498 : 0xdccaa8));
    L.ellipse(360, 178, 7, 9, 0x6a4632); L.ellipse(358, 176, 4, 5, 0x8a5c40); L.rect(359, 164, 2, 6, PAL.wood[2]);
    return L;
  }
  function paintYard(k) {
    const L = k.layer(120, 130);
    D.paintLand(L, { top: FLOOR - 130 + 40, line: FLOOR - 70, bottom: FLOOR, seed: 262, cols: [0xb89c80, 0xa88a6c, 0x987a5c], marks: [['stone', 8, [0xe0ccb0, 0xa88c70, 0x6c5844]]] });
    // the courtyard wall and a beehive roof over it
    for (let x = 0; x < 120; x++) for (let y = 40; y < 64; y++) L.put(x, y, y < 42 ? 0xe0c4a0 : (y % 4 === 0) ? 0x9a7a62 : 0xb8967a);
    for (let dy = 0; dy < 26; dy++) { const w = 18 * Math.sqrt(1 - (dy / 26) ** 2); for (let dx = -w; dx <= w; dx++) L.put(70 + dx, 40 - dy, dx > w * 0.3 ? 0xa88a74 : 0xd0b090); }
    return L;
  }
  const HOUSE_START = { eliezer: 150, man: 100, lad: 230, laban: 322, bethuel: 364, mother: 404, rebekah: 432, nurse: 462 };
  function houseCast(n, v) {
    const telling = n >= 34 && n <= 48;
    const at = {
      eliezer: { person: 'eliezer', x: 150, dir: 1, pose: 'sit', scale: 2, y: 246 },
      man: { person: 'son2', x: 104, dir: 1, pose: 'sit', scale: 2, y: 238 },
      laban: { person: 'laban', x: 322, dir: -1, pose: 'sit', scale: 2, y: 248 },
      bethuel: { person: 'bethuel', old: true, x: 364, dir: -1, pose: 'sit', scale: 2, y: 240 },
      mother: { person: 'wife', cloth: [0x6a9a8a, 0x4e7a6c, 0x365a50], x: 404, dir: -1, pose: 'sit', scale: 2, y: 250 },
      rebekah: { person: 'rebekah', x: 440, dir: -1, scale: 2, y: 236 },
    };
    const sv = at.eliezer, lb = at.laban, rb = at.rebekah, mo = at.mother, be = at.bethuel;
    if (n === 32) { at.lad = { person: 'son', x: 186, dir: -1, pose: 'kneel', scale: 2, y: 250, hand: [6, -4] }; Object.assign(lb, { pose: 'stand', hand: [7, -14] }); }
    if (n === 33) { sv.hand = [6, -18]; lb.hand = [8, -12]; }
    if (n === 34) sv.hand = [2, -15];
    if (telling && n !== 34) sv.hand = n % 2 ? [6, -18] : [7, -14];
    if (n === 36 || n === 43) mo.look = 'up';
    if (n === 45 || n === 46) rb.look = 'down';
    if (n === 47) Object.assign(sv, { hand: [8, -12], dir: 1 });
    if (n === 48) Object.assign(sv, { look: 'down', hand: null });
    if (n === 49) sv.hand = [8, -10];
    if (n === 50) { lb.hand = [6, -18]; be.hand = [6, -18]; be.look = 'up'; }
    if (n === 51) Object.assign(be, { dir: 1, hand: [8, -12] });
    if (n === 52) Object.assign(sv, { pose: 'kneel', look: 'down', x: 166 });
    if (n === 53) { Object.assign(sv, { pose: 'kneel', x: 236, hand: [7, -8] }); Object.assign(rb, { x: 284, y: 240, look: 'down', smile: true }); }
    if (n >= 54) { Object.assign(sv, { pose: 'stand', x: n >= 59 ? 118 : 170, dir: n >= 59 ? -1 : 1, hand: n === 54 || n === 56 ? [7, -14] : null }); Object.assign(lb, { pose: 'stand', x: 314 }); at.man = { person: 'son2', x: n >= 59 ? 92 : 120, dir: 1, scale: 2, y: 236 }; }
    if (n === 55) { Object.assign(mo, { pose: 'stand', x: 392, hand: [8, -14] }); lb.hand = [7, -12]; }
    if (n >= 56) Object.assign(mo, { pose: 'stand', x: 392 });
    if (n === 57) Object.assign(mo, { dir: 1, hand: [7, -14] });
    if (n >= 58) Object.assign(rb, { x: 262, y: 244, dir: -1, smile: n === 58, hand: n === 58 ? [6, -13] : null });
    if (n >= 59) at.nurse = { person: 'daughter2', old: true, cloth: [0xd8ccb4, 0xb8a890, 0x8a7c68], x: 290, dir: -1, scale: 2, y: 236 };
    if (n === 60) { lb.hand = [6, -20]; mo.hand = [6, -20]; Object.assign(be, { pose: 'stand', hand: [6, -20], dir: -1 }); rb.look = 'down'; }
    return at;
  }
  // what the servant's words call up, in the lamplight on the wall (24:35-48)
  function picture(P, n, t, k) {
    const [cx, fy] = PICT, Q = ink(P.as('vision'), 0x3a2420);
    const man = (x, o) => D.person(D.scaled(Q, x, fy, 2), x, fy, Object.assign({ who: 'eliezer', dir: 1 }, o));
    const camel = (x, o) => D.camel(Q, x, fy, Object.assign({ dir: 1 }, o));
    if (n === 35) { for (let i = 0; i < 2; i++) camel(cx - 40 + i * 48 + Math.round(D.mod(t * 3, 20)), { pose: 'walk', frame: t * 3 + i }); }
    else if (n === 36) man(cx, { who: 'sarai', pose: 'sit', hold: 'baby', dir: 1 });
    else if (n === 37) { man(cx - 24, { who: 'abram', pose: 'sit' }); man(cx + 18, { pose: 'kneel', dir: -1, hand: [9, -5] }); }
    else if (n === 38 || n === 40) { man(cx - 30 + Math.round(D.mod(t * 4, 30)), { pose: 'walk', frame: t * 4, hold: 'staff' }); }
    else if (n === 39) man(cx + 10, { who: 'rebekah', dir: -1, hand: [6, -14] });
    else if (n === 41 || n === 34) man(cx, { hand: n === 34 ? [2, -15] : [7, -10] });
    else if (n === 42) { man(cx - 30, { hand: [5, -20] }); Q.rect(cx + 6, fy - 10, 40, 10, 0); }
    else if (n === 43 || n === 45) { man(cx + (n === 45 ? 0 : -20) + (n === 43 ? Math.round(D.mod(t * 4, 40)) : 0), { who: 'rebekah', pose: n === 43 ? 'walk' : 'stand', frame: t * 4 }); }
    else if (n === 44) { man(cx - 40, { who: 'rebekah', hand: [7, -12] }); camel(cx + 24, { pose: 'drink', dir: -1 }); }
    else if (n === 46) { man(cx - 26, { who: 'rebekah', pose: 'reach' }); man(cx + 20, { dir: -1, hand: [7, -14] }); }
    else if (n === 47) { man(cx + 20, { who: 'rebekah', dir: -1 }); man(cx - 20, { hand: [8, -12] }); }
    else if (n === 48) man(cx, { pose: 'kneel', look: 'down' });
    // the angel who goes before him (24:40): light in the shape, not a shadow
    if (n === 40) for (let dy = 0; dy < 44; dy++) for (let dx = -6; dx <= 6; dx++) if (Math.abs(dx) < 6 - Math.max(0, 34 - dy) * 0.0 - (dy < 10 ? (10 - dy) * 0.4 : 0)) P.glow(cx + 46 + dx, fy - dy, [1, 0.94, 0.72], 0.5 * k * (1 - dy / 60));
  }
  function house(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    const dawn = s.track('houseDawn', n >= 54 ? 1 : 0, 3);
    D.drawStars(f, t, A.stars, 1 - dawn);
    f.layer(A.yard, 1, { x: 6, y: FLOOR - 130 });
    const P = f.at(1);
    // the camels lying in the court, with straw
    D.camel(P, 70, FLOOR - 12, { pose: n >= 59 ? 'stand' : 'kneel', dir: 1, t, load: n >= 59 ? 2 : 0 });
    f.layer(A.dome, 1);
    // the lamp on its stand, low by morning
    const flame = s.track('lamp', n >= 54 ? 0.45 : n === 49 ? 0.75 : 1, 2);
    P.rect(LAMP - 1, FLOOR - 22, 3, 22, PAL.wood[2]); P.rect(LAMP - 5, FLOOR - 1, 11, 2, PAL.wood[3]);
    P.ellipse(LAMP, FLOOR - 23, 6, 2.2, PAL.terra[2]); P.ellipse(LAMP + 4, FLOOR - 24, 2, 1, PAL.terra[3]);
    D.fire(P.as('lamp'), t, LAMP + 5, FLOOR - 25, 1, 7, flame);
    f.light(LAMP, FLOOR - 30, 150, 0.75 * flame, 1);
    f.wash = 0.6;
    // the lit patch on the wall where the telling plays
    A.tell = s.track('tell', n >= 35 && n <= 48 ? 1 : n === 34 ? 0.6 : 0, 2);
    if (A.tell > 0.01) { f.light(PICT[0], PICT[1] - 26, 70, A.tell * 0.55, 1); picture(f.at(1, { reveal: A.tell, shadow: false }), n, t, A.tell); }
    // morning in the door
    if (dawn > 0.01) f.light(DOOR[0] + 30, FLOOR - 40, 160, dawn * 0.55, 1);
    // the basin for his feet (24:32), the meal (24:33), the chest of gifts (24:53)
    if (n === 32) { P.ellipse(176, 252, 10, 3, PAL.terra[2]); P.ellipse(176, 251, 8, 2, 0x5a8a90); }
    const meal = s.track('meal', n >= 33 && n <= 54 ? 1 : 0, 1.5);
    if (meal > 0.01) { const M = f.at(1, { reveal: meal }); M.ellipse(214, 252, 26, 5, 0xe8d8b4); for (const [dx, c] of [[-14, PAL.honey[2]], [-4, PAL.terra[3]], [6, PAL.honey[3]], [16, PAL.cream]]) { M.ellipse(214 + dx, 251, 4, 1.6, 0x8c5c44); M.ellipse(214 + dx, 250, 3, 1.4, c); } }
    const gifts = s.track('gifts', n >= 53 ? 1 : 0, 1.5);
    if (gifts > 0.01) {
      const G = f.at(1, { reveal: gifts }).as('gifts');
      G.rect(250, 238, 20, 11, (x, y) => (y === 238 ? PAL.wood[0] : x > 266 ? PAL.wood[3] : PAL.wood[2]));
      G.rect(272, 244, 16, 6, (x, y) => ((x + y) % 4 ? 0x8a4a7a : 0xd8b0c8));
      for (let i = 0; i < 6; i++) G.glow(252 + i * 3, 237 - (i % 2), i % 2 ? [0.9, 0.92, 0.96] : [1, 0.84, 0.4], 0.7 + 0.3 * Math.sin(t * 3 + i));
    }
    const at = D.drawCast(f, s, A.houseMem, houseCast(n, v), HOUSE_START, { walk: () => ({ pace: 40, max: 3 }), wind: 0 });
    // the gold she wears from the well
    if (at.rebekah && n >= 47) { const G = P.as('gold'), x = Math.round(at.rebekah.x), y = at.rebekah.y; G.glow(x + 3, y - 44, [1, 0.86, 0.44], n === 47 ? 1 : 0.7); G.glow(x - 2, y - 21, [1, 0.82, 0.36], n === 47 ? 1 : 0.6); }
    // their blessing over her (24:60)
    A.bless = s.track('bless', n === 60 ? 1 : 0, 2);
    if (A.bless > 0.01) f.light(262, 190, 90, A.bless * 0.5, 1);
    // the niche lamp's glow on the women at the back of the room
    f.light(432, 214, 34, 0.5, 1);
    A.dawn = dawn;
  }

  // ================================================================ the field in the Negev (24:61-67)
  const ground = (x) => 254 - 82 * D.smooth(clamp((x - 250) / 480, 0, 1)) + Math.sin(x / 37) * 2;
  const SARAH_TENT = 112;
  function paintField(k) {
    const L = k.layer(960, 130);
    D.paintLand(L, {
      top: 150, line: (x) => ground(x - 40), seed: 271, swell: 0.4,
      cols: [0xe8cca0, 0xdcb888, 0xcca474, 0xb88c60, 0xa07650],
      marks: [['grass', 12, [0xe8d49c, 0xb8a064, 0x7c6a44]], ['stone', 3, [0xf8ecd4, 0xc8b090, 0x8c7458]]],
      over: (x, y) => D.trail(x, y, 268 - (x - 40) * 0.05, 5, [0xf0dcb4, 0xe0c69c], 272),
    });
    const hills = k.layer(700, 50);
    D.paintRange(hills, { ridge: D.ridge(273, 22, 16, 80, 0.4), cols: [0xd8b0a8, 0xbc98a0, 0xa08494, 0x86728a], foot: 0xe0bcac, grain: 26, seed: 273, light: 1 });
    const brooms = [0, 1, 2, 3, 4].map((i) => D.paintPlant(k, 'broom', 274 + i, 0.6 + h2(i, 2) * 0.4));
    const tent = D.paintTent(k, { w: 120, h: 58, poles: 3, cols: [0x8a6a50, 0x6a5040, 0x4a382e], stripe: 0xc89a5a, open: [0.56, 0.82] });
    return { land: L, hills, brooms, tent };
  }
  const FIELD_START = { isaac: 170, eliezer: 600, rebekah: 520 };
  // where the caravan's lead camel is, coming down the slope from the right
  const leadX = (n) => (n === 61 ? 560 : n === 62 ? 900 : n === 63 ? 520 : 470);
  function fieldCast(n, v) {
    const at = {};
    if (n >= 62) {
      const is = { person: 'isaacman', x: n === 62 ? 190 : n === 67 ? SARAH_TENT + 24 : 300, dir: n === 62 ? -1 : n === 67 ? -1 : 1, scale: 2 };
      if (n === 63) Object.assign(is, { look: v < 3 ? 'down' : 'up' });
      if (n === 64 || n === 65) is.look = 'ahead';
      if (n === 66) Object.assign(is, { dir: 1, look: 'ahead' });
      if (n === 67) is.hand = [6, -12];
      at.isaac = is;
    }
    if (n >= 64) at.rebekah = { person: 'rebekah', x: n === 64 ? 512 : n === 67 ? SARAH_TENT + 42 : n === 66 ? 380 : 494, dir: -1, scale: 2, look: n === 64 ? 'ahead' : 'down', fade: 1.2 };
    if (n >= 65) at.eliezer = { person: 'eliezer', x: n === 65 ? 470 : n === 66 ? 336 : 360, dir: -1, scale: 2, hand: n === 65 ? [8, -14] : n === 66 ? [7, -14] : null };
    return at;
  }
  function field(f, s, A, t, v, n, night) {
    f.camera(s.track('fieldCam', n === 61 ? 330 : n === 62 ? 0 : n === 67 ? 0 : n === 63 ? 120 : 140, n === 61 || n === 62 ? 1.5 : 4));
    const [sx, sy] = s.track('fieldSun', n <= 62 ? [380, 50] : n <= 65 ? [400, 150] : n === 66 ? [400, 172] : [400, 220], 3);
    if (night < 0.4) D.shine(f, sx, sy, { r: n <= 62 ? 11 : 13, halo: 80 }); else D.overcast(f);
    D.drawStars(f, t, A.stars, n === 67 ? night * 0.8 : 0);
    const F = A.field;
    f.layer(F.hills, 0.3, { x: -60, y: 168 });
    f.layer(F.land, 1, { x: -40, y: 150 });
    for (const [i, x] of [[0, 230], [1, 410], [2, 560], [3, 690], [4, 820]]) D.place(f, F.brooms[i], x, Math.round(ground(x)) + 6);
    D.place(f, F.tent, SARAH_TENT, 256);
    const P = f.at(1);
    // the camels coming, riders on the first four
    const lead = s.track('lead', leadX(n), n === 61 ? 8 : n === 63 ? 7 : 4), moving = Math.abs(lead - leadX(n)) > 1;
    const riders = ['eliezer', 'rebekah', 'daughter2', 'daughter'];
    for (let i = 5; i >= 0; i--) {
      const x = Math.round(lead + i * 50), y = Math.round(ground(x)) + 4;
      if (x > 980) continue;
      const kneel = (n >= 64 && i <= 1) || (n >= 66 && i <= 3);
      const top = D.camel(P, x, y, { pose: moving ? 'walk' : kneel ? 'kneel' : 'stand', dir: -1, frame: t * 3 + i, load: i >= 4 ? i : 0, t });
      // she gets down (24:64); the servant has gone to Isaac (24:65-66)
      const gone = i === 1 ? s.p('24:64', 1.2) : i === 0 ? s.p('24:65', 1.2) : 0;
      if (i < riders.length && gone < 0.99) D.person(D.scaled(f.at(1, { reveal: 1 - gone }), x - 2, top, 2), x - 2, top, { who: riders[i], figure: i <= 1 ? riders[i] : 'crowd', pose: 'sit', dir: -1, blink: (t + i) % 4.4 < 0.12, wind: Math.sin(t) * 0.6 });
    }
    const at = D.drawCast(f, s, A.fieldMem, fieldCast(n, v), FIELD_START, { feet: (x) => Math.round(ground(x)) + 4, walk: () => (n === 67 ? { pace: 40, max: 6 } : { pace: 36, max: 5 }) });
    // her veil (24:65): a mantle drawn over her head and shoulders
    const veil = s.p('24:65', 2);
    if (veil > 0.01 && at.rebekah) {
      const x = Math.round(at.rebekah.x), y = at.rebekah.y, V = D.scaled(f.at(1, { reveal: veil }).as('rebekah'), x, y, 2);
      for (let dy = -29; dy <= -15; dy++) for (let dx = -5; dx <= 3; dx++) {
        if (dy > -20 && dx > -1) continue;
        if (dy < -27 && (dx < -3 || dx > 1)) continue;
        V.put(x - dx, y + dy, dx === 3 || dy === -29 ? 0xe8dcd0 : dx <= -4 ? 0x8c8aa4 : 0xb8b4c8);
      }
    }
    // the lamp in Sarah's tent (24:67)
    A.lamp = s.track('tentLamp', n === 67 ? 1 : 0, 3);
    if (A.lamp > 0.01) { f.light(SARAH_TENT + 22, 236, 70, A.lamp * 0.8, 1); P.glow(SARAH_TENT + 22, 240, [1, 0.8, 0.44], A.lamp); }
  }

  D.scene({
    id: 'rebekah',
    textArea: 'top',
    verses: {
      '24:1': 'Morning inside Abraham’s tent at Hebron. He sits very old on his rug; beyond the open side his flocks graze the terraces.',
      '24:2': 'He beckons, and his eldest servant comes in out of the light to stand before him.',
      '24:3': 'Abraham lifts his hand to heaven: swear by the God of heaven and earth, no wife for Isaac from the Canaanites.',
      '24:4': 'He points out past the hills: go to my own country and my kindred. The servant turns to look.',
      '24:5': 'The servant opens his hand: and if the woman will not follow me here?',
      '24:6': 'Abraham lowers his hand, firm: never take my son back there.',
      '24:7': 'He looks up as light comes in through the tent: the LORD will send his angel before you.',
      '24:8': 'He reaches toward the servant: if she will not come, you are clear of the oath.',
      '24:9': 'The servant kneels, puts his hand under Abraham’s thigh, and swears.',
      '24:10': 'Ten laden camels come across the steppe toward the city of Nahor on its mound.',
      '24:11': 'Evening outside the city. He makes the camels kneel by the well, where a stair goes down into the ground.',
      '24:12': 'At the head of the stair he lifts his face and prays: LORD, show kindness to my master.',
      '24:13': 'He turns toward the city: the women are coming out along the path with their jars.',
      '24:14': 'He holds out his hand: let the one who says, drink, and I will water your camels too, be the one.',
      '24:15': 'Before he has finished, Rebekah comes from the city with her pitcher on her shoulder.',
      '24:16': 'She goes down the stair into the earth, fills her pitcher at the spring, and climbs back up.',
      '24:17': 'The servant hurries to meet her: let me drink a little water from your pitcher.',
      '24:18': 'Drink, my lord: she lowers the pitcher onto her hand and gives him drink.',
      '24:19': 'She looks over at the kneeling camels: I will draw for them too.',
      '24:20': 'She empties her pitcher into the trough and runs down to the spring again; the camels rise and drink.',
      '24:21': 'The sun reddens. He stands back in silence, watching her go down and up the stair.',
      '24:22': 'The camels have drunk. He takes out a gold ring and two heavy bracelets; they shine in his hand.',
      '24:23': 'Whose daughter are you? Is there room in your father’s house for us?',
      '24:24': 'She turns and points to the city: the daughter of Bethuel, son of Nahor.',
      '24:25': 'She smiles: there is straw and fodder enough, and room to stay.',
      '24:26': 'The man kneels and bows his head.',
      '24:27': 'He lifts his face in the last light: blessed be the LORD, who led me to my master’s kin.',
      '24:28': 'Dusk. Rebekah runs back to the city to tell her mother’s house.',
      '24:29': 'Laban, her brother, comes running out to the well.',
      '24:30': 'He has seen the gold on his sister’s wrists; he finds the man standing by his camels.',
      '24:31': 'Laban opens his arms: come in, blessed of the LORD. A light is lit in the city gate.',
      '24:32': 'Night in Bethuel’s domed house. The camels lie in the court; water is poured for the travellers’ feet.',
      '24:33': 'Food is set before him, but he lifts his hand: I will not eat until I have told my errand. Speak on, says Laban.',
      '24:34': 'He lays his hand on his chest: I am Abraham’s servant.',
      '24:35': 'As he speaks, the lamplight on the wall fills with his master’s camels and flocks.',
      '24:36': 'In the light: Sarah, old, with a son in her arms.',
      '24:37': 'The oath: a man kneeling before his seated master.',
      '24:38': 'A traveller sets out with his staff for his master’s kindred.',
      '24:39': 'A woman turning away, her hand raised: what if she will not follow?',
      '24:40': 'The traveller again, and a light going on before him.',
      '24:41': 'The picture fades to one man, his hands open: clear of the oath.',
      '24:42': 'A man at a well, his face lifted in prayer.',
      '24:43': 'A girl walking out with her jar on her shoulder.',
      '24:44': 'The girl, and a camel drinking beside her.',
      '24:45': 'Before he had done praying, there she was; across the room Rebekah lowers her eyes.',
      '24:46': 'In the light she gives the stranger drink.',
      '24:47': 'He turns to Rebekah: the ring and bracelets glint at her face and wrists.',
      '24:48': 'He bows his head, as he bowed at the well.',
      '24:49': 'The pictures are gone. The lamp burns low as he waits: tell me, yes or no.',
      '24:50': 'Laban and Bethuel lift their hands: this is from the LORD.',
      '24:51': 'Bethuel turns to his daughter: here is Rebekah; take her.',
      '24:52': 'The servant kneels and bows to the ground.',
      '24:53': 'He opens a chest: silver, gold and fine cloth for Rebekah, and gifts for the house.',
      '24:54': 'They eat and sleep. Morning grey comes in at the door; he rises: send me to my master.',
      '24:55': 'Her mother stands and holds out her hands: let her stay with us ten days at least.',
      '24:56': 'He lifts his hand: do not hold me back; the LORD has prospered my way.',
      '24:57': 'Her mother turns to call the girl.',
      '24:58': 'Will you go with this man? Rebekah steps forward: I will go.',
      '24:59': 'Her old nurse comes to her side; the servant turns to the door, where the camels stand ready.',
      '24:60': 'They lift their hands over her: be the mother of thousands of ten thousands.',
      '24:61': 'Under the open sky the camels carry Rebekah and her maids south, behind the servant.',
      '24:62': 'Far in the south, Isaac comes home to his tents from the way of the well Lahai-roi.',
      '24:63': 'Eventide. Isaac walks out in the field, head bowed in thought; he looks up and sees camels coming.',
      '24:64': 'Rebekah sees him; her camel kneels and she gets down.',
      '24:65': 'Who is that man? It is my master: she draws her veil over her head.',
      '24:66': 'The servant comes down to Isaac and tells him all that he has done.',
      '24:67': 'Isaac brings her to his mother Sarah’s tent, its lamp lit in the dusk; he loves her, and is comforted.',
    },

    setup(k) {
      const hills = k.layer(700, 20);
      D.paintRange(hills, { ridge: D.ridge(250, 10, 8, 120, 0.3), cols: [0xc8a8b0, 0xb898a8, 0xa08aa0, 0x8a7a94], foot: 0xd8b8b0, grain: 30, seed: 250 });
      return {
        tentIn: paintTentInside(k), hebron: paintHebron(k), tentMem: {},
        hills, city: paintCity(k), plain: paintPlain(k), section: paintSection(k), wellMem: {},
        dome: paintDome(k), yard: paintYard(k), houseMem: {},
        field: paintField(k), fieldMem: {},
        stars: D.makeStars(260, 700, 150),
      };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      const { night } = D.daylight(f, s, SKIES, skyName(n), HORIZON[where], 3);
      f.haze = 0.09; f.wash = 0.65;
      ({ tent, well, house, field })[where](f, s, A, t, v, n, night);
      A.n = n; A.v = v; A.where = where;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'tent') {
        // dust turning in the light from the open side
        for (let i = 0; i < 40; i++) { const x = 40 + D.mod(h2(i, 1) * 400 + t * (2 + h2(i, 2) * 3), 400), y = 100 + h2(i, 3) * 120 + Math.sin(t * 0.6 + i) * 6; if (Math.sin(t * 1.2 + i * 1.7) > 0.2) f.add(x, y, 0.3, 0.26, 0.14); }
        if (A.angel > 0.01) D.shaft(f, t, 236, 238, A.angel * 0.8, { spread: 40, lean: 90, color: 0xfff4d0 });
      } else if (A.where === 'well') {
        // the evening dust over the steppe, and the last light low across it
        if (n <= 27) D.haze(f, t, 104, 128, 0xffd8a0, 0.5, 0.05);
        if (A.thanks > 0.01) D.shaft(f, t, f.sx(330, 1), 146, A.thanks * 0.6, { spread: 26, lean: -60, color: 0xffe0a8 });
      } else if (A.where === 'house') {
        // smoke of the lamp, and the dawn coming in at the door
        D.particles(t, 0.6, 4, (i, age, k) => f.puff(LAMP + 5 + Math.sin(i + age) * 2, FLOOR - 32 - age * 10, 1 + k * 3, 0.25 * (1 - k), 0x8a7a70));
        if (A.dawn > 0.01) D.shaft(f, t, 66, FLOOR, A.dawn * 0.6, { spread: 40, lean: -40, color: 0xfff0d8 });
        if (A.bless > 0.01) for (let i = 0; i < 16; i++) { const a = t * 0.4 + i * 0.8; f.add(262 + Math.cos(a) * (30 + i * 2), 170 + Math.sin(a * 1.3) * 14, 0.3 * A.bless, 0.26 * A.bless, 0.16 * A.bless); }
      } else {
        // dust behind the caravan, and evening haze along the slope
        if (n >= 63) D.haze(f, t, 160, 210, 0xffc8a0, 0.45, 0.04);
        if (n === 61 || n === 63) D.particles(t, 0.25, 2, (i, age, k) => f.blend(f.sx(520 + ((i * 37) % 260), 1), 200 - age * 5 + (i % 5) * 4, PAL.sand[0], 0.3 * (1 - k)));
      }
    },
  });
})(globalThis.Diorama);
