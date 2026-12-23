// Acts 4. The temple wall at nightfall, enormous, with one file of torches crawling along its foot. Seventy old men in a ring of stone, and two
// fishermen standing at the bottom of it. A corner of wall with one stone missing. A walled yard under the stars where the kings of the earth
// stand up behind the wall like giants, until the ground shakes. A field above the sea in Cyprus.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, acts: K } = D;
  const pick = K.pick;
  D.PEOPLE.actsCaptain = { ...D.PEOPLE.haran, cloth: [0x5c8cb4, 0x38608c, 0x243c64] };
  D.PEOPLE.actsPriest = { ...D.PEOPLE.jared, cloth: [0xfcf4e4, 0xd8ccc0, 0x9c90a0] };
  D.PEOPLE.actsCaiaphas = { ...D.PEOPLE.noah, cloth: [0x5c78cc, 0x3c4c9c, 0x28306c] };
  D.PEOPLE.actsBarnabas = { ...D.PEOPLE.lot, cloth: [0xf0a058, 0xc47040, 0x84483c] };
  const HAT = [0xfcf4e4, 0xc8bcb4], GOLD = [0xf8dc88, 0xc89040];
  const SKIES = {
    last: { cols: [0x1c2458, 0x44447c, 0x8c6488, 0xdc9078, 0xffc888], amb: [0.7, 0.6, 0.8] },
    night: { cols: [0x060a24, 0x0e1a44, 0x1c3060, 0x304c7c, 0x48648c], amb: [0.42, 0.48, 0.78] },
    hall: { cols: [0x0c181c, 0x142428, 0x1c3034, 0x284040, 0x34504c], amb: [0.66, 0.78, 0.82] },
    hush: { cols: [0x0c181c, 0x142428, 0x1c3034, 0x284040, 0x34504c], amb: [0.42, 0.5, 0.6] },
    noon: { cols: [0x3480c4, 0x68a8d4, 0xa4d0dc, 0xdceadc, 0xfcf4d8], amb: [1.06, 1.02, 0.94] },
    quarry: { cols: [0x3480c4, 0x68a8d4, 0xa4d0dc, 0xdceadc, 0xfcf4d8], amb: [0.84, 0.82, 0.84] },
    yard: { cols: [0x0a1030, 0x142250, 0x243c70, 0x3c5888, 0x5c7898], amb: [0.5, 0.54, 0.82] },
    rage: { cols: [0x14060e, 0x340c18, 0x701820, 0xb03824, 0xe87838], amb: [0.5, 0.36, 0.46] },
    bold: { cols: [0x283c78, 0x7078a4, 0xd8a090, 0xfcc478, 0xfff0a8], amb: [0.9, 0.78, 0.74] },
    day: { cols: [0x5090c8, 0x8cbcd4, 0xc8dcd0, 0xf4e8c0, 0xfff4cc], amb: [1.02, 0.96, 0.88] },
  };
  const place = (n) => (n <= 404 ? 'wall' : n === 411 || n === 412 ? 'corner' : n <= 422 ? 'council' : n === 436 ? 'cyprus' : 'yard');
  const sky = (n) => (n <= 402 ? 'last' : n <= 404 ? 'night' : n <= 412 && n >= 411 ? 'quarry' : n >= 415 && n <= 417 ? 'hush' : n <= 422 ? 'hall' : n <= 424 ? 'yard' : n <= 427 ? 'rage' : n <= 430 ? 'yard' : n === 431 ? 'bold' : n === 436 ? 'noon' : 'day');

  // ---- the wall
  function paintWall(k) {
    const L = k.layer(1000, 270), C = [0xffdca4, 0xf0b088, 0xc07c78, 0x885874, 0x584468, 0x383058, 0x221f44];
    // blocks as long as a cart, each with a sunk margin; the sun is still on the top of it
    for (let y = 40; y < 226; y++) for (let x = 0; x < 1000; x++) {
      const top = 40 + (x > 700 ? 34 : 0); if (y < top) continue;
      const c = Math.floor((y - 40) / 20), w = 64 + (c % 3) * 14, xx = x + h2(c, 401) * 90, bx = xx % w, by = (y - 40) % 20, gone = 96 + (vnoise(x / 60, 1, 5) - 0.5) * 16;
      let tone = 0.9 + clamp((y - gone) / 24, 0, 1) * 2.4 + clamp((y - 110) / 130, 0, 1) * 1.3 + (h2(Math.floor(xx / w), c) - 0.5) * 0.6 + (vnoise(x / 9, y / 6, 402) - 0.5) * 0.6;
      if (by === 0 || bx < 1) tone += 1; else if (by < 3 || by > 17 || bx < 3 || bx > w - 3) tone += 0.35; else if (by === 3) tone -= 0.5;
      if (y < top + 4) tone = 0.2;
      L.put(x, y, pick(C, tone, x, y));
    }
    for (let x = 0; x < 1000; x += 16) if (x < 690 || x > 706) L.rect(x, 33 + (x > 700 ? 34 : 0), 9, 8, 0xf4c090);
    // two small doors at its foot, far apart
    for (const [cx, dark] of [[250, 0], [640, 1]]) for (let y = 186; y < 226; y++) for (let x = cx - 18; x < cx + 18; x++) { const d = K.arch(cx, 13, 200, 226)(x, y); if (d < 0) L.put(x, y, pick([0x5c4460, 0x342c50, 0x1c1a38], 1 + (dark && x % 5 === 0 ? -0.8 : 0), x, y)); else if (d < 4) L.put(x, y, pick(C, 2.2, x, y)); }
    const ground = k.layer(1000, 60);
    D.paintLand(ground, { top: 214, line: (x) => 222 + Math.sin(x / 60) * 3, bottom: 270, seed: 403, cols: [0xb08c78, 0x846c70, 0x5c5064, 0x403c58, 0x2c2a48], marks: [['grass', 8, [0xc0a884, 0x74686c, 0x3c3854]], ['stone', 2, [0xd8b49c, 0x8c7480, 0x443e5c]]] });
    return { L, ground };
  }
  function wall(f, s, A, t, v, n) {
    const P = f.at(1), cast = {}, cam = s.track('wallCam', n <= 402 ? 20 : n === 403 ? 420 : 300, 6), down = n >= 403;
    f.camera(cam);
    if (down) { D.drawStars(f, t, A.stars, 0.8); }
    f.layer(A.wall.L, 1); f.layer(A.wall.ground, 1, { y: 214 });
    const row = (x) => Math.round(226 + Math.sin(x / 60) * 3);
    if (n <= 402) {
      cast.wpeter = K.two({ person: 'peter', x: 262, y: 240, dir: n === 401 && v > 2 ? -1 : 1, hand: n === 401 && v < 2 ? [8, -18] : null }); cast.wjohn = K.two({ person: 'john', x: 236, y: 245, dir: n === 401 && v < 2 ? 1 : -1 });
      K.crowd(f, s, A, 'hearers', 34, [[330, 236, 70, 24], [390, 244, 70, 26], [306, 254, 50, 10]], (i) => ({ dir: -1, look: n === 402 ? 'down' : 'ahead' }));
      f.light(256, 216, 70, 0.5, 1);
    } else K.crowd(f, s, A, 'hearers', 34, null);
    // the captain's file: a torch for each man
    const lead = n === 401 ? lerp(-20, 176, clamp(v / 6, 0, 1)) : n === 402 ? 204 : n === 403 ? lerp(430, 640, clamp(v / 9, 0, 1)) : 0;
    if (n <= 403) for (let i = 0; i < 11; i++) {
      const x = Math.round(lead - i * 19 - h2(i, 404) * 5), y = row(x) + 8 + (i % 2) * 4, walking = n !== 402, who = i === 0 ? 'actsCaptain' : i < 4 && n <= 402 ? 'actsPriest' : 'actsCaptain';
      if (n === 403 && x > 634) continue;
      D.person(P, x, y, { who, turban: who === 'actsPriest' ? HAT : [0xc8d0dc, 0x7c88a0], dir: 1, figure: 'crowd', pose: walking && (n === 403 || v < 6) ? 'walk' : 'stand', frame: t * 4 + i, hand: n === 402 && i < 3 && v > 0.6 ? [8, -16] : [5, -17] });
      if (i % 2 || i === 0) { P.rect(x + 6, y - 24, 1, 9, 0x5c3c3c); D.fire(P, t + i, x + 6, y - 24, 2, 7, 1); f.light(x + 6, y - 24, 52, 0.9, 1); }
    }
    if (n === 403) { ['peter', 'john', 'actsLame'].forEach((who, i) => { const x = Math.round(lead - 30 - i * 22); if (x < 632) D.person(P.as(who), x, row(x) + 14, { who, dir: 1, pose: v < 9 ? 'walk' : 'stand', frame: t * 4 + i, look: 'down' }); }); f.light(640, 212, 50, 0.6 * clamp((v - 4) / 3, 0, 1), 1); }
    if (n === 404) {
      // lamps coming out all over the slope in front of the wall
      f.light(640, 210, 40, 0.6, 1);
      for (let i = 0; i < 90; i++) { const x = 310 + h2(i, 405) * 460, y = 232 + h2(i, 406) * 30, k = clamp(v * 1.2 - h2(i, 407) * 5, 0, 1); if (k < 0.05) continue; const X = Math.round(x), Y = Math.round(y); D.person(P, X, Y, { who: D.FOLK[i % D.FOLK.length], figure: 'crowd', dir: i % 2 ? 1 : -1, ...D.idle(t, i, i % 2 ? 1 : -1) }); P.glow(X + 6, Y - 14, [1, 0.86, 0.5], 1.4 * k); P.glow(X + 6, Y - 15, [1, 0.96, 0.76], 1.3 * k); if (i % 8 === 0) f.light(X + 6, Y - 12, 44, 0.8 * k, 1); }
    }
    K.cast(f, s, A, cast);
  }

  // ---- the council
  const TIER = [[96, 34, 0], [140, 50, 12], [184, 66, 25], [230, 82, 39]], CX = 240, CY = 236;
  const SEAT = [];
  [[118, 42, 6, 15], [162, 58, 19, 21], [207, 74, 32, 25]].forEach(([rx, ry, h, m], r) => { for (let i = 0; i < m; i++) { const a = Math.PI * (0.03 + 0.94 * (i + 0.5) / m); SEAT.push([Math.round(CX - Math.cos(a) * rx), Math.round(CY - Math.sin(a) * ry - h + 2), r, i]); } });
  function paintCouncil(k) {
    const L = k.layer(480, 270), C = [0xf4fce8, 0xccdcc8, 0x9cb4ac, 0x6c8c8c, 0x486870, 0x2c4854, 0x1a2f3c, 0x101e2a];
    K.masonry(L, { y1: 200, cols: C, course: 16, wide: 40, seed: 411, hole: () => 99, shade: (x, y) => 3.7 + Math.abs(x - 240) / 200 - (y > 90 ? (y - 90) / 90 : 0) });
    for (let i = 0; i < 9; i++) if (i !== 4) K.column(L, { x: 24 + i * 54, w: 17, top: 36, foot: 176, cols: C, light: i < 4 ? 1 : -1, dark: 2 + Math.abs(i - 4) * 0.35 });
    for (let y = 22; y < 37; y++) for (let x = 0; x < 480; x++) L.put(x, y, pick(C, 3.6 + (y > 33 ? 1.4 : y < 25 ? -0.8 : 0) + (x % 12 < 5 && y > 26 && y < 33 ? -0.8 : 0) + Math.abs(x - 240) / 200, x, y));
    // a tall door behind the president's seat
    for (let y = 62; y < 176; y++) for (let x = 218; x < 263; x++) { const e = x < 222 || x > 258 || y < 67; L.put(x, y, e ? pick(C, 1.4, x, y) : pick([0xb88050, 0x84543c, 0x583a34, 0x38282c], 1 + ((x - 222) % 18 < 1 ? 1.4 : 0) + ((y - 67) % 26 < 2 ? -0.8 : 0) + (vnoise(x / 2, y / 9, 3) - 0.5), x, y)); }
    const inside = (x, y, [rx, ry], h) => ((x - CX) / rx) ** 2 + ((y - CY + h) / ry) ** 2 < 1;
    let r = 3; const paint = (T, h, tone) => { for (let y = 110; y < 270; y++) for (let x = 0; x < 480; x++) if (inside(x, y, T, h) || (y > CY - h && (r === 3 || Math.abs(x - CX) < T[0]))) L.put(x, y, tone(x, y)); };
    for (r = 3; r >= 0; r--) {
      const T = TIER[r], up = TIER[r + 1] ? TIER[r + 1][2] : T[2];
      if (r < 3) for (let h = up; h > T[2]; h--) paint(T, h, (x, y) => pick(C, 3.3 + (h === up ? -2.6 : h % 7 === 0 ? 0.6 : 0) + Math.abs(x - CX) / 260 + ((Math.floor(Math.atan2(y - CY, x - CX) * 24) % 2) ? 0.3 : 0), x, y));
      paint(T, T[2], (x, y) => { const d = Math.hypot((x - CX) / 150, (y - 240) / 60), a = Math.atan2((y - CY) * 2.4, x - CX), rr = Math.hypot((x - CX) / 96, (y - CY) / 34); return pick(C, r === 0 ? 0.5 + d * 1.8 + (Math.floor(rr * 4) % 2 ? 0.8 : 0) + (Math.floor((a + 7) * 5 + Math.floor(rr * 4) * 0.5) % 2 ? 0.35 : 0) : 1.9 + Math.abs(x - CX) / 170 + r * 0.25, x, y); });
    }
    return L;
  }
  function council(f, s, A, t, v, n) {
    const P = f.at(1), cast = {}, out = n >= 415 && n <= 417, X = 240;
    f.camera(0); f.layer(A.council, 1); f.wash = 0.35;
    for (const x of [51, 429]) { P.rect(x - 1, 160, 3, 42, 0x5c4c3c); P.rect(x - 8, 156, 17, 4, 0xd8944e); P.rect(x - 6, 160, 13, 2, 0x784430); D.fire(P.as('fire'), t + x, x, 156, 6, 17, out ? 0.7 : 1); f.light(x, 144, 96, (out ? 0.6 : 0.9) + Math.sin(t * 7 + x) * 0.05, 1); }
    A.shaftC = s.track('shaftC', out ? 0 : n >= 408 && n <= 410 ? 1 : 0.7, 2);
    const anger = n === 407 || n === 417 || n === 421, heads = n === 415 || n === 416;
    D.drawCrowd(f, s, A.mem, 'elders', SEAT.length, (i) => {
      const [x, y, r, q] = SEAT[i], mid = r === 2 && q === 12, c = [[0xf4f0e4, 0xc0bcb8, 0x848c98], [0x7c74b4, 0x544c88, 0x38325c], [0xb8707c, 0x84485c, 0x542e44], [0x8cacb0, 0x5c7c84, 0x3c545c]][(i * 7 + r) % 4];
      const rise = n === 405 && v < i * 0.05, lean = heads && (q % 2 ? 1 : -1);
      if (rise) return null;
      return { x, y, who: mid ? 'actsCaiaphas' : ['jared', 'noah', 'lamech2', 'mahalaleel', 'enoch'][i % 5], cloth: mid ? undefined : c, turban: mid ? GOLD : i % 3 ? HAT : [c[0], c[1]], old: i % 4 === 0,
        ...(mid ? { cloth: [0x5c78cc, 0x3c4c9c, 0x28306c] } : {}), pose: mid && (n === 407 || n === 418 || n === 421) ? 'stand' : 'sit', dir: heads ? (Math.sin(t * 0.9 + i) > -0.3 ? lean : -lean) : x < CX ? 1 : -1, look: Math.sin(t * 0.7 + i * 2.1) > 0.75 ? 'down' : 'ahead',
        hand: (anger && (mid || i % 5 === 0)) || (n === 418 && mid) ? [8, -16] : n === 416 && i % 4 === 0 ? [6, -13] : n === 413 && i % 3 === 0 ? [4, -14] : null };
    }, { fade: 0.8 });
    if (!out) {
      const y = 250, gx = n === 405 && v < 1.6 ? null : 0, back = n === 422;
      if (n >= 407) {
        const come = K.go(v, 300, 0, n === 407 || n === 418 ? 0.3 : 0);
        cast.cpeter = K.two({ person: 'peter', x: n === 421 && v > 2 ? 330 : X - 14 + (come && n === 407 ? 130 : 0), y, dir: n === 408 ? (v % 4 < 2 ? 1 : -1) : n === 414 || n === 410 ? 1 : -1, hand: n === 408 && v > 0.6 ? [7, -18] : n === 409 ? [8, -13] : n === 410 && v > 0.8 ? [9, -17] : n === 419 ? [8, -16] : n === 420 ? [5, -20] : null });
        cast.cjohn = K.two({ person: 'john', x: n === 421 && v > 2 ? 364 : X + 18 + (come && n === 407 ? 130 : 0), y: y + 6, dir: n === 420 ? 1 : -1, hand: n === 420 ? [5, -20] : n === 419 && v > 1.4 ? [8, -15] : null });
        if (n >= 409 && n !== 418) cast.clame = K.two({ person: 'actsLame', x: n === 409 ? K.go(v, 330, 288) : n === 421 && v > 2 ? 398 : n === 422 ? X + 54 : n === 414 && v > 1 ? 276 : 288, y: y + 2, dir: n === 422 ? 1 : -1, smile: true, hand: n === 414 && v > 1.6 ? [6, -21] : n === 422 ? [7, -20] : null });
        for (const [g, x] of [['cg1', 176], ['cg2', 330]]) if (n === 407 || n === 418) cast[g] = K.two({ person: 'actsCaptain', turban: [0xc8d0dc, 0x7c88a0], x: K.go(v, x + (n === 407 ? 130 : 0), x), y: y + 8, dir: g === 'cg1' ? 1 : -1, hold: 'staff' });
      }
      f.light(X, 226, 90, 0.7, 1); if (n === 414 || n === 422 || n === 409) f.light(n === 414 ? 276 : 290, 224, 60, 0.6, 1);
    }
    if (n === 405 || n === 406) f.light(X, 150, 90, n === 406 ? 0.9 * clamp(v, 0, 1) : 0.3, 1);
    if (out) { f.light(X, 160, 130, n === 417 ? 0.7 : 0.5, 1); }
    K.cast(f, s, A, cast);
  }

  // ---- the corner
  function paintCorner(k) {
    const L = k.layer(480, 270), C = [0xfffbe8, 0xf4e0bc, 0xd8b898, 0xac8c84, 0x7c6878, 0x544c68], far = k.layer(560, 120);
    D.paintRange(far, { ridge: D.ridge(421, 56, 30, 100, 0.4), cols: [0xc8d8d0, 0xa0bcb4, 0x809ca0, 0x688490], foot: 0xe8ecd0, grain: 26, seed: 421 });
    const ground = k.layer(480, 82);
    D.paintLand(ground, { top: 190, line: (x) => 206 + Math.sin(x / 50) * 4, bottom: 270, seed: 422, swell: 1.2, cols: [0xf4e4b8, 0xd8c08c, 0xb0a06c, 0x84805c, 0x5c6450], marks: [['stone', 4, [0xfffaf0, 0xd8c0a4, 0x8c7c78]], ['grass', 6, [0xe4e498, 0xa8a860, 0x64703c]]] });
    // a wall seen corner on: two faces, one lit, one in shade, with the top corner stone gone
    const block = (x, y, w, h, left, seed) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const skew = left ? Math.round((w - i) * -0.0) : 0; L.put(x + i, y + j + skew, pick(C, (left ? 0.4 : 3) + (j < 2 ? -0.5 : j > h - 3 ? 1 : 0) + (i > w - 2 || i < 1 ? 0.9 : 0) + (h2(seed, w) - 0.5) * 0.8 + (vnoise((x + i) / 6, (y + j) / 5, 423) - 0.5) * 0.9, i, j)); } };
    for (let r = 0; r < 9; r++) { const y = 212 - r * 18, end = 250 - r * 0; for (let q = 0; q < 6; q++) { const w = 40 + (h2(r, q) * 12 | 0), x = end - (q + 1) * 46 + (r % 2 ? 20 : 0); if (r === 8 && q === 0) continue; if (r > 6 && q > 4 - r % 3) continue; if (x < end) block(Math.max(x, 0), y, Math.min(47, end - x), 18, true, r * 9 + q); } if (r % 2) block(230, y, 20, 18, true, r * 5); for (let q = 0; q < 3; q++) if (r < 8 - q || r < 6) { if (r === 8 && q === 0) continue; block(250 + q * 28, y, 28, 18, false, r * 7 + q); } }
    for (const [x, y, w] of [[352, 226, 34], [398, 236, 40], [338, 244, 30], [430, 222, 26]]) block(x, y, w, 17, true, x);
    const stone = k.layer(48, 22); for (let j = 0; j < 22; j++) for (let i = 0; i < 48; i++) { const side = i > 28; stone.put(i, j, pick([0xffffff, 0xfff4cc, 0xf4d090, 0xc89c70, 0x906c60], (side ? 2.4 : 0.6) + (j < 2 ? -0.6 : j > 19 ? 1 : 0) + (i === 28 ? -0.6 : 0) + (vnoise(i / 6, j / 5, 424) - 0.5), i, j)); }
    return { L, far, stone, ground };
  }
  function corner(f, s, A, t, v, n) {
    const P = f.at(1), O = A.corner, u = n === 412 ? 1 : clamp((v - 1.4) / 5, 0, 1), e = u * u * (3 - 2 * u);
    f.camera(0); D.shine(f, 396, 56, { r: 12, halo: 160 });
    f.layer(O.far, 0.2, { x: -40, y: 108 }); f.layer(O.ground, 1, { y: 190 }); f.layer(O.L, 1);
    // the stone nobody wanted, going up on a rope to the corner
    const x = Math.round(lerp(372, 222, clamp(e * 1.6 - 0.6, 0, 1))), y = Math.round(lerp(222, 47, clamp(e * 1.6, 0, 1)) + (e > 0.625 ? (e - 0.625) / 0.375 * 20 : 0));
    if (u < 1) P.line(x + 24, 0, x + 24, y, 0x74583c, 1);
    f.layer(O.stone, 1, { x, y });
    f.light(x + 24, y + 10, 60, 0.3 + (n === 412 ? 0.35 : 0), 1);
    D.windGrass(P, t, [0, 480, 214, 266], [0xf4e8b0, 0xb0a868], { count: 70, seed: 425 });
    const cast = {};
    [['cainan', 330, 236], ['eliezer', 312, 246], ['jabal', 420, 250]].forEach(([w, X, Y], i) => { cast[`mason${i}`] = { person: w, x: X, y: Y, dir: i === 2 ? -1 : 1, look: 'up', hand: i < 2 && u < 1 ? [6, -20 + Math.round(Math.sin(t * 3 + i))] : i === 2 && n === 411 && v < 1.4 ? [8, -14] : null }; });
    if (n === 412) K.crowd(f, s, A, 'under', 22, [[150, 246, 110, 22], [290, 244, 90, 22]], (i) => ({ dir: i % 2 ? -1 : 1, look: 'up', pose: i % 3 === 0 && v > 1 ? 'kneel' : 'stand' })); else K.crowd(f, s, A, 'under', 22, null);
    K.cast(f, s, A, cast);
  }

  // ---- the yard
  function paintYard(k) {
    const L = k.layer(560, 270), C = [0xffe8c4, 0xe8b898, 0xbc8c88, 0x8c6880, 0x604c70, 0x40365c, 0x282448];
    K.masonry(L, { y0: 138, y1: 214, cols: C, course: 13, wide: 32, seed: 431, hole: K.arch(118, 15, 178, 214), shade: (x, y) => 1 + Math.abs(x - 280) / 200 + (y - 138) / 90 });
    for (let x = 0; x < 560; x++) for (let j = 0; j < 5; j++) L.put(x, 134 + j, C[j < 2 ? 0 : 2]);
    for (let y = 163; y < 214; y++) for (let x = 103; x < 134; x++) if (K.arch(118, 15, 178, 214)(x, y) < 0) L.put(x, y, pick([0xa07050, 0x744c44, 0x4c343c], 1 + (x % 6 === 0 ? 1 : 0), x, y));
    K.paving(L, { y0: 212, cols: C, rows: 6, wide: 34, seed: 432, shade: (x, p) => 0.8 + Math.abs(x - 280) / 240 + p * 0.6 });
    return { L, fig: D.paintPlant(k, 'oak', 433, 1.05, [0xa8b870, 0x7c9858, 0x54784c, 0x385a44, 0x24403a]), cyp: D.paintPlant(k, 'cypress', 434, 1.7), far: (() => { const h = k.layer(560, 90); D.paintVillage(h, { x0: 20, x1: 540, base: (x) => 84 - 14 * Math.exp(-(((x - 330) / 120) ** 2)), cols: [0xe8b898, 0xbc8c88, 0x8c6880, 0x604c70], rows: 4, seed: 435, lit: 0.5 }); return h; })() };
  }
  // the kings of the earth, standing up behind the wall as tall as hills
  function giants(f, t, k, over) {
    const P = f.at(0.3, { reveal: k, shadow: false }).as('kings');
    [[70, 92, 0], [168, 70, 1], [286, 64, 2], [392, 88, 3], [462, 104, 4]].forEach(([x, top, i]) => {
      const lean = Math.sin(t * 0.4 + i) * 2, X = Math.round(x + lean), back = 0x2c0c18, edge = 0xc0482c;
      const w = (y) => (y < top + 16 ? 9 : y < top + 26 ? 6 : Math.min(34, 14 + (y - top - 26) * 0.9));
      for (let y = top; y < 190; y++) { const h = w(y); for (let d = -h; d <= h; d++) P.put(X + d, y, d > h - 2 || (y - top < 2) ? edge : d < -h + 1.5 ? 0x7c2424 : back); }
      for (let c = -2; c <= 2; c++) for (let j = 0; j < 9 - Math.abs(c) % 2 * 3; j++) P.rect(X + c * 4 - 1, top - 1 - j, 3, 1, j < 4 ? 0xe8983c : 0xffcc60);
      P.glow(X - 4, top + 8, [1, 0.5, 0.2], 1.1); P.glow(X + 4, top + 8, [1, 0.5, 0.2], 1.1); P.glow(X - 3, top + 8, [1, 0.5, 0.2], 1.1); P.glow(X + 5, top + 8, [1, 0.5, 0.2], 1.1);
      if (i === 1 || i === 3) for (let j = 0; j < 120; j++) P.rect(X + (i === 1 ? 26 : -28), top - 10 + j, 3, 1, j < 14 ? 0xf0a050 : 0x5c1c20);
    });
  }
  function yard(f, s, A, t, v, n) {
    const Y = A.yard, P = f.at(1), rage = s.track('rage', n >= 425 && n <= 427 ? (n === 425 ? 0.55 : 1) : n === 428 ? 0.5 : 0, 2.4), cast = {}, day = n >= 432;
    const quake = n === 431 ? Math.max(0, 1 - Math.abs(v - 1.6) / 1.6) : 0;
    f.camera(40 + Math.round(Math.sin(t * 47) * quake * 3), 0);
    if (!day && n !== 431) D.drawStars(f, t, A.stars, 1 - rage * 0.8);
    if (day) { D.shine(f, 382, 58, { r: 11, halo: 150 }); D.flock(f.at(1), t, 6, 84, 0x6c6070); } else if (n === 431) D.shine(f, 262, 120, { r: 17, halo: 220 }); else if (rage < 0.1) D.moon(f, 360, 50, 0.7, 9);
    if (rage > 0.02) giants(f, t, rage);
    f.layer(Y.far, 0.35, { x: 0, y: 70 });
    D.place(f, Y.cyp, 440, 200); D.place(f, Y.cyp, 474, 204);
    f.layer(Y.L, 1); D.place(f, Y.fig, 60 + 30, 222);
    const X = 280, sway = Math.sin(t * (2 + quake * 9)) * (1 + quake * 12);
    if (!day) for (const [x, l] of [[196, 0], [372, 1]]) { P.rect(x, 150, 9, 2, 0x5c4048); P.line(x + 8, 152, x + 8 + sway * 0.6, 168, 0x5c4048, 1); K.lamp(f, P, t, x + 5 + sway, 169, 1, 110); }
    const heaven = s.track('heaven', n === 424 || n === 428 || n === 431 ? 1 : n === 429 || n === 430 ? 0.5 : 0, 2); A.heaven = heaven;
    const pray = n >= 424 && n <= 430, fire = n === 431 ? clamp((v - 2) / 1.4, 0, 1) : 0;
    const knots = [[206, 226, 76, 14], [360, 226, 76, 14], [172, 240, 56, 12], [398, 240, 56, 12]];
    if (n <= 431) K.crowd(f, s, A, 'company', 38, knots, (i) => ({ dir: i % 4 === 0 || i % 4 === 2 ? 1 : -1, pose: pray ? (i % 3 ? 'kneel' : 'stand') : n === 431 && i % 4 === 0 ? 'stand' : n === 431 ? 'stand' : 'stand', look: pray ? (n === 424 || n === 430 ? 'up' : 'down') : 'ahead', hand: n === 424 && i % 2 ? [6, -19] : fire && i % 2 ? [7, -17] : pray ? [5, -14] : null }));
    else if (n <= 435) K.crowd(f, s, A, 'company', 38, knots, (i) => ({ dir: i % 4 === 0 || i % 4 === 2 ? 1 : -1, look: 'ahead', smile: true, hand: n === 432 && i % 3 === 0 ? [8, -13] : null }));
    else K.crowd(f, s, A, 'company', 38, knots, (i) => (i > 21 ? null : { dir: i % 2 ? -1 : 1 }));
    cast.ypeter = { person: 'peter', x: n === 423 ? K.go(v, 118, 268) : 268, y: 248, scale: 2, dir: 1, pose: 'stand', look: pray ? 'up' : 'ahead', hand: n === 423 && v > 4 ? [8, -14] : n === 424 || n === 428 ? [6, -20] : n === 429 ? [8, -16] : n === 430 ? [9, -18] : n === 431 && v > 2.4 ? [7, -18] : n === 433 ? [5, -21] : null };
    cast.yjohn = { person: 'john', x: n === 423 ? K.go(v, 96, 304) : 304, y: 253, scale: 2, dir: -1, look: pray ? 'up' : 'ahead', hand: n === 425 && v > 1 ? [8, -18] : n === 427 ? [8, -20] : n === 433 && v > 1.4 ? [5, -20] : null };
    if (day) {
      const sum = n === 434 ? clamp(v / 5, 0, 1) : 1;
      if (n >= 434) for (let i = 0; i < 26 * sum; i++) { const x = 274 + h2(i, 436) * 26, y = 257 - h2(i, 437) * 5; P.glow(x, y, [1, 0.86, 0.44], 1); P.glow(x + 1, y, [0.94, 0.7, 0.3], 1); }
      const purse = (Q, x, y) => { Q.ellipse(x, y, 4, 4, 0xa85c44); Q.rect(x - 1, y - 6, 3, 2, 0xe8b070); };
      if (n === 434) ['cainan', 'rebekah', 'nahor'].forEach((w, i) => { const go = v > 0.5 + i * 1.3, bow = v > 3 + i * 1.2; cast[`sell${i}`] = K.two({ person: D.PEOPLE[w] ? w : 'cainan', x: go ? 222 - i * 30 : 120, y: 250 + i * 3, dir: 1, held: bow ? undefined : purse, look: 'down', hand: bow ? [7, -8] : null }); });
      if (n === 435) [['naomi', 226, 1], ['ruth', 194, 1], ['lamech2', 344, -1]].forEach(([w, x, d], i) => { cast[`need${i}`] = K.two({ person: w, x, y: 251 + i * 2, dir: d, smile: v > 1.6, held: v > 1.6 + i ? purse : undefined, hand: [8, -13] }); }), Object.assign(cast.ypeter, { dir: v % 4 < 2 ? -1 : 1, hand: [8, -12] });
      if (n === 437) cast.barnabas = K.two({ person: 'actsBarnabas', x: K.go(v, 118, 236), y: 249, dir: 1, pose: v > 4.4 ? 'kneel' : 'stand', look: 'down', held: v < 5 ? purse : undefined, hand: v < 5 ? [7, -12] : null });
    }
    K.cast(f, s, A, cast);
    if (fire > 0) for (let i = 0; i < 26; i++) { const [kx, ky, w, d] = knots[i % 4], x = Math.round(kx + (h2(i, 45) - 0.5) * w), y = Math.round(ky + (h2(i, 46) - 0.5) * d) - 32; if (h2(i, 9) < fire) { P.glow(x, y, [1, 0.94, 0.6], 1.2); P.glow(x, y - 1 - (Math.floor(t * 9 + i) % 2), [1, 0.7, 0.26], 1.2); } }
    f.light(X, 214, 100, (day ? 0.2 : 0.5) + fire * 0.5, 1); A.quake = quake;
  }

  // ---- Cyprus
  function paintCyprus(k) {
    const far = k.layer(560, 100), L = k.layer(560, 160), LINE = (x) => 60 + (x / 560) ** 1.4 * 74 + Math.sin(x / 32) * 3;
    D.paintRange(far, { ridge: (x) => D.ridge(441, 64, 34, 90, 0.6)(x) + Math.max(0, x - 300) * 0.16, cols: [0xd4e0e4, 0xa8c0d4, 0x84a4c4, 0x688cb4], grain: 20, snow: 0, seed: 441 });
    D.paintLand(L, { top: 110, line: (x) => 110 - 60 + LINE(x), bottom: 272, seed: 442, swell: 1.3, cols: (x, y) => { const row = Math.floor((y - LINE(x) * 0.8 - 40) / 17); return row % 2 ? [0xf0d890, 0xd8b468, 0xb08c50, 0x84683f] : [0xb8cc70, 0x88a854, 0x5c844a, 0x3c6040]; }, marks: [['grass', 12, [0xf4eca8, 0xb0b464, 0x5c7840]], ['stone', 1.4, [0xfffaf0, 0xd8c8b0, 0x8c8478]]] });
    return { far, L, LINE, pine: D.paintPlant(k, 'oak', 443, 1.25, [0xa4c068, 0x74984c, 0x4c7844, 0x305840, 0x1f4038]), cyp: D.paintPlant(k, 'cypress', 444, 1.1) };
  }
  function cyprus(f, s, A, t, v) {
    const C = A.cyprus, P = f.at(1);
    f.camera(0); D.shine(f, 392, 50, { r: 11, halo: 170 });
    f.layer(C.far, 0.2, { x: -40, y: 64 }); D.drawSea(f, t, 146, [0xffffff, 0x9ce0e4, 0x48a8c8, 0x2474a8], 0.3);
    D.flock(P, t, 6, 80, 0xffffff);
    f.layer(C.L, 1, { x: -40, y: 110 }); D.place(f, C.pine, 92, 186); D.place(f, C.cyp, 220, 196); D.place(f, C.cyp, 238, 202);
    D.windGrass(P, t, [0, 480, 176, 266], [0xf8f0b0, 0xbcb868], { count: 90, seed: 445, on: (x, y) => y > C.LINE(x + 40) + 64 });
    K.cast(f, s, A, { cbar: K.two({ person: 'actsBarnabas', x: K.go(v, 210, 276), y: 236, dir: 1, look: v > 5 ? 'down' : 'ahead', hand: v > 3 ? [8, -15] : null }), cbuyer: K.two({ person: 'nahor', x: 316, y: 240, dir: -1, hand: v > 3.4 ? [8, -14] : null }) });
  }

  K.scene({
    id: 'acts-council',
    verses: {
      '4:1': 'Sundown under the temple wall. While they are still speaking, the priests and the captain come along it with torches.',
      '4:2': 'The priests point at them, angry: they are telling people that the dead rise.',
      '4:3': 'Night. The file of torches takes them away along the foot of the wall to a small dark door.',
      '4:4': 'But in the dark in front of the wall, one lamp after another lights up. Five thousand men believe.',
      '4:5': 'In the morning the rulers take their seats, ring above ring.',
      '4:6': 'Light falls on Annas and Caiaphas and the whole family of the high priest.',
      '4:7': 'Guards bring the two down into the middle. Who gave you the right to do this?',
      '4:8': 'Peter looks round at all of them, and he is not afraid.',
      '4:9': 'The man they healed comes and stands with them. Is this what we’re on trial for?',
      '4:10': 'Peter points to him. He stands here well, in the name of Jesus, whom you crucified.',
      '4:11': 'A stone the builders threw aside is hauled up, and set at the head of the corner.',
      '4:12': 'It shines up there over everyone. No other name in the world can save us.',
      '4:13': 'The old men lean back and stare. These are plain fishermen; they were with Jesus.',
      '4:14': 'The healed man lifts his hand in the light, and nobody has an answer.',
      '4:15': 'The floor is empty. The rulers put their heads together in the half dark.',
      '4:16': 'All Jerusalem knows about it, they mutter. We can’t deny it.',
      '4:17': 'Hands stab at the air. Threaten them, then, so it goes no further.',
      '4:18': 'The two are brought back. Never speak that name again.',
      '4:19': 'Peter and John answer together: should we listen to you, or to God? You decide.',
      '4:20': 'We can’t keep quiet about what we have seen and heard.',
      '4:21': 'The council shouts another threat, and lets them go.',
      '4:22': 'The healed man stays a moment in the light, over forty years old and standing.',
      '4:23': 'In a walled yard at night the two come in by the gate, and tell their friends everything.',
      '4:24': 'They kneel and lift their hands to the stars. Lord, you made it all.',
      '4:25': 'The sky reddens over the wall, and dark shapes begin to stand up. Why do the nations rage?',
      '4:26': 'The kings of the earth tower over the little yard in their crowns.',
      '4:27': 'John points up at them: Herod, Pilate, all of them together against Jesus.',
      '4:28': 'A light comes down from higher still, and the giants fade. They did only what God had planned.',
      '4:29': 'Now, Lord, look at their threats, and make us brave.',
      '4:30': 'Peter stretches out his arm. Stretch out your hand, and heal.',
      '4:31': 'The ground shakes, the lamps swing, and day breaks. All of them speak out, on fire.',
      '4:32': 'In the sunlit yard they share whatever they have. Nobody says, this is mine.',
      '4:33': 'Peter and John tell it again: he is risen.',
      '4:34': 'People who have sold a field or a house bring in the money, one after another.',
      '4:35': 'And it goes straight out again, into the hands of whoever needs it.',
      '4:36': 'A field above the sea in Cyprus. Joseph, whom they call Barnabas, is selling it.',
      '4:37': 'He comes in at the gate, kneels, and puts the money down at the apostles’ feet.',
    },
    skies: SKIES, sky, place,
    places: { wall: { horizon: 200, draw: wall }, council: { horizon: 200, draw: council, wash: 0.25 }, corner: { horizon: 170, draw: corner }, yard: { horizon: 150, draw: yard }, cyprus: { horizon: 146, draw: cyprus } },
    setup: (k) => ({ wall: paintWall(k), council: paintCouncil(k), corner: paintCorner(k), yard: paintYard(k), cyprus: paintCyprus(k) }),
    post(f, s, A, t, v, n, where) {
      if (where === 'council' && A.shaftC > 0.02) D.shaft(f, t, 244, 256, A.shaftC, { spread: 56, lean: 50, color: 0xf0fce0 });
      if (where === 'yard' && A.heaven > 0.02) D.shaft(f, t, 240, 246, A.heaven * 0.9, { spread: 60, lean: 30, color: n === 431 ? 0xffecb0 : 0xd4e0ff });
      if (where === 'yard' && A.quake > 0.02) for (let i = 0; i < 50; i++) { const u = D.mod(t * 1.1 + h2(i, 451), 1); f.puff(h2(i, 452) * 480, 136 + u * 100, 2, 0.6 * A.quake, 0xe8c8a8); }
      if (where === 'corner' && n === 412) D.shaft(f, t, 246, 70, 0.8, { spread: 40, lean: 10, color: 0xfff8d0 });
    },
  });
})(globalThis.Diorama);
