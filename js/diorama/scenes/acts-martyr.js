// Acts 7:35-7:60. A road along the bottom of the sea, between two walls of water. A plain under a burning mountain, and a golden calf, and a sky full of
// the wrong gods. A house on a hill, and then the whole earth, too small to be a footstool. A hall in an uproar, and heaven standing open over it.
// A stony place outside the city wall at sundown, with coats in a heap at a young man's feet.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, acts: K } = D;
  const pick = K.pick, two = K.two, ease = (s, key, y, sec = 2) => Math.round(s.track(`${key}Row`, y, sec));
  // Paul, called Saul until Acts 13: the same man in every scene
  D.PEOPLE.actsSaul = { ...D.PEOPLE.haran, hair: [0x74342c, 0x4c2024], cloth: [0xd84c50, 0x9c2c40, 0x601c34] };
  const CROWN = [0xf4d070, 0xc89038];
  const SKIES = {
    sea: { cols: [0x5c94c4, 0x94c0d8, 0xd0e4dc, 0xfcf4d0, 0xfffce4], amb: [0.94, 0.96, 0.96] },
    holy: { cols: [0x1c1834, 0x40284c, 0x7c3c54, 0xc46450, 0xf4a468], amb: [0.72, 0.58, 0.68] },
    feast: { cols: [0x08081c, 0x140e30, 0x281844, 0x442450, 0x643450], amb: [0.44, 0.38, 0.6] },
    exile: { cols: [0x4c5478, 0x84809c, 0xc0a4a0, 0xe8c4a0, 0xf8dcb0], amb: [0.76, 0.7, 0.76] },
    tent: { cols: [0x4888c4, 0x80b4d4, 0xc0d8d4, 0xf0e4c0, 0xfff0c4], amb: [1.02, 0.96, 0.88] },
    david: { cols: [0x0a1030, 0x18285c, 0x344c84, 0x6474a0, 0x9890a8], amb: [0.5, 0.54, 0.84] },
    zion: { cols: [0x3c5c9c, 0x8c88b0, 0xe0a8a0, 0xfcc880, 0xffeca8], amb: [0.96, 0.84, 0.8] },
    space: { cols: [0x02030e, 0x060a20, 0x0c1638, 0x182858, 0x2c487c], amb: [0.7, 0.74, 0.92] },
    trial: { cols: [0x060a1c, 0x0a1028, 0x101834, 0x162040, 0x1c284c], amb: [0.4, 0.46, 0.72] },
    rage: { cols: [0x140614, 0x1c0a1c, 0x240e24, 0x30142c, 0x3c1834], amb: [0.62, 0.42, 0.6] },
    heaven: { cols: [0xffe8b0, 0xfff0c8, 0xfff8dc, 0xfffcec, 0xffffff], amb: [0.86, 0.82, 0.92] },
    stone: { cols: [0x342c5c, 0x784c74, 0xcc7468, 0xf8ac68, 0xffd88c], amb: [0.82, 0.68, 0.72] },
    sleep: { cols: [0x0c1034, 0x24245c, 0x54407c, 0x9c6488, 0xe0988c], amb: [0.56, 0.5, 0.78] },
  };
  const TR = new Set([751, 752, 753, 754, 757]);
  const place = (n) => (n <= 736 ? 'sea' : n <= 745 ? 'sinai' : n <= 747 ? 'zion' : n <= 750 ? 'space' : TR.has(n) ? 'trial' : n <= 756 ? 'heaven' : 'pit');
  const sky = (n) => ({ sea: 'sea', sinai: n <= 738 ? 'holy' : n <= 742 ? 'feast' : n === 743 ? 'exile' : 'tent', zion: n === 746 ? 'david' : 'zion', space: 'space', trial: n === 754 || n === 757 ? 'rage' : 'trial', heaven: 'heaven', pit: n === 760 ? 'sleep' : 'stone' })[place(n)];

  // ---- the road through the sea, straight ahead of us
  const HY = 146;
  function paintSea(k) {
    const L = k.layer(480, 270), W = [0xe4fcf4, 0xa0e0e0, 0x54b0c8, 0x2c80ac, 0x1c5888, 0x143c68, 0x0e284c], S = [0xf8e8c0, 0xe0c498, 0xb89878, 0x887064, 0x5c5058];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const dx = x - 240, bend = Math.sin(1 / Math.max(0.02, Math.abs(dx) / 240)) * 0, side = Math.abs(dx) + bend, zf = y > HY ? 116 / (y - HY) : 99, zw = 196 / Math.max(1, side), z = Math.min(zf, zw);
      const top = HY - 190 / zw - Math.sin(zw * 5 + (dx < 0 ? 1 : 0)) * 7 / zw;                   // the crest of the wall at this distance
      if (z > 9) continue;
      if (zf <= zw) { const u = dx * zf, m = vnoise(u / 16, zf * 9, 701); L.put(x, y, pick(S, 0.7 + Math.abs(u) / 110 + (m - 0.5) * 1.5 + (vnoise(u / 5, zf * 30, 702) > 0.78 ? -0.8 : 0) + zf * 0.06 + (Math.abs(u) > 176 ? 0.9 : 0), x, y)); continue; }
      if (y < top) continue;
      const h = (y - top) / Math.max(1, HY + 116 / zw - top), run = vnoise(zw * 14 + (dx < 0 ? 40 : 0), h * 22 / 1.5, 703), fold = Math.sin(zw * 13 + h * 3 + (dx < 0 ? 0 : 2)) * 0.5;
      const tone = y - top < 7 / zw ? 0 : 1 + h * 3.1 + (run - 0.5) * 2.2 + fold - (zw > 3 ? 1.2 : zw > 1.8 ? 0.5 : 0) + (h > 0.965 ? -2 : 0);
      L.put(x, y, pick(W, tone, x, y));
    }
    return L;
  }
  function sea(f, s, A, t, v, n) {
    const P = f.at(1), cast = {};
    f.camera(0); D.shine(f, 240, 118, { r: 12, halo: 170 }); f.layer(A.sea, 1);
    // light and fish moving in the walls
    for (let i = 0; i < 34; i++) { const d = i % 2 ? 1 : -1, z = 1 + h2(i, 704) * 1.6, x = 240 + d * 196 / z, y = HY - 60 / z + h2(i, 705) * 130 / z, q = D.mod(t * 0.5 + h2(i, 706), 1); if (q < 0.7) for (let j = 0; j < 7 / z; j++) P.glow(x + d * j * 2, y + j * 0.4, [0.8, 1, 0.98], Math.sin(q / 0.7 * 3.1)); }
    [[70, 118, 1], [92, 150, 1], [410, 128, -1], [386, 96, -1]].forEach(([x, y, d], i) => { const X = Math.round(x + Math.sin(t * 0.5 + i) * 9), Q = P.as('fish'); Q.ellipse(X, y, 5, 2, 0x18405c); Q.poly([[X - d * 4, y], [X - d * 8, y - 3], [X - d * 8, y + 3]], 0x18405c); });
    for (let i = 0; i < 80; i++) {
      // all Israel, walking away from us into the light
      const z = 1.5 + D.mod(h2(i, 707) * 5 + t * 0.07, 5), u = (h2(i, 708) - 0.5) * 210, x = 240 + u / z * 0.9, y = HY + 116 / z, small = 2 / z;
      if (n === 735 && z < 2.6) continue;
      const Q = f.at(1).as('israel'), h = 46 * small / 2, w = Math.max(1.5, 9 * small / 2), c = [[0xb0584c, 0x7c3c44], [0x4c7c94, 0x34586c], [0xd0a860, 0x94744c], [0x6c8c60, 0x4c6448], [0xe0d0c0, 0xa8988c]][i % 5];
      Q.rect(x - w / 2, y - h * 0.8, w, h * 0.62, c[0]); Q.rect(x + w * 0.1, y - h * 0.8, w * 0.4, h * 0.62, c[1]); Q.rect(x - w * 0.36, y - h, w * 0.72, h * 0.22, 0x4c3430); Q.rect(x - w * 0.3 + (Math.floor(t * 3 + i) % 2), y - h * 0.18, w * 0.25, h * 0.18, 0x6c4838); Q.rect(x + w * 0.1 - (Math.floor(t * 3 + i) % 2), y - h * 0.18, w * 0.25, h * 0.18, 0x6c4838);
    }
    cast.seam = two({ person: 'moses', x: n === 735 ? 240 : 216, y: 250, dir: n === 735 ? (v < 2.6 ? -1 : 1) : 1, hold: 'staff', look: n === 735 && v < 1.4 ? 'down' : 'ahead', hand: n === 736 ? [9, -20] : v > 3 ? [8, -18] : null });
    if (n === 735) { [['cain', 176], ['jabal', 148]].forEach(([w, x], i) => { cast[`ref${i}`] = two({ person: w, x, y: 252 + i * 3, dir: v > 3 ? -1 : 1, hand: v < 2.6 ? [8, -15] : null }); }); }
    f.light(240, 150, 90, 0.7, 1); f.light(230, 222, 80, 0.4, 1); K.cast(f, s, A, cast);
  }

  // ---- the plain before the mountain
  const LINE = (x) => 200 + Math.sin(x / 52) * 4;
  function paintSinai(k) {
    const mt = k.layer(560, 200), land = k.layer(560, 90), camp = k.layer(560, 60), R = [0xe89c74, 0xb86858, 0x844450, 0x563048, 0x34223c], smoke = k.layer(300, 130);
    const ridge = (x) => 172 - 148 * Math.exp(-(Math.abs((x - 330) / 104) ** 1.6)) - 70 * Math.exp(-(Math.abs((x - 200) / 70) ** 1.8)) - 54 * Math.exp(-(((x - 470) / 70) ** 2)) + (vnoise(x / 9, 2, 711) - 0.5) * 14;
    D.paintRange(mt, { ridge, cols: R, grain: 17, seed: 711, light: -1 });
    D.paintLand(land, { top: 180, line: (x) => LINE(x - 40), bottom: 270, seed: 712, swell: 1.2, cols: [0xf4d4a4, 0xd8ac80, 0xb08468, 0x845e58, 0x5c424c], marks: [['stone', 4, [0xfff0d4, 0xc89c84, 0x745458]], ['crack', 3, [0xe8bc94, 0x9c7060, 0x5c444c]], ['grass', 2, [0xc8b878, 0x8c8458, 0x5c5848]]] });
    for (let i = 0; i < 44; i++) { const x = h2(i, 713) * 550, y = 30 + h2(i, 714) * 24, w = 9 + h2(i, 715) * 7; camp.poly([[x - w, y], [x - w * 0.6, y - w * 0.6], [x, y - w * 0.74], [x + w * 0.6, y - w * 0.6], [x + w, y]], [0x9c7460, 0x7c5850, 0xb48c70][i % 3]); camp.rect(x - 2, y - w * 0.4, 4, w * 0.4, 0x3c2830); }
    K.billow(smoke, Array.from({ length: 90 }, (_, i) => { const u = h2(i, 717), a = (h2(i, 716) - 0.5) * 2; return [150 + a * 118 * (1 - u * 0.35), 20 + u * 78 + a * a * 6, 7 + h2(i, 718) * 14]; }), [0xd07858, 0x985054, 0x64344a, 0x40243c, 0x2a1a30], 0, 0.7);
    return { mt, land, camp, smoke, tent: D.paintTabernacle(k, 0.8) };
  }
  function calf(P, x, y) {
    // a young bull, cast in gold, on a block of field stones
    const Q = P.as('calf'), G = [[1, 0.94, 0.6], [0.96, 0.74, 0.3], [0.74, 0.46, 0.18]];
    for (let j = 0; j < 20; j++) for (let i = -32; i <= 32; i++) P.put(x + i, y - j, pick([0xc09880, 0x8c6c68, 0x5c4854, 0x3c3044], 0.8 + j * -0.04 + (j % 7 === 0 || (i + Math.floor(j / 7) * 9 + 60) % 17 === 0 ? 1.2 : 0) + i / 60, i, j));
    const g = (px, py, tone) => Q.glow(px, py, G[clamp(Math.floor(tone + bayer(px, py) * 0.8), 0, 2)], 0.95), B = y - 20;
    const blob = (cx, cy, rx, ry) => { for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) if ((i / rx) ** 2 + (j / ry) ** 2 <= 1) g(Math.round(cx + i), Math.round(cy + j), 0.9 + j / ry * 1.1 - i / rx * 0.3); };
    blob(x - 2, B - 22, 19, 9); blob(x + 13, B - 25, 9, 10); blob(x + 20, B - 32, 7, 7); blob(x + 27, B - 38, 7, 5); blob(x - 16, B - 20, 7, 9);
    for (const [lx, d] of [[-19, 0], [-12, 1], [9, 1], [16, 0]]) for (let j = 0; j < 17; j++) for (let i = 0; i < 4 - (j > 5 ? 1 : 0); i++) g(x + lx + i, B - 1 - (16 - j) + 0, 0.6 + d * 0.8 + i * 0.3);
    for (let j = 0; j < 9; j++) { g(x + 23 - Math.round(Math.sin(j / 4) * 3), B - 42 - j * 0.7, 0.2); g(x + 28 + Math.round(Math.sin(j / 4) * 3), B - 42 - j * 0.7, 0.2); g(x + 24 - Math.round(Math.sin(j / 4) * 3), B - 42 - j * 0.7, 1); }
    for (let j = 0; j < 16; j++) g(x - 23 - Math.round(Math.sin(j / 5) * 2), B - 24 + j, 1.2); Q.rect(x + 28, B - 39, 2, 2, 0x4c2c28);
  }
  function sinai(f, s, A, t, v, n) {
    const S = A.sinai, P = f.at(1), cast = {}, holy = s.track('holy', n <= 738 ? 1 : 0, 2.4), night = n >= 739 && n <= 742;
    f.camera(0);
    if (night) D.drawStars(f, t, A.stars, 0.9); else if (n >= 743) D.shine(f, n === 743 ? 40 : 90, n === 743 ? 150 : 56, { r: 12, halo: 160 });
    if (n === 742) {
      // the stars they bowed to, drawn together into shapes
      const F = [[[60, 40], [92, 26], [118, 44], [104, 70], [74, 72], [60, 40]], [[180, 24], [204, 40], [232, 34], [250, 54], [226, 70], [204, 40]], [[390, 30], [420, 24], [444, 44], [430, 74], [400, 66], [390, 30]]];
      F.forEach((pts, q) => { const k = clamp((v - 0.6 - q * 0.8) / 1.4, 0, 1); pts.forEach(([x, y], i) => { if (i) { const [a, b] = pts[i - 1], m = Math.hypot(x - a, y - b); for (let j = 0; j < m * k; j += 2) f.blendSky(a + (x - a) * j / m, b + (y - b) * j / m, 0x9c90e0, 0.7); } for (let d = -2; d <= 2; d++) { f.blendSky(x + d, y, 0xfff4d0, 1); f.blendSky(x, y + d, 0xfff4d0, 1); } }); });
    }
    f.layer(S.mt, 0.4, { x: -40, y: 24 });
    if (holy > 0.03) { f.layer(S.smoke, 0.4, { x: 142 + Math.round(Math.sin(t * 0.3) * 3), y: 0, reveal: holy, seed: 4 }); for (let i = 0; i < 7; i++) D.fire(f.at(0.4), t + i * 2, 262 + i * 10, 84 + Math.abs(i - 3) * 5, 5, 26 * holy, holy); f.light(292, 60, 190, holy * 1.3, 0.4); }
    f.layer(S.land, 1, { x: -40, y: 180 }); if (n !== 743) f.layer(S.camp, 1, { x: -40, y: 172 });
    if (n === 737 || n === 738) {
      cast.sm = two({ person: 'moses', x: n === 737 ? 258 : K.go(v, 330, 270), y: 244, dir: -1, hand: n === 737 && v > 1 ? [8, -19] : null, held: n === 738 ? (Q, x, y, d) => { for (const q of [0, 9]) { Q.rect(x - 9 + q, y - 13, 8, 15, 0xe8dcd4); Q.rect(x - 8 + q, y - 14, 6, 1, 0xe8dcd4); for (let i = 0; i < 4; i++) Q.rect(x - 7 + q, y - 10 + i * 3, 4, 1, 0x8c7c84); } } : undefined, look: 'ahead' });
      K.crowd(f, s, A, 'camp', 60, [[70, 236, 120, 30], [160, 244, 100, 28], [420, 240, 90, 30]], (i) => ({ dir: i % 3 === 2 ? -1 : 1, look: 'ahead', pose: n === 738 && v > 1.5 && i % 2 ? 'kneel' : 'stand' })); f.light(266, 216, 80, 0.7, 1);
    }
    if (night) {
      const X = 246, up = n >= 741;
      if (n >= 740) { D.fire(P.as('fire'), t, 130, 252, 9, 28, 1); f.light(130, 238, 130, 1, 1); D.fire(P, t + 3, 376, 254, 9, 28, 1); f.light(376, 240, 130, 1, 1); }
      if (up) { calf(P, X, 232); f.light(X + 6, 188, 110, 0.9, 1); }
      if (n === 740) { cast.aar = two({ person: 'aaron', x: 270, y: 246, dir: -1, look: 'down', hand: v > 2.6 ? [6, -13] : null }); for (let i = 0; i < 22 * clamp(v / 5, 0, 1); i++) { P.glow(222 + h2(i, 721) * 24, 254 - h2(i, 722) * 6, [1, 0.84, 0.36], 1); P.glow(223 + h2(i, 721) * 24, 254 - h2(i, 722) * 6, [0.9, 0.64, 0.24], 1); } }
      if (n === 739) { cast.sm2 = two({ person: 'moses', x: K.go(v, 300, 400), y: 246, dir: v > 0.5 ? -1 : 1, look: 'down' }); f.light(390, 216, 60, 0.7, 1); f.light(180, 220, 110, 0.5, 1); }
      K.crowd(f, s, A, 'camp', 60, n === 739 ? [[90, 236, 120, 30], [190, 242, 110, 28], [60, 250, 90, 16]] : [[110, 244, 120, 26], [380, 244, 120, 26], [190, 254, 40, 10], [306, 254, 40, 10]], (i) => { const left = n === 739 ? true : i % 2 === 0, bow = n === 742; return { dir: n === 739 ? -1 : left ? 1 : -1, pose: up && i % 3 === 0 ? 'kneel' : bow && i % 3 === 1 ? 'kneel' : 'stand', look: bow ? 'up' : 'ahead', hand: n === 741 && i % 3 ? [6, -17 - Math.round(Math.sin(v * 3 + i) * 3)] : n === 740 && i % 3 === 0 && v > 1 ? [8, -13] : bow && i % 3 === 2 ? [6, -20] : null }; });
    }
    if (n === 743) {
      for (let i = 0; i < 46; i++) { const x = 500 - i * 11 - Math.min(v, 12) * 8, y = 226 + (i % 3) * 9 + Math.sin(i) * 2; D.person(P, Math.round(D.mod(x, 520) - 20), Math.round(y), { who: D.FOLK[(i * 5) % D.FOLK.length], figure: 'crowd', dir: -1, pose: 'walk', frame: t * 3 + i, look: 'down', hold: i % 4 ? undefined : 'sack' }); }
      K.crowd(f, s, A, 'camp', 60, null);
    }
    if (n === 744 || n === 745) {
      D.drawCloud(P, t, 176, 168, 22, 104, 0); D.place(f, S.tent, 250, 240); 
      if (n === 744) { cast.sm3 = two({ person: 'moses', x: 418, y: 246, dir: -1, hand: v > 1 ? [8, -17] : null }); cast.bez = two({ person: 'cainan', x: 382, y: 252, dir: -1, look: 'ahead' }); } else { cast.josh = two({ person: 'joshua', x: K.go(v, 410, 440), y: 248, dir: 1, hand: v > 1.6 ? [8, -18] : null }); }
      K.crowd(f, s, A, 'camp', 60, n === 744 ? [[50, 246, 90, 24], [330, 254, 60, 12]] : [[90, 252, 160, 14], [300, 252, 160, 14]], (i) => ({ dir: 1, look: 'ahead', hold: n === 745 && i % 5 === 0 ? 'sack' : undefined }));
    }
    K.cast(f, s, A, cast);
  }

  // ---- the hill and the house
  const HILL = (x) => 214 - 62 * Math.exp(-(Math.abs((x - 300) / 130) ** 2.6)) + Math.sin(x / 23) * 1.6;
  function paintZion(k) {
    const far = k.layer(560, 130), hill = k.layer(560, 140), house = k.layer(150, 120), G = [0xfffbe4, 0xfce4b0, 0xe4b888, 0xb48878, 0x7c6070, 0x54445c];
    D.paintRange(far, { ridge: D.ridge(731, 54, 30, 110, 0.4), cols: [0xb8b8cc, 0x9090b4, 0x70749c, 0x565c84], grain: 26, seed: 731 });
    D.paintLand(hill, { top: 134, line: (x) => HILL(x - 40), bottom: 270, seed: 732, swell: 1.4, cols: (x, y) => (Math.floor((y - HILL(x - 40)) / 13) % 2 ? [0xe0cc98, 0xc0a478, 0x94805f, 0x6c5e50] : [0xb8c874, 0x88a258, 0x5c7c48, 0x3f5c40]), marks: [['grass', 11, [0xe8eca4, 0x94a85c, 0x46603c]], ['stone', 1.6, [0xfff4dc, 0xc8b098, 0x786c68]]] });
    for (let x = 12; x < 138; x++) { const porch = x < 50, top = porch ? 6 : 34; for (let y = top; y < 118; y++) { const door = porch && Math.abs(x - 31) < 7 && y > 56, win = !porch && y > 50 && y < 62 && D.mod(x - 60, 15) < 4; house.put(x, y, y < top + 3 ? 0xffd470 : door ? pick([0xc88850, 0x8c5440, 0x5c3438], (y - 56) / 30, x, y) : win ? 0x54445c : pick(G, (porch ? 0.5 + (x - 12) / 38 * 1.2 : 1.1 + (x - 50) / 80) + (y % 9 === 0 || (x + Math.floor(y / 9) * 7) % 18 === 0 ? 0.6 : 0) + (y > 96 && !porch ? 0.6 : 0), x, y)); } }
    for (const x of [18, 44]) { for (let y = 52; y < 118; y++) for (let d = -3; d <= 3; d++) house.put(x + d, y, pick([0xffd08a, 0xd8944e, 0xa8663a, 0x784430], (d + 3) / 2, x, y)); house.ellipse(x, 48, 5, 5, 0xe8a458); house.ellipse(x - 1, 46, 2, 2, 0xffe0a0); }
    for (let x = 4; x < 146; x++) for (let y = 114; y < 120; y++) house.put(x, y, pick(G, y < 116 ? 0 : 1.8, x, y));
    return { far, hill, house, oak: D.paintPlant(k, 'oak', 733, 1.15, [0x9cb468, 0x709050, 0x4c6c44, 0x34503c, 0x243a34]) };
  }
  function zion(f, s, A, t, v, n) {
    const Z = A.zion, P = f.at(1), cast = {}, built = s.track('built', n === 747 ? 1 : 0, 5);
    f.camera(0); if (n === 746) { D.drawStars(f, t, A.stars, 1); D.moon(f, 396, 52, 0.75, 10); } else D.shine(f, 120, 126, { r: 14, halo: 190 });
    f.layer(Z.far, 0.2, { x: -40, y: 108 });
    f.layer(Z.house, 1, { x: 226, y: 42, reveal: 1, grow: built, seed: 2 }); f.layer(Z.hill, 1, { x: -40, y: 134 }); D.place(f, Z.oak, 66, 226);
    if (n === 746) { P.poly([[272, 154], [284, 134], [316, 134], [328, 154]], 0x8c7484); P.poly([[284, 134], [316, 134], [320, 141], [280, 141]], 0xb09cac); P.rect(294, 142, 12, 12, 0xffc870); P.glow(299, 148, [1, 0.8, 0.4], 1); f.light(300, 146, 70, 0.9, 1); cast.dav = two({ person: 'david', turban: CROWN, x: 170, y: 246, dir: 1, look: 'up', pose: v > 3 ? 'kneel' : 'stand', hand: v > 1.2 ? [7, -19] : null }); f.light(170, 218, 60, 0.7, 1); }
    else { cast.sol = two({ person: 'samuel', cloth: [0x6c5cb8, 0x483c88, 0x2e2658], turban: CROWN, x: 170, y: 246, dir: 1, hand: v > 1 ? [8, -18] : null }); K.crowd(f, s, A, 'masons', 26, [[100, 246, 90, 24], [330, 238, 120, 30], [420, 246, 80, 24]], (i) => ({ dir: i % 3 ? -1 : 1, look: 'up', hold: i % 4 === 0 ? 'hammer' : undefined })); f.light(300, 110, 120, 0.4 * built, 1); }
    if (n === 746) K.crowd(f, s, A, 'masons', 26, null);
    K.cast(f, s, A, cast); D.windGrass(P, t, [0, 480, 218, 266], [0xe8eca4, 0x94a85c], { count: 70, seed: 734 });
  }

  // ---- the footstool
  function paintGlobe(k) {
    const L = k.layer(600, 170), CX = 300, CY = 640, R = 590;
    for (let y = 0; y < 170; y++) for (let x = 0; x < 600; x++) {
      const r = Math.hypot(x - CX, y - CY + 0), d = R - r; if (d < 0) { if (d > -9) { const a = 1 + d / 9; if (a > bayer(x, y)) L.glow(x, y, [0.4 * a + 0.2, 0.7 * a + 0.1, 1 * a], 0.9 * a); } continue; }
      const u = (x - CX) / 60, w = d / 26, land = vnoise(u * 1.1 + 5, w * 1.7, 741) + vnoise(u * 3, w * 4, 742) * 0.36 > 0.74, cloud = vnoise(u * 1.6 + w * 0.9, w * 4.4, 743) + vnoise(u * 5, w * 9, 744) * 0.4 > 0.98, day = (x - 60) / 520;
      const tone = 0.4 + d / 90 + day * 1.8 + (vnoise(u * 7, w * 7, 745) - 0.5) * 0.9;
      L.put(x, y, d < 2 ? 0xd4f4ff : pick(cloud ? [0xffffff, 0xe4ecf4, 0xa8b8d4, 0x64789c] : land ? [0xd8d08c, 0x94ac64, 0x5c8458, 0x3c5c50, 0x283c44] : [0x7cd0e4, 0x3c98c4, 0x246c9c, 0x184874, 0x102c50], tone, x, y));
    }
    return { L, neb: (() => { const N = k.layer(560, 190); for (let y = 0; y < 190; y++) for (let x = 0; x < 560; x++) { const b = Math.exp(-(((y - 96 - (x - 280) * 0.16) / 34) ** 2)), m = b * (vnoise(x / 40, y / 26, 746) * 0.8 + vnoise(x / 13, y / 9, 747) * 0.5); if (m > 0.3 + bayer(x, y) * 0.8) N.glow(x, y, m > 0.7 + bayer(y, x) * 0.5 ? [0.5, 0.48, 0.76] : [0.2, 0.22, 0.46], 0.7); if (h2(x + 7, y + 748) < 0.003 + b * 0.02) N.glow(x, y, [1, 0.98, 0.9], 0.5 + h2(x, y) * 0.6); } return N; })() };
  }
  function space(f, s, A, t, v, n) {
    const G = A.globe, P = f.at(1), low = s.track('globe', n === 748 ? 0 : n === 749 ? 26 : 10, 5);
    f.camera(0); D.drawStars(f, t, A.stars, 1); f.layer(G.neb, 0, { x: -40 - Math.round(Math.sin(t * 0.05) * 9), y: -10 });
    f.layer(G.L, 1, { x: -60, y: 124 + Math.round(low) });
    // the house Solomon built, on the curve of it: a spark
    const y = 174 + Math.round(low); P.glow(240, y, [1, 0.9, 0.5], 1.4); P.glow(241, y, [1, 0.9, 0.5], 1.4); P.glow(240, y - 1, [1, 0.96, 0.8], 1.4); P.glow(241, y - 1, [1, 0.8, 0.4], 1.2); f.light(240, y, 20 + Math.sin(t * 2) * 2, 0.6, 1);
    A.throne = s.track('throne', n === 748 ? 0.2 : n === 749 ? 1 : 0.6, 3);
    if (n === 750) for (let i = 0; i < 26; i++) { const k = clamp(v - i * 0.13, 0, 1), x = 30 + h2(i, 749) * 420, yy = 20 + h2(i, 750) * 90; for (let d = -3; d <= 3; d++) if (k * 3.4 > Math.abs(d)) { P.glow(x + d, yy, [1, 0.96, 0.84], 1.2 - Math.abs(d) * 0.25); P.glow(x, yy + d, [1, 0.96, 0.84], 1.2 - Math.abs(d) * 0.25); } }
  }

  // ---- back in the hall
  function trial(f, s, A, t, v, n) {
    const rush = n === 757, x = n === 752 ? 262 : rush && v > 2.4 ? 250 : 240, cast = { stand: two({ person: 'actsStephen', x, y: 243, dir: n === 752 ? 1 : n === 753 || n === 757 ? 1 : -1, look: rush ? 'up' : 'ahead', hand: n === 751 && v > 0.8 ? [9, -17] : n === 752 && v > 0.8 ? [9, -16] : n === 753 && v > 0.8 ? [7, -21] : null }) };
    if (rush) [['actsRival', 40, 196, 1], ['actsLiar', 440, 286, -1], ['noah', 10, 164, 1], ['mahalaleel', 470, 316, -1], ['lamech2', -10, 132, 1]].forEach(([w, a, b, d], i) => { cast[`rush${i}`] = two({ person: w, x: v < 1.4 ? a : b, y: 250 + (i % 3) * 5, dir: d, hand: v < 1.4 ? [3, -23] : [9, -19] }); });
    K.trial(f, s, A, t, v, n, { cast, face: n <= 753 ? 0.7 : n === 754 ? 0.4 : 0.6, fury: n === 754, ears: rush });
    if (n === 754 || rush) { f.warmColor = [1, 0.6, 0.4]; for (const q of [70, 410]) f.light(q, 200, 130, 0.7 * clamp(v, 0, 1), 1); }
  }

  // ---- heaven open
  function paintHeaven(k) {
    const L = k.layer(480, 270), balls = [], C = [0xffffff, 0xfff0d0, 0xf4d0b0, 0xd4acac, 0xa88cac, 0x7c74a0, 0x54548c, 0x343c70];
    // a ring of cloud torn open round the light, darker as it comes toward us
    for (let q = 0; q < 5; q++) for (let i = 0; i < 30 + q * 7; i++) { const a = i / (30 + q * 7) * Math.PI * 2 + q, R = 96 + q * 42; balls.push([240 + Math.cos(a) * R * 1.35, 128 + Math.sin(a) * R * 0.84, 22 + q * 8 + h2(i, 751 + q) * 14, q]); }
    for (let q = 0; q < 5; q++) for (const [cx, cy, r] of balls.filter((b) => b[3] === q)) for (let y = Math.max(0, Math.floor(cy - r)); y <= cy + r && y < 270; y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= cx + r && x < 480; x++) { const u = (x - cx) / r, w = (y - cy) / r, d = u * u + w * w; if (d > 1) continue; const lx = 240 - cx, ly = 128 - cy, m = Math.hypot(lx, ly) || 1, lit = (u * lx + w * ly) / m; L.put(x, y, pick(C, q * 1.5 + 1.2 - lit * 1.7 + d * 0.3, x, y)); }
    return L;
  }
  function heaven(f, s, A, t, v, n) {
    const P = f.at(1), open = clamp(v / 2.4, 0, 1), cast = {};
    f.camera(0); f.sunAt = [200, 110, 1];
    // rays, slowly turning
    for (let y = 20; y < 240; y++) for (let x = 60; x < 420; x++) { const d = Math.hypot(x - 206, y - 120), a = Math.atan2(y - 120, x - 206), r = Math.sin(a * 11 + t * 0.12) * 0.5 + Math.sin(a * 7 - t * 0.09) * 0.5; if (d > 26 && r * 0.6 + 0.1 > bayer(x, y) + d / 340) f.blendSky(x, y, 0xffd884, 0.45); if (d < 40 && 1 - d / 40 > bayer(x, y)) f.blendSky(x, y, 0xffffff, 1); }
    f.layer(A.heaven, 1);
    f.light(206, 120, 130, 0.2, 1);
    D.person(D.scaled(f.at(1, { reveal: n === 755 ? clamp((v - 0.8) / 2.4, 0, 1) : 1, shadow: false }), 276, 158, 2), 276, 158, { who: 'jesus', figure: 'jesus', cloth: [0xffffff, 0xf4ead0, 0xdcc498], dir: 1, look: 'down', hand: n === 756 && v > 1.4 ? [8, -13] : null });
    // the dark edge of the hall below, and one man looking up
    for (let x = 0; x < 480; x++) { const e = 232 + Math.abs(x - 240) * -0.02 + vnoise(x / 13, 1, 761) * 10; for (let y = Math.round(e); y < 270; y++) P.put(x, y, pick([0x54548c, 0x343c70, 0x1c2450, 0x101838], (y - e) / 9, x, y)); }
    cast.see = two({ person: 'actsStephen', x: 206, y: 262, dir: 1, look: 'up', hand: n === 756 && v > 0.8 ? [6, -22] : null, z: 1 }); f.light(206, 236, 70, 0.8, 1);
    K.cast(f, s, A, cast);
  }

  // ---- outside the city
  const GROUND = (x) => 216 + Math.sin(x / 40) * 3 - 20 * clamp((x - 370) / 70, 0, 1);
  function paintPit(k) {
    const wall = k.layer(560, 200), land = k.layer(560, 80), near = k.layer(560, 80), C = [0xffe0a8, 0xf0b484, 0xc07c70, 0x8c5868, 0x604464, 0x3f3054, 0x281f40];
    K.masonry(wall, { cols: C, course: 14, wide: 34, seed: 771, solid: (x, y) => (x > 90 && x < 172 ? y > 26 : y > 62), hole: K.arch(131, 17, 134, 180, 17), shade: (x, y) => 0.9 + (x < 104 ? 0 : x < 172 ? 0.5 : 1.1) + Math.max(0, y - 90) / 70 - (y < 66 && (x < 90 || x > 172) ? 0.8 : 0) });
    for (let x = 0; x < 560; x += 15) { const tw = x > 84 && x < 170; wall.rect(x, tw ? 18 : 54, 8, 9, tw ? C[1] : C[2]); }
    for (let y = 117; y < 180; y++) for (let x = 113; x < 150; x++) if (K.arch(131, 17, 134, 180, 17)(x, y) < 0) wall.put(x, y, pick([0xffd890, 0xd8906c, 0x84505c], (y - 117) / 30, x, y));
    D.paintLand(land, { top: 190, line: (x) => GROUND(x - 40), bottom: 270, seed: 772, swell: 1.3, cols: [0xf4c890, 0xd09874, 0xa06c64, 0x70485a, 0x4a324c], marks: [['stone', 11, [0xfff0d0, 0xd8a88c, 0x70505c]], ['crack', 3, [0xe0a880, 0x8c5c5c, 0x4c344c]], ['grass', 2, [0xd8c078, 0x9c8450, 0x5c4c4c]]] });
    // boulders close to us, almost black, to look over
    for (const [cx, cy, r] of [[-6, 64, 70], [70, 88, 44], [566, 60, 66], [500, 92, 50], [300, 106, 40]]) for (let y = 0; y < 80; y++) for (let x = Math.max(0, cx - r | 0); x < Math.min(560, cx + r); x++) { const wob = 1 + (vnoise(x / 13, y / 11, 773) - 0.5) * 0.4, d = Math.hypot((x - cx) / r, (y - cy) / (r * 0.8)) * wob; if (d < 1) near.put(x, y, pick([0xd88860, 0x744454, 0x442c48, 0x2a1e38, 0x1a1428], d > 0.93 ? 0.5 : 1.6 + (1 - d) * 3, x, y)); }
    const coats = k.layer(60, 24); [[14, 17, 13, 0x4c7c9c], [30, 14, 15, 0xc8a058], [44, 18, 12, 0x7c5c94], [26, 20, 13, 0xb06850], [38, 10, 9, 0x64845c]].forEach(([cx, cy, r, c]) => coats.ellipse(cx, cy, r, 5, (x, y) => D.mixc(c, y < cy - 2 ? 0xffffff : 0x1c1428, y < cy - 2 ? 0.3 : clamp((y - cy) / 9, 0, 0.6))));
    return { wall, land, near, coats, tree: K.bare(k, 774, 92, 5, [0xb07060, 0x3c2438]) };
  }
  function pit(f, s, A, t, v, n) {
    const H = A.pit, P = f.at(1), cast = {}, SX = 238, end = n === 760;
    f.camera(0); if (end) D.drawStars(f, t, A.stars, 0.6 * clamp(v / 4, 0, 1)); D.shine(f, 372, s.track('pitSun', end ? 104 : 76, 6), { r: 19, halo: 200, cols: [0xffe8a0, 0xf89850] });
    f.layer(H.wall, 0.7, { x: -40, y: 30 }); D.flock(P, t, 4, 100, 0x3c2844);
    f.layer(H.land, 1, { x: -40, y: 190 }); D.place(f, H.tree, 452, 206);
    f.layer(H.coats, 1, { x: 342, y: 222 });
    // Saul, by the coats, and he only watches
    cast.saul = two({ person: 'actsSaul', x: n === 758 ? K.go(v, 420, 404) : 404, y: 240, dir: -1, look: n === 760 && v > 5 ? 'down' : 'ahead', hand: null }); f.light(396, 214, 60, 0.55, 1);
    const kneel = (n === 759 && v > 3.4) || end, asleep = end && v > 5;
    cast.st = two({ person: 'actsStephen', x: n === 758 ? K.go(v, 100, SX) : SX, y: 244, dir: 1, pose: asleep ? 'lie' : kneel ? 'kneel' : 'stand', look: n === 758 ? 'ahead' : 'up', hand: n === 759 && v > 1 && !kneel ? [6, -20] : end && !asleep ? [7, -15] : null });
    f.light(SX, 220, end ? 90 : 60, end ? 0.9 : 0.6, 1);
    const men = [['actsRival', 128, 1], ['actsLiar', 96, 1], ['noah', 158, 1], ['jubal', 318, -1], ['nahor', 64, 1]];
    men.forEach(([w, x, d], i) => { const beat = D.mod(v * 0.6 + i * 0.37, 1), throwing = n === 759 && v < 7; cast[`man${i}`] = two({ person: w, x: n === 758 && v < 0.3 ? 60 + i * 9 : end && v > 2 ? x + (i === 3 ? -166 : -40) : x, y: 246 + (i % 3) * 5, dir: end && v > 2 ? -1 : d, look: end ? 'down' : 'ahead', hand: throwing || (n === 758 && v > 4) ? (beat < 0.4 ? [-3, -22] : [9, -19]) : null });
      if (throwing && beat > 0.4 && beat < 0.7) { const u = (beat - 0.4) / 0.3, sx = Math.round(lerp(x + d * 16, SX - d * 24, u)), sy = Math.round(lerp(206, 230, u) - Math.sin(u * 3.1) * 14); P.rect(sx - 2, sy - 1, 4, 3, 0xe8c8ac); P.rect(sx - 1, sy + 2, 3, 1, 0x7c5868); } });
    for (let i = 0; i < 14; i++) if (n >= 759) { const x = SX + (h2(i, 781) - 0.5) * 80, y = 246 + h2(i, 782) * 9; P.rect(x, y, 4, 3, 0xe0b898); P.rect(x, y + 3, 4, 1, 0x5c4054); }
    K.cast(f, s, A, cast); A.rest = s.track('rest', end ? 1 : n === 759 ? 0.6 : 0, 3); A.dust = n === 759 && v < 7;
    f.layer(H.near, 1.15, { x: -40, y: 200 });
  }

  K.scene({
    id: 'acts-martyr',
    verses: {
      '7:35': 'This Moses, whom they pushed away, turns round with the staff in his hand. God sent him to set them free.',
      '7:36': 'He leads them out along the floor of the sea, between two walls of water, toward the light.',
      '7:37': 'Under the burning mountain he lifts his hand: God will raise up another prophet like me.',
      '7:38': 'He comes down to them from the fire with two tables of stone, words that live.',
      '7:39': 'But our fathers wouldn’t listen. In the dark they turn their backs on him, and long for Egypt.',
      '7:40': 'Make us gods, they tell Aaron, and the gold piles up at his feet.',
      '7:41': 'A golden calf stands between the fires, and they dance to the thing they made.',
      '7:42': 'So God let them go. They bow to shapes among the stars.',
      '7:43': 'And for that they were driven away, a long bent line of them, farther than Babylon.',
      '7:44': 'Yet they had God’s own tent in the desert, made just as Moses had been shown.',
      '7:45': 'Joshua and our fathers carried it with them into this land.',
      '7:46': 'David looks at the small lit tent on the hill, and longs to build God a house.',
      '7:47': 'It was Solomon who built it. The walls rise gold in the early sun.',
      '7:48': 'But the Most High doesn’t live in houses. From above, that house is one spark on the edge of the world.',
      '7:49': 'Heaven is my throne, and the earth is my footstool. What house could you build me?',
      '7:50': 'Star after star shines out. Didn’t my hand make them all?',
      '7:51': 'In the dark hall Stephen points at them. You always fight the Holy Spirit, as your fathers did.',
      '7:52': 'He turns to the other side. They killed the prophets, and you have murdered the one they told you of.',
      '7:53': 'His hand goes up. Angels brought you the law, and you haven’t kept it.',
      '7:54': 'The benches leap up on both sides, in a red light, grinding their teeth.',
      '7:55': 'Stephen looks up. The sky tears open, and there is the glory of God, and Jesus standing beside it.',
      '7:56': 'Look! he says. I see heaven open, and the Son of Man standing at God’s right hand.',
      '7:57': 'They shout, and cover their ears, and rush at him from every side.',
      '7:58': 'They drag him out under the city wall and pick up stones. Their coats lie at the feet of a young man, Saul.',
      '7:59': 'The stones fly. Lord Jesus, he says, take my spirit; and he goes down on his knees.',
      '7:60': 'Lord, don’t hold this against them. The men go away, the light goes, and he falls asleep.',
    },
    skies: SKIES, sky, place,
    places: { sea: { horizon: 146, draw: sea }, sinai: { horizon: 190, draw: sinai }, zion: { horizon: 170, draw: zion }, space: { horizon: 220, draw: space }, trial: { horizon: 200, draw: trial }, heaven: { horizon: 240, draw: heaven, wash: 0.3 }, pit: { horizon: 180, draw: pit } },
    setup: (k) => ({ sea: paintSea(k), sinai: paintSinai(k), zion: paintZion(k), globe: paintGlobe(k), trial: K.paintTrial(k), heaven: paintHeaven(k), pit: paintPit(k) }),
    post(f, s, A, t, v, n, where) {
      if (where === 'sea') D.haze(f, t, 150, 186, 0xf0fcf0, 0.25, 5);
      if (where === 'space') D.shaft(f, t, 240, 186, A.throne * 0.8, { spread: 60, lean: 0, color: 0xe8e4ff });
      if (where === 'trial') D.shaft(f, t, 240, 240, 0.2 + A.face * 0.5, { spread: 34, lean: 0, color: 0xfff0c0 });
      if (where === 'pit') { if (A.rest > 0.02) D.shaft(f, t, 238, 246, A.rest, { spread: 26, lean: 30, color: 0xfff4d0 }); if (A.dust) for (let i = 0; i < 12; i++) { const u = D.mod(v * 0.7 + h2(i, 783), 1); f.puff(238 + (h2(i, 784) - 0.5) * 70, 248 - u * 14, 3 + u * 3, 0.5 * (1 - u), 0xf0c8a0); } }
    },
  });
})(globalThis.Diorama);
