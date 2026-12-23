// Luke 5:1-26. A cove like a green bowl full of people, and one boat on the water in the middle. The lake cut open from top to bottom, two
// boats above and a whirl of silver fish below. A covered street, arch inside arch, with a bar of sun in it. A bare ridge before a huge moon.
// A crowded house in section: sky, roof and room, and a man coming down through the ceiling in a shaft of day.
// Its own: the deep, and everything let down into it.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  // looked up when called: the tools load scenes by name, and gabriel.js, which sets D.luke, comes after this one
  const [pick, fill, stone] = ['pick', 'fill', 'stone'].map((name) => (...a) => D.luke[name](...a));
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n <= 3 || n === 11 ? 'cove' : n <= 7 ? 'deep' : n <= 10 ? 'deck' : n <= 15 ? 'street' : n === 16 ? 'ridge' : 'house');
  const own = (key, from, cloth) => { D.PEOPLE[key] = { ...D.PEOPLE[from], cloth }; };
  own('draughtLeper', 'cain', [0xd8d0cc, 0xa49ca4, 0x706878]); own('draughtPalsied', 'abel', [0xd8b48c, 0xa88464, 0x74584c]);
  own('draughtScribeA', 'eli', [0x7078b8, 0x4c5090, 0x343864]); own('draughtScribeB', 'haran', [0xb06c9c, 0x7c4874, 0x543450]); own('draughtScribeC', 'terah', [0x589090, 0x3c686c, 0x2c4850]);
  const LEPROUS = [0xf4ecec, 0xd8ccd0, 0xb0a0ac], WHITE = [0xffffff, 0xd8d0c4];
  D.PEOPLE.draughtLeper.skin = LEPROUS;
  D.PEOPLE.draughtCleansed = { ...D.PEOPLE.cain, cloth: [0xd8d0cc, 0xa49ca4, 0x706878] };

  const SKIES = {
    pearl: { cols: [0x78a8c4, 0xa4c8d0, 0xcce0d8, 0xf0ecd4, 0xfff4dc], amb: [1.02, 1, 0.94] },
    day: { cols: [0x3c90c0, 0x74b8d4, 0xacd8dc, 0xe0ecdc, 0xfcf8e8], amb: [1.04, 1.02, 0.98] },
    deep: { cols: [0x74b4cc, 0xa4d0d4, 0xd4e4d4, 0xf4ecc8, 0xfff4d0], amb: [0.96, 0.98, 1] },
    gold: { cols: [0x50689c, 0xa094a8, 0xe8b898, 0xfcd890, 0xffeeb0], amb: [1.02, 0.9, 0.78] },
    lane: { cols: [0xf0dca8, 0xf8e8b8, 0xfcf0c8, 0xfff4d4, 0xfffae4], amb: [0.7, 0.6, 0.62] },
    moon: { cols: [0x060c28, 0x0c1840, 0x18305c, 0x2c5078, 0x54809c], amb: [0.34, 0.42, 0.7] },
    noon: { cols: [0x4898cc, 0x7cbcdc, 0xb4dce4, 0xe0ece4, 0xfcf8ec], amb: [0.78, 0.72, 0.76] },
  };
  const skyOf = (n) => (n <= 2 ? 'pearl' : n === 3 ? 'day' : n <= 7 ? 'deep' : n <= 10 ? 'gold' : n === 11 ? 'day' : n <= 15 ? 'lane' : n === 16 ? 'moon' : 'noon');

  // ---------------------------------------------------------------- the cove
  const SHORE = (x) => 196 - 34 * (1 - ((x - 240) / 250) ** 2) + Math.sin(x / 21) * 1.5;      // the water's far edge, curving in
  const RIMY = (x) => 128 - 74 * Math.abs((x - 240) / 240) ** 1.8 - 6 * Math.sin(x / 40);       // the top of the bowl
  function paintCove(k) {
    const far = k.layer(560, 90), L = k.layer(480, 270), G = [0xf0f4a8, 0xc4d870, 0x90b854, 0x649448, 0x446c40, 0x30503c];
    D.paintRange(far, { ridge: D.ridge(5301, 40, 26, 90, 0.5), cols: [0xe0ecec, 0xb4ccd8, 0x8cacc4, 0x7090ac], foot: 0xf0f0e0, grain: 24, snow: 8, seed: 5301 });
    fill(L, 0, 0, 480, 270, (x, y) => {
      const rim = RIMY(x), sh = SHORE(x); if (y < rim) return null; if (y > sh) return null;
      if (y > sh - 7) return pick([0xfffae4, 0xf4e4bc, 0xd0b894, 0xa49080], 0.4 + (y > sh - 2 ? 1.4 : 0) + (h2(x, y) > 0.8 ? 1 : 0), x, y);
      const u = (y - rim) / (sh - rim), a = (x - 240) / 240, fold = Math.sin(a * 9 + u * 2.5) * 0.5 + Math.sin(a * 23 + u * 4) * 0.25, ring = D.mod(u * 7 + Math.sin(x / 30) * 0.3, 1) < 0.1;
      return pick(G, 1 + (a > 0 ? 0 : 1.1) * Math.abs(a) * 1.6 + fold + (ring ? 1.1 : 0) + (vnoise(x / 9, y / 4, 5302) - 0.5) * 1.3 + (h2(x, y) > 0.9 ? (h2(y, x) > 0.4 ? -1.2 : 1) : 0) + (y - rim < 2 ? -1 : 0), x, y);
    });
    for (let i = 0; i < 26; i++) { const x = h2(i, 5303) * 480, r = RIMY(x), y = r + 6 + h2(i, 5304) * (SHORE(x) - r) * 0.4, q = 3 + h2(i, 5305) * 4; if (Math.abs(x - 240) < 90) continue; L.ellipse(x, y - q, q * 1.4, q, (px, py) => pick([0xb4cc6c, 0x7ca050, 0x507840, 0x385838], 1.2 + (py - y + q) / q + (px - x) / q * 0.6, px, py)); }
    return { far, L };
  }
  function cove(f, s, A, t, v, n) {
    const C = A.cove, P = f.at(1), last = n === 11;
    f.camera(0); D.shine(f, last ? 372 : 300, last ? 50 : 66, { r: 11, halo: 160 });
    f.layer(C.far, 0.05, { x: -40, y: 62 });
    D.drawSea(f, t, 160, n <= 2 ? [0xffffff, 0xc4e4dc, 0x84c0c4, 0x5498b0] : [0xf8fff8, 0x8cd8d0, 0x4cb0bc, 0x2c80a4], 0.35);
    f.layer(C.L, 1);
    D.flock(P, t, 6, 60, 0x7c94a4);
    // people all round the bowl, tier over tier, smaller toward the top
    const many = n === 1 ? 70 : 110;
    if (!last) for (let i = 0; i < 150; i++) {
      if (i >= many) break;
      const x = 34 + h2(i, 5311) * 412, u = 0.36 + Math.pow(h2(i, 5312), 0.7) * 0.6, y = Math.round(lerp(RIMY(x), SHORE(x), u)), z = 5 + (y - 80) * 0.07, c = D.PEOPLE[D.FOLK[i % 16]].cloth || [0xd0a080, 0xa07860, 0x705048], nod = Math.sin(t * 0.8 + i) > 0.86 ? 1 : 0;
      P.rect(x - 1, y - z * 0.72, 3, z * 0.72, c[1]); P.rect(x - 1, y - z * 0.72, 1, z * 0.72, c[0]); P.rect(x - 1 + nod, y - z, 2 + (z > 8 ? 1 : 0), z * 0.3, 0xb47c5c); P.rect(x - 1 + nod, y - z - 1, 2 + (z > 8 ? 1 : 0), 1, 0x3c2828);
    }
    const B = A.big, small = A.small;
    // two boats drawn up; one of them puts out
    const out = s.track('putOut', n === 3 && v > 1 ? 1 : 0, 4), bx = Math.round(lerp(170, 206, out)), by = Math.round(lerp(202, 228, out) + Math.sin(t * 1.1));
    const boat = (L, x, y, inside) => { f.layer(L.back, 1, { x: x - L.w / 2, y: y - L.deck }); if (inside) inside(); f.layer(L.front, 1, { x: x - L.w / 2, y: y - L.deck }); for (let q = 0; q < 3; q++) for (let a = -L.w * 0.4; a < L.w * 0.4; a += 2) if (h2(Math.floor(a), q + Math.floor(t * 2)) > 0.5) P.rect(x + a, y + L.w * 0.16 + q * 3, 2, 1, 0xe8fcf4); };
    const cast = {};
    if (last) {
      const X = [330, 306, 286, 264, 246], heap = (cx, cy) => () => { for (let i = 0; i < 70; i++) { const x = cx - 30 + h2(i, 5321) * 58, y = cy - 11 + h2(i, 5322) * 9; P.rect(x, y, 4, 2, h2(i, 5323) > 0.5 ? 0xf8ffff : 0xa8c4d0); if (Math.sin(t * 3 + i) > 0.95) P.glow(x, y, [1, 1, 0.96], 1.3); } };
      boat(small, 120, 194, heap(120, 194)); boat(small, 196, 188, heap(196, 188));
      ['jesus', 'peter', 'andrew', 'james', 'john'].forEach((who, i) => { cast[`go${who}`] = { person: who, scale: 1.2, x: v < 0.3 ? 236 - i * 14 : X[i] + 40, y: Math.round(SHORE(X[i] + 20)) - (i % 2 ? 1 : 4), dir: 1, look: 'ahead' }; });
      f.light(330, 160, 60, 0.6, 1);
    } else {
      boat(small, 296, 200);
      const jx = Math.round(bx + 8), jy = by - 1, sit = n === 3 && v > 3.4;
      boat(B, bx, by, () => { if (n === 3) { D.person(D.scaled(P, bx - 26, jy, 1.5), bx - 26, jy, { who: 'peter', dir: 1, hand: [8, -12 - (Math.sin(t * 2.2) > 0 && out < 1 ? 2 : 0)], blink: t % 4 < 0.1 }); D.person(D.scaled(P, jx, jy, 1.5), jx, jy, { who: 'jesus', dir: 1, pose: sit ? 'sit' : 'stand', hand: sit ? [8, -13 - (Math.sin(t * 1.4) > 0 ? 1 : 0)] : null, blink: (t + 1) % 4 < 0.1 }); } });
      if (n === 3) f.light(jx, jy - 24, 70, 0.7, 1);
      if (n <= 2) cast.shoreJ = { person: 'jesus', scale: 1.4, x: 240, y: 163, dir: n === 2 ? -1 : 1, hand: n === 1 ? [7, -15] : null }, f.light(240, 146, 50, 0.8, 1);
      if (n <= 2) ['peter', 'andrew', 'james', 'john'].forEach((who, i) => { const x = [142, 160, 322, 340][i], up = Math.sin(t * 2 + i * 2) > 0 ? 2 : 0; cast[`wash${who}`] = { person: who, scale: 1.4, x, y: 204 + (i % 2) * 5, dir: i < 2 ? 1 : -1, pose: 'work', look: 'down' }; for (let q = 0; q < 20; q++) P.line(x + (i < 2 ? 8 : -8) + (q % 5) * 2 - 4, 198 + Math.floor(q / 5) * 3 - up, x + (i < 2 ? 10 : -6) + (q % 5) * 2 - 4, 201 + Math.floor(q / 5) * 3 - up, 0xd8b488, 1); if (n === 2) f.light(x, 190, 34, 0.5, 1); });
    }
    D.drawCast(f, s, A.mem, cast, { shoreJ: 240, washpeter: 142, washandrew: 160, washjames: 322, washjohn: 340, gojesus: 236, gopeter: 222, goandrew: 208, gojames: 194, gojohn: 180 }, { fade: 0.7, walk: () => ({ pace: 24, max: 7 }) });
  }

  // ---------------------------------------------------------------- the lake cut open
  const FACE = 96;
  function paintDeep(k) {
    const L = k.layer(480, 180), far = k.layer(560, 60), S = [0xc4f8e4, 0x7ce0d0, 0x44b4bc, 0x2c88a4, 0x205c88, 0x183c68, 0x10244c, 0x0a1430];
    D.paintRange(far, { ridge: (x) => 30 + Math.sin(x / 40) * 8 + Math.sin(x / 17) * 2, cols: [0xccdcdc, 0xa0bcc8, 0x7c9cb4, 0x6484a0], grain: 26, seed: 5401 });
    fill(L, 0, 0, 480, 180, (x, y) => {
      const ray = Math.sin((x - y * 0.5) / 23) + Math.sin((x - y * 0.5) / 9 + 2) * 0.5, floor = 158 + 9 * Math.sin(x / 47) + 5 * Math.sin(x / 13);
      if (y > floor) return pick([0x3c7488, 0x2c5470, 0x1c3858, 0x122444], 0.5 + (y - floor) / 7 + (vnoise(x / 6, y / 3, 5402) - 0.5) * 1.8, x, y);
      return pick(S, y / 23 - (ray > 0.7 ? (ray - 0.7) * 1.5 * (1 - y / 170) : 0) + (vnoise(x / 40, y / 14, 5403) - 0.5) * 0.7 + Math.abs(x - 240) / 380, x, y);
    });
    for (let i = 0; i < 46; i++) { const x = h2(i, 5404) * 480, base = 164, tall = 12 + h2(i, 5405) * 34; for (let q = 0; q < tall; q++) L.rect(x + Math.sin(q / 7 + i) * 3, base - q, 2, 1, q > tall * 0.6 ? 0x4c9c84 : 0x2c6470); }
    return { L, far };
  }
  function fish(P, x, y, dir, z, k, wag) {
    x = Math.round(x); y = Math.round(y); const c = k > 0.7 ? [0xf8ffff, 0xc4e4ec, 0x7ca8c0] : k > 0.35 ? [0xc0e8ec, 0x84b8cc, 0x5080a0] : [0x6ca8bc, 0x487c9c, 0x305c80], l = 5 * z;
    for (let i = -l; i <= l; i++) { const h = Math.max(0.5, (1 - (i / l) ** 2) * 1.9 * z); for (let j = -h; j <= h; j++) P.put(x + i * dir, y + j, j < -h * 0.3 ? c[2] : j < h * 0.4 ? c[1] : c[0]); }
    for (let i = 0; i < 2.4 * z; i++) for (let j = -i * 0.8; j <= i * 0.8; j++) P.put(x - (l + i) * dir, y + j + wag * i * 0.4, c[1]);
    P.put(x + (l - 2 * z) * dir, y - 1, 0x183048);
  }
  function deep(f, s, A, t, v, n) {
    const O = A.deep, P = f.at(1), X = 200, laden = s.track('laden', n === 7 && v > 2.4 ? 1 : n === 6 ? 0.35 : 0, 4), bob = Math.sin(t * 1.1);
    f.camera(0); D.shine(f, 396, 44, { r: 11, halo: 140 }); f.layer(O.far, 0.05, { x: -40, y: 58 }); D.flock(P, t, 4, 40, 0x7c94a4);
    const B = A.big, crew = (cx, y, list) => list.forEach(([who, dx, o]) => { D.person(D.scaled(P, cx + dx, y, 1.4), cx + dx, y, { who, blink: (t + dx) % 4 < 0.1, ...o }); });
    const y1 = Math.round(FACE - 6 + bob + laden * 6), haul = n === 6 || n === 7 ? (Math.sin(t * 3) > 0 ? 1 : 0) : 0;
    f.layer(O.L, 1, { y: FACE });
    f.layer(B.back, 1, { x: X - B.w / 2, y: y1 - B.deck });
    crew(X, y1 - 1, [['jesus', -30, { dir: 1, hand: n === 4 ? [9, -13] : null }], ['peter', 14, { dir: n === 5 && v < 2.6 ? -1 : 1, hand: n === 5 && v < 2.6 ? [6, -15] : n === 7 && v < 3 ? [7, -22] : [8, -9 + haul], look: n >= 5 ? 'down' : 'ahead' }], ['andrew', 34, { dir: 1, hand: [7, -9 - haul], look: 'down' }]]);
    const two = s.track('partners', n === 7 ? 1 : 0, 4); if (n === 7) { const bx = Math.round(lerp(520, 372, two)), y2 = Math.round(FACE - 6 - bob + laden * 5); f.layer(B.back, 1, { x: bx - B.w / 2, y: y2 - B.deck }); crew(bx, y2 - 1, [['james', -18, { dir: -1, hand: [8, -10 + haul], look: 'down' }], ['john', 12, { dir: -1, hand: [7, -10 - haul] }]]); if (laden > 0.3) for (let i = 0; i < 26; i++) fish(P, bx - 34 + h2(i, 5411) * 64, y2 - 3 - h2(i, 5412) * 6 * laden, i % 2 ? 1 : -1, 0.6, 1, 0); f.layer(B.front, 1, { x: bx - B.w / 2, y: y2 - B.deck }); }
    if (laden > 0.1) for (let i = 0; i < 40 * laden; i++) fish(P, X - 40 + h2(i, 5413) * 80, y1 - 2 - h2(i, 5414) * 6 * laden, i % 2 ? 1 : -1, 0.6, 1, 0);
    f.layer(B.front, 1, { x: X - B.w / 2, y: y1 - B.deck });
    for (let x = 0; x < 480; x++) { const yy = FACE + Math.round(Math.sin(x / 19 + t) + Math.sin(x / 7 - t * 1.6) * 0.6); if (n < 7 || true) P.rect(x, yy, 1, 1, 0xf8fff4); if (h2(Math.floor(x / 5), Math.floor(t * 1.5)) > 0.6) P.rect(x, yy + 2, 1, 1, 0xb4f0e0); }
    // the net: let down in 5, bellying full in 6, tearing
    const down = s.track('netDown', n === 4 ? 0 : n === 5 ? (v > 2.6 ? 1 : 0) : 1, 4), full = s.track('netFull', n >= 6 ? 1 : 0, 4), cx = 262, cy = 126 + down * 46, rx = 24 + full * 72, ry = (12 + full * 38) * Math.max(0.2, down);
    const swarm = 250;
    for (let i = 0; i < swarm; i++) {
      const a0 = h2(i, 5421) * 6.283, lane = h2(i, 5422), sp = 0.5 + h2(i, 5423) * 0.5, inN = full > lane * 1.05, turn = a0 + t * sp * (0.9 - full * 0.3);
      const RX = lerp(lerp(150, 224, lane), rx * (0.2 + lane * 0.72), inN ? full : 0), RY = lerp(20 + lane * 52, ry * (0.2 + lane * 0.72), inN ? full : 0), px = lerp(240, cx, inN ? full : 0) + Math.cos(turn) * RX, py = lerp(186, cy, inN ? full : 0) + Math.sin(turn) * RY;
      if (n === 4 && lane < 0.86) continue; if (n === 5 && (lane < 0.5 || v < 2 + lane * 3)) continue; if (py < FACE + 5 || py > 262) continue;
      fish(P, px, py, Math.sin(turn) > 0 ? -1 : 1, 0.7 + h2(i, 5424) * 0.6, inN && full > 0.5 ? 0.5 + h2(i, 5425) * 0.5 : 0.2 + (1 - (py - FACE) / 170) * 0.5 + h2(i, 5425) * 0.2, Math.sin(t * 7 + i));
    }
    if (down > 0.03) {
      const ROPE = 0xf4dcac, tear = n >= 6 ? clamp((n === 6 ? v - 3 : 9) / 2, 0, 1) : 0;
      for (const [hx, sd] of [[X + 26, -0.75], [X + 50, 0.75]]) P.line(hx, y1 - 10, cx + sd * rx, cy - ry * 0.7, ROPE, 1);
      for (let a = 0; a < 6.283; a += 0.012) { const gap = tear && a > 0.5 && a < 0.5 + tear * 0.5; if (!gap) P.put(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry * (Math.sin(a) < 0 ? 0.75 : 1), ROPE); }
      const mesh = Math.round(3 + full * 11); for (let q = -mesh; q <= mesh; q++) for (let w = -1; w <= 1; w += 0.012) { const u = q / mesh + w * 0.5, yy = w; for (const m of [u, -u]) if (m * m + yy * yy < 0.97 && !(tear && m > 0.55 && yy > 0.35)) P.put(cx + m * rx + Math.sin(t * 1.4 + yy * 3) * 1.5, cy + yy * ry * (yy < 0 ? 0.75 : 1), 0xb89c84); }
      if (tear) for (let i = 0; i < 9; i++) { const u = D.mod(t * 0.3 + i / 9, 1); fish(P, cx + rx * 0.7 + u * 90, cy + ry * 0.6 + Math.sin(u * 6 + i) * 9 + u * 14, 1, 0.9, 0.9, Math.sin(t * 8 + i)); }
    }
    f.light(X - 20, y1 - 24, 80, 0.5, 1); f.light(cx, cy, 110, full * 0.55, 1);
  }

  // ---------------------------------------------------------------- on deck, among the fish
  function paintDeck(k) {
    const back = k.layer(480, 270), front = k.layer(480, 90), far = k.layer(560, 70), WOOD = [0xf0c490, 0xc89464, 0x9c6c4c, 0x744c40, 0x4c3434, 0x34242c];
    D.paintRange(far, { ridge: (x) => 40 - 16 * Math.exp(-(((x - 420) / 80) ** 2)) + Math.sin(x / 31) * 5, cols: [0xe8c8b0, 0xc09ca0, 0x947c98, 0x74648c], grain: 28, seed: 5501 });
    // mast, a furled sail along its yard, ropes: dark against the sun
    fill(back, 96, 0, 106, 230, (x, y) => pick(WOOD, 1.2 + (x - 96) / 3.4 + (vnoise(x / 2, y / 14, 5502) - 0.5) * 1.2, x, y));
    fill(back, 0, 18, 300, 60, (x, y) => { const mid = 40 - (x - 100) * 0.09 + 3 * Math.sin(x / 15), h = 8 + 3 * Math.sin(x / 13) + (vnoise(x / 8, 1, 5503) - 0.5) * 4, d = (y - mid) / h; if (Math.abs(d) > 1) return Math.abs(y - mid + h + 2) < 2 ? 0x744c40 : null; return pick([0xfffae4, 0xf4dcb8, 0xd4b098, 0xa88484, 0x7c6474], 1.2 + d * 1.6 + (D.mod(x, 26) < 3 ? 1.4 : 0) + Math.sin(x / 5 + d * 2) * 0.3, x, y); });
    for (const [x0, x1] of [[100, -20], [102, 330]]) back.line(x0, 4, x1, 214, 0x5c4040, 1);
    const RAIL = (x) => 40 - 30 * Math.abs((x - 240) / 250) ** 2.6;
    fill(front, 0, 0, 480, 90, (x, y) => { const r = RAIL(x), d = y - r; if (d < 0) return null; return pick(WOOD, (d < 3 ? 0 : d < 5 ? 2.6 : 1.4) + (D.mod(d, 14) < 1.5 ? 1.6 : D.mod(d, 14) < 3 ? -0.4 : 0) + (vnoise(x / 26, d / 2, 5504) - 0.5) * 1.6 + d / 60, x, y); });
    return { back, front, far };
  }
  function deck(f, s, A, t, v, n) {
    const K = A.deck, P = f.at(1), two = { scale: 2 }, sway = Math.round(Math.sin(t * 0.8) * 2), cast = {};
    f.camera(0); D.shine(f, 300, 108, { r: 18, halo: 230, cols: [0xfff8d0, 0xffd880] }); f.layer(K.far, 0.05, { x: -40, y: 96 });
    D.drawSea(f, t, 152, [0xfffce0, 0xf8d49c, 0xc89c90, 0x7c749c], 0.5);
    for (let y = 154; y < 236; y++) { const w = 8 + (y - 152) * 0.8; for (let x = -w; x < w; x++) if (vnoise((x + 200) / 6, y / 1.2 - t * 1.3, 5510) > 0.54) P.glow(300 + x, y, [1, 0.92, 0.62], 1); }
    f.layer(K.back, 1, { y: sway });
    const J = 226, pet = n === 8 ? (v < 0.3 ? 330 : 276) : 276;
    cast.djesus = { ...two, person: 'jesus', x: J, y: 236 + sway, dir: 1, look: 'down', hand: n === 10 ? [9, -12] : n === 8 && v > 3 ? [6, -11] : null };
    cast.dpeter = { ...two, person: 'peter', x: pet, y: 238 + sway, dir: -1, pose: n === 8 && v < 1.4 ? 'stand' : 'kneel', look: n === 8 ? 'down' : n === 10 ? 'up' : 'down', hand: n === 8 && v > 1.4 ? [9, -6] : n === 10 ? [6, -14] : [5, -12] };
    cast.dandrew = { ...two, person: 'andrew', x: 146, y: 236 + sway, dir: 1, hand: n === 9 ? [4, -20] : null, look: n === 9 ? 'down' : 'ahead' };
    cast.djames = { ...two, person: 'james', x: 344, y: 236 + sway, dir: -1, hand: n === 9 && v > 1 ? [8, -18] : n === 10 && v > 2 ? [4, -14] : null, look: n === 9 ? 'down' : 'ahead' };
    cast.djohn = { ...two, person: 'john', x: 384, y: 236 + sway, dir: -1, look: n === 9 ? 'down' : 'ahead', hand: n === 9 && v > 2 ? [4, -20] : null };
    f.light(J, 208, 90, n === 10 ? 0.7 : 0.45, 1);
    D.drawCast(f, s, A.mem, cast, { djesus: J, dpeter: 330, dandrew: 146, djames: 344, djohn: 384 }, { fade: 0.6, wind: 0.6 });
    // silver up to their knees
    for (let i = 0; i < 330; i++) { const x = 20 + h2(i, 5521) * 440, lift = 12 * Math.sin((x - 20) / 440 * 3.14), y = 236 - lift * 0.4 + h2(i, 5522) * 16 + sway, flip = Math.sin(t * 5 + i * 3.1) > 0.965; fish(P, x, y - (flip ? 5 : 0), h2(i, 5523) > 0.5 ? 1 : -1, 1 + h2(i, 5524) * 0.6, 0.4 + h2(i, 5525) * 0.6, flip ? 2 : 0); if (Math.sin(t * 2 + i * 1.7) > 0.985) P.glow(x, y - 1, [1, 1, 0.9], 1.4); }
    f.layer(K.front, 1, { y: 206 + sway });
  }

  // ---------------------------------------------------------------- the covered street
  const NEST = []; for (let i = 0; i < 8; i++) NEST.push(0.76 ** i);
  function paintStreet(k) {
    const L = k.layer(480, 270), C = [0xfff4cc, 0xfcd89c, 0xe8b078, 0xc08060, 0x945c54, 0x6c4450, 0x4c3044, 0x302038], CX = 244, VY = 172;
    fill(L, 0, 0, 480, 270, (x, y) => {
      const dx = x - CX; let i = -1;
      for (let q = 0; q < 8; q++) { const z = NEST[q], w = 206 * z, sp = VY - 62 * z, d = y < sp ? Math.hypot(dx / w, (y - sp) / (112 * z)) : Math.abs(dx) / w; if (d < 1) i = q; else break; }
      const floorAt = VY + 86 * NEST[Math.max(0, i)];
      if (i === 7 && y < VY + 86 * NEST[7]) return null;
      if (y > VY + 6) { // the paving, with a bar of day across it under every opening in the vaults
        const p = (y - VY) / 86, zi = Math.log(Math.min(1.14, p)) / Math.log(0.76); if (Math.abs(dx) < 206 * p) { const bar = D.mod(zi + 0.18 - dx / p * 0.0009, 1), lit = bar > 0.5 && bar < 0.86; return pick(C, (lit ? 0.6 : 4.2) - clamp((zi - 3) / 4, 0, 1) * 1.6 + (h2(Math.floor(dx / p / 27 + (Math.floor(zi * 5) % 2) / 2), Math.floor(zi * 5)) - 0.5) * 0.9 + (D.mod(dx / p / 27 + (Math.floor(zi * 5) % 2) / 2, 1) < 0.04 || D.mod(zi * 5, 1) < 0.08 ? 0.8 : 0), x, y); } }
      const z = i < 0 ? 1.32 : NEST[i], w = 206 * z, side = dx / w, out = i % 2 === 0 ? 0 : 1, ang = Math.atan2(y - (VY - 62 * z), dx), ring = Math.hypot(dx / w, Math.min(0, y - (VY - 62 * z)) / (112 * z));
      return pick(C, 4.6 - clamp(i, 0, 7) * 0.42 + out * -1.1 + side * -0.9 + (h2(Math.floor((y < VY - 62 * z ? ang * 9 : y / (15 * z))), i + 9) - 0.5) * 0.9 + (D.mod(y < VY - 62 * z ? ang * 9 : y / (15 * z), 1) < 0.08 ? 0.7 : 0) + (ring > 0.94 ? 0 : ring < 0.79 ? -1.5 : 0) + (vnoise(x / 6, y / 5, 5601) - 0.5) * 0.8 + (y < 60 ? (60 - y) / 60 : 0), x, y);
    });
    return L;
  }
  function street(f, s, A, t, v, n) {
    const P = f.at(1), two = { scale: 2 }, cast = {}, X = 262;
    f.camera(0); D.overcast(f); f.layer(A.street, 1); f.light(244, 168, 60, 0.9, 1); f.light(244, 232, 120, 0.75, 1);
    const healed = n >= 14 || (n === 13 && v > 2);
    cast.sjesus = { ...two, person: 'jesus', x: n === 12 && v < 0.3 ? 170 : n === 15 ? 236 : 206, y: 240, dir: 1, look: n === 12 || (n === 13 && v < 3) ? 'down' : 'ahead', hand: n === 13 ? [9, -11] : n === 14 ? [8, -17] : n === 15 ? [8, -14] : null };
    if (!healed) cast.draughtLeper = { ...two, x: n === 12 && v < 0.3 ? 330 : 244, y: 242, dir: -1, pose: n === 12 && v < 2.6 ? 'stand' : 'kneel', look: 'down', hand: n === 12 && v < 2.6 ? [6, -16] : [9, -4] };
    else if (n <= 14) cast.draughtCleansed = { ...two, x: 246, y: n === 14 && v > 2.6 ? 0 : 242, dir: n === 14 && v > 2.4 ? 1 : -1, look: n === 13 ? 'down' : 'ahead', smile: true, hand: n === 13 ? [7, -13] : null };
    if (cast.draughtCleansed) { const off = n === 14 && v > 2.6; const [cx, cy] = s.track('sentOff', off ? [254, 186] : [246, 242], 5); delete cast.draughtCleansed; const z = Math.max(0.5, Math.round((cy - 172) / 35 * 4) / 4), going = off && cy > 187; if (z >= 1) D.person(D.scaled(f.at(1), Math.round(cx), Math.round(cy), z), Math.round(cx), Math.round(cy), { who: 'draughtCleansed', dir: off ? 1 : -1, pose: going ? 'walk' : 'stand', frame: t * 4, look: n === 13 ? 'down' : 'ahead', smile: true, hand: n === 13 ? [7, -13] : null }); else { P.rect(cx - 1, cy - 14, 3, 14, 0xc4bcc0); P.rect(cx - 1, cy - 18, 3, 4, 0x9c7058); } f.light(cx, cy - 20 * z, 50, 0.8, 1); }
    const press = n === 15;
    D.drawCrowd(f, s, A.mem, 'lane', 16, (i) => { const left = i % 2 === 0, y = [226, 226, 236, 234, 250, 248, 214, 214, 204, 204, 262, 260, 220, 220, 242, 242][i], p = (y - 172) / 86, near = press ? (0.34 + h2(i, 5611) * 0.5) : (0.74 + h2(i, 5611) * 0.18), x = Math.round(244 + (left ? -1 : 1) * 206 * p * near); if (press && Math.abs(x - 236) < 24) return { x: x + (left ? -26 : 34), y, scale: Math.round(p * 2.4 * 4) / 4, dir: left ? 1 : -1 }; return { x, y, scale: Math.max(1, Math.round(p * 2.4 * 4) / 4), dir: left ? 1 : -1, hand: press ? (i % 3 === 0 ? [8, -15] : null) : n === 12 && v > 1 && i % 3 === 0 ? [4, -19] : null }; }, { dur: 2.4 });
    D.drawCast(f, s, A.mem, cast, { sjesus: 170, draughtLeper: 330 }, { fade: 0.8, walk: () => ({ pace: 34, max: 3 }) });
    A.touch = n === 13 ? clamp(v - 1, 0, 1) : 0; if (A.touch) f.light(236, 222, 70, A.touch, 1);
  }

  // ---------------------------------------------------------------- the ridge before the moon
  const BARE = (x) => 214 + 16 * Math.sin((x - 60) / 88) - 26 * Math.exp(-(((x - 250) / 60) ** 2)) + Math.sin(x / 13) * 1.2;
  function paintRidge(k) { const L = k.layer(560, 110); D.paintLand(L, { top: 170, line: (x) => BARE(x - 40), bottom: 280, seed: 5701, cols: [0xa8c0d0, 0x64809c, 0x3c5478, 0x263858, 0x182440], marks: [['stone', 3, [0xd4e4ec, 0x7c90ac, 0x34486c]], ['grass', 3, [0xa8c4cc, 0x54708c, 0x20304c]]] }); const m = k.layer(116, 116); fill(m, 0, 0, 116, 116, (x, y) => { const d = Math.hypot(x - 58, y - 58) / 54; if (d > 1) return null; const sea = vnoise(x / 17, y / 15, 5702) * 0.7 + vnoise(x / 6, y / 6, 5703) * 0.3; const c = pick([0xfffff0, 0xf4f4e4, 0xdce4e0, 0xb8c8d0], (sea > 0.52 ? 1.7 : 0.3) + d * d * 0.7 + (sea - 0.5), x, y); m.glow(x, y, D.rgb(c), 0.95); return null; }); return { L, m, thorn: D.paintPlant(k, 'thorn', 5704, 1.1, [0x7c98a8, 0x4c647c, 0x2c4058, 0x182840]) }; }
  function ridge(f, s, A, t, v) {
    const R = A.ridge, y = Math.round(BARE(250) + 4);
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 0.8);
    f.layer(R.m, 0, { x: 196, y: Math.round(s.track('moonUp', v < 0.3 ? 128 : 92, 9)) });
    f.layer(R.L, 1, { x: -40, y: 170 }); D.place(f, R.thorn, 128, BARE(128) + 6); D.place(f, R.thorn, 404, BARE(404) + 8);
    D.person(D.scaled(f.at(1), 250, y, 1.4), 250, y, { who: 'jesus', dir: 1, pose: 'kneel', look: 'up', hand: [6, -16], wind: Math.sin(t) });
    f.warmColor = [0.8, 0.9, 1]; f.light(250, y - 14, 60, 0.8, 1);
    D.windGrass(f.at(1), t, [0, 480, 226, 268], [0x8cb0c0, 0x34506c], { count: 70, seed: 5705 });
  }

  // ---------------------------------------------------------------- the house, cut from sky to floor
  const ROOFTOP = 96, HOLE = [206, 276], GROUND = 240, WALLX = 392;
  function paintHouse(k) {
    const L = k.layer(480, 270), far = k.layer(560, 80), B = [0xf4dcb8, 0xd0a888, 0xa47c70, 0x7c5a60, 0x584250, 0x3c2e40, 0x281f30], plug = k.layer(80, 26);
    D.paintRange(far, { ridge: (x) => 40 - 20 * Math.exp(-(((x - 150) / 90) ** 2)) + Math.sin(x / 26) * 3, cols: [0xc8dcd8, 0x9cbcc4, 0x7c9cb0, 0x6484a0], grain: 28, seed: 5801 });
    const roofTone = (x, y) => (y < ROOFTOP + 4 ? 0.3 + (vnoise(x / 9, 1, 5802) - 0.5) : y < ROOFTOP + 9 ? 1.6 : D.mod(y, 3) < 1 || h2(Math.floor(x / 3), Math.floor(y / 3)) > 0.7 ? 4.2 : 3.2);
    fill(L, 0, 0, 480, 270, (x, y) => {
      if (y < ROOFTOP) { if (x < 14 || (x > WALLX - 12 && x < WALLX + 4)) return y > ROOFTOP - 14 ? pick(B, 0.7 + stone(x, y, 7, 14, 5803) * 0.8, x, y) : null; return null; }
      if (x > WALLX) { // outside, at the side of the house: steps to the roof
        const st = Math.floor((x - WALLX) / 11), top = ROOFTOP + 4 + st * 16; if (y >= top && y < GROUND + 4) return pick(B, (y - top < 2 ? 0 : x - WALLX - st * 11 > 8 ? 2.6 : 1.4) + stone(x, y, 11, 20, 5804) * 0.7, x, y); if (y >= GROUND) return pick([0xf4e0b0, 0xd8b88c, 0xb0907c], 0.5 + (y - GROUND) / 14 + (vnoise(x / 8, y / 3, 5805) - 0.5), x, y); const g = 142 + 7 * Math.sin(x / 22); return y > g ? pick([0xe8ec9c, 0xb0c870, 0x7ca054, 0x587c48], (y - g) / 40 + (vnoise(x / 8, y / 4, 5810) - 0.5) * 1.6 + 0.4, x, y) : null;
      }
      if (y < ROOFTOP + 20) { if (x > HOLE[0] && x < HOLE[1]) return null; return pick(B, roofTone(x, y), x, y); }
      if (y >= GROUND - 22 && x < WALLX - 8) { const p = (y - GROUND + 22) / 52; return pick(B, 3.4 + Math.abs(x - 241) / 170 + (vnoise(x / 18, y / 4, 5806) - 0.5) * 1.3 + p * 0.2, x, y); }
      if (x > WALLX - 12) { const door = y > 158 && y < GROUND; return door ? pick(B, 1.8, x, y) : pick(B, 1.4 + stone(x, y, 11, 12, 5807), x, y); }
      return pick(B, 3.6 + stone(x, y, 13, 24, 5808) + Math.abs(x - 241) / 260, x, y);
    });
    for (let q = 0; q < 9; q++) { const x = 20 + q * 45; if (x > HOLE[0] - 10 && x < HOLE[1] + 4) continue; fill(L, x, ROOFTOP + 14, x + 11, ROOFTOP + 26, (px, py) => { const d = Math.hypot((px - x - 5) / 5.5, (py - ROOFTOP - 20) / 5.5); return d > 1 ? null : pick([0xc89468, 0x946450, 0x644440, 0x40303a], 0.6 + d * 1.6 + (d < 0.4 ? 0.8 : 0), px, py); }); }
    fill(plug, 0, 0, 80, 20, (x, y) => (x < HOLE[1] - HOLE[0] + 1 ? pick(B, roofTone(x + HOLE[0], y + ROOFTOP), x, y) : null));
    return { L, far, plug, palm: D.paintPlant(k, 'date', 5809, 1, [0xd4dc88, 0x9cb060, 0x688450, 0x486044]) };
  }
  const MAT = (Q, x, y) => { Q.rect(x - 9, y - 5, 18, 7, 0xd86c54); Q.rect(x - 9, y - 5, 18, 2, 0xf49878); Q.rect(x - 9, y + 1, 18, 1, 0x8c3c40); Q.ellipse(x + 9, y - 2, 3, 3.5, 0xf4c098); };
  function house(f, s, A, t, v, n) {
    const H = A.house, P = f.at(1), two = { scale: 2 }, cast = {}, X = 176, open = s.track('dug', n >= 19 ? 1 : 0, n === 19 ? 2.4 : 0.5);
    f.camera(0); D.shine(f, 330, 34, { r: 11, halo: 140 }); f.layer(H.far, 0.05, { x: -40, y: 44 }); D.drift(f, t, A.cloud, 0.06, 1.5, { x: -60, y: 18 });
    D.place(f, H.palm, 462, 242); f.layer(H.L, 1);
    if (open < 0.98) f.layer(H.plug, 1, { x: HOLE[0], y: ROOFTOP, reveal: 1 - open });
    if (open > 0.02) { for (let y = ROOFTOP; y < ROOFTOP + 20; y++) for (let x = HOLE[0] + 1; x < HOLE[1]; x++) if (open > bayer(x, y)) P.glow(x, y, [0.8, 0.92, 0.94], 1); f.light(241, 190, 170, open * 1.05, 1); }
    A.beam = open;
    const lamp1 = 1 - open * 0.7; D.luke.lamp(f, P, t, 60, 176, lamp1, 130); P.rect(52, 176, 16, 3, 0x946450); D.luke.lamp(f, P, t + 3, 350, 170, lamp1 * 0.8, 100); P.rect(342, 170, 16, 3, 0x946450);
    f.light(X, 206, 70, 0.6, 1);
    // the four, outside and then on the roof
    const TILE = ['jabal', 'shem', 'japheth', 'gideon'];
    if (n === 18 || n === 19) {
      const c = n === 18 ? clamp(v / 5, 0, 1) : 1, dig = n === 19 && v < 2.6;
      if (n === 18) { const bx = Math.round(lerp(500, 424, D.smooth(c))), by = 246; for (const [dx, dy] of [[-22, 0], [22, 2]]) D.person(D.scaled(P, bx + dx, by + dy, 1.6), bx + dx, by + dy, { who: TILE[dx > 0 ? 1 : 0], figure: 'crowd', dir: -1, pose: c < 1 ? 'walk' : 'stand', frame: t * 4 + dx, look: v > 5.4 ? 'up' : 'ahead', hand: [6, -12] }); P.rect(bx - 24, by - 21, 48, 3, 0xb06c50); D.person(D.scaled(f.at(1), bx, by - 21, 1.5), bx, by - 21, { who: 'draughtPalsied', dir: 1, pose: 'lie' }); f.light(bx, 222, 60, 0.6, 1); }
    }
    if (n >= 19) TILE.forEach((who, i) => { const x = [186, 200, 284, 298][i], y = ROOFTOP + (i % 3 ? 1 : 0), dig = n === 19 && v < 2.6, pull = n === 19 && v >= 2.6; D.person(D.scaled(P, x, y, 1.4), x, y, { who, figure: 'crowd', dir: i < 2 ? 1 : -1, pose: dig ? 'work' : 'stand', frame: t * 5 + i, look: 'down', hand: dig ? null : pull ? [8, -11 + (Math.sin(t * 4 + i) > 0 ? 1 : 0)] : n >= 25 ? [7, -21] : [7, -10], blink: (t + i) % 4 < 0.1 }); });
    const low = n === 19 ? D.smooth(clamp((v - 2.6) / 4.4, 0, 1)) : 1, my = Math.round(lerp(110, 230, low)), risen = n >= 25 || (n === 24 && v > 3.4);
    if ((n === 19 && v > 2.6) || (n >= 20 && !risen)) { P.rect(212, my - 1, 58, 4, 0xd86c54); P.rect(212, my + 2, 58, 1, 0x8c3c40); if (n === 19) for (const [a, b] of [[214, 202], [268, 282]]) P.line(b, ROOFTOP - 12, a, my, 0xf4dcac, 1); D.person(D.scaled(P, 241, my, 2), 241, my, { who: 'draughtPalsied', dir: -1, pose: 'lie', blink: t % 4 < 0.1 }); }
    if (n === 19) for (let i = 0; i < 16; i++) { const u = D.mod(h2(i, 5821) + t * 0.6, 1); if (v < 4) P.rect(HOLE[0] + 4 + h2(i, 5822) * 60, ROOFTOP + 20 + u * u * 120, 2, 1, 0xd0a888); }
    cast.hjesus = { ...two, person: 'jesus', x: X, y: 240, dir: 1, look: n === 19 ? 'up' : n === 20 || n === 24 ? 'down' : 'ahead', hand: n === 17 ? [7, -15 - (Math.sin(v * 1.4) > 0 ? 1 : 0)] : n === 20 ? [9, -11] : n === 23 ? [8, -18] : n === 24 ? [9, v > 2.4 ? -19 : -12] : null };
    if (n === 22) cast.hjesus.dir = 1, cast.hjesus.hand = [7, -14];
    if (risen) cast.walker = { ...two, person: 'draughtPalsied', x: n === 25 && v > 1.6 ? 372 : n === 26 ? 372 : 244, y: 242, dir: n === 25 && v > 1.6 ? 1 : -1, look: n === 24 ? 'down' : 'up', smile: true, ...(n === 25 ? { held: MAT, hand: [6, -13] } : { hand: n === 24 ? [6, -14] : null }) };
    if (n === 26) delete cast.walker;
    if (cast.walker) f.light(cast.walker.x, 214, 60, 0.6, 1);
    ['draughtScribeA', 'draughtScribeB', 'draughtScribeC'].forEach((key, i) => { cast[key] = { ...two, turban: WHITE, x: [304, 330, 354][i], y: [236, 244, 236][i], dir: n === 21 && i === 1 ? 1 : n === 21 && i === 0 && v > 1.6 ? 1 : -1, pose: n < 25 ? 'sit' : 'stand', hand: n === 21 ? [6, -15] : n === 26 ? [4, -20] : null, look: n === 25 ? 'down' : n === 26 ? 'up' : 'ahead' }; });
    D.drawCrowd(f, s, A.mem, 'packed', 17, (i) => { const x = [24, 44, 66, 88, 110, 132, 34, 58, 82, 106, 128, 150, 20, 48, 74, 98, 122][i], y = [226, 230, 226, 232, 228, 226, 240, 244, 240, 246, 242, 230, 258, 260, 256, 260, 256][i]; return { x, y, scale: 2, dir: 1, look: n === 19 ? 'up' : 'ahead', hand: n === 26 ? (i % 2 ? [7, -21] : [4, -19]) : n === 25 && i % 4 === 0 ? [7, -17] : null }; }, { dur: 2 });
    if (n === 17) D.drawCrowd(f, s, A.mem, 'doorway', 5, (i) => ({ x: [400, 414, 428, 446, 460][i] , y: [244, 254, 242, 256, 246][i], scale: 1.8, dir: -1, look: 'ahead' }), {});
    D.drawCast(f, s, A.mem, cast, { hjesus: X, walker: 244, draughtScribeA: 304, draughtScribeB: 330, draughtScribeC: 354 }, { fade: 0.7, walk: () => ({ pace: 36, max: 4 }) });
  }

  D.scene({
    id: 'draught',
    textArea: 'top',
    verses: {
      '5:1': 'Early light in a cove like a green bowl. People press down it from every side toward one man at the water’s edge.',
      '5:2': 'He turns to two boats, and the fishermen washing their nets.',
      '5:3': 'He sits in Simon’s boat, a little way out, and teaches the whole hillside.',
      '5:4': 'The lake, cut open: a boat on the surface, and the deep under it nearly empty. Jesus points down.',
      '5:5': 'Simon shakes his head; and then he lets down the net.',
      '5:6': 'Fish wheel in out of the dark, hundreds of them, until the net bellies and begins to tear.',
      '5:7': 'They wave to the other boat. It comes, and both are filled till the water is at the gunwales.',
      '5:8': 'On the deck, in silver to the knees, Simon goes down before Jesus.',
      '5:9': 'The others stand and stare at the fish.',
      '5:10': 'Jesus holds out a hand to him, and he looks up.',
      '5:11': 'The boats lie on the shore with all that silver in them, and four men walk away after him.',
      '5:12': 'A covered street, arch inside arch. A man white with leprosy comes, and people shrink to the walls; he falls on his knees in a bar of sun.',
      '5:13': 'Jesus touches him. The whiteness is gone.',
      '5:14': 'He sends him on, and the man goes off down the street, small and quick, toward the light.',
      '5:15': 'The street fills with people, reaching out to him.',
      '5:16': 'Alone, on a bare ridge, he kneels before a rising moon.',
      '5:17': 'A house packed to the walls, with teachers of the law sitting by. He speaks by lamplight.',
      '5:18': 'Outside, two men carry a third on a mat, and look up at the steps to the roof.',
      '5:19': 'Overhead they dig through the ceiling. Daylight falls in, and the man comes down on ropes.',
      '5:20': 'Jesus bends to him, and forgives him.',
      '5:21': 'The scribes turn to one another.',
      '5:22': 'He looks across at them.',
      '5:23': 'He lifts his hand: which is easier to say?',
      '5:24': 'He raises it, and the man gets to his feet.',
      '5:25': 'He rolls his mat under his arm and walks out through the door.',
      '5:26': 'Hands go up all over the room, and on the roof as well.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 5901, [0xffffff, 0xfcf4ec, 0xe4e4e8, 0xc4d0dc], 0.35);
      return { mem: {}, cloud, cove: paintCove(k), deep: paintDeep(k), deck: paintDeck(k), street: paintStreet(k), ridge: paintRidge(k), house: paintHouse(k), big: D.paintBoat(k, 116, false), small: D.paintBoat(k, 84, false), stars: D.makeStars(190, 520, 170) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { cove: 160, deep: 96, deck: 152, street: 172, ridge: 214, house: 90 }[where], 2);
      f.haze = 0.09; f.wash = 0.45;
      ({ cove, deep, deck, street, ridge, house })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'deep') for (let i = 0; i < 40; i++) { const u = D.mod(h2(i, 5911) + t * 0.06, 1); f.blend(h2(i, 5912) * 480 + Math.sin(t + i) * 5, 262 - u * 162, 0xc8fcf0, 0.7); }
      if (A.where === 'street') for (let q = 0; q < 2; q++) D.shaft(f, t, [244, 250][q], [250, 208][q], [0.6, 0.45][q], { spread: [78, 44][q], lean: 26, color: 0xfff0c0 });
      if (A.where === 'house' && A.beam > 0.02) D.shaft(f, t, 241, 244, A.beam * 0.85, { spread: 48, lean: 0, color: 0xfff8dc });
      if (A.where === 'cove' && n <= 2) D.haze(f, t, 150, 200, 0xffffff, 0.2, 2);
    },
  });
})(globalThis.Diorama);
