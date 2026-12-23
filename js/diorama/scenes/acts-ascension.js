// Acts 1. A physician writing by one lamp under a wall of scrolls. The Mount of Olives from under a dark old tree, with Jerusalem on one side and
// the Dead Sea shining far down on the other. A tower of cloud that fills the sky, and eleven small men looking up into it. A long attic under
// black roof timbers, full of people praying round their lamps. A red field with nobody in it.
// It also holds D.acts, the painters the other scenes of Acts share (stone walls with openings, paving, columns, billowing cloud, Jerusalem).
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;

  // ---------------------------------------------------------------- shared by the scenes of Acts
  const K = D.acts = {};
  const pick = K.pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  K.num = (ref) => { const [c, v] = ref.split(':').map(Number); return c * 100 + v; };
  // how far a pixel is outside an opening: negative inside it
  K.arch = (cx, half, spring, floor, rise) => (x, y) => (y > floor ? 99 : y >= spring ? Math.abs(x - cx) - half : (Math.hypot((x - cx) / half, (y - spring) / (rise || half)) - 1) * Math.min(half, rise || half));
  K.box = (x0, y0, x1, y1) => (x, y) => Math.max(x0 - x, x - x1, y0 - y, y - y1);
  K.any = (...holes) => (x, y) => Math.min(...holes.map((h) => h(x, y)));
  // one mass of coursed stone, with openings cut in it. shade(x, y) adds to the tone: 0 lit, 4 lost in the dark
  K.masonry = (L, o) => {
    const { cols, seed = 1, course = 14, wide = 32, shade = () => 0, rough = 0.8, rim = 3 } = o;
    for (let y = o.y0 || 0; y < (o.y1 || L.h); y++) for (let x = o.x0 || 0; x < (o.x1 || L.w); x++) {
      const d = o.hole ? o.hole(x, y) : 99;
      if (d < 0 || (o.solid && !o.solid(x, y))) continue;
      const c = Math.floor(y / course), w = wide + (c % 3) * wide * 0.2, xx = x + h2(c, seed) * wide * 1.4, b = Math.floor(xx / w);
      let tone = 0.8 + shade(x, y) + (h2(b, c + seed) - 0.5) * rough + (vnoise(x / 7, y / 5, seed) - 0.5) * 0.8;
      if (y % course === 0 || xx % w < 1) tone += 0.8; else if (y % course === 1) tone -= 0.4;
      if (d < rim) tone -= o.rimLight === undefined ? 1.4 : o.rimLight; else if (d < rim + 1) tone += 0.8;
      L.put(x, y, pick(cols, tone, x, y));
    }
  };
  // paving that runs toward the reader
  K.paving = (L, o) => {
    const { y0, y1 = L.h, cols, rows = 6, wide = 24, cx = L.w / 2, shade = () => 0, seed = 1 } = o;
    for (let y = y0; y < y1; y++) for (let x = 0; x < L.w; x++) {
      const p = (y - y0) / (y1 - y0), q = Math.pow(p, 0.62) * rows, r = Math.floor(q), u = (x - cx) / (0.55 + p), w = wide * (1 + (r % 3) * 0.24), xx = u + h2(r, seed) * w + 4000;
      let tone = 1 + shade(x, p) + (h2(Math.floor(xx / w), r + seed) - 0.5) * 0.9 + (vnoise(x / 9, y / 3, seed) - 0.5) * 0.5;
      if (xx % w < 1.2 || q - r < 0.13) tone += 0.8;
      L.put(x, y, pick(cols, tone, x, y));
    }
  };
  K.column = (L, o) => {
    const { x, w, top = 0, foot, cols, light = -1, dark = 0, cap = true, base = true } = o;
    for (let y = top; y < foot; y++) {
      const up = foot - y, dn = y - top, m = w / 8, wide = base && up < m * 2 ? m * 1.4 : base && up < m * 3 ? m * 0.6 : cap && dn < m * 1.6 ? m * 1.8 : cap && dn < m * 3.4 ? m * 1.8 * (1 - (dn - m * 1.6) / (m * 1.8)) : 0;
      const h = (w / 2) * (0.88 + 0.12 * (1 - up / (foot - top))) + wide;
      for (let d = Math.ceil(-h); d <= h; d++) {
        const u = d / h, shaft = wide === 0;
        const tone = 1.6 + dark + u * -light * -1.7 + (shaft ? Math.cos(Math.asin(clamp(u, -1, 1)) * 11) * 0.45 : 0) + ((base && Math.floor(up) === Math.floor(m * 2)) || (cap && Math.floor(dn) === Math.floor(m * 1.6)) ? 1.2 : 0) + (o.shade ? o.shade(x + d, y) : 0);
        L.put(x + d, y, pick(cols, tone, x + d, y));
      }
    }
  };
  // steps seen from in front: each a pale tread and a shaded riser
  K.steps = (L, o) => {
    const { x0, x1, y0, n, rise, cols, splay = 0, seed = 3, shade = () => 0 } = o;
    for (let r = 0; r < n; r++) for (let j = 0; j < rise + r * (o.grow || 0); j++) {
      const y = y0 + Math.round(r * rise + (o.grow || 0) * r * (r - 1) / 2) + j;
      for (let x = Math.round(x0 - r * splay); x < x1 + r * splay; x++) L.put(x, y, pick(cols, (j < 2 ? 0 : 1.2 + j / rise * 0.6) + (h2(Math.floor((x + r * 13) / 26), r + seed) - 0.5) * 0.6 + ((x + r * 13) % 26 === 0 && j > 1 ? 0.7 : 0) + shade(x, y), x, y));
    }
  };
  // heaped cloud or smoke, from balls [x, y, r], back to front
  K.billow = (L, balls, cols, lx = -0.6, ly = -0.75) => {
    for (const [cx, cy, r] of balls) for (let y = Math.max(0, Math.floor(cy - r)); y <= cy + r && y < L.h; y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= cx + r && x < L.w; x++) {
      const wob = 1 + (vnoise(x / 6, y / 6, 77) - 0.5) * 0.1, u = (x - cx) / r * wob, v = (y - cy) / r * wob, d = u * u + v * v;
      if (d > 1) continue;
      const n = Math.sqrt(1 - d), lit = u * lx + v * ly + n * 0.36;
      L.put(x, y, pick(cols, (0.86 - lit) * (cols.length - 1) * 0.62 + (y / L.h) * 0.6, x, y));
    }
  };
  // Jerusalem from across a valley: the temple on its walled platform with the city heaped round it. k: size
  K.jerusalem = (L, x, base, k, cols, o = {}) => {
    const wall = (x0, x1, y0, y1, dark) => { for (let y = Math.round(y0); y < y1; y++) for (let q = Math.round(x0); q < x1; q++) L.put(q, y, pick(cols, 0.5 + dark + (y - y0) / (y1 - y0) * 0.8 + (y % 5 === 0 ? 0.6 : 0) + (h2(Math.floor((q + (Math.floor(y / 5) % 2) * 4) / 9), Math.floor(y / 5)) - 0.5) * 0.7, q, y)); };
    D.paintVillage(L, { x0: x - 128 * k, x1: x - 44 * k, base: () => base - 4 * k, cols, rows: 3, seed: o.seed || 31, lit: o.lit || 0 });
    D.paintVillage(L, { x0: x + 66 * k, x1: x + 150 * k, base: () => base - 2 * k, cols, rows: 3, seed: (o.seed || 31) + 5, lit: o.lit || 0 });
    wall(x - 60 * k, x + 84 * k, base - 34 * k, base + 4, 0.6);
    for (let q = Math.round(x - 60 * k); q < x + 84 * k; q++) { L.put(q, Math.round(base - 34 * k), cols[0]); if (q % 4 < 2) for (let j = 1; j < 7 * k; j++) L.put(q, Math.round(base - 34 * k) - j, cols[1]); L.put(q, Math.round(base - 41 * k), cols[0]); }
    const T = o.gold || [0xfffdf0, 0xf4e4c0, 0xd8b88c, 0xa88474];
    // the porch in front, broad and tall, with four half columns and a dark door; the house behind it, longer and lower
    const top = Math.round(base - 86 * k), foot = Math.round(base - 34 * k), GOLD = 0xffd470;
    for (let y = Math.round(top + 14 * k); y < foot; y++) for (let q = Math.round(18 * k); q < 62 * k; q++) L.put(x + q, y, pick(T, 1.7 + (y - top) / (50 * k) + (y % 5 === 0 ? 0.4 : 0), x + q, y));
    for (let q = Math.round(18 * k); q < 62 * k; q++) { L.put(x + q, Math.round(top + 14 * k), GOLD); if (q % 4 === 0) L.put(x + q, Math.round(top + 14 * k) - 1, GOLD); if (Math.floor(q / (6 * k)) % 2) for (let j = 0; j < 5 * k; j++) if (q % 3 === 0) L.put(x + q, Math.round(top + 22 * k) + j, T[3]); }
    for (let y = top; y < foot; y++) for (let q = Math.round(-26 * k); q < 24 * k; q++) {
      const u = (q + 26 * k) / (50 * k), h = (y - top) / (foot - top), door = Math.abs(u - 0.5) < 0.11 && h > 0.42, veil = Math.abs(u - 0.5) < 0.15 && h > 0.36;
      const col = [0.13, 0.3, 0.7, 0.87].some((c) => Math.abs(u - c) < 0.045) && h > 0.2, band = Math.abs(h - 0.17) < 0.03 || h < 0.025;
      L.put(x + q, y, band ? GOLD : door ? pick([0x9c5c58, 0x6c3c54, 0x48304c], h * 2, x + q, y) : veil ? GOLD : pick(T, (col ? 0 : 0.9) + u * 0.9 + h * 0.6, x + q, y));
    }
    for (let q = Math.round(-26 * k); q < 24 * k; q++) if (D.mod(q, Math.round(5 * k)) < 3 * k) { L.put(x + q, top - 1, T[0]); L.put(x + q, top - 2, GOLD); }
  };
  K.flame = (f, P, t, x, y, k = 1, r = 60) => { D.fire(P, t + x, x, y, 2 + k * 2, 5 + k * 5, k); f.light(x, y - 4, r, 0.8 * k * (0.93 + 0.07 * Math.sin(t * 7 + x)), 1); };
  K.lamp = (f, P, t, x, y, k = 1, r = 60) => { P.rect(x - 4, y, 9, 3, 0xc88858); P.rect(x + 4, y - 1, 3, 2, 0xa06848); P.rect(x - 3, y + 3, 7, 1, 0x6c4438); K.flame(f, P, t, x + 5, y, k * 0.6, r); };
  K.two = (o) => ({ scale: 2, ...o });

  // where someone starts from (a) and goes to (b) inside a verse
  K.go = (v, a, b, at = 0.3) => (v < at ? a : b);
  // drawCast without a list of starts: it remembers everyone it has met, so they can fade out again
  K.cast = (f, s, A, cast, o = {}) => {
    const all = (A.met = A.met || {}), met = (all[o.set || 0] = all[o.set || 0] || {});
    for (const key of Object.keys(cast)) if (met[key] === undefined) met[key] = cast[key].x;
    return D.drawCast(f, s, A.mem, cast, met, { fade: 0.9, walk: () => ({ pace: 32, max: 5 }), ...o });
  };
  // a crowd in knots: [x, y, width, depth], filled in turn. o: any person options, or (i) => options
  K.crowd = (f, s, A, key, count, knots, o = {}, move) => D.drawCrowd(f, s, A.mem, key, count, (i) => {
    if (!knots) return null;
    const [x, y, w = 50, d = 24] = knots[i % knots.length], extra = typeof o === 'function' ? o(i) : o;
    if (!extra) return null;
    return { x: Math.round(x + (h2(i, 45) - 0.5) * w), y: Math.round(y + (h2(i, 46) - 0.5) * d), scale: 1, ...D.idle(D.mod(i * 7, 5) + (f.now || 0), i, extra.dir || 1), ...extra };
  }, { dur: 2, ...move });
  // people standing in water: nothing of them shows below face(x)
  K.wade = (f, face) => {
    const wrap = (P) => {
      const S = { put(x, y, c) { if (y <= face(x)) P.put(x, y, c); }, glow(x, y, c, a) { if (y <= face(x)) P.glow(x, y, c, a); }, shadow() {} };
      S.as = (name) => wrap(P.as(name));
      return D.shapes(S);
    };
    const g = Object.create(f);
    g.at = (depth, opts) => wrap(f.at(depth, opts));
    return g;
  };
  // a bare branching tree; cols: [lit, shade]. Stands on the layer's foot
  K.bare = (k, seed, tall, girth, cols) => {
    const L = k.layer(Math.round(tall * 1.5), tall), W = L.w;
    const limb = (x, y, a, len, w, d) => {
      for (let i = 0; i < len; i++) {
        a += (h2(d * 31 + i, seed) - 0.5) * 0.18; x += Math.cos(a); y += Math.sin(a);
        const ww = w * (1 - i / len * 0.5);
        for (let q = -ww; q <= ww; q++) L.put(x + q, y, cols[q < -ww * 0.2 ? 0 : 1]);
        if (w > 1 && i > len * 0.35 && h2(i + d * 7, seed + 1) < 0.16) limb(x, y, a + (h2(i, d) > 0.5 ? 0.7 : -0.7), len * 0.6, w * 0.5, d + 1 + i);
      }
    };
    limb(W / 2, tall - 1, -1.55, tall * 0.5, girth, 1); limb(W / 2 + 2, tall * 0.62, -0.8, tall * 0.33, girth * 0.5, 2); limb(W / 2 - 2, tall * 0.66, -2.35, tall * 0.33, girth * 0.5, 3);
    return L;
  };
  // the plumbing every scene of Acts has. places: { name: { horizon, draw } }; place(n), sky(n, v)
  K.scene = (o) => D.scene({
    id: o.id, textArea: 'top', verses: o.verses, quiet: o.quiet,
    setup(k) { return { mem: {}, stars: D.makeStars(140, 520, 150), ...o.setup(k) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = K.num(s.cur), where = o.place(n), P = o.places[where];
      A.where = where; A.n = n; f.now = t; f.place(where);
      D.daylight(f, s, o.skies, o.sky(n, v), P.horizon || 150, o.pace || 2.2);
      f.haze = 0.09; f.wash = P.wash === undefined ? 0.5 : P.wash;
      P.draw(f, s, A, t, v, n);
    },
    post(f, s, A) { if (o.post) o.post(f, s, A, s.now, s.vt, A.n, A.where); },
  });

  // ---------------------------------------------------------------- the story
  const TWELVE = ['peter', 'andrew', 'james', 'john', 'philip', 'bartholomew', 'thomas', 'matthew', 'jamesless', 'thaddaeus', 'zealot'];
  D.PEOPLE.actsLuke = { ...D.PEOPLE.noah, cloth: [0xd8dcd0, 0xa4b0a4, 0x6c7c78], hair: [0x6c4c3c, 0x4c342c] };
  D.PEOPLE.actsJustus = { ...D.PEOPLE.lot, cloth: [0xa8c0d8, 0x7490b0, 0x4c6488] };
  D.PEOPLE.actsMatthias = { ...D.PEOPLE.jabal, cloth: [0xf4d88c, 0xd0a858, 0x94743c] };
  const WHITE = [0xffffff, 0xf4f4ec, 0xd0d4dc];
  const placeOf = (n) => (n <= 102 ? 'desk' : n <= 108 || n === 112 ? 'olivet' : n <= 111 ? 'cloud' : n === 118 || n === 119 || n === 120 ? 'field' : 'attic');
  const SKIES = {
    desk: { cols: [0x140c18, 0x1c1020, 0x241428, 0x2c1830, 0x341c34], amb: [0.86, 0.74, 0.86] },
    day: { cols: [0x4c84bc, 0x84b0cc, 0xc4d4cc, 0xf4e4b8, 0xfff0c4], amb: [1, 0.96, 0.88] },
    eve: { cols: [0x2c2c60, 0x6c4c80, 0xc07880, 0xf4ac78, 0xffd898], amb: [0.86, 0.72, 0.76] },
    night: { cols: [0x081030, 0x142450, 0x284070, 0x486090, 0x7084a4], amb: [0.42, 0.5, 0.8] },
    noon: { cols: [0x2468b4, 0x4c90cc, 0x80b8dc, 0xb8dce4, 0xe4f0e4], amb: [1.05, 1.02, 0.98] },
    glory: { cols: [0x4880b8, 0x88b0cc, 0xdce0cc, 0xfff0bc, 0xfff8d8], amb: [1.06, 1, 0.9] },
    attic: { cols: [0x0c1434, 0x142048, 0x203060, 0x344878, 0x506490], amb: [0.92, 0.86, 1] },
    red: { cols: [0x24101c, 0x501c24, 0x8c3028, 0xcc5c30, 0xf0984c], amb: [0.76, 0.56, 0.56] },
  };
  const skyOf = (n, v) => (n <= 102 ? 'desk' : n === 103 ? ['day', 'eve', 'night', 'day'][Math.floor(v / 1.7) % 4] : n <= 105 ? 'day' : n === 106 ? 'day' : n === 107 ? 'eve' : n === 108 ? 'eve' : n === 109 ? 'noon' : n <= 111 ? 'glory' : n === 112 ? 'eve' : n >= 118 && n <= 120 ? 'red' : 'attic');

  // ---- the writer's room: one wall of scrolls
  function paintDesk(k) {
    const L = k.layer(480, 270), W = [0xf0bc7c, 0xc48450, 0x905840, 0x643c38, 0x402838, 0x24182c, 0x18101f];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const d = Math.hypot((x - 232) / 230, (y - 176) / 150), gx = (x + 6) % 38, gy = (y + 14) % 30;
      let tone = 0.3 + d * 3.7;
      if (y >= 232) tone += 0.8 + (y % 9 === 0 ? 0.8 : 0) + (vnoise(x / 20, y / 2, 5) - 0.5);
      else if (gx < 4 || gy < 4) tone += (gx < 1 || gy < 1 ? -0.8 : 0.2) + (vnoise(x / 3, y / 13, 3) - 0.5) * 0.8;
      else tone += 2.2 - (gy > 25 ? 0.5 : 0);
      L.put(x, y, pick(W, tone, x, y));
    }
    // the scroll ends, lying heaped in their pigeonholes
    for (let c = 0; c < 13; c++) for (let r = 0; r < 8; r++) for (let q = 0; q < 6; q++) {
      if (h2(c * 7 + r, q + 9) < 0.22 + (q > 2 ? 0.3 : 0)) continue;
      const row = q < 3 ? 0 : q < 5 ? 1 : 2, x = c * 38 - 2 + 5.5 + (q < 3 ? q * 10 : q < 5 ? (q - 3) * 10 + 5 : 10), y = r * 30 - 14 + 24.5 - row * 8, d = Math.hypot((x - 232) / 230, (y - 176) / 150);
      if (y > 226) continue;
      for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const e = Math.hypot(i, j); if (e <= 4.4) L.put(x + i, y + j, pick([0xfff0cc, 0xecc890, 0xc08c64, 0x845850, 0x503848, 0x302438, 0x1c1628], d * 3.4 - 0.4 + (Math.abs(e - 2.2) < 0.7 ? 1 : 0) + (i + j > 2 ? 0.7 : 0) + (e < 0.8 ? 1.8 : 0), x + i, y + j)); }
    }
    return L;
  }
  function desk(f, s, A, t, v, n) {
    f.camera(0); f.layer(A.desk, 1);
    const P = f.at(1), up = n === 102 && v > 1.4;
    f.wash = 0.6;
    P.rect(268, 206, 6, 34, 0x4c3038); P.rect(214, 206, 6, 34, 0x4c3038);
    P.rect(172, 218, 34, 5, 0xa86c48); P.rect(174, 223, 4, 20, 0x5c3c3c); P.rect(200, 223, 4, 20, 0x5c3c3c);
    D.person(D.scaled(P, 188, 218, 2), 188, 218, { who: 'actsLuke', dir: 1, pose: 'sit', look: up ? 'up' : 'down', hand: up ? [6, -9] : [10 + Math.round(Math.sin(t * 3) * 1.4), -7], blink: t % 4 < 0.12 });
    P.rect(200, 200, 90, 6, 0xd89c60); P.rect(200, 206, 90, 2, 0x7c4c3c);
    P.rect(206, 197, 52, 3, 0xfff4d4); P.ellipse(258, 197, 4, 4, 0xf0d8a4); P.ellipse(204, 198, 3, 3, 0xf0d8a4);
    for (let i = 0; i < 9; i++) if (i / 9 < (n === 101 ? clamp(v / 5, 0, 1) : 1)) P.rect(209 + i * 4, 198, 3, 1, 0x5c4444);
    K.lamp(f, P, t, 272, 197, 1.2, 170);
    A.beam = s.track('beam', up ? 1 : 0, 2);
    f.light(188, 176, 90, A.beam * 0.7, 1);
  }

  // ---- the Mount of Olives. x runs from the Dead Sea (left) to Jerusalem (right)
  const CREST = (x) => 204 + 26 * ((x - 420) / 400) ** 2 * 2 + Math.sin(x / 26) * 1.6;
  function paintOlivet(k) {
    const far = k.layer(1000, 130), east = k.layer(560, 150), city = k.layer(520, 170), crest = k.layer(1000, 110), vale = k.layer(1000, 90), roof = k.layer(620, 130);
    D.paintRange(far, { ridge: D.ridge(701, 56, 34, 120, 0.4), cols: [0xe0ccd0, 0xb8a8c4, 0x988cb4, 0x7c78a4], foot: 0xf0dcc8, grain: 26, seed: 701, light: 1 });
    // the Dead Sea, far down between its cliffs
    for (let y = 0; y < 150; y++) for (let x = 0; x < 560; x++) { const w = 70 + Math.sin(y / 11) * 22 + y * 1.5, c = 200 - y * 0.2; if (y > 6 && y < 54 && Math.abs(x - c) < w) east.put(x, y, Math.abs(x - c) > w - 3 ? 0xfff0d0 : pick([0xd4f0f0, 0x90c8dc, 0x5c98c4, 0x3c74a8], 0.6 + (vnoise(x / 40, y * 1.2, 704) - 0.5) * 3 + y / 40, x, y)); else if (y > 4) east.put(x, y, pick([0xf4d4b4, 0xdcb098, 0xb88c88, 0x90707c], 0.5 + y / 60 + (vnoise(x / 34, y / 7, 705) - 0.5) * 2.2, x, y)); }
    D.paintRange(vale, { ridge: (x) => 30 + Math.sin(x / 90) * 8 - 10 * Math.exp(-(((x - 760) / 160) ** 2)), cols: [0xc4c088, 0x94a070, 0x6c8064, 0x506858], grain: 40, seed: 706, light: 1 });
    for (let i = 0; i < 150; i++) { const x = h2(i, 707) * 1000, y = 44 + h2(i, 708) * 40; vale.ellipse(x, y, 4, 3, (a, b) => (b < y - 1 ? 0xb4bc8c : 0x64785c)); }
    const CITY = [0xffe8bc, 0xe4bc94, 0xb8908c, 0x846c84];
    D.paintVillage(city, { x0: 60, x1: 210, base: (x) => 108 - (x - 60) * 0.06, cols: CITY, rows: 4, seed: 718, lit: 0.25 });
    D.paintVillage(city, { x0: 280, x1: 440, base: (x) => 100 + (x - 280) * 0.08, cols: CITY, rows: 4, seed: 719, lit: 0.25 });
    K.jerusalem(city, 236, 120, 0.9, CITY, { lit: 0.25 });
    for (let y = 118; y < 170; y++) for (let x = 0; x < 520; x++) if (y > 120 + Math.abs(x - 260) * 0.05 - vnoise(x / 9, 1, 3) * 3) city.put(x, y, pick([0xe4cc98, 0xc0a880, 0x94886c, 0x6c705c], (y - 118) / 22 + (vnoise(x / 20, y / 5, 9) - 0.5) * 1.4, x, y));
    D.paintLand(crest, { top: 168, line: (x) => CREST(x - 60), bottom: 278, seed: 709, swell: 1.3,
      cols: (x, y) => (vnoise(x / 54, y / 12, 710) > 0.72 ? [0xf0e4c0, 0xc8bc98, 0x98947c, 0x6c7064] : [0xccd080, 0x9cac60, 0x6c8850, 0x486c44, 0x305038]),
      over: (x, y) => D.trail(x, y, 236 - (x - 480) * 0.02 + Math.sin(x / 50) * 4, 6 * clamp((x - 560) / 80, 0, 1), [0xf0dcb0, 0xc8a888], 711),
      marks: [['grass', 12, [0xe4e8a0, 0x94a858, 0x44643c]], ['stone', 0.8, [0xfff4e0, 0xc4b4a8, 0x786c78]], ['grass', 1.2, [0xf0a088, 0xcc5c58, 0x804448]]] });
    const OL = [0x7c8c68, 0x5c7054, 0x445844, 0x304438, 0x20302e];
    D.paintGrove(roof, { trunks: 0, girth: 10, base: () => 10, bark: OL, leaf: OL, canopy: 34, seed: 712 });
    return { far, east, city, crest, vale, roof, olive: D.paintPlant(k, 'oak', 713, 1.9, OL), small: D.paintPlant(k, 'oak', 714, 0.55, [0xc4ccac, 0xa0ac8c, 0x7c8c70, 0x607058, 0x485444]) };
  }
  const RING = [[-44, 10], [-62, 18], [42, 9], [60, 17], [-80, 8], [-30, 26], [78, 8], [28, 28], [96, 18], [-100, 20], [4, 32]];
  function olivet(f, s, A, t, v, n) {
    const O = A.olivet, P = f.at(1), J = 420, day = n === 103 ? (v / 1.7) % 4 : 0;
    f.camera(s.track('olCam', n <= 104 ? 190 : n === 105 ? 48 : n === 112 ? 330 : n === 108 ? 230 : 250, 4));
    if (n === 103 && day >= 2 && day < 3) { D.drawStars(f, t, A.stars, 0.9); D.moon(f, lerp(60, 420, day - 2), 100 - Math.sin((day - 2) * 3.14) * 60, 0.8, 9); }
    else if (n === 103) { const u = day >= 3 ? day - 3 : day / 2; D.shine(f, lerp(30, 450, u), 130 - Math.sin(u * 3.14) * 84, { r: 10, halo: 130 }); }
    else D.shine(f, n >= 107 ? 424 : 150, n === 112 ? 112 : n >= 107 ? 100 : 60, { r: n >= 107 ? 15 : 10, halo: 150 });
    f.layer(O.far, 0.12, { x: -60, y: 82 });
    f.layer(O.east, 0.5, { x: -150, y: 132 });
    f.layer(O.city, 0.4, { x: 170, y: 58 });
    f.layer(O.vale, 0.62, { x: -60, y: 158 });
    D.flock(P, t, 5, 110, 0x6c6070);
    f.layer(O.crest, 1, { x: -60, y: 168 });
    D.place(f, O.small, 560, 222); D.place(f, O.small, 92, 230);
    D.place(f, O.olive, 306, 232);
    D.windGrass(P, t, [0, 860, 212, 266], [0xe4e8a8, 0x98a860], { count: 130, seed: 715, on: (x, y) => y > CREST(x) + 8 });
    if (n === 105) for (let i = 0; i < 40; i++) { const Q = f.at(0.5), y = 142 + h2(i, 716) * 40, x = 50 + (h2(i, 717) - 0.5) * (120 + (y - 138) * 3); if (Math.sin(t * 2 + i * 1.7) > 0.3) { Q.glow(x, y, [1, 1, 0.94], 1.2); Q.glow(x + 1, y, [1, 1, 0.94], 1.2); Q.glow(x + 2, y, [0.9, 0.98, 1], 1); } }
    if (n === 104) f.light(300, 130, 120, 0.7 * clamp(v - 0.6, 0, 1), 0.4);
    if (n === 106) f.light(300, 110, 90, 0.9 * clamp(v - 1, 0, 1), 0.4);
    if (n === 108) {
      // lamps lighting farther and farther off
      f.light(300, 130, 120, clamp(v - 0.6, 0, 1), 0.4);
      for (let i = 0; i < 44; i++) { const k = clamp(v * 0.9 - 1.6 - i * 0.09, 0, 1), dep = i < 18 ? 0.62 : 0.12, Q = f.at(dep), x = i < 18 ? 170 + h2(i, 721) * 470 : -40 + h2(i, 721) * 560, y = i < 18 ? 198 + h2(i, 722) * 12 : 146 + h2(i, 722) * 16; if (k > 0) { Q.glow(x, y, [1, 0.84, 0.44], 1.3 * k); Q.glow(x + 1, y, [1, 0.7, 0.3], 1.1 * k); Q.glow(x, y - 1, [1, 0.94, 0.7], 1.2 * k); if (i % 3 === 0) f.light(x, y, 22, 0.7 * k, dep); } }
    }
    const cast = {}, off = n === 112;
    if (!off) cast.jesus = { x: J, y: Math.round(CREST(J) + 14), dir: n === 104 || n === 106 || n === 108 ? 1 : n === 105 ? -1 : Math.sin(t * 0.8) > 0 ? 1 : -1, hand: n === 104 && v > 0.8 ? [8, -18] : n === 105 && v > 1 ? [8, -16] : n === 107 ? [4, -21] : n === 108 ? [8, -20] : n === 106 ? null : [6, -14] };
    TWELVE.forEach((who, i) => {
      const [dx, dy] = RING[i], x = J + dx, out = off ? (v < 0.2 ? 470 : 590) + i * 17 + h2(i, 746) * 8 : x;
      cast[off ? `d_${who}` : who] = { person: who, x: out, y: Math.round(off ? 226 + (i % 3) * 5 : CREST(x) + dy), dir: off ? 1 : n === 105 && v > 1 ? -1 : (n === 104 || n === 108) && v > 1.2 ? 1 : dx < 0 ? 1 : -1, hand: n === 106 && i === 0 && v > 1 ? [8, -17] : n === 106 && i === 2 && v > 2.4 ? [7, -14] : null, look: n === 107 && v > 1 ? 'up' : 'ahead', pose: n === 103 && i % 3 === 0 ? 'sit' : 'stand' };
    });
    D.drawCast(f, s, A.mem, cast, { jesus: J, ...Object.fromEntries(TWELVE.map((w, i) => [w, J + RING[i][0]])), ...Object.fromEntries(TWELVE.map((w, i) => [`d_${w}`, 470 + i * 17 + h2(i, 746) * 8])) }, { walk: () => ({ pace: 30, max: 9 }) });
    if (!off) f.light(J, CREST(J) - 4, 70, 0.5, 1);
  }

  // ---- the cloud
  const TOP = (x) => 246 - 14 * Math.exp(-(((x - 240) / 130) ** 2));
  function paintCloudTower(k) {
    const L = k.layer(480, 250), low = k.layer(560, 60), hill = k.layer(480, 50), veil = k.layer(230, 90), balls = [], C = [0xfff4dc, 0xf8dcc0, 0xe4bcb0, 0xbca4b8, 0x8c90b8, 0x6478a8];
    for (let i = 0; i < 90; i++) { const u = i / 90, y = -30 + u * 246, w = 60 + Math.pow(u, 0.8) * 170; balls.push([250 + (h2(i, 731) - 0.5) * 2 * w, y + h2(i, 732) * 24, 22 + h2(i, 733) * 26 + u * 10]); }
    K.billow(L, balls, C);
    // a hollow up the middle of it, in shade, for the one who rises
    K.billow(L, Array.from({ length: 26 }, (_, i) => [240 + (h2(i, 744) - 0.5) * 46, 58 + i * 6, 15 + h2(i, 745) * 9]), [0xc8acb8, 0xa898b8, 0x8c90b8, 0x7484b0, 0x6478a8]);
    K.billow(veil, Array.from({ length: 26 }, (_, i) => [28 + h2(i, 734) * 174, 32 + h2(i, 735) * 32, 14 + h2(i, 736) * 15]), C.slice(0, 5));
    D.paintRange(low, { ridge: D.ridge(737, 26, 18, 90, 0.4), cols: [0xb8d0dc, 0x94b4cc, 0x7c9cbc, 0x6484a8], grain: 26, seed: 737 });
    D.paintLand(hill, { top: 220, line: TOP, bottom: 272, seed: 738, cols: [0x94a860, 0x6c8850, 0x4c6c44, 0x344e3a], marks: [['grass', 14, [0xdce098, 0x88a054, 0x3c5c3c]]] });
    return { L, low, hill, veil };
  }
  function cloud(f, s, A, t, v, n) {
    const C = A.cloud, P = f.at(1), up = n === 109 ? clamp((v - 1) / 7, 0, 1) : 1, e = up * up * (3 - 2 * up);
    f.camera(0); f.sunAt = [240, 40, 1];
    f.layer(C.L, 1, { y: 0 });
    f.layer(C.low, 1, { x: -30, y: 206 });
    f.layer(C.hill, 1, { y: 220 });
    const y = Math.round(lerp(TOP(240) + 6, 74, e)), gone = clamp((up - 0.8) / 0.2, 0, 1);
    A.jy = y; A.glory = n === 109 ? clamp(v / 2, 0, 1) : 1 - 0.5 * clamp(v / 4, 0, 1);
    if (gone < 1) D.person(D.scaled(f.at(1, { reveal: 1 - gone }), 240, y, 1), 240, y, { who: 'jesus', dir: 1, hand: [7, -15], wind: Math.sin(t) });
    f.light(240, y - 12, 60, 0.34 * (1 - gone * 0.4), 1);
    const drift = s.track('veil', n === 109 ? (v > 5.6 ? 1 : 0) : 1, 2.4);
    if (drift > 0.02) f.layer(C.veil, 1, { x: 125 + Math.round((1 - drift) * -60 + Math.sin(t * 0.3) * 2), y: 22, reveal: drift });
    const cast = {};
    TWELVE.forEach((who, i) => { const x = 146 + i * 17 + (i > 5 ? 16 : 0) + Math.round((h2(i, 739) - 0.5) * 8); cast[`c_${who}`] = { person: who, x, y: Math.round(TOP(x) + 5 + (i % 3) * 4), dir: x < 240 ? 1 : -1, look: n === 111 && v > 1 ? 'ahead' : 'up', hand: n === 109 && v > 3 && i % 4 === 1 ? [6, -21] : null }; if (n >= 110 && (n === 111 || v > 2.4)) cast[`c_${who}`].dir = i < 6 ? -1 : 1; });
    if (n >= 110) { for (const [key, x, d] of [['wA', 118, 1], ['wB', 368, -1]]) cast[key] = { person: d > 0 ? 'angel' : 'angel2', cloth: WHITE, scale: 1, x, y: Math.round(TOP(x) + 7), dir: d, hand: n === 111 && v > 1 ? (v < 3.6 ? [7, -15] : [5, -22]) : null, fade: 1.4 }, f.light(x, TOP(x) - 12, 40, 0.4, 1); }
    D.drawCast(f, s, A.mem, cast, { wA: 118, wB: 368, ...Object.fromEntries(TWELVE.map((w, i) => [`c_${w}`, 146 + i * 17 + (i > 5 ? 16 : 0)])) });
  }

  // ---- the attic
  function paintAttic(k) {
    const L = k.layer(480, 270), W = [0xf4c080, 0xc48854, 0x905c44, 0x60403c, 0x3c2a38, 0x241c30, 0x161424], lit = (x, y) => Math.hypot((x - 240) / 270, (y - 200) / 150) * 3;
    const slope = (x) => 16 + Math.abs(x - 240) * 0.62;
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      if (y > 204) { const p = (y - 204) / 66, u = (x - 240) / (0.5 + p) + 2000; L.put(x, y, pick(W, 0.9 + Math.hypot((x - 240) / 230, (y - 226) / 60) * 2.2 + (u % 34 < 1.3 ? 0.9 : 0) + (h2(Math.floor(u / 34), 1) - 0.5) * 0.8, x, y)); continue; }
      const win = Math.hypot((x - 240) / 24, (y - 78) / 24);
      if (win < 1 && Math.abs(x - 240) > 1 && Math.abs(y - 78) > 1) continue;
      if (y < slope(x)) { const along = (x * (x < 240 ? 1 : -1) + y * 0.62 + 900) % 26; L.put(x, y, pick(W, 1.6 + lit(x, y) + (along < 6 ? -0.7 + along * 0.1 : 1.1) + (vnoise(x / 9, y / 9, 741) - 0.5), x, y)); continue; }
      const c = Math.floor(y / 13); L.put(x, y, pick(W, 0.9 + lit(x, y) + (win < 1.24 ? -1.4 : 0) + (y - slope(x) < 7 ? 1.2 : 0) + (h2(Math.floor((x + c * 11) / 28), c) - 0.5) * 0.8 + (y % 13 === 0 || (x + c * 11) % 28 === 0 ? 0.6 : 0), x, y));
    }
    // the great trusses: two rafters, a tie beam, a king post, all one black shape
    const beam = (x0, y0, x1, y1, w) => { const n = Math.hypot(x1 - x0, y1 - y0); for (let i = 0; i <= n; i++) for (let d = -w; d <= w; d++) { const nx = -(y1 - y0) / n, ny = (x1 - x0) / n, x = x0 + (x1 - x0) * i / n + nx * d, y = y0 + (y1 - y0) * i / n + ny * d; L.put(x, y, pick(W, 3 + lit(x, y) * 0.7 + (ny * d > w * 0.4 ? -1.3 : 0.6) + (vnoise(i / 12, d, 742) - 0.5) * 1.2, x, y)); } };
    beam(0, 176, 240, 24, 8); beam(480, 176, 240, 24, 8); beam(30, 128, 450, 128, 7); beam(150, 124, 196, 62, 5); beam(330, 124, 284, 62, 5); beam(240, 104, 240, 128, 5);
    return { L, city: (() => { const c = k.layer(60, 50); D.paintVillage(c, { x0: 2, x1: 58, base: () => 48, cols: [0x90a4cc, 0x5c70a0, 0x3c5080, 0x283860], rows: 3, seed: 743, lit: 0.6 }); return c; })() };
  }
  const SEATS = Array.from({ length: 84 }, (_, i) => {
    const row = i % 4, side = Math.floor(i / 4) % 2 ? 1 : -1, a = 52 + row * 5 + Math.floor(i / 8) * 15.4 + h2(i, 751) * 9;
    return [240 + side * a, 212 + row * 12 + Math.round(h2(i, 752) * 5)];
  }).filter(([x, y]) => Math.hypot((x - 132) / 26, (y - 246) / 15) > 1);
  const HALLOW = [132, 244];
  function attic(f, s, A, t, v, n) {
    const P = f.at(1), cast = {}, lots = n >= 123;
    f.camera(0);
    D.drawStars(f, t, A.stars, 0.8); f.layer(A.attic.city, 0.1, { x: 210, y: 58 });
    f.layer(A.attic.L, 1);
    for (const [x, y, l] of [[104, 150, 24], [376, 150, 24], [186, 150, 14], [294, 150, 14]]) { P.line(x, 134, x, y, 0x241c30, 1); K.lamp(f, P, t, x - 3, y, 1, 92); }
    const pray = n === 114 || n === 124;
    D.drawCrowd(f, s, A.mem, 'names', SEATS.length, (i) => {
      const [x, y] = SEATS[i]; if (n === 113 && v < 0.4 + i * 0.06) return null;
      const stood = (n === 121 || n === 122) && v > 0.6 + i * 0.06 && i % 3 === 0;
      return { x: Math.round(x), y, dir: x < 240 ? 1 : -1, pose: stood ? 'stand' : pray ? 'kneel' : i % 5 === 4 ? 'kneel' : 'sit', look: pray ? 'down' : n === 116 || n === 117 ? (i % 3 ? 'ahead' : 'down') : 'ahead', hand: pray ? [5, -13] : null };
    }, { fade: 0.9 });
    const X = 240, Y = 234;
    if (n >= 115) cast.uPeter = { person: 'peter', x: lots ? 208 : n === 122 ? (v < 3 ? 222 : 258) : n === 115 && v < 0.3 ? 262 : X, y: Y, dir: lots ? 1 : n === 117 ? -1 : v < 1 || Math.sin(t * 0.5) > 0 ? 1 : -1, hand: n === 115 && v > 1.6 ? [7, -17] : n === 116 ? [8, -20] : n === 121 || n === 122 ? [8, -16] : n === 124 ? [5, -20] : null, look: n === 117 ? 'down' : n === 124 ? 'up' : 'ahead' };
    else {
      const kneel = n === 114 ? { pose: 'kneel', look: 'down', hand: [5, -13] } : {};
      cast.uPeter = { person: 'peter', x: n === 113 && v < 0.3 ? 250 : 224, y: Y, dir: 1, ...kneel };
      cast.uJohn = { person: 'john', x: 262, y: Y + 8, dir: -1, ...kneel };
      cast.uJames = { person: 'james', x: 206, y: Y + 10, dir: 1, ...kneel };
    }
    if (n === 114) cast.uMary = { person: 'mary', x: 240, y: Y + 16, dir: -1, pose: 'kneel', look: 'up', hand: [5, -13] };
    if (lots) {
      const chosen = n === 126 && v > 3;
      cast.justus = { person: 'actsJustus', x: n === 123 && v < 0.3 ? 306 : 262, y: Y, dir: -1, look: n === 124 ? 'down' : 'ahead' };
      cast.matthias = { person: 'actsMatthias', x: n === 123 && v < 1.4 ? 330 : chosen ? 224 : 282, y: Y + 6, dir: chosen && v > 5 ? 1 : -1, look: n === 124 ? 'down' : 'ahead', hand: chosen ? [6, -15] : null };
      P.ellipse(238, 246, 7, 4, 0xb8744c); P.ellipse(238, 244, 6, 2, 0x4c3038); P.rect(232, 244, 2, 3, 0xe0a070);
      if (n === 126) {
        const u = clamp((v - 1) / 1.2, 0, 1), lx = Math.round(240 + u * 22), ly = Math.round(242 - Math.sin(u * 3.14) * 26 + u * 10);
        P.glow(lx, ly, [1, 0.94, 0.7], 1.3); P.glow(lx + 1, ly, [1, 0.9, 0.6], 1.2);
        if (chosen) f.light(cast.matthias.x, 224, 46, 0.8, 1);
      }
      f.light(240, 236, 70, 0.4, 1);
    }
    D.drawCast(f, s, A.mem, cast, { uPeter: 262, uJohn: 268, uJames: 176, uMary: 262, justus: 306, matthias: 330 }, { fade: 0.9, walk: () => ({ pace: 38, max: 4 }) });
    f.light(X, 218, 90, 0.6, 1);
    A.beam = s.track('up', n === 114 || n === 124 || (n === 125) ? 1 : 0, 2);
    // the empty place among the eleven
if (n === 117) A.shade = 1; else A.shade = 0;
    if (n === 125) f.light(HALLOW[0], HALLOW[1], 44, 1.3 * clamp(v - 0.6, 0, 1), 1);
  }

  // ---- the field
  function paintField(k) {
    const far = k.layer(560, 100), land = k.layer(560, 130), house = k.layer(110, 92), tree = k.layer(150, 190), R = [0xf0a070, 0xd06848, 0x9c4038, 0x6c2c34, 0x441c2c];
    D.paintRange(far, { ridge: (x) => 20 + Math.abs(x - 330) * 0.16 + Math.sin(x / 23) * 4 + Math.sin(x / 9) * 1.4, cols: [0xc4705c, 0x94484c, 0x6c3444, 0x4c283c], grain: 30, strata: 9, seed: 761, light: 1 });
    D.paintLand(land, { top: 140, line: (x) => 178 + (x - 280) ** 2 / 5200 + Math.sin(x / 31) * 2, bottom: 272, seed: 762, swell: 1.3, cols: (x, y) => (Math.abs((x + (y - 150) * (x - 280) * 0.012) % 22) < 6 + (y - 170) * 0.05 ? R.slice(1) : R), marks: [['clod', 9, [0xf4b078, 0xa84c3c, 0x4c2030]], ['stone', 0.8, [0xf8c8a0, 0xb07068, 0x5c3444]]] });
    K.masonry(house, { cols: [0xf0a880, 0xb8685c, 0x7c444c, 0x502c40, 0x301c30], seed: 763, course: 9, wide: 20, hole: K.box(44, 40, 62, 91), solid: (x, y) => y > 12 + (vnoise(x / 6, 1, 5) * 12) + (x > 78 ? (x - 78) * 1.1 : 0), shade: (x) => 0.4 + x / 80 });
    // one bare tree, leaning
    const limb = (x, y, a, len, w, d) => { for (let i = 0; i < len; i++) { a += (h2(d * 31 + i, 764) - 0.5) * 0.18; x += Math.cos(a); y += Math.sin(a); const ww = w * (1 - i / len * 0.5); for (let q = -ww; q <= ww; q++) tree.put(x + q, y, q < -ww * 0.3 ? 0x8c4040 : 0x2c1626); if (w > 1 && i > len * 0.35 && h2(i + d * 7, 765) < 0.16) limb(x, y, a + (h2(i, d) > 0.5 ? 0.7 : -0.7), len * 0.6, w * 0.5, d + 1 + i); } };
    limb(70, 188, -1.4, 96, 7, 1); limb(78, 120, -0.8, 62, 3.4, 2); limb(82, 130, -2.4, 58, 3.4, 3);
    return { far, land, house, tree };
  }
  function field(f, s, A, t, v, n) {
    const F = A.field, P = f.at(1);
    f.camera(s.track('fieldCam', n === 118 ? 0 : n === 119 ? 24 : 44, 5));
    D.shine(f, 300, 126, { r: 22, halo: 170, cols: [0xffd890, 0xf08048] });
    f.layer(F.far, 0.3, { x: -30, y: 110 }); f.layer(F.land, 1, { x: -30, y: 140 });
    D.place(f, F.house, 420, 206);
    D.place(f, F.tree, 116, 234);
    const drop = n === 118 ? clamp((v - 2) / 5, 0, 1) : 1;
    // the purse, spilled, and the dark coming over the ground
    P.ellipse(204, 238, 6, 4, 0x4c2834); P.ellipse(203, 236, 4, 2, 0x8c5048);
    for (let i = 0; i < 18; i++) if (i / 18 < clamp(v / 1.6, 0, 1) || n > 118) { const x = 208 + i * 4 + h2(i, 771) * 6, y = 234 + h2(i, 772) * 14; P.glow(x, y, [1, 0.94, 0.86], 1 + 0.3 * Math.sin(t * 2 + i)); P.glow(x + 1, y, [0.84, 0.8, 0.84], 0.9); }
    A.dusk = s.track('dusk', n === 118 ? drop * 0.5 : n === 119 ? 0.12 : 0.66, 3);
    if (n === 119) f.light(330, 186, 90, 1, 1);
    if (n === 119) D.drawCrowd(f, s, A.mem, 'dwellers', 9, (i) => ({ x: Math.round(300 + (i % 3) * 13 + Math.floor(i / 3) * 44), y: 196 + (i % 3) * 5, dir: -1, hand: i % 3 === 0 && v > 1 + i * 0.2 ? [8, -17] : null, look: i % 3 ? 'ahead' : 'down' }));
    else D.drawCrowd(f, s, A.mem, 'dwellers', 9, () => null);
    for (let i = 0; i < 4; i++) { const a = t * 0.24 + i * 1.7, x = 250 + Math.cos(a) * (60 + i * 14), y = 92 + Math.sin(a) * 13 + i * 5; D.bird(P, Math.round(x), Math.round(y), { frame: t * 2 + i, dir: Math.sin(a) > 0 ? -1 : 1, color: 0x2c1626 }); }
  }

  D.scene({
    id: 'acts-ascension', textArea: 'top',
    verses: {
      '1:1': 'A dark room walled with scrolls. By one lamp a man bends over a new roll, writing to his friend Theophilus.',
      '1:2': 'He stops his pen and looks up, remembering the day Jesus was taken, and light comes down on the page.',
      '1:3': 'The Mount of Olives. Days and nights wheel over the hilltop, and Jesus is there among his friends, alive.',
      '1:4': 'He points across the valley to Jerusalem, shining on its hill: wait there.',
      '1:5': 'He turns to the east, where the water of Jordan lies glittering far below.',
      '1:6': 'Peter points to the temple. Lord, is it now that you give Israel back its kingdom?',
      '1:7': 'Jesus lifts his hand, and they all look up at the evening sky.',
      '1:8': 'Lights come out in Jerusalem, then on the hills beyond it, and then along the last ridge of the world.',
      '1:9': 'A tower of white cloud stands over the hill. He goes up before their eyes, and the cloud closes round him.',
      '1:10': 'They go on looking up. On either side of them stands a man in white.',
      '1:11': 'One of the two points to the sky: he will come again the way you saw him go.',
      '1:12': 'At sunset the eleven walk down the mountain toward the city.',
      '1:13': 'A long attic under black timbers. They come in by lamplight, one after another, and find their places.',
      '1:14': 'All of them kneel to pray, Mary among them.',
      '1:15': 'Peter stands up in the middle, with a hundred and twenty sitting round him.',
      '1:16': 'He lifts his hand and speaks of what David wrote long ago about Judas.',
      '1:17': 'He turns to an empty place among them, where the light does not reach. He was one of us.',
      '1:18': 'Red ploughland under a bare tree at sundown. A purse lies burst open and the silver is scattered.',
      '1:19': 'People of the city stand at the edge and point at it. They call it the field of blood.',
      '1:20': 'The light goes, and an empty house stands beside the field with nobody in it.',
      '1:21': 'In the attic, here and there, men stand up: those who were with Jesus all the while.',
      '1:22': 'Peter looks from one to another. One of them must be a witness with us.',
      '1:23': 'Two come forward into the light, Joseph called Justus, and Matthias.',
      '1:24': 'Everyone kneels, and Peter prays: Lord, you know every heart; show us which.',
      '1:25': 'Light rests on the empty place that Judas left.',
      '1:26': 'A lot leaps out of the bowl. Matthias crosses over and stands with the eleven.',
    },
    setup(k) { return { mem: {}, desk: paintDesk(k), olivet: paintOlivet(k), cloud: paintCloudTower(k), attic: paintAttic(k), field: paintField(k), stars: D.makeStars(140, 520, 150) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = K.num(s.cur), where = placeOf(n);
      A.where = where; A.n = n; f.place(where);
      D.daylight(f, s, SKIES, skyOf(n, v), { desk: 200, olivet: 150, cloud: 230, attic: 100, field: 150 }[where], n === 103 ? 1.2 : 2.4);
      f.haze = 0.09; f.wash = 0.5;
      ({ desk, olivet, cloud, attic, field })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'field') D.haze(f, t, 176, 214, 0xf0946c, n === 119 ? 0.04 : 0.2, 14);
      if (A.where === 'desk') D.shaft(f, t, 196, 200, A.beam * 0.8, { spread: 40, lean: 60, color: 0xffe8b8 });
      if (A.where === 'cloud') D.shaft(f, t, 240, 232, A.glory * 0.8, { spread: 46, lean: 0, color: 0xfff4cc });
      if (A.where === 'attic') D.shaft(f, t, n === 125 ? 132 : 240, 244, A.beam * 0.7, { spread: 34, lean: n === 125 ? 108 : 0, color: 0xc4d4ff });
      if (A.where === 'attic' && A.shade) { const k = clamp(s.vt / 2, 0, 1); for (let y = 226; y < 262; y++) for (let x = 100; x < 166; x++) if (k * (1 - Math.hypot((x - 132) / 30, (y - 244) / 14)) * 2 > bayer(x, y)) f.blend(x, y, 0x140c1c, 0.6); }
      if (A.where === 'field' && A.dusk > 0.02) for (let y = 150; y < 270; y++) for (let x = 0; x < 480; x++) if (A.dusk * (0.7 + (y - 150) / 300) > bayer(x, y)) f.blend(x, y, 0x1c0c1c, 0.34);
      if (A.where === 'olivet' && n === 112) D.haze(f, t, 150, 200, 0xf4b890, 0.18, 5);
    },
  });
})(globalThis.Diorama);
