// Exodus 15:22-16:36. Three days into Shur without water; the pool at Marah is bitter until the LORD shows
// Moses a tree to throw in. Elim, with its wells and palms. Then the wilderness of Sin, where the people are
// hungry: quails cover the camp at evening, and in the morning the ground is white with manna. They gather it
// every day but the sabbath, for forty years, and a pot of it is kept before the LORD.
// Its own: the ground turned white. We look down on open red sand that fills the frame, and what happens is on
// it: quail, dew, a frost of small round bread, bare again by noon. Before it, a black flint desert round one
// brown pool; palms from underneath; last, a single clay jar by a lamp.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, lerp } = D;
  const num = (c) => { const [a, b] = c.split(':').map(Number); return a === 15 ? b - 30 : b; }; // 15:22-27 are -8 to -3
  const placeOf = (n) => (n === -8 ? 'shur' : n < -3 ? 'marah' : n === -3 ? 'elim' : (n >= 32 && n <= 34) || n === 36 ? 'jar' : 'sin');

  const SKIES = {
    glare: { cols: [0x8ca4b4, 0xb4c0c0, 0xdcd8c8, 0xf0e4cc, 0xf6ead2], amb: [1.08, 1.02, 0.94] },
    clear: { cols: [0x5c94c8, 0x8cb4d4, 0xc0d4d8, 0xe6e2d0, 0xf4e8cc], amb: [1.06, 1.02, 0.94] },
    noon: { cols: [0x4a86c4, 0x7cacd4, 0xb8d4dc, 0xe2e4d2, 0xf2e8cc], amb: [1.12, 1.04, 0.92] },
    dry: { cols: [0x7898b8, 0xa8b8bc, 0xd8ccb4, 0xecd4ac, 0xf4dcb0], amb: [1.04, 0.96, 0.86] },
    glory: { cols: [0x7a88b4, 0xb4a8b8, 0xf0d0a4, 0xffe2a4, 0xfff0c0], amb: [1.1, 0.98, 0.82] },
    evening: { cols: [0x34406e, 0x6c5c84, 0xb8787c, 0xe89c74, 0xf6bc80], amb: [0.86, 0.72, 0.72] },
    morning: { cols: [0x7ea4cc, 0xaec4d4, 0xe0d8d0, 0xf6dcc4, 0xfce8cc], amb: [0.98, 0.96, 0.98] },
    night: { cols: [0x0e1430, 0x161e42, 0x222c54, 0x343e66, 0x485074], amb: [0.44, 0.48, 0.66] },
    lamp: { cols: [0x1a1218, 0x1a1218, 0x1a1218, 0x1a1218, 0x1a1218], amb: [0.6, 0.5, 0.48] },
  };
  const skyOf = (n, v) => (n === -8 ? 'glare' : n < -4 ? 'dry' : n === -4 ? 'clear' : n === -3 ? 'noon' : placeOf(n) === 'jar' ? 'lamp' : n <= 9 ? 'dry' : n === 10 ? 'glory' : n <= 12 ? 'evening'
    : n === 13 ? (v < 6 ? 'evening' : 'morning') : n <= 17 ? 'morning' : n === 18 ? 'clear' : n === 19 ? 'night' : n === 20 ? 'morning' : n === 21 ? 'noon' : n === 22 ? 'morning' : n === 23 ? 'evening' : n === 24 ? 'morning' : n <= 26 ? 'clear' : n <= 28 ? 'noon' : n === 29 ? 'clear' : n === 30 ? 'evening' : 'morning');

  // ================================================================ Shur and Marah: black flint, one brown pool
  const FLINT = [0xc4b4a0, 0xa89888, 0x8c7e74, 0x746863, 0x5e5450];
  const POOL = { x: 250, y: 212, rx: 215, ry: 46 };
  const inPool = (x, y) => Math.hypot((x - POOL.x) / POOL.rx, (y - POOL.y) / POOL.ry) + (vnoise(x / 26, y / 12, 3001) - 0.5) * 0.16;
  function paintFlint(k, pool) {
    const L = k.layer(600, 270);
    D.paintRange(L, { ridge: (x) => 92 + Math.sin(x / 70) * 7 + vnoise(x / 30, 0, 3002) * 14, cols: [0xc8b8a8, 0xac9c94, 0x908482, 0x787074], foot: 0xc8b8a4, grain: 22, light: 1, seed: 3003 });
    D.paintLand(L, { top: 0, line: 116, seed: 3004, cols: FLINT, marks: [['stone', 16, [0x8a7e78, 0x4c4444, 0x342e32]], ['stone', 4, [0xe4d8c4, 0xa89a8a, 0x5a5050]]],
      over: pool && ((x, wy) => { const d = inPool(x - 40, wy); return d < 1 ? 0x4e4238 : d < 1.09 ? 0xe8dcc4 : d < 1.18 ? 0xc0ae96 : null; }) });
    return L;
  }
  function paintWater(k, cols) {
    const L = k.layer(520, 270);
    for (let y = 155; y < 270; y++) for (let x = 0; x < 520; x++) if (inPool(x, y) < 1.03) L.put(x, y, mixc(cols[0], cols[1], clamp((y - 155) / 100 + (D.bayer(x, y) - 0.5) * 0.16, 0, 1)));
    return L;
  }
  function shur(f, s, A) {
    f.camera(s.vt * 1.2);
    D.shine(f, 300, 22, { r: 13, halo: 90, veil: 0.4 });
    f.layer(A.shur, 1, { x: -40 });
    D.drawCrowd(f, s, A.mem, 'march', 26, (i) => ({ x: 60 + (i % 13) * 30 + (h2(i, 31) * 14 | 0) + Math.floor(i / 13) * 12, y: 150 + (i % 13) * 6 + Math.floor(i / 13) * 14, scale: i % 13 > 5 ? 2 : 1, dir: 1, look: 'down', pose: i % 5 === 2 ? 'stand' : 'walk', old: i % 9 === 4 }));
  }
  function marah(f, s, A, t, v, n) {
    f.camera(s.track('mcam', n === -5 ? 24 : 0, 3));
    D.shine(f, 90, 24, { r: 11, halo: 70 });
    const sweet = s.track('sweet', n > -5 || (n === -5 && v > 3.4) ? 1 : 0, 3.5);
    f.layer(A.marah, 1, { x: -40 });
    f.layer(A.bitter, 1);
    f.layer(A.sweet, 1, { reveal: sweet, seed: 7, y: 0 });
    for (let y = 160; y < 262; y++) if (h2(y, 9) < 0.42) f.water(-10, y, 500, y + 1, 164, 1);
    D.place(f, A.tree, 404, 166);
    // the branch, thrown in an arc from his hands (15:25)
    const thrown = s.track('throw', n > -5 || (n === -5 && v > 2) ? 1 : 0, 1.4), bx = lerp(364, 270, thrown), by = lerp(140, 206, thrown) - Math.sin(thrown * Math.PI) * 40;
    const P = f.at(1);
    if (n >= -5 && thrown > 0.02) { const B = P.as('tree'); B.line(bx - 16, by + 3, bx + 16, by - 4, 0xb88a5c, 4); B.line(bx - 4, by, bx - 12, by - 9, 0xa07448, 2); B.line(bx + 6, by - 2, bx + 15, by - 13, 0xa07448, 2); for (let i = 0; i < 9; i++) B.ellipse(bx + 6 + (i % 4) * 5, by - 12 + (i % 3) * 4, 2, 1, i % 2 ? 0xc8dc88 : 0x88ac58); }
    if (thrown > 0.95) for (let r = 0; r < 3; r++) { const u = (t * 0.22 + r / 3) % 1; for (let a = 0; a < 90; a++) { const x = 270 + Math.cos(a / 14.3) * u * 150, y = 210 + Math.sin(a / 14.3) * u * 36; if (inPool(x, y) < 0.97 && a % 5) P.put(x, y, mixc(0xf4f8ee, 0x7ab4c4, u)); } }
    D.drawCrowd(f, s, A.mem, 'marah', 15, (i) => {
      const x = 28 + i * 21 + (i > 11 ? 50 : 0), y = 160 + Math.round(Math.abs(i - 7) * 1.4 + h2(i, 32) * 4), drink = (n === -7 && i % 3 === 0) || (n === -4 && i % 3 !== 1);
      return i > 11 ? null : { x, y, scale: 2, dir: n === -6 || n === -5 ? 1 : i % 2 ? 1 : -1, pose: drink ? 'kneel' : 'stand', look: drink || n === -7 ? 'down' : 'ahead', smile: n === -4, hand: n === -6 && i % 3 === 1 ? [8, -18] : n === -7 && i % 3 === 1 ? [3, -20] : null };
    });
    D.drawCast(f, s, A.mem, { moses: { x: n === -5 ? 352 : 316, y: 166, scale: 2, hold: n === -5 && v < 5 ? null : 'staff', dir: n === -5 && v < 1.6 ? 1 : -1, look: n === -5 && v < 1.6 ? 'up' : 'ahead', hand: n === -5 && v > 1.6 && v < 4 ? [9, -16] : n === -4 ? [8, -16] : null } }, { moses: 316 });
    if (n === -5) f.light(404, 130, 60, 0.7 * (1 - s.track('treelit', v > 5 ? 1 : 0, 2)), 1);
  }

  // ================================================================ Elim: palms from underneath
  function paintElim(k) {
    const L = k.layer(560, 270);
    D.paintLand(L, { top: 0, line: 128, seed: 3010, cols: [0xd8cc94, 0xb8bc78, 0x94a862, 0x7a9254, 0x647c4a], marks: [['grass', 16, [0xb8c880, 0x7a9654, 0x4e6a40]]] });
    const palms = [];
    for (let i = 0; i < 26; i++) { const z = i / 25, y = 130 + z * z * 74; palms.push({ L: D.paintPlant(k, 'date', 3020 + (i % 9), 0.55 + z * 0.95 + h2(i, 33) * 0.15), x: (i * 137.5 + h2(i, 34) * 40) % 500 - 10, y }); }
    return { L, palms };
  }
  function elim(f, s, A, t) {
    f.camera(s.track('ecam', s.vt > 0.4 ? 24 : 0, 8));
    D.shine(f, 330, 18, { r: 12, halo: 80 });
    f.layer(A.elim.L, 1, { x: -30 });
    const P = f.at(1);
    const wells = [[70, 146, 14], [170, 142, 12], [286, 144, 13], [398, 142, 12], [470, 152, 15], [120, 168, 20], [230, 166, 19], [352, 170, 21], [44, 206, 28], [440, 206, 28], [170, 226, 36], [330, 230, 38]];
    const pools = () => { for (const [x, y, r] of wells) { P.ellipse(x, y, r + 3, r * 0.3 + 2, 0xd8c8a4); P.ellipse(x, y + 1, r + 1, r * 0.3 + 1, 0x8a7a60); P.ellipse(x, y, r, r * 0.3, (px, py) => ((px + py * 3 + Math.floor(t * 3)) % 17 === 0 ? 0xe4f2ee : py < y ? 0x4a8ca4 : 0x6ab0bc)); } };
    pools();
    for (const p of A.elim.palms) if (p.y < 180) D.place(f, p.L, Math.round(p.x), Math.round(p.y), { sway: true });
    for (const [i, x] of [100, 210, 318, 420].entries()) D.place(f, A.tents[i % 3], x, 158 + (i % 2) * 6);
    D.drawCrowd(f, s, A.mem, 'elim', 16, (i) => { const [wx, wy, r] = wells[(i * 5 + 5) % 12], side = i % 2 ? 1 : -1; return { x: wx + side * (r + 8), y: wy + 3, scale: wy > 160 ? 2 : 1, dir: -side, pose: i % 3 ? 'kneel' : 'stand', look: 'down', smile: true, hold: i % 3 ? null : 'jar' }; });
    for (const p of A.elim.palms) if (p.y >= 180 && (p.x < 110 || p.x > 390)) D.place(f, p.L, Math.round(p.x), Math.round(p.y) + 40);
  }

  // ================================================================ the wilderness of Sin: looking down on the open ground
  const SIN = 100;
  function paintSin(k) {
    const L = k.layer(600, 270);
    D.paintRange(L, { ridge: (x) => 74 + Math.sin(x / 90) * 6 + Math.max(0, Math.sin(x / 41) * 9) + vnoise(x / 14, 0, 3030) * 7, cols: [0xe4a88c, 0xc88a78, 0xa87070, 0x88606c], foot: 0xe0bca0, grain: 18, light: 1, seed: 3031 });
    D.paintLand(L, { top: 0, line: SIN, seed: 3032, cols: [0xe8bc94, 0xe0ae84, 0xd49c74, 0xc68c66, 0xb67c5a], marks: [['ripple', 4, [0xf0ccaa, 0xc08a66, 0xa87252]], ['stone', 1.5, [0xf0d4b4, 0xa87a5e, 0x7a5648]]] });
    // the manna: small round grains, thick in drifts, larger toward us
    const manna = k.layer(600, 270), dew = k.layer(600, 270);
    for (let i = 0; i < 15000; i++) {
      const p = h2(i, 35) ** 0.8, y = Math.round(SIN + 6 + p * 162), x = Math.floor(h2(i, 36) * 600), r = p > 0.5 ? 2 : 1;
      dew.put(x, y, i % 3 ? 0xdce8f0 : 0xb4ccdc);
      if (vnoise(x / (20 + p * 50), y / (5 + p * 12), 3033) < 0.24) continue;
      for (let a = 0; a < r; a++) for (let b = 0; b < r; b++) manna.put(x + a, y + b, b && r > 1 ? 0xe0d4c4 : 0xfffaec);
      if (r > 1) { manna.put(x, y + 2, 0xa07058); manna.put(x + 1, y + 2, 0xa07058); }
    }
    return { L, manna, dew };
  }
  const TENTS = [[40, 122], [92, 116], [146, 120], [204, 114], [262, 118], [318, 114], [374, 120], [432, 116], [486, 122], [12, 140], [470, 142], [70, 136], [408, 136]];
  const QUAIL = ['..hh...', '.hbeb..', '..bbbbb', '.dbbbbd', '..ddd..', '..l.l..'], QPAL = { h: 0x5a3e2c, b: 0xb08858, e: 0xf0e0c0, d: 0x7a5a3c, l: 0x4a3428 };
  function sin(f, s, A, t, v, n) {
    f.camera(s.track('scam', n === 10 || n === 11 ? 30 : n === 27 ? -24 : 0, 4));
    const night = n === 19;
    if (n === 10) D.shine(f, 400, 60, { r: 16, halo: 130, cols: [0xfff8dc, 0xffe6a0] });
    else if (night) { D.overcast(f); D.drawStars(f, t, A.stars, 1); D.moon(f, 400, 30, 0.7, 9); }
    else { const late = [11, 12, 23, 30].includes(n) || (n === 13 && v < 6), early = [13, 14, 15, 16, 17, 20, 22, 24, 31].includes(n); D.shine(f, late ? 440 : early ? 50 : 280, s.track('sy', late || early ? 62 : 24, 4), { r: 12, halo: 90, cols: late ? [0xffc890, 0xf08c5c] : undefined }); }
    f.layer(A.sin.L, 1, { x: -60 });
    if (n === 10 || n === 11) D.pillar(f.at(1, { shadow: false }).as('glory'), t, 410, -12, 98, 26 * s.p('16:10', 3), { fire: 0.35 });
    if (n === 10 || n === 11) f.light(410, 80, 220, 1.1, 1);
    const dew = s.track('dew', n === 13 && v > 6 ? 1 : 0, 2.5);
    if (dew > 0.01) f.layer(A.sin.dew, 1, { x: -60, reveal: dew * 0.8 });
    // how much lies on the ground: thick in the morning, gathered, melted by noon, none on the sabbath
    const lying = { 14: 1, 15: 0.95, 16: 0.85, 17: 0.5, 18: 0.2, 20: 0.85, 21: v < 1.5 ? 0.6 : 0, 22: 0.9, 31: 0.3, 35: 1 }[n] || 0;
    const white = s.track('manna', lying, n === 21 ? 5 : 2.5);
    if (white > 0.01) f.layer(A.sin.manna, 1, { x: -60, reveal: white, seed: 5 });
    // the flesh pots they remember (16:3), a shimmer over the sand
    const pots = s.track('pots', n === 3 ? 1 : 0, 2);
    TENTS.forEach(([x, y], i) => D.place(f, A.tents[i % 3], x, y));
    for (const [i, x] of [-2, 486].entries()) D.place(f, A.big[i], x, 172 + i * 6);
    if (pots > 0.02) {
      const V = f.at(1, { reveal: pots * 0.8, shadow: false }).as('vision');
      for (const [x, y, r] of [[336, 92, 17], [378, 96, 22], [424, 91, 18]]) { V.ellipse(x, y - r * 0.6, r, r * 0.7, (px, py) => (px < x - r * 0.4 ? 0xf0b47c : px < x + r * 0.3 ? 0xd08a58 : 0xa86444)); V.ellipse(x, y - r * 1.2, r * 0.7, 3, 0x7a3c2c); for (let j = 0; j < 14; j++) V.put(x + Math.sin(j * 0.6 + t * 2) * 3, y - r * 1.3 - j, 0xf8ecd8); }
    }
    // cooking fires (16:19, 16:23, 16:30)
    const fires = s.track('fires', night || n === 23 ? 1 : 0, 1.5);
    if (fires > 0.02) for (const [x, y] of [[126, 178], [252, 160], [362, 182]]) { const F = f.at(1); D.fire(F.as('fire'), t + x, x, y, 7, 15 * fires, fires); F.rect(x - 8, y, 17, 2, 0x5a4038); f.light(x, y - 8, 76, 0.9 * fires, 1); if (n === 23) { F.ellipse(x, y - 13, 8, 5, 0x4a3430); F.rect(x - 9, y - 18, 18, 2, 0x6a4a40); } }
    // the quails (16:13): out of the evening, low over the tents and down onto the sand
    const come = s.track('quail', n === 13 && v < 7 ? 1 : 0, n === 13 && v < 7 ? 5 : 1.5);
    if (come > 0.01 && n === 13) for (let i = 0; i < 110; i++) {
      const p = h2(i, 41), tx = 12 + h2(i, 42) * 452, ty = i % 6 ? SIN + 26 + p * 130 : TENTS[i % 8][1] - 17, u = clamp(come * 1.7 - h2(i, 43) * 0.7, 0, 1), x = Math.round(lerp(tx + 400, i % 6 ? tx : TENTS[i % 8][0] + (i % 5) * 5 - 10, u)), y = Math.round(lerp(40 + p * 50, ty, u * u)), B = f.at(1, { reveal: v < 7 ? 1 : come });
      if (u < 0.98) D.bird(B, x, y, { frame: t * 11 + i, color: 0x6a4a34 });
      else (p > 0.35 && i % 6 ? D.scaled(B, x, y, p > 0.75 ? 2 : 1) : B).as('quail').sprite(QUAIL, x, y - 5, QPAL, i % 2 === 0);
    }
    const gather = n === 16 || n === 17 || n === 22, seek = n === 27, home = [19, 24, 25, 26, 28, 29, 30].includes(n), angry = n === 2 || n === 3;
    const bent = (i) => (Math.floor(t * 0.7 + i * 0.37) % 3 === 0 ? 'kneel' : 'work');
    D.drawCrowd(f, s, A.mem, 'sin', 20, (i) => {
      const a = (i / 20) * Math.PI * 2, wide = 26 + ((i * 7) % 20) * 22 + h2(i, 44) * 12, deep = 138 + h2(i, 53) * 108;
      if (seek && i > 5) return { x: TENTS[i % 13][0] + 14, y: TENTS[i % 13][1] + 8, dir: -1, pose: 'sit' };
      if (seek) return { x: 70 + i * 62, y: 176 + (i % 3) * 26, scale: 2, dir: i % 2 ? 1 : -1, look: 'down', pose: i % 2 ? 'stand' : 'work', hand: i % 2 ? [8, -8] : null };
      if (home || n === 23) return n === 23 || night ? { x: [126, 252, 362][i % 3] + (i % 2 ? 1 : -1) * (20 + (i % 4) * 7), y: [180, 162, 184][i % 3] + ((i * 3) % 14) - 4, scale: 1 + (i % 3 !== 1), dir: i % 2 ? -1 : 1, pose: n === 23 && i % 4 === 0 ? 'work' : 'sit' }
        : { x: 34 + (i % 10) * 46 + h2(i, 47) * 14, y: i < 10 ? 132 + (i % 3) * 4 : 168 + (i % 4) * 7, scale: i < 10 ? 1 : 2, dir: i % 2 ? 1 : -1, pose: n === 28 && i % 3 === 0 ? 'stand' : 'sit', look: n === 28 ? 'down' : 'ahead', smile: n === 30, hold: n === 24 || n === 25 ? 'sack' : null };
      if (gather || n === 14 || n === 15 || n === 20 || n === 21 || n === 35) {
        const rows = n === 14 ? 6 : 20;
        if (i >= rows) return null;
        const up = n === 22 || n === 21;
        return { x: Math.round(n === 14 ? 60 + i * 70 : wide), y: Math.round(n === 14 ? 138 + (i % 2) * 6 : deep), scale: n === 14 || deep < 160 ? 1 : 2, dir: i % 2 ? 1 : -1, look: 'down', hold: up ? 'sack' : null,
          pose: n === 14 ? 'stand' : n === 15 ? (i % 2 ? 'kneel' : 'stand') : gather || n === 35 ? bent(i) : n === 20 && i % 3 ? 'stand' : 'stand', hand: n === 15 && i % 2 === 0 ? [7, -14] : n === 20 && i % 3 === 0 ? [3, -20] : null };
      }
      // the congregation before Moses and Aaron
      const away = n === 4 || n === 5 || n === 11;
      if (away) return { x: 24 + (i % 10) * 27 + (h2(i, 49) * 12 | 0), y: 130 + (i % 4) * 3 + (i > 9 ? 13 : 0), dir: 1, pose: i % 3 ? 'sit' : 'stand', look: 'down' };
      const near = angry ? 34 : 0, row = Math.floor(i / 5), c = i % 5;
      return { x: Math.round(34 + c * 50 + (row % 2) * 24 + h2(i, 50) * 16 + near - (n === 1 ? 10 : 0)), y: Math.round(146 + row * 22 + h2(i, 51) * 12), scale: 2, dir: n === 10 ? 1 : 1, look: n === 10 ? 'up' : n === 1 || n === 3 ? 'down' : 'ahead', pose: n === 1 || n === 7 || n === 8 || (n === 12 && i % 2) || (n === 18 && i % 2) || (n === 3 && i % 3 === 0) ? 'sit' : 'stand', hand: angry && i % 3 === 1 ? [8, -19] : n === 18 ? [7, -10] : n === 31 ? [4, -17] : null, smile: n === 31 || n === 12 };
    }, { dur: 3 });
    const lead = {
      moses: { x: n === 10 || n === 11 ? 350 : n === 20 ? 250 : n === 28 ? 380 : 344, y: n >= 24 && n <= 30 ? 224 : 214, scale: 3, hold: 'staff', dir: n === 10 || n === 11 || n === 28 ? 1 : -1, look: n === 4 || n === 5 || n === 11 || n === 28 ? 'up' : 'ahead',
        hand: { 5: [5, -20], 6: [8, -16], 8: [9, -14], 12: [7, -12], 15: [8, -6], 16: [9, -10], 19: [8, -14], 20: [9, -18], 23: [8, -12], 25: [7, -14], 26: [8, -8], 29: [9, -12] }[n] || null, pose: n === 30 ? 'sit' : 'stand' },
      aaron: { x: 412, y: 222, scale: 3, dir: n === 10 ? 1 : -1, look: n === 10 ? 'up' : 'ahead', hand: { 7: [8, -14], 9: [6, -8], 10: [9, -16] }[n] || null, pose: n === 30 ? 'sit' : 'stand' },
    };
    if (n === 14 || n === 17 || n === 27 || n === 35 || n === 21) delete lead.moses;
    if (n > 12 && ![24, 25, 26, 30].includes(n)) delete lead.aaron;
    if (n === 18 || n === 31) lead.moses = undefined;
    if (n === 22) for (const [i, who] of ['amram', 'nahor', 'cainan'].entries()) lead[`ruler${i}`] = { person: who, x: 412 + i * 26 - (i === 2 ? 10 : 0), y: 220 + i * 9, scale: 3, dir: -1, turban: [0xe8dcc4, 0xa85a48], hand: i === 0 ? [8, -14] : null };
    if (n === 17 || n === 18 || n === 31) {
      lead.measurer = { person: 'amram', x: 330, y: 250, scale: 3, dir: 1, pose: 'kneel', look: 'down', hand: n === 18 && Math.sin(t * 1.6) > 0 ? [7, -10] : [7, -5] };
      lead.wife = { x: 408, y: 250, scale: 3, dir: -1, pose: 'kneel', look: n === 31 ? 'ahead' : 'down', smile: true, hand: n === 31 ? [4, -10] : [7, -6] };
    }
    for (const k of Object.keys(lead)) if (!lead[k]) delete lead[k];
    D.drawCast(f, s, A.mem, lead, { moses: 344, aaron: 412, ruler0: 500, ruler1: 520, ruler2: 540, measurer: 330, wife: 408 }, { fade: 1.2 });
    // the omer between them, level full (16:18); the leftovers alive with worms (16:20) or still sweet (16:24)
    const bowl = s.track('bowl', [17, 18, 20, 24, 31].includes(n) ? 1 : 0, 1.2);
    if (bowl > 0.02) {
      const bx = n === 20 ? 318 : n === 24 ? 290 : 369, by = 252, B = f.at(1, { reveal: bowl }).as('omer');
      B.poly([[bx - 17, by - 16], [bx + 17, by - 16], [bx + 12, by], [bx - 12, by]], (x) => (x < bx - 5 ? 0xd0885e : x < bx + 7 ? 0xb06a48 : 0x86503c));
      B.ellipse(bx, by - 16, 17, 4, 0x6e4434); B.ellipse(bx, by - 17, 14, 4, n === 20 ? 0x9a9468 : 0xfff8e8);
      if (n === 20) for (let i = 0; i < 9; i++) B.line(bx - 13 + i * 3, by - 18 - Math.round(Math.sin(t * 3 + i * 2) * 2), bx - 11 + i * 3, by - 19 + Math.round(Math.sin(t * 3 + i * 2) * 2), i % 2 ? 0xf0d8c0 : 0x5a5038, 2);
      else for (let i = 0; i < 16; i++) B.put(bx - 12 + ((i * 7) % 25), by - 18 + (i % 3), 0xd8c8a8);
    }
  }

  // ================================================================ the jar laid up before the LORD
  function paintInner(k) {
    const L = k.layer(520, 270), floor = 214;
    for (let y = 0; y < 270; y++) for (let x = 0; x < 520; x++) {
      const fold = Math.sin(x / 11 + Math.sin(x / 37) * 2 + y / 160), near = 1 - Math.min(1, Math.hypot((x - 260) / 270, (y - 150) / 170));
      if (y < floor) L.put(x, y, mixc(mixc(0x4a2c2c, 0x9a5c48, clamp(near * 0.8 + fold * 0.22 + (D.bayer(x, y) - 0.5) * 0.12, 0, 1)), 0x24161c, y < 90 ? (90 - y) / 130 : 0));
      else L.put(x, y, (y - floor) % 14 < 2 ? 0x6a3a34 : (x + (y - floor) * 2) % 28 < 5 ? 0xb8805a : mixc(0x9a5644, 0x5e3230, (y - floor) / 60));
    }
    L.rect(0, floor - 2, 520, 3, 0x3a2222);
    L.poly([[196, 206], [324, 206], [336, 216], [184, 216]], 0xc8b496); L.rect(184, 216, 152, 20, (x, y) => ((x + y * 3) % 23 === 0 ? 0x7a6856 : 0xa08c74)); // a low table of stone
    return L;
  }
  function jar(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f);
    f.layer(A.inner, 1, { x: -20 });
    const P = f.at(1), J = P.as('jar'), full = s.track('fill', n >= 33 ? 1 : 0, 3), up = n === 34 ? 0 : 0;
    const cx = 240, foot = 212 - up;
    for (let y = 0; y < 56; y++) { const u = y / 56, half = Math.round(u < 0.1 ? 15 : u < 0.22 ? 11 : 11 + Math.sin(clamp((u - 0.2) / 0.8, 0, 1) * Math.PI * 0.86) * 18); for (let x = -half; x <= half; x++) { const m = x / half; J.put(cx + x, foot - 56 + y, y === 30 || y === 33 ? 0x8a4430 : m < -0.55 ? 0xf0b080 : m < 0.1 ? 0xd88c5e : m < 0.6 ? 0xb46a48 : 0x864a38); } }
    J.ellipse(cx, foot - 56, 15, 3, 0x5a3028);
    if (full > 0.05) J.ellipse(cx, foot - 56, Math.round(13 * full), 3, 0xfff6e0);
    if (n === 33 && v < 5) for (let i = 0; i < 16; i++) { const u = (t * 0.9 + i / 16) % 1; J.rect(cx + 12 - u * 12 + h2(i, 48) * 6, foot - 92 + u * u * 34, 2, 2, 0xfff6e0); }
    if (n === 36) { // an omer beside the ephah it is the tenth of
      for (let i = 0; i < 1; i++) { P.as('ephah').poly([[322, 172], [386, 172], [378, 232], [330, 232]], (x, y) => ((Math.floor(x / 4) + Math.floor(y / 4)) % 2 ? 0xc89a5c : 0x9a6e40)); P.ellipse(354, 172, 32, 7, 0x5a3c28); P.ellipse(354, 171, 28, 5, 0xe8c888); }
      P.as('omer').poly([[142, 216], [172, 216], [167, 232], [147, 232]], (x) => (x < 152 ? 0xd88c5e : 0xa8644a)); P.ellipse(157, 216, 15, 4, 0x5a3028); P.ellipse(157, 215, 12, 3, 0xfff6e0);
    }
    const lampY = 200; P.poly([[284, lampY], [306, lampY], [302, lampY + 7], [288, lampY + 7]], 0xb4704c); D.fire(P.as('lamp'), t, 304, lampY - 1, 2, 11, 1);
    f.light(300, lampY - 12, 190, 1.05, 1);
    if (n === 34) { f.light(240, 120, 150, 0.8 * s.p('16:34', 3), 1); }
    D.drawCast(f, s, A.mem, n === 36 ? {} : {
      jmoses: { person: 'moses', x: 118, y: 250, scale: 3, dir: 1, hand: n === 32 ? [9, -13] : n === 33 ? [8, -8] : null, hold: n === 32 ? null : null },
      jaaron: { person: 'aaron', x: n === 32 ? 392 : n === 33 ? 318 : 352, y: 254, scale: 3, dir: -1, pose: n === 34 ? 'kneel' : 'stand', look: n === 34 ? 'down' : 'ahead', hand: n === 33 ? [13, -20] : null } }, { jmoses: 118, jaaron: 392 });
  }

  D.scene({
    id: 'manna',
    textArea: 'top',
    verses: {
      '15:22': 'A long file of people crosses the black flint of Shur, heads down: three days, and no water.',
      '15:23': 'Marah: one brown pool. They kneel, taste it, and cannot drink, for it is bitter.',
      '15:24': 'They turn on Moses along the shore: what shall we drink?',
      '15:25': 'Moses cries to the LORD, who shows him a tree; he throws it in, and the brown water clears.',
      '15:26': 'The people drink the sweet water: I am the LORD who heals you.',
      '15:27': 'Elim: twelve wells of bright water under seventy palms, and Israel camps beside them.',
      '16:1': 'The wilderness of Sin, bare red sand to the horizon. The people sit down tired before their tents.',
      '16:2': 'The whole congregation murmurs against Moses and Aaron.',
      '16:3': 'Some sink down, thinking of the flesh pots of Egypt: you have brought us here to kill us with hunger.',
      '16:4': 'Moses looks up as the LORD speaks: behold, I will rain bread from heaven for you.',
      '16:5': 'On the sixth day it shall be twice as much as they gather daily.',
      '16:6': 'Moses holds out his hand to the people: at evening you will know who brought you out of Egypt.',
      '16:7': 'Aaron speaks: in the morning you will see the glory of the LORD; what are we, that you murmur against us?',
      '16:8': 'Moses: flesh in the evening and bread in the morning; your murmurings are against the LORD, not us.',
      '16:9': 'Moses bids Aaron call them all: come near before the LORD.',
      '16:10': 'Aaron points to the wilderness; they turn, and the glory of the LORD burns gold in the cloud.',
      '16:11': 'The light goes down toward evening, and the LORD speaks to Moses out of the cloud.',
      '16:12': 'I have heard them: at evening you shall eat flesh, and in the morning be filled with bread.',
      '16:13': 'Quails come in on the dusk and cover the camp, tents and sand; then it is morning, and dew lies all round.',
      '16:14': 'The dew lifts, and the ground is white with a small round thing, fine as frost.',
      '16:15': 'They kneel and hold it up to one another: what is it? This is the bread the LORD has given you.',
      '16:16': 'Moses tells them to gather an omer for each person, and they bend to it.',
      '16:17': 'All over the white ground they gather, some more, some less.',
      '16:18': 'A man and his wife level it in an omer: no one has too much, and no one too little.',
      '16:19': 'Night, and fires. Moses warns them to leave none of it till morning.',
      '16:20': 'Morning: a bowl that was kept is crawling with worms, and Moses is angry.',
      '16:21': 'They gather every morning; the sun climbs hot, and what is left melts from the sand.',
      '16:22': 'The sixth day: every sack holds twice as much, and the rulers come to tell Moses.',
      '16:23': 'Pots over the evening fires. Bake and boil today, Moses says; tomorrow is the holy sabbath.',
      '16:24': 'In the morning the bowl they laid up is still white and sweet.',
      '16:25': 'Eat that today, Moses says; the field behind him is bare.',
      '16:26': 'Six days you shall gather it, but on the sabbath there will be none.',
      '16:27': 'A few go out to look all the same, and find only sand.',
      '16:28': 'The LORD speaks to Moses: how long will you refuse to keep my commandments?',
      '16:29': 'Let every man stay in his place on the seventh day; the LORD has given you the sabbath.',
      '16:30': 'Evening, and the people rest by their tents.',
      '16:31': 'They taste it, white as coriander seed, like wafers made with honey, and call it manna.',
      '16:32': 'By lamplight a clay jar stands ready: keep an omer of it, for those who come after to see.',
      '16:33': 'Aaron fills the jar with manna while Moses watches.',
      '16:34': 'He lays it up before the LORD, kneeling, and the light gathers round it.',
      '16:35': 'Morning after morning the ground is white and they gather, for forty years, to the border of Canaan.',
      '16:36': 'An omer bowl beside the great ephah basket: it is the tenth part.',
    },
    setup(k) {
      const tents = [[0x9a7458, 0x74543f, 0x50392e], [0x7e5c4a, 0x5e4438, 0x40302a], [0xac8860, 0x846448, 0x5c4434]].map((cols, i) => D.paintTent(k, { w: 38 + i * 6, h: 19 + i, poles: 3, cols }));
      const big = [[0xa07a5c, 0x7a5a44, 0x543e32], [0x8a6450, 0x68493c, 0x483229]].map((cols, i) => D.paintTent(k, { w: 104, h: 54, poles: 3, cols, stripe: i ? 0x8a4a3c : 0xc0a078 }));
      return { mem: {}, tents, big, stars: D.makeStars(140, 520, 90), shur: paintFlint(k), marah: paintFlint(k, true), bitter: paintWater(k, [0x7a5a34, 0x46321e]), sweet: paintWater(k, [0x6ec4c8, 0x1e6c94]),
        tree: D.paintPlant(k, 'acacia', 3005, 0.95, [0xb0bc7c, 0x86985c, 0x627848, 0x465a3a]), elim: paintElim(k), sin: paintSin(k), inner: paintInner(k) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n, v), { shur: 116, marah: 116, elim: 128, sin: SIN, jar: 100 }[where], n === 13 ? 2 : 3);
      f.haze = 0.09; f.wash = 0.6;
      ({ shur, marah, elim, sin, jar })[where](f, s, A, t, v, n);
      A.where = where; A.n = n;
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'shur') D.haze(f, t, 108, 150, 0xf4ead4, 0.35, 0.8);
      if (n === 13 && s.vt > 6) D.haze(f, t, 104, 200, 0xe8f0f4, 0.4, 0.5);
      if (n === 14 && s.vt < 4) D.haze(f, t, 104 - s.vt * 6, 200 - s.vt * 20, 0xe8f0f4, 0.4 * (1 - s.vt / 4), 0.6);
      if (n === 4 || n === 5) D.particles(t, n === 5 ? 0.02 : 0.05, 5, (i, age, u) => { const x = h2(i, 61) * 480, y = 10 + age * 34; const a = Math.sin(u * Math.PI) * 0.7; f.add(x, y, a, a * 0.92, a * 0.7); f.add(x + 1, y, a * 0.6, a * 0.5, a * 0.4); });
      if (n === 21) D.haze(f, t * 2, 100, 170, 0xfff0d0, 0.25, 1);
      if (n === 34) D.shaft(f, t, 240, 214, 0.5 * s.p('16:34', 3), { spread: 40, lean: 0 });
      if (n === 23) D.particles(t, 0.35, 5, (i, age, u) => f.puff([126, 252, 362][i % 3] + age * 3, 150 - age * 12, 3 + age * 2, 0.25 * (1 - u), 0x9a8a88));
    },
  });
})(globalThis.Diorama);
