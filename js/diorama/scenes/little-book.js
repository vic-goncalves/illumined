// Revelation 10-11. An angel taller than the sky's edge, robed in cloud, one foot of fire on the sea and one on the land; the hand
// that holds the little book down to John; the temple measured at evening, and torches trampling its outer court; two prophets between
// two olive trees and two lamps; the great city's square by night, with the shadow of a beast thrown over its walls; the kingdoms of
// the world taking the light, range after range; and the temple in heaven, open, with the ark in it.
// Its own: scale by parts, a foot, a hand, a shadow.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, mixc, smooth } = D, R = (D.REV = D.REV || {});       // D.REV: painters shared by this book
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const WHITE = [0xffffff, 0xf4e8d4, 0xc4b4ac], CROWN = [0xfff0a0, 0xe0a040], SACK = [0xa8947c, 0x7c6858, 0x54463f];
  D.PEOPLE.bookFirst = { ...D.PEOPLE.elijah, cloth: SACK };
  D.PEOPLE.bookSecond = { ...D.PEOPLE.noah, cloth: [0x94846c, 0x6c5c50, 0x483e3a] };

  const SKIES = {
    shore: { cols: [0x28485c, 0x4c7480, 0x84a49c, 0xc8c8a4, 0xf8dca0], amb: [0.8, 0.8, 0.84] },
    thunder: { cols: [0x141c30, 0x283448, 0x485058, 0x786c5c, 0xb89868], amb: [0.6, 0.6, 0.72] },
    oath: { cols: [0x0c1838, 0x1c3868, 0x3c6c94, 0x88a8a8, 0xf0dcac], amb: [0.74, 0.76, 0.88] },
    hand: { cols: [0x2c4458, 0x50707c, 0x88a098, 0xccc09c, 0xf8d898], amb: [0.8, 0.76, 0.78] },
    temple: { cols: [0x141c4c, 0x2c3c78, 0x5c6094, 0xa88494, 0xf0b888], amb: [0.7, 0.68, 0.84] },
    trodden: { cols: [0x0c0c24, 0x1c1838, 0x3c2844, 0x6c3c48, 0xa85c48], amb: [0.46, 0.42, 0.58] },
    olives: { cols: [0x081820, 0x103034, 0x204c48, 0x44705c, 0x8c9c70], amb: [0.6, 0.66, 0.62] },
    shut: { cols: [0x4c3828, 0x84603c, 0xbc9050, 0xe4bc6c, 0xf8dc94], amb: [0.84, 0.74, 0.62] },
    night: { cols: [0x0c0c20, 0x181834, 0x2c284c, 0x4c3c60, 0x7c5470], amb: [0.46, 0.44, 0.62] },
    raised: { cols: [0x283c70, 0x5c6c98, 0xa8a4ac, 0xf0d0a4, 0xfff0c4], amb: [0.76, 0.74, 0.8] },
    world: { cols: [0x101838, 0x202c58, 0x40487c, 0x78709c, 0xc89ca4], amb: [0.6, 0.6, 0.8] },
    reign: { cols: [0x4470ac, 0x88acc8, 0xd0d8c4, 0xfcecb0, 0xfffad4], amb: [1, 0.95, 0.88] },
    wrath: { cols: [0x200c20, 0x4c1c30, 0x8c3434, 0xd46c3c, 0xfcb060], amb: [0.72, 0.56, 0.6] },
    ark: { cols: [0x080c24, 0x141c44, 0x2c3468, 0x5c5080, 0xa07c88], amb: [0.66, 0.64, 0.82] },
  };
  const placeOf = (q) => (q <= 8 || q === 11 ? 'shore' : q <= 10 ? 'hand' : q <= 102 ? 'temple' : q <= 106 ? 'olives' : q <= 113 ? 'city' : q <= 118 ? 'world' : 'ark');
  const skyOf = (q) => (q === 3 || q === 4 ? 'thunder' : q >= 5 && q <= 7 ? 'oath' : q <= 8 || q === 11 ? 'shore' : q <= 10 ? 'hand' : q === 101 ? 'temple' : q === 102 ? 'trodden' : q === 106 ? 'shut' : q <= 105 ? 'olives'
    : q === 112 || q === 113 ? 'raised' : q <= 111 ? 'night' : q === 114 ? 'world' : q === 118 ? 'wrath' : q <= 117 ? 'reign' : 'ark');

  // ---------------------------------------------------------------- the mighty angel
  const SKIN = [0xfff4d8, 0xfcdcac, 0xe4b080, 0xb4806c], CLOUD = [0xffffff, 0xf4f0e8, 0xd4d4dc, 0xa4b0c4, 0x7488a4, 0x506484];
  const COAST = (y) => 258 - (y - 172) * 0.42 + Math.sin(y / 9) * 6 + Math.sin(y / 3.7) * 2;
  function paintMighty(k) {
    const W = 330, c = 165, H = 146, FOOT = 180;
    const ROBE = [0xffffff, 0xe8f0f8, 0xb8cce0, 0x88a4c4, 0x5c7ca4, 0x405c84], HAIR = [0xfff4c0, 0xf4cc70, 0xc08c44];
    // clothed with a cloud: it hangs from his shoulders behind him like a mantle, and drifts about the hem
    const mantle = k.layer(W, 230), hem = k.layer(W, 230), back = [], front = [];
    for (let i = 0; i < 190; i++) { const u = h2(i, 601), side = h2(i, 602) > 0.5 ? 1 : -1; back.push([c + side * (12 + u * 40 + h2(i, 603) * 14) * (0.35 + 0.65 * h2(i, 613)) + 10 * u, 66 + u * 108 + h2(i, 604) * 10, 7 + h2(i, 608) * 8 + u * 5, 0.6 + u * 0.9]); }
    for (let i = 0; i < 44; i++) { const u = h2(i, 609) * 2 - 1; front.push([c + u * 56 + 6, 170 + h2(i, 610) * 16 - Math.abs(u) * 14, 5 + h2(i, 612) * 7, 0.3 + Math.abs(u) * 0.6]); }
    back.sort((p, q) => p[1] - q[1]); front.sort((p, q) => p[1] - q[1]); R.billows(mantle, back, c, 30, CLOUD, { base: 2 }); R.billows(hem, front, c, 30, CLOUD, { base: 1.8 });
    const figure = (right) => {
      const L = k.layer(W, 230); R.robed(L, c, FOOT, H, { cols: ROBE, hair: HAIR, girdle: true, folds: 13, sleeve: 1.3, skin: 0xffe0a8, arms: [right, [[-0.08 * H, -0.78 * H, 8], [-0.27 * H, -0.62 * H, 7.4], [-0.5 * H, -0.62 * H, 5]]] });
      // his face is the sun
      const hy = FOOT - H * 0.93; for (let y = -15; y <= 15; y++) for (let x = -13; x <= 13; x++) { const d = Math.hypot(x / 11.5, y / 13.5); if (d < 1) L.glow(c + x, hy + y, d < 0.62 ? [1, 1, 0.94] : d < 0.86 ? [1, 0.95, 0.7] : [1, 0.82, 0.44], 1.15); } return L;
    };
    const BOW = [[0.86, 0.3, 0.36], [0.96, 0.58, 0.28], [1, 0.86, 0.4], [0.5, 0.84, 0.46], [0.34, 0.68, 0.9], [0.5, 0.42, 0.8]];
    const bow = k.layer(W, 120); for (let y = 0; y < 62; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x - c, (y - 58) * 1.04), i = (d - 28) / 2.6; if (i >= 0 && i < 6) bow.glow(x, y, BOW[5 - Math.floor(i)], 0.96); }
    return { mantle, hem, bow, down: figure([[0.08 * H, -0.78 * H, 8], [0.17 * H, -0.62 * H, 7.4], [0.2 * H, -0.45 * H, 5]]), up: figure([[0.08 * H, -0.78 * H, 8], [0.26 * H, -0.86 * H, 7.4], [0.33 * H, -1.1 * H, 5]]), W, c };
  }
  function pillarOfFire(P, t, x0, y0, x1, y1, r0, r1, seed) {
    for (let y = Math.floor(y0); y < y1; y++) { const u = (y - y0) / (y1 - y0), x = lerp(x0, x1, u), r = lerp(r0, r1, u) + Math.sin(y / 6 - t * 7 + seed) * 1.6; for (let d = -r; d <= r; d++) { const e = Math.abs(d) / r + (vnoise(d / 4 + seed * 9, y / 9 + t * 5, 611) - 0.5) * 0.7; if (e > 0.98) continue; P.glow(Math.round(x + d), y, e < 0.3 ? [1, 1, 0.86] : e < 0.55 ? [1, 0.88, 0.5] : e < 0.78 ? [1, 0.64, 0.24] : [0.92, 0.38, 0.14], 1.1); } }
  }
  function paintShore(k) {
    const far = k.layer(560, 70), land = k.layer(560, 130);
    D.paintRange(far, { ridge: D.ridge(621, 46, 26, 70, 0.5), cols: [0xacb8b4, 0x7c9098, 0x5c7480, 0x485e70], foot: 0xc4c4a8, grain: 22, seed: 621 });
    for (let x = 0; x < 330; x++) for (let y = 0; y < 70; y++) if (y < 70 && x < 330 - y * 0.6) far.mask[y * 560 + x] = 0;
    D.paintLand(land, { top: 150, line: (x) => 176 - 16 * smooth(clamp((x - 380) / 150, 0, 1)) + Math.sin(x / 33) * 2, bottom: 280, seed: 622, cols: (x, y) => (x - 40 < COAST(y) + 26 + (y - 170) * 0.3 ? [0xf8e8bc, 0xe0c494, 0xb89878, 0x8c7468] : [0xb4c080, 0x849868, 0x5c7858, 0x40584c]), marks: [['grass', 9, [0xdce09c, 0x7c9060, 0x40584c]], ['stone', 2, [0xfff4d8, 0xb89c80, 0x786860]]], over: (x, y) => (x - 40 < COAST(y) ? false : x - 40 < COAST(y) + 3 ? 0xffffff : null) });
    return { far, land };
  }
  function shore(f, s, A, t, v, q) {
    const M = A.mighty, W = A.shore, P = f.at(1), X = 218, down = s.track('descend', q === 1 && v < 0.5 ? 1 : 0, 3.4), oy = Math.round(-250 * down), sway = Math.sin(t * 0.7) * 1.4;
    f.camera(0); D.overcast(f); if (q >= 5 && q <= 7) D.drawStars(f, t, A.stars, 0.7);
    f.layer(W.far, 0.4, { x: -40, y: 110 }); D.drawSea(f, t, 172, [0xfff0c4, 0x7ca0a4, 0x4c7888, 0x30546c], q === 3 || q === 4 ? 0.7 : 0.2); f.layer(W.land, 1, { x: -40, y: 150 });
    // his feet: the right on the sea, the left on the earth
    pillarOfFire(P, t, X - 13, 168 + oy, X - 54, 240 + oy, 10, 13, 1); pillarOfFire(P, t, X + 13, 168 + oy, X + 58, 232 + oy, 10, 13, 2);
    f.light(X - 54, 230 + oy, 110, 0.8, 1); f.light(X + 58, 222 + oy, 100, 0.8, 1); f.light(X, 44 + oy, 150, 0.35, 1);
    const hand = s.track('swear', q >= 5 && q <= 7 ? 1 : 0, 1.4), give = q >= 8, at = { x: Math.round(X - M.c), y: Math.round(6 + oy + sway * 0.4) };
    f.layer(M.bow, 1, { x: at.x, y: at.y - 14 }); f.layer(M.mantle, 1, { ...at, x: at.x + Math.round(Math.sin(t * 0.5) * 2) });
    if (hand < 0.99) f.layer(M.down, 1, { ...at, reveal: 1 - hand }); if (hand > 0.01) f.layer(M.up, 1, { ...at, reveal: hand }); f.layer(M.hem, 1, { ...at, x: at.x + Math.round(Math.sin(t * 0.6 + 1) * 3) });
    R.book(P, X - 82, 80 + at.y, 0, 0.6, 0.9); f.light(X - 82, 80 + at.y, 40, 0.5, 1);
    const run = Math.sin(t * 2) * 3; for (let r = 0; r < 4; r++) for (let a = 0; a < 90; a++) { const th = a / 90 * 6.283, d = 24 + r * 13 + run + D.mod(t * 5, 13); if (oy > -20 && Math.sin(th * 5 + r) > -0.3) P.rect(X - 54 + Math.cos(th) * d, 242 + Math.sin(th) * d * 0.2, 2, 1, r % 2 ? 0xffe0a0 : 0xf8b468); }
    // John, on the sand
    const jx = q === 8 ? (v < 0.6 ? 352 : 322) : q === 11 ? 344 : 352, cast = { sjohn: { person: 'patmosJohn', x: jx, y: 250, dir: -1, look: q === 4 ? (v > 2.4 ? 'up' : 'down') : 'up', pose: q === 1 && v > 1.5 ? 'kneel' : q === 4 ? 'sit' : 'stand', hand: q === 4 && v < 2.4 ? [7, -8] : q === 3 && v > 1 ? [4, -22] : null } };
    if (q === 4) { P.rect(jx - 14, 243, 9, 2, 0xfcf0d4); P.rect(jx - 15, 242, 1, 4, 0xc49460); P.rect(jx - 5, 242, 1, 4, 0xc49460); }
    D.drawCast(f, s, A.mem, cast, { sjohn: 352 }); f.light(jx, 238, 44, 0.7, 1);
    // many peoples, and nations, and tongues, and kings
    if (q === 11) { D.drawCrowd(f, s, A.mem, 'peoples', 22, (i) => (v < 0.5 + i * 0.12 ? null : { x: 368 + Math.round([0, 34, 72, 98][i % 4] + h2(i, 623) * 24), y: 186 + Math.round(h2(i, 624) * 34), dir: -1, turban: i % 7 === 0 ? CROWN : i % 7 === 3 ? [0xe8e0d0, 0xb0a090] : undefined })); f.light(424, 206, 80, 0.5 * clamp(v - 0.5, 0, 1), 1); }
    A.q = q; A.made = q === 6 ? v : -1; A.thunder = q === 3 && v > 1.4 ? v - 1.4 : -1;
  }

  // ---------------------------------------------------------------- take it, and eat it up
  function paintHand(k) {
    const L = k.layer(300, 210), ground = k.layer(560, 80), C = [0xfffcf0, 0xfde8c4, 0xf0c494, 0xcc9478, 0x986c70];
    const S = []; for (let i = 0; i < 60; i++) { const u = i / 60; S.push([lerp(290, 176, u) + (h2(i, 631) - 0.5) * 34, lerp(-6, 62, u) + (h2(i, 632) - 0.5) * 34, 18 + h2(i, 633) * 13, 0.3]); }
    R.limb(L, [[190, 62, 21], [150, 88, 23], [122, 104, 25]], C, 0); // the wrist and the palm, turned up under the book
    const fingers = [[[120, 118, 11], [84, 128, 9.4], [52, 118, 7]], [[116, 112, 11.4], [76, 118, 9.8], [40, 104, 7]], [[116, 100, 11], [78, 102, 9.6], [44, 88, 7]], [[122, 90, 10], [92, 86, 8.6], [66, 74, 6.4]]];
    for (const g of fingers.reverse()) R.limb(L, g, C, 0.1);
    R.limb(L, [[138, 84, 12], [118, 64, 10], [94, 54, 7.4]], C, -0.1);
    R.billows(L, S, 150, 40, CLOUD, { base: 1.8 });
    D.paintLand(ground, { top: 214, line: (x) => 226 + Math.sin(x / 50) * 4, bottom: 290, seed: 634, cols: [0xf0dcb0, 0xd4b48c, 0xac8c78, 0x7c6868], marks: [['stone', 5, [0xfff4d8, 0xb89c80, 0x786860]], ['ripple', 5, [0xfff0c8, 0xc4a484, 0x907870]]] });
    return { L, ground };
  }
  function hand(f, s, A, t, v, q) {
    const H = A.hand, P = f.at(1), low = s.track('lower', q === 9 && v < 0.8 ? 0 : q === 9 ? 1 : 0.55, 2.4), y = Math.round(lerp(-70, 6, low) + Math.sin(t * 1.2) * 2), took = q === 10 ? 1 : 0;
    f.camera(0); D.overcast(f); D.drawSea(f, t, 184, [0xfff0c4, 0x7ca0a4, 0x4c7888, 0x30546c], 0.15);
    f.layer(H.ground, 1, { x: -40, y: 214 });
    pillarOfFire(P, t, 58, -4, 64, 248, 34, 44, 3); f.light(64, 150, 230, 0.9, 1); f.light(64, 236, 130, 0.7, 1);
    f.layer(H.L, 1, { x: 196, y });
    const eaten = q === 10 ? smooth(clamp((v - 0.8) / 2.2, 0, 1)) : 0, sweet = q === 10 && v > 1.2 && v < 4.4, bitter = s.track('bitterBelly', q === 10 && v > 4.4 ? 1 : 0, 1);
    if (!took) { R.book(P, 270, y + 84, 0, 0.7, 1); f.light(270, y + 84, 60, 0.7, 1); } else if (eaten < 1) { const bx = lerp(238, 226, eaten), by = lerp(196, 200, eaten); R.book(P, Math.round(bx), Math.round(by), 0, 0.5 * (1 - eaten), Math.max(0.3, 0.7 - eaten * 0.5)); }
    const cast = { hjohn2: { person: 'patmosJohn', scale: 2, x: 214, y: 250, dir: 1, look: q === 9 ? 'up' : bitter > 0.4 ? 'down' : 'ahead', pose: bitter > 0.4 ? 'kneel' : 'stand', smile: sweet, hand: q === 9 ? (v > 1.4 ? [8, -24] : null) : bitter > 0.4 ? [4, -7] : v < 3.4 ? [6, -23] : null } };
    D.drawCast(f, s, A.mem, cast, { hjohn2: 214 }); f.light(214, 214, 60, sweet ? 1.1 : 0.5 - bitter * 0.3, 1);
    A.sweet = sweet ? 1 : 0; A.bitter = bitter;
  }

  // ---------------------------------------------------------------- the temple measured, and the court given to the nations
  function paintTemple(k) {
    const L = k.layer(480, 270), C = [0xfff8e4, 0xf0dcc0, 0xccb0a8, 0x9c8498, 0x6c6080, 0x484468], G = [0xfff0a0, 0xf4c458, 0xc08838, 0x7c5030], wall = k.layer(520, 60);
    const stone = (x, y, w, h, n) => { const r = Math.floor(y / h), xx = x + h2(r, n) * w; return (h2(Math.floor(xx / w), r + n) - 0.5) * 0.6 + (D.mod(y, h) < 1 || D.mod(xx, w) < 1 ? 0.7 : 0); };
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const d = Math.abs(x - 270);
      if (y >= 196) { const p = (y - 196) / 74; L.put(x, y, pick(C, 1.7 + p * 0.8 + stone((x - 270) / (1 + p), Math.sqrt(p) * 90, 40, 14, 641) + Math.abs(x - 250) / 300, x, y)); continue; }
      if (y > 166 && d < 128 + (y - 166) * 0.7) { L.put(x, y, pick(C, (y - 166) % 6 < 2 ? 0.2 : 1.8 + d / 140, x, y)); continue; }
      if (d < 118 && y > 44 && y <= 166) {
        const col = [28, 58, 88, 112].some((c) => Math.abs(d - c) < 8), top = y < 72, door = d < 19 && y > 86, arch = d < 22 && y > 82;
        let tone, P = C;
        if (y < 50) { P = G; tone = 0.4 + (x % 6 < 3 ? 0 : 0.8); } else if (y < 56) tone = 0.4; else if (top) { tone = 1.5 + stone(x, y, 28, 9, 642); if (Math.abs(y - 63) < 3 && x % 10 < 6) { P = G; tone = 0.8; } } else if (door) { P = G; tone = 1 + (Math.abs(d - 9) < 1 ? 1.4 : 0) + ((y - 86) % 18 < 2 ? 1 : 0) + d / 20 + (d < 1 ? 1.4 : 0); } else if (arch) { P = G; tone = 0.3; }
        else if (col) { const c = [28, 58, 88, 112].find((c2) => Math.abs(d - c2) < 8), u = (x < 270 ? c - d : d - c) / 8; tone = 1 + (u + 0.4) * 1 + Math.cos(u * 9) * 0.4 + (y < 77 || y > 161 ? -0.8 : 0); } else tone = 3.4 + stone(x, y, 24, 11, 643) * 0.7 - (y - 72) / 160;
        L.put(x, y, pick(P, tone + (x > 270 ? 0.4 : 0), x, y)); continue;
      }
      if (y > 120 && y < 196) { const crenel = y < 126 && x % 14 > 8; if (!crenel) L.put(x, y, pick(C, 2.8 + stone(x, y, 30, 11, 644) + (y < 128 ? -1 : 0), x, y)); }
    }
    // the low wall between this court and the one without
    for (let y = 0; y < 60; y++) for (let x = 0; x < 520; x++) { const gate = Math.abs(x - 290) < 30; if (gate) continue; if (y < 5 || (y < 16 ? x % 12 < 5 : true)) { if (y < 32) wall.put(x, y, pick(C, y < 5 ? 0.8 + y / 4 : 2.6 + stone(x, y, 26, 10, 645), x, y)); } if (y >= 32) wall.put(x, y, pick([0x8c7888, 0x5c5068, 0x40384f, 0x2c2840], 0.6 + (y - 32) / 12 + stone(x, y, 44, 12, 646), x, y)); }
    for (let y = 32; y < 60; y++) for (let x = 260; x < 320; x++) wall.put(x, y, pick([0x8c7888, 0x5c5068, 0x40384f, 0x2c2840], 0.4 + (y - 32) / 12 + stone(x, y, 44, 12, 646), x, y));
    return { L, wall, altar: D.paintAltar(k, 46) };
  }
  function temple(f, s, A, t, v, q) {
    const T = A.temple, P = f.at(1), cast = {}, dark = q === 102;
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 0.5); f.layer(T.L, 1);
    f.light(270, 130, 90, 0.55, 1);
    A.smoke = D.drawAltar(f, t, T.altar, 190, 214, dark ? 0.6 : 1);
    [[232, 214, 'noah'], [250, 208, 'ruth'], [292, 208, 'cainan'], [312, 214, 'jochebed'], [330, 210, 'boaz']].forEach(([x, y, who], i) => D.person(P, x, y, { who, cloth: WHITE, dir: x < 270 ? 1 : -1, pose: 'kneel', look: 'down', figure: 'crowd', hand: v > 1 + i * 0.4 ? [5, -14] : null }));
    // the angel stands by; John has a reed as tall as a house
    R.wings(P, 150, 218, 1.5, 1, 0.5, t); D.person(D.scaled(P, 150, 218, 1.5), 150, 218, { who: 'angel', cloth: WHITE, dir: 1, hand: v > 0.8 ? [8, -18] : null }); f.light(150, 196, 60, 0.5, 1);
    const jx = dark ? 356 : v < 0.6 ? 176 : v < 3 ? 300 : 356; cast.mjohn = { person: 'patmosJohn', x: jx, y: 222, dir: 1, hand: [6, -16], look: 'up', held: (Q, x, y) => { for (let j = -16; j < 76; j++) Q.rect(x, y - j, 2, 1, j % 12 === 0 ? 0x9c6c38 : 0xf4dc98); } };
    D.drawCast(f, s, A.mem, cast, { mjohn: 176 }, { walk: () => ({ pace: 44, max: 3 }) }); f.light(jx, 200, 60, 0.5, 1);
    f.layer(T.wall, 1, { x: -20, y: 218 });
    if (dark) for (let i = 0; i < 16; i++) { const u = D.mod(i / 16 + v * 0.045, 1), x = Math.round(-30 + u * 540), y = 262 + (i % 3) * 5, S = D.scaled(P, x, y, 1.5), o = { who: D.FOLK[(i * 3) % 16], figure: 'crowd', cloth: [0x6c4448, 0x482e3c, 0x30202e], dir: 1, pose: 'walk', frame: v * 5 + i, hand: i % 4 === 0 ? [6, -24] : null, hold: i % 4 === 2 ? 'staff' : undefined }; D.person(S, x, y, o); if (i % 4 === 0) { D.fire(P, t + i, x + 9, y - 40, 3, 9, 1); P.rect(x + 9, y - 40, 2, 11, 0x6c4838); f.light(x + 9, y - 42, 60, 0.9, 1); } }
  }

  // ---------------------------------------------------------------- the two olive trees, and the two candlesticks
  function paintOlives(k) {
    const far = k.layer(560, 206), land = k.layer(560, 110), dry = k.layer(560, 110), O = [0xe0e8bc, 0xaabc8c, 0x7c9470, 0x587058, 0x3c5044];
    D.paintGrove(far, { trunks: 20, girth: 8, base: (x) => 200 + Math.sin(x / 30) * 3, bark: [0x4c6860, 0x385450, 0x284040], leaf: [0x588070, 0x40645c, 0x2c4c4c, 0x203c40], canopy: 96, gap: [226, 334], seed: 651 });
    const make = (L, cols, marks) => D.paintLand(L, { top: 170, line: (x) => 190 + 0.0008 * (x - 280) ** 2 * 0.4 + Math.sin(x / 50) * 2, bottom: 280, seed: 652, cols, marks });
    make(land, (x, y) => (Math.hypot((x - 280) / 150, (y - 222) / 30) < 1 + (vnoise(x / 11, y / 4, 653) - 0.5) * 0.3 ? [0xe8dc98, 0xb4b470, 0x7c8c54, 0x586c48] : [0x78906c, 0x547054, 0x3a5444, 0x263c38]), [['grass', 13, [0xe8e4a4, 0x7c9460, 0x2c4838]]]);
    make(dry, [0xe8cc94, 0xc49c6c, 0x987454, 0x6c5448], [['crack', 14, [0xa87c58, 0x6c5040, 0x443430]], ['stone', 2, [0xfce8c0, 0xb08c6c, 0x6c5448]]]);
    return { far, land, dry, tree: D.paintPlant(k, 'oak', 654, 1.25, O), stand: R.lampstand(k, 102) };
  }
  function olives(f, s, A, t, v, q) {
    const O = A.olives, P = f.at(1), cast = {}, dry = s.track('dry', q === 106 ? 1 : 0, 2.6), blood = s.track('bloodPool', q === 106 && v > 2 ? 1 : 0, 2);
    f.camera(0); if (q === 106) D.shine(f, 240, 74, { r: 13, halo: 150 }); else { D.overcast(f); D.drawStars(f, t, A.stars, 0.8); }
    f.layer(O.far, 0.5, { x: -40, y: -4, tint: [1 + dry * 0.5, 1, 1 - dry * 0.2] }); f.layer(O.land, 1, { x: -40, y: 170 }); if (dry > 0) f.layer(O.dry, 1, { x: -40, y: 170, reveal: dry });
    D.place(f, O.tree, 74, 226); D.place(f, O.tree, 410, 226);
    for (const x of [166, 316]) { D.place(f, O.stand, x, 236); R.flame(P, t + x, x, 137, 1.1); f.light(x, 132, 130, 0.85, 1); f.light(x, 218, 70, 0.5, 1); }
    // still water at their feet, that they can turn
    for (let y = -9; y <= 9; y++) for (let x = -44; x <= 44; x++) if (Math.hypot(x / 44, y / 9) < 1) P.put(241 + x, 256 + y, mixc(Math.sin(x / 6 + y * 2 + t * 2) > 0.7 ? 0xe8f4e4 : y < -3 ? 0x5c948c : 0x3c706c, Math.sin(x / 6 + y * 2 + t * 2) > 0.7 ? 0xf09078 : 0x8c2434, blood > bayer(x + 60, y + 20) ? 1 : 0));
    f.water(197, 247, 285, 266, 247, 1);
    const speak = q === 103 ? 0 : 1;
    cast.witA = { person: 'bookFirst', scale: 2, x: 222, y: 238, dir: -1, look: q === 106 && v > 0.8 ? 'up' : 'ahead', hand: q === 103 && v > 1 ? [8, -18] : q === 106 ? (v < 2 ? [6, -25] : null) : q === 105 ? [8, -14] : null };
    cast.witB = { person: 'bookSecond', scale: 2, x: 260, y: 238, dir: 1, look: 'ahead', hand: q === 103 && v > 2 ? [8, -18] : q === 106 && v > 2 ? [8, -5] : q === 105 ? [8, -14] : null, hold: q === 106 ? 'staff' : undefined };
    if (q === 103) D.drawCrowd(f, s, A.mem, 'heed', 10, (i) => ({ x: i < 5 ? 40 + i * 19 : 360 + (i - 5) * 21, y: 246 + (i * 5) % 15, dir: i < 5 ? 1 : -1, look: 'ahead' }));
    if (q === 105) {
      D.drawCrowd(f, s, A.mem, 'foes', 8, (i) => { const L = i < 4, flee = v > 1.7; return { scale: 1.5, x: L ? (flee ? -40 - i * 12 : 60 + i * 24) : (flee ? 520 + i * 12 : 350 + (i - 4) * 24), y: 244 + (i * 5) % 14, dir: L ? (flee ? -1 : 1) : (flee ? 1 : -1), hold: 'staff', cloth: [0x8c4c4c, 0x5c3040, 0x38202e] }; }, { dur: 2 });
      const k = clamp((v - 0.9) / 0.7, 0, 1) * clamp((5 - v) / 1, 0, 1); for (const d of [-1, 1]) { const x0 = d < 0 ? 210 : 272, y0 = 238 - 42; for (let j = 0; j < 110 * k; j++) { const w = 2.4 + j * 0.11, sw = Math.sin(j / 8 - v * 11) * j * 0.05; for (let a = -w; a <= w; a++) if (h2(Math.floor(j / 2 - v * 42), Math.floor(a) + 20) > j / 150) P.glow(x0 + d * j, y0 + a + sw + j * 0.12, Math.abs(a) > w * 0.62 ? [0.94, 0.36, 0.12] : j < 50 && Math.abs(a) < w * 0.3 ? [1, 0.98, 0.8] : j < 80 ? [1, 0.7, 0.26] : [0.94, 0.46, 0.16], 1.1); } f.light(x0 + d * 80, y0, 90, k * 0.6, 1); }
    }
    D.drawCast(f, s, A.mem, cast, { witA: 222, witB: 260 }); f.light(241, 214, 70, 0.4, 1);
  }

  // ---------------------------------------------------------------- the street of the great city
  function paintCity(k) {
    const back = k.layer(480, 230), mass = k.layer(480, 270), tower = k.layer(110, 200), C = [0xd8b8b0, 0x9c8098, 0x6c5c80, 0x484468, 0x302f50, 0x1e1e38];
    const block = (L, x0, x1, top, foot, seed, dim) => { for (let y = top; y < foot; y++) for (let x = x0; x < x1; x++) { const h = 10, r = Math.floor(y / h), xx = x + h2(r, seed) * 20, u = (x - x0) / (x1 - x0); L.put(x, y, pick(C, dim + 0.9 + u * 1.3 + (y - top) / 160 + (h2(Math.floor(xx / 20), r + seed) - 0.5) * 0.7 + (D.mod(y, h) < 1 || D.mod(xx, 20) < 1 ? 0.6 : 0) - (y < top + 3 ? 1.5 : 0), x, y)); }
      const n = Math.floor((x1 - x0) / 22), m = Math.floor((foot - top) / 34); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const wx = x0 + 9 + i * 22, wy = top + 13 + j * 32, lit = h2(i + seed, j) > 0.62; for (let y = 0; y < 12; y++) for (let x = 0; x < 7; x++) if (y > 2 || Math.abs(x - 3) < 3) { if (lit) L.glow(wx + x, wy + y, [1, 0.72 - y * 0.02, 0.36], 0.9); else L.put(wx + x, wy + y, 0x181830); } } };
    // far off, in the gap, the hill where our Lord was crucified
    D.paintRange(back, { ridge: (x) => 196 - 42 * Math.exp(-(((x - 246) / 44) ** 2)) + Math.sin(x / 11) * 1.5, cols: [0x8c7090, 0x5c5078, 0x403c60, 0x2c2c4a], grain: 24, seed: 661 });
    for (const [x, h] of [[232, 15], [246, 21], [260, 15]]) { const g = 154 + Math.abs(x - 246) * 0.5; back.rect(x, g - h, 2, h + 3, 0x241c30); back.rect(x - 4, g - h + 4, 10, 2, 0x241c30); }
    block(mass, 0, 64, 40, 216, 662, 0.8); block(mass, 58, 128, 84, 216, 663, 0.4); block(mass, 122, 186, 124, 216, 664, 0);
    block(mass, 420, 480, 60, 216, 665, 0.6); block(mass, 304, 340, 132, 216, 667, 0); block(tower, 0, 88, 20, 170, 666, 0.2); for (let x = 0; x < 88; x++) if (x % 16 < 9) for (let y = 12; y < 20; y++) tower.put(x, y, pick(C, 1, x, y));
    for (let y = 214; y < 270; y++) for (let x = 0; x < 480; x++) { const p = (y - 214) / 56, r = Math.floor(Math.sqrt(p) * 5), u = (x - 246) / (1 + p); mass.put(x, y, pick(C, 2 + Math.abs(x - 246) / 170 + (h2(Math.floor(u / 26 + (r % 2) * 0.5), r) - 0.5) * 0.7 + (D.mod(u + (r % 2) * 13, 26) < 1 || Math.sqrt(p) * 5 - r < 0.1 ? 0.6 : 0), x, y)); }
    // the shadow of the beast that comes up out of the pit: a mask, thrown over the walls
    const beast = k.layer(480, 230), ink = [0x000000]; R.limb(beast, [[330, 260, 80], [350, 170, 58], [330, 140, 44]], ink); [[-1.5, 96], [-1.16, 104], [-0.84, 112], [-0.5, 118], [-0.2, 112], [0.12, 104], [0.42, 96]].forEach(([a, len], i) => { const x0 = 336 + (i - 3) * 9, y0 = 136 + Math.abs(i - 3) * 5, x1 = x0 + Math.sin(a) * len, y1 = y0 - Math.cos(a) * len * 0.92, mx = (x0 + x1) / 2 + Math.cos(a) * 14, my = (y0 + y1) / 2 - 8, d = i < 4 ? -1 : 1; R.limb(beast, [[x0, y0, 12], [mx, my, 8], [x1, y1, 7]], ink); R.limb(beast, [[x1, y1, 9], [x1 + d * 15, y1 + 4, 5]], ink); R.limb(beast, [[x1 + d * 3, y1 + 6, 4], [x1 + d * 13, y1 + 13, 2.4]], ink); for (const h of i % 2 ? [-4, 3] : [0]) R.limb(beast, [[x1 + h, y1 - 7, 2.6], [x1 + h - d * 5, y1 - 18, 0.8]], ink); });
    return { back, mass, tower, beast };
  }
  function city(f, s, A, t, v, q) {
    const C = A.city, P = f.at(1), cast = {}, joy = s.track('gifts', q === 110 ? 1 : 0, 1.6), fall = q === 113 ? clamp((v - 1.2) / 2, 0, 1) : 0, shake = q === 113 && v > 0.5 && v < 4 ? Math.round(Math.sin(v * 40) * 1.6) : 0;
    f.camera(shake, 0); if (q >= 112) D.overcast(f); else { D.overcast(f); D.drawStars(f, t, A.stars, 0.7); D.moon(f, 250, 58, 0.8, 9); }
    f.layer(C.back, 1, { y: 0 });
    f.layer(C.tower, 1, { x: 334 + Math.round(fall * 16), y: Math.round(46 + fall * fall * 170), clipBottom: 216 });
    f.layer(C.mass, 1);
    const LIE = [[214, 244], [276, 246]], life = s.track('life', q >= 111 ? 1 : 0, 2.4);
    if (q === 107) { cast.stA = { person: 'bookFirst', scale: 2, x: v < 3 ? 214 : 214, y: 244, dir: 1, look: 'up', pose: v > 3.2 ? 'kneel' : 'stand', hand: v < 3.2 ? [8, -20] : null }; cast.stB = { person: 'bookSecond', scale: 2, x: 262, y: 246, dir: 1, look: 'up', pose: v > 3.8 ? 'kneel' : 'stand' }; }
    if (q >= 108 && q <= 110) LIE.forEach(([x, y], i) => { D.person(D.scaled(P, x, y, 2), x, y, { who: i ? 'bookSecond' : 'bookFirst', dir: i ? -1 : 1, pose: 'lie', blink: true }); f.light(x, y - 10, 46, 0.6, 1); });
    if (q === 111) LIE.forEach(([x, y], i) => { const up = v > 1.8 + i * 0.7, mid = v > 1 + i * 0.7; D.person(D.scaled(P, x, y, 2), x, y, { who: i ? 'bookSecond' : 'bookFirst', dir: i ? -1 : 1, pose: up ? 'stand' : mid ? 'kneel' : 'lie', look: up ? 'up' : 'ahead' }); f.light(x, y - 24, 80, life, 1); });
    if (q === 112) { const u = smooth(clamp((v - 1) / 7, 0, 1)), y0 = 244 - u * 150; R.billows && f.layer(A.lift, 1, { x: 246 - 80, y: Math.round(y0 - 6), reveal: clamp(v / 1.2, 0, 1) }); LIE.forEach(([x], i) => { const X = Math.round(lerp(x, 246 + (i ? 13 : -13), clamp(v, 0, 1))), Y = Math.round(y0 + 4); D.person(D.scaled(P, X, Y, u > 0.5 ? 1.5 : 2), X, Y, { who: i ? 'bookSecond' : 'bookFirst', cloth: WHITE, dir: i ? -1 : 1, look: 'up', hand: v > 1.5 ? [6, -23] : null }); }); f.light(246, y0 - 20, 120, 0.9, 1); f.light(246, 60, 150, 0.8, 1); }
    if (q === 113) f.light(246, 60, 160, 0.6, 1);
    if (q >= 109 && q !== 111) D.drawCrowd(f, s, A.mem, 'citizens', 18, (i) => {
      const side = i % 2 ? 1 : -1, j = i >> 1, x = 246 + side * (78 + (j % 5) * 26 + h2(i, 671) * 9), y = 232 + Math.floor(j / 5) * 18 + Math.round(h2(i, 672) * 8);
      return { scale: 1.5, x: Math.round(x), y, dir: q === 110 ? (j % 2 ? side : -side) : -side, look: q === 112 ? 'up' : q === 109 ? 'down' : 'ahead', smile: q === 110, pose: q === 113 && v > 2 + h2(i, 673) ? 'kneel' : 'stand', hand: q === 110 ? [7, -15] : q === 109 && i % 4 === 0 && v > 1 ? [8, -13] : q === 112 && v > 1.6 && i % 3 === 0 ? [5, -21] : null, held: q === 110 && i % 3 !== 2 ? (Q, a, b) => { Q.rect(a - 4, b - 6, 8, 7, [0xd8604c, 0x5c94c0, 0xe8b850][i % 3]); Q.rect(a - 1, b - 6, 2, 7, 0xfff0c0); Q.rect(a - 4, b - 3, 8, 1, 0xfff0c0); } : undefined };
    });
    if (q === 111) D.drawCrowd(f, s, A.mem, 'citizens', 18, (i) => { const side = i % 2 ? 1 : -1, j = i >> 1; return { scale: 1.5, x: Math.round(246 + side * (v > 2.2 ? 130 + (j % 5) * 25 : 78 + (j % 5) * 26 + h2(i, 671) * 9)), y: 232 + Math.floor(j / 5) * 18 + Math.round(h2(i, 672) * 8), dir: -side, look: 'ahead', hand: v > 2.6 && i % 3 === 0 ? [5, -20] : null }; });
    // strings of lamps over the square, for the feast
    if (joy > 0.02) for (const [x0, y0, x1, y1] of [[128, 100, 306, 140], [66, 92, 246, 166], [186, 140, 420, 96]]) for (let i = 0; i <= 40; i++) { const u = i / 40, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + Math.sin(u * 3.14) * 20; if (i % 4 === 2 && joy > i / 44) { for (let a = -2; a <= 2; a++) for (let b = 0; b < 5; b++) P.glow(x + a, y + b, i % 8 === 2 ? [1, 0.74, 0.34] : [1, 0.5, 0.34], 1.05); f.light(x, y + 3, 26, 0.4 * joy, 1); } else P.put(x, y, 0x2c2440); }
    f.light(246, 236, 130, 0.35 + joy * 0.5 + life * 0.3, 1);
    D.drawCast(f, s, A.mem, cast, { stA: 214, stB: 262 });
    A.shadow = s.track('beastShade', q === 107 ? (v < 0.6 ? 0 : 1) : 0, 1.8); A.fall = fall; A.life = q === 111 ? life : 0;
  }

  // ---------------------------------------------------------------- the kingdoms of this world
  function paintWorld(k) {
    const R2 = [[130, 70, 34, 60, [0xb4acc4, 0x8480a4, 0x64648c, 0x4c5078]], [150, 84, 38, 84, [0x9c9cb0, 0x6c7494, 0x50587c, 0x3c4468]], [160, 80, 34, 110, [0x90a090, 0x60787c, 0x445c68, 0x304654]], [150, 66, 30, 130, [0x7c9474, 0x506c5c, 0x38504c, 0x283c40]]].map(([h, base, high, len, cols], i) => {
      const L = k.layer(600, h), ridge = D.ridge(681 + i, base, high, len, 0.45); D.paintRange(L, { ridge, cols, grain: 20 + i * 4, seed: 681 + i, light: 1, snow: i ? 0 : 5 });
      const towns = []; for (let q = 0; q < 5; q++) { const x = 40 + q * 118 + Math.round(h2(q, i + 690) * 50), b = Math.round(Math.max(ridge(x), ridge(x + 34)) + 20 + i * 6); D.paintVillage(L, { x0: x, x1: x + 26 + i * 8, base: () => b, cols: [0xd8d0cc, 0xa09ca8, 0x706c88, 0x4c4c6c], rows: 2, seed: 700 + q + i * 9, lit: 0.2 }); towns.push([x + 15 + i * 4, b - 6]); }
      return { L, towns };
    });
    const bank = k.layer(560, 80), rounds = []; for (let i = 0; i < 150; i++) rounds.push([h2(i, 711) * 560, 30 + h2(i, 712) * 46 + Math.sin(i) * 4, 11 + h2(i, 713) * 13, h2(i, 714) * 0.7]); rounds.sort((a, b) => a[1] - b[1]); R.billows(bank, rounds, 280, -200, [0xffffff, 0xf8e8dc, 0xe4c8cc, 0xb8a4c0, 0x8c84ac], { base: 1.8 });
    return { R2, bank };
  }
  const AT = [96, 118, 142, 172];
  function world(f, s, A, t, v, q) {
    const W = A.world, P = f.at(1), light = s.track('reign', q >= 115 ? 1 : 0, 4.5), rage = s.track('rage', q === 118 && v < 3.4 ? 1 : 0, 1.4);
    f.camera(0); if (q >= 115 && q !== 118) D.shine(f, 366, 86, { r: 16, halo: 240 }); else D.overcast(f); if (q === 114) D.drawStars(f, t, A.stars, 0.7);
    W.R2.forEach(({ L, towns }, i) => {
      const k = clamp(light * 5 - i, 0, 1), c = [0.56 + k * 0.5 + rage * 0.1, 0.56 + k * 0.46 - rage * 0.24, 0.66 + k * 0.24 - rage * 0.3];
      f.layer(L, 0.3 + i * 0.15, { x: -60, y: AT[i] - (i ? 14 : 24), tint: c });
      towns.forEach(([x, y], j) => { const X = x - 60, Y = y + AT[i] - (i ? 14 : 24); if (k > 0.3) { f.light(X, Y, 26 + i * 6, 0.9 * k, 1); } if (rage > 0.3 && (i + j) % 2 === 0) { D.fire(P, t + j, X, Y + 5, 4, 10, rage); f.light(X, Y, 40, rage, 1); } });
    });
    if (q === 114) { const x = Math.round(lerp(120, 560, clamp(v / 7, 0, 1))); for (let i = 0; i < 1; i++) f.light(x, 170, 100, 0.0, 1); A.pass = v; }
    if (q === 118 && v > 3) D.drawCrowd(f, s, A.mem, 'rising', 26, (i) => ({ x: 20 + i * 17 + Math.round(h2(i, 721) * 8), y: 206 + (i * 5) % 14, dir: i % 2 ? 1 : -1, look: 'up', cloth: v > 4.2 + (i % 6) * 0.3 ? WHITE : [0x8c8494, 0x645c74, 0x443e58], pose: v > 3.6 + (i % 5) * 0.2 ? 'stand' : 'sit' }), { fade: 1 });
    f.layer(W.bank, 1, { x: -40 + Math.round(Math.sin(t * 0.2) * 4), y: 200, tint: [0.8 + light * 0.24, 0.8 + light * 0.2, 0.9 + light * 0.06] });
    if (q === 115) { const k = clamp(v / 0.8, 0, 1), H = A.herald; f.layer(H.L, 1, { x: 84 - H.cx, y: Math.round(222 - H.L.h + Math.sin(t * 1.3) * 2), reveal: k }); f.light(110, 150, 110, 0.2 * k, 1); }
    if (q >= 116) for (let i = 0; i < 24; i++) { const x = 18 + i * 19.4 + (i % 2) * 4, y = 248 + (i % 3) * 7, bowed = q === 116 ? v > 0.8 + i * 0.07 : q === 118; D.person(P, Math.round(x), Math.round(y + (bowed ? 1 : 0)), { who: ['noah', 'cainan', 'jared', 'shem', 'amram', 'seth'][i % 6], old: true, cloth: WHITE, turban: CROWN, figure: 'crowd', dir: x < 366 ? 1 : -1, pose: bowed ? 'kneel' : 'stand', look: bowed ? 'down' : 'up', hand: q === 117 && v > 0.8 + (i % 8) * 0.25 ? [6, -20] : null }); }
    A.light = light;
  }

  // ---------------------------------------------------------------- the temple of God was opened in heaven
  function paintArk(k) {
    const cloud = k.layer(480, 270), L = k.layer(220, 200), leaf = k.layer(42, 128), ark = k.layer(96, 84), rounds = [], C = [0xffffff, 0xe8f0fc, 0xb4c8e8, 0x7c98cc, 0x5470a8, 0x3c5088], G = [0xfff8c0, 0xfcd468, 0xd8983c, 0x9c6430, 0x643c2c];
    for (let i = 0; i < 170; i++) { const a = h2(i, 731) * 6.283, r = 1.05 + h2(i, 732) * 0.75; rounds.push([240 + Math.cos(a) * 150 * r, 150 + Math.sin(a) * 118 * r, 16 + h2(i, 733) * 22, (r - 1) * 1.8]); } rounds.sort((a, b) => b[3] - a[3]); R.billows(cloud, rounds, 240, 150, [0xfff4d0, 0xf0cca8, 0xb890a4, 0x7c6c94, 0x504c7c, 0x343460], { base: 2 });
    for (let y = 0; y < 200; y++) for (let x = 0; x < 220; x++) { const d = Math.abs(x - 109.5), door = d < 42 && y >= 62 && y < 190; if (door) continue; if (y < 40 ? d > y * 2.4 + 4 || y < 4 : y > 184 ? d > 104 : d > 96) continue; let tone, P = C; if (y < 40) tone = d > y * 2.4 - 6 ? 0.2 : 2 + d / 90; else if (y < 46) { P = G; tone = 0.6 + (x % 8 < 4 ? 0 : 0.9); } else if (y < 56) tone = 1 + (h2(Math.floor(x / 24), 1) - 0.5) * 0.5; else if (y > 184) tone = (y - 185) % 8 < 2 ? 0 : 1.6; else if (d < 48) { P = G; tone = 0.4 + (d - 42) / 4; } else { const c = [57, 73, 89].find((q) => Math.abs(d - q) < 6.5); if (c) { const u = (x - 109.5 < 0 ? c - d : d - c) / 6.5; tone = 1 + (u + 0.4) * 0.9 + Math.cos(u * 8) * 0.4 + (y < 62 || y > 178 ? -0.9 : 0); } else tone = 3.6; } L.put(x, y, pick(P, tone, x, y)); }
    for (let y = 0; y < 128; y++) for (let x = 0; x < 42; x++) { const px = D.mod(x, 21), py = D.mod(y, 32), rim = px < 2 || py < 2 || x > 39; leaf.put(x, y, pick(G, rim ? 0.5 : 1.7 + (px < 5 || py < 5 ? 0.9 : 0) - (Math.hypot(px - 11, py - 17) < 5 ? 1.2 : 0), x, y)); }
    // the ark: a chest overlaid with gold, a crown of gold round it, two staves, and two cherubim whose wings meet over it
    for (let y = 44; y < 76; y++) for (let x = 14; x < 82; x++) ark.put(x, y, pick(G, (y < 49 ? 0.2 + (x % 5 < 2 ? 0.8 : 0) : 1.3 + (x - 14) / 60 + (y > 72 ? 0.7 : 0) + (Math.abs(D.mod(x - 14, 17) - 8) > 6.4 || y < 53 || y > 69 ? 0.6 : -0.3)), x, y)); for (const y of [64, 65, 66]) for (let x = 0; x < 96; x++) ark.put(x, y, pick(G, y - 63.4, x, y)); for (const x of [17, 76]) ark.rect(x, 76, 4, 6, G[2]);
    for (const d of [-1, 1]) { const cx = 48 + d * 25, m = (a) => (d > 0 ? Math.PI - a : a); R.limb(ark, [[cx, 43, 5], [cx - d * 1, 34, 4.4]], G, 0.2); R.limb(ark, [[cx - d * 2, 27, 3.6], [cx - d * 2, 28, 3.6]], G, 0); R.fan(ark, cx, 34, m(-0.72), m(0.1), 33, 7, G, [], 0.2); R.fan(ark, cx + d, 35, m(-1.3), m(-0.5), 24, 5, G, [], 0.9); }
    return { cloud, L, leaf, ark };
  }
  R.openTemple = paintArk;                                          // { cloud, L, leaf, ark }: the front, 220 x 200, its door open from (68, 62) to (152, 190)
  function ark(f, s, A, t, v) {
    const K = A.ark, P = f.at(1), open = s.track('heavenDoor', v < 0.8 ? 0 : 1, 3), X0 = 130, Y0 = 44;
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 0.8);
    // within, light, and the ark standing in it
    for (let y = 0; y < 128; y++) for (let x = -42; x < 42; x++) { const d = Math.hypot(x / 46, (y - 74) / 76); P.glow(240 + x, Y0 + 62 + y, d + (bayer(x + 50, y) - 0.5) * 0.14 < 0.42 ? [1, 0.98, 0.86] : d < 0.7 ? [1, 0.9, 0.6] : d < 0.94 ? [0.96, 0.72, 0.38] : [0.7, 0.42, 0.26], 0.98); }
    D.place(f, K.ark, 240, Y0 + 184, { flat: true });
    const w = Math.round(42 * (1 - open * 0.8)); for (const side of [0, 1]) for (let x = 0; x < w; x++) { const sx = Math.min(41, Math.floor(x / w * 42)), px = side ? 281 - x : 198 + x; for (let y = 0; y < 128; y++) { const p = (y * 42 + sx) * 3; P.put(px, Y0 + 62 + y, [K.leaf.alb[p], K.leaf.alb[p + 1], K.leaf.alb[p + 2]]); } }
    f.layer(K.L, 1, { x: X0, y: Y0 }); f.light(240, 170, 190, open * 0.8, 1); f.light(240, 214, 100, 0.4, 1);
    f.layer(K.cloud, 1, { y: Math.round(Math.sin(t * 0.4) * 2) });
    D.person(P, 176, 262, { who: 'patmosJohn', dir: 1, look: 'up', hand: v > 2.5 ? [5, -21] : null }); f.light(176, 250, 44, 0.8, 1); A.open = open;
  }

  D.scene({
    id: 'little-book',
    textArea: 'top',
    verses: {
      '10:1': 'A mighty angel comes down, robed in cloud, with a rainbow on his head, the sun for a face, and feet like pillars of fire.',
      '10:2': 'He stands with one foot on the sea and the other on the land, and a little book lies open in his hand.',
      '10:3': 'He cries out like a lion, and seven thunders answer him.',
      '10:4': 'John sits down to write what they said; a voice from heaven stops him, and he looks up.',
      '10:5': 'The angel lifts his hand to heaven.',
      '10:6': 'He swears by him who made the sky, and the earth, and the sea; and each of them shines.',
      '10:7': 'The time is up, and what God has kept hidden will be finished. The sky is still.',
      '10:8': 'The voice speaks again, and John walks toward the angel.',
      '10:9': 'Beside a pillar of fire a great hand comes down out of the cloud, holding the little book. John reaches for it.',
      '10:10': 'He eats it. It is sweet as honey in his mouth; and then he bends over with the bitterness of it.',
      '10:11': 'On the hill behind him people come into sight, nations and kings. He must speak again.',
      '11:1': 'He is given a reed as tall as a house, and he measures the temple, and the altar, and the people at prayer.',
      '11:2': 'But the outer court is not measured. Through it, by torchlight, the nations go trampling.',
      '11:3': 'Two men in sackcloth stand and speak to all who come.',
      '11:4': 'On either side of them stand an olive tree and a golden lamp.',
      '11:5': 'Men come against them with staves. Fire goes out of their mouths, and the men run.',
      '11:6': 'One lifts his hand and the sky is shut, and the ground cracks; the other touches the water, and it turns to blood.',
      '11:7': 'Night in the great city. The shadow of a beast with many heads climbs over the walls, and the two go down.',
      '11:8': 'They lie in the open square. Far off, between the houses, is the hill with the crosses.',
      '11:9': 'People come and look at them, and no one will let them be buried.',
      '11:10': 'Lamps are strung over the square, and they give each other presents.',
      '11:11': 'After three days and a half breath comes into them, and they stand up. The people start back.',
      '11:12': 'Come up here, says a voice; and they go up in a cloud, with everyone watching.',
      '11:13': 'The ground shakes, a tower comes down, and those who are left fall on their knees.',
      '11:14': 'The second woe is past. The world lies dark, range beyond range, waiting for the third.',
      '11:15': 'The seventh angel sounds, and the light goes over the kingdoms of the world, one after another.',
      '11:16': 'The four and twenty elders go down on their faces on the edge of heaven.',
      '11:17': 'They lift their hands and give thanks: he has taken his great power, and reigns.',
      '11:18': 'The nations are angry, and there is fire on the hills; and then the dead stand up, small and great.',
      '11:19': 'The temple in heaven opens, and there is the ark, among lightning and falling hail.',
    },
    setup(k) {
      const lift = k.layer(160, 60), rounds = []; for (let i = 0; i < 60; i++) rounds.push([80 + (h2(i, 741) - 0.5) * 116, 30 + (h2(i, 742) - 0.5) * 24, 8 + h2(i, 743) * 9, 0.2]); R.billows(lift, rounds, 80, -40, [0xffffff, 0xfcf0dc, 0xe8ccc4, 0xb8a4b8], { base: 1.6 });
      return { mem: {}, mighty: paintMighty(k), shore: paintShore(k), hand: paintHand(k), temple: paintTemple(k), olives: paintOlives(k), city: paintCity(k), world: paintWorld(k), ark: paintArk(k), herald: R.herald(k, 96, true, true), lift, stars: D.makeStars(170, 520, 170) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, [c, n] = s.cur.split(':').map(Number), q = (c - 10) * 100 + n, where = placeOf(q);
      A.where = where; A.q = q; A.made = -1; A.thunder = -1;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(q), { shore: 172, hand: 184, temple: 130, olives: 190, city: 200, world: 130, ark: 270 }[where], 2);
      f.haze = 0.08; f.wash = 0.5; f.warmColor = [1, 0.82, 0.54];
      ({ shore, hand, temple, olives, city, world, ark })[where](f, s, A, t, v, q);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, q = A.q, w = A.where;
      const bolt = (x, y, a, len, seed, g) => { for (let i = 0; i < len; i++) { const b = a + (h2(i >> 1, seed) - 0.5) * 2; x += Math.cos(b) * 2.4; y += Math.sin(b) * 2.4; for (let e = 0; e < 2; e++) { f.add(x + e, y, g, g, g); f.add(x + e, y + 1, g * 0.7, g * 0.7, g); } } };
      if (w === 'shore' && A.thunder >= 0) for (let i = 0; i < 7; i++) { const at = A.thunder - i * 0.42; if (at > 0 && at < 0.36) { const x = 26 + i * 71, g = 1 - at * 1.6; bolt(x, 0, 1.5, 40 + (i % 3) * 14, 751 + i, g); for (let y = 0; y < 60; y++) for (let e = -50; e <= 50; e++) if ((1 - Math.hypot(e / 50, y / 60)) * g > bayer(x + e + 60, y)) f.add(x + e, y, 0.16, 0.16, 0.22); } }
      if (w === 'shore' && A.made >= 0) { const part = (from, test, c) => { const k = clamp((A.made - from) / 0.8, 0, 1) * clamp((from + 3 - A.made) / 1, 0.35, 1); if (k > 0) for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) if (test(x, y) && k * 0.55 > bayer(x, y)) f.add(x, y, c[0], c[1], c[2]); }; part(0.5, (x, y) => y < 172 && f.isSky(x, y), [0.12, 0.16, 0.24]); part(1.7, (x, y) => y > 176 && x > COAST(y), [0.2, 0.2, 0.08]); part(2.9, (x, y) => y > 173 && x < COAST(y), [0.08, 0.2, 0.24]); }
      if (w === 'hand') { if (A.sweet) for (let i = 0; i < 34; i++) { const u = D.mod(h2(i, 761) + v * 0.4, 1), a = h2(i, 762) * 6.28; f.add(222 + Math.cos(a) * u * 34, 202 + Math.sin(a) * u * 26, 1 - u, 0.78 * (1 - u), 0.24 * (1 - u)); } if (A.bitter > 0.02) for (let y = 170; y < 262; y++) for (let x = 160; x < 270; x++) { const d = Math.hypot((x - 214) / 54, (y - 226) / 46); if (d < 1 && (1 - d) * A.bitter * 0.8 > bayer(x, y)) f.blend(x, y, 0x30484c, 0.4); } for (let i = 0; i < 30; i++) { const u = D.mod(h2(i, 763) + t * 0.5, 1); f.add(64 + (h2(i, 764) - 0.5) * 130, 250 - u * 240, 1 - u, 0.5 * (1 - u), 0.1); } }
      if (w === 'temple') D.rise(f, t, A.smoke ? 190 : 190, 180, 5, 0.9, 40, 0xe0c8c0);
      if (w === 'city') {
        if (A.shadow > 0.01) { const M = A.city.beast, sway = Math.round(Math.sin(t * 0.9) * 5), rise = Math.round((1 - A.shadow) * 150); for (let y = 0; y < 226; y++) for (let x = 0; x < 480; x++) { const sx = x + 60 - sway * (1 - y / 230) | 0, sy = y - rise; if (sy < 0 || sx < 0 || sx >= 480 || (y > 186 && (226 - y) / 40 < bayer(x, y))) continue; if (M.mask[sy * 480 + sx] && !f.isSky(x, y)) f.blend(x, y, 0x080414, 0.74); else if (M.mask[sy * 480 + sx]) f.blend(x, y, 0x140a1c, 0.6); } }
        if (q === 108 || q === 109) D.haze(f, t, 196, 250, 0x9c90b8, 0.3, 9);
        if (A.fall > 0) for (let i = 0; i < 50; i++) { const u = clamp(A.fall * 1.5 - h2(i, 771) * 0.6, 0, 1); if (u > 0) f.puff(384 + (h2(i, 772) - 0.5) * 150 * u, 212 - h2(i, 773) * 50 * u, 6 + u * 13, 0.7 * clamp((7 - v) / 3, 0, 1), 0xb0a0a4); }
        if (A.life > 0) for (const x of [214, 276]) D.shaft(f, t, x, 246, A.life, { spread: 26, lean: 0, color: 0xfff4d4 });
        if (q === 112) D.shaft(f, t, 246, 240, clamp(v, 0, 1), { spread: 70, lean: 0, color: 0xfff0c8 });
      }
      if (w === 'world') { if (q === 114) for (let i = 0; i < 26; i++) { const x = 90 + v * 36 + i * 9 + Math.sin(i) * 9, y = 120 + Math.sin(i * 1.7) * 26; f.puff(x, y, 14 + (i % 5) * 3, 0.34, 0x100c1c); } if (q === 117) for (let i = 0; i < 70; i++) { const u = D.mod(h2(i, 781) + t * 0.14, 1); f.add(h2(i, 782) * 480, 240 - u * 190, 0.7 * (1 - u), 0.6 * (1 - u), 0.3 * (1 - u)); } }
      if (w === 'ark') { for (let i = 0; i < 6; i++) { const at = D.mod(v * 0.8 + i * 0.31, 1.86); if (at < 0.24 && v > 1.6) bolt([60, 420, 120, 370, 24, 456][i], [40, 50, 190, 200, 120, 130][i], [2.2, 1, 1.9, 1.3, 1.6, 1.5][i], 34, 791 + i + Math.floor(v), 1 - at * 2); } if (v > 2) for (let i = 0; i < 90; i++) { const x = D.mod(h2(i, 797) * 520 - v * 40, 500) - 10, y = D.mod(h2(i, 798) * 300 + v * 330, 300) - 14; if (Math.abs(x - 240) > 60) { f.blend(x, y, 0xffffff, 0.95); f.blend(x + 1, y, 0xd0dcec, 0.95); f.blend(x, y + 1, 0xd0dcec, 0.95); f.blend(x + 1, y - 5, 0xb0c0dc, 0.4); } } D.shaft(f, t, 240, 262, A.open * 0.7, { spread: 80, lean: 0, color: 0xfff0c0 }); }
    },
  });
})(globalThis.Diorama);
