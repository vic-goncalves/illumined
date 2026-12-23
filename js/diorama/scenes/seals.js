// Revelation 6-7. Four horsemen as big as weather, crossing the sky one after another over a small dark land, each with his own colour
// of light. The souls under an altar like a tower. The black sun and the sky rolled up like a scroll, seen from among the rocks.
// The whole earth, with an angel holding back a wind at each corner; the twelve tribes sealed, light by light; and a multitude in
// white past counting, brought at last to springs of water. Its own: the riders, and the sky being rolled away.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, mixc, smooth } = D, R = (D.REV = D.REV || {});       // D.REV: painters shared by this book
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const WHITE = [0xffffff, 0xf4e8d4, 0xc4b4ac], CROWN = [0xfff0a0, 0xe0a040];

  // ---------------------------------------------------------------- shared: a horse in full gallop, and who sits on it
  // a limb through points [x, y, radius], round, lit from the upper left; cols light to dark; y grows downward
  R.limb = function (L, pts, C, dim, grain, soft) {
    const x0 = Math.min(...pts.map((p) => p[0] - p[2])), x1 = Math.max(...pts.map((p) => p[0] + p[2])), y0 = Math.min(...pts.map((p) => p[1] - p[2])), y1 = Math.max(...pts.map((p) => p[1] + p[2]));
    const seg = pts.slice(1).map((b, i) => { const a = pts[i], len = Math.max(0.01, Math.hypot(b[0] - a[0], b[1] - a[1])); return [a, b, len, (b[0] - a[0]) / len, (b[1] - a[1]) / len]; });
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      let best = 1, fx = 0, fy = 0, R1 = 1;
      for (const [a, b, len, dx, dy] of seg) { const q = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / len, 0, 1), r = lerp(a[2], b[2], q), ax = x - lerp(a[0], b[0], q), ay = y - lerp(a[1], b[1], q), d = Math.hypot(ax, ay) / r; if (d < best) { best = d; fx = ax / r; fy = ay / r; R1 = r; } }
      if (best >= 1) continue;
      const face = -fx * 0.45 - fy * 0.9, edge = !soft && best > 1 - 0.9 / R1 && face < 0.2 ? 0.8 : 0;
      L.put(x, y, pick(C, (dim || 0) + 1.7 - face * 1.7 + edge + (grain ? (vnoise(x / 5, y / 7, 90) - 0.5) * grain : 0), x, y));
    }
  };
  const HIND = [[[9, 14], [6, 30], [20, 46]], [[3, 17], [-9, 32], [-13, 50]], [[-6, 15], [-21, 23], [-37, 32]], [[8, 12], [-5, 23], [-13, 33]]];
  const FORE = [[[7, 9], [25, 14], [40, 24]], [[2, 13], [7, 32], [7, 50]], [[-2, 13], [-8, 30], [-22, 41]], [[4, 12], [17, 20], [8, 33]]];
  const joint = (poses, p) => { const q = D.mod(p, 1) * 4, i = Math.floor(q), u = smooth(q - i); return poses[i].map((a, j) => a.map((c, w) => lerp(c, poses[(i + 1) % 4][j][w], u))); };
  // one gallop, as `n` layers; o: h (its height), cols, mane, head ('lion'), rider { cloth, cloak, item, turban, face }
  R.steed = function (k, n, o) {
    const u = o.h / 100, frames = [];
    for (let i = 0; i < n; i++) {
      const L = k.layer(Math.round(176 * u), Math.round(176 * u)), p = i / n, rise = Math.sin(p * 6.283) * 3, C = o.cols, M = o.mane;
      const X = (x) => (x + 44) * u, Y = (y) => L.h - 2 - (y + rise + 3) * u, S = (list) => list.map(([x, y, r]) => [X(x), Y(y), Math.max(0.8, r * u)]);
      const leg = (hx, hy, poses, ph, r, dim) => {
        const J = joint(poses, ph).map(([a, b]) => [hx + a, hy - b]);
        R.limb(L, S([[hx, hy, r], [J[0][0], J[0][1], r * 0.72], [J[1][0], J[1][1], r * 0.36], [J[2][0], J[2][1], r * 0.3]]), C, dim);
        const [a, b] = J[2]; R.limb(L, S([[a, b, r * 0.34], [a + 2.4, b - 3, r * 0.42]]), M, dim);
      };
      const flow = (x, y, len, w, ang, C2, dim) => { let a = X(x), b = Y(y); for (let q = 0; q < len * u; q++) { const v = q / (len * u), t = ang + Math.sin(v * 4 + p * 6.283 + x) * 0.42 * v; a += -Math.cos(t); b += Math.sin(t); const r = w * u * Math.sin(3.14 * (0.2 + v * 0.8)); for (let j = -r; j <= r; j += 0.8) L.put(a, b + j, pick(C2, (dim || 0) + 0.7 + (j / r + 1) * 0.8 + v * 0.7, a, b + j)); } };
      leg(24, 55, HIND, p + 0.12, 9, 1.2); leg(64, 56, FORE, p + 0.6, 7, 1.2);
      for (let q = 0; q < 7; q++) flow(8, 66 - q * 0.8, 40 - q * 2, 2.6, -0.2 + q * 0.13, M, q % 2);
      R.limb(L, S([[19, 60, 14], [40, 57, 14], [62, 60, 15.5], [66, 66, 13], [75, 80, 9], [83, 92, 6.4]]), C, 0, 0.6);
      leg(20, 56, HIND, p, 10, 0.1);
      leg(65, 55, FORE, p + 0.48, 8, 0);
      if (o.head === 'lion') {
        for (let y = -17; y <= 17; y += 0.5 / u) for (let x = -17; x <= 13; x += 0.5 / u) { const a = Math.atan2(y, x), d = Math.hypot(x, y) / (15 + Math.sin(a * 13 + p * 3) * 2); if (d < 1) L.put(X(84 + x), Y(90 + y), pick(M, d * 1.7 + Math.sin(a * 19 + d * 5) * 0.6, X(x), Y(y))); }
        R.limb(L, S([[86, 92, 9.5], [95, 89, 7]]), C, -0.2); R.limb(L, S([[96, 90, 5], [101, 88, 4.4]]), C, -0.6); R.limb(L, S([[92, 83, 4], [99, 80, 3]]), C, 0.4);
        for (let a = 0; a < 5 * u; a++) L.put(X(95) + a, Y(84.6), 0x3c1420); L.ellipse(X(104), Y(91), 1.6 * u, 1.4 * u, 0x3c2024);
        L.glow(X(94), Y(95), [1, 0.7, 0.2], 1.2); L.glow(X(94) + 1, Y(95), [1, 0.7, 0.2], 1.2);
      } else {
        for (let q = 0; q < 12; q++) flow(lerp(84, 60, q / 11), lerp(100, 77, q / 11), 17, 2.2, 0.35 - q * 0.05, M, q % 2);
        R.limb(L, S([[85, 94, 6.8], [93, 87, 5], [101, 79, 3.6]]), C, -0.2); R.limb(L, S([[84, 98, 2.6], [85, 105, 0.8]]), C, 0.2);
        L.rect(X(90), Y(92), Math.max(1, 1.8 * u), Math.max(1, 1.8 * u), 0x140c14); L.put(X(90), Y(92), 0xffffff); L.rect(X(101), Y(80), Math.max(1, 1.2 * u), Math.max(1, u), 0x241820);
        if (o.rider) { const T = [0xf4d080, 0xa87038]; for (const [a, b, c, d] of [[86, 100, 91, 81], [97, 87, 92, 80], [91, 82, 58, 82]]) L.line(X(a), Y(b), X(c), Y(d), T[a > 90 ? 1 : 0], Math.max(1, Math.round(u))); }
      }
      if (o.rider) {
        const r = o.rider, B = r.cloth, K = r.cloak || B;
        for (let q = 0; q < 14; q++) flow(45 - q * 0.5, 101 - q * 1.8, 54 - q * 1.2, 5, 0.02 + q * 0.036, K, (q % 4) * 0.45);
        R.limb(L, S([[42, 75, 8], [45, 92, 8.4], [47, 100, 6.6]]), B, 0);
        R.limb(L, S([[42, 73, 7], [57, 66, 5.6], [53, 49, 3.8]]), B, 0.4); R.limb(L, S([[53, 48, 3], [58, 46, 2.4]]), M, 0.5);
        const face = r.face || [0xf4c89c, 0xc88c68, 0x8c5848];
        R.limb(L, S([[47, 106, 3], [48, 112, 6]]), face, 0); L.ellipse(X(46), Y(114), 6 * u, 5 * u, (x, y) => pick(r.hair || [0x6c4438, 0x44282c, 0x281820], 0.6 + (x - X(42)) / (6 * u) * 0.5, x, y)); R.limb(L, S([[50, 111, 4.6], [50.5, 108, 4]]), face, 0);
        L.rect(X(52), Y(112), Math.max(1, u), Math.max(1, u), r.eye || 0x201018);
        if (r.crown) for (let c = -5; c <= 5; c++) for (let j = 0; j < (Math.abs(c) % 5 === 0 || c === 0 ? 7 : 4) * u; j++) for (let w = 0; w < Math.max(1, u); w++) L.glow(X(47 + c) + w, Y(116) - j, j < u ? [0.8, 0.5, 0.2] : [1, 0.86, 0.44], 0.95);
        if (r.item) r.item(L, X, Y, S, u, B, face); else R.limb(L, S([[47, 97, 4.6], [58, 88, 3.6], [68, 86, 2.6]]), B, -0.2);
      }
      frames.push(L);
    }
    return frames;
  };
  // the frame of a gallop at time t, its hoofs' lowest point at (x, y); dir -1 needs frames flipped in setup
  R.gallop = (f, frames, t, x, y, o) => { const L = frames[Math.floor(D.mod(t, 1) * frames.length)]; f.layer(L, 1, { x: Math.round(x - L.w / 2), y: Math.round(y - L.h), ...o }); };
  const arm = (L, S, B, face, x1, y1, x2, y2) => { R.limb(L, S([[47, 97, 4.6], [x1, y1, 3.6], [x2, y2, 2.6]]), B, -0.2); R.limb(L, S([[x2, y2, 2.6], [x2 + 0.6, y2 + 0.6, 2.4]]), face, 0); };
  const ITEM = {
    bow(L, X, Y, S, u, B, face) { arm(L, S, B, face, 60, 99, 74, 101); for (let a = -1.25; a <= 1.25; a += 0.01) { const x = X(60 + Math.cos(a) * 19), y = Y(101 + Math.sin(a) * 25); for (let w = 0; w < 1.6 * u; w++) L.put(x + w, y, w < u * 0.8 ? 0xffe4a0 : 0xb07838); } L.line(X(66), Y(77.5), X(66), Y(124.5), 0xfcf4e0, 1); L.line(X(56), Y(101), X(90), Y(102), 0xfcf4e0, 1); },
    sword(L, X, Y, S, u, B, face) { arm(L, S, B, face, 58, 102, 68, 110); for (let q = 0; q < 46; q += 0.4) { const w = q < 5 ? 1.2 : q < 7 ? 5 : 2.4 * (1 - Math.max(0, (q - 36) / 10)); for (let j = -w * u; j <= w * u; j++) L.glow(X(68 + q * 0.86) + j * 0.5, Y(110 + q * 0.5) + j * 0.86, q < 5 ? [0.5, 0.3, 0.2] : q < 7 ? [0.96, 0.74, 0.34] : j < 0 ? [1, 0.96, 0.92] : [0.86, 0.66, 0.66], 0.95); } },
    scales(L, X, Y, S, u, B, face) { arm(L, S, B, face, 60, 102, 72, 110); const G = 0xf0c868; L.line(X(72), Y(110), X(72), Y(103), G, 1); L.line(X(56), Y(101), X(88), Y(105), G, Math.max(1, Math.round(1.4 * u))); for (const [x, y] of [[56, 101], [88, 105]]) { L.line(X(x), Y(y), X(x - 6), Y(y - 17), G, 1); L.line(X(x), Y(y), X(x + 6), Y(y - 17), G, 1); for (let j = 0; j < 4 * u; j++) for (let i = -(7 * u) + j * 1.2; i <= 7 * u - j * 1.2; i++) L.put(X(x) + i, Y(y - 17) + j, j < u ? 0xffe8a0 : 0xb8843c); } },
    none(L, X, Y, S, u, B, face) { arm(L, S, B, face, 60, 92, 72, 92); },
  };
  // a layer turned to face the other way, its light with it
  R.mirror = (k, L) => { const M = k.layer(L.w, L.h); for (let p = 0; p < L.w * L.h; p++) { if (!L.mask[p]) continue; const x = p % L.w, q = p - x + L.w - 1 - x; M.mask[q] = 1; for (let i = 0; i < 3; i++) { M.alb[q * 3 + i] = L.alb[p * 3 + i]; M.emis[q * 3 + i] = L.emis[p * 3 + i]; } } return M; };
  R.ITEM = ITEM;

  // ---------------------------------------------------------------- this chapter
  const PLACE = { 9: 'altar', 10: 'altar', 11: 'altar' };
  const placeOf = (c, n) => (c === 6 ? (n <= 8 ? 'riders' : PLACE[n] || 'rocks') : n <= 3 ? 'winds' : n <= 8 ? 'tribes' : n === 17 ? 'springs' : 'palms');
  const SKIES = {
    white: { cols: [0x5c78a8, 0x90a8c8, 0xc4d0dc, 0xecece4, 0xfffce8], amb: [0.88, 0.9, 1] },
    red: { cols: [0x2c0c1c, 0x641828, 0xa82c2c, 0xe45c34, 0xffa850], amb: [0.9, 0.66, 0.62] },
    black: { cols: [0x14141c, 0x24242c, 0x3c3a3c, 0x5c544c, 0x84745c], amb: [0.76, 0.72, 0.72] },
    pale: { cols: [0x1c2c2c, 0x3c5448, 0x6c8460, 0xa0b078, 0xd4d89c], amb: [0.72, 0.8, 0.68] },
    altar: { cols: [0x100c1c, 0x181428, 0x241c34, 0x342840, 0x443048], amb: [0.5, 0.46, 0.62] },
    eclipse: { cols: [0x0c0814, 0x241020, 0x4c1c28, 0x843028, 0xc05c38], amb: [0.58, 0.44, 0.5] },
    void: { cols: [0x040408, 0x080810, 0x0c0c18, 0x141424, 0x1c1c30], amb: [0.44, 0.42, 0.56] },
    wrath: { cols: [0x806058, 0xc09878, 0xecd0a0, 0xfff0c8, 0xfffcec], amb: [0.72, 0.62, 0.6] },
    calm: { cols: [0x14244c, 0x284474, 0x4c7498, 0x88a8b0, 0xd0ccb0], amb: [0.76, 0.8, 0.92] },
    east: { cols: [0x305088, 0x6488a8, 0xb4b8ac, 0xf4d494, 0xfff0b8], amb: [0.96, 0.9, 0.84] },
    tribes: { cols: [0x1c2458, 0x484480, 0x8c6c94, 0xd89c90, 0xfcd49c], amb: [0.7, 0.64, 0.78] },
    palms: { cols: [0x4888c4, 0x84b4d4, 0xc0dcd8, 0xf4f0d0, 0xfffce0], amb: [1, 0.99, 0.96] },
    tent: { cols: [0xd8a860, 0xecc47c, 0xf8dc9c, 0xfff0c0, 0xfffce0], amb: [1.02, 0.94, 0.84] },
    springs: { cols: [0x58a4cc, 0x94ccd8, 0xccecdc, 0xf4f8d8, 0xfffce4], amb: [1.02, 1.02, 0.98] },
  };
  const skyOf = (c, n) => (c === 6 ? (n <= 2 ? 'white' : n <= 4 ? 'red' : n <= 6 ? 'black' : n <= 8 ? 'pale' : n <= 11 ? 'altar' : n <= 13 ? 'eclipse' : n === 14 ? 'void' : n <= 16 ? 'eclipse' : 'wrath')
    : n === 1 || n === 3 ? 'calm' : n === 2 ? 'east' : n <= 8 ? 'tribes' : n === 15 || n === 16 ? 'tent' : n === 17 ? 'springs' : 'palms');

  // ---------------------------------------------------------------- the four horsemen
  function paintRiders(k) {
    const H = 146, HORSE = [
      { cols: [0xffffff, 0xe8ecf4, 0xb4bcd4, 0x7c88b0, 0x4c5888], mane: [0xffffff, 0xd0d8ec, 0x8c98c0], rider: { cloth: [0xfff4d0, 0xe8c88c, 0xb08c68, 0x745c58], cloak: [0xffffff, 0xd8dcec, 0xa0a8cc, 0x6c78a4], crown: 1, item: ITEM.bow } },
      { cols: [0xffa070, 0xe05040, 0xa42c34, 0x64202c, 0x38141e], mane: [0xffd070, 0xf07038, 0x8c2c28], rider: { cloth: [0xc04848, 0x7c2834, 0x481a28], item: ITEM.sword } },
      { cols: [0x74748c, 0x40405a, 0x262638, 0x14141e], mane: [0x5c5c74, 0x2c2c3e, 0x101018], rider: { cloth: [0x9c9080, 0x605850, 0x343034], item: ITEM.scales } },
      { cols: [0xf4f4c0, 0xc8d498, 0x94a480, 0x607060, 0x38483e], mane: [0xf0f4d0, 0xa8b498, 0x5c6c5c], rider: { cloth: [0x64745c, 0x3c4a40, 0x1e2822], hair: [0x3c4a40, 0x2a342e, 0x1a221e], face: [0xf0f0d0, 0xb8c0a0, 0x707c68], eye: 0x101812, item: ITEM.none } },
    ].map((o) => R.steed(k, 8, { h: H, ...o }));
    const land = k.layer(560, 70), rim = k.layer(560, 60);
    D.paintRange(rim, { ridge: D.ridge(301, 40, 16, 80, 0.4), cols: [0x8c8890, 0x646474, 0x484a5c, 0x34364a], grain: 24, seed: 301 });
    D.paintLand(land, { top: 210, line: (x) => 226 + Math.sin(x / 70) * 6, bottom: 280, seed: 302, cols: [0x7c7c6c, 0x54584c, 0x3a4038, 0x262c2a], marks: [['grass', 12, [0xa8a88c, 0x54584c, 0x262c2a]]], over: (x, y, p) => D.trail(x, y, 250 + Math.sin(x / 40) * 5, 2 + p * 4, [0xa09880, 0x787060], 303) });
    const town = k.layer(120, 40); D.paintVillage(town, { x0: 6, x1: 112, base: (x) => 38 - Math.sin(x / 38) * 5, cols: [0xb8aca0, 0x847c80, 0x5c5868, 0x3c3c50], rows: 2, seed: 304, lit: 0.4 });
    // long torn cloud that streams past behind the horses
    const cloud = [0, 1, 2].map((q) => { const L = k.layer(900, 110); for (let i = 0; i < 60; i++) { const x = h2(i, 305 + q) * 900, y = 16 + h2(i, 308 + q) * 78, len = 60 + h2(i, 311 + q) * 170, th = 2 + h2(i, 314 + q) * 7; for (let a = 0; a < len; a++) { const u = a / len, w = th * Math.sin(3.14 * u) ** 0.6; for (let j = -w; j <= w; j++) if (Math.sin(3.14 * u) * 1.5 > bayer(Math.round(x + a), Math.round(y + j))) L.put((x + a) % 900, y + j + Math.sin(a / 30 + i) * 2, pick([0xffffff, 0xdcdce4, 0xa8a8bc, 0x74748c], 0.8 + j / w + q * 0.4, x + a, y + j)); } } return L; });
    return { HORSE, land, rim, town, cloud, olive: D.paintPlant(k, 'oak', 315, 0.42, [0xe4ecb8, 0xb0c490, 0x7c9870, 0x587458, 0x3c5444]) };
  }
  const TINT = [[0.66, 0.74, 0.88], [0.8, 0.36, 0.3], [0.36, 0.34, 0.36], [0.66, 0.74, 0.5]];
  function riders(f, s, A, t, v, n) {
    const W = A.riders, P = f.at(1), i = (n - 1) >> 1, called = n % 2 === 1, tint = s.track('cloudTint', TINT[i], 2);
    f.camera(0); D.overcast(f);
    if (i === 1) D.shine(f, 240, 214, { r: 30, halo: 230, cols: [0xffe08c, 0xff7038] });
    const rush = called ? 24 : 150;
    [0, 1, 2].forEach((q) => { const x = D.mod(-(t * rush * (0.4 + q * 0.4)) - q * 190, 900); for (const o of [-900, 0]) f.layer(W.cloud[q], 0, { x: Math.round(x + o), y: 34 + q * 46, tint }); });
    // it comes out of the far edge of the sky, and then the sky streams back past it
    const come = called ? 0 : smooth(clamp(v / 3, 0, 1)), x = lerp(-170, 246, come), y = 206 + Math.sin(t * 1.3) * 3;
    if (!called) {
      if (i === 3) for (let q = 3; q > 0; q--) { const k = clamp(v - 1.4 - q * 0.4, 0, 1); R.gallop(f, W.HORSE[3], t * 1.7 - q * 0.21, x - q * 44, y - 6 + q * 5, { reveal: k * (0.9 - q * 0.2), tint: [0.16 + q * 0.03, 0.24 + q * 0.04, 0.2 + q * 0.03] }); }
      R.gallop(f, W.HORSE[i], t * 1.7, x, y); f.light(x + 20, y - 90, 130, [0.35, 0.5, 0.25, 0.45][i], 1);
      f.warmColor = [[1, 0.98, 0.92], [1, 0.6, 0.36], [1, 0.86, 0.66], [0.9, 1, 0.7]][i];
    }
    f.layer(W.rim, 0.6, { x: -40, y: 182, tint: tint.map((c) => 0.5 + c * 0.5) }); f.layer(W.land, 1, { x: -40, y: 210 });
    D.place(f, W.town, 366, 236, { flat: true });
    const g = (q) => Math.round(226 + Math.sin((q + 40) / 70) * 6) + 6;
    if (n === 4) { for (const [a, b] of [[336, 0.6], [370, 1.2], [398, 2]]) { const k = clamp(v - 1.5 - b, 0, 1); D.fire(P, t + a, a, 226, 5, 14, k); f.light(a, 218, 54, 0.8 * k, 1); } }
    if (n === 6) {
      // a measure of wheat for a penny; but the oil and the wine are not hurt
      D.place(f, W.olive, 250, g(250) + 4); const V = 300; P.rect(V, g(V) - 16, 2, 17, 0x6c4c3c); P.rect(V - 14, g(V) - 17, 30, 2, 0x7c5848); for (let q = 0; q < 26; q++) P.ellipse(V - 14 + h2(q, 316) * 30, g(V) - 20 + h2(q, 317) * 9, 3, 2, [0xc8dc84, 0x8cac5c, 0x587c44][q % 3]); for (let q = 0; q < 9; q++) P.ellipse(V - 11 + q * 3, g(V) - 9 + (q % 2) * 2, 1, 2, 0x8c4888);
      f.light(276, g(276) - 18, 62, clamp(v - 0.6, 0, 1) * 1.1, 1);
      D.drawCrowd(f, s, A.mem, 'buyers', 7, (q) => ({ x: 120 + q * 13, y: g(120 + q * 13) + 2 + (q % 3) * 3, dir: q < 5 ? 1 : -1, hand: q === 4 || q === 5 ? [7, -13] : null, look: 'down' }));
      for (const [a, c, w] of [[182, 0xf4d880, 4], [192, 0xe0b058, 5], [198, 0xe0b058, 5], [204, 0xe0b058, 5]]) { const b = g(a) + 3; for (let j = 0; j < w; j++) P.rect(a - j, b - w + j, j * 2 + 1, 1, c); }
    }
    const jx = 78; D.person(P, jx, g(jx), { who: 'patmosJohn', dir: 1, look: 'up', hand: called && v < 2 ? [4, -20] : null, blink: t % 4 < 0.1 }); f.light(jx, g(jx) - 14, 36, 0.7, 1);
    A.call = called ? i : -1; A.dead = n === 8 ? clamp((v - 2) / 2, 0, 1) : 0;
  }

  // ---------------------------------------------------------------- the souls under the altar
  function paintUnder(k) {
    const L = k.layer(480, 270), G = [0xfff0b8, 0xf0c070, 0xc08444, 0x84543c, 0x503438, 0x302030], S = [0x9c8498, 0x6c5878, 0x483c5c, 0x302844, 0x1e1a30, 0x141222];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const d = Math.abs(x - 240), horn = d > 118 && d < 140 && y > 4 + (140 - d) * 0.5 && y < 34;
      if (y >= 34 && y < 116 && d < 140 + (y < 42 || y > 104 ? 8 : 0)) {
        const lip = y < 42 || y > 104, px = D.mod(x - 240 + 700, 28), panel = !lip && px > 4 && px < 24 && y > 52 && y < 96;
        L.put(x, y, pick(G, (lip ? 0.7 : panel ? 2.5 : 1.6) + d / 110 + (panel && (px < 6 || y < 54) ? 1.2 : 0) + (y === 42 || y === 104 ? 1.4 : 0) + (vnoise(x / 6, y / 5, 321) - 0.5) * 0.8, x, y));
      } else if (horn) L.put(x, y, pick(G, 0.8 + (d - 118) / 14, x, y));
      else if (y >= 116) {
        const leg = d > 122 && d < 148 && y < 226;
        if (leg) L.put(x, y, pick(G, 1.6 + (d - 122) / 13 + (y % 22 < 2 ? 1 : 0), x, y));
        else if (y < 226) L.put(x, y, pick(S, 2.4 + (y - 116) / 90 + d / 190 + (D.mod(y, 18) < 1 || D.mod(x + (Math.floor(y / 18) % 2) * 17, 34) < 1 ? 0.8 : 0) + (vnoise(x / 6, y / 4, 322) - 0.5) * 0.6, x, y));
        else { const p = (y - 226) / 44; L.put(x, y, pick(S, 1.4 + Math.abs(x - 240) / (120 + p * 60) * 2 + (D.mod((x - 240) / (1 + p * 0.7) + 500, 40) < 1.3 || (y - 226) % 15 < 1 ? 0.7 : 0), x, y)); }
      }
    }
    return L;
  }
  function altar(f, s, A, t, v, n) {
    const P = f.at(1);
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 0.5);
    D.fire(P, t, 240, 40, 100, 30, 1);
    f.layer(A.under, 1);
    f.light(240, 30, 170, 0.9 + Math.sin(t * 6) * 0.04, 1); f.light(240, 232, 150, n === 11 ? 0.6 + clamp(v / 3, 0, 1) * 0.6 : n === 10 ? 0.6 : 0.42, 1);
    for (let i = 0; i < 58; i++) {
      const row = Math.floor(i / 15), x = Math.round(130 + (i % 15) * 15.4 + (row % 2) * 8 + (h2(i, 331) - 0.5) * 5), y = 218 + row * 12 + Math.round(h2(i, 332) * 3), k = n === 11 ? clamp(v * 1.4 - h2(i, 333) * 3.4, 0, 1) : 0, cry = n === 10 && (t * 0.8 + h2(i, 334) * 3) % 3 < 1.9;
      if (x > 362) continue;
      const base = [[0x8c88a0, 0x64607c, 0x444058], [0x9c8c98, 0x706474, 0x4c4454], [0x7c8ca4, 0x586880, 0x3c4860]][i % 3];
      D.person(P, x, y, { who: D.FOLK[i % 16], figure: 'crowd', dir: x < 240 ? 1 : -1, look: n === 9 && (t + i) % 5 > 2 ? 'down' : 'up', cloth: base.map((c, q) => mixc(c, WHITE[q], k)), hand: cry ? [5, -22] : null, pose: n === 11 && v > 3 + h2(i, 335) * 1.5 ? 'sit' : 'stand', blink: (t + i * 0.7) % 4.4 < 0.12 });
    }
    A.robes = n === 11 ? 1 : 0;
  }

  // ---------------------------------------------------------------- hide us from the face of him that sitteth on the throne
  const SEA = 168, LEFT = (y) => 150 - (y - 40) * 0.12 + Math.sin(y / 17) * 13 + Math.sin(y / 6) * 3 + Math.max(0, y - 190) * 1.6, RIGHT = (y) => 342 + Math.sin(y / 21 + 1) * 16 + Math.sin(y / 5) * 3 - Math.max(0, y - 176) * 1.5;
  const DENS = [[60, 196, 34, 30], [104, 134, 24, 22], [30, 118, 22, 22], [418, 190, 36, 32], [386, 122, 22, 22], [452, 106, 22, 20]];
  function paintRocks(k) {
    const L = k.layer(520, 300), C = [0xc8a898, 0x94747c, 0x685468, 0x483c54, 0x302a42, 0x1e1a30, 0x121020];
    for (let y = 0; y < 300; y++) for (let x = 0; x < 520; x++) {
      const sx = x - 20, left = sx < LEFT(y), right = sx > RIGHT(y); if (!left && !right) continue;
      const edge = left ? LEFT(y) - sx : sx - RIGHT(y);
      let den = 9; for (const [cx, cy, rx, ry] of DENS) den = Math.min(den, sx > cx - rx && sx < cx + rx && y < cy + 16 ? Math.hypot((sx - cx) / rx, Math.min(0, y - cy) / ry) + (vnoise(sx / 6, y / 6, 341) - 0.5) * 0.24 : 9);
      const plate = edge + vnoise(sx / 26, y / 40, 342) * 40 + y * 0.3, step = D.mod(plate / 21, 1);
      L.put(x, y, den < 0.92 ? pick([0x2c2438, 0x1c182a, 0x100e1c], den * 2.4, x, y) : den < 1.02 ? C[1] : pick(C, 1.2 + clamp(edge / 90, 0, 1) * 2.4 + (step - 0.5) * 1.7 + (vnoise(sx / 5, y / 7, 343) - 0.5) * 0.8 - (edge < 3 ? 1.2 : 0), x, y));
    }
    const isle = [0, 1, 2].map((i) => { const I = k.layer(110, 60); D.paintRange(I, { ridge: (x) => 58 - (30 + i * 9) * Math.exp(-(((x - 50 - i * 5) / 17) ** 2)) - 14 * Math.exp(-(((x - 78) / 14) ** 2)) + vnoise(x / 5, i, 344) * 5, cols: [0xb88078, 0x7c5464, 0x503c54, 0x342a44], grain: 13, seed: 345 + i }); for (let x = 0; x < 110; x++) if (I.mask[57 * 110 + x] && (x < 16 || x > 94)) for (let y = 0; y < 60; y++) I.mask[y * 110 + x] = 0; return I; });
    // a fig tree growing out of the cliff, over the sea
    const fig = k.layer(150, 110), B = [0x9c7068, 0x5c4450, 0x342a3c, 0x1c182a];
    const grow = (x, y, a, len, r, d) => { for (let q = 0; q < len; q++) { x += Math.cos(a); y += Math.sin(a); a += (h2(Math.round(x * 3), Math.round(y * 3)) - 0.5) * 0.18; for (let j = -r; j <= r; j++) fig.put(x, y + j, pick(B, 1 + j / r, x, y)); } if (d) for (const e of [-0.6, 0.12, 0.7]) grow(x, y, a + e, len * 0.68, Math.max(0.6, r * 0.6), d - 1); else FIGS.push([x, y]); };
    const FIGS = []; grow(2, 92, -0.42, 36, 4.4, 3);
    for (const [x, y] of FIGS) for (let q = 0; q < 5; q++) fig.ellipse(x + (h2(q, x) - 0.5) * 16, y + (h2(q, y) - 0.5) * 12, 4, 3, (a, b) => pick([0x9c8c64, 0x5c6450, 0x3a4440, 0x242c34], 1.4 + (b - y) / 5 + h2(q, 3), a, b));
    return { L, isle, fig, FIGS };
  }
  function rocks(f, s, A, t, v, n) {
    const K = A.rocks, P = f.at(1), quake = n === 12 && v > 0.6 && v < 3.4 ? Math.round(Math.sin(t * 34) * 1.6) : n === 14 && v > 3 ? Math.round(Math.sin(t * 30)) : 0;
    f.camera(quake, 0);
    const roll = s.track('roll', n === 14 ? (v < 0.4 ? 0 : 1) : n > 14 ? 1 : 0, 4.4), glory = s.track('wrath', n === 17 ? 1 : n === 16 ? 0.35 : n === 15 ? 0.12 : 0, 3), black = s.track('blackSun', n === 12 ? (v < 0.8 ? 0 : 1) : 1, 2);
    D.drawStars(f, t, A.stars, n === 12 ? 0.9 * black : n === 13 ? 0.6 : 0);
    if (roll < 0.98) {
      // the sun like sackcloth, the moon like blood
      const S = f.at(0, { sky: true }), sx = 212, sy = 70, body = [mixc(0xfff4c0, 0x0c0810, black)];
      for (let y = -22; y <= 22; y++) for (let x = -22; x <= 22; x++) { const d = Math.hypot(x, y); if (d < 17) S.put(sx + x, sy + y, black > 0.5 && Math.sin(x * 1.3 + y * 0.6) > 0.7 ? 0x241820 : body[0]); else if (d < 21 && (21 - d) / 5 > bayer(x + 40, y + 40)) S.put(sx + x, sy + y, 0xf08850); }
      for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) if (Math.hypot(x, y) < 11) S.put(300 + x, 54 + y, pick([mixc(0xf4f0e0, 0xe85840, black), mixc(0xd8d4cc, 0xb02c30, black), mixc(0xb8b4b8, 0x6c1c28, black)], 0.6 + (x + y) / 14 + vnoise(x / 4 + 9, y / 4 + 9, 346), x + 40, y + 40));
    }
    if (glory > 0.01) { for (let y = 0; y < SEA; y++) for (let x = 100; x < 400; x++) { const d = Math.hypot(x - 240, (y - 118) * 1.1) / (60 + glory * 190); if (d < 1) f.blendSky(x, y, [1, 0.97, 0.84], Math.min(1, glory * (1 - d) * 1.9)); } f.light(240, 130, 250, glory * 1.1, 1); }
    const go = s.track('isles', n >= 14 ? 1 : 0, 5);
    D.drawSea(f, t, SEA, [mixc(0xf09868, 0xfff4d0, glory), mixc(0x7c3c48, 0xc8a890, glory), mixc(0x4c2838, 0x8c7070, glory), mixc(0x2c1a2c, 0x54465c, glory)], 0.3 + (n === 14 || n === 12 ? 0.5 : 0));
    if (go < 0.98) [[172, 0], [222, 1], [286, 2]].forEach(([x, i]) => f.layer(K.isle[i], 1, { x: Math.round(x - 55 + (i - 1) * go * 40 + go * Math.sin(t * 20 + i)), y: Math.round(SEA - 54 + go * 66), clipBottom: SEA + 5, tint: [1, 1, 1] }));
    if (roll > 0.01 && roll < 0.99) {
      // the sky itself coming away, wound up like a scroll from the right to the left
      const X = lerp(372, 116, roll), W = 9 + roll * 13;
      for (let y = 0; y < SEA; y++) for (let x = Math.floor(X - W); x <= X + W; x++) {
        const u = (x - X) / W, c = Math.sqrt(1 - u * u), wind = D.mod(Math.acos(clamp(u, -1, 1)) * 3.4 + roll * 22, 1);
        const hue = y / SEA; f.at(1).put(x, y, mixc(mixc(0x5c2434, 0xf09058, hue), u < 0 ? 0xffd8a0 : 0x1c1020, clamp(Math.abs(u) * 0.8 + (wind < 0.12 ? 0.4 : 0) - c * 0.3, 0, 0.9)));
      }
      A.torn = X;
    } else A.torn = roll >= 0.99 ? -1 : 999;
    D.place(f, K.fig, 176 + (n === 13 ? Math.round(Math.sin(t * 7) * 2) : 0), 172, { flat: true });
    f.layer(K.L, 1, { x: -20, y: 0 });
    if (n === 13) { K.FIGS.forEach(([x, y], i) => { const u = clamp((v - 0.8 - h2(i, 347) * 3) / 1.1, 0, 1); if (u < 1) P.ellipse(101 + x, 63 + y + u * u * 160, 2, 2, 0xa870a0); }); }
    if (n >= 15) {
      const POSE = [[60, 212, 'pharaoh', 0], [42, 210, 'phichol', 1], [78, 214, 'lot', 2], [104, 150, 'abimelech', 0], [30, 134, 'son', 3], [418, 206, 'melchizedek', 0], [440, 208, 'boaz', 2], [396, 210, 'daughter', 3], [386, 138, 'cainan', 1], [452, 122, 'eliezer', 2]];
      POSE.forEach(([x, y, who, rank], i) => {
        const start = x < 240 ? 190 + i * 9 : 300 + i * 6, u = n === 15 ? smooth(clamp((v - i * 0.22) / 2.6, 0, 1)) : 1, X = Math.round(lerp(start, x, u)), Y2 = Math.round(lerp(266, y, u));
        D.person(D.scaled(P, X, Y2, 1.5), X, Y2, { who: D.PEOPLE[who] ? who : 'cainan', figure: 'crowd', turban: rank === 0 ? CROWN : rank === 1 ? [0xe4e8f0, 0x8c98b0] : undefined, dir: u < 1 ? (x < 240 ? -1 : 1) : x < 240 ? 1 : -1, pose: u < 1 ? 'walk' : n === 17 ? 'kneel' : 'stand', frame: t * 5 + i, look: n === 16 ? 'up' : 'down', hand: n === 16 && (t * 0.9 + i) % 3 < 2 ? [4, -26] : n === 17 ? [5, -20] : null });
      });
      for (const [x, y] of [[60, 196], [418, 190], [104, 136], [386, 124], [30, 120], [452, 108]]) f.light(x, y, 50, 0.32 + glory * 0.4, 1);
    }
    A.quake = quake;
  }

  // ---------------------------------------------------------------- four angels at the four corners of the earth
  function paintWorld(k) {
    const L = k.layer(480, 270);
    // the earth from above: green land with rivers in a round sea, its rim curving away
    const coast = (a) => 0.72 + Math.sin(a * 3 + 1) * 0.09 + Math.sin(a * 7) * 0.05 + Math.sin(a * 13 + 2) * 0.03;
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const u = (x - 240) / 206, w = (y - 158) / 84, d = Math.hypot(u, w), a = Math.atan2(w, u); if (d > 1) continue;
      const c = coast(a), h = vnoise(x / 26, y / 13, 351), hills = vnoise(x / 9, y / 5, 352);
      if (d > c) { L.put(x, y, d > 0.985 ? 0xc8ecec : pick([0xa8e0dc, 0x5cb0c0, 0x3c88ac, 0x2c6494, 0x20487c], (d - c) / (1 - c) * 3 + (d - c < 0.03 ? -1 : 0) + (vnoise(x / 11, y / 2, 353) - 0.5) * 1.2, x, y)); continue; }
      if (c - d < 0.02) { L.put(x, y, 0xf4e4b4); continue; }
      const river = Math.abs(u - Math.sin(w * 4 + 1) * 0.1 + 0.12) < 0.008 + Math.max(0, w) * 0.012 && w > -0.42;
      L.put(x, y, river ? 0x8cd4dc : h > 0.72 ? pick([0xf4f0e8, 0xc4b8b0, 0x94889c, 0x6c6484], 0.5 + (hills - 0.3) * 4, x, y) : h < 0.3 ? pick([0xf0dca0, 0xd4b47c, 0xac8864], 0.4 + hills * 2.4, x, y) : pick([0xc4dc84, 0x94bc64, 0x64984c, 0x44743f], 0.2 + hills * 3.2, x, y));
    }
    for (let i = 0; i < 220; i++) { const x = 60 + h2(i, 354) * 360, y = 90 + h2(i, 355) * 130, u = (x - 240) / 206, w = (y - 158) / 84; if (Math.hypot(u, w) < 0.6 && L.mask[Math.round(y) * 480 + Math.round(x)]) { L.ellipse(x, y - 2, 3, 2, (a, b) => (b < y - 2 ? 0x78a850 : 0x3c6838)); L.put(x, y + 1, 0x4c3c30); } }
    const cols = [0xffffff, 0xeaf4fc, 0xbcd0ec, 0x88a0d0, 0x5c70a8], H = 100;
    const great = (flip) => { const A1 = R.angel(k, H, { cols, feathers: [0xffffff, 0xe4f0fc, 0xb8cce8, 0x8498c8, 0x5868a0], arms: [[[0.08, -0.78, 0.05], [0.22, -0.74, 0.05], [0.38, -0.8, 0.034]], [[-0.06, -0.78, 0.05], [0.16, -0.62, 0.05], [0.34, -0.6, 0.034]]] }); return flip ? R.mirror(k, A1) : A1; };
    return { L, right: great(false), left: great(true), seal: R.angel(k, 92, { feathers: [0xffffff, 0xfff0c0, 0xf4cc80, 0xc88c58, 0x8c5c50] }) };
  }
  const CORNER = [[62, 116, 1], [418, 116, -1], [74, 254, 1], [406, 254, -1]];
  function winds(f, s, A, t, v, n) {
    const W = A.world, P = f.at(1);
    f.camera(0); D.overcast(f); if (n !== 2) D.drawStars(f, t, A.stars, 0.7);
    if (n === 2) D.shine(f, 452, 96, { r: 18, halo: 210 });
    f.layer(W.L, 1);
    CORNER.forEach(([x, y, d], i) => {
      const k = n === 1 ? clamp((v - i * 0.5) / 1, 0, 1) : 1, L = d > 0 ? W.right : W.left;
      f.layer(L, 1, { x: x - L.w / 2, y: Math.round(y - L.h + Math.sin(t * 1.2 + i) * 1.5), reveal: k });
      f.light(x, y - 60, 80, 0.4 * k, 1);
      // the wind it holds, wound up on itself in front of its hands
      const cx = x + d * 58, cy = y - 70; for (let q = 0; q < 46; q++) { const a = q * 0.42 + t * (n === 3 ? 1 : 3.4) * d, r = 3 + q * 0.44, px = Math.round(cx + Math.cos(a) * r), py = Math.round(cy + Math.sin(a) * r * 0.62); if (k > h2(q, i)) { P.glow(px, py, [0.86, 0.96, 1], 0.95); P.glow(px + 1, py, [0.62, 0.8, 0.94], 0.9); } }
    });
    if (n === 2 || n === 3) { const y = Math.round(lerp(300, 152, n === 3 ? 1 : smooth(clamp(v / 3.4, 0, 1)))), x = n === 3 ? 240 : Math.round(lerp(400, 240, smooth(clamp(v / 3.4, 0, 1)))); f.layer(W.seal, 1, { x: x - W.seal.w / 2, y: y - W.seal.h }); f.light(x, y - 50, 140, 0.9, 1); const sx = x - 28, sy = y - 92; for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = Math.hypot(i, j); if (d < 6.4) P.glow(sx + i, sy + j, d > 5 ? [0.96, 0.66, 0.24] : Math.abs(i) < 1.2 || Math.abs(j) < 1.2 ? [1, 1, 0.9] : [1, 0.86, 0.44], 1.15); } f.light(sx, sy, 60, 0.7, 1); }
    A.still = n === 3 ? 1 : 0;
  }

  // ---------------------------------------------------------------- sealed, an hundred and forty and four thousand
  const BLOCK = []; for (let i = 0; i < 12; i++) { const row = 2 - Math.floor(i / 4), z = [1, 0.66, 0.44][2 - row]; BLOCK.push({ x: 0, i, col: i % 4, row: 2 - row, z }); }
  function paintTribes(k) {
    const land = k.layer(760, 150), far = k.layer(760, 90), COL = [[0xe08c74, 0xa8504c], [0xf0c070, 0xb07c40], [0xa4c47c, 0x5c8c58], [0x88b8d8, 0x4c78ac], [0xc89cd4, 0x8058a0], [0xf0dcb0, 0xb09474], [0xe4a0a8, 0xa85c78], [0x90ccbc, 0x488c8c], [0xd0a070, 0x885c44], [0xb8c4e4, 0x6c78b4], [0xf4b08c, 0xb46850], [0xd4d890, 0x8c9054]];
    D.paintRange(far, { ridge: D.ridge(361, 50, 34, 110, 0.4), cols: [0xe0b0a8, 0xac8498, 0x7c6488, 0x5c5078], foot: 0xe8b8a0, grain: 26, seed: 361 });
    D.paintLand(land, { top: 120, line: (x) => 134 + Math.sin(x / 90) * 4, bottom: 270, seed: 362, cols: [0xd8b494, 0xb08c88, 0x846880, 0x5c4c70, 0x403860], marks: [['grass', 10, [0xe8c89c, 0x8c6c84, 0x4c4068]]] });
    // each tribe drawn up in ranks; `lit` is the same people with the seal on every forehead
    const blocks = Array.from({ length: 12 }, (_, i) => {
      const depth = Math.floor((11 - i) / 4), z = [1, 0.62, 0.4][depth], w = Math.round(150 * z), h = Math.round(64 * z), cold = k.layer(w, h + 10), lit = k.layer(w, h + 10), rows = 7, cols = 15;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = (8 + c * 9.4 + (h2(c, r + i * 9) - 0.5) * 6) * z, y = (20 + r * 8 + (h2(r, c + i * 7) - 0.5) * 4) * z + 4, H = (11 + h2(c * 3, r + i) * 3) * z, T = COL[i];
        for (let j = 0; j < H; j++) { const head = j < H * 0.27, w = Math.max(0.6, (head ? 1.5 : 1.6 + (j / H) * 1.3) * z); for (let q = -w; q <= w; q++) { const col = head ? (h2(c, r) > 0.5 ? 0x5c3c34 : 0x7c5444) : q < 0 ? T[0] : T[1]; cold.put(x + q, y + j - H * 0.6, col); lit.put(x + q, y + j - H * 0.6, head ? col : mixc(col, 0xfff4e0, q < 0 ? 0.62 : 0.4)); } }
        for (let q = 0; q < Math.max(1, 2 * z); q++) lit.glow(x + q - z, y - H * 0.6 + H * 0.12, [1, 0.94, 0.6], 1.25);
      }
      return { cold, lit, z, depth };
    });
    return { land, far, blocks };
  }
  function tribes(f, s, A, t, v, n) {
    const T = A.tribes, P = f.at(1);
    f.camera(s.track('trCam', n === 4 ? 110 : [0, 0, 0, 0, 0, 30, 90, 150, 200][n], 3));
    D.shine(f, 396 - n * 8, 108, { r: 9, halo: 150 });
    f.layer(T.far, 0.4, { x: -60, y: 66 }); f.layer(T.land, 1, { x: -20, y: 120 });
    // front rank Juda, Reuben, Gad, Aser; then Nepthalim ... ; three to a verse
    const AT = [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [3, 2]];
    [...AT.keys()].sort((a, b) => AT[b][1] - AT[a][1]).forEach((i) => {
      const [c, d] = AT[i], B = T.blocks[11 - (d * 4 + (3 - c))], z = [1, 0.62, 0.4][d], x = Math.round(lerp(340, [92, 258, 424, 590][c], d === 0 ? 1 : d === 1 ? 0.74 : 0.56)) - B.cold.w / 2, y = [262, 194, 160][d] - B.cold.h;
      const mine = 5 + Math.floor(i / 3), k = n === 4 ? clamp((v - 0.6 - i * 0.2) / 0.8, 0, 1) * 0.45 : n > mine ? 1 : n === mine ? clamp((v - 0.4 - (i % 3) * 1.1) / 0.9, 0, 1) : 0.0;
      f.layer(B.cold, 1, { x, y }); if (k > 0) f.layer(B.lit, 1, { x, y, reveal: k }); if (k > 0) f.light(x + B.cold.w / 2, y + B.cold.h / 2, 90 * z + 20, k * (n === mine ? 0.8 : 0.4), 1);
    });
    const ang = A.world.seal, m = n === 4 ? 1 : (n - 5) * 3 + clamp(Math.floor((v - 0.3) / 1.1), 0, 2), [c, d] = AT[n === 4 ? 1 : m], tx = lerp(340, [92, 258, 424, 590][c], d === 0 ? 1 : d === 1 ? 0.74 : 0.56), ax = s.track('sealX', tx, 1.2), ay = s.track('sealY', [196, 146, 128][d], 1.2);
    f.layer(ang, 1, { x: Math.round(ax - ang.w / 2), y: Math.round(ay - ang.h + Math.sin(t * 1.4) * 3) }); f.light(ax, ay - 40, 110, 0.7, 1);
  }

  // ---------------------------------------------------------------- a great multitude, which no man could number
  function paintPalms(k) {
    const hill = k.layer(560, 210), glory = k.layer(190, 190), heart = k.layer(70, 80); R.emerald(glory, 95, 95, 58, 9); R.presence(heart, 35, 40, 30);
    // from the throne down to our feet, nothing but people in white
    for (let y = 6; y < 210; y++) for (let x = 0; x < 560; x++) { const p = (y - 6) / 200; if (Math.abs(x - 280) >= 8 + p * 44) hill.put(x, y, mixc(0xd8d4e4, 0x7c789c, clamp(p * 1.6, 0, 1))); }
    for (let y = 9, r = 0; y < 224; r++) {
      const p = (y - 6) / 200, z = 0.2 + p * 0.9, step = Math.max(1.8, 8.4 * z);
      for (let x = h2(r, 371) * step; x < 560; x += step) {
        if (Math.abs(x - 280) < 10 + p * 44) continue;
        const i = Math.floor(x / step), cx = x + (h2(i, r) - 0.5) * step * 0.5, H = (16 + h2(i, r + 40) * 3) * z, far = 1 - p, tone = h2(i, r + 80) * 1.1;
        for (let j = 0; j < H; j++) { const head = j < H * 0.24, w = Math.max(0.5, (head ? 1.7 : 2 + (j / H) * 1.8) * z); for (let q = -w; q <= w; q++) hill.put(cx + q, y - H + j, head ? mixc([0x6c4438, 0x8c5c48, 0x5c3c38, 0xa87858][(i + r) % 4], 0xe8dcd8, 0.2 + far * 0.6) : pick([0xffffff, 0xf8f0e4, 0xe0d8dc, 0xb8b4cc], tone + (q / w + 0.6) * 0.8 + j / H * 0.7, cx + q, y + j)); }
        if (h2(i, r + 120) > 0.86 && z > 0.36) for (let j = 0; j < 11 * z; j++) for (const e of [-1, 1]) hill.put(cx + 3 * z + e * Math.sin(j / (11 * z) * 3.1) * 1.8 * z, y - H - j + 4 * z, e > 0 ? 0x7cb464 : 0xa8d088);
      }
      y += Math.max(1.6, 12 * z);
    }
    const way = k.layer(560, 210); for (let y = 0; y < 210; y++) for (let x = 0; x < 560; x++) { const p = (y - 6) / 200; if (p < 0) continue; way.put(x, y, pick([0xfffcf0, 0xe8f4e8, 0xb8dcd8, 0x8cbcc4], 0.4 + Math.abs(x - 280) / (20 + p * 80) + (vnoise(x / 8, y / 3, 374) - 0.5), x, y)); }
    return { hill, way, glory, heart, throne: R.half(k, R.throne(k)) };
  }
  function palms(f, s, A, t, v, n) {
    const W = A.palms, P = f.at(1), tent = s.track('tent', n === 15 || n === 16 ? 1 : 0, 3), cast = {}, X = 240, Y = 58;
    f.camera(0); D.overcast(f);
    if (tent > 0.01) for (let y = 0; y < 90; y++) for (let x = 0; x < 480; x++) { const a = Math.atan2(y + 60, x - 240), fold = Math.sin(a * 46) * 0.5 + 0.5; if (tent * 1.2 > bayer(x, y) + (y / 90) * 0.5) f.blendSky(x, y, fold > 0.72 ? [1, 0.98, 0.88] : fold < 0.2 ? [0.94, 0.8, 0.56] : [0.98, 0.9, 0.7], 0.9); }
    f.layer(W.glory, 1, { x: X - 95, y: Y - 95 + 4 });
    f.layer(W.way, 1, { x: -40, y: 84 });
    f.layer(W.throne, 1, { x: X - 42, y: 26 }); f.layer(W.heart, 1, { x: X - 35, y: Y - 44, reveal: 0.94 + Math.sin(t * 2) * 0.06 });
    f.light(X, Y, 130, 0.8, 1);
    for (const [i, x] of [[0, 186], [1, 294], [2, 200], [3, 280]]) R.drawLiving(f, t, A.tiny[i], x, i > 1 ? 58 : 92, 0.6);
    f.layer(W.hill, 1, { x: -40, y: 78 });
    // angels round about, falling on their faces
    if (n === 11 || n === 12) for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, j = i >> 1, k = clamp((v + (n === 12 ? 9 : 0) - j * 0.1) / 1, 0, 1), x = Math.round(X + side * (52 + j * 15)), y = Math.round(104 + j * j * 0.42); R.wings(f.at(1, { reveal: k }), x, y, 1, -side, v > 2 || n === 12 ? 0.25 : 1, t + i); D.person(f.at(1, { reveal: k }), x, y, { who: 'angel', cloth: WHITE, dir: -side, pose: v > 1.8 + j * 0.07 || n === 12 ? 'kneel' : 'stand', look: 'down', figure: 'crowd' }); }
    R.lamb(P, X, 116, 0.8, -1, t);
    // the nearest of them, with palms that move
    const palm = (Q, x, y, d) => { for (let q = 0; q < 17; q++) { const u = q / 17, bx = x + d * u * 5 + Math.sin(t * 2 + x) * u * 2, by = y - q * 1.3; Q.rect(bx, by, 1, 1, 0xa8c878); for (const e of [-1, 1]) for (let w = 1; w < Math.sin(3.14 * (0.12 + u * 0.88)) * 4.4; w++) if (q % 2) Q.put(bx + e * w, by - w * 0.7, w % 2 ? 0x8cc468 : 0x5c9450); } };
    const front = [[24, 262], [56, 254], [92, 264], [126, 256], [154, 266], [330, 264], [358, 254], [392, 266], [424, 256], [458, 262]];
    front.forEach(([x, y], i) => { const Q = D.scaled(P, x, y, 1.5), d = x < 240 ? 1 : -1, up = n === 10 && (t * 0.7 + h2(i, 375) * 2) % 2 < 1.4, washed = n === 14 ? clamp((v - 0.4 - i * 0.24) / 1.2, 0, 1) : 1; const o = { who: D.FOLK[(i * 5) % 16], figure: 'crowd', cloth: [0x9c8c7c, 0x746460, 0x504850].map((c, q) => mixc(c, WHITE[q], washed)), dir: d, look: 'up', hand: up || n === 9 ? [6, -22] : [7, -15], held: palm, blink: (t + i) % 4 < 0.1 }; D.person(Q, x, y, o); D.drawHeld(Q, x, y, o); });
    if (n >= 13 && n <= 15) { cast.pjohn = { person: 'patmosJohn', scale: 2, x: 218, y: 256, dir: n === 13 || v > 1.4 ? 1 : -1, look: 'ahead', hand: n === 14 && v < 1.4 ? [8, -14] : null }; cast.pelder = { person: 'noah', old: true, cloth: WHITE, turban: CROWN, scale: 2, x: 262, y: 256, dir: -1, hand: v > 1 && v < 5 ? [-8, -20] : null }; f.light(240, 226, 80, 0.4, 1); }
    D.drawCast(f, s, A.mem, cast, { pjohn: 196, pelder: 262 }, { fade: 0.8 });
    A.tent = tent; A.song = n === 10 || n === 12 ? 1 : 0;
  }

  // ---------------------------------------------------------------- living fountains of waters
  function paintSprings(k) {
    const far = k.layer(560, 110), land = k.layer(560, 170), rock = k.layer(150, 130);
    D.paintRange(far, { ridge: D.ridge(381, 60, 50, 80, 0.5), cols: [0xecf4f0, 0xb4d8d8, 0x8cbcc8, 0x74a0bc], foot: 0xf0f8e0, grain: 22, snow: 12, seed: 381 });
    D.paintLand(land, { top: 110, line: (x) => 146 + Math.sin(x / 80 + 1) * 10, bottom: 280, seed: 382, cols: [0xe4f0a4, 0xb0d474, 0x7cb458, 0x549048, 0x3c743f], marks: [['grass', 14, [0xf0f8b4, 0x90c05c, 0x44803f]], ['grass', 2.4, [0xffffff, 0xf8d0a8, 0xd08878]]],
      over: (x, y, p) => { const mid = 176 + p * 110 + Math.sin(y / 15) * 14, w = 10 + p * 42, d = Math.abs(x - mid) / w; return y < 158 ? null : d < 1 ? pick([0xf0fffc, 0xa8e8e8, 0x64c4d4, 0x3c9cbc], 0.6 + d * 1.6 + Math.sin(y * 1.1 + x / 9) * 0.5, x, y) : d < 1.12 ? 0xf4ecc8 : null; } });
    for (let y = 0; y < 130; y++) for (let x = 0; x < 150; x++) { const top = 18 + Math.abs((x - 74) / 72) ** 1.7 * 108 + vnoise(x / 8, 1, 383) * 12; if (y < top ) continue; const plate = x * 0.7 + y * 0.4 + vnoise(x / 20, y / 22, 384) * 26; rock.put(x, y, y < top + 5 ? pick([0xd8ec94, 0x94c464, 0x5c9448], (y - top) / 3, x, y) : pick([0xfcf0dc, 0xdcc8b8, 0xac98a0, 0x7c7084, 0x5c5470], 0.6 + x / 90 + (D.mod(plate / 17, 1) - 0.4) * 1.5 + (vnoise(x / 4, y / 5, 385) - 0.5) * 0.7, x, y)); }
    return { far, land, rock, oak: D.paintPlant(k, 'oak', 386, 1.2, [0xf0f4a0, 0xb8d868, 0x80b450, 0x50883f, 0x30643c]) };
  }
  function springs(f, s, A, t, v) {
    const W = A.springs, P = f.at(1), cast = {};
    f.camera(0); D.shine(f, 300, 52, { r: 12, halo: 200 });
    f.layer(W.far, 0.3, { x: -40, y: 66 }); f.layer(W.land, 1, { x: -40, y: 110 });
    D.place(f, W.oak, 430, 190);
    D.place(f, W.rock, 120, 190, { flat: true });
    // the water comes out of the rock and falls
    for (let y = 104; y < 186; y++) for (let q = -6; q <= 6; q++) { const x = 132 + q + (y - 104) * 0.05; if (Math.abs(q) < 3 + (y - 104) * 0.05) P.put(x, y, Math.sin(q * 1.7 + y / 5 - t * 10) > 0.1 ? 0xffffff : 0xa4e4ec); }
    const lx = Math.round(lerp(330, 236, smooth(clamp(v / 5, 0, 1))));
    for (let i = 0; i < 16; i++) { const x = Math.round(lx + 46 + (i % 6) * 21 + h2(i, 387) * 8), y = 206 + (i % 3) * 13 + Math.round(h2(i, 388) * 6), there = v > 5; D.person(P, x, y, { who: D.FOLK[(i * 7) % 16], cloth: WHITE, figure: 'crowd', dir: -1, pose: there && i % 4 === 0 ? 'kneel' : there ? 'stand' : 'walk', frame: t * 3.4 + i, look: there ? 'down' : 'ahead' }); }
    R.lamb(P, lx, 214, 1.5, -1, t); f.light(lx, 196, 70, 0.3, 1);
    // and at the water's edge, tears are wiped away
    cast.weeps = { person: 'ruth', cloth: WHITE, scale: 2, x: 392, y: 254, dir: -1, look: v > 3 ? 'up' : 'down', smile: v > 3.4 }; f.light(384, 218, 60, clamp(v - 1.4, 0, 1) * 1.1, 1);
    D.drawCast(f, s, A.mem, cast, { weeps: 392 }); A.wipe = clamp((v - 1.4) / 1.6, 0, 1);
  }

  D.scene({
    id: 'seals',
    textArea: 'top',
    verses: {
      '6:1': 'Thunder over a small dark land. The first seal is open, and a voice says, Come and see.',
      '6:2': 'A white horse fills the sky. Its rider has a bow, and wears a crown, and goes out to conquer.',
      '6:3': 'The sky turns red. The second voice: Come and see.',
      '6:4': 'A red horse, and a great sword lifted. Under it the town takes fire.',
      '6:5': 'The clouds go black, and the third voice calls.',
      '6:6': 'A black horse, its rider holding a pair of scales. Below, bread is sold by the handful; light stays on the olive and the vine.',
      '6:7': 'The fourth voice. The light has gone the colour of sickness.',
      '6:8': 'A pale horse, and Death on it, with shadows riding after. Darkness takes a fourth part of the land.',
      '6:9': 'An altar as high as a tower, with fire on it; and under it, in the dark, the souls of those who were killed.',
      '6:10': 'They lift up their hands: how long?',
      '6:11': 'One after another they are given white robes, and they sit down to wait.',
      '6:12': 'From between two cliffs: the earth shakes, the sun goes black, and the moon turns to blood.',
      '6:13': 'Stars fall into the sea, as figs fall from a tree that the wind shakes.',
      '6:14': 'The sky comes away, rolled up like a scroll, and the islands go down out of their places.',
      '6:15': 'Kings, captains, servants, all of them run for the caves.',
      '6:16': 'They cry to the rocks to fall and cover them. A light is growing over the sea.',
      '6:17': 'The great day has come, and no one can stand up in it.',
      '7:1': 'The whole earth, small and green; and at each corner of it an angel, holding back a wind.',
      '7:2': 'Another comes up from the sunrise, with the seal of the living God.',
      '7:3': 'The winds are held. Nothing stirs, on land or sea or any tree.',
      '7:4': 'A plain at dawn, with the twelve tribes drawn up on it, and the seal passing over them.',
      '7:5': 'Juda, Reuben, Gad: a light on every forehead.',
      '7:6': 'Aser, Nepthalim, Manasses.',
      '7:7': 'Simeon, Levi, Issachar.',
      '7:8': 'Zabulon, Joseph, Benjamin; and the whole plain shines.',
      '7:9': 'A multitude no one could number, in white, with palms, all the way back to the throne.',
      '7:10': 'They shout together, and the palms go up.',
      '7:11': 'The angels round the throne go down on their faces.',
      '7:12': 'Amen: their song rises like sparks.',
      '7:13': 'An elder turns to John. Who are these, and where did they come from?',
      '7:14': 'They came through great trouble; and as he says it their robes turn from grey to white.',
      '7:15': 'Over all of them a light spreads like the cloth of a tent.',
      '7:16': 'Under it there is no hunger, or thirst, or burning sun.',
      '7:17': 'The Lamb leads them down to springs of living water, and the tears are wiped from a woman’s eyes.',
    },
    setup(k) {
      return { mem: {}, riders: paintRiders(k), under: paintUnder(k), rocks: paintRocks(k), world: paintWorld(k), tribes: paintTribes(k), palms: paintPalms(k), springs: paintSprings(k),
        tiny: ['lion', 'calf', 'man', 'eagle'].map((q) => R.living(k, q, 32)), stars: D.makeStars(170, 520, 170) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, [c, n] = s.cur.split(':').map(Number), where = placeOf(c, n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(c, n), { riders: 226, altar: 230, rocks: SEA, winds: 200, tribes: 136, palms: 90, springs: 150 }[where], n === 14 && c === 6 ? 5 : 2);
      f.haze = 0.08; f.wash = 0.5;
      ({ riders, altar, rocks, winds, tribes, palms, springs })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = A.n;
      if (A.where === 'riders' && A.call >= 0) { const q = v < 0.3 ? 1 : v > 0.5 && v < 0.62 ? 0.8 : v > 2.2 && v < 2.32 ? 0.7 : 0, C = [[1, 1, 1], [1, 0.5, 0.36], [0.6, 0.6, 0.7], [0.8, 1, 0.6]][A.call]; if (q) for (let y = 0; y < 226; y++) for (let x = 0; x < 480; x++) if (f.isSky(x, y)) f.add(x, y, C[0] * q * 0.3, C[1] * q * 0.3, C[2] * q * 0.3); const k = clamp((v - 0.5) / 2, 0, 1); D.shaft(f, t, 330, 240, k * 0.8, { spread: 60, lean: -90, color: [0xffffff, 0xff9068, 0xc4bcb0, 0xe0f0a8][A.call] }); }
      if (A.where === 'riders' && A.dead > 0) for (let y = 196; y < 270; y++) for (let x = 330; x < 480; x++) { const a = A.dead * clamp((x - 340) / 40, 0, 1) * 0.86; if (a > bayer(x, y)) f.blend(x, y, 0x0c1410, 0.8); }
      if (A.where === 'altar') { D.haze(f, t, 190, 262, 0xb0a0c8, 0.16, 5); if (A.robes) D.shaft(f, t, 240, 262, clamp(v / 2, 0, 1) * 0.8, { spread: 130, lean: 0, color: 0xfff0d0 }); }
      if (A.where === 'rocks') {
        if (A.torn < 480) for (let y = 0; y < SEA; y++) for (let x = Math.max(100, Math.round(A.torn)); x < 400; x++) if (n === 14 && f.isSky(x, y)) { const st = h2(x, y + 7); f.blend(x, y, st > 0.996 ? 0xffffff : 0x080812, 0.95); }
        if (n === 13) for (let i = 0; i < 70; i++) { const at = D.mod(v * 0.75 + h2(i, 391) * 2.4, 2.4), u = at / 1.1; if (u > 1) continue; const x = 140 + h2(i, 392) * 250 - u * 30, y = h2(i, 393) * 60 + u * u * 150; if (y > SEA + 26) continue; for (let q = 0; q < 13; q++) { const a = 1 - q / 13; f.add(x + q * 0.5, y - q * 1.6, a, a * 0.86, a * 0.6); if (q < 3) f.add(x + 1 + q * 0.5, y - q * 1.6, a, a * 0.9, a * 0.7); } }
        if (n >= 16) for (let i = 0; i < 30; i++) { const u = D.mod(h2(i, 394) + t * 0.2, 1), side = i % 2; f.blend((side ? 350 + h2(i, 395) * 120 : 10 + h2(i, 395) * 130), u * 270, 0x94747c, 0.9); }
      }
      if (A.where === 'winds' && A.still === 0) for (let i = 0; i < 40; i++) { const x = D.mod(h2(i, 396) * 480 + t * 22, 480), y = 100 + h2(i, 397) * 120; for (let q = 0; q < 8; q++) f.blend(x - q, y + Math.sin((x - q) / 14) * 2, 0xf4fcff, 0.4 * (1 - q / 8)); }
      if (A.where === 'palms' && A.song) for (let i = 0; i < 90; i++) { const u = D.mod(h2(i, 398) + t * 0.16, 1); f.add(h2(i, 399) * 480 + Math.sin(t + i) * 5, 250 - u * 200, 0.8 * (1 - u), 0.66 * (1 - u), 0.3 * (1 - u)); }
      if (A.where === 'springs') { for (let i = 0; i < 14; i++) { const u = D.mod(h2(i, 400) + t * 0.5, 1); f.puff(134 + (h2(i, 401) - 0.5) * 26, 186 - u * 10, 3 + u * 5, 0.5 * (1 - u), 0xffffff); } D.shaft(f, t, 384, 252, A.wipe, { spread: 26, lean: -50, color: 0xfff8d8 }); }
    },
  });
})(globalThis.Diorama);
