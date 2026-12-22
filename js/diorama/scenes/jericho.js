// Joshua 5:13-6:27. By Jericho Joshua meets a man with a drawn sword, the captain of the LORD's host. The city is
// shut up; once a day for six days Israel walks round it behind seven priests with rams' horns and the ark, in
// silence, and on the seventh day seven times. Then the horns, and a shout, and the wall falls down flat. Rahab
// and her family are brought out alive, and the city is burned.
// Its own: a ring round a ring. We look down on one walled city on its mound, honey mud-brick in a green plain
// of palms, and a thread of people going round it, always moving, until the wall drops out of the picture.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, lerp, bayer } = D;
  const num = (c) => { const [a, b] = c.split(':').map(Number); return a === 5 ? b - 15 : b; }; // 5:13-15 are -2, -1, 0
  const SKIES = {
    night: { cols: [0x0c1a38, 0x142850, 0x1e3c68, 0x2e5478, 0x4a7084], amb: [0.5, 0.6, 0.8] },
    day: { cols: [0x5a9cd0, 0x86b8d8, 0xb8d4d8, 0xe0e0c8, 0xf0e4bc], amb: [1.06, 1.02, 0.92] },
    noon: { cols: [0x6cacd8, 0x98c4d8, 0xc8d8c8, 0xe8e0b8, 0xf6e6b0], amb: [1.12, 1.04, 0.88] },
    evening: { cols: [0x3c4c80, 0x74689a, 0xc08890, 0xeca880, 0xf8c888], amb: [0.88, 0.76, 0.76] },
    dawn: { cols: [0x506ca0, 0x8c90b4, 0xd8a8a0, 0xf8c898, 0xffe0a8], amb: [0.96, 0.86, 0.84] },
    dust: { cols: [0x8c8478, 0xa89880, 0xc8b088, 0xdcc090, 0xe8cc9c], amb: [0.96, 0.88, 0.76] },
    burn: { cols: [0x2c2434, 0x54343c, 0x8c4c40, 0xc87848, 0xe8a058], amb: [0.7, 0.54, 0.52] },
    ash: { cols: [0x7c8494, 0xa0a4a8, 0xc4c0b4, 0xdcd0b8, 0xe8dcc0], amb: [0.88, 0.86, 0.86] },
  };
  const skyOf = (n, v) => (n <= 0 ? 'night' : n <= 5 ? 'day' : n <= 10 ? 'day' : n === 11 ? (v < 3 ? 'noon' : 'evening') : n === 12 ? 'dawn' : n === 13 ? 'day' : n === 14 ? (Math.floor(v / 2) % 2 ? 'evening' : 'day') : n === 15 ? 'dawn' : n <= 19 ? 'noon' : n <= 23 ? 'dust' : n === 24 ? 'burn' : n === 25 ? 'evening' : 'ash');

  // ================================================================ the city from above
  const HZ = 74, CX = 240, CY = 160, RX = 128, RY = 44, TALL = 40;
  const rim = (x, sign) => CY + sign * RY * Math.sqrt(Math.max(0, 1 - ((x - CX) / RX) ** 2));
  const BRICK = [0xf4d8a4, 0xe0b880, 0xc49460, 0xa07450, 0x7a5644];
  const brick = (x, y, lit) => { const row = Math.floor(y / 4), joint = y % 4 === 0 || (x + (row % 2) * 4) % 8 === 0; return joint ? mixc(BRICK[3], BRICK[2], lit) : mixc(BRICK[3], BRICK[1], clamp(lit + (h2(row, Math.floor((x + (row % 2) * 4) / 8)) - 0.5) * 0.3, 0, 1)); };
  const RAHAB = [318, 340]; // the stretch of wall her house is on
  function paintCity(k) {
    const land = k.layer(560, 270), back = k.layer(480, 270), farWall = k.layer(480, 110), rubble = k.layer(480, 270), charred = k.layer(480, 270), segs = [], houses = [];
    D.paintRange(land, { ridge: (x) => 44 + Math.sin(x / 66) * 7 + vnoise(x / 18, 0, 3301) * 14, cols: [0xc4b4c0, 0xa498b0, 0x867e9c, 0x6a6688], foot: 0xc8bcb8, grain: 22, light: -1, seed: 3302 });
    D.paintLand(land, { top: 0, line: HZ, seed: 3303, cols: [0xc8c890, 0xb0bc74, 0x9cac64, 0x889a58, 0x74884e], marks: [['grass', 9, [0xb8c878, 0x84984e, 0x5a7040]]],
      over: (x0, wy) => { const x = x0 - 40, d = Math.hypot((x - CX) / 204, (wy - 176) / 78), e = Math.hypot((x - CX) / 160, (wy - 172) / 62) + (vnoise(x / 20, wy / 10, 3304) - 0.5) * 0.08;
        if (e < 1) return e > 0.93 ? 0xb89c70 : mixc(0xd8b888, 0xb08c64, clamp((wy - CY) / 70 + (bayer(x, wy) - 0.5) * 0.25, 0, 1)); // the mound the city stands on
        if (d > 0.93 && d < 1.07 && h2(x, wy) > 0.25) return h2(wy, x) > 0.5 ? 0xd4bc8c : 0xc4a878; // the path worn round it
        return Math.floor((wy - HZ) / 9) % 3 === 0 && Math.abs(x - 40) < 70 && wy < 130 ? 0xe0c870 : null; } });
    // the far wall, seen from inside over the roofs
    for (let x = CX - RX; x <= CX + RX; x++) { const b = Math.round(rim(x, -1)), t = b - TALL + (Math.floor(x / 5) % 2 ? 0 : -4); for (let y = t; y <= b; y++) farWall.put(x, y - 60, y < t + 2 ? BRICK[0] : brick(x, y, 0.55)); }
    // houses: flat roofs in the sun, packed to the walls
    for (let r = 0; r < 7; r++) { const y = CY - 26 + r * 11, w = RX * Math.sqrt(Math.max(0, 1 - ((y - CY) / (RY + 8)) ** 2)) - 14; for (let x = CX - w; x < CX + w - 8; x += 17 + Math.floor(h2(r, x) * 8)) houses.push({ x: Math.round(x), y: y + Math.round(h2(x, r) * 5), w: 14 + Math.floor(h2(x, 7) * 9), h: 13 + Math.floor(h2(r, x + 3) * 13) }); }
    for (const h of houses) for (const [L, burnt] of [[back, 0], [charred, 1]]) {
      const c = burnt ? [0x7a6a64, 0x5a4c4c, 0x3c3438, 0x2a2428] : [[0xf8e4b8, 0xe4bc88, 0xb88c64, 0x6c4c40], [0xf0d4a8, 0xd4a878, 0xa87c5c, 0x64463c], [0xfcf0d0, 0xecd0a0, 0xc09c74, 0x705044]][h.x % 3], top = burnt ? h.y - Math.floor(h.h * (0.3 + h2(h.x, 9) * 0.4)) : h.y - h.h;
      L.rect(h.x, top - 4, h.w, 5, c[0]); L.rect(h.x, top + 1, h.w, h.y - top, c[1]); L.rect(h.x + h.w - 4, top + 1, 4, h.y - top, c[2]); L.rect(h.x + 4, h.y - 7, 4, 7, c[3]); if (!burnt && h.h > 18) L.rect(h.x + 9, top + 5, 2, 3, c[3]);
    }
    // the near wall in stretches that can fall one by one, each knowing the row its foot stands on
    for (let x0 = CX - RX; x0 < CX + RX; ) {
      const x1 = x0 === RAHAB[0] ? RAHAB[1] : Math.min(CX + RX + 1, x0 < RAHAB[0] && x0 + 16 > RAHAB[0] ? RAHAB[0] : x0 + 16), own = k.layer(x1 - x0, 130), ox = x0, L = D.shapes({ put: (x, y, c) => own.put(x - ox, y - 100, c) }), rahab = x0 === RAHAB[0], tower = !rahab && Math.floor((x0 - CX + RX) / 16) % 4 === 0;
      let foot = 0;
      for (let x = x0; x < x1; x++) { const b = Math.round(rim(x, 1)) + 6, t = b - TALL - (tower ? 10 : 0) - (rahab ? 14 : 0) + (rahab || Math.floor(x / 4) % 2 ? 0 : -4), lit = 0.95 - ((x - (CX - RX)) / (2 * RX)) * 0.6; foot = Math.max(foot, b);
        for (let y = t; y <= b; y++) { const slope = b - y < 8; L.put(x, y, y < t + 2 ? BRICK[0] : slope ? mixc(0xe8d0a4, 0xa8845c, 1 - lit) : brick(x, y, tower && x === x0 ? 1 : lit)); } }
      if (rahab) { L.rect(325, foot - TALL - 4, 8, 11, 0x3a2820); L.rect(324, foot - TALL + 7, 10, 2, BRICK[0]); }
      segs.push({ L, own, x0, x1, foot, rahab, at: h2(x0, 5) * 0.5 + Math.abs(x0 - 200) / 300 });
      x0 = x1;
    }
    for (const s of segs) for (let x = Math.max(s.x0, CX - 22); x < Math.min(s.x1, CX + 6); x++) { const b = Math.round(rim(x, 1)) + 6, m = Math.abs(x - (CX - 8)), t = b - 27 + (m > 9 ? (m - 9) * 2 : 0); if (m < 14) for (let y = t; y <= b; y++) s.L.put(x, y, m > 11 || y < t + 3 ? 0xf0dcb0 : m < 1 ? 0x241812 : (y - t) % 7 === 0 ? 0xa88050 : 0x6a442c); }
    // what is left when it has fallen: a low bank of bricks run down the mound
    for (let i = 0; i < 2600; i++) { const a = h2(i, 51) * Math.PI * 2, sp = h2(i, 52) ** 1.6, x = CX + Math.cos(a) * (RX - 4 + sp * 26), y = CY + 4 + Math.sin(a) * (RY + sp * 18) - (1 - sp) * h2(i, 53) * 9; if (x > RAHAB[0] - 2 && x < RAHAB[1] + 2 && Math.sin(a) > 0 && sp < 0.3) continue; rubble.rect(x, y, 3 + (i % 3), 2, [0xe8c890, 0xc89c6c, 0xa07854, 0x7c5a48][Math.floor(h2(i, 54) * 4)]); }
    const palms = []; for (let i = 0; i < 17; i++) { const y = 84 + h2(i, 55) * 34, side = i % 2 ? 1 : -1; palms.push({ L: D.paintPlant(k, 'date', 3310 + (i % 6), 0.3 + (y - 84) / 130), x: Math.round(CX + side * (150 + h2(i, 56) * 86)), y: Math.round(y) }); }
    palms.sort((a, b) => a.y - b.y);
    return { land, back, farWall, segs, rubble, charred, houses, palms };
  }

  // the order of march: armed men, seven priests with horns, the ark and its bearers, the rest behind
  const LINE = [...Array(20).fill('armed'), ...Array(7).fill('priest'), 'ark', ...Array(26).fill('people')];
  function marcher(P, t, kind, x, y, i, dir, o) {
    const priest = kind === 'priest', cheer = o.shout;
    D.person(P, x, y, { who: D.FOLK[(i * 5) % 16], figure: 'crowd', cloth: priest ? [0xfcf8ec, 0xe4dcc8, 0xb4aa98] : undefined, turban: priest ? [0xfcf8ec, 0xc8bca8] : undefined, dir, pose: o.still ? 'stand' : 'walk', frame: t * 5 + i, blink: true, hold: kind === 'armed' ? 'staff' : null, hand: cheer ? [Math.floor(t * 3 + i) % 2 ? 5 : 7, -21] : priest && o.blow ? [6, -17] : null });
    if (priest) { const u = o.blow ? 0 : 7; P.line(x + dir * 4, y - 16 + u, x + dir * 9, y - 18 + u, 0xe8d8b0, 2); P.line(x + dir * 9, y - 18 + u, x + dir * 12, y - 22 + u, 0xc8a878, 2); }
  }
  function drawArk(f, t, x, y, dir, k) {
    const P = f.at(1), A = D.scaled(P, x, y, k).as('ark'), bob = Math.floor(t * 4) % 2;
    for (const dx of [-11, 10]) D.person(D.scaled(P, x + dx * k, y, k), x + dx * k, y, { who: 'eleazar', figure: 'crowd', cloth: [0xfcf8ec, 0xe4dcc8, 0xb4aa98], turban: [0xfcf8ec, 0xc8bca8], dir, pose: 'walk', frame: t * 5 + dx, hand: [2, -18] });
    A.rect(x - 15, y - 18 - bob, 31, 1, 0xd8a040); A.rect(x - 7, y - 25 - bob, 14, 8, 0xe8b040); A.rect(x - 7, y - 25 - bob, 14, 1, 0xfff0a8); A.rect(x - 7, y - 19 - bob, 14, 1, 0xa87028); A.rect(x - 6, y - 29 - bob, 2, 4, 0xffe48c); A.rect(x + 4, y - 29 - bob, 2, 4, 0xffe48c); A.rect(x - 4, y - 28 - bob, 3, 1, 0xffe48c); A.rect(x + 1, y - 28 - bob, 3, 1, 0xffe48c);
    f.light(x, y - 24 * k, 46 * k, 0.45, 1);
  }

  function city(f, s, A, t, v, n) {
    const down = n > 20 || (n === 20 && v > 1.6), shake = n === 20 && v > 1.2 && v < 3.4 ? Math.round(Math.sin(t * 40) * 1.4) : 0;
    f.camera(shake, 0);
    if (n === 24) D.overcast(f); else { const low = n === 12 || n === 15 || n === 27 || n === 25; D.shine(f, low ? 420 : 90, low ? 58 : 22, { r: 11, halo: 80, veil: n >= 20 && n <= 23 ? 0.6 : 0 }); }
    const C = A.city, P = f.at(1), W = 2 * Math.PI;
    f.layer(C.land, 1, { x: -40 });
    for (const p of C.palms) D.place(f, p.L, p.x, p.y);
    // Israel's camp, off on the plain at the corner
    for (const [i, [x, y]] of [[416, 98], [446, 104], [392, 104], [470, 112], [430, 114]].entries()) D.place(f, A.tents[i % 2], x, y);
    const marching = (n >= 8 && n <= 9) || n === 10 || (n === 11 && v < 3.5) || (n >= 12 && n <= 16) || n === 20 || (n >= 17 && n <= 19), out = s.track('out', marching ? 1 : 0, 1.6);
    const slow = n === 16 || n === 17 || n === 18 || n === 19 || n === 20;
    A.turn = (A.turn || 0) + (slow ? 0 : clamp(t - (A.last ?? t), 0, 0.1)) * (n === 15 ? 0.3 : n === 14 ? 0.2 : 0.07); A.last = t;
    const line = LINE.map((kind, i) => { const a = 0.9 + A.turn - i * 0.085 - (i > 27 ? 0.1 : 0) - (i > 26 ? 0.1 : 0); return { kind, i, a, x: Math.round(CX + Math.cos(a) * 204), y: Math.round(176 + Math.sin(a) * 78) }; }).sort((a, b) => a.y - b.y);
    const opt = { still: slow, blow: n !== 10 && n !== 17 && n !== 18 && n !== 19, shout: n === 20 || (n === 16 && v > 2.5) };
    const draw = (q) => { if (out < 0.02) return; const dir = Math.sin(q.a) > 0 ? -1 : 1; if (q.kind === 'ark') { if (out > 0.5) drawArk(f, slow ? 0 : t, q.x, q.y, dir, 1); } else marcher(f.at(1, { reveal: out }), t, q.kind, q.x, q.y, q.i, dir, opt); };
    for (const q of line) if (q.y < 176) draw(q);
    const fall = s.track('fall', down ? 1 : 0, 2.2), burnt = s.track('burnt', n > 24 || (n === 24 && v > 3) ? 1 : 0, 3);
    if (fall < 0.99) f.layer(C.farWall, 1, { y: 60 + Math.round(fall * fall * 30), reveal: clamp(1.7 - fall * 1.7, 0, 1) });
    f.layer(C.back, 1);
    if (burnt > 0.01) f.layer(C.charred, 1, { reveal: burnt });
    if (fall > 0.01) f.layer(C.rubble, 1, { reveal: clamp(fall * 1.6 - 0.3, 0, 1) });
    // the fight inside, small among the houses (6:21), and the fire (6:24)
    if (n === 21) for (let i = 0; i < 34; i++) { const u = clamp(v / 3 - h2(i, 57) * 0.4, 0, 1), a = h2(i, 58) * Math.PI, x = Math.round(CX + Math.cos(a) * lerp(190, 90 * h2(i, 59) + 20, u)), y = Math.round(CY + 6 + Math.sin(a) * lerp(70, 34, u)); D.person(P, x, y, { who: D.FOLK[i % 16], figure: 'crowd', dir: x < CX ? 1 : -1, pose: 'walk', frame: t * 6 + i, hold: 'staff', blink: true }); }
    const flame = s.track('flame', n === 24 ? 1 : 0, 2);
    if (flame > 0.02) { for (const [i, h] of C.houses.entries()) if (i % 4 === 0) D.fire(P.as('fire'), t + i, h.x + 8, h.y - 4, 6, (18 + (i % 4) * 9) * flame, flame); f.light(CX, CY - 10, 200, 1.1 * flame, 1); f.light(CX, CY + 20, 120, 0.6 * flame, 1); }
    // one stretch after another drops into its own dust
    for (const g of C.segs) { if (g.rahab) { f.layer(g.own, 1, { x: g.x0, y: 100 }); continue; } const u = clamp(fall * 1.9 - g.at, 0, 1); if (u >= 1) continue; const glow = n === 5 && Math.sin(t * 2) > 0 ? 1 : 0; f.layer(g.own, 1, { x: g.x0, y: 100 + Math.round(u * u * 58) + glow, clipBottom: g.foot + 1 }); }
    // the scarlet line in her window
    const R = P.as('scarlet'); for (let j = 0; j < 22; j++) R.rect(328 + Math.round(Math.sin(j * 0.4 + t * 1.6) * (j / 14)), 155 + j, 2, 1, j % 5 === 0 ? 0xff6848 : 0xd8302c);
    if (n < 20) for (let i = 0; i < 9; i++) { const x = 130 + i * 27; if (Math.abs(x - 329) < 16) continue; const y = Math.round(rim(x, 1)) + 6 - TALL; D.person(P, x, y + 8, { who: i % 2 ? 'lamech' : 'phichol', figure: 'crowd', dir: i % 2 ? 1 : -1, hold: 'staff', blink: true, look: 'down' }); }
    if (n < 20) for (const g of C.segs) if (!g.rahab) f.layer(g.own, 1, { x: g.x0, y: 100, clipBottom: g.foot + 1 }); // the guards stand behind the parapet
    if (n === 3 || n === 4) { const u = s.track('plan', 1, 3), V = f.at(1, { shadow: false }).as('vision'); for (let i = 0; i < (n === 3 ? 140 : 7); i++) { const a = n === 3 ? i / 140 * W * Math.min(1, v / 3) : t * 0.5 - i * 0.16, r = 3; for (let q = 0; q < r; q++) for (let w = 0; w < r; w++) V.glow(CX + Math.cos(a) * 204 + q, 176 + Math.sin(a) * 78 + w, [1, 0.86, 0.45], u); if (n === 4 || i % 9 === 0) f.light(CX + Math.cos(a) * 204, 176 + Math.sin(a) * 78, 26, 0.6, 1); } }
    for (const q of line) if (q.y >= 176) draw(q);
    // close to us at the foot of the frame: Joshua, and whoever he is speaking to
    const cast = {}, J = { person: 'lot', cloth: [0xf0c060, 0xc89040, 0x8a602e], y: 262, scale: 3, dir: 1, hold: 'staff' };
    if (n >= 1 && n <= 7) cast.joshua = { ...J, x: n >= 6 ? 130 : 70, look: n === 2 || n === 3 || n === 4 ? 'up' : 'ahead', pose: n === 2 ? 'kneel' : 'stand', hand: n === 6 ? [9, -13] : n === 7 ? [9, -18] : n === 5 ? [6, -16] : null };
    if (n === 6 || n === 7) for (let i = 0; i < 4; i++) cast[`p${i}`] = { person: ['eleazar', 'cainan', 'nahor', 'son'][i], x: 206 + i * 40, y: 262 - (i % 2) * 6, scale: 3, dir: n === 7 ? 1 : -1, cloth: n === 6 ? [0xfcf8ec, 0xe4dcc8, 0xb4aa98] : undefined, turban: n === 6 ? [0xfcf8ec, 0xc8bca8] : null, hold: n === 7 ? 'staff' : null };
    if (n === 10 || (n >= 16 && n <= 19)) cast.joshua = { ...J, x: 44, y: 262, hand: n === 10 ? [3, -15] : n === 16 ? [7, -22] : n === 17 ? [9, -16] : n === 18 ? [8, -11] : [5, -18] };
    if (n === 12) cast.joshua = { ...J, x: 60, hand: [8, -14] };
    if (n === 22) { cast.joshua = { ...J, x: 150, hand: [9, -15] }; cast.spy0 = { person: 'shem', x: 214, y: 262, scale: 3, dir: -1 }; cast.spy1 = { person: 'japheth', x: 252, y: 258, scale: 3, dir: 1, look: 'up' }; }
    if (n === 23 || n === 24 || n === 25) {
      const near = n >= 24, bx = near ? 96 : 330;
      Object.assign(cast, { spy0: { person: 'shem', x: bx - 62, y: near ? 258 : 244, scale: 3, dir: n === 23 ? -1 : 1, hand: n === 23 ? [6, -10] : null }, rahab: { person: 'rachel', cloth: [0xd84838, 0xa83430, 0x742428], x: bx - 14, y: near ? 262 : 250, scale: 3, dir: n === 25 ? 1 : -1, look: n === 24 ? 'down' : 'ahead', smile: n === 25 }, mum: { person: 'noahwife', old: true, x: bx + 26, y: near ? 258 : 246, scale: 3, dir: -1 }, dad: { person: 'terah', old: true, x: bx + 58, y: near ? 262 : 250, scale: 3, dir: -1 }, bro: { person: 'son2', x: bx + 88, y: near ? 256 : 244, scale: 3, dir: -1, hold: 'sack' } });
      if (n === 25) cast.joshua = { ...J, x: bx + 150, dir: -1, hand: [9, -13] };
    }
    if (n === 26 || n === 27) { cast.joshua = { ...J, x: 116, hand: n === 26 ? [8, -20] : null, look: n === 26 ? 'up' : 'ahead' }; for (let i = 0; i < 4; i++) cast[`p${i}`] = { person: ['shem', 'bilhah', 'nahor', 'wife'][i], x: 300 + i * 36, y: 260 - (i % 2) * 8, scale: 3, dir: -1, look: n === 26 ? 'down' : 'ahead' }; }
    D.drawCast(f, s, A.mem, cast, { joshua: 70, p0: 206, p1: 246, p2: 286, p3: 326, spy0: 214, spy1: 252, rahab: 324, mum: 350, dad: 370, bro: 390 }, { walk: () => ({ pace: 70, max: 3 }) });
    A.fall = fall; A.flame = flame; A.burnt = burnt;
  }

  // ================================================================ by night, the captain of the host (5:13-15)
  function paintNight(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 92 + Math.sin(x / 60) * 8 + vnoise(x / 18, 0, 3320) * 14, cols: [0x5c7498, 0x4a5e84, 0x3a4c70, 0x2c3a5c], foot: 0x6880a0, grain: 18, light: 1, seed: 3321 });
    D.paintLand(L, { top: 0, line: 134, seed: 3322, cols: [0x7c9c98, 0x6c9084, 0x5c8070, 0x4c7060, 0x3e5e52], marks: [['grass', 16, [0x90b498, 0x5c8068, 0x345044]]] });
    // Jericho small and dark on its mound
    for (let x = 0; x < 110; x++) { const u = (x - 55) / 55, b = 134 - (1 - u * u) * 9; if (Math.abs(u) < 0.8) for (let y = Math.round(b - 15 - (x % 17 < 5 ? 5 : 0) - (x % 4 < 2 ? 1 : 0)); y < b; y++) L.put(x + 110, y, x % 17 < 2 ? 0x8c90a0 : 0x5c6078); for (let y = Math.round(b); y < 137; y++) L.put(x + 110, y, 0x54706c); }
    return L;
  }
  function night(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 1); D.moon(f, 74, 34, 0.9, 12);
    f.layer(A.night, 1, { x: -40 });
    const P = f.at(1);
    for (const x of [92, 108, 126, 142]) P.glow(x, 124 + (x % 3), [1, 0.75, 0.35], 1);
    for (const [L, x, y] of A.big) D.place(f, L, x, y);
    f.light(300, 170, 130, 1, 1); f.light(300, 130, 60, 0.6, 1); f.light(180, 190, 70, 0.4, 1);
    const cx = 304, S = P.as('sword');
    D.drawCast(f, s, A.mem, {
      captain: { person: 'angel', cloth: [0xfffaf0, 0xe4e4ec, 0xa8b4cc], x: cx, y: 226, scale: 4, dir: -1, hand: n === -2 ? [8, -16] : n === -1 ? [7, -18] : [9, -9] },
      njoshua: { person: 'lot', cloth: [0xf0c060, 0xc89040, 0x8a602e], x: n === -2 ? 168 : 196, y: 230, scale: 4, dir: 1, pose: n === -2 ? 'stand' : 'kneel', look: n === -2 ? 'ahead' : 'down', hand: n === -2 ? [8, -15] : n === 0 ? [4, -3] : [6, -2] } }, { captain: cx, njoshua: 90 });
    const h = n === -2 ? [8, -16] : n === -1 ? [7, -18] : [9, -9], hx = cx - h[0] * 4, hy = 226 + h[1] * 4;
    for (let j = 0; j < 46; j++) { S.glow(hx - 2 + j * -0.35, hy - 2 - j, [0.9, 0.95, 1], 0.9); S.glow(hx - 1 + j * -0.35, hy - 2 - j, [1, 1, 1], 1); S.glow(hx + j * -0.35, hy - 2 - j, [0.7, 0.8, 1], 0.7); }
    S.rect(hx - 8, hy - 3, 14, 3, 0xd8a840);
    if (n === 0) { P.as('shoes').rect(156, 230, 9, 3, 0x9c7048); P.as('shoes').rect(168, 233, 9, 3, 0x9c7048); P.rect(158, 228, 3, 2, 0xc89868); P.rect(170, 231, 3, 2, 0xc89868); }
  }

  D.scene({
    id: 'jericho',
    textArea: 'top',
    verses: {
      '5:13': 'Moonlight in the palms by Jericho. A man stands before Joshua with a drawn sword: are you for us, or for our enemies?',
      '5:14': 'As captain of the host of the LORD I have come. Joshua falls to his knees before him.',
      '5:15': 'Loose your shoe from your foot, for the place where you stand is holy. Joshua’s sandals lie beside him.',
      '6:1': 'Jericho by day, shut fast on its mound, with watchmen on the walls; no one goes out or in.',
      '6:2': 'Joshua kneels as the LORD speaks: see, I have given Jericho into your hand.',
      '6:3': 'A thread of light runs once round the city: this you shall do for six days.',
      '6:4': 'Seven lights go round it: seven priests with seven rams’ horns before the ark, and on the seventh day seven times.',
      '6:5': 'The wall trembles in the sun: when they blow and the people shout, it shall fall down flat.',
      '6:6': 'Joshua calls the priests: take up the ark, with seven horns before it.',
      '6:7': 'He sends the armed men on: pass on, and go round the city.',
      '6:8': 'The horns sound, and the ark of the covenant sets out behind the seven priests.',
      '6:9': 'The armed men walk in front, the rest behind the ark, and the long ring closes round the walls.',
      '6:10': 'Joshua, finger to his lips: not a word from your mouths until the day I tell you to shout.',
      '6:11': 'Once round the city, and by evening they are back in the camp.',
      '6:12': 'Joshua rises early, and at dawn the priests take up the ark again.',
      '6:13': 'Seven priests walk before the ark, blowing their horns as they go.',
      '6:14': 'Day after day, morning and evening: once round, for six days.',
      '6:15': 'The seventh day, at first light, they go round faster: seven times.',
      '6:16': 'The ring stands still. Joshua lifts his hand: shout, for the LORD has given you the city!',
      '6:17': 'He points to the scarlet line in the wall: only Rahab shall live, and all who are with her.',
      '6:18': 'He warns them: keep yourselves from what is devoted, or you will bring trouble on the camp.',
      '6:19': 'The silver and gold, the bronze and iron, are holy to the LORD.',
      '6:20': 'The horns, and one great shout; the wall drops into its own dust, all but one house, and they go up into the city.',
      '6:21': 'They run in from every side, and all in the city are put to the sword.',
      '6:22': 'Joshua sends the two spies: go to her house and bring her out, as you swore to her.',
      '6:23': 'The young men lead out Rahab, her father and mother, her brothers, and all she has.',
      '6:24': 'Jericho burns, and Rahab looks down at the ground, her back to it.',
      '6:25': 'Joshua welcomes her and her father’s house at evening, and she lives in Israel to this day.',
      '6:26': 'Over the ashes Joshua swears: cursed be the man who builds this city again.',
      '6:27': 'A pale morning over the ruins: the LORD is with Joshua, and his fame goes through all the country.',
    },
    setup(k) {
      const tents = [[0xe8d8b8, 0xc4ac88, 0x8c7458], [0xb08c68, 0x88684e, 0x5c4438]].map((cols) => D.paintTent(k, { w: 30, h: 15, poles: 3, cols }));
      const cols = [0x8cb4a0, 0x6c9888, 0x4c7470, 0x365458];
      return { mem: {}, tents, city: paintCity(k), night: paintNight(k), stars: D.makeStars(150, 520, 120), big: [[D.paintPlant(k, 'date', 3331, 1.9, cols), 424, 236], [D.paintPlant(k, 'date', 3332, 1.5, cols), 30, 214], [D.paintPlant(k, 'date', 3333, 1.1, cols), 372, 172]] };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = n <= 0 ? 'night' : 'city';
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n, v), where === 'night' ? 134 : HZ, n === 14 ? 1.4 : 2.5);
      f.haze = 0.09; f.wash = 0.55; A.fall = A.flame = A.burnt = 0;
      (where === 'night' ? night : city)(f, s, A, t, v, n);
      A.n = n;
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (n === 20 && s.vt > 1.6) { const k = clamp((s.vt - 1.6) / 1, 0, 1) * clamp(1.2 - (s.vt - 3) / 9, 0.35, 1); D.particles(t, 0.05, 2.6, (i, age, u) => { const a = h2(i, 60) * Math.PI; f.puff(CX + Math.cos(a) * (RX + age * 16), CY + 8 + Math.sin(a) * (RY + age * 6) - age * 8, 7 + age * 6, 0.5 * k * (1 - u), 0xecd4a8); }); }
      if (n >= 21 && n <= 23) D.haze(f, t, 90, 190, 0xe4cca0, 0.3, 0.7);
      if (A.flame > 0.02) { D.particles(t, 0.09, 4, (i, age, u) => f.puff(CX + (h2(i, 61) - 0.5) * 190 + age * 9, 130 - age * 24, 7 + age * 5, 0.45 * A.flame * (1 - u), 0x3c3036)); D.particles(t, 0.05, 2.5, (i, age, u) => f.add(CX + (h2(i, 62) - 0.5) * 200, 150 - age * 40, 0.8 * (1 - u), 0.4 * (1 - u), 0.1)); }
      if (n >= 26) D.particles(t, 0.4, 7, (i, age, u) => f.puff(CX + (h2(i, 63) - 0.5) * 170 + age * 4, 140 - age * 13, 4 + age * 3, 0.22 * (1 - u), 0x8c8488));
      if (n <= 0) D.shaft(f, t, 304, 228, 0.35, { spread: 44, lean: 0, color: 0xdce8ff });
    },
  });
})(globalThis.Diorama);
