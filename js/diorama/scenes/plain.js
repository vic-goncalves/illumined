// Luke 6:17-49. A level place after rain, flat as glass, with the whole sky lying in it: and when he says blessed, and woe, each one's
// reflection shows what he will be. A long ochre wall in low sun, where two or three people act a saying and their shadows act it larger.
// A ditch between a fig tree and a thorn. A house cut open to its footings, on rock and on earth, and the flood that finds out which.
// Its own: the water that tells the truth.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const { pick, fill, stone, shade } = D.luke;
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n <= 26 || n === 46 ? 'glass' : n <= 38 ? 'wall' : n <= 45 ? 'trees' : 'footing');
  const own = (key, from, cloth) => { D.PEOPLE[key] = { ...D.PEOPLE[from], cloth }; };
  own('plainPoor', 'jabal', [0xb8a48c, 0x8c7864, 0x5c4c48]); own('plainRich', 'haran', [0xf0a050, 0xb85c40, 0x743440]); own('plainFoe', 'cain', [0xc05048, 0x843440, 0x502438]);
  own('plainFriend', 'gideon', [0x8cc0b0, 0x5c8c88, 0x3c6068]); own('plainWeeper', 'naomi', [0x8490b8, 0x5c648c, 0x3c4464]); own('plainBuilder', 'boaz', [0xe8b870, 0xb08450, 0x74583f]);
  const AU = [0xf4d070, 0xc89038];

  const SKIES = {
    glass: { cols: [0x5c88c0, 0x94acd0, 0xd4bcc8, 0xf8d0b4, 0xffeac0], amb: [1, 0.92, 0.88] },
    blessed: { cols: [0x4c9cc4, 0x8cc8d4, 0xc8e4d4, 0xf4f0c8, 0xfffce0], amb: [1.04, 1, 0.92] },
    leap: { cols: [0x74a8c4, 0xb4cccc, 0xf0dcb0, 0xfff0b0, 0xfffcd8], amb: [1.08, 0.98, 0.84] },
    woe: { cols: [0x241c38, 0x44304c, 0x744858, 0xac6860, 0xd89474], amb: [0.66, 0.54, 0.62] },
    wall: { cols: [0x1c5ca8, 0x2c78c0, 0x4490cc, 0x60a4d4, 0x7cb4d8], amb: [1.04, 0.92, 0.78] },
    kind: { cols: [0x3c84c0, 0x68a4d0, 0x9cc4d8, 0xc8dcd4, 0xececc8], amb: [1.12, 1.02, 0.86] },
    ditch: { cols: [0x545c90, 0x8c7ca0, 0xcc98a0, 0xf0b890, 0xffdca0], amb: [0.94, 0.8, 0.78] },
    build: { cols: [0x4c94c4, 0x84bcd4, 0xb8d8d8, 0xe8e8cc, 0xfff4d0], amb: [1.02, 0.96, 0.88] },
    flood: { cols: [0x0c1020, 0x141c30, 0x202c44, 0x344458, 0x4c5c6c], amb: [0.44, 0.48, 0.66] },
  };
  const skyOf = (n) => (n <= 19 ? 'glass' : n <= 22 ? 'blessed' : n === 23 ? 'leap' : n <= 26 ? 'woe' : n === 46 ? 'glass' : n <= 38 ? (n >= 35 && n !== 37 ? 'kind' : 'wall') : n <= 45 ? 'ditch' : n === 47 ? 'build' : 'flood');

  // ---------------------------------------------------------------- the plain, with the sky in it
  const LINE = 148;
  function paintGlass(k) {
    const far = k.layer(560, 60), down = k.layer(560, 60);
    D.paintRange(far, { ridge: (x) => 40 - 26 * Math.exp(-(((x - 130) / 80) ** 2)) - 18 * Math.exp(-(((x - 420) / 60) ** 2)) + Math.sin(x / 17) * 2, cols: [0xc8c0d4, 0x9c9cc0, 0x7880ac, 0x606c98], foot: 0xe8d0cc, grain: 20, seed: 7001 });
    for (let y = 0; y < 60; y++) for (let x = 0; x < 560; x++) { const q = (59 - y) * 560 + x; if (far.mask[q]) down.put(x, y, [far.alb[q * 3] * 0.86, far.alb[q * 3 + 1] * 0.9, far.alb[q * 3 + 2]]); }
    return { far, down };
  }
  // someone standing on the water, and under them their likeness: the same, or what they will be
  function onGlass(f, x, y, z, o, below) {
    const P = f.at(1), t = below.t, F = D.shapes({ put(a, b, c) { const yy = 2 * y - b, sway = Math.round(Math.sin(yy / 2.6 + t * 2) * (yy - y) / 34); P.put(a + sway, yy, D.mixc(typeof c === 'function' ? 0xa08070 : c, below.tint || 0xb8b8d0, below.fade || 0.28)); }, glow() {}, shadow() {}, as: () => F });
    D.person(D.scaled(F, x, y, z), x, y, { ...o, ...below.o }); if (below.held) D.drawHeld(F, x, y, { ...o, ...below.o, held: below.held, scale: z });
    D.person(D.scaled(P, x, y, z), x, y, { blink: (t + x) % 4 < 0.12, ...o }); if (o.held) D.drawHeld(P, x, y, { ...o, scale: z });
  }
  function glass(f, s, A, t, v, n) {
    const G = A.glass, P = f.at(1), Q = f.at(0), c = A.cols.map((x) => D.rgb(x)), woe = n >= 24 && n <= 26, tint = woe ? 0x74506c : 0xb4bcd4;
    f.camera(0);
    if (n === 23) D.shine(f, 300, 96, { r: 20, halo: 260 }); else if (!woe) D.shine(f, 352, 96, { r: 12, halo: 170 }); else D.overcast(f);
    D.drift(f, t, woe ? A.dark : A.cloud, 0.05, 1.6, { x: -60, y: 62 });
    f.layer(G.far, 0, { x: -40, y: LINE - 58 });
    for (let y = LINE; y < 270; y++) { // the sky again, upside down, a little darker, with long slow ripples
      const u = clamp(1 - (y - LINE) / 150, 0, 1) * 4, i = Math.min(3, Math.floor(u)), k = u - i, col = [0, 1, 2].map((q) => lerp(c[i][q], c[i + 1][q], k) * 0.94);
      for (let x = 0; x < 480; x++) { const rip = h2(Math.floor((x + y * 7) / (10 + (y - LINE) * 0.25)), Math.floor(y * 1.0) + Math.floor(t * 0.7 + h2(y, 3))) > 0.965; Q.glow(x, y, rip ? [col[0] * 1.12, col[1] * 1.12, col[2] * 1.12] : [col[0] + (bayer(x, y) - 0.5) * 0.02, col[1], col[2]], 1); }
    }
    f.layer(G.down, 0, { x: -40 + Math.round(Math.sin(t)), y: LINE + 1, reveal: 0.9 });
    if (!woe) { const sx = n === 23 ? 300 : 352; for (let y = LINE + 40; y < 250; y++) { const w = (n === 23 ? 14 : 8) * (0.6 + h2(y, Math.floor(t * 3)) * 0.8); if (h2(y, 9) > 0.3) for (let x = -w; x < w; x++) Q.glow(sx + x, y, [1, 0.96, 0.78], 1); } }
    D.flock(P, t, 7, 70, 0x747ca0);
    const JX = 240, JY = 204, plain = (x, y, z, o, b) => onGlass(f, Math.round(x), Math.round(y), z, o, { t, tint, ...b });
    const list = [];
    // the multitude, back over the flat to the skyline
    const many = n <= 19 || n === 46 ? 46 : 30;
    for (let i = 0; i < many; i++) { if (n >= 20 && n <= 26 && i % 2 && i % 8 !== 1) continue; const u = Math.pow(h2(i, 7011), 1.3), y = LINE + 8 + u * 42, side = i % 2 ? 1 : -1, gap = n === 19 ? 18 : 46, x0 = n >= 20 && n <= 26 && side > 0 ? 432 + h2(i, 7012) * 36 : JX + side * (gap + h2(i, 7012) * (170 - (n === 19 ? 60 : 0))), go = n === 46 ? clamp((v - 2.6) / 6, 0, 1) : 0, x = x0 + side * go * 160, z = Math.max(1, Math.round((0.7 + u * 0.7) * 4) / 4), arrive = n === 17 ? clamp((v + 0.4 - h2(i, 7013) * 2) / 2.4, 0, 1) : 1; if (arrive <= 0 || x < 8 || x > 472) continue; list.push([y, () => plain(x + (1 - arrive) * side * 60, y, z, { who: D.FOLK[(i * 3) % 16], figure: 'crowd', dir: go ? side : -side, pose: (arrive < 1 || (go > 0 && go < 1)) ? 'walk' : 'stand', frame: t * 4 + i, hand: n === 46 && v < 2.6 ? [7, -20] : n === 19 && i % 3 === 0 ? [9, -14] : null })]); }
    const Jhand = n === 18 || n === 19 ? [8, -14] : n >= 20 && n <= 26 ? [8, -16 - (Math.sin(v * 1.6) > 0 ? 1 : 0)] : null;
    list.push([JY, () => plain(JX, JY, 2, { who: 'jesus', dir: n >= 20 && n <= 26 ? 1 : v % 5 < 2.5 ? 1 : -1, look: n === 20 && v < 1.4 ? 'up' : n === 46 && v > 5 ? 'down' : 'ahead', hand: Jhand })]);
    if (n <= 19) [['peter', -40], ['andrew', -66], ['james', 40], ['john', 66]].forEach(([who, dx], i) => list.push([JY + 6, () => plain(JX + dx * (n === 19 ? 1.5 : 1), JY + 6 + (i % 2) * 6, 2, { who, dir: dx < 0 ? 1 : -1 })]));
    // blessed, and woe: one at a time, close to us, with the water telling the end of it
    const X = 340, Y = 204, X2 = 392, turn = clamp((v - 1.2) / 1.6, 0, 1), after = (o) => (turn > 0.5 ? o : {});
    const one = (x, o, end, extra) => list.push([Y + 1, () => plain(x, Y, 2, o, turn > 0.5 ? { o: end, fade: 0.1, ...extra } : {})]);
    const BREAD = (q, x, y) => { q.ellipse(x, y - 1, 8, 4, 0xd89048); q.ellipse(x - 1, y - 2, 6, 2, 0xfcd080); };
    if (n === 18) [[92, 'sit'], [380, 'kneel']].forEach(([x, pose], i) => { const well = v > 2 + i * 1.4; list.push([Y + 8, () => plain(x, Y + 8, 2, { who: ['plainPoor', 'plainWeeper'][i], dir: x < 240 ? 1 : -1, pose: well ? 'stand' : pose, look: well ? 'up' : 'down', smile: well, hand: well ? [7, -18] : null })]); if (well) f.light(x, Y - 16, 60, 0.6, 1); });
    if (n === 20) one(X, { who: 'plainPoor', dir: -1 }, { who: 'david', turban: AU, hand: [6, -15] });
    if (n === 21) { one(X, { who: 'plainPoor', dir: -1, look: 'down', hand: [3, -9] }, { who: 'boaz', smile: true }, { held: BREAD }); one(X2, { who: 'plainWeeper', dir: -1, look: 'down', hand: [4, -19] }, { who: 'joanna', smile: true, look: 'up', hand: [7, -20] }); }
    if (n === 22) { one(X, { who: 'plainFriend', dir: 1, look: 'down' }, { who: 'plainFriend', look: 'up', turban: AU, hand: [7, -20] }); [[X2, 0], [X2 + 30, 6]].forEach(([x, dy], i) => list.push([Y + 2 + dy, () => plain(x, Y + dy, 2, { who: 'plainFoe', dir: -1, hand: Math.sin(v * 3 + i) > 0 ? [9, -20] : [8, -16] })])); }
    if (n === 23) [X, X2, 300].forEach((x, i) => { const up = Math.max(0, Math.sin(v * 3 + i * 1.3)) * 9; list.push([Y + i, () => { onGlass(f, x, Y, 2, { who: ['plainFriend', 'joanna', 'peter'][i], dir: i % 2 ? -1 : 1, smile: true, hand: [6, -21], look: 'up', figure: 'crowd' }, { t, tint, o: {} }); }]); if (up > 5) for (let q = 0; q < 10; q++) P.glow(x + (h2(q, Math.floor(v * 3)) - 0.5) * 40, Y - h2(q, 5) * 9, [1, 1, 0.9], 1.1); });
    if (n === 24) one(X, { who: 'plainRich', turban: AU, dir: -1, hand: [4, -12] }, { who: 'plainPoor', turban: undefined, look: 'down', hand: [2, -8] });
    if (n === 25) { one(X, { who: 'plainRich', dir: -1, smile: true, held: BREAD }, { who: 'plainPoor', held: undefined, look: 'down', hand: [3, -9] }); one(X2, { who: 'joanna', dir: -1, smile: true, look: 'up', hand: [7, -19] }, { who: 'plainWeeper', smile: false, look: 'down', hand: [4, -19] }); }
    if (n === 26) { one(X, { who: 'plainRich', turban: AU, dir: 1, hand: [6, -14] }, { who: 'plainFoe', turban: undefined, look: 'down', hand: [2, -8] }); [[X2, 0], [X2 + 28, 6]].forEach(([x, dy], i) => list.push([Y + 2 + dy, () => plain(x, Y + dy, 2, { who: D.FOLK[i * 4], dir: -1, hand: [7, -20 + (Math.sin(v * 3 + i) > 0 ? 2 : 0)], smile: true })])); }
    if (n >= 20 && n <= 26 && n !== 23) f.light(X + 20, Y + 24, 80, turn * (woe ? 0.35 : 0.7), 1);
    f.light(JX, JY - 26, 80, 0.5, 1);
    list.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw());
    if (n === 18 || n === 19) for (let q = 0; q < 4; q++) { const u = D.mod(v * 0.3 + q / 4, 1), r = 20 + u * 200; for (let a = 0; a < 6.283; a += 0.02) if (h2(Math.floor(a * 40), q) > u) { const y = JY + 2 + Math.sin(a) * r * 0.16; if (y > LINE + 2) P.glow(JX + Math.cos(a) * r, y, [1, 0.96, 0.8], 1); } }
  }

  // ---------------------------------------------------------------- the wall
  function paintWall(k) {
    const L = k.layer(480, 270), W = [0xffe4a0, 0xf8c878, 0xe8a85c, 0xcc844c, 0xa06044, 0x744440];
    fill(L, 0, 0, 480, 270, (x, y) => {
      const top = 70 + (x > 300 ? -16 : 0) + Math.sin(x / 60); if (y < top) return null;
      if (y > 212) { const p = (y - 212) / 58; return pick([0xffecc0, 0xf0cc98, 0xd0a47c, 0xa87c68], 0.5 + p * 0.9 + (vnoise(x / 28, y / 5, 7101) - 0.5) * 1.3 + (h2(x, y) > 0.98 ? 1.6 : 0) + (y < 216 ? 1.6 : 0), x, y); }
      const dx = x - 414, d = y < 142 ? Math.hypot(dx / 20, (y - 142) / 20) : Math.abs(dx) / 20; if (d < 1) return pick([0x5c3c44, 0x44303c, 0x30242f], (y - 124) / 40, x, y); if (d < 1.2) return pick(W, 2.6 + (dx > 0 ? -1.6 : 0.6), x, y);
      const peel = vnoise(x / 24, y / 17, 7102), crack = Math.abs(vnoise(x / 15, y / 21, 7103) - 0.5) < 0.006;
      return pick(W, 1 + (y - top) / 190 + (vnoise(x / 60, y / 40, 7104) - 0.5) * 1 + (peel > 0.77 ? 1 + stone(x, y, 9, 18, 7105) : 0) + (crack ? 1.2 : 0) + (y < top + 3 ? -1 : y < top + 6 ? 1.6 : 0), x, y);
    });
    for (const [wx, wy] of [[96, 104], [236, 98]]) { L.rect(wx, wy, 14, 20, 0x5c3c44); L.rect(wx - 2, wy - 3, 18, 3, 0xcc844c); L.rect(wx - 2, wy + 20, 18, 3, 0xffe4a0); L.rect(wx + 6, wy, 1, 20, 0xa06044); }
    return { L, bou: D.paintPlant(k, 'broom', 7106, 1.5, [0xf488b0, 0xd04c84, 0x74904c, 0x486c44]) };
  }
  function wall(f, s, A, t, v, n) {
    const W = A.wall, P = f.at(1), up = n >= 35 && n !== 37;
    f.camera(0); D.shine(f, 40, 30, { r: 9, halo: 120 }); f.layer(W.L, 1);
    f.warmColor = [1, 0.86, 0.6]; if (up) f.light(240, 170, 240, 0.4, 1);
    const S = D.shapes({ put(x, y) { if (y < 214 && y > 72) f.at(1, { shadow: false }).put(x, y, 0xb06c48); }, glow() {}, shadow() {}, as: () => S });
    const base = f.at(1, { shadow: false }), Sh = D.shapes({ put(x, y) { if (y < 214 && y > 74) base.put(x, y, 0xa86850); }, glow() {}, shadow() {}, as: () => Sh });
    const later = [], act = (x, o, y) => { x = Math.round(x); const g = y || 240, z = 3.4, sx = Math.round(x + (o.dir || 1) * 0 + 34); D.person(D.scaled(Sh, sx, 252, z), sx, 252, o); if (o.held) D.drawHeld(Sh, sx, 252, { ...o, scale: z }); later.push([g, () => { D.person(D.scaled(P, x, g, 2), x, g, { blink: (t + x * 0.1) % 4 < 0.12, ...o }); if (o.held) D.drawHeld(P, x, g, { ...o, scale: 2 }); }]); };
    const go = (a, b, from, dur) => ({ x: lerp(a, b, clamp((v - from) / dur, 0, 1)), walking: v > from && v < from + dur }), wk = (g) => (g.walking ? { pose: 'walk', frame: t * 4 } : {});
    const CLOAK = (Q, x, y) => { Q.rect(x - 5, y - 3, 11, 5, 0xc86c58); Q.rect(x - 4, y + 2, 4, 9, 0x984a48); Q.rect(x + 1, y + 2, 4, 7, 0xc86c58); }, LOAF = (Q, x, y) => { Q.ellipse(x, y - 1, 6, 3, 0xb87840); Q.ellipse(x - 1, y - 2, 4, 1.4, 0xf4c880); }, PURSE = (Q, x, y) => { Q.ellipse(x, y + 2, 5, 5, 0x9c6844); Q.rect(x - 2, y - 4, 4, 3, 0xd8a468); }, SACK = (Q, x, y) => { Q.ellipse(x, y + 1, 9, 9, (a, b) => (a < x - 2 ? 0xf0d4a0 : a < x + 4 ? 0xc8a070 : 0x94704c)); Q.rect(x - 3, y - 11, 6, 4, 0xc8a070); };
    if (n === 27) { act(160, { who: 'plainFoe', dir: 1, hand: Math.sin(v * 4) > 0 ? [8, -22] : [9, -18] }); act(252, { who: 'plainFriend', dir: -1, hand: v > 1.4 ? [9, -13] : null, held: v > 2 ? LOAF : undefined }); }
    if (n === 28) { act(150, { who: 'plainFoe', dir: 1, hand: [9, -17] }); act(180, { who: 'plainRich', dir: 1, hand: Math.sin(v * 3) > 0 ? [8, -20] : [7, -15] }, 248); act(270, { who: 'plainFriend', dir: -1, pose: 'kneel', look: 'up', hand: [6, -16] }); f.light(270, 210, 70, 0.6, 1); }
    if (n === 29) { const hit = v > 1 && v < 1.6, off = v > 2.6; act(184, { who: 'plainFoe', dir: 1, hand: hit ? [10, -21] : v < 1 ? [2, -24] : off ? [8, -13] : [4, -12], ...(off ? { held: CLOAK } : {}) }); act(222, { who: 'plainFriend', dir: hit ? 1 : -1, look: hit ? 'down' : 'ahead', ...(v > 4 ? { held: CLOAK, hand: [8, -15] } : {}) }); }
    if (n === 30) { const g = go(330, 262, 0, 1.8); act(210, { who: 'plainFriend', dir: 1, ...(v < 3 ? { held: LOAF, hand: [8, -14] } : { hand: [8, -13] }) }); act(g.x, { who: 'plainPoor', dir: -1, ...wk(g), ...(v >= 3 ? { held: LOAF, smile: true } : { hand: g.walking ? null : [9, -13] }) }); }
    if (n === 31) { const rise = v > 2.4; act(236, { who: 'plainPoor', dir: -1, pose: rise ? 'stand' : 'sit', look: rise ? 'ahead' : 'up', hand: [8, -13], smile: rise }); act(204, { who: 'plainFriend', dir: 1, hand: rise ? [8, -14] : [10, -9], look: rise ? 'ahead' : 'down' }); }
    if (n === 32) { act(196, { who: 'nahor', dir: 1, hand: [8, -15], smile: true }); act(226, { who: 'joanna', dir: -1, hand: [8, -15], smile: true }); act(330, { who: 'plainPoor', dir: -1, look: v > 2 ? 'down' : 'ahead' }); }
    if (n === 33) { const sw = Math.floor(v / 2) % 2; act(196, { who: 'nahor', dir: 1, held: sw ? LOAF : PURSE, hand: [8, -14] }); act(236, { who: 'plainRich', dir: -1, held: sw ? PURSE : LOAF, hand: [8, -14] }); }
    if (n === 34) { act(200, { who: 'plainRich', turban: AU, dir: 1, held: v < 2.4 ? PURSE : undefined, hand: v < 2.4 ? [9, -14] : [6, -19] }); act(246, { who: 'nahor', dir: -1, held: v >= 2.4 ? PURSE : undefined, hand: [8, -14] }); }
    if (n === 35) { const g = go(226, 120, 2.6, 4); act(g.x, { who: 'plainFriend', dir: v > 2.6 ? -1 : 1, ...wk(g), ...(v < 2.2 ? { held: SACK, hand: [8, -12] } : {}), smile: true }); act(264, { who: 'plainFoe', dir: -1, look: v > 3 ? 'ahead' : 'down', ...(v >= 2.2 ? { held: SACK, hand: [7, -12] } : { hand: [4, -11] }) }); }
    if (n === 36) { act(196, { who: 'plainFriend', dir: 1, hand: v < 2.6 ? [10, -8] : [8, -16], look: v < 2.6 ? 'down' : 'ahead' }); act(236, { who: 'plainPoor', dir: -1, pose: v < 2.6 ? 'kneel' : 'stand', look: v < 2.6 ? 'down' : 'up' }); f.light(216, 200, 90, 0.7, 1); }
    if (n === 37) { const free = v > 3; act(188, { who: 'plainRich', dir: 1, hand: v < 1.8 ? [10, -17] : free ? [6, -12] : [9, -12] }); act(236, { who: 'plainPoor', dir: -1, look: free ? 'up' : 'down', hand: free ? [7, -20] : [5, -10], smile: free }); if (!free) P.rect(224, 218, 6, 3, 0xf4dcac); else for (let i = 0; i < 6; i++) P.rect(222 + i * 4, 242 + (i % 2), 4, 1, 0xf4dcac); }
    if (n === 38) {
      act(226, { who: 'plainPoor', dir: 1, look: 'up', hand: [7, -13], smile: true }, 246);
      const on = clamp(v / 1, 0, 1), pour = clamp((v - 0.6) * 160, 0, 170);
      for (let i = 0; i < 700 * on; i++) { const u = D.mod(h2(i, 7111) + t * (0.7 + h2(i, 7112) * 0.3), 1), y = 56 + u * u * 172; if (y - 56 > pour) continue; const w = 7 + u * 9; P.rect(262 + (h2(i, 7113) - 0.5) * w * 2, y, 2, 1, [0xfff4b0, 0xf4cc60, 0xd8a040][i % 3]); if (i % 9 === 0) P.glow(262 + (h2(i, 7114) - 0.5) * w * 2, y, [1, 0.94, 0.6], 1.2); }
      later.push([252, () => { const h = clamp((v - 1.6) / 5, 0, 1), W2 = 20 + h * 78, H = 8 + h * 32; for (let x = -W2; x <= W2; x++) { const top = H * Math.exp(-((x / W2 * 1.7) ** 2)) - H * 0.055; for (let y = 0; y < top; y++) P.put(262 + x, 250 - y, pick([0xfff4b0, 0xf4cc60, 0xd8a040, 0xa87434], 0.4 + (top - y) / 14 + x / W2 * 0.7 + (h2(x, y) - 0.5) * 1.4, x, y)); } }]);
      later.push([240, () => { P.rect(252, 48, 22, 9, 0x8c5c44); P.rect(250, 46, 26, 3, 0xd8a470); }]);
    }
    D.place(f, W.bou, 58 + Math.round(Math.sin(t * 2.2)), 222); D.place(f, W.bou, 452 + Math.round(Math.sin(t * 2.2 + 1)), 220);
    later.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw());
  }

  // ---------------------------------------------------------------- the ditch between the trees
  const DITCH = [196, 262];
  function paintTrees(k) {
    const L = k.layer(560, 110), far = k.layer(560, 90);
    D.paintRange(far, { ridge: (x) => 44 + 14 * Math.sin(x / 70 + 1) + 4 * Math.sin(x / 23), cols: [0xe4b8a8, 0xb88c9c, 0x8c7090, 0x6c5c80], foot: 0xf4ccac, grain: 28, seed: 7201, light: 1 });
    D.paintLand(L, { top: 170, line: (x) => 196 + 4 * Math.sin((x - 40) / 50), bottom: 280, seed: 7202, cols: (x, y) => (x + (vnoise(x / 9, y / 4, 7207) - 0.5) * 120 < 270 ? [0xe0e090, 0xb0bc60, 0x809450, 0x587044, 0x3c543c] : [0xd8bc98, 0xac9078, 0x806c68, 0x5c5058, 0x403c4c]), marks: [['grass', 11, [0xf0f0a0, 0x98ac54, 0x485c3c]], ['stone', 2, [0xf4e4d0, 0xa8989c, 0x645868]]],
      over: (x, y) => { const sx = x - 40, w = (y - 199) * 0.62; if (w < 0) return null; const mid = 226 + 8 * Math.sin(y / 11) - (y - 199) * 0.1, a = mid - w - 1, b = mid + w + 1; if (sx < a || sx > b) return null; const d = Math.min(sx - a, b - sx); return pick([0xc89474, 0x8c5c54, 0x5c3c48, 0x34243a, 0x1c1628], d < 3 ? 0.4 : 1.4 + d / 11 + (vnoise(x / 5, y / 3, 7203) - 0.5) * 1.2, x, y); } });
    const fig = D.paintPlant(k, 'oak', 7204, 1.25, [0xf4f0a0, 0xc4d060, 0x84a448, 0x547c40, 0x385c3c]);
    for (let i = 0; i < 70; i++) { const x = 10 + h2(i, 7205) * (fig.w - 20), y = 12 + h2(i, 7206) * fig.h * 0.5; if (fig.mask[Math.round(y) * fig.w + Math.round(x)] && fig.mask[Math.round(y + 4) * fig.w + Math.round(x)]) fig.ellipse(x, y, 2.6, 3.2, (px, py) => pick([0xe0a0d0, 0x9c5498, 0x643468], 0.6 + (px - x + py - y) / 4, px, py)); }
    // a thorn: bare crooked limbs, spines, no fruit
    const thorn = k.layer(150, 130), T = [0x9c8c94, 0x6c5c70, 0x443a54, 0x2c2440], limb = (x, y, a, len, w, q) => { for (let i = 0; i < len; i++) { a += (h2(i, q) - 0.5) * 0.34; x += Math.cos(a); y += Math.sin(a); for (let d = -w * (1 - i / len * 0.6); d <= w * (1 - i / len * 0.6); d += 0.6) thorn.put(x + d * Math.sin(a), y - d * Math.cos(a), T[clamp(Math.floor(1.4 + d / Math.max(1, w) * 1.4), 0, 3)]); if (i % 6 === 3) for (let j = 0; j < 4; j++) thorn.put(x + Math.cos(a + (i % 12 === 3 ? 1.3 : -1.3)) * (j + w), y + Math.sin(a + (i % 12 === 3 ? 1.3 : -1.3)) * (j + w), T[0]); if (w > 0.7 && i > len * 0.35 && i % 9 === 0) limb(x, y, a + (h2(i, q + 1) - 0.5) * 2.2, len * 0.62, w * 0.55, q * 3 + i); } };
    limb(76, 129, -1.7, 62, 5, 11); limb(74, 100, -2.4, 44, 2.6, 12); limb(78, 96, -0.7, 48, 2.6, 13);
    return { L, far, fig, thorn };
  }
  function trees(f, s, A, t, v, n) {
    const T = A.trees, P = f.at(1), two = { scale: 2 }, cast = {};
    f.camera(0); D.shine(f, 236, 128, { r: 16, halo: 220, cols: [0xfff0b8, 0xffc070] }); f.layer(T.far, 0.05, { x: -40, y: 116 }); D.flock(P, t, 5, 84, 0x64547c);
    f.layer(T.L, 1, { x: -40, y: 170 }); D.place(f, T.fig, 84 + Math.round(Math.sin(t * 0.6)), 214); D.place(f, T.thorn, 392, 214);
    if (n === 39) {
      const lead = v < 0.3 ? 60 : 206, fall = v > 5.2, drop = Math.min(24, Math.max(0, v - 5.2) * 40), y = 236; const x = Math.min(218, lerp(96, 218, clamp(v / 5.2, 0, 1))), x2 = Math.min(200, x - 34), drop2 = Math.min(24, Math.max(0, v - 6.4) * 40);
      const C = (cut) => { const Q = D.shapes({ put(a, b, c) { if (b < cut) P.put(a, b, c); }, glow() {}, shadow() {}, as: (nm) => { const N = P.as(nm); const R = D.shapes({ put(a, b, c) { if (b < cut) N.put(a, b, c); }, glow() {}, shadow() {}, as: () => R }); return R; } }); return Q; };
      const x3 = v > 6.4 ? 206 : x2; D.person(D.scaled(C(246), Math.round(x3), y + drop2, 2), Math.round(x3), y + Math.round(drop2), { who: 'plainPoor', dir: 1, pose: v < 6.4 ? 'walk' : 'stand', frame: t * 3, hand: [9, -14], blink: true });
      const xa = fall ? 232 : x; D.person(D.scaled(C(246), Math.round(xa), y + drop, 2), Math.round(xa), y + Math.round(drop), { who: 'plainWeeper', dir: 1, pose: fall ? 'stand' : 'walk', frame: t * 3 + 1, hold: fall ? undefined : 'staff', hand: fall ? [6, -22] : null, blink: true }); f.light(x, 210, 60, 0.5, 1);
    }
    if (n === 40) { cast.tmaster = { ...two, person: 'jesus', x: 134, y: 240, dir: 1, hand: v < 3 ? [8, -18] : [8, -14] }; cast.tpupil = { ...two, person: 'john', x: 170, y: 242, dir: v > 2 ? 1 : -1, hand: v > 2 ? [8, -18] : null }; f.light(150, 212, 70, 0.6, 1); }
    if (n === 41 || n === 42) { // a beam as long as himself, sticking out of his own eye
      const beam = n === 41 || v < 3.4, x = 126, y = 240; cast.thyp = { ...two, person: 'newwinePhariseeB', turban: [0xffffff, 0xd8d0c4], x, y, dir: 1, hand: n === 41 ? [9, -18] : v < 3.4 ? [9, -16] : [9, -17], look: 'ahead' }; cast.tbro = { ...two, person: 'plainFriend', x: 186, y: 242, dir: -1, look: n === 42 && v > 4.6 ? 'up' : 'ahead', hand: n === 41 ? [4, -20] : null };
      if (beam) A.after = () => { fill({ put: (a, b, c) => P.put(a, b, c) }, x + 6, y - 56, x + 46, y - 48, (a, b) => pick([0xf0c08c, 0xb88054, 0x7c5040, 0x54383c], (b - y + 56) / 2.6 + (vnoise(a / 9, b, 7211) - 0.5) * 1.4, a, b)); }; else A.after = () => { P.line(x + 14, 246, x + 54, 249, 0xb88054, 4); P.line(x + 14, 244, x + 54, 247, 0xf0c08c, 1); }; f.light(156, 208, 70, 0.6, 1);
      if (n === 42 && v > 4.6) P.glow(168, 196, [1, 0.9, 0.5], 1.2);
    } else A.after = null;
    if (n === 43) { f.light(84, 150, 110, clamp(1 - Math.abs(v - 1.6) / 2, 0.3, 1), 1); f.light(392, 150, 80, clamp((v - 2.6) / 1, 0, 1) * 0.6, 1); }
    if (n === 44) { cast.tpick = { ...two, person: 'joanna', x: v < 3 ? 116 : 330, y: 242, dir: v < 3 ? -1 : 1, hand: v < 2.6 ? [6, -23] : v > 5.4 ? [7, -21] : null, look: 'up' }; f.light(v < 3 ? 116 : 330, 206, 70, 0.5, 1); }
    if (n === 45) { const FIGS = (Q, x, y) => { Q.ellipse(x, y, 9, 4, 0xb07c4c); for (let i = 0; i < 7; i++) Q.ellipse(x - 6 + i * 2, y - 4 - (i % 3) * 2, 2, 2.4, i % 2 ? 0x9c5498 : 0xe0a0d0); }, THORNS = (Q, x, y) => { for (let i = 0; i < 9; i++) Q.line(x - 7 + i * 2, y + 1, x - 9 + ((i * 5) % 9) * 2, y - 9 - (i % 3) * 2, 0x443a54, 1); }; cast.tgood = { ...two, person: 'plainFriend', x: 140, y: 242, dir: 1, held: FIGS, hand: [8, -13], smile: true }; cast.tevil = { ...two, person: 'plainFoe', x: 322, y: 242, dir: -1, held: THORNS, hand: [8, -13] }; f.light(140, 210, 80, 0.8, 1); }
    D.drawCast(f, s, A.mem, cast, { tmaster: 134, tpupil: 200, thyp: 126, tbro: 186, tpick: 116, tgood: 140, tevil: 322 }, { fade: 0.8, walk: () => ({ pace: 62, max: 3.4 }) });
    if (A.after) A.after();
  }

  // ---------------------------------------------------------------- the house and what is under it
  const SURF = 146, BED = 218, HX = 250;
  function paintFooting(k, rock) {
    const L = k.layer(560, 160), H = k.layer(120, 170), E = [0xe8b888, 0xc08c68, 0x946450, 0x6c4844, 0x4c343c], R = [0xd4dce4, 0xa0a8bc, 0x74809c, 0x54607c, 0x3c445f, 0x2a3048], M = [0xfff0d0, 0xe8c8a0, 0xc09c80, 0x947468, 0x685058];
    fill(L, 0, 0, 560, 160, (x, y0) => {
      const y = y0 + 120, sx = x - 40, top = SURF + 3 * Math.sin(x / 40) + clamp((Math.abs(sx - HX) - 90) / 100, 0, 1) * 8, bed = BED + 7 * Math.sin(x / 37) + 4 * Math.sin(x / 13); if (y < top) return null;
      if (rock && Math.abs(sx - HX) < 34 && y < bed + 4) return null;                         // the trench, dug down to the rock
      if (y >= bed) return pick(R, 0.8 + (y - bed) / 26 + (vnoise(x / 15, y / 9, 7301) - 0.5) * 2 + (y < bed + 2 ? -0.8 : 0) + (Math.abs(vnoise(x / 20, y / 16, 7302) - 0.5) < 0.02 ? 1.4 : 0), x, y);
      const d = y - top; if (d < 6) return pick([0xd8e08c, 0x9cb458, 0x647f44, 0x445c3c], d / 2 + (h2(x, y) - 0.5) * 1.4, x, y);
      const peb = h2(Math.floor(x / 5), Math.floor(y / 4)); return pick(E, 0.9 + d / 34 + (D.mod(y + 5 * Math.sin(x / 50), 15) < 2 ? 0.8 : 0) + (peb > 0.93 ? -1.4 : 0) + (vnoise(x / 9, y / 5, 7303) - 0.5) * 1.4, x, y);
    });
    for (let y = 0; y < 170; y++) for (let x = 0; x < 120; x++) { // the house: 82 high, and under it, if it has them, its footings
      const cx = x - 60, a = Math.abs(cx); if (y >= 82) { if (rock && a < 30 && y < 82 + BED - SURF + 8) H.put(x, y, pick(R, 1 + stone(x, y, 11, 20, 7304) + cx / 40, x, y)); continue; }
      if (a > 46 || y < 6) { if (y >= 6 || a > 46) continue; if (a < 46 && D.mod(x, 11) < 6) H.put(x, y, M[1]); continue; }
      if (Math.abs(cx + 12) < 9 && y > 46) { H.put(x, y, pick([0x84584c, 0x5c3c40, 0x3c2a34], (y - 46) / 16, x, y)); continue; }
      if (Math.abs(cx - 22) < 7 && y > 32 && y < 48) { H.put(x, y, 0x4c343c); continue; }
      H.put(x, y, pick(M, 0.8 + (cx > 30 ? 1.3 : 0) + (y < 9 ? -0.8 : y < 13 ? 1.4 : 0) + stone(x, y, 9, 19, 7305) * 0.8, x, y));
    }
    return { L, H };
  }
  function footing(f, s, A, t, v, n) {
    const P = f.at(1), rock = n !== 49, F = rock ? A.onRock : A.onEarth, storm = n >= 48;
    f.camera(0); if (storm) D.overcast(f); else { D.shine(f, 392, 60, { r: 11, halo: 150 }); D.drift(f, t, A.cloud, 0.06, 1.4, { x: -80, y: 44 }); }
    f.layer(A.trees.far, 0.05, { x: -40, y: 90, tint: storm ? [0.6, 0.66, 0.9] : [0.9, 1.04, 1.1] });
    const surge = storm ? D.smooth(clamp((v - 0.6) / 3, 0, 1)) : 0, fall = n === 49 ? clamp((v - 2.8) / 5, 0, 1) : 0;
    const face = (x) => 152 - surge * 36 + Math.sin(x / 23 - t * 3) * 4 * surge + Math.sin(x / 9 - t * 5) * 1.6 * surge;
    const water = (from, to, k) => { for (let x = from; x < to; x++) { const y0 = Math.round(face(x) + k), foam = h2(x, Math.floor(t * 8)); for (let y = y0; y < 154; y++) { const d = y - y0; P.put(x, y, d < 2 ? (foam > 0.4 ? 0xe8f0f4 : 0x9cb4c4) : pick([0x7c94a8, 0x506c88, 0x34506c, 0x203850], 0.3 + d / 12 + (vnoise((x - t * 60) / 13, y / 2.4, 7311) - 0.5) * 2, x, y)); } } };
    if (surge > 0.02) water(0, 480, -5);
    const hy = SURF + 2;
    if (rock) fill({ put: (x, y, c) => P.put(x, y, c) }, HX - 35, SURF, HX + 35, BED + 10, (x, y) => pick([0x7c5448, 0x5c3c3c, 0x442c34, 0x30202c], 0.6 + (y - SURF) / 34 + (vnoise(x / 9, y / 5, 7317) - 0.5) * 1.6, x, y));
    if (rock) { const up = n === 47 ? clamp((v - 5) / 3, 0, 1) : 1; if (up > 0.01) f.layer(F.H, 1, { x: HX - 60, y: hy - 82, grow: up }); } else if (fall < 1) { // it leans, sinks, and breaks up
      const L = F.H, a = fall * 0.5, drop = fall * fall * 46; for (let y = 0; y < 84; y++) for (let x = 0; x < 120; x++) { const q = y * L.w + x; if (!L.mask[q]) continue; const b = h2(Math.floor(x / 10), Math.floor(y / 9)), dx = x - 60, dy = y - 82, off = fall * fall * (b - 0.3) * 60; P.put(HX + dx * Math.cos(a) - dy * Math.sin(a) + off, hy + dx * Math.sin(a) + dy * Math.cos(a) + drop + off * 0.4, [L.alb[q * 3], L.alb[q * 3 + 1], L.alb[q * 3 + 2]]); if (fall > 0 && b < fall * 0.3) continue; } }
    if (storm && fall < 0.3) { for (let y = 34; y < 48; y++) for (let x = 15; x < 29; x++) P.glow(HX + x + fall * 40, hy - 82 + y, [1, 0.78, 0.4], 1); f.light(HX + 22, hy - 42, 90, 0.9, 1); }
    f.layer(F.L, 1, { x: -40, y: 120 });
    if (!rock && surge > 0) { const sc = clamp((v - 1.6) / 4, 0, 1); for (let x = -90; x < 90; x++) { const deep = sc * 40 * Math.cos(x / 90 * 1.57) + (vnoise(x / 6, 1, 7312) - 0.5) * 8 * sc; for (let y = 0; y < deep; y++) P.put(HX + x, SURF + y, pick([0x8ca4b4, 0x5c748c, 0x3c5068, 0x24384c], 0.6 + y / 12 + (vnoise((x - t * 40) / 8, y / 2, 7313) - 0.5) * 2, x, y)); } }
    if (surge > 0.02) water(0, 480, 5);
    if (fall > 0.4) for (let i = 0; i < 34; i++) { const u = clamp((v - 5) / 9, 0, 1), x = HX - 30 + h2(i, 7314) * 110 + u * (60 + h2(i, 7315) * 200), y = face(x) + 2 + Math.sin(t * 2 + i) * 2; P.rect(x, y, 6 + (i % 4) * 2, 3 + (i % 3), [0xe8c8a0, 0xc09c80, 0x8c5c40][i % 3]); }
    if (n === 47) { // he digs, down through the earth to the rock, and then builds up from it
      const dig = v < 4.6, y = Math.round(lerp(SURF + 6, BED + 2, clamp(v / 4.6, 0, 1)));
      if (dig) { for (let yy = y; yy < BED + 8; yy++) for (let x = HX - 34; x <= HX + 34; x++) P.put(x, yy, pick([0xc08c68, 0x946450, 0x6c4844], 1 + (vnoise(x / 9, yy / 5, 7316) - 0.5) * 2, x, yy)); D.person(D.scaled(P, HX - 8, y, 1.6), HX - 8, y, { who: 'plainBuilder', dir: 1, pose: 'work', frame: t * 6, look: 'down' }); for (let q = 0; q < 6; q++) { const u = D.mod(v * 1.6 + q / 6, 1); P.rect(HX + 6 + u * 44, y - 10 - Math.sin(u * 3) * (y - SURF + 26), 3, 2, 0xc08c68); } f.light(HX, y - 16, 60, 0.8, 1); } else { D.person(D.scaled(P, HX - 76, SURF + 6, 1.6), HX - 76, SURF + 6, { who: 'plainBuilder', dir: 1, hand: [8, -17] }); f.light(HX - 76, SURF - 14, 50, 0.6, 1); }
      P.ellipse(HX + 62, SURF + 1, 24, 9 * clamp(v / 4, 0.1, 1), (x, yy) => (yy > SURF + 3 ? undefined : 0xa87458));
    }
    A.storm = storm ? 1 : 0;
  }

  D.scene({
    id: 'plain',
    textArea: 'top',
    verses: {
      '6:17': 'A level place after rain, still as glass, the whole sky lying in it. He stands there with his disciples, and people come in from every side.',
      '6:18': 'The sick get up, one and then another; rings of light go out from him over the water.',
      '6:19': 'The crowd presses close, every hand reaching to touch him.',
      '6:20': 'A poor man stands before him. In the water under his feet he wears a crown.',
      '6:21': 'The hungry man’s reflection holds bread; the woman who weeps has one that laughs.',
      '6:22': 'Two men curse and point at a third, who hangs his head; below him, his likeness looks up.',
      '6:23': 'They leap for joy, and the sun comes up huge in the sky and in the water.',
      '6:24': 'The light goes dull red. A rich man stands there, and a beggar stands under him.',
      '6:25': 'The one with bread is hungry in the water; the one who laughs is weeping there.',
      '6:26': 'People praise a man in gold, and his reflection will not look at them.',
      '6:27': 'A long ochre wall in low sun. One man shakes his fist; the other holds out bread to him; their shadows do it larger.',
      '6:28': 'Two shout at a man, and he goes down on his knees and prays for them.',
      '6:29': 'He is struck, and turns back his face; his cloak is taken, and he holds out his coat.',
      '6:30': 'A beggar comes, and the loaf goes from one hand to the other.',
      '6:31': 'Someone sitting in the dust is pulled to his feet.',
      '6:32': 'Two people smile at each other, and nobody looks at the third.',
      '6:33': 'A purse for a loaf, a loaf for a purse, back and forth.',
      '6:34': 'A rich man lends, and holds up a finger to say how much he wants back.',
      '6:35': 'A man gives a whole sack to the one who hates him, and walks away and asks for nothing. The sky clears over both.',
      '6:36': 'He lifts up a man who is on his knees.',
      '6:37': 'A pointing hand comes down, and unties a rope instead.',
      '6:38': 'Grain pours down over the wall into a poor man’s lap, a golden fall that will not stop.',
      '6:39': 'Sunset. A blind man leads a blind man along the grass, and both go into the ditch.',
      '6:40': 'The pupil copies his master’s hand, and stands beside him.',
      '6:41': 'A man points out a speck in his brother’s eye, with a whole beam sticking out of his own.',
      '6:42': 'The beam lies on the ground, and now he sees well enough to help.',
      '6:43': 'Light comes to rest on a fig tree full of fruit, and then on a thorn with none.',
      '6:44': 'A woman picks figs from the one, and finds nothing on the other.',
      '6:45': 'One man brings out a bowl of figs, and one an armful of thorns.',
      '6:46': 'On the shining plain they lift their hands to him and call him Lord; and then they walk away.',
      '6:47': 'A builder digs down through the earth, down until he strikes rock, and his house grows up from it.',
      '6:48': 'Night, and the river is over its banks. It beats on the house, and the lamp in the window does not shake.',
      '6:49': 'Another house, with only earth under it. The water eats the ground away; it leans, and goes down in pieces.',
    },
    setup(k) {
      const cloud = k.layer(900, 60), dark = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 7401, [0xffffff, 0xfce8e4, 0xe4ccd4, 0xc0b4cc], 0.4); D.paintCloud(dark, 'bars', 7402, [0xc88074, 0x945c64, 0x64445c, 0x443450], 0.6);
      return { mem: {}, cloud, dark, glass: paintGlass(k), wall: paintWall(k), trees: paintTrees(k), onRock: paintFooting(k, true), onEarth: paintFooting(k, false) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n; A.storm = 0;
      f.place(where);
      A.cols = D.daylight(f, s, SKIES, skyOf(n), { glass: LINE, wall: 90, trees: 180, footing: 140 }[where], 2).cols;
      f.haze = 0.09; f.wash = 0.45;
      ({ glass, wall, trees, footing })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now;
      if (A.storm) for (let i = 0; i < 170; i++) { const x = D.mod(h2(i, 7411) * 560 - t * 190, 540) - 30, y = D.mod(h2(i, 7412) * 160 + t * 300, 160) - 8; for (let j = 0; j < 6; j++) f.blend(x + j * 0.7, y - j, 0xc4d4e4, 0.28); }
      if (A.where === 'wall') for (let i = 0; i < 24; i++) { const u = D.mod(h2(i, 7421) + t * 0.03, 1); f.blend(h2(i, 7422) * 480 + u * 40, 214 - u * 100 + Math.sin(t + i) * 5, 0xfff0c0, 0.7 * Math.sin(u * 3.1)); }
    },
  });
})(globalThis.Diorama);
