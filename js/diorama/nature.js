// Plants that grow in more than one scene. Each scene places and animates them itself.
(function (D) {
  'use strict';
  const { PAL, vnoise, bayer, TAU } = D;

  // Leaf colours of the two trees in the midst of Eden, so every scene of the garden paints them alike.
  D.SACRED_LEAVES = {
    life: [0xeee6a4, 0xc6c474, 0x94a65c, 0x627e46],
    knowledge: [0xa0b474, 0x728e56, 0x506c46, 0x304636],
  };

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

})(globalThis.Diorama);
