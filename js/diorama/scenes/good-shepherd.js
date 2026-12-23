// John 10. The inside of a stone sheepfold before day, dark and full of sheep, with one gap in the wall and the morning in it. A green
// valley seen from high up, and a white line of sheep going down it behind one man. A bare ridge at blood-red dusk, a shepherd and a
// wolf on the skyline. Solomon's porch under falling snow, seen from outside in the cold. Its own: the door with a man standing in it.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const FOLD = new Set([1, 2, 3, 5, 7, 8, 9]), RIDGE = new Set([11, 12, 13, 15, 17, 18]);
  const placeOf = (n) => (FOLD.has(n) ? 'fold' : RIDGE.has(n) ? 'ridge' : n <= 21 || (n >= 27 && n <= 29) ? 'valley' : n <= 39 ? 'porch' : 'jordan');

  D.PEOPLE.goodThief = { ...D.PEOPLE.cain, cloth: [0x6c6478, 0x443f54, 0x2a2838] };
  D.PEOPLE.goodPorter = { ...D.PEOPLE.jabal, cloth: [0xb89c74, 0x84694f, 0x54443c] };
  D.PEOPLE.goodHireling = { ...D.PEOPLE.jubal, cloth: [0xa8a068, 0x747048, 0x48482f] };
  D.PEOPLE.goodElder = { ...D.PEOPLE.haran, cloth: [0x9c90c0, 0x625888, 0x3c3660] };
  D.PEOPLE.goodScribe = { ...D.PEOPLE.bethuel, cloth: [0xcc8478, 0x8c4c50, 0x542f3c] };
  const WHITE = [0xffffff, 0xd4ccd8], CLOAK = [0xf4ece4, 0xd0c4c4, 0x9c90a0];

  const SKIES = {
    night: { cols: [0x0c1430, 0x182850, 0x30486c, 0x647888, 0xb0a898], amb: [0.42, 0.48, 0.66] },
    dawn: { cols: [0x3c5c94, 0x7c90b4, 0xd0b4ac, 0xfcd094, 0xfff0b8], amb: [0.62, 0.58, 0.64] },
    green: { cols: [0x3c90d0, 0x70b8dc, 0xace0e4, 0xdcf4dc, 0xf8fce0], amb: [1.02, 1.02, 0.94] },
    evening: { cols: [0x5c5c9c, 0xa884ac, 0xecac9c, 0xffd894, 0xfff4b8], amb: [0.98, 0.86, 0.8] },
    stars: { cols: [0x060c28, 0x101e48, 0x203a68, 0x406084, 0x7c9490], amb: [0.5, 0.58, 0.82] },
    blood: { cols: [0x200c20, 0x54182c, 0x9c3030, 0xdc6c38, 0xffb858], amb: [0.62, 0.42, 0.46] },
    black: { cols: [0x08060f, 0x140c18, 0x241422, 0x3c1e28, 0x5c2c2c], amb: [0.4, 0.32, 0.42] },
    risen: { cols: [0x3c68ac, 0x8ca4c8, 0xf0ccac, 0xffe49c, 0xfffcd0], amb: [1, 0.88, 0.78] },
    winter: { cols: [0x5c6c84, 0x74849c, 0x90a0b4, 0xacbac8, 0xc4d0d8], amb: [0.78, 0.84, 0.98] },
    winterEve: { cols: [0x2c344c, 0x444c68, 0x5c6480, 0x787c94, 0x9490a0], amb: [0.58, 0.62, 0.84] },
    mist: { cols: [0x7c98b4, 0xa8b8c0, 0xdcd0c0, 0xf8e4b8, 0xfff4cc], amb: [0.94, 0.92, 0.9] },
  };
  const skyOf = (n) => ({ fold: n === 1 ? 'night' : 'dawn', valley: n >= 27 ? 'stars' : n >= 19 ? 'evening' : 'green', ridge: n === 17 ? 'black' : n === 18 ? 'risen' : 'blood', porch: n >= 31 ? 'winterEve' : 'winter', jordan: 'mist' })[placeOf(n)];

  // ---------------------------------------------------------------- inside the fold
  const DOOR = [206, 274], WTOP = (x) => 92 + Math.sin(x / 31) * 3 + (vnoise(x / 9, 1, 1201) - 0.5) * 9;
  function paintFold(k) {
    const wall = k.layer(560, 270), out = k.layer(200, 130), ST = [0xf0d8b4, 0xa89890, 0x706c7c, 0x4c4c64, 0x34364e, 0x22253b, 0x15182a];
    D.paintLand(out, { top: 0, line: (x) => 34 - 14 * Math.exp(-(((x - 60) / 50) ** 2)) + Math.sin(x / 19) * 2, bottom: 130, seed: 1202, cols: [0xf8f0a0, 0xccdc78, 0x8cb85c, 0x5c8c50, 0x3c6448], marks: [['grass', 14, [0xfcf8c0, 0xa8c864, 0x5c8c50]]] });
    // dry stones, each its own, fitted together
    const cells = []; for (let r = 0; r < 14; r++) { let x = -10 + h2(r, 1203) * 10; while (x < 560) { const w = 13 + h2(Math.round(x), r + 1204) * 17; cells.push([x, w, r]); x += w; } }
    const rows = Array.from({ length: 14 }, () => []); cells.forEach((c) => rows[c[2]].push(c));
    for (let x = 0; x < 560; x++) for (let y = Math.round(WTOP(x - 40)); y < 216; y++) {
      const sx = x - 40, j = (vnoise(y / 9, sx < 240 ? 1 : 2, 1205) - 0.5) * 7; if (sx > DOOR[0] + j && sx < DOOR[1] + j) continue;
      const yy = y - 84 + Math.sin(x / 21) * 2, r = clamp(Math.floor(yy / 9.6), 0, 13), c = rows[r].find((q) => x >= q[0] && x < q[0] + q[1]) || [x, 10, r], u = (x - c[0]) / c[1], fr = yy / 9.6 - r, ed = Math.min(u * c[1], (1 - u) * c[1], fr * 9.6, (1 - fr) * 9.6), nearDoor = Math.min(Math.abs(sx - DOOR[0]), Math.abs(sx - DOOR[1]));
      let tone = 3.4 + (h2(Math.round(c[0]), r + 1206) - 0.5) * 1.6 + (ed < 1.1 ? 2 : fr < 0.24 ? -0.9 : fr > 0.8 ? 0.7 : 0) + (vnoise(x / 3, y / 3, 1207) - 0.5) * 0.7; if (nearDoor < 9) tone -= (9 - nearDoor) * 0.3; if (y - WTOP(sx) < 2) tone = 1.4; wall.put(x, y, pick(ST, tone, x, y));
    }
    for (let y = 214; y < 270; y++) for (let x = 0; x < 560; x++) { const p = (y - 214) / 56, sx = x - 40, beam = Math.abs(sx - 240 + p * 22) < 34 + p * 60; wall.put(x, y, pick([0xf8e0a4, 0xccA878, 0x8c7864, 0x5c5458, 0x3c3c4c, 0x26293c], (beam ? 0.6 : 3.1) + p * 0.9 + (vnoise(x / 9, y / 2, 1208) - 0.5) * 2.2 + (h2(x, y) > 0.94 ? -1 : 0), x, y)); }
    // thorns laid along the top
    for (let i = 0; i < 130; i++) { const x = h2(i, 1209) * 560, sx = x - 40; if (sx > DOOR[0] - 8 && sx < DOOR[1] + 8) continue; const y = WTOP(sx) + 2, a = -0.3 - h2(i, 1210) * 2.5; for (let j = 0; j < 8 + h2(i, 1211) * 12; j++) { const px = x + Math.cos(a) * j, py = y + Math.sin(a) * j * 0.7; wall.put(px, py, 0x2c2838); if (j % 4 === 2) { wall.put(px + 1, py - 1, 0x4c4454); wall.put(px - 1, py - 2, 0x4c4454); } } }
    return { wall, out };
  }
  const PEN = [[60, 238, 1], [96, 250, 1], [34, 254, 1], [130, 240, 1], [150, 256, 1], [118, 262, -1], [312, 240, -1], [346, 252, -1], [384, 240, -1], [420, 254, -1], [330, 262, 1], [444, 242, -1], [180, 246, 1], [292, 254, -1]];
  function fold(f, s, A, t, v, n) {
    const G = A.fold, P = f.at(1), two = { scale: 2 }, cast = {}, back = {}, DX = 240;
    f.camera(0); if (n === 1) { D.drawStars(f, t, A.stars, 0.8); D.moon(f, 400, 50, 0.3, 9); } else D.shine(f, 226, 126, { r: 13, halo: 200 });
    f.layer(G.out, 0.6, { x: 140, y: 118 });
    if (n === 8) { const u = clamp(v / 5, 0, 1); [0, 1].forEach((i) => { const x = Math.round(lerp(232 + i * 10, 206 - i * 6, u)); D.person(P, x, 176 - Math.round(u * 8) + i * 3, { who: 'goodThief', dir: -1, pose: 'walk', frame: t * 8 + i }); }); }
    if (n === 9) for (let i = 0; i < 6; i++) { const u = D.mod(t * 0.07 + i / 6, 1); D.creature(P, 'sheep', Math.round(236 + u * 40), Math.round(208 - u * 26), { dir: i % 2 ? 1 : -1, frame: t * 3 + i, pose: i % 2 ? 'graze' : 'walk' }); }
    f.light(DX, 176, n === 1 ? 60 : 130, n === 1 ? 0.15 : 0.75, 1);
    const opened = s.track('hurdle', n === 1 || (n === 2 || (n === 3 && v < 1)) ? 0 : 1, 1.4), stand = { ...two, person: 'jesus', y: 224 };
    if (n === 2) back.sh = { ...stand, x: v < 0.3 ? 262 : DX, dir: -1, hold: 'staff', y: 212 };
    if (n === 3) back.sh = { ...stand, x: DX, dir: v > 3 ? -1 : 1, hold: 'staff', y: 214, hand: v > 1.8 ? [7, -17] : null };
    if (n === 5) back.stranger = { ...two, person: 'goodThief', x: v < 0.3 ? 262 : DX, y: 216, dir: Math.floor(v * 0.6) % 2 ? 1 : -1, hand: v > 1 ? [8, -15] : null };
    if (n >= 7) back.sh = { ...stand, x: n === 9 ? 222 : DX, dir: n === 8 ? -1 : 1, look: 'ahead', hold: n === 7 ? undefined : 'staff', hand: n === 7 && v > 0.6 ? [8, -14] : n === 9 && v > 0.6 ? [9, -16] : null };
    D.drawCast(f, s, A.mem, back, { sh: 262, stranger: 262 }, { fade: 0.7, walk: () => ({ pace: 20, max: 2 }) });
    if (back.sh) f.light(back.sh.x, 186, 60, 0.6, 1);
    f.layer(G.wall, 1, { x: -40 });
    // the hurdle across the gap: laid poles, swung back against the wall
    if (opened < 0.98) for (let q = 0; q < 6; q++) for (let x = 0; x < 72 * (1 - opened * 0.86); x++) for (let j = 0; j < 3; j++) P.put(DOOR[0] - 2 + x, 166 + q * 9 + j + Math.sin(x / 9 + q) * 0.8, [0xc89c74, 0x84604c, 0x4c3c40][j]); if (opened < 0.98) for (const u of [0.04, 0.5, 0.96]) P.rect(DOOR[0] - 2 + 70 * u * (1 - opened * 0.86), 160, 4, 60, 0x6c5048);
    if (n === 1) { // over the wall, some other way
      const u = ease(v / 4), x = 112, y = Math.round(WTOP(112) + 30 - u * 26); const S = D.shapes({ put: (a, b, c) => { if (b < WTOP(a) + 3) P.put(a, b, c); }, glow: () => {} }); S.as = () => S; D.person(D.scaled(P.as('goodThief') && S, x, y + 26, 2), x, y + 26, { who: 'goodThief', dir: 1, look: 'down', hand: [8, -17], blink: false }); f.light(x, y - 20, 50, 0.5, 1);
      if (v > 3) { P.rect(120, WTOP(120), 3, Math.min(34, (v - 3) * 26), 0xc8b08c); }
    }
    if (n === 2 || n === 3) cast.goodPorter = { ...two, x: n === 3 && v > 0.8 ? 172 : 196, y: 228, dir: 1, hold: undefined, hand: n === 3 && v < 1.4 ? [8, -13] : null, look: 'ahead' };
    PEN.forEach(([x, y, d], i) => {
      const flee = n === 5 ? ease((v - 0.8 - (i % 4) * 0.2) / 1.6) : 0, goOut = n === 3 ? ease((v - 3 - i * 0.12) / 3) : n === 9 ? (i % 3 === 0 ? 0.25 : 0) : 0, tx = flee ? x + (x < DX ? -1 : 1) * 60 * flee : lerp(x, DX + (x < DX ? -1 : 1) * (22 + (i % 5) * 13), goOut * 0.8), ty = y - goOut * 10; const X = Math.round(tx), move = (flee > 0 && flee < 1) || (goOut > 0.02 && goOut < 1), dir = flee ? (x < DX ? -1 : 1) : n === 8 ? -d * (i % 2 ? 1 : -1) : d;
      D.drawBeast(f, A.sheep, X, Math.round(ty), { dir, pose: move ? D.gait(t * 2 + i, true) : n === 1 || (n === 8 && i % 2) ? (i % 3 ? 'down' : 'stand') : i % 4 === 1 && n !== 2 && n !== 7 ? 'graze' : 'stand' });
    });
    if (n > 1) { f.light(240, 236, 110, 0.55, 1); f.light(110, 236, 100, 0.25, 1); f.light(370, 236, 100, 0.25, 1); } else f.light(230, 240, 200, 0.12, 1);
    D.drawCast(f, s, A.mem, cast, { goodPorter: 196 }, { fade: 0.6 });
    A.door = n > 1 ? 1 : 0;
  }

  // ---------------------------------------------------------------- the green valley
  const PATH = (u) => { const y = 122 + Math.pow(u, 1.3) * 136; return [330 - Math.sin(u * 6.6) * (30 + u * 96) - u * 96, y]; };
  function paintValley(k) {
    const far = k.layer(600, 140), mid = k.layer(600, 120), L = k.layer(560, 170), GR = [0xf4f49c, 0xb8dc70, 0x7cbc58, 0x4c9850, 0x2f704a, 0x1f5048];
    D.paintRange(far, { ridge: (x) => D.ridge(1221, 70, 50, 84, 0.6)(x) - 30 * Math.exp(-(((x - 210) / 60) ** 2)), cols: [0xe4ecf4, 0xa4bcd8, 0x7498c0, 0x587cA8], grain: 18, snow: 20, seed: 1221, light: 1, foot: 0xc8e0dc });
    D.paintRange(mid, { ridge: (x) => 60 - 44 * Math.exp(-(Math.abs((x - 60) / 130) ** 2)) - 50 * Math.exp(-(Math.abs((x - 560) / 150) ** 2)) + Math.sin(x / 19) * 2, cols: [0xa4d47c, 0x64a468, 0x40805c, 0x2c6054], grain: 20, seed: 1222, light: 1, foot: 0x9ccc90 });
    for (let i = 0; i < 260; i++) { const x = h2(i, 1223) * 600, y = 50 + h2(i, 1224) * 50; if (!mid.mask[Math.round(y) * 600 + Math.round(x)] || Math.abs(x - 300) < 90) continue; for (let j = 0; j < 9; j++) mid.rect(x - j * 0.28, y - 9 + j, 1 + j * 0.56, 1, j % 3 ? 0x2c6454 : 0x4c8c60); }
    for (let x = 0; x < 560; x++) for (let y = Math.round(12 + Math.sin(x / 60) * 5 - 6 * Math.exp(-(((x - 300) / 60) ** 2))); y < 170; y++) { const p = y / 170, fold2 = Math.sin(y / (7 + p * 12) + Math.sin(x / 70) * 2.2 + x / 180); L.put(x, y, pick(GR, 1.3 - fold2 * 0.9 + p * 0.8 + (vnoise(x / (5 + p * 9), y / (2 + p * 3), 1225) - 0.5) * 1.8 + (h2(x, y) > 0.96 ? -1.4 : 0), x, y)); }
    for (let i = 0; i < 2600; i++) { const u = i / 2600, [x, y] = PATH(u), w = 1 + u * 7; for (let d = -w; d <= w; d++) if (h2(Math.round(x + d), Math.round(y)) > 0.2) L.put(x + 40 + d, y - 100 + d * 0.2, pick([0xf4f0b4, 0xd4d088, 0xa8b06c], 0.6 + (vnoise(x / 4, y / 2, 1226) - 0.5) * 2, Math.round(x + d), Math.round(y))); }
    const blooms = []; for (let i = 0; i < 1500; i++) { const x = Math.round(h2(i, 1227) * 480), y = Math.round(128 + h2(i, 1228) ** 0.7 * 138); blooms.push([x, y, [[0xffffff, 0xffd83c], [0xf890bc, 0xe04c8c], [0xb884f0, 0x7c4cc8], [0xffe048, 0xf09c2c], [0xff8c6c, 0xdc3c3c]][Math.floor(vnoise(x / 60, y / 24, 1235) * 4.99)], h2(i, 1229)]); }
    const near = k.layer(560, 60); D.paintLand(near, { top: 210, line: (x) => 236 + 16 * clamp((x - 240) / 220, 0, 1) - 10 * Math.exp(-(((x - 90) / 90) ** 2)) + Math.sin(x / 23) * 1.5, bottom: 272, seed: 1230, cols: [0x9cc860, 0x5c9850, 0x34704c, 0x205048, 0x163c40], marks: [['grass', 14, [0xdcf08c, 0x6cac50, 0x28604c]]] });
    return { far, mid, L, blooms, near, tree: D.paintPlant(k, 'oak', 1231, 1.35, [0xecf48c, 0xa8d458, 0x68a848, 0x3c7c4c, 0x245848]) };
  }
  function valley(f, s, A, t, v, n) {
    const G = A.valley, P = f.at(1), cast = {}, two = { scale: 2 }, talk = n === 6 || (n >= 19 && n <= 21), dark = n >= 27, tint = undefined;
    f.camera(0); if (dark) { D.drawStars(f, t, A.stars, 1.1); D.moon(f, 380, 40, 1, 10); } else { D.shine(f, n >= 19 ? 268 : 92, n >= 19 ? 92 : 44, { r: n >= 19 ? 14 : 9, halo: 150 }); D.drift(f, t, A.cloud, 0.05, 1.5, { x: -70, y: 38 }); }
    f.layer(G.far, 0.1, { x: -60, y: 28, tint }); f.layer(G.mid, 0.3, { x: -60, y: 66 }); f.layer(G.L, 1, { x: -40, y: 100 });
    const bloom = s.track('bloom', n === 10 ? 1.1 : 0.06, n === 10 ? 4 : 1); G.blooms.forEach(([x, y, c, q]) => { if (q > bloom) return; P.put(x, y, c[0]); P.put(x + 1, y, c[1]); if (y > 160) P.put(x, y - 1, c[0]); if (y > 200) { P.put(x - 1, y, c[1]); P.put(x + 1, y - 1, c[0]); P.put(x, y + 1, 0x3c7c4c); } });
    D.windGrass(P, t, [0, 480, 130, 266], [0xf0f8a0, 0x8cc45c], { count: 130, seed: 1232 });
    if (dark) {
      // the flock lies close by night, and he is awake among them
      [[150, 226], [186, 236], [214, 222], [290, 228], [322, 238], [348, 224], [258, 246], [118, 240], [386, 238], [172, 252], [312, 256]].forEach(([x, y], i) => D.drawBeast(f, A.sheep, x, y, { dir: i % 2 ? 1 : -1, pose: n === 27 && i % 3 === 0 && v > 0.6 ? 'stand' : 'down' }));
      cast.vjesus = { ...two, person: 'jesus', x: 246, y: 240, dir: n === 28 ? 1 : -1, look: n === 29 ? 'up' : 'down', held: n >= 28 ? (Q, x, y) => { Q.ellipse(x - 3, y, 8, 4, 0xf4f0f4); Q.ellipse(x - 5, y - 1, 5, 2.4, 0xffffff); Q.ellipse(x + 5, y - 3, 3, 2.4, 0x54485c); Q.rect(x - 8, y + 3, 2, 5, 0x54485c); Q.rect(x + 1, y + 3, 2, 5, 0x54485c); } : undefined, hand: n >= 28 ? [6, -14] : v > 0.8 ? [8, -14] : null };
      f.warmColor = [1, 0.92, 0.76]; f.light(246, 206, 130, n === 29 ? 1 : 0.7, 1); if (n === 29) f.light(246, 150, 200, 0.35, 1);
    } else {
      const line = n === 4 ? 1 : 0, N = 26, lead = n === 4 ? clamp(0.16 + v * 0.055, 0, 0.8) : n === 16 ? 0.62 : 0.74;
      const herd = (U, seed, off) => { const L2 = []; for (let i = 0; i < N; i++) { const u = U - 0.05 - i * 0.021; if (u < 0.01) continue; const [x, y] = PATH(u); L2.push([x + off + (h2(i, seed) - 0.5) * 16 * u, y + (h2(i, seed + 1) - 0.5) * 5, u, i]); } return L2.sort((a, b) => a[1] - b[1]); };
      const sheep = (x, y, u, i, dir, move) => { if (u < 0.42) { const z = u < 0.2 ? 2 : 3; P.rect(x, y - z, z + 1, z, 0xfffcf0); P.rect(x + (dir > 0 ? z + 1 : -1), y - z, 1, 1, 0x4c4050); P.rect(x, y, z + 1, 1, 0x4c7c4c); } else D.creature(P, 'sheep', Math.round(x), Math.round(y), { dir, frame: move ? t * 3 + i : 0, pose: move ? 'walk' : i % 3 ? 'graze' : 'stand' }); };
      if (line || n === 16 || talk) {
        herd(lead, 1233, 0).forEach(([x, y, u, i]) => { const [x1] = PATH(u + 0.02); sheep(x, y, u, i, x1 > PATH(u)[0] ? 1 : -1, n === 4 || n === 16); });
        const [lx, ly] = PATH(lead), k = lead < 0.4 ? 1 : lead < 0.66 ? 1 : 1.5; if (!talk) { D.person(D.scaled(P, Math.round(lx), Math.round(ly), k), Math.round(lx), Math.round(ly), { who: 'jesus', dir: PATH(lead + 0.02)[0] > lx ? 1 : -1, pose: n === 4 && lead < 0.8 ? 'walk' : 'stand', frame: t * 4, hold: 'staff', hand: n === 16 ? [8, -18] : null }); f.light(lx, ly - 14, 50, 0.4, 1); }
        if (n === 16) { const u = ease((v - 0.4) / 6); for (let i = 0; i < 30; i++) { const w = clamp(u * 1.5 - i * 0.017, 0, 1); if (w <= 0) continue; const x = lerp(470, 226 + h2(i, 1236) * 84, w), y = lerp(122, 176 + h2(i, 1237) * 34, w) + Math.sin(w * 5 + i) * 3; sheep(x, y, 0.2 + w * 0.3, i, -1, w < 1); } }
      } else [[120, 176], [150, 184], [176, 172], [212, 190], [300, 178], [332, 186], [360, 172], [268, 196], [400, 190], [96, 196], [240, 172], [186, 200], [340, 204]].forEach(([x, y], i) => { const near = n === 14 ? ease((v - 0.6 - i * 0.1) / 3) : 0, X = lerp(x, 240 + (i % 7 - 3) * 21, near * 0.8), Y = lerp(y, 214 + (i % 3) * 9, near); if (n === 14) D.drawBeast(f, A.sheep, Math.round(X), Math.round(Y), { dir: X < 240 ? 1 : -1, pose: near > 0 && near < 1 ? D.gait(t * 2 + i, true) : 'stand' }); else D.creature(P, 'sheep', x, y, { dir: i % 2 ? 1 : -1, frame: 0, pose: Math.sin(t * 0.5 + i * 2) > 0.2 ? 'graze' : 'stand' }); });
      if (n === 10) { cast.vjesus = { person: 'jesus', scale: 1.5, x: 234, y: 212, dir: 1, hold: 'staff', look: 'ahead' }; f.light(234, 190, 80, 0.4, 1); }
      if (n === 14) { cast.vjesus = { ...two, person: 'jesus', x: 240, y: 242, dir: v > 3 ? -1 : 1, pose: v > 2.4 ? 'kneel' : 'stand', hand: v > 2.4 ? [9, -8] : [8, -14], look: 'down', z: 1e9 }; f.light(240, 214, 80, 0.5, 1); }
    }
    if (talk) {
      f.layer(G.near, 1, { x: -40, y: 210 }); D.place(f, G.tree, 40, 246);
      cast.tjesus = { ...two, person: 'jesus', x: n === 6 ? 156 : 130, y: 246, dir: 1, hand: n === 6 && v > 0.6 ? [9, -18] : null, look: n >= 19 ? 'ahead' : 'ahead' };
      [['goodElder', 226, 248], ['goodScribe', 262, 254], ['goodElder', 300, 250], ['nahor', 338, 256], ['ruth', 372, 252]].forEach(([w, x, y], i) => { const arg = n >= 19, d = n === 19 ? (i % 2 ? -1 : 1) : n === 20 ? (i < 2 ? 1 : -1) : n === 21 ? (i < 3 ? 1 : -1) : i % 2 && v > 1.6 ? 1 : -1; cast[`t${i}`] = { ...two, person: w, x: x + (n === 19 && v > 0.6 ? (i < 2 ? -14 : 16) : arg ? (i < 2 ? -14 : 16) : 0), y, dir: d, hand: n === 6 && i === 1 && v > 1.6 ? [4, -18] : n === 19 && i % 2 === 0 && v > 0.8 ? [7, -15] : n === 20 && i < 2 && v > 0.6 + i * 0.5 ? [i ? 8 : 4, i ? -17 : -22] : n === 21 && i > 2 && v > 0.6 + (i - 3) * 0.6 ? [8, -16] : null }; if (i < 3) cast[`t${i}`].turban = WHITE; });
      f.light(cast.tjesus.x, 212, 60, 0.4, 1);
    }
    D.drawCast(f, s, A.mem, cast, { vjesus: 240, tjesus: 156, t0: 226, t1: 262, t2: 300, t3: 338, t4: 372 }, { fade: 0.8, walk: () => ({ pace: 20, max: 1.4 }) });
  }

  // ---------------------------------------------------------------- the ridge
  const CREST = (x) => 196 - 22 * Math.exp(-(((x - 230) / 150) ** 2)) + Math.sin(x / 26) * 2 + (vnoise(x / 6, 1, 1241) - 0.5) * 4;
  function paintRidge(k) {
    const far = k.layer(600, 110), L = k.layer(560, 120), RK = [0xffb070, 0xa85048, 0x602c3c, 0x3c1e34, 0x26162a, 0x180e20];
    D.paintRange(far, { ridge: D.ridge(1242, 56, 30, 100, 0.5), cols: [0xd86c48, 0xa04444, 0x743244, 0x54283c], grain: 22, seed: 1242, foot: 0xf09050 });
    for (let x = 0; x < 560; x++) for (let y = Math.round(CREST(x - 40)); y < 270; y++) { const d = y - CREST(x - 40); L.put(x, y - 150, pick(RK, (d < 1.5 ? 0.4 : 2.7) + d / 44 + (vnoise(x / 13, y / 5, 1243) - 0.5) * 1.8, x, y)); }
    for (let i = 0; i < 260; i++) { const x = h2(i, 1244) * 560, y = CREST(x - 40) + h2(i, 1245) ** 2 * 64; for (let j = 0; j < 4 + h2(i, 1246) * 5; j++) L.put(x + (h2(i, 1247) - 0.5) * j, y - 150 - j, h2(i, 1248) > 0.6 ? 0x743244 : 0x26162a); }
    return { far, L };
  }
  const WOLF = [['...........................aa....', '..........................aaaa...', '..........................aaaaa..', '.........................aaaeaaaa', '.....aaaaaa...aaaaaaaaaaaaaaaaaaa', '..aaaaaaaaaaaaaaaaaaaaaaaaaaaw...', '.aaaaaaaaaaaaaaaaaaaaaaaaaaa.....', 'aa.aaaaaaaaaaaaaaaaaaaaaaaa......', 'a..aaaaaaaaaaaaaaaaaaaaaa........', '...aaaaaa......aaaaaaaa..........', '...aaa.aaa......aaa.aaa..........', '..aaa...aaa.....aa...aaa.........', '..aa.....aa....aa.....aa.........', '.aa.......aa...aa......aa........', '.aaa......aaa..aaa.....aaa.......'], ['...........................aa....', '..........................aaaa...', '.........................aaaaaa..', '........................aaaaeaaaa', '..aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', '.aaaaaaaaaaaaaaaaaaaaaaaaaaaaw...', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaa.....', 'a.aaaaaaaaaaaaaaaaaaaaaaaaaa.....', '...aaaaaaaaaaaaaaaaaaaaaaaaaaaa..', '.aaaaaa..............aaaa...aaaa.', 'aaaa..................aaaa.....aa', 'aa......................aaa......', '...........................aa....', '.................................', '.................................']];
  function wolf(P, x, y, dir, run) { const S = WOLF[run ? 1 : 0], Q = P.as('wolf'); S.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = row[i]; if (c === '.') continue; const px = x + (dir > 0 ? i - 16 : 16 - i), py = y - 14 + j; if (c === 'e') Q.glow(px, py, [1, 0.8, 0.3], 1.2); else Q.put(px, py, c === 'w' ? 0xfff0dc : !S[j - 1] || S[j - 1][i] === '.' ? 0xd87850 : j > 8 ? 0x1c1020 : 0x2c1a2c); } }); }
  function ridge(f, s, A, t, v, n) {
    const G = A.ridge, P = f.at(1), two = { scale: 2 }, cast = {}, row = (x, d) => Math.round(CREST(x) + d), up = n === 18 ? ease(v / 4) : 0;
    f.camera(0);
    if (n === 18) D.shine(f, 252, Math.round(176 - up * 70), { r: 24, halo: 240, cols: [0xfffcdc, 0xffdc8c] }); else if (n === 17) { D.overcast(f); D.drawStars(f, t, A.stars, 0.5); } else { D.shine(f, 330, 156, { r: 17, halo: 220, cols: [0xffdc8c, 0xff8c48] }); D.drift(f, t, A.bars, 0.05, 3, { y: 26 }); }
    const lit = n === 18 ? [1.3, 1.5, 1.4] : undefined; f.layer(G.far, 0.2, { x: -40, y: 112, tint: lit }); f.layer(G.L, 1, { x: -40, y: 150, tint: lit });
    const FL = [[70, 26], [96, 38], [126, 22], [150, 44], [180, 30], [208, 50], [120, 58], [238, 36], [60, 52]];
    const scat = n === 12 ? ease((v - 2.4) / 3) : n === 13 ? 1 : 0;
    FL.forEach(([x, d], i) => { const a = (i * 2.3) % 6.28, X = Math.round(x + Math.cos(a) * 70 * scat), Y = row(clamp(X, 0, 480), d); if (X < 4) return; D.drawBeast(f, A.sheep, X, Y, { dir: scat ? (Math.cos(a) > 0 ? 1 : -1) : i % 2 ? 1 : -1, pose: scat > 0 && scat < 1 ? D.gait(t * 3 + i, true) : n === 11 && i % 2 ? 'graze' : 'stand' }); });
    if (n === 11) cast.gjesus = { ...two, person: 'jesus', x: 244, dir: 1, hold: 'staff', look: 'ahead' };
    if (n === 12 || n === 13) {
      cast.goodHireling = { ...two, x: n === 12 ? (v < 1.6 ? 244 : 30) : 30, dir: n === 12 && v < 1.6 ? 1 : -1, look: 'ahead', hand: n === 12 && v < 1.6 ? [5, -21] : null }; if (n === 13 && v > 0.5) cast.goodHireling.x = -50;
      if (n === 12) { P.line(262, row(262, 12), 296, row(296, 6), 0xc88c5c, 1); P.line(262, row(262, 13), 296, row(296, 7), 0x5c3438, 1); }
      const wx = n === 12 ? Math.round(lerp(440, 236, ease((v - 0.8) / 3.6))) : 236; wolf(D.scaled(P, wx, row(wx, 3), 2), wx, row(wx, 3), -1, n === 12 && v < 4.4 && Math.floor(t * 5) % 2 === 0); f.light(wx, row(wx, -10), 44, 0.35, 1);
    }
    if (n === 15) { const lunge = v > 1.2 && v < 3; cast.gjesus = { ...two, person: 'jesus', x: v < 0.3 ? 224 : 270, dir: 1, hand: [9, -15], look: 'ahead' }; const wx = Math.round(lerp(430, 326, ease((v - 0.6) / 2))); wolf(D.scaled(P, wx, row(wx, 4), 2), wx, row(wx, 4), -1, lunge); f.light(wx, row(wx, -10), 44, 0.35, 1); }
    if (n === 17) { const X = 244; cast.gjesus = v < 1.6 ? { ...two, person: 'jesus', x: X, dir: 1, look: 'up', pose: 'kneel' } : { ...two, person: 'jesus', x: X, dir: 1, pose: 'lie', blink: true }; f.light(X, 176, 100, 0.9, 1); }
    if (n === 18) { cast.gjesus = { ...two, person: 'jesus', x: 244, dir: 1, pose: v < 1.6 ? 'lie' : v < 2.8 ? 'sit' : 'stand', look: 'up', cloth: [0xffffff, 0xfff4dc, 0xd8c4b4], hand: v > 4 ? [6, -20] : null }; f.light(244, 170, 90, 0.4 + up * 0.4, 1); }
    if (n === 11 || n === 15) f.light(244, 166, 70, 0.55, 1);
    D.drawCast(f, s, A.mem, cast, { gjesus: 244, goodHireling: 244 }, { fade: 0.4, feet: (x) => row(x, 12), walk: () => ({ pace: 70, max: 3 }) });
  }

  // ---------------------------------------------------------------- Solomon's porch, in winter
  function paintPorch(k) {
    const L = k.layer(560, 270), ST = [0xf8f4f4, 0xd0ccd8, 0xa09cb4, 0x74728f, 0x51516f, 0x363852, 0x222439];
    for (let y = 30; y < 270; y++) for (let x = 0; x < 560; x++) {
      const sx = x - 40, snowRoof = 46 + Math.sin(x / 40) * 1.4 + (vnoise(x / 13, 1, 1251) - 0.5) * 4;
      if (y < snowRoof) continue;
      if (y < 60) { L.put(x, y, pick([0xffffff, 0xecf0fa, 0xc4d0e8, 0x98a8cc], (y - snowRoof) / 6 + (vnoise(x / 9, y / 3, 1252) - 0.5), x, y)); continue; }
      if (y < 88) { const den = y > 61 && y < 67 && x % 8 < 5; L.put(x, y, pick(ST, y < 62 ? 3.4 : den ? 0.7 : y < 68 ? 3 : y < 71 ? 0.6 : 1.7 + (y - 70) / 18 + ((x + 20) % 52 < 1 ? 0.7 : 0) + (vnoise(x / 9, y / 4, 1253) - 0.5) * 0.7, x, y)); continue; }
      if (y < 210) {
        const u = D.mod(sx + 4, 82) - 41, au = Math.abs(u), hw = 10 * (y > 202 ? 1.5 : y > 196 ? 1.25 : y < 96 ? 1.7 : y < 104 ? 1.3 : 1); // the pillars, pale in front of the shade
        if (41 - au < hw) { const e = (u > 0 ? u - 41 : u + 41) / hw; L.put(x, y, pick(ST, 1.5 + e * 1.3 + (y > 104 && y < 196 ? Math.cos(e * 11) * 0.45 : 0) + (y === 104 || y === 96 || y === 196 || y === 202 ? 1 : 0), x, y)); continue; }
        if (y > 188) { L.put(x, y, pick([0xc8a488, 0x8c7474, 0x5c5468, 0x3c3c56], 1.2 + (y - 188) / 16 + ((Math.floor((u + 200) / 18) + Math.floor(y / 8)) % 2) * 0.7, x, y)); continue; }
        const c = Math.floor(y / 15); L.put(x, y, pick([0xb89084, 0x84687c, 0x5c4c68, 0x403a58, 0x2c2c46, 0x1e2036], 3 + (120 - y) / 60 + (h2(Math.floor((x + (c % 2) * 17) / 34), c + 1254) - 0.5) * 0.8 + (y % 15 < 1 ? 0.6 : 0), x, y)); continue;
      }
      if (y < 224) { const i = Math.floor((y - 210) / 7), fr = (y - 210) % 7; L.put(x, y, fr < 3 ? pick([0xffffff, 0xdce4f4, 0xb0bcd8], fr / 2 + (vnoise(x / 8, i, 1255) - 0.5) * 2, x, y) : pick(ST, 2.4 + i * 0.3, x, y)); continue; }
      const p = (y - 224) / 46; L.put(x, y, pick([0xffffff, 0xf0f4fc, 0xd0dcf0, 0xa8b8dc, 0x8090bc], 0.5 + p * 0.6 + (vnoise(x / (20 + p * 30), y / (4 + p * 6), 1256) - 0.5) * 2.4 + (vnoise(x / 3, y / 2, 1257) - 0.5) * 0.5, x, y));
    }
    return L;
  }
  function porch(f, s, A, t, v, n) {
    const P = f.at(1), two = { scale: 2 }, cast = {}, out = {}, JX = n === 39 ? 0 : 218;
    f.camera(0); D.overcast(f); f.layer(A.porch, 1, { x: -40 });
    // a pan of coals under the roof
    const BX = 120; P.rect(BX - 9, 186, 19, 4, 0x8c5c4c); P.rect(BX - 7, 190, 3, 14, 0x54404c); P.rect(BX + 5, 190, 3, 14, 0x54404c); for (let i = 0; i < 26; i++) P.glow(BX - 7 + h2(i, 1258) * 15, 184 + h2(i, 1259) * 2, [1, 0.46 + 0.3 * Math.sin(t * 2 + i), 0.18], 1.1); D.fire(P, t, BX, 185, 4, 8, 0.8); f.light(BX, 170, 150, 0.8 + 0.05 * Math.sin(t * 6), 1); f.light(330, 160, 120, 0.3, 1);
    [['nahor', 86, 204, 1], ['ruth', 152, 206, -1], ['enos', 64, 206, 1]].forEach(([w, x, y, d], i) => { D.person(D.scaled(P, x, y, 1.5), x, y, { who: w, figure: 'crowd', dir: d, hand: [7, -12], look: 'down', blink: (t + i) % 4 < 0.1 }); });
    const walk = n === 22 ? 0 : n === 23 ? 1 : 2, H = { 25: [8, -14], 26: [7, -12], 30: [6, -21], 32: [9, -14], 34: [8, -16], 35: [6, -18], 36: [4, -15], 37: [8, -13], 38: [6, -21] };
    if (n !== 22) cast.pjesus = { ...two, person: 'jesus', cloth: CLOAK, x: n === 23 ? (v < 0.3 ? 420 : 218) : n === 39 && v > 1.6 ? 520 : 218, y: 206, dir: n === 23 ? -1 : n === 39 ? 1 : [26, 32, 35, 37].includes(n) ? -1 : 1, look: n === 30 || n === 38 ? 'up' : n === 23 ? 'down' : 'ahead', hand: v > 0.6 && H[n] ? H[n] : null };
    if (n === 22) { cast.nobody = undefined; delete cast.nobody; }
    if (n >= 24) [['goodElder', 272, 236, -1], ['goodScribe', 160, 238, 1], ['goodElder', 306, 246, -1], ['goodScribe', 126, 248, 1], ['nahor', 340, 238, -1], ['goodElder', 196, 254, 1], ['jared', 246, 256, -1]].forEach(([w, x, y, d], i) => { const arms = n === 31 || n === 32 || n === 33, take = n === 39; out[`r${i}`] = { ...two, person: w, x: n === 24 && v < 0.3 ? x + d * -150 : take && v > 0.5 ? x + d * 10 : x, y, dir: take && v > 2 ? 1 : n === 26 && i % 3 === 1 ? -d : d, look: n === 36 && i % 2 ? 'down' : 'ahead', held: arms && (n !== 33 || i % 2) && v > (n === 31 ? 0.6 + i * 0.2 : 0) ? (Q, a, b) => { Q.ellipse(a, b - 2, 4, 3, 0x8c8ca4); Q.ellipse(a - 1, b - 3, 2.4, 1.4, 0xe0e4f0); } : undefined, hand: n === 31 && v > 0.6 + i * 0.2 ? [6, -22] : n === 32 ? [6, -20] : n === 33 ? (i % 2 ? [6, -14] : v > 0.6 ? [9, -18] : null) : n === 24 && i === 0 && v > 2 ? [8, -16] : take ? [9, -16] : null }; if (w !== 'nahor' && w !== 'jared') out[`r${i}`].turban = WHITE; if (!out[`r${i}`].held) delete out[`r${i}`].held; });
    D.drawCast(f, s, A.mem, cast, { pjesus: 420 }, { fade: 0.6, walk: () => ({ pace: 44, max: 4.6 }) });
    if (cast.pjesus) f.light((A.mem.pjesus && A.mem.pjesus.x) || 218, 172, 74, 0.6 + (n === 30 || n === 38 ? clamp(v / 2, 0, 1) * 0.6 : 0), 1);
    // footprints they left in the snow
    if (n >= 24) for (let i = 0; i < 34; i++) { const x = i < 17 ? 330 + i * 9 : 104 - (i - 17) * 7; P.rect(x, 250 + (i % 2) * 3, 4, 1, 0x8090bc); }
    D.drawCast(f, s, A.mem, out, { r0: 422, r1: 10, r2: 456, r3: -24, r4: 490, r5: 46, r6: 396 }, { fade: 0.6, spread: 0, walk: () => ({ pace: 60, max: 3 }) });
    A.snow = n >= 31 ? 1.5 : 1;
  }

  // ---------------------------------------------------------------- beyond Jordan again
  function paintJordan(k) {
    const back = k.layer(600, 130), bank = k.layer(560, 80), trees = k.layer(560, 200);
    D.paintRange(back, { ridge: (x) => 66 + Math.sin(x / 80) * 12 + Math.sin(x / 21) * 2, cols: [0xf0dcc4, 0xc8b8b8, 0xa49cb0, 0x8888a4], grain: 30, seed: 1261, foot: 0xf8ecd0 });
    D.paintLand(bank, { top: 190, line: (x) => 212 + Math.sin(x / 38) * 3 + 22 * clamp((x - 330) / 160, 0, 1) ** 1.3, bottom: 272, seed: 1262, cols: [0xf0dca4, 0xc8b078, 0x94845c, 0x64604c, 0x44483f], marks: [['grass', 14, [0xfce8b0, 0xc0a468, 0x64604c]], ['stone', 3, [0xfcf4e4, 0xb8aca4, 0x6c6870]]] });
    const limb = (x, y, a, len, w, d) => { let px = x, py = y; for (let j = 0; j < len; j += 0.6) { px += Math.cos(a) * 0.6; py += Math.sin(a) * 0.6; a += (h2(Math.round(px * 3), d) - 0.5) * 0.1; for (let q = -w; q <= w; q += 0.7) trees.put(px + q, py, q < -w * 0.3 ? 0xd8b8a0 : q < w * 0.4 ? 0x84707c : 0x4c4860); if (d < 4 && j > len * 0.3 && h2(Math.round(j * 10), Math.round(x) + d) > 0.955) limb(px, py, a + (h2(Math.round(j * 7), d + 3) > 0.5 ? 0.7 : -0.7), len * 0.55, w * 0.6, d + 1); } if (d < 5) { limb(px, py, a - 0.4, len * 0.62, w * 0.66, d + 1); limb(px, py, a + 0.45, len * 0.58, w * 0.62, d + 1); } };
    limb(64, 196, -1.5, 52, 6, 1); limb(128, 192, -1.62, 34, 3.4, 2); limb(500, 200, -1.7, 50, 6, 1); limb(436, 196, -1.5, 30, 3, 2);
    return { back, bank, trees };
  }
  function jordan(f, s, A, t, v, n) {
    const G = A.jordan, P = f.at(1), two = { scale: 2 }, cast = {};
    f.camera(0); D.shine(f, 262, 96, { r: 14, halo: 230, cols: [0xfffce8, 0xffe4a8] });
    f.layer(G.back, 0.2, { x: -40, y: 74 }); D.drawSea(f, t, 162, [0xfffce4, 0xd8d0c0, 0xa4b0b8, 0x7c94a8], 0.05);
    f.layer(G.trees, 1, { x: -40, y: 12 }); f.layer(G.bank, 1, { x: -40, y: 190 });
    D.windGrass(P, t, [0, 480, 218, 266], [0xfcecb8, 0xc4ac74], { count: 90, seed: 1263 });
    cast.jjesus = { ...two, person: 'jesus', x: n === 40 && v < 0.3 ? 470 : 252, y: 236, dir: n === 40 ? -1 : 1, pose: n === 40 && v > 5 ? 'sit' : 'stand', hand: n === 42 ? [8, -14] : null, smile: n === 42 };
    if (n >= 41) [['ruth', 310, 240, -1], ['nahor', 340, 250, -1], ['enos', 372, 242, -1], ['joanna', 402, 252, -1], ['jared', 196, 244, 1], ['naomi', 166, 252, 1], ['abel', 134, 242, 1]].forEach(([w, x, y, d], i) => { cast[`c${i}`] = { ...two, person: w, x: n === 41 && v < 0.3 ? x - d * 140 : x, y, dir: n === 41 && i === 1 && v > 3 ? 1 : d, pose: n === 42 && v > 0.8 + i * 0.35 && i % 2 === 0 ? 'kneel' : 'stand', hand: n === 41 && (i === 1 || i === 4) && v > 3 ? [8, -16] : n === 42 && i % 2 && v > 1 ? [4, -15] : null }; });
    f.light(252, 204, 80, 0.5, 1); D.drawCast(f, s, A.mem, cast, { jjesus: 470, ...Object.fromEntries([450, 480, 512, 542, 56, 26, -6].map((x, i) => [`c${i}`, x])) }, { fade: 0.8, walk: () => ({ pace: 46, max: 4.4 }) });
    D.flock(P, t, 7, 86, 0x7c7488);
  }

  D.scene({
    id: 'good-shepherd',
    textArea: 'top',
    verses: {
      '10:1': 'Inside a sheepfold, before day. The gap in the wall is barred, and someone is coming over the top by the thorns.',
      '10:2': 'At daybreak another man comes, to the door, with a staff.',
      '10:3': 'The porter draws back the hurdle. The shepherd calls, and the sheep lift their heads and come.',
      '10:4': 'He goes before them down a green valley, and they follow him in one long white line.',
      '10:5': 'A stranger stands in the gap and calls, and the whole flock backs away from him to the walls.',
      '10:6': 'On a slope above the flock Jesus tells this to the Pharisees, and they do not know what he means.',
      '10:7': 'The bars are gone, and he stands in the gap himself. I am the door of the sheep.',
      '10:8': 'Thieves run off over the hill behind him. The sheep never listened to them.',
      '10:9': 'He stands aside, and they go in and out past him, and find pasture.',
      '10:10': 'The valley comes out in flower from end to end. That they might have life, and more abundantly.',
      '10:11': 'Red dusk on a bare ridge. The good shepherd stands over his sheep.',
      '10:12': 'Another night there is only a hired man. He sees the wolf, drops the staff, and runs; and the flock breaks.',
      '10:13': 'He is gone. He never cared for them. The wolf stands on the ridge.',
      '10:14': 'In the valley they all come round him, and he goes down on one knee among them. I know my sheep, and am known of mine.',
      '10:15': 'The wolf comes on, and he steps out between it and the flock with nothing in his hands.',
      '10:16': 'Out of another valley comes another flock, and runs in with the first.',
      '10:17': 'The ridge in the dark, and the shepherd lying on it.',
      '10:18': 'The sun comes up behind him, and he sits, and stands. I have power to take it again.',
      '10:19': 'Evening on the slope, and the listeners split into two camps.',
      '10:20': 'He hath a devil, and is mad, says one, a finger to his head.',
      '10:21': 'Can a devil open the eyes of the blind? say the others.',
      '10:22': 'Winter in Jerusalem, and snow coming down on Solomon’s porch.',
      '10:23': 'Jesus walks there under the roof in his cloak, alone.',
      '10:24': 'They come at him from both sides over the snow. If thou be the Christ, tell us plainly.',
      '10:25': 'I told you, he says, and ye believed not.',
      '10:26': 'Ye are not of my sheep. Some of them turn away.',
      '10:27': 'By night in the valley, at his voice, heads come up out of the sleeping flock.',
      '10:28': 'He holds a lamb in his arms. No man shall pluck them out of my hand.',
      '10:29': 'He looks up, and the light stands wide over all of them. My Father is greater than all.',
      '10:30': 'In the porch he points up into the snow. I and my Father are one.',
      '10:31': 'They dig stones out of the snow, and lift them.',
      '10:32': 'Many good works have I shewed you. For which of them do ye stone me?',
      '10:33': 'They jab their fingers at him: thou, being a man, makest thyself God.',
      '10:34': 'He reasons with them out of their own law.',
      '10:35': 'The scripture cannot be broken, he says.',
      '10:36': 'He lays a hand on his breast. The Father sent me into the world.',
      '10:37': 'If I do not his works, believe me not.',
      '10:38': 'But if I do, believe the works; and he looks up, and the light finds him.',
      '10:39': 'They grab for him, and he is already going, away down the long porch.',
      '10:40': 'A river in winter mist, with bare trees: the place where John first baptized. He comes back to it, and stays.',
      '10:41': 'People come out to him there from both sides. All that John said of this man was true.',
      '10:42': 'And one after another they believe on him.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 1271, [0xffffff, 0xfcfffc, 0xdcecf4, 0xacd0e8], 0.45);
      const bars = k.layer(900, 90); D.paintCloud(bars, 'bars', 1272, [0xf08050, 0xa03c3c, 0x602434, 0x3c182c], 0.6);
      return { mem: {}, fold: paintFold(k), valley: paintValley(k), ridge: paintRidge(k), porch: paintPorch(k), jordan: paintJordan(k), cloud, bars, sheep: D.beasts(k, 'sheep', [0xfffcf0, 0xe8e0dc, 0xb8b0bc, 0x7c7890, 0x403c54], 1), stars: D.makeStars(160, 520, 110) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where + skyOf(n) + (n === 12 || n === 13 ? 'hired' : ''));
      D.daylight(f, s, SKIES, skyOf(n), { fold: 150, valley: 110, ridge: 180, porch: 60, jordan: 150 }[where], n === 18 ? 4 : 2.4);
      f.haze = 0.09; f.wash = 0.45;
      ({ fold, valley, ridge, porch, jordan })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'fold' && A.door) { D.shaft(f, t, 236, 264, 0.6, { spread: 56, lean: -8, color: 0xffecb4 }); D.particles(t, 0.12, 6, (i, age, u) => f.add(190 + h2(i, 1281) * 110, 150 + h2(i, 1282) * 90 - age * 3, 0.5 * Math.sin(u * 3.1), 0.42 * Math.sin(u * 3.1), 0.22 * Math.sin(u * 3.1))); }
      if (A.where === 'porch') for (let i = 0; i < 230 * A.snow; i++) { const z = 0.4 + h2(i, 1283), sp = 16 + z * 26, x = D.mod(h2(i, 1284) * 500 + Math.sin(t * 0.7 + i) * 9 - t * (n >= 31 ? 22 : 7), 500) - 10, y = D.mod(h2(i, 1285) * 280 + t * sp, 280) - 6, roof = y > 62 && y < 208 && z < 1; if (roof) continue; f.blend(x, y, 0xffffff, 0.92); if (z > 0.9) { f.blend(x + 1, y, 0xf4f8ff, 0.85); f.blend(x, y + 1, 0xe4ecfc, 0.8); } }
      if (A.where === 'jordan') { D.haze(f, t, 146, 196, 0xfff4dc, 0.42, 6); D.haze(f, t, 100, 150, 0xfff0d8, 0.2, 3); }
      if (A.where === 'valley' && n < 19) D.haze(f, t, 104, 134, 0xf0fce8, 0.16, 4);
      if (A.where === 'valley' && n === 29) D.shaft(f, t, 246, 244, 0.7, { spread: 80, lean: 0, color: 0xfff4d8 });
    },
  });
})(globalThis.Diorama);
