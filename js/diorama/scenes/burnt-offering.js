// Leviticus 1. A spring day at Sinai, from dawn to night, told by the smoke of one altar. The LORD speaks to
// Moses out of the tabernacle; then the three offerings a man may bring, each in its own place and hour: a bullock
// in the morning, a sheep of the flock toward evening, and at dusk the doves of someone who has no herd.
// The court keeps its true directions: the door of the tent looks east, the sheep is killed north of the altar
// (1:11), and the ashes lie on its east side (1:16).
// Its own: a green Sinai, in the weeks after the rains, under red granite; the cloud lying along the roof of the
// tent, white by day and with fire in it at night; and one column of smoke, seen from the plain, the court, a
// pasture far above, and last from before the door in the dark.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;

  const SKIES = {
    dawn: { cols: [0x4a5a9c, 0x8a80b4, 0xe09a9c, 0xfcc088, 0xffe8b4], amb: [1.02, 0.92, 0.88] },
    morning: { cols: [0x2f6cba, 0x5c96d4, 0x98c4e4, 0xd0e4e8, 0xf6f0d8], amb: [1.05, 1.02, 0.95] },
    noon: { cols: [0x3a78c0, 0x6ca4d8, 0xa8cce4, 0xe0e8dc, 0xfcf0cc], amb: [1.08, 1.03, 0.92] },
    pasture: { cols: [0x3c74bc, 0x78a8d8, 0xb8d4e4, 0xf0e8cc, 0xfff0c0], amb: [1.08, 1.02, 0.86] },
    honey: { cols: [0x5a64a4, 0xa88cac, 0xf0b088, 0xffd080, 0xfff0b4], amb: [1.04, 0.88, 0.7] },
    coral: { cols: [0x3a2c64, 0x844878, 0xdc6c68, 0xfca064, 0xffd890], amb: [0.9, 0.7, 0.68] },
    night: { cols: [0x101440, 0x28246c, 0x6c3880, 0xc85870, 0xfca060], amb: [0.86, 0.7, 0.74] },
    deep: { cols: [0x080c2c, 0x14184c, 0x302868, 0x6c3870, 0xb85868], amb: [0.58, 0.52, 0.7] },
  };
  const num = (ref) => Number(ref.split(':')[1]);
  const skyName = (n) => (n <= 2 ? 'dawn' : n <= 6 ? 'morning' : n <= 9 ? 'noon' : n === 10 ? 'pasture' : n <= 13 ? 'honey' : n === 14 ? 'coral' : n <= 16 ? 'night' : 'deep');
  const placeOf = (n) => (n <= 2 ? 'plain' : n <= 9 ? 'court' : n === 10 ? 'hill' : n <= 13 ? 'north' : n === 14 ? 'bough' : 'east');

  const LINEN = [0xfffcf2, 0xf2ece0, 0xd6d4dc, 0xaab0c8];
  const BRONZE = [0xffd08a, 0xd8944e, 0xa8663a, 0x784430, 0x4c2c2a];
  const SKIN_RED = [0xe07858, 0xbc4c40, 0x943638, 0x6c2832, 0x48202c];
  const GRANITE = [0xf4b088, 0xcc7a60, 0x9a5258, 0x684058];
  const DYED = [[0x5c84d8, 0x3a58ac, 0x263a78], [0xa06ac0, 0x744494, 0x4c2c68], [0xe85c50, 0xb83840, 0x7e2434]]; // blue, purple, scarlet
  const PRIEST = { cloth: [0xfffaf0, 0xe8e0d4, 0xb4acb0], turban: [0xfffaf0, 0xc8c0c4] };
  const GRASS = [0xc0d088, 0x9cbc68, 0x7ca24e, 0x5e8840, 0x466c36, 0x34542e];
  const TUFTS = [0xc4dc7c, 0x7ca44c, 0x345a30];
  const FLOWERS = [['grass', 1.2, [0xf8dc70, 0xe8a0a8, 0x4c7838]], ['grass', 0.8, [0xe86458, 0xb84848, 0x4c7838]]];

  // ---- what every place in the court is made of

  // The linen hangings of the court on their pillars, silver above and brass below. gate: [from, to] of the dyed hanging.
  function paintHangings(L, x0, x1, base, h, step, gate) {
    for (let x = x0; x < x1; x++) {
      const along = D.mod(x - x0, step) / step, top = Math.round(base - h + Math.sin(along * Math.PI) * h * 0.07);
      const dyed = gate && x >= gate[0] && x < gate[1];
      for (let y = top; y <= base - 1; y++) {
        const u = (y - top) / h, fold = Math.sin(x * 0.9 + Math.sin(x / 7) * 2) * 0.5 + (vnoise(x / 3, u * 2, 901) - 0.5);
        if (dyed) L.put(x, y, DYED[Math.floor(u * 6) % 3][clamp(Math.floor(0.8 + fold + bayer(x, y) * 0.8), 0, 2)]);
        else L.put(x, y, LINEN[clamp(Math.floor(0.5 + fold * 1.1 + u * 0.9 + bayer(x, y) * 0.8), 0, 3)]);
      }
    }
    const thick = h > 40 ? 3 : 2;
    for (let x = x0; x <= x1; x += step) {
      for (let y = base - h - 2; y <= base; y++) for (let i = 0; i < thick; i++) {
        L.put(x + i, y, y < base - h + 2 ? (i ? 0xb8c0cc : 0xf4f8fc) : y > base - 3 ? BRONZE[1 + i] : i ? PAL.wood[2] : PAL.wood[0]);
      }
    }
  }

  // The altar of brass-covered wood (Exodus 27:1-8): w wide, a horn at each corner, a grate half way up its side.
  function paintAltar(k, w) {
    const h = Math.round(w * 0.58), horn = Math.round(w * 0.12), L = k.layer(w + 4, h + horn), base = h + horn - 1, mid = horn + Math.round(h * 0.46), big = w > 60;
    for (let y = horn; y <= base; y++) for (let x = 2; x < w + 2; x++) {
      const u = (x - 2) / w, v = (y - horn) / h;
      let tone = 0.9 + u * 1.3 + v * 0.9 + (vnoise(x / 6, y / 5, 903) - 0.5) * 1.1;
      const edge = Math.min(x - 2, w + 1 - x);
      if (y - horn < (big ? 4 : 2) || edge < (big ? 4 : 2)) tone = 0.3 + u * 1.2;
      else if (y - horn === (big ? 4 : 2)) tone = 3.6;
      if (y > mid) {
        const g = big ? 5 : 4, cross = D.mod(x + y, g) === 0 || D.mod(x - y, g) === 0;
        if (edge >= (big ? 4 : 2) && y < base - 3) tone = cross ? 1 + u : 4.4;
      }
      if (y === mid) tone = 0.2 + u;
      L.put(x, y, BRONZE[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, 4)]);
    }
    for (const [hx, d] of [[2, -1], [w + 1, 1]]) for (let j = 0; j < horn; j++) {
      const wide = Math.max(1, Math.round((1 - j / horn) * horn * 0.7));
      for (let i = 0; i < wide; i++) L.put(hx - d * i + Math.round(d * (j / horn) ** 2 * 2), horn - j, i === 0 ? BRONZE[d < 0 ? 0 : 2] : BRONZE[1 + (i > wide / 2)]);
    }
    return L;
  }

  // The tabernacle from its long side, door to the right: rams' skins dyed red over the gilded boards, badgers'
  // skins over them, and at the end the hanging of the door on its gilt pillars. s: size.
  function paintTabernacle(k, s) {
    const W = Math.round(300 * s), H = Math.round(116 * s), L = k.layer(W + 40, H + 4), base = H + 3, end = Math.round(262 * s), roof = 4;
    const lap = (x) => roof + H * 0.3 + Math.abs(Math.sin((x / (22 * s)) * Math.PI)) * 4 * s;
    const hem = (x) => base - 15 * s + Math.abs(Math.sin((x / (31 * s)) * Math.PI)) * 4 * s;
    for (let x = 0; x < end; x++) {
      const sag = Math.sin((x / (62 * s)) * Math.PI) ** 2 * 3 * s, top = Math.round(roof + sag), panel = D.mod(x, Math.round(31 * s));
      for (let y = top; y <= base; y++) {
        const v = (y - top) / H, fold = Math.sin(x / (4.2 * s) + Math.sin(y / (17 * s)) * 0.8) * 0.45 + (vnoise(x / 8, y / 14, 905) - 0.5) * 1.4;
        let c;
        if (y < lap(x)) c = [0x9c8c94, 0x6c6478, 0x4c4a62, 0x343650][clamp(Math.floor(0.4 + v * 5 + fold * 0.8 + (y > lap(x) - 2 ? 1.4 : 0) + bayer(x, y) * 0.7), 0, 3)];
        else if (y < hem(x)) c = SKIN_RED[clamp(Math.floor(0.5 + (v - 0.3) * 2.2 + fold * 0.9 + (y < lap(x) + 3 ? 1.6 : 0) + (panel < 1 ? 1.3 : 0) + bayer(x, y) * 0.7), 0, 4)];
        else c = y > base - 3 * s ? [0xe4e8f0, 0xa4acbc][x % 7 < 5 ? 0 : 1] : [0xffe08c, 0xe8b04c, 0xa87030][panel % Math.max(4, Math.round(8 * s)) < 1 ? 2 : bayer(x, y) < 0.4 ? 0 : 1];
        L.put(x, y, y === top ? 0xb8a8a8 : c);
      }
    }
    for (let x = end; x < W; x++) { // the east end, narrow and in its own light
      const u = (x - end) / (W - end), top = Math.round(roof + 1 + u * 7 * s), low = Math.round(base - u * 2 * s);
      for (let y = top; y <= low; y++) {
        const v = (y - top) / (low - top), post = D.mod(x - end, Math.round(9 * s)) < Math.max(1.5, 2.4 * s);
        const c = v < 0.07 ? SKIN_RED[2] : post ? (v > 0.95 ? BRONZE[2] : v < 0.12 ? 0xfff0b0 : D.mod(x - end, Math.round(9 * s)) < 1 ? 0xffe08c : 0xc88c3c) : DYED[Math.floor(v * 9) % 3][clamp(Math.floor(vnoise(x / 2, y / 20, 907) * 2 + bayer(x, y)), 0, 2)];
        L.put(x, y, c);
      }
    }
    for (let i = 0; i < 9; i++) { const x = Math.round((14 + i * 31) * s); if (x < end) L.line(x, hem(x), x - 5 * s, base, 0xd8c8a0); }
    return L;
  }

  // The tabernacle from the east: the hanging of the door between five gilt pillars, the skins falling down either side.
  function paintDoor(k, w, h) {
    const L = k.layer(w + 44, h + 4), x0 = 22, base = h + 3;
    for (let x = 0; x < w + 44; x++) for (let y = 0; y <= base; y++) {
      const out = Math.max(x0 - x, x - (x0 + w - 1), 0), top = 3 + Math.round(((x - x0 - w / 2) / (w / 2)) ** 2 * 4 + out * 0.4);
      const flare = 4 + (y / base) ** 1.6 * 17;
      if (y < top || out > flare) continue;
      const roof = y < top + 11 + Math.abs(Math.sin(x / 8)) * 4;
      if (out > 0 || roof) {
        const fold = Math.sin((x + out * y * 0.02) / 2.6) * 0.5 + (vnoise(x / 5, y / 15, 909) - 0.5);
        L.put(x, y, y < top + 5 ? [0x9c8c94, 0x6c6478, 0x4c4a62][clamp(Math.floor(y - top) / 2, 0, 2) | 0] : SKIN_RED[clamp(Math.floor(1 + fold + (out / flare) * 1.5 + bayer(x, y) * 0.7), 0, 4)]);
        continue;
      }
      const v = (y - top) / (base - top), band = Math.floor(v * 7) % 3, fold = Math.sin(x * 0.8 + Math.sin(y / 22)) * 0.6 + vnoise(x / 3, y / 25, 910) - 0.5;
      const stitch = D.mod(Math.floor(v * (base - top)), Math.round((base - top) / 7)) < 1.2;
      L.put(x, y, stitch ? (x % 3 ? 0xf0c468 : 0xb07c38) : DYED[band][clamp(Math.floor(0.7 + fold + bayer(x, y) * 0.8), 0, 2)]);
    }
    for (let i = 0; i < 5; i++) {
      const px = x0 + 2 + Math.round((i / 4) * (w - 8));
      for (let y = 15; y <= base; y++) for (let j = 0; j < 4; j++) L.put(px + j, y, y > base - 5 ? BRONZE[1 + (j >> 1)] : y < 19 ? 0xfff4c0 : [0xfff0a8, 0xf0bc54, 0xc08434, 0x80522c][j]);
    }
    return L;
  }

  // The bullock, its feet on the bottom row, facing right. step: 0 standing, 1 mid-stride; 'down' lying on the ground.
  const HIDE = [0xf0b070, 0xcc8048, 0xa05c36, 0x743e2a, 0x4a2a24];
  function paintBullock(k, step) {
    const L = k.layer(92, 54), down = step === 'down', dy = down ? 15 : 0, s = step === 1 ? 4 : 0;
    const leg = (x, sway, base) => D.piece(L, HIDE, [[x, 32], [x + 9, 32], [x + 7 + sway * 0.5, 42], [x + 6 + sway, 52], [x + 1 + sway, 53], [x + 2 + sway * 0.5, 42]], base, (_, y) => (y > 50 ? 3 : 0));
    if (!down) { leg(20, -s, 1); leg(52, -s, 1); }
    L.line(8, 18 + dy, 5, 30 + dy, HIDE[2], 2);
    L.ellipse(5, 33 + dy, 2, 4, HIDE[4]);
    const front = down ? [[52, 27], [63, 28], [72, 32], [70, 43], [64, 49], [56, 51]] : [[50, 11], [63, 6], [72, 10], [71, 21], [66, 31], [57, 36]];
    D.piece(L, HIDE, [[7, 17 + dy], [18, 13 + dy], [36, 15 + dy], ...front, [40, 38 + dy], [20, 36 + dy], [9, 31 + dy]], 0);
    if (!down) { leg(10, s, 0); leg(56, s, 0); }
    else {
      D.piece(L, HIDE, [[14, 44], [32, 44], [36, 50], [22, 53], [12, 51]], 1);
      D.piece(L, HIDE, [[52, 46], [66, 46], [70, 51], [58, 53], [50, 51]], 1);
    }
    const hy = down ? 22 : 0;
    D.piece(L, HIDE, [[66, 6 + hy], [74, 7 + hy], [82, 16 + hy], [86, 22 + hy], [82, 26 + hy], [75, 23 + hy], [67, 16 + hy]], 0, (x) => (x > 82 ? 1.6 : 0));
    L.rect(75, 13 + hy, 2, down ? 1 : 2, 0x1c1418);
    L.put(84, 22 + hy, 0x3a2024);
    L.line(67, 10 + hy, 62, 12 + hy, HIDE[2], 2);
    for (const [ox, c] of [[0, 0xf8ecd0], [-4, 0xc8b898]]) { L.line(71 + ox, 7 + hy, 75 + ox, 3 + hy, c, 2); L.line(75 + ox, 3 + hy, 75 + ox, hy, c); }
    return L;
  }

  // An acacia with leaves of its own at both ends of the crown, for when it stands near.
  function paintAcacia(k, seed, size, cols) {
    const tree = D.paintPlant(k, 'acacia', seed, size, cols), pad = Math.round(14 * size), L = k.layer(tree.w + pad * 2, tree.h);
    const y0 = tree.h - 45 * size;
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      const cx = L.w / 2 + side * (45 - i * 4 + (i === 0 ? 5 : 0)) * size, cy = y0 + (i - 0.6) * 2.2 * size, rx = (9 - i) * size, ry = (3.4 + i * 0.4) * size;
      L.ellipse(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, w = (y - cy) / ry, leaf = vnoise(x / 1.8, y / 1.5, seed + i + 40), out = u * u + w * w;
        return out > 0.6 && leaf < (out - 0.6) * 2 ? null : cols[clamp(Math.floor((u * 0.3 + w + 1) * 1.7 + (leaf - 0.5) * 1.6 + bayer(x, y) * 0.6), 0, cols.length - 1)];
      });
    }
    for (let y = 0; y < tree.h; y++) for (let x = 3; x < tree.w - 3; x++) { const q = y * tree.w + x, c = [0, 1, 2].map((i) => tree.alb[q * 3 + i]); if (tree.mask[q] && Math.min(x, tree.w - x) > 5 * size * vnoise(x, y / 2, 939)) L.put(x + pad, y, c); }
    return L;
  }

  // A turtledove on a branch, facing right.
  function paintDove(k) {
    const L = k.layer(26, 18), B = [0xf4d4c4, 0xd8aca0, 0xb08884, 0x846a74, 0x54485a], W = [0xe8a870, 0xb87c54, 0x84583f, 0x5a4040, 0x3a2c34];
    D.piece(L, W, [[1, 14], [9, 9], [11, 12], [3, 17]], 2);
    D.piece(L, B, [[7, 9], [14, 5], [20, 7], [21, 11], [16, 15], [9, 14]], 0);
    D.piece(L, B, [[17, 3], [20, 1], [23, 3], [22, 7], [18, 8]], 0);
    D.piece(L, W, [[5, 10], [12, 7], [16, 9], [13, 13], [6, 13]], 0, (x, y) => ((x + y) % 3 === 0 ? 1.6 : 0));
    L.put(21, 3, 0x3a1c20); L.put(24, 4, 0x54485a); L.put(25, 4, 0x54485a);
    L.put(18, 7, 0x2c2834); L.put(19, 7, 0xf4f0ec); L.put(18, 8, 0xf4f0ec);
    L.put(15, 16, 0xc05848); L.put(17, 16, 0xc05848);
    return L;
  }

  // The cloud upon the tabernacle (Exodus 40:34-38), lying along its roof and always turning over; fire: 0 by day to 1 at night.
  const CLOUD = [0xffffff, 0xf4f2f4, 0xd8deec, 0xb4c0dc, 0x909cc4];
  const FLAME = [[1, 0.98, 0.82], [1, 0.86, 0.5], [0.98, 0.62, 0.28], [0.8, 0.36, 0.26], [0.44, 0.2, 0.34]];
  function drawCloud(P, t, cx, base, rx, ry, fire) {
    for (let dx = -rx; dx <= rx; dx++) {
      const u = dx / rx, heap = Math.sqrt(1 - u * u), knob = 0.62 + 0.5 * Math.abs(Math.sin(dx / (ry * 0.42) + Math.sin(t * 0.13) * 0.6)) * (0.6 + vnoise(dx / 21, t * 0.1, 911) * 0.8);
      const tall = ry * heap * Math.min(1.1, knob), sink = ry * 0.16 * heap * (0.6 + vnoise(dx / 9, t * 0.15, 912));
      for (let y = Math.round(-tall); y <= sink; y++) {
        const v = -y / Math.max(1, tall), n = vnoise(dx / 13 + t * 0.12, y / 8 + t * 0.1, 913) * 0.65 + vnoise(dx / 5 - t * 0.1, y / 4, 914) * 0.35;
        const tone = (1 - v) * 2.1 + u * 0.8 + (0.5 - n) * 4 + bayer(cx + dx, base + y) * 0.8;
        const grey = CLOUD[clamp(Math.floor(tone), 0, 4)];
        if (fire > 0) P.glow(cx + dx, base + y, mixc(mixc(grey, 0x3c2c5c, 0.45), FLAME[clamp(Math.floor(v * 3 + (0.5 - n) * 5 + Math.abs(u) * 1.4 + bayer(cx + dx, base + y) * 0.8), 0, 4)], fire), 0.95);
        else P.put(cx + dx, base + y, CLOUD[clamp(Math.floor(tone), 0, 4)]);
      }
    }
  }

  // Wood laid in order on the altar, the parts on it, and the fire. (x, y): the middle of the altar's top.
  function drawBurning(f, t, x, y, w, wood, parts, fire, shine) {
    const P = f.at(1);
    if (fire > 0.02) D.fire(P.as('fire'), t, x, y, Math.round(w * 0.36), Math.round(w * 0.55), fire);
    const n = Math.round(wood * 6), log = Math.max(2, Math.round(w * 0.05));
    for (let i = 0; i < n; i++) {
      const row = i >> 1, half = w * (0.36 - row * 0.04), cy = y - row * log;
      if (i % 2 === 0) P.line(x - half, cy, x + half, cy - 1, PAL.wood[3], log);
      else for (let j = -2; j <= 2; j++) P.rect(x + j * half * 0.42, cy - log, log, log, j % 2 ? PAL.wood[1] : PAL.wood[2]);
    }
    if (parts > 0.02) for (let i = 0; i < 4; i++) f.at(1, { reveal: parts }).ellipse(x + (i - 1.5) * w * 0.15, y - log * 3 - (i % 2), w * 0.07, w * 0.045, i % 2 ? 0xe8c8a0 : 0x9c4c40);
    f.light(x, y - w * 0.2, w * 2.4, shine * fire, 1);
  }

  // The smoke going up, in post: one column that widens and leans as it climbs, lit on its left side. (x, y) on the
  // screen; size its half width at birth; k how much; lean how far it has drifted by the top of the frame.
  function rise(f, t, x, y, size, k, lean, tint) {
    if (k <= 0.02) return;
    const dark = mixc(tint, 0x5c5470, 0.5);
    for (let row = 0; row < y; row++) {
      const up = y - row, u = up / y, half = size * (0.8 + u * 3.6), cx = x + lean * u * u + Math.sin(up / 19 - t * 0.8) * size * (0.25 + u * 0.9);
      const thin = Math.min(1, k) * Math.min(1, up / 5) * (1 - u * 0.72);
      for (let d = -Math.ceil(half); d <= half; d++) {
        const e = 1 - (d / half) ** 2, n = vnoise(d / 6 + 40, (up - t * 14) / 8, 921) * 0.7 + vnoise(d / 2.6 + 40, (up - t * 20) / 4, 922) * 0.3;
        const a = e * 1.5 * thin + (n - 0.6) * 2.2;
        if (a > bayer(Math.round(cx + d), row) * 0.8) f.blend(cx + d, row, d / half + (0.5 - n) * 1.4 > 0.15 ? dark : tint, 0.3 + 0.3 * thin);
      }
    }
  }

  const wash = (P, t, x, y, half) => { for (let d = -half; d <= half; d++) P.put(x + d, y + (Math.abs(d) > half * 0.7 ? -1 : 0), Math.sin(d * 0.9 + t * 5) > 0.3 ? 0xe8f8fc : 0x74b0cc); };

  D.scene({
    id: 'burnt-offering',
    textArea: 'top',
    verses: {
      '1:1': 'Dawn on the plain below Sinai, green after the rains. Light wakes inside the tabernacle under its cloud, and Moses walks toward the voice.',
      '1:2': 'He turns to the people. Along the brook they come with their herds and flocks.',
      '1:3': 'In the court, a man leads a bullock without a blemish toward the altar, of his own will.',
      '1:4': 'He lays his hand on its head, and stands still. The light warms round the two of them.',
      '1:5': 'The bullock lies on the ground, and the man kneels by it. Aaron’s sons go round the altar with a bowl, and its sides are marked with red.',
      '1:6': 'The man works on his knees; the hide is spread out, and the pieces set apart on it.',
      '1:7': 'Two priests bring wood and lay it in order, and the fire catches.',
      '1:8': 'They lay the parts in order on the burning wood.',
      '1:9': 'The man washes what is left in water. The flames stand up, and the smoke of it all goes up past the cloud.',
      '1:10': 'High on a green hillside, a shepherd goes in among his flock and leads out one ram. Far below, the altar smokes.',
      '1:11': 'Evening. On the north side of the altar he kneels over the ram, and a priest goes round with the bowl.',
      '1:12': 'The pieces are carried across the grass to the priest, and laid on the wood.',
      '1:13': 'He washes the rest at a basin, and the priest burns it all. The smoke turns gold in the low sun.',
      '1:14': 'Dusk, under a great acacia. Someone with no herd reaches up to the doves on its bough, and one steps onto the hand.',
      '1:15': 'Nightfall, before the door of the tabernacle. The priest carries the small bird to the altar.',
      '1:16': 'Its feathers fall on the heap of ashes, on the east side.',
      '1:17': 'The fire takes the least offering as it took the greatest, and its smoke goes up to the cloud, which has fire in it now.',
    },

    setup(k) {
      const A = { mem: {} };
      const mountain = (w, h, seed, peaks, o) => {
        const L = k.layer(w, h);
        const ridge = (x) => h - 14 - peaks.reduce((m, [px, ph, pw]) => Math.max(m, ph * Math.exp(-(Math.abs((x - px) / pw) ** 1.35))), 0) - vnoise(x / 13, 1, seed) * 13 - vnoise(x / 4, 2, seed) * 4;
        D.paintRange(L, { ridge, cols: GRANITE, foot: 0xd8c0a0, grain: 17, seed, ...o });
        return L;
      };
      const hills = (w, h, seed, cols, foot) => { const L = k.layer(w, h); D.paintRange(L, { ridge: D.ridge(seed, h * 0.55, h * 0.5, 70, 0.3), cols, foot, grain: 30, seed }); return L; };
      const GREEN = [0xb4cc80, 0x90b066, 0x6e9254, 0x54784c];

      // the plain at dawn
      A.sinai = mountain(620, 150, 921, [[330, 104, 74], [410, 78, 50], [250, 62, 60], [90, 50, 70], [540, 54, 60]]);
      A.green = hills(640, 50, 922, GREEN, 0xc4cc94);
      A.brookAt = (y) => 356 - (y - 160) * 1.5 + Math.sin((y - 160) / 13) * (5 + (y - 160) * 0.22);
      A.plainLand = k.layer(560, 125);
      D.paintLand(A.plainLand, {
        top: 145, line: (x) => 160 - 10 * Math.exp(-(((x - 60) / 90) ** 2)) + Math.sin(x / 31) * 1.4, seed: 923, cols: GRASS,
        marks: [['grass', 13, TUFTS], ...FLOWERS, ['stone', 0.5, [0xf0c8b0, 0xb88478, 0x74525c]]],
        over: (x, y, p) => {
          const half = 1.5 + p * 15, d = Math.abs(x - 40 - A.brookAt(y));
          if (d < half) return (x * 0.4 + y * 2.1) % 8 < 1.6 ? 0xffe8d0 : d > half - 2 ? 0x6c98b8 : 0x94bcd8;
          if (d < half + 2 + p * 5) return 0xdcbc94;
          return D.trail(x, y, 206 + Math.sin(x / 50) * 6, 5, [0xd8b888, 0xb89468], 924);
        },
      });
      A.campFar = k.layer(200, 44);
      const small = paintTabernacle(k, 0.3);
      paintHangings(A.campFar, 4, 184, 30, 11, 9);
      D.stamp(A.campFar, small, 16, 3);
      paintHangings(A.campFar, 4, 184, 42, 13, 12);
      const cloths = [[0xa8806c, 0x745450, 0x4c383e], [0xd8bc98, 0xa88a70, 0x705a54], [0x8c7468, 0x60504e, 0x40363c]];
      A.tents = [0, 1, 2, 3].map((i) => D.paintTent(k, { w: 30 + i * 7, h: 15 + i * 3, poles: 2 + (i > 1), cols: cloths[i % 3], stripe: i % 2 ? 0xc87c5c : null }));
      A.acacia = paintAcacia(k, 5, 2.5, [0xd8dc80, 0xa4b454, 0x6c8c40, 0x446838, 0x2e4c34]);
      A.shrubs = [0, 1, 2].map((i) => D.paintPlant(k, ['tamarisk', 'date', 'broom'][i], 6 + i, [0.8, 0.8, 0.9][i]));

      // the court, near to, from the south
      A.crags = mountain(700, 140, 931, [[500, 98, 90], [390, 70, 60], [610, 74, 60], [120, 60, 100], [250, 50, 60]]);
      A.beyond = hills(760, 50, 932, GREEN, 0xb8c888);
      A.courtLand = k.layer(780, 100);
      D.paintLand(A.courtLand, {
        top: 178, line: 184, seed: 933, cols: GRASS, marks: [['grass', 11, TUFTS], FLOWERS[0], ['stone', 0.5, [0xf0d0b4, 0xb8907c, 0x745860]]],
        over: (x, y) => {
          const bare = Math.hypot((x - 390) / 118, (y - 232) / 19) + (vnoise(x / 13, y / 4, 934) - 0.5) * 0.6;
          if (bare < 1) return [0xe8c89c, 0xd4ac80, 0xb88c68][clamp(Math.floor(vnoise(x / 17, y / 3, 935) * 3 + bayer(x, y) * 0.6), 0, 2)];
          return D.trail(x, y, 232 + Math.sin(x / 40) * 4, 10, [0xdcb88c, 0xc09870], 936);
        },
      });
      A.hangings = k.layer(780, 62);
      paintHangings(A.hangings, 0, 780, 60, 54, 50, [640, 740]);
      A.tent = paintTabernacle(k, 1.12);
      A.altar = paintAltar(k, 84);
      A.bull = [0, 1, 'down'].map((step) => D.flip(k, paintBullock(k, step)));
      A.palms = [0, 1, 2].map((i) => D.paintPlant(k, 'date', 11 + i, 1.1 + i * 0.14));
      A.trees = [D.paintPlant(k, 'acacia', 14, 1.15), D.paintPlant(k, 'tamarisk', 15, 1.2, [0xd4dca0, 0xa0b878, 0x70905c, 0x4c6c48])];
      A.fair = k.layer(640, 60); D.paintCloud(A.fair, 'cumulus', 19, [0xffffff, 0xf8f4ee, 0xd8e0ec, 0xb0c0d8], 0.5);

      // the hillside of the flocks
      A.slope = (x) => 226 - 104 * D.smooth(clamp((x - 60) / 430, 0, 1)) + Math.sin(x / 27) * 1.6;
      A.valley = k.layer(560, 110);
      D.paintLand(A.valley, {
        top: 160, line: 164, seed: 941, cols: [0xccd8b0, 0xb0c890, 0x94b474, 0x7ca262], swell: 1.4, marks: [['grass', 9, [0xc8dc98, 0x8cac68, 0x68905a]]],
        over: (x, y) => { const d = Math.abs(y - 184 - Math.sin(x / 34) * 7 - x * 0.05); return d < 2.4 ? 0xa4cce0 : d < 3.4 ? 0xe0cca4 : null; },
      });
      A.hill = k.layer(560, 170);
      D.paintLand(A.hill, { top: 110, line: (x) => A.slope(x - 20), seed: 942, cols: GRASS, marks: [['grass', 17, TUFTS], ...FLOWERS, ['stone', 0.7, [0xf4d0b8, 0xbc8c80, 0x785864]]] });
      A.peaks = mountain(640, 140, 943, [[120, 96, 80], [220, 66, 50], [30, 60, 60], [420, 50, 90]], { cols: [0xe8b8a4, 0xc08c8c, 0x947088, 0x6c5c84], foot: 0xccd0b8 });
      A.oak = paintAcacia(k, 23, 1.35, [0xd4dc78, 0xa0b850, 0x6c903e, 0x446c36, 0x30502f]);

      // the court from the north, all of it, at evening
      A.dusk = mountain(640, 120, 951, [[90, 76, 90], [210, 50, 60], [350, 62, 80], [520, 84, 80]], { cols: [0xf0a880, 0xc07478, 0x8c5478, 0x5c4470], foot: 0xf0b890, light: 1 });
      A.duskHills = hills(640, 46, 952, [0xc8b868, 0x9ca058, 0x74844e, 0x586c4a], 0xe0b87c);
      A.northLand = k.layer(560, 110);
      D.paintLand(A.northLand, {
        top: 172, line: 176, seed: 953, cols: [0xd0c878, 0xacb45c, 0x8a9c4c, 0x6a823e, 0x4e6a36, 0x3a5430], marks: [['grass', 14, [0xe8dc80, 0x98a44c, 0x446034]], ...FLOWERS],
        over: (x, y) => {
          const bare = Math.hypot((x - 200) / 74, (y - 212) / 12) + (vnoise(x / 9, y / 3, 954) - 0.5) * 0.7;
          return bare < 1 ? [0xecc48c, 0xd4a474, 0xb48460][clamp(Math.floor(vnoise(x / 12, y / 3, 955) * 3 + bayer(x, y) * 0.6), 0, 2)] : D.trail(x, y, 211 + Math.sin(x / 33) * 3, 5, [0xe0b480, 0xc09064], 956);
        },
      });
      A.northHang = k.layer(560, 40);
      paintHangings(A.northHang, 0, 560, 38, 31, 26, [46, 124]);
      A.tentNorth = D.flip(k, paintTabernacle(k, 0.66));
      A.altarSmall = paintAltar(k, 44);

      // under the great acacia
      A.great = paintAcacia(k, 27, 3.7, [0xe8a868, 0xa88850, 0x647048, 0x38503e, 0x223834]);
      A.dell = k.layer(560, 110);
      D.paintLand(A.dell, {
        top: 172, line: (x) => 192 - 12 * Math.exp(-(((x - 120) / 120) ** 2)) + Math.sin(x / 29) * 2, seed: 961, cols: [0xd8a468, 0xa49058, 0x74804a, 0x506a40, 0x365038, 0x243c30],
        marks: [['grass', 17, [0xf0bc78, 0x8c8c50, 0x2c4432]], ['stone', 0.6, [0xf0a888, 0xa06c70, 0x5c445c]]],
        over: (x, y) => D.trail(x, y, 240 - x * 0.03 + Math.sin(x / 36) * 5, 8, [0xe0a078, 0xb87c64], 962),
      });
      A.dove = paintDove(k); A.doveL = D.flip(k, A.dove);
      A.duskRange = mountain(640, 110, 963, [[430, 74, 80], [330, 48, 60], [560, 50, 60]], { cols: [0xd87870, 0xa05070, 0x6c3c68, 0x483058], foot: 0xf09c70 });

      // before the door, at night
      A.nightRange = mountain(640, 110, 971, [[130, 70, 80], [240, 52, 60], [520, 78, 90]], { cols: [0x9c5474, 0x6c3c68, 0x482e5c, 0x30244c], foot: 0x90486c });
      A.nightLand = k.layer(560, 100);
      D.paintLand(A.nightLand, {
        top: 178, line: 182, seed: 972, cols: [0xd8b868, 0xb0a85c, 0x889850, 0x648448, 0x4a6c44, 0x38583e], marks: [['grass', 15, [0xc4c078, 0x788c50, 0x2c4c38]], ['stone', 0.5, [0xd8b0a0, 0x94747c, 0x584860]]],
        over: (x, y) => { const bare = Math.hypot((x - 200) / 92, (y - 224) / 17) + (vnoise(x / 11, y / 3, 973) - 0.5) * 0.6; return bare < 1 ? [0xe0b890, 0xc49878, 0xa07c68][clamp(Math.floor(vnoise(x / 14, y / 3, 974) * 3 + bayer(x, y) * 0.6), 0, 2)] : null; },
      });
      A.westHang = k.layer(560, 34);
      paintHangings(A.westHang, 0, 560, 32, 25, 24);
      A.door = paintDoor(k, 104, 92);
      A.altarEast = paintAltar(k, 58);
      A.ashes = k.layer(56, 16);
      for (let x = 0; x < 56; x++) { const tall = 13 * (1 - ((x - 27) / 28) ** 2) * (0.8 + vnoise(x / 6, 1, 975) * 0.4); for (let j = 0; j < tall; j++) A.ashes.put(x, 15 - j, [0xe4dce0, 0xb8b0bc, 0x8c8498, 0x605a74][clamp(Math.floor(x / 26 + (tall - j < 2 ? -0.6 : 0.3) + (vnoise(x / 3, j / 2, 976) - 0.5) * 2 + bayer(x, j)), 0, 3)]); }
      A.stars = D.makeStars(190, 560, 170);
      return A;
    },

    frame(f, s, A) {
      const n = num(s.cur), t = s.now, v = s.vt, where = placeOf(n);
      f.place(where);
      A.n = n; A.where = where; A.smoke = null;
      const sky = D.daylight(f, s, SKIES, skyName(n), { plain: 168, court: 186, hill: 170, north: 178, bough: 196, east: 184 }[where], 3);
      f.haze = 0.09; f.wash = 0.7;
      ({ plain, court, hill, north, bough, east })[where](f, s, A, t, v, n, sky);
    },

    post(f, s, A) {
      const t = s.now, S = A.smoke;
      if (S) rise(f, t, S.x, S.y, S.size, S.k, S.lean, S.tint);
      if (A.where === 'plain') {
        D.haze(f, t, 150, 182, 0xffe0c0, 0.7, 0.05);
        D.shaft(f, t, f.sx(196, 1), 176, A.voice, { spread: 16, lean: -30, color: 0xffeeb8 });
      }
      if (A.where === 'court') D.shaft(f, t, f.sx(414, 1), 246, A.mercy, { spread: 46, lean: -70 });
      if (A.where === 'north') D.haze(f, t, 170, 204, 0xffcc88, 0.5, 0.05);
      if (A.where === 'east') {
        D.particles(t, 0.22, 3.4, (i, age, u) => { const k = A.burn * (1 - u); f.add(f.sx(170, 1) + Math.sin(age * 2 + i) * 7 + (h2(i, 5) - 0.5) * 24, 178 - age * 22, 0.9 * k, 0.5 * k, 0.18 * k); });
      }
    },
  });

  // ================================================================ the plain (1:1-2)
  function plain(f, s, A, t, v, n) {
    f.camera(s.track('camP', n === 1 ? 0 : 26, 5));
    D.shine(f, 96, 128, { r: 9, halo: 70, cols: [0xfffbe0, 0xffe09c] });
    D.drift(f, t, A.fair, 0.1, 1.4, { x: 60, y: 62, reveal: 0.9, tint: [1, 0.84, 0.8] });
    f.layer(A.sinai, 0.25, { x: -30, y: 24 });
    f.layer(A.green, 0.5, { x: -30, y: 128 });
    f.layer(A.plainLand, 1, { x: -40, y: 145 });
    for (const [x, y, i] of [[330, 168, 0], [368, 170, 1], [300, 166, 1], [404, 173, 0], [446, 176, 2], [92, 162, 0], [58, 164, 1]]) D.place(f, A.tents[i], x, y);
    D.place(f, A.shrubs[1], 286, 180); D.place(f, A.shrubs[1], 268, 184); D.place(f, A.shrubs[0], 344, 186);
    const P = f.at(1);
    f.layer(A.campFar, 1, { x: 104, y: 148 });
    drawCloud(P, t, 158, 153, 44, 24, 0);
    A.voice = s.track('voice', n === 1 && v > 0.8 ? 1 : 0.35, 2.5);
    for (let y = 158; y < 176; y++) for (let x = 197; x < 208; x++) if (bayer(x, y) < A.voice * 0.7) P.glow(x, y, [1, 0.86, 0.52], A.voice);
    f.light(204, 170, 66, 0.75 * A.voice, 1);

    const cast = { moses: { x: n === 1 ? (v < 0.3 ? 246 : 212) : 236, y: 214, dir: n === 1 ? -1 : 1, look: n === 1 ? 'up' : 'ahead', hold: 'staff', hand: n === 2 ? [7, -17] : null } };
    D.drawCast(f, s, A.mem, cast, { moses: 246 }, { walk: () => ({ pace: 11, max: 5 }) });
    // the people and what they bring, along the path by the brook
    const come = s.p('1:2', 7);
    if (come > 0) {
      const C = f.at(1, { reveal: clamp(come * 5, 0, 1) }), going = come < 0.99;
      const FILE = [['person', 0, 0], ['ox', 20, 1], ['person', 38, 7], ['sheep', 54, 3], ['sheep', 66, 8], ['person', 80, 0], ['ox', 100, 6], ['goat', 122, 1], ['person', 140, 8], ['sheep', 156, 2], ['person', 172, 5]];
      FILE.slice().sort((a, b) => a[2] - b[2]).forEach(([kind, back, dy], i) => {
        const x = Math.round(500 - come * 184 + back), y = 212 + dy * 2;
        if (kind === 'person') D.person(C, x, y, { who: D.FOLK[(back >> 2) % 16], figure: 'crowd', dir: -1, pose: going ? 'walk' : 'stand', frame: t * 4 + i, look: 'ahead', wind: Math.sin(t + i) * 0.4 });
        else D.creature(C.as('crowd'), kind, x, y, { dir: -1, frame: going ? t * 4 + i : 0, pose: !going && (Math.floor(t / 3) + i) % 3 === 0 ? 'graze' : null });
      });
    }
    for (let i = 0; i < 7; i++) D.creature(P, i === 3 ? 'ox' : 'sheep', 356 + i * 15 + Math.round(Math.sin(t * 0.2 + i) * 3), 192 + (i % 3) * 3, { dir: i % 2 ? 1 : -1, pose: 'graze' });
    D.flock(f.at(0, { sky: false }), t, 5, 92, 0x5c4460);
    D.place(f, A.acacia, 14, 266);
  }

  // ================================================================ the court (1:3-9)
  const ALTAR = 330;
  function court(f, s, A, t, v, n) {
    f.camera(s.track('camC', { 3: 40, 4: 56, 5: 24, 6: 44, 7: 0, 8: 0, 9: -40 }[n], 4));
    D.shine(f, n <= 6 ? 400 : 300, n <= 6 ? 44 : 22, { r: 8, halo: 56 });
    D.drift(f, t, A.fair, 0.1, 1.6, { x: 120, y: 70 });
    f.layer(A.crags, 0.25, { x: -60, y: 52 });
    f.layer(A.beyond, 0.55, { x: -40, y: 142 });
    [[250, 0], [286, 2], [532, 1], [566, 0], [600, 2]].forEach(([x, i]) => D.place(f, A.palms[i], x - 10, 186, { depth: 0.92, flat: true }));
    D.place(f, A.trees[0], 420, 186, { depth: 0.92, flat: true }); D.place(f, A.trees[1], 478, 188, { depth: 0.92, flat: true });
    f.layer(A.courtLand, 1, { x: -60, y: 178 });
    f.layer(A.hangings, 1, { x: -60, y: 134 });
    const P = f.at(1);
    // wind going along the linen
    for (let x = Math.round(f.camX); x < f.camX + 480; x++) { const w = Math.sin(x / 19 - t * 1.3) + Math.sin(x / 47 - t * 0.7); if (w > 1.25 && x < 578 && x > 150) for (let y = 146; y < 192; y += 1) if (bayer(x, y) < (w - 1.25) * 0.9) P.put(x, y, LINEN[2]); }
    f.at(1).shadow(40, 214, 120, 60);
    f.layer(A.tent, 1, { x: -196, y: 214 - A.tent.h + 1 });
    drawCloud(P, t, 6, 92, 128, 46, 0);
    // the laver on its foot, between the tent and the altar
    P.shadow(206, 212, 12, 16);
    P.ellipse(206, 198, 13, 5, (x, y) => BRONZE[clamp(Math.floor(1 + (x - 194) / 9 + bayer(x, y)), 0, 4)]);
    P.rect(203, 202, 6, 8, BRONZE[2]); P.rect(203, 202, 2, 8, BRONZE[0]); P.ellipse(206, 211, 9, 2.4, BRONZE[2]);
    wash(P, t * 0.3, 206, 195, 10);

    const down = s.track('down', n >= 5 ? 1 : 0, 1.6), flayed = s.track('flayed', n >= 6 ? 1 : 0, 2.5);
    const wood = s.track('wood', n >= 8 || (n === 7 && v > 0.8) ? 1 : 0, 1.8), fire = s.track('fireC', n === 9 ? 1.25 : n === 8 ? 0.9 : n === 7 && v > 2 ? 0.7 : 0, 2.5);
    const parts = s.track('parts', n === 9 || (n === 8 && v > 1.6) ? 1 : 0, 2), red = s.track('red', n >= 5 && !(n === 5 && v < 2) ? 1 : 0, 2.5);
    A.mercy = s.track('mercy', n === 4 ? 0.9 : 0, 2.5);
    f.light(414, 214, 80, 0.4 * A.mercy, 1);

    const cast = {};
    const son = (key, person, x, y, o) => { cast[key] = { person, x, y, scale: 2, ...PRIEST, ...o }; };
    const man = (x, y, o) => { cast.man = { person: 'boaz', x, y, scale: 2, cloth: [0x6cb4b8, 0x3c8890, 0x285c6c], ...o }; };
    const bull = D.walk(s, A.mem, 'bull', n === 3 && v < 0.2 ? 640 : 456, { pace: 42, max: 5 });
    if (n === 3) { man(v < 0.2 ? 584 : 400, 246, { dir: -1, look: 'ahead' }); son('eleazar', 'eleazar', 270, 224, { dir: 1 }); }
    if (n === 4) { man(405, 247, { dir: 1, look: 'down', hand: v > 0.8 ? [10, -21] : null }); son('eleazar', 'eleazar', 270, 224, { dir: 1 }); }
    if (n === 5) { man(396, 248, { dir: 1, pose: 'kneel', look: 'down' }); son('eleazar', 'eleazar', v < 1 ? 280 : 376, 228, { dir: -1, hand: [7, -12], look: 'down' }); son('ithamar', 'japheth', v < 1 ? 250 : 272, 236, { dir: 1, hand: [7, -13] }); }
    if (n === 6) { man(420, 248, { dir: 1, pose: 'work', look: 'down', frame: t * 2 }); son('eleazar', 'eleazar', 376, 226, { dir: 1 }); son('ithamar', 'japheth', 268, 236, { dir: 1 }); }
    if (n === 7) { man(456, 246, { dir: -1 }); son('eleazar', 'eleazar', 388, 228, { dir: -1, hand: [7, -20], hold: v < 2.4 ? 'wood' : null }); son('ithamar', 'japheth', 272, 236, { dir: 1, hand: [7, -20], hold: v < 1.8 ? 'wood' : null }); }
    if (n === 8) { man(456, 246, { dir: -1 }); son('eleazar', 'eleazar', 388, 228, { dir: -1, hand: [7, -20], hold: v < 2 ? 'sack' : null }); son('ithamar', 'japheth', 272, 236, { dir: 1, hand: v > 1 ? [7, -21] : null }); }
    if (n === 9) { man(236, 248, { dir: -1, pose: 'work', look: 'down' }); son('eleazar', 'eleazar', 392, 228, { dir: -1, look: 'up' }); son('ithamar', 'japheth', 264, 230, { dir: 1, hand: v > 1.5 && v < 4.5 ? [7, -19] : null }); }

    // the altar, what burns on it, and the blood on its sides
    P.shadow(ALTAR, 226, 40, 30);
    f.layer(A.altar, 1, { x: ALTAR - 44, y: 226 - A.altar.h + 1 });
    if (red > 0.01) for (let i = 0; i < 26; i++) { const x = ALTAR - 36 + h2(i, 981) * 74, run = (3 + h2(i, 982) * 9) * clamp(red * 2 - h2(i, 983), 0, 1); for (let j = 0; j < run; j++) P.put(x, 184 + h2(i, 984) * 6 + j, j < 2 ? 0xa82c30 : 0x7c2028); }
    drawBurning(f, t, ALTAR, 178, 84, wood, parts, fire, 0.28);
    A.smoke = { x: f.sx(ALTAR), y: 158, size: 6, k: fire, lean: -70, tint: n === 9 ? 0xf0d0a0 : 0xd8d0d0 };

    // the bullock, and afterwards its hide spread on the ground
    const beast = (L, reveal) => { if (reveal <= 0.01) return; const B = f.at(1, { reveal }).as('bullock'), x0 = Math.round(bull.x) - 46; for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const q = y * L.w + x; if (L.mask[q]) B.put(x0 + x, 250 - L.h + y, [L.alb[q * 3], L.alb[q * 3 + 1], L.alb[q * 3 + 2]]); } };
    const drawBull = () => {
      if (flayed < 0.99) {
        P.shadow(bull.x, 249, 34, 22);
        if (down < 0.99) beast(A.bull[bull.walking ? Math.floor(t * 3) % 2 : 0], 1 - down);
        beast(A.bull[2], down * (1 - flayed));
      }
      if (flayed > 0.01) {
        const H = f.at(1, { reveal: flayed });
        H.ellipse(466, 250, 38, 8, (x, y) => (Math.hypot((x - 466) / 38, (y - 250) / 8) > 0.72 + vnoise(x / 5, y / 3, 985) * 0.35 ? null : HIDE[clamp(Math.floor(vnoise(x / 8, y / 3, 986) * 2.6 + (y > 253 ? 1 : 0)), 0, 3)]));
        if (n <= 8) for (let i = 0; i < (n === 8 ? 3 : 6); i++) { const x = 446 + i * 8, y = 249 + (i % 2) * 3; H.ellipse(x, y, 4, 2.4, i % 2 ? 0xecd0b0 : 0xa85448); H.rect(x - 2, y - 2, 3, 1, 0xf8e8d0); }
      }
    };
    if (n >= 4 && n <= 6) { drawBull(); D.drawCast(f, s, A.mem, cast, { man: 584, eleazar: 270, ithamar: 250 }, { walk: () => ({ pace: 44, max: 5 }) }); }
    else { D.drawCast(f, s, A.mem, cast, { man: 584, eleazar: 270, ithamar: 250 }, { walk: () => ({ pace: 62, max: 4 }) }); drawBull(); }
    if (n === 3) { const m = A.mem.man; if (m !== undefined) P.line(m + 6, 224, bull.x - 26, 216, 0xe8d4a8); }
    if (n === 5) { // the bowl, and what is thrown from it
      for (const [x, d] of [[A.mem.eleazar - 16, -1], [A.mem.ithamar + 14, 1]]) { const y = x > ALTAR ? 204 : 210; P.rect(x - 4, y, 9, 2, BRONZE[0]); P.rect(x - 3, y + 2, 7, 2, BRONZE[2]); P.rect(x - 3, y - 1, 7, 1, 0x8c2028); if (v > 1.6) for (let i = 0; i < 7; i++) { const u = (t * 1.3 + i / 7) % 1; P.put(x + d * u * 16, y - 3 - Math.sin(u * 3) * 6 + u * 4, 0xa02830); } }
    }
    if (n === 9) {
      P.shadow(210, 252, 16, 8);
      P.ellipse(210, 247, 17, 6, (x, y) => BRONZE[clamp(Math.floor(1 + (x - 194) / 12 + (y > 248 ? 1 : 0) + bayer(x, y) * 0.8), 0, 4)]);
      P.ellipse(210, 244, 15, 2.4, (x, y) => (Math.sin(x * 0.7 + t * 5 + y) > 0.4 ? 0xecfafc : 0x6cacc8));
      for (let i = 0; i < 6; i++) { const u = (t * 0.9 + i / 6) % 1; P.put(222 + (h2(i, 987) - 0.5) * 14, 242 - Math.sin(u * Math.PI) * 9, 0xe4f8fc); }
    }
    D.flock(f.at(0), t, 4, 96, 0x4c5878);
  }

  // ================================================================ the hillside (1:10)
  function hill(f, s, A, t, v) {
    f.camera(0);
    D.shine(f, 74, 52, { r: 8, halo: 56 });
    D.drift(f, t, A.fair, 0.1, 1.6, { x: 240, y: 66 });
    f.layer(A.peaks, 0, { x: -30, y: 38 });
    f.layer(A.valley, 1, { x: -20, y: 160 });
    const P = f.at(1);
    // the camp far down in the valley
    for (let i = 0; i < 34; i++) { const x = 24 + h2(i, 991) * 210, y = 171 + h2(i, 992) * 30; if (Math.hypot((x - 118) / 44, (y - 186) / 12) > 1) P.poly([[x - 4, y], [x - 1, y - 4], [x + 2, y - 4], [x + 5, y]], i % 3 ? 0x8c6c64 : 0xd4b898); }
    for (let x = 88; x < 150; x++) { P.rect(x, 178, 1, 3, x % 5 ? 0xfcf8f0 : 0xc4c8d8); }
    P.rect(95, 176, 25, 9, 0xb84c44); P.rect(95, 176, 25, 3, 0x74687c); P.rect(119, 177, 2, 8, 0x5c78c0);
    drawCloud(P, t, 106, 176, 17, 9, 0);
    for (let x = 86; x < 152; x++) { P.rect(x, 189, 1, 4, x % 5 ? 0xfffcf4 : 0xc4c8d8); }
    P.rect(131, 183, 6, 3, BRONZE[1]); P.glow(133, 182, [1, 0.7, 0.3], 1); P.glow(134, 182, [1, 0.8, 0.4], 1);
    A.smoke = { x: 134, y: 180, size: 1.8, k: 1, lean: 26, tint: 0xd8d4dc };

    f.layer(A.hill, 1, { x: -20, y: 110 });
    D.place(f, A.oak, 408, A.slope(408) + 14);
    const down = (x, d) => Math.round(A.slope(x) + d);
    const herd = [[168, 26], [196, 12], [214, 40], [236, 22], [262, 52], [282, 16], [306, 34], [322, 62], [344, 26], [372, 50], [392, 74], [430, 40], [448, 66], [250, 74], [180, 56]];
    // the shepherd goes in among them, and comes away with one
    const led = v > 3.2 ? 1 : 0, man = { person: 'jabal', x: v < 0.3 ? 366 : led ? 206 : 298, y: 222, dir: led ? -1 : v < 0.3 ? -1 : 1, hold: 'staff', look: 'down' };
    man.y = down(A.mem.shepherd === undefined ? 366 : A.mem.shepherd, 44);
    const ram = D.walk(s, A.mem, 'ram', led ? 224 : 316, { pace: 26, max: 5 });
    const near = herd.map(([x, d], i) => [Math.round(x + Math.sin(t * 0.17 + i * 2) * 4), d, i]).sort((a, b) => down(a[0], a[1]) - down(b[0], b[1]));
    const drawSheep = ([x, d, i]) => D.creature(P, i % 5 === 3 ? 'goat' : 'sheep', x, down(x, d), { dir: i % 2 ? 1 : -1, pose: (Math.floor(t * 0.4 + i * 0.6) % 4) ? 'graze' : null });
    for (const b of near) if (b[1] < 44) drawSheep(b);
    D.drawCast(f, s, A.mem, { shepherd: man }, { shepherd: 366 }, { walk: () => ({ pace: 30, max: 5 }) });
    const rx = Math.round(ram.x), ry = down(rx, 47);
    D.creature(P.as('ram'), 'sheep', rx, ry, { dir: -1, frame: ram.walking ? t * 4 : 0 });
    P.put(rx - 4, ry - 7, 0xd8b070); P.put(rx - 3, ry - 8, 0xd8b070); P.put(rx - 2, ry - 7, 0xb08c50); // his horns
    f.light(rx, ry - 6, 22, 0.35, 1);
    for (const b of near) if (b[1] >= 44) drawSheep(b);
    D.flock(f.at(0), t, 5, 90, 0x54607c);
  }

  // ================================================================ the court from the north, at evening (1:11-13)
  function north(f, s, A, t, v, n) {
    f.camera(s.track('camN', n === 11 ? 0 : n === 12 ? 12 : 24, 5));
    D.shine(f, 300, 112, { r: 11, halo: 84, cols: [0xfffbe0, 0xffdc90] });
    D.drift(f, t, A.fair, 0.1, 1.2, { x: 0, y: 56, tint: [1.05, 0.78, 0.7] });
    f.layer(A.dusk, 0.25, { x: -40, y: 64 });
    f.layer(A.duskHills, 0.5, { x: -40, y: 140 });
    [[20, 1], [44, 0], [226, 2], [248, 0], [272, 1]].forEach(([x, i]) => D.place(f, A.palms[i], x, 178, { depth: 0.9, flat: true, tint: [0.96, 0.84, 0.72] }));
    f.layer(A.northLand, 1, { x: -20, y: 172 });
    f.layer(A.northHang, 1, { x: -20, y: 144 });
    const P = f.at(1);
    P.shadow(400, 196, 80, 40);
    f.layer(A.tentNorth, 1, { x: 306, y: 197 - A.tentNorth.h + 1 });
    drawCloud(P, t, 414, 124, 88, 32, 0);
    P.shadow(270, 200, 7, 9); P.ellipse(270, 193, 7, 3, (x) => BRONZE[x < 268 ? 1 : 2]); P.rect(268, 195, 4, 5, BRONZE[2]); wash(P, t * 0.3, 270, 191, 5);

    const fire = s.track('fireN', n === 11 ? 0.45 : n === 12 ? 0.8 : 1.3, 2.5), parts = s.track('partsN', n === 13 || (n === 12 && v > 3) ? 1 : 0, 1.5);
    P.shadow(190, 208, 21, 18);
    f.layer(A.altarSmall, 1, { x: 166, y: 208 - A.altarSmall.h + 1 });
    for (let i = 0; i < 12; i++) P.put(172 + h2(i, 994) * 36, 186 + h2(i, 995) * 6, 0x8c2428);
    drawBurning(f, t, 190, 182, 44, 1, parts, fire, 0.4);
    A.smoke = { x: f.sx(190), y: 172, size: 4.4, k: fire, lean: 60, tint: n === 13 ? 0xffc870 : 0xf0c090 };

    const cast = {}, white = PRIEST;
    if (n === 11) {
      cast.herdsman = { person: 'jabal', x: 208, y: 238, dir: -1, pose: 'kneel', look: 'down' };
      cast.p1 = { person: 'eleazar', ...white, x: v < 1 ? 236 : 158, y: 212, dir: 1, hand: [6, -13], look: 'down' };
      cast.p2 = { person: 'japheth', ...white, x: 232, y: 206, dir: -1 };
    } else if (n === 12) {
      cast.herdsman = { person: 'jabal', x: v < 0.4 ? 208 : 222, y: v < 0.4 ? 238 : 226, dir: -1, hold: v < 3 ? 'sack' : null, hand: [7, -13] };
      cast.p1 = { person: 'eleazar', ...white, x: 158, y: 212, dir: 1, hand: v > 3 ? [6, -19] : null };
      cast.p2 = { person: 'japheth', ...white, x: 217, y: 210, dir: -1, hand: v > 2 ? [6, -19] : null };
    } else {
      cast.herdsman = { person: 'jabal', x: 268, y: 234, dir: 1, pose: 'work', look: 'down' };
      cast.p1 = { person: 'eleazar', ...white, x: 158, y: 212, dir: 1, look: 'up', hand: v > 1 && v < 4 ? [6, -19] : null };
      cast.p2 = { person: 'japheth', ...white, x: 224, y: 211, dir: -1, look: 'up' };
    }
    const lying = s.track('lyingN', n === 11 ? 1 : 0, 1.5);
    if (lying > 0.01) {
      const R = f.at(1, { reveal: lying }).as('ram');
      R.ellipse(194, 236, 7, 3.4, (x, y) => (y < 235 ? 0xfcf4e4 : 0xd4c4b0)); R.ellipse(185, 238, 3, 2, 0x5a4438); R.rect(183, 235, 3, 1, 0xd8b070); R.rect(198, 239, 5, 1, 0x5a4438);
      f.light(200, 226, 34, 0.3, 1);
    }
    if (n === 13) {
      P.shadow(284, 236, 9, 5);
      P.ellipse(284, 233, 9, 3.4, (x) => BRONZE[x < 281 ? 1 : 2]); wash(P, t, 284, 231, 7);
      for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1; P.put(279 + i * 2, 230 - Math.sin(u * Math.PI) * 6, 0xfff4e0); }
    }
    cast.herdsman.y = Math.round(s.track('herdsmanY', cast.herdsman.y, 1.6));
    D.drawCast(f, s, A.mem, cast, { herdsman: 208, p1: 236, p2: 232 }, { walk: () => ({ pace: 26, max: 5 }) });
    if (n === 11 && v > 2.5) for (let i = 0; i < 5; i++) { const u = (t * 1.2 + i / 5) % 1; P.put(165 + u * 7, 199 - Math.sin(u * 3) * 4, 0xa02830); }
    D.flock(f.at(0), t, 5, 96, 0x6c4060);
  }

  // ================================================================ under the acacia (1:14)
  const LIMB = (x) => 178 - 22 * Math.sin((x - 90) / 120) + Math.sin(x / 17) * 1.5;
  function bough(f, s, A, t, v) {
    f.camera(0);
    D.shine(f, 356, 160, { r: 12, halo: 90, cols: [0xfff4c8, 0xffc47c] });
    f.layer(A.duskRange, 0, { x: -40, y: 90 });
    f.layer(A.dell, 1, { x: -30, y: 172 });
    for (const [x, y, i] of [[338, 204, 3], [384, 198, 1], [424, 208, 2], [462, 200, 0], [308, 198, 0]]) {
      D.place(f, A.tents[i], x, y);
      f.light(x, y - 4, 26, 0.45, 1);
      f.at(1).glow(x, y - 3, [1, 0.72, 0.36], 1); f.at(1).glow(x + 1, y - 3, [1, 0.62, 0.3], 1);
    }
    D.place(f, A.great, 104, 262);
    const P = f.at(1), B = [0xe09868, 0x98604c, 0x643e40, 0x3c2830];
    for (let x = 108; x < 268; x++) { const half = 5.5 - (x - 108) / 42, y = LIMB(x); for (let d = -half; d <= half; d++) P.put(x, y + d, B[clamp(Math.floor((d / half + 1) * 1.6 + (vnoise(x / 7, d, 996) - 0.5) * 1.2), 0, 3)]); }
    for (const [x, up] of [[180, 1], [214, -1], [240, 1], [262, -1]]) for (let i = 0; i < 13; i++) { const y = LIMB(x) - up * i * 0.7; P.put(x + i, y, B[1]); if (i > 5) P.ellipse(x + i, y - 1, 3, 1.6, (a, b) => (vnoise(a, b, 997) > 0.45 ? 0xb89450 : 0x4c6440)); }

    const offer = s.track('offer', s.reached('1:14') && !(s.is('1:14') && v < 2.4) ? 1 : 0, 1.6);
    const cast = { poor: { person: 'ruth', x: v < 0.2 ? 330 : 262, y: 250, scale: 2, dir: -1, look: offer > 0.05 ? 'ahead' : 'up', hand: v > 1.6 ? [9, -23] : null, smile: offer > 0.9 } };
    D.drawCast(f, s, A.mem, cast, { poor: 330 }, { walk: () => ({ pace: 40, max: 3 }) });
    const nod = (i) => (Math.sin(t * 1.3 + i * 2.1) > 0.7 ? 1 : 0);
    const dove = (L, x, y, name) => { const Q = P.as(name); for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) { const q = j * L.w + i; if (L.mask[q]) Q.put(Math.round(x) - 13 + i, Math.round(y) - 16 + j, [L.alb[q * 3], L.alb[q * 3 + 1], L.alb[q * 3 + 2]]); } };
    dove(A.dove, 150, LIMB(150) - 5 + nod(0), 'dove'); dove(A.doveL, 178, LIMB(178) - 4 + nod(1), 'dove');
    const hop = Math.sin(offer * Math.PI) * 8;
    dove(A.dove, 212 + offer * 30, LIMB(212) - 3 + nod(2) * (1 - offer) + offer * (202 - LIMB(212) + 2) - hop, 'dove');
    f.light(240, 200, 60, 0.4, 1);
    for (let i = 0; i < 5; i++) D.bird(P, Math.round(410 - ((t * 11 + i * 23) % 260)), Math.round(120 + i * 7 + Math.sin(t + i) * 5), { frame: t * 6 + i, color: 0x4c2c48 });
  }

  // ================================================================ before the door, at night (1:15-17)
  function east(f, s, A, t, v, n, sky) {
    f.camera(s.track('camE', n === 17 ? 20 : 0, 6));
    D.overcast(f);
    D.drawStars(f, t, A.stars, sky.night * 1.6);
    f.layer(A.nightRange, 0.2, { x: -40, y: 78 });
    f.layer(A.nightLand, 1, { x: -20, y: 178 });
    f.layer(A.westHang, 1, { x: -20, y: 156 });
    [[262, 1], [452, 0], [484, 2]].forEach(([x, i]) => D.place(f, A.palms[i], x, 192, { flat: true }));
    const P = f.at(1), fire = s.track('fireE', n === 15 ? 0.7 : n === 16 ? 0.85 : 1.3, 2.5), kindled = s.track('kindled', n === 17 ? 1 : n === 16 ? 0.6 : 0.42, 4);
    A.burn = fire;
    P.shadow(356, 212, 66, 30);
    f.layer(A.door, 1, { x: 356 - A.door.w / 2, y: 212 - A.door.h + 1 });
    drawCloud(P, t, 356, 124, 92, 40, kindled);
    f.light(356, 140, 230, 0.6 * kindled + 0.12, 1);

    P.shadow(170, 216, 28, 20);
    f.layer(A.altarEast, 1, { x: 139, y: 216 - A.altarEast.h + 1 });
    drawBurning(f, t, 170, 182, 58, 1, 0, fire, 0.9);
    if (n >= 15) { const run = s.track('drip', n > 15 || v > 2.6 ? 1 : 0, 2); for (let j = 0; j < 9 * run; j++) { P.put(192, 187 + j, 0x8c2028); if (j < 6) P.put(194, 188 + j, 0x74202a); } }
    A.smoke = { x: f.sx(170), y: 168, size: 5, k: fire, lean: 120, tint: n === 17 ? 0xf0a868 : 0xb88c98 };
    P.shadow(184, 240, 24, 6);
    f.layer(A.ashes, 1, { x: 156, y: 225 });
    for (let i = 0; i < 6; i++) if (Math.sin(t * 1.7 + i * 2) > 0) P.glow(170 + i * 5, 234 + (i % 3) * 2, [1, 0.45, 0.2], 0.7);

    const bearing = n === 15 && v < 2.6;
    const cast = { eleazar: { ...PRIEST, x: n === 15 ? (v < 0.3 ? 280 : 210) : n === 16 ? 218 : 212, y: Math.round(s.track('priestY', n === 16 ? 232 : 220, 1.6)), dir: -1, hand: n === 17 && v > 4 ? null : n === 16 ? [7, -12] : [6, -19], look: n === 16 ? 'down' : n === 17 ? 'up' : 'ahead' },
      giver: { person: 'ruth', x: 262, y: 238, dir: -1, look: n === 17 ? 'up' : 'ahead' } };
    const at = D.drawCast(f, s, A.mem, cast, { eleazar: 280, giver: 262 }, { walk: () => ({ pace: 26, max: 4 }) });
    f.light(214, 212, 40, 0.35, 1); f.light(262, 222, 36, 0.4, 1);
    if (bearing && at.eleazar) { const x = Math.round(at.eleazar.x) - 7, y = 200; P.rect(x - 2, y, 5, 2, 0xe8c0b4); P.rect(x + 2, y + 1, 3, 1, 0x9c6c5c); P.put(x - 3, y - 1, 0xe8c0b4); }
    if (n === 16) for (let i = 0; i < 12; i++) { const u = clamp((v - 0.6 - i * 0.45) / 2.8, 0, 1); if (u > 0) P.rect(Math.round(210 - u * (14 + h2(i, 998) * 22) + Math.sin(u * 7 + i) * 3), Math.round(212 + u * (17 + h2(i, 999) * 6)), 2, 1, i % 2 ? 0xfff4e8 : 0xf0c0a8); }
  }
})(globalThis.Diorama);
