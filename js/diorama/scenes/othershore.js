// Luke 8:22-56. One wave, curling over one boat, and then a lake without a mark on it. A shore of black basalt columns, tombs between them,
// where a chained man lives; the pigs go over the edge above him and he sits down in the sun. A harbour stair packed with people. The same
// crowd from the ground, a forest of robes and feet, and a woman creeping through it to one white hem. A shuttered room, and the shutters
// thrown open. Its own: the wave, and the crowd seen from the height of a hand on the floor.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const { pick, fill, stone, shade } = D.luke;
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n <= 25 ? 'wave' : n <= 39 ? 'basalt' : n === 43 || n === 44 ? 'hems' : n <= 50 ? 'harbour' : 'shutters');
  const own = (key, from, cloth) => { D.PEOPLE[key] = { ...D.PEOPLE[from], cloth }; };
  own('shoreWild', 'cain', [0x8c7c78, 0x5c5058, 0x3c343f]); own('shoreClothed', 'cain', [0xf0ecd8, 0xc8bca8, 0x90847c]); own('shoreHerder', 'jabal', [0xc49468, 0x8c644c, 0x5c4440]);
  own('shoreJairus', 'haran', [0xb088d8, 0x7c5ca4, 0x503f74]); own('shoreWoman', 'naomi', [0xc8a0a0, 0x94707c, 0x604a5c]); own('shoreWife', 'jochebed', [0xe4a078, 0xac6c5c, 0x744850]); own('shoreGirl', 'daughter', [0xfff4dc, 0xf0d0b0, 0xc09c90]);
  D.PEOPLE.shoreWild.hair = [0x3c3438, 0x241c24]; const WHITE = [0xffffff, 0xd8d0c4];

  const SKIES = {
    eve: { cols: [0x3c5088, 0x7c749c, 0xd09c98, 0xfcc480, 0xffe49c], amb: [0.98, 0.84, 0.76] },
    storm: { cols: [0x182430, 0x283844, 0x40545c, 0x647874, 0x98a08c], amb: [0.6, 0.68, 0.76] },
    calm: { cols: [0x0c1840, 0x1c3464, 0x3c5c88, 0x7c94a8, 0xc4bcb0], amb: [0.6, 0.64, 0.84] },
    dark: { cols: [0x101828, 0x1c2c3c, 0x304450, 0x4c6468, 0x788880], amb: [0.5, 0.56, 0.7] },
    sick: { cols: [0x281c34, 0x483048, 0x74485c, 0xa8705c, 0xd8a068], amb: [0.64, 0.54, 0.62] },
    sun: { cols: [0x3c84b4, 0x74b0cc, 0xb4d4d4, 0xf0e8c4, 0xfff4c8], amb: [1.02, 0.96, 0.88] },
    port: { cols: [0x4898d0, 0x7cb8dc, 0xb4d8e4, 0xe4ece0, 0xfffaec], amb: [1.04, 1, 0.96] },
    under: { cols: [0xe8d0a8, 0xf0dcb8, 0xf8e8c8, 0xfcf0d8, 0xfff8e8], amb: [0.7, 0.62, 0.66] },
    shut: { cols: [0xf4e0b0, 0xf8e8c0, 0xfcf0cc, 0xfff4d8, 0xfff8e4], amb: [0.34, 0.34, 0.5] },
    open: { cols: [0x5cb0d8, 0x90cce0, 0xc4e4e4, 0xf0f0dc, 0xfffaec], amb: [0.92, 0.86, 0.82] },
  };
  const skyOf = (n, v) => (n === 22 ? 'eve' : n === 23 || (n === 24 && v < 2.6) ? 'storm' : n <= 25 ? 'calm' : n <= 31 ? 'dark' : n <= 34 ? 'sick' : n <= 39 ? 'sun' : n === 43 || n === 44 ? 'under' : n <= 50 ? 'port' : n <= 54 ? 'shut' : 'open');

  // ---------------------------------------------------------------- the wave
  function paintWave(k) {
    const W = k.layer(560, 330), hills = k.layer(560, 60), S = [0xf4fcf4, 0xb4d8dc, 0x6ca4bc, 0x3c7498, 0x285478, 0x1c3a5c, 0x142844];
    D.paintRange(hills, { ridge: (x) => 34 + 9 * Math.sin(x / 60) + 3 * Math.sin(x / 19), cols: [0x9cacb4, 0x748c9c, 0x587488, 0x44607c], grain: 28, seed: 9401 });
    const cx = 206, cy = 150, rx = 104, ry = 92;                   // the hollow of the wave
    fill(W, 0, 0, 560, 330, (x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), wob = (vnoise(x / 14, y / 14, 9402) - 0.5) * 0.08;
      const back = 34 + Math.max(0, x - 262) ** 1.18 * 0.34 + Math.sin(x / 30) * 3, base = 232 + 8 * Math.sin(x / 40);
      const body = (x > cx || y > cy + ry * 0.9 + Math.sin(x / 30) * 3) && y > back && d > 1 + wob, lip = d > 1 + wob && d < 1.3 - Math.max(0, -1.6 - a) * 0.22 + wob && a < -0.9 && a > -2.75, foot = y > base;
      if (!body && !lip) return null;
      const rib = Math.sin(a * 24 + d * 3 + Math.sin(d * 6) * 0.8), away = d - 1; // bands of water drawn up the face
      if (away < 0.03 && !foot) return S[0];
      return pick(S, (foot && !body ? 3.2 + (y - base) / 40 + (vnoise(x / 18, y / 3, 9403) - 0.5) * 2.2 : 2.7 + rib * 1.3 + away * 0.9 + (a > -0.6 ? 0.5 : -0.4)) + (y - back < 5 && x > 250 ? -2 : 0), x, y);
    });
    // foam: claws along the falling lip, lace on the back and at the foot
    const foam = (x, y, r) => W.ellipse(x, y, r, r, (px, py) => ((px - x) + (py - y) < r * 0.7 ? 0xffffff : 0xc4dce4));
    for (let i = 0; i < 90; i++) { const a = -0.95 - (i / 90) * 1.85, q = 1.02 + h2(i, 9404) * 0.26, x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q; foam(x, y, 2.5 + h2(i, 9405) * 4); }
    for (let i = 0; i < 26; i++) { const a = -2.1 - (i / 26) * 0.72; let x = cx + Math.cos(a) * rx * 1.04, y = cy + Math.sin(a) * ry * 1.04; const len = 9 + h2(i, 9406) * 20, dir = 1.2 + (h2(i, 9407) - 0.5) * 1.1; for (let j = 0; j < len; j++) { foam(x, y, Math.max(0.8, 3 * (1 - j / len))); const b = dir + j * 0.07; x += Math.cos(b) * 1.1; y += Math.sin(b) * 1.1; } }
    for (let i = 0; i < 150; i++) { const x = 250 + h2(i, 9408) * 300, y = 34 + Math.max(0, x - 262) ** 1.18 * 0.34 + h2(i, 9409) ** 2 * 26; foam(x, y, 1 + h2(i, 9410) * 2.4); }
    return { W, hills };
  }
  function wave(f, s, A, t, v, n) {
    const O = A.wave, P = f.at(1), up = s.track('waveUp', n === 23 || (n === 24 && v < 2.6) ? 1 : 0, n === 24 ? 3.4 : 4), calm = n >= 24 && !(n === 24 && v < 2.6);
    f.camera(0); if (n === 22) D.shine(f, 372, 116, { r: 14, halo: 210 }); else D.overcast(f); if (calm) D.drawStars(f, t, A.stars, s.track('ws', 1, 3)); if (calm) D.moon(f, 400, 58, 0.8, 11);
    f.layer(O.hills, 0.05, { x: -40, y: 104 });
    D.drawSea(f, t, 158, n === 22 ? [0xfff4d0, 0xf0b484, 0xa87c88, 0x5c5c84] : up > 0.3 ? [0xe4f0f0, 0x7ca4b0, 0x3c6c84, 0x203f5c] : [0xe4ecf4, 0x7c9cbc, 0x3c608c, 0x1c3868], up * 1.6 + 0.12);
    if (n === 22) for (let y = 160; y < 262; y++) { const w = 7 + (y - 158) * 0.4; for (let x = -w; x < w; x++) if (vnoise((x + 90) / 5, y / 1.1 - t, 9411) > 0.52) P.glow(372 + x, y, [1, 0.88, 0.54], 1); }
    if (calm) for (let y = 160; y < 262; y++) if (h2(y, 5) > 0.35) { const w = 5 + (y - 158) * 0.1; for (let x = -w; x < w; x++) P.glow(400 + x, y, [0.9, 0.94, 1], 0.9); }
    if (up > 0.02) f.layer(O.W, 1, { x: -30 + Math.round(Math.sin(t * 0.8) * 4 + (1 - up) * 60), y: Math.round(-8 + (1 - D.smooth(up)) * 230 + Math.sin(t * 1.1) * 3) });
    // the boat, thrown about under it
    const B = A.boat, tilt = up * (0.2 + 0.14 * Math.sin(t * 1.5)), bx = n === 22 ? Math.round(lerp(120, 214, clamp(v / 12, 0, 1))) : Math.round(lerp(214, 176, up)), by = Math.round((n === 22 ? 204 : 208) + up * (14 + Math.sin(t * 1.5 + 1) * 8) + Math.sin(t) * 0.8);
    const T = D.shapes({ put(x, y, c) { const dx = x - bx, dy = y - by; P.rect(Math.round(bx + dx * Math.cos(tilt) - dy * Math.sin(tilt)), Math.round(by + dx * Math.sin(tilt) + dy * Math.cos(tilt)), 1, tilt > 0.02 ? 2 : 1, c); }, glow() {}, shadow() {}, as: (nm) => { const N = P.as(nm), X = D.shapes({ put(x, y, c) { const dx = x - bx, dy = y - by; N.rect(Math.round(bx + dx * Math.cos(tilt) - dy * Math.sin(tilt)), Math.round(by + dx * Math.sin(tilt) + dy * Math.cos(tilt)), 1, tilt > 0.02 ? 2 : 1, c); }, glow() {}, shadow() {}, as: () => X }); return X; } });
    const stamp = (L) => { for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const q = y * L.w + x; if (L.mask[q]) T.put(bx - L.w / 2 + x, by - B.deck + y, [L.alb[q * 3], L.alb[q * 3 + 1], L.alb[q * 3 + 2]]); } };
    const hull = up > 0.2 || n === 23 ? A.bare : B; stamp(hull.back);
    const crew = (who, dx, o) => D.person(D.scaled(T, bx + dx, by - 1, 1.5), bx + dx, by - 1, { who, blink: (t + dx) % 4 < 0.1, ...o }), asleep = n === 23;
    if (asleep) D.person(D.scaled(T, bx + 32, by - 5, 1.4), bx + 32, by - 5, { who: 'jesus', dir: -1, pose: 'lie' }); else crew('jesus', 28, { dir: n === 24 ? -1 : -1, hand: n === 22 ? [9, -16] : n === 24 ? (v < 1 ? null : [9, -21]) : n === 25 ? [7, -14] : null, look: n === 24 && v > 1 && v < 4 ? 'up' : 'ahead' });
    crew('peter', -8, { dir: 1, pose: asleep ? 'work' : 'stand', frame: t * 4, hand: asleep ? undefined : n === 24 && v < 1.4 ? [9, -14] : n === 25 ? [4, -20] : null, look: n === 25 ? 'down' : 'ahead' }); crew('john', -30, { dir: asleep ? -1 : 1, hand: asleep ? [5, -21] : n === 25 ? [6, -15] : null, look: n === 25 && v > 2 ? 'up' : 'ahead' }); crew('andrew', -46, { dir: n === 25 && v > 1.5 ? 1 : asleep ? 1 : 1, hand: asleep ? [8, -20] : null });
    stamp(hull.front);
    for (let i = 0; i < 40 * (0.2 + up); i++) { const x = bx - 60 + h2(i, 9412) * 124, y = by + 14 + Math.sin(x / 9 - t * 3) * (1 + up * 3) + h2(i, 9413) * 4; P.rect(x, y, 3, 1 + (up > 0.3 && i % 3 === 0 ? 1 : 0), 0xf0f8f8); }
    f.light(bx + 28, by - 24, 60, n === 24 ? 0.8 : 0.45, 1); A.up = up;
  }

  // ---------------------------------------------------------------- the basalt shore
  const TOP = (x) => 92 + 46 * clamp((250 - x) / 210, 0, 1) - 14 * Math.sin((x - 200) / 90) * clamp((x - 240) / 60, 0, 1); // the head of the columns
  const TOMBS = [[300, 190, 20], [372, 196, 24], [440, 190, 18]];
  function paintBasalt(k) {
    const L = k.layer(480, 270), far = k.layer(560, 50), C = [0xc0c8d4, 0x848ca4, 0x586480, 0x3c4664, 0x282f4a, 0x1a1e34];
    D.paintRange(far, { ridge: (x) => 28 + 6 * Math.sin(x / 44) + 2 * Math.sin(x / 17), cols: [0xa4b0bc, 0x7c8ca4, 0x5c708c, 0x485c78], grain: 28, seed: 9501 });
    fill(L, 0, 0, 480, 270, (x, y) => {
      if (y > 212 && x > 118 - (y - 212) * 1.1) { const p = (y - 212) / 58, hx = Math.floor(x / (17 + p * 13) + (Math.floor(Math.sqrt(p) * 5) % 2) / 2), hy = Math.floor(Math.sqrt(p) * 5), ex = D.mod(x / (17 + p * 13) + (hy % 2) / 2, 1); return pick(C, 1.9 + (h2(hx, hy) - 0.5) * 1.8 + (ex < 0.07 || D.mod(Math.sqrt(p) * 5, 1) < 0.09 ? 1.6 : 0) + (vnoise(x / 6, y / 3, 9502) > 0.76 ? -0.8 : 0), x, y); }
      if (x < 134) return null;
      // columns: six-sided, side by side, each broken off at its own height
      const w = 17, i = Math.floor((x + Math.sin(y / 70) * 3) / w), u = D.mod(x + Math.sin(y / 70) * 3, w) / w, top = TOP(i * w) + (h2(i, 9503) - 0.5) * 22, left = 150 + Math.max(0, 212 - y) * 0.16; if (y < top || y > 214 || x < left + (h2(i, 9504) - 0.5) * 6) return null;
      for (const [tx, ty, r] of TOMBS) { const d = y < ty - 6 ? Math.hypot((x - tx) / r, (y - ty + 6) / 20) : Math.abs(x - tx) / r; if (d < 1) return pick([0x1a1e34, 0x10121f, 0x0a0a14], (1 - d) * 3, x, y); }
      if (y < top + 5) return pick([0xd8d8a0, 0xa4ac6c, 0x707c54], (y - top) / 3 + h2(x, y), x, y);
      const joint = D.mod(y + h2(i, 9505) * 40, 31) < 1.6; return pick(C, (u < 0.3 ? 1 : u < 0.72 ? 2.2 : 3.6) + (h2(i, 9506) - 0.5) + (joint ? 1.4 : 0) + (u < 0.05 ? 1.4 : 0) + (vnoise(x / 4, y / 12, 9507) - 0.5) + (vnoise(x / 9, y / 9, 9508) > 0.78 ? -1 : 0), x, y);
    });
    for (let i = 0; i < 46; i++) { const x = 156 + h2(i, 9509) * 320, y = TOP(x) + 20 + h2(i, 9510) * 90; if (!L.mask[Math.round(y) * 480 + Math.round(x)] || y > 206) continue; L.ellipse(x, y, 2 + h2(i, 9511) * 3, 1.4 + h2(i, 9512) * 2, i % 3 ? 0xc88c48 : 0xe0b468); }
    return { L, far, thorn: D.paintPlant(k, 'thorn', 9513, 0.9) };
  }
  const PIG = (P, x, y, dir, t, i, run) => { x = Math.round(x); y = Math.round(y + (run ? -Math.abs(Math.sin(t * 9 + i)) * 2 : 0)); P.ellipse(x, y - 6, 8, 4.6, (a, b) => (b < y - 8 ? 0xc89c94 : b < y - 4 ? 0x94686c : 0x64464f)); P.ellipse(x + dir * 8, y - 6, 3.4, 3, 0xb08480); P.rect(x + dir * 11 - (dir < 0 ? 1 : 0), y - 6, 2, 2, 0xd8a8a0); P.rect(x + dir * 7, y - 10, 2, 2, 0x64464f); for (const q of [-5, -2, 3, 6]) P.rect(x + q, y - 2, 1, 2 + (run && (q + i) % 2 ? -1 : 0), 0x4c343c); };
  function basalt(f, s, A, t, v, n) {
    const S = A.basalt, P = f.at(1), two = { scale: 2 }, cast = {}, day = n >= 35, still = n >= 33;
    f.camera(0); if (day) D.shine(f, 84, 78, { r: 12, halo: 180 }); else D.overcast(f); if (n <= 31) D.drawStars(f, t, A.stars, 0.5); if (day) D.drift(f, t, A.cloud, 0.06, 1.5, { x: -50, y: 40 });
    f.layer(S.far, 0.05, { x: -40, y: 132 }); D.drawSea(f, t, 172, day ? [0xf8fff4, 0x8cccd0, 0x4c94ac, 0x2c6488] : [0xb4c4cc, 0x5c7c90, 0x34506c, 0x1c3050], 0.35);
    D.flock(P, t, 5, 96, day ? 0x64748c : 0x3c3c50);
    const bx = Math.round(n === 26 ? lerp(20, 78, clamp(v / 4, 0, 1)) : 78), by = 214 + Math.round(Math.sin(t));
    f.layer(A.boat.back, 1, { x: bx - A.boat.w / 2, y: by - A.boat.deck }); if (n === 26) ['peter', 'jesus', 'andrew'].forEach((who, i) => D.person(D.scaled(P, bx - 26 + i * 24, by - 1, 1.5), bx - 26 + i * 24, by - 1, { who, dir: 1 })); f.layer(A.boat.front, 1, { x: bx - A.boat.w / 2, y: by - A.boat.deck });
    f.layer(S.L, 1); D.place(f, S.thorn, 250, 216);
    // pigs along the top, grazing, then running off the seaward end
    const run = n === 33 ? clamp((v - 1) / 5, 0, 1) : n > 33 ? 1 : 0;
    if (run < 1) for (let i = 0; i < 26; i++) { const x0 = 250 + i * 8.6, off = run > 0 ? Math.max(0, (v - 1) - (i % 7) * 0.1) * 62 : 0, x = x0 - off + (run ? 0 : Math.sin(t * 0.4 + i) * 2), e = 156, y = x > e ? TOP(x) + (i % 3) * 2 : TOP(e) + ((e - x) / 20) ** 2 * 5; if (y < 222) PIG(P.as('pig'), x, y, -1, t, i, run > 0); if (run > 0 && x < e && y >= 206 && y < 250) for (let q = 0; q < 5; q++) P.rect(x + (q - 2) * 4, 206 - h2(q, i) * 16, 2, 3, 0xf0f8f8); }
    if (n === 32) { f.light(330, 90, 130, 0.8, 1); }
    if (n >= 32 && n <= 34) [[452, 0], [428, 1]].forEach(([x, i]) => { const fly = n === 34 ? clamp(v - 0.6 - i * 0.4, 0, 9) * 34 : 0; if (x + fly < 476) D.person(D.scaled(P, Math.round(x + fly), Math.round(TOP(x)) + 2, 1.4), Math.round(x + fly), Math.round(TOP(x)) + 2, { who: 'shoreHerder', figure: 'crowd', dir: n === 34 ? 1 : -1, pose: n === 34 ? 'walk' : 'stand', frame: t * 6, hold: n === 32 ? 'staff' : undefined, hand: n === 33 ? [5, -21] : null }); });
    const J = 178, far = n === 27 && v < 1.8, free = n >= 35 || (n === 33 && v > 1.6) || n === 34;
    if (n >= 27) { cast.bjesus = { ...two, person: 'jesus', x: n === 27 && v < 0.3 ? 126 : n === 37 && v > 1.6 ? 118 : J, y: 240, dir: n === 37 && v > 1.6 ? -1 : 1, hand: n === 29 ? [8, -18] : n === 30 ? [8, -14] : n === 32 ? [9, -21] : n === 38 ? [9, -17] : n === 39 ? [9, -18] : null, look: n === 28 || n === 35 || n === 38 ? (n === 38 ? 'ahead' : 'down') : 'ahead' }; ['peter', 'john'].forEach((who, i) => { cast[`b${who}`] = { ...two, person: who, x: (n === 27 && v < 0.3 ? 100 : 148) - i * 26, y: 246 + i * 6, dir: 1, hand: n === 28 && i === 0 ? [6, -20] : null }; }); f.light(J, 210, 90, 0.8, 1); }
    // the man: out of the tombs, in broken chains; and then sitting there
    if (n >= 27 && !free) { const w = n === 27 ? (far ? 300 : 246) : 236, fling = n === 28 && v < 1.4; cast.shoreWild = { ...two, x: w, y: 242, dir: -1, pose: n === 28 && v > 1.2 || n === 31 ? 'kneel' : 'stand', wear: 'skins', hand: n === 27 ? [8, -20] : n === 28 ? [9, -19] : n === 30 ? [5, -20] : n === 31 ? [9, -16] : [7, -21], look: n === 31 ? 'up' : 'ahead' }; for (let i = 0; i < 7; i++) P.ellipse(w + 6 + i * 3, 243 + Math.sin(i + t) * 1, 1.6, 1.2, i % 2 ? 0xb4b8c4 : 0x747c90); f.light(w, 214, 60, 0.6, 1); }
    if (n === 29) { // what it had been like, thrown in shadow on the columns: chains, and the breaking of them
      const Q = shade(f.at(1, { reveal: clamp(v - 0.6, 0, 1), shadow: false }).as('vision'), 0x141628), snap = clamp((v - 2.6) * 2, 0, 1); D.person(D.scaled(Q, 330, 214, 3.4), 330, 214, { who: 'cain', dir: -1, hand: snap ? [9, -23] : [6, -12], look: snap ? 'up' : 'down' }); for (const side of [-1, 1]) for (let i = 0; i < 13; i++) { const x = 330 + side * (12 + i * 5), y = 166 + i * 3 + snap * (i < 7 ? -i * 2 : 26); Q.ellipse(x, y, 3, 2); } }
    if (n === 30 || n === 31) { const Q = f.at(1, { reveal: 0.9, shadow: false }).as('vision'); for (const [i, [tx, ty]] of TOMBS.entries()) for (let e = 0; e < 5; e++) { const on = clamp(v - 0.6 - (i * 5 + e) * 0.12, 0, 1); if (on > 0.5 && (t * 0.6 + e * 0.37 + i) % 2.4 > 0.12) { const x = tx - 13 + (e % 2) * 13 + (e > 2 ? 4 : 0), y = ty - 10 + ((e * 7) % 4) * 6; for (const q of [0, 1, 4, 5]) { Q.glow(x + q, y, [1, 0.44, 0.24], 1.6); Q.glow(x + q, y + 1, [0.9, 0.24, 0.16], 1.3); } } } }
    if (n === 33 && v < 3) for (let i = 0; i < 40; i++) { const u = clamp(v - h2(i, 9521) * 1.2, 0, 1); if (u > 0 && u < 1) { const x = lerp(236, 300 + h2(i, 9522) * 100, u), y = lerp(214, 96, u) - Math.sin(u * 3) * 14; P.rect(x, y, 3, 2, 0x241c30); } }
    if (free) { const back = n === 38 ? (v < 3 ? 214 : 240) : n === 39 ? (v < 1 ? 240 : 420) : 212; cast.shoreClothed = { ...two, x: n < 35 ? 236 : back, y: 242, dir: n === 39 && v >= 1 ? 1 : -1, pose: n < 38 ? 'sit' : n === 38 && v < 3 ? 'kneel' : 'stand', look: n === 34 ? 'down' : n < 38 ? 'up' : 'ahead', smile: n >= 35, hand: n === 38 ? [9, -14] : n === 39 ? [8, -20] : [5, -10], cloth: n < 35 ? [0x8c7c78, 0x5c5058, 0x3c343f] : undefined }; if (!cast.shoreClothed.cloth) delete cast.shoreClothed.cloth; f.light(back, 216, 80, n >= 35 ? 0.8 : 0.4, 1); }
    if (n >= 35 && n <= 37 || n === 39) D.drawCrowd(f, s, A.mem, 'town', 13, (i) => { const base = n === 39 ? 340 : 292; return { x: n === 35 && v < 0.3 ? 470 : base + (i % 7) * (n === 39 ? 18 : 24) + (i > 6 ? 10 : 0), y: 228 + (i > 6 ? 20 : 0) + (i % 3) * 5, scale: 1.8, dir: -1, look: n === 36 && i % 3 === 1 ? 'down' : 'ahead', hand: n === 35 && v > 3 ? (i % 2 ? [4, -20] : [3, -14]) : n === 36 && (i % 7) % 3 === Math.floor(v * 0.9) % 3 ? [8, -18] : n === 37 ? (i % 2 ? [9, -19 + (Math.sin(v * 3 + i) > 0 ? 3 : 0)] : [7, -14]) : null }; }, { dur: 3 });
    D.drawCast(f, s, A.mem, cast, { bjesus: 126, bpeter: 100, bjohn: 74, shoreWild: 372, shoreClothed: 236 }, { fade: 0.6, walk: () => ({ pace: 50, max: 3.6 }), wind: 0.6 });
  }

  // ---------------------------------------------------------------- the harbour stair
  function paintHarbour(k) {
    const L = k.layer(480, 270), masts = k.layer(560, 160), W = [0xffffff, 0xfcecd4, 0xe8ccb8, 0xc0a0a0, 0x94788c, 0x685874];
    for (let i = 0; i < 17; i++) { const x = 14 + i * 33 + h2(i, 9601) * 14, top = 14 + h2(i, 9602) * 50, lean = (h2(i, 9603) - 0.5) * 10, c = i % 3 ? 0x9c7058 : 0x7c5450; masts.line(x, 158, x + lean, top, c, 2); const y0 = top + 9, len = 26 + h2(i, 9604) * 20; masts.line(x + lean - len * 0.6, y0 + 12, x + lean + len * 0.5, y0 - 10, 0x7c5450, 1); if (i % 2) for (let q = 0; q < len; q++) masts.rect(x + lean - len * 0.6 + q * 1.05, y0 + 13 - q * 0.84, 2, 4 + Math.sin(q / 4 + i) * 2, [0xfff4dc, 0xf0c8a0, 0xe08870][i % 3]); masts.line(x + lean, top, x - 22, 158, 0xb09890, 1); }
    fill(L, 0, 0, 480, 270, (x, y) => { // broad steps going down to the quay, a wall at either side
      const side = x < 44 ? 1 : x > 436 ? 2 : 0; if (side && y > 96 + (side === 1 ? x : 480 - x) * 0.2) return pick(W, (side === 1 ? 1.4 : 2.6) + stone(x, y, 13, 22, 9605) * 0.9 + (Math.abs(x - 42) < 2 || Math.abs(x - 438) < 2 ? -1 : 0), x, y);
      if (y < 196) return null; const st = Math.floor((y - 196) / 11), u = D.mod(y - 196, 11); return pick(W, (u < 2 ? 0 : u < 4 ? 0.8 : 1.6 + u / 14) + (h2(Math.floor((x + st * 17) / 46), st) - 0.5) * 0.8 + (D.mod(x + st * 17, 46) < 1.3 ? 0.9 : 0) + st * 0.1, x, y); });
    return { L, masts };
  }
  function harbour(f, s, A, t, v, n) {
    const H = A.harbour, P = f.at(1), two = { scale: 2 }, cast = {}, J = 240;
    f.camera(0); D.shine(f, 392, 48, { r: 11, halo: 160 }); D.drift(f, t, A.cloud, 0.06, 1.6, { x: -80, y: 34 }); f.layer(A.wave.hills, 0.05, { x: -40, y: 92, tint: [1.1, 1.1, 1.1] });
    D.drawSea(f, t, 146, [0xffffff, 0x84d0d8, 0x40a0bc, 0x2474a0], 0.3); f.layer(H.masts, 1, { x: -40 + Math.round(Math.sin(t * 0.9)), y: 36 }); D.flock(P, t, 7, 84, 0xffffff); f.layer(H.L, 1);
    const wide = n >= 45 ? 1 : 0, hold = n === 40 || n === 41 ? 30 : n === 42 ? 24 : 46;
    // packed on the stair all round him
    D.drawCrowd(f, s, A.mem, 'throng', 40, (i) => { const row = i % 4, y = [212, 226, 244, 262][row], side = i % 8 < 4 ? -1 : 1, k = Math.floor(i / 8), open = (n >= 47 ? 74 : hold) * (row === 1 || row === 2 ? 1 : 0.5) + (row === 3 && n >= 45 ? 44 : 0), x = J + side * (open + k * 30 + h2(i, 9611) * 12), wave1 = n === 40 && v > 0.6; if (x < 52 || x > 430) return null; return { x: Math.round(x), y, scale: 2, dir: n === 46 && v % 3 > 1.5 ? side : -side, look: n >= 47 && i % 3 === 0 ? 'down' : 'ahead', hand: wave1 && i % 2 ? [6, -21] : n === 42 && i % 2 ? [9, -14] : n === 45 && v < 1.6 && i % 3 === 0 ? [5, -16] : null }; }, { dur: 1.6 });
    cast.hjesus = { ...two, person: 'jesus', x: J, y: 236, dir: n === 45 || n === 46 ? (v % 3 < 1.5 ? -1 : 1) : n >= 47 && n <= 48 ? -1 : 1, look: n === 47 || n === 41 ? 'down' : 'ahead', hand: n === 46 ? [8, -14] : n === 48 ? [9, -13] : n === 50 ? [9, -15] : null, smile: n === 40 || n === 48 };
    f.light(J, 206, 80, 0.7, 1);
    if (n >= 41 && n !== 45 && n !== 46) cast.shoreJairus = { ...two, turban: WHITE, x: n === 41 && v < 0.3 ? 330 : 280, y: 240, dir: -1, pose: n === 41 && v > 1.6 ? 'kneel' : 'stand', look: n === 49 && v > 1.4 ? 'down' : n === 41 ? 'up' : 'ahead', hand: n === 41 ? [9, -15] : n === 42 ? [8, -18] : n === 49 && v > 1.4 ? [4, -20] : null };
    if (n === 45 || n === 46) cast.hpeter = { ...two, person: 'peter', x: 278, y: 240, dir: -1, hand: n === 45 && v > 1.4 ? [8, -18] : null };
    if (n === 47 || n === 48) { cast.shoreWoman = { ...two, x: n === 47 && v < 0.3 ? 162 : 200, y: 242, dir: 1, pose: n === 47 && v > 1.4 ? 'kneel' : n === 48 && v < 2 ? 'kneel' : 'stand', look: n === 48 ? 'up' : 'down', hand: n === 47 ? [7, -13] : [4, -14], smile: n === 48 }; f.light(200, 214, 80, 0.7, 1); }
    if (n === 49 || n === 50) cast.hsent = { ...two, person: 'nahor', x: n === 49 && v < 0.3 ? 420 : 318, y: 244, dir: -1, hand: n === 49 ? [8, -14] : null, look: 'down' };
    D.drawCast(f, s, A.mem, cast, { hjesus: J, shoreJairus: 330, hpeter: 278, shoreWoman: 162, hsent: 420 }, { fade: 0.6, walk: () => ({ pace: 50, max: 2.4 }) });
  }

  // ---------------------------------------------------------------- the forest of robes
  const ROBES = [[-10, 62, 0, 0], [58, 54, 1, 1], [104, 42, 2, 0], [338, 36, 4, 1], [384, 48, 5, 0], [440, 58, 0, 1], [500, 56, 2, 0]], DYES = [[0xf0b070, 0xc07c4c, 0x8c5440, 0x5c3a38, 0x3c2830], [0x90a8d8, 0x5c78ac, 0x40547f, 0x2c385c, 0x1e263f], [0xd87c6c, 0xa84c4c, 0x743440, 0x4c2434, 0x301a28], [0xa8bc88, 0x748c60, 0x506448, 0x384638, 0x242e2c], [0xc89cc8, 0x946898, 0x644870, 0x443250, 0x2c2238], [0xe8d8b8, 0xbca48c, 0x8c7468, 0x5c4c50, 0x3c323c]];
  function paintHems(k) {
    const back = k.layer(560, 270), front = k.layer(560, 270), ground = k.layer(560, 70);
    fill(ground, 0, 0, 560, 70, (x, y) => { const p = y / 70, r = Math.floor(Math.sqrt(p) * 4), w = 60 + r * 34, xx = x + (r % 2) * w / 2; return pick([0xffecc8, 0xf0ccA0, 0xd0a484, 0xa47c74, 0x745a64], 1.2 + Math.abs(x - 300) / 220 + (h2(Math.floor(xx / w), r + 9701) - 0.5) + (D.mod(xx, w) < 2 || Math.sqrt(p) * 4 - r < 0.07 ? 1.2 : 0), x, y); });
    // a robe is a great fluted column with a hem, and two feet under it
    const robe = (L, cx, w, c, foot, seed) => { const hem = foot - 26; for (let y = 0; y < hem + 6; y++) { const half = w * (0.72 + 0.28 * (y / hem)) + Math.sin(y / 40 + seed) * 2; for (let x = -half; x <= half; x++) { const u = x / half, fold = Math.sin(u * 9 + Math.sin(y / 60 + seed) * 1.2 + y / 90) * 0.9 + Math.sin(u * 23 + seed) * 0.35; if (y > hem + Math.sin(u * 9 + seed) * 3 + 2) continue; const band = y > hem - 12 && y < hem - 6; L.put(cx + x, y, band ? pick([0xf4d890, 0xc09850, 0x7c5c40], 1 + fold * 0.7, Math.round(cx + x), y) : pick(c, 1.9 + u * 0.9 + fold * 0.85 + (y < 60 ? (60 - y) / 50 : 0), Math.round(cx + x), y)); } }
      for (const side of [-1, 1]) { const fx = cx + side * w * 0.42; for (let y = -30; y < 0; y++) for (let x = -7; x < 8; x++) if (y < -7 ? Math.abs(x) < 6 : true) L.put(fx + x, foot + y, pick([0xe0a884, 0xb47c60, 0x845848], 1 + x / 8, Math.round(fx + x), y)); L.ellipse(fx + 5, foot - 3, 16, 6, (x, y) => (y > foot ? 0x5c4038 : pick([0xe0a884, 0xb47c60, 0x845848], 0.8 + (y - foot + 8) / 7, x, y))); L.rect(fx - 10, foot + 2, 30, 3, 0x5c4038); L.line(fx - 6, foot - 8, fx + 12, foot - 4, 0x5c4038, 2); } };
    [[214, 26, 1, 7], [292, 24, 5, 8], [92, 30, 4, 9], [372, 30, 3, 10], [470, 32, 2, 11], [16, 32, 5, 12]].forEach(([cx, w, c, q]) => robe(back, cx + 40, w, DYES[c].map((x) => D.mixc(x, 0xf8dcb0, 0.3)), 216, q)); ROBES.forEach(([cx, w, c, q], i) => robe(front, cx + 40, w, DYES[c], 246 + (q ? 10 : 0), i));
    const white = k.layer(150, 270); robe(white, 75, 44, [0xffffff, 0xf8f0e4, 0xdcd0cc, 0xb4a8b0, 0x8c8498], 240, 3); return { back, front, ground, white };
  }
  function hems(f, s, A, t, v, n) {
    const H = A.hems, P = f.at(1), touch = n === 44 && v > 1.8, WX = 262, sh = Math.sin(t * 0.8);
    f.camera(0); D.overcast(f); f.layer(H.ground, 1, { x: -40, y: 200 }); f.warmColor = [1, 0.86, 0.6]; f.light(260, 190, 150, 0.6, 1);
    f.layer(H.back, 1, { x: -40 + Math.round(sh * 1.6) }); f.layer(H.white, 1, { x: WX - 75 + Math.round(Math.sin(t * 0.8) * 1), y: 0 });
    f.light(WX, 206, 90, touch ? 0.5 : 0.2, 1);
    const x = Math.round(n === 43 ? lerp(148, 176, clamp(v / 8, 0, 1)) : lerp(176, 188, clamp(v / 1.6, 0, 1)));
    D.person(D.scaled(P, x, 252, 2.2), x, 252, { who: 'shoreWoman', dir: 1, pose: 'kneel', look: n === 43 && v < 3 ? 'down' : 'ahead', hand: n === 44 && v > 1.2 ? [10, -9] : [6, -4], blink: t % 4 < 0.1, smile: touch }); f.light(x, 230, 60, 0.7, 1);
    if (touch) { const u = clamp((v - 1.8) / 1.4, 0, 1); for (let i = 0; i < 26; i++) { const a = h2(i, 9711) * 6.283, r = (6 + h2(i, 9712) * 26) * u; P.glow(214 + Math.cos(a) * r, 230 + Math.sin(a) * r * 0.7, [1, 0.96, 0.76], 1.4 * (1 - u * 0.5)); } f.light(214, 226, 110, 1.1, 1); }
    f.layer(H.front, 1.05, { x: -40 + Math.round(-sh * 2) });
  }

  // ---------------------------------------------------------------- the shuttered room
  const WIN = [156, 324, 66, 186];
  function paintShutters(k) {
    const L = k.layer(480, 270), sh = k.layer(86, 122), sea = k.layer(200, 130), C = [0xfce0c0, 0xe0b498, 0xb08884, 0x806474, 0x5a4860, 0x3c3048];
    fill(L, 0, 0, 480, 270, (x, y) => { const [a, b, c, d] = WIN; if (x >= a && x < b && y >= c && y < d) return null; if (x > a - 9 && x < b + 9 && y > c - 9 && y < d + 9) return pick([0xf0c08c, 0xb88058, 0x7c5448], 0.7 + (y > d ? -0.5 : 0.4) + (vnoise(x / 8, y / 8, 9801) - 0.5), x, y); if (y > 212) return pick([0xe8b890, 0xb88468, 0x885c58, 0x5c404c], 1 + (D.mod(x + (x - 240) * (y - 212) * 0.012, 30) < 1.3 ? 1 : 0) + (vnoise(x / 14, y / 2, 9802) - 0.5) + Math.abs(x - 240) / 300, x, y); return pick(C, 2 + (vnoise(x / 34, y / 24, 9803) - 0.5) * 1.2 + Math.abs(x - 240) / 240 + (y < 30 ? 0.8 : 0) + (y > 204 ? 0.9 : 0), x, y); });
    fill(sh, 0, 0, 86, 122, (x, y) => (x < 4 || x > 79 || y < 4 || y > 115 || Math.abs(y - 60) < 3 ? pick([0x9cc4c0, 0x64948c, 0x40686c], 0.8 + (vnoise(x / 6, y / 6, 9804) - 0.5), x, y) : x < 84 ? (D.mod(y, 6) < 4 ? pick([0x84b0ac, 0x548480, 0x385c64], D.mod(y, 6) / 2, x, y) : null) : null));
    fill(sea, 0, 0, 200, 130, (x, y) => { const hill = 50 + 10 * Math.sin(x / 24) + 5 * Math.sin(x / 9); if (y < hill && y < 72) return null; if (y < 72) return pick([0xa4c4d0, 0x7ca4bc, 0x5c88a8], 0.6 + (y - hill) / 14 + (vnoise(x / 6, y / 9, 9805) - 0.5), x, y); return pick([0xffffff, 0x94d8dc, 0x4cacc4, 0x3488a8], 1.2 + (vnoise(x / 14, y / 1.3, 9806) - 0.5) * 2.4 + (y - 72) / 60, x, y); });
    return { L, sh, sea };
  }
  function shutters(f, s, A, t, v, n) {
    const S = A.shutters, P = f.at(1), two = { scale: 2 }, cast = {}, up = n >= 56 || n === 55 || (n === 54 && v > 5), open = s.track('shut', n >= 55 ? 1 : 0, 1.8), [a, b, c, d] = WIN;
    f.camera(0); D.overcast(f); f.layer(S.sea, 0, { x: a - 14, y: c + 2 }); f.layer(S.L, 1);
    for (const side of [0, 1]) { const w = lerp(84, 14, open); for (let y = 0; y < 121; y++) for (let x = 0; x < w; x++) { const q = y * 86 + Math.floor(x / w * 84); if (S.sh.mask[q]) P.put(side ? b - 1 - x : a + x, c + y, [S.sh.alb[q * 3], S.sh.alb[q * 3 + 1], S.sh.alb[q * 3 + 2]]); } }
    // stripes of day through the slats, falling across the floor and the bed
    if (open < 0.6) for (let y = 206; y < 262; y++) for (let x = 130; x < 330; x++) if (D.mod(y + (x - 240) * 0.06, 9) < 3 && Math.abs(x - 230 + (y - 206) * 0.6) < 84 && bayer(x, y) < 0.7) P.glow(x, y, [0.74, 0.62, 0.5], 1 - open);
    f.light(240, 150, 190, 0.3 + open * 0.9, 1); f.light(226, 214, 90, 0.4 + open * 0.3, 1);
    const bx = 214; P.rect(bx - 48, 222, 104, 9, 0xf4e8dc); P.rect(bx - 48, 231, 104, 3, 0xb09498); P.rect(bx - 46, 234, 5, 12, 0x7c5448); P.rect(bx + 48, 234, 5, 12, 0x7c5448); P.rect(bx - 44, 215, 22, 8, 0xffffff);
    if (!up) { D.person(D.scaled(P, bx, 222, 1.7), bx, 222, { who: 'shoreGirl', dir: 1, pose: 'lie', blink: true }); for (let i = 0; i < 44; i++) for (let j = 0; j < 9; j++) P.put(bx - 2 + i, 214 + j, pick([[0xf09078, 0xb85450], [0xf4d080, 0xc08c48], [0x88b8b0, 0x508480]][Math.floor(i / 5 + j / 4) % 3], j / 6, i, j)); }
    else cast.shoreGirl = { person: 'shoreGirl', scale: 1.6, x: n === 54 ? 226 : 250, y: 242, dir: n === 55 && v > 2.6 ? 1 : -1, smile: true, look: 'up', ...(n >= 55 && v > 3 ? { held: (Q, x, y) => { Q.ellipse(x, y, 5, 3, 0xd89c58); Q.ellipse(x - 1, y - 1, 3, 1.4, 0xf8d494); } } : { hand: [6, -16] }) };
    const mourn = n === 52 || n === 53 || (n === 51 && v < 9) || (n === 54 && v < 2.4);
    cast.sjesus = { ...two, person: 'jesus', x: n === 51 && v < 0.3 ? 420 : n <= 53 ? 292 : 272, y: 240, dir: n === 53 || (n === 54 && v < 2) ? 1 : -1, look: n === 54 && v > 2.4 && v < 5 ? 'down' : 'ahead', hand: n === 52 ? [7, -15] : n === 54 ? (v < 2 ? [9, -18] : [9, -11]) : n === 55 ? [9, -14] : n === 56 ? [4, -20] : null };
    cast.sjairus = { ...two, person: 'shoreJairus', turban: WHITE, x: n === 51 && v < 0.3 ? 450 : 138, y: 246, dir: 1, look: n < 55 ? 'down' : 'ahead', hand: n >= 55 ? [6, -20] : [4, -14], smile: n >= 55 }; cast.shoreWife = { ...two, x: 108, y: 240, dir: 1, look: n < 55 ? 'down' : 'ahead', hand: n < 55 ? [4, -19] : [9, -14], smile: n >= 55 };
    ['peter', 'james', 'john'].forEach((who, i) => { cast[`s${who}`] = { ...two, person: who, x: n === 51 && v < 0.3 ? 470 : 332 + i * 26 + (n < 54 ? 0 : 0), y: 250 - (i % 2) * 8, dir: -1, look: n === 54 && v > 3 ? 'down' : 'ahead', hand: n >= 55 && i === 1 ? [4, -20] : null }; });
    if (n === 52 || n === 53 || n === 54) D.drawCrowd(f, s, A.mem, 'wailers', 8, (i) => { const out = n === 54 && v > 0.5 + i * 0.12; if (out) return { x: 474, y: 236 + (i % 3) * 8, scale: 2, dir: 1, look: 'down' }; return { x: [404, 424, 444, 414, 436, 52, 74, 34][i] + 6, y: [238, 246, 240, 258, 260, 246, 256, 258][i], scale: 2, dir: i > 4 ? 1 : -1, look: n === 52 ? 'down' : 'ahead', hand: n === 52 ? (i % 2 ? [4, -20] : [6, -21]) : [9, -16 + (Math.sin(v * 3 + i) > 0 ? 2 : 0)], smile: n === 53 }; }, { fade: 0.6, dur: 1.8 });
    if (n === 54 && v > 2.4) f.light(236, 214, 100, clamp((v - 2.4) / 2, 0, 1) * 1.1, 1);
    D.drawCast(f, s, A.mem, cast, { sjesus: 420, sjairus: 450, shoreWife: 108, speter: 470, sjames: 470, sjohn: 470, shoreGirl: 220 }, { fade: 0.7, walk: () => ({ pace: 60, max: 3.2 }), wind: 0.3 });
    A.open = open;
  }

  D.scene({
    id: 'othershore',
    textArea: 'top',
    verses: {
      '8:22': 'Gold evening on the lake. He points across to the other side, and they sail.',
      '8:23': 'One wave stands up over the boat and curls. He is asleep in the stern while they bail.',
      '8:24': 'They wake him. He gets up and lifts his hand, and the wave goes down, and the lake is glass.',
      '8:25': 'Stars and a moon in still water. They look at him, and then at one another.',
      '8:26': 'Before light they come in under a shore of black stone columns.',
      '8:27': 'Out from the tombs in the rock comes a man in broken chains.',
      '8:28': 'He cries out and throws himself down in front of Jesus.',
      '8:29': 'On the columns behind him his shadow drags at its chains, and snaps them.',
      '8:30': 'His name? Red eyes open in the tombs, pair after pair after pair.',
      '8:31': 'He begs on his knees, his hands held out.',
      '8:32': 'Along the top of the cliff a great herd of pigs is feeding. Jesus lifts his hand.',
      '8:33': 'Something dark goes up out of the man, and the whole herd runs over the edge into the lake.',
      '8:34': 'The herdsmen run for the town. The man sits quiet where he was.',
      '8:35': 'Sunlight. The people come out, and find him dressed and in his right mind, at Jesus’ feet; and they draw back.',
      '8:36': 'Those who saw it tell the others, pointing.',
      '8:37': 'They wave him away, afraid, and he turns to the boat.',
      '8:38': 'The man kneels and asks to come too; Jesus points him home.',
      '8:39': 'He goes up into the town with his hand in the air, telling everyone.',
      '8:40': 'A harbour full of masts, and a stair full of people with their hands up: he is back.',
      '8:41': 'Jairus pushes through them, and goes down on his knees.',
      '8:42': 'His only daughter is dying. They set out, and the crowd closes in on every side.',
      '8:43': 'The same crowd from the ground: robes like tree trunks, feet, and a woman creeping between them.',
      '8:44': 'She reaches out and touches the edge of a white robe, and light runs up her hand.',
      '8:45': 'Jesus stops: who touched me? Peter shows him the crowd.',
      '8:46': 'He goes on looking, one way and the other.',
      '8:47': 'She comes out trembling, and kneels, and tells him everything in front of them all.',
      '8:48': 'He holds out his hand to her, and she looks up.',
      '8:49': 'A man comes down through the crowd with his eyes on the ground. Jairus covers his face.',
      '8:50': 'Jesus reaches out to him: only believe.',
      '8:51': 'A shuttered room, with thin stripes of day across a bed. He comes in with the father and three friends.',
      '8:52': 'Mourners wail at the walls. He says that she is asleep.',
      '8:53': 'They point at him, and laugh.',
      '8:54': 'He sends them out, and takes her by the hand; and she gets up.',
      '8:55': 'The shutters fly open on the sea, and somebody gives her bread.',
      '8:56': 'Her father and mother cannot speak. He puts a finger to his lips.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 9901, [0xffffff, 0xfcf4ec, 0xe4e4e8, 0xc4d0dc], 0.4);
      return { mem: {}, cloud, wave: paintWave(k), basalt: paintBasalt(k), harbour: paintHarbour(k), hems: paintHems(k), shutters: paintShutters(k), boat: D.paintBoat(k, 112, true), bare: D.paintBoat(k, 112, false), stars: D.makeStars(180, 520, 150) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n, v), { wave: 156, basalt: 170, harbour: 146, hems: 210, shutters: 140 }[where], 2.2);
      f.haze = 0.09; f.wash = 0.45;
      ({ wave, basalt, harbour, hems, shutters })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'wave' && A.up > 0.05) { for (let i = 0; i < 150 * A.up; i++) { const x = D.mod(h2(i, 9911) * 560 - t * 260, 540) - 30, y = D.mod(h2(i, 9912) * 290 + t * 200, 290) - 10; for (let j = 0; j < 6; j++) f.blend(x + j, y - j * 0.8, 0xd4e4ec, 0.26); } for (let i = 0; i < 50; i++) { const u = D.mod(h2(i, 9913) + t * 0.5, 1); f.blend(70 + h2(i, 9914) * 120 - u * 40, 60 + h2(i, 9915) * 40 + u * u * 130, 0xffffff, 0.9 * A.up * (1 - u)); } }
      if (A.where === 'basalt' && n <= 31) D.haze(f, t, 170, 236, 0x9cb0b4, 0.3, 3);
      if (A.where === 'hems') D.shaft(f, t, 236, 256, 0.6, { spread: 40, lean: 26, color: 0xfff0c8 });
      if (A.where === 'shutters') D.shaft(f, t, 226, 250, 0.2 + A.open * 0.6, { spread: 70, lean: 20, color: 0xfff4d4 });
    },
  });
})(globalThis.Diorama);
