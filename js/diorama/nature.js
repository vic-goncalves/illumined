// Plants that grow in more than one scene. Each scene places and animates them itself.
(function (D) {
  'use strict';
  const { PAL, vnoise, bayer, TAU } = D;

  // An olive, fig or palm painted into its own layer (so a scene can grow it from the ground up).
  // The trunk's base is the layer's bottom-centre pixel. leafColors: four shades, light to dark.
  D.paintTree = function (k, kind, seed, size, leafColors) {
    const L = k.layer(Math.round(70 * size), Math.round(64 * size));
    const cx = L.w / 2, base = L.h - 1;
    const [w0, w1, w2, w3] = PAL.wood;
    const G = PAL.green;
    if (kind === 'palm') {
      const h = Math.round(46 * size);
      for (let i = 0; i < h; i++) {
        const x = cx + Math.round(Math.sin((i / h) * 1.3) * 6);
        L.put(x, base - i, i % 3 ? w1 : w2); L.put(x + 1, base - i, w2);
      }
      const tx = cx + Math.round(Math.sin(1.3) * 6), ty = base - h;
      for (const [dx, dy] of [[-15, 4], [-10, -5], [-2, -9], [8, -6], [15, 3], [10, 8], [-8, 8]]) {
        L.line(tx, ty, tx + dx * size, ty + dy * size, G[3], 2);
        L.line(tx + 1, ty, tx + dx * size, ty + dy * size + 1, G[4]);
      }
      L.ellipse(tx, ty + 2, 2, 1.5, w3);
      return L;
    }
    // gnarled trunk, splitting into two limbs
    const th = Math.round(22 * size);
    for (let i = 0; i < th; i++) {
      const w = Math.max(1.5, 3.2 * size - i * 0.06), off = Math.sin(i * 0.25 + seed) * 1.5;
      for (let dx = -w; dx <= w; dx++) L.put(cx + dx + off, base - i, dx < -w + 1 ? w3 : dx > w - 1.5 ? w0 : w1);
    }
    L.line(cx, base - th, cx - 10 * size, base - th - 9 * size, w1, 2);
    L.line(cx, base - th + 2, cx + 11 * size, base - th - 7 * size, w2, 2);
    const leaf = leafColors || (kind === 'olive' ? [0xc8d0a8, 0x98a880, 0x6e8462, 0x4e6650] : [G[1], G[2], G[3], G[5]]);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + seed, r = 17 * size;
      const bx = cx + Math.cos(a) * r * 0.9, by = base - th - 10 * size + Math.sin(a) * r * 0.45;
      L.ellipse(bx, by, 9 * size, 6 * size, (x, y) => {
        const n = vnoise(x * 0.4, y * 0.4, seed * 7) + bayer(x, y) * 0.2;
        return y < by - 2 && n > 0.5 ? leaf[0] : n > 0.62 ? leaf[1] : n > 0.3 ? leaf[2] : leaf[3];
      });
    }
    L.ellipse(cx, base - th - 10 * size, 12 * size, 7 * size, (x, y) => (vnoise(x * 0.4, y * 0.4, seed) > 0.55 ? leaf[1] : leaf[2]));
    return L;
  };

  // Foliage in rounded clumps, each lit from the upper left. clumps: [[x, y, rx, ry], ...], back to front.
  function foliage(L, clumps, cols, seed) {
    for (const [i, [cx, cy, rx, ry]] of clumps.entries())
      L.ellipse(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v, leaf = vnoise(x / 1.8, y / 1.5, seed + i);
        if (r > 0.72 && leaf < (r - 0.72) * 2.6) return null; // a ragged edge
        const tone = (u * 0.45 + v * 0.95 + 1) * (cols.length - 1) * 0.5 + (leaf - 0.5) * 1.7;
        return cols[D.clamp(Math.floor(tone + bayer(x, y) * 0.6), 0, cols.length - 1)];
      });
  }

  // A wood of tall trunks running up out of the frame into a roof of leaves, filling layer L: stack two or
  // three, palest and thinnest farthest, to stand inside a forest. o: trunks (how many), girth, base
  // (x => the row a trunk stands on), bark and leaf [light .. dark], canopy (how many rows of leaves hang
  // from the top), gap ([from, to]: no trunks between these x), seed.
  D.paintGrove = function (L, o) {
    const H = (i, j) => D.h2(i, o.seed * 17 + j);
    for (let i = 0; i < o.trunks; i++) {
      const x0 = ((i + 0.15 + H(i, 1) * 0.7) / o.trunks) * L.w, half = o.girth * (0.35 + H(i, 2) * 0.35), lean = (H(i, 3) - 0.5) * 34, base = Math.round(o.base(x0));
      if (o.gap && x0 > o.gap[0] && x0 < o.gap[1]) continue;
      for (let y = 0; y <= base && y < L.h; y++) {
        const up = (base - y) / base, w = half * (1 - up * 0.3 + Math.exp(-(base - y) / (half * 1.1 + 1)) * 0.9), cx = x0 + lean * up * up + Math.sin(y / 31 + i) * half * 0.25;
        for (let d = -w; d <= w; d++) {
          const groove = vnoise((d + i * 40) / Math.max(1.2, half * 0.22), y / 19, o.seed) - 0.5;
          L.put(cx + d, y, o.bark[D.clamp(Math.floor((d / w + 1) * 0.5 * (o.bark.length - 1) + groove * 2.2 + bayer(Math.round(cx + d), y) * 0.7), 0, o.bark.length - 1)]);
        }
      }
    }
    const clumps = [];
    for (let i = 0; i < (L.w * o.canopy) / 420; i++) { const hang = H(i, 5) * H(i, 6); clumps.push([H(i, 4) * L.w, hang * o.canopy, 13 + H(i, 7) * 15, 8 + H(i, 8) * 8]); }
    foliage(L, clumps.sort((a, b) => b[1] - a[1]), o.leaf, o.seed);
  };

  // Trees and plants with their own silhouettes, for scenes that need a particular land. Base is the
  // layer's bottom centre. cols: foliage, light to dark (a fitting default for each).
  //   'oak' a spreading old tree; 'acacia' flat-topped, of the desert; 'tamarisk' feathery and grey-green;
  //   'date' a tall palm with hanging fronds; 'cypress'; 'broom' a fountain of thin stems;
  //   'papyrus' a stand of reeds with feathered heads; 'thorn' a bare, dry bush
  D.paintPlant = function (k, kind, seed, size, cols) {
    const G = PAL.green, [w0, w1, w2, w3] = PAL.wood, H = (i, j) => D.h2(i, seed * 13 + (j || 0));
    const dims = { oak: [128, 104], acacia: [96, 66], tamarisk: [72, 62], date: [72, 92], cypress: [22, 66], broom: [44, 30], papyrus: [54, 62], thorn: [40, 28] }[kind];
    const L = k.layer(Math.round(dims[0] * size), Math.round(dims[1] * size)), W = L.w, base = L.h - 1, cx = W / 2;
    const limb = (x0, y0, x1, y1, th0, th1) => {
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
      for (let i = 0; i <= n; i++) { const u = i / n, th = D.lerp(th0, th1, u) / 2, x = D.lerp(x0, x1, u) + Math.sin(u * 5 + seed) * th * 0.4, y = D.lerp(y0, y1, u); for (let d = -th; d <= th; d++) L.put(x + d, y, d < -th * 0.4 ? w0 : d < th * 0.35 ? ((y * 3 + x) % 5 < 1 ? w2 : w1) : w3); }
    };
    if (kind === 'oak') {
      const fork = base - 40 * size;
      limb(cx - 2, base, cx, fork, 15 * size, 10 * size);
      for (const d of [-9, -5, 6, 10]) limb(cx + d * size, base, cx + d * 0.3 * size, base - 9 * size, 4 * size, 2 * size); // roots
      for (const [dx, dy] of [[-38, -20], [-16, -34], [14, -36], [40, -18]]) limb(cx, fork + 4, cx + dx * size, fork + dy * size, 7 * size, 3 * size);
      const cl = []; for (let i = 0; i < 24; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / 24) * (0.85 + H(i) * 0.25); cl.push([cx + Math.cos(a) * 46 * size * r, fork - 27 * size + Math.sin(a) * 21 * size * r, (14 + H(i, 1) * 7) * size, (10 + H(i, 2) * 4) * size]); }
      cl.sort((a, b) => a[1] - b[1]);
      foliage(L, cl, cols || [G[1], G[2], G[3], G[4], G[5]], seed);
    } else if (kind === 'acacia') {
      const fork = base - 24 * size;
      limb(cx, base, cx + 2, fork, 5 * size, 4 * size);
      for (const [dx, dy] of [[-26, -18], [-9, -23], [10, -21], [28, -16]]) limb(cx + 2, fork, cx + dx * size, fork + dy * size, 3 * size, 1.4);
      const cl = []; for (let i = 0; i < 9; i++) cl.push([cx + (i - 4) * 9.6 * size, fork - (24 - Math.abs(i - 4) * 1.5 - H(i) * 4) * size, 11 * size, (4 + H(i, 1) * 2.4) * size]);
      foliage(L, cl, cols || [0xc8c478, 0x9aa458, 0x728446, 0x4c5e38], seed);
    } else if (kind === 'tamarisk') {
      for (const [dx, dy] of [[-18, -30], [-6, -40], [8, -42], [20, -28]]) limb(cx + dx * 0.1, base, cx + dx * size, base + dy * size, 5 * size, 2);
      const cl = []; for (let i = 0; i < 12; i++) cl.push([cx + (H(i) - 0.5) * 54 * size, base - (26 + H(i, 1) * 26) * size, (7 + H(i, 2) * 6) * size, (6 + H(i, 3) * 4) * size]);
      cl.sort((a, b) => a[1] - b[1]);
      foliage(L, cl, cols || [0xd8c8b8, 0xa8ac88, 0x80906c, 0x5c6e54], seed);
      for (let i = 0; i < 90 * size; i++) { const x = cx + (H(i, 5) - 0.5) * 58 * size, y = base - (14 + H(i, 6) * 34) * size; for (let j = 0; j < 4; j++) L.put(x, y + j, (cols || [0, 0x98a07c, 0x748460])[1 + (i % 2)]); }
    } else if (kind === 'date') {
      const c = cols || [G[1], G[2], G[3], G[5]], h = 58 * size, tx = cx + 5 * size, ty = base - h;
      for (let i = 0; i <= h; i++) { const x = cx + (i / h) ** 2 * 5 * size, th = 2.1 * size - (i / h) * 0.5; for (let d = -th; d <= th; d++) L.put(x + d, base - i, i % 4 === 0 ? w3 : d < -th * 0.3 ? w0 : d < th * 0.5 ? w1 : w2); }
      for (let f = 0; f < 13; f++) {
        const a = (f / 12) * Math.PI * 1.16 - 0.25, len = (24 + H(f) * 8) * size;
        for (let i = 0; i < len; i++) {
          const u = i / len, x = tx - Math.cos(a) * i * 1.02, y = ty - Math.sin(a) * i * 0.9 + u * u * 19 * size;
          L.put(x, y, c[1]);
          const drop = Math.round((1 - Math.abs(u - 0.45) * 1.5) * 6 * size);
          for (let j = 1; j <= drop; j++) if ((i + j) % 2 === 0) L.put(x + (Math.cos(a) > 0 ? 1 : -1) * j * 0.35, y + j, j > drop * 0.6 ? c[3] : c[2]);
        }
      }
      for (let i = 0; i < 16 * size; i++) L.put(tx + (H(i, 7) - 0.5) * 9 * size, ty + 2 + H(i, 8) * 7 * size, i % 3 ? PAL.terra[2] : PAL.honey[3]);
    } else if (kind === 'cypress') {
      const c = cols || [G[3], G[4], G[5], G[6]];
      limb(cx, base, cx, base - 8 * size, 3, 3);
      for (let y = 0; y < L.h - 4 * size; y++) { const u = y / (L.h - 4 * size), half = Math.sin(Math.pow(u, 0.62) * Math.PI * 0.93) * 8.5 * size + 0.6; for (let d = -half; d <= half; d++) if (vnoise(d, y / 3, seed) > 0.18 || Math.abs(d) < half - 1.5) L.put(cx + d, y, c[D.clamp(Math.floor((d / half + 1) * 1.6 + (vnoise(d / 1.5, y / 5, seed) - 0.5) * 2), 0, 3)]); }
    } else if (kind === 'broom' || kind === 'thorn') {
      const c = cols || (kind === 'broom' ? [0xc4c48a, 0x98a468, 0x6e7c4c, 0x4c5838] : [w0, w1, w2, w3]), n = kind === 'broom' ? 46 : 20;
      for (let i = 0; i < n; i++) {
        const a = (H(i) - 0.5) * 2.3, len = (14 + H(i, 1) * 14) * size;
        for (let j = 0; j < len; j++) { const x = cx + Math.sin(a) * j * 1.15 + (kind === 'thorn' ? Math.sin(j * 0.9 + i) * 1.1 : 0), y = base - Math.cos(a) * j + (j / len) ** 2 * 4; L.put(x, y, c[j > len * 0.72 ? 0 : 1 + (i % 3)]); if (kind === 'thorn' && j % 5 === 3) { L.put(x + 1, y - 1, c[1]); L.put(x - 1, y - 1, c[2]); } }
      }
    } else if (kind === 'papyrus') {
      const c = cols || [0xd8d08a, G[2], G[3], G[5]];
      for (let i = 0; i < 30; i++) {
        const x0 = (0.12 + H(i) * 0.76) * W, len = (30 + H(i, 1) * 26) * size, lean = (H(i, 2) - 0.5) * 12 * size;
        for (let j = 0; j < len; j++) L.put(x0 + lean * (j / len) ** 2, base - j, c[1 + (i % 3)]);
        const hx = x0 + lean, hy = base - len;
        if (i % 2) for (let b = -4; b <= 4; b++) L.line(hx, hy, hx + b * 1.3 * size, hy - (5 - Math.abs(b) * 0.7) * size, b < 0 ? c[0] : c[1]);
        else for (let j = 0; j < 12 * size; j++) L.put(hx + j * 0.5 * (i % 4 ? 1 : -1), hy + j * 0.6, c[2]);
      }
    }
    return L;
  };
})(globalThis.Diorama);
