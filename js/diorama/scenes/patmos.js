// Revelation 1. A black island in a dark sea, with one man on it; a long vault where a few hear the letter read; a wall of cloud
// with the light behind it, over all the kindreds of the earth; a sea cave looking out to the dawn; and then a night with no walls,
// a floor like still water, seven golden lampstands as tall as trees, and One in white among them. Its own: how small John is.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, mixc } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];

  // ---------------------------------------------------------------- shared by the scenes of Revelation
  // a line through points, smoothed, with a little roughness
  const through = (pts, rough, seed) => (x) => {
    let i = 0;
    while (i < pts.length - 2 && x > pts[i + 1][0]) i++;
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], u = clamp((x - x0) / (x1 - x0), 0, 1);
    return lerp(y0, y1, u * u * (3 - 2 * u)) + (rough ? (vnoise(x / 9, 1, seed) - 0.5) * rough * 2 + (vnoise(x / 3, 2, seed) - 0.5) * rough : 0);
  };
  // heaped cloud: round after round, each lit on the side toward (lx, ly); cols light to dark
  function billows(L, rounds, lx, ly, cols, o) {
    o = o || {};
    for (const [cx, cy, r, dim] of rounds) {
      const ax = lx - cx, ay = ly - cy, al = Math.hypot(ax, ay) || 1;
      for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r, d = dx * dx + dy * dy;
        const ragged = 1 - vnoise(x / 5, y / 5, 77) * 0.22;
        if (d > ragged) continue;
        const face = (dx * ax + dy * ay) / al, z = Math.sqrt(1 - Math.min(1, d));
        const tone = (dim || 0) + (o.base ?? 2.2) - face * 2.1 - z * 0.5 + (vnoise(x / 6, y / 4, 78) - 0.5) * 0.9;
        L.put(x, y, pick(cols, tone, x, y));
      }
    }
  }
  // someone in a long robe, tall, facing us; the face is only light. arms: each a path of [x, y, half] from shoulder to hand
  function robed(L, cx, foot, h, o) {
    const C = o.cols, sh = foot - h * 0.8, neck = foot - h * 0.86, N = o.folds || 9;
    const wide = (v) => h * (0.115 + (v < 0.16 ? Math.sin((v / 0.16) * 1.57) * 0.03 - 0.02 : 0.01) - 0.03 * Math.exp(-(((v - 0.27) / 0.1) ** 2)) + 0.085 * v ** 1.5);
    for (let y = Math.floor(sh - h * 0.03); y <= foot; y++) {
      const v = clamp((y - sh) / (foot - sh), 0, 1), w = y < sh ? h * 0.07 + (y - sh + h * 0.03) : wide(v), hem = foot - Math.abs(Math.sin((y + cx) * 0.4)) * 2;
      for (let x = -w; x <= w; x++) {
        const u = x / w;
        if (y > hem - Math.abs(Math.sin(u * N)) * h * 0.012) continue;
        const fold = Math.sin(u * N * (0.7 + v * 0.3) + Math.sin(v * 5 + u * 2) * 0.7) * (0.25 + v * 0.7);
        L.put(cx + x, y, pick(C, 0.9 + Math.abs(u + 0.2) ** 2 * 1.9 + fold * 0.8 + v * 0.35, cx + x, y));
      }
    }
    if (o.girdle) for (let j = 0; j < h * 0.035; j++) for (let x = -h * 0.1; x <= h * 0.1; x++) L.put(cx + x, foot - h * 0.63 + j + Math.abs(x) * 0.08, pick([0xfff4b0, 0xf4c458, 0xc48434, 0x8c5428], Math.abs(x) / (h * 0.06) + j * 0.3, x, j));
    if (o.girdle) for (const s of [1, 3]) for (let j = 0; j < h * 0.2; j++) L.put(cx + s * h * 0.012 + Math.sin(j / 7) * 1.2, foot - h * 0.6 + j, j % 5 ? 0xf4c458 : 0xc48434);
    for (const arm of o.arms || []) for (let i = 0; i < arm.length - 1; i++) {
      const [x0, y0, r0] = arm[i], [x1, y1, r1] = arm[i + 1], len = Math.hypot(x1 - x0, y1 - y0) * 1.4;
      for (let q = 0; q <= len; q++) {
        const u = q / len, x = lerp(x0, x1, u), y = lerp(y0, y1, u), r = lerp(r0, r1, u);
        for (let j = -r; j <= r * (1 + (o.sleeve || 0.9) * (i === arm.length - 2 ? u : 0.2)); j++) L.put(cx + x, foot + y + j, pick(C, 0.7 + ((j + r) / (r * 2)) * 1.9 + Math.sin(q / 4) * 0.35, cx + x, foot + y + j));
      }
      if (i === arm.length - 2) L.ellipse(cx + x1, foot + y1, h * 0.022, h * 0.022, o.skin || 0xf0c090);
    }
    const hy = foot - h * 0.93, hr = h * 0.062, H = o.hair;
    if (H) for (let y = -hr * 1.35; y < hr * 2.6; y++) { const w = y < 0 ? Math.sqrt(Math.max(0, 1 - (y / (hr * 1.35)) ** 2)) * hr * 1.35 : hr * (1.35 + y / hr * 0.16); for (let x = -w; x <= w; x++) L.put(cx + x, hy + y, pick(H, Math.abs(x / w) * 1.8 + Math.sin(x * 1.3 + Math.sin(y / 4)) * 0.4, x, y)); }
    for (let y = -hr * 1.1; y <= hr * 1.1; y++) for (let x = -hr * 0.85; x <= hr * 0.85; x++) { const d = Math.hypot(x / 0.85, y / 1.1) / hr; if (d < 1) L.glow(cx + x, hy + y, [1, 0.97 - d * 0.08, 0.86 - d * 0.3], 1.1); }
    if (o.feet) for (const s of [-1, 1]) for (let j = -h * 0.02; j < h * 0.02; j++) for (let x = -h * 0.022; x < h * 0.022; x++) L.glow(cx + s * h * 0.045 + x, foot + j, [1, 0.72 - j * 0.02, 0.32], 1.05);
    return { hx: cx, hy, r: hr };
  }
  // two wings behind a person `k` times life size whose feet are at (x, y); lift 0 folded, 1 spread: an arm that rises from the
  // shoulder and bends, and long feathers hanging from it
  function wings(P, x, y, k, dir, lift, t, cols) {
    const C = cols || [0xffffff, 0xf4ecdc, 0xd8ccd0, 0xa8a4bc], beat = Math.sin(t * 1.7) * 2.2 * k * lift;
    for (const side of [1, -1]) {
      const out = side > 0 ? -dir : dir, reach = k * (6 + lift * (side > 0 ? 17 : 13)), rise = k * (3 + lift * 11) + beat, n = Math.ceil(reach * 1.3);
      for (let i = n; i >= 0; i--) {
        const u = i / n, bx = x + out * (k * 1.5 + reach * u), by = y - 19 * k - Math.sin(Math.min(1, u * 1.25) * 1.9) * rise + (u > 0.8 ? (u - 0.8) * rise * 1.6 : 0);
        const len = k * (7 + u * 15 - Math.max(0, u - 0.82) * 38), sweep = out * (0.12 + u * 0.42 * lift), notch = i % Math.max(2, Math.round(1.6 * k)) === 0 ? 1 : 0;
        for (let q = 0; q < len - notch * k; q++) {
          const v = q / len, tone = (side > 0 ? 0 : 0.8) + v * 1.5 + notch * 0.8 + (Math.abs(v - 0.36) < 0.05 ? 0.9 : 0);
          P.put(bx + sweep * q, by + q, C[clamp(Math.floor(tone), 0, 3)]);
          P.put(bx + sweep * q + out, by + q, C[clamp(Math.floor(tone), 0, 3)]);
        }
      }
    }
  }
  // a lampstand of beaten gold, h high, for D.place; the bowl is at the top, in the middle
  function lampstand(k, h) {
    const w = Math.round(h * 0.42) | 1, L = k.layer(w, h), m = (w - 1) / 2, G = [0xfffad0, 0xfcd870, 0xe0a040, 0xa8682c, 0x6c3c28];
    const half = (v) => {
      if (v < 0.045) return 0.17;
      if (v < 0.09) return 0.1 + (0.09 - v) * 0.6;
      if (v > 0.9) return 0.03 + (v - 0.9) * -0.1 + 0.03 * Math.sin((1 - v) * 40);
      for (const [c, r, tall] of [[0.2, 0.055, 0.03], [0.4, 0.075, 0.035], [0.62, 0.06, 0.03], [0.8, 0.075, 0.03]]) if (Math.abs(v - c) < tall) return 0.02 + r * Math.sqrt(1 - ((v - c) / tall) ** 2) * 0.8;
      return 0.02 + 0.006 * Math.sin(v * 60);
    };
    for (let y = 0; y < h; y++) {
      const v = y / h, r = Math.max(1.4, (y < h * 0.05 ? 0.12 : half(v)) * h);
      const foot = v > 0.93 ? (v - 0.93) / 0.07 : 0, rr = foot ? h * (0.03 + 0.15 * foot ** 1.4) : r;
      for (let x = -rr; x <= rr; x++) L.put(m + x, y, pick(G, 1 + (x / rr + 0.35) ** 2 * 2.2 + (y % Math.max(4, Math.round(h * 0.05)) === 0 ? 0.6 : 0), x, y));
    }
    return L;
  }
  const FLAME = (P, t, x, y, k) => {
    for (let j = 0; j < 15 * k; j++) { const v = j / (15 * k), w = Math.sin((0.22 + v * 0.78) * 3.14) * 4.4 * k * (1 - v * 0.4), sway = Math.sin(t * 5 + x + j * 0.4) * v * 1.2 * k; for (let i = -w; i <= w; i++) P.glow(x + i + sway, y - j, Math.abs(i) < w * 0.5 && v < 0.6 ? [1, 0.98, 0.8] : [1, 0.8 - v * 0.24, 0.34], 1.15); }
  };
  Object.assign(D.REV = D.REV || {}, { pick, through, billows, robed, wings, lampstand, flame: FLAME });

  // ---------------------------------------------------------------- this chapter
  D.PEOPLE.patmosJohn = { ...D.PEOPLE.john, hair: [0xf0ece4, 0xc4c0c0], beard: true, cloth: [0xf0cc7c, 0xc89c50, 0x906c3c] };
  D.PEOPLE.patmosReader = { ...D.PEOPLE.noah, cloth: [0xe8b070, 0xbc7c48, 0x804c34] };
  const WHITE = [0xffffff, 0xf4e8d4, 0xc4b4ac];
  const placeOf = (n) => (n <= 2 || n === 4 || n === 9 ? 'isle' : n === 3 || n === 5 || n === 6 ? 'vault' : n <= 8 ? 'clouds' : n <= 11 ? 'cave' : 'lamps');
  const SKIES = {
    deep: { cols: [0x080c24, 0x0f1a3c, 0x1c305c, 0x34507c, 0x6c84a0], amb: [0.5, 0.58, 0.82] },
    first: { cols: [0x101c40, 0x283c68, 0x54648c, 0x98889c, 0xe8b494], amb: [0.62, 0.62, 0.8] },
    letter: { cols: [0x0c1230, 0x1c2450, 0x383868, 0x6c4c74, 0xb46c70], amb: [0.5, 0.5, 0.74] },
    gale: { cols: [0x34444c, 0x506468, 0x748888, 0xa0aca4, 0xd0ccb4], amb: [0.76, 0.82, 0.86] },
    vault: { cols: [0x0c1434, 0x1c2c5c, 0x34508c, 0x7088b0, 0xe0b8a8], amb: [0.52, 0.48, 0.66] },
    glory: { cols: [0x283868, 0x5c6490, 0xa88c9c, 0xf0bc8c, 0xffe8b0], amb: [0.78, 0.7, 0.76] },
    alpha: { cols: [0x5878a8, 0xa0b0c0, 0xf0dcb8, 0xfff0c0, 0xfffce4], amb: [0.98, 0.9, 0.82] },
    dawn: { cols: [0x406890, 0x7c98a8, 0xc8bca4, 0xf8d490, 0xffecac], amb: [0.6, 0.58, 0.68] },
    night: { cols: [0x050618, 0x0a0c28, 0x141440, 0x28204c, 0x4c3454], amb: [0.62, 0.6, 0.76] },
    sun: { cols: [0x14143c, 0x302458, 0x64406c, 0xb87468, 0xf4bc78], amb: [0.9, 0.82, 0.82] },
  };
  const skyOf = (n) => ({ 1: 'deep', 2: 'first', 3: 'vault', 4: 'letter', 5: 'vault', 6: 'vault', 7: 'glory', 8: 'alpha', 9: 'gale', 10: 'dawn', 11: 'dawn', 16: 'sun' })[n] || 'night';

  // ---------------------------------------------------------------- the isle that is called Patmos
  const SEA = 176, CRAG = through([[96, 190], [128, 176], [160, 158], [196, 151], [250, 148], [276, 128], [300, 84], [330, 58], [350, 66], [378, 104], [404, 118], [430, 98], [462, 112], [520, 150], [580, 178]], 3, 11);
  function paintIsle(k) {
    const rock = k.layer(560, 170), coast = k.layer(620, 30), skerry = k.layer(120, 40);
    D.paintRange(rock, { ridge: (x) => CRAG(x) - 40, cols: [0xb4acb4, 0x7c7c90, 0x50546c, 0x30364c], grain: 15, strata: 9, light: -1, seed: 12 });
    // the sea has cut the foot of it: nothing below the tide line, and a broken white edge
    for (let x = 0; x < 560; x++) { const edge = Math.round(SEA + 8 + Math.sin(x / 17) * 3 + vnoise(x / 6, 1, 13) * 5 - 40); for (let y = edge; y < 170; y++) rock.mask[y * 560 + x] = 0; for (let j = 0; j < 3; j++) if (rock.mask[(edge - 1 - j) * 560 + x]) rock.put(x, edge - 1 - j, j === 0 ? 0xdce8ec : 0x282e44); }
    D.paintRange(coast, { ridge: (x) => 16 - 9 * Math.exp(-(((x - 90) / 50) ** 2)) - 7 * Math.exp(-(((x - 220) / 60) ** 2)) - 8 * Math.exp(-(((x - 420) / 70) ** 2)) + vnoise(x / 14, 1, 14) * 5, cols: [0x74809c, 0x5c6888, 0x485474, 0x3c4868], grain: 26, seed: 15 });
    D.paintRange(skerry, { ridge: (x) => 34 - 24 * Math.exp(-(((x - 60) / 26) ** 2)) + vnoise(x / 5, 1, 16) * 6, cols: [0x7c7c90, 0x50546c, 0x30364c, 0x20263c], grain: 10, seed: 17 });
    for (let x = 0; x < 120; x++) for (let y = 34; y < 40; y++) skerry.mask[y * 120 + x] = 0;
    return { rock, coast, skerry };
  }
  function isle(f, s, A, t, v, n) {
    const I = A.isle, P = f.at(1), rough = n === 9 ? 0.75 : 0.2;
    f.camera(s.track('isleCam', n === 4 ? -104 : 0, 5));
    if (n !== 9) D.drawStars(f, t, A.stars, n === 2 ? 0.4 : 0.9); 
    if (n === 1) D.moon(f, 64, 118, 0.2, 7);
    if (n === 9) D.overcast(f);
    f.layer(I.coast, 1, { x: -160, y: SEA - 28 });
    const cols = s.track('seaCols', (n === 9 ? [0xe4ece4, 0x84a09c, 0x587c80, 0x34545c] : n === 2 ? [0xf0c4a4, 0x586c90, 0x344870, 0x1c2c50] : [0x8ca4bc, 0x2c4468, 0x1a2c50, 0x0e1a38]).flatMap(D.rgb), 2);
    D.drawSea(f, t, SEA, [0, 1, 2, 3].map((i) => cols.slice(i * 3, i * 3 + 3)), rough);
    f.layer(I.skerry, 1, { x: 16, y: 180 });
    f.layer(I.rock, 1, { x: -40, y: 40 });
    if (n === 4) [-88, -62, -38, -12, 14, 40, 66].forEach((x, i) => {
      const k = clamp((v - 0.5 - i * 0.42) / 0.5, 0, 1), y = SEA - 9 - Math.round(h2(i, 21) * 5);
      if (k > 0) { const G = f.at(1); for (let a = -1; a <= 1; a++) { G.glow(x + a, y, [1, 0.84, 0.5], k * 1.2); G.glow(x, y + a, [1, 0.84, 0.5], k * 1.2); } for (let j = 0; j < 15; j++) if (h2(j, i) > 0.3) G.glow(x + Math.round(Math.sin(t * 2 + j) * 1.4), SEA + 2 + j * 2, [0.9, 0.66, 0.36], 0.7 * k * (1 - j / 18)); f.light(x, y, 18, 0.7 * k, 1); }
    });
    const J = 196, foot = (x) => Math.round(CRAG(x + 40) + 3);
    if (n === 1) {
      const u = D.smooth(clamp(v / 3, 0, 1)), ax = Math.round(lerp(240, 172, u)), ay = Math.round(lerp(60, foot(172) - 14, u)), Q = f.at(1);
      wings(Q, ax, ay, 1, 1, 1, t * 2); D.person(Q, ax, ay, { who: 'angel', dir: 1, cloth: WHITE, hand: v > 3 ? [8, -16] : null });
      f.light(ax, ay - 14, 90, 1.1, 1); A.angel = [ax, ay];
    }
    const cast = { patmosJohn: { x: n === 2 ? 210 : J, dir: n === 1 ? -1 : n === 9 ? -1 : -1, look: n === 1 ? 'up' : 'ahead', pose: n === 1 && v > 2.4 ? 'kneel' : n === 9 ? 'sit' : 'stand', hand: n === 2 && v > 1 ? [8, -18] : n === 4 ? [8, -16] : null } };
    if (n === 9) cast.patmosJohn.look = v > 2.5 ? 'up' : 'down';
    D.drawCast(f, s, A.mem, cast, { patmosJohn: J }, { feet: foot, wind: n === 9 ? 1.4 : 0.6 });
    f.light(J, foot(J) - 14, 46, n === 9 ? 0.35 : 0.6, 1);
    if (n === 2) f.light(60, SEA, 260, 0.5, 1);
  }

  // ---------------------------------------------------------------- they that hear the words
  function paintVault(k) {
    const L = k.layer(480, 270), C = [0xf4d0a0, 0xc89478, 0x946468, 0x64485c, 0x40304c, 0x281e38, 0x181428], vx = 262, vy = 146;
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const dx = (x - vx) / 1.12, dy = y - vy;
      const r = dy < 0 ? Math.hypot(dx, dy) : Math.abs(dx);
      const fy = dy > 0 ? dy / 0.56 : 0;
      const floor = fy > r, d = floor ? fy : r;                      // how near: 0 at the far end
      if ((dy < 0 ? Math.hypot(dx, dy) : Math.abs(dx)) < 46 && dy < 26) continue;
      const z = 5200 / Math.max(20, d), ring = Math.floor(z / 9), a = floor ? dx / Math.max(1, d) * 5 : Math.atan2(dy, dx) * 6;
      const stone = Math.floor(a + (ring % 2) * 0.5), seam = D.mod(z / 9, 1) < 0.09 || D.mod(a + (ring % 2) * 0.5, 1) < 1.1 / Math.max(12, d) * 5;
      const rib = !floor && D.mod(z, 36) < 8;
      let tone = 1.7 + (floor ? clamp((d - 40) / 160, 0, 1) * 1.8 : 0.8 + clamp((d - 50) / 190, 0, 1) * 2.9) + (h2(ring, stone + 40) - 0.5) * 0.9 + (seam ? 0.9 : 0) + (rib ? -0.9 : 0) + (vnoise(x / 7, y / 5, 31) - 0.5) * 0.7;
      if (d < 50 && !floor) tone = 0.4;
      L.put(x, y, pick(C, tone, x, y));
    }
    const town = k.layer(140, 60); D.paintVillage(town, { x0: 8, x1: 130, base: (x) => 58, cols: [0x90a0b8, 0x6c7ca0, 0x505c88, 0x384070], rows: 3, seed: 33, lit: 0.5 });
    return { L, town };
  }
  const HEARERS = [[150, 238, 1, 'ruth', 'sit'], [178, 226, 1, 'cainan', 'stand'], [196, 246, 1, 'jared', 'sit'], [322, 228, -1, 'joanna', 'stand'], [344, 240, -1, 'boaz', 'sit'], [368, 230, -1, 'naomi', 'stand'], [300, 250, -1, 'son', 'sit'], [134, 226, 1, 'seth', 'stand'], [390, 246, -1, 'ephah', 'sit']];
  function vault(f, s, A, t, v, n) {
    const P = f.at(1), white = s.track('white', n >= 5 ? 1 : 0, 2.6), up = s.track('risen', n === 6 ? 1 : 0, 1.4);
    f.camera(0); D.overcast(f);
    D.moon(f, 276, 118, 0.24, 6);
    f.layer(A.vault.town, 1, { x: 192, y: 116 }); f.layer(A.vault.L, 1);
    f.light(248, 214, 190, 0.95 + white * 0.35, 1);
    const X = 248;
    const book = (Q, x, y, d) => { Q.rect(x - 5, y - 4, 10, 6, 0xfcf0d0); Q.rect(x - 6, y - 5, 2, 8, 0xc49460); Q.rect(x + 4, y - 5, 2, 8, 0xc49460); for (let j = 0; j < 2; j++) Q.rect(x - 3, y - 3 + j * 2, 6, 1, 0xa48c84); };
    const everyone = HEARERS.map(([x, y, dir, who, pose], i) => ({ x, y, dir, who: D.PEOPLE[who] ? who : 'cainan', pose, i })).concat([{ x: X, y: 230, dir: v % 7 < 3.5 ? 1 : -1, who: 'patmosReader', reader: true }]).sort((a, b) => a.y - b.y);
    for (const p of everyone) {
      const turn = clamp(white * 1.6 - (p.i || 0) * 0.07, 0, 1), base = D.PEOPLE[p.who].cloth || [0xd8b080, 0xb08858, 0x7c5c40];
      const cloth = base.map((c, i) => mixc(c, WHITE[i], turn));
      if (n === 3 && p.reader) D.person(D.scaled(P, p.x, p.y, 2), p.x, p.y, { who: p.who, dir: p.dir, look: 'down', hand: [6, -14], cloth }), book(P, p.x + p.dir * 12, p.y - 30, p.dir);
      else D.person(D.scaled(P, p.x, p.y, 2), p.x, p.y, { who: p.who, dir: p.dir, cloth, pose: up > 0.5 ? 'stand' : p.pose || 'stand', look: n >= 5 ? 'up' : (t + p.i) % 6 < 1 ? 'down' : 'ahead', hand: n === 6 && v > 1 + (p.i || 0) * 0.12 ? [8, -19] : p.reader ? [6, -14] : n === 3 && (t + p.i * 1.7) % 7 < 2 ? [4, -14] : null, turban: n === 6 && v > 1.6 ? [0xfff0a0, 0xe0a840] : undefined, blink: (t + (p.i || 0) * 0.8) % 4.4 < 0.12 });
      if (p.reader && n !== 3) book(P, p.x + p.dir * 12, p.y - 30, p.dir);
    }
    A.shaft = white;
  }

  // ---------------------------------------------------------------- behold, he cometh with clouds
  function paintClouds(k) {
    const rounds = [], far = [], land = k.layer(560, 90), bank = k.layer(560, 230), back = k.layer(560, 200);
    for (let i = 0; i < 90; i++) { const u = h2(i, 41), side = i % 2 ? 1 : -1, x = 280 + side * ((side > 0 ? 96 : 60) + u * 230), top = (side > 0 ? 26 : 0) + 60 + 70 * Math.exp(-((Math.abs(x - 280) - 170) ** 2) / 9000) * -0.4 + h2(i, 42) * 50 + 40 * clamp(1 - Math.abs(x - 280) / 110, 0, 1); far.push([x, top + 20, 22 + h2(i, 43) * 26, 0.2]); }
    far.sort((a, b) => a[1] - b[1]);
    billows(back, far, 280, 130, [0xfffbe4, 0xfce4b8, 0xf0bc98, 0xc89098, 0x9878a0], { base: 2 });
    for (let i = 0; i < 150; i++) { const u = h2(i, 44), side = i % 2 ? 1 : -1, off = (side > 0 ? 54 : 92) + u * 220, x = 280 + side * off, y = 210 - (off / 300) * 118 * h2(i, 45) - h2(i, 46) * 26; rounds.push([x, y, 14 + h2(i, 47) * 24 + off / 14, off / 260]); }
    rounds.sort((a, b) => a[1] - b[1]);
    billows(bank, rounds, 280, 100, [0xfff8dc, 0xfcd8a4, 0xdc9c8c, 0xa4708c, 0x6c507c, 0x44386c], { base: 2 });
    D.paintLand(land, { top: 190, line: (x) => 214 + 16 * Math.exp(-(((x - 280) / 150) ** 2)) - Math.abs(x - 280) * 0.06 + Math.sin(x / 26) * 1.5, bottom: 280, seed: 48, cols: [0xa08078, 0x64545c, 0x443c50, 0x302c44, 0x201e34], marks: [['grass', 9, [0xc49c84, 0x64545c, 0x302c44]]] });
    return { back, bank, land };
  }
  function clouds(f, s, A, t, v, n) {
    const C = A.clouds, near = s.track('coming', n === 7 ? (v < 0.2 ? 0 : 1) : 1.5, 7), full = s.track('full', n === 8 ? 1 : 0, 3);
    f.camera(0);
    D.shine(f, 240, 128, { r: 26 + full * 16, halo: 210, cols: [0xffffff, 0xfff0b8] });
    f.layer(C.back, 1, { x: -40 , y: Math.round(26 - near * 12) });
    f.layer(C.bank, 1, { x: -40 - Math.round(Math.sin(t * 0.2) * 3), y: Math.round(16 + near * 8 + full * 34) });
    f.layer(C.land, 1, { x: -40, y: 190 });
    const line = (x) => 214 + 16 * Math.exp(-(((x - 240) / 150) ** 2)) - Math.abs(x - 240) * 0.06;
    D.drawCrowd(f, s, A.mem, 'kindreds', 46, (i) => {
      const side = i % 2 ? 1 : -1, x = 240 + side * (30 + [24, 60, 104, 150, 190][i % 5] + (h2(i, 51) - 0.5) * 26), y = line(x) + 6 + h2(i, 52) * 34;
      return { x: Math.round(x), y: Math.round(y), scale: 1, dir: -side, look: 'up', pose: n === 8 ? 'kneel' : i % 5 === 2 && v > 2.5 ? 'kneel' : 'stand', hand: n === 7 && v > 1.5 + h2(i, 53) * 2 && i % 3 ? [2 + (Math.sin(t * 3 + i) > 0 ? 1 : 0), -20] : null };
    }, { dur: 1.4 });
    f.light(240, 150, 250, 0.5 + full * 0.4, 1);
    A.full = full;
  }

  // ---------------------------------------------------------------- behind me a great voice, as of a trumpet
  function paintCave(k) {
    const L = k.layer(560, 270), ledge = k.layer(560, 80), C = [0xf8d8a4, 0xc89c84, 0x8c7078, 0x5c5068, 0x3c3854, 0x262640, 0x16182e];
    const mouth = (y) => { const u = clamp((y - 26) / 190, 0, 1); return [190 - Math.sin(u * 2.7) * 62 + u * 34 + Math.sin(y / 11) * 4 + Math.sin(y / 4.7) * 1.3, 380 + Math.sin(u * 2.4 + 0.2) * 74 + Math.sin(y / 14 + 1) * 5 + Math.sin(y / 5) * 1.4]; };
    for (let y = 0; y < 270; y++) for (let x = 0; x < 560; x++) {
      const [a, b] = mouth(y), roof = 30 + ((x - 300) / 118) ** 2 * 26 + Math.sin(x / 19) * 4 + Math.sin(x / 7.3 + 1) * 2, sx = x - 40 + 40;
      const inside = Math.min(sx - a, b - sx, y - roof);
      if (inside > 0) continue;
      const d = -inside, shell = d + vnoise(x / 40, y / 30, 62) * 34, step = D.mod(shell / 19, 1);
      const tone = d < 2.5 ? 0.3 : 1.5 + clamp(d / 85, 0, 1) * 3 + (step - 0.4) * 1.5 + (vnoise(Math.floor(shell / 19) * 3, (x + y) / 22, 63) - 0.5) * 0.9 + (vnoise(x / 4, y / 3, 64) - 0.5) * 0.5;
      L.put(x, y, pick(C, tone, x, y));
    }
    D.paintLand(ledge, { top: 190, line: (x) => 212 + 9 * Math.exp(-(((x - 400) / 90) ** 2)) * -1 + vnoise(x / 24, 1, 65) * 8, bottom: 270, seed: 66, cols: (x, y) => { const d = Math.abs(x - 300 + (y - 210) * 0.8) / 150 + (bayer(x, y) - 0.5) * 0.4 + (vnoise(x / 18, y / 5, 69) - 0.5) * 0.4; return d < 1 ? [0xf4d4a8, 0xc8a08c, 0x947880, 0x685a74] : [0x8c7078, 0x5c5068, 0x3c3854, 0x262640]; }, marks: [['stone', 2.4, [0xf0d0a8, 0x8c7078, 0x3c3854]]] });
    return { L, ledge };
  }
  function cave(f, s, A, t, v, n) {
    const C = A.cave, P = f.at(1), voice = s.track('voice', n === 10 && v < 0.8 ? 0 : 1, 1.6), X = 262, Y = 230;
    f.camera(0);
    D.shine(f, 322, 122, { r: 12, halo: 170 });
    f.layer(A.isle.coast, 1, { x: 60, y: 126 });
    D.drawSea(f, t, 153, [0xfff0c0, 0x90a4a8, 0x5c7c90, 0x3c5878], 0.15);
    for (let j = 0; j < 46; j++) { const y = 155 + j, w = 3 + j * 0.42; for (let q = 0; q < 5; q++) { const x = 322 + (h2(j, q) - 0.5) * w * 2 + Math.sin(t * 1.6 + j) * 2, m = 3 + h2(q, j) * 5; if (Math.sin(t * 2 + j * 1.7 + q) > -0.2) P.rect(x, y, m, 1, 0xfff4c4); } }
    if (n === 11) [204, 232, 258, 284, 366, 392, 418].forEach((x, i) => { const k = clamp((v - 1 - i * 0.4) / 0.4, 0, 1); if (k > 0) for (let a = -1; a <= 1; a++) { P.glow(x + a, 146 - (i % 3) * 2, [1, 0.96, 0.7], 1.2 * k); P.glow(x, 146 - (i % 3) * 2 + a, [1, 0.96, 0.7], 1.2 * k); } });
    D.flock(P, t, 4, 90, 0x5c6880);
    f.layer(C.L, 1, { x: 0 }); f.layer(C.ledge, 1, { x: 0, y: 190 });
    P.ellipse(X + 1, Y - 4, 15, 7, (x, y) => pick([0xd8b094, 0x947880, 0x5c5068, 0x3c3854], (y - Y + 11) / 4 + (x < X - 4 ? 0.8 : 0), x, y));
    const turned = n === 10 && v > 2.2, writing = n === 11;
    const cast = { caveJohn: { person: 'patmosJohn', scale: 2, x: X, y: Y, pose: turned ? 'stand' : 'sit', dir: turned ? -1 : 1, look: writing && v > 1 ? 'down' : 'ahead', hand: writing ? [7 + (Math.sin(t * 5) > 0 ? 1 : 0), -8] : turned ? null : [6, -7] } };
    D.drawCast(f, s, A.mem, cast, { caveJohn: X });
    if (!turned) { P.rect(X + 8, Y - 13, 20, 3, 0xfcf0d4); P.rect(X + 6, Y - 15, 3, 6, 0xc49460); P.rect(X + 27, Y - 14, 3, 6, 0xc49460); if (writing) { P.line(X + 16, Y - 16, X + 19, Y - 25, 0x7c5c40, 1); for (let i = 0; i < Math.min(9, v * 2); i++) P.rect(X + 10 + i * 1.6, Y - 12, 1, 1, 0x4c3c44); } }
    f.light(-10, 170, 330, voice * (1.7 + Math.sin(t * 7) * 0.06), 1); f.light(X + 20, Y - 20, 80, 0.5, 1);
    A.voice = voice;
  }

  // ---------------------------------------------------------------- seven golden candlesticks
  const STANDS = [[34, 252, 154], [100, 236, 122], [154, 222, 94], [204, 213, 74], [326, 220, 92], [382, 235, 120], [446, 252, 152]], XM = 262, FOOT = 226, TALL = 138;
  function paintLamps(k) {
    const floor = k.layer(480, 80), H = [0xffffff, 0xfcf4ec, 0xd8d0dc, 0xa8a4c0], W = [0xffffff, 0xfdf2d8, 0xe8d0bc, 0xb4a0b0, 0x80749c, 0x5c5484];
    for (let y = 0; y < 80; y++) for (let x = 0; x < 480; x++) { const d = Math.hypot((x - XM) / 210, (y - 14) / 60); floor.put(x, y, pick([0xc08c74, 0x6c5070, 0x3c3460, 0x24224c, 0x161638], d * 3 + (vnoise(x / 30, y / 3, 71) - 0.5) * 1.2, x, y)); }
    const make = (arms) => { const L = k.layer(150, 160), at = robed(L, 75, 150, TALL, { cols: W, hair: H, girdle: true, feet: true, arms, sleeve: 1.1 }); return { L, ...at }; };
    const rest = [11, -108, 7], stars = make([[rest, [24, -86, 7], [28, -68, 5]], [[-11, -108, 7], [-31, -92, 6], [-47, -104, 4]]]);
    const touch = make([[rest, [24, -86, 7], [28, -68, 5]], [[-11, -108, 7], [-29, -84, 7], [-46, -52, 5]]]);
    return { floor, stars, touch, stands: STANDS.map(([, , h]) => lampstand(k, h)) };
  }
  const HAND = [XM - 48, FOOT - 106];
  function star(P, x, y, r, k, t) { for (let a = -r; a <= r; a++) { const g = (1 - Math.abs(a) / (r + 1)) * k; P.glow(x + a, y, [0.9, 0.96, 1], g * 1.4); P.glow(x, y + a, [0.9, 0.96, 1], g * 1.4); } for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) P.glow(x + a, y + b, [1, 1, 1], 1.2 * k); }
  function lamps(f, s, A, t, v, n) {
    const L = A.lamps, P = f.at(1);
    const come = s.track('come', n >= 13 ? 1 : 0, 2.6), face = s.track('face', n === 16 ? 1 : n === 14 ? 0.7 : 0.45, 2), fallen = n === 17, hand = s.track('hand', (n === 17 && v > 2.6) || n === 18 ? 1 : 0, 1);
    f.camera(0); D.overcast(f);
    D.drawStars(f, t, A.stars, 0.55 * (1 - (n === 16 ? 0.6 : 0)));
    if (come > 0.02) { const hx = XM, hy = FOOT - TALL * 0.93; for (let y = 0; y < 211; y++) for (let x = 0; x < 480; x++) { const d = Math.hypot(x - hx, (y - hy) * 1.15), a = come * (0.25 + face * 0.75) * Math.max(0, 1 - d / (110 + face * 190)) ** 2 + (bayer(x, y) - 0.5) * 0.08; if (a > 0.03) f.blendSky(x, y, [1, 0.8, 0.5], Math.min(0.94, a * (1 + Math.sin(Math.atan2(y - hy, x - hx) * 14 + t * 0.3) * 0.16 * face))); } }
    f.layer(L.floor, 1, { y: 211 });
    f.water(0, 211, 480, 270, 211, 1);
    const lit = STANDS.map((_, i) => (n > 12 ? 1 : clamp((v - 0.6 - [3, 2, 4, 1, 5, 0, 6][i] * 0.42) / 0.7, 0, 1)));
    STANDS.forEach(([x, y, h], i) => {
      if (i === 4) {
        const Q = f.at(1, { reveal: come });
        if (come > 0) { f.layer(L.stars.L, 1, { x: XM - 75, y: FOOT - 150, reveal: come * (1 - hand) }); if (hand > 0) f.layer(L.touch.L, 1, { x: XM - 75, y: FOOT - 150, reveal: hand }); if (hand > 0 && hand < 1) f.layer(L.stars.L, 1, { x: XM - 75, y: FOOT - 150, reveal: 1 - hand }); }
        if (n === 14) for (const e of [-1, 1]) for (let q = 0; q < 9; q++) { const G = f.at(1), w = 1.6 * (1 - q / 9); for (let j = -w; j <= w; j++) G.glow(XM + e * (2 + q), FOOT - 130 + j - Math.sin(q / 3 + t * 6) * q * 0.12, [1, 0.72 - q * 0.05, 0.24], 1.15); }
      }
      const g = clamp(lit[i] * 1.4, 0, 1);
      if (g > 0) f.layer(L.stands[i], 1, { x: x - (L.stands[i].w - 1) / 2, y: y - h, reveal: g });
      if (lit[i] > 0.3) { FLAME(P, t + i, x, y - h + 2, (h / 90) * lit[i] * (0.94 + 0.06 * Math.sin(t * 7 + i))); f.light(x, y - h - 4, h * 1.05, 0.75 * lit[i], 1); }
    });
    if (come > 0) f.light(XM, FOOT - 100, 170, come * (0.5 + face * 0.5), 1);
    if (n === 15) { f.light(XM, FOOT, 130, 0.9 + Math.sin(t * 9) * 0.1, 1); for (let i = 0; i < 26; i++) { const u = D.mod(h2(i, 81) + t * 0.5, 1); P.glow(XM + (h2(i, 82) - 0.5) * 34, FOOT + 2 - u * 16, [1, 0.6, 0.24], 1.1); } }
    // the seven stars: in his hand, and at the end one over each lampstand
    if (n >= 16) for (let i = 0; i < 7; i++) {
      const k = clamp((n === 16 ? v - 0.4 - i * 0.22 : 9) / 0.4, 0, 1), a = i / 7 * 6.28 + t * 0.35, out = n === 20 ? D.smooth(clamp((v - 0.8 - i * 0.2) / 2.4, 0, 1)) : 0;
      const hx = HAND[0] + Math.cos(a) * 13, hy = HAND[1] - 11 + Math.sin(a) * 8, [sx, sy, h] = STANDS[i];
      const down = n === 17 || n === 18 ? [hx - 6, hy - 12] : [hx, hy];
      star(P, Math.round(lerp(down[0], sx, out)), Math.round(lerp(down[1], sy - h - 24, out) - Math.sin(out * 3.1) * 14), 3 + Math.round(out * 2), k * (0.85 + 0.15 * Math.sin(t * 4 + i * 2)), t);
    }
    if (n === 16) { const k = D.smooth(clamp((v - 1.8) / 1, 0, 1)), y = FOOT - 126; for (let i = 0; i < 74 * k; i++) { const w = i < 8 ? 1 : 3.2 * (1 - Math.max(0, (i - 46) / 28)); for (let j = -w; j <= w; j++) P.glow(XM + 7 + i, y + j + i * 0.1, Math.abs(j) < 1 ? [0.7, 0.84, 1] : [1, 1, 1], 1.1); } }
    if (n === 18) { const k = clamp((v - 1) / 0.8, 0, 1); for (const q of [0, 6]) { const x = XM + 31 + q, y = FOOT - 66; for (let j = 0; j < 17 * k; j++) { P.glow(x, y + j, [1, 0.86, 0.5], 1); P.glow(x + 1, y + j, [0.9, 0.6, 0.3], 1); } if (k === 1) { P.rect(x + 2, y + 12, 3, 2, 0xffd880); P.rect(x + 2, y + 15, 2, 2, 0xffd880); } P.ellipse(x, y - 1, 3, 3, (a, b) => (Math.hypot(a - x, b - y + 1) > 1.4 ? 0xffe098 : null)); } }
    const J = n === 17 || n === 18 ? 228 : 128, JY = n === 17 || n === 18 ? 252 : 246;
    const cast = { lampJohn: { person: 'patmosJohn', x: n === 12 && v < 0.3 ? 104 : J, y: Math.round(s.track('lampJohnY', JY, 1.4)), dir: n === 12 && v < 0.8 ? -1 : 1, look: n === 19 ? 'down' : 'up', pose: fallen ? 'lie' : n === 18 ? 'kneel' : n === 19 ? 'sit' : 'stand', hand: n === 19 ? [6 + (Math.sin(t * 5) > 0 ? 1 : 0), -8] : n === 13 && v > 1.5 ? [5, -19] : null } };
    if (fallen && v < 1.6) cast.lampJohn.pose = 'kneel';
    if (n === 17 && v < 0.2) cast.lampJohn.x = 128;
    D.drawCast(f, s, A.mem, cast, { lampJohn: 104 }, { walk: () => ({ pace: 60, max: 1.5 }) });
    if (n === 19) { P.rect(J + 3, JY - 7, 9, 2, 0xfcf0d4); P.rect(J + 2, JY - 8, 1, 4, 0xc49460); P.rect(J + 12, JY - 8, 1, 4, 0xc49460); }
    f.light(J, JY - 12, 44, 0.6 + hand * 0.7, 1);
    if (hand > 0) f.light(XM - 46, FOOT - 40, 60, hand * 0.8, 1);
    A.face = face * come; A.hand = hand;
  }

  D.scene({
    id: 'patmos',
    textArea: 'top',
    verses: {
      '1:1': 'Night on a black island in the sea. An angel comes down, bright as a star, to one man alone on the rock.',
      '1:2': 'The first light shows along the water. John lifts his hand toward it and tells what he saw.',
      '1:3': 'In a long stone vault someone reads the letter aloud, and a few people sit close to hear.',
      '1:4': 'John looks over the dark water to Asia. One by one, seven lights come out along the coast.',
      '1:5': 'As the letter is read, light comes down on the hearers, and their clothes turn white.',
      '1:6': 'They stand, each with a crown of gold, and hold out their hands.',
      '1:7': 'A wall of cloud comes on with the light behind it, and all the peoples of the earth look up and weep.',
      '1:8': 'The light opens from one end of the sky to the other, and they kneel.',
      '1:9': 'Grey day on Patmos. The sea breaks round the bare rock, and John sits on it, an exile.',
      '1:10': 'The Lord’s day, at dawn, in a cave above the water. Light and a great voice come from behind him, and he turns.',
      '1:11': 'He begins to write. Across the sea the seven churches show, light after light.',
      '1:12': 'He turns, and there is no cave: only the dark, and seven golden lampstands kindling round him.',
      '1:13': 'In the midst of them stands One in white down to the foot, girded with gold.',
      '1:14': 'His hair is white as snow, and there is fire in his eyes.',
      '1:15': 'His feet burn like brass in a furnace, and the light runs out over the floor like water.',
      '1:16': 'Seven stars turn in his right hand, a sword of light goes out of his mouth, and his face is the sun.',
      '1:17': 'John falls at his feet as if dead. A hand comes down and rests on him.',
      '1:18': 'John lifts his head. In the other hand hang two keys.',
      '1:19': 'He sits down among the lamps and writes.',
      '1:20': 'The seven stars rise out of the hand, and one comes to stand over each lampstand.',
    },
    setup(k) {
      return { mem: {}, isle: paintIsle(k), vault: paintVault(k), clouds: paintClouds(k), cave: paintCave(k), lamps: paintLamps(k), stars: D.makeStars(190, 520, 170) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { isle: SEA, vault: 170, clouds: 210, cave: 153, lamps: 212 }[where], 2);
      f.haze = 0.08; f.wash = 0.5;
      ({ isle, vault, clouds, cave, lamps })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = A.n;
      if (A.where === 'isle' && n === 1 && A.angel) D.shaft(f, t, A.angel[0], A.angel[1], 0.8, { spread: 22, lean: 80, color: 0xd0e0ff });
      if (A.where === 'isle' && n === 9) for (const [x, i] of [[92, 0], [130, 1], [176, 2], [232, 3], [300, 4], [380, 5], [440, 6]]) { const u = D.mod(t * 0.28 + i * 0.37, 1), up = Math.sin(u * 3.14); for (let q = 0; q < 34; q++) { const a = (h2(q, i) - 0.5) * 40; for (let g = 0; g < 2; g++) f.blend(x + a + u * 8 + g, 188 + (i % 2) * 3 - up * (8 + h2(q, i + 9) * 34) * (1 - Math.abs(a) / 24), 0xf0f8f4, 0.8 * up); } f.puff(x, 184 - up * 6, 9, up * 0.5, 0xe4f0ec); }
      if (A.where === 'vault') D.shaft(f, t, 248, 236, A.shaft, { spread: 100, lean: -20, color: 0xfff0c8 });
      if (A.where === 'clouds' && A.full > 0) for (let y = 0; y < 230; y++) for (let x = 0; x < 480; x++) { const a = A.full * 0.5 * Math.max(0, 1 - Math.abs(y - 128) / 90); if (a > 0.05 + bayer(x, y) * 0.8 && f.isSky(x, y)) f.blend(x, y, 0xffffff, 0.6); }
      if (A.where === 'cave') for (let i = 0; i < 30; i++) { const u = D.mod(h2(i, 91) + t * 0.03, 1); f.add(lerp(20, 330, u), 110 + h2(i, 92) * 120 + Math.sin(t + i) * 5, 0.4 * A.voice, 0.32 * A.voice, 0.18 * A.voice); }
      if (A.where === 'lamps' && n === 15) for (let r = 0; r < 4; r++) { const q = D.mod(t * 0.35 + r / 4, 1), R = 20 + q * 230; for (let a = 0; a < 200; a++) { const th = a / 200 * 6.28, y = 230 + Math.sin(th) * R * 0.2; if (y > 212) f.add(XM + Math.cos(th) * R, y, 0.4 * (1 - q), 0.28 * (1 - q), 0.14 * (1 - q)); } }
      if (A.where === 'lamps' && A.hand > 0) for (let y = 176; y < 252; y++) {
        // what the hand gives: light, down on the man lying there
        const u = (y - 176) / 76, x = XM - 46 + u * 12, w = 2 + u * 15;
        for (let d = -w; d <= w; d++) if ((1 - Math.abs(d) / (w + 1)) * A.hand * 0.75 > bayer(Math.round(x + d), y)) f.add(x + d, y, 0.34, 0.27, 0.16);
      }
    },
  });
})(globalThis.Diorama);
