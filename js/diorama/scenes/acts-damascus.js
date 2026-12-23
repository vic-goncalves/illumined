// Acts 9. A red seal pressed by lamplight. A bare road at noon, and a light on it that is stronger than noon. A room so dark that there is only one
// thread of light in it, until a man sees again and it fills with colour. A white court at night with shadows on its wall. The wall of Damascus from
// top to bottom, and a basket coming down it. A terrace in Jerusalem, a harbour, a plain of red flowers, and a room over the sea hung with clothes.
// Its own: blindness and sight, painted as darkness and colour.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, acts: K } = D;
  const pick = K.pick, two = K.two;
  const STEEL = [0xc8d0dc, 0x7c88a0], HAT = [0xfcf4e4, 0xc8bcb4];
  D.PEOPLE.actsAnaniasD = { ...D.PEOPLE.noah, cloth: [0x6cb08c, 0x44806c, 0x2c5450] };
  D.PEOPLE.actsAeneas = { ...D.PEOPLE.jared, cloth: [0xd8a878, 0xa87858, 0x745044] };
  D.PEOPLE.actsTabitha = { ...D.PEOPLE.ruth, cloth: [0xf8f4ec, 0xd8d8e0, 0xa0a8c0] };
  const SKIES = {
    seal: { cols: [0x0c1230, 0x182450, 0x2c3c70, 0x48588c, 0x6c749c], amb: [0.4, 0.38, 0.58] },
    noon: { cols: [0x3078b8, 0x64a4cc, 0xa8ccd0, 0xe8e0bc, 0xfcf0c8], amb: [1.04, 0.98, 0.88] },
    blaze: { cols: [0xc8dce8, 0xe4ecec, 0xfcf8e8, 0xfffcf0, 0xffffff], amb: [1.3, 1.24, 1.12] },
    after: { cols: [0x404c74, 0x6c7090, 0xa0949c, 0xd0b4a4, 0xe8ccb0], amb: [0.7, 0.7, 0.8] },
    blind: { cols: [0x06060e, 0x08080f, 0x0a0a12, 0x0c0c16, 0x0e0e1a], amb: [0.16, 0.17, 0.26] },
    sight: { cols: [0x4898d0, 0x84c0dc, 0xc4e0dc, 0xf4f0d0, 0xfffce0], amb: [0.94, 0.9, 0.86] },
    court: { cols: [0x080e2c, 0x101e50, 0x20387c, 0x3c5c98, 0x6484b0], amb: [0.48, 0.56, 0.88] },
    school: { cols: [0x5898c4, 0x90bcd0, 0xc8d8cc, 0xf4e8c0, 0xfff4cc], amb: [0.7, 0.66, 0.76] },
    wall: { cols: [0x050a22, 0x0c1a44, 0x183068, 0x2c4c84, 0x486c98], amb: [0.4, 0.48, 0.8] },
    roofs: { cols: [0x343c78, 0x7c6494, 0xcc8c90, 0xf8bc84, 0xffe0a0], amb: [0.88, 0.76, 0.8] },
    port: { cols: [0x4888c8, 0x84b8d8, 0xc4dce0, 0xf4ecd0, 0xfffcdc], amb: [1.04, 1, 0.94] },
    sharon: { cols: [0x4c9cd0, 0x88c4dc, 0xc4e4dc, 0xf0f0cc, 0xfcf8d8], amb: [1.04, 1.02, 0.94] },
    sea: { cols: [0x3894cc, 0x70bcdc, 0xb4e0e4, 0xe8f4e4, 0xfcfce8], amb: [0.94, 0.94, 0.98] },
    grief: { cols: [0x5c7890, 0x7c94a4, 0xa0b0b4, 0xc4c8c0, 0xdcd8cc], amb: [0.62, 0.66, 0.78] },
    tanner: { cols: [0x38407c, 0x80608c, 0xd0807c, 0xfcb474, 0xffe098], amb: [0.88, 0.74, 0.74] },
  };
  const DARK = new Set([909, 911, 912, 917, 918, 919]);
  const place = (n) => (n <= 902 ? 'seal' : n <= 908 ? 'road' : DARK.has(n) ? 'room' : n <= 916 ? 'court' : n <= 922 ? 'school' : n <= 925 ? 'wall' : n <= 929 ? 'roofs' : n === 930 ? 'port' : n <= 935 ? 'sharon' : 'joppa');
  const sky = (n, v) => ({ seal: 'seal', road: n === 903 && v < 1.6 ? 'noon' : n <= 906 ? 'blaze' : 'after', room: n >= 918 && (n > 918 || v > 1.4) ? 'sight' : 'blind', court: 'court', school: 'school', wall: 'wall', roofs: 'roofs', port: 'port', sharon: 'sharon', joppa: n <= 936 ? 'sea' : n <= 940 && !(n === 940 && v > 3) ? 'grief' : n === 943 ? 'tanner' : 'sea' })[place(n)];

  // ---- the letters
  function paintSeal(k) {
    const L = k.layer(480, 270), C = [0xffcc94, 0xd88c68, 0x9c5454, 0x683848, 0x44283f, 0x2a1c34, 0x181228];
    K.masonry(L, { y1: 214, cols: C, course: 22, wide: 58, seed: 901, hole: K.any(K.box(56, 36, 78, 170), K.box(92, 36, 114, 170), K.box(128, 36, 150, 170)), rimLight: 0.6, shade: (x, y) => 0.9 + Math.hypot((x - 290) / 150, (y - 196) / 120) * 2 });
    for (let y = 214; y < 270; y++) for (let x = 0; x < 480; x++) { const u = (x - 260) / (0.6 + (y - 214) / 56), c = Math.floor(u / 40) + Math.floor(Math.sqrt((y - 214) / 56) * 5); L.put(x, y, pick(C, 1.2 + Math.hypot((x - 280) / 190, (y - 232) / 44) * 1.8 + (c % 2 ? 0.8 : 0), x, y)); }
    // a long dark hanging behind the chair
    for (let x = 330; x < 440; x++) for (let y = 20; y < 206; y++) { const fold = Math.sin(x / 4.5 + Math.sin(y / 40) * 0.6); L.put(x, y, y > 200 || (y > 34 && y < 38) ? 0xb88848 : pick([0x5c6cb0, 0x3c4888, 0x28305f, 0x1a1f40], 1.4 - fold * 0.8 + Math.hypot((x - 320) / 110, (y - 190) / 150), x, y)); }
    return L;
  }
  function seal(f, s, A, t, v, n) {
    const P = f.at(1), cast = {}; f.camera(0); D.drawStars(f, t, A.stars, 1); D.moon(f, 104, 74, 1, 13); f.layer(A.seal, 1);
    P.rect(214, 204, 118, 6, 0xd89c60); P.rect(214, 210, 118, 2, 0x7c4c3c); P.rect(222, 212, 6, 34, 0x5c3840); P.rect(318, 212, 6, 34, 0x5c3840);
    P.rect(350, 218, 34, 5, 0xa86c48); P.rect(380, 176, 5, 66, 0x7c4c40); P.rect(352, 223, 4, 20, 0x5c3840);
    D.person(D.scaled(P.as('actsCaiaphas'), 366, 218, 2), 366, 218, { who: 'actsCaiaphas', turban: [0xf8dc88, 0xc89040], dir: -1, pose: 'sit', look: n === 902 ? 'down' : 'ahead', hand: n === 902 ? [13, v < 2 ? -13 : -7] : null });
    cast.sl = two({ person: 'actsSaul', x: n === 901 ? K.go(v, 120, 184) : 184, y: 246, dir: 1, hand: n === 901 && v > 3 ? [9, -18] : n === 902 && v > 3.6 ? [9, -14] : null });
    if (n === 902) { for (const [i, x] of [[0, 232], [1, 262], [2, 292]]) if (v > i * 0.7) { P.rect(x, 201, 24, 3, 0xfff4d4); P.rect(x + 9, 199, 6, 3, v > 2 + i * 0.5 ? 0xe03c3c : 0xf0dcb0); } }
    K.lamp(f, P, t, 306, 194, 1.2, 160); f.light(190, 220, 70, 0.35, 1); K.cast(f, s, A, cast);
  }

  // ---- the road
  const PLAIN = (x) => 190 + Math.sin(x / 90) * 5;
  function paintRoad(k) {
    const herm = k.layer(560, 150), green = k.layer(560, 60), land = k.layer(560, 100);
    D.paintRange(herm, { ridge: (x) => 110 - 84 * Math.exp(-(Math.abs((x - 170) / 130) ** 1.7)) - 40 * Math.exp(-(Math.abs((x - 380) / 110) ** 2)) + (vnoise(x / 12, 1, 911) - 0.5) * 13, cols: [0xe4d0bc, 0xb89ca0, 0x8c7c94, 0x686484], grain: 20, snow: 26, seed: 911, light: -1 });
    for (let i = 0; i < 340; i++) { const x = 230 + h2(i, 912) * 320, y = 34 + h2(i, 913) * 18 + (x < 280 ? 6 : 0); green.ellipse(x, y, 5, 4, (a, b) => (b < y - 1 ? 0xa4c068 : a < x ? 0x74985c : 0x4c7050)); }
    D.paintVillage(green, { x0: 330, x1: 470, base: () => 46, cols: [0xfff8e8, 0xe8d0b8, 0xb8a0a0, 0x847890], rows: 4, seed: 914, lit: 0 });
    D.paintLand(land, { top: 170, line: (x) => PLAIN(x - 40), bottom: 270, seed: 915, swell: 1.5, cols: [0xf8dcac, 0xdcb484, 0xb48c70, 0x886a64, 0x604c58], over: (x, y, p) => D.trail(x, y, 232 + Math.sin(x / 80) * 4, 13 + p * 5, [0xfff0cc, 0xe8c8a0], 916), marks: [['stone', 7, [0xfff4dc, 0xccaa90, 0x7c6464]], ['crack', 3, [0xe8c09c, 0xa0806c, 0x64505c]], ['grass', 1.2, [0xd0c080, 0x989060, 0x6c6858]]] });
    return { herm, green, land };
  }
  function road(f, s, A, t, v, n) {
    const R = A.road, P = f.at(1), cast = {}, blaze = s.track('blaze', (n === 903 && v > 1.6) || (n >= 904 && n <= 906) ? 1 : 0, n === 903 ? 0.7 : 2), X = 236, down = n >= 904 && n <= 907;
    f.camera(0); if (n === 903) D.shine(f, 330, 44, { r: 12, halo: 160 }); else f.sunAt = [X, 20, 1];
    f.layer(R.herm, 0.15, { x: -40, y: 64 }); f.layer(R.green, 0.4, { x: -40, y: 142 }); f.layer(R.land, 1, { x: -40, y: 170 });
    A.blaze = blaze; if (blaze > 0.02) f.light(X, 214, 190, 0.5 * blaze, 1);
    // the long shadows this light throws, away from him
    const men = [['actsCaptain', 146, 0], ['nahor', 108, 1], ['actsCaptain', 330, 2], ['jubal', 372, 3]];
    if (blaze > 0.3) men.forEach(([, x, i]) => { const d = x < X ? -1 : 1, y = 244 + (i % 2) * 5; for (let q = 0; q < 110; q++) for (let w = -4; w <= 4; w++) if (Math.abs(w) < 3 + q / 30 && bayer(q, w + 9) > q / 130) P.put(x + d * q, y + w * 0.6 + q * 0.05, 0x7c5c68); });
    men.forEach(([w, x, i]) => { const d = x < X ? 1 : -1; cast[`rm${i}`] = two({ person: w, turban: w === 'actsCaptain' ? STEEL : undefined, x: n === 903 ? K.go(v, x - 50, x) : n === 908 ? (i === 0 ? 256 : i === 1 ? 184 : x + (i === 2 ? 30 : 20)) : x, y: 244 + (i % 2) * 5, dir: n === 903 && v < 2 || n === 908 ? 1 : d, look: n === 907 ? 'up' : 'ahead', hand: n >= 903 && n <= 906 && (n > 903 || v > 2) ? [5, -22] : n === 907 ? [4, -14] : n === 908 && i === 0 ? [-9, -13] : null, hold: w === 'actsCaptain' && n === 903 && v < 1.6 ? 'staff' : undefined }); });
    cast.rs = two({ person: 'actsSaul', x: n === 903 ? K.go(v, 190, X) : n === 908 ? (v < 2.4 ? X : 228) : X, y: 246, dir: 1, pose: n === 904 ? (v < 0.6 ? 'stand' : v < 1.2 ? 'kneel' : 'lie') : n === 905 ? 'lie' : n === 906 || n === 907 ? 'kneel' : 'stand', look: n === 906 ? 'up' : n === 907 || n === 908 ? 'down' : 'ahead', hand: n === 903 && v > 2 ? [6, -22] : n === 906 ? [6, -18] : n === 908 ? [9, -14] : null, blink: n >= 908 });
    if (n === 908) f.light(X, 214, 60, 0.5, 1);
    D.windGrass(P, t, [0, 480, 208, 266], [0xf8ecc0, 0xc0a47c], { count: 40, seed: 917, on: (x, y) => Math.abs(y - 232) > 18 });
    K.cast(f, s, A, cast);
  }

  // ---- the room on Straight Street
  function paintRoom(k) {
    const L = k.layer(480, 270), C = [0xffecc8, 0xf4c494, 0xd8947c, 0xa87078, 0x785470, 0x503e5c], RUG = [[0xe87858, 0xb84c50, 0x7c3048], [0x58a4b8, 0x34748c, 0x205064], [0xfcd078, 0xd49c50, 0x946840]], garden = k.layer(130, 150);
    for (let y = 0; y < 208; y++) for (let x = 0; x < 480; x++) {
      const d = K.arch(330, 36, 90, 172)(x, y);
      if (d < 0) continue;
      L.put(x, y, pick(C, d < 4 ? 0.2 : 0.9 + Math.hypot((x - 330) / 330, (y - 140) / 190) * 2.2 + (vnoise(x / 60, y / 40, 921) - 0.5) * 0.5 + (y > 196 ? 0.7 : 0), x, y));
    }
    // painted band and a shelf of blue jars, that nobody sees yet
    for (let x = 0; x < 480; x++) if (Math.abs(x - 330) > 42) for (let y = 52; y < 64; y++) { const m = Math.abs(((x + 200) % 16) - 8) + Math.abs(y - 58); L.put(x, y, y < 54 || y > 61 ? 0x34748c : m < 5 ? 0xe87858 : m < 8 ? 0xfcd078 : 0x58a4b8); }
    L.rect(60, 128, 120, 5, 0xb07850); L.rect(60, 133, 120, 2, 0x6c4844); [[76, 18, 1], [98, 26, 0], [122, 20, 2], [144, 30, 1], [166, 17, 0]].forEach(([x, h, c]) => { for (let q = 0; q < h; q++) { const u = q / h, r = u < 0.2 ? 3 : 3 + Math.sin((u - 0.15) * 3.5) * 6; for (let d = -r; d <= r; d++) L.put(x + d, 128 - h + q, pick(RUG[c], 0.9 + d / r * 0.9, d, q)); } });
    for (let y = 208; y < 270; y++) for (let x = 0; x < 480; x++) { const p = (y - 208) / 62, u = (x - 240) / (0.62 + p * 0.5), rug = Math.abs(u) < 150 && p > 0.18 && p < 0.92; if (rug) { const e = Math.abs(u) > 138 || p < 0.26 || p > 0.84, m = Math.abs(D.mod(u, 40) - 20) + Math.abs(D.mod((p - 0.2) * 60, 20) - 10) * 1.4; L.put(x, y, pick(e ? RUG[2] : m < 9 ? RUG[1] : m < 13 ? RUG[2] : RUG[0], 0.7 + Math.abs(x - 300) / 240, x, y)); } else L.put(x, y, pick(C, 1.6 + (D.mod(u, 36) < 1.4 ? 0.8 : 0) + p * 0.6 + Math.abs(x - 330) / 300, x, y)); }
    // outside: orange trees and a slope of white houses
    for (let y = 90; y < 150; y++) for (let x = 0; x < 130; x++) garden.put(x, y, pick([0xb4d078, 0x84a85c, 0x587c4c], (y - 90) / 26 + vnoise(x / 9, y / 4, 922) * 1.2, x, y));
    D.paintVillage(garden, { x0: 6, x1: 124, base: () => 92, cols: [0xffffff, 0xf0dcc4, 0xc0a8a8, 0x8c8098], rows: 3, seed: 923, lit: 0 });
    for (const [cx, cy, r] of [[34, 78, 25], [96, 84, 30]]) { garden.rect(cx - 2, cy, 5, 56, 0x74503f); for (let i = 0; i < 60; i++) { const a = h2(i, cx) * 6.28, q = Math.sqrt(h2(i, cx + 1)) * r; garden.ellipse(cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.8, 6, 5, (x, y) => (y < cy + Math.sin(a) * q * 0.8 - 1 ? 0x84bc58 : 0x4c844c)); } for (let i = 0; i < 16; i++) garden.ellipse(cx + (h2(i, cx + 2) - 0.5) * r * 1.6, cy + (h2(i, cx + 3) - 0.5) * r * 1.3, 2, 2, 0xfc9c3c); }
    return { L, garden };
  }
  function room(f, s, A, t, v, n) {
    const R = A.room, P = f.at(1), cast = {}, seen = s.track('seen', n === 919 || (n === 918 && v > 1.4) ? 1 : 0, 2.2);
    f.camera(0); f.layer(R.garden, 0, { x: 265, y: 30 });
    // shutters: black, with one crack between them
    const w = Math.round(37 * (1 - seen * 0.86)); for (let y = 54; y < 173; y++) for (let x = 0; x < w; x++) for (const X of [293 + x, 366 - x]) if (K.arch(330, 36, 90, 172)(X, y) < 0) P.put(X, y, pick([0x9c6c50, 0x6c4844, 0x402c3c], 1.1 + (x % 9 < 1 ? 1 : 0), x, y));
    if (seen < 0.5) for (let y = 62; y < 172; y++) P.glow(330, y, [1, 0.95, 0.78], 1 - seen * 2);
    f.layer(R.L, 1); A.seen = seen;
    if (seen > 0.02) f.light(320, 170, 220, seen * 0.55, 1);
    const X = 214, vis = n === 912;
    if (n <= 912) {
      if (n === 909) { P.ellipse(X + 44, 252, 9, 3, 0x9c5c44); P.ellipse(X + 44, 250, 6, 2, 0xe8c08c); P.rect(X + 60, 241, 7, 11, 0x6c7ca0); P.rect(X + 61, 239, 5, 2, 0x9cacc8); }
      cast.bs = two({ person: 'actsSaul', x: X, y: 248, dir: n === 909 ? 1 : 1, pose: n === 909 ? 'sit' : 'kneel', look: n === 909 ? 'down' : 'up', hand: n >= 911 ? [6, -16] : null, blink: true });
      f.light(X + 8, 222, n === 909 ? 48 : 70, n === 909 ? 0.55 + 0.05 * Math.sin(t) : 0.95, 1);
      if (vis) { const k = clamp((v - 0.8) / 1.6, 0, 1) * clamp((7.5 - v) / 1.5, 0.4, 1); D.person(D.scaled(f.at(1, { reveal: k * 0.8, shadow: false }), 256, 246, 2), 256, 246, { who: 'actsAnaniasD', figure: 'vision', dir: -1, hand: [9, -15] }); f.light(256, 214, 70, k * 1.1, 1); }
    } else {
      cast.ban = two({ person: 'actsAnaniasD', x: n === 917 ? K.go(v, 120, 184) : n === 918 ? 184 : 150, y: 250, dir: 1, hand: n === 917 && v > 2.6 ? [10, -16] : n === 918 && v < 3 ? [10, -16] : null, smile: n === 919 });
      const bapt = n === 918 && v > 4.6; cast.bs = two({ person: 'actsSaul', x: X, y: 248, dir: n === 917 ? -1 : 1, pose: n === 917 || (n === 918 && v < 3) ? 'kneel' : n === 919 ? 'sit' : 'stand', look: n === 918 ? (bapt ? 'down' : v > 1.4 ? 'up' : 'ahead') : 'ahead', blink: n === 917 || (n === 918 && v < 1.4), hand: n === 919 && v > 1 ? [8, -14] : n === 918 && v > 1.6 && !bapt ? [6, -16] : null, smile: n === 919 });
      if (bapt) { cast.ban.hand = [11, -24]; for (let i = 0; i < 26; i++) { const u = D.mod(t * 1.3 + i / 26, 1); P.glow(X - 2 + (h2(i, 924) - 0.5) * 9, 190 + u * 54, [0.8, 0.96, 1], 1.1); } P.ellipse(X + 4, 190, 5, 3, 0x7c94b8); }
      if (n === 918 && v > 0.8 && v < 3.4) for (let i = 0; i < 9; i++) { const u = clamp((v - 1 - i * 0.12) / 1.3, 0, 1); if (u > 0 && u < 1) P.glow(X + 6 + Math.sin(i * 2 + u * 5) * 5, 208 + u * 40, [0.86, 0.9, 1], 1.1); }
      if (n === 919) { P.rect(X + 30, 236, 60, 5, 0xd89c60); P.rect(X + 34, 241, 4, 12, 0x6c4844); P.rect(X + 82, 241, 4, 12, 0x6c4844); P.ellipse(X + 46, 233, 9, 3, 0xe8b070); P.rect(X + 60, 224, 7, 12, 0x34748c); P.ellipse(X + 76, 234, 7, 2, 0xb84c50); [['cainan', 330], ['ruth', 362], ['samuel', 394]].forEach(([w2, x], i) => { cast[`bd${i}`] = two({ person: w2, x: K.go(v, x + 60, x), y: 249 + (i % 2) * 4, dir: -1, smile: true, held: i === 0 ? (Q, a, b) => { Q.ellipse(a, b, 6, 3, 0xe8b070); } : undefined }); }); }
      if (n === 917) f.light(200, 218, 80, 0.4 + clamp((v - 2.4) / 1.6, 0, 1) * 0.7, 1); else f.light(X, 214, 60, 0.35, 1);
    }
    K.cast(f, s, A, cast);
  }

  // ---- the white court, and what the light throws on its wall
  function paintCourt(k) {
    const L = k.layer(480, 270), C = [0xffffff, 0xe4ecfc, 0xb4c4e8, 0x849ccc, 0x5c74ac, 0x40548c];
    for (let y = 74; y < 212; y++) for (let x = 0; x < 480; x++) L.put(x, y, pick(C, 1.4 + (vnoise(x / 30, y / 24, 931) - 0.5) * 0.7 + (y < 78 ? -1.2 : 0) + (y > 196 ? 0.7 : 0) + Math.abs(x - 280) / 320, x, y));
    for (let x = 0; x < 480; x++) for (let y = 68; y < 74; y++) L.put(x, y, C[y < 70 ? 0 : 3]);
    for (let y = 128; y < 212; y++) for (let x = 24; x < 74; x++) { const d = K.arch(48, 19, 148, 212)(x, y); if (d < 0) L.put(x, y, pick([0x4c98b8, 0x2c6890, 0x1c4468], 1 + (x % 8 === 0 ? 1 : 0), x, y)); else if (d < 5) L.put(x, y, 0x849ccc); }
    K.paving(L, { y0: 210, cols: C, rows: 5, wide: 34, seed: 932, shade: (x, p) => 1 + p * 0.7 + Math.abs(x - 250) / 300 });
    return { L, tree: D.paintPlant(k, 'oak', 933, 0.95, [0x8cb474, 0x5c8c64, 0x3c6858, 0x284c50, 0x1a3444]) };
  }
  function court(f, s, A, t, v, n) {
    const P = f.at(1), cast = {}, glow = s.track('cglow', n === 910 ? clamp(v / 1.6, 0.1, 1) : 1, 1), W = f.at(1, { shadow: false });
    f.camera(0); D.drawStars(f, t, A.stars, 1); f.layer(A.court.L, 1); D.place(f, A.court.tree, 420, 226);
    f.warmColor = [1, 0.94, 0.76]; f.light(280, 150, 170, glow * 0.75, 1); A.cglow = glow;
    for (let i = 0; i < 12; i++) P.ellipse(400 + h2(i, 934) * 44, 142 + h2(i, 935) * 34, 2, 2, 0xe8584c);
    // shadows on the wall: men in ropes; then kings and a ship; then a chain
    const dark = (x, y) => { if (bayer(Math.round(x), Math.round(y)) < 0.86) W.put(x, y, 0x5068a0); }, ell = (cx, cy, rx, ry) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) dark(cx + x, cy + y); }, box = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dark(x + i, y + j); }, body = (x, y, k2) => { ell(x, y - 50 * k2, 6 * k2, 7 * k2); for (let q = 0; q < 42 * k2; q++) { const u = q / (42 * k2), w = (u < 0.12 ? 4 + u * 40 : u < 0.5 ? 8.6 - u * 3 : 6 + u * 5) * k2; box(x - w, y - 42 * k2 + q, w * 2, 1); } box(x - 3 * k2, y, 3 * k2, 5); box(x + 2 * k2, y, 3 * k2, 5); };
    if (n === 913) for (let i = 0; i < 5; i++) if (v > 0.8 + i * 0.4) { const x = 180 + i * 42; body(x, 192, 0.9 + (i % 2) * 0.1); if (i) box(x - 34, 162, 26, 2); }
    if (n === 914 && v > 0.6) { box(240, 100, 76, 84); box(232, 96, 92, 7); box(232, 181, 92, 7); for (let i = 0; i < 5; i++) for (let j = 0; j < 58; j++) W.put(250 + j, 114 + i * 11, 0xe4ecfc); ell(300, 188, 9, 9); }
    if (n === 915) { if (v > 0.6) for (const x of [170, 218]) { body(x, 192, 1.15); for (let c = -2; c <= 2; c++) box(x + c * 4 - 1, 192 - 72 - (c % 2 ? 0 : 5), 3, 9); } if (v > 1.8) { const rock = (i) => Math.round(Math.sin(t * 1.1) * i / 14); for (let i = -46; i <= 46; i++) { const h = 20 - (i / 46) ** 2 * 14; box(316 + i, 176 - (1 - h / 20) * 14 + rock(i), 1, h); } box(314, 106, 3, 62); for (let y = 0; y < 44; y++) { const w = 26 + Math.sin(y / 44 * 3.1) * 8; box(318, 110 + y, w, 1); } } }
    if (n === 916 && v > 0.6) { for (let i = 0; i < 9; i++) if (v > 0.6 + i * 0.25) { const x = 170 + i * 24, y = 120 + Math.sin(i / 8 * 3.14) * 34; for (let a = 0; a < 6.28; a += 0.09) for (let r = 0; r < 3; r++) dark(x + Math.cos(a) * (13 - r), y + Math.sin(a) * (8 - r)); } }
    cast.can = two({ person: 'actsAnaniasD', x: n === 910 ? K.go(v, 90, 200) : n === 916 && v > 4.4 ? 110 : 200, y: 244, dir: n === 916 && v > 4.4 ? -1 : 1, look: n === 910 && v > 2 ? 'up' : n === 913 || n === 914 ? 'ahead' : 'up', pose: n === 910 && v > 3.4 ? 'kneel' : 'stand', hand: n === 910 && v > 2 ? [6, -18] : n === 913 && v > 1 ? [8, -15] : n === 914 ? [8, -18] : n === 915 && v > 1 ? [4, -15] : null });
    f.light(200, 216, 60, 0.3, 1); K.cast(f, s, A, cast);
    P.ellipse(300, 246, 34, 9, 0x849ccc); P.ellipse(300, 243, 34, 8, 0xe4ecfc); P.ellipse(300, 243, 29, 6, 0x3c78a8); for (let i = 0; i < 6; i++) if (Math.sin(t * 2 + i * 2) > 0) P.rect(278 + i * 8, 241 + (i % 3) * 2, 5, 1, 0xd4f0fc);
  }

  // ---- the synagogue of Damascus: black stone and white, and sun through a lattice
  function paintSchool(k) {
    const L = k.layer(480, 270), WH = [0xffecd0, 0xe4c4a4, 0xb49490, 0x847084, 0x5c5070], BL = [0x9c8ca0, 0x6c6480, 0x484664, 0x30304c, 0x202038];
    for (let y = 0; y < 206; y++) for (let x = 0; x < 480; x++) { const c = Math.floor(y / 15), arch = Math.min(K.arch(100, 34, 78, 150)(x, y), K.arch(240, 40, 70, 150)(x, y), K.arch(380, 34, 78, 150)(x, y)); if (arch < 0) { const cx = x < 170 ? 100 : x < 310 ? 240 : 380, u = x - cx, w = y - 78, star = (Math.abs(D.mod(u + 7, 14) - 7) < 1.2) || (Math.abs(D.mod(w, 14) - 7) < 1.2) || Math.abs(D.mod(u + w, 14) - 7) < 0.8 || Math.abs(D.mod(u - w, 14) - 7) < 0.8; if (star) L.put(x, y, 0x3c2c40); continue; }
      const ring = arch < 12, stripe = ring ? Math.floor(Math.atan2(y - 78, x - (x < 170 ? 100 : x < 310 ? 240 : 380)) * 5) % 2 : c % 2; const xx = x + (c % 2) * 20; L.put(x, y, pick(stripe ? BL : WH, 1.1 + (y % 15 === 0 || xx % 40 < 1 ? 0.8 : 0) + (h2(Math.floor(xx / 40), c) - 0.5) * 0.7 + (vnoise(x / 8, y / 6, 941) - 0.5) * 0.7 + (y < 60 ? (60 - y) / 40 : 0), x, y)); }
    for (let y = 206; y < 270; y++) for (let x = 0; x < 480; x++) { const p = (y - 206) / 64, ux = x - p * 44, near = [100, 240, 380].map((c) => (ux - 240) / (1 + p * 0.5) + 240 - c).reduce((a, b) => (Math.abs(a) < Math.abs(b) ? a : b)), lit = Math.abs(near) < 32 && p > 0.12 && p < 0.88 && Math.abs(D.mod(near + 7, 14) - 7) > 1.4 && Math.abs(D.mod(p * 70, 14) - 7) > 1.4 && Math.abs(D.mod(near + p * 70, 14) - 7) > 1.2; L.put(x, y, pick(WH, (lit ? -0.1 : 2.3 + p * 0.6) + (vnoise(x / 11, y / 3, 942) - 0.5) * 0.4, x, y)); }
    return L;
  }
  function school(f, s, A, t, v, n) {
    const P = f.at(1), cast = {}; f.camera(0); D.shine(f, 240, 90, { r: 12, halo: 120 }); f.layer(A.school, 1);
    for (const [x, y, w] of [[196, 246, 88], [204, 240, 72]]) { P.rect(x, y, w, 7, 0xe4c4a4); P.rect(x, y, w, 2, 0xffecd0); P.rect(x, y + 6, w, 1, 0x847084); }
    cast.ss = two({ person: 'actsSaul', x: 240, y: 240, dir: n === 920 ? (v < 3 ? 1 : -1) : n === 921 ? 1 : (v < 2 ? -1 : 1), hand: n === 920 && v > 0.6 ? [8, -18] : n === 922 && v > 0.6 ? [9, -20] : n === 921 ? null : null, held: n === 922 ? undefined : undefined });
    K.crowd(f, s, A, 'heard', 30, [[110, 234, 100, 26], [372, 234, 100, 26], [150, 252, 70, 14], [330, 252, 70, 14]], (i) => { const l = i % 4 === 0 || i % 4 === 2; return { dir: n === 921 && i % 3 === 0 ? (l ? -1 : 1) : l ? 1 : -1, look: 'ahead', pose: i % 5 === 4 ? 'sit' : 'stand', hand: n === 921 && v > 0.6 && i % 3 === 0 ? [7, -16] : n === 922 && i % 4 === 1 ? [4, -17] : null }; });
    if (n === 922) { cast.sr = two({ person: 'actsRival', x: v > 2 ? 338 : 306, y: 252, dir: -1, hand: v < 2 ? [8, -17] : null, look: v > 2 ? 'down' : 'ahead' }); }
    f.light(240, 214, 90, 0.5 + (n === 922 ? 0.3 : 0), 1); K.cast(f, s, A, cast);
  }

  // ---- the wall, 420 rows of it
  function paintCity(k) {
    const L = k.layer(520, 520), C = [0xdcd4e4, 0xa8a4c8, 0x787ca8, 0x545c8c, 0x3a4270, 0x262c54, 0x181c3c];
    K.masonry(L, { y0: 90, y1: 478, cols: C, course: 21, wide: 52, seed: 951, solid: (x, y) => (x > 330 ? y > 90 : y > 130), hole: K.any(K.box(232, 150, 262, 188), K.arch(110, 26, 414, 478, 26)), shade: (x, y) => 1 + (x > 330 && x < 344 ? -0.6 : 0) + (x > 318 && x < 331 ? 1.4 : 0) + Math.max(0, y - 300) / 200 });
    for (let x = 0; x < 520; x += 26) L.rect(x, (x > 330 ? 78 : 118), 16, 12, C[2]);
    // a house built on the wall, with a wooden sill
    K.masonry(L, { x0: 196, x1: 300, y0: 100, y1: 200, cols: [0xfce4cc, 0xd0b0b0, 0x9c8ca4, 0x6c688c, 0x484c74], course: 9, wide: 22, seed: 952, hole: K.box(232, 142, 262, 188), shade: (x) => 0.9 + (x - 196) / 90 });
    L.rect(226, 188, 42, 5, 0x9c7058); L.rect(194, 96, 108, 5, 0xfce4cc);
    for (let y = 390; y < 478; y++) for (let x = 84; x < 136; x++) if (K.arch(110, 26, 414, 478, 26)(x, y) < 0) L.put(x, y, pick([0x5c4c5c, 0x3c3448, 0x242238], 1 + (x % 9 === 0 ? 1 : 0) + ((y - 400) % 24 < 3 ? -1 : 0), x, y));
    const land = k.layer(520, 80); D.paintLand(land, { top: 460, line: (x) => 474 + Math.sin(x / 40) * 3, bottom: 540, seed: 953, cols: [0x94a088, 0x64786c, 0x44585c, 0x2e3e4c, 0x1f2c3c], marks: [['grass', 12, [0xb0c09c, 0x64806c, 0x2c4448]], ['stone', 2, [0xd0ccd8, 0x8488a0, 0x444c6c]]] });
    return { L, land };
  }
  function wall(f, s, A, t, v, n) {
    const W = A.city, P = f.at(1), cast = {}, u = n === 925 ? clamp((v - 1.4) / 7, 0, 1) : 0, by = Math.round(lerp(206, 474, u)), camY = n === 923 ? 270 : n === 924 ? (v < 3 ? 270 : 90) : lerp(66, 270, clamp((u - 0.12) * 1.25, 0, 1));
    f.camera(0, Math.round(s.track('wallY', camY, n === 925 ? 0.8 : 3))); D.drawStars(f, t, A.stars, 1); if (n === 925) D.moon(f, 60, 60, 0.35, 11);
    f.layer(W.L, 1, { x: -20 }); f.layer(W.land, 1, { x: -20, y: 460 });
    // lit window
    for (let y = 150; y < 188; y++) for (let x = 213; x < 242; x++) P.glow(x, y, [1, 0.74, 0.4], 0.85); f.light(228, 170, 80, 0.8, 1);
    if (n === 925) { for (const [w2, x] of [['cainan', 220], ['eliezer', 236]]) D.person(P, x, 190, { who: w2, figure: 'crowd', dir: w2 === 'cainan' ? 1 : -1, hand: [6, -10], look: 'down' }); P.rect(212, 186, 32, 7, 0x9c7058); }
    // the watch at the gate
    for (const [i, x] of [[0, 62], [1, 118], [2, 300], [3, 372]]) { const step = n === 924 ? Math.sin(v * 0.5 + i) * 12 : 0; cast[`w${i}`] = two({ person: i % 2 ? 'actsRival' : 'actsCaptain', turban: i % 2 ? undefined : STEEL, x: n === 925 && i > 1 ? 430 + i * 6 : Math.round(x + (n === 924 ? (i % 2 ? 14 : -10) : 0)), y: 486 + (i % 2) * 5, dir: n === 923 ? (i < 2 ? 1 : -1) * (i % 2 ? -1 : 1) : i % 2 ? 1 : -1, hold: i % 2 ? undefined : 'staff', hand: n === 923 && i % 2 && v > 0.8 ? [8, -15] : null }); }
    P.rect(166, 440, 3, 44, 0x4c3440); D.fire(P, t, 167, 440, 5, 14, 1); f.light(167, 432, 110, 0.95, 1);
    if (n === 924) { P.rect(222, 160, 10, 14, 0x3c2838); D.person(P, 228, 190, { who: 'actsSaul', dir: Math.floor(v / 2.4) % 2 ? 1 : -1, look: 'down' }); P.rect(212, 186, 32, 7, 0x9c7058); }
    if (n === 925) {
      const sway = Math.round(Math.sin(t * 1.1) * 4 * (1 - u)), x = 246 + sway; for (let y = 188; y < by - 34; y++) P.rect(246 + Math.round(sway * (y - 188) / Math.max(1, by - 222)), y, 1, 1, 0xf0dcb8); P.line(x, by - 34, x - 15, by - 16, 0xd8b888, 1); P.line(x, by - 34, x + 15, by - 16, 0xd8b888, 1);
      D.person(P.as('actsSaul'), x, by - 2, { who: 'actsSaul', dir: 1, look: 'up', pose: 'sit' }); for (let j = 0; j < 17; j++) for (let i = -17 + Math.round(j * 0.25); i <= 17 - Math.round(j * 0.25); i++) P.put(x + i, by - 16 + j, j < 2 ? 0xf4d090 : pick([0xd89c5c, 0xa86c48, 0x70463f], 0.7 + i / 24 + ((i + Math.floor(j / 3) * 3 + 60) % 6 < 3 ? 0.7 : 0), i, j)); f.light(x, by - 16, 50, 0.7, 1);
    }
    K.cast(f, s, A, cast);
  }

  // ---- a terrace over Jerusalem
  function paintRoofs(k) {
    const city = k.layer(560, 160), L = k.layer(480, 270), C = [0xffe8c0, 0xf0bc94, 0xc08c84, 0x8c6880, 0x5c4c70, 0x40365c];
    D.paintVillage(city, { x0: 10, x1: 550, base: (x) => 120 - 34 * Math.exp(-(((x - 380) / 130) ** 2)), cols: C.slice(0, 4), rows: 6, seed: 961, lit: 0.4 }); K.jerusalem(city, 370, 96, 0.8, C.slice(0, 4), { lit: 0.4 }); for (let y = 110; y < 160; y++) for (let x = 0; x < 560; x++) if (y > 118) city.put(x, y, pick(C.slice(1, 5), 0.8 + (y - 118) / 18 + (h2(Math.floor(x / 17), Math.floor(y / 11)) - 0.5) * 1.6, x, y));
    K.masonry(L, { y0: 196, y1: 216, cols: C, course: 10, wide: 26, seed: 962, shade: () => 1 }); L.rect(0, 193, 480, 4, C[0]); K.paving(L, { y0: 214, cols: C, rows: 5, wide: 36, seed: 963, shade: (x, p) => 0.8 + p * 0.7 });
    // a stair head on the left, with its little domed room
    K.masonry(L, { x0: 0, x1: 96, y0: 60, y1: 220, cols: C, course: 13, wide: 30, seed: 964, hole: K.arch(56, 19, 150, 220), solid: (x, y) => y > 96 || Math.hypot((x - 46) / 50, (y - 98) / 42) < 1, shade: (x) => 0.6 + x / 70 }); for (let y = 130; y < 220; y++) for (let x = 36; x < 76; x++) if (K.arch(56, 19, 150, 220)(x, y) < 0) L.put(x, y, pick([0x5c4458, 0x3c3048, 0x2a243c], (y - 130) / 60, x, y));
    return { city, L, vine: D.paintPlant(k, 'broom', 965, 0.9, [0xf0a0a8, 0xb0b470, 0x788c58, 0x4c6448]) };
  }
  function roofs(f, s, A, t, v, n) {
    const R = A.roofs, P = f.at(1), cast = {}; f.camera(0); D.shine(f, 172, 112, { r: 15, halo: 200 }); f.layer(R.city, 0.2, { x: -40, y: 78 }); D.flock(P, t, 6, 80, 0x5c4c64); f.layer(R.L, 1); D.place(f, R.vine, 452, 226);
    const back = n === 926 && v > 2.4, ap = [['peter', 312], ['john', 350], ['jamesless', 386], ['andrew', 420]];
    ap.forEach(([w, x], i) => { cast[`q${i}`] = two({ person: w, x: n === 926 && !back ? x - 26 : n === 928 ? [240, 180, 300, 340][i] : x, y: 244 + (i % 2) * 7, dir: n === 928 ? (i % 2 ? 1 : -1) : -1, hand: back && i < 2 ? [8, -13] : n === 927 && v > 4.4 && i === 0 ? [9, -14] : null, look: n === 926 && i > 1 ? 'down' : 'ahead', smile: n === 928 }); });
    cast.qs = two({ person: 'actsSaul', x: n === 926 ? K.go(v, 60, 170) : n === 927 ? (v > 4 ? 262 : 206) : n === 928 ? 210 : 230, y: 246, dir: 1, look: back ? 'down' : 'ahead', hand: n === 929 && v > 0.8 ? [9, -18] : n === 926 && v > 2 && !back ? [8, -14] : null, smile: n === 928 });
    if (n === 927) { cast.qb = two({ person: 'actsBarnabas', x: K.go(v, 60, 238), y: 251, dir: 1, hand: v > 2.6 ? [9, -17] : null }); A.tale = clamp((v - 3) / 1.5, 0, 1); } else A.tale = 0;
    if (n === 929) { ap.forEach((_, i) => { if (i > 1) delete cast[`q${i}`]; }); [['actsRival', 306], ['nahor', 344], ['jubal', 380]].forEach(([w, x], i) => { cast[`qg${i}`] = two({ person: w, x, y: 248 + i * 3, dir: i === 2 && v > 3 ? -1 : v > 3 && i === 1 ? 1 : -1, hand: v > 1 + i * 0.5 && !(v > 3 && i) ? [8, -18] : v > 3 ? [6, -14] : null }); }); cast.q0.x = 176; cast.q0.dir = 1; cast.q1.x = 142; cast.q1.dir = 1; }
    f.light(cast.qs.x, 216, 70, 0.4, 1); K.cast(f, s, A, cast);
  }

  // ---- the harbour of Caesarea
  function paintPort(k) {
    const quay = k.layer(560, 80), mole = k.layer(560, 130), C = [0xffffff, 0xf0ece4, 0xd0ccd4, 0xa0a4c0, 0x747ca4];
    K.masonry(quay, { y0: 10, y1: 80, cols: C, course: 14, wide: 44, seed: 971, solid: (x, y) => x < 330 || y > 60, shade: (x, y) => (y < 14 ? -0.6 : 0.6) + (y > 40 ? 0.7 : 0) }); for (let x = 0; x < 330; x++) for (let y = 10; y < 34; y++) quay.put(x, y, pick(C, 0.5 + (y - 10) / 26 + (D.mod(x + (y - 10) * (x - 200) * 0.01, 30) < 1 ? 0.8 : 0), x, y));
    // the breakwater, and the lighthouse on its end
    for (let y = 100; y < 112; y++) for (let x = 150; x < 560; x++) mole.put(x, y, pick(C, (y < 102 ? 0 : 1.4) + (x % 24 < 1 ? 0.8 : 0), x, y)); for (const [y0, y1, w] of [[60, 100, 20], [30, 60, 15], [10, 30, 9]]) for (let y = y0; y < y1; y++) for (let d = -w; d <= w; d++) mole.put(200 + d, y, pick(C, 0.6 + d / w * 1.3 + 0.6 + (y < y0 + 3 ? -1.2 : 0) + (y % 8 === 0 ? 0.5 : 0), x_(d), y)); mole.rect(196, 1, 9, 9, 0xf4b050); mole.rect(198, 0, 5, 5, 0xfff0b0); for (const [x, w, h] of [[330, 34, 22], [380, 50, 30], [446, 40, 20]]) { mole.rect(x, 100 - h, w, h, C[1]); mole.rect(x, 100 - h, w, 2, C[0]); for (let q = 4; q < w; q += 8) mole.rect(x + q, 100 - h + 8, 4, h - 8, C[3]); }
    function x_(d) { return 200 + d; }
    return { quay, mole, boat: D.paintBoat(k, 170, true) };
  }
  function port(f, s, A, t, v) {
    const O = A.port, P = f.at(1), sail = clamp((v - 4.4) / 8, 0, 1), bx = Math.round(360 + sail * sail * 70), by = Math.round(238 - O.boat.h + Math.sin(t * 1.2) * 1.4), cast = {};
    f.camera(0); D.shine(f, 96, 54, { r: 12, halo: 180 }); D.drawSea(f, t, 158, [0xffffff, 0x94dce4, 0x409cc8, 0x2068a0], 0.35); f.layer(O.mole, 0.3, { x: 40, y: 52 }); D.flock(P, t, 7, 90, 0xffffff);
    f.layer(O.boat.back, 1, { x: bx - 85, y: by }); if (v > 3.4) D.person(D.scaled(P.as('actsSaul'), bx - 20, by + O.boat.deck, 2), bx - 20, by + O.boat.deck, { who: 'actsSaul', dir: -1, hand: v > 5 ? [6, -21] : null }); f.layer(O.boat.front, 1, { x: bx - 85, y: by });
    f.layer(O.quay, 1, { x: -40, y: 216 });
    if (v <= 3.4) cast.ps = two({ person: 'actsSaul', x: K.go(v, 150, 262), y: 242, dir: 1, fade: 0.5 }); [['actsBarnabas', 210, 40], ['cainan', 176, 20], ['eliezer', 140, 0]].forEach(([w, x], i) => { cast[`pf${i}`] = two({ person: w, x: K.go(v, x - 80, x), y: 244 + (i % 2) * 6, dir: 1, hand: v > 4.6 + i * 0.4 ? [6, -21] : null }); }); K.cast(f, s, A, cast);
  }

  // ---- the plain of Sharon
  const SH = (x) => 176 + Math.sin(x / 100) * 5;
  function paintSharon(k) {
    const far = k.layer(560, 90), land = k.layer(560, 110); D.paintRange(far, { ridge: D.ridge(981, 46, 22, 130, 0.4), cols: [0xbcd0dc, 0x94aecc, 0x748fb4, 0x5c7498], grain: 28, seed: 981 });
    D.paintLand(land, { top: 160, line: (x) => SH(x - 40), bottom: 270, seed: 982, swell: 1.4, cols: [0xd4e08c, 0x9cbc5c, 0x68944c, 0x447444, 0x2c543c], marks: [['grass', 12, [0xecf4a0, 0x94bc58, 0x40703f]], ['grass', 9, [0xff7c5c, 0xe03c3c, 0x7c4c3c]], ['grass', 2, [0xffffff, 0xf4d8e8, 0x6c8c50]]] });
    const vil = k.layer(560, 60); D.paintVillage(vil, { x0: 60, x1: 170, base: () => 50, cols: [0xfff8e4, 0xecd0a8, 0xb89c94, 0x80788c], rows: 4, seed: 983, lit: 0 });
    return { far, land, vil, oak: D.paintPlant(k, 'oak', 984, 1.6, [0xbcd46c, 0x84ac50, 0x588844, 0x386840, 0x244c3a]) };
  }
  function sharon(f, s, A, t, v, n) {
    const S = A.sharon, P = f.at(1), cast = {}, rest = n <= 931; f.camera(0); D.shine(f, 90, 48, { r: 11, halo: 160 }); f.layer(S.far, 0.2, { x: -40, y: 98 }); f.layer(S.vil, 0.6, { x: -40, y: 128 }); D.flock(P, t, 6, 90, 0x6c7488); f.layer(S.land, 1, { x: -40, y: 160 }); D.place(f, S.oak, 356, 210); D.drawFlock(f, t, 'sheep', 9, [180, 300, 190, 204], { seed: 985, scale: 1 }); D.windGrass(P, t, [0, 480, 192, 266], [0xf4fcb0, 0xf08060], { count: 110, seed: 986 });
    if (rest) { K.crowd(f, s, A, 'peace', 34, [[110, 236, 90, 30], [230, 242, 90, 26], [350, 236, 90, 26]], (i) => (i / 34 > 0.2 + v / 6 ? null : { dir: i % 2 ? 1 : -1, look: i % 4 ? 'ahead' : 'up', pose: i % 3 === 0 ? 'sit' : 'stand', smile: true })); f.light(240, 220, 150, 0.2, 1); }
    else {
      K.crowd(f, s, A, 'peace', 34, n === 935 ? [[90, 236, 100, 30], [410, 238, 90, 28], [170, 252, 60, 14]] : [[90, 230, 70, 16], [430, 232, 60, 16]], (i) => (n < 935 && i > 11 ? null : { dir: i % (n === 935 ? 3 : 2) === 1 ? -1 : 1, look: 'ahead', hand: n === 935 && i % 3 === 0 && v > 1 ? [6, -18] : null, pose: n === 935 && i % 4 === 0 && v > 2 ? 'kneel' : 'stand' }));
      const up = n === 935 || (n === 934 && v > 2.2), BX = 280; if (!(n === 934 && v > 4.4) && n !== 935) { P.rect(BX - 26, 236, 54, 4, 0xa06c54); P.rect(BX - 26, 233, 54, 3, 0x5c94b0); P.rect(BX - 24, 240, 3, 8, 0x64483f); P.rect(BX + 22, 240, 3, 8, 0x64483f); }
      cast.pt = two({ person: 'peter', x: n === 932 ? K.go(v, 60, 200) : n === 933 ? K.go(v, 200, 236) : 236, y: 247, dir: 1, look: n === 933 ? 'down' : 'ahead', hand: n === 934 && v > 0.6 && v < 3 ? [9, -16] : null });
      cast.ae = two({ person: 'actsAeneas', x: up ? 286 : BX, y: up ? 246 : 233, dir: -1, pose: up ? 'stand' : 'lie', look: n === 934 && v > 1 ? 'ahead' : 'down', held: up && (n === 935 || v > 4.4) ? (Q, x, y) => { Q.rect(x - 6, y - 8, 12, 15, 0x5c94b0); Q.rect(x - 6, y - 8, 12, 3, 0x94c4d4); Q.rect(x - 6, y - 1, 12, 1, 0xf0dcb0); } : undefined, hand: up ? [7, -14] : null, smile: up, fade: 0.8 }); cast.ae.y = Math.round(s.track('aeY', cast.ae.y, 0.8)); f.light(270, 220, 70, up ? 0.6 : 0.3, 1);
    }
    K.cast(f, s, A, cast);
  }

  // ---- the upper room at Joppa
  function paintJoppa(k) {
    const L = k.layer(480, 270), C = [0xffffff, 0xf0f4f8, 0xccd8e8, 0xa0b4d0, 0x7890b4, 0x54709c], B = [0x5cb0cc, 0x3480ac, 0x24588c], out = k.layer(230, 60);
    for (let y = 0; y < 210; y++) for (let x = 0; x < 480; x++) { if (K.arch(262, 84, 116, 168, 76)(x, y) < 0) continue; const d = K.arch(262, 84, 116, 168, 76)(x, y); L.put(x, y, d < 6 ? pick(B, 0.5 + (d > 4 ? 1 : 0), x, y) : pick(C, 1 + (vnoise(x / 26, y / 22, 991) - 0.5) * 0.6 + Math.abs(x - 262) / 190 + (y < 40 ? (40 - y) / 30 : 0) + (y > 186 ? 0.6 : 0), x, y)); }
    for (let x = 0; x < 480; x += 44) for (let y = 14; y < 24; y++) for (let i = 0; i < 9; i++) L.put(x + i, y, pick([0xc89468, 0x946450, 0x5c4048], i / 4, x, y));
    L.rect(170, 168, 184, 5, 0xffffff); L.rect(170, 173, 184, 3, C[3]);
    for (let y = 210; y < 270; y++) for (let x = 0; x < 480; x++) { const p = (y - 210) / 60, u = (x - 250) / (0.6 + p * 0.7), q = (Math.floor(u / 30) + Math.floor(Math.sqrt(p) * 5)) % 2; L.put(x, y, pick(q ? C : [0xb4dce4, 0x7cb4cc, 0x5088b0, 0x386894], 0.6 + Math.abs(x - 262) / 260 + p * 0.5, x, y)); }
    D.paintVillage(out, { x0: 0, x1: 74, base: (x) => 56 - 10 * (1 - x / 74), cols: [0xffffff, 0xf0e4d4, 0xc0b8c4, 0x8c94b4], rows: 4, seed: 992, lit: 0 }); 
    return { L, out };
  }
  const COATS = [[36, 0xe86c54, 0xb03c48], [66, 0xf4c050, 0xc08838], [98, 0x5c9cc4, 0x34649c], [130, 0xe89cb0, 0xb0607c], [392, 0x68b088, 0x3c7c68], [424, 0x9c70bc, 0x643f8c], [454, 0xf49858, 0xc05c3c]];
  function joppa(f, s, A, t, v, n) {
    const J = A.joppa, P = f.at(1), cast = {}, BX = 262, alive = n >= 941 || (n === 940 && v > 3), sad = n >= 937 && !alive;
    f.camera(0); if (sad) D.overcast(f); else D.shine(f, n === 943 ? 300 : 210, n === 943 ? 134 : 74, { r: n === 943 ? 16 : 11, halo: 150 });
    D.drawSea(f, t, 146, sad ? [0xd4dce0, 0x8ca4b4, 0x60809c, 0x446480] : n === 943 ? [0xffe8b4, 0xf0a47c, 0xac6c88, 0x68507c] : [0xffffff, 0x90e0e4, 0x38a4cc, 0x1c70a8], 0.3); const bx = 290 + Math.round(Math.sin(t * 0.1) * 14); P.poly([[bx, 126], [bx, 146], [bx + 14, 146]], 0xfff8ec); P.rect(bx - 8, 147, 24, 3, 0x9c6450); f.layer(J.out, 0, { x: 178, y: 116 });
    f.layer(J.L, 1);
    // everything she made, on lines along both walls
    P.line(16, 92, 158, 96, 0x94785c, 1); P.line(376, 96, 470, 92, 0x94785c, 1);
    COATS.forEach(([x, a, b], i) => { const sway = Math.sin(t * 1.1 + i) * 1.6; for (let y = 0; y < 44; y++) { const w = 9 + y * 0.1 + (y < 12 ? 6 : 0); for (let d = -w; d <= w; d++) P.put(x + d + sway * (y / 44) ** 2 * 2, 95 + y, y < 3 && Math.abs(d) < 4 ? 0xccd8e8 : Math.sin(d / 2.2) > 0.4 ? b : y > 38 && y < 41 ? 0xfff0d0 : a); } });
    const bed = n >= 937 && n <= 942; if (bed) { P.rect(BX - 34, 228, 70, 5, 0xc89468); P.rect(BX - 34, 224, 70, 4, 0xf0f4f8); P.rect(BX - 32, 233, 3, 12, 0x946450); P.rect(BX + 31, 233, 3, 12, 0x946450); }
    if (n === 936) { cast.tab = two({ person: 'actsTabitha', x: 250, y: 246, dir: 1, smile: true, held: (Q, x, y) => { Q.rect(x - 6, y - 6, 13, 16, 0xe86c54); Q.rect(x - 6, y - 6, 13, 3, 0xfff0d0); } }); cast.poor = two({ person: 'naomi', x: 290, y: 248, dir: -1, hand: v > 1 ? [9, -14] : null, smile: v > 2 }); cast.poor2 = two({ person: 'samuel', x: 322, y: 251, dir: -1 }); }
    if (n >= 937 && n <= 940) cast.tabd = two({ person: 'actsTabitha', x: BX, y: 224, dir: -1, pose: alive ? 'sit' : 'lie', look: 'ahead', blink: !alive, smile: alive, fade: 0.8 });
    const WID = [['naomi', 176], ['hannah', 142], ['ruth', 348], ['jochebed', 384], ['sarai', 108]];
    if (n === 937 || n === 938 || n === 939) WID.forEach(([w, x], i) => { cast[`wid${i}`] = two({ person: w, cloth: [[0x74789c, 0x50527c, 0x34365c], [0x8c6c84, 0x60485f, 0x3e3044]][i % 2], x, y: 248 + (i % 2) * 5, dir: x < BX ? 1 : -1, look: n === 939 && v > 1.4 && i % 2 === 0 ? 'ahead' : 'down', hand: i % 2 ? [4, -17] : null, held: n === 939 && v > 1 + i * 0.5 && i % 2 === 0 ? (Q, a, b) => { const c = COATS[i][1]; Q.rect(a - 7, b - 6, 14, 18, c); Q.rect(a - 7, b - 6, 14, 3, 0xfff0d0); } : undefined }); });
    if (n === 938) [['cainan', 430], ['eliezer', 458]].forEach(([w, x], i) => { cast[`msg${i}`] = two({ person: w, x: K.go(v, 400 + i * 24, 432 + i * 24, 1), y: 250 + i * 4, dir: 1 }); });
    if (n === 939) cast.jp = two({ person: 'peter', x: K.go(v, 30, 212), y: 250, dir: 1, look: v > 5 ? 'down' : 'ahead' });
    if (n === 940) cast.jp = two({ person: 'peter', x: 212, y: 248, dir: 1, pose: v < 2.4 ? 'kneel' : 'stand', look: v < 1.8 ? 'down' : 'ahead', hand: v > 2.4 ? [9, -15] : [6, -15] });
    if (n === 941) { cast.jp = two({ person: 'peter', x: 224, y: 248, dir: v > 3 ? -1 : 1, hand: v < 2.6 ? [10, -14] : [8, -14] }); cast.taba = two({ person: 'actsTabitha', x: v < 1.4 ? BX : 256, y: Math.round(s.track('tabY', v < 1.4 ? 226 : 248, 0.9)), dir: -1, pose: v < 1.4 ? 'sit' : 'stand', smile: true, hand: v < 2.6 ? [9, -14] : null }); WID.forEach(([w, x], i) => { cast[`wia${i}`] = two({ person: w, cloth: [[0x74789c, 0x50527c, 0x34365c], [0x8c6c84, 0x60485f, 0x3e3044]][i % 2], x: K.go(v, x < BX ? x - 90 : x + 90, x, 1.6), y: 250 + (i % 2) * 5, dir: x < BX ? 1 : -1, smile: true, hand: v > 3.6 ? [6, -19] : null }); }); }
    if (n === 942) { cast.taba = two({ person: 'actsTabitha', x: 256, y: 248, dir: 1, smile: true, hand: [7, -13] }); K.crowd(f, s, A, 'jop', 22, [[120, 240, 110, 26], [390, 240, 110, 26]], (i) => ({ dir: i % 2 ? -1 : 1, look: 'ahead', hand: i % 3 === 0 && v > 0.8 ? [6, -19] : null })); } else K.crowd(f, s, A, 'jop', 22, null);
    if (n === 943) { cast.jp = two({ person: 'peter', x: 238, y: 246, dir: 1, look: v > 2 ? 'up' : 'ahead' }); cast.tan = two({ person: 'jubal', x: 330, y: 250, dir: -1, held: (Q, x, y) => { Q.poly([[x - 9, y - 9], [x + 9, y - 10], [x + 11, y + 10], [x + 2, y + 6], [x - 9, y + 11]], 0xc88454); Q.line(x - 8, y, x + 9, y - 1, 0x945c44, 1); } }); }
    f.light(BX, 214, 90, alive ? 0.6 : sad ? 0.35 : 0.2, 1); A.wake = s.track('wake', n === 940 ? 1 : n === 941 ? 0.6 : 0, 2); K.cast(f, s, A, cast);
  }

  K.scene({
    id: 'acts-damascus', quiet: ['9:11'],
    verses: {
      '9:1': 'Late at night, in the high priest’s chamber, Saul leans over the table, breathing threats.',
      '9:2': 'Three letters for Damascus. Red seals go down on them, one after another: bring them back in chains.',
      '9:3': 'Noon on a bare road, with Damascus green in the distance. Then a light bursts round him, brighter than the sun.',
      '9:4': 'He is thrown to the ground. Saul, Saul, why do you persecute me?',
      '9:5': 'Who are you, Lord? he says into the dust. I am Jesus.',
      '9:6': 'He gets to his knees, shaking. What do you want me to do? Go into the city, and wait.',
      '9:7': 'The light is gone. The men stand there without a word. They heard, and saw nobody.',
      '9:8': 'He opens his eyes and can’t see. They lead him by the hand toward the city.',
      '9:9': 'A room with the shutters closed, and one thread of light. Three days. The bread and water stand untouched.',
      '9:10': 'In a white court by night a light finds a man called Ananias. Here I am, Lord.',
      '9:11': 'Go to Straight Street, and ask for Saul. In the dark he is praying.',
      '9:12': 'And in the dark he has already seen someone come and lay a hand on him.',
      '9:13': 'But Lord, says Ananias, and shadows pass along the wall: people roped together, one behind another.',
      '9:14': 'The shadow of a sealed letter. He came here to put us in chains too.',
      '9:15': 'Go, says the Lord; and there on the wall stand kings, and a ship under sail. He’ll carry my name to them.',
      '9:16': 'Link by link the shadow of a chain. I will show him what he must suffer for me. Ananias goes.',
      '9:17': 'He feels his way into the dark room, and puts his hand on him. Brother Saul.',
      '9:18': 'Something like scales falls from his eyes, and the shutters open, and the room is full of colour.',
      '9:19': 'He gets up, he’s baptized, he eats. The people he came to arrest sit down with him.',
      '9:20': 'Between striped walls in the synagogue, he stands up and says it: Jesus is the Son of God.',
      '9:21': 'They turn to each other. Isn’t this the man who came to drag us off?',
      '9:22': 'He grows stronger and stronger, and nobody can answer him.',
      '9:23': 'Night, at the foot of the city wall. Men with a torch plan how to kill him.',
      '9:24': 'They watch the gate day and night. Up in a lit window, he knows it.',
      '9:25': 'His friends let him down the wall in a basket, all the long way to the ground.',
      '9:26': 'Jerusalem, on a roof at evening. He holds out his hand, and the disciples draw back.',
      '9:27': 'Barnabas brings him over to them, and tells them what happened on the road.',
      '9:28': 'After that he comes and goes with them like one of their own.',
      '9:29': 'He argues so boldly that some of them begin to plot his death.',
      '9:30': 'So his brothers take him down to the harbour at Caesarea, and wave as his ship leaves for Tarsus.',
      '9:31': 'Then the churches had peace. People sit in the flowering plain, and there are more of them all the time.',
      '9:32': 'Peter comes walking through the red flowers to Lydda.',
      '9:33': 'There lies Aeneas, who hasn’t left his bed for eight years.',
      '9:34': 'Jesus Christ makes you well, says Peter. Get up and roll up your mat. And he does.',
      '9:35': 'The whole plain sees him walking, and turns to the Lord.',
      '9:36': 'A white room above the sea at Joppa, hung with clothes. Tabitha has made them all, and gives them away.',
      '9:37': 'The sky goes grey. She has fallen ill and died, and lies there by the window.',
      '9:38': 'Two men hurry off to fetch Peter: please, come quickly.',
      '9:39': 'He comes. The widows stand round him crying, and hold up the coats she made for them.',
      '9:40': 'He sends them all out and kneels. Tabitha, get up. She opens her eyes, and the sun comes back.',
      '9:41': 'He gives her his hand, and calls them all in. She’s alive.',
      '9:42': 'All Joppa comes to see her, and many believe.',
      '9:43': 'Peter stays on by the sea a good while, in the house of Simon the tanner.',
    },
    skies: SKIES, sky, place,
    places: { seal: { horizon: 200, draw: seal }, road: { horizon: 170, draw: road, wash: 0.3 }, room: { horizon: 170, draw: room }, court: { horizon: 80, draw: court, wash: 0.3 }, school: { horizon: 150, draw: school }, wall: { horizon: 240, draw: wall }, roofs: { horizon: 170, draw: roofs }, port: { horizon: 158, draw: port }, sharon: { horizon: 160, draw: sharon }, joppa: { horizon: 146, draw: joppa } },
    setup: (k) => ({ seal: paintSeal(k), road: paintRoad(k), room: paintRoom(k), court: paintCourt(k), school: paintSchool(k), city: paintCity(k), roofs: paintRoofs(k), port: paintPort(k), sharon: paintSharon(k), joppa: paintJoppa(k) }),
    post(f, s, A, t, v, n, where) {
      if (where === 'road' && A.blaze > 0.02) {
        // beams out of one point overhead, and white over everything near him
        for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) { const dx = x - 236, dy = y + 40, a = Math.atan2(dx, dy), w = Math.exp(-((a / 0.34) ** 2)), ray = 0.55 + 0.45 * Math.sin(a * 60 + Math.sin(t * 0.4) * 2) * Math.sin(a * 23 - t * 0.3), k = A.blaze * w * ray; if (k > 0.04) f.add(x, y, k * 0.42, k * 0.4, k * 0.32); }
      }
      if (where === 'room') { if (A.seen < 0.6) D.shaft(f, t, 250, 262, 0.7 * (1 - A.seen), { spread: 3, lean: 124, color: 0xfff0c0 }); else D.shaft(f, t, 250, 262, A.seen * 0.6, { spread: 50, lean: 124, color: 0xfff4d0 }); }
      if (where === 'court') D.shaft(f, t, 220, 246, A.cglow * 0.5, { spread: 60, lean: 60, color: 0xfff4d0 });
      if (where === 'school') for (const x of [130, 270, 410]) D.shaft(f, t, x, 250, 0.35, { spread: 30, lean: -40, color: 0xffeec0 });
      if (where === 'roofs' && A.tale > 0.02) D.shaft(f, t, 206, 246, A.tale * 0.8, { spread: 20, lean: 20, color: 0xfff4d0 });
      if (where === 'joppa' && A.wake > 0.02) D.shaft(f, t, 262, 240, A.wake * 0.8, { spread: 40, lean: 30, color: 0xfff8e0 });
    },
  });
})(globalThis.Diorama);
