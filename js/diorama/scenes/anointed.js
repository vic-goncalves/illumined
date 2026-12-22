// 1 Samuel 16. Samuel mourns for Saul at Ramah until the LORD sends him to Beth-lehem with a horn of oil, to one
// of Jesse's sons. Seven of them pass before him, and it is none of them: the LORD looks on the heart. The youngest
// is fetched from the sheep, and Samuel anoints him. Meanwhile Saul is tormented by an evil spirit, and the boy is
// sent for to play the harp to him, and he is well.
// Its own: seven, and then the eighth. A silver-green olive terrace, its old trunks in a row like the brothers
// who walk past them one at a time, and an empty place left at the end. Before it winter rain on a grey roof;
// after it the king's room, bottle green and nearly dark, with a harp as big as the boy who plays it.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, lerp, bayer } = D;
  const placeOf = (n) => (n <= 3 ? 'ramah' : n <= 13 ? 'grove' : n === 19 || n === 20 ? 'fold' : 'room');
  const SKIES = {
    rain: { cols: [0x4c5868, 0x64707c, 0x808a90, 0x9ca4a4, 0xb4b8b4], amb: [0.72, 0.76, 0.84] },
    olive: { cols: [0x74a4c8, 0xa4c4d0, 0xd0dcd0, 0xecead0, 0xf8f0d4], amb: [1.04, 1.02, 0.94] },
    late: { cols: [0x5c80b4, 0x9cacc4, 0xe0c8b4, 0xfcd89c, 0xffe8b0], amb: [1.04, 0.94, 0.82] },
    room: { cols: [0x0c1820, 0x0c1820, 0x101e28, 0x142630, 0x182c38], amb: [0.42, 0.5, 0.52] },
    eased: { cols: [0x18283c, 0x18283c, 0x20344c, 0x2c4460, 0x3c5470], amb: [0.62, 0.62, 0.6] },
  };
  const skyOf = (n) => (n <= 3 ? 'rain' : n <= 10 ? 'olive' : n <= 13 ? 'late' : n === 19 || n === 20 ? 'olive' : n === 23 ? 'eased' : 'room');

  // ================================================================ rain at Ramah (16:1-3)
  function paintRamah(k) {
    const L = k.layer(520, 270);
    D.paintRange(L, { ridge: (x) => 108 + Math.sin(x / 70) * 14 + vnoise(x / 26, 0, 3801) * 10, cols: [0x90a0a0, 0x7c8c90, 0x687880, 0x566670], foot: 0xa4b0b0, grain: 26, light: -1, seed: 3802 });
    for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) { const x = i * 46 - r * 14 + Math.floor(h2(i, r) * 16), y = 146 + r * 18, w = 34 + Math.floor(h2(r, i) * 14), h = 17 + Math.floor(h2(i, r + 3) * 10); L.rect(x, y - h, w, h + 14, 0x9c9890); L.rect(x, y - h, w, 3, 0xd0d4d0); L.rect(x + w - 9, y - h + 3, 9, h + 11, 0x706e70); L.rect(x + 8, y - h + 9, 4, 5, 0x3c3c44); }
    // the roof he sits on, wet, with its parapet
    for (let y = 196; y < 270; y++) for (let x = 0; x < 520; x++) { const wall = y < 214; L.put(x, y, wall ? (y < 199 ? 0xdce0dc : y % 9 < 1 || (x + (Math.floor(y / 9) % 2) * 13) % 26 < 1 ? 0x686468 : 0x98948c) : mixc(0x8c9094, 0x5c6470, (y - 214) / 56 + (vnoise(x / 30, y / 6, 3803) - 0.5) * 0.5)); }
    return L;
  }
  function ramah(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f); D.drift(f, t, A.storm, 0.2, 5, { y: 0 }); f.layer(A.ramah, 1, { x: -20 });
    f.water(0, 222, 480, 270, 214, 1);
    const P = f.at(1);
    for (const x of [60, 392]) { for (let i = 0; i < 4; i++) P.rect(x + (i % 2) * 74 - 4, 122, 5, 116, 0x5c4840); } // the poles of a booth on the roof
    P.poly([[48, 124], [146, 124], [152, 116], [42, 116]], 0x7c6850); P.poly([[380, 124], [478, 124], [484, 116], [374, 116]], 0x7c6850);
    f.light(300, 130, 150, 0.8 * s.track('word', n >= 1 && !(n === 1 && v < 1.5) ? 1 : 0, 2), 1);
    const up = n > 1 || v > 2;
    D.drawCast(f, s, A.mem, { samuel: { old: true, x: n === 3 ? 262 : 206, y: 250, scale: 4, dir: 1, pose: n === 1 && !up ? 'sit' : n === 1 ? 'kneel' : 'stand', look: up ? 'up' : 'down', hold: null, hand: n === 2 ? [6, -20] : n === 3 ? [9, -13] : null } }, { samuel: 206 }, { wind: 0.4 });
    const H = P.as('horn'), hx = n === 3 ? 300 : 322, hy = n === 3 ? 190 : 236; H.line(hx, hy, hx + 14, hy + 5, 0xe8d4a4, 6); H.line(hx + 14, hy + 5, hx + 24, hy - 1, 0xb89464, 5); H.line(hx + 24, hy - 1, hx + 29, hy - 9, 0x7c5840, 3); H.rect(hx - 3, hy - 3, 4, 7, 0xe0b048); if (n >= 1) f.light(hx + 10, hy, 50, 0.6, 1);
    if (n === 2 || n === 3) { const S = D.scaled(P, 410, 254, 4); D.creature(S, 'calf', 410, 254, { dir: -1 }); }
  }

  // ================================================================ the olive terrace at Beth-lehem (16:4-13)
  const GOLD = [0xdce4c0, 0xb0c09c, 0x849878, 0x5c705c];
  function paintGroveLand(k) {
    const back = k.layer(620, 270), trees = k.layer(620, 200), crown = k.layer(620, 96);
    D.paintRange(back, { ridge: (x) => 96 + Math.sin(x / 80) * 14 + vnoise(x / 24, 0, 3810) * 10, cols: [0xd0d4b4, 0xb4bc9c, 0x98a488, 0x7c8a78], foot: 0xe4e4c4, grain: 28, light: -1, seed: 3811 });
    D.paintLand(back, { top: 0, line: 160, seed: 3812, cols: [0xe0d8a8, 0xd0c890, 0xbcb478, 0xa89f66, 0x908858], marks: [['grass', 13, [0xe8e4a8, 0xa8a868, 0x747848]], ['stone', 5, [0xf8f0dc, 0xc4b8a0, 0x847c70]]], over: (x, wy) => (wy > 172 && wy < 183 ? ((x + (Math.floor(wy / 6) % 2) * 9) % 18 < 1 || wy % 6 === 0 ? 0x94846c : 0xe0d0b0) : null) });
    // seven old olives in a row, each a different twist, and a space where an eighth would be
    for (let i = 0; i < 7; i++) { const x = 64 + i * 64, lean = (h2(i, 71) - 0.5) * 22; for (let y = 0; y < 128; y++) { const u = y / 128, cx = x + lean * (1 - u) + Math.sin(u * 7 + i * 2) * 5, half = 5 + u * u * 9 + (u > 0.9 ? (u - 0.9) * 60 : 0) + Math.sin(u * 11 + i) * 1.4; for (let d = -half; d <= half; d++) { const m = d / half + Math.sin(y / 5 + d * 0.5 + i) * 0.22; trees.put(cx + d, 72 + y, m < -0.5 ? 0xc8b498 : m < 0.1 ? 0x9c8870 : m < 0.6 ? 0x74645c : 0x4c4448); } } }
    for (let i = 0; i < 300; i++) { const x = h2(i, 72) * 520 - 10, y = h2(i, 73) ** 1.3 * 78, r = 9 + h2(i, 74) * 13; if (x > 486) continue; crown.ellipse(x, y, r * 1.3, r * 0.8, (px, py) => { const u = (y - py) / r + (px < x ? 0.25 : -0.15) + (bayer(px, py) - 0.5) * 0.7; if (Math.hypot((px - x) / r / 1.3, (py - y) / r / 0.8) > 0.72 && h2(px, py) > 0.55) return null; return u > 0.6 ? GOLD[0] : u > 0.1 ? GOLD[1] : u > -0.35 ? GOLD[2] : GOLD[3]; }); }
    return { back, trees, crown };
  }
  const SONS = [['eliab', 'nahor'], ['abinadab', 'japheth'], ['shammah', 'son'], ['son4', 'jabal'], ['son5', 'shem'], ['son6', 'cainan'], ['son7', 'ham']];
  function grove(f, s, A, t, v, n) {
    f.camera(s.track('gcam', n >= 11 ? 26 : 0, 4)); D.shine(f, n >= 11 ? 430 : 330, n >= 11 ? 84 : 30, { r: 13, halo: 110 });
    f.layer(A.grove.back, 1, { x: -40 }); f.layer(A.grove.trees, 1, { x: -20, y: -14 });
    const P = f.at(1);
    // the table of stone, ready for the sacrifice
    P.poly([[34, 206], [104, 206], [112, 214], [28, 214]], 0xf0e4cc); P.rect(28, 214, 84, 18, 0xb8a890); D.fire(P.as('fire'), t, 70, 206, 11, 22, 1); f.light(70, 192, 80, 0.5, 1);
    const cast = {}, X = 300;
    cast.samuel = { old: true, x: n === 4 ? 190 : n >= 12 ? 352 : 156, y: 246, z: n >= 12 ? 9000 : undefined, scale: 4, dir: 1, hold: n === 4 ? 'staff' : null, look: n === 7 || (n === 12 && v < 2) ? 'up' : 'ahead', hand: { 5: [8, -15], 6: [9, -15], 8: [6, -12], 9: [6, -14], 10: [8, -10], 11: [9, -14], 12: [7, -14], 13: v < 0.6 ? [6, -16] : [9, -21] }[n] || null };
    if (n >= 5) cast.jesse = { person: 'terah', old: true, cloth: [0xc8a878, 0xa08050, 0x705838], x: n >= 12 ? 78 : 112, y: 258, scale: 3, dir: 1, hand: n === 11 ? [9, -16] : n === 8 || n === 9 ? [8, -13] : null };
    if (n === 4) { for (let i = 0; i < 4; i++) cast[`elder${i}`] = { person: ['jared', 'methuselah', 'bethuel', 'cainan'][i], old: true, x: 290 + i * 40, y: 236 + (i % 2) * 12, scale: 3, dir: -1, look: i % 2 ? 'down' : 'ahead', hand: i === 0 ? [7, -13] : null }; }
    else for (const [i, [key, who]] of SONS.entries()) {
      const turn = n === 6 || n === 7 ? 0 : n === 8 ? 1 : n === 9 ? 2 : n === 10 ? 3 + Math.min(3, Math.floor(v / 1.1)) : 7, before = i === turn, passed = i < turn;
      const back = n >= 12 ? { x: 112 + i * 31, y: 214 + (i % 2) * 5 } : passed ? { x: 392 - i * 25, y: 212 + (i % 2) * 5 } : { x: 262 + i * 27, y: 216 + (i % 2) * 6 };
      cast[key] = { person: who, scale: 3 + (before ? 1 : 0), x: before ? 224 : back.x + (n < 12 && !passed ? 24 : 0), y: before ? 244 : back.y, dir: n >= 12 ? (back.x < 372 ? 1 : -1) : -1, look: n === 7 && i === 0 ? 'down' : passed && n < 12 ? 'down' : 'ahead' };
    }
    if (n >= 12) cast.david = { x: 402, y: 246, z: 8000, scale: 3, dir: -1, pose: n === 13 ? 'kneel' : 'stand', look: n === 13 ? 'down' : 'ahead', smile: n === 12, hold: n === 12 ? 'staff' : null };
    const at = D.drawCast(f, s, A.mem, cast, { samuel: 60, jesse: 60, elder0: 330, elder1: 370, elder2: 410, elder3: 450, eliab: 286, abinadab: 318, shammah: 350, son4: 382, son5: 414, son6: 446, son7: 470, david: 520 }, { walk: () => ({ pace: 70, max: 1.8 }), fade: 1, wind: 0.6 });
    if (n >= 11) { const S = (x, y) => D.creature(D.scaled(f.at(1), x, y, 2), 'sheep', x, y, { dir: -1, pose: 'graze' }); S(462, 222); S(488, 238); if (n >= 12) S(446, 262); }
    if (n >= 5) { const a = at.samuel || { x: 156 }, pour = n === 13 && v > 0.6, H = P.as('horn'), hx = a.x + (pour ? 36 : 12), hy = pour ? 158 : 206; H.line(hx - 6, hy + 5, hx + 6, hy, 0xe8d4a4, 5); H.line(hx + 6, hy, hx + 12, hy + 4, 0xb89464, 4); if (pour) { for (let j = 0; j < 26; j++) H.rect(hx + 12 + Math.sin(j * 0.5 + t * 6) * 0.8, hy + 6 + j * 0.9, 2, 2, (j + Math.floor(t * 12)) % 4 ? 0xf4c850 : 0xfff4c0); } }
    const spirit = s.track('spirit', n === 13 && v > 1.5 ? 1 : 0, 2.5); if (spirit > 0.02) { f.light(402, 200, 130, 1.1 * spirit, 1); f.light(402, 120, 110, 0.6 * spirit, 1); }
    if (n === 7) f.light(156, 130, 70, 0.7, 1);
    f.layer(A.grove.crown, 1, { x: -30 + Math.round(Math.sin(t * 0.6) * 1.2), y: -10 });
    A.spirit = spirit;
  }

  // ================================================================ the sheepfold (16:19-20)
  function paintFold(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 116 - Math.exp(-(((x - 150) / 90) ** 2)) * 44 + vnoise(x / 22, 0, 3820) * 10, cols: [0xd4d0a0, 0xb8b484, 0x98986c, 0x7c7c5c], foot: 0xe8e0b8, grain: 26, light: 1, seed: 3821 });
    D.paintLand(L, { top: 0, line: 142, seed: 3822, cols: [0xd8d498, 0xc4c480, 0xaaae6a, 0x90965a, 0x787e4c], marks: [['grass', 16, [0xe8e8a8, 0xa4ac68, 0x6c7848]], ['stone', 4, [0xf4ecd8, 0xc0b49c, 0x807868]]] });
    for (let i = 0; i < 230; i++) { const a = -0.3 + h2(i, 75) * 3.7, x = 350 + Math.cos(a) * 150, y = 176 - Math.sin(a) * 26 - h2(i, 76) * 16, r = 5 + h2(i, 77) * 4; L.ellipse(x, y, r * 1.3, r * 0.8, [0xd8ccb4, 0xb8ab94, 0x988c7c][i % 3]); L.ellipse(x - 1, y - 2, r * 0.8, r * 0.3, 0xf0e8d4); }
    return L;
  }
  function fold(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 110, 28, { r: 12, halo: 90 }); f.layer(A.fold, 1, { x: -40 });
    for (let i = 0; i < 12; i++) { const x = 220 + (i * 71) % 210, y = 182 + (i * 17) % 34; D.creature(D.scaled(f.at(1), x, y, 2), i % 4 === 3 ? 'goat' : 'sheep', x, y, { dir: i % 2 ? 1 : -1, pose: (t * 0.2 + i * 0.3) % 2 < 1.4 ? 'graze' : undefined }); }
    const go = n === 20, c = { fdavid: { person: 'david', x: go ? (v > 1.4 ? 250 : 210) : 290, y: 246, scale: 3, dir: go ? 1 : -1, hold: go ? null : 'staff', hand: go ? [7, -10] : null }, fjesse: { person: 'terah', old: true, cloth: [0xc8a878, 0xa08050, 0x705838], x: go ? 130 : 180, y: 248, scale: 3, dir: 1, hand: go ? [8, -17] : [9, -13] } };
    if (n === 19) for (const i of [0, 1]) c[`m${i}`] = { person: ['shem', 'phichol'][i], x: 80 + i * 44, y: 238 + i * 12, scale: 3, dir: 1, hold: 'staff' };
    D.drawCast(f, s, A.mem, c, { fdavid: 290, fjesse: 180, m0: 20, m1: 60 }, { walk: () => ({ pace: 40, max: 3 }), wind: 0.8 });
    const load = s.track('load', go ? 1 : 0, 1.4); if (load > 0.02) { const dx = 300 + (v > 1.4 && go ? 40 * s.track('jog', 1, 3) : 0), P = f.at(1, { reveal: load }), S = D.scaled(P, dx, 250, 4); D.creature(S, 'donkey', dx, 250, { dir: 1, frame: t * 3 }); P.ellipse(dx - 12, 212, 16, 10, 0xd8b880); P.ellipse(dx - 14, 209, 9, 4, 0xf0dcb0); P.ellipse(dx + 6, 216, 8, 11, 0x7c4c34); const G = D.scaled(P, dx - 66, 254, 3); D.creature(G, 'goat', dx - 66, 254, { dir: 1, frame: t * 3 }); }
  }

  // ================================================================ the king's room at Gibeah (16:14-18, 21-23)
  function paintRoom(k) {
    const L = k.layer(480, 270);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      if (y > 210) { L.put(x, y, (y - 210) % 15 < 1 || (x + Math.floor((y - 210) / 15) * 29) % 58 < 1 ? 0x243438 : mixc(0x6c8480, 0x3c5054, (y - 210) / 60)); continue; }
      const dx = (x - 92) / 26; if (y > 84 && y < 150 && Math.abs(dx) < 1 && y > 84 + dx * dx * 14) continue; // a window on the night
      const row = Math.floor(y / 17), off = (row % 2) * 24, j = y % 17 < 1 || (x + off) % 48 < 1; L.put(x, y, j ? 0x1c3034 : mixc(0x5c7c74, 0x2c4448, clamp(Math.hypot((x - 250) / 300, (y - 160) / 190) + (h2(row, Math.floor((x + off) / 48)) - 0.5) * 0.3 + (bayer(x, y) - 0.5) * 0.12, 0, 1)));
    }
    for (const x of [30, 440]) { L.rect(x, 0, 24, 214, (px) => mixc(0x7c9c90, 0x284044, (px - x) / 24)); L.rect(x - 4, 206, 32, 8, 0x8cac9c); }
    // his couch: carved wood and a dark red cloth
    L.rect(286, 196, 142, 34, 0x5c3c30); L.rect(286, 196, 142, 4, 0xa8784c); L.poly([[294, 180], [420, 180], [428, 198], [286, 198]], 0x8c3440); L.poly([[294, 180], [420, 180], [421, 184], [293, 184]], 0xc05858); L.rect(418, 134, 10, 96, 0x74503c); L.rect(418, 134, 10, 4, 0xd0a060); for (const x of [290, 418]) L.rect(x, 230, 9, 12, 0x402820);
    return L;
  }
  function room(f, s, A, t, v, n) {
    const ease = s.track('ease', n === 23 ? 1 : n >= 21 ? 0.55 : 0, n === 23 ? 6 : 3), dark = s.track('troubled', n <= 18 ? 1 : 0, 4) * (1 - ease);
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 0.4 + ease * 0.6); f.layer(A.room, 1);
    const P = f.at(1);
    P.poly([[232, 222], [262, 222], [256, 210], [238, 210]], 0xa06c40); P.line(240, 222, 234, 244, 0x744c34, 2); P.line(254, 222, 260, 244, 0x744c34, 2); D.fire(P.as('fire'), t, 247, 210, 8, 13 + 14 * ease, 1); f.light(247, 196, 120 + ease * 130, 0.65 + ease * 0.45, 1);
    // what troubles him: a shadow leaning over the couch on the wall
    if (dark > 0.03) { const V = f.at(1, { reveal: dark * 0.85, shadow: false }); for (let y = 58; y < 190; y++) { const u = (y - 58) / 132, cx = 372 + Math.sin(t * 0.7 + y / 26) * 9 - u * 6, half = 12 + Math.sin(u * 3.1) * 44 + Math.sin(t * 1.3 + y / 9) * 5; for (let x = Math.round(cx - half); x < cx + half; x++) V.put(x, y, 0x101c24); } }
    const c = {}, plays = n === 23, sway = Math.sin(t * 1.4);
    c.saul = { x: 352, y: plays ? 216 : n === 21 || n === 22 ? 216 : 218, z: 0, scale: 4, dir: -1, pose: 'sit', turban: [0xf0c050, 0xc08c34], look: n === 14 || n === 15 ? 'down' : plays && ease > 0.7 ? 'up' : 'ahead', blink: plays && ease > 0.6, smile: plays && ease > 0.7, hand: { 14: [2, -19], 15: [2, -18], 16: [3, -17], 17: [9, -14], 18: [4, -9], 21: [9, -15], 22: [9, -12] }[n] || null };
    if (n >= 14 && n <= 18) { for (const [i, w] of ['jared', 'nahor', 'son2'].entries()) c[`serv${i}`] = { person: w, x: 110 + i * 46, y: 238 + (i % 2) * 14, scale: 4, dir: 1, look: n === 14 ? 'down' : 'ahead', hand: n === 15 && i === 0 ? [8, -14] : n === 16 && i === 1 ? [9, -14] : n === 18 && i === 2 ? [9, -16] : null }; if (n === 14) { delete c.serv1; delete c.serv2; } }
    if (n >= 21) c.david = { x: plays ? 176 : 196, y: plays ? 250 : 246, z: 2, scale: 4, dir: 1, pose: plays ? 'sit' : 'stand', look: plays ? 'down' : 'ahead', hold: n === 22 ? 'staff' : null, hand: plays ? [9 + Math.round(sway * 1.2), -12 + Math.round(Math.sin(t * 2.7) * 3)] : n === 21 ? [4, -14] : null };
    if (n === 22) c.serv0 = { person: 'jared', x: 96, y: 240, scale: 4, dir: -1, hold: 'sack' };
    D.drawCast(f, s, A.mem, c, { saul: 352, serv0: 110, serv1: 156, serv2: 202, david: 60 }, { walk: () => ({ pace: 70, max: 2.5 }), fade: 1.2, wind: 0 });
    const harp = s.track('harp', n >= 21 ? 1 : 0, 1.4);
    if (harp > 0.02) { const H = f.at(1, { reveal: harp }).as('harp'), hx = plays ? 196 : 150, hy = plays ? 236 : 246, W = [0xe0a864, 0xb07840, 0x74482c]; // cypress wood, ten strings
      for (let i = 0; i < 10; i++) { const x = hx + 6 + i * 5, hum = plays ? Math.round(Math.sin(t * 30 + i) * (Math.sin(t * 2.7 + i * 0.9) > 0.5 ? 1 : 0)) : 0; H.line(x + hum, hy - 14 - i * 1.5, x + 2, hy - 72 + i * 2.6, plays && Math.sin(t * 2.7 + i * 0.9) > 0.5 ? 0xfff8d8 : 0xe8dcc0, 1); }
      H.line(hx, hy - 8, hx + 58, hy - 30, W[1], 8); H.line(hx, hy - 11, hx + 58, hy - 33, W[0], 2); H.line(hx + 2, hy - 8, hx + 4, hy - 76, W[1], 5); H.line(hx + 1, hy - 8, hx + 3, hy - 76, W[0], 1); H.line(hx + 58, hy - 30, hx + 62, hy - 50, W[2], 5); H.line(hx + 3, hy - 76, hx + 64, hy - 50, W[1], 5); H.line(hx + 3, hy - 78, hx + 64, hy - 52, W[0], 1); }
    A.ease = plays ? ease : 0;
  }

  D.scene({
    id: 'anointed',
    textArea: 'top',
    verses: {
      '16:1': 'Rain on the roofs of Ramah. Samuel sits mourning for Saul, until the LORD says: fill your horn with oil, and go.',
      '16:2': 'How can I go? If Saul hears it he will kill me. Take a heifer, says the LORD, and say you have come to sacrifice.',
      '16:3': 'Samuel takes up the horn: call Jesse, and anoint for me the one I name to you.',
      '16:4': 'At Beth-lehem the elders come out trembling under the olives: do you come in peace?',
      '16:5': 'In peace. He calls Jesse and his sons to the sacrifice.',
      '16:6': 'Eliab steps forward, the tallest, and Samuel thinks: surely this is the one.',
      '16:7': 'Samuel looks up. Do not look at his face or his height; man looks on the outward appearance, but the LORD looks on the heart.',
      '16:8': 'Abinadab passes before him: nor has the LORD chosen this one.',
      '16:9': 'Then Shammah: nor this one.',
      '16:10': 'One after another seven sons go by, and the LORD has chosen none of them.',
      '16:11': 'Are these all your children? Jesse points away: there is still the youngest, but he is keeping the sheep.',
      '16:12': 'David comes in from the flock with the sun behind him, ruddy and fair. Arise, anoint him, for this is he.',
      '16:13': 'Samuel pours the oil on his head in the midst of his brothers, and the Spirit of the LORD comes upon him.',
      '16:14': 'In a dark room the king holds his head: the Spirit has left Saul, and an evil spirit troubles him.',
      '16:15': 'His servants gather, afraid: an evil spirit is troubling you.',
      '16:16': 'Let us find a man who can play the harp, and you will be well.',
      '16:17': 'Saul reaches out his hand: find me one who can play, and bring him.',
      '16:18': 'I have seen a son of Jesse, says the youngest, who can play, and the LORD is with him.',
      '16:19': 'Saul’s messengers come to the sheepfold: send me David your son.',
      '16:20': 'Jesse loads a donkey with bread and wine, and a kid beside it, and David sets off.',
      '16:21': 'David stands before Saul with his harp, and the king loves him.',
      '16:22': 'Let David stay with me, Saul sends to Jesse; he has found favour in my sight.',
      '16:23': 'David plays; the fire burns up, the shadow leaves the wall, and Saul is well.',
    },
    setup(k) {
      const storm = k.layer(620, 90); D.paintCloud(storm, 'bars', 3830, [0x8c98a4, 0x6c7884, 0x505c6c], 0.95);
      return { mem: {}, storm, ramah: paintRamah(k), grove: paintGroveLand(k), fold: paintFold(k), room: paintRoom(k), stars: D.makeStars(140, 520, 160) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { ramah: 130, grove: 140, fold: 130, room: 160 }[where], n === 23 ? 5 : 2.5);
      f.haze = 0.09; f.wash = 0.5; A.spirit = A.ease = 0;
      ({ ramah, grove, fold, room })[where](f, s, A, t, v, n);
      A.where = where; A.n = n;
    },
    post(f, s, A) {
      const t = s.now;
      if (A.where === 'ramah') { for (let i = 0; i < 190; i++) { const sp = 210 + h2(i, 78) * 120, y = (h2(i, 79) * 290 + t * sp) % 290 - 10, x = (h2(i, 80) * 540 - y * 0.18 + 540) % 540 - 20, k = 0.24 + h2(i, 81) * 0.16; for (let j = 0; j < 7; j++) f.blend(x - j * 0.18, y + j, 0xd4e0e8, k); } }
      if (A.where === 'grove') { D.shaft(f, t, 300, 246, 0.24, { spread: 30, lean: 40 }); if (A.spirit > 0.02) { D.shaft(f, t, 402 - 26, 250, 0.9 * A.spirit, { spread: 34, lean: 0 }); D.particles(t, 0.1, 3, (i, age, u) => { const a = Math.sin(u * Math.PI) * 0.8 * A.spirit; f.add(376 + (h2(i, 82) - 0.5) * 90, 80 + age * 40, a, a * 0.88, a * 0.5); }); } }
      if (A.ease > 0.02) D.particles(t, 0.35, 5, (i, age, u) => { const a = Math.sin(u * Math.PI) * 0.7 * A.ease; f.add(250 + age * 24, 160 - Math.sin(age * 1.4 + i) * 16 - age * 5, a, a * 0.85, a * 0.5); });
    },
  });
})(globalThis.Diorama);
