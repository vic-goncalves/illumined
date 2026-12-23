// Luke 2:21-52. A roof under a striped awning. The temple porch seen down its whole length, two rows of columns running away and the sun
// coming in between them; the same by moonlight, with one old woman in it. One mountain, a road going back and forth up it, Jerusalem on
// top. A gorge full of camp fires. A dark hall, tiers of stone seats, and a boy sitting in the one round pool of light.
// Its own: true perspective, and the bars of sun that Simeon, Anna and the child walk through.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const { pick, fill, stone } = D.luke;
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n === 21 || n === 40 || n === 52 ? 'roof' : n <= 38 ? 'porch' : n === 44 ? 'camp' : n >= 46 && n <= 50 ? 'hall' : 'ascent');
  D.PEOPLE.simeonOld = { ...D.PEOPLE.noah, cloth: [0xb8a8d4, 0x8878ac, 0x5c5080] };
  D.PEOPLE.simeonAnna = { ...D.PEOPLE.naomi, cloth: [0x8c8494, 0x645c70, 0x443f50] };
  D.PEOPLE.simeonPriest = { ...D.PEOPLE.eleazar, cloth: [0xfcf8ec, 0xe4dcc8, 0xa89c94] };
  D.PEOPLE.simeonBoy = { ...D.PEOPLE.samuel, cloth: [0xfffaf0, 0xe4d8c8, 0xac9c98] };
  const ROBES = [[0x7c98c8, 0x4c6ca4, 0x34487c], [0xd8785c, 0xa84c44, 0x703440], [0xa8b080, 0x74805c, 0x4c5848], [0xe8c070, 0xb88c48, 0x7c5c40], [0xb888b8, 0x885c90, 0x5c4068], [0xf0e4d0, 0xc8b4a4, 0x8c7c80], [0x6ca8a0, 0x44787c, 0x30545f]];
  ROBES.forEach((cloth, i) => { D.PEOPLE[`simeonDoctor${i}`] = { ...D.PEOPLE[['noah', 'haran', 'lot', 'laban', 'jacob', 'terah', 'eli'][i]], cloth }; });
  const WHITE = [0xffffff, 0xd8d0c4];

  const SKIES = {
    noon: { cols: [0x3c7cbc, 0x6ca8d0, 0xa8d0dc, 0xdcecdc, 0xfcf8e0], amb: [1.02, 0.98, 0.92] },
    porch: { cols: [0x4c94c8, 0x84bcd8, 0xc0dcdc, 0xf0ecd0, 0xfff4cc], amb: [0.86, 0.82, 0.92] },
    glory: { cols: [0x74a8c8, 0xb8ccc8, 0xf4e0b0, 0xfff0bc, 0xfff8d8], amb: [1.04, 0.94, 0.8] },
    cloud: { cols: [0x485468, 0x606c80, 0x7c8490, 0x949898, 0xa8a49c], amb: [0.5, 0.52, 0.68] },
    moon: { cols: [0x081438, 0x102450, 0x1c3868, 0x2c5080, 0x487094], amb: [0.34, 0.42, 0.72] },
    gold: { cols: [0x4c5c98, 0x9488a8, 0xe0ac94, 0xfccc84, 0xffe49c], amb: [1, 0.84, 0.7] },
    white: { cols: [0x4888c0, 0x78b0d4, 0xb0d4dc, 0xe0e8d4, 0xfcf4d8], amb: [1.04, 1, 0.92] },
    grey: { cols: [0x303c58, 0x4c5c78, 0x788498, 0xa4a4a8, 0xc8b8ac], amb: [0.6, 0.62, 0.76] },
    red: { cols: [0x2c2454, 0x64386c, 0xb05468, 0xec885c, 0xfcc474], amb: [0.84, 0.62, 0.62] },
    night: { cols: [0x0a0c24, 0x101638, 0x1c2850, 0x303c64, 0x4c4c6c], amb: [0.34, 0.34, 0.54] },
    hall: { cols: [0x14101c, 0x181420, 0x1c1826, 0x201c2c, 0x242032], amb: [0.66, 0.6, 0.76] },
  };
  const skyOf = (n) => (n === 21 ? 'noon' : n <= 28 ? 'porch' : n === 35 ? 'cloud' : n === 37 ? 'moon' : n <= 34 ? (n >= 30 ? 'glory' : 'porch') : n <= 38 ? 'porch' : n === 39 ? 'gold' : n === 40 ? 'gold' : n <= 42 ? (n === 41 ? 'white' : 'gold') : n === 43 ? 'white'
    : n === 44 ? 'night' : n === 45 ? 'grey' : n <= 50 ? 'hall' : n === 51 ? 'red' : 'noon');

  // ---------------------------------------------------------------- the porch, traced ray by ray from where we stand
  // the eye is 3 high, floor at 0, the roof at 8.4; the skyline is row 128. A person is as large as their row says.
  const EYE = 3, SKYLINE = 128, FOCAL = 300, sizeAt = (y) => (y - SKYLINE) / 51;
  const COLS = []; for (let i = 1; i < 14; i++) for (const x of [-3.3, 3.3]) COLS.push([x, 3.4 + i * 3.5]);
  function paintPorch(k) {
    const shade = k.layer(480, 270), sun = k.layer(480, 270), R = 0.56, S = [0.76, 0.58, 0.3];
    const C = [0xfffaec, 0xf4e4cc, 0xdcc4b4, 0xb4a0a8, 0x8c8098, 0x686484, 0x484a6c, 0x323452], G = [0xfffdf0, 0xfff4cc, 0xfce0a8, 0xecc088, 0xcc9874];
    const lit = (x, y, z, own) => { // does the sun reach here, past the columns and under the edge of the roof
      const up = (5.4 - x) / S[0] * S[1] + y; if (up > 8.2) return false;
      for (const [cx, cz] of COLS) { if (own && cx === own[0] && cz === own[1]) continue; const dx = cx - x, dz = cz - z, q = dx * S[0] + dz * S[2], n2 = S[0] ** 2 + S[2] ** 2; if (q <= 0) continue; const off = Math.abs(dx * S[2] - dz * S[0]) / Math.sqrt(n2); if (off < R) return false; }
      return true;
    };
    for (let sy = 0; sy < 270; sy++) for (let sx = 0; sx < 480; sx++) {
      const rx = (sx + 0.5 - 240) / FOCAL, ry = (SKYLINE - sy - 0.5) / FOCAL;
      let best = 60, hit = null;
      if (ry < 0) { const z = EYE / -ry; if (z < best && Math.abs(rx * z) < 5.4) { best = z; hit = 'floor'; } }
      if (ry > 0) { const z = (8.4 - EYE) / ry; if (z < best && Math.abs(rx * z) < 5.4) { best = z; hit = 'roof'; } }
      if (rx < 0) { const z = -5.4 / rx; if (z < best) { best = z; hit = 'wall'; } }
      let col = null;
      for (const c of COLS) { // the column's shaft: a circle in plan, wider at foot and head
        for (const [rad, y0, y1] of [[R, 0, 8.4], [R * 1.4, 0, 0.42], [R * 1.5, 7.5, 8.4]]) {
          const A2 = rx * rx + 1, B = rx * c[0] + c[1], Cc = c[0] ** 2 + c[1] ** 2 - rad * rad, disc = B * B - A2 * Cc; if (disc < 0) continue;
          const z = (B - Math.sqrt(disc)) / A2, y = EYE + ry * z; if (z > 0.4 && z < best && y >= y0 && y <= y1) { best = z; hit = 'col'; col = [c, rad]; }
        }
      }
      if (rx > 0 && hit !== 'col') { const z = 5.4 / rx, y = EYE + ry * z; if (z < 60 && y < 0.95 && y > 0 && z < best) { best = z; hit = 'rail'; } }
      if (!hit) continue;
      const x = rx * best, y = EYE + ry * best, z = best, far = clamp((z - 8) / 40, 0, 1);
      let tone = 3, isLit = false;
      if (hit === 'floor') { const qx = Math.floor(x / 1.35 + 40), qz = Math.floor(z / 1.75); tone = 3.6 + ((qx + qz) % 2 ? 0.7 : 0) + (h2(qx, qz) - 0.5) * 0.7 + (D.mod(x / 1.35, 1) < 0.02 * z * 0.3 || D.mod(z / 1.75, 1) < 0.006 * z ? 0.8 : 0) - far; isLit = lit(x, 0, z); }
      else if (hit === 'roof') { tone = 5.3 - far * 1.6 + (D.mod(z, 3.5) < 1.1 ? -0.9 : 0) + (Math.abs(D.mod(x, 1.35) - 0.67) > 0.5 ? 0.6 : 0); }
      else if (hit === 'wall') { const c = Math.floor(y / 0.8), w = 2.1, zz = z + (c % 2) * 1.05; tone = 3.5 + (h2(Math.floor(zz / w), c + 9) - 0.5) * 0.8 + (D.mod(y, 0.8) < 0.05 || D.mod(zz, w) < 0.05 ? 0.8 : 0) - far + clamp((y - 5) / 3, 0, 1); isLit = lit(-5.38, y, z); }
      else if (hit === 'rail') tone = 2.6 + (y > 0.85 ? -1.4 : 0) + (D.mod(z, 1.75) < 0.1 ? 0.8 : 0);
      else { const [c, rad] = col, nx = (x - c[0]) / rad, nz = (z - c[1]) / rad, a = Math.atan2(nx, -nz); tone = 3.6 - nx * 1.7 + Math.cos(a * 11) * 0.34 - far * 0.9 + clamp((y - 5) / 3, 0, 1) * 0.9 + (rad > R ? -0.5 : 0); isLit = nx * S[0] + nz * S[2] > 0.12 && lit(x, y, z, c); if (isLit) tone -= (nx * S[0] + nz * S[2]) * 0.8; }
      shade.put(sx, sy, pick(C, tone, sx, sy));
      if (isLit) sun.put(sx, sy, pick(G, clamp(tone - 2.6, 0, 4) * 0.72 + (hit === 'wall' ? 0.5 : 0), sx, sy));
    }
    const hills = k.layer(560, 160), slope = k.layer(560, 160); // the Mount of Olives across the valley
    D.paintRange(hills, { ridge: (x) => 26 - 14 * Math.exp(-(((x - 420) / 70) ** 2)) + Math.sin(x / 23) * 3, cols: [0xb8d0c8, 0x90b0b0, 0x7094a0, 0x587c90], grain: 26, seed: 3001, light: 1 });
    D.luke.terraces(slope, { line: (x) => 62 - 16 * Math.sin((x - 330) / 60) + Math.sin(x / 17) * 2, gap: 9, grow: 1.2, seed: 3002, cols: [0xe0e4a8, 0xacc084, 0x80a070, 0x5c8064], wall: [0xf8f0dc, 0xc0bca8, 0x90988c] });
    for (let i = 0; i < 40; i++) { const x = 380 + h2(i, 3003) * 180, y = 70 + h2(i, 3004) * 60, q = 3 + (y - 60) / 12; slope.ellipse(x, y, q * 1.3, q, (px, py) => pick([0xb8c494, 0x88a07c, 0x5c7c68, 0x446058], 1.2 + (px - x) / q * 0.8 + (py - y) / q, px, py)); }
    return { shade, sun, hills, slope };
  }
  // people who come nearer grow: each is tracked in x and row, and drawn as large as the row says
  function folk(f, s, A, list) {
    const out = [];
    for (const o of list) {
      const shown = s.track(`${o.key}On`, o.gone ? 0 : 1, 0.9), [x, y] = s.track(`${o.key}Pos`, [o.x, o.y], o.dur || 3.4), going = Math.hypot(o.x - x, (o.y - y) * 2) > 2;
      if (shown > 0.02) out.push({ ...o, shown, px: x, py: y, going });
    }
    out.sort((a, b) => a.py - b.py);
    for (const o of out) {
      const x = Math.round(o.px), y = Math.round(o.py), z = Math.round(sizeAt(y) * 4) / 4 * (o.small || 1), P = f.at(1, { reveal: o.shown });
      const opts = { ...o, dir: o.going && Math.abs(o.x - o.px) > 6 ? Math.sign(o.x - o.px) : o.dir || 1, pose: o.going ? 'walk' : o.pose || 'stand', frame: s.now * 4 + o.key.length, blink: (s.now + o.key.length * 0.7) % 4.4 < 0.12, wind: Math.sin(s.now * 0.9) * 0.4, scale: z };
      if (o.held && !o.hand) opts.hand = [7, -13];
      D.person(D.scaled(P, x, y, z), x, y, opts);
      if (o.held) D.drawHeld(P, x, y, opts);
    }
  }
  const DOVES = (Q, x, y) => { Q.rect(x - 7, y - 8, 14, 1, 0xd8a868); Q.rect(x - 7, y + 2, 14, 2, 0xb07c4c); for (let i = 0; i < 5; i++) Q.rect(x - 7 + i * 3.4, y - 8, 1, 11, 0xd8a868); Q.ellipse(x - 3, y - 1, 3, 2, 0xf4f0f4); Q.ellipse(x + 3, y - 1, 3, 2, 0xe0d8e4); Q.rect(x - 6, y - 4, 2, 2, 0xf4f0f4); Q.rect(x + 5, y - 4, 2, 2, 0xe0d8e4); };
  function porch(f, s, A, t, v, n) {
    const O = A.porch, P = f.at(1), night = n === 37;
    f.camera(0);
    if (night) { D.drawStars(f, t, A.stars, 1); D.moon(f, 446, 52, 1, 10); D.overcast(f); } else D.overcast(f);
    f.layer(O.hills, 0.05, { x: -40, y: 88 }); f.layer(O.slope, 0.05, { x: -40, y: 88 }); f.layer(O.shade, 1);
    const sun = s.track('sunbars', n === 35 ? 0 : night ? 0.62 : 1, n === 35 ? 2.6 : 1.6), hot = s.track('hotbars', n >= 30 && n <= 34 ? 1 : n === 29 ? 0.4 : 0, 3);
    if (sun > 0.02) f.layer(O.sun, 1, { reveal: sun > 0.98 || night ? 1 : sun, tint: night ? [0.72, 0.84, 1.1] : [1 + hot * 0.06, 1, 1] });
    A.hot = hot; A.night = night; f.warmColor = night ? [0.7, 0.84, 1] : [1, 0.86, 0.6];
    if (!night) f.light(240, 128, 70, 0.7 + hot * 0.7, 1);
    const L = [], got = n >= 28 && n <= 34;
    if (n <= 34 || n === 35 || n === 38 || n === 36) {
      const far = n === 22 && v < 0.3, fam = [[222, 214], [276, 218]];
      L.push({ key: 'pmary', who: 'mary', x: far ? 236 : fam[0][0], y: far ? 172 : fam[0][1], dur: 5, dir: n >= 28 || n === 36 ? 1 : n === 23 ? -1 : 1, hold: got ? undefined : 'baby', look: n === 34 ? 'ahead' : n === 35 ? 'down' : 'ahead', hand: n === 35 ? [2, -15] : n === 33 ? [4, -15] : undefined, smile: n < 34 });
      L.push({ key: 'pjoseph', who: 'nazjoseph', x: far ? 256 : n >= 28 ? 184 : 256, y: far ? 172 : n >= 28 ? 220 : 220, dur: n === 22 ? 5 : 2.6, dir: n >= 28 ? 1 : n >= 25 ? 1 : -1, ...(n === 24 ? { held: DOVES, hand: v > 1 ? [8, -15] : [6, -12] } : { hand: n === 33 ? [6, -16] : undefined }) });
      if (n === 23 || n === 24) L.push({ key: 'ppriest', who: 'simeonPriest', turban: WHITE, x: 172, y: 216, dir: 1, hand: n === 23 && v > 0.8 ? [9, -18] : n === 24 && v > 2 ? [8, -14] : undefined });
      else L.push({ key: 'ppriest', who: 'simeonPriest', gone: true, x: 172, y: 216 });
      if (n >= 25 && n <= 35) L.push({ key: 'psimeon', who: 'simeonOld', old: true, x: n <= 26 ? 336 : n === 27 ? 306 : 284, y: n <= 26 ? 208 : 222, dir: n <= 26 ? (n === 25 && v < 3 ? -1 : 1) : -1, look: n === 26 || n === 29 ? 'up' : n === 30 ? 'down' : 'ahead', hold: got ? 'baby' : n <= 27 ? 'staff' : undefined, smile: n >= 27 && n !== 35, hand: n === 34 ? [8, -17] : n === 35 ? [7, -14] : got ? undefined : n === 28 ? [8, -13] : undefined });
      else L.push({ key: 'psimeon', who: 'simeonOld', old: true, gone: n !== 38, x: 324, y: 214, dir: -1 });
      if (n >= 36) L.push({ key: 'panna', who: 'simeonAnna', old: true, x: n === 36 ? (v < 0.3 ? 410 : 356) : 284, y: n === 36 ? 204 : 226, dir: n === 38 && v > 3 ? 1 : -1, hold: n === 36 ? 'staff' : undefined, look: n === 38 && v < 1.6 ? 'up' : 'ahead', hand: n === 38 ? [8, -19] : undefined, smile: n === 38 });
      if (n === 31 || n === 32 || n === 38) [[120, 190], [96, 198], [330, 188], [352, 194], [206, 176], [284, 176], [140, 206], [388, 204]].forEach(([x, y], i) => { L.push({ key: `pf${i}`, who: D.FOLK[(i * 3) % 16], x, y, dir: x < 260 ? 1 : -1, look: n === 32 ? 'up' : 'ahead', hand: n === 38 && i % 3 === 0 ? [4, -16] : undefined, figure: 'crowd' }); });
      else for (let i = 0; i < 8; i++) L.push({ key: `pf${i}`, who: D.FOLK[(i * 3) % 16], gone: true, x: [120, 96, 330, 352, 206, 284, 140, 388][i], y: [190, 198, 188, 194, 176, 176, 206, 204][i], figure: 'crowd' });
    }
    if (night) { L.push({ key: 'nanna', who: 'simeonAnna', old: true, x: 236, y: 216, dir: 1, pose: v < 6 ? 'kneel' : 'stand', look: 'up', hand: [6, -17] }); f.light(236, 200, 60, 0.9, 1); f.warmColor = [0.86, 0.9, 1]; }
    folk(f, s, A, L);
    if (n === 26) f.light(336, 190, 70, clamp(v - 0.6, 0, 1), 1);
    if (n >= 27 && n <= 34) f.light(n === 27 ? 306 : 278, 190, 70 + hot * 60, 0.35 + hot * 0.4, 1);
  }

  // ---------------------------------------------------------------- the mountain with Jerusalem on it
  const PEAK = 296, SIDE = (y) => 20 + (y - 96) * 1.7;             // half the mountain's width at each row
  const ROADLEGS = [[470, 262], [150, 228], [396, 196], [212, 170], [344, 148], [262, 130], [300, 116]];
  const roadAt = (u) => { const p = clamp(u, 0, 0.9999) * (ROADLEGS.length - 1), i = Math.floor(p), k = p - i, [a, b] = [ROADLEGS[i], ROADLEGS[i + 1]]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], D.smooth(k)) + Math.sin(k * 6.3 * 2) * (1 + (6 - i) * 0.5), i]; };
  function paintAscent(k) {
    const back = k.layer(560, 110), back2 = k.layer(560, 100), hill = k.layer(480, 200), city = k.layer(170, 90);
    D.paintRange(back, { ridge: D.ridge(3101, 48, 26, 110, 0.4), cols: [0xccd8e0, 0xa4b8cc, 0x809cb8, 0x6884a4], grain: 28, seed: 3101 });
    D.paintRange(back2, { ridge: (x) => 40 + Math.sin(x / 50) * 12 + Math.sin(x / 21) * 3, cols: [0xe4dcb0, 0xb8bc94, 0x8c9c88, 0x6c8084], grain: 32, seed: 3102 });
    const ROCK = [0xfff0cc, 0xf0d4a4, 0xd4ac80, 0xac8068, 0x7c5c5c, 0x544454], GREEN = [0xd8dc94, 0xa0b068, 0x708850, 0x4c6848];
    fill(hill, 0, 0, 480, 200, (x, y0) => {
      const y = y0 + 80, w = SIDE(y) * (1 + 0.05 * Math.sin(y / 13)) + (vnoise(y / 7, x < PEAK ? 1 : 2, 3103) - 0.5) * 16, d = (x - PEAK) / w; if (y < 108 || (Math.abs(d) > 1 && y < 250)) return null;
      const gully = vnoise(x / 13 + (y - 100) * d * 0.02, y / 60, 3104), ledge = D.mod(y + Math.sin(x / 36) * 5 + (x - PEAK) * 0.06, 21), green = vnoise(x / 16, y / 6, 3105) > 0.6 && ledge > 6;
      return green ? pick(GREEN, 0.5 + d * 1.2 + (gully - 0.3) * 2 + (h2(x, y) > 0.9 ? 1 : 0), x, y) : pick(ROCK, 1.5 + d * 1.5 + (gully - 0.5) * 2.4 + (ledge < 2 ? -0.9 : ledge < 6 ? 0.9 : 0) + (h2(x, y) > 0.97 ? 1 : 0), x, y);
    });
    for (let q = 0; q < 5200; q++) { const u = q / 5200, [x, y, i] = roadAt(u), w = 4.4 - i * 0.55; for (let d = -w; d <= w + 2; d++) { const yy = Math.round(y - 80 + d); if (yy >= 0 && yy < 200) hill.put(x, yy, d > w ? 0x8c6858 : d > w - 1 ? 0xc8a480 : d < -w + 1 ? 0xfffae0 : h2(Math.round(x), yy) > 0.92 ? 0xd8bc94 : 0xf4e0b8); } }
    const M = [0xfffaf0, 0xf4e4d0, 0xd8bca8, 0xa88c90, 0x74667c];
    fill(city, 0, 0, 170, 90, (x, y) => { // the wall with its towers, and the temple standing over it
      const tower = D.mod(x - 6, 32) < 9, top = tower ? 50 : 57, wx = Math.abs(x - 85); if (wx < 80 && y >= top && y < 82 - 6 * Math.cos(wx / 52)) { if (y < top + 3 && D.mod(x, 4) < 2) return null; if (wx < 5 && y > 66) return 0x5c4454; return pick(M, 1 + (x - 85) / 120 + stone(x, y, 5, 9, 3106) * 0.7 + (tower ? -0.4 : 0.2), x, y); }
      if (wx < 15 && y > 14 && y < 58) { if (y < 17) return (x % 4 < 2) ? 0xf8d470 : null; if (wx < 4 && y > 28) return 0xe8b450; return y < 20 ? 0xf8d470 : pick(M, (x > 85 ? 1.5 : 0.2) + (wx % 5 < 1 ? 0.8 : 0), x, y); }
      if (wx < 40 && y > 40 && y < 58) return pick(M, (x > 85 ? 1.9 : 0.7) + (D.mod(x, 5) < 2 && y > 44 ? 1.4 : 0), x, y);
      const hs = 48 + h2(Math.floor(x / 9), 3107) * 8; if (wx < 70 && y > hs && y < 60) return pick(M, 1 + h2(Math.floor(x / 9), 3108) * 1.6 + (D.mod(x, 9) > 6 ? 0.9 : 0), x, y);
      return null;
    });
    return { back, back2, hill, city, cyp: D.paintPlant(k, 'cypress', 3110, 0.4), ol: D.paintPlant(k, 'oak', 3111, 0.24, [0xd8dcb0, 0xa4ac80, 0x748460, 0x506450, 0x3c4c44]), near: D.paintPlant(k, 'oak', 3112, 1.3, [0xd0d090, 0x98a860, 0x688048, 0x445c40, 0x2c4038]) };
  }
  function ascent(f, s, A, t, v, n) {
    const M = A.ascent, P = f.at(1), dim = n === 45;
    f.camera(0);
    if (n === 39 || n === 42) D.shine(f, 92, 92, { r: 12, halo: 170 }); else if (n === 51) D.shine(f, 74, 116, { r: 15, halo: 200, cols: [0xffe8a0, 0xffa860] }); else if (dim) D.overcast(f); else D.shine(f, 110, 60, { r: 10, halo: 140 });
    if (!dim && n !== 51) D.drift(f, t, A.cloud, 0.07, 1.5, { x: -80, y: 48 });
    f.layer(M.back, 0.1, { x: -40, y: 86 }); f.layer(M.back2, 0.25, { x: -40, y: 142 });
    f.layer(M.city, 1, { x: PEAK - 85, y: 38 }); f.layer(M.hill, 1, { y: 80 });
    D.flock(P, t, 6, 74, 0x6c6c84);
    for (const [x, y, z] of [[206, 150, 0], [384, 172, 0], [172, 200, 1], [420, 214, 1], [354, 126, 0], [300, 214, 1], [246, 192, 0]]) D.place(f, z ? M.ol : M.cyp, x, y);
    if (n === 45 || n === 51) for (const x of [PEAK - 40, PEAK - 8, PEAK + 30]) P.glow(x, 92, [1, 0.8, 0.4], 1.2);
    const tiny = (u, c, down) => { // farther up the road they are smaller, down to a few pixels
      const [x0, y0, i] = roadAt(u), z = 25 - i * 4, x = Math.round(x0), y = Math.round(y0) + 1, w = Math.max(1, Math.round(z * 0.13)), st = Math.floor(t * 4 + u * 90) % 2, dir = (i % 2 ? 1 : -1) * (down ? -1 : 1), g = D.PEOPLE[D.FOLK[c % 16]].cloth || [0xd0a080, 0xa07860, 0x705048];
      P.rect(x - w, y - z * 0.28, 1 + st, z * 0.28, 0x8c5c48); P.rect(x + w - st, y - z * 0.28, 1, z * 0.28, 0x8c5c48);
      P.rect(x - w, y - z * 0.74, w * 2 + 1, z * 0.5, g[1]); P.rect(dir > 0 ? x + w : x - w, y - z * 0.74, 1, z * 0.5, g[0]); P.rect(x - w + 1, y - z, w * 2, z * 0.27, 0xb87c5c); P.rect(x - w + (dir > 0 ? 0 : 1), y - z - 1, w * 2, 1, 0x3c2828);
    };
    const small = (u, o) => { const [x, y, i] = roadAt(u), z = 1 - i * 0.075, y1 = Math.round(y + 1), dir = (i % 2 ? 1 : -1) * (o.down ? -1 : 1); D.person(z > 0.95 ? P : D.scaled(P, Math.round(x), y1, 1), Math.round(x), y1, { frame: t * 4 + u * 90, pose: 'walk', ...o, dir }); return [x, y1]; };
    if (n === 41 || n === 42 || n === 43) for (let i = 0; i < 64; i++) { const down = n === 43, u = D.mod(h2(i, 3120) * 0.9 + (down ? -1 : 1) * t * 0.006 + i * 0.021, 0.93); if (u < 0.8 || !down) tiny(u, i * 5, down); }
    if (n === 39 || n === 41 || n === 42) { const u = n === 39 ? 0.36 - clamp(v / 12, 0, 1) * 0.2 : n === 41 ? 0.06 + clamp(v / 14, 0, 1) * 0.1 : 0.2 + clamp(v / 14, 0, 1) * 0.12, down = n === 39; const [x, y] = small(u, { who: 'nazjoseph', down, hold: 'staff' }); small(u - 0.016 * (down ? -1 : 1), { who: 'mary', down, hold: n === 39 ? 'baby' : undefined }); if (n === 42) small(u + 0.013, { who: 'simeonBoy' }); f.light(x, y - 14, 44, 0.9, 1); }
    if (n === 43) { D.person(P, PEAK + 2, 122, { who: 'simeonBoy', dir: v > 2 ? -1 : 1 }); f.light(PEAK + 2, 108, 40, 1, 1); const [x, y] = small(0.44 - clamp(v / 12, 0, 1) * 0.16, { who: 'nazjoseph', down: true, hold: 'staff' }); small(0.462 - clamp(v / 12, 0, 1) * 0.16, { who: 'mary', down: true }); f.light(x, y - 14, 34, 0.5, 1); }
    if (n === 45) { const u = 0.1 + clamp(v / 14, 0, 1) * 0.36, [x, y] = small(u, { who: 'nazjoseph', frame: t * 7 }); small(u + 0.02, { who: 'mary', frame: t * 7 + 1 }); f.light(x, y - 14, 60, 1.1, 1); }
    if (n === 51) { const u = 0.34 - clamp(v / 14, 0, 1) * 0.18, [x, y] = small(u, { who: 'nazjoseph', down: true, hold: 'staff' }); small(u + 0.022, { who: 'simeonBoy', down: true }); small(u + 0.04, { who: 'mary', down: true, look: 'down', hand: [3, -14] }); f.light(x, y - 14, 60, 1, 1); }
    D.place(f, M.near, 18, 276);
  }

  // ---------------------------------------------------------------- the camp in the gorge
  const FIRES = [[52, 252, 2], [418, 248, 2], [262, 226, 1.4], [120, 214, 1.2], [368, 210, 1.2]];
  for (let r = 0; r < 7; r++) for (let i = 0; i < 4 + r; i++) { const y = 198 - r * 8 + r * r * 0.35, wide = 130 - r * 13; FIRES.push([Math.round(240 + ((i + 0.5) / (4 + r) - 0.5) * wide * 2 + (h2(i, r + 3210) - 0.5) * 22), Math.round(y + (h2(i, r + 3211) - 0.5) * 4), 0.9 - r * 0.11]); }
  function paintCamp(k) {
    const cliff = k.layer(480, 270), R = [0xf0a078, 0xc07060, 0x8c4c54, 0x5c3448, 0x3c243c, 0x241a30];
    fill(cliff, 0, 0, 480, 270, (x, y) => {
      const l = 214 - 60 * Math.sin(y / 74) - 0.3 * (170 - y) + (vnoise(y / 11, 1, 3201) - 0.5) * 16, r = 276 + 52 * Math.sin(y / 70) + 0.34 * (170 - y) + (vnoise(y / 12, 2, 3201) - 0.5) * 16;
      if (y > 150) { const p = (y - 150) / 120; return pick([0xe8a878, 0xb87c64, 0x84585c, 0x583f50, 0x382c40], 2.4 + (vnoise(x / (5 + p * 30), y / (2 + p * 5), 3202) - 0.5) * 1.6 + clamp((Math.abs(x - 240) - 80 - p * 140) / 60, 0, 1) + (h2(x, y) > 0.98 ? -1.4 : 0), x, y); }
      if (x > l && x < r) return null;
      const out = x <= l ? l - x : x - r, strat = D.mod(y + 6 * Math.sin(x / 30) + out * 0.12, 24);
      return pick(R, 1.4 + clamp(out / 120, 0, 1) * 1.6 - clamp((y - 90) / 90, 0, 1) * 1.1 + (strat < 2 ? 1 : strat < 5 ? -0.5 : 0) + (vnoise(x / 9, y / 34, 3203) - 0.5) * 2 + (out < 3 ? -0.8 : 0), x, y);
    });
    return { cliff };
  }
  function camp(f, s, A, t, v) {
    const C = A.camp, P = f.at(1);
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 1); f.layer(C.cliff, 1);
    FIRES.slice().sort((a, b) => a[1] - b[1]).forEach(([x, y, z], i) => {
      if (z < 0.45) { P.glow(x, y, [1, 0.7, 0.3], 1.3); P.glow(x, y - 1, [1, 0.86, 0.5], 1.3); } else D.fire(P, t + i * 3, x, y, 3 * z + 1, 11 * z + 1, 1); f.light(x, y - 5 * z, 16 + 44 * z, (z > 0.7 ? 0.8 : 0.3) + 0.06 * Math.sin(t * 7 + i), 1);
      const c = z > 0.75 ? 2 + (i % 2) : 0; if (!c && z > 0.3) for (const d of [-1, 1]) { const h = 5 + z * 13; P.rect(x + d * (3 + z * 7), y - h * 0.7, 1 + z * 3, h * 0.7, [0x8c5c54, 0x5c6c84, 0x7c7050][i % 3]); P.rect(x + d * (3 + z * 7), y - h, 1 + z * 2.4, h * 0.3, 0x5c3c3c); }
       for (let q = 0; q < c; q++) { const side = q % 2 ? 1 : -1, zz = Math.max(1, Math.round(z * 2) / 2), xx = Math.round(x + side * (12 + q * 5) * zz * 0.8); D.person(D.scaled(P, xx, y + q, zz), xx, y + q, { who: D.FOLK[(i * 3 + q) % 16], figure: 'crowd', dir: -side, pose: q === 2 ? 'stand' : 'sit', hand: Math.sin(t * 1.2 + i + q * 2) > 0.3 ? [6, -13] : null, blink: (t + i + q) % 4 < 0.1 }); }
    });
    const step = Math.min(3, Math.floor(v / 2.6)), sx = [196, 300, 150, 226][step], ask = v % 2.6 > 1.7;
    D.drawCast(f, s, A.mem, {
      cmary: { person: 'mary', scale: 1.8, x: sx, y: 246, dir: step % 2 ? 1 : -1, hand: ask ? [8, -17] : null },
      cjoseph: { person: 'nazjoseph', scale: 1.8, x: sx + 34, y: 250, dir: step % 2 ? 1 : -1, look: ask ? 'up' : 'ahead', hand: ask ? [5, -21] : null },
    }, { cmary: 196, cjoseph: 230 }, { walk: () => ({ pace: 62, max: 2.4 }), wind: 0.8 });
    f.light(sx + 16, 220, 60, 0.6, 1);
  }

  // ---------------------------------------------------------------- the doctors, and the boy
  const TIER = [[84, 212, 214], [66, 196, 176], [48, 180, 140]];
  function paintHall(k) {
    const L = k.layer(480, 270), C = [0xf4e0c4, 0xc8a898, 0x94788c, 0x685878, 0x463f60, 0x2c2a48, 0x1c1c34];
    fill(L, 0, 0, 480, 270, (x, y) => {
      const sx = x - 240, a = Math.abs(sx);
      // tall dark arches at the back, one behind another
      if (y < 168) { const m = D.mod(sx + 40, 80) - 40, ar = y < 70 ? Math.hypot(m / 27, (y - 70) / 34) : Math.abs(m) / 27; if (ar < 1) return pick(C, 5.4 + (ar > 0.86 ? -1 : 0) + (vnoise(x / 20, y / 20, 3301) - 0.5), x, y); return pick(C, 3.9 + a / 200 + stone(x, y, 12, 26, 3302) * 0.8 + (ar < 1.14 ? -0.8 : 0) + (y < 40 ? 0.9 : 0), x, y); }
      // half-rings of stone seats, stepping down toward the floor
      for (const [q, [ry, foot, rx]] of TIER.entries()) { const cy = 238, d = Math.hypot(sx / (rx + 26), (y - cy) / (ry - 6)); if (d < 1 && d > 1 - 0.34) { const inner = Math.hypot(sx / rx, (y - cy + 11) / (ry - 22)); if (inner > 1 && d > 0.9) return pick(C, 1.6 + a / 160 + (h2(Math.floor(Math.atan2(y - cy, sx) * 12), q) - 0.5) * 0.7, x, y); return pick(C, 3 + a / 140 + (h2(Math.floor(Math.atan2(y - cy, sx) * 12), q + 5) - 0.5) * 0.8, x, y); } }
      const p = (y - 168) / 102, d = Math.hypot(sx / 100, (y - 234) / 27);
      return pick(C, clamp(d * 2.6, 0.2, 4.4) + (D.mod(Math.floor(d * 5) + Math.floor(Math.atan2(y - 234, sx) * 5), 2) ? 0.5 : 0) + (Math.abs(D.mod(d * 5, 1)) < 0.09 ? 0.7 : 0) + p * 0.3, x, y);
    });
    return L;
  }
  const BENCH = [[92, 236], [110, 216], [142, 200], [180, 189], [300, 189], [338, 200], [370, 216], [388, 236], [218, 184], [262, 184]];
  function hall(f, s, A, t, v, n) {
    const P = f.at(1), cast = {};
    f.camera(0); D.overcast(f); f.layer(A.hall, 1);
    f.warmColor = [1, 0.9, 0.7]; f.light(240, 226, 230, n === 47 ? 0.9 : 0.72, 1);
    BENCH.forEach(([x, y], i) => {
      const z = y > 210 ? 1.75 : 1.5, dir = x < 240 ? 1 : -1, talk = (i + Math.floor(t / 2.4)) % 5 === 0;
      D.person(D.scaled(P, x, y, z), x, y, { who: `simeonDoctor${i % 7}`, figure: 'crowd', old: i % 3 === 0, turban: i % 2 ? WHITE : [0xf0e4d0, 0xb8a49c], dir: n >= 48 && v > 0.8 ? 1 : dir, pose: 'sit', look: n === 46 || n === 47 ? 'down' : 'ahead',
        hand: n === 46 && talk ? [7, -15] : n === 47 && v > 0.6 + i * 0.3 ? (i % 2 ? [4, -17] : [7, -17]) : [5, -8], blink: (t + i * 0.6) % 4 < 0.1 });
    });
    cast.hboy = { person: 'simeonBoy', scale: 1.5, x: n === 50 && v > 1 ? 262 : 240, y: 238, dir: n >= 48 ? 1 : v % 5 < 2.5 ? -1 : 1, pose: n <= 48 ? 'sit' : 'stand', look: n >= 48 ? 'up' : 'ahead', hand: n === 46 ? (v % 5 > 1.4 && v % 5 < 4 ? [7, -13] : [5, -8]) : n === 47 ? [7, -14 - (Math.sin(t * 2) > 0 ? 1 : 0)] : n === 49 ? [6, -21] : null };
    if (n >= 48) { cast.hmary = { person: 'mary', scale: 2, x: n === 48 && v < 0.3 ? 440 : 300, y: 248, dir: -1, hand: n === 48 ? [9, -13] : n === 50 ? [4, -14] : [6, -11], look: n === 50 && v > 2 ? 'down' : 'ahead' }; cast.hjoseph = { person: 'nazjoseph', scale: 2, x: n === 48 && v < 0.3 ? 468 : 336, y: 252, dir: -1, hand: n === 50 && v > 1.4 ? [4, -20] : null }; f.light(312, 220, 70, 0.6, 1); }
    D.drawCast(f, s, A.mem, cast, { hboy: 240, hmary: 440, hjoseph: 468 }, { fade: 0.7, walk: () => ({ pace: 52, max: 3 }), wind: 0.4 });
  }

  // ---------------------------------------------------------------- a roof under an awning
  function paintRoof(k) {
    const far = k.layer(560, 100), mid = k.layer(560, 110), wall = k.layer(480, 100), awn = k.layer(480, 116);
    D.paintRange(far, { ridge: D.ridge(3401, 44, 26, 100, 0.4), cols: [0xc8dce4, 0x9cbcd0, 0x789cbc, 0x6084a4], grain: 26, seed: 3401 });
    D.luke.terraces(mid, { line: (x) => 44 - 24 * Math.exp(-(((x - 380) / 100) ** 2)) + Math.sin(x / 40) * 4, gap: 8, grow: 1.2, seed: 3402, cols: [0xe8e8a4, 0xb4c880, 0x84a86c, 0x5c8460], wall: [0xfff4dc, 0xccc0a8, 0x98a094] });
    D.paintVillage(mid, { x0: 340, x1: 424, base: (x) => 50 - 24 * Math.exp(-(((x - 380) / 100) ** 2)), cols: [0xfffaec, 0xe4d0bc, 0xb09c9c, 0x7c7488], rows: 3, seed: 3403 });
    const H = [0xfff4d8, 0xf4dab0, 0xd8b088, 0xb0866c, 0x805f5c];
    fill(wall, 0, 0, 480, 100, (x, y) => { if (y < 30) return y < 4 ? H[0] : pick(H, 1.2 + (y > 24 ? 1 : 0) + stone(x, y, 9, 24, 3404) * 0.8, x, y); const p = (y - 30) / 70, sh = x > 60 + p * 40 && x < 372 + p * 60; return pick(H, (sh ? 2 : 0.7) + (vnoise(x / 30, y / 6, 3405) - 0.5) * 1.1 + (h2(x, y) > 0.985 ? 1 : 0), x, y); });
    fill(awn, 0, 0, 480, 116, (x, y) => { const sag = 62 + 20 * Math.sin(((x - 20) / 410) * Math.PI) + Math.sin(x / 19) * 1.4, lip = sag + 9 + 3 * Math.sin(x / 5.2); if (x > 430) return null; if (y > lip) return null; const stripe = D.mod(Math.floor((x - 225) * (1 + (62 - y) * 0.004) / 24), 2), tone = y > sag ? 0.3 + (y - sag) / 14 : 1.4 + (sag - y) / 60 + Math.sin(x / 11 + y / 30) * 0.5; return pick(stripe ? [0xfffaec, 0xf4e0c8, 0xd4b8a8, 0xa8909c, 0x7c6c84] : [0xf49070, 0xd85c4c, 0xac3f44, 0x7c3040, 0x542638], tone, x, y); });
    return { far, mid, wall, awn, pot: D.paintPlant(k, 'broom', 3406, 0.9, [0xf4a0a0, 0xa8c070, 0x708c50, 0x486444]) };
  }
  function roof(f, s, A, t, v, n) {
    const R = A.roof, P = f.at(1), two = { scale: 2 }, cast = {};
    f.camera(0); D.shine(f, n === 40 ? 446 : 452, n === 40 ? 96 : 50, { r: 10, halo: 130 });
    f.layer(R.far, 0.1, { x: -40, y: 94 }); f.layer(R.mid, 0.3, { x: -40, y: 124 }); D.flock(P, t, 5, 112, 0x5c7088);
    f.layer(R.wall, 1, { y: 172 });
    P.rect(58, 60, 4, 176, 0x8c5c44); P.rect(58, 60, 1, 176, 0xc89468); P.rect(410, 60, 4, 168, 0x8c5c44); P.rect(410, 60, 1, 168, 0xc89468);
    D.place(f, R.pot, 442, 214);
    if (n === 21) {
      Object.assign(cast, { rmary: { ...two, person: 'mary', x: 214, y: 240, dir: 1, pose: 'sit', hold: 'baby', look: 'down', smile: true }, rjoseph: { ...two, person: 'nazjoseph', x: 258, y: 238, dir: -1, look: v < 1.4 ? 'down' : 'up', hand: v > 1.4 ? [7, -17] : [5, -13], smile: true }, relder: { ...two, person: 'simeonDoctor5', old: true, turban: WHITE, x: 300, y: 244, dir: -1, look: 'down' } });
      f.light(224, 214, 80, 0.35 + clamp(v - 1, 0, 1) * 0.5, 1);
    } else {
      // he grows: a small boy, a bigger one; and at the last, a man
      const grown = n === 52, stage = grown ? (v < 3.4 ? 0 : 1) : Math.min(2, Math.floor(v / 2.6));
      if (!grown) { ['rchild0', 'rchild1', 'rchild2'].forEach((key, i) => { if (stage === i) cast[key] = { person: 'simeonBoy', scale: [0.8, 1.1, 1.4][i] < 1 ? 1 : [1, 1.2, 1.5][i], x: 222 + i * 14, y: 240, dir: 1, pose: i === 0 ? 'sit' : 'stand', look: i === 1 ? 'up' : 'ahead', smile: true, hand: i === 2 ? [7, -18] : null, fade: 1 }; }); f.light(236, 220, 74, 0.8, 1); cast.gmother = { ...two, person: 'mary', x: 160, y: 236, dir: 1, pose: 'sit', look: 'ahead', smile: true }; cast.gfather = { ...two, person: 'nazjoseph', x: 330, y: 246, dir: -1, pose: 'work' }; P.rect(296, 226, 30, 4, 0x744c3c); P.rect(299, 229, 3, 14, 0x8c5c44); P.rect(320, 229, 3, 14, 0x8c5c44); } else {
        if (stage === 0) cast.byouth = { person: 'simeonBoy', scale: 1.7, x: 346, y: 210, dir: 1, look: 'ahead', fade: 1.2 }; else cast.bman = { person: 'jesus', scale: 2, x: 346, y: 210, dir: 1, look: v > 6 ? 'up' : 'ahead', fade: 1.2 };
        f.light(346, 186, 80, 0.5, 1); cast.gmother = { ...two, person: 'mary', x: 196, y: 240, dir: 1, pose: 'sit', smile: true }; cast.gfather = { ...two, person: 'nazjoseph', x: 238, y: 236, dir: 1 };
      }
    }
    D.drawCast(f, s, A.mem, cast, { rmary: 214, rjoseph: 258, relder: 300, rchild0: 222, rchild1: 222, rchild2: 236, gmother: 160, gfather: 330, byouth: 300, bman: 346 }, { fade: 0.9 });
    f.layer(R.awn, 1, { y: Math.round(Math.sin(t * 0.9) * 1.2) });
  }

  D.scene({
    id: 'simeon',
    textArea: 'top',
    verses: {
      '2:21': 'Eight days old. On a roof under a striped awning, Joseph says the child’s name.',
      '2:22': 'The temple porch, column behind column. Far down it, Mary and Joseph come in with the baby through the bars of sun.',
      '2:23': 'A priest holds his hand over the child.',
      '2:24': 'Joseph holds out a small cage with two doves in it.',
      '2:25': 'An old man leans on his staff between two columns, watching the light.',
      '2:26': 'Light comes to rest on him, and he looks up into it.',
      '2:27': 'He walks in out of the sun as the parents bring the child.',
      '2:28': 'Simeon takes him in his arms.',
      '2:29': 'He lifts his face: he can go in peace.',
      '2:30': 'He looks down at the child, and the whole porch grows bright.',
      '2:31': 'All along the columns people stop and turn.',
      '2:32': 'The light runs down the porch from end to end.',
      '2:33': 'Joseph and Mary stand and wonder.',
      '2:34': 'He blesses them, his hand stretched out to Mary.',
      '2:35': 'A cloud goes over. The bars of sun go out one by one, and Mary holds the child close.',
      '2:36': 'The sun returns, and a very old woman comes in with a staff: Anna.',
      '2:37': 'So many nights before this: the empty porch by moonlight, and Anna praying in it alone.',
      '2:38': 'She gives thanks over him, and turns to tell everyone who has waited.',
      '2:39': 'Evening. The three of them go down the long road from Jerusalem, home.',
      '2:40': 'On the roof at Nazareth a small boy sits, and stands, and is taller; and there is a light on him.',
      '2:41': 'Passover. The road back and forth up the mountain is full of people going to Jerusalem.',
      '2:42': 'A boy of twelve climbs it ahead of his parents.',
      '2:43': 'Everyone streams down again. One small figure in white stays behind at the gate.',
      '2:44': 'Night in a gorge full of camp fires. Mary and Joseph go from fire to fire, asking.',
      '2:45': 'Grey morning. Two people hurry back up the empty road.',
      '2:46': 'In a dark hall the teachers sit in rings of stone seats; in the pool of light in the middle, the boy asks a question.',
      '2:47': 'He answers, and one after another they lift their hands in surprise.',
      '2:48': 'His mother comes in, with Joseph behind her, and holds out her hands to him.',
      '2:49': 'He stands, and points up to where the light comes from.',
      '2:50': 'Joseph puts a hand to his brow. They do not understand; and he goes to them.',
      '2:51': 'Sunset. He goes down the road between them, and Mary walks last with a hand to her heart.',
      '2:52': 'On the roof a boy looks out over the hills; and then he is a man.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 3501, [0xffffff, 0xfcf4ec, 0xe4e4e8, 0xc4d0dc], 0.4);
      return { mem: {}, cloud, porch: paintPorch(k), ascent: paintAscent(k), camp: paintCamp(k), hall: paintHall(k), roof: paintRoof(k), stars: D.makeStars(170, 520, 160) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { porch: 130, ascent: 160, camp: 180, hall: 170, roof: 160 }[where], 2.4);
      f.haze = where === 'porch' ? 0.12 : 0.09; f.wash = 0.45;
      ({ porch, ascent, camp, hall, roof })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = A.n;
      if (A.where === 'porch') {
        const c = A.night ? 0xa0bcf0 : 0xfff0c4, k = n === 35 ? 0 : A.night ? 0.35 : 0.3 + A.hot * 0.3;
        if (k) for (let i = 0; i < 46; i++) { const u = D.mod(h2(i, 3511) + t * 0.02, 1), x = 60 + h2(i, 3512) * 360 + Math.sin(t * 0.4 + i) * 9; f.blend(x, 236 - u * 150, c, k * 1.6 * Math.sin(u * 3.1)); }
        if (n === 26) D.shaft(f, t, 336, 208, clamp(v / 1.6, 0, 1) * 0.8, { spread: 28, lean: 50, color: 0xfff4d0 });
        if (n >= 28 && n <= 32) D.shaft(f, t, 280, 224, 0.3 + A.hot * 0.4, { spread: 40, lean: 90, color: 0xfff4d0 });
      }
      if (A.where === 'hall') D.shaft(f, t, 240, 242, n === 49 ? 0.95 : 0.7, { spread: 74, lean: 20, color: 0xfff0cc });
      if (A.where === 'camp') { for (const [x, y] of FIRES.slice(0, 5)) D.rise(f, t + x, x, y - 14, 3, 0.4, 14, 0x9c7c84); }
      if (A.where === 'ascent' && n === 45) D.haze(f, t, 150, 262, 0xa8b0bc, 0.34, 6);
    },
  });
})(globalThis.Diorama);
