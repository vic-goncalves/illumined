// John 1. A drowned black gorge with one light standing in its cleft, and the light standing again in the water. A hill of dark
// houses whose windows kindle. The Jordan from under a great hanging willow. A palm grove at the tenth hour. The shade of a fig tree.
// Its own: the light that nothing puts out, and angels going up and down between banks of cloud over one small man.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, mixc } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const placeOf = (n) => (n <= 5 || n === 17 || n === 18 ? 'deep' : n >= 9 && n <= 16 && n !== 15 ? 'town' : n <= 34 ? 'jordan' : n <= 42 ? 'palms' : n <= 50 ? 'fig' : 'open');

  D.PEOPLE.wordPriest = { ...D.PEOPLE.lot, cloth: [0xfcf4e4, 0xdccfc4, 0xa89ca8] };
  D.PEOPLE.wordLevite = { ...D.PEOPLE.lot, cloth: [0xf0e4d0, 0xc4b4b0, 0x887c94] };
  D.PEOPLE.wordScribe = { ...D.PEOPLE.haran, cloth: [0x8c80c0, 0x5c5490, 0x3c3868] };
  D.PEOPLE.wordAngel = { ...D.PEOPLE.angel, cloth: [0xffffff, 0xfff0c8, 0xf0cc88] };

  const SKIES = {
    dark: { cols: [0x04060e, 0x060a16, 0x0a1022, 0x101830, 0x18223e], amb: [0.3, 0.34, 0.5] },
    made: { cols: [0x060a1c, 0x0c1634, 0x182850, 0x30406c, 0x5c5c80], amb: [0.52, 0.56, 0.76] },
    town: { cols: [0x0c0c28, 0x1c1844, 0x382860, 0x6c4078, 0xb06880], amb: [0.6, 0.56, 0.8] },
    glory: { cols: [0x241c4c, 0x583468, 0xa85c70, 0xf0a070, 0xffdc9c], amb: [0.86, 0.74, 0.8] },
    first: { cols: [0x14304c, 0x28546c, 0x588c90, 0xa8c0a0, 0xf4e0a4], amb: [0.62, 0.7, 0.76] },
    noon: { cols: [0x5c9ca8, 0x8cc0b8, 0xbcdcc4, 0xe0ecc8, 0xf4f4d0], amb: [0.98, 1, 0.92] },
    next: { cols: [0x4890b8, 0x88c0cc, 0xc8e4cc, 0xf8f0c0, 0xfff0b0], amb: [1.04, 1, 0.9] },
    tenth: { cols: [0xb06840, 0xdc9048, 0xf4b858, 0xfcd878, 0xfff0a8], amb: [1, 0.84, 0.66] },
    late: { cols: [0x482848, 0x8c4450, 0xd06c4c, 0xf49c50, 0xfcc868], amb: [0.76, 0.58, 0.6] },
    galilee: { cols: [0x4c98c4, 0x80bcd4, 0xb8dcd8, 0xe4f0d4, 0xf8f8dc], amb: [0.96, 1, 1] },
    heaven: { cols: [0x142050, 0x38407c, 0x7c6898, 0xd89c90, 0xffdc98], amb: [0.8, 0.76, 0.9] },
  };
  const skyOf = (n) => (n <= 2 || n === 5 ? 'dark' : n <= 4 || n === 17 || n === 18 ? 'made' : n <= 8 ? 'first' : n === 14 || n === 16 ? 'glory' : n <= 13 ? 'town' : n === 15 ? 'first'
    : n <= 28 ? 'noon' : n <= 34 ? 'next' : n <= 38 ? 'tenth' : n <= 42 ? 'late' : n <= 50 ? 'galilee' : 'heaven');

  // ---------------------------------------------------------------- the light in the gorge
  const TIDE = 184, CLEFT = 240;
  const GLOW = Array.from({ length: 64 }, (_, i) => (i < 22 ? mixc(0xfffae4, 0xffd48c, i / 22) : mixc(0xffd48c, 0xc87858, Math.min(1, (i - 22) / 30))));
  const EDGE = Float32Array.from({ length: TIDE * 220 }, (_, i) => { const y = Math.floor(i / 220), x = 130 + i % 220; return Math.hypot(x - CLEFT, Math.max(0, 118 - y) * 0.8, Math.max(0, y - 176)); });
  function paintDeep(k) {
    const wall = (inner, side, cols, seed, foot) => {
      const L = k.layer(560, 270);
      for (let y = 0; y < 270; y++) {
        const edge = inner(y);
        for (let x = 0; x < 560; x++) {
          const d = side < 0 ? edge - x : x - edge; if (d < 0 || y > foot + d * 0.16) continue;
          const crack = Math.abs(vnoise((x + y * 0.12 * side) / 26, y / 90, seed) - 0.5) * 2, ledge = vnoise(x / 60, y / 9, seed + 1);
          let tone = 0.1 + Math.pow(d / 96, 0.62) * 3.4 + (0.32 - crack) * 1.3 + (ledge - 0.5) * 1.2;
          if (d < 2) tone = 0; if (y > foot + d * 0.16 - 2) tone = 5;
          L.put(x, y, pick(cols, tone, x, y));
        }
      }
      return L;
    };
    const jag = (y, seed) => (vnoise(y / 34, 1, seed) - 0.5) * 26 + (vnoise(y / 9, 2, seed) - 0.5) * 9;
    const A1 = [0xf8dca4, 0xb4906c, 0x6c6070, 0x3c4464, 0x222c4a, 0x141c34], B1 = [0xd8b48c, 0x806c70, 0x444c6c, 0x263050, 0x161e38, 0x0e1428], C1 = [0x94807c, 0x4c506c, 0x283250, 0x161e38, 0x0c1224, 0x080c1a];
    const far = [wall((y) => 262 - (150 - y) * 0.2 + jag(y, 11) * 0.6, -1, A1, 12, 186), wall((y) => 300 + (150 - y) * 0.26 + jag(y, 13) * 0.6, 1, A1, 14, 186)];
    const mid = [wall((y) => 214 - (170 - y) * 0.42 + jag(y, 15), -1, B1, 16, 196), wall((y) => 352 + (170 - y) * 0.34 + jag(y, 17), 1, B1, 18, 196)];
    const near = [wall((y) => 122 - (210 - y) * 0.5 + jag(y, 19), -1, C1, 20, 226), wall((y) => 452 + (210 - y) * 0.4 + jag(y, 21), 1, C1, 22, 226)];
    // what was made: grass and trees that come up along the feet of the cliffs
    const green = k.layer(560, 120), GR = [0xe8e49c, 0x98a868, 0x4c6c58, 0x283c48, 0x162436];
    for (let x = 0; x < 560; x++) { const sx = x - 40, d = Math.abs(sx - CLEFT), top = 92 - clamp((d - 66) / 150, 0, 1) * 22 + Math.sin(x / 17) * 2; if (d < 62) continue; for (let y = Math.round(top); y < 97 + (d - 62) * 0.22; y++) green.put(x, y, pick(GR, (d - 62) / 60 + (y - top) / 9 + (vnoise(x / 6, y / 3, 24) - 0.5) * 1.4, x, y)); }
    const tree = [D.paintPlant(k, 'oak', 25, 0.72, [0xf4e8a0, 0xa8b470, 0x5c7c5c, 0x2c4850, 0x182c3c]), D.paintPlant(k, 'cypress', 26, 1.1, [0xe0d890, 0x88a068, 0x446454, 0x243c44])];
    const crag = k.layer(110, 30); for (let x = 0; x < 110; x++) { const e = Math.abs(x - 55) / 55, top = 6 + e ** 5 * 14 + (vnoise(x / 9, 1, 27) - 0.5) * 2, foot = 13 + (1 - e * e) * 12; for (let y = Math.round(top); y < foot; y++) crag.put(x, y, pick([0xf0c890, 0x94807c, 0x4c5470, 0x283454, 0x161e38], (y - top < 1 ? 0.6 : 1.8) + (y - top) / 5 + (vnoise(x / 6, y / 3, 28) - 0.5) * 1.6, x, y)); }
    return { far, mid, near, green, tree, crag };
  }
  function deep(f, s, A, t, v, n) {
    const G = A.deep, P = f.at(1), back = f.at(0, { sky: true });
    f.camera(0);
    const k = s.track('word', n === 1 ? (v < 1.2 ? 0 : 0.62) : n === 2 ? 0.8 : n === 5 ? 1 : 1, n === 1 ? 4 : 2.4), made = s.track('made', n >= 3 && (n > 3 || v > 0.6) ? 1 : 0, 3.6);
    const breath = 0.96 + 0.04 * Math.sin(t * 1.1);
    D.overcast(f);
    D.drawStars(f, t, A.stars, made * (n === 5 ? 0.3 : 1));
    // the light: tall and narrow, with no shape but its own shining
    const fall = Float32Array.from({ length: 260 }, (_, e) => k * breath * (0.95 * Math.exp(-((e / (16 + k * 26)) ** 1.3)) + 0.32 * Math.exp(-e / 90)));
    for (let y = 0; y < TIDE; y++) for (let x = 130; x < 350; x++) {
      const e = EDGE[y * 220 + x - 130], a = fall[Math.floor(e)] + (bayer(x, y) - 0.5) * 0.06;
      if (a > 0.03) f.blendSky(x, y, GLOW[Math.min(63, Math.floor(e / 2.2 + bayer(x, y) * 3))], Math.min(1, a));
    }
    if (k > 0.05) for (let y = 40; y < TIDE; y++) { const u = clamp((y - 40) / 90, 0, 1), w = (0.8 + Math.sqrt(u) * 3.2) * k; for (let d = -w; d <= w; d++) back.put(CLEFT + d, y, Math.abs(d) < w * 0.6 ? 0xffffff : 0xfff0c0); }
    D.drawSea(f, t, TIDE, [0x384c74, 0x182440, 0x101a32, 0x0a1022], 0.05);
    // the same light in the water
    const both = s.track('both', n === 1 ? 0.25 : 1, 2.6) * k;
    for (let y = TIDE; y < 270; y++) { const w = 3 + (y - TIDE) * 0.24, off = Math.sin(y * 0.9 + t * 2) * (1 + (y - TIDE) * 0.05); for (let x = -w * 3; x <= w * 3; x++) { const e = Math.abs(x) / w; if (both * (e < 1 ? 1.1 - (y - TIDE) / 210 : 0.6 * Math.exp(-(e - 1) * 1.6)) > bayer(Math.round(x + CLEFT), y) + (h2(y, Math.floor((x + t * 6) / 9)) - 0.5) * 0.5) P.glow(Math.round(CLEFT + x + off), y, e < 0.5 ? [1, 0.95, 0.76] : [0.95, 0.72, 0.42], 0.95); } }
    const tint = [0, 1, 2].map((i) => lerp(0.16, 1.12, k) * [1, 0.98, 1][i]);
    const shut = s.track('shut', n === 5 ? 1 : 0, 3.6);
    G.far.forEach((L, i) => f.layer(L, 1, { x: -40 + Math.round(shut * (i ? -8 : 8)), tint }));
    G.mid.forEach((L, i) => f.layer(L, 1, { x: -40 + Math.round(shut * (i ? -20 : 20)), tint }));
    if (made > 0 && n !== 5) { f.layer(G.green, 1, { x: -40, y: 104, grow: made, seed: 28 }); [[142, 200, 0], [116, 210, 1], [352, 202, 1], [368, 206, 1], [404, 214, 0]].forEach(([x, y, q], i) => { if (n < 17 || i > 1) D.place(f, G.tree[q], x, y, { grow: made, flat: true }); }); }
    if (n >= 3 && n !== 5) { const Q = f.at(1, { reveal: made }); for (let i = 0; i < 7; i++) D.bird(Q, D.mod(170 + i * 23 + t * 9, 200) + 140, 92 + Math.sin(i * 2.1 + t * 0.6) * 10, { frame: t * 5 + i, dir: 1, color: 0x584858 }); }
    G.near.forEach((L, i) => f.layer(L, 1.02, { x: -40 + Math.round(shut * (i ? -46 : 46)), tint: tint.map((q) => q * (1 - shut * 0.6)) }));
    f.light(CLEFT, 150, 190, k * 0.7 * breath, 1); f.light(CLEFT, 190, 90, k * 0.5, 1);
    if (n === 4) {
      D.drawCrowd(f, s, A.mem, 'men', 12, (i) => { const x = i % 2 ? 330 + (i >> 1) * 13 + h2(i, 3) * 5 : 152 - (i >> 1) * 12 - h2(i, 4) * 4; return { x, y: Math.round(206 + Math.abs(x - 240) * 0.07 + h2(i, 5) * 9), scale: 1, dir: i % 2 ? -1 : 1, look: 'up', hand: v > 2 + i * 0.2 ? [6, -18] : null }; }, { fade: 1.2 });
      for (let i = 0; i < 12; i++) { const x = i % 2 ? 332 + (i >> 1) * 13 : 150 - (i >> 1) * 12; f.light(x, 196, 20, 0.8 * clamp(v - 1 - i * 0.25, 0, 1), 1); }
    }
    if (n >= 17) {
      D.place(f, G.crag, 244, 226, { flat: true });
      if (n === 17) {
        const m = { x: 128, y: 214 }; D.person(D.scaled(P, m.x, m.y, 2), m.x, m.y, { who: 'moses', dir: 1, hand: [7, -14], look: 'ahead', blink: t % 4 < 0.1 });
        for (const q of [0, 9]) for (let y = 0; y < 15; y++) for (let x = 0; x < 8; x++) if (y > 2 || Math.hypot(x - 3.5, y - 3) < 4) P.put(m.x + 11 + q + x, 176 + y, y > 3 && y % 3 === 0 && x > 0 && x < 7 ? 0x6c6470 : x < 2 ? 0xf4e8d4 : 0xc4b8b0);
        f.light(140, 186, 60, 1.3, 1);
      }
      const come = n === 18 ? 1 : clamp((v - 1.6) / 2, 0, 1), Q = f.at(1, { reveal: come });
      D.person(D.scaled(Q, 244, 204, 2), 244, 204, { who: 'jesus', dir: n === 17 ? -1 : 1, hand: n === 18 && v > 1.2 ? [8, -17] : n === 17 ? [7, -13] : null, cloth: [0xffffff, 0xf0e4d4, 0xb8a49c], blink: (t + 1) % 5 < 0.1 });
      if (n === 18) f.light(CLEFT, 110, 200, 0.7 * clamp(v / 2, 0, 1), 1);
    }
    A.shut = shut;
  }

  // ---------------------------------------------------------------- the world that was made by him
  // One hill of houses, terrace on terrace, each house a face of the same rock.
  const ROWS = [[252, 62, 66], [204, 50, 48], [166, 40, 38], [136, 32, 30], [112, 26, 24]];
  const HOMES = ROWS.flatMap(([base, w, h], r) => Array.from({ length: 12 }, (_, i) => {
    const wide = w * (0.8 + h2(i, r + 31) * 0.4), x = i * w * 0.98 - 10 + r * 11, span = [0, 460, 330, 210, 116][r], mid = 246;
    return { r, i, x, w: wide, h: h * (r ? 0.8 + h2(i, r + 32) * 0.4 : 0.78 + h2(i, 48) * 0.62), base: base + Math.round(Math.abs(x + wide / 2 - mid) / 26 * (r ? 1 : 0)), door: r === 0 || h2(i, r + 33) > 0.5, on: r === 0 ? x < 520 : Math.abs(x + wide / 2 - mid) < span / 2 };
  })).filter((q) => q.on);
  const DOOR = HOMES.findIndex((q) => q.r === 0 && q.x > 250);
  function paintTownHill(k) {
    const L = k.layer(560, 270), street = k.layer(560, 40), far = k.layer(560, 90), C = [0xe0b4b8, 0xa87c9c, 0x745880, 0x503f6c, 0x362c54, 0x221e40];
    D.paintRange(far, { ridge: D.ridge(41, 40, 26, 90, 0.4), cols: [0x7c5c8c, 0x5c4878, 0x483a68, 0x382e58], grain: 24, seed: 41 });
    for (let x = 0; x < 560; x++) for (let y = Math.round(92 + (Math.abs(x - 286) / 230) ** 1.7 * 120); y < 256; y++) L.put(x, y, pick(C, 3.4 + (vnoise(x / 9, y / 5, 42) - 0.5) * 1.6, x, y));
    for (const q of [...HOMES].sort((a, b) => b.r - a.r)) {
      const X = Math.round(q.x + 40), top = Math.round(q.base - q.h), dome = q.r && h2(q.i, q.r + 34) > 0.72;
      if (dome) L.ellipse(X + q.w / 2, top, q.w * 0.32, q.w * 0.26, (x, y) => pick(C, 0.6 + (x - X) / q.w * 2.6 + (y - top) / 20, x, y));
      for (let y = top; y <= q.base + 2; y++) for (let x = 0; x < q.w; x++) {
        const c = Math.floor((y - top) / 7), xx = x + h2(c, q.i + 35) * 20, side = x > q.w * 0.72;
        let tone = 1.3 + q.r * 0.1 + (side ? 1.5 : 0) + (h2(q.i, q.r + 36) - 0.5) * 0.8 + (y - top) / q.h * 0.9 + (h2(Math.floor(xx / 13), c + q.i) - 0.5) * 0.7 + ((y - top) % 7 === 0 || xx % 13 < 1 ? 0.6 : 0);
        if (y - top < 2) tone = 0; else if (y - top < 4) tone += 1.2;
        L.put(X + x, y, pick(C, tone, x, y));
      }
      if (q.r === 0 ? q.i === DOOR || q.i === DOOR - 1 || h2(q.i, 47) > 0.55 : q.door) { const dw = q.r === 0 ? 19 : 13 - q.r * 2, dh = q.r === 0 ? 37 : 26 - q.r * 5, dx = X + Math.round(q.w * 0.3); for (let y = 0; y < dh; y++) for (let x = -2; x < dw + 2; x++) { const arch = y < dw / 2 ? Math.hypot((x - dw / 2 + 0.5) / (dw / 2), (y - dw / 2) / (dw / 2)) : (x < 0 || x >= dw ? 1.1 : 0); if (arch < 1) L.put(dx + x, q.base - dh + y + 1, pick([0x4c3850, 0x34284a, 0x201c38], 0.5 + (x % 5 === 0 ? 1.4 : 0) + y / dh, x, y)); else if (arch < 1.4) L.put(dx + x, q.base - dh + y + 1, C[y < 8 ? 0 : 1]); } }
      if (q.r === 0) for (let x = -3; x < 24; x++) for (let y = 0; y < 3; y++) L.put(X + q.w * 0.3 + x, q.base + y, C[y]);
    }
    for (let y = 0; y < 40; y++) for (let x = 0; x < 560; x++) { const p = y / 40, r = Math.floor(Math.sqrt(p) * 5), w = 22 + r * 9, xx = x + h2(r, 43) * 40; street.put(x, y, pick(C, 2.1 + p * 1.6 + (h2(Math.floor(xx / w), r + 44) - 0.5) * 1.1 + (xx % w < 1.2 || Math.sqrt(p) * 5 - r < 0.1 ? 0.9 : 0), x, y)); }
    return { L, street, far };
  }
  function town(f, s, A, t, v, n) {
    const T = A.town, P = f.at(1), H = HOMES[DOOR], dx = Math.round(H.x + H.w * 0.3);
    f.camera(0);
    const lit = s.track('sill', n === 9 ? 1 : n === 10 ? 0.7 : n === 11 ? 0 : n === 12 ? 0.3 : n === 13 ? 0.6 : 1, n === 9 ? 5 : 3), glory = s.track('glory', n === 14 || n === 16 ? 1 : 0, 3);
    D.drawStars(f, t, A.stars, 1 - glory * 0.8);
    if (n === 9) D.shine(f, 246, 104, { r: 4, halo: 60 + Math.round(clamp(v / 4, 0, 1) * 130), cols: [0xfff4d0, 0xf0a878] }); else D.shine(f, 246, 106, { r: 4, halo: 90 + Math.round(glory * 130), cols: [0xfff4d0, 0xf8b878] });
    f.layer(T.far, 0.3, { x: -40, y: 112 });
    if (n <= 10) D.flock(P, t, 7, 96, 0x9c7090);
    f.layer(T.L, 1, { x: -40 });
    f.layer(T.street, 1, { x: -40, y: 252 });
    const J = n === 9 ? null : n === 10 ? (v < 0.3 ? 40 : 190) : n === 11 ? 262 : dx - 28;
    HOMES.forEach((q, i) => {
      const rank = n === 11 ? 1 - h2(i, 45) : (q.r + h2(i, 46)) / 5.5, on = clamp((lit * 1.15 - rank) * 6, 0, 1);
      const y = Math.round(q.base - q.h * 0.66), wins = q.r > 2 ? 1 : 2;
      for (let w = 0; w < wins; w++) { const wx = Math.round(q.x + q.w * (wins > 1 ? 0.14 + w * 0.5 : 0.4)), ww = q.r > 1 ? 2 : 4 - q.r, hh = q.r > 1 ? 3 : 6 - q.r; if (q.r === 0 && w === 0) continue; for (let a = 0; a < ww; a++) for (let b = 0; b < hh; b++) if (on > 0.03) P.glow(wx + a, y + b, [1, 0.78 - b * 0.03, 0.4], on * 1.1); else P.put(wx + a, y + b, 0x1c1838); }
      if (on > 0.1 && q.r < 2 && i % 2 === 0) f.light(q.x + q.w * 0.6, y + 6, 26, on * 0.35, 1);
    });
    const open = s.track('received', n === 12 ? (v > 1.4 ? 1 : 0) : n > 12 ? 1 : 0, 1.4), dh = 37;
    if (open > 0.01) { for (let y = 1; y < dh; y++) for (let x = 0; x < 19 * open; x++) if (y > 9 || Math.hypot((x - 9) / 9.5, (y - 9.5) / 9.5) < 1) P.glow(dx + x, H.base - dh + y, [1, 0.8 - y / 160, 0.44], 1); f.light(dx + 10, H.base - 12, 90, open * 0.9, 1); }
    if (n === 11) { const D2 = HOMES[DOOR - 1], ex = Math.round(D2.x + D2.w * 0.3), gap = 1 - clamp((v - 2) / 1.2, 0, 1); for (let y = 1; y < dh; y++) for (let x = 0; x < 19 * gap; x++) if (y > 9 || Math.hypot((x - 9) / 9.5, (y - 9.5) / 9.5) < 1) P.glow(ex + x, D2.base - dh + y, [0.96, 0.7, 0.36], 0.9); f.light(ex + 9, D2.base - 12, 70, gap * 0.8, 1); }
    const cast = {};
    if (J) cast.wjesus = { person: 'jesus', scale: 1, x: J, y: 262, dir: n === 11 ? -1 : 1, hand: n === 11 && v < 2.6 ? [7, -16] : n === 12 && v > 2.6 ? [7, -15] : n === 16 ? [8, -15] : null, look: n === 11 && v > 3 ? 'down' : 'ahead', z: 1e6 };
    if (n === 10) [[150, -1, 'cainan', 80], [236, 1, 'jared', 300], [292, -1, 'hagar', 130], [106, 1, 'lamech', 214], [342, -1, 'zillah', 390]].forEach(([x, d, who, to], i) => { if (D.PEOPLE[who]) cast[`wpass${i}`] = { person: who, scale: 1, x: v < 0.3 ? x : to, y: 256 + (i % 3) * 5, dir: d, look: 'down' }; });
    if (n >= 12) {
      const kin = [['joanna', 1.6], ['philip', 2.4], ['ruth', 3], ['samuel', 3.4], ['andrew', 3.8], ['miriam', 4.2]];
      kin.forEach(([who, at], i) => { const here = n > 12 || v > at, x = n === 12 ? dx + 12 + i * 11 : [dx - 62, dx - 48, dx + 2, dx + 17, dx + 34, dx - 78][i]; if (here) { cast[`wkin${i}`] = { person: who, scale: 1, x, y: 258 + (i % 3) * 4, dir: x > dx - 28 ? -1 : 1, look: n === 14 ? 'up' : 'ahead', smile: true, hand: n === 16 || (n === 14 && i % 2) ? [7, -15] : null }; f.light(x, 246, n === 13 ? 26 : 18, n === 13 ? 0.9 * (0.8 + 0.2 * Math.sin(t * 2 + i)) : 0.3, 1); if (n === 16) { const g = clamp(v - 0.8 - i * 0.5, 0, 1); P.glow(x + (x > dx - 28 ? -8 : 8), 258 + (i % 3) * 4 - 17, [1, 0.9, 0.6], g * 1.4); P.glow(x + (x > dx - 28 ? -8 : 8), 257 + (i % 3) * 4 - 17, [1, 0.8, 0.4], g * 1.2); f.light(x, 240, 34, g * 0.8, 1); } } });
    }
    const starts = { wjesus: 40, ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`wpass${i}`, [150, 236, 292, 106, 342][i]])), ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`wkin${i}`, dx + 9])) };
    D.drawCast(f, s, A.mem, cast, starts, { fade: 0.8, walk: () => ({ pace: 26, max: 5 }) });
    if (J) { const at = A.mem.wjesus ? A.mem.wjesus.x || J : J; f.light(typeof at === 'number' ? at : J, 244, 50 + glory * 110, 0.8 + glory * 0.5, 1); }
    A.glory = glory; A.jx = J;
  }

  // ---------------------------------------------------------------- the Jordan from under a willow
  const BANK = (x) => 206 - 12 * Math.exp(-(((x - 110) / 150) ** 2)) + 26 * clamp((x - 380) / 110, 0, 1) ** 1.4 + Math.sin(x / 26) * 1.5;
  function paintJordan(k) {
    const bluff = k.layer(560, 90), brush = k.layer(560, 60), bank = k.layer(560, 110), trunk = k.layer(120, 270);
    D.paintRange(bluff, { ridge: (x) => 30 + Math.sin(x / 47) * 7 + Math.abs(((x * 1.3) % 76) - 38) * 0.42 + (vnoise(x / 6, 1, 51) - 0.5) * 6, cols: [0xfcf0c8, 0xe4cfa8, 0xc0ac98, 0x94909c], strata: 9, grain: 15, seed: 51, foot: 0xd8d8b8 });
    for (let i = 0; i < 260; i++) { const x = h2(i, 52) * 560, tall = 12 + h2(i, 53) * 18 + Math.sin(x / 40) * 6; brush.ellipse(x, 46 - tall * 0.5, 7 + h2(i, 54) * 6, tall * 0.5, (px, py) => pick([0xd8dc8c, 0x9cb46c, 0x6c9060, 0x446c54], 0.4 + (py - 46 + tall) / tall * 2.2 + (h2(px >> 1, py) - 0.5) * 1.3, px, py)); }
    for (let x = 0; x < 560; x++) for (let y = 44; y < 52; y++) brush.put(x, y, pick([0x587c5c, 0x3c6054, 0x2c4c4c], (y - 44) / 3, x, y));
    D.paintLand(bank, { top: 160, line: (x) => BANK(x - 40), bottom: 272, seed: 55, swell: 1.2, cols: (x, y) => (vnoise(x / 44, y / 12, 56) > 0.6 ? [0xf4e4bc, 0xd4bc98, 0xac9480, 0x7c6c68] : [0xd4dc84, 0x98b45c, 0x648c4c, 0x406844, 0x28483c]), marks: [['grass', 11, [0xe4ec98, 0x88ac54, 0x3c6444]], ['stone', 2.2, [0xfcf4e0, 0xc4b4a8, 0x786c74]]] });
    const BARK = [0xd8b080, 0xa07c60, 0x745850, 0x503e44, 0x342c3a];
    for (let y = 0; y < 270; y++) { const w = 21 + (y > 180 ? ((y - 180) / 46) ** 2 * 18 : 0) + (y < 60 ? (60 - y) * 0.3 : 0), cx = 52 + Math.sin(y / 60) * 9; if (y > 238) continue; for (let d = -w; d <= w; d++) { const u = d / w, rib = vnoise((d + Math.sin(y / 16) * 3) / 3.4, y / 34, 57); trunk.put(cx + d, y, pick(BARK, 2.2 - u * 1.5 + (rib - 0.5) * 3, d, y)); } }
    D.footGrass(trunk, () => 239, [0x98b45c, 0x648c4c, 0x406844], 58);
    return { bluff, brush, bank, trunk };
  }
  // the willow's hair: hung from the top of the frame, longest at the sides
  const FROND = Array.from({ length: 150 }, (_, i) => { const x = h2(i, 61) * 520 - 20, side = Math.abs(x - 270) / 250; return { x, long: 46 + side ** 1.8 * 130 + h2(i, 62) * 34 - 12, near: h2(i, 63) }; }).sort((a, b) => a.near - b.near);
  function willow(P, t, light) {
    const C = light ? [[0x4c7444, 0x84a04c], [0x688c44, 0xb0bc54], [0x9cb450, 0xe4e078]] : [[0x20443c, 0x3c6448], [0x305840, 0x587c4c], [0x486c48, 0x88a060]];
    for (const q of FROND) {
      const c = C[q.near > 0.72 ? 2 : q.near > 0.36 ? 1 : 0], n = Math.round(q.long);
      for (let j = 0; j < n; j++) {
        const x = Math.round(q.x + Math.sin(t * 0.8 - q.x / 60 - j * 0.02) * (j / 90) ** 1.5 * 9 + (q.x - 240) * j * 0.0006);
        if (j % 4 < 3) P.put(x, j, c[0]);
        const w = (j + Math.floor(q.x)) % 6, lit = j > n * 0.3 || q.near > 0.8 ? c[1] : c[0]; if (w < 3) { P.put(x + 1 + (w >> 1), j + 1, lit); P.put(x + 1 + (w >> 1), j + 2, c[0]); } else { P.put(x - 1 - ((w - 3) >> 1), j + 1, c[0]); P.put(x - 1 - ((w - 3) >> 1), j + 2, lit); }
      }
    }
  }
  const DOVE = [['....ww......', '....www.....', '.....www..w.', 's..wwwwwwwbb', 'sswwwwwww...', '..wwwww.....'], ['......www...', '..s.wwwwwwb.', 'sswwwwwww...', '...wwwww....', '...www......', '...w........']];
  function dove(P, x, y, up) { DOVE[up ? 0 : 1].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.') for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) P.put(x + i - 6 + a, y + j - 3 + b, 0x3c6c74); }); DOVE[up ? 0 : 1].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.') { if (row[i] === 'b') P.put(x + i - 6, y + j - 3, 0xd88050); else P.glow(x + i - 6, y + j - 3, row[i] === 'w' ? [1, 0.99, 0.94] : [0.8, 0.84, 0.94], 1.05); } }); }
  const RIVER = 158;
  function jordan(f, s, A, t, v, n) {
    const Jn = A.jordan, P = f.at(1), two = { scale: 2 }, dawn = n <= 8 || n === 15;
    f.camera(s.track('jcam', n <= 8 ? 0 : n <= 28 ? 14 : 0, 3));
    if (dawn) D.shine(f, 330, 142 - Math.round(s.track('rise', n <= 6 ? 0 : n === 7 ? 1 : 2, 3) * 12), { r: 10, halo: 170, cols: [0xfff8d8, 0xffd890] }); else D.shine(f, 372, 84, { r: 9, halo: n >= 29 ? 170 : 90, veil: n >= 29 ? 0 : 0.5 });
    f.layer(Jn.bluff, 0.3, { x: -50, y: 82, tint: dawn ? [0.62, 0.72, 0.84] : undefined }); f.layer(Jn.brush, 0.5, { x: -50, y: 110, tint: dawn ? [0.5, 0.66, 0.76] : undefined });
    D.drawSea(f, t, RIVER, dawn ? [0xf4e0a8, 0x5c9c98, 0x387480, 0x245466] : n >= 29 ? [0xf4fce0, 0x84d0c0, 0x4ca8a8, 0x2c7c88] : [0xe0f4e0, 0x74b8ac, 0x488c90, 0x306c78], 0.12);
    // across the water, those who came to be baptized
    if (n >= 19) for (let i = 0; i < 11; i++) { const x = [148, 160, 176, 214, 226, 238, 300, 340, 354, 392, 403][i], one = i === 6; if (one && n === 26) { f.light(x, 152, 40, clamp(v - 1.4, 0, 1) * 1.6, 1); } if (one && n > 27) continue; D.person(P, x, 162 + Math.round(h2(i, 65) * 3), { who: one ? 'jesus' : ['philip', 'ruth', 'cainan', 'hagar', 'abel', 'naomi'][i % 6], dir: -1, figure: 'crowd', look: n === 26 && !one ? 'ahead' : 'down' }); }
    f.layer(Jn.bank, 1, { x: -40, y: 160 });
    f.layer(Jn.trunk, 1, { x: -20, y: 0 });
    D.windGrass(P, t, [90, 500, 212, 266], [0xeaf0a0, 0x7ca050], { count: 90, seed: 66, on: (x, y) => y > BANK(x) + 5 });
    const cast = {}, W = 176;
    const ask = [[330, 236, 'wordPriest'], [364, 242, 'wordLevite'], [396, 234, 'wordPriest'], [428, 246, 'wordScribe']];
    if (dawn) {
      cast.wjohn = { ...two, person: 'baptist', x: n === 6 ? (v < 0.3 ? 110 : 226) : 226, y: 232, dir: 1, look: n === 8 ? 'down' : 'ahead', hand: n === 7 || n === 15 ? [9, -18] : n === 8 && v > 1 ? [4, -14] : null };
      if (n === 15) { cast.wh1 = { person: 'ruth', ...two, x: 150, y: 240, dir: 1 }; cast.wh2 = { person: 'philip', ...two, x: 122, y: 236, dir: 1 }; f.light(226, 200, 80, 0.6, 1); }
      if (n === 7) { cast.wh1 = { person: 'ruth', ...two, x: v < 0.3 ? 100 : 160, y: 240, dir: 1, look: 'ahead' }; cast.wh2 = { person: 'philip', ...two, x: v < 0.3 ? 80 : 130, y: 236, dir: 1 }; }
      f.light(n === 6 ? 200 : 240, 206, 70, n === 8 ? 0.15 : 0.45, 1);
    } else if (n <= 28) {
      cast.bjohn = { ...two, person: 'baptist', x: 196, y: 234, dir: n === 28 || (n === 23 && v > 1.2) ? -1 : 1, pose: n === 27 && v > 0.8 ? 'kneel' : 'stand', look: n === 23 ? 'up' : n === 27 ? 'down' : 'ahead', hand: n === 20 ? [6, -20] : n === 21 ? (v > 3 ? [8, -13] : null) : n === 23 ? [9, -21] : n === 26 ? (v > 1.2 ? [9, -17] : [8, -10]) : n === 27 ? [8, -3] : n === 28 ? [8, -12] : null };
      ask.forEach(([x, y, who], i) => { const turn = { 21: 0, 22: 2, 24: 3, 25: 3 }[n]; cast[`ask${i}`] = { ...two, person: who, turban: [0xffffff, 0xd4ccd4], x: n === 19 && v < 0.3 ? x + 130 : i === turn && v > 0.5 ? x - (i ? 40 * (i - 0.4) * 0.6 : 34) : x, y, dir: -1, look: n === 26 && v > 1.6 && i % 2 ? 'down' : 'ahead', hand: i === turn && v > 1.4 ? [8, -17] : n === 19 && i === 0 && v > 3.4 ? [8, -16] : null }; });
      if (n === 23) f.light(196, 200, 90, clamp(v - 0.6, 0, 1), 1);
      if (n === 20) f.light(196, 200, 60, 0.6 * clamp(v, 0, 1), 1);
      if (n === 28) D.particles(t, 0.3, 1.4, (i, age, u) => P.line(170 - u * 26, 206 + u * 2, 176 + u * 26, 206 + u * 2, 0xe0f4e0));
    } else {
      const wade = n >= 31;
      cast.cjohn = { ...two, person: 'baptist', x: n === 29 || n === 30 ? 206 : 214, y: 234, dir: 1, look: n === 32 || n === 33 ? 'up' : 'ahead', hand: n === 29 ? [9, -19] : n === 30 ? [7, -14] : n === 31 ? [9, -10] : n === 34 ? [9, -20] : null };
      if (n <= 34) { cast.lamb = { ...two, person: 'jesus', x: n === 29 ? (v < 0.3 ? 452 : 336) : n === 30 ? 312 : 268, y: n === 29 || n === 30 ? 236 : 236, dir: -1, look: n >= 32 ? 'down' : 'ahead' }; f.light(cast.lamb.x, 200, 70 + (n >= 32 ? 40 : 0), n >= 32 ? 1 : 0.5, 1); }
      if (n >= 32) { const g = n === 32 ? clamp((v - 0.8) / 3.4, 0, 1) : 1, e = 1 - (1 - g) ** 2; dove(P.as('dove'), Math.round(lerp(340, 266, e) + Math.sin(g * 6) * 14 * (1 - g)), Math.round(lerp(74, 168, e)), g < 1 ? Math.floor(t * 7) % 2 === 0 : Math.floor(t * 1.4) % 3 === 0); }
      if (wade) D.particles(t, 0.5, 1.6, (i, age, u) => { P.put(262 + h2(i, 67) * 16, 186 + age * 32, 0xf4ffff); });
      A.fall = n >= 32 ? 1 : 0;
      [[116, 240, 'andrew'], [146, 244, 'john']].forEach(([x, y, who], i) => { cast[`hear${i}`] = { ...two, person: who, x, y, dir: 1, look: n === 32 ? 'up' : 'ahead', hand: n === 34 && i ? [4, -15] : null }; });
    }
    D.drawCast(f, s, A.mem, cast, { wjohn: 110, wh1: 100, wh2: 80, bjohn: 196, ask0: 460, ask1: 494, ask2: 526, ask3: 558, cjohn: 206, lamb: 452, hear0: 116, hear1: 146 }, { fade: 0.9, walk: () => ({ pace: 40, max: 4.5 }) });
    willow(f.at(1.1), t, !dawn);
  }

  // ---------------------------------------------------------------- the palm grove at the tenth hour
  const PATH = (x) => 236 + Math.sin(x / 70) * 5;
  function paintPalms(k) {
    const back = k.layer(700, 150), land = k.layer(700, 120), hills = k.layer(600, 60), GOLD = [0xfff0a0, 0xe0b45c, 0xa88448, 0x745c40];
    D.paintRange(hills, { ridge: D.ridge(71, 24, 16, 90, 0.4), cols: [0xf8c878, 0xe4a868, 0xc88c60, 0xb07858], grain: 20, seed: 71 });
    for (let i = 0; i < 26; i++) { const p = D.paintPlant(k, 'date', 72 + i % 5, 0.75 + h2(i, 73) * 0.5, [0xf4cc74, 0xd4a058, 0xa87c4c, 0x805c44]); D.stamp(back, p, Math.round(h2(i, 74) * 680 - 20), 148 - p.h + Math.round(h2(i, 75) * 3)); }
    D.paintLand(land, { top: 150, line: (x) => 188 + Math.sin(x / 60) * 3, bottom: 272, seed: 76, cols: (x, y) => (D.mod(x + y * 1.7 + Math.sin(y / 9) * 6, 128) < 26 + (y - 188) * 0.2 ? [0xa87c4c, 0x80603f, 0x5c4a3a, 0x403834] : [0xf8d88c, 0xdcb468, 0xb0904c, 0x7c743c]), marks: [['grass', 12, [0xfce498, 0xc0a04c, 0x6c5c38]]], over: (x, y, p) => D.trail(x, y, PATH(x - 40), 5 + p * 7, [0xffe8b4, 0xe0b880], 77) });
    const tree = [0, 1, 2].map((i) => D.paintPlant(k, 'date', 81 + i, 1.9 + i * 0.12, [0xf0d468, 0xb09c44, 0x6c743c, 0x3c5038, 0x243830]));
    const dark = D.paintPlant(k, 'date', 85, 2.7, [0x8c7038, 0x5c5434, 0x383c30, 0x20282a]);
    return { back, land, hills, tree, dark, booth: D.paintBooth(k) };
  }
  function palms(f, s, A, t, v, n) {
    const G = A.palms, P = f.at(1), two = { scale: 2 }, cast = {};
    f.camera(s.track('pcam', n <= 36 ? 20 : n === 37 ? 40 : n === 38 ? 60 : n === 39 ? 180 : n <= 41 ? 90 : 180, 4));
    D.shine(f, n <= 38 ? 104 : 206, n <= 38 ? 116 : 140, { r: n <= 38 ? 15 : 20, halo: 220, cols: [0xfffce0, n <= 38 ? 0xffe890 : 0xffb868] });
    f.layer(G.hills, 0.2, { x: -40, y: 136 }); f.layer(G.back, 0.5, { x: -60, y: 48 }); f.layer(G.land, 1, { x: -40, y: 150 });
    const sway = Math.round(Math.sin(t * 0.7));
    [[56, 206, 0], [214, 204, 1], [352, 208, 2], [494, 204, 0], [620, 210, 1]].forEach(([x, y, i]) => D.place(f, G.tree[i], x + (i === 1 ? sway : 0), y));
    const HUT = [484, 236];
    f.layer(G.booth.back, 1, { x: HUT[0] - 62, y: HUT[1] - 79 });
    const dusk = n >= 39;
    if (dusk) { D.fire(P, t, HUT[0] + 40, 232, 4, 12, 1); f.light(HUT[0] + 30, 216, 96, 0.9, 1); }
    if (n <= 38) {
      const J = [[380, 'x'], [n === 36 && v < 0.3 ? 400 : 270], [330], [372]][n - 35];
      cast.pjohn = { ...two, person: 'baptist', x: 118, y: 232, dir: 1, hand: n === 36 && v > 1 ? [9, -19] : null };
      cast.pandrew = { ...two, person: 'andrew', x: n <= 36 ? 158 : n === 37 ? 214 : 300, y: 240, dir: 1, look: 'ahead', hand: n === 38 && v > 4 ? [7, -15] : null };
      cast.pyoung = { ...two, person: 'john', x: n <= 36 ? 86 : n === 37 ? 176 : 264, y: 244, dir: 1 };
      if (n >= 36) cast.pjesus = { ...two, person: 'jesus', x: n === 36 ? (v < 0.3 ? 210 : 290) : n === 37 ? 330 : 354, y: 236, dir: n === 38 && v > 1.4 ? -1 : 1, hand: n === 38 && v > 2 ? [7, -14] : null };
      if (cast.pjesus) f.light(cast.pjesus.x, 206, 70, 0.55, 1);
    }
    if (n === 39 || n === 40) {
      cast.qjesus = { ...two, person: 'jesus', x: HUT[0] + 8, y: 238, dir: -1, pose: 'sit', hand: [8, -12] };
      cast.qandrew = { ...two, person: 'andrew', x: n === 39 && v < 0.3 ? HUT[0] - 110 : HUT[0] - 40, y: 240, dir: 1, pose: n === 39 ? 'sit' : 'sit' };
      cast.qyoung = { ...two, person: 'john', x: n === 39 && v < 0.3 ? HUT[0] - 150 : HUT[0] - 78, y: 244, dir: 1, pose: 'sit' };
      if (n === 40) { cast.qandrew.pose = v > 1.4 ? 'stand' : 'sit'; cast.qandrew.dir = v > 2 ? -1 : 1; cast.qandrew.x = v > 2.4 ? 330 : HUT[0] - 40; f.light(v > 2.4 ? 380 : 440, 210, 60, 0.8, 1); }
    }
    if (n === 41) { cast.randrew = { ...two, person: 'andrew', x: v < 0.3 ? 420 : 284, y: 238, dir: -1, hand: v > 2.6 ? [8, -17] : null, smile: true }; cast.rpeter = { ...two, person: 'peter', x: 244, y: 240, dir: v > 1.6 ? 1 : -1, hand: v > 4 ? [6, -13] : null }; f.light(264, 206, 80, 0.6, 1); }
    if (n === 42) { cast.sjesus = { ...two, person: 'jesus', x: 470, y: 238, dir: -1, hand: v > 2.4 ? [9, -17] : null }; cast.speter = { ...two, person: 'peter', x: v < 0.3 ? 300 : 424, y: 240, dir: 1, look: v > 3 ? 'down' : 'ahead' }; cast.sandrew = { ...two, person: 'andrew', x: v < 0.3 ? 262 : 380, y: 236, dir: 1, smile: true }; f.light(446, 206, 80, 0.8, 1); }
    D.drawCast(f, s, A.mem, cast, { pjohn: 118, pandrew: 158, pyoung: 86, pjesus: 210, qjesus: HUT[0] + 8, qandrew: HUT[0] - 110, qyoung: HUT[0] - 150, randrew: 420, rpeter: 244, sjesus: 470, speter: 300, sandrew: 262 }, { fade: 0.9, walk: () => ({ pace: 38, max: 4 }) });
    f.layer(G.booth.front, 1, { x: HUT[0] - 62, y: HUT[1] - 79 });
    f.layer(G.dark, 1.5, { x: -86, y: 40 });
  }

  // ---------------------------------------------------------------- under the fig tree
  function leaf(L, x, y, r, turn, cols, tone) {
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const d = Math.hypot(a, b), th = Math.atan2(b, a) - turn, lobe = r * (0.52 + 0.46 * Math.abs(Math.cos(th * 2.5))); if (d > lobe) continue; const vein = Math.abs(Math.sin(th * 2.5)) < 0.13 && d > 2; L.put(x + a, y + b, cols[clamp(Math.floor(tone + (Math.sin(th) > 0 ? 0.7 : 0) - (vein ? 1 : 0) + (d > lobe - 1.2 ? 0.5 : 0) + bayer(a + r, b + r) * 0.5), 0, cols.length - 1)]); }
  }
  const SHADE = (x) => 206 + Math.sin(x / 50) * 3 + 14 * clamp((x - 300) / 160, 0, 1);
  function paintFig(k) {
    const land = k.layer(600, 116), hill = k.layer(600, 110), far = k.layer(600, 70), top = k.layer(560, 240), LF = [0xd4e488, 0x7cac5c, 0x3c7850, 0x20544c, 0x123c44, 0x0c2a38];
    D.paintRange(far, { ridge: D.ridge(91, 30, 18, 110, 0.4), cols: [0xd0e4e8, 0xa4c8d4, 0x80acc0, 0x6898b0], grain: 22, seed: 91, foot: 0xe0ecd8 });
    D.paintRange(hill, { ridge: (x) => 52 - 34 * Math.exp(-(((x - 330) / 100) ** 2)) + Math.sin(x / 37) * 3, cols: [0xdce89c, 0xb0cc7c, 0x84ac6c, 0x608c64], grain: 40, seed: 92 });
    D.paintVillage(hill, { x0: 290, x1: 372, base: (x) => 30 + Math.abs(x - 330) * 0.12, cols: [0xffffff, 0xf0e8d8, 0xb8bcc4, 0x7c8ca4], rows: 3, seed: 93, lit: 0 });
    D.paintLand(land, { top: 154, line: (x) => 172 - 7 * Math.sin(x / 90 + 0.4) + Math.sin(x / 31) * 1.5, bottom: 272, seed: 94, cols: (x, y) => { const sx = x - 40, sh = y > SHADE(sx) - (vnoise(sx / 12, y / 5, 95) - 0.5) * 10, dap = vnoise(sx / 10, y / 4, 96) > 0.72; return !sh ? [0xf0f0a0, 0xc8dc78, 0x98c060, 0x70a054] : dap ? [0xc4d878, 0x98bc5c, 0x70a050] : [0x3c7454, 0x2c5c4c, 0x1c4444, 0x12323c]; }, marks: [['grass', 9, [0xe8f0a0, 0x8cb858, 0x4c8c50], (x, y) => y < SHADE(x - 40) - 4], ['grass', 9, [0x589058, 0x2c5c4c, 0x143840], (x, y) => y > SHADE(x - 40) + 6]] });
    const BK = [0xb8b494, 0x80907c, 0x546c68, 0x344c54, 0x1e3440, 0x122430];
    const limb = (x0, y0, x1, y1, w0, w1, bend) => { const m = Math.hypot(x1 - x0, y1 - y0); for (let i = 0; i <= m; i += 0.5) { const u = i / m, x = lerp(x0, x1, u) + Math.sin(u * 3.1) * bend, y = lerp(y0, y1, u), w = lerp(w0, w1, u); for (let d = -w; d <= w; d++) top.put(x + d, y, pick(BK, 1.2 + (d / w + 1) * 1.5 + (vnoise(d / 3, y / 17, 97) - 0.5) * 2, x + d, y)); } };
    limb(470, 239, 452, 96, 34, 24, -14); limb(455, 130, 330, 20, 15, 8, 22); limb(462, 120, 545, 10, 16, 10, 8); limb(440, 110, 400, 0, 12, 10, 0);
    for (let i = 0; i < 7; i++) limb(448 + i * 9, 228, 420 + i * 18, 239, 7, 3, 0);
    const edge = (x) => 62 + 20 * Math.sin(x / 47 + 1) + 34 * clamp((x - 330) / 160, 0, 1) + 60 * clamp((70 - x) / 70, 0, 1) ** 1.4;
    top.rect(0, 0, 560, 26, 0x123c44);
    for (let i = 0; i < 1500; i++) { const x = h2(i, 98) * 560, e = edge(x), y = Math.pow(h2(i, 99), 0.7) * (e + 4), low = y / e; leaf(top, x, y, 7 + Math.floor(h2(i, 100) * 7), 1.57 + (h2(i, 101) - 0.5) * 1.6, LF, 4.3 - low * 2 - (h2(i, 102) > 0.9 && low > 0.7 ? 2 : 0) + (h2(i, 103) - 0.5) * 1.2); }
    return { land, hill, far, top };
  }
  function fig(f, s, A, t, v, n) {
    const G = A.fig, P = f.at(1), two = { scale: 2 }, cast = {}, SEAT = 398;
    f.camera(0);
    D.shine(f, 92, 96, { r: 10, halo: 150 });
    D.drift(f, t, A.cloud, 0.06, 1.2, { x: -70, y: 74 });
    f.layer(G.far, 0.2, { x: -40, y: 116 }); f.layer(G.hill, 0.5, { x: -40, y: 114 }); f.layer(G.land, 1, { x: -40, y: 154 });
    D.windGrass(P, t, [0, 330, 180, 208], [0xf4f4b0, 0xa8cc68], { count: 70, seed: 104 });
    f.layer(G.top, 1, { x: -40, y: 0 });
    if (n === 43 || n === 44) {
      cast.fjesus = { ...two, person: 'jesus', x: v < 0.3 && n === 43 ? 20 : 132, y: 226, dir: 1, hand: n === 43 && v > 3 ? [8, -16] : null };
      cast.fphilip = { ...two, person: 'philip', x: n === 43 ? 192 : 172, y: 230, dir: n === 44 && v > 2 ? 1 : -1, hand: n === 44 && v > 2.4 ? [9, -18] : null };
      f.light(150, 200, 70, 0.3, 1);
    }
    const seated = { ...two, person: 'bartholomew', x: SEAT, y: 236, dir: -1, pose: 'sit' };
    if (n === 43 || n === 44) cast.nath = { ...seated, look: 'down' };
    if (n === 45 || n === 46) { cast.gphilip = { ...two, person: 'philip', x: n === 45 && v < 0.3 ? 190 : 330, y: 238, dir: n === 46 && v > 3 ? -1 : 1, hand: n === 45 && v > 3 ? [8, -17] : n === 46 && v > 3 ? [9, -17] : null, smile: true }; cast.nath = { ...seated, look: n === 45 ? 'ahead' : 'ahead', hand: n === 46 && v < 3 ? [7, -14] : null, pose: n === 46 && v > 3.6 ? 'stand' : 'sit' }; f.light(366, 208, 80, 0.7, 1); }
    if (n >= 47) {
      cast.gjesus = { ...two, person: 'jesus', x: 176, y: 228, dir: 1, hand: n === 47 && v > 2 ? [8, -16] : n === 48 && v > 2.2 ? [9, -18] : n === 50 ? [7, -14] : null };
      cast.hphilip = { ...two, person: 'philip', x: 128, y: 224, dir: 1, smile: true };
      cast.gnath = { ...two, person: 'bartholomew', x: n === 47 ? (v < 0.3 ? 380 : 246) : n === 48 ? 236 : 222, y: 232, dir: n === 48 && v > 3 ? 1 : -1, pose: n >= 49 && v > 0.8 ? 'kneel' : 'stand', look: n >= 49 ? 'up' : 'ahead', hand: n === 49 && v > 1.4 ? [7, -15] : null };
      f.light(190, 200, 80, 0.5, 1);
      if (n === 48) f.light(SEAT, 208, 70, clamp((v - 2.6) / 1.5, 0, 1) * 1.3, 1);
    }
    D.drawCast(f, s, A.mem, cast, { fjesus: 20, fphilip: 192, nath: SEAT, gphilip: 190, gjesus: 176, hphilip: 128, gnath: 380 }, { fade: 0.8, walk: () => ({ pace: 38, max: 4 }) });
    A.spot = n === 48 ? clamp((v - 2.6) / 1.5, 0, 1) : 0;
  }

  // ---------------------------------------------------------------- heaven open
  const TOP = (x) => 236 - 26 * Math.exp(-(((x - 240) / 90) ** 2)) + Math.sin(x / 19) * 1.2;
  function paintOpen(k) {
    const land = k.layer(560, 70), far = k.layer(560, 60), bank = k.layer(560, 220);
    D.paintRange(far, { ridge: D.ridge(111, 26, 16, 120, 0.4), cols: [0xc48c98, 0x94709c, 0x6c5c90, 0x504c80], grain: 22, seed: 111 });
    D.paintLand(land, { top: 200, line: (x) => TOP(x - 40), bottom: 272, seed: 112, cols: [0xf0d088, 0xa8a068, 0x64785c, 0x3c5454, 0x283c4c], marks: [['grass', 13, [0xfce0a0, 0x8c9464, 0x34504c]]] });
    // two banks of cloud drawn back from one another, their inner edges lit
    for (let i = 0; i < 1100; i++) {
      const side = i % 2 ? 1 : -1, y = 6 + h2(i, 113) * 188, gap = 46 + Math.abs(y - 60) * 0.1 + (y / 200) * 34, d = Math.pow(h2(i, 114), 0.8) * (250 - gap), x = 280 + side * (gap + d + 14), r = 8 + h2(i, 115) * 10 + Math.min(14, d * 0.12);
      if (y > 120 && d < (y - 120) * 1.2) continue;
      bank.ellipse(x, y, r, r * 0.72, (px, py) => { const e = Math.abs(px - 280) - gap, u = (py - y) / r, inn = (px - x) * side / r; return pick([0xfffae0, 0xffe0a4, 0xf4b88c, 0xc88c98, 0x8c6c98, 0x5c5088, 0x3c3870], 0.1 + clamp(e / 44, 0, 4.4) + u * 0.5 + inn * 0.35 + (vnoise(px / 9, py / 6, 116) - 0.5) * 0.9, px, py); });
    }
    return { land, far, bank };
  }
  function wings(P, x, y, t, i) {
    const up = Math.sin(t * 2.6 + i) * 0.4;
    for (const sd of [-1, 1]) for (let q = 0; q < 6; q++) { const a = -1.1 + q * 0.26 - up * (1 - q / 8), len = 17 - q * 1.6; for (let j = 2; j < len; j += 0.5) P.put(x + sd * Math.cos(a) * j, y - 17 + Math.sin(a) * j + (j / 9) ** 2, j > len - 2.5 ? 0xb47c94 : q % 2 ? 0xfcd8a8 : 0xffffff); }
  }
  function open(f, s, A, t, v) {
    const G = A.open, k = clamp((v - 0.6) / 3, 0, 1), e = k * k * (3 - 2 * k), P = f.at(1);
    f.camera(0);
    D.shine(f, 240, 40, { r: 6, halo: 90 + Math.round(e * 180), cols: [0xfffcec, 0xffe4a0] });
    if (e > 0) for (let y = 0; y < 214; y++) { const w = (26 + y * 0.2) * e; for (let x = -w; x <= w; x++) if (0.9 * (1 - Math.abs(x) / w) > bayer(Math.round(x + 240), y) - 0.1) f.blendSky(240 + x, y, 0xfff4cc, 0.7); }
    f.layer(G.far, 0.3, { x: -40, y: 182 });
    // the clouds part
    const slide = Math.round((1 - e) * 52);
    const half = A.half; f.layer(half[0], 1, { x: -40 + slide, y: 0 }); f.layer(half[1], 1, { x: 240 - slide, y: 0 });
    f.layer(G.land, 1, { x: -40, y: 200 });
    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? 1 : -1, u = D.mod((i >> 1) / 6 + side * t * 0.028, 1), y = Math.round(lerp(70, 206, u)), x = Math.round(240 + side * (20 + Math.sin(u * 4.4) * 16 + u * 34)), show = clamp(e * 2 - 0.6 - (i % 6) * 0.05, 0, 1) * clamp(Math.min(u, 1 - u) * 9, 0, 1);
      if (show <= 0) continue;
      const Q = f.at(1, { reveal: show, shadow: false }); wings(Q, x, y, t, i); D.person(Q, x, y, { who: 'wordAngel', dir: -side, figure: 'vision', look: side > 0 ? 'down' : 'up' }); f.light(x, y - 14, 16, 0.8 * show, 1);
    }
    const y = Math.round(TOP(240) + 6); D.person(P, 240, y, { who: 'jesus', dir: 1, look: 'up', blink: t % 5 < 0.1, wind: Math.sin(t) });
    [[172, 'bartholomew'], [154, 'philip'], [310, 'andrew'], [328, 'john']].forEach(([x, who]) => D.person(P, x, Math.round(TOP(x) + 7), { who, dir: x < 240 ? 1 : -1, look: 'up', hand: who === 'bartholomew' && v > 2 ? [7, -19] : null }));
    f.light(240, 196, 120, 0.4 + e * 0.8, 1); f.light(160, 220, 40, 0.5, 1); f.light(320, 220, 40, 0.5, 1);
  }

  D.scene({
    id: 'word',
    textArea: 'top',
    verses: {
      '1:1': 'Dark water between black cliffs. A light stands up in the cleft, before there is any sun.',
      '1:2': 'The light lies whole in the water beneath it: the same light, and with it.',
      '1:3': 'Stars come out. Grass and trees grow up along the feet of the cliffs, and birds go over.',
      '1:4': 'People stand on both shores with the light on their faces.',
      '1:5': 'The dark closes in from every side, and the light still shines.',
      '1:6': 'Before sunrise a man comes down to the Jordan, under the willow branches.',
      '1:7': 'The sun edges up, and John points the people to it.',
      '1:8': 'He lays his hand on his own breast and bows his head: he is not the Light.',
      '1:9': 'A hill of dark houses. The light comes up behind it, and window after window kindles.',
      '1:10': 'He walks along the street of the town. Everyone passes him with lowered eyes.',
      '1:11': 'He holds out his hand at a door, and it is shut. One by one the windows go dark.',
      '1:12': 'Another door opens, and a household comes out to him.',
      '1:13': 'They stand round him, and each of them shines.',
      '1:14': 'The Word stands in their street, a man among them, and his glory fills the hill.',
      '1:15': 'John cries out by the river: this is he of whom I spake.',
      '1:16': 'From his light every one of them takes a light, and there is no less of it.',
      '1:17': 'Moses stands on the shore with the tables of stone; Jesus stands in the light itself.',
      '1:18': 'The Son before the light that no man has looked upon. He turns, and makes it known.',
      '1:19': 'By day, priests and Levites from Jerusalem come along the bank to ask John who he is.',
      '1:20': 'John lifts his hand and says it plainly: I am not the Christ.',
      '1:21': 'A priest steps up. Elias? That prophet? John shakes his head.',
      '1:22': 'Another presses him: they must carry back an answer.',
      '1:23': 'John turns to the empty country and cries aloud: a voice, making straight a way.',
      '1:24': 'A Pharisee in dark blue comes to the front.',
      '1:25': 'He points at the river: why then do you baptize?',
      '1:26': 'John points over the water. Among the people on the far bank there is one they do not know.',
      '1:27': 'John goes down on his knees, his hand low, as if at the strap of a shoe.',
      '1:28': 'He turns back to his water at Bethabara, and rings spread on the river.',
      '1:29': 'The next day Jesus comes along the bank, and John holds out his arm: Behold the Lamb of God.',
      '1:30': 'Jesus comes nearer, and John speaks of the man who was before him.',
      '1:31': 'They stand together at the water, and drops fall shining from him.',
      '1:32': 'A dove comes down through the willow branches.',
      '1:33': 'It rests above him and does not go, and light rests with it.',
      '1:34': 'John looks round to the others and says what he has seen.',
      '1:35': 'A palm grove late in the day. John stands with two of his disciples.',
      '1:36': 'Jesus walks by among the palms, and John points him out again.',
      '1:37': 'The two leave John and go after him.',
      '1:38': 'Jesus turns and sees them following. What seek ye?',
      '1:39': 'Come and see. They sit with him under his roof of branches while the sun goes down.',
      '1:40': 'One of the two, Andrew, gets up and hurries out along the path.',
      '1:41': 'He finds his brother Simon among the palms: we have found the Messias.',
      '1:42': 'He brings him to Jesus, who looks at him and gives him a new name, Cephas, a stone.',
      '1:43': 'Green Galilee, seen from under a fig tree. Jesus finds Philip and calls him.',
      '1:44': 'Philip points out over the country, to his own town, Andrew’s and Peter’s town.',
      '1:45': 'He comes in under the leaves to Nathanael with the news.',
      '1:46': 'Nathanael looks doubtful; the white village on the hill is Nazareth. Come and see, says Philip.',
      '1:47': 'Nathanael walks out into the sun, and Jesus greets him.',
      '1:48': 'Jesus points back, and the light falls on the empty place under the fig tree.',
      '1:49': 'Nathanael goes down on his knees: thou art the Son of God.',
      '1:50': 'Jesus tells him he shall see greater things than these.',
      '1:51': 'The clouds part. Angels go up and come down upon the Son of man.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 121, [0xffffff, 0xf4fcfc, 0xd4e8ec, 0xb0d0dc], 0.4);
      const O = paintOpen(k), half = [k.layer(280, 220), k.layer(280, 220)];
      half.forEach((L, i) => { for (let y = 0; y < 220; y++) for (let x = 0; x < 280; x++) { const p = y * 560 + x + i * 280; if (O.bank.mask[p]) L.put(x, y, [O.bank.alb[p * 3], O.bank.alb[p * 3 + 1], O.bank.alb[p * 3 + 2]]); } });
      return { mem: {}, deep: paintDeep(k), town: paintTownHill(k), jordan: paintJordan(k), palms: paintPalms(k), fig: paintFig(k), open: O, half, cloud, stars: D.makeStars(170, 560, 170) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { deep: 184, town: 170, jordan: 158, palms: 180, fig: 170, open: 200 }[where], 2.4);
      f.haze = 0.09; f.wash = 0.5;
      ({ deep, town, jordan, palms, fig, open })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = A.n;
      if (A.where === 'deep' && A.shut > 0.02) for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) { const d = Math.hypot((x - 240) / 150, (y - 150) / 130) + (vnoise(x / 40 + t * 0.12, y / 26 - t * 0.05, 122) - 0.5) * 0.7; if ((d - 0.62) * 1.5 * A.shut > bayer(x, y)) f.blend(x, y, 0x020308, 0.8); }
      if (A.where === 'town' && A.glory > 0.02) { const jx = A.jx || 220; D.shaft(f, t, jx, 258, A.glory * 0.9, { spread: 70, lean: 30, color: 0xffe8b4 }); }
      if (A.where === 'jordan') { if (n >= 29 && n < 35) D.shaft(f, t, n >= 31 ? 268 : 300, 236, n >= 32 ? 0.8 : 0.35, { spread: 34, lean: 80, color: 0xfff4c0 }); if (n <= 8 || n === 15) D.haze(f, t, 146, 190, 0xf4e4c0, 0.5, 0.05); }
      if (A.where === 'palms') { for (const q of [0, 1, 2]) for (let d = 0; d < 260; d++) { const x = 110 + d * 1.5 + q * 40, y = 128 + d * (0.3 + q * 0.22), w = 5 + d * 0.06; for (let j = -w; j < w; j++) if (0.34 * (1 - d / 260) > bayer(Math.round(x), Math.round(y + j))) f.blend(x, y + j, 0xffe8a0, 0.22); } }
      if (A.where === 'fig') { D.shaft(f, t, 398, 236, 0.35 + A.spot * 0.6, { spread: 26, lean: -90, color: 0xf4f8c0 }); }
      if (A.where === 'open') D.shaft(f, t, 240, 214, clamp((v - 1) / 3, 0, 1) * 0.5, { spread: 60, lean: 0, color: 0xfff4d0 });
    },
  });
})(globalThis.Diorama);
