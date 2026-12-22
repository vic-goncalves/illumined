// 1 Samuel 17. Israel and the Philistines camp on two hills with the valley of Elah between them. For forty days
// Goliath of Gath, over nine feet tall and cased in bronze, calls for a man to fight him. David, sent from his
// father's sheep with bread for his brothers, hears it. He tells Saul of the lion and the bear, puts off the
// king's armour, takes five stones from the brook, and brings the giant down with one of them.
// Its own: size. A bronze man taller than the frame has room for, seen from the ground, with everyone else
// at his knee; terebinth green hills folded to a brook; and a boy who is drawn small until the giant is flat.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, lerp, bayer } = D;
  const placeOf = (n) => (n <= 3 || n === 19 || n === 21 || n === 52 ? 'valley' : n <= 11 || n === 16 || n === 23 || n === 24 ? 'giant' : n <= 20 ? 'home' : n <= 30 ? 'camp' : n <= 39 || n >= 53 ? 'tent' : n === 40 ? 'brook' : 'duel');
  D.PEOPLE.goliath = { skin: [0xc88e6a, 0xa66e4e, 0x7a4c38], hair: [0x2e2220, 0x1c1418], beard: true, wear: 'tunic', cloth: [0xb84c40, 0x8a3034, 0x5c2028] };
  const SKIES = {
    day: { cols: [0x4c8cc8, 0x7cb0d8, 0xb4d0dc, 0xdce0d0, 0xf0e8cc], amb: [1.06, 1.02, 0.94] },
    glare: { cols: [0x7898b4, 0xa8b8bc, 0xd8ccac, 0xf0d498, 0xf8e0a4], amb: [1.04, 0.96, 0.84] },
    evening: { cols: [0x3c4078, 0x74588c, 0xc47880, 0xf0a070, 0xfcc484], amb: [0.88, 0.74, 0.74] },
    dawn: { cols: [0x5c7cb0, 0x98a8c4, 0xdcc0b8, 0xf8d4a8, 0xffe4b4], amb: [0.98, 0.9, 0.88] },
    tent: { cols: [0x342030, 0x342030, 0x342030, 0x342030, 0x342030], amb: [0.74, 0.62, 0.62] },
    clear: { cols: [0x3c84cc, 0x6cacdc, 0xa8d0e0, 0xd8e4d4, 0xf0ecc8], amb: [1.1, 1.06, 0.96] },
  };
  const skyOf = (n, v) => { const w = placeOf(n); return w === 'tent' ? 'tent' : n === 16 ? (Math.floor(v / 2) % 2 ? 'evening' : 'dawn') : w === 'giant' ? 'glare' : n >= 17 && n <= 18 ? 'evening' : n === 20 ? 'dawn' : w === 'duel' || w === 'brook' || n === 52 ? 'clear' : 'day'; };

  // ================================================================ the giant
  // o: a (radians he has toppled), hand, dir, spear, bareheaded; k: how many pixels to one of his
  function drawGiant(P, x, y, k, o) {
    const T = P.as('goliath'), a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), q = a ? k + 2 : k, dir = o.dir || -1;
    if (!a && T.shadow) T.shadow(x, y, 5 * k, 26 * k);
    const S = D.shapes({ put(px, py, c) { if (typeof c === 'function') c = c(px, py); const dx = (Math.round(px) - x) * k, dy = (Math.round(py) - y) * k, X = Math.round(x + dx * ca - dy * sa), Y = Math.round(y + dx * sa + dy * ca) - k + 1; for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) T.put(X + i, Y + j, c); }, glow() {} });
    const at = (dx, dy, c) => S.put(x + dir * dx, y + dy, c), hand = o.hand || [6, -13];
    if (o.spear !== false && !a) { for (let j = 3; j > -39; j--) { at(hand[0] + 1, j, j % 6 === 0 ? 0xc89868 : 0x7c5438); } for (const [dx, dy] of [[1, -40], [0, -41], [1, -41], [2, -41], [0, -42], [1, -42], [2, -42], [1, -43], [1, -44]]) at(hand[0] + dx, dy, dx < 1 ? 0xe4e8ec : 0x9ca4b0); }
    D.person(S, x, y, { who: 'goliath', dir, hand, blink: o.blink, look: o.look || 'down', smile: o.smile });
    // a coat of bronze scales, greaves, a crested helmet
    for (let dy = -18; dy <= -6; dy++) for (let dx = -3; dx <= 3; dx++) if (!(dx > 0 && dy > -18 && dy < -14 && o.hand)) at(dx, dy, dy === -10 ? 0x6c3428 : (dx + (dy & 1)) % 2 ? (dx > 1 ? 0xf8d080 : 0xd89c48) : dx < -1 ? 0x8c5830 : 0xb87c38);
    for (let dy = -4; dy <= -1; dy++) for (const dx of [-2, -1, 0, 1]) at(dx, dy, dx % 2 ? 0xe0a850 : 0xa06c34);
    if (!o.bare) { for (let dx = -3; dx <= 3; dx++) { at(dx, -27, 0xb87c38); at(dx, -28, dx > 0 ? 0xf8d080 : 0xd89c48); at(dx, -29, dx > 0 ? 0xffe4a0 : 0xd89c48); } for (let dy = -26; dy <= -22; dy++) at(-3, dy, 0xa06c34); for (let dx = -4; dx <= 2; dx++) { at(dx, -30, 0xc83c34); at(dx - 1, -31, 0xe05840); } }
    for (let i = 0; i < 12; i++) at(-4, -18 + i, i < 2 ? 0xe4e8ec : 0xb87c38); // the bronze javelin between his shoulders
  }
  const PHIL = [[0xf0dcb8, 0xb85040, 0x6c2c30], [0xd8a45c, 0xa46c3c, 0x6c4430]], ISR = [[0xb0c4d8, 0x7c98b4, 0x546c88], [0xe8d8b4, 0xbca47c, 0x847050], [0xa8bc88, 0x809864, 0x586c48]];
  const soldier = (i, phil) => ({ who: phil ? 'lamech' : D.FOLK[[0, 2, 4, 6, 8, 10, 12, 14][i % 8]], cloth: phil ? PHIL[i % 2] : ISR[i % 3], hold: 'staff', turban: phil ? [0xd05040, 0xf0c070] : null });

  // ================================================================ two hills and the valley between (17:1-3, 19, 21, 52)
  const slope = (x) => (x < 236 ? 88 + Math.pow(x / 236, 1.5) * 108 : 88 + Math.pow((480 - x) / 244, 1.5) * 108);
  function paintValley(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 70 + Math.sin(x / 50) * 8 + vnoise(x / 20, 0, 3501) * 14, cols: [0xa8c0c4, 0x90a8b0, 0x788e9c, 0x647888], foot: 0xc4d0c8, grain: 24, light: -1, seed: 3502 });
    D.paintLand(L, { top: 0, line: (x) => slope(clamp(x - 40, 0, 480)), seed: 3503, cols: [0xb8bc80, 0xa4ac6c, 0x8c985c, 0x74844e, 0x607042], marks: [['stone', 5, [0xf0e8d0, 0xb8b098, 0x787464]], ['grass', 9, [0xc4cc88, 0x88985c, 0x586840]]],
      over: (x, wy) => { const c = 278 + Math.sin(wy / 16) * 20, w = (wy - 180) * 0.16 + 3; return wy > 190 && Math.abs(x - c) < w ? (Math.abs(x - c) > w - 2 ? 0xe4dcc0 : (x + wy * 3) % 13 < 2 ? 0xc4e4e8 : 0x5c98ac) : null; } });
    return L;
  }
  function valley(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 240, 24, { r: 11, halo: 80 });
    f.layer(A.valley, 1, { x: -40 });
    for (const [i, x] of [14, 60, 112, 380, 430, 474].entries()) D.place(f, A.tents[i < 3 ? 0 : 1], x, Math.round(slope(x)) + 6);
    for (const [L, x] of A.oaks) D.place(f, L, x, Math.round(slope(x)) + 26);
    const chase = n === 52, P = f.at(1);
    for (let i = 0; i < 76; i++) {
      const phil = i % 2, j = i >> 1, r = j % 3; let x = phil ? 470 - (j / 38) * 176 : 10 + (j / 38) * 176, y = slope(clamp(x, 0, 480)) + 16 + r * 13;
      if (n === 1 && !phil) continue;
      if (n === 21 || n === 19) { x += (phil ? -1 : 1) * 24 * s.track('array', 1, 3); y = slope(clamp(x, 0, 480)) + 18 + r * 13; }
      if (chase) { const run = s.p('17:52', 6); x = phil ? lerp(x, x + 160, run) : lerp(x, 210 + (j / 38) * 230, run); y = slope(clamp(x, 0, 480)) + 16 + r * 13; if (x > 490) continue; }
      D.person(P, Math.round(x), Math.round(y), { ...soldier(i >> 1, phil), figure: 'crowd', dir: phil ? (chase ? 1 : -1) : 1, pose: chase ? 'walk' : 'stand', frame: t * 7 + i, blink: true, hand: chase && !phil && j % 3 === 0 ? [6, -19] : null });
    }
    if (n >= 2 && n <= 3) D.drawCast(f, s, A.mem, { king: { person: 'saul', x: 96, y: 170, scale: 2, dir: 1, hold: 'staff', turban: [0xf0c050, 0xc08c34] } }, { king: 60 });
    if (n === 3) { const w = s.p('17:3', 3); for (let i = 0; i < 40 * w; i++) f.light(240, 214, 3, 0.02, 1); drawGiant(f.at(1, { reveal: w }), 262, 214, 2, { hand: [6, -13] }); }
  }

  // ================================================================ at the giant's feet (17:4-11, 16, 23-24)
  function paintField(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 152 + Math.sin(x / 70) * 14 - Math.max(0, x - 380) * 0.24 + vnoise(x / 22, 0, 3510) * 12, cols: [0xb0ac80, 0x98986c, 0x7c805c, 0x646c50], foot: 0xc8c090, grain: 26, light: 1, seed: 3511 });
    D.paintLand(L, { top: 0, line: 194, seed: 3512, cols: [0xc8bc80, 0xb0a868, 0x949054, 0x7c7c48, 0x64683c], marks: [['grass', 16, [0xe0d08c, 0x98985c, 0x605c38]], ['stone', 7, [0xf0e8d0, 0xb0a890, 0x6c6858]]] });
    return L;
  }
  function giant(f, s, A, t, v, n) {
    f.camera(0); const e = skyOf(n, v) === 'evening'; D.shine(f, e ? 60 : n === 16 ? 420 : 96, s.track('gsun', e || n === 16 ? 130 : 40, 1.5), { r: 14, halo: 110, veil: 0.2 });
    f.layer(A.field, 1, { x: -40 });
    const P = f.at(1), x = n === 4 ? Math.round(lerp(420, 330, s.track('walkin', v > 0.1 ? 1 : 0, 3))) : n === 23 ? Math.round(lerp(400, 320, s.track('walkin2', v > 0.1 ? 1 : 0, 3))) : 326;
    for (let i = 0; i < 16; i++) D.person(P, 300 + i * 12, 200 - (i % 2) * 4, { ...soldier(i, 1), figure: 'crowd', dir: -1, blink: true });
    const hand = { 4: [6, -13], 5: [5, -14], 6: [6, -11], 7: [8, -15], 8: [9, -18], 9: [9, -13], 10: [8, -21], 11: [6, -13], 16: [7, -14], 23: [9, -17], 24: [8, -20] }[n];
    drawGiant(P, x, 252, 6, { hand, look: n === 10 || n === 8 ? 'ahead' : 'down', smile: n === 9 || n === 24 });
    if (n === 5 || n === 6) { const u = (v * 0.35) % 1; f.light(x - 20, 252 - (n === 5 ? 90 + u * 60 : 20), 50, 1, 1); } if (n === 7) f.light(x - 54, 20, 60, 1.2, 1);
    // the man who bears his shield (17:7)
    if (n >= 7) { const sx = x - 78; D.person(D.scaled(P, sx, 258, 3), sx, 258, { ...soldier(1, 1), figure: 'bearer', dir: -1, hand: [6, -12], hold: null }); P.ellipse(sx - 20, 220, 17, 26, 0x8c5830); P.ellipse(sx - 21, 219, 14, 23, 0xd89c48); P.ellipse(sx - 21, 219, 5, 8, 0xffe4a0); }
    const fear = n === 11 || n === 24, u = fear ? 1 : 0;
    D.drawCrowd(f, s, A.mem, 'line', 13, (i) => ({ ...soldier(i, 0), x: Math.round((n >= 7 ? 12 : 22) + (i % 7) * 26 + Math.floor(i / 7) * 13 - u * (n === 24 ? 60 : 16)), y: 224 + Math.floor(i / 7) * 22, scale: 2, dir: n === 24 ? -1 : 1, look: 'up', hold: fear ? null : 'staff', hand: fear && i % 2 ? [4, -19] : null, pose: n === 11 && i % 4 === 0 ? 'kneel' : 'stand' }), { dur: 2 });
    if (n === 23) D.drawCast(f, s, A.mem, { gdavid: { person: 'david', x: 196, y: 262, scale: 3, dir: 1, look: 'up' } }, { gdavid: 150 });
    if (n === 11) D.drawCast(f, s, A.mem, { gsaul: { person: 'saul', x: 150, y: 262, scale: 3, dir: 1, look: 'down', turban: [0xf0c050, 0xc08c34] } }, { gsaul: 150 });
  }

  // ================================================================ Jesse's house at Beth-lehem (17:12-15, 17-18, 20)
  function paintHome(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 88 + Math.sin(x / 80) * 16 + vnoise(x / 24, 0, 3520) * 12, cols: [0xb4b498, 0x9a9e88, 0x808878, 0x6a746c], foot: 0xd0ccac, grain: 26, light: -1, seed: 3521 });
    D.paintLand(L, { top: 0, line: (x) => 148 - Math.max(0, 210 - x) * 0.16, seed: 3522, cols: [0xc0bc88, 0xa8ac70, 0x90985c, 0x78844e, 0x647040], marks: [['grass', 13, [0xccd090, 0x8c9c5c, 0x5c6c40]], ['stone', 3, [0xf0e8d4, 0xb8b0a0, 0x787468]]], over: (x, wy) => (Math.floor((wy + x * 0.05) / 26) % 2 === 0 && (wy + x * 0.05) % 26 < 5 && wy < 214 ? ((x + wy) % 9 < 1 ? 0x7c7464 : 0xd0c4a8) : null) });
    D.paintHouse(L, 40, 208, { w: 116, h: 74, side: 30, cols: [0xf4e4c0, 0xdcc49c, 0xb09474, 0x7c6450], door: 62, doorH: 38, windows: [[24, 26], [92, 26]] });
    return L;
  }
  function home(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, n === 20 ? 420 : n >= 17 ? 390 : 330, n >= 17 ? 84 : 30, { r: 12, halo: 90 });
    f.layer(A.home, 1, { x: -40 });
    D.place(f, A.olive, 414, 190);
    for (let i = 0; i < 9; i++) { const x = 262 + (i * 53) % 190, y = 186 + (i * 29) % 70, S = D.scaled(f.at(1), x, y, 2); D.creature(S, 'sheep', x, y, { dir: i % 2 ? 1 : -1, pose: (t * 0.2 + i * 0.4) % 2 < 1.3 ? 'graze' : undefined }); }
    const cast = {}, son = (p, x, y, o) => ({ person: p, x, y, scale: 3, ...o });
    if (n !== 15) cast.jesse = { person: 'terah', old: true, cloth: [0xc8a878, 0xa08050, 0x705838], x: 148, y: 240, scale: 3, dir: 1, hand: n === 17 ? [9, -11] : n === 18 ? [8, -16] : null };
    if (n === 12 || n === 13) for (const [i, p] of ['nahor', 'japheth', 'son'].entries()) cast[`b${i}`] = son(p, n === 13 && v > 1.5 ? 540 : 196 + i * 34, 236 + (i % 2) * 12, { dir: 1, hold: 'staff' });
    cast.david = son('david', n === 12 ? 352 : n === 13 ? 352 : n === 14 ? 330 : n === 15 ? 300 : n === 20 ? (v > 1.5 ? 470 : 220) : 200, 246, { dir: n >= 17 && n <= 18 ? -1 : n === 20 ? 1 : n === 12 || n === 13 ? -1 : 1, hold: n === 17 || n === 18 ? 'sack' : n === 20 ? 'sack' : 'staff', hand: n === 17 ? [6, -10] : null });
    if (n === 20) cast.keeper = son('jubal', 320, 232, { dir: -1, hold: 'staff', hand: [5, -18] });
    D.drawCast(f, s, A.mem, cast, { jesse: 148, b0: 196, b1: 230, b2: 264, david: 352, keeper: 340 }, { walk: () => ({ pace: 60, max: 4 }) });
  }

  // ================================================================ behind Israel's line (17:22, 25-30)
  function paintCamp(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 96 - Math.max(0, x - 300) * 0.18 + Math.sin(x / 40) * 6 + vnoise(x / 18, 0, 3530) * 12, cols: [0xa8b890, 0x8c9e78, 0x708464, 0x5a6e54], foot: 0xc4c89c, grain: 22, light: 1, seed: 3531 });
    D.paintLand(L, { top: 0, line: 132, seed: 3532, cols: [0xc8b88c, 0xbca878, 0xac9668, 0x98845a, 0x82704c], marks: [['stone', 6, [0xe8dcbc, 0x988468, 0x605444]], ['grass', 4, [0xb0b478, 0x787c50, 0x505438]]] });
    return L;
  }
  function camp(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 380, 26, { r: 11, halo: 70 });
    f.layer(A.camp, 1, { x: -40 });
    for (const [i, x] of [30, 128, 226, 330, 440].entries()) D.place(f, A.bigTents[i % 2], x, 160 + (i % 2) * 8);
    const P = f.at(1);
    // wagons and sacks of the baggage, where David leaves his load (17:22)
    P.rect(388, 208, 62, 16, 0x8c6040); P.rect(388, 208, 62, 3, 0xc09060); for (const x of [400, 438]) { P.ellipse(x, 228, 11, 11, 0x5c3c2c); P.ellipse(x, 228, 8, 8, 0xa87c54); P.ellipse(x, 228, 2, 2, 0x3c2820); } for (let i = 0; i < 4; i++) P.ellipse(398 + i * 14, 202, 8, 8, i % 2 ? 0xd8c090 : 0xc0a474);
    const turned = n === 30;
    D.drawCrowd(f, s, A.mem, 'host', 12, (i) => { const near = i < 7, g = turned ? 300 : 214; return { ...soldier(i, 0), x: near ? g + (i < 4 ? -1 : 1) * (44 + (i % 4) * 25) : 30 + (i - 7) * 74, y: near ? 226 + (i % 3) * 10 : 188 + (i % 2) * 6, scale: near ? 3 : 2, dir: near ? (i < 4 ? 1 : -1) : i % 2 ? 1 : -1, hand: n === 25 && i % 3 === 0 ? [8, -17] : n === 27 && i % 2 ? [7, -13] : null, pose: !near && i % 2 ? 'sit' : 'stand' }; });
    const cast = { david: { person: 'david', x: n === 22 ? (v > 1.6 ? 230 : 360) : turned ? 300 : 214, y: 250, scale: 3, dir: n === 28 || n === 29 ? 1 : n === 26 ? 1 : -1, hand: { 22: null, 26: [9, -15], 29: [7, -14], 30: [8, -12] }[n] || null, look: n === 25 ? 'up' : 'ahead' } };
    if (n === 28 || n === 29) cast.eliab = { person: 'nahor', x: 262, y: 254, scale: 3, dir: -1, hand: n === 28 ? [9, -17] : null, turban: [0xc8a060, 0x8c6c40] };
    D.drawCast(f, s, A.mem, cast, { david: 360, eliab: 360 }, { walk: () => ({ pace: 80, max: 3 }) });
  }

  // ================================================================ Saul's tent (17:31-39, 53-58)
  function paintTentIn(k) {
    const L = k.layer(480, 270);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const sag = Math.abs(Math.sin((x / 480) * Math.PI * 2)) * 16;
      if (y > 208) { L.put(x, y, (Math.abs(x - 240) < 180 && y > 218 && y < 262) ? ((Math.floor(x / 12) + Math.floor(y / 6)) % 2 ? 0x8c3c40 : y < 222 || y > 258 ? 0xe0b468 : 0x6c2c3c) : mixc(0xb0946c, 0x806648, (y - 208) / 62)); continue; }
      const fold = Math.sin((x - 240) / 13 + (y - 60) * (x - 240) / 9000), stripe = Math.floor((x + 600 + (x - 240) * (y - 100) / 500) / 34) % 2;
      L.put(x, y, y < 34 + sag ? mixc(0x8c4c40, 0x4c2834, (34 + sag - y) / 60) : mixc(stripe ? 0xe0b884 : 0xb05c48, stripe ? 0x9c7050 : 0x6c3038, clamp(0.4 + fold * 0.3 + Math.abs(x - 240) / 600 + (bayer(x, y) - 0.5) * 0.14, 0, 1)));
    }
    for (const x of [126, 354]) { L.rect(x, 26, 6, 184, 0x7c5438); L.rect(x, 26, 2, 184, 0xb88458); }
    L.rect(376, 156, 60, 54, 0x7c5038); L.rect(376, 156, 60, 4, 0xe0a848); L.rect(380, 104, 52, 54, 0x9c3c44); L.rect(376, 100, 6, 60, 0xc08848); L.rect(430, 100, 6, 60, 0xc08848); L.rect(376, 98, 60, 5, 0xe0a848); // his seat
    return L;
  }
  const BEAR = ['...............kk..', '..kkkkkkkkkk..kkkk.', '.kkkkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkkkk..', 'kkkkkkkkkkkkkkk....', '.kkkkkkkkkkkkkk....', '.kkk.kkk..kkk.kk...', '.kk...kk..kk...kk..'];
  function tent(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f); f.layer(A.inside, 1);
    const P = f.at(1), late = n >= 53;
    for (const x of [96, 330]) { P.rect(x - 1, 164, 3, 46, 0x9c7040); P.ellipse(x, 163, 8, 3, 0xd8a050); D.fire(P.as('lamp'), t + x, x, 162, 3, 12, 1); f.light(x, 150, 170, 0.8, 1); }
    // the lion and the bear, shadows on the cloth as he tells it (17:34-36)
    const tale = s.track('tale', n >= 34 && n <= 36 ? 1 : 0, 1.6);
    if (tale > 0.02) { const V = f.at(1, { reveal: tale * 0.9, shadow: false }).as('vision'), dark = { m: 0x3c1c28, a: 0x3c1c28, b: 0x3c1c28, c: 0x3c1c28, e: 0xffc060, k: 0x3c1c28 }, lunge = n === 35 ? Math.sin(t * 4) * 5 : n === 34 ? -Math.min(1, v / 3) * 20 : 0;
      if (n !== 36) { const S = D.scaled(V, 250, 150, 5); S.sprite(D.SPRITES.lion.frames[0], 262 + Math.round(lunge / 5), 140, dark, true); } else for (const [x, sp, w] of [[214, D.SPRITES.lion.rest || D.SPRITES.lion.frames[0], 4], [300, BEAR, 4]]) { const S = D.scaled(V, x, 150, w); S.sprite(sp, x - 8, 150 - sp.length, dark); }
      const bx = n === 36 ? 150 : 196, S = D.scaled(V, bx, 152, 4), o = [0x3c1c28, 0x3c1c28, 0x3c1c28]; D.PEOPLE.shade = { skin: o, hair: o, wear: 'tunic', cloth: o }; D.person(S, bx, 152, { who: 'shade', figure: 'vision', dir: 1, hold: n === 36 ? 'staff' : 'hammer', hand: n === 35 ? (Math.sin(t * 4) > 0 ? [6, -24] : [10, -15]) : [7, -17], blink: true }); }
    const armed = s.track('armour', n === 38 || (n === 39 && v < 2) ? 1 : 0, 1.2), sx = n === 38 ? 268 : 352, cast = {};
    if (n !== 53 && n !== 54) cast.saul = { x: n >= 31 && n <= 37 ? 404 : n === 38 ? 278 : 372, y: n <= 37 ? 226 : 240, scale: 4, dir: -1, pose: n <= 37 ? 'sit' : 'stand', turban: [0xf0c050, 0xc08c34], hand: { 33: [8, -15], 37: [7, -19], 38: [9, -14], 55: [9, -13], 58: [8, -10] }[n] || null };
    if (n < 55 || n >= 57) cast.david = { x: n === 31 ? 196 : n === 38 || n === 39 ? 206 : late ? 214 : 210, y: 244, scale: 3, dir: 1, look: n === 38 ? 'ahead' : 'up', hand: { 32: [8, -15], 34: [8, -17], 35: [9, -19], 36: [9, -14], 37: [5, -21], 39: v < 2 ? null : [7, -9], 58: [5, -11] }[n] || null };
    if (n === 31) cast.guard = { person: 'cainan', x: 150, y: 238, scale: 4, dir: 1, hold: 'staff', hand: [7, -14] };
    if (n === 53) for (const [i, w] of ['nahor', 'lot', 'son'].entries()) cast[`carry${i}`] = { person: w, x: 262 + i * 44, y: 234 + (i % 2) * 10, scale: 3, dir: -1, hold: 'sack', hand: [5, -14] };
    if (n === 54) Object.assign(cast.david, { pose: 'kneel', x: 236, hand: [8, -6], look: 'down' });
    if (n >= 55) cast.abner = { person: 'jared', cloth: ISR[0], turban: [0xc8d0d8, 0x7c8c9c], x: n === 57 || n === 58 ? 140 : 262, y: 244, scale: 4, dir: n >= 57 ? 1 : 1, hand: n === 57 ? [9, -13] : n === 56 ? [2, -10] : null, hold: n === 55 ? 'staff' : null };
    const at = D.drawCast(f, s, A.mem, cast, { saul: 404, david: 90, guard: 90, abner: 262, carry0: 420, carry1: 440, carry2: 455 }, { walk: () => ({ pace: 60, max: 3 }) }), d = at.david;
    if (d && armed > 0.05) { const S = D.scaled(f.at(1, { reveal: armed }), d.x, 244, 3).as('armour'), x = Math.round(d.x); S.rect(x - 5, -18 + 244, 10, 15, (px, py) => ((px + py) % 2 ? 0xe0b058 : 0xa87438)); S.rect(x - 5, 244 - 30, 9, 6, 0xd8a04c); S.rect(x - 5, 244 - 24, 9, 1, 0x8c5c30); S.rect(x + 6, 244 - 13, 1, 15, 0xd8e0e8); S.rect(x + 4, 244 - 13, 5, 1, 0xc08c40); }
    if (n === 39 && v > 1.6) { P.ellipse(258, 252, 16, 5, 0xa87438); P.ellipse(256, 250, 12, 3, 0xe0b058); P.ellipse(280, 250, 8, 6, 0xd8a04c); P.line(236, 258, 296, 260, 0xd8e0e8, 2); }
    if (n === 54) f.light(290, 236, 90, 0.8, 1);
    if (n === 53 || n === 54) { P.as('plunder').ellipse(286, 246, 26, 9, 0x8c5830); P.ellipse(282, 240, 22, 11, 0xd89c48); P.ellipse(282, 240, 8, 4, 0xffe4a0); P.rect(306, 214, 20, 26, (x, y) => ((x + y) % 4 < 2 ? 0xe0a850 : 0xa06c34)); P.line(250, 252, 330, 198, 0x7c5438, 3); P.line(326, 200, 340, 192, 0xe4e8ec, 4); }
    if (n === 57 || n === 58) if (d) { P.rect(d.x + 20, 208, 3, 36, 0xd8e0e8); P.rect(d.x + 16, 208, 11, 2, 0xc08c40); } // the giant's sword in his hand
  }

  // ================================================================ the brook, close (17:40)
  function paintBrook(k) {
    const L = k.layer(480, 270);
    D.paintLand(L, { top: 0, line: 60, seed: 3540, cols: [0xa8b474, 0x98a868, 0x889a5c, 0x788c50, 0x687c46], marks: [['grass', 20, [0xc4d08c, 0x809454, 0x506438]]] });
    D.paintRange(L, { ridge: (x) => 34 + Math.abs(x - 240) * -0.08 + vnoise(x / 26, 0, 3541) * 12, cols: [0xb8c088, 0x9cac74, 0x809464, 0x688054], foot: 0xa8b478, grain: 30, light: -1, seed: 3542 });
    D.paintLand(L, { top: 0, line: 64, seed: 3540, cols: [0xa8b474, 0x98a868, 0x889a5c, 0x788c50, 0x687c46], marks: [['grass', 20, [0xc4d08c, 0x809454, 0x506438]]] });
    for (let y = 150; y < 270; y++) for (let x = 0; x < 480; x++) { const top = 164 + Math.sin(x / 50) * 9; if (y < top) continue; L.put(x, y, y < top + 7 ? 0xd8c8a0 : mixc(0x64a8b4, 0x2c6c8c, clamp((y - top) / 90 + (bayer(x, y) - 0.5) * 0.2, 0, 1))); }
    for (let i = 0; i < 260; i++) { const y = 176 + h2(i, 81) * 90, x = h2(i, 82) * 480, r = 3 + (y - 170) / 12 * (0.6 + h2(i, 83) * 0.6), c = [0xc8bcac, 0x9c948c, 0xe0d4bc, 0x7c7c80][i % 4]; L.ellipse(x, y, r, r * 0.6, mixc(c, 0x3c7c98, 0.42)); L.ellipse(x - r * 0.2, y - r * 0.2, r * 0.6, r * 0.3, mixc(c, 0x9cd4dc, 0.35)); }
    return L;
  }
  const STONES = [[196, 214], [232, 226], [270, 216], [304, 230], [250, 240]];
  function brook(f, s, A, t, v) {
    f.camera(0); D.shine(f, 90, 20, { r: 10, halo: 70 }); f.layer(A.brook, 1);
    const P = f.at(1), got = Math.min(5, Math.floor(v / 0.75));
    for (let i = 0; i < 40; i++) { const y = 182 + h2(i, 84) * 82, x = (h2(i, 85) * 520 + t * (8 + (y - 170) / 6)) % 520 - 20; P.rect(x, y, 6 + (i % 5) * 2, 1, 0xc4ecf0); }
    for (const [i, [x, y]] of STONES.entries()) if (i >= got) { P.as('stones').ellipse(x, y, 8, 6, 0xb8b0a8); P.ellipse(x - 2, y - 2, 5, 3, 0xfcf8ec); }
    D.drawCast(f, s, A.mem, { bdavid: { person: 'david', x: 196, y: 206, scale: 5, dir: 1, pose: 'kneel', look: 'down', hand: [8 + Math.round(Math.sin(v * 4) * 2), -3] } }, { bdavid: 196 });
    P.line(120, 214, 150, 96, 0x7c5438, 4); P.line(150, 96, 162, 98, 0x7c5438, 4); P.ellipse(170, 184, 11, 10, 0x9c6c44); P.ellipse(168, 181, 7, 5, 0xc89464); P.line(168, 176, 200, 140, 0x7c5438, 2);
    for (let i = 0; i < got; i++) P.ellipse(162 + i * 4, 176 - (i % 2) * 2, 3, 2, 0xe8e0d0);
  }

  // ================================================================ the valley floor (17:41-51)
  function paintDuel(k) {
    const L = k.layer(620, 270);
    for (const [sgn, seed] of [[-1, 3550], [1, 3551]]) D.paintRange(L, { ridge: (x) => (sgn < 0 ? 84 + x * 0.24 : 84 + (620 - x) * 0.24) + vnoise(x / 24, 0, seed) * 12, cols: [0xb8c484, 0x9cac6c, 0x80945c, 0x68804e], foot: 0xc8cc90, grain: 34, light: -sgn, seed });
    D.paintLand(L, { top: 0, line: (x) => 172 + Math.sin(x / 70) * 3, seed: 3552, cols: [0xd0cc88, 0xbcbc74, 0xa4a864, 0x8c9456, 0x748048], marks: [['grass', 15, [0xdcdc98, 0x98a060, 0x60703e]], ['stone', 5, [0xf4ecd8, 0xb8b09c, 0x74705c]]] });
    // both hosts watching from their hills
    for (let i = 0; i < 330; i++) { const phil = i % 2, u = h2(i, 86) ** 0.8, x = phil ? 620 - u * 220 : u * 220, base = 84 + (phil ? 620 - x : x) * 0.24, y = Math.round(base + 14 + h2(i, 87) * 36), c = phil ? [0xb85040, 0xd8a45c] : [0x7c98b4, 0xe0d0ac]; L.rect(x, y - 5, 3, 5, c[i % 4 > 1 ? 1 : 0]); L.rect(x, y - 7, 2, 2, phil ? 0x7c3028 : 0x5c4030); if (i % 5 < 2) L.line(x + 4, y, x + 4, y - 11, 0x5c4c3c, 1); }
    return L;
  }
  function duel(f, s, A, t, v, n) {
    const down = n > 49 || (n === 49 && v > 2.4), fall = s.track('fall', down ? 1 : 0, 1.1), quake = n === 49 && v > 3.4 && v < 4 ? Math.round(Math.sin(t * 50) * 2) : 0;
    f.camera(s.track('dcam', n >= 50 ? -30 : n <= 41 ? 24 : 0, 3) + quake); D.shine(f, 240, 22, { r: 12, halo: 90 });
    f.layer(A.duel, 1, { x: -70 });
    const P = f.at(1), gx = n === 41 ? Math.round(lerp(430, 372, s.track('come', v > 0.1 ? 1 : 0, 3))) : n >= 48 ? 344 : 366;
    const cast = {}, gone = n >= 50;
    if (n <= 47) cast.bearer = { person: 'lamech', cloth: PHIL[0], turban: [0xd05040, 0xf0c070], x: gx - 74, y: 238, scale: 3, dir: -1, hand: [6, -12] };
    else if (n <= 49) cast.bearer = { person: 'lamech', cloth: PHIL[0], turban: [0xd05040, 0xf0c070], x: 460, y: 238, scale: 3, dir: 1 };
    const dx = n === 48 ? 130 : n === 49 ? 140 : n === 50 ? 150 : n === 51 ? 196 : 84, whirl = n === 48 || (n === 49 && v < 1.5), flat = [0, 0];
    cast.david = { x: dx, y: n === 51 ? 226 : 244, scale: 3, z: 9999, dir: 1, look: n >= 50 ? 'down' : 'up', hold: n <= 43 ? 'staff' : null, hand: whirl ? [2, -26] : n === 49 ? [9, -14] : { 42: null, 45: [8, -17], 46: [9, -20], 47: [4, -23], 51: v < 2 ? [4, -26] : [8, -8] }[n] || null };
    drawGiant(P, Math.round(gx + fall * 10), 250 - Math.round(Math.sin(fall * Math.PI / 2) * 10), 5, { a: -fall * Math.PI / 2, blink: down, hand: { 42: [7, -10], 43: [9, -17], 44: [9, -20], 48: [9, -14] }[n] || [6, -13], smile: n === 42, spear: true, bare: n === 51 });
    const at = D.drawCast(f, s, A.mem, cast, { bearer: 330, david: 60 }, { walk: () => ({ pace: 60, max: 2 }), wind: 1 });
    if (at.bearer && n <= 47) { const x = Math.round(at.bearer.x) - 20; P.ellipse(x, 204, 15, 24, 0x8c5830); P.ellipse(x - 1, 203, 12, 21, 0xd89c48); P.ellipse(x - 1, 203, 4, 7, 0xffe4a0); }
    const d = at.david;
    if (whirl && d) { const a = t * 15, hx = d.x + 8, hy = 244 - 78, S = P.as('sling'); S.line(hx, hy, hx + Math.cos(a) * 30, hy - 8 + Math.sin(a) * 9, 0x6c4430, 2); S.ellipse(hx + Math.cos(a) * 30, hy - 8 + Math.sin(a) * 9, 3, 3, 0xf4ecd8); for (let j = 1; j < 9; j++) S.put(hx + Math.cos(a - j * 0.22) * 30, hy - 8 + Math.sin(a - j * 0.22) * 9, 0xe8dcc0); }
    if (n === 49 && v >= 1.5 && v < 2.2) { const u = (v - 1.5) / 0.6, x = lerp(170, gx - 12, u), y = lerp(166, 122, u), S = P.as('stone'); S.ellipse(x, y, 3, 3, 0xfffaf0); for (let j = 1; j < 14; j++) S.put(x - j * 2, y + j * 0.4, 0xf4ecd8); }
    if (n === 51 && d) { const S = P.as('sword'), up = v < 2; if (up) { S.line(d.x + 14, 226 - 78, d.x + 30, 226 - 136, 0xe8f0f4, 4); S.line(d.x + 8, 226 - 82, d.x + 22, 226 - 77, 0xd8a040, 3); } else S.line(d.x + 26, 226 - 24, d.x + 34, 226 + 22, 0xe8f0f4, 4); f.light(d.x + 26, 110, 60, 0.7, 1); }
    if (n >= 45 && n <= 47) f.light(84, 200, 90, 0.6, 1);
    A.thud = n === 49 && v > 3.3 ? v - 3.3 : 0;
  }

  D.scene({
    id: 'goliath',
    textArea: 'top',
    verses: {
      '17:1': 'The valley of Elah between two hills. The Philistines gather in arms on the far one.',
      '17:2': 'Saul and the men of Israel draw up on the near hill.',
      '17:3': 'Two armies on two mountains, and the valley between; down by the brook one huge figure steps out.',
      '17:4': 'Goliath of Gath, six cubits and a span, walks out until he fills the sky.',
      '17:5': 'Light slides over his bronze helmet and his coat of mail, five thousand shekels’ weight.',
      '17:6': 'Bronze on his shins, and a bronze javelin between his shoulders.',
      '17:7': 'His spear is like a weaver’s beam, its iron head catching the sun, and a man goes before him with his shield.',
      '17:8': 'He shouts at the ranks of Israel: why have you come out? Choose a man, and let him come down to me.',
      '17:9': 'If he kills me, we will be your servants; if I kill him, you shall serve us.',
      '17:10': 'He throws up his hand: I defy the armies of Israel this day!',
      '17:11': 'Saul stands with his head down, and all Israel shrinks back afraid.',
      '17:12': 'Beth-lehem: old Jesse at his door with his sons, and the youngest out among the sheep.',
      '17:13': 'The three eldest take their spears and go off to follow Saul.',
      '17:14': 'David is the youngest; he is left with the flock.',
      '17:15': 'He goes back and forth from Saul to feed his father’s sheep.',
      '17:16': 'Morning and evening, forty days, the Philistine comes out and stands there.',
      '17:17': 'Evening at Jesse’s house: take this parched grain and these ten loaves to your brothers.',
      '17:18': 'And ten cheeses for their captain; see how your brothers are.',
      '17:19': 'In the valley of Elah the two lines face each other.',
      '17:20': 'David leaves the sheep with a keeper and sets out at first light with his load.',
      '17:21': 'Army against army, they come down their hills toward each other.',
      '17:22': 'David leaves his sacks at the wagons and runs to find his brothers.',
      '17:23': 'As he talks with them the giant comes out again, and David hears him.',
      '17:24': 'The men of Israel turn and run.',
      '17:25': 'The soldiers crowd round, all talking: the king will make rich the man who kills him.',
      '17:26': 'David asks them: who is this Philistine, that he should defy the armies of the living God?',
      '17:27': 'They tell him again what will be done for that man.',
      '17:28': 'Eliab his brother is furious: with whom have you left those few sheep? I know your pride.',
      '17:29': 'What have I done now? David says. Is there not a cause?',
      '17:30': 'He turns to others and asks the same thing.',
      '17:31': 'A guard brings him into Saul’s tent.',
      '17:32': 'Let no man’s heart fail; your servant will go and fight with this Philistine.',
      '17:33': 'Saul shakes his head from his seat: you are only a youth, and he has been a man of war from his youth.',
      '17:34': 'David tells of his father’s sheep, and the lion rises as a shadow on the tent cloth.',
      '17:35': 'I went after him and struck him, and took the lamb from his mouth.',
      '17:36': 'Lion and bear lie down before the shepherd’s shadow: this Philistine shall be as one of them.',
      '17:37': 'The LORD who delivered me from the lion and the bear will deliver me now. Go, says Saul, and the LORD be with you.',
      '17:38': 'Saul gets up and puts his own armour on the boy, helmet, mail and sword.',
      '17:39': 'David can hardly move in it. I cannot go with these; he lays them on the floor.',
      '17:40': 'He kneels at the brook and chooses five smooth stones, one by one, for his shepherd’s bag.',
      '17:41': 'The Philistine comes on, his shield-bearer in front of him.',
      '17:42': 'He looks down at David, only a youth, ruddy and fair, and laughs.',
      '17:43': 'Am I a dog, that you come to me with sticks? And he curses David by his gods.',
      '17:44': 'Come here, and I will give your flesh to the birds of the air.',
      '17:45': 'David answers: you come with sword and spear and shield; I come in the name of the LORD of hosts.',
      '17:46': 'This day the LORD will deliver you into my hand, that all the earth may know there is a God in Israel.',
      '17:47': 'The LORD does not save with sword and spear, for the battle is the LORD’s.',
      '17:48': 'The giant moves to meet him, and David runs forward, the sling whirling over his head.',
      '17:49': 'The stone flies, strikes his forehead, and he falls on his face to the earth.',
      '17:50': 'It is quiet. David stands over him, and there is no sword in his hand.',
      '17:51': 'He runs and draws the giant’s own sword to finish it, and the Philistines see that their champion is dead.',
      '17:52': 'Israel and Judah rise with a shout and chase them down the valley to the gates of Ekron.',
      '17:53': 'They come back from the chase with the plunder of the Philistine tents.',
      '17:54': 'The giant’s armour lies in David’s tent.',
      '17:55': 'Saul had asked Abner, as David went out: whose son is this youth?',
      '17:56': 'Abner does not know; find out, says the king.',
      '17:57': 'Now Abner brings David in to Saul, the great sword still in his hand.',
      '17:58': 'Whose son are you, young man? The son of your servant Jesse, of Beth-lehem.',
    },
    setup(k) {
      const mk = (w, h, cols, stripe) => D.paintTent(k, { w, h, poles: 3, cols, stripe });
      return { mem: {}, tents: [mk(36, 18, [0xe0d4b8, 0xb8a888, 0x807058]), mk(36, 18, [0xd87c5c, 0xa85044, 0x6c3034])], bigTents: [mk(92, 46, [0xd8c8a4, 0xac9874, 0x74644c], 0x7c94ac), mk(84, 42, [0xb89c78, 0x8c7458, 0x5c4c3c])],
        oaks: [[D.paintPlant(k, 'oak', 3560, 0.5), 178], [D.paintPlant(k, 'oak', 3561, 0.45), 316]], olive: D.paintPlant(k, 'oak', 3562, 0.9, [0xc8d0a8, 0x98a880, 0x6e8462, 0x4e6650]),
        valley: paintValley(k), field: paintField(k), home: paintHome(k), camp: paintCamp(k), inside: paintTentIn(k), brook: paintBrook(k), duel: paintDuel(k) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n, v), { valley: 110, giant: 190, home: 130, camp: 130, tent: 200, brook: 60, duel: 170 }[where], n === 16 ? 1.4 : 2);
      f.haze = 0.09; f.wash = 0.55; A.thud = 0;
      ({ valley, giant, home, camp, tent, brook, duel })[where](f, s, A, t, v, n);
      A.where = where;
    },
    post(f, s, A) {
      const t = s.now;
      if (A.where === 'giant') D.haze(f, t, 186, 215, 0xf0dca8, 0.3, 0.6);
      if (A.thud) D.particles(t, 0.03, 1.6, (i, age, u) => f.puff(200 + h2(i, 88) * 170, 246 - age * 16, 5 + age * 8, 0.45 * (1 - u) * clamp(2.4 - A.thud, 0, 1), 0xe4d4a0));
    },
  });
})(globalThis.Diorama);
