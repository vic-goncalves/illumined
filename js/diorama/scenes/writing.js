// Daniel 5. Belshazzar feasts a thousand lords, and has the cups from the temple in Jerusalem brought to drink from.
// A hand appears and writes on the plaster. None of his wise men can read it. Daniel can: your days are counted, you
// have been weighed, your kingdom is given away. That same night the king is killed, and Darius the Mede takes over.
// Its own: a wall. One pale sheet of plaster fills the frame like a page, with the feast a dark strip along its foot,
// and on it a hand as big as a man, and letters that burn through the rest of the chapter. Then a dry river gate in
// the dark, with soldiers wading in.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  const placeOf = (n) => (n <= 9 || (n >= 22 && n <= 28) ? 'wall' : n <= 17 || n === 29 ? 'dais' : n <= 20 ? 'glory' : n === 21 ? 'beasts' : 'river');
  const SKIES = {
    feast: { cols: [0x141830, 0x1c2040, 0x2c2c50, 0x443c5c, 0x644c60], amb: [0.6, 0.53, 0.56] },
    fear: { cols: [0x0c1024, 0x141830, 0x1c2440, 0x2c3450, 0x3c4458], amb: [0.42, 0.42, 0.54] },
    dais: { cols: [0x0c1434, 0x142048, 0x20305c, 0x344470, 0x505880], amb: [0.58, 0.53, 0.62] },
    glory: { cols: [0x5c5080, 0x9c7084, 0xdc9c78, 0xf8c878, 0xfce4a4], amb: [0.94, 0.82, 0.68] },
    dew: { cols: [0x506c8c, 0x7c98a4, 0xacbcb4, 0xd4d4b8, 0xe8e0bc], amb: [0.78, 0.82, 0.84] },
    night: { cols: [0x080c20, 0x0c142c, 0x14203c, 0x20304c, 0x34445c], amb: [0.38, 0.42, 0.58] },
    dawn: { cols: [0x344478, 0x746c94, 0xc48c90, 0xf4b484, 0xfcdc9c], amb: [0.8, 0.72, 0.72] },
  };
  const skyOf = (n) => { const w = placeOf(n); return w === 'wall' ? (n <= 4 ? 'feast' : 'fear') : w === 'dais' ? 'dais' : w === 'glory' ? 'glory' : w === 'beasts' ? 'dew' : n === 30 ? 'night' : 'dawn'; };
  const CROWN = [0xf4d070, 0xc89038], HAT = [0xe4dcd8, 0x9088a0];

  // The words, in square Aramaic letters, read from the right: MENE MENE / TEKEL UPHARSIN.
  const GLYPH = {
    m: ['X.XXXX.', '.X...XX', 'X.....X', 'X.....X', 'X.....X', 'X.....X', 'X..XXXX'], n: ['..XXX..', '....X..', '....X..', '....X..', '....X..', '....X..', '.XXXX..'],
    a: ['X....X.', '.X...X.', '.XX..X.', 'X..X.X.', 'X...XX.', 'X....X.', 'X.....X'], t: ['XXXXXX.', '.X....X', '.X....X', '.X....X', '.X....X', '.X....X', 'XX....X'],
    q: ['XXXXXX.', '......X', 'X.....X', 'X.....X', 'X....X.', 'X...X..', 'X......'], l: ['X......', 'X......', 'XXXXXX.', '.....X.', '....X..', '...X...', '..X....'],
    v: ['..XX...', '...X...', '...X...', '...X...', '...X...', '...X...', '...X...'], p: ['.XXXXX.', 'X.....X', 'X.XX..X', 'XXX...X', '......X', '......X', 'XXXXXX.'],
    r: ['XXXXXX.', '......X', '......X', '......X', '......X', '......X', '......X'], s: ['XXXXXXX', '.X....X', '.X....X', '.X....X', '.X....X', '..X..X.', '...XX..'],
    y: ['..XX...', '...X...', '...X...', '.......', '.......', '.......', '.......'], N: ['..XX...', '...X...', '...X...', '...X...', '...X...', '...X...', '...X...', '...X...', '...X...', '...X...'],
  };
  const WORDS = [['mna', 352, 88], ['mna', 232, 88], ['tql', 412, 122], ['vprsyN', 300, 122]], INK = []; // INK: every lit cell, in the order the hand writes it
  WORDS.forEach(([word, x0, y0], w) => [...word].forEach((ch, i) => { const cells = []; GLYPH[ch].forEach((row, r) => [...row].forEach((c, q) => { if (c === 'X') cells.push([x0 - i * 26 - 21 + q * 3, y0 + r * 3, w]); })); cells.sort((a, b) => b[0] - a[0] || a[1] - b[1]); INK.push(...cells); }));

  // ================================================================ the plaster wall (5:1-9, 22-28)
  function paintWall(k) {
    const L = k.layer(520, 270), T = k.layer(520, 80);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 520; x++) { if (y > 196) { L.put(x, y, mixc(0x6c5860, 0x443848, (y - 196) / 74)); continue; } const edge = x < 34 || x > 486; L.put(x, y, y < 10 ? 0x4c3438 : y < 24 ? ((x + (y > 16 ? 10 : 0)) % 20 < 10 ? 0xd8a848 : 0x2c5c84) : y < 27 ? 0xe8c068 : edge ? (y % 12 < 1 || (x + Math.floor(y / 12) * 9) % 18 < 1 ? 0x1c3c5c : mixc(0x3c7ca4, 0x285878, h2(Math.floor(x / 9), Math.floor(y / 12)))) : y > 178 ? (y < 181 ? 0xe8c068 : 0x2c5c84) : mixc(0xf4e8d4, 0xd4c0b0, clamp(vnoise(x / 44, y / 30, 5501) * 0.8 + (vnoise(x / 6, y / 6, 5502) - 0.5) * 0.16, 0, 1))); }
    for (const [x, y, q] of [[120, 40, 1], [390, 150, -1], [226, 166, 1]]) for (let i = 0; i < 26; i++) L.put(x + i * q, y + Math.round(vnoise(i / 4, x, 5503) * 9), 0xb8a498);
    for (let x = 0; x < 520; x++) for (let y = 0; y < 34; y++) { const hem = Math.sin(x * 0.35) * 1.5; if (y < 5) T.put(x, y, y < 2 ? 0xf4dcb8 : 0xc89c70); else if (y < 30 + hem) T.put(x, y, x % 74 < 3 ? 0xd8a848 : mixc(0x8c3444, 0x5c2438, clamp(0.5 + Math.sin(x * 0.35) * 0.4, 0, 1))); } return { L, T };
  }
  const cup = (P, x, y, silver) => { const c = silver ? [0xf4f8fc, 0xb4c0cc] : [0xfce088, 0xd09c38]; P.rect(x - 4, y - 9, 9, 5, c[0]); P.rect(x + 2, y - 9, 3, 5, c[1]); P.rect(x - 1, y - 4, 3, 3, c[1]); P.rect(x - 3, y - 1, 7, 2, c[0]); };
  function hand(P, x, y) { P = P.as('hand'); const S = [0xfce8cc, 0xe8bc98, 0xb88870]; P.poly([[x + 8, y + 2], [x + 38, y - 12], [x + 50, y + 8], [x + 26, y + 26]], (px, py) => (py < y + 2 ? S[0] : py < y + 13 ? S[1] : S[2])); P.line(x, y, x + 15, y + 4, S[0], 7); P.line(x + 1, y + 3, x + 15, y + 9, S[1], 5); for (let i = 0; i < 3; i++) { P.line(x + 11 + i * 3, y + 13 + i * 5, x + 25 + i * 3, y + 9 + i * 6, S[1], 7); P.line(x + 11 + i * 3, y + 16 + i * 5, x + 23 + i * 3, y + 12 + i * 6, S[2], 2); } P.line(x + 9, y + 11, x + 24, y + 1, S[0], 5); for (let i = 0; i < 90; i++) { const u = h2(i, 1), px = x + 40 + u * 26, py = y - 6 + h2(i, 2) * 26 - u * 5; if (h2(i, 3) > u) P.rect(Math.round(px), Math.round(py), 2, 2, S[i % 2]); } }
  function wall(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f); f.layer(A.wall.L, 1, { x: -20 }); const P = f.at(1), done = n > 5, wr = n < 5 ? 0 : n === 5 ? clamp((v - 1) / 7, 0, 1) : 1, k = Math.floor(wr * INK.length), dim = n >= 5 ? 1 : 0;
    const lit = n === 26 ? [1, 1, 0, 0] : n === 27 ? [0, 0, 1, 0] : n === 28 ? [0, 0, 0, 1] : [1, 1, 1, 1], ink = s.track('ink', n >= 5 ? 1 : 0, 0.4); if (ink > 0.02) for (let i = 0; i < k; i++) { const [x, y, w] = INK[i], hot = lit[w], fresh = n === 5 && k - i < 30; for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) if (hot) P.glow(x + dx, y + dy, fresh ? 0xffffff : (vnoise(x / 9 + t, y / 7, 5504) > 0.55 ? 0xffd468 : 0xf89c38), 1); else P.put(x + dx, y + dy, 0x8c4c34); }
    if (n >= 5) for (const [i, x, y] of [[0, 326, 98], [1, 206, 98], [2, 386, 132], [3, 236, 132]]) f.light(x, y, 90, 0.4 * lit[i] * (n === 5 ? wr : 1), 1);
    const show = s.track('hand', n === 5 ? 1 : 0, 0.9); if (show > 0.02) { const q = INK[Math.min(INK.length - 1, k)]; hand(f.at(1, { reveal: show, shadow: false }), q[0] + 2, q[1] + Math.round(Math.sin(t * 9))); f.light(q[0] + 24, q[1] + 8, 80, 0.3 * show, 1); }
    // the lampstand, and the table along the foot of the wall
    P.rect(46, 112, 4, 96, 0xd8a848); for (const d of [-22, -11, 0, 11, 22]) { P.line(48, 146 - Math.abs(d) * 0.4, 48 + d, 114, 0xd8a848, 2); D.fire(P.as('lamp'), t, 48 + d, 112, 2, 7, 1); } f.light(48, 110, 190, dim ? 0.75 : 1, 1); f.light(410, 150, 190, dim ? 0.35 : 0.85, 1);
    const c = {}, up = n >= 6; c.king = { person: 'belshazzar', turban: CROWN, x: 114, y: 232, scale: 4, dir: n >= 22 ? 1 : 1, look: n === 5 || n === 9 ? 'up' : n >= 26 ? 'down' : 'ahead', hand: { 1: [7, -19], 2: [9, -16], 3: [7, -20], 4: [6, -23], 5: [6, -14], 6: [5 + Math.round(Math.sin(t * 16) * 0.6), -13], 7: [9, -20], 9: [4, -21], 23: [5, -11] }[n] || null, smile: n <= 4, z: 1 };
    if (n >= 22) c.daniel = { x: 434, y: 236, scale: 4, dir: n >= 24 && n <= 25 ? 1 : -1, look: 'ahead', hand: { 22: [6, -16], 23: [9, -14], 24: [6, -21], 25: [7, -23], 26: [5, -22], 27: [9, -17], 28: [8, -19] }[n], z: 1 }; const near = n >= 7 && n <= 8; if (near || n === 9) for (let i = 0; i < 4; i++) c[`wise${i}`] = { person: ['phichol', 'jared', 'cainan', 'isaacman'][i], turban: HAT, x: n === 7 ? 420 - i * 22 : n === 9 ? 400 + i * 18 : 262 + i * 40, y: 234 + (i % 2) * 3, scale: 3, dir: n === 8 ? (i % 2 ? 1 : -1) : -1, look: n === 9 ? 'down' : n === 8 ? 'up' : 'ahead', hand: n === 8 ? [[4, -19], [7, -21], [3, -16], [8, -18]][i] : null, z: 2, fade: 0.8 };
    D.drawCrowd(f, s, A.mem, 'lords', 20, (i) => { const x = 26 + i * 22.5; if (Math.abs(x - 114) < 26 || (n >= 22 && Math.abs(x - 434) < 26) || ((near || n === 9) && x > 236) || i > 19) return null; return { who: D.FOLK[(i * 5 + 1) % 16], turban: i % 3 === 0 ? HAT : null, x: Math.round(x), y: 230 + (i % 2) * 4, scale: 2 + (i % 2), dir: x < 200 ? 1 : -1, look: n === 5 || n === 6 ? 'up' : 'ahead', hand: n <= 4 ? ((i + n) % 3 ? [6, -14] : [6, -19]) : n === 5 && i % 2 ? [7, -21] : n === 9 && i % 2 ? [4, -20] : null, smile: n <= 4 }; }, { dur: 1 });
    D.drawCast(f, s, A.mem, c, { king: 114, daniel: 450, wise0: 440, wise1: 430, wise2: 450, wise3: 440 }, { walk: () => ({ pace: 70, max: 1.8 }), wind: 0 });
    f.layer(A.wall.T, 1, { x: -20, y: 218 }); const holy = s.track('holy', n >= 3 ? 1 : 0, 1.4), Q = f.at(1); for (let i = 0; i < 15; i++) { const x = 22 + i * 31, y = 221 + (i % 2); if (i % 2) { Q.ellipse(x, y - 3, 11, 4, 0xc89c68); for (let j = 0; j < 3; j++) Q.ellipse(x - 6 + j * 6, y - 7, 3, 3, [0xc85c54, 0x8c4c84, 0xe0b058][(i + j) % 3]); } else if (n < 3 || holy < 0.5) Q.rect(x - 3, y - 8, 6, 8, 0xb87854); else cup(Q, x, y, i % 4 === 0); } if (n === 2 || n === 3) f.light(240, 214, 150, 0.6, 1);
    if (n === 2) for (let i = 0; i < 2; i++) { const x = Math.round(330 + i * 60 - Math.min(v, 2) * 16); D.person(D.scaled(P, x, 268, 3), x, 268, { who: i ? 'lot' : 'son', figure: 'crowd', dir: -1, hold: 'jar' }); } if (n === 6) { Q.rect(148, 230, 9, 5, 0xfce088); Q.poly([[156, 235], [182, 244], [170, 250], [154, 246]], 0xb02848); }
  }

  // ================================================================ before the king (5:10-17, 29)
  function paintDais(k) {
    const L = k.layer(520, 270), sky = (x, y) => (x > 60 && x < 196 && y > 58 && y < 166 && (y > 98 || ((x - 128) / 68) ** 2 + ((y - 98) / 40) ** 2 < 1));
    for (let y = 0; y < 270; y++) for (let x = 0; x < 520; x++) { if (sky(x, y)) continue; if (y > 200) { const p = (y - 196) / 74, u = (x - 260) / (0.6 + p) + 3000, r = Math.floor(Math.sqrt(p) * 5); L.put(x, y, (Math.floor(u / 34) + r) % 2 ? 0x8c7480 : 0x54506c); continue; } const fr = sky(x - 7, y) || sky(x + 7, y) || sky(x, y + 7); L.put(x, y, fr ? 0xd8a848 : y < 14 ? 0x4c3438 : y < 26 ? ((x >> 3) % 2 ? 0xd8a848 : 0x2c5c84) : y > 180 ? 0xc8b098 : mixc(0x347498, 0x1c4468, clamp(vnoise(x / 30, y / 20, 5510) * 0.6 + h2(Math.floor((x + Math.floor(y / 11) * 8) / 16), Math.floor(y / 11)) * 0.4, 0, 1))); }
    for (let i = 0; i < 9; i++) { const x = 236 + i * 32; L.ellipse(x, 62, 9, 9, 0xf0d070); L.ellipse(x, 62, 6, 6, 0xf4ecd8); L.ellipse(x, 62, 2, 2, 0xd8a848); } for (let i = 0; i < 11; i++) { const x = 64 + i * 13, h = 8 + h2(i, 4) * 22; L.rect(x, 166 - h, 12, h, i % 2 ? 0x1c2844 : 0x24304c); L.rect(x + 4, 166 - h + 4, 2, 3, 0xf0b860); }
    for (let i = 0; i < 3; i++) { L.rect(318 - i * 16, 204 + i * 11, 210 + i * 16, 12, i % 2 ? 0xc8a47c : 0xe8cca0); L.rect(318 - i * 16, 204 + i * 11, 210 + i * 16, 2, 0xfcecc8); } L.rect(400, 92, 70, 114, 0xc08c3c); L.rect(406, 98, 58, 80, 0x7c2c54); L.ellipse(435, 90, 24, 11, 0xf4d070); L.rect(394, 176, 82, 10, 0xe8b850); return L;
  }
  function dais(f, s, A, t, v, n) {
    f.camera(0); D.moon(f, 96, 92, 0.8, 11); D.drawStars(f, t, A.stars, 1); f.layer(A.dais, 1, { x: -20 }); const P = f.at(1); P.rect(262, 150, 4, 72, 0xd8a848); D.fire(P.as('lamp'), t, 264, 150, 6, 13, 1); f.light(264, 146, 210, 1.1, 1); f.light(410, 160, 150, 0.6, 1); f.light(140, 200, 120, 0.4, 1);
    const q = n >= 10 && n <= 12, c = { king: { person: 'belshazzar', turban: CROWN, x: n === 29 ? 326 : 398, y: n === 29 ? 246 : 214, scale: 4, dir: -1, pose: n === 29 ? 'stand' : 'sit', look: n === 29 ? 'ahead' : 'ahead', hand: { 13: [8, -13], 14: [6, -9], 15: [-7, -14], 16: [9, -15], 17: [5, -7], 29: [9, -16] }[n] || [5, -8] } };
    if (q) c.queen = { person: 'sarai', cloth: [0xf0dca4, 0xc8a464, 0x8c6c44], turban: CROWN, x: n === 10 ? 262 : 286, y: 250, scale: 4, dir: 1, look: 'ahead', hand: { 10: [6, -14], 11: [-7, -18], 12: [9, -15] }[n] }; if (n >= 13) { c[n === 29 ? 'danielred' : 'daniel'] = { person: n === 29 ? 'danielred' : 'daniel', x: n === 29 ? 246 : 222, y: 250, scale: 4, dir: 1, look: n === 29 ? 'down' : 'ahead', hand: n === 17 ? [8, -17] : null, fade: 0.7 }; c.guard = { person: 'philistine', turban: [0xb8a890, 0x7c6c60], x: 92, y: 242, scale: 3, dir: 1, hold: 'staff', look: 'ahead' }; }
    D.drawCast(f, s, A.mem, c, { king: 398, queen: 150, daniel: 90, danielred: 246, guard: 92 }, { walk: () => ({ pace: 60, max: 2.2 }), wind: 0 });
    const gift = s.track('gift', n === 16 || n === 17 ? 1 : 0, 1); if (gift > 0.02) { const Q = f.at(1, { reveal: gift }); Q.rect(318, 224, 52, 5, 0xc89460); Q.rect(322, 229, 4, 18, 0x7c5440); Q.rect(362, 229, 4, 18, 0x7c5440); Q.poly([[320, 224], [326, 212], [350, 212], [352, 224]], (x) => (x % 7 < 2 ? 0x8c2434 : 0xd03c48)); for (let i = 0; i < 6; i++) Q.ellipse(356 + (i % 3) * 5, 222 - Math.floor(i / 3) * 3, 2, 2, 0xfce078); f.light(340, 214, 60, 0.7 * gift, 1); } if (n === 29) for (let i = 0; i < 9; i++) P.ellipse(238 + i * 2, 178 + Math.round(Math.sin((i / 8) * Math.PI) * 9), 2, 2, 0xfce078);
  }

  // ================================================================ what happened to his father (5:18-21)
  function paintGlory(k) {
    const L = k.layer(520, 270); for (let i = 0; i < 9; i++) { const w = 60 + i * 26, y = 118 + i * 17; for (let yy = y; yy < Math.min(270, y + 18); yy++) for (let x = 260 - w; x < 260 + w; x++) L.put(x, yy, yy < y + 2 ? 0xfcecc0 : (Math.floor(x / 9) + i) % 6 === 0 ? 0x3c7ca4 : mixc(0xe8c48c, 0xb48c68, clamp((x - 260 + w) / (w * 2) + (bayer(x, yy) - 0.5) * 0.14, 0, 1))); }
    L.rect(228, 40, 64, 80, 0xd09c3c); L.rect(234, 46, 52, 56, 0x7c3458); L.ellipse(260, 40, 24, 10, 0xfcdc80); for (const x of [70, 450]) { L.rect(x - 12, 30, 24, 240, 0x3478a0); L.rect(x - 12, 30, 6, 240, 0x5ca4c4); for (let j = 0; j < 9; j++) L.rect(x - 12, 40 + j * 26, 24, 4, 0xe8c068); } return L;
  }
  function glory(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 240, 60, { r: 26, halo: 220 }); f.layer(A.glory, 1, { x: -20 }); const fall = n === 20, P = f.at(1), c = { neb: { person: 'nebuchadnezzar', turban: fall && v > 1.6 ? null : CROWN, x: fall ? 208 : 240, y: fall ? 186 : 130, z: 1, scale: fall ? 3 : 3, dir: n === 19 ? 1 : fall ? -1 : 1, pose: fall ? 'kneel' : n === 18 ? 'sit' : 'stand', look: fall ? 'down' : 'ahead', hand: n === 19 ? [9, -18] : fall ? [6, -4] : [6, -10] } };
    if (!fall) f.light(240, 96, 170, 0.8, 1); D.drawCrowd(f, s, A.mem, 'peoples', 30, (i) => { const r = i % 3, x = 240 + (i % 2 ? 1 : -1) * (26 + Math.floor(i / 6) * 40 + r * 13); return { who: D.FOLK[(i * 7) % 16], x, y: [214, 236, 260][r], scale: 2 + (r === 2 ? 1 : 0), dir: x < 240 ? 1 : -1, pose: fall ? 'stand' : 'kneel', look: fall ? 'ahead' : 'down', hand: fall ? (i % 3 === 0 ? [9, -16] : null) : [7, -4] }; }, { dur: 1.2 });
    D.drawCast(f, s, A.mem, c, { neb: 240 }, { walk: () => ({ pace: 40, max: 1.8 }), wind: 0.3 }); if (fall && v > 1.6) { P.rect(262, 176, 16, 6, 0xf4d070); for (let i = 0; i < 3; i++) P.rect(263 + i * 6, 172, 3, 5, 0xf4d070); }
  }
  function paintBeasts(k) {
    const L = k.layer(560, 270), G = k.layer(560, 60); D.paintRange(L, { ridge: (x) => 146 + vnoise(x / 40, 0, 5520) * 9, cols: [0xa8b8b0, 0x8ca09c, 0x748888, 0x607478], foot: 0xbcc8b8, grain: 30, light: -1, seed: 5521 }); D.paintLand(L, { top: 0, line: 164, seed: 5522, cols: [0xacbc84, 0x90a470, 0x748c60, 0x5c7454, 0x4c6048], marks: [['grass', 24, [0xc8d498, 0x7c9860, 0x4c6848]]] });
    for (let i = 0; i < 300; i++) { const x = h2(i, 5) * 560, h = 16 + h2(i, 6) * 26; G.line(x, 60, x + (h2(i, 7) - 0.5) * 12, 60 - h, [0x9cb870, 0x6c8c54, 0x4c6c48][i % 3], 2); if (i % 4 === 0) G.rect(Math.round(x), Math.round(60 - h * 0.7), 2, 2, 0xf0fcfc); } return { L, G };
  }
  function beasts(f, s, A, t, v) {
    f.camera(0); D.shine(f, 380, 112, { r: 12, halo: 150 }); f.layer(A.beasts.L, 1, { x: -40 }); const P = f.at(1); for (const [kind, x, y, k, d] of [['donkey', 330, 216, 3, -1], ['donkey', 404, 230, 4, -1], ['ox', 80, 224, 4, 1], ['donkey', 130, 200, 2, 1]]) D.creature(D.scaled(P, x, y, k), kind, x, y, { dir: d, pose: 'graze' });
    D.drawCast(f, s, A.mem, { nebwild: { x: 232, y: 250, scale: 4, dir: 1, pose: 'kneel', look: v > 3.4 ? 'up' : 'down', hand: v > 3.4 ? [5, -15] : [9, -3] } }, { nebwild: 232 }, { wind: 0.4 }); f.light(236, 214, 100, 0.45, 1); f.layer(A.beasts.G, 1, { x: -40, y: 216 });
  }

  // ================================================================ that night (5:30-31)
  function paintRiver(k) {
    const L = k.layer(560, 270); for (let y = 40; y < 206; y++) for (let x = 0; x < 560; x++) { const a = Math.abs(x - 280), arch = a < 74 && (y > 118 || (a / 74) ** 2 + ((y - 118) / 52) ** 2 < 1); if (arch || (y < 50 && x % 30 < 12)) continue; const tw = a > 74 && a < 128; L.put(x, y, tw && y > 60 && y < 66 ? 0xd8a848 : y % 10 < 1 || (x + Math.floor(y / 10) * 9) % 20 < 1 ? 0x1c3454 : mixc(tw ? 0x3c7ca8 : 0x34648c, 0x20446c, h2(Math.floor((x + Math.floor(y / 10) * 9) / 20), Math.floor(y / 10)))); }
    for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) L.rect(214 + i * 18, 118 + j * 13 - 44, 3, 13, 0x5c4c4c); for (let i = 0; i < 12; i++) { const x = 212 + i * 12, h = 9 + h2(i, 8) * 22; L.rect(x, 172 - h, 12, h + 12, 0x1c2440); L.rect(x + 4, 172 - h + 4, 2, 3, 0xf0b458); } for (let i = 0; i < 8; i++) L.rect(214 + i * 18, 72, 3, 60, 0x6c5c58); // the river gate, its bars drawn up
    for (let y = 184; y < 270; y++) for (let x = 0; x < 560; x++) { const a = Math.abs(x - 280), w = 70 + (y - 184) * 1.5; if (a < w) { const p = (y - 184) / 86; L.put(x, y, vnoise(x / (6 + p * 16), y / (1 + p * 2.4), 5530) > 0.7 ? 0x6c94b0 : mixc(0x2c4c6c, 0x18304c, p)); } else if (y > 200) L.put(x, y, mixc(0x74685c, 0x484448, clamp((a - w) / 120 + (vnoise(x / 9, y / 4, 5531) - 0.5) * 0.6, 0, 1))); } return L;
  }
  function river(f, s, A, t, v, n) {
    f.camera(0); if (n === 30) { D.moon(f, 400, 30, 0.35, 8); D.drawStars(f, t, A.stars, 1); } else D.shine(f, 240, 150, { r: 14, halo: 160 }); f.layer(A.river, 1, { x: -40 }); const P = f.at(1);
    if (n === 30) for (let i = 0; i < 18; i++) { const r = i % 3, q = Math.floor(i / 3), y = [204, 226, 254][r], x = 240 + Math.round((q - 2.5) * [16, 26, 38][r] + r * 5), k = [1, 2, 3][r]; D.person(D.scaled(P, x, y, k), x, y, { who: ['cainan', 'jabal', 'philistine'][i % 3], cloth: [0xa8a49c, 0x6c7080, 0x40485c], turban: [0xc8ccd0, 0x788088], figure: 'crowd', dir: q < 3 ? 1 : -1, pose: 'walk', frame: t * 2 + i, hold: 'staff' }); P.rect(x - 7 * k, y - 4 * k, 14 * k, 5 * k, 0x20405c); P.rect(x - 8 * k, y - 4 * k, 16 * k, 1, 0x8cb4cc); if (r === 2 && q % 2 === 0) { D.fire(P.as('torch'), t + i, x + 12, y - 74, 4, 11, 1); f.light(x + 12, y - 74, 80, 0.8, 1); } } f.light(240, 214, 160, n === 30 ? 0.6 : 0.4, 1);
    if (n === 31) { D.drawCrowd(f, s, A.mem, 'medes', 14, (i) => ({ who: ['cainan', 'jabal', 'philistine'][i % 3], turban: [0xc8ccd0, 0x788088], x: i % 2 ? 330 + (i >> 1) * 20 : 150 - (i >> 1) * 20, y: 238 + (i % 3) * 8, scale: 3, dir: i % 2 ? -1 : 1, look: 'ahead' }), { dur: 1.2 }); D.drawCast(f, s, A.mem, { darius: { turban: CROWN, x: 240, y: 252, scale: 4, dir: 1, look: 'ahead', hand: [5, -13] } }, { darius: 240 }, { wind: 0.3 }); P.poly([[176, 270], [186, 248], [294, 248], [304, 270]], 0xc8a47c); }
  }

  const wear = (who, cloth) => ({ ...D.PEOPLE[who], cloth });
  D.PEOPLE.belshazzar = wear('saul', [0xd8547c, 0xa03460, 0x642444]); D.PEOPLE.nebwild = { ...wear('saul', [0x8c7c64, 0x685c50, 0x484440]), hair: [0x8c8078, 0x5c5450], long: true };
  D.scene({
    id: 'writing',
    textArea: 'top',
    verses: {
      '5:1': 'King Belshazzar gives a feast for a thousand of his lords, and drinks with them.',
      '5:2': 'Warm with wine, he sends for the gold and silver cups his father took from the temple in Jerusalem.',
      '5:3': 'The holy cups are set along the table, and they all drink from them.',
      '5:4': 'They lift them to gods of gold and silver, bronze and iron, wood and stone.',
      '5:5': 'A hand comes out of nowhere, and writes on the plaster by the lampstand, and the king watches it write.',
      '5:6': 'The colour goes from his face. The cup falls, and his knees knock together.',
      '5:7': 'Bring the wise men, he shouts. Whoever reads this will wear scarlet and gold, and be third in the kingdom.',
      '5:8': 'They come and peer up at the wall, and none of them can read a word.',
      '5:9': 'The king is more afraid than ever, and his lords do not know what to do.',
      '5:10': 'The queen comes in: long live the king. Do not look so frightened.',
      '5:11': 'There is a man in your kingdom with the spirit of the holy gods in him. Your father knew him.',
      '5:12': 'He can read dreams and riddles. Send for Daniel.',
      '5:13': 'Daniel is brought in. Are you the Daniel my father carried off from Judah? asks the king.',
      '5:14': 'I have heard there is a light in you, and great wisdom.',
      '5:15': 'My wise men could not tell me what the writing means.',
      '5:16': 'Read it, and you will have a scarlet robe, and a chain of gold, and be third in the kingdom.',
      '5:17': 'Daniel holds up a hand: keep your gifts. I will read it to you all the same.',
      '5:18': 'God gave your father Nebuchadnezzar a kingdom, he says, and greatness and glory.',
      '5:19': 'All nations trembled in front of him. He killed whom he liked, and spared whom he liked.',
      '5:20': 'But when his heart grew proud he was brought down from his throne, and lost it all.',
      '5:21': 'He lived with the wild donkeys and ate grass, wet with dew, until he knew that God rules over kings.',
      '5:22': 'And you, his son, knew all this, and have not humbled yourself.',
      '5:23': 'You drank from the cups of his house, and praised gods that cannot see or hear.',
      '5:24': 'So the hand was sent from him, and this is what it wrote.',
      '5:25': 'He turns to the wall and reads it out: MENE, MENE, TEKEL, UPHARSIN.',
      '5:26': 'Mene burns: God has counted the days of your kingdom, and ended it.',
      '5:27': 'Tekel: you have been weighed, and you are too light.',
      '5:28': 'Peres: your kingdom is divided, and given to the Medes and Persians.',
      '5:29': 'The king keeps his word. They put the scarlet and the gold chain on Daniel.',
      '5:30': 'That same night soldiers come in under the river gate, and Belshazzar is killed.',
      '5:31': 'And in the morning Darius the Mede has the kingdom. He is sixty-two.',
    },
    setup(k) { D.PEOPLE.danielred = wear('daniel', [0xe04c50, 0xb03040, 0x74202c]); return { mem: {}, wall: paintWall(k), dais: paintDais(k), glory: paintGlory(k), beasts: paintBeasts(k), river: paintRiver(k), stars: D.makeStars(140, 480, 160) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { wall: 100, dais: 166, glory: 190, beasts: 150, river: 172 }[where], n === 5 ? 1.2 : 2);
      f.haze = 0.07; f.wash = 0.4;
      ({ wall, dais, glory, beasts, river })[where](f, s, A, t, v, n);
    },
  });
})(globalThis.Diorama);
