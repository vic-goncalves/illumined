// Luke 4. One great dune, and beside a man on its crest a second shadow that nobody casts. A sea of cloud with the cities of the world
// standing up out of it in gold. The corner of the temple, sheer as a cliff. The synagogue at Nazareth, one disc of sun on the wall where he
// reads. The brow of the hill. Capernaum's quay at noon and sunset, a room behind a fishing net, a hill of mustard at sunrise.
// Its own: the devil is only ever a shadow, on sand, on cloud, on stone.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const { pick, fill, stone, shade, lamp } = D.luke;
  const num = (ref) => Number(ref.split(':')[1]);
  const inside = (n, a, b) => n >= a && n <= b;
  const placeOf = (n) => (n <= 4 || n === 13 ? 'dune' : n <= 8 ? 'clouds' : n <= 12 ? 'corner' : n === 14 || n >= 42 ? 'mustard' : n <= 28 ? 'reading' : n <= 30 ? 'brow' : n === 38 || n === 39 ? 'net' : 'quay');
  const own = (key, from, cloth) => { D.PEOPLE[key] = { ...D.PEOPLE[from], cloth }; };
  own('nazarethMinister', 'haran', [0xd8cce8, 0xa494bc, 0x6c6088]); own('nazarethVexed', 'cain', [0x9c9088, 0x6c6460, 0x484448]);
  own('nazarethMother', 'naomi', [0xd89ca0, 0xa86c78, 0x704858]); own('nazarethWidow', 'tamar', [0x7c7088, 0x564c64, 0x3a3448]); own('nazarethElijah', 'elijah', [0xd8b080, 0xa47c54, 0x6c5040]);
  const WHITE = [0xffffff, 0xd8d0c4];

  const SKIES = {
    sand: { cols: [0x3c6cb0, 0x74a0cc, 0xb8c8d0, 0xf4dcc0, 0xffecc8], amb: [1.04, 0.96, 0.92] },
    starlit: { cols: [0x0c1038, 0x182054, 0x303c78, 0x5c6090, 0x8c84a0], amb: [0.46, 0.46, 0.74] },
    amber: { cols: [0x544078, 0x9c6480, 0xe08c70, 0xfcbc74, 0xffdc94], amb: [0.94, 0.72, 0.68] },
    high: { cols: [0x1c3478, 0x4c60a0, 0x9c88b0, 0xf0b0a0, 0xffd8a0], amb: [0.92, 0.8, 0.82] },
    blaze: { cols: [0x4c3c80, 0xa06490, 0xf09080, 0xffc478, 0xffeca8], amb: [1.02, 0.86, 0.74] },
    clear: { cols: [0x2c6cb8, 0x64a4d8, 0xa4d0e4, 0xdcecec, 0xfcfcf0], amb: [1.06, 1.02, 1] },
    corner: { cols: [0x4c5490, 0x8c80a8, 0xd0a0a8, 0xf4c49c, 0xfce0ac], amb: [0.94, 0.84, 0.84] },
    corner2: { cols: [0x3c3868, 0x6c5484, 0xb07488, 0xe49c84, 0xf8c890], amb: [0.78, 0.66, 0.74] },
    spring: { cols: [0x4c94c8, 0x84bcd8, 0xbcdcd8, 0xece8c0, 0xfff4c8], amb: [1.06, 1.02, 0.9] },
    sunup: { cols: [0x5870a8, 0xa89cb0, 0xf0bc9c, 0xffdc94, 0xfff0b0], amb: [1.02, 0.9, 0.76] },
    hall: { cols: [0x20202c, 0x24242f, 0x282834, 0x2c2c38, 0x30303c], amb: [0.6, 0.54, 0.58] },
    wrath: { cols: [0x20202c, 0x24242f, 0x282834, 0x2c2c38, 0x30303c], amb: [0.66, 0.38, 0.4] },
    brow: { cols: [0x4c5470, 0x7c7c8c, 0xb0a49c, 0xe0c09c, 0xf4d8a4], amb: [0.86, 0.78, 0.76] },
    lake: { cols: [0x3484c0, 0x6cb0d4, 0xa8d4dc, 0xdcecdc, 0xfcf8e4], amb: [1.06, 1.02, 0.96] },
    fierce: { cols: [0x3c5470, 0x647c90, 0x8c9ca0, 0xb4b4a8, 0xd0c8b0], amb: [0.7, 0.72, 0.8] },
    sunset: { cols: [0x2c2458, 0x743c70, 0xd05c60, 0xfc9850, 0xffd080], amb: [0.84, 0.6, 0.6] },
    room: { cols: [0xf0c880, 0xf4d48c, 0xf8e09c, 0xfce8b0, 0xfff0c4], amb: [0.5, 0.42, 0.5] },
  };
  const skyOf = (n, v) => (n === 2 ? (Math.floor(v / 1.5) % 2 ? 'starlit' : 'sand') : n === 13 ? 'starlit' : n <= 4 ? (n === 1 ? 'sand' : 'amber') : n === 5 || n === 6 ? 'high' : n === 7 ? 'blaze' : n === 8 ? 'clear' : n <= 11 ? 'corner2' : n === 12 ? 'corner' : n === 14 ? 'spring'
    : n <= 27 ? 'hall' : n === 28 ? 'wrath' : n <= 30 ? 'brow' : inside(n, 33, 35) ? 'fierce' : n === 38 || n === 39 ? 'room' : n <= 37 ? 'lake' : n <= 41 ? 'sunset' : n <= 43 ? 'sunup' : 'spring');
  // a shadow of someone who isn't there, long and leaning, thrown on whatever is behind
  const cast2 = (P, x, y, k, skew, c, o) => { const Q = D.shapes({ put(a, b) { P.put(a + (y - b) * skew, b, c); }, glow() {}, shadow() {}, as: () => Q }); D.person(D.scaled(Q, x, y, k), x, y, { who: 'magdalene', dir: 1, wind: 0, ...o }); };

  // ---------------------------------------------------------------- the dune
  const PEAK = [292, 98], crestAt = (u) => [292 - 150 * u + 44 * Math.sin(u * 4.4), 98 + 172 * u];
  function paintDune(k) {
    const far = k.layer(560, 110), L = k.layer(480, 270), LIT = [0xfff0c8, 0xfcd8a0, 0xf4bc84, 0xe4a074, 0xcc8468], SH = [0xc88c84, 0xa46c7c, 0x845470, 0x684464, 0x4c3454];
    const farDune = (x, y, line, cols, seed) => { const d = y - line; return d < 0 ? null : pick(cols, clamp(d / 26, 0, 2.6) + (vnoise(x / 40, y / 8, seed) - 0.5) * 1.1 + (Math.sin(x / 34 + y / 9) > 0.5 ? 0.6 : 0), x, y); };
    fill(far, 0, 0, 560, 110, (x, y) => farDune(x, y, 52 + 16 * Math.sin(x / 62) + 7 * Math.sin(x / 23 + 1), [0xf4c8a4, 0xd8a098, 0xb48090, 0x907088], 4501) || farDune(x, y, 40 + 14 * Math.sin(x / 80 + 2), [0xe8c0b0, 0xccA0a4, 0xa8849c], 4502));
    fill(L, 0, 0, 480, 270, (x, y) => {
      const u = (y - 98) / 172, left = y > 98 + (292 - x) * 0.34 + 14 * Math.sin(x / 60), right = y > 98 + (x - 292) * 0.42 - 10 * Math.sin((x - 292) / 46);
      if (y < 98 || (x < 292 ? !left : !right)) return null;
      const cx = crestAt(u)[0], ripple = Math.sin((y * 1.5 + 12 * Math.sin(x / 38) + x * 0.22) / (1.2 + u * 2.2));
      if (x < cx) return pick(LIT, 0.5 + clamp((cx - x) / 190, 0, 1) * 1.5 + (ripple > 0.55 ? 0.7 : 0) + u * 0.5 + (cx - x < 3 ? -0.6 : 0) + (vnoise(x / 50, y / 16, 4503) - 0.5) * 0.8, x, y);
      return pick(SH, 1 + clamp(1 - (x - cx) / 230, 0, 1) * 1.7 + (ripple > 0.7 ? -0.6 : 0) + (vnoise(x / 60, y / 22, 4504) - 0.5) * 0.7, x, y);
    });
    return { far, L };
  }
  function dune(f, s, A, t, v, n) {
    const U = A.dune, P = f.at(1), two = { scale: 2 }, cast = {}, night = n === 13 || (n === 2 && Math.floor(v / 1.5) % 2);
    f.camera(0);
    if (night) { D.drawStars(f, t, A.stars, 1); D.moon(f, n === 2 ? 60 + (v % 1.5) * 220 : 92, 60, n === 2 ? 0.2 + (Math.floor(v / 3) % 5) * 0.2 : 0.3, 10); D.overcast(f); } else D.shine(f, n === 1 ? 84 : n === 2 ? 40 + (v % 1.5) * 220 : 70, n === 1 ? 62 : n === 2 ? 60 : 96, { r: 12, halo: 150 });
    f.layer(U.far, 0.1, { x: -40, y: 118 }); f.layer(U.L, 1);
    const at = (u) => { const [x, y] = crestAt(u); return [Math.round(x), Math.round(y) + 3]; };
    // the footprints he has left along the crest
    const [ux, uy] = at(n === 1 ? 0.2 + clamp(v / 9, 0, 1) * 0.3 : 0.56);
    for (let q = 0; q < 24; q++) { const [x, y] = crestAt(0.04 + q * 0.021); if (y < uy - 4) P.rect(x - 2 + (q % 2) * 3, y + 3, 2, 1, 0xa87474); }
    const z = n === 1 ? (v < 3 ? 1.25 : v < 6 ? 1.5 : 1.75) : 2;
    if (n === 1) { D.person(D.scaled(P, ux, uy, z), ux, uy, { who: 'jesus', dir: -1, pose: v < 9 ? 'walk' : 'stand', frame: t * 3, wind: Math.sin(t) }); f.light(ux, uy - 20, 50, 0.4, 1); }
    else {
      cast.alone = { ...two, person: 'jesus', x: ux, y: uy, dir: n === 13 ? -1 : 1, pose: n === 2 || n === 13 ? 'sit' : 'stand', look: n === 2 || (n === 3 && v < 2) ? 'down' : n === 13 ? 'up' : 'ahead', hand: n === 4 ? [7, -18] : n === 2 ? [3, -9] : null };
      f.light(ux, uy - 20, 70, 0.55, 1);
      const dev = s.track('duneShadow', n === 3 ? 1 : n === 4 && v < 3 ? 0.7 : n === 13 && v < 1.6 ? 1 : 0, 2);
      if (dev > 0.02) cast2(f.at(1, { reveal: dev, shadow: false }).as('tempter'), 306 + (n === 13 ? 60 : 0), 214, 4, 0.42, 0x3c2848, { dir: -1, hand: n === 3 && v > 1.4 ? [10, -8] : [4, -13] });
      if (n === 3 || n === 4) { const sx = ux + 34, sy = uy + 14, bread = n === 3 ? clamp((v - 3) / 1.6, 0, 1) * (0.75 + 0.25 * Math.sin(t * 2)) : 1 - clamp(v / 1.6, 0, 1); P.ellipse(sx, sy, 11, 6, (x, y) => (bread > bayer(x, y) ? pick([0xffe0a0, 0xe0a050, 0xa86838], 0.7 + (y - sy) / 6 + (Math.abs(x - sx + (y - sy)) % 6 < 1 ? 1 : 0), x, y) : pick([0xf4e0d0, 0xc4a4a4, 0x907888], 0.8 + (y - sy) / 6 + (x - sx) / 16, x, y))); }
    }
    D.drawCast(f, s, A.mem, cast, { alone: ux }, { wind: 0.5 });
    A.sand = !night;
  }

  // ---------------------------------------------------------------- the kingdoms, above the clouds
  const AU = [0xfff8c8, 0xffe08c, 0xf0b060, 0xc08050, 0x885850];
  function paintClouds(k) {
    const rows = [0, 1, 2].map((r) => { const L = k.layer(620, 90 + r * 20); const cols = [[0xfff0d4, 0xf8d4c0, 0xe0acb0, 0xb888a4], [0xffffff, 0xfce0cc, 0xe8b4b4, 0xb888a8, 0x8c6c98], [0xfff8f0, 0xf8d0c4, 0xd0a0b0, 0x9c78a0, 0x6c588c]][r];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 30 - r * 6; i++) { const step = 620 / (29 - r * 6), cx = i * step + (h2(i, j + r * 9 + 4511) - 0.5) * step, rad = (10 + r * 7) * (0.7 + h2(i, j + r * 9 + 4521) * 0.7), cy = 30 + r * 6 + j * (9 + r * 5) + (h2(i, j + r * 9 + 4531) - 0.5) * 12; for (let y = Math.floor(cy - rad); y < L.h && y < cy + rad; y++) for (let x = Math.floor(cx - rad * 1.5); x < cx + rad * 1.5; x++) { const dx = (x - cx) / rad / 1.5, dy = (y - cy) / rad, d = dx * dx + dy * dy * (1 + (vnoise(x / 6, y / 5, 4540) - 0.5) * 0.4); if (d > 1) continue; L.put(x, y, pick(cols, (1 + dx * 0.6 + dy * 0.75 - Math.sqrt(1 - d) * 0.4) * 1.5 - 0.3 + (vnoise(x / 5, y / 4, 4541) - 0.5) * 0.6, x, y)); } }
      for (let y = 60 + r * 20; y < L.h; y++) for (let x = 0; x < 620; x++) if (!L.mask[y * 620 + x]) L.put(x, y, pick(cols, 2 + (vnoise(x / 40, y / 6, 4542) - 0.5) * 2, x, y)); return L; });
    const city = (w, h, fn) => { const L = k.layer(w, h); fill(L, 0, 0, w, h, fn); return L; };
    const g = (x, y, e) => pick(AU, e + (vnoise(x / 4, y / 7, 4551) - 0.5) * 0.9, x, y);
    // a pyramid; a stepped tower; a temple on columns; walled towers; a lighthouse
    const cities = [
      city(120, 90, (x, y) => { for (const [cx, w, b] of [[44, 42, 90], [88, 30, 90]]) { const half = (y - (b - w * 1.6)) / 1.6; if (half > 0 && Math.abs(x - cx) < half) return g(x, y, (x > cx + half * 0.15 ? 2.6 : 0.6) + (y % 6 === 0 ? 0.6 : 0)); } return null; }),
      city(96, 110, (x, y) => { const st = Math.floor((110 - y) / 15), half = 44 - st * 6; if (st > 6 || Math.abs(x - 48) > half) return null; if (Math.abs(x - 48) < 4 && st < 6) return g(x, y, y % 3 === 0 ? 1.6 : 0.2); return g(x, y, (x > 48 + half * 0.4 ? 2.4 : 1) + (D.mod(110 - y, 15) > 13 ? -1 : D.mod(x, 9) < 2 ? 0.9 : 0)); }),
      city(130, 100, (x, y) => { const a = Math.abs(x - 65); if (y < 34) return a < (y - 10) * 2.4 ? g(x, y, (a > (y - 10) * 2.4 - 4 ? 0 : 1.6) + (x > 65 ? 0.6 : 0)) : null; if (a > 56) return null; if (y < 42) return g(x, y, 0.4 + (y > 39 ? 1.4 : 0)); return D.mod(x - 9, 16) < 9 ? g(x, y, 0.4 + D.mod(x - 9, 16) / 4) : y > 88 ? g(x, y, 1.4) : 0x885850; }),
      city(120, 110, (x, y) => { for (const [cx, w, top] of [[16, 11, 46], [42, 14, 18], [70, 10, 38], [96, 14, 8], [113, 7, 52]]) if (Math.abs(x - cx) < w) { if (y < top) return null; if (y < top + 5 && D.mod(x, 6) < 3) return null; const win = D.mod(x - cx, 8) === 2 && D.mod(y, 14) < 5; return win ? 0x885850 : g(x, y, 1 + (x - cx) / w * 1.2 + (D.mod(y, 7) < 1 ? 0.5 : 0)); } return y > 70 ? g(x, y, 1.6 + (D.mod(y, 7) < 1 ? 0.6 : 0)) : null; }),
      city(60, 120, (x, y) => { const st = y < 26 ? 5 : y < 60 ? 10 : 16, a = Math.abs(x - 30); if (y < 6) return a < 3 ? 0xfff8c8 : null; if (y < 14) return a < 2 + (y - 6) * 0.5 ? g(x, y, 0.4) : null; return a < st ? g(x, y, 1 + (x - 30) / st * 1.2 + (y === 26 || y === 60 ? -1 : 0)) : null; }),
    ];
    const crag = k.layer(210, 130); fill(crag, 0, 0, 210, 130, (x, y) => { const top = 30 + Math.abs(x - 100) ** 1.35 * 0.32 * (x > 100 ? 1.25 : 0.55) + (vnoise(x / 7, 1, 4561) - 0.5) * 9; if (y < Math.max(27, top)) return null; const d = y - top; return pick([0xf4c4a8, 0xac7c88, 0x745474, 0x4c3c60, 0x30284a], (d < 2 ? 0 : 1.4) + d / 60 + (vnoise((x + y * 0.4) / 9, y / 22, 4562) - 0.5) * 2.2 + (x > 104 ? 0.5 : 0), x, y); });
    return { rows, cities, crag };
  }
  const SEATS = [[0, 210, 150, 0], [1, 300, 142, 0], [4, 356, 146, 0], [2, 262, 186, 1], [3, 392, 182, 1]];
  function clouds(f, s, A, t, v, n) {
    const C = A.clouds, P = f.at(1), up = s.track('kingdoms', n === 5 && v < 0.8 ? 0 : n === 8 && v > 1 ? 0 : 1, n === 8 ? 3 : 2.6), X = 82, Y = 176;
    f.camera(0); D.shine(f, n === 8 ? 200 : 420, n === 8 ? 56 : 92, { r: 13, halo: 190 });
    f.layer(C.rows[0], 0.1, { x: -40 + Math.round(Math.sin(t * 0.08) * 14), y: 122 });
    for (const row of [0, 1]) {
      SEATS.forEach(([i, x, y, r], q) => { if (r !== row) return; const L = C.cities[i], rise = clamp(up * 1.8 - q * 0.18, 0, 1); f.layer(L, 0.3, { x: x - L.w / 2 + 10, y: y - L.h + 40 + Math.round((1 - D.smooth(rise)) * 110), clipBottom: y + 34 }); if (rise > 0.5) f.light(x, y - 16, 60, 0.5 * rise + (n === 6 ? 0.25 * Math.sin(t * 2 + q) : 0), 0.3); });
      f.layer(C.rows[row + 1], 0.3 + row * 0.3, { x: -60 + Math.round(Math.sin(t * 0.1 + row) * 16), y: row ? 176 : 150 });
    }
    const dev = s.track('cloudShadow', n >= 6 && !(n === 8 && v > 1.4) ? 1 : 0, 1.8);
    if (dev > 0.02) { cast2(f.at(1, { reveal: dev, shadow: false }).as('tempter'), 178, 262, 5, 0.12, 0x8c648c, { dir: n === 7 ? -1 : 1, hand: n === 6 ? [11, -17] : n === 7 ? [9, -9] : [4, -12] }); }
    f.layer(C.crag, 1, { x: X - 100, y: Y - 28 });
    f.light(X, Y - 20, 80, n === 8 ? 0.8 : 0.45, 1);
    D.drawCast(f, s, A.mem, { shown: { person: 'jesus', scale: 2, x: X, y: Y + 1, dir: n === 7 ? -1 : 1, look: n === 7 ? 'down' : n === 8 && v > 2 ? 'up' : 'ahead', hand: n === 8 ? (v < 2.4 ? [9, -16] : [5, -20]) : null } }, { shown: X }, { wind: 0.6 });
  }

  // ---------------------------------------------------------------- the corner of the temple
  function paintCorner(k) {
    const L = k.layer(480, 270), land = k.layer(560, 110), M = [0xfffaec, 0xf8e4cc, 0xe0c0b0, 0xb898a0, 0x8c7490, 0x645678, 0x443f60];
    D.paintLand(land, { top: 200, line: (x) => 212 + Math.sin(x / 50) * 3 - 8 * Math.exp(-(((x - 120) / 80) ** 2)), bottom: 300, seed: 4601, cols: (x, y) => (vnoise(x / 26, y / 7, 4602) > 0.55 ? [0xc8a89c, 0x9c8088, 0x74607c] : [0xa8a48c, 0x7c8080, 0x5c6474]) });
    D.paintVillage(land, { x0: 60, x1: 230, base: (x) => 26 + Math.sin(x / 30) * 3, cols: [0xf4d8c4, 0xc4a4a4, 0x947c90, 0x685c7c], rows: 3, seed: 4603, lit: 0.2 }); D.paintVillage(land, { x0: 200, x1: 300, base: () => 40, cols: [0xf4d8c4, 0xb898a0, 0x84708c, 0x5c5474], rows: 2, seed: 4604, lit: 0.3 });
    // two faces of one enormous wall, meeting in an edge that runs straight down out of the frame
    const E = 286;
    fill(L, 236, 92, 480, 270, (x, y) => {
      const right = x >= E, top = 122 + (right ? (x - E) * 0.16 : (E - x) * 0.36), leftEdge = 236 + (y - 122) * 0.0; if (x < leftEdge) return null;
      if (y < top) { if (y > top - 9 && right && D.mod(x - E, 14) < 8) return pick(M, 0.8 + (D.mod(x - E, 14) > 5 ? 1 : 0), x, y); return null; }
      const d = y - top, course = Math.floor(d / 17), w = right ? 38 : 22, xx = x + (course % 2) * w * 0.5, seam = D.mod(d, 17) < 1.4 || D.mod(xx, w) < 1.2;
      return pick(M, (right ? 1 : 3.3) + (d < 4 ? -1 : d < 7 ? 1.6 : 0) + (h2(Math.floor(xx / w), course) - 0.5) * 0.9 + (seam ? 1.1 : 0) + d / 190 + (vnoise(x / 7, y / 5, 4605) - 0.5) * 0.6 + (Math.abs(x - E) < 2 ? -1 : 0), x, y);
    });
    return { L, land };
  }
  function corner(f, s, A, t, v, n) {
    const C = A.corner, P = f.at(1), X = 296, Y = 125;
    f.camera(0); D.shine(f, 96, n === 12 ? 116 : 150, { r: 13, halo: 180 }); D.drift(f, t, A.bars, 0.05, 1.2, { x: -40, y: 70 });
    f.layer(A.dune.far, 0.05, { x: -40, y: 128, tint: [0.7, 0.72, 0.94] }); f.layer(C.land, 0.4, { x: -40, y: 186 });
    D.flock(f.at(0.6), t, 7, 206, 0x3c3050); D.flock(f.at(0.6), t + 20, 4, 226, 0x3c3050);
    f.layer(C.L, 1);
    const dev = s.track('stoneShadow', n <= 11 ? 1 : v < 1.4 ? 1 : 0, 2);
    if (dev > 0.02) cast2(f.at(1, { reveal: dev * 0.86, shadow: false }).as('tempter'), 408, 258, 4, -0.18, 0x6c587c, { dir: -1, hand: n === 9 ? [10, -10] : n === 10 ? [6, -22] : [9, -15] });
    // hands of light, under the edge he will not step over
    if (n === 11 || n === 10) { const k = s.track('hands', n === 11 ? 1 : 0.35, 2); for (let q = 0; q < 4; q++) { const Q = D.luke.gilt(f.at(1, { reveal: k * 0.8, shadow: false }).as('vision'), [1, 0.9, 0.7], 1), x = 160 + q * 26, y = 196 + (q % 2) * 12 + Math.round(Math.sin(t * 1.4 + q) * 2); D.person(D.scaled(Q, x, y, 1.4), x, y, { who: 'angel', dir: 1, look: 'up', hand: [8, -21] }); f.light(x, y - 20, 30, k * 0.6, 1); } }
    f.light(X, Y - 22, 70, 0.6, 1);
    D.drawCast(f, s, A.mem, { edge: { person: 'jesus', scale: 1.6, x: n === 12 && v > 2.4 ? 356 : X, feet: 1, y: undefined, dir: n === 12 && v > 0.6 ? 1 : -1, look: n === 9 ? 'down' : 'ahead', hand: n === 12 && v < 2.4 ? [7, -17] : null } }, { edge: X }, { feet: (x) => Math.round(124 + (x - 286) * 0.16), wind: 0.6 });
  }

  // ---------------------------------------------------------------- the synagogue at Nazareth
  const DISC = [312, 148, 62];
  function paintReading(k) {
    const L = k.layer(480, 270), front = k.layer(480, 270), C = [0xfff4d8, 0xf0d0a4, 0xc8a080, 0x9c7870, 0x745868, 0x524058, 0x382e48];
    const disc = (x, y) => Math.hypot((x - DISC[0]) / DISC[2], (y - DISC[1]) / (DISC[2] * 0.94));
    fill(L, 0, 0, 480, 270, (x, y) => {
      if (y < 206) {
        const d = disc(x, y), bar = Math.abs(x - DISC[0]) < 2 || Math.abs(y - DISC[1]) < 2 ? 1 : 0, lit = d < 1 ? (bar ? 0.6 : 1) : 0;
        return pick(C, 4 - lit * 3.2 + stone(x, y, 16, 34, 4701) * 0.9 + clamp((70 - y) / 70, 0, 1) - Math.max(0, 1 - Math.abs(d - 1) * 6) * 0.5 * (d > 1 ? 1 : 0) + (Math.abs(x - 312) / 420), x, y);
      }
      const p = (y - 206) / 64, plat = y < 218 && x > 176 && x < 420; if (plat) return pick(C, y < 209 ? 1.2 : 3 + stone(x, y, 9, 30, 4702) * 0.6, x, y);
      return pick(C, 3.4 + Math.abs(x - 300) / 260 + (D.mod((x - 300) / (1 + p) / 40 + 0.5, 1) < 0.03 || D.mod(Math.sqrt(p) * 4, 1) < 0.08 ? 0.8 : 0) + (h2(Math.floor((x - 300) / (1 + p) / 40 + 0.5), Math.floor(Math.sqrt(p) * 4)) - 0.5) * 0.7, x, y);
    });
    for (const [cx, w] of [[92, 24], [450, 30]]) fill(front, cx - w, 0, cx + w, 250, (x, y) => { const u = (x - cx) / (w * (y > 238 ? 1 : 0.8)); return Math.abs(u) > 1 ? null : pick(C, 4.2 - (cx < 200 ? u : -u) * 1.6 + Math.cos(u * 14) * 0.35 + (y > 238 && y < 241 ? -1 : 0), x, y); });
    return { L, front };
  }
  const SCROLL = (Q, x, y, d) => { Q.rect(x - 7, y - 7, 15, 9, 0xfcecc4); for (let i = 0; i < 3; i++) Q.rect(x - 5, y - 5 + i * 2, 11, 1, 0xa87c5c); for (const e of [-8, 8]) { Q.rect(x + e - 1, y - 10, 3, 15, 0xe4c48c); Q.rect(x + e, y - 12, 1, 19, 0x7c5038); } };
  const ROLLED = (Q, x, y) => { Q.rect(x - 3, y - 11, 6, 15, 0xf4dcac); Q.rect(x + 1, y - 11, 2, 15, 0xc8a474); Q.rect(x - 1, y - 13, 1, 19, 0x7c5038); };
  function reading(f, s, A, t, v, n) {
    const R = A.reading, P = f.at(1), two = { scale: 2 }, cast = {}, [cx, cy, cr] = DISC, sat = n >= 21 || (n === 20 && v > 3), X = 226;
    f.camera(0); D.overcast(f); f.layer(R.L, 1);
    f.light(cx, cy, 130, n === 28 ? 0.3 : 0.55, 1); f.light(X, 180, 80, n === 28 ? 0.3 : 0.6, 1);
    // figures the words call up, dark in the disc of sun on the wall
    const show = (key, on, draw) => { const k = s.track(key, on ? 1 : 0, 0.8); if (k > 0.02) { const base = f.at(1, { reveal: k, shadow: false }).as('vision'), Q = D.shapes({ put(x, y, c) { if (Math.hypot((x - cx) / cr, (y - cy) / (cr * 0.94)) < 0.98) base.put(x, y, c || 0x5c3c50); }, glow() {}, shadow() {}, as: () => Q }), S = shade(Q, 0x5c3c50); draw((x, o, z, y) => D.person(D.scaled(S, x, y || 196, z || 2.4), x, y || 196, { who: 'peter', dir: 1, ...o }), Q); } };
    const q18 = n === 18 ? Math.min(4, Math.floor(v / 2.2)) : -1, w = v % 2.2;
    show('poor', q18 === 0, (F) => { F(288, { hand: [8, -14], look: 'down' }); F(334, { dir: -1, who: 'jacob', hand: [8, -15] }); });
    show('broken', q18 === 1, (F) => { F(304, { who: 'joanna', pose: 'kneel', look: w > 1 ? 'up' : 'down', hand: [4, -14] }); F(340, { dir: -1, hand: [9, -13] }); });
    show('captive', q18 === 2, (F, Q) => { F(312, { hand: [9, w > 0.9 ? -22 : -13] }); const drop = clamp((w - 0.9) * 2, 0, 1); for (let i = 0; i < 9; i++) Q.ellipse(338 + i * 4, 166 + drop * 26 + i * (1 - drop), 2, 1.6); });
    show('blind', q18 === 3, (F) => F(312, { hand: w < 1 ? [3, -23] : [9, -18], look: w < 1 ? 'down' : 'up' }, 2.8));
    show('bruised', q18 === 4, (F) => F(312, { pose: w < 1 ? 'sit' : 'stand', look: w < 1 ? 'down' : 'up' }, 2.8));
    show('year', n === 19, (F, Q) => { const a = Math.sin(t * 5); Q.poly([[300, 150], [316, 146], [336, 132], [342, 136], [332, 152], [316, 158]]); Q.ellipse(338, 131, 4, 5); F(290, { hand: [8, -21] }); for (let i = 0; i < 4; i++) Q.line(348 + i * 2, 124 - i * 5 + a, 354 + i * 2, 116 - i * 6 + a, 0, 1); });
    show('doctor', n === 23, (F) => { F(290, { hand: [7, -16] }); F(332, { dir: -1, pose: 'sit' }); });
    show('widow', n === 25, (F, Q) => { F(326, { who: 'joanna', dir: -1, look: 'down', hold: 'jar' }); Q.line(280, 196, 286, 150, 0, 3); Q.line(286, 160, 270, 138, 0, 2); Q.line(286, 152, 298, 134, 0, 2); });
    show('sarepta', n === 26, (F) => { F(288, { who: 'elijah', hold: 'staff', hand: [8, -15] }); F(338, { who: 'joanna', dir: -1, hand: [9, -13] }); });
    show('naaman', n === 27, (F, Q) => { F(312, { hand: [7, -20], look: 'up' }, 2.8, 196 + Math.round(12 * Math.max(0, Math.sin(v * 1.6)))); Q.rect(250, 184, 124, 30); });
    cast.reader = { ...two, person: 'jesus', x: n === 15 ? 262 : n === 16 && v < 0.3 ? 140 : X, y: n === 16 && v < 1.6 ? 236 : 218, dir: 1, pose: sat ? 'sit' : 'stand', look: n === 17 || (n === 18 && v < 1) ? 'down' : 'ahead', ...(n >= 17 && n <= 19 ? { held: SCROLL, hand: n === 18 ? [9, -17] : [9, -15] } : n === 20 && v < 2 ? { held: ROLLED, hand: [9, -14] } : { hand: n === 21 ? [8, -13] : n === 23 || n === 24 ? [8, -14 - (Math.sin(t * 1.6) > 0 ? 1 : 0)] : n >= 25 && n <= 27 ? [9, -13] : null }) };
    if (n === 16) cast.reader.y = Math.round(s.track('bema', v < 1.6 ? 238 : 218, 1.4));
    if (n === 15) { cast.sabbath = cast.reader; delete cast.reader; }
    const min = n === 17 ? v < 2 : n === 20; if (n === 16 || n === 17 || n === 20) cast.nazarethMinister = { ...two, turban: WHITE, x: n === 20 && v > 2.4 ? 400 : 276, y: 219, dir: -1, ...(n === 16 || (n === 17 && v < 1) || (n === 20 && v > 1.6) ? { held: ROLLED } : { hand: [8, -13] }) };
    D.drawCast(f, s, A.mem, cast, { reader: 140, sabbath: 262, nazarethMinister: 276 }, { fade: 0.7, walk: () => ({ pace: 40, max: 2.6 }), wind: 0.2 });
    // the hearers, from behind, dark against the light
    const rage = n === 28;
    [[150, 246], [186, 240], [262, 246], [300, 240], [340, 246], [378, 240], [414, 248], [128, 264], [168, 266], [214, 262], [250, 268], [292, 264], [330, 268], [368, 264], [404, 268]].forEach(([x, y], i) => {
      const up = rage && v > 0.4 + (i % 5) * 0.3, dir = x < X + 20 ? 1 : -1, turn = (n === 22 || n === 15) && (i + Math.floor(t / 1.7)) % 4 === 0;
      const Q = f.at(1), S = D.shapes({ put(a, b, c) { Q.put(a, b, D.mixc(typeof c === 'function' ? 0x443850 : c, rage ? 0x3c1828 : 0x2c2438, 0.55)); }, glow() {}, shadow() {}, as: () => S });
      const z = 2, yy = y + (up ? 6 : 14); D.person(D.scaled(S, x, yy, z), x, yy, { who: D.FOLK[(i * 5) % 16], figure: 'crowd', dir: turn ? -dir : dir, pose: up ? 'stand' : 'sit', hand: up ? [7, -21 - (Math.sin(t * 6 + i) > 0 ? 2 : 0)] : n === 22 && turn ? [6, -17] : n === 21 || n === 20 ? null : null, blink: false });
    });
    f.layer(R.front, 1.05);
  }

  // ---------------------------------------------------------------- the brow of the hill
  const BROWLINE = (x) => 128 + 40 * D.smooth(clamp((180 - x) / 200, 0, 1)) * 0 + (x < 312 ? Math.sin(x / 40) * 2 : (x - 312) ** 1.6 * 0.35);
  function paintBrow(k) {
    const cliff = k.layer(480, 270), plain = k.layer(560, 130), far = k.layer(560, 70), town = k.layer(200, 80), R = [0xfcf0d4, 0xe4ccac, 0xc0a088, 0x94787c, 0x6c5868, 0x483f54];
    D.paintRange(far, { ridge: D.ridge(4801, 38, 18, 120, 0.4), cols: [0xc8c8c8, 0xa4a8b4, 0x8490a4, 0x6c7c98], grain: 28, seed: 4801 });
    fill(plain, 0, 0, 560, 130, (x, y) => { const p = (y + 6) / 136, u = (x - 300) / (0.2 + p), a = Math.floor(u / 90 + y / 60), b = Math.floor(Math.sqrt(p) * 9), q = h2(a, b), cols = q > 0.66 ? [0xe8d490, 0xc4a870, 0x988468] : q > 0.33 ? [0xb4c084, 0x889c70, 0x68806c] : [0xc8a888, 0x9c847c, 0x786c78]; return pick(cols, 0.6 + (D.mod(u / 90 + y / 60, 1) < 0.03 || D.mod(Math.sqrt(p) * 9, 1) < 0.1 ? 1.2 : 0) + (vnoise(x / 9, y / 2, 4802) - 0.5) * 1.2, x, y); });
    fill(cliff, 0, 90, 480, 270, (x, y) => {
      const top = BROWLINE(x), face = x > 300 + 20 * Math.sin(y / 23) * 0.5 - (y - 130) * 0.24 + (vnoise(y / 9, 1, 4803) - 0.5) * 14; if (y < top) return null; if (x > 312 + 8 * Math.sin(y / 17) - (y - 128) * 0.16 + (vnoise(y / 6, 3, 4804) - 0.5) * 12) return null;
      const d = y - top; if (d < 13 && !face) return pick([0xdce09c, 0xa8b468, 0x788c50, 0x546c48], 0.4 + d / 6 + (h2(x, y) > 0.8 ? 1 : 0), x, y);
      return pick(R, 1.2 + (300 - x) / 190 + (vnoise(x / 7, y / 30, 4805) - 0.5) * 2.2 + (D.mod(y + Math.sin(x / 24) * 5, 31) < 3 ? 1 : 0) + (d < 17 ? 1 : 0), x, y);
    });
    D.paintVillage(town, { x0: 0, x1: 170, base: (x) => 74 - x * 0.02, cols: [0xfff0d4, 0xdcc0a8, 0xac9090, 0x78687c], rows: 5, seed: 4806, lit: 0 });
    return { cliff, plain, far, town };
  }
  function brow(f, s, A, t, v, n) {
    const B = A.brow, P = f.at(1), go = n === 30, jx = go ? lerp(300, 150, clamp((v - 0.8) / 5, 0, 1)) : 288 + clamp(v / 4, 0, 1) * 12;
    f.camera(0); D.overcast(f); D.drift(f, t, A.cloud, 0.06, 3, { x: -60, y: 40, tint: [0.8, 0.76, 0.8] });
    f.layer(B.far, 0.05, { x: -40, y: 114 }); f.layer(B.plain, 0.15, { x: -40, y: 146 });
    D.flock(f.at(0.5), t, 6, 188, 0x5c5060);
    f.layer(B.town, 1, { x: -20, y: 58 }); f.layer(B.cliff, 1);
    D.drawCrowd(f, s, A.mem, 'mob', 24, (i) => {
      const base = go ? 118 + i * 7.4 : 292 - 18 - i * 6.6 - (i % 3) * 3, part = go ? (i % 2 ? 12 : -1) : (i % 4) * 3; const x = Math.round(base), y = Math.round(BROWLINE(x) + 4 + part);
      return { x, y, scale: 1.5, dir: go ? (x > jx ? -1 : 1) : 1, hand: go ? null : i < 6 ? [9, -15 - (Math.sin(t * 5 + i) > 0 ? 1 : 0)] : Math.sin(t * 4 + i * 1.7) > 0 ? [6, -21] : null, look: go && Math.abs(x - jx) < 24 ? 'down' : 'ahead' };
    }, { dur: n === 30 ? 1.6 : 3 });
    const y = Math.round(BROWLINE(jx) + 6), moving = go ? v > 0.8 && v < 5.8 : v < 4;
    D.person(D.scaled(P, Math.round(jx), y, 1.6), Math.round(jx), y, { who: 'jesus', dir: go && v > 0.6 ? -1 : 1, pose: moving ? 'walk' : 'stand', frame: t * 3.4, look: 'ahead', blink: t % 4 < 0.1 });
    f.light(jx, y - 22, 66, go ? 0.95 : 0.5, 1);
  }

  // ---------------------------------------------------------------- the quay at Capernaum
  function paintQuay(k) {
    const L = k.layer(480, 270), hills = k.layer(560, 80), B = [0xe8d4c4, 0xb09ca0, 0x7c7084, 0x5c5470, 0x423e5a, 0x2c2a44], W = [0xfffaec, 0xf4e0c4, 0xd8b8a0, 0xac8c8c, 0x7c687c];
    D.paintRange(hills, { ridge: (x) => 44 - 18 * Math.exp(-(((x - 150) / 70) ** 2)) - 26 * Math.exp(-(((x - 330) / 110) ** 2)) + Math.sin(x / 17) * 2, cols: [0xd0dcd4, 0xa4bcc4, 0x7c9cb4, 0x6080a0], grain: 28, seed: 4901, light: 1 });
    // the synagogue's steps and white columns close on the left, black basalt under foot, the lake beyond
    fill(L, 0, 0, 480, 270, (x, y) => {
      const quay = 206 + clamp((x - 330) / 60, 0, 1) * 0; if (y >= quay) { if (y < quay + 4) return pick(B, 0.4, x, y); const p = (y - quay) / 64, r = Math.floor(Math.sqrt(p) * 6), w = 26 + r * 11, xx = x + h2(r, 4902) * 50; return pick(B, 1.6 + (h2(Math.floor(xx / w), r + 4903) - 0.5) * 1.3 + (D.mod(xx, w) < 1.4 || Math.sqrt(p) * 6 - r < 0.1 ? 1.2 : 0), x, y); }
      if (x < 128 && y >= 182) { const st = Math.floor((y - 182) / 6), edge = 92 + st * 9; if (x < edge) return D.mod(y - 182, 6) < 1.5 ? W[0] : pick(W, 1.2 + D.mod(y - 182, 6) * 0.2 + (x > edge - 4 ? 1 : 0) + (h2(Math.floor((x + st * 11) / 24), st) - 0.5), x, y); }
      if (x < 100 && y < 44) return pick(W, (y < 36 ? 1.2 : y < 39 ? 0 : 2) + (y < 30 && D.mod(x, 18) < 9 && y > 14 ? 0.9 : 0) + (x > 95 ? -0.6 : 0), x, y);
      for (const cx of [14, 74]) { const d = x - cx, w = y < 52 || y > 176 ? 14 : 10; if (Math.abs(d) < w && y < 182 && y >= 44) return pick(W, 1.3 + d / w * 1.5 + (y > 52 && y < 176 ? Math.cos(d * 1.5) * 0.5 : -0.6), x, y); }
      if (x < 92 && y >= 44 && y < 182) { const door = x > 30 && x < 58 && y > 92; return door ? pick([0x54404c, 0x3c2e40, 0x2a2236], (y - 92) / 40, x, y) : pick(W, 2.7 + stone(x, y, 11, 20, 4904) * 0.7, x, y); }
      return null;
    });
    const mole = k.layer(200, 60); fill(mole, 0, 0, 200, 60, (x, y) => { const top = 20 + (vnoise(x / 6, 1, 4905) - 0.5) * 5 + clamp((30 - x) / 30, 0, 1) * 20; if (y < top || y > 46) return null; return pick(B, 0.8 + (y - top) / 12 + (vnoise(x / 7, y / 4, 4906) - 0.5) * 2, x, y); });
    return { L, hills, mole };
  }
  function quay(f, s, A, t, v, n) {
    const Q = A.quay, P = f.at(1), two = { scale: 2 }, cast = {}, eve = n >= 40, fierce = inside(n, 33, 35);
    f.camera(0);
    if (eve) D.shine(f, 322, 112, { r: 20, halo: 240, cols: [0xffeca0, 0xffa050] }); else if (fierce) D.overcast(f); else D.shine(f, 392, 56, { r: 11, halo: 150 });
    if (!eve) D.drift(f, t, A.cloud, 0.06, 1.6, { x: -80, y: 62 });
    f.layer(Q.hills, 0.05, { x: -40, y: 88 });
    D.drawSea(f, t, 158, eve ? [0xfff0b0, 0xf8a868, 0xb86878, 0x5c4478] : fierce ? [0xe0ecec, 0x8ca8b4, 0x5c7c94, 0x3c5c78] : [0xf4fcf4, 0x7cc4cc, 0x3c8cac, 0x2c6890], fierce ? 1.2 : 0.4);
    if (eve) for (let y = 160; y < 206; y++) { const w = 6 + (y - 158) * 0.5; for (let x = -w; x < w; x++) if (vnoise((x + 90) / 5, y / 1.1 - t * 1.4, 4910) > 0.5) P.glow(322 + x, y, [1, 0.86, 0.5], 1); }
    f.layer(Q.mole, 1, { x: 300, y: 174 });
    const boats = A.boat; if (!eve) { const by = 184 + Math.round(Math.sin(t)); f.layer(boats.back, 1, { x: 210, y: by - boats.deck }); f.layer(boats.front, 1, { x: 210, y: by - boats.deck }); }
    D.flock(P, t, 6, 98, eve ? 0x54305c : 0x5c7484);
    f.layer(Q.L, 1);
    const J = eve ? (n === 40 ? [170, 214, 262, 310][Math.min(3, Math.floor(v / 2.6))] : 300) : 118;
    cast.qjesus = { ...two, person: 'jesus', x: J, y: eve ? 240 : 236, dir: 1, hand: n === 35 ? [9, -18] : n === 40 && v % 2.6 > 1 ? [9, -13] : n === 41 ? [7, -19] : n === 31 || n === 32 ? [8, -15 - (Math.sin(t * 1.5) > 0 ? 2 : 0)] : null };
    f.light(J, 206, 80, 0.6, 1);
    if (n >= 33 && n <= 36) {
      const calm = n === 36 || (n === 35 && v > 4), thrown = n === 35 && v > 1.2 && v <= 4;
      cast.nazarethVexed = { ...two, x: n === 33 ? 262 : 226 + (n === 34 && !calm ? Math.round(Math.sin(t * 9)) * 2 : 0), y: 242, dir: -1, pose: thrown ? 'lie' : 'stand', hand: calm ? [4, -14] : n === 33 ? [6, -23] : [9, -17], look: calm ? 'up' : 'ahead', smile: calm };
      f.light(230, 214, 60, 0.4, 1);
      const out = n === 35 ? clamp((v - 1.6) / 2.6, 0, 1) : 0; if (out > 0 && out < 1) { const S = f.at(1, { reveal: 1 - out, shadow: false }).as('tempter'); cast2(S, 226 + Math.round(out * 150), 236 - Math.round(out * 60), 3 + out, 0.5, 0x2c2440, { dir: 1, hand: [8, -20] }); }
    }
    if (!eve) D.drawCrowd(f, s, A.mem, 'hearers', 14, (i) => { const wide = inside(n, 33, 35), x = [176, 192, 214, 248, 270, 290, 318, 338, 366, 388, 410, 432, 302, 354][i] + (wide ? (i < 3 ? -18 : 34) : 0), y = [226, 246, 232, 250, 228, 244, 232, 252, 226, 246, 234, 250, 258, 238][i]; if (x > 462) return null; if (n === 37) { const go = v > 1 + (i % 7) * 0.3; return { x: go ? (i % 2 ? 380 + i * 5 : 180 + i * 9) : x, y, scale: 2, dir: go ? 1 : -1, hand: go && i % 3 === 0 ? [8, -18] : null }; } return { x, y, scale: 2, dir: n === 36 && (i + Math.floor(t / 1.8)) % 3 === 0 ? 1 : -1, look: n === 34 && i % 2 ? 'down' : 'ahead', hand: n === 32 && (i + Math.floor(t)) % 5 === 0 ? [4, -20] : n === 36 && i % 3 === 0 ? [6, -16] : null }; }, { dur: 1.6 });
    else {
      const sick = [[196, 246, 'lie'], [240, 240, 'sit'], [288, 246, 'kneel'], [336, 242, 'sit'], [376, 250, 'lie'], [412, 240, 'sit']];
      sick.forEach(([x, y, pose], i) => { const well = n === 41 || (n === 40 && i < 4 && v > i * 2.6 + 1.6); if (pose === 'lie' && !well) P.rect(x - 32, y - 1, 62, 3, 0x9c5c50); cast[`sick${i}`] = { ...two, person: D.FOLK[(i * 7 + 2) % 16], x, y, dir: -1, pose: well ? 'stand' : pose, look: well ? 'up' : 'down', smile: well, hand: well ? [7, -18] : null }; });
      D.drawCrowd(f, s, A.mem, 'bearers', 8, (i) => ({ x: v < 0.3 && n === 40 ? 470 : [140, 192, 224, 266, 316, 392, 426, 446][i], y: [226, 230, 224, 228, 224, 230, 226, 232, 252, 258, 260][i], scale: 2, dir: -1, hand: i % 4 === 0 ? [7, -15] : null }), { dur: 4 });
      if (n === 41) for (let q = 0; q < 3; q++) { const u = clamp((v - q * 0.8) / 4, 0, 1); if (u > 0 && u < 1) cast2(f.at(1, { reveal: 1 - u, shadow: false }).as('tempter'), 250 + q * 60 + Math.round(u * 60), 234 - Math.round(u * 80), 2.4, 0.5, 0x3c2448, { dir: 1, hand: [8, -21] }); }
    }
    D.drawCast(f, s, A.mem, cast, { qjesus: J, nazarethVexed: 300, sick0: 196, sick1: 240, sick2: 288, sick3: 336, sick4: 376, sick5: 412 }, { fade: 0.6, walk: () => ({ pace: 44, max: 1.4 }) });
  }

  // ---------------------------------------------------------------- Simon's room, behind the net
  function paintNet(k) {
    const L = k.layer(480, 270), C = [0xfce0b0, 0xd8a884, 0xa87c74, 0x7c5c68, 0x5a4458, 0x3e3048, 0x2a2238], open = (x, y) => x > 214 && x < 398 && y > 58 && y < 176;
    fill(L, 0, 0, 480, 270, (x, y) => {
      if (open(x, y)) return null;
      if (y > 206) { const p = (y - 206) / 64, sx = (x - 306) / (1 + p * 0.9) + 306 - p * 60, lit = sx > 214 && sx < 398, net = Math.abs(D.mod(sx + p * 60, 15) - 7.5) < 0.9 || Math.abs(D.mod(sx - p * 60, 15) - 7.5) < 0.9; return pick(C, (lit ? (net ? 3 : 0.8) : 3.6) + (vnoise(x / 24, y / 4, 5001) - 0.5) * 1.1, x, y); }
      const e = x > 206 && x < 406 && y > 50 && y < 184; if (e) return pick([0xe8b880, 0xb07c58, 0x7c5448], 0.6 + (y > 175 ? -0.4 : 0.6) + (vnoise(x / 9, y / 9, 5002) - 0.5), x, y);
      if (y < 34) return pick([0x8c5c4c, 0x5c3c40, 0x3c2a38, 0x2a1e2e], 1.4 + (D.mod(x, 58) < 14 ? -0.9 : 0.6) + (vnoise(x / 3, y / 8, 5003) - 0.5), x, y);
      return pick(C, 3.5 + stone(x, y, 15, 24, 5004) + Math.abs(x - 306) / 300, x, y);
    });
    const net = k.layer(230, 150); for (let y = 0; y < 150; y++) for (let x = 0; x < 230; x++) { const sag = 8 * Math.sin(x / 230 * Math.PI) + 5 * Math.sin(x / 31), yy = y - sag; if (yy < 0 || yy > 122 + 6 * Math.sin(x / 17)) continue; const a = Math.abs(D.mod(x + yy, 11) - 5.5) < 0.6, b = Math.abs(D.mod(x - yy + 500, 11) - 5.5) < 0.6; if (a || b || yy < 2) net.put(x, y, a && b ? 0xd8a070 : 0x7c5048); else if (yy > 119) net.put(x, y, 0xa87050); }
    for (let i = 0; i < 12; i++) net.ellipse(10 + i * 19, 9 + 8 * Math.sin((10 + i * 19) / 230 * Math.PI) + 5 * Math.sin((10 + i * 19) / 31), 4, 3, (x, y) => (y < 14 ? 0xf0c080 : 0xa87048));
    return { L, net };
  }
  function net(f, s, A, t, v, n) {
    const N = A.net, P = f.at(1), two = { scale: 2 }, cast = {}, well = n === 39 && v > 1.8;
    f.camera(0); D.shine(f, 322, 112, { r: 14, halo: 190 }); f.layer(A.quay.hills, 0.05, { x: -40, y: 92, tint: [1, 0.8, 0.66] });
    { const Q = f.at(0); for (let y = 150; y < 177; y++) for (let x = 212; x < 400; x++) Q.put(x, y, vnoise(x / 9, y / 1.2 - t * 0.6, 5010) > 0.56 ? 0xffe8a0 : 0xd89868); }
    f.layer(N.L, 1); f.layer(N.net, 1, { x: 192 + Math.round(Math.sin(t * 0.8) * 1.4), y: 46 });
    P.rect(120, 226, 92, 5, 0x9c6848); P.rect(120, 231, 4, 12, 0x64443c); P.rect(208, 231, 4, 12, 0x64443c); P.rect(122, 220, 88, 7, 0xe8d4c0); P.rect(122, 225, 88, 2, 0xb89c98); P.rect(124, 216, 16, 6, 0xf8ecdc);
    if (!well) cast.nmil = { ...two, person: 'nazarethMother', old: true, x: 164, y: 222, dir: 1, pose: 'lie' }; else cast.nup = { ...two, person: 'nazarethMother', old: true, x: v > 5 ? 292 : v > 3.4 ? 240 : 196, y: 244, dir: 1, smile: true, ...(v > 4 ? { held: (Q, x, y) => { Q.ellipse(x, y - 1, 8, 3, 0xb87c50); for (const d of [-4, 0, 4]) Q.ellipse(x + d, y - 4, 3, 2, 0xf4c880); } } : {}) };
    cast.njesus = { ...two, person: 'jesus', x: n === 38 ? 272 : 230, y: 240, dir: v > 4.4 && n === 39 ? 1 : -1, look: n === 39 && v < 1.8 ? 'down' : 'ahead', hand: n === 39 && v < 2.6 ? [9, -13] : null };
    cast.nsimon = { ...two, person: 'peter', x: n === 38 ? 308 : 324, y: 246, dir: -1, hand: n === 38 && v > 0.8 ? [9, -13] : null, smile: well }; cast.nandrew = { ...two, person: 'andrew', x: 354, y: 238, dir: -1, look: well ? 'ahead' : 'down' };
    f.warmColor = [1, 0.8, 0.5]; f.light(300, 214, 150, 0.85, 1); f.light(168, 214, 70, n === 39 ? 0.9 : 0.5, 1);
    D.drawCast(f, s, A.mem, cast, { nmil: 164, nup: 170, njesus: 272, nsimon: 308, nandrew: 354 }, { fade: 0.8, walk: () => ({ pace: 36, max: 2 }), wind: 0.3 });
  }

  // ---------------------------------------------------------------- a hill of mustard
  const MUST = (x) => 214 - 62 * D.smooth(clamp((x - 90) / 300, 0, 1)) + Math.sin(x / 33) * 2.5;
  function paintMustard(k) {
    const far = k.layer(560, 90), mid = k.layer(560, 90), L = k.layer(560, 160), near = k.layer(560, 70), Y = [0xfffcb0, 0xfff060, 0xf0cc30, 0xc89c28], G = [0xd0dc78, 0x94b850, 0x648c44, 0x44683c];
    D.paintRange(far, { ridge: D.ridge(5101, 42, 24, 110, 0.4), cols: [0xd0dce4, 0xa8bcd0, 0x84a0c0, 0x6c88ac], grain: 28, seed: 5101 });
    fill(mid, 0, 0, 560, 90, (x, y) => { const h = 40 + 12 * Math.sin(x / 66) + 4 * Math.sin(x / 21), lake = 54; if (y < h && y < lake) return null; if (y >= lake && x < 330 + 30 * Math.sin(y / 9)) return pick([0xf4fcf4, 0xa0d4dc, 0x64a8c4], 0.8 + (vnoise(x / 20, y / 1.2, 5102) - 0.5) * 2, x, y); return pick([0xc8dca0, 0x98bc8c, 0x6c9880, 0x507c70], 0.6 + (y - h) / 16 + (vnoise(x / 16, y / 5, 5103) - 0.5) * 1.4, x, y); });
    fill(L, 0, 0, 560, 160, (x, y0) => { const y = y0 + 120, d = y - MUST(x - 40); if (d < 0) return null; const p = d / 100, bloom = vnoise(x / (6 + p * 20), y / (3 + p * 6), 5104), path = D.trail(x, y, MUST(x - 40) + 26 + 12 * Math.sin(x / 60), 3 + p * 4, [0xf4e0b0, 0xc8a87c], 5105); if (path) return path; const spot = h2(x, y); if (spot < 0.36 + (bloom - 0.45) * 1.3) return pick(Y, 0.4 + h2(y, x) * 1.6 + (d < 3 ? -0.4 : 0) + p * 0.6, x, y); return pick(G, 0.8 + p * 1.6 + spot * 0.8, x, y); });
    for (let i = 0; i < 900; i++) { const x = h2(i, 5106) * 560, dip = 30 + 16 * Math.sin(x / 90 + 1), tall = 12 + h2(i, 5107) * 22, y = 70; near.line(x, y, x + (h2(i, 5108) - 0.5) * 6, y - (70 - dip) - tall * 0.4, G[1 + (i % 3)], 1); for (let q = 0; q < 5; q++) { const a = x + (h2(i, 5110 + q) - 0.5) * 9, b = dip + 2 - tall * 0.4 + h2(i, 5120 + q) * 12; near.rect(a, b, 2, 2, Y[(i + q) % 3]); near.put(a + 1, b + 1, Y[2]); } }
    return { far, mid, L, near, tree: D.paintPlant(k, 'oak', 5130, 0.8, [0xe0e898, 0xa8c060, 0x78984c, 0x507440, 0x385838]) };
  }
  function mustard(f, s, A, t, v, n) {
    const M = A.mustard, P = f.at(1), cast = {}, dawn = n === 42 || n === 43;
    f.camera(0); D.shine(f, dawn ? 316 : 120, dawn ? 92 : 62, { r: dawn ? 17 : 11, halo: dawn ? 230 : 150 }); if (!dawn) D.drift(f, t, A.cloud, 0.07, 1.6, { x: -80, y: 46 });
    f.layer(M.far, 0.1, { x: -40, y: 90 }); f.layer(M.mid, 0.2, { x: -40, y: 112 }); D.flock(P, t, 6, 80, 0x74809c);
    f.layer(M.L, 1, { x: -40, y: 120 }); D.place(f, M.tree, 412, MUST(412) + 6);
    const lane = (x) => Math.round(MUST(x) + 27 + 12 * Math.sin((x + 40) / 60)), hx = n === 14 ? 286 : n === 42 ? 356 : n === 43 ? 342 : 236;
    cast.mjesus = { person: 'jesus', scale: 1.8, x: n === 14 && v < 0.3 ? 412 : n === 44 && v < 0.3 ? 330 : hx, dir: n === 43 ? 1 : -1, pose: n === 42 && v < 2.6 ? 'kneel' : 'stand', look: n === 42 && v < 2.6 ? 'up' : 'ahead', hand: n === 43 && v > 1 ? [9, -18] : n === 42 && v < 2.6 ? [6, -16] : n === 44 ? [7, -15] : null };
    f.light(hx, lane(hx) - 24, 70, 0.6, 1);
    D.drawCrowd(f, s, A.mem, 'seekers', 20, (i) => { if (n === 14) { const x = 30 + i * 10; return v > 0.8 + (i % 6) * 0.3 ? { x: x + (i % 3) * 4, y: lane(x) + (i % 3) * 5 - 4, scale: 1.2, dir: 1, hand: i % 5 === 0 ? [7, -19] : null } : { x: 10 + i * 4, y: lane(20) + (i % 3) * 4, scale: 1.2, dir: 1 }; } if (n === 44) { const x = 60 + i * 7.6; return { x, y: lane(x) + (i % 3) * 6 - 4, scale: 1.4, dir: 1, pose: i % 3 ? 'sit' : 'stand' }; } const x = n === 42 && v < 1.6 ? 20 + i * 6 : 316 - i * 9; return { x, y: lane(x) + (i % 3) * 6 - 5, scale: 1.5, dir: 1, hand: n === 42 && v > 4 && i < 5 ? [9, -14] : n === 43 && i < 4 ? [4, -14] : null }; }, { dur: 3.6 });
    D.drawCast(f, s, A.mem, cast, { mjesus: n === 14 ? 412 : 356 }, { feet: (x) => lane(x), walk: () => ({ pace: 32, max: 5 }) });
    f.layer(M.near, 1.1, { x: -40 + Math.round(Math.sin(t * 0.9) * 1.6), y: 212 });
  }

  D.scene({
    id: 'nazareth',
    textArea: 'top',
    verses: {
      '4:1': 'Jesus walks alone down the crest of one great dune.',
      '4:2': 'Suns and moons go over him, day after night after day; he sits, and grows thin and hungry.',
      '4:3': 'A shadow with no one to cast it stretches over the sand and points at a stone, and the stone looks like bread.',
      '4:4': 'He lifts a hand, and it is only a stone.',
      '4:5': 'Above a sea of cloud, on a crag: all at once the cities of the world rise up, gold, through the white.',
      '4:6': 'A huge shadow on the cloud opens its arm over them, and they glitter.',
      '4:7': 'The shadow turns to him and points at the ground: only kneel.',
      '4:8': 'He sends it away. The shadow goes, the cities sink, and there is clean blue sky.',
      '4:9': 'The corner of the temple, higher than the birds. A shadow on the stone points down over the edge.',
      '4:10': 'It lifts its hand to heaven, quoting.',
      '4:11': 'It shows him angels of light down in the air, with their hands held out.',
      '4:12': 'He says no, and turns, and walks back from the edge.',
      '4:13': 'Night on the dune. The shadow draws off over the sand, for a while; he looks up at the stars.',
      '4:14': 'Galilee in spring, yellow with mustard. He comes down the hill, and people run to meet him.',
      '4:15': 'In a dim synagogue he teaches, and heads turn to each other.',
      '4:16': 'Nazareth. He walks up through the people he grew up with, to where the sun falls in a round on the wall.',
      '4:17': 'The minister hands him a scroll, and he opens it.',
      '4:18': 'He reads, and shadows act it in the round of sun: the poor, the broken-hearted, a chain that falls, eyes that open, a man who gets up.',
      '4:19': 'A trumpet for the year of the Lord.',
      '4:20': 'He rolls the scroll, gives it back, and sits down. Nobody looks at anything else.',
      '4:21': 'He holds out a hand to them: today.',
      '4:22': 'They whisper to one another along the benches.',
      '4:23': 'In the round of sun, a doctor and a sick man.',
      '4:24': 'He looks from face to face.',
      '4:25': 'A widow with an empty jar, by a tree without a leaf.',
      '4:26': 'Elijah comes to her, a stranger, and no one else.',
      '4:27': 'Naaman, a Syrian, goes down into the river and comes up clean.',
      '4:28': 'They are on their feet, row after row, fists up, and the room goes red.',
      '4:29': 'They push him up to the brow of the hill, where the ground stops.',
      '4:30': 'He turns, and walks back through the middle of them.',
      '4:31': 'Capernaum, blue and bright. He teaches from the steps of the synagogue, on the quay.',
      '4:32': 'People put a hand to their heads at the way he speaks.',
      '4:33': 'A man bursts out of the crowd, crying aloud, and the lake goes grey.',
      '4:34': 'He shakes, and points at Jesus; the people back away.',
      '4:35': 'Jesus stretches out his hand. The man is thrown down, a shadow flies off over the water, and he gets up unhurt.',
      '4:36': 'The sun comes back, and everyone talks at once.',
      '4:37': 'They run off along the shore to tell it.',
      '4:38': 'Gold light through a fishing net. Simon points to his wife’s mother, lying sick.',
      '4:39': 'He bends over her. She gets up, and before long she is carrying round the bread.',
      '4:40': 'Sunset on the quay. The whole town has brought its sick, and he goes to every one.',
      '4:41': 'Shadows fly up out of people, and he will not let them speak.',
      '4:42': 'Daybreak on the yellow hill. He is praying alone, and the people come up the path and find him.',
      '4:43': 'He points on, over the hills, to the other towns.',
      '4:44': 'He sits them down along the path in the sun, and teaches as he goes.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 5201, [0xffffff, 0xfcf4ec, 0xe4e4e8, 0xc4d0dc], 0.4);
      const bars = k.layer(900, 80); D.paintCloud(bars, 'bars', 5202, [0xfce0c0, 0xe8b0a8, 0xb88ca4, 0x8c7098], 0.45);
      return { mem: {}, cloud, bars, dune: paintDune(k), clouds: paintClouds(k), corner: paintCorner(k), reading: paintReading(k), brow: paintBrow(k), quay: paintQuay(k), net: paintNet(k), mustard: paintMustard(k), boat: D.paintBoat(k, 84, true), stars: D.makeStars(190, 520, 170) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n, v), { dune: 160, clouds: 160, corner: 170, reading: 200, brow: 140, quay: 156, net: 150, mustard: 140 }[where], n === 2 ? 0.9 : 2);
      f.haze = where === 'reading' || where === 'net' ? 0.12 : 0.09; f.wash = 0.45;
      ({ dune, clouds, corner, reading, brow, quay, net, mustard })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'dune' && A.sand) for (let i = 0; i < 60; i++) { const u = D.mod(h2(i, 5211) + t * 0.16, 1), [x, y] = crestAt(h2(i, 5212) * 0.9); f.blend(x + u * 90, y - 3 - Math.sin(u * 2) * 12 - h2(i, 5213) * 5, 0xffe4b4, 0.8 * (1 - u)); }
      if (A.where === 'reading') { // the slanting beam that makes the round
        const [cx, cy, r] = DISC; for (let y = 0; y < 200; y++) { const u = y / cy, mid = lerp(cx - 190, cx, u), half = r * (0.66 + 0.34 * u); for (let x = Math.round(mid - half); x < mid + half; x++) if (0.3 * (n === 28 ? 0.4 : 1) * (1 - Math.abs(x - mid) / half * 0.5) > bayer(x, y)) f.add(x, y, 0.07, 0.055, 0.03); }
        for (let i = 0; i < 30; i++) { const u = D.mod(h2(i, 5221) + t * 0.02, 1); f.add(lerp(cx - 190, cx, u) + (h2(i, 5222) - 0.5) * 80, u * cy, 0.24, 0.2, 0.12); }
      }
      if (A.where === 'net') D.haze(f, t, 176, 230, 0xffd898, 0.08, 2);
      if (A.where === 'mustard') for (let i = 0; i < 20; i++) { const u = D.mod(h2(i, 5231) + t * 0.05, 1); f.blend(h2(i, 5232) * 480 + u * 60, 230 - u * 70, 0xfff080, 0.8); }
    },
  });
})(globalThis.Diorama);
