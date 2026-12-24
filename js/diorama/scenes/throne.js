// Revelation 4-5. A door standing open in the night sky; and through it a sea of glass, a throne that is light and colour with an
// emerald ring about it, and four and twenty elders. Four living creatures as tall as towers, all wings and eyes. The search through
// heaven and earth and under the earth, going down. Rings on rings of angels past counting. Every creature in sky, land and sea.
// Its own: green light, and everything turned toward the centre. John is one small figure at the edge of the glass.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, mixc, smooth } = D, R = (D.REV = D.REV || {});       // D.REV: painters shared by this book
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const WHITE = [0xffffff, 0xf4e8d4, 0xc4b4ac], CROWN = [0xfff0a0, 0xe0a040];

  // ---------------------------------------------------------------- shared by the later scenes
  // a wing: feathers from its leading edge (angle a0, the longest) round to a1 (the shortest), with a second row of small ones over
  // them; angles in radians, 0 to the right, -PI/2 up. Pushes the places of its eyes onto `eyes`
  function fan(L, x, y, a0, a1, len, n, C, eyes, dim) {
    for (const [much, lift] of [[1, 0.2], [0.6, -0.5], [0.3, -1]]) for (let i = n; i >= 0; i--) {
      const u = i / n, a = lerp(a0, a1, u), ln = len * much * (1 - 0.5 * u ** 0.8), W = Math.max(1.3, len * 0.085), dx = Math.cos(a), dy = Math.sin(a), turn = Math.sign(a1 - a0);
      const rx = x + Math.cos(a0) * len * 0.2 * (1 - u), ry = y + Math.sin(a0) * len * 0.2 * (1 - u);
      for (let q = 0; q < ln; q += 0.7) {
        const v = q / ln, w = W * (v < 0.7 ? 0.7 + v * 0.43 : Math.sqrt(Math.max(0, 1 - ((v - 0.7) / 0.3) ** 2))), bend = turn * v * v * len * 0.1;
        for (let d = -w; d <= w; d += 0.7) L.put(rx + dx * q - dy * (d + bend), ry + dy * q + dx * (d + bend), C[clamp(Math.floor((dim || 0) + 1.2 + lift + (d * turn / w) * 0.8 + v * 0.9 + (Math.abs(d) > w - 0.8 ? 0.8 : 0) + bayer(x + q, y + d) * 0.4), 0, C.length - 1)]);
      }
      if (much > 0.5 && i % 2 === (much === 1 ? 0 : 1)) eyes.push([rx + dx * ln * 0.76 - dy * turn * len * 0.05, ry + dy * ln * 0.76 + dx * turn * len * 0.05]);
    }
  }
  R.fan = fan;
  const HEAD = {
    lion(L, x, y, r) {
      const M = [0xf4b050, 0xc87830, 0x8c4c28, 0x5c3024], F = [0xffe0a0, 0xe8b068, 0xb87c48];
      for (let j = -r * 1.5; j <= r * 1.6; j++) for (let i = -r * 1.5; i <= r * 1.5; i++) { const a = Math.atan2(j, i), d = Math.hypot(i, j) / (r * (1.32 + 0.14 * Math.sin(a * 11))); if (d < 1) L.put(x + i, y + j, pick(M, d * 1.9 + Math.sin(a * 17) * 0.7, i, j)); }
      L.ellipse(x - r * 0.72, y - r * 0.8, r * 0.26, r * 0.26, F[1]); L.ellipse(x + r * 0.72, y - r * 0.8, r * 0.26, r * 0.26, F[1]);
      L.ellipse(x, y, r * 0.78, r * 0.92, (a, b) => pick(F, 0.5 + Math.abs(a - x) / r * 1.5 + (b - y) / r * 0.4, a, b)); L.ellipse(x, y + r * 0.5, r * 0.46, r * 0.36, 0xfff0d0);
      L.poly([[x - r * 0.22, y + r * 0.2], [x + r * 0.22, y + r * 0.2], [x, y + r * 0.46]], 0x5c3024); L.rect(x, y + r * 0.46, 1, r * 0.3, 0x8c4c28);
      return [[-0.34, -0.1], [0.34, -0.1]];
    },
    calf(L, x, y, r) {
      const F = [0xf0b088, 0xc87850, 0x8c4838, 0x5c2c2c];
      for (const s of [-1, 1]) { L.ellipse(x + s * r * 1.02, y - r * 0.35, r * 0.46, r * 0.22, F[2]); L.poly([[x + s * r * 0.4, y - r * 0.8], [x + s * r * 0.7, y - r * 0.8], [x + s * r * 0.86, y - r * 1.45]], 0xf4e4c4); }
      for (let j = -r; j <= r * 1.35; j++) { const w = r * (j < 0 ? 0.74 : 0.74 - (j / r) * 0.24 + (j > r * 0.85 ? 0.12 : 0)); for (let i = -w; i <= w; i++) L.put(x + i, y + j, pick(F, 0.5 + Math.abs(i / w) * 1.6 + (Math.abs(i) < r * 0.14 && j < 0 ? -0.9 : 0), i, j)); }
      L.ellipse(x, y + r * 1.12, r * 0.5, r * 0.3, 0xf4c8a8); L.rect(x - r * 0.28, y + r * 1.04, r * 0.16, r * 0.14, 0x5c2c2c); L.rect(x + r * 0.14, y + r * 1.04, r * 0.16, r * 0.14, 0x5c2c2c);
      return [[-0.42, 0], [0.42, 0]];
    },
    man(L, x, y, r) {
      L.ellipse(x, y - r * 0.1, r * 1.02, r * 1.2, (a, b) => pick([0x7c5040, 0x54342c, 0x382420], 0.6 + Math.sin((a - x) * 0.9) * 0.6 + (b - y) / r * 0.6, a, b));
      L.ellipse(x, y + r * 0.1, r * 0.72, r * 0.95, (a, b) => pick([0xffdcb0, 0xe8b080, 0xb87c5c], 0.4 + Math.abs(a - x + r * 0.2) / r * 1.6, a, b));
      L.rect(x - r * 0.08, y + r * 0.02, r * 0.16, r * 0.36, 0xb87c5c); L.rect(x - r * 0.24, y + r * 0.6, r * 0.48, Math.max(1, r * 0.08), 0x8c4c40); L.rect(x - r * 0.52, y - r * 0.26, r * 0.36, Math.max(1, r * 0.08), 0x54342c); L.rect(x + r * 0.16, y - r * 0.26, r * 0.36, Math.max(1, r * 0.08), 0x54342c);
      return [[-0.32, -0.05], [0.32, -0.05]];
    },
    eagle(L, x, y, r) {
      for (let j = -r; j <= r * 1.5; j++) { const w = r * (j < 0 ? Math.sqrt(Math.max(0, 1 - (j / r) ** 2)) : 1 + j / r * 0.2) * 0.86; for (let i = -w; i <= w; i++) if (j < r * 1.2 + Math.sin(i * 1.4) * r * 0.2) L.put(x + i, y + j, pick([0xffffff, 0xe8ecf4, 0xb0bcd4, 0x8090b4], 0.4 + (i / w + 0.4) * 1.1 + Math.sin(i * 0.9 + j * 0.5) * 0.5 + j / r * 0.4, i, j)); }
      const b = r * 0.9; L.poly([[x - r * 0.5, y - r * 0.2], [x - r * 1.3, y + r * 0.05], [x - r * 1.45, y + r * 0.6], [x - r * 1.1, y + r * 0.42], [x - r * 0.5, y + r * 0.42]], (i, j) => (j < y + r * 0.1 ? 0xffe070 : j < y + r * 0.34 ? 0xe8a838 : 0xa86c28)); L.rect(x - b, y - r * 0.28, r * 0.9, Math.max(1, r * 0.12), 0x8090b4);
      return [[-0.32, 0]];
    },
  };
  // one of the four living creatures, `s` wide and high: six wings full of eyes, and its own face; returns { L, eyes }
  R.living = function (k, kind, s) {
    const C = { lion: [0xfff0b0, 0xf8c860, 0xdc8c3c, 0xa05830, 0x6c3428], calf: [0xffe0c8, 0xf4a888, 0xcc6858, 0x8c3c48, 0x5c2838], man: [0xffffff, 0xf4e4f0, 0xd4b4dc, 0x9c7cbc, 0x64508c], eagle: [0xecfcff, 0xacdcf0, 0x68a8d8, 0x4070b0, 0x2c4880] }[kind];
    const L = k.layer(s, s), c = s / 2, eyes = [], sh = s * 0.44, len = s * 0.45;
    const both = (off, dy, a0, a1, much, n, dim) => { for (const d of [-1, 1]) { const m = (a) => (d > 0 ? a : Math.PI - a); fan(L, c + d * s * off, sh + s * dy, m(a0), m(a1), len * much, n, C, eyes, dim); } };
    both(0.05, 0.02, -0.12, 1.0, 1.02, 8, 0.7);                       // two spread, two lifted, two that cover it
    both(0.05, 0, -1.12, -0.2, 1.06, 8, 0);
    both(0.045, 0.05, 1.22, 1.75, 1.16, 6, 0.2);
    const r = s * 0.088, hy = sh - s * 0.03, own = HEAD[kind](L, c, hy, r);
    if (r > 6) for (const [a, b] of own) L.rect(c + a * r - (r > 8 ? r * 0.1 : 0), hy + b * r, Math.max(1, r * 0.2), Math.max(1, r * 0.2), 0x20141c);
    return { L, eyes, s };
  };
  // `wide` how open its eyes are, 0 to 1
  R.drawLiving = function (f, t, V, x, foot, wide, o) {
    o = o || {};
    const x0 = Math.round(x - V.s / 2), y0 = Math.round(foot - V.s + Math.sin(t * 1.1 + x) * V.s * 0.012), P = f.at(1, { shadow: false }), big = V.s > 90;
    f.layer(V.L, 1, { x: x0, y: y0, reveal: o.reveal ?? 1, tint: o.tint });
    if ((o.reveal ?? 1) > 0.6) V.eyes.forEach(([a, b], i) => {
      if (D.mod(t * 0.5 + h2(i, 7), 1) < 0.06 || h2(i, 8) > wide) return;
      const X = Math.round(x0 + a), Y = Math.round(y0 + b);
      if (big) { for (let j = -2; j <= 2; j++) { P.glow(X + j, Y, [1, 0.98, 0.84], 1); if (Math.abs(j) < 2) { P.glow(X + j, Y - 1, [1, 0.98, 0.84], 1); P.glow(X + j, Y + 1, [0.9, 0.86, 0.7], 1); } } const q = Math.round(Math.sin(t * 0.7 + i)); P.put(X + q, Y, 0x18202c); P.put(X + q, Y - 1, 0x3c6c7c); } else P.glow(X, Y, [1, 0.96, 0.7], 1.1);
    });
  };
  // a layer at half its size
  R.half = (k, L) => { const H = k.layer(L.w >> 1, L.h >> 1); for (let y = 0; y < H.h; y++) for (let x = 0; x < H.w; x++) { let n = 0; const c = [0, 0, 0]; for (const q of [0, 1, L.w, L.w + 1]) { const p = y * 2 * L.w + x * 2 + q; if (L.mask[p]) { n++; for (let i = 0; i < 3; i++) c[i] += L.alb[p * 3 + i]; } } if (n > 1) H.put(x, y, c.map((v) => v / n)); } return H; };
  // the Lamb, `k` times life size, standing with feet at (x, y): white, with the mark of its death, seven horns and seven eyes
  R.lamb = function (P, x, y, k, dir, t) {
    // painted as light of its own, so that nothing near it burns its shape away
    const S = P.as ? P.as('lamb') : P, W = [[1, 1, 1], [0.96, 0.93, 0.9], [0.8, 0.76, 0.84], [0.56, 0.52, 0.68]], INK = [0.32, 0.3, 0.46], g = (a, b, c) => S.glow(a, b, c, 1);
    const box = (a, b, w, h, c) => { for (let j = 0; j < Math.max(1, h * k); j++) for (let i = 0; i < Math.max(1, w * k); i++) g(Math.round(x + dir * (a * k + i)), Math.round(y - b * k + j), c); };
    const wool = (cx, cy, rx, ry, seed) => { for (let j = -ry - 1; j <= ry + 1; j++) for (let i = -rx - 1; i <= rx + 1; i++) { const curl = Math.sin(i / k * 1.7 + Math.sin(j / k * 1.3 + seed) * 1.2) * Math.cos(j / k * 1.5), d = Math.hypot(i / rx, j / ry) - curl * 0.05; if (d < 1.12) g(cx + dir * i, cy + j, d > 0.98 ? INK : W[clamp(Math.floor(0.2 + (j / ry + 0.5) * 1.1 + curl * 0.7 + bayer(cx + i, cy + j) * 0.5), 0, 3)]); } };
    for (const [a, c] of [[-7, W[3]], [4, W[3]], [-5, W[1]], [6, W[1]]]) { box(a, 7, 2, 6, c); box(a, 1, 2, 1, INK); }
    wool(x, y - 11 * k, 10 * k, 6 * k, 0);
    const hx = x + dir * 11 * k, hy = y - 18 * k;
    wool(hx - dir * k, hy, 4.6 * k, 4.6 * k, 2);
    for (let j = -2 * k; j <= 3 * k; j++) for (let i = 0; i <= 6.4 * k; i++) if (Math.hypot(i / (6.4 * k), j / (3 * k)) < 1) g(hx + dir * i, hy + k + j, j > 1.6 * k ? W[2] : W[1]);
    for (let i = 0; i < 3.4 * k; i++) for (let j = 0; j < 1.6 * k; j++) g(hx - dir * (2 * k + i), hy + j + i * 0.4, W[3]);
    for (let i = 0; i < 7; i++) { const a = -2.7 + i * 0.36, X = Math.cos(a), Y = Math.sin(a); for (let q = 0; q < 4.8 * k; q += 0.6) S.glow(hx + X * (4.6 * k + q), hy + Y * (4.6 * k + q), q > 3 * k ? [1, 0.94, 0.6] : [0.92, 0.66, 0.24], 1); }
    for (let i = 0; i < Math.max(1, k * 0.8); i++) for (let j = 0; j < Math.max(1, k * 0.8); j++) g(hx + dir * (2 * k + i), hy + j, [0.14, 0.1, 0.2]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + t * 0.6; P.glow(hx + Math.cos(a) * 11 * k, hy - k + Math.sin(a) * 9 * k, [1, 0.96, 0.7], 1.1); }
    for (let i = 0; i < 4 * k; i++) for (let j = 0; j < 2; j++) g(x + dir * (4 * k + i * 0.5 + j), y - 15 * k + i, [0.84, 0.24, 0.3]);
  };
  // the book: a scroll written on both sides, with `sealed` of its seven seals still shut, and `open` 0 to 1 unrolled
  R.book = function (P, x, y, sealed, open, k) {
    k = k || 1; const S = P.as ? P.as('book') : P, w = 14 * k, h = (3 + open * 14) * k;
    for (let j = -h; j <= h; j++) for (let i = -w; i <= w; i++) S.glow(x + i, y + j, Math.floor(j / k) % 3 === 0 && Math.abs(i) < w * 0.8 && h2(Math.floor(i / 3 / k), Math.floor(j)) > 0.25 && open > 0.1 ? [0.74, 0.52, 0.26] : [1, 0.97 - (Math.abs(j) / h) * 0.1, 0.84 - (Math.abs(j) / h) * 0.24], 1);
    for (const e of [-1, 1]) { S.rect(x - w - 3 * k, y + e * h - (e < 0 ? 0 : k), w * 2 + 6 * k, k + 1, 0xe0a850); }
    for (let i = 0; i < 7; i++) if (i >= 7 - sealed) { const X = Math.round(x + (i - 3) * 3.6 * k); for (let a = 0; a < 2 * k; a++) for (let b = 0; b < 3 * k; b++) S.glow(X + a, y + b - k, [0.9, 0.24, 0.22], 1); }
  };
  // light with colour in it, and no figure: jasper and sardine stone
  R.presence = function (L, cx, cy, r) {
    for (let y = -r * 1.25; y <= r * 1.25; y++) for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x / r, y / (r * 1.25)); if (d > 1) continue;
      const a = Math.atan2(y, x), ray = Math.sin(a * 12) * 0.018, e = d + ray;
      if (e > 0.6 && (e - 0.6) / 0.4 > bayer(cx + x, cy + y)) continue;
      const q = e + (bayer(cx + x, cy + y) - 0.5) * 0.12;
      L.glow(cx + x, cy + y, q < 0.22 ? [1, 1, 0.97] : q < 0.34 ? [1, 0.95, 0.84] : q < 0.45 ? [1, 0.82, 0.68] : q < 0.56 ? [1, 0.64, 0.54] : q < 0.67 ? [0.94, 0.46, 0.44] : q < 0.78 ? [0.86, 0.7, 0.62] : [0.72, 0.96, 0.84], 1.1);
    }
  };
  // the rainbow round about, all emerald: a whole ring of radius r and thickness w
  R.emerald = function (L, cx, cy, r, w) {
    for (let y = -r - w; y <= r + w; y++) for (let x = -r - w; x <= r + w; x++) {
      const d = (Math.hypot(x, y) - r) / w; if (Math.abs(d) >= 1) continue;
      if ((1 - Math.abs(d)) * 1.7 < bayer(cx + x, cy + y)) continue;
      const q = (d + 1) / 2 + (bayer(cx + x + 1, cy + y) - 0.5) * 0.16;
      L.glow(cx + x, cy + y, q < 0.22 ? [0.16, 0.56, 0.5] : q < 0.42 ? [0.2, 0.76, 0.52] : q < 0.6 ? [0.5, 0.98, 0.66] : q < 0.8 ? [0.84, 1, 0.74] : [0.24, 0.7, 0.58], 0.92);
    }
  };
  R.throne = function (k) {
    const L = k.layer(170, 150), c = 85, G = [0xf4fffa, 0xb8ecd8, 0x74bcb8, 0x4c84a0, 0x385c88, 0x2c3c68], GOLD = [0xfff4b8, 0xf8cc68, 0xcc8c3c, 0x8c5434];
    for (let i = 0; i < 6; i++) { const w = 42 + i * 8.4, y = 108 + i * 7; for (let j = 0; j < 7; j++) for (let x = -w; x <= w; x++) L.put(c + x, y + j, j < 2 ? pick([0xffffff, 0xd8f8ec, 0x9cdccc], Math.abs(x) / w * 2, x, j) : pick(G, 1.7 + Math.abs(x) / w * 2.2 + j * 0.1 + (h2(Math.floor((x + 200) / 15), i) - 0.5) * 0.7, x, y + j)); }
    for (let y = 8; y < 108; y++) for (let x = -36; x <= 36; x++) {
      const post = Math.abs(x) > 29, top = 30 - Math.sqrt(Math.max(0, 1 - (x / 37) ** 2)) * 24;
      if (y < top) continue;
      L.put(c + x, y, post ? pick(GOLD, 0.6 + (Math.abs(x) - 29) / 4 + (y % 14 === 0 ? 1 : 0), x, y) : y < top + 4 ? pick(GOLD, 0.6 + (y - top) / 3, x, y) : pick(G, 2.2 + Math.abs(x) / 24 + Math.sin(x / 3) * 0.5, x, y));
    }
    for (const s of [-1, 1]) { for (let y = 74; y < 108; y++) for (let x = 36; x < 46; x++) L.put(c + s * x, y, pick(GOLD, 0.4 + (x - 36) / 5 + (y < 78 ? -0.4 : 0.3), x, y)); L.ellipse(c + s * 41, 72, 6, 5, (x, y) => pick(GOLD, (y - 66) / 4, x, y)); L.ellipse(c + s * 33, 12, 5, 6, (x, y) => pick(GOLD, (y - 5) / 5, x, y)); }
    return L;
  };
  // an angel drawn large: robe, wings and a face of light, h high
  R.angel = function (k, h, o) {
    o = o || {};
    const L = k.layer(Math.round(h * 1.3), Math.round(h * 1.3)), cx = L.w / 2, foot = L.h - 3;
    const F = o.feathers || [0xffffff, 0xf8f0e4, 0xe0d4d8, 0xb8acc4, 0x8c84ac], a0 = o.raise ?? -1.0;
    for (const d of [-1, 1]) { const m = (a) => (d > 0 ? a : Math.PI - a); fan(L, cx + d * h * 0.06, foot - h * 0.76, m(a0), m(a0 + 1.9), h * 0.68, 11, F, [], 0.3); }
    R.robed(L, cx, foot, h, { cols: o.cols || [0xffffff, 0xfdf2d8, 0xe8d0bc, 0xb4a0b0, 0x80749c], hair: o.hair || [0xf8d890, 0xd8a050, 0xa06c38], girdle: true, feet: o.feet, sleeve: 1, arms: (o.arms || [[[0.08, -0.78, 0.05], [0.18, -0.62, 0.05], [0.2, -0.48, 0.036]], [[-0.08, -0.78, 0.05], [-0.2, -0.84, 0.045], [-0.3, -0.98, 0.03]]]).map((arm) => arm.map((p) => p.map((q) => q * h))) });
    return L;
  };
  R.harp = (Q, x, y, dir) => { for (let i = 0; i < 9; i++) { Q.rect(x + dir * (i * 0.4), y - 9 + i, 1, 1, 0xf4c458); Q.rect(x + dir * (3 + Math.sin(i / 9 * 3.1) * 3), y - 9 + i, 1, 1, 0xffe48c); if (i % 2) Q.rect(x + dir * (i * 0.4 + 1), y - 9 + i, 4, 1, 0xfff8dc); } };

  // ---------------------------------------------------------------- this chapter
  const SKIES = {
    island: { cols: [0x060818, 0x0c1430, 0x142448, 0x244464, 0x447488], amb: [0.4, 0.5, 0.7] },
    glass: { cols: [0x140c34, 0x201c58, 0x1c4474, 0x2c8484, 0x94dcb8], amb: [0.7, 0.74, 0.88] },
    storm: { cols: [0x100820, 0x241038, 0x3c1c4c, 0x583c60, 0x6c7c80], amb: [0.56, 0.54, 0.74] },
    gold: { cols: [0x283478, 0x4c6c9c, 0x7cb4b4, 0xc8e4b8, 0xfcf8cc], amb: [0.94, 0.94, 0.94] },
    hush: { cols: [0x040610, 0x080c20, 0x0c1830, 0x102c40, 0x204c54], amb: [0.3, 0.36, 0.52] },
    beasts: { cols: [0x0c0828, 0x1c1448, 0x30245c, 0x543868, 0x8c5c6c], amb: [0.86, 0.84, 0.94] },
    search: { cols: [0x080818, 0x101430, 0x1c2850, 0x2c4870, 0x587c94], amb: [0.56, 0.6, 0.78] },
    hosts: { cols: [0x101040, 0x201c5c, 0x442c78, 0x8c4c84, 0xe0948c], amb: [0.9, 0.86, 0.94] },
    all: { cols: [0x3c84c0, 0x7cb8d0, 0xbce0d4, 0xf0f0c8, 0xfffce0], amb: [0.98, 0.98, 0.96] },
  };
  const KEY = (ref) => { const [c, n] = ref.split(':').map(Number); return c === 4 ? n : 11 + n; };          // 4:1 is 1, 5:1 is 12
  const placeOf = (q) => (q === 1 ? 'island' : q === 7 || q === 8 ? 'beasts' : q === 14 ? 'search' : q === 22 || q === 23 ? 'hosts' : q === 24 ? 'all' : 'glass');
  const skyOf = (q) => (q === 5 ? 'storm' : q === 15 ? 'hush' : q === 9 || q === 10 || q === 11 || q >= 18 ? 'gold' : 'glass');

  // ---------------------------------------------------------------- behold, a door was opened in heaven
  function paintIsland(k) {
    const back = k.layer(560, 270), rock = k.layer(560, 270);
    D.paintRange(back, { ridge: R.through([[0, 150], [60, 176], [110, 204], [160, 222], [250, 232], [380, 222], [440, 196], [500, 166], [560, 130]], 4, 201), cols: [0x4c6c84, 0x30486c, 0x203050, 0x142038], grain: 16, strata: 8, light: 1, seed: 202 });
    D.paintRange(rock, { ridge: R.through([[0, 60], [30, 92], [62, 150], [96, 204], [130, 236], [200, 246], [300, 250], [370, 240], [430, 214], [470, 160], [520, 96], [560, 70]], 5, 203), cols: [0x34506c, 0x1c2c48, 0x101a30, 0x080e1e], grain: 13, strata: 7, light: 1, seed: 204 });
    const cloud = k.layer(480, 160), rounds = [];
    for (let i = 0; i < 90; i++) { const a = h2(i, 205) * 6.28, r = 34 + h2(i, 206) * 46; rounds.push([240 + Math.cos(a) * r * 1.3, 78 + Math.sin(a) * r * 0.9, 9 + h2(i, 207) * 15, r / 44 - 0.6]); }
    R.billows(cloud, rounds, 240, 78, [0xf4fff0, 0xacecd0, 0x64b0ac, 0x3c7090, 0x284870, 0x1a2c50], { base: 1.9 });
    for (let y = 30; y < 124; y++) for (let x = 200; x < 280; x++) { const d = Math.hypot((x - 240) / 27, (y - 76) / 40); if (d < 1 + vnoise(x / 5, y / 5, 208) * 0.3) cloud.mask[y * 480 + x] = 0; }
    return { back, rock, cloud };
  }
  function island(f, s, A, t, v) {
    const I = A.island, P = f.at(1), open = s.track('hdoor', v < 0.6 ? 0.06 : 1, 2.6);
    f.camera(0); D.drawStars(f, t, A.stars, 0.8);
    D.drawSea(f, t, 196, [0x9cdcc8, 0x2c5870, 0x1c3c5c, 0x0e2040], 0.2);
    // the door, and the light that stands in it
    const w = 24 * open; for (let y = 40; y < 114; y++) for (let x = -w; x <= w; x++) if (y > 60 || Math.hypot(x / Math.max(1, w), (y - 60) / 20) < 1) P.glow(240 + x, y, Math.abs(x) > w - 2 ? [1, 0.86, 0.5] : [1, 1 - (y - 40) / 900, 0.9 - Math.abs(x) / 120], 1.15);
    f.layer(I.cloud, 1, { reveal: clamp(open * 1.3, 0, 1) });
    f.light(240, 90, 260, open * 0.9, 1);
    f.layer(I.back, 1, { x: -40 }); f.layer(I.rock, 1, { x: -40 });
    const cast = { hjohn: { person: 'patmosJohn', x: v < 0.3 ? 214 : 236, y: 250, dir: 1, look: 'up', hand: v > 2.4 ? [6, -20] : null } };
    D.drawCast(f, s, A.mem, cast, { hjohn: 214 }); f.light(236, 236, 60, 0.4 + open * 0.7, 1);
    A.door = open;
  }

  // ---------------------------------------------------------------- the throne, and the sea of glass
  const ELDERS = []; for (let i = 0; i < 24; i++) { const side = i % 2 ? 1 : -1, j = Math.floor(i / 2), front = j < 7, u = front ? j / 6 : (j - 7) / 4; ELDERS.push([Math.round(240 + side * (front ? lerp(218, 104, u) : lerp(204, 122, u))), Math.round(front ? lerp(240, 214, u) : lerp(204, 190, u)), -side, front]); }
  const FOLK = ['noah', 'cainan', 'jared', 'shem', 'amram', 'seth'];
  function paintGlass(k) {
    const floor = k.layer(480, 104), C = [0xf4fff4, 0xb0f0dc, 0x6cc4c4, 0x3c8ca4, 0x285c88, 0x20386c, 0x181c4c];
    for (let y = 0; y < 104; y++) for (let x = 0; x < 480; x++) { const d = Math.abs(x - 240) / (70 + y * 1.8), z = 40 / (y + 5), facet = h2(Math.floor((x - 240) / (y + 12) * 3 + 60), Math.floor(z * 3)); floor.put(x, y, pick(C, 0.7 + d * 1.6 + y / 46 + (facet - 0.5) * 0.7 + (vnoise(x / 40, y / 2, 211) - 0.5) * 0.9, x, y)); }
    const glory = k.layer(300, 300); R.emerald(glory, 150, 150, 102, 13);
    const heart = k.layer(130, 150); R.presence(heart, 65, 75, 56);
    const seat = k.layer(22, 24), GOLD = [0xfff4c0, 0xf4c868, 0xc48840, 0x80502f];
    for (let y = 0; y < 24; y++) for (let x = 0; x < 22; x++) {
      const u = Math.abs(x - 10.5), top = 2 + u * u * 0.05; if (y < top || (y < 9 && u > 8)) continue;
      if (y > 17 && u < 7 && y > 19) continue;                       // it stands on legs
      seat.put(x, y, pick(y < top + 2 || u > 8 || y > 14 ? GOLD : [0x5c9cb0, 0x3c7490, 0x285074], 0.5 + x / 11 + (y === 9 && u > 8 ? -0.8 : 0) + (y > 14 ? 0.4 : 0), x, y));
    }
    return { floor, glory, heart, seat, throne: R.throne(k), four: ['lion', 'calf', 'man', 'eagle'].map((q) => R.living(k, q, 56)), angel: R.angel(k, 84) };
  }
  const CY = 118;
  function glass(f, s, A, t, v, q) {
    const G = A.glass, P = f.at(1), dark = s.track('gdark', q === 15 ? 1 : q === 16 ? 0.3 : 0, 2.4), cast = {};
    const set = s.track('set', q === 2 ? (v < 0.5 ? 0 : 1) : 1, 2.6), bow = s.track('bow', q === 3 ? (v < 0.6 ? 0 : 1) : q > 3 ? 1 : 0, 3), shine = (1 - dark * 0.85) * set;
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 0.5);
    const dim = [1 - dark * 0.72, 1 - dark * 0.66, 1 - dark * 0.56];
    if (dark < 0.9) f.layer(G.glory, 1, { x: 90, y: CY - 150, reveal: bow * (1 - dark) });
    f.layer(G.floor, 1, { y: 176 }); f.water(0, 180, 480, 270, 181, 1);
    if (bow > 0.5 && dark < 0.5) f.layer(G.glory, 1, { x: 90, y: CY - 150, clipBottom: 178 });
    // the four and twenty seats, farther ones first
    const seated = s.track('seats', q >= 4 ? 1 : 0, 2.6), fall = q === 10 || q === 11 || q === 19 || q === 25, sing = q >= 19 && q <= 21;
    f.layer(G.throne, 1, { x: 155, y: 48, reveal: set, tint: dim });
    f.layer(G.heart, 1, { x: 175, y: CY - 75 - 4, reveal: shine * (0.94 + 0.06 * Math.sin(t * 2)) });
    f.light(240, CY, 170, (0.75 + 0.08 * Math.sin(t * 1.7)) * shine, 1); f.light(240, 214, 210, 0.42 * shine, 1);
    if (q >= 6) [[152, 184, 0], [328, 184, 1], [166, 118, 2], [314, 118, 3]].forEach(([x, y, i]) => { const down = s.track(`fall${i}`, q === 19 || q === 25 ? 9 : 0, 1.6); R.drawLiving(f, t, G.four[i], x, y + down, 1, { reveal: clamp((q === 6 ? v - 1.4 - i * 0.6 : 2) / 1.2, 0, 1) * (1 - dark), tint: dim }); if (q === 9 && v > i * 0.4) f.light(x, y - 28, 60, 0.8, 1); });
    [...ELDERS.keys()].sort((a, b) => ELDERS[a][1] - ELDERS[b][1]).forEach((i) => {
      const [x, y, dir, front] = ELDERS[i], j = Math.floor(i / 2), show = q === 4 ? clamp((v - 0.4 - j * 0.24) / 0.7, 0, 1) : seated;
      if (show <= 0.02 || (dark > 0.7 && q === 15)) return;
      const Q = f.at(1, { reveal: show });
      f.layer(G.seat, 1, { x: x - 11, y: y - 23, reveal: show, tint: dim });
      const off = fall && v > 0.5 + j * 0.12, crownless = (q === 10 && v > 1.6 + j * 0.1) || q === 11, ex = x + (off ? dir * 13 : 0), ey = y + (off ? 5 : -7);
      if (q === 16 && i === 11 && v > 0.4) return;
      const held = !sing ? undefined : i % 2 ? R.cup : (H, a, b) => R.harp(H, a, b, dir);
      const opts = { who: FOLK[j % 6], old: true, cloth: WHITE, turban: crownless ? undefined : CROWN, dir, pose: off ? 'kneel' : 'sit', look: off ? 'down' : 'ahead', hand: sing ? [7, -10] : null, blink: (t + i * 0.7) % 4.4 < 0.12, figure: 'elder' };
      D.person(Q, ex, ey, opts); if (held) D.drawHeld(Q, ex, ey, { ...opts, held, hand: [7, -10] });
      if (q === 10 || q === 11) { const u = smooth(clamp((q === 11 ? 9 : v - 1.7 - j * 0.1) / 1.5, 0, 1)); if (u > 0) { const cx = lerp(x, 240 + (i - 11.5) * 5.6, u), cy = lerp(y - 26, 226 + (i % 3) * 5, u) - Math.sin(u * 3.14) * 20; P.rect(cx - 2, cy, 5, 2, 0xffdc70); P.put(cx - 2, cy - 1, 0xffdc70); P.put(cx, cy - 1, 0xfff4b8); P.put(cx + 2, cy - 1, 0xffdc70); } }
    });
    // seven lamps of fire
    if (q >= 5) for (let i = 0; i < 7; i++) { const x = 240 + (i - 3) * 24, k = (q === 5 ? clamp((v - 1 - i * 0.25) / 0.5, 0, 1) : 1) * (1 - dark * 0.6); if (q === 10 || q === 11) continue; P.rect(x - 5, 207, 11, 3, 0xf4c868); P.rect(x - 3, 210, 7, 2, 0xb47838); P.rect(x, 212, 1, 7, 0xe0a850); P.rect(x - 3, 219, 7, 1, 0xf4c868); if (k > 0) R.flame(P, t + i, x, 207, 0.85 * k); f.light(x, 204, 26, 0.5 * k, 1); }
    if (q === 5) A.bolt = v;
    // the Lamb in the midst
    if (q >= 17) { const near = s.track('lambX', q === 17 ? 0 : q === 18 && v < 0.3 ? 0 : 1, 2), k = q === 17 ? smooth(clamp((v - 0.6) / 1.8, 0, 1)) : 1; if (k > 0.1) { R.lamb(f.at(1, { reveal: k }), 240, Math.round(lerp(206, 199, near)), 2, -1, t); f.light(240, 184, 60, 0.12 * k, 1); } }
    // the book, held out from the light on its right side
    if (q >= 12) { const took = s.track('took', q >= 18 && !(q === 18 && v < 2.4) ? 1 : 0, 1.4), shown = q === 12 ? smooth(clamp((v - 0.5) / 1.6, 0, 1)) : 1; if (shown > 0.05) { const x = lerp(lerp(236, 203, shown), 212, took), y = lerp(128, 184, took); if (took < 0.02 || q >= 18) { for (let i = 0; i < 30 * shown * (1 - took); i++) P.glow(x + 12 + i * 0.7, y + Math.sin(i / 3 + t * 2) * 2, [1, 0.9, 0.7], 1); R.book(P, Math.round(x), Math.round(y), 7, 0, 1); f.light(x, y, 44, 0.8 * shown, 1); } } }
    if (q === 13) { const y = Math.round(lerp(150, 262, smooth(clamp(v / 1.6, 0, 1)))); f.layer(G.angel, 1, { x: 76 - G.angel.w / 2 + 20, y: y - G.angel.h, reveal: clamp(v / 0.8, 0, 1) }); f.light(96, 200, 110, 0.6, 1); }
    if (q === 20 || q === 21) { D.drawCrowd(f, s, A.mem, 'redeemed', 34, (i) => { const side = i % 2 ? 1 : -1; return { x: Math.round(240 + side * (12 + (i >> 1) * 11 + h2(i, 212) * 6)), y: Math.round(250 + h2(i, 213) * 16), dir: -side, look: 'up', scale: 1, cloth: q === 21 && v > 0.8 + (i >> 1) * 0.08 ? WHITE : undefined, turban: q === 21 && v > 1.2 + (i >> 1) * 0.08 ? CROWN : undefined }; }, { fade: 1 }); f.light(240, 250, 230, 0.4, 1); }
    // John, at the edge of the glass
    const jx = q === 2 && v < 0.3 ? 100 : 124;
    if (q !== 13 && q !== 20 && q !== 21) { cast.gjohn = { person: 'patmosJohn', x: jx, y: 256, dir: 1, look: q === 15 ? 'down' : 'up', pose: q === 15 || q === 25 || (q === 3 && v > 2.6) ? 'kneel' : 'stand', hand: q === 15 ? [4, -12] : null }; f.light(jx, 244, 40, q === 15 ? 0.9 : 0.5, 1); }
    if (q === 16) { cast.speaks = { person: 'noah', old: true, cloth: WHITE, turban: CROWN, x: v < 0.4 ? 92 : 144, y: 254, dir: v > 3 ? 1 : -1, hand: v > 2 ? [8, -19] : null }; f.light(140, 240, 50, 0.8, 1); }
    D.drawCast(f, s, A.mem, cast, { gjohn: 100, speaks: 92 }, { fade: 0.8 });
    A.vials = sing ? 1 : 0;
  }

  // ---------------------------------------------------------------- the four living creatures, full of eyes
  function beasts(f, s, A, t, v, q) {
    const P = f.at(1), pulse = q === 8 ? Math.max(0, ...[0.8, 2.2, 3.6].map((a) => 1 - Math.abs(v - a) / 0.6)) : 0;
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 0.7);
    f.layer(A.glass.floor, 1, { y: 214 }); f.water(0, 214, 480, 270, 216, 1);
    [[3, 402, 226], [2, 288, 212], [1, 182, 218], [0, 72, 230]].forEach(([i, x, y]) => {
      const k = q === 8 ? 1 : clamp((v - 0.3 - i * 1.1) / 1, 0, 1);
      R.drawLiving(f, t, A.four[i], x, y, q === 8 ? 0.4 + clamp(v / 2.4, 0, 1) * 0.6 : 0.4 * k, { reveal: 1, tint: [0.3 + k * 0.7, 0.3 + k * 0.7, 0.42 + k * 0.58] });
      f.light(x, y - 92, 96, 0.55 * k + pulse * 0.6, 1);
    });
    D.person(P, 236, 262, { who: 'patmosJohn', dir: q === 7 && v < 2.6 ? -1 : 1, look: 'up', blink: t % 4 < 0.12 }); f.light(236, 250, 40, 0.8, 1);
    A.pulse = pulse;
  }

  // ---------------------------------------------------------------- no man in heaven, nor in earth, neither under the earth
  const LAND = 292;
  function paintSearch(k) {
    const earth = k.layer(560, 420), C = [0xb0a090, 0x7c6c70, 0x544858, 0x383044, 0x241e34, 0x161226];
    const top = (x) => LAND + Math.sin(x / 60) * 9 - 26 * Math.exp(-(((x - 300) / 90) ** 2));
    const CAVES = [[120, 420, 78, 28], [300, 470, 104, 34], [450, 400, 64, 26], [210, 540, 90, 30], [420, 548, 96, 32]];
    for (let y = 0; y < 420; y++) for (let x = 0; x < 560; x++) {
      const w = y + 250, g = top(x), d = w - g; if (d < 0) continue;
      let cave = 9; for (const [cx, cy, rx, ry] of CAVES) { const e = Math.hypot((x - cx) / rx, w > cy + ry * 0.5 ? 9 : (w - cy) / ry) + (vnoise(x / 9, w / 7, 221) - 0.5) * 0.22; cave = Math.min(cave, e); }
      if (cave < 1) { earth.put(x, y, pick([0x4c5c74, 0x30405c, 0x1e2a44, 0x121a30], 0.5 + cave * 2.2, x, w)); continue; }
      const strat = d + Math.sin(x / 47) * 8 + vnoise(x / 22, w / 20, 222) * 12;
      earth.put(x, y, d < 3 ? 0x9cb088 : cave < 1.05 ? C[1] : pick(C, 1.5 + d / 110 + (D.mod(strat, 26) < 3 ? 1 : 0) + (h2(Math.floor(strat / 26), 3) - 0.5) * 0.9 + (vnoise(x / 5, w / 3, 223) - 0.5) * 0.8, x, w));
    }
    return { earth, CAVES, top };
  }
  function search(f, s, A, t, v) {
    const S = A.search, P = f.at(1), cy = s.track('down', v < 1 ? 0 : v < 3 ? 160 : 330, 2.2);
    f.camera(0, cy); D.overcast(f); D.drawStars(f, t, A.stars, 0.9);
    // heaven: a silent company, wings folded, heads down
    for (let i = 0; i < 13; i++) { const x = 30 + i * 35, y = 150 + Math.round(((i - 6) / 6) ** 2 * 26); R.wings(P, x, y, 1, i < 6 ? 1 : -1, 0.15, t * 0.3 + i); D.person(P, x, y, { who: 'angel', cloth: WHITE, dir: i < 6 ? 1 : -1, look: 'down', figure: 'crowd' }); }
    f.light(240, 140, 230, 0.35, 1);
    f.layer(S.earth, 1, { x: -40, y: 250 });
    for (let i = 0; i < 17; i++) { const x = 20 + i * 27 + Math.round(h2(i, 224) * 10); D.person(P, x, Math.round(S.top(x + 40)) + 2, { who: D.FOLK[i % 16], dir: i % 2 ? 1 : -1, look: (t + i) % 5 < 2 ? 'down' : 'ahead', figure: 'crowd', blink: (t + i) % 4 < 0.1 }); }
    f.light(120, LAND, 120, 0.3, 1); f.light(340, LAND - 20, 130, 0.35, 1);
    S.CAVES.forEach(([cx, y, rx, ry], c) => { for (let i = 0; i < 4 + (c % 2); i++) { const x = Math.round(cx - 40 + (i - 1.8) * rx * 0.36); D.person(P, x, Math.round(y + ry * 0.5 + 3), { who: D.FOLK[(i * 3 + c) % 16], cloth: [0xc0ccd8, 0x8c98b0, 0x5c6480], dir: i < 2 ? 1 : -1, pose: i % 2 ? 'sit' : 'stand', look: 'down', figure: 'crowd' }); } f.light(cx - 40, y, rx, 0.5, 1); });
    f.warmColor = [0.8, 0.9, 1];
  }

  // ---------------------------------------------------------------- ten thousand times ten thousand
  function hosts(f, s, A, t, v, q) {
    const P = f.at(1), X = 240, Y = 126, joy = s.track('joy', q === 23 ? 1 : 0, 1.6);
    f.camera(0); D.overcast(f);
    f.layer(A.small.dust, 1, { reveal: clamp((v + (q === 23 ? 9 : 0)) / 4, 0, 1) });
    for (let r = 13; r >= 0; r--) {
      const k = clamp((v + (q === 23 ? 9 : 0)) * 2.6 - r * 0.8, 0, 1); if (k <= 0) continue;
      const rad = 34 + r * 9 + r * r * 1.35, n = Math.round(24 + r * 6), size = 1 + r * 0.22, turn = t * 0.05 * (r % 2 ? 1 : -1) / (1 + r * 0.12), hue = r / 13;
      const C = [mixc(0xffffff, 0xffe0c8, hue), mixc(0xffe8a8, 0xe090a0, hue), mixc(0xe8b468, 0x7c4c8c, hue)];
      for (let i = 0; i < n; i++) {
        const a = (i + (h2(i, r + 260) - 0.5) * 0.5) / n * 6.283 + turn + r * 0.7, R1 = rad * (1 + (h2(i, r + 270) - 0.5) * 0.12), x = X + Math.cos(a) * R1 * 1.16, y = Y + Math.sin(a) * R1 * 0.94; if (x < -8 || x > 488 || y < -8 || y > 278) continue;
        if (k < h2(i, r + 230)) continue;
        const up = (Math.sin(t * 2.4 + i * 1.7 + r) * 0.5 + 0.5) * 0.7 + joy * 0.5, w = 2.4 * size;
        for (let g = 1; g <= w; g++) for (const e of [-1, 1]) for (let h = 0; h < Math.max(1, size * 1.1); h++) P.put(x + e * g, y - g * up * 0.9 + h - size, C[g > w * 0.6 ? 1 : 0]);
        for (let g = -size; g < size * 2; g++) for (let e = -Math.max(0, size * 0.4 + g * 0.16); e <= Math.max(0, size * 0.4 + g * 0.16); e++) P.put(x + e, y + g, g > size ? C[2] : C[0]);
        P.glow(x, y - size - 1, [1, 0.94, 0.7], 1);
      }
    }
    f.layer(A.small.ring, 1, { x: X - 40, y: Y - 40 }); f.layer(A.small.heart, 1, { x: X - 20, y: Y - 24 });
    R.lamb(P, X, Y + 20, 0.7, -1, t);
    f.light(X, Y, 250, 0.7 + joy * 0.5 + Math.sin(t * 3) * 0.05, 1);
    A.joy = joy * (0.7 + 0.3 * Math.sin(t * 2.4));
  }

  // ---------------------------------------------------------------- every creature in heaven, on the earth, under the earth, and in the sea
  const SURF = 150, SHORE = R.shoreAll = (y) => 300 - (y - SURF) * 0.62 + Math.sin(y / 13) * 7 + Math.sin(y / 5) * 2;
  function paintAll(k) {
    const deep = k.layer(480, 122), land = k.layer(560, 200), far = k.layer(560, 80);
    D.paintRange(far, { ridge: D.ridge(241, 46, 40, 90, 0.5), cols: [0xe8f4f0, 0xb4d4dc, 0x8cb8cc, 0x749cbc], foot: 0xf0f8e4, grain: 24, snow: 10, seed: 241 });
    for (let y = 0; y < 122; y++) for (let x = 0; x < 480; x++) deep.put(x, y, y === 0 ? 0xffffff : pick([0xb0f0e4, 0x64c8cc, 0x3c9cb4, 0x2c7498, 0x24547c, 0x1c3c60], y / 26 + Math.max(0, Math.abs(x - 150) - 60) / 150 + Math.sin((x - y * 0.7) / 17) * 0.4, x, y));
    const top = (x) => SURF - 4 - 36 * smooth(clamp((x - 290) / 200, 0, 1)) + Math.sin(x / 23) * 2;
    for (let y = 0; y < 200; y++) for (let x = 0; x < 560; x++) {
      const w = y + 80, g = top(x); if (w < g || (w >= SURF && x < SHORE(w)) || (w < SURF && x < SHORE(SURF) - (SURF - w) * 0.2)) continue;
      const d = w - g, cave = Math.hypot((x - 404) / 58, (w - 226) / 22) + (vnoise(x / 8, w / 6, 242) - 0.5) * 0.24, strat = d + Math.sin(x / 40) * 6;
      if (cave < 1 && w < 238) land.put(x, y, pick([0xe8b878, 0xa87458, 0x644848, 0x3c2c3c], 0.4 + cave * 2.4, x, w));
      else land.put(x, y, d < 9 + vnoise(x / 4, 1, 243) * 5 ? pick([0xe0f0a0, 0xa8cc6c, 0x70a050, 0x4c7c48], d / 4, x, w) : pick([0xe8c898, 0xc89c74, 0x9c7058, 0x74504c, 0x543c44], 0.8 + d / 44 + (D.mod(strat, 20) < 2 ? 1 : 0) + (h2(Math.floor(strat / 20), 5) - 0.5) + (vnoise(x / 4, w / 3, 244) - 0.5) * 0.7, x, w));
    }
    return { deep, land, far, top, whale: R.half(k, D.paintWhale(k, 0)), oak: D.paintPlant(k, 'oak', 245, 0.72, [0xf0f49c, 0xbcd868, 0x84b450, 0x548840, 0x306440]) };
  }
  function all(f, s, A, t, v) {
    const W = A.all, P = f.at(1), up = clamp(v / 3, 0, 1);
    f.camera(0); D.shine(f, 168, 44, { r: 13, halo: 220 });
    f.layer(W.far, 1, { x: -40, y: 74 });
    f.layer(W.deep, 1, { y: SURF });
    D.flock(P, t, 9, 74, 0x4c7088);
    for (let i = 0; i < 40; i++) { const x = D.mod(h2(i, 246) * 300 + t * 6, 300); P.rect(x, SURF + 1 + (i % 3), 5, 1, 0xffffff); }
    f.layer(W.whale, 1, { x: Math.round(48 + Math.sin(t * 0.3) * 5), y: Math.round(158 + Math.sin(t * 0.7) * 4 - up * 6) });
    for (let i = 0; i < 46; i++) { const c = i % 4, x = Math.round(30 + c * 62 + Math.sin(t * 0.5 + c) * 22 + (h2(i, 247) - 0.5) * 40), y = Math.round(166 + (c % 2) * 72 + (h2(i, 248) - 0.5) * 20 - up * 5), d = Math.cos(t * 0.5 + c) > 0 ? 1 : -1; if (x < SHORE(y) - 46) { P.rect(x, y, 4, 2, [0xffc458, 0xff8c70, 0xf4f8fc][c % 3]); P.put(x - (d > 0 ? 1 : -4), y, 0xe08850); P.put(x + (d > 0 ? 3 : 0), y, 0x24344c); } }
    f.layer(W.land, 1, { x: 0, y: 80 });
    const g = (x) => Math.round(W.top(x)) + 3;
    D.place(f, W.oak, 440, g(440)); 
    for (const [kind, x, d] of [['lion', 330, -1], ['sheep', 356, -1], ['deer', 384, -1], ['ox', 414, -1], ['rabbit', 312, -1]]) D.creature(P, kind, x, g(x), { dir: d, frame: 0 });
    for (const [who, x] of [['noah', 366], ['ruth', 398], ['son', 428], ['cainan', 464]]) D.person(P, x, g(x) + 1, { who, dir: -1, look: 'up', hand: v > 1.4 + (x % 7) * 0.2 ? [7, -19] : null, figure: 'crowd' });
    for (const [x, who] of [[380, 'jared'], [402, 'wife'], [424, 'seth']]) D.person(P, x, 238, { who, dir: -1, look: 'up', hand: v > 2.4 ? [7, -18] : null, figure: 'crowd' });
    f.light(402, 220, 70, 0.4 + up * 0.8, 1); f.light(168, 160, 240, 0.4 * up, 1);
    A.allUp = up;
  }

  D.scene({
    id: 'throne',
    textArea: 'top',
    focus: Object.fromEntries('4:2 4:3 4:4 4:5 4:6 4:9 4:10 4:11 5:1 5:2 5:5 5:6 5:7 5:8 5:9 5:10 5:11 5:12 5:13 5:14'.split(' ').map((v) => [v, 240])), // on a phone: the throne in the middle
    verses: {
      '4:1': 'Night on the island. Above John a door stands open in the clouds, full of light.',
      '4:2': 'He is standing by a sea of glass. A throne is set there, and what sits on it is light.',
      '4:3': 'The light is clear as jasper and red as sardine stone, and a rainbow goes round it, all of emerald.',
      '4:4': 'Seat after seat appears on either side: four and twenty elders, white, with crowns of gold.',
      '4:5': 'Lightning goes out from the throne. Seven lamps of fire kindle before it.',
      '4:6': 'The sea lies clear as crystal, and four living creatures come out of the light.',
      '4:7': 'One like a lion, one like a calf, one with a man’s face, one like an eagle, as tall as towers over him.',
      '4:8': 'Eyes open all over their wings. Three times the light swells: holy, holy, holy.',
      '4:9': 'By the throne the creatures give their thanks, and each of them shines.',
      '4:10': 'The elders go down on their knees and throw their crowns before the throne.',
      '4:11': 'The crowns lie heaped in the light.',
      '5:1': 'Out of the light a book is held, a scroll shut with seven seals.',
      '5:2': 'A strong angel comes down and calls out: who is worthy to open it?',
      '5:3': 'Through heaven, and over the earth, and down under the earth: no one.',
      '5:4': 'The throne is dark. John kneels alone by the glass and weeps.',
      '5:5': 'One of the elders comes to him and points: weep not. The light is coming back.',
      '5:6': 'In the midst of the throne stands a Lamb, with the mark of its death on it.',
      '5:7': 'It comes forward, and takes the book out of the light.',
      '5:8': 'They all fall down before the Lamb, with harps, and with golden cups that smoke like prayers.',
      '5:9': 'They sing a new song, and people of every nation come up to the edge of the glass.',
      '5:10': 'Their clothes turn white, and there are crowns on them.',
      '5:11': 'Angels, ring outside ring, round the throne and out past the edge of sight.',
      '5:12': 'All of them lift their wings at once, and the light goes out through them.',
      '5:13': 'Birds in the sky, beasts and people on the land and under it, a whale and the fish of the sea: all turn up to the light.',
      '5:14': 'Amen. The elders kneel, and the creatures bow, and John with them.',
    },
    setup(k) {
      const ring = k.layer(80, 80), heart = k.layer(40, 48); R.emerald(ring, 40, 40, 27, 6); R.presence(heart, 20, 24, 17);
      const dust = k.layer(480, 270); for (let i = 0; i < 5200; i++) { const a = h2(i, 281) * 6.283, d = 40 + h2(i, 282) ** 0.8 * 260, x = 240 + Math.cos(a) * d * 1.16, y = 126 + Math.sin(a) * d * 0.94, g = 0.9 - d / 520; dust.glow(x, y, [1 * g, (0.86 - d / 900) * g, 0.8 * g], 0.9); }
      return { mem: {}, island: paintIsland(k), glass: paintGlass(k), four: ['lion', 'calf', 'man', 'eagle'].map((q) => R.living(k, q, 176)), search: paintSearch(k), all: paintAll(k), small: { ring, heart, dust }, stars: D.makeStars(170, 520, 200) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, q = KEY(s.cur), where = placeOf(q);
      A.where = where; A.q = q;
      f.place(where);
      D.daylight(f, s, SKIES, where === 'glass' ? skyOf(q) : where, { island: 196, glass: 177, beasts: 216, search: 260, hosts: 270, all: 150 }[where], 2.4);
      f.haze = 0.08; f.wash = 0.5; f.warmColor = where === 'glass' ? [0.9, 0.98, 0.8] : [1, 0.86, 0.62];
      ({ island, glass, beasts, search, hosts, all })[where](f, s, A, t, v, q);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, q = A.q;
      if (A.where === 'island') D.shaft(f, t, 238, 250, A.door, { spread: 30, lean: 2, color: 0xe0ffe8 });
      if (A.where === 'glass' && q === 5) for (let b = 0; b < 5; b++) {
        const at = D.mod(v * 0.9 + b * 0.37, 1.2); if (at > 0.4) continue;
        let x = 240 + (h2(b, Math.floor(v)) - 0.5) * 40, y = 70; const a = -2.6 + b * 0.55 + h2(b, 7) * 0.4;
        for (let i = 0; i < 60; i++) { const jag = (h2(i, b + Math.floor(v * 2)) - 0.5) * 9; for (let j = 0; j < 4; j++) { x += Math.cos(a) * 1.2 + jag * 0.12 * -Math.sin(a); y += Math.sin(a) * 1.2 + jag * 0.12 * Math.cos(a); f.add(x, y, 0.9, 0.96, 1); f.add(x + 1, y, 0.9, 0.9, 1); f.add(x - 1, y, 0.3, 0.3, 0.5); f.add(x + 2, y, 0.3, 0.3, 0.5); } }
      }
      if (A.where === 'glass' && A.vials) for (let i = 0; i < 46; i++) { const e = ELDERS[(i * 2 + 1) % 24], u = D.mod(h2(i, 251) + t * 0.11, 1); f.puff(e[0] + e[2] * 20 + Math.sin(t + i) * 5 * u, e[1] - 12 - u * 90, 2 + u * 6, 0.5 * (1 - u), 0xf4e8d0); }
      if (A.where === 'glass' && q >= 20 && q <= 21) for (let i = 0; i < 60; i++) { const u = D.mod(h2(i, 252) + t * 0.13, 1); f.add(h2(i, 253) * 480 + Math.sin(t + i) * 6, 250 - u * 170, 0.6 * (1 - u), 0.5 * (1 - u), 0.24 * (1 - u)); }
      if (A.where === 'beasts' && A.pulse > 0.02) for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) if (A.pulse * 0.5 * (1 - Math.abs(y - 120) / 190) > bayer(x, y)) f.add(x, y, 0.16, 0.15, 0.1);
      if (A.where === 'hosts' && A.joy > 0.02) for (let a = 0; a < 720; a++) { const th = a / 720 * 6.283, ray = Math.sin(th * 13 + t * 0.4); if (ray < 0.25) continue; for (let r = 30; r < 290; r += 2) { const x = Math.round(240 + Math.cos(th) * r), y = Math.round(126 + Math.sin(th) * r); if (x < 0 || y < 0 || x > 479 || y > 269) break; if (A.joy * (1 - r / 320) * 0.8 > bayer(x, y)) f.add(x, y, 0.2, 0.17, 0.1); } }
      if (A.where === 'all') { D.shaft(f, t, 168, 262, 0.9 * A.allUp, { spread: 90, lean: 0, color: 0xfff8d0 }); }
    },
  });
})(globalThis.Diorama);
