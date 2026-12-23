// Luke 9:1-36. A threshing floor on a hilltop with six roads fanning out from it to the edge of the world. A black round chamber where
// Herod sits up, and the smoke of a brazier takes the shape of everyone they say this might be. One steep meadow, filled to its top edge
// with people sitting in rings, and bread going round them like light. Giant cedars, with a bright glade between two trunks for a stage.
// A snow summit at night, and the one light on it. Its own: light handed on, and at last the place it comes from.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const { pick, fill, stone, gilt } = D.luke;
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n <= 6 ? 'roads' : n <= 9 ? 'smoke' : n <= 17 ? 'meadow' : n <= 27 ? 'cedars' : 'summit');
  const own = (key, from, cloth) => { D.PEOPLE[key] = { ...D.PEOPLE[from], cloth }; };
  own('radianceHerod', 'haran', [0xf4b050, 0xb46c38, 0x743c34]); own('radianceMoses', 'moses', [0xfff4d8, 0xf0dcb0, 0xc8a880]); own('radianceElijah', 'elijah', [0xfff0d0, 0xe8cca0, 0xb89478]);
  own('radianceBearer', 'gideon', [0xc8a078, 0x94705c, 0x604a48]); own('radianceMiser', 'laban', [0xd86c58, 0x9c4048, 0x64283c]); own('radianceGiver', 'joanna', [0x9cc8c0, 0x649494, 0x44646c]);
  const AU = [0xf4d070, 0xc89038], WHITE = [0xffffff, 0xd8d0c4];
  const TWELVE = ['peter', 'andrew', 'james', 'john', 'philip', 'bartholomew', 'matthew', 'thomas', 'jamesless', 'thaddaeus', 'zealot', 'judas'];

  const SKIES = {
    first: { cols: [0x24407c, 0x5c74a4, 0xb0a0b0, 0xf8c49c, 0xffe8b0], amb: [0.84, 0.78, 0.82] },
    up: { cols: [0x3c7cbc, 0x78b0d0, 0xbcd4d4, 0xf8e8c0, 0xfff8d4], amb: [1.04, 0.98, 0.88] },
    smoke: { cols: [0x0c0c1c, 0x101022, 0x141428, 0x18182e, 0x1c1c34], amb: [0.6, 0.5, 0.64] },
    noon: { cols: [0x4898cc, 0x7cbcdc, 0xb4dce0, 0xe4f0d8, 0xfcfce4], amb: [1.06, 1.04, 0.94] },
    late: { cols: [0x54609c, 0xa08cac, 0xeca894, 0xffcc78, 0xffeaa0], amb: [1.06, 0.88, 0.68] },
    wood: { cols: [0xd8e8a0, 0xe4f0b0, 0xf0f8c4, 0xf8fcd8, 0xfffff0], amb: [0.8, 0.86, 0.74] },
    grim: { cols: [0x6c3c44, 0x945048, 0xbc6c50, 0xdc9060, 0xf0b478], amb: [0.62, 0.5, 0.54] },
    glory: { cols: [0xf8ecb4, 0xfff4c8, 0xfff8d8, 0xfffce8, 0xffffff], amb: [1.04, 1, 0.84] },
    peak: { cols: [0x081030, 0x101c4c, 0x203468, 0x44588c, 0x8480a4], amb: [0.42, 0.5, 0.82] },
    shine: { cols: [0x101844, 0x243470, 0x54609c, 0xa498b8, 0xf4d8c0], amb: [0.6, 0.64, 0.9] },
    after: { cols: [0x24407c, 0x5c78ac, 0xa8a8c0, 0xecc0ac, 0xffe4b8], amb: [0.78, 0.78, 0.92] },
  };
  const skyOf = (n) => (n <= 3 ? 'first' : n <= 6 ? 'up' : n <= 9 ? 'smoke' : n <= 11 ? 'noon' : n <= 17 ? 'late' : n === 22 || n === 25 ? 'grim' : n === 26 ? 'glory' : n <= 27 ? 'wood' : n === 28 ? 'peak' : n <= 35 ? 'shine' : 'after');
  const along = (R, u) => { const p = clamp(u, 0, 0.9999) * (R.length - 1), i = Math.floor(p), k = p - i, g = (q) => R[clamp(q, 0, R.length - 1)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    return [0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * k + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * k * k + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * k ** 3)); };

  // ---------------------------------------------------------------- the roads
  const SKYROW = 116, RAYS = [
    [[150, 212], [96, 196], [70, 176], [24, 160], [-10, 152]], [[184, 204], [150, 180], [158, 160], [112, 142], [92, 128]], [[222, 200], [214, 176], [226, 156], [200, 138], [196, 123]],
    [[262, 200], [276, 176], [260, 156], [292, 138], [286, 123]], [[298, 204], [338, 182], [326, 160], [378, 144], [392, 128]], [[332, 212], [392, 198], [410, 176], [462, 162], [492, 154]],
  ];
  const HAMLETS = [[34, 162], [104, 137], [198, 126], [288, 126], [386, 133], [450, 163]];
  function paintRoads(k) {
    const far = k.layer(560, 90), plain = k.layer(480, 154), top = k.layer(480, 80);
    D.paintRange(far, { ridge: (x) => D.ridge(11001, 58, 20, 70, 0.5)(x) - 26 * Math.exp(-(((x - 290) / 60) ** 2)), cols: [0xf4c8b8, 0xc49cb0, 0x9480a4, 0x706894], foot: 0xf8d8bc, grain: 24, seed: 11001, light: 1 });
    fill(plain, 0, 0, 480, 154, (x, y0) => {
      const y = y0 + SKYROW, p = y0 / 110, w = vnoise(x / (12 + p * 60), y / (3 + p * 16), 11002), river = Math.abs(x - (330 + 80 * Math.sin(y / 9) * (0.3 + p) - p * 120)) < 1 + p * 9;
      if (river) return pick([0xfff4d0, 0xb8d4dc, 0x7ca8c4], (vnoise(x / 9, y, 11003) - 0.3) * 3, x, y);
      return pick(w > 0.6 ? [0xf0e48c, 0xc8b864, 0x98904c, 0x6c6c48] : w > 0.42 ? [0xc8dc80, 0x94b45c, 0x6c904c, 0x4c6c44] : [0x9cc480, 0x6c9c64, 0x4c7c58, 0x38604c], 1.2 + p * 0.9 + (vnoise(x / (3 + p * 9), y / 2.4, 11004) - 0.5) * 1.8, x, y);
    });
    for (const R of RAYS) for (let i = 0; i < 1500; i++) { const [x, y] = along(R, i / 1500), w = 0.4 + clamp((y - SKYROW) / 96, 0, 1) * 4; for (let d = -w * 1.7; d <= w * 1.7; d++) plain.put(x + d, y - SKYROW, d < -w ? 0xfff8dc : d > w ? 0xc0a07c : 0xf4deb0); }
    HAMLETS.forEach(([x, y], i) => D.paintVillage(plain, { x0: x - 15, x1: x + 15, base: () => y - SKYROW + 4, cols: [0xfff4dc, 0xe0c4b0, 0xac9098, 0x786880], rows: 2, seed: 11010 + i, lit: 0 }));
    // the hilltop, trodden round and flat, with an edge of stones
    fill(top, 0, 0, 480, 80, (x, y0) => {
      const y = y0 + 190, d = Math.hypot((x - 240) / 156, (y - 236) / 36), hill = 206 + ((x - 240) / 150) ** 2 * 11 + (vnoise(x / 9, 1, 11005) - 0.5) * 4; if (y < hill && d > 1) return null;
      if (d < 0.93) return pick([0xffecbc, 0xf4d090, 0xd8a868, 0xac7c58], 0.7 + d * 0.6 + Math.sin(d * 34 + vnoise(x / 20, y / 6, 11006) * 5) * 0.5 + (h2(x, y) > 0.95 ? -1 : 0), x, y);
      if (d < 1.04) return pick([0xfff4e4, 0xd0c0b8, 0x948890, 0x605c70], 0.6 + h2(Math.floor(Math.atan2(y - 236, x - 240) * 26), 7) * 1.6 + (d - 0.93) * 10, x, y);
      return pick([0xe4ec94, 0xa8c060, 0x708c48, 0x486840], 1 + (y - hill) / 40 + (h2(x, y) > 0.8 ? -0.8 : 0) + (vnoise(x / 12, y / 5, 11007) - 0.5) * 1.4, x, y);
    });
    return { far, plain, top };
  }
  function roads(f, s, A, t, v, n) {
    const R = A.roads, P = f.at(1), cast = {}, J = 240, ring = (i) => { const a = Math.PI * (0.62 + 1.76 * (i / 11)); return [Math.round(J + Math.cos(a + Math.PI) * -112), Math.round(236 - Math.sin(a) * 21)]; };
    f.camera(0); D.shine(f, 290, n <= 3 ? Math.round(s.track('dawnUp', n === 1 ? 104 : n === 2 ? 97 : 90, 4)) : 66, { r: 12, halo: 210 });
    f.layer(R.far, 0.05, { x: -40, y: 32 }); f.layer(R.plain, 1, { y: SKYROW }); D.flock(P, t, 6, 60, 0x7c7494);
    // the day running out along the roads ahead of them
    const run = s.track('runlight', n === 1 ? 0 : n === 2 ? 0.75 : 1, 5); if (n >= 2) RAYS.forEach((r) => { for (let i = 0; i < 26; i++) { const u = i / 26; if (u > run) break; const [x, y] = along(r, u), z = clamp((y - SKYROW) / 90, 0, 1); if (Math.sin(u * 30 - t * 2.4) > 0.55) for (let d = 0; d < 1 + z * 4; d++) P.glow(x + d, y, [1, 0.94, 0.66], 1.2); } });
    HAMLETS.forEach(([x, y], i) => { const on = n === 6 ? clamp(v - 1 - i * 0.7, 0, 1) : n === 4 && i === 1 ? clamp(v - 1.6, 0, 1) : n === 2 ? clamp(v - 3 - i * 0.2, 0, 1) * 0.5 : 0; if (on) f.light(x, y - 4, 30, on * 1.1, 1); });
    const pair = (r, u, back) => { for (const q of [0, 1]) { const [x, y] = along(RAYS[r], clamp(u - q * 0.03, 0, 1)), z = 5 + clamp((y - SKYROW) / 96, 0, 1) * 23, w = Math.max(1, Math.round(z * 0.12)), who = TWELVE[r * 2 + q], c = D.PEOPLE[who].cloth, st = Math.floor(t * 4 + r + q) % 2, xx = Math.round(x + q * w * 3), yy = Math.round(y); P.rect(xx - w + st, yy - z * 0.3, 1, z * 0.3, 0x8c5c48); P.rect(xx + w - st, yy - z * 0.3, 1, z * 0.3, 0x8c5c48); P.rect(xx - w, yy - z * 0.76, w * 2 + 1, z * 0.5, c[1]); P.rect(xx + w, yy - z * 0.76, 1, z * 0.5, c[0]); P.rect(xx - w + 1, yy - z, Math.max(1, w * 2 - 1), z * 0.26, 0xb87c5c); P.rect(xx - w + 1, yy - z - 1, Math.max(1, w * 2 - 1), 1, 0x3c2828); } const [lx, ly] = along(RAYS[r], u); f.light(lx, ly - 8, 14 + (ly - SKYROW) * 0.2, 0.8, 1); void back; };
    f.layer(R.top, 1, { y: 190 }); f.light(J, 214, 110, 0.35, 1);
    if (n <= 3) {
      cast.rjesus = { person: 'jesus', scale: 1.7, x: J, y: 240, dir: n === 1 ? (v % 4 < 2 ? 1 : -1) : 1, hand: n === 1 ? [8, -18] : n === 2 ? [9, -19] : [8, -14] };
      TWELVE.forEach((who, i) => { const [x, y] = ring(i), k = n === 1 ? clamp((v - 0.8 - i * 0.28) / 0.6, 0, 1) : n === 2 ? 1 : 0.4; cast[`r${who}`] = { person: who, scale: 1.7, x, y, dir: n === 2 ? (x < J ? -1 : 1) : x < J ? 1 : -1, look: n === 3 && v > 0.6 ? 'down' : k > 0.3 && k < 1 ? 'up' : 'ahead', hold: n < 3 && i % 3 === 0 && n !== 1 ? 'staff' : undefined, hand: n === 1 && k > 0.4 ? [6, -16] : n === 3 && v > 0.6 && v < 3 ? [7, -9] : null }; if (k > 0) f.light(x, y - 20, 26, k * (n === 1 ? 0.95 : 0.45), 1); });
      if (n === 3) { const drop = (i) => clamp((v - 0.8 - i * 0.18) * 1.6, 0, 1); for (let i = 0; i < 6; i++) if (drop(i) > 0) { const y = 250 - (1 - drop(i)) * 16; P.line(192 + i * 6, y + (i % 3), 226 + i * 5, y - 3 + (i % 2) * 4, i % 2 ? 0xc09060 : 0x8c6048, 2); } for (let i = 0; i < 4; i++) if (drop(i + 5) > 0) { const x = 268 + i * 13, y = 252 - (1 - drop(i + 5)) * 16; P.ellipse(x, y - 3, 6, 4, [0xd86c54, 0x7c98bc, 0xc89460, 0xe0b878][i]); P.ellipse(x - 1, y - 5, 3, 1.4, 0xf8dcb8); } }
    } else {
      cast.rjesus = { person: 'jesus', scale: 1.7, x: J, y: 240, dir: n === 5 ? 1 : -1, look: 'ahead', hand: n === 6 ? null : [8, -15] };
      RAYS.forEach((r, i) => { const u = n === 4 ? (i === 1 ? lerp(0.1, 0.9, clamp(v / 5, 0, 1)) : 0.06 + i * 0.012 + clamp(v / 9, 0, 1) * 0.25) : n === 5 ? (i === 4 ? 0.88 - clamp((v - 2) / 5, 0, 1) * 0.22 : 0.4 + i * 0.02) : lerp(0.3, 0.92, clamp((v + 1) / 9, 0, 1)); pair(i, u); });
      if (n === 5 && v > 1) for (let i = 0; i < 9; i++) { const u = D.mod(v * 0.5 + i / 9, 1), [x, y] = along(RAYS[4], 0.86); P.rect(x - 7 + h2(i, 11021) * 14, y - u * 9, 2, 1, 0xf8e4bc); }
    }
    D.drawCast(f, s, A.mem, cast, { rjesus: J, ...Object.fromEntries(TWELVE.map((w, i) => [`r${w}`, ring(i)[0]])) }, { fade: 0.9, wind: 0.8 });
  }

  // ---------------------------------------------------------------- what Herod sees in the smoke
  function paintSmoke(k) {
    const L = k.layer(480, 270), C = [0xf4a468, 0xb86850, 0x7c4048, 0x4c2c40, 0x302038, 0x1e172c, 0x121020];
    fill(L, 0, 0, 480, 270, (x, y) => {
      const a = Math.abs(x - 240); if (y > 212) { const d = Math.hypot((x - 240) / 190, (y - 236) / 46), r = Math.floor(d * 7), q = Math.floor((Math.atan2(y - 236, x - 240) + 3.142) * (6 + r)); return pick(C, 1 + d * 2.6 + ((r + q) % 2 ? 0.8 : 0) + (D.mod(d * 7, 1) < 0.08 ? 0.8 : 0), x, y); }
      const u = Math.asin(clamp((x - 240) / 262, -1, 1)) * 4.6, m = D.mod(u, 1), rib = m < 0.16, rise = 70 + a * a / 900; // a round wall of tall blind arches
      if (y < rise) return pick(C, 4.6 + (D.mod(u * 2, 1) < 0.08 ? -0.6 : 0) + (rise - y) / 60 + (y > rise - 5 ? -1.6 : 0), x, y);
      const ar = y < rise + 34 ? Math.hypot((m - 0.58) / 0.36, (y - rise - 34) / 24) : Math.abs(m - 0.58) / 0.36; if (!rib && ar < 1) return pick(C, 5 + a / 240 + (vnoise(x / 20, y / 30, 11101) - 0.5), x, y);
      return pick(C, 2.6 + a / 170 + stone(x, y, 12, 20, 11102) * 0.7 + (rib ? -0.6 + Math.abs(m - 0.08) * 8 : 0), x, y);
    });
    return L;
  }
  function smoke(f, s, A, t, v, n) {
    const P = f.at(1), BX = 262, two = { scale: 2 }; f.camera(0); D.overcast(f); f.layer(A.smoke, 1);
    const glow = 0.95 + 0.06 * Math.sin(t * 6) * Math.sin(t * 2.1); f.light(BX, 196, 210, 0.95 * glow, 1);
    // the smoke stands up out of the fire, and is somebody
    const apparition = (key, on, x, who, o, z) => { const k = s.track(key, on ? 1 : 0, 1.4); if (k <= 0.02) return; const base = f.at(1, { reveal: k, shadow: false }).as('vision'), W = D.shapes({ put(a, b, c) { const up = (186 - b) / 90; base.put(a + Math.round(Math.sin(b / 9 + t * 1.6) * (1 + up * 1.6)), b, c); }, glow(a, b, c, kk) { const up = (186 - b) / 90; if (up < 0.28 && bayer(Math.round(a), Math.round(b)) > up * 3.4) return; base.glow(a + Math.round(Math.sin(b / 9 + t * 1.6) * (1 + up * 1.6)), b, c, kk); }, shadow() {}, as: () => W }); D.person(D.scaled(gilt(W, [0.92, 0.78, 0.72], 0.92), x, 186, z || 3.6), x, 186, { who, dir: -1, ...o }); };
    apparition('smJohn', n === 7 && v > 1.4, BX, 'baptist', { hand: [9, -19] }); apparition('smElias', n === 8, BX - 34, 'elijah', { hold: 'staff', hand: [8, -14] }, 3.2); apparition('smProphet', n === 8 && v > 2, BX + 44, 'moses', { hand: [7, -20], look: 'up' }, 3.2);
    apparition('smWho', n === 9 && v > 2, BX, 'jesus', { look: 'ahead', hand: [6, -13] });
    P.poly([[BX - 24, 196], [BX + 24, 196], [BX + 15, 210], [BX - 15, 210]], 0xa86040); P.rect(BX - 25, 194, 51, 3, 0xf0a868); P.line(BX - 14, 210, BX - 22, 232, 0x84483c, 3); P.line(BX + 14, 210, BX + 22, 232, 0x84483c, 3); P.line(BX, 210, BX, 236, 0xb86c48, 3);
    for (let i = 0; i < 5; i++) D.fire(P, t + i * 2, BX - 16 + i * 8, 195, 4, 9 + (i % 2) * 5, 1);
    D.place(f, A.throne, 96, 246); D.person(D.scaled(P, 110, 182, 2), 110, 182, { who: 'radianceHerod', turban: AU, dir: 1, pose: 'sit', look: n === 9 && v < 2 ? 'down' : 'up', hand: n === 7 ? [4, -20] : n === 8 ? [5, -14] : v > 2.6 ? [9, -17] : [4, -10], blink: t % 4 < 0.1 }); f.light(116, 170, 60, 0.5, 1);
    const cast = {}; [['smA', 'nahor', 356, 240], ['smB', 'lot', 384, 248], ['smC', 'laban', 412, 240]].forEach(([key, who, x, y], i) => { cast[key] = { ...two, person: who, x: n === 9 ? x + 26 : x, y, dir: n === 7 && i === 1 ? 1 : -1, look: 'up', hand: n === 7 && i === 0 ? [7, -17] : n === 8 && i > 0 && v > (i - 1) * 2 ? [8, -19] : null }; });
    D.drawCast(f, s, A.mem, cast, { smA: 356, smB: 384, smC: 412 }, { fade: 0.8 }); f.light(384, 214, 60, 0.4, 1);
  }

  // ---------------------------------------------------------------- the meadow
  const RINGS = []; for (let r = 0; r < 8; r++) { const m = 9 - Math.floor(r * 0.7), p = r / 7; for (let i = 0; i < m; i++) RINGS.push({ x: 240 + (i - (m - 1) / 2 + (r % 2 ? 0.25 : -0.12)) * (52 + p * 38) + (h2(i, r + 11201) - 0.5) * 12, y: 66 + Math.pow(p, 1.25) * 132 + (h2(i, r + 11202) - 0.5) * 6, z: 0.5 + p * 0.95, r, i }); }
  function paintMeadow(k) {
    const L = k.layer(480, 236), G = [0xf4f8a0, 0xc4dc68, 0x90b84c, 0x649444, 0x446c3f];
    fill(L, 0, 0, 480, 236, (x, y0) => { const y = y0 + 34, top = 52 - 14 * Math.exp(-(((x - 150) / 130) ** 2)) + 8 * Math.sin(x / 90); if (y < top) return null; const p = clamp((y - 48) / 200, 0, 1), roll = Math.sin(y / (9 + p * 12) + Math.sin(x / 70) * 1.7 + x / 160); const fl = h2(x, y) > 0.985 - (vnoise(x / 30, y / 9, 11203) > 0.6 ? 0.05 : 0); if (fl) return h2(y, x) > 0.5 ? 0xfff8e0 : 0xf8d868; return pick(G, 1.3 + roll * 0.7 + p * 0.6 + (x - 300) / 700 + (vnoise(x / (3 + p * 8), y / (2 + p * 3), 11204) - 0.5) * 1.5, x, y); });
    return { L, tree: D.paintPlant(k, 'oak', 11205, 0.7, [0xf4f0a0, 0xc0d060, 0x84a448, 0x547c40, 0x385c3c]), bush: D.paintPlant(k, 'broom', 11206, 0.7) };
  }
  const BASK = (P, x, y, full) => { if (full) for (let i = 0; i < 5; i++) P.ellipse(x - 6 + i * 3, y - 11 - (i % 2) * 3, 3, 2.2, i % 2 ? 0xf8d08c : 0xd8984c); for (let j = 0; j < 9; j++) { const w = 6 + j * 0.35 * (j < 5 ? 1 : 0.8); for (let i = -w; i <= w; i++) P.put(x + i, y - 9 + j, (Math.floor((i + 20) / 2) + Math.floor(j / 2)) % 2 ? 0xc89458 : 0x8c5c40); } P.rect(x - 7, y - 10, 15, 1, 0xf0c888); };
  function meadow(f, s, A, t, v, n) {
    const M = A.meadow, P = f.at(1), cast = {}, two = { scale: 2 }, J = 236, late = n >= 12;
    f.camera(0); D.shine(f, late ? 408 : 330, late ? 44 : 26, { r: late ? 14 : 9, halo: late ? 240 : 130 }); f.layer(M.L, 1, { y: 34 }); D.windGrass(P, t, [0, 480, 66, 264], [0xfcfcb0, 0xa8c858], { count: 170, seed: 11207 }); D.place(f, M.tree, 66 + Math.round(Math.sin(t * 0.8)), 56); D.place(f, M.tree, 440, 74);
    const come = s.track('come', n >= 11 ? 1 : 0, 4), sit = s.track('sitting', n >= 15 || (n === 14 && v > 2.4) ? 1 : n === 14 ? 0.35 : 0, 4), given = n === 16 ? clamp((v - 2.4) / 7, 0, 1) : n >= 17 ? 1 : 0;
    if (come > 0.02) RINGS.forEach((g, q) => {
      const N = 13, near = Math.hypot((g.x - J) / 300, (g.y - 214) / 150), got = clamp((given * 1.25 - near) * 6, 0, 1);
      if (got > 0) { f.light(g.x, g.y, 20 + g.z * 24, got * (n === 17 ? 0.4 : 0.75), 1); }
      for (let i = 0; i < N; i++) {
        if (h2(i, q + 11211) > come * 1.05) continue; const a = (i / N) * 6.283, hx = (h2(i, q + 11212) - 0.5) * 66, hy = (h2(i, q + 11213) - 0.5) * 18, k2 = D.smooth(clamp(sit * 1.5 - h2(i, q) * 0.5, 0, 1)), x = Math.round(g.x + lerp(hx, Math.cos(a) * 17 * g.z, k2) + (1 - come) * (g.x < 240 ? -60 : 60)), y = Math.round(g.y + lerp(hy, Math.sin(a) * 6.4 * g.z, k2)), H = (k2 > 0.8 ? 7 : 11) * g.z, w = g.z > 0.9 ? 3 : 2, c = D.PEOPLE[D.FOLK[(i * 3 + q) % 16]].cloth || [0xd0a080, 0xa07860, 0x705048];
        if (late) P.rect(x - H * 0.9, y, H * 0.9, 1, 0x5c7c40); P.rect(x, y - H * 0.7, w, H * 0.7 + 1, c[1]); P.rect(x + w - 1, y - H * 0.7, 1, H * 0.7, c[0]); P.rect(x, y - H, w, Math.max(2, H * 0.3), 0xb87c5c); P.rect(x, y - H - (g.z > 0.8 ? 1 : 0), w, 1, 0x3c2828);
        if (got > 0.5 && (i + Math.floor(t * 0.8 + q)) % 3 === 0) P.glow(x + (Math.cos(a) > 0 ? -1 : w), y - H * 0.5, [1, 0.86, 0.5], 1.2);
      }
    });
    f.light(J, 206, 80, n === 16 ? 0.9 : 0.5, 1);
    cast.mjesus = { ...two, person: 'jesus', x: J, y: 244, dir: n === 11 ? -1 : 1, look: n === 16 && v < 2.6 ? 'up' : 'ahead', ...(n === 16 ? { held: (Q, x, y) => { const br = v > 2.6 ? 4 : 0; Q.ellipse(x - br, y - 1, 5 - br * 0.4, 3, 0xe0a458); Q.ellipse(x + br, y - 1, 5 - br * 0.4, 3, 0xf8d494); }, hand: v < 2.6 ? [7, -18] : [8, -13] } : { hand: n === 11 ? [9, -14] : n === 13 ? [8, -15] : n === 14 ? [9, -18] : null }) };
    const spots = [[274, 246], [294, 236], [312, 250], [372, 238], [186, 238], [168, 252], [146, 240], [392, 252], [86, 250], [414, 238], [64, 238], [350, 254]];
    TWELVE.forEach((who, i) => {
      const [x, y] = spots[i], serve = n === 16 && v > 3.4, back = n === 17; let e = { ...two, person: who, x, y, dir: x < J ? 1 : -1, hand: null };
      if (n === 10) e = { ...e, x: v < 0.5 ? x + (x < J ? -90 : 90) : x, hand: (i + Math.floor(v * 0.9)) % 4 === 0 && v > 2 ? [8, -18] : null }; if (n === 12 && i < 3) e.hand = i === 0 ? [9, -14] : i === 1 ? [5, -21] : null;
      if (n === 13 && i === 0) { e.held = (Q, a, b) => { BASK(Q, a, b + 4, false); for (let q = 0; q < 5; q++) Q.ellipse(a - 6 + q * 3, b - 6 - (q % 2) * 2, 2.4, 1.8, 0xf0c078); for (const q of [-3, 3]) { Q.ellipse(a + q, b - 11, 4, 1.4, 0xb8d0dc); Q.rect(a + q + 4, b - 12, 2, 3, 0x7ca0b4); } }; e.hand = [8, -13]; } if (n === 13 && i > 0 && i < 4) e.look = 'down';
      if (n === 14 || n === 15) e.dir = x < J ? -1 : 1, e.hand = n === 14 ? [9, -17] : null; if (serve) { e.dir = x < J ? -1 : 1; e.y = y; e.held = (Q, a, b) => { Q.ellipse(a, b, 5, 3, 0xe0a458); Q.ellipse(a - 1, b - 1, 3, 1.4, 0xf8d494); }; e.hand = [9, -14]; } if (back) { e.held = (Q, a, b) => BASK(Q, a, b + 5, v > 0.6 + i * 0.25); e.hand = [6, -13]; e.dir = x < J ? 1 : -1; e.smile = true; }
      cast[`m${who}`] = e;
    });
    if (n === 11) [['nahor', 208, 'kneel'], ['naomi', 184, 'sit']].forEach(([who, x, pose], i) => { const w = v > 2 + i * 1.6; cast[`ms${i}`] = { ...two, person: who, x, y: 256, dir: 1, pose: w ? 'stand' : pose, look: w ? 'up' : 'down', smile: w }; f.light(x, 230, 50, w ? 0.7 : 0, 1); });
    D.drawCast(f, s, A.mem, cast, { mjesus: J, ms0: 208, ms1: 184, ...Object.fromEntries(TWELVE.map((w, i) => [`m${w}`, spots[i][0] + (spots[i][0] < J ? -90 : 90)])) }, { fade: 0.7, walk: () => ({ pace: 40, max: 3 }), wind: 0.8 });
  }

  // ---------------------------------------------------------------- the cedars
  function paintCedars(k) {
    const back = k.layer(480, 270), L = k.layer(480, 270), front = k.layer(480, 270), B = [0xf0b080, 0xb87454, 0x84503f, 0x5c3838, 0x3c2830, 0x241b26], G = [0xe8f090, 0xb0cc5c, 0x78a048, 0x4c743c, 0x305038, 0x203830];
    for (let i = 0; i < 16; i++) { const x = 130 + i * 21 + h2(i, 11301) * 9, w = 3 + h2(i, 11302) * 4; fill(back, x - w, 0, x + w, 200, (px, py) => pick([0xd8d898, 0xb4bc80, 0x94a070], 0.6 + (px - x) / w * 0.9 + (vnoise(px, py / 9, 11303) - 0.5), px, py)); }
    for (let c = 0; c < 60; c++) { const cx = h2(c, 11304) * 480, cy = h2(c, 11305) * 66 - 6, r = 14 + h2(c, 11306) * 18; for (let i = 0; i < 130; i++) { const a = h2(i, c + 11307) * 6.283, q = Math.sqrt(h2(i, c + 11367)) * r; back.rect(cx + Math.cos(a) * q * 1.7, cy + Math.sin(a) * q * 0.5, 3, 1, pick([0xe4f0a0, 0xc0d880, 0x9cbc68], h2(i, c) * 2.4, i, c)); } }
    fill(L, 0, 190, 480, 270, (x, y) => { const top = 198 + 4 * Math.sin(x / 40); if (y < top) return null; const d = Math.hypot((x - 280) / 130, (y - 208) / 34), lit = d + (vnoise(x / 15, y / 5, 11308) - 0.5) * 0.7 < 1; return pick(lit ? G : G.slice(1), lit ? 0.6 + d : 1.8 + (vnoise(x / 11, y / 4, 11309) - 0.5) * 1.5 + (h2(x, y) > 0.86 ? -1 : 0), x, y); });
    const giant = (Q, cx, w, foot, seed, dark) => { for (let y = 0; y < foot + 14; y++) { const flare = Math.max(0, 1 - (foot - y) / 74) ** 2.2, half = w * (1 + flare * 1.15) + Math.sin(y / 34 + seed) * 2; for (let x = -half; x <= half; x++) { const u = x / half, root = foot - 10 * Math.abs(Math.sin(u * 7 + seed)) + 14 * (1 - Math.abs(u)); if (y > root) continue; const g = vnoise((u * w) / 5 + seed * 9, y / 60, 11310), rib = Math.sin(u * 15 + vnoise(u * 4, y / 40, seed) * 5) * 0.8; Q.put(cx + x, y, pick(B, 1.6 + dark + (cx < 240 ? -u : u) * 1.7 + rib + (g - 0.5) * 1.8 + (y < 70 ? (70 - y) / 60 : 0), Math.round(cx + x), y)); } } };
    giant(L, 176, 24, 214, 1, 0.3); giant(L, 398, 27, 216, 2, 0.4); giant(front, -6, 50, 252, 3, 1.2); giant(front, 478, 44, 248, 4, 1.3);
    // boughs laid out flat, one above another, across the top
    for (let c = 0; c < 16; c++) { const left = c % 2, x0 = left ? 0 : 480, y0 = 12 + Math.floor(c / 2) * 10 + h2(c, 11311) * 8, len = 100 + h2(c, 11312) * 130; for (let i = 0; i < 900; i++) { const u = h2(i, c + 11313), x = x0 + (left ? 1 : -1) * u * len, y = y0 + u * 9 + (h2(i, c + 11340) - 0.3) * 13 * (1 - u * 0.5); L.rect(x, y, 4, 1, pick([0x94b058, 0x5c843f, 0x3c603a, 0x284434], 1 + (y - y0 - u * 9) / 7 + h2(i, 5), i, c)); } }
    return { back, L, front, fern: D.paintPlant(k, 'broom', 11314, 0.9, [0xd0e880, 0x90b850, 0x5c8c44, 0x3c643c]) };
  }
  function cedars(f, s, A, t, v, n) {
    const C = A.cedars, P = f.at(1), two = { scale: 2 }, cast = {}, X = 286, grim = n === 22 || n === 25;
    f.camera(0); D.overcast(f); f.layer(C.back, 1, { tint: grim ? [0.8, 0.5, 0.42] : n === 26 ? [1.3, 1.24, 1.1] : undefined }); f.light(X, 180, 120, grim ? 0.3 : 0.75, 1); f.layer(C.L, 1);
    D.place(f, C.fern, 226, 216); D.place(f, C.fern, 352, 214);
    // the glade between the trunks, where what he says is seen
    const seen = (key, on, draw) => { const k = s.track(key, on ? 1 : 0, 0.9); if (k > 0.02) draw(f.at(1, { reveal: k }), k); }, by = (Q, x, y, z, o) => D.person(D.scaled(Q, Math.round(x), y, z), Math.round(x), y, { figure: 'crowd', blink: (t + x * 0.1) % 4 < 0.1, ...o });
    seen('gladeA', n === 19, (Q) => { [['baptist', 246, 0], ['elijah', 288, 1.6], ['moses', 330, 3.2]].forEach(([who, x, at]) => { const k = clamp(v - 0.5 - at, 0, 1); if (k > 0) { const S = gilt(f.at(1, { reveal: k * (n === 19 ? 1 : 0), shadow: false }).as('vision'), [1, 1, 0.8], 1.05); D.person(D.scaled(S, x, 206, 1.7), x, 206, { who, dir: -1, hand: [7, -17] }); } }); void Q; });
    seen('gladeB', n === 22, (Q) => { const rise = clamp((v - 5) / 2, 0, 1); [[252, 1], [322, -1], [340, -1]].forEach(([x, d], i) => by(Q, x + (i ? rise * 26 : -rise * 26), 210 + i * 2, 1.6, { who: ['haran', 'eli', 'terah'][i], turban: WHITE, dir: rise > 0.2 ? -d : d, hand: rise ? null : [9, -18] })); by(Q, 286, 212, 1.6, { who: 'jesus', dir: 1, pose: v > 3 && v < 5.4 ? 'kneel' : 'stand', look: v < 5.4 ? 'down' : 'up' }); if (rise > 0) f.light(286, 190, 130, rise * 1.1, 1); });
    seen('gladeC', n === 23, (Q) => { const x = lerp(236, 306, clamp((v - 1.4) / 7, 0, 1)), y = 212, up = clamp((v - 0.6) / 0.9, 0, 1), o = v > 1.4 && v < 8.4 ? { pose: 'walk', frame: t * 3 } : {}; const a = lerp(-0.1, -0.75, up), cx = x - 4, cy = lerp(y - 4, y - 30, up); for (let i = -24; i < 26; i++) for (let w = 0; w < 4; w++) Q.put(cx - i * Math.cos(a), cy - i * Math.sin(a) + w, w < 1 ? 0xd09c6c : 0x74483c); for (let i = -11; i < 12; i++) for (let w = 0; w < 4; w++) Q.put(cx + 12 * Math.cos(a) + i * Math.sin(-a) * -1, cy + 12 * Math.sin(a) + i * Math.cos(a) + w * 0.5, w < 1 ? 0xd09c6c : 0x5c3838); by(Q, x, y, 1.8, { who: 'radianceBearer', dir: 1, look: 'down', hand: [3, -21], ...o }); });
    seen('gladeD', n === 24, (Q) => { const dim = clamp((v - 1.6) / 3, 0, 1), k = clamp((v - 1.6) / 3, 0, 1); by(Q, 254, 212, 1.8, { who: 'radianceMiser', dir: 1, look: 'down', hand: [3, -14] }); by(Q, 318, 212, 1.8, { who: 'radianceGiver', dir: -1, look: 'up', hand: [8, -18], smile: true }); if (dim < 1) { Q.glow(260, 186, [1, 0.9, 0.5], 1.4 * (1 - dim)); Q.glow(261, 187, [1, 0.9, 0.5], 1.4 * (1 - dim)); f.light(260, 186, 40, 1 - dim, 1); } for (let i = 0; i < 24 * k; i++) { const u = D.mod(h2(i, 11321) + t * 0.12, 1); Q.glow(303 + (h2(i, 11322) - 0.5) * 60 * u, 180 - u * 66, [1, 0.96, 0.66], 1.4 * (1 - u * 0.6)); } f.light(304, 170, 60 + k * 60, 0.5 + k * 0.6, 1); });
    seen('gladeE', n === 25, (Q) => { const gone = clamp((v - 2.6) / 3, 0, 1); for (let x = -56; x <= 56; x++) { const top = 34 * Math.exp(-((x / 34) ** 2)) + 3; for (let y = 0; y < top; y++) { const w = h2(x, y); Q.put(286 + x, 214 - y, pick([0xfff4a8, 0xf4cc58, 0xc89038, 0x885c34], 0.5 + (top - y) / 16 + x / 60 + (w - 0.5) * 1.8, x, y)); if (w > 0.985 && Math.sin(t * 3 + x) > 0.6) Q.glow(286 + x, 214 - y, [1, 1, 0.8], 1.4); } } if (gone < 1) by(f.at(1, { reveal: 1 - gone }), 286, 180, 1.7, { who: 'radianceMiser', turban: AU, dir: 1, pose: 'sit', hand: [8, -14], look: gone > 0.1 ? 'down' : 'ahead' }); f.light(286, 190, 90, 0.6, 1); });
    seen('gladeF', n === 26, (Q, k) => { for (const [x, y, z] of [[236, 150, 1.2], [336, 150, 1.2], [214, 118, 1], [358, 118, 1], [258, 108, 0.9], [314, 108, 0.9]]) { const L = A.angel[x < 286 ? 1 : -1][Math.floor(t * 2 + x) % 2]; f.layer(L, 1, { x: x - 22, y: y - 34, reveal: k * clamp(v - 1, 0, 1) }); void z; } const S = gilt(Q, [1, 0.97, 0.82], 1.25); D.person(D.scaled(S, 286, 206, 2.4), 286, 206, { who: 'jesus', dir: -1 }); f.light(286, 160, 230, k * 0.4, 1); });
    const J = 150; cast.cjesus = { ...two, person: 'jesus', x: J, y: 244, dir: n === 18 && v < 3 ? 1 : n <= 21 ? -1 : 1, pose: n === 18 && v < 3 ? 'kneel' : 'stand', look: n === 18 && v < 3 ? 'up' : n === 22 ? 'down' : 'ahead', hand: n === 18 && v < 3 ? [6, -15] : n === 21 ? [4, -20] : n >= 23 && n !== 27 ? [9, -17] : n === 27 ? [8, -14] : null }; f.light(J, 214, 80, 0.6, 1);
    const grp = [['peter', 112, 250], ['john', 88, 242], ['andrew', 206, 254], ['james', 232, 248], ['philip', 326, 252], ['matthew', 258, 256], ['thomas', 352, 256], ['bartholomew', 378, 250]];
    grp.forEach(([who, x, y], i) => { const sp = n === 19 && Math.floor(v / 1.6) === [9, 0, 1, 2, 9, 9, 9, 9][i]; cast[`c${who}`] = { ...two, person: who, x: n === 20 && i === 0 && v > 1.2 ? 126 : x, y, dir: n <= 21 || n === 27 ? (x < J ? 1 : -1) : 1, look: n === 22 ? 'down' : n === 26 || (n === 27 && v > 1.4) ? 'up' : 'ahead', hand: sp ? [8, -18] : n === 20 && i === 0 && v > 1.8 ? [9, -17] : n === 26 && i % 2 ? [5, -21] : null, pose: x > 240 && n > 21 ? 'sit' : 'stand' }; if (n === 27) f.light(x, y - 26, 34, clamp(v - 1 - i * 0.3, 0, 1) * 0.8, 1); });
    if (n === 20) f.light(126, 214, 80, clamp(v - 2, 0, 1) * 0.9, 1);
    D.drawCast(f, s, A.mem, cast, { cjesus: 150, ...Object.fromEntries(grp.map(([w, x]) => [`c${w}`, x])) }, { fade: 0.8, walk: () => ({ pace: 40, max: 2 }), wind: 0.3 });
    f.layer(C.front, 1.05, { x: Math.round(Math.sin(t * 0.3)) });
    A.glade = grim ? 0.25 : n === 26 ? 1 : 0.6;
  }

  // ---------------------------------------------------------------- the summit
  const TOPX = 306, SNOW = (x) => Math.round(150 + (x < TOPX ? ((TOPX - x) / 100) ** 1.35 * 32 : ((x - TOPX) / 100) ** 1.5 * 46) + 2.2 * Math.sin(x / 13) + 3 * Math.sin(x / 37));
  function paintSummit(k) {
    const far = k.layer(560, 140), L = k.layer(480, 150), cloud = k.layer(760, 282), S = [0xffffff, 0xe0ecfc, 0xb0c8ec, 0x809cd4, 0x586cac, 0x3c4a80], R = [0x9c9cb8, 0x68688c, 0x444668, 0x2c2e4c];
    D.paintRange(far, { ridge: (x) => D.ridge(11401, 62, 30, 74, 0.6)(x), cols: [0xb4c0e0, 0x8090bc, 0x5c6ca0, 0x445084], foot: 0x9ca0c0, grain: 22, seed: 11401, snow: 12 });
    fill(L, 0, 0, 480, 150, (x, y0) => { const y = y0 + 120, top = SNOW(x), d = y - top; if (d < 0) return null; const rib = vnoise((x + d * 0.7) / 21, y / 46, 11402) + (vnoise((x + d * 0.7) / 8, y / 20, 11403) - 0.5) * 0.5, side = x < TOPX - d * 0.2 ? 0 : 1; if (d > 16 && vnoise((x + d * 0.6) / 13, y / 26, 11404) > 0.7) return pick(R, 0.8 + side + (vnoise(x / 4, y / 9, 11405) - 0.5) * 1.8, x, y); return pick(S, 0.9 + side * 1.3 + (rib - 0.5) * 3 + d / 90 + (d < 2 ? -1 : 0) + (D.mod(y + Math.sin(x / 19) * 4, 13) < 1.4 ? 0.5 : 0), x, y); });
    for (let j = 0; j < 11; j++) for (let i = 0; i < 16; i++) { const cx = 66 + i * 40 + (h2(i, j + 11411) - 0.5) * 34 + (i < 1 || i > 14 ? (h2(i, j + 11451) - 0.5) * 60 : 0), edge = -8 + 70 * Math.max(0, 1 - Math.min(cx, 760 - cx) / 130), cy = edge + j * 29 + (h2(i, j + 11421) - 0.5) * 22, r = 22 + h2(i, j + 11431) * 20; for (let y = Math.floor(cy - r); y < cy + r; y++) for (let x = Math.floor(cx - r * 1.3); x < cx + r * 1.3; x++) { const dx = (x - cx) / r / 1.3, dy = (y - cy) / r, d = (dx * dx + dy * dy) * (1 + (vnoise(x / 8, y / 7, 11441) - 0.5) * 0.4); if (d < 1 && y >= 0 && y < 282) cloud.put(x, y, pick([0xffffff, 0xfff4e4, 0xf4e0dc, 0xd4c8e0, 0xb0b0d4], 1.5 + dx * 0.6 + dy * 1.1 - Math.sqrt(1 - d) * 0.6 + (vnoise(x / 5, y / 4, 11442) - 0.5) * 0.7, x, y)); } }
    return { far, L, cloud };
  }
  function summit(f, s, A, t, v, n) {
    const U = A.summit, P = f.at(1), cast = {}, k = s.track('glory', n === 28 || n === 36 ? 0 : n === 29 ? clamp(0.35 + v * 0.16, 0, 1) : 1, n === 29 ? 1.2 : 2.6), cl = s.track('cloudOver', n === 34 ? 1 : n === 35 ? 1.35 : n === 36 ? 2.4 : 0, n === 34 ? 6 : 4), JX = 306, JY = SNOW(306) + 3;
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.many, n === 36 ? 0.3 : 1 - k * 0.45);
    // the light, out over the whole sky
    if (k > 0.02) { const Q = f.at(0, { sky: true }), beat = 1 + 0.03 * Math.sin(t * 1.4); for (let y = 0; y < 190; y++) for (let x = 0; x < 480; x++) { const dx = x - JX, dy = y - JY + 24, r = Math.hypot(dx, dy), a = A.ray[y * 480 + x], m = k * beat * (1.25 - r / (205 + 26 * Math.sin(a * 11 + t * 0.21) + 20 * Math.sin(a * 7 - t * 0.16) + 13 * Math.sin(a * 23 + t * 0.3))); if (m > bayer(x, y) * 0.9 + 0.06) Q.put(x, y, m > 0.94 ? 0xfffff4 : m > 0.72 ? 0xfff0c4 : m > 0.5 ? 0xf4ccb0 : m > 0.3 ? 0xb498c0 : 0x5c64a4); } }
    f.layer(U.far, 0.05, { x: -40, y: 134 });
    if (n === 31) { const g = clamp(v - 0.8, 0, 1); for (let i = 0; i < 26; i++) P.glow(70 + h2(i, 11451) * 34, 196 - h2(i, 11452) * 9 * (1 - Math.abs(h2(i, 11451) - 0.5)), [1, 0.82, 0.44], 1.3 * g); f.light(88, 190, 50, g, 1); }
    f.layer(U.L, 1, { y: 120 }); f.warmColor = [1, 0.92, 0.72]; f.light(JX, JY - 24, 70 + k * 190, (0.35 + k * 0.95) * (1 - 0.88 * clamp(cl < 1.36 ? cl : 1.4 - cl, 0, 1)), 1);
    const low = (x) => SNOW(x) + 4, climb = n === 28, z = 1.7;
    const sleep = n >= 29 && n <= 31, G = [['peter', 150], ['james', 118], ['john', 180]];
    // each of them throws a long blue shadow away from the light
    if (k > 0.3) for (const [, x] of G) for (let i = 0; i < 46; i++) { const xx = x - 6 - i, y = low(xx) + 1; for (let q = 0; q < 3 - i / 18; q++) P.put(xx, y + q, 0x4c5c9c); }
    if (n < 35 || n === 36) {
      cast.ujesus = { person: 'jesus', scale: z, x: climb && v < 0.5 ? 232 : JX, y: undefined, dir: n === 30 || n === 31 ? (v % 5 < 2.5 ? -1 : 1) : -1, pose: climb && v > 6 ? 'kneel' : 'stand', look: climb || n === 29 ? 'up' : 'ahead', hand: n === 29 ? [6, -17] : n === 31 ? [9, -16] : n === 36 && v > 1.5 ? [9, -13] : climb && v > 6 ? [6, -16] : null };
      if (k > 0.4 && n < 36) cast.ujesus.cloth = [0xffffff, 0xffffff, 0xfff4dc];
      G.forEach(([who, x], i) => { const up = n >= 33 && n < 34 || (n === 32 && v > 1.6 + i * 0.5); cast[`u${who}`] = { person: who, scale: z, x: climb && v < 0.5 ? x - 90 : n === 33 && i === 0 ? 214 : x, dir: 1, pose: sleep ? (i === 1 ? 'lie' : 'sit') : n === 34 ? 'kneel' : n === 36 ? (v < 1.6 + i * 0.5 ? 'kneel' : 'stand') : up || climb ? 'stand' : 'sit', look: sleep ? 'down' : n === 34 ? 'down' : n === 36 ? 'ahead' : 'up', blink: sleep, hand: n === 32 && up ? [5, -20] : n === 33 && i === 0 ? [9, -15 - (Math.sin(v * 3) > 0 ? 3 : 0)] : n === 34 ? [4, -19] : null }; });
      if (n >= 30 && n <= 34) [['radianceMoses', 262, 1], ['radianceElijah', 352, -1]].forEach(([who, x, dir], i) => { cast[who] = { figure: 'vision', scale: z, x: n === 33 && v > 2 ? x + (i ? 20 : -14) : x, dir, fade: 1.8, old: i === 0, hand: n === 31 ? (i ? [6, -14] : v > 1.2 ? [9, -17] : [7, -14]) : n === 30 ? [7, -15] : null }; f.light(x, low(x) - 24, 60, k * 0.5 * clamp(1 - cl * 2, 0, 1), 1); });
      if (n === 34 && v > 5) { delete cast.ujesus; delete cast.radianceMoses; delete cast.radianceElijah; }
    }
    if (n === 33) { const g = clamp((v - 1.2) / 1.6, 0, 1), Q = f.at(1, { reveal: g * 0.9, shadow: false }).as('vision'); [[JX, 0], [262 - 12, 1], [366, 2]].forEach(([x, q]) => { if (v < 1.2 + q * 0.7) return; const y = low(x) - 2; for (let i = -17; i <= 17; i++) { const top = y - 58 + Math.abs(i) * 0.8; Q.glow(x + i, top, [1, 0.94, 0.7], 1.1); if (i % 5 === 0) Q.glow(x + i, top + 2, [0.7, 0.9, 0.6], 1); } for (let j = 0; j < 44; j += 1) for (const i of [-17, 17]) if (j % 3) Q.glow(x + i, y - j, [1, 0.94, 0.7], 1); }); }
    D.drawCast(f, s, A.mem, cast, { ujesus: 232, upeter: 60, ujames: 28, ujohn: 90, radianceMoses: 262, radianceElijah: 352 }, { feet: low, fade: 1, walk: () => ({ pace: 26, max: 5 }), wind: 0.8 });
    if (cl > 0.01 && cl < 2.35) { const x = Math.round(cl <= 1.35 ? lerp(500, -140, clamp(cl, 0, 1)) : lerp(-140, -780, clamp((cl - 1.35) / 1, 0, 1))); f.layer(U.cloud, 1, { x, y: -6 + Math.round(Math.sin(t * 0.5) * 2), tint: [1.25, 1.14, 0.98] }); f.light(JX, JY - 24, 250, n === 35 ? 0.4 : 0.1, 1); }
    if (n === 35) { const Q = gilt(f.at(1, { reveal: clamp(v - 1, 0, 1), shadow: false }).as('vision'), [1, 0.98, 0.9], 1.3); D.person(D.scaled(Q, JX, JY, 2), JX, JY, { who: 'jesus', dir: -1 }); }
    A.gl = k; A.voice = n === 35 ? clamp(v / 2, 0, 1) : 0;
  }

  D.scene({
    id: 'radiance',
    textArea: 'top',
    verses: {
      '9:1': 'First light on a round threshing floor, high over the plain. He turns to the twelve, and one after another there is light on them.',
      '9:2': 'He points outward, and the day runs down six roads to the edge of the world.',
      '9:3': 'They put down their staves, their bags and their bread in a heap.',
      '9:4': 'Far down one road two of them come to a village, and a house takes them in.',
      '9:5': 'On another road two turn back from the last house, and shake off the dust.',
      '9:6': 'All six roads have travellers on them; village after village brightens as they come.',
      '9:7': 'In a black round chamber Herod watches the smoke of a brazier, and it stands up like John.',
      '9:8': 'Elijah, some say, and the smoke is Elijah; and beside him one of the old prophets.',
      '9:9': 'John he beheaded. He leans forward; the smoke is someone he has never seen.',
      '9:10': 'An empty green slope near Bethsaida. The twelve come back and tell him everything.',
      '9:11': 'People pour down over the whole hill. He makes them welcome, and heals the sick.',
      '9:12': 'The sun gets low and the shadows long. The twelve ask him to send them all away.',
      '9:13': 'Peter holds out a basket: five loaves, two fishes.',
      '9:14': 'He points to the hill, and the crowd begins to draw together into companies.',
      '9:15': 'All the way up the slope they sit down in rings.',
      '9:16': 'He looks up, and breaks the bread; and it goes from ring to ring up the hill like a light.',
      '9:17': 'Everyone has eaten. The twelve come back, each with a basket full.',
      '9:18': 'Among cedars as wide as houses he kneels alone; then he turns to his friends, and asks.',
      '9:19': 'They answer in turn, and in the bright glade the names stand up: John, Elijah, one of the old prophets.',
      '9:20': 'And you? Peter steps forward and tells him: the Christ of God.',
      '9:21': 'He puts a finger to his lips.',
      '9:22': 'The glade goes red. Elders point at him there, and he falls; and then he stands up, and they are gone.',
      '9:23': 'A man lifts a cross on his back and follows.',
      '9:24': 'One man closes his hands on his light and it goes out. A woman opens hers, and it fills the air.',
      '9:25': 'A man sits crowned on a hill of gold. He fades away, and only the gold is left.',
      '9:26': 'The glade blazes: he will come in glory, with the angels round him.',
      '9:27': 'The light moves over the faces of those standing there.',
      '9:28': 'Dusk on a mountain of snow. He climbs ahead with Peter, John and James, and prays.',
      '9:29': 'As he prays his face changes, and his clothes turn white, whiter, until the whole sky has light in it.',
      '9:30': 'Two men are with him, Moses and Elijah.',
      '9:31': 'They speak of what he must do; far away and below, the lamps of Jerusalem show.',
      '9:32': 'The three had been asleep. They wake, and see it.',
      '9:33': 'As the two are leaving Peter offers to put up three shelters, and does not know what he is saying.',
      '9:34': 'A bright cloud rolls in over the peak and covers them, and they are afraid.',
      '9:35': 'Everything is white. Someone speaks out of the cloud.',
      '9:36': 'The cloud goes. Jesus is alone in the snow, and dawn is coming; they say nothing to anyone.',
    },
    setup(k) {
      const ray = new Float32Array(480 * 270), JY = SNOW(306) + 3; for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) ray[y * 480 + x] = Math.atan2(y - JY + 24, x - 306) + 4;
      const sing = (dir, up) => { const L = k.layer(44, 42), c = [1, 0.94, 0.72]; for (const side of [-1, 1]) for (let i = 0; i < 17; i++) { const u = i / 17, top = 17 - (up ? 13 : 5) * Math.sin(u * 2.3) + u * u * (up ? 2 : 10), deep = 15 * (1 - u) ** 0.7 + 2; for (let q = 0; q < deep; q++) { const l = 1 - (q / deep) ** 2 * 0.22 - ((i + (q > 5 ? 1 : 0)) % 4 === 0 ? 0.1 : 0); L.glow(22 + side * (3 + i), top + q, [c[0] * l, c[1] * l * 0.97, c[2] * l], 1); } } D.person(gilt(L, c, 1.1), 22, 38, { who: 'nativityAngel', dir, look: 'ahead' }); return L; };
      return { mem: {}, roads: paintRoads(k), smoke: paintSmoke(k), throne: D.flip(k, D.paintThrone(k, false)), meadow: paintMeadow(k), cedars: paintCedars(k), summit: paintSummit(k), ray, angel: { 1: [sing(1, 0), sing(1, 1)], '-1': [sing(-1, 0), sing(-1, 1)] }, many: D.makeStars(520, 520, 190) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { roads: 112, smoke: 200, meadow: 56, cedars: 190, summit: 180 }[where], 2.4);
      f.haze = where === 'smoke' ? 0.13 : 0.09; f.wash = 0.45;
      ({ roads, smoke, meadow, cedars, summit })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now;
      if (A.where === 'smoke') D.rise(f, t, 262, 184, 9, 0.55, 10, 0xc8a0a0);
      if (A.where === 'cedars') { D.shaft(f, t, 286, 214, A.glade * 0.8, { spread: 54, lean: 34, color: 0xfffcd0 }); for (let i = 0; i < 26; i++) { const u = D.mod(h2(i, 11501) + t * 0.03, 1); f.blend(200 + h2(i, 11502) * 170 + Math.sin(t * 0.6 + i) * 10, 220 - u * 130, 0xfffcd0, 0.8 * Math.sin(u * 3.1)); } }
      if (A.where === 'summit') { for (let i = 0; i < 36; i++) { const x = D.mod(h2(i, 11511) * 520 + t * 26, 500) - 10, y = D.mod(h2(i, 11512) * 270 + t * 7 + Math.sin(t + i) * 5, 270); f.blend(x, y, 0xffffff, 0.7); } if (A.voice > 0.02) for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) { const m = A.voice * (0.95 - Math.hypot(x - 306, y - 128) / 250); if (m > bayer(x, y)) f.blend(x, y, 0xffffff, 0.42); } }
    },
  });
})(globalThis.Diorama);
